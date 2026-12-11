import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
import type { TimelineClip } from '../types/portfolio';
import {
  getYoutubeModalEmbedUrl,
  getYoutubeWatchUrl,
} from '../utils/youtube';

interface VideoModalProps {
  clip: TimelineClip | null;
  onClose: () => void;
}

export function VideoModal({ clip, onClose }: VideoModalProps) {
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
            className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-[#111113] shadow-2xl ${
              isVertical ? 'max-w-[400px]' : 'max-w-4xl'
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

            {/* Video Player */}
            <div
              className={`w-full bg-black ${
                isVertical ? 'aspect-[9/16] max-h-[78vh]' : 'aspect-video'
              }`}
            >
              <iframe
                src={getYoutubeModalEmbedUrl(clip.youtubeId, clip.aspect)}
                title={clip.title}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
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
