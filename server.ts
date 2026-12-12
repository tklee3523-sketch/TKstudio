import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');

const PORTFOLIO_FILE = resolveDataPath('portfolio.json');
const ADMIN_AUTH_FILE = resolveDataPath('admin-auth.json');

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() ||
  crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const ALLOWED_TRACKS = new Set([
  'production',
  'short-form',
  'video-journalist',
  'motion-2d',
]);

interface StoredAdminAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

interface ValidatedPortfolioItem {
  id: string;
  title: string;
  client: string;
  role: string;
  year: string;
  category: 'production' | 'short-form' | 'video-journalist' | 'motion-2d';
  aspect: '16:9' | '9:16';
  youtubeId: string;
  localThumbnail?: string;
  previewStartSec?: number;
  previewDuration: number;
  runtimeLabel: string;
  description: string;
  moreUrl?: string;
  moreLabel?: string;
}

interface RateBucket {
  failures: number;
  resetAt: number;
}

const authRateBuckets = new Map<string, RateBucket>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

function resolveDataPath(fileName: string): string {
  const target = path.resolve(DATA_DIR, fileName);
  if (!target.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data path');
  }
  return target;
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function writeFileAtomic(filePath: string, content: string): Promise<void> {
  await ensureDataDir();
  const tempPath = resolveDataPath(
    `${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`,
  );
  await fs.writeFile(tempPath, content, { encoding: 'utf8', mode: 0o600 });
  await fs.rename(tempPath, filePath);
}

function getEnvAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() ?? '';
}

