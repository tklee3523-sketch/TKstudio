import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, Lock, ShieldCheck, X } from 'lucide-react';
import { TRACKS } from '../data/portfolio';
import { useDialogFocus } from '../hooks/useDialogFocus';
import type { AdminAuthMode, StorageMode } from '../hooks/usePortfolioStore';
import type {
  PortfolioItem,
  TrackCategory,
  VideoAspect,
} from '../types/portfolio';
import { extractYoutubeId, isYoutubeShortsUrl } from '../utils/youtube';

export type AdminModalState =
  | { type: 'auth' }
  | { type: 'add' }
  | { type: 'edit'; item: PortfolioItem }
  | { type: 'export'; json: string }
  | null;

interface AdminModalProps {
  state: AdminModalState;
  storageMode: StorageMode;
  adminMode: AdminAuthMode;
  onClose: () => void;
  onAuthSuccess: () => void;
  onSetupAdmin: (password: string) => Promise<void>;
  onLoginAdmin: (password: string) => Promise<void>;
  onSaveAdd: (item: Omit<PortfolioItem, 'id'>) => void;
  onSaveEdit: (item: PortfolioItem) => void;
}

const EMPTY_FORM = {
  title: '',
  client: 'TK Studio',
  role: '기획 · 촬영 · 편집',
  year: String(new Date().getFullYear()),
  category: 'production' as TrackCategory,
  aspect: '16:9' as VideoAspect,
  youtubeInput: '',
  localThumbnail: '',
  previewStartSec: '0',
  previewDuration: '8',
  runtimeLabel: '16:9',
  description: '',
  moreUrl: '',
  moreLabel: '',
};

