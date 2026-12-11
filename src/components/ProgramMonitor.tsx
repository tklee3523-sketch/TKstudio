import { useEffect, useState } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  VolumeX,
} from 'lucide-react';
import type { PlayerMode, TimelineClip } from '../types/portfolio';
import {
  formatSMPTE,
  getYoutubePreviewEmbedUrl,
} from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface ProgramMonitorProps {
  activeClip: TimelineClip | null;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  playerMode: PlayerMode;
  onChangePlayerMode: (mode: PlayerMode) => void;
  onTogglePlay: () => void;
  onPrevClip: () => void;
  onNextClip: () => void;
  onOpenModal: (clip: TimelineClip) => void;
}

export function ProgramMonitor({
  activeClip,
  currentTime,
  totalDuration,
  isPlaying,
  playerMode,
  onChangePlayerMode,
  onTogglePlay,
  onPrevClip,
  onNextClip,
  onOpenModal,
}: ProgramMonitorProps) {
  // Debounce YouTube iframe mounting slightly so rapid timeline clicks/scrubbing stay smooth.
  const [debouncedClipId, setDebouncedClipId] = useState<string | null>(
    activeClip?.id ?? null,
  );

  useEffect(() => {
    if (!activeClip) {
      setDebouncedClipId(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedClipId(activeClip.id);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [activeClip?.id]);

  if (!activeClip) {
    return (
      <section
        aria-label="Program Monitor"
        className="overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            PGM MONITOR · NO SIGNAL
          </span>
        </div>
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-black text-zinc-500">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
            NO CLIPS IN THIS TRACK
          </p>
          <p className="text-xs text-zinc-600">
            다른 카테고리를 선택하거나 로컬 관리자 모드에서 프로젝트를 추가해 주세요.
          </p>
        </div>
      </section>
    );
  }

  const isVertical = activeClip.aspect === '9:16';
  const showIframe =
    playerMode === 'embed' && debouncedClipId === activeClip.id;
  const clipProgress = Math.min(
    100,
    Math.max(
      0,
      ((currentTime - activeClip.startSec) /
        Math.max(0.001, activeClip.endSec - activeClip.startSec)) *
        100,
    ),
  );

  return (
    <section
      aria-label="Program Monitor"
      className="overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      {/* Top Broadcast Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 sm:px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200">
            <span
              className={`h-2 w-2 rounded-full ${
                isPlaying
                  ? 'animate-pulse bg-[#E5484D]'
                  : 'bg-zinc-600'
              }`}
            />
            PGM MONITOR
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:inline-block" />
          <span className="rounded bg-white/6 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
            {activeClip.trackCode} · {activeClip.trackLabel}
          </span>
          <span className="hidden rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
            {activeClip.aspect}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
            <VolumeX className="h-3 w-3 text-[#E5484D]" />
            <span className="hidden sm:inline">MUTED PREVIEW</span>
          </span>

          {/* YT Embed | Studio Sim toggle */}
          <div
            role="group"
            aria-label="Preview playback mode"
            className="flex items-center rounded-md border border-white/10 bg-[#09090B] p-0.5 font-mono text-[10px]"
          >
            <button
              type="button"
              onClick={() => onChangePlayerMode('embed')}
              className={`rounded px-2 py-0.5 transition-colors ${
                playerMode === 'embed'
                  ? 'bg-zinc-100 font-semibold text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              YT Embed
            </button>
            <button
              type="button"
              onClick={() => onChangePlayerMode('sim')}
              className={`rounded px-2 py-0.5 transition-colors ${
                playerMode === 'sim'
                  ? 'bg-zinc-100 font-semibold text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Studio Sim
            </button>
          </div>
        </div>
      </div>

      {/* Main Viewport (16:9 stage; 9:16 shorts framed cleanly in center) */}
      <div className="group relative aspect-video w-full overflow-hidden bg-black">
        {/* Background Thumbnail / Studio Sim Layer */}
        {isVertical ? (
          <div className="relative flex h-full w-full items-center justify-center bg-[#060608]">
            {/* Subtle blurred ambient backdrop */}
            <div className="pointer-events-none absolute inset-0 opacity-20 blur-2xl">
              <ThumbnailImage
                youtubeId={activeClip.youtubeId}
                localThumbnail={activeClip.localThumbnail}
                alt=""
                loading="eager"
              />
            </div>

            {/* Crisp 9:16 vertical stage */}
            <div className="relative z-10 aspect-[9/16] h-full overflow-hidden border-x border-white/12 bg-black shadow-2xl">
              <ThumbnailImage
                youtubeId={activeClip.youtubeId}
                localThumbnail={activeClip.localThumbnail}
                alt={activeClip.title}
                loading="eager"
                className={`h-full w-full object-cover ${
                  playerMode === 'sim' && isPlaying ? 'animate-ken-burns' : ''
                }`}
              />
              {showIframe && (
                <iframe
                  key={`${activeClip.id}-preview-v`}
                  src={getYoutubePreviewEmbedUrl(activeClip.youtubeId)}
                  title={`${activeClip.title} muted preview`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] border-0"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full">
            <ThumbnailImage
              youtubeId={activeClip.youtubeId}
              localThumbnail={activeClip.localThumbnail}
              alt={activeClip.title}
              loading="eager"
              className={`h-full w-full object-cover ${
                playerMode === 'sim' && isPlaying ? 'animate-ken-burns' : ''
              }`}
            />
            {showIframe && (
              <iframe
                key={`${activeClip.id}-preview-h`}
                src={getYoutubePreviewEmbedUrl(activeClip.youtubeId)}
                title={`${activeClip.title} muted preview`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                className="pointer-events-none absolute inset-0 h-full w-full scale-[1.02] border-0"
              />
            )}
          </div>
        )}

        {/* Subtle Broadcast Safe-Area Corner Guides */}
        <div className="pointer-events-none absolute inset-3 z-20 sm:inset-4">
          <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-white/25" />
          <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-white/25" />
          <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-white/25" />
          <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-white/25" />
        </div>

        {/* Click overlay to open sound-enabled modal */}
        <button
          type="button"
          onClick={() => onOpenModal(activeClip)}
          aria-label={`Open ${activeClip.title} with sound`}
          className="absolute inset-0 z-20 flex items-end justify-end bg-gradient-to-t from-black/75 via-transparent to-black/20 p-3.5 text-left transition-colors hover:bg-black/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 sm:p-5"
        >
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-black/70 px-3 py-1.5 font-mono text-[11px] font-medium text-zinc-100 backdrop-blur-md transition-transform group-hover:scale-[1.02] group-hover:border-white/40 group-hover:bg-black/85">
            <Maximize2 className="h-3.5 w-3.5 text-[#E5484D]" />
            Watch with Sound
          </span>
        </button>

        {/* Bottom thin clip progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-white/10">
          <div
            className="h-full bg-[#E5484D] transition-[width] duration-75"
            style={{ width: `${clipProgress}%` }}
          />
        </div>
      </div>

      {/* Metadata & Transport Deck */}
      <div className="flex flex-col gap-3 border-t border-white/10 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            <span className="text-zinc-200">{activeClip.role}</span>
            <span>·</span>
            <span>{activeClip.client}</span>
            <span>·</span>
            <span>{activeClip.year}</span>
            <span>·</span>
            <span>RT {activeClip.runtimeLabel}</span>
          </div>
          <h1 className="truncate font-display text-base font-semibold tracking-tight text-white sm:text-lg">
            {activeClip.title}
          </h1>
          <p className="line-clamp-1 text-xs text-zinc-400">
            {activeClip.description}
          </p>
        </div>

        {/* Transport Controls + SMPTE 24fps Timecode */}
        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          <div className="rounded-md border border-white/10 bg-[#09090B] px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-100">
            <span>{formatSMPTE(currentTime)}</span>
            <span className="mx-1.5 text-zinc-600">/</span>
            <span className="text-zinc-500">{formatSMPTE(totalDuration)}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevClip}
              aria-label="Previous clip (J)"
              title="Previous clip (J)"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause timeline (Space)' : 'Play timeline (Space)'}
              title={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-zinc-100 text-zinc-950 transition-colors hover:bg-white"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={onNextClip}
              aria-label="Next clip (L)"
              title="Next clip (L)"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
