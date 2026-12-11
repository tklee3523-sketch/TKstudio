import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  VolumeX,
} from 'lucide-react';
import type { TimelineClip } from '../types/portfolio';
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
  onSetPlaying: (playing: boolean) => void;
  onTogglePlay: () => void;
  onPrevClip: () => void;
  onNextClip: () => void;
  onOpenModal: (clip: TimelineClip) => void;
}

const EXTERNAL_SYNC_GUARD_MS = 350;

export function ProgramMonitor({
  activeClip,
  currentTime,
  totalDuration,
  isPlaying,
  onSetPlaying,
  onTogglePlay,
  onPrevClip,
  onNextClip,
  onOpenModal,
}: ProgramMonitorProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const hasStartedRef = useRef(false);
  const lastCommandAtRef = useRef(0);
  const lastSyncedFromYoutubeRef = useRef<boolean | null>(null);

  isPlayingRef.current = isPlaying;

  // Debounce YouTube iframe mounting slightly so rapid timeline clicks/scrubbing stay smooth.
  const [debouncedClipId, setDebouncedClipId] = useState<string | null>(
    activeClip?.id ?? null,
  );

  useEffect(() => {
    hasStartedRef.current = false;
    lastSyncedFromYoutubeRef.current = null;
    if (!activeClip) {
      setDebouncedClipId(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedClipId(activeClip.id);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [activeClip?.id]);

  const syncYoutubePlayback = useCallback((playing: boolean) => {
    lastCommandAtRef.current = performance.now();
    sendYoutubeCommand(
      iframeRef.current,
      playing ? 'playVideo' : 'pauseVideo',
    );
  }, []);

  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    initYoutubePlayerBridge(iframe, 101);
    if (!isPlayingRef.current) {
      syncYoutubePlayback(false);
    }
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [syncYoutubePlayback]);

  // Listen to native YouTube player events (tap/click play, pause, end) and sync with timeline
  useEffect(() => {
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
        state === 3
      ) {
        disableYoutubeCaptions(iframeRef.current);
      }

      if (typeof state !== 'number') return;

      // Ignore transient echoes immediately after an external play/pause command
      const withinCommandGuard =
        performance.now() - lastCommandAtRef.current < EXTERNAL_SYNC_GUARD_MS;

      if (state === 1) {
        hasStartedRef.current = true;
        disableYoutubeCaptions(iframeRef.current);
        if (!withinCommandGuard && !isPlayingRef.current) {
          lastSyncedFromYoutubeRef.current = true;
          onSetPlaying(true);
        }
      } else if (state === 2) {
        if (
          !withinCommandGuard &&
          hasStartedRef.current &&
          isPlayingRef.current
        ) {
          lastSyncedFromYoutubeRef.current = false;
          onSetPlaying(false);
        }
      } else if (state === 0) {
        // Loop preview seamlessly when a short clip finishes inside its timeline segment
        if (isPlayingRef.current) {
          sendYoutubeCommand(iframeRef.current, 'seekTo', [0, true]);
          syncYoutubePlayback(true);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [debouncedClipId, onSetPlaying, syncYoutubePlayback]);

  // Push app-initiated play/pause changes (Space/K, transport buttons, timeline clicks) to YouTube
  useEffect(() => {
    if (lastSyncedFromYoutubeRef.current === isPlaying) {
      lastSyncedFromYoutubeRef.current = null;
      return;
    }
    syncYoutubePlayback(isPlaying);
  }, [isPlaying, debouncedClipId, syncYoutubePlayback]);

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
  const showIframe = debouncedClipId === activeClip.id;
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
          <span className="hidden items-center gap-1 font-mono text-[10px] text-zinc-400 sm:inline-flex">
            <VolumeX className="h-3 w-3 text-[#E5484D]" />
            <span>MUTED PREVIEW</span>
          </span>

          <button
            type="button"
            onClick={() => onOpenModal(activeClip)}
            aria-label={`Open ${activeClip.title} with sound`}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/6 px-2.5 py-1 font-mono text-[10px] font-medium text-zinc-100 transition-colors hover:border-white/35 hover:bg-white/12"
          >
            <Maximize2 className="h-3 w-3 text-[#E5484D]" />
            <span>Watch with Sound</span>
          </button>
        </div>
      </div>

      {/* Main Viewport: Native YouTube Embed directly interactive (touch/click synced with timeline) */}
      <div className="relative aspect-video w-full overflow-hidden bg-black">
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
                className="h-full w-full object-cover"
              />
              {showIframe && (
                <iframe
                  ref={iframeRef}
                  key={`${activeClip.id}-preview-v`}
                  src={getYoutubePreviewEmbedUrl(activeClip.youtubeId)}
                  title={`${activeClip.title} muted preview`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  onLoad={handleIframeLoad}
                  className="absolute inset-0 h-full w-full border-0"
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
              className="h-full w-full object-cover"
            />
            {showIframe && (
              <iframe
                ref={iframeRef}
                key={`${activeClip.id}-preview-h`}
                src={getYoutubePreviewEmbedUrl(activeClip.youtubeId)}
                title={`${activeClip.title} muted preview`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                onLoad={handleIframeLoad}
                className="absolute inset-0 h-full w-full border-0"
              />
            )}
          </div>
        )}

        {/* Bottom thin clip progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-0.5 bg-white/10">
          <div
            className="h-full bg-[#E5484D] transition-[width] duration-75"
            style={{ width: `${clipProgress}%` }}
          />
        </div>
      </div>

      {/* Metadata, SMPTE Timecode & NLE Transport Deck */}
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

        {/* SMPTE 24fps Timecode + External NLE Transport Controls */}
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
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={
                isPlaying ? 'Pause timeline (Space)' : 'Play timeline (Space)'
              }
              title={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-zinc-100 text-zinc-950 transition-colors hover:bg-white active:scale-95"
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
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
