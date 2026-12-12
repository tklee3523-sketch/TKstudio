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
  canPrevClip: boolean;
  canNextClip: boolean;
  isPrevRestart: boolean;
  restartSignal: number;
  onSetPlaying: (playing: boolean) => void;
  onTogglePlay: () => void;
  onPrevClip: () => void;
  onNextClip: () => void;
  onOpenModal: (clip: TimelineClip) => void;
}

const EXTERNAL_SYNC_GUARD_MS = 350;
const BRIDGE_HANDSHAKE_INTERVAL_MS = 250;
const BRIDGE_HANDSHAKE_MAX_ATTEMPTS = 20;
const IDLE_HIDE_MS = 2500;
const IFRAME_REVEAL_DELAY_MS = 650;
const RESUME_COVER_HOLD_MS = 1200;

export function ProgramMonitor({
  activeClip,
  currentTime,
  totalDuration,
  isPlaying,
  canPrevClip,
  canNextClip,
  isPrevRestart,
  restartSignal,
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
  const bridgeConnectedRef = useRef(false);
  const handshakeTimerRef = useRef<number | null>(null);

  const hideOverlayTimerRef = useRef<number | null>(null);
  const iframeRevealTimerRef = useRef<number | null>(null);
  const nativeCoverUntilRef = useRef(0);
  const lastYoutubeStateRef = useRef<number | null>(null);
  const awaitingPlayConfirmRef = useRef(false);
  const prevIsPlayingRef = useRef(isPlaying);
  const isKeyboardFocusRef = useRef(false);
  const isHoveringControlsRef = useRef(false);
  const isPointerInsideRef = useRef(false);
  const lastPointerTypeRef = useRef<string>('mouse');

  const [isOverlayVisible, setIsOverlayVisible] = useState(!isPlaying);
  const [isIframeVisible, setIsIframeVisible] = useState(false);

  isPlayingRef.current = isPlaying;

  const isYoutubeHoldingNativeUi = useCallback(() => {
    if (!isPlayingRef.current) return true;
    if (awaitingPlayConfirmRef.current) return true;
    if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) return true;
    return false;
  }, []);

  const stopHandshake = useCallback(() => {
    if (handshakeTimerRef.current !== null) {
      window.clearInterval(handshakeTimerRef.current);
      handshakeTimerRef.current = null;
    }
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideOverlayTimerRef.current !== null) {
      window.clearTimeout(hideOverlayTimerRef.current);
      hideOverlayTimerRef.current = null;
    }
  }, []);

  const clearIframeRevealTimer = useCallback(() => {
    if (iframeRevealTimerRef.current !== null) {
      window.clearTimeout(iframeRevealTimerRef.current);
      iframeRevealTimerRef.current = null;
    }
  }, []);

  const getRemainingNativeCoverMs = useCallback(() => {
    return Math.max(0, nativeCoverUntilRef.current - performance.now());
  }, []);

  const extendNativeCover = useCallback((holdMs = RESUME_COVER_HOLD_MS) => {
    const target = performance.now() + holdMs;
    if (target > nativeCoverUntilRef.current) {
      nativeCoverUntilRef.current = target;
    }
  }, []);

  const scheduleHideOverlay = useCallback(
    (delayMs = IDLE_HIDE_MS) => {
      clearHideTimer();
      const effectiveDelay = Math.max(delayMs, getRemainingNativeCoverMs());
      hideOverlayTimerRef.current = window.setTimeout(() => {
        if (
          isPlayingRef.current &&
          !isKeyboardFocusRef.current &&
          !isHoveringControlsRef.current
        ) {
          if (isYoutubeHoldingNativeUi()) {
            scheduleHideOverlay(Math.max(500, getRemainingNativeCoverMs()));
            return;
          }
          const remaining = getRemainingNativeCoverMs();
          if (remaining > 0) {
            scheduleHideOverlay(remaining);
            return;
          }
          setIsOverlayVisible(false);
        }
      }, effectiveDelay);
    },
    [clearHideTimer, getRemainingNativeCoverMs, isYoutubeHoldingNativeUi],
  );

  const hideOverlayRespectingNativeCover = useCallback(() => {
    if (
      !isPlayingRef.current ||
      isKeyboardFocusRef.current ||
      isHoveringControlsRef.current
    ) {
      return;
    }
    if (isYoutubeHoldingNativeUi()) {
      scheduleHideOverlay(Math.max(500, getRemainingNativeCoverMs()));
      return;
    }
    const remaining = getRemainingNativeCoverMs();
    if (remaining > 0) {
      scheduleHideOverlay(remaining);
      return;
    }
    clearHideTimer();
    setIsOverlayVisible(false);
  }, [
    clearHideTimer,
    getRemainingNativeCoverMs,
    isYoutubeHoldingNativeUi,
    scheduleHideOverlay,
  ]);

  const showOverlay = useCallback(
    (delayMs = IDLE_HIDE_MS) => {
      setIsOverlayVisible(true);
      if (
        !isPlayingRef.current ||
        isKeyboardFocusRef.current ||
        isHoveringControlsRef.current
      ) {
        clearHideTimer();
        return;
      }
      scheduleHideOverlay(delayMs);
    },
    [clearHideTimer, scheduleHideOverlay],
  );

  // Persist overlay when paused; hold briefly through native YouTube fade-out when resuming
  useEffect(() => {
    const resumed = !prevIsPlayingRef.current && isPlaying;
    prevIsPlayingRef.current = isPlaying;

    if (!isPlaying) {
      awaitingPlayConfirmRef.current = false;
      clearIframeRevealTimer();
      clearHideTimer();
      setIsOverlayVisible(true);
      return;
    }

    if (resumed) {
      if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
        awaitingPlayConfirmRef.current = true;
        extendNativeCover(RESUME_COVER_HOLD_MS);
        setIsOverlayVisible(true);
        if (!isKeyboardFocusRef.current && !isHoveringControlsRef.current) {
          scheduleHideOverlay(RESUME_COVER_HOLD_MS);
        }
      } else if (
        !isKeyboardFocusRef.current &&
        !isHoveringControlsRef.current &&
        !isPointerInsideRef.current
      ) {
        setIsOverlayVisible(false);
      } else if (
        isOverlayVisible &&
        !isKeyboardFocusRef.current &&
        !isHoveringControlsRef.current
      ) {
        scheduleHideOverlay(IDLE_HIDE_MS);
      }
      return;
    }

    if (
      isOverlayVisible &&
      !isKeyboardFocusRef.current &&
      !isHoveringControlsRef.current
    ) {
      scheduleHideOverlay(IDLE_HIDE_MS);
    }
  }, [
    isPlaying,
    isOverlayVisible,
    clearHideTimer,
    clearIframeRevealTimer,
    extendNativeCover,
    scheduleHideOverlay,
  ]);

  useEffect(() => {
    return () => {
      clearHideTimer();
      clearIframeRevealTimer();
      stopHandshake();
    };
  }, [clearHideTimer, clearIframeRevealTimer, stopHandshake]);

  // Debounce YouTube iframe mounting slightly so rapid timeline clicks/scrubbing stay smooth.
  const [debouncedClipId, setDebouncedClipId] = useState<string | null>(
    activeClip?.id ?? null,
  );

  useEffect(() => {
    hasStartedRef.current = false;
    lastYoutubeStateRef.current = null;
    awaitingPlayConfirmRef.current = false;
    lastSyncedFromYoutubeRef.current = null;
    bridgeConnectedRef.current = false;
    nativeCoverUntilRef.current = 0;
    clearIframeRevealTimer();
    setIsIframeVisible(false);
    clearHideTimer();
    if (
      !isPlayingRef.current ||
      isPointerInsideRef.current ||
      isKeyboardFocusRef.current
    ) {
      setIsOverlayVisible(true);
    } else {
      setIsOverlayVisible(false);
    }
    stopHandshake();
    if (!activeClip) {
      setDebouncedClipId(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedClipId(activeClip.id);
    }, 150);
    return () => {
      window.clearTimeout(timer);
      clearIframeRevealTimer();
      stopHandshake();
    };
  }, [activeClip?.id, clearHideTimer, clearIframeRevealTimer, stopHandshake]);

  const syncYoutubePlayback = useCallback(
    (playing: boolean) => {
      lastCommandAtRef.current = performance.now();
      if (playing) {
        if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
          awaitingPlayConfirmRef.current = true;
          extendNativeCover(RESUME_COVER_HOLD_MS);
        }
      } else {
        awaitingPlayConfirmRef.current = false;
      }
      sendYoutubeCommand(
        iframeRef.current,
        playing ? 'playVideo' : 'pauseVideo',
      );
    },
    [extendNativeCover],
  );

  // Restart current YouTube preview to 0:00 when Prev triggers current-clip restart
  useEffect(() => {
    if (restartSignal === 0) return;
    lastCommandAtRef.current = performance.now();
    extendNativeCover(RESUME_COVER_HOLD_MS);
    sendYoutubeCommand(iframeRef.current, 'seekTo', [0, true]);
    sendYoutubeCommand(iframeRef.current, 'playVideo');
    if (isPointerInsideRef.current || isKeyboardFocusRef.current) {
      showOverlay(IDLE_HIDE_MS);
    }
  }, [restartSignal, extendNativeCover, showOverlay]);

  const handleIframeLoad = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    bridgeConnectedRef.current = false;
    stopHandshake();

    let attempts = 0;
    const pingBridge = () => {
      const currentIframe = iframeRef.current;
      if (!currentIframe || bridgeConnectedRef.current) {
        stopHandshake();
        return;
      }
      attempts += 1;
      initYoutubePlayerBridge(currentIframe, 101);
      if (attempts >= BRIDGE_HANDSHAKE_MAX_ATTEMPTS) {
        stopHandshake();
      }
    };

    pingBridge();
    handshakeTimerRef.current = window.setInterval(
      pingBridge,
      BRIDGE_HANDSHAKE_INTERVAL_MS,
    );

    if (!isPlayingRef.current) {
      syncYoutubePlayback(false);
    }
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [stopHandshake, syncYoutubePlayback]);

  // Listen to YouTube player events (captions disable, seamless loop, fallback state sync)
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

      if (!bridgeConnectedRef.current) {
        bridgeConnectedRef.current = true;
        stopHandshake();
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

      const prevYoutubeState = lastYoutubeStateRef.current;
      lastYoutubeStateRef.current = state;

      const withinCommandGuard =
        performance.now() - lastCommandAtRef.current < EXTERNAL_SYNC_GUARD_MS;

      if (state === 1) {
        const isInitialStart = !hasStartedRef.current;
        const resumedFromPause =
          hasStartedRef.current &&
          (prevYoutubeState === 2 || awaitingPlayConfirmRef.current);
        awaitingPlayConfirmRef.current = false;
        hasStartedRef.current = true;
        disableYoutubeCaptions(iframeRef.current);

        if (isInitialStart) {
          // Hold clean thumbnail briefly while YouTube's initial fade-in settles, then reveal playing iframe
          clearIframeRevealTimer();
          iframeRevealTimerRef.current = window.setTimeout(() => {
            if (isPlayingRef.current && lastYoutubeStateRef.current === 1) {
              setIsIframeVisible(true);
            }
          }, IFRAME_REVEAL_DELAY_MS);
        } else {
          clearIframeRevealTimer();
          setIsIframeVisible(true);
          if (resumedFromPause) {
            nativeCoverUntilRef.current =
              performance.now() + RESUME_COVER_HOLD_MS;
            if (!isKeyboardFocusRef.current && !isHoveringControlsRef.current) {
              scheduleHideOverlay(RESUME_COVER_HOLD_MS);
            }
          }
        }

        if (!withinCommandGuard && !isPlayingRef.current) {
          lastSyncedFromYoutubeRef.current = true;
          onSetPlaying(true);
        }
      } else if (state === 3 || state === -1 || state === 5) {
        if (!hasStartedRef.current) {
          clearIframeRevealTimer();
          setIsIframeVisible(false);
        }
      } else if (state === 2) {
        clearIframeRevealTimer();
        clearHideTimer();
        setIsOverlayVisible(true);
        if (
          !withinCommandGuard &&
          hasStartedRef.current &&
          isPlayingRef.current
        ) {
          lastSyncedFromYoutubeRef.current = false;
          onSetPlaying(false);
        }
      } else if (state === 0) {
        if (isPlayingRef.current) {
          sendYoutubeCommand(iframeRef.current, 'seekTo', [0, true]);
          syncYoutubePlayback(true);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [
    clearHideTimer,
    clearIframeRevealTimer,
    debouncedClipId,
    onSetPlaying,
    scheduleHideOverlay,
    stopHandshake,
    syncYoutubePlayback,
  ]);

  // Push app-initiated play/pause changes (overlay, Space/K, transport deck, timeline) to YouTube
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
  const overlayShown = !isPlaying || isOverlayVisible;
  const prevTitle = isPrevRestart
    ? '처음부터 다시 재생 (J)'
    : '이전 클립 (J)';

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

      {/* Main Viewport: Custom Controller Overlay covering native YouTube center control */}
      <div
        role="region"
        aria-label={`${activeClip.title} 플레이어`}
        tabIndex={0}
        onFocus={(event) => {
          const isKeyboard =
            event.target instanceof HTMLElement &&
            event.target.matches(':focus-visible');
          isKeyboardFocusRef.current = isKeyboard;
          setIsOverlayVisible(true);
          if (
            isKeyboard ||
            !isPlayingRef.current ||
            isHoveringControlsRef.current
          ) {
            clearHideTimer();
          } else {
            scheduleHideOverlay(IDLE_HIDE_MS);
          }
        }}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
            return;
          }
          isKeyboardFocusRef.current = false;
          if (!isPointerInsideRef.current && !isHoveringControlsRef.current) {
            hideOverlayRespectingNativeCover();
          } else if (isPlayingRef.current && !isHoveringControlsRef.current) {
            scheduleHideOverlay(IDLE_HIDE_MS);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && isPlayingRef.current) {
            isKeyboardFocusRef.current = false;
            hideOverlayRespectingNativeCover();
            (document.activeElement as HTMLElement | null)?.blur();
            return;
          }
          if (
            event.key === 'Enter' &&
            event.target === event.currentTarget
          ) {
            event.preventDefault();
            onTogglePlay();
            showOverlay(IDLE_HIDE_MS);
            return;
          }
          if (
            event.key === 'Tab' ||
            event.key === 'ArrowLeft' ||
            event.key === 'ArrowRight'
          ) {
            isKeyboardFocusRef.current = true;
            setIsOverlayVisible(true);
            clearHideTimer();
          }
        }}
        onPointerEnter={(event) => {
          lastPointerTypeRef.current = event.pointerType;
          if (event.pointerType !== 'touch') {
            isPointerInsideRef.current = true;
            showOverlay(IDLE_HIDE_MS);
          }
        }}
        onPointerMove={(event) => {
          lastPointerTypeRef.current = event.pointerType;
          if (event.pointerType !== 'touch') {
            isPointerInsideRef.current = true;
            showOverlay(IDLE_HIDE_MS);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch') {
            isPointerInsideRef.current = false;
            isHoveringControlsRef.current = false;
            hideOverlayRespectingNativeCover();
          }
        }}
        onPointerDown={(event) => {
          lastPointerTypeRef.current = event.pointerType;
          isKeyboardFocusRef.current = false;
        }}
        onClick={() => {
          if (lastPointerTypeRef.current === 'touch') {
            if (!isPlayingRef.current) {
              return;
            }
            if (!isOverlayVisible) {
              showOverlay(IDLE_HIDE_MS);
            } else {
              hideOverlayRespectingNativeCover();
            }
            return;
          }
          onTogglePlay();
          showOverlay(IDLE_HIDE_MS);
        }}
        className={`relative aspect-video w-full select-none overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 ${
          isPlaying && !overlayShown ? 'cursor-none' : 'cursor-pointer'
        }`}
      >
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
                  onLoad={handleIframeLoad}
                  className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                    isIframeVisible ? 'opacity-100' : 'opacity-0'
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
                onLoad={handleIframeLoad}
                className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                  isIframeVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        )}

        {/* Custom Center Controller Overlay — no full-screen dim; solid center button covers native icon */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-200 ${
            overlayShown ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') {
                isHoveringControlsRef.current = true;
                clearHideTimer();
              }
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== 'touch') {
                isHoveringControlsRef.current = false;
                if (isPlayingRef.current && !isKeyboardFocusRef.current) {
                  scheduleHideOverlay(IDLE_HIDE_MS);
                }
              }
            }}
            className={`flex items-center gap-3.5 sm:gap-4 ${
              overlayShown ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <button
              type="button"
              disabled={!canPrevClip}
              onClick={(event) => {
                event.stopPropagation();
                if (!canPrevClip) return;
                onPrevClip();
                showOverlay();
              }}
              aria-label={isPrevRestart ? '처음부터 다시 재생' : '이전 클립'}
              title={prevTitle}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0C0C0F]/90 text-zinc-100 shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:bg-[#141418] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 active:scale-95 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100 disabled:hover:border-white/20 disabled:hover:bg-[#0C0C0F]/90"
            >
              <SkipBack className="h-4 w-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onTogglePlay();
                showOverlay();
              }}
              aria-label={isPlaying ? '일시정지' : '재생'}
              aria-pressed={isPlaying}
              title={isPlaying ? '일시정지 (Space / K)' : '재생 (Space / K)'}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-[#0C0C0F] text-white shadow-2xl transition-all hover:scale-105 hover:border-white/45 hover:bg-[#16161B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-6 w-6 fill-current" />
              ) : (
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              )}
            </button>

            <button
              type="button"
              disabled={!canNextClip}
              onClick={(event) => {
                event.stopPropagation();
                if (!canNextClip) return;
                onNextClip();
                showOverlay();
              }}
              aria-label="다음 클립"
              title="다음 클립 (L)"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0C0C0F]/90 text-zinc-100 shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:bg-[#141418] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 active:scale-95 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100 disabled:hover:border-white/20 disabled:hover:bg-[#0C0C0F]/90"
            >
              <SkipForward className="h-4 w-4 fill-current" />
            </button>
          </div>
        </div>

        {/* Bottom thin clip progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-white/10">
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

        {/* SMPTE 24fps Timecode + External NLE Transport Controls (synced with overlay) */}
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
              disabled={!canPrevClip}
              aria-label={isPrevRestart ? '처음부터 다시 재생 (J)' : '이전 클립 (J)'}
              title={prevTitle}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-zinc-300"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-pressed={isPlaying}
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
              disabled={!canNextClip}
              aria-label="Next clip (L)"
              title="Next clip (L)"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#18181B] text-zinc-300 transition-colors hover:border-white/25 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-zinc-300"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
