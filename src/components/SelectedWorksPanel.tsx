import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pencil,
  Plus,
  Smartphone,
  Trash2,
  Tv,
} from 'lucide-react';
import { TRACK_MAP } from '../data/portfolio';
import type { PortfolioCategory, TimelineClip } from '../types/portfolio';
import { formatShortTime, getYoutubeWatchUrl } from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface SelectedWorksPanelProps {
  clips: TimelineClip[];
  activeClipId: string | null;
  activeCategory: PortfolioCategory;
  isAdmin: boolean;
  onSelectClip: (clip: TimelineClip) => void;
  onAddProject: () => void;
  onEditProject: (clip: TimelineClip) => void;
  onDeleteProject: (id: string) => void;
  onMoveProject: (id: string, direction: -1 | 1) => void;
}

export function SelectedWorksPanel({
  clips,
  activeClipId,
  activeCategory,
  isAdmin,
  onSelectClip,
  onAddProject,
  onEditProject,
  onDeleteProject,
  onMoveProject,
}: SelectedWorksPanelProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const activeTrack =
    activeCategory === 'all' ? null : TRACK_MAP[activeCategory];

  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = window.setTimeout(() => setConfirmDeleteId(null), 2500);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteId]);

  useEffect(() => {
    if (!isAdmin) setConfirmDeleteId(null);
  }, [isAdmin]);
  return (
    <aside
      aria-label="Selected Works"
      className="studio-bin overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200">
            SELECTED WORKS
          </span>
          <span className="shrink-0 rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-400">
            {clips.length}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`max-w-[140px] truncate rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
              activeTrack
                ? 'border-white/20 bg-white/10 text-zinc-100'
                : 'border-white/10 bg-white/[0.04] text-zinc-400'
            }`}
            title={
              activeTrack
                ? `${activeTrack.code} · ${activeTrack.label}`
                : 'All Tracks'
            }
          >
            {activeTrack ? `${activeTrack.code} · ${activeTrack.label}` : 'ALL'}
          </span>

          {isAdmin && (
            <button
              type="button"
              onClick={onAddProject}
              className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          )}
        </div>
      </div>

      <LayoutGroup>
        <div className="studio-bin-list studio-scroll">
          <div className="relative overflow-hidden divide-y divide-white/6">
            <AnimatePresence mode="popLayout" initial={false}>
              {clips.map((clip, index) => {
                const isActive = clip.id === activeClipId;
                return (
                  <motion.div
                    key={clip.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={`group relative flex items-center gap-2 px-3.5 py-2.5 transition-colors sm:px-4 ${
                      isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    {/* Active left accent bar */}
                    {isActive && (
                      <motion.span
                        layoutId="active-bin-bar"
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-y-0 left-0 w-0.5 bg-[#E5484D]"
                      />
                    )}

                    {/* Primary selectable clip button (no nested interactive controls) */}
                    <button
                      type="button"
                      onClick={() => onSelectClip(clip)}
                      aria-current={isActive ? 'true' : undefined}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      {/* Compact Thumbnail */}
                      <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md border border-white/10 bg-zinc-900">
                        <ThumbnailImage
                          youtubeId={clip.youtubeId}
                          localThumbnail={clip.localThumbnail}
                          alt=""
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
                          <span aria-hidden="true">·</span>
                          <span>{clip.trackCode}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5">
                            {clip.aspect === '9:16' ? (
                              <Smartphone className="h-2.5 w-2.5" aria-hidden="true" />
                            ) : (
                              <Tv className="h-2.5 w-2.5" aria-hidden="true" />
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
                      </div>
                    </button>

                  {/* Action Buttons */}
                  <div className="flex shrink-0 items-center gap-1">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={(event) => {
                            event.stopPropagation();
                            onMoveProject(clip.id, -1);
                          }}
                          aria-label={`Move ${clip.title} up`}
                          title="Move up"
                          className="flex h-7 w-6 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-400 transition-colors hover:border-white/30 hover:text-white disabled:pointer-events-none disabled:opacity-30"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === clips.length - 1}
                          onClick={(event) => {
                            event.stopPropagation();
                            onMoveProject(clip.id, 1);
                          }}
                          aria-label={`Move ${clip.title} down`}
                          title="Move down"
                          className="flex h-7 w-6 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-400 transition-colors hover:border-white/30 hover:text-white disabled:pointer-events-none disabled:opacity-30"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onEditProject(clip);
                          }}
                          aria-label={`Edit ${clip.title}`}
                          title="Edit"
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (confirmDeleteId === clip.id) {
                              setConfirmDeleteId(null);
                              onDeleteProject(clip.id);
                            } else {
                              setConfirmDeleteId(clip.id);
                            }
                          }}
                          aria-label={
                            confirmDeleteId === clip.id
                              ? `Confirm delete ${clip.title}`
                              : `Delete ${clip.title}`
                          }
                          title={
                            confirmDeleteId === clip.id
                              ? 'Click again to delete'
                              : 'Delete'
                          }
                          className={`flex h-7 items-center justify-center rounded-md border transition-colors ${
                            confirmDeleteId === clip.id
                              ? 'border-[#E5484D] bg-[#E5484D] px-1.5 font-mono text-[10px] font-semibold text-white'
                              : 'w-7 border-white/10 bg-[#18181B] text-zinc-400 hover:border-[#E5484D]/60 hover:text-[#E5484D]'
                          }`}
                        >
                          {confirmDeleteId === clip.id ? (
                            'Del?'
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </button>
                      </>
                    )}

                    <a
                      href={
                        clip.moreUrl ||
                        getYoutubeWatchUrl(clip.youtubeId, clip.aspect)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      aria-label={
                        clip.moreUrl
                          ? (clip.moreLabel ?? '외부 링크 열기')
                          : `${clip.title} YouTube에서 보기`
                      }
                      title={
                        clip.moreUrl
                          ? (clip.moreLabel ?? '더보기')
                          : 'YouTube에서 보기'
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {clips.length === 0 && (
            <div className="px-4 py-10 text-center font-mono text-xs text-zinc-500">
              No projects in this track.
            </div>
          )}
          </div>
        </div>
      </LayoutGroup>
    </aside>
  );
}
