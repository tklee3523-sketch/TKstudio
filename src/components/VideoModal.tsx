import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
import type { TimelineClip } from '../types/portfolio';
import {
  disableYoutubeCaptions,
  getYoutubeModalEmbedUrl,
  getYoutubeWatchUrl,
  initYoutubePlayerBridge,
} from '../utils/youtube';

interface VideoModalProps {
  clip: TimelineClip | null;
  onClose: () => void;
}

export function VideoModal({ clip, onClose }: VideoModalProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    initYoutubePlayerBridge(iframe, 202);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, []);

  // Keep captions disabled by default when YouTube initializes or starts playback
  useEffect(() => {
    if (!clip) return;

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube.com' &&
        event.origin !== 'https://www.youtube-nocookie.com'
      ) {
        return;
      }
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;

      let data: {
        event?: string;
        info?: { playerState?: number } | number;
      };
      try {
        data =
          typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }

      const state =
        typeof data.info === 'number'
          ? data.info
          : typeof data.info === 'object' && data.info
            ? data.info.playerState
            : undefined;

      if (
        data.event === 'onReady' ||
        data.event === 'initialDelivery' ||
        state === 1 ||
        state === 3
      ) {
        disableYoutubeCaptions(iframeRef.current);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [clip]);

  // Body scroll lock & Escape key close
  useEffect(() => {
    if (!clip) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [clip, onClose]);

  const isVertical = clip?.aspect === '9:16';

  return (
    <AnimatePresence>
      {clip && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={clip.title}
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
            className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-xl border border-white/15 bg-[#111113] shadow-2xl ${
              isVertical
                ? 'max-w-[min(420px,calc(74dvh*9/16))]'
                : 'max-w-[min(56rem,calc(74dvh*16/9))]'
            }`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
                  {clip.title}
                </p>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {clip.trackCode} · {clip.role} · {clip.year} · {clip.aspect}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={getYoutubeWatchUrl(clip.youtubeId, clip.aspect)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close video modal"
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-white/5 text-zinc-200 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Native YouTube Player: clip top/bottom chrome via vertical overscan, keep center controls interactive */}
            <div
              className={`relative w-full overflow-hidden bg-black ${
                isVertical ? 'aspect-[9/16]' : 'aspect-video'
              }`}
            >
              <iframe
                ref={iframeRef}
                key={clip.id}
                src={getYoutubeModalEmbedUrl(clip.youtubeId, clip.aspect)}
                title={clip.title}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                onLoad={handleIframeLoad}
                className="absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0"
              />
            </div>

            {/* Planning Note & Archive Link Footer */}
            {(clip.description || clip.moreUrl) && (
              <div className="flex flex-col gap-2 border-t border-white/10 bg-[#0D0D10] px-4 py-2.5 text-xs leading-relaxed text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
                <span>{clip.description}</span>
                {clip.moreUrl && (
                  <a
                    href={clip.moreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-zinc-200 transition-colors hover:text-white"
                  >
                    <span>{clip.moreLabel ?? '더보기'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