async function readStoredAdminAuth(): Promise<StoredAdminAuth | null> {
  try {
    const raw = await fs.readFile(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
    if (
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length >= 16 &&
      parsed.hash.length >= 64
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptHash(password: string, stored: StoredAdminAuth): boolean {
  const derivedHex = hashPasswordScrypt(password, stored.salt);
  const derivedBuf = Buffer.from(derivedHex, 'hex');
  const storedBuf = Buffer.from(stored.hash, 'hex');
  if (derivedBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, storedBuf);
}

function signSessionToken(): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', iat: now, exp: now + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as { role?: unknown; exp?: unknown };
    return (
      decoded.role === 'admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.get('authorization');
  if (!header) return undefined;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = authRateBuckets.get(ip);
  if (!bucket) return false;
  if (now > bucket.resetAt) {
    authRateBuckets.delete(ip);
    return false;
  }
  return bucket.failures >= RATE_LIMIT_MAX;
}

function recordAuthFailure(ip: string): void {
  const now = Date.now();
  const existing = authRateBuckets.get(ip);
  if (!existing || now > existing.resetAt) {
    authRateBuckets.set(ip, { failures: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.failures += 1;
  }
}

function clearAuthFailures(ip: string): void {
  authRateBuckets.delete(ip);
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeThumbnailPath(raw: string): boolean {
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return !/[\s"'<>\\]/.test(raw);
  }
  return isSafeHttpUrl(raw);
}

function validatePortfolioItem(candidate: unknown): ValidatedPortfolioItem | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const raw = candidate as Record<string, unknown>;

  if (typeof raw.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(raw.id)) {
    return null;
  }
  if (typeof raw.title !== 'string' || !raw.title.trim() || raw.title.length > 200) {
    return null;
  }
  if (typeof raw.category !== 'string' || !ALLOWED_TRACKS.has(raw.category)) {
    return null;
  }
  if (raw.aspect !== '16:9' && raw.aspect !== '9:16') {
    return null;
  }
  if (
    typeof raw.youtubeId !== 'string' ||
    !/^[a-zA-Z0-9_-]{11}$/.test(raw.youtubeId)
  ) {
    return null;
  }

  const previewDuration = Number(raw.previewDuration);
  if (!Number.isFinite(previewDuration) || previewDuration < 1 || previewDuration > 86400) {
    return null;
  }

  let previewStartSec: number | undefined;
  if (raw.previewStartSec !== undefined && raw.previewStartSec !== null) {
    const parsedStart = Number(raw.previewStartSec);
    if (!Number.isFinite(parsedStart) || parsedStart < 0 || parsedStart > 86400) {
      return null;
    }
    if (parsedStart > 0) {
      previewStartSec = Math.floor(parsedStart);
    }
  }

  let localThumbnail: string | undefined;
  if (typeof raw.localThumbnail === 'string' && raw.localThumbnail.trim()) {
    const trimmedThumb = raw.localThumbnail.trim();
    if (!isSafeThumbnailPath(trimmedThumb)) {
      return null;
    }
    localThumbnail = trimmedThumb;
  }

  let moreUrl: string | undefined;
  if (typeof raw.moreUrl === 'string' && raw.moreUrl.trim()) {
    const trimmedMore = raw.moreUrl.trim();
    if (!isSafeHttpUrl(trimmedMore)) {
      return null;
    }
    moreUrl = trimmedMore;
  }

  const item: ValidatedPortfolioItem = {
    id: raw.id,
    title: raw.title.trim(),
    client:
      typeof raw.client === 'string' && raw.client.trim()
        ? raw.client.trim().slice(0, 120)
        : 'TK Studio',
    role:
      typeof raw.role === 'string' && raw.role.trim()
        ? raw.role.trim().slice(0, 120)
        : '기획 · 편집',
    year:
      typeof raw.year === 'string' && raw.year.trim()
        ? raw.year.trim().slice(0, 16)
        : String(new Date().getFullYear()),
    category: raw.category as ValidatedPortfolioItem['category'],
    aspect: raw.aspect,
    youtubeId: raw.youtubeId,
    previewDuration: Math.floor(previewDuration),
    runtimeLabel:
      typeof raw.runtimeLabel === 'string' && raw.runtimeLabel.trim()
        ? raw.runtimeLabel.trim().slice(0, 24)
        : raw.aspect,
    description:
      typeof raw.description === 'string'
        ? raw.description.trim().slice(0, 1000)
        : '',
  };

  if (localThumbnail) item.localThumbnail = localThumbnail;
  if (previewStartSec !== undefined) item.previewStartSec = previewStartSec;
  if (moreUrl) item.moreUrl = moreUrl;
  if (typeof raw.moreLabel === 'string' && raw.moreLabel.trim()) {
    item.moreLabel = raw.moreLabel.trim().slice(0, 80);
  }

  return item;
}

async function readSavedPortfolio(): Promise<ValidatedPortfolioItem[] | null> {
  try {
    const raw = await fs.readFile(PORTFOLIO_FILE, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const validated: ValidatedPortfolioItem[] = [];
    for (const entry of parsed) {
      const item = validatePortfolioItem(entry);
      if (!item) return null;
      validated.push(item);
    }
    return validated;
  } catch {
    return null;
  }
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolvePublicBaseUrl(req: Request): string | null {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (configured && isSafeHttpUrl(configured)) {
    return configured;
  }
  const host = req.get('host');
  if (!host || !/^[a-zA-Z0-9.:-]+$/.test(host)) {
    return null;
  }
  const protoHeader = req.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto =
    protoHeader === 'https' || req.secure || !host.startsWith('localhost')
      ? 'https'
      : 'http';
  const candidate = `${proto}://${host}`;
  return isSafeHttpUrl(candidate) ? candidate : null;
}

function applyAbsoluteSeoUrls(html: string, baseUrl: string | null): string {
  if (!baseUrl) return html;
  const safeBase = escapeHtmlAttr(baseUrl);
  let output = html
    .replace(
      /content="\/og-image\.png"/g,
      `content="${safeBase}/og-image.png"`,
    )
    .replace(/"\/icon-512\.png"/g, `"${safeBase}/icon-512.png"`);

  if (!output.includes('rel="canonical"')) {
    output = output.replace(
      '</head>',
      `    <link rel="canonical" href="${safeBase}/" />\n    <meta property="og:url" content="${safeBase}/" />\n  </head>`,
    );
  }
  return output;
}

function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: '관리자 인증이 필요합니다.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/admin/status', async (req: Request, res: Response) => {
    const envPass = getEnvAdminPassword();
    const stored = envPass ? null : await readStoredAdminAuth();
    const mode = envPass || stored ? 'login' : 'setup';
    const authenticated = verifySessionToken(extractBearerToken(req));
    res.json({
      enabled: process.env.VITE_ENABLE_ADMIN !== 'false',
      mode,
      source: envPass ? 'env' : stored ? 'claimed' : 'unclaimed',
      authenticated,
    });
  });

  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
      return;
    }

    if (getEnvAdminPassword()) {
      res.status(403).json({
        error: '서버 환경변수 ADMIN_PASSWORD가 이미 설정되어 있습니다.',
      });
      return;
    }

    const existing = await readStoredAdminAuth();
    if (existing) {
      res.status(409).json({
        error: '관리자 비밀번호가 이미 등록되어 있습니다. 로그인해 주세요.',
      });
      return;
    }

    const password =
      typeof (req.body as { password?: unknown })?.password === 'string'
        ? (req.body as { password: string }).password.trim()
        : '';

    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: '관리자 비밀번호는 6자 이상 128자 이하로 입력해 주세요.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(password, salt);
    const record: StoredAdminAuth = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      await ensureDataDir();
      await fs.writeFile(ADMIN_AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
        flag: 'wx',
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'EEXIST') {
        res.status(409).json({
          error: '관리자 비밀번호가 이미 등록되어 있습니다. 로그인해 주세요.',
        });
        return;
      }
      throw error;
    }

    clearAuthFailures(ip);
    res.status(201).json({ token: signSessionToken(), mode: 'login' });
  });

  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
      });
      return;
    }

    const password =
      typeof (req.body as { password?: unknown })?.password === 'string'
        ? (req.body as { password: string }).password.trim()
        : '';

    if (!password) {
      res.status(400).json({ error: '비밀번호를 입력해 주세요.' });
      return;
    }

    const envPass = getEnvAdminPassword();
    let valid = false;

    if (envPass) {
      valid = constantTimeStringEqual(password, envPass);
    } else {
      const stored = await readStoredAdminAuth();
      if (!stored) {
        res.status(409).json({
          error: '초기 관리자 비밀번호가 아직 설정되지 않았습니다.',
        });
        return;
      }
      valid = verifyScryptHash(password, stored);
    }

    if (!valid) {
      recordAuthFailure(ip);
      res.status(401).json({ error: '비밀번호가 일치하지 않습니다.' });
      return;
    }

    clearAuthFailures(ip);
    res.json({ token: signSessionToken() });
  });

  app.get('/api/portfolio', async (_req: Request, res: Response) => {
    const items = await readSavedPortfolio();
    res.json({
      items,
      source: items ? 'server' : 'default',
    });
  });

  app.put(
    '/api/portfolio',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      const rawItems = (req.body as { items?: unknown })?.items;
      if (!Array.isArray(rawItems) || rawItems.length > 200) {
        res.status(400).json({ error: '유효하지 않은 포트폴리오 목록입니다.' });
        return;
      }

      const validated: ValidatedPortfolioItem[] = [];
      const seenIds = new Set<string>();
      for (const candidate of rawItems) {
        const item = validatePortfolioItem(candidate);
        if (!item || seenIds.has(item.id)) {
          res.status(400).json({
            error: '포트폴리오 항목 형식 또는 ID가 올바르지 않습니다.',
          });
          return;
        }
        seenIds.add(item.id);
        validated.push(item);
      }

      await writeFileAtomic(PORTFOLIO_FILE, JSON.stringify(validated, null, 2));
      res.json({ items: validated, source: 'server' });
    },
  );

  app.delete(
    '/api/portfolio',
    requireAdminAuth,
    async (_req: Request, res: Response) => {
      try {
        await fs.unlink(PORTFOLIO_FILE);
      } catch (error) {
        if ((error as NodeJS.ErrnoException)?.code !== 'ENOENT') {
          throw error;
        }
      }
      res.json({ items: null, source: 'default' });
    },
  );

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (path.extname(req.path)) {
        res.status(404).end('Not Found');
        return;
      }
      try {
        const template = await fs.readFile(
          path.resolve(ROOT_DIR, 'index.html'),
          'utf8',
        );
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          template,
        );
        const withSeo = applyAbsoluteSeoUrls(
          transformed,
          resolvePublicBaseUrl(req),
        );
        res.status(200).set({ 'Content-Type': 'text/html' }).end(withSeo);
      } catch (error) {
        vite.ssrFixStacktrace(error as Error);
        next(error);
      }
    });
  } else {
    app.use(
      '/assets',
      express.static(path.resolve(DIST_DIR, 'assets'), {
        maxAge: '1y',
        immutable: true,
      }),
    );

    app.use(
      '/thumbnails',
      express.static(path.resolve(DIST_DIR, 'thumbnails'), {
        maxAge: '7d',
      }),
    );

    app.use(
      express.static(DIST_DIR, {
        index: false,
        maxAge: '1d',
      }),
    );

    // Fallback for public assets if copied or missing in dist root
    app.use(
      '/thumbnails',
      express.static(path.resolve(PUBLIC_DIR, 'thumbnails'), {
        maxAge: '7d',
      }),
    );

    const distHtml = await fs.readFile(
      path.resolve(DIST_DIR, 'index.html'),
      'utf8',
    );

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (path.extname(req.path)) {
        res.status(404).end('Not Found');
        return;
      }
      const withSeo = applyAbsoluteSeoUrls(distHtml, resolvePublicBaseUrl(req));
      res.status(200).set({ 'Content-Type': 'text/html' }).end(withSeo);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TK Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
