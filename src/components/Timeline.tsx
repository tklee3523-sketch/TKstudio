import { useCallback, useEffect, useRef, useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { TRACKS } from '../data/portfolio';
import type { PortfolioCategory, TimelineClip } from '../types/portfolio';
import { formatShortTime } from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface TimelineProps {
  clips: TimelineClip[];
  totalDuration: number;
  currentTime: number;
  activeClipId: string | null;
  activeCategory: PortfolioCategory;
  onSelectCategory: (category: PortfolioCategory) => void;
  onActivateClip: (clip: TimelineClip, timeSec?: number) => void;
  onSeek: (timeSec: number) => void;
  onOpenModal: (clip: TimelineClip) => void;
}

interface HoverState {
  timeSec: number;
  percent: number;
  clip: TimelineClip | null;
  isDisabledClip: boolean;
  clientX: number;
  clientY: number;
}

export function Timeline({
  clips,
  totalDuration,
  currentTime,
  activeClipId,
  activeCategory,
  onSelectCategory,
  onActivateClip,
  onSeek,
  onOpenModal,
}: TimelineProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lanesRef = useRef<HTMLDivElement | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPointerType, setScrubPointerType] = useState<string>('mouse');
  const [hoverState, setHoverState] = useState<HoverState | null>(null);
  const [hoveredDisabledClip, setHoveredDisabledClip] =
    useState<TimelineClip | null>(null);

  const enabledClips =
    activeCategory === 'all'
      ? clips
      : clips.filter((c) => c.category === activeCategory);

  // Wider timeline scale so short-form clips remain clearly visible while long clips are capped
  const pxPerSec =
    totalDuration > 300
      ? 6.5
      : totalDuration > 120
        ? 8.5
        : totalDuration > 45
          ? 12
          : 20;
  const minTimelineWidthPx = Math.max(0, Math.round(totalDuration * pxPerSec));

  // Manual jump to the currently playing playhead position
  const handleScrollToPlayhead = useCallback(() => {
    const scroller = scrollContainerRef.current;
    const canvas = lanesRef.current;
    if (!scroller || !canvas || totalDuration <= 0) return;

    const canvasWidth = canvas.offsetWidth;
    if (canvasWidth <= scroller.clientWidth + 1) return;

    const playheadX =
      Math.min(1, Math.max(0, currentTime / totalDuration)) * canvasWidth;
    const maxScrollLeft = Math.max(0, canvasWidth - scroller.clientWidth);
    const targetLeft = Math.min(
      maxScrollLeft,
      Math.max(0, playheadX - scroller.clientWidth / 2),
    );
    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [currentTime, totalDuration]);

  const getTimeFromClientX = useCallback(
    (clientX: number): { timeSec: number; percent: number } => {
      const el = lanesRef.current;
      if (!el) return { timeSec: 0, percent: 0 };
      const rect = el.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)),
      );
      return {
        timeSec: ratio * totalDuration,
        percent: ratio * 100,
      };
    },
    [totalDuration],
  );

  const getClipAtTime = useCallback(
    (timeSec: number): TimelineClip | null => {
      if (enabledClips.length === 0) return null;
      return (
        enabledClips.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ??
        null
      );
    },
    [enabledClips],
  );

  // Drag scrubbing on the timeline ruler/tracks (supports touch & pointercancel)
  useEffect(() => {
    if (!isScrubbing) return;

    const handleMove = (event: PointerEvent) => {
      const { timeSec, percent } = getTimeFromClientX(event.clientX);
      onSeek(timeSec);
      const clip = getClipAtTime(timeSec);
      setHoverState({
        timeSec,
        percent,
        clip,
        isDisabledClip: false,
        clientX: event.clientX,
        clientY: event.clientY,
      });
    };

    const handleEnd = () => {
      setIsScrubbing(false);
      if (scrubPointerType === 'touch') {
        setHoverState(null);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isScrubbing, scrubPointerType, getTimeFromClientX, getClipAtTime, onSeek]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const { timeSec, percent } = getTimeFromClientX(event.clientX);
    onSeek(timeSec);
    setScrubPointerType(event.pointerType);
    setIsScrubbing(true);
    if (event.pointerType === 'touch') {
      const clip = getClipAtTime(timeSec);
      setHoverState({
        timeSec,
        percent,
        clip,
        isDisabledClip: false,
        clientX: event.clientX,
        clientY: event.clientY,
      });
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const { timeSec, percent } = getTimeFromClientX(event.clientX);
    const enabledClip = getClipAtTime(timeSec);
    const previewClip = hoveredDisabledClip ?? enabledClip;
    setHoverState({
      timeSec,
      percent,
      clip: previewClip,
      isDisabledClip: Boolean(hoveredDisabledClip),
      clientX: event.clientX,
      clientY: event.clientY,
    });
  };

  const handlePointerLeave = () => {
    setHoveredDisabledClip(null);
    if (!isScrubbing) {
      setHoverState(null);
    }
  };

  const playheadPercent = Math.min(
    100,
    Math.max(0, (currentTime / Math.max(0.001, totalDuration)) * 100),
  );

  // Ruler ticks at clean fixed intervals matched to the wider timeline scale
  const tickIntervalSec =
    totalDuration <= 90 ? 15 : 30;
  const ticks: Array<{ sec: number; percent: number }> = [];
  for (let sec = 0; sec <= totalDuration; sec += tickIntervalSec) {
    ticks.push({
      sec,
      percent: (sec / Math.max(0.001, totalDuration)) * 100,
    });
  }
  const lastTick = ticks[ticks.length - 1];
  if (!lastTick || totalDuration - lastTick.sec >= tickIntervalSec * 0.4) {
    ticks.push({ sec: totalDuration, percent: 100 });
  }

  // Compute viewport-clamped popover coordinates when hovering a clip
  const renderPopover = () => {
    if (!hoverState?.clip || isScrubbing) return null;
    const clip = hoverState.clip;
    const isVertical = clip.aspect === '9:16';
    const cardWidth = isVertical ? 128 : 220;
    const cardHeight = isVertical ? 268 : 182;
    const margin = 14;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const left = Math.min(
      Math.max(margin, hoverState.clientX - cardWidth / 2),
      vw - cardWidth - margin,
    );
    const preferTop = hoverState.clientY - cardHeight - 18;
    const top = preferTop > 12 ? preferTop : hoverState.clientY + 18;

    return (
      <div
        className="pointer-events-none fixed z-50 overflow-hidden rounded-lg border border-white/20 bg-[#111113]/95 shadow-2xl backdrop-blur-md"
        style={{
          left: `${left}px`,
          top: `${top}px`,
          width: `${cardWidth}px`,
        }}
      >
        <div
          className={`relative w-full overflow-hidden bg-black ${
            isVertical ? 'aspect-[9/16]' : 'aspect-video'
          }`}
        >
          <ThumbnailImage
            youtubeId={clip.youtubeId}
            localThumbnail={clip.localThumbnail}
            alt={clip.title}
            loading="eager"
          />
          <span className="absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] font-medium text-zinc-200">
            {clip.trackCode} · {clip.aspect}
          </span>
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-zinc-200">
            {formatShortTime(hoverState.timeSec)}
          </span>
        </div>
        <div className="space-y-0.5 px-2.5 py-2">
          <div className="flex items-center justify-between gap-1.5">
            <p className="truncate font-display text-xs font-semibold text-white">
              {clip.title}
            </p>
            {hoverState.isDisabledClip && (
              <span className="shrink-0 rounded bg-[#E5484D]/20 px-1 py-0.5 font-mono text-[8px] font-semibold uppercase text-[#E5484D]">
                Switch
              </span>
            )}
          </div>
          <p className="truncate font-mono text-[10px] text-zinc-400">
            {hoverState.isDisabledClip
              ? `Click to solo ${clip.trackCode} · ${clip.trackLabel}`
              : clip.role}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Multi-track NLE Timeline"
      className="shrink-0 select-none overflow-hidden rounded-xl border border-white/10 bg-[#111113]"
    >
      {/* Timeline Header Bar */}
      <div className="studio-timeline-header flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-300">
            SEQUENCE TIMELINE
          </span>
          {isScrubbing && scrubPointerType === 'touch' && hoverState ? (
            <span className="truncate rounded bg-[#E5484D]/20 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-100">
              {formatShortTime(hoverState.timeSec)}
              {hoverState.clip ? ` · ${hoverState.clip.title}` : ''}
            </span>
          ) : (
            <>
              <span className="studio-timeline-hint hidden font-mono text-[10px] text-zinc-500 sm:inline">
                Click to jump · Double-click clip for sound
              </span>
              <span className="studio-timeline-hint truncate font-mono text-[10px] text-zinc-500 sm:hidden">
                Drag to scrub
              </span>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleScrollToPlayhead}
            aria-label="플레이 중인 위치로 스크롤"
            title="플레이 중인 위치로 스크롤"
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#18181B] px-2 py-0.5 font-mono text-[10px] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95"
          >
            <LocateFixed className="h-3 w-3 text-[#E5484D]" />
            <span>현재 위치</span>
          </button>
          <span className="font-mono text-[10px] tabular-nums text-zinc-500">
            24 FPS · {enabledClips.length}
            {activeCategory !== 'all' ? `/${clips.length}` : ''} CLIPS
          </span>
        </div>
      </div>

      {/* Main Grid: Left Track Labels + Right Interactive Lanes */}
      <div className="studio-timeline-grid grid grid-cols-[84px_minmax(0,1fr)] sm:grid-cols-[128px_minmax(0,1fr)]">
        {/* Left Track Header Column — synced with Header category filter */}
        <div className="border-r border-white/10 bg-[#0D0D10]">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            title="Show all tracks"
            className={`studio-timeline-ruler-btn flex h-7 w-full items-center justify-between border-b border-white/10 px-2.5 text-left font-mono text-[10px] uppercase tracking-wider transition-colors sm:px-3 ${
              activeCategory === 'all'
                ? 'text-zinc-300'
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="studio-timeline-tracks-text">TRACKS</span>
            {activeCategory !== 'all' && (
              <span className="rounded bg-white/10 px-1 py-0.5 text-[8px] text-zinc-200">
                ALL
              </span>
            )}
          </button>
          {TRACKS.map((track) => {
            const isSelectedTrack = activeCategory === track.id;
            const isTrackDisabled =
              activeCategory !== 'all' && activeCategory !== track.id;
            const isPlayingTrack = enabledClips.some(
              (c) => c.id === activeClipId && c.category === track.id,
            );

            return (
              <button
                key={track.id}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelectedTrack ? 'all' : track.id)
                }
                aria-pressed={isSelectedTrack}
                title={
                  isSelectedTrack
                    ? `Click again to return to All (${track.label})`
                    : `Activate ${track.label} track`
                }
                className={`studio-timeline-track-btn relative flex h-[var(--studio-track-h)] w-full items-center gap-2 border-b border-white/6 px-2.5 text-left transition-all last:border-b-0 sm:px-3 ${
                  isSelectedTrack
                    ? 'bg-white/[0.08] text-white'
                    : isTrackDisabled
                      ? 'opacity-35 hover:bg-white/[0.03] hover:opacity-75'
                      : 'hover:bg-white/[0.04]'
                }`}
              >
                {(isSelectedTrack || isPlayingTrack) && (
                  <span
                    className={`absolute inset-y-0 left-0 w-0.5 ${
                      isSelectedTrack ? 'bg-[#E5484D]' : 'bg-white/30'
                    }`}
                  />
                )}
                <span
                  className={`studio-timeline-track-code rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                    isSelectedTrack
                      ? 'border-[#E5484D] bg-[#E5484D] text-white'
                      : isPlayingTrack
                        ? 'border-white/25 bg-zinc-800 text-white'
                        : 'border-white/10 bg-zinc-900 text-zinc-300'
                  }`}
                >
                  {track.code}
                </span>
                <span
                  className={`studio-timeline-track-label truncate text-[11px] font-medium transition-colors ${
                    isSelectedTrack || isPlayingTrack
                      ? 'text-zinc-100'
                      : 'text-zinc-400'
                  }`}
                >
                  {track.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Interactive Timeline Lanes (Horizontally Scrollable Ruler + Tracks + Playhead + Skimmer) */}
        <div
          ref={scrollContainerRef}
          className="studio-scroll overflow-x-auto overflow-y-hidden bg-[#0A0A0D]"
        >
          <div
            ref={lanesRef}
            role="slider"
            tabIndex={0}
            aria-label="타임라인 재생 위치"
            aria-valuemin={0}
            aria-valuemax={Math.floor(totalDuration)}
            aria-valuenow={Math.floor(currentTime)}
            aria-valuetext={`${formatShortTime(currentTime)} / ${formatShortTime(totalDuration)}`}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 15 : 5;
              if (event.key === 'ArrowLeft') {
                event.preventDefault();
                onSeek(Math.max(0, currentTime - step));
              } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                onSeek(Math.min(totalDuration, currentTime + step));
              } else if (event.key === 'Home') {
                event.preventDefault();
                onSeek(0);
              } else if (event.key === 'End') {
                event.preventDefault();
                onSeek(Math.max(0, totalDuration - 0.1));
              }
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              width: minTimelineWidthPx > 0 ? `${minTimelineWidthPx}px` : '100%',
              minWidth: '100%',
            }}
            className="relative cursor-pointer touch-pan-x overflow-hidden bg-[#0A0A0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
          >
          {/* Timecode Ruler */}
          <div className="studio-timeline-ruler relative h-7 border-b border-white/10 bg-[#0E0E11]">
            {ticks.map((tick, idx) => (
              <div
                key={idx}
                className="pointer-events-none absolute top-0 flex h-full flex-col justify-end"
                style={{
                  left: `${tick.percent}%`,
                  transform:
                    idx === ticks.length - 1
                      ? 'translateX(-100%)'
                      : idx === 0
                        ? 'none'
                        : 'translateX(-50%)',
                }}
              >
                <span className="px-1 font-mono text-[9px] tabular-nums text-zinc-500">
                  {formatShortTime(tick.sec)}
                </span>
                <span className="mx-auto h-1.5 w-px bg-white/15" />
              </div>
            ))}
          </div>

          {/* Track Lanes */}
          <div className="relative">
            {/* Subtle vertical grid guides */}
            <div className="pointer-events-none absolute inset-0">
              {ticks.slice(1, -1).map((tick, idx) => (
                <span
                  key={idx}
                  className="absolute inset-y-0 w-px bg-white/[0.04]"
                  style={{ left: `${tick.percent}%` }}
                />
              ))}
            </div>

            {TRACKS.map((track) => {
              const trackClips = clips.filter((c) => c.category === track.id);
              const isTrackDisabled =
                activeCategory !== 'all' && activeCategory !== track.id;

              return (
                <div
                  key={track.id}
                  className={`relative h-[var(--studio-track-h)] border-b border-white/6 transition-opacity last:border-b-0 ${
                    isTrackDisabled ? 'bg-[#070709]/80' : ''
                  }`}
                >
                  {trackClips.map((clip) => {
                    const leftPct = (clip.startSec / totalDuration) * 100;
                    const widthPct =
                      ((clip.endSec - clip.startSec) / totalDuration) * 100;
                    const isActive = !isTrackDisabled && clip.id === activeClipId;
                    const localProgress = isActive
                      ? Math.min(
                          100,
                          Math.max(
                            0,
                            ((currentTime - clip.startSec) /
                              Math.max(0.001, clip.endSec - clip.startSec)) *
                              100,
                          ),
                        )
                      : 0;

                    return (
                      <div
                        key={clip.id}
                        onPointerEnter={(event) => {
                          if (event.pointerType === 'touch') return;
                          if (isTrackDisabled) {
                            setHoveredDisabledClip(clip);
                          }
                        }}
                        onPointerLeave={() => {
                          if (isTrackDisabled) {
                            setHoveredDisabledClip((prev) =>
                              prev?.id === clip.id ? null : prev,
                            );
                          }
                        }}
                        onPointerDown={(event) => {
                          if (!isTrackDisabled) return;
                          if (event.pointerType === 'mouse' && event.button !== 0) {
                            return;
                          }
                          event.stopPropagation();
                          const { timeSec } = getTimeFromClientX(event.clientX);
                          setHoveredDisabledClip(null);
                          onActivateClip(clip, timeSec);
                        }}
                        onDoubleClick={(event) => {
                          event.stopPropagation();
                          if (isTrackDisabled) {
                            onActivateClip(clip);
                          }
                          onOpenModal(clip);
                        }}
                        title={
                          isTrackDisabled
                            ? `Switch to ${clip.trackCode} ${clip.trackLabel} and play "${clip.title}"`
                            : clip.title
                        }
                        className={`studio-timeline-clip group/clip absolute bottom-1.5 top-1.5 overflow-hidden rounded-md border transition-all ${
                          isTrackDisabled
                            ? 'cursor-pointer border-white/8 bg-[#101013] opacity-25 grayscale hover:border-white/30 hover:opacity-65 hover:grayscale-0'
                            : isActive
                              ? 'border-white/40 bg-[#1F1F24]'
                              : 'border-white/12 bg-[#16161A] hover:border-white/25 hover:bg-[#1C1C21]'
                        }`}
                        style={{
                          left: `calc(${leftPct}% + 1px)`,
                          width: `max(4px, calc(${widthPct}% - 2px))`,
                        }}
                      >
                        {/* Inline clip thumbnail backdrop visible directly on the timeline */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <ThumbnailImage
                            youtubeId={clip.youtubeId}
                            localThumbnail={clip.localThumbnail}
                            alt=""
                            className={`h-full w-full object-cover transition-opacity duration-200 ${
                              isActive
                                ? 'opacity-50'
                                : 'opacity-30 group-hover/clip:opacity-45'
                            }`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0E]/85 via-[#0B0B0E]/55 to-[#0B0B0E]/80" />
                        </div>

                        {/* Active clip left accent bar */}
                        {isActive && (
                          <span className="pointer-events-none absolute inset-y-0 left-0 z-20 w-0.5 bg-[#E5484D]" />
                        )}

                        {/* Subtle played-portion fill */}
                        {isActive && (
                          <span
                            className="pointer-events-none absolute inset-y-0 left-0 z-10 bg-[#E5484D]/18"
                            style={{ width: `${localProgress}%` }}
                          />
                        )}

                        <div className="studio-timeline-clip-inner relative z-10 flex h-full items-center gap-1.5 pr-1.5">
                          {/* Crisp leading thumbnail frame inside the timeline clip */}
                          <div className="studio-timeline-clip-thumb relative h-full w-10 shrink-0 overflow-hidden border-r border-white/15 bg-black sm:w-12">
                            <ThumbnailImage
                              youtubeId={clip.youtubeId}
                              localThumbnail={clip.localThumbnail}
                              alt={clip.title}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <span
                            className={`studio-timeline-clip-title min-w-0 flex-1 truncate text-[11px] font-medium drop-shadow-sm ${
                              isActive
                                ? 'text-white'
                                : 'text-zinc-200 group-hover/clip:text-white'
                            }`}
                          >
                            {clip.title}
                          </span>
                          <span className="studio-timeline-clip-aspect hidden shrink-0 rounded bg-black/55 px-1 py-0.5 font-mono text-[9px] text-zinc-300 sm:inline">
                            {clip.aspect}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Independent Hover Skimmer Bar (does NOT pause playback) */}
          {hoverState && (
            <div
              className="pointer-events-none absolute inset-y-0 z-20"
              style={{ left: `${hoverState.percent}%` }}
            >
              <div className="absolute inset-y-0 -translate-x-1/2 border-l border-white/45" />
              <div className="absolute top-0.5 -translate-x-1/2 rounded bg-zinc-100/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold tabular-nums text-zinc-950 shadow">
                {formatShortTime(hoverState.timeSec)}
              </div>
            </div>
          )}

          {/* Active Auto-Playing Playhead (#E5484D) */}
          <div
            className="pointer-events-none absolute inset-y-0 z-30"
            style={{ left: `${playheadPercent}%` }}
          >
            {/* Playhead cap */}
            <div className="absolute top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-b-sm bg-[#E5484D] shadow" />
            {/* Playhead vertical line */}
            <div className="absolute inset-y-0 w-[1.5px] -translate-x-1/2 bg-[#E5484D]" />
          </div>
          </div>
        </div>
      </div>

      {/* Cursor-following Thumbnail Popover */}
      {renderPopover()}
    </section>
  );
}
