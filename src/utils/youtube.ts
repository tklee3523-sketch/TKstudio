import type { VideoAspect } from '../types/portfolio';

/** Extracts an 11-character YouTube video ID from a URL or raw ID string. */
export function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const patterns = [
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*?[&?]v=|[?&]v=)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return trimmed;
}

export function isYoutubeShortsUrl(input: string): boolean {
  return /youtube\.com\/shorts\//i.test(input);
}

export function getYoutubePreviewEmbedUrl(
  youtubeId: string,
  startSec?: number,
): string {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    controls: '0',
    fs: '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    cc_load_policy: '0',
    iv_load_policy: '3',
    enablejsapi: '1',
  });

  if (typeof startSec === 'number' && startSec > 0) {
    params.set('start', String(Math.floor(startSec)));
  }

  if (
    typeof window !== 'undefined' &&
    /^https?:\/\//.test(window.location.origin)
  ) {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

export function getYoutubeModalEmbedUrl(
  youtubeId: string,
  aspect: VideoAspect,
): string {
  const params = new URLSearchParams({
    autoplay: '1',
    controls: '0',
    fs: '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    cc_load_policy: '0',
    iv_load_policy: '3',
    enablejsapi: '1',
  });

  if (aspect === '9:16') {
    params.set('loop', '1');
    params.set('playlist', youtubeId);
  }

  if (
    typeof window !== 'undefined' &&
    /^https?:\/\//.test(window.location.origin)
  ) {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

export function sendYoutubeCommand(
  iframe: HTMLIFrameElement | null,
  func: string,
  args: unknown[] = [],
): void {
  const win = iframe?.contentWindow;
  if (!win) return;
  win.postMessage(
    JSON.stringify({
      event: 'command',
      func,
      args,
    }),
    '*',
  );
}

/** Force-disables YouTube captions even if the viewer's YouTube preference enables them. */
export function disableYoutubeCaptions(iframe: HTMLIFrameElement | null): void {
  sendYoutubeCommand(iframe, 'unloadModule', ['captions']);
  sendYoutubeCommand(iframe, 'unloadModule', ['cc']);
  sendYoutubeCommand(iframe, 'setOption', ['captions', 'track', {}]);
  sendYoutubeCommand(iframe, 'setOption', ['cc', 'track', {}]);
}

export interface YoutubeMessagePayload {
  event?: string;
  info?:
    | {
        playerState?: number;
        currentTime?: number;
        duration?: number;
        muted?: boolean;
      }
    | number;
}

export function isYoutubeOrigin(origin: string): boolean {
  return (
    origin === 'https://www.youtube.com' ||
    origin === 'https://www.youtube-nocookie.com'
  );
}

export function parseYoutubeMessage(
  rawData: unknown,
): YoutubeMessagePayload | null {
  try {
    const parsed =
      typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    if (parsed && typeof parsed === 'object') {
      return parsed as YoutubeMessagePayload;
    }
    return null;
  } catch {
    return null;
  }
}

/** Subscribes to YouTube IFrame API events and immediately disables captions. */
export function initYoutubePlayerBridge(
  iframe: HTMLIFrameElement | null,
  widgetId = 1,
): void {
  const win = iframe?.contentWindow;
  if (!win) return;
  win.postMessage(
    JSON.stringify({ event: 'listening', id: widgetId, channel: 'widget' }),
    '*',
  );
  sendYoutubeCommand(iframe, 'addEventListener', ['onReady']);
  sendYoutubeCommand(iframe, 'addEventListener', ['onStateChange']);
  disableYoutubeCaptions(iframe);
}

export function getYoutubeWatchUrl(
  youtubeId: string,
  aspect: VideoAspect,
): string {
  if (aspect === '9:16') {
    return `https://www.youtube.com/shorts/${encodeURIComponent(youtubeId)}`;
  }
  return `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`;
}

export function getThumbnailCandidates(
  youtubeId: string,
  localThumbnail?: string,
): string[] {
  const candidates: string[] = [];

  if (localThumbnail?.trim()) {
    candidates.push(localThumbnail.trim());
  }

  if (youtubeId?.trim()) {
    const id = extractYoutubeId(youtubeId);
    candidates.push(
      `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    );
  }

  return candidates;
}

/** Formats seconds into 24fps SMPTE timecode: HH:MM:SS:FF */
export function formatSMPTE(seconds: number, fps = 24): string {
  const safe = Math.max(0, seconds);
  const totalFrames = Math.floor(safe * fps);
  const frames = totalFrames % fps;
  const totalSeconds = Math.floor(totalFrames / fps);
  const secs = totalSeconds % 60;
  const mins = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

/** Formats seconds into compact MM:SS label for ruler & skimmer */
export function formatShortTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