export function AdminModal({
  state,
  storageMode,
  adminMode,
  onClose,
  onAuthSuccess,
  onSetupAdmin,
  onLoginAdmin,
  onSaveAdd,
  onSaveEdit,
}: AdminModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const youtubeErrorId = useId();
  const [form, setForm] = useState(EMPTY_FORM);
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useDialogFocus(Boolean(state), dialogRef);

  // Reset form only when modal state identity changes (not on onClose re-renders)
  useEffect(() => {
    if (!state) return;

    if (state.type === 'edit') {
      const { item } = state;
      setForm({
        title: item.title,
        client: item.client,
        role: item.role,
        year: item.year,
        category: item.category,
        aspect: item.aspect,
        youtubeInput: item.youtubeId,
        localThumbnail: item.localThumbnail ?? '',
        previewStartSec: String(item.previewStartSec ?? 0),
        previewDuration: String(item.previewDuration),
        runtimeLabel: item.runtimeLabel,
        description: item.description,
        moreUrl: item.moreUrl ?? '',
        moreLabel: item.moreLabel ?? '',
      });
    } else if (state.type === 'add') {
      setForm(EMPTY_FORM);
    } else if (state.type === 'auth') {
      setAuthPassword('');
      setAuthConfirmPassword('');
      setIsAuthSubmitting(false);
    }

    setCopied(false);
    setErrorMessage(null);
  }, [state]);

  // Escape key handler (body scroll lock & focus trap handled by useDialogFocus)
  useEffect(() => {
    if (!state) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [state, onClose]);

  const parsedYoutubeId = extractYoutubeId(form.youtubeInput);
  const hasInvalidYoutubeInput =
    form.youtubeInput.trim().length > 0 && !parsedYoutubeId;

  const handleYoutubeInputChange = (value: string) => {
    const shorts = isYoutubeShortsUrl(value);
    setErrorMessage(null);
    setForm((prev) => ({
      ...prev,
      youtubeInput: value,
      aspect: shorts ? '9:16' : prev.aspect,
      category: shorts ? 'short-form' : prev.category,
      runtimeLabel:
        shorts && prev.runtimeLabel === '16:9' ? '9:16' : prev.runtimeLabel,
    }));
  };

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = authPassword.trim();
    if (!trimmed) {
      setErrorMessage('관리자 비밀번호를 입력해 주세요.');
      return;
    }

    if (adminMode === 'setup') {
      if (trimmed.length < 6) {
        setErrorMessage('비밀번호는 최소 6자 이상으로 설정해 주세요.');
        return;
      }
      if (trimmed !== authConfirmPassword.trim()) {
        setErrorMessage('비밀번호 확인이 일치하지 않습니다.');
        return;
      }
    }

    setIsAuthSubmitting(true);
    setErrorMessage(null);
    try {
      if (adminMode === 'setup') {
        await onSetupAdmin(trimmed);
      } else {
        await onLoginAdmin(trimmed);
      }
      onAuthSuccess();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '인증 처리에 실패했습니다.',
      );
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!state || state.type === 'export' || state.type === 'auth') return;
    if (!form.title.trim()) {
      setErrorMessage('프로젝트 제목을 입력해 주세요.');
      return;
    }
    if (!parsedYoutubeId || !/^[a-zA-Z0-9_-]{11}$/.test(parsedYoutubeId)) {
      setErrorMessage('유효한 YouTube URL 또는 11자리 영상 ID를 입력해 주세요.');
      return;
    }

    const startSec = Math.max(0, Math.floor(Number(form.previewStartSec) || 0));

    const payload: Omit<PortfolioItem, 'id'> = {
      title: form.title.trim(),
      client: form.client.trim() || 'TK Studio',
      role: form.role.trim() || '기획 · 편집',
      year: form.year.trim() || String(new Date().getFullYear()),
      category: form.category,
      aspect: form.aspect,
      youtubeId: parsedYoutubeId,
      localThumbnail: form.localThumbnail.trim() || undefined,
      previewStartSec: startSec > 0 ? startSec : undefined,
      previewDuration: Math.max(2, Math.floor(Number(form.previewDuration) || 8)),
      runtimeLabel: form.runtimeLabel.trim() || form.aspect,
      description: form.description.trim(),
      moreUrl: form.moreUrl.trim() || undefined,
      moreLabel: form.moreLabel.trim() || undefined,
    };

    if (state.type === 'edit') {
      onSaveEdit({ ...payload, id: state.item.id });
    } else {
      onSaveAdd(payload);
    }
    onClose();
  };

  const handleCopyJson = async () => {
    if (!state || state.type !== 'export') return;
    try {
      await navigator.clipboard.writeText(state.json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadJson = () => {
    if (!state || state.type !== 'export') return;
    const blob = new Blob([state.json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tk-portfolio-items.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const modeBadge =
    storageMode === 'server'
      ? 'ADMIN MODE · SERVER API'
      : 'LOCAL ADMIN MODE · localStorage';

  const modalTitle =
    state?.type === 'auth'
      ? adminMode === 'setup'
        ? 'Initial Admin Setup'
        : 'Admin Sign In'
      : state?.type === 'export'
        ? 'Export Portfolio JSON'
        : state?.type === 'edit'
          ? 'Edit Project'
          : 'Add New Project';

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className={`flex max-h-[88vh] w-full flex-col overflow-hidden rounded-xl border border-white/15 bg-[#111113] shadow-2xl ${
              state.type === 'auth' ? 'max-w-md' : 'max-w-2xl'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#E5484D]">
                  {modeBadge}
                </p>
                <h2
                  id={titleId}
                  className="font-display text-base font-semibold text-white"
                >
                  {modalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin modal"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-white/5 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            {state.type === 'auth' ? (
              <form
                onSubmit={(e) => void handleAuthSubmit(e)}
                className="space-y-4 p-4 text-xs"
              >
                <div className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-[#09090B] p-3 text-zinc-300">
                  {adminMode === 'setup' ? (
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]" />
                  ) : (
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]" />
                  )}
                  <p className="leading-relaxed text-zinc-400">
                    {adminMode === 'setup'
                      ? '아직 서버 관리자 비밀번호가 설정되지 않았습니다. 최초 1회 비밀번호를 등록하면 서버 API를 통해 안전하게 포트폴리오를 편집할 수 있습니다. (AI Studio Secrets에 ADMIN_PASSWORD가 설정되면 해당 값이 우선 적용됩니다.)'
                      : '서버 관리자 비밀번호를 입력해 편집 모드를 활성화합니다.'}
                  </p>
                </div>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {adminMode === 'setup' ? 'New Admin Password *' : 'Admin Password *'}
                  </span>
                  <input
                    type="password"
                    required
                    autoComplete={
                      adminMode === 'setup' ? 'new-password' : 'current-password'
                    }
                    value={authPassword}
                    onChange={(e) => {
                      setAuthPassword(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder="6자 이상 비밀번호 입력"
                    className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                  />
                </label>

                {adminMode === 'setup' && (
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Confirm Password *
                    </span>
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      value={authConfirmPassword}
                      onChange={(e) => {
                        setAuthConfirmPassword(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder="비밀번호 재입력"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>
                )}

                {errorMessage && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="rounded-md border border-[#E5484D]/40 bg-[#E5484D]/10 px-3 py-2 font-mono text-[11px] text-[#E5484D]"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md border border-white/12 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAuthSubmitting}
                    className="rounded-md bg-zinc-100 px-4 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-50"
                  >
                    {isAuthSubmitting
                      ? 'Verifying...'
                      : adminMode === 'setup'
                        ? 'Claim & Unlock'
                        : 'Unlock Admin'}
                  </button>
                </div>
              </form>
            ) : state.type === 'export' ? (
              <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                <p className="text-xs text-zinc-400">
                  현재{' '}
                  <code className="font-mono text-zinc-200">
                    {storageMode === 'server' ? '/api/portfolio' : 'localStorage'}
                  </code>
                  에 반영된 포트폴리오 항목입니다. JSON을 복사하거나 다운로드해{' '}
                  <code className="font-mono text-zinc-200">
                    src/data/portfolio.ts
                  </code>
                  에 영구 반영할 수 있습니다.
                </p>
                <pre className="studio-scroll min-h-[260px] flex-1 overflow-auto rounded-lg border border-white/10 bg-[#09090B] p-3 font-mono text-[11px] leading-relaxed text-zinc-200">
                  {state.json}
                </pre>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#18181B] px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .json
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy JSON
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="studio-scroll flex-1 space-y-3.5 overflow-y-auto p-4 text-xs"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Title *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="예: 기획·촬영·편집 단독 진행"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        YouTube URL or Video ID *
                      </span>
                      {parsedYoutubeId && (
                        <span className="font-mono text-[10px] text-zinc-400">
                          ID:{' '}
                          <strong className="text-zinc-200">
                            {parsedYoutubeId}
                          </strong>
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      aria-invalid={hasInvalidYoutubeInput}
                      aria-describedby={
                        hasInvalidYoutubeInput ? youtubeErrorId : undefined
                      }
                      value={form.youtubeInput}
                      onChange={(e) => handleYoutubeInputChange(e.target.value)}
                      placeholder="https://youtu.be/... 또는 https://youtube.com/shorts/... 또는 ID"
                      className={`w-full rounded-md border bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none ${
                        hasInvalidYoutubeInput
                          ? 'border-[#E5484D]/70 focus:border-[#E5484D]'
                          : 'border-white/12 focus:border-white/35'
                      }`}
                    />
                    {hasInvalidYoutubeInput && (
                      <p
                        id={youtubeErrorId}
                        role="alert"
                        className="font-mono text-[10px] text-[#E5484D]"
                      >
                        유효한 YouTube URL 또는 11자리 영상 ID 형식이 아닙니다.
                      </p>
                    )}
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Track Category
                    </span>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value as TrackCategory,
                        }))
                      }
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 focus:border-white/35 focus:outline-none"
                    >
                      {TRACKS.map((track) => (
                        <option key={track.id} value={track.id}>
                          {track.code} · {track.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Aspect Ratio
                    </span>
                    <select
                      value={form.aspect}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          aspect: e.target.value as VideoAspect,
                        }))
                      }
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 focus:border-white/35 focus:outline-none"
                    >
                      <option value="16:9">16:9 (Landscape)</option>
                      <option value="9:16">9:16 (Shorts / Vertical)</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Role
                    </span>
                    <input
                      type="text"
                      value={form.role}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, role: e.target.value }))
                      }
                      placeholder="기획 · 촬영 · 편집"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Client / Channel
                    </span>
                    <input
                      type="text"
                      value={form.client}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, client: e.target.value }))
                      }
                      placeholder="TK Studio"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Year
                    </span>
                    <input
                      type="text"
                      value={form.year}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, year: e.target.value }))
                      }
                      placeholder="2026"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Runtime Label
                    </span>
                    <input
                      type="text"
                      value={form.runtimeLabel}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          runtimeLabel: e.target.value,
                        }))
                      }
                      placeholder="03:25 또는 00:30"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Highlight Start (sec)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={86400}
                      value={form.previewStartSec}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          previewStartSec: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Video Duration (sec)
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={86400}
                      value={form.previewDuration}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          previewDuration: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Local / Custom Thumbnail URL (Optional — falls back to YouTube)
                    </span>
                    <input
                      type="text"
                      value={form.localThumbnail}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          localThumbnail: e.target.value,
                        }))
                      }
                      placeholder="/thumbnails/custom-thumb.webp"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Description
                    </span>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="기획 의도 및 제작 설명"
                      className="w-full resize-none rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      More Archive URL (Optional)
                    </span>
                    <input
                      type="url"
                      value={form.moreUrl}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, moreUrl: e.target.value }))
                      }
                      placeholder="https://youtube.com/playlist?list=..."
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 font-mono text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      More Archive Label (Optional)
                    </span>
                    <input
                      type="text"
                      value={form.moreLabel}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          moreLabel: e.target.value,
                        }))
                      }
                      placeholder="재생목록 더보기"
                      className="w-full rounded-md border border-white/12 bg-[#09090B] px-3 py-2 text-zinc-100 placeholder:text-zinc-600 focus:border-white/35 focus:outline-none"
                    />
                  </label>
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="rounded-md border border-[#E5484D]/40 bg-[#E5484D]/10 px-3 py-2 font-mono text-[11px] text-[#E5484D]"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md border border-white/12 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-zinc-100 px-4 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    {state.type === 'edit' ? 'Save Changes' : 'Add Project'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
