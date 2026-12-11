import { useCallback, useEffect, useRef, useState } from 'react';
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
  disableYoutubeCaptions,
  formatSMPTE,
  getYoutubePreviewEmbedUrl,
  initYoutubePlayerBridge,
  sendYoutubeCommand,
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

const CONTROLS_AUTO_HIDE_MS = 2200;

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
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [controlsVisible, setControlsVisible] = useState(false);
  const [iframePlaying, setIframePlaying] = useState(false);

  // Debounce YouTube iframe mounting slightly so rapid timeline clicks/scrubbing stay smooth.
  const [debouncedClipId, setDebouncedClipId] = useState<string | null>(
    activeClip?.id ?? null,
  );

  useEffect(() => {
    setIframePlaying(false);
    if (!activeClip) {
      setDebouncedClipId(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedClipId(activeClip.id);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [activeClip?.id]);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
      hideTimerRef.current = null;
    }, CONTROLS_AUTO_HIDE_MS);
  }, [clearHideTimer]);

  const revealControls = useCallback(
    (autoHide: boolean) => {
      setControlsVisible(true);
      if (autoHide) {
        scheduleHide();
      } else {
        clearHideTimer();
      }
    },
    [scheduleHide, clearHideTimer],
  );

  // Keep controls visible while paused; auto-hide after timeout once playing resumes.
  useEffect(() => {
    if (!isPlaying) {
      clearHideTimer();
      setControlsVisible(true);
    } else if (controlsVisible) {
      scheduleHide();
    }
  }, [isPlaying, controlsVisible, clearHideTimer, scheduleHide]);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  const syncYoutubePlayback = useCallback((playing: boolean) => {
    sendYoutubeCommand(
      iframeRef.current,
      playing ? 'playVideo' : 'pauseVideo',
    );
  }, []);

  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    initYoutubePlayerBridge(iframe, 101);
    if (!isPlaying) {
      syncYoutubePlayback(false);
    }
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [isPlaying, syncYoutubePlayback]);

  // Disable captions again when YouTube finishes loading or begins playback
  useEffect(() => {
    if (playerMode !== 'embed') return;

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

      if (state === 1) {
        setIframePlaying(true);
        disableYoutubeCaptions(iframeRef.current);
      } else if (state === 0) {
        setIframePlaying(false);
      } else if (
        data.event === 'onReady' ||
        data.event === 'initialDelivery' ||
        state === 3
      ) {
        disableYoutubeCaptions(iframeRef.current);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [playerMode, debouncedClipId]);

  useEffect(() => {
    if (playerMode !== 'embed') return;
    syncYoutubePlayback(isPlaying);
  }, [isPlaying, playerMode, debouncedClipId, syncYoutubePlayback]);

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
  const shouldShowControls = !isPlaying || controlsVisible;
  const clipProgress = Math.min(
    100,
    Math.max(
      0,
      ((currentTime - activeClip.startSec) /
        Math.max(0.001, activeClip.endSec - activeClip.startSec)) *
        100,
    ),
  );

  const handleViewportClick = () => {
    const nextPlaying = !isPlaying;
    onTogglePlay();
    revealControls(nextPlaying);
  };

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
                isPlaying ? 'animate-pulse bg-[#E5484D]' : 'bg-zinc-600'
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

      {/* Main Viewport: click/tap anywhere to toggle Play/Pause; mouse hover or click reveals controls and auto-hides while playing */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleViewportClick}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') {
            revealControls(isPlaying);
          }
        }}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse') {
            revealControls(isPlaying);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse' && isPlaying) {
            clearHideTimer();
            setControlsVisible(false);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleViewportClick();
          }
        }}
        aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
        className="relative aspect-video w-full cursor-pointer select-none overflow-hidden bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
      >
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
                  ref={iframeRef}
                  key={`${activeClip.id}-preview-v`}
                  src={getYoutubePreviewEmbedUrl(activeClip.youtubeId)}
                  title={`${activeClip.title} muted preview`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  onLoad={handleIframeLoad}
                  className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-200 ${
                    iframePlaying ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full overflow-hidden">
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
                ref={iframeRef}
                key={`${activeClip.id}-preview-h`}
                src={getYoutubePreviewEmbedUrl(activeClip.youtubeId)}
                title={`${activeClip.title} muted preview`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                onLoad={handleIframeLoad}
                className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-200 ${
                  iframePlaying ? 'opacity-100' : 'opacity-0'
                }`}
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

        {/* Center Video Player Controls Overlay:
            - Always visible while paused
            - Revealed on hover or click while playing, then auto-hides after CONTROLS_AUTO_HIDE_MS */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-t from-black/70 via-black/15 to-black/20 transition-opacity duration-250 ${
            shouldShowControls
              ? isPlaying
                ? 'opacity-100'
                : 'bg-black/45 opacity-100'
              : 'opacity-0'
          }`}
        >
          <div
            className={`flex items-center gap-3 sm:gap-4 ${
              shouldShowControls ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onPrevClip();
                revealControls(true);
              }}
              aria-label="Previous clip (J)"
              title="Previous clip (J)"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-zinc-200 backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:bg-black/80 hover:text-white active:scale-95 sm:h-10 sm:w-10"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleViewportClick();
              }}
              aria-label={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
              title={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/95 text-zinc-950 shadow-2xl backdrop-blur-md transition-transform hover:scale-105 hover:bg-white active:scale-95 sm:h-16 sm:w-16"
            >
              {isPlaying ? (
                <Pause className="h-6 w-6 fill-current sm:h-7 sm:w-7" />
              ) : (
                <Play className="ml-0.5 h-6 w-6 fill-current sm:h-7 sm:w-7" />
              )}
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onNextClip();
                revealControls(true);
              }}
              aria-label="Next clip (L)"
              title="Next clip (L)"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-zinc-200 backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:bg-black/80 hover:text-white active:scale-95 sm:h-10 sm:w-10"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Dedicated Sound Modal Trigger (bottom-right, stops propagation so it doesn't toggle play/pause) */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenModal(activeClip);
          }}
          aria-label={`Open ${activeClip.title} with sound`}
          className={`absolute bottom-3.5 right-3.5 z-30 inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-black/75 px-3 py-1.5 font-mono text-[11px] font-medium text-zinc-100 backdrop-blur-md transition-all hover:scale-[1.02] hover:border-white/40 hover:bg-black/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:bottom-4 sm:right-4 ${
            shouldShowControls
              ? 'opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
        >
          <Maximize2 className="h-3.5 w-3.5 text-[#E5484D]" />
          <span>Watch with Sound</span>
        </button>

        {/* Bottom thin clip progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-white/10">
          <div
            className="h-full bg-[#E5484D] transition-[width] duration-75"
            style={{ width: `${clipProgress}%` }}
          />
        </div>
      </div>

      {/* Metadata & SMPTE Timecode Bar */}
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

        {/* SMPTE 24fps Timecode */}
        <div className="flex shrink-0 items-center justify-end">
          <div className="rounded-md border border-white/10 bg-[#09090B] px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-100">
            <span>{formatSMPTE(currentTime)}</span>
            <span className="mx-1.5 text-zinc-600">/</span>
            <span className="text-zinc-500">{formatSMPTE(totalDuration)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
