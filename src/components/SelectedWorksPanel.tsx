import { ExternalLink, Play, Smartphone, Tv } from 'lucide-react';
import type { TimelineClip } from '../types/portfolio';
import { formatShortTime } from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface SelectedWorksPanelProps {
  clips: TimelineClip[];
  activeClipId: string | null;
  onSelectClip: (clip: TimelineClip) => void;
  onOpenModal: (clip: TimelineClip) => void;
}

export function SelectedWorksPanel({
  clips,
  activeClipId,
  onSelectClip,
  onOpenModal,
}: SelectedWorksPanelProps) {
  return (
    <aside
      aria-label="Selected Works"
      className="studio-bin overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200">
            SELECTED WORKS
          </span>
          <span className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-400">
            {clips.length}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
          BIN
        </span>
      </div>

      <div className="studio-bin-list studio-scroll divide-y divide-white/6">
        {clips.map((clip, index) => {
          const isActive = clip.id === activeClipId;
          return (
            <div
              key={clip.id}
              onClick={() => onSelectClip(clip)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectClip(clip);
                }
              }}
              className={`group relative flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors sm:px-4 ${
                isActive
                  ? 'bg-white/[0.06]'
                  : 'hover:bg-white/[0.03]'
              }`}
            >
              {/* Active left accent bar */}
              {isActive && (
                <span className="absolute inset-y-0 left-0 w-0.5 bg-[#E5484D]" />
              )}

              {/* Compact Thumbnail */}
              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md border border-white/10 bg-zinc-900">
                <ThumbnailImage
                  youtubeId={clip.youtubeId}
                  localThumbnail={clip.localThumbnail}
                  alt={clip.title}
                />
                <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.2 font-mono text-[8px] tabular-nums text-zinc-200">
                  {clip.runtimeLabel}
                </span>
              </div>

              {/* Metadata */}
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                  <span className="text-zinc-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>·</span>
                  <span>{clip.trackCode}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5">
                    {clip.aspect === '9:16' ? (
                      <Smartphone className="h-2.5 w-2.5" />
                    ) : (
                      <Tv className="h-2.5 w-2.5" />
                    )}
                    {clip.aspect}
                  </span>
                  <span className="ml-auto tabular-nums text-zinc-600">
                    {formatShortTime(clip.startSec)}
                  </span>
                </div>

                <h2
                  className={`truncate font-display text-xs font-semibold sm:text-sm ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-200 group-hover:text-white'
                  }`}
                >
                  {clip.title}
                </h2>

                <p className="truncate text-[11px] text-zinc-400">
                  {clip.role} · {clip.year}
                </p>

                {clip.moreUrl && (
                  <a
                    href={clip.moreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex items-center gap-1 pt-0.5 font-mono text-[10px] text-zinc-400 transition-colors hover:text-zinc-100"
                  >
                    <span>{clip.moreLabel ?? '더보기'}</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>

              {/* Direct Play-with-Sound button */}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenModal(clip);
                }}
                aria-label={`Play ${clip.title} with sound`}
                title="Watch with Sound"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  isActive
                    ? 'border-white/25 bg-zinc-100 text-zinc-950 hover:bg-white'
                    : 'border-white/10 bg-[#18181B] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <Play className="ml-0.5 h-3 w-3 fill-current" />
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
