import type { VideoAspect } from '../types/portfolio';

export function getYoutubePreviewEmbedUrl(youtubeId: string): string {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    controls: '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    loop: '1',
    playlist: youtubeId,
  });

  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

export function getYoutubeModalEmbedUrl(
  youtubeId: string,
  aspect: VideoAspect,
): string {
  const params = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });

  if (aspect === '9:16') {
    params.set('loop', '1');
    params.set('playlist', youtubeId);
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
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

  if (localThumbnail) {
    candidates.push(localThumbnail);
  }

  if (youtubeId) {
    candidates.push(
      `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${youtubeId}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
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
