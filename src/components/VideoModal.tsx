import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TimelineClip } from '../types/portfolio';
import {
  disableYoutubeCaptions,
  formatShortTime,
  getYoutubeModalEmbedUrl,
  getYoutubeWatchUrl,
  initYoutubePlayerBridge,
  sendYoutubeCommand,
} from '../utils/youtube';
import { ThumbnailImage } from './ThumbnailImage';

interface VideoModalProps {
  clip: TimelineClip | null;
  canGoPrevClip: boolean;
  canNextClip: boolean;
  onPrevClip: () => void;
  onNextClip: () => void;
  onClose: () => void;
}

const COMMAND_SYNC_GUARD_MS = 350;
const BRIDGE_HANDSHAKE_INTERVAL_MS = 250;
const BRIDGE_HANDSHAKE_MAX_ATTEMPTS = 20;
const IDLE_HIDE_MS = 2500;
const IFRAME_REVEAL_DELAY_MS = 650;
const RESUME_COVER_HOLD_MS = 1200;
const RESTART_THRESHOLD_SEC = 3;

export function VideoModal({
  clip,
  canGoPrevClip,
  canNextClip,
  onPrevClip,
  onNextClip,
  onClose,
}: VideoModalProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastCommandAtRef = useRef(0);
  const lastInfoTimeAtRef = useRef(0);
  const bridgeConnectedRef = useRef(false);
  const handshakeTimerRef = useRef<number | null>(null);

  const hideOverlayTimerRef = useRef<number | null>(null);
  const iframeRevealTimerRef = useRef<number | null>(null);
  const nativeCoverUntilRef = useRef(0);
  const lastYoutubeStateRef = useRef<number | null>(null);
  const awaitingPlayConfirmRef = useRef(false);
  const hasStartedRef = useRef(false);
  const isHoveringControlsRef = useRef(false);
  const isKeyboardFocusRef = useRef(false);
  const isPointerInsideRef = useRef(false);
  const lastPointerTypeRef = useRef<string>('mouse');

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [isIframeVisible, setIsIframeVisible] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const isScrubbingRef = useRef(isScrubbing);
  const durationRef = useRef(duration);
  const currentTimeRef = useRef(currentTime);

  isPlayingRef.current = isPlaying;
  isScrubbingRef.current = isScrubbing;
  durationRef.current = duration;
  currentTimeRef.current = currentTime;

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
          !isScrubbingRef.current &&
          !isHoveringControlsRef.current &&
          !isKeyboardFocusRef.current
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
      isScrubbingRef.current ||
      isHoveringControlsRef.current ||
      isKeyboardFocusRef.current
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
        isScrubbingRef.current ||
        isHoveringControlsRef.current ||
        isKeyboardFocusRef.current
      ) {
        clearHideTimer();
        return;
      }
      scheduleHideOverlay(delayMs);
    },
    [clearHideTimer, scheduleHideOverlay],
  );

  // Reset playback state when switching clips or opening modal
  useEffect(() => {
    if (!clip) return;
    setIsPlaying(true);
    setIsMuted(false);
    setCurrentTime(0);
    setDuration(0);
    setIsScrubbing(false);
    setScrubTime(null);
    clearIframeRevealTimer();
    setIsIframeVisible(false);
    hasStartedRef.current = false;
    lastYoutubeStateRef.current = null;
    awaitingPlayConfirmRef.current = false;
    lastInfoTimeAtRef.current = 0;
    bridgeConnectedRef.current = false;
    isHoveringControlsRef.current = false;
    isKeyboardFocusRef.current = false;
    nativeCoverUntilRef.current = 0;
    clearHideTimer();
    setIsOverlayVisible(false);
    stopHandshake();
    return () => {
      clearIframeRevealTimer();
      clearHideTimer();
      stopHandshake();
    };
  }, [clip?.id, clip, stopHandshake, clearHideTimer, clearIframeRevealTimer]);

  // Persist overlay when paused or scrubbing; auto-hide after idle when playing
  useEffect(() => {
    if (!isPlaying || isScrubbing) {
      clearHideTimer();
      setIsOverlayVisible(true);
    } else if (
      isOverlayVisible &&
      !isHoveringControlsRef.current &&
      !isKeyboardFocusRef.current
    ) {
      scheduleHideOverlay(IDLE_HIDE_MS);
    }
  }, [
    isPlaying,
    isScrubbing,
    isOverlayVisible,
    clearHideTimer,
    scheduleHideOverlay,
  ]);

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
      initYoutubePlayerBridge(currentIframe, 202);
      if (attempts >= BRIDGE_HANDSHAKE_MAX_ATTEMPTS) {
        stopHandshake();
      }
    };

    pingBridge();
    handshakeTimerRef.current = window.setInterval(
      pingBridge,
      BRIDGE_HANDSHAKE_INTERVAL_MS,
    );

    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [stopHandshake]);

  const handleTogglePlay = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    lastCommandAtRef.current = performance.now();
    // If browser blocked initial unmuted autoplay, clicking Play/Pause retries playback under user gesture
    if (
      isPlayingRef.current &&
      !hasStartedRef.current &&
      lastYoutubeStateRef.current !== 1
    ) {
      awaitingPlayConfirmRef.current = true;
      extendNativeCover(RESUME_COVER_HOLD_MS);
      sendYoutubeCommand(iframe, 'playVideo');
      showOverlay(RESUME_COVER_HOLD_MS);
      return;
    }
    if (isPlayingRef.current) {
      awaitingPlayConfirmRef.current = false;
      clearIframeRevealTimer();
      isPlayingRef.current = false;
      setIsPlaying(false);
      sendYoutubeCommand(iframe, 'pauseVideo');
      clearHideTimer();
      setIsOverlayVisible(true);
      return;
    }

    const dur = durationRef.current;
    if (dur > 0 && currentTimeRef.current >= dur - 0.35) {
      setCurrentTime(0);
      sendYoutubeCommand(iframe, 'seekTo', [0, true]);
    }
    if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
      awaitingPlayConfirmRef.current = true;
    }
    extendNativeCover(RESUME_COVER_HOLD_MS);
    isPlayingRef.current = true;
    setIsPlaying(true);
    sendYoutubeCommand(iframe, 'playVideo');
    showOverlay(RESUME_COVER_HOLD_MS);
  }, [clearHideTimer, clearIframeRevealTimer, extendNativeCover, showOverlay]);

  const handleToggleMute = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    setIsMuted((prev) => {
      const next = !prev;
      sendYoutubeCommand(iframe, next ? 'mute' : 'unMute');
      return next;
    });
    showOverlay();
  }, [showOverlay]);

  const seekToSeconds = useCallback(
    (targetSec: number, allowSeekAhead = true) => {
      const dur = durationRef.current;
      const clamped =
        dur > 0 ? Math.min(Math.max(0, targetSec), dur) : Math.max(0, targetSec);
      setCurrentTime(clamped);
      lastInfoTimeAtRef.current = performance.now();
      extendNativeCover(RESUME_COVER_HOLD_MS);
      sendYoutubeCommand(iframeRef.current, 'seekTo', [
        clamped,
        allowSeekAhead,
      ]);
      showOverlay(IDLE_HIDE_MS);
    },
    [extendNativeCover, showOverlay],
  );

  const modalRestartThreshold =
    duration > 0
      ? Math.min(RESTART_THRESHOLD_SEC, duration / 2)
      : RESTART_THRESHOLD_SEC;
  const isPrevRestart = currentTime >= modalRestartThreshold;
  const canPrev = isPrevRestart || canGoPrevClip;

  const handlePrevAction = useCallback(() => {
    const dur = durationRef.current;
    const threshold =
      dur > 0
        ? Math.min(RESTART_THRESHOLD_SEC, dur / 2)
        : RESTART_THRESHOLD_SEC;

    if (currentTimeRef.current >= threshold) {
      lastCommandAtRef.current = performance.now();
      extendNativeCover(RESUME_COVER_HOLD_MS);
      setCurrentTime(0);
      lastInfoTimeAtRef.current = performance.now();
      sendYoutubeCommand(iframeRef.current, 'seekTo', [0, true]);
      sendYoutubeCommand(iframeRef.current, 'playVideo');
      setIsPlaying(true);
      showOverlay(IDLE_HIDE_MS);
      return;
    }

    if (canGoPrevClip) {
      onPrevClip();
    }
  }, [canGoPrevClip, extendNativeCover, onPrevClip, showOverlay]);

  const handleNextAction = useCallback(() => {
    if (!canNextClip) return;
    onNextClip();
  }, [canNextClip, onNextClip]);

  // Smoothly interpolate playback progress between YouTube infoDelivery ticks
  useEffect(() => {
    if (!clip || !isPlaying || isScrubbing || duration <= 0) return;

    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (now - lastInfoTimeAtRef.current > 120) {
        setCurrentTime((prev) => Math.min(durationRef.current, prev + deltaSec));
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [clip, isPlaying, isScrubbing, duration]);

  // Listen to YouTube IFrame API events (state, currentTime, duration, mute, captions)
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
        info?:
          | {
              playerState?: number;
              currentTime?: number;
              duration?: number;
              muted?: boolean;
            }
          | number;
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

      const infoObj =
        typeof data.info === 'object' && data.info ? data.info : null;
      const state =
        typeof data.info === 'number' ? data.info : infoObj?.playerState;

      if (
        data.event === 'onReady' ||
        data.event === 'initialDelivery' ||
        state === 1 ||
        state === 3
      ) {
        disableYoutubeCaptions(iframeRef.current);
      }

      if (infoObj) {
        if (typeof infoObj.duration === 'number' && infoObj.duration > 0) {
          setDuration(infoObj.duration);
        }
        if (
          typeof infoObj.currentTime === 'number' &&
          !isScrubbingRef.current
        ) {
          lastInfoTimeAtRef.current = performance.now();
          setCurrentTime(infoObj.currentTime);
        }
        if (typeof infoObj.muted === 'boolean') {
          setIsMuted(infoObj.muted);
        }
      }

      if (typeof state === 'number') {
        const prevYoutubeState = lastYoutubeStateRef.current;
        lastYoutubeStateRef.current = state;

        const withinCommandGuard =
          performance.now() - lastCommandAtRef.current < COMMAND_SYNC_GUARD_MS;

        if (state === 1) {
          const isInitialStart = !hasStartedRef.current;
          const resumedFromPause =
            hasStartedRef.current &&
            (prevYoutubeState === 2 || awaitingPlayConfirmRef.current);
          awaitingPlayConfirmRef.current = false;
          hasStartedRef.current = true;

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
              if (
                !isScrubbingRef.current &&
                !isHoveringControlsRef.current &&
                !isKeyboardFocusRef.current
              ) {
                scheduleHideOverlay(RESUME_COVER_HOLD_MS);
              }
            }
          }

          if (!withinCommandGuard) {
            setIsPlaying(true);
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
          if (!withinCommandGuard) {
            setIsPlaying(false);
          }
        } else if (state === 0) {
          awaitingPlayConfirmRef.current = false;
          clearIframeRevealTimer();
          clearHideTimer();
          setIsOverlayVisible(true);
          setIsPlaying(false);
          if (durationRef.current > 0) {
            setCurrentTime(durationRef.current);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [
    clip,
    clearHideTimer,
    clearIframeRevealTimer,
    scheduleHideOverlay,
    stopHandshake,
  ]);

  const getTimeFromPointerX = useCallback((clientX: number): number => {
    const bar = progressBarRef.current;
    const dur = durationRef.current;
    if (!bar || dur <= 0) return 0;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)),
    );
    return ratio * dur;
  }, []);

  // Drag scrubbing on the playback bar
  useEffect(() => {
    if (!isScrubbing) return;

    const handleMove = (event: PointerEvent) => {
      const nextTime = getTimeFromPointerX(event.clientX);
      setScrubTime(nextTime);
      setCurrentTime(nextTime);
      sendYoutubeCommand(iframeRef.current, 'seekTo', [nextTime, false]);
    };

    const handleEnd = (event: PointerEvent) => {
      const finalTime = getTimeFromPointerX(event.clientX);
      setIsScrubbing(false);
      setScrubTime(null);
      seekToSeconds(finalTime, true);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isScrubbing, getTimeFromPointerX, seekToSeconds]);

  // Body scroll lock & Modal keyboard shortcuts
  useEffect(() => {
    if (!clip) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.code === 'Space') {
        if (target?.tagName === 'BUTTON' || target?.getAttribute('role') === 'slider') {
          return;
        }
        event.preventDefault();
        handleTogglePlay();
      } else if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        handleTogglePlay();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        seekToSeconds(currentTimeRef.current - 5, true);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        seekToSeconds(currentTimeRef.current + 5, true);
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        handleToggleMute();
      } else if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        handlePrevAction();
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleNextAction();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    clip,
    onClose,
    handleTogglePlay,
    handleToggleMute,
    seekToSeconds,
    handlePrevAction,
    handleNextAction,
  ]);

  const isVertical = clip?.aspect === '9:16';
  const displayTime = scrubTime ?? currentTime;
  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (displayTime / duration) * 100)) : 0;
  const overlayShown = !isPlaying || isScrubbing || isOverlayVisible;
  const prevTitle = isPrevRestart
    ? '처음부터 다시 재생 (J)'
    : '이전 클립 (J)';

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

            {/* Player Stage: Custom Center Controller Overlay + Bottom Seek Bar covering native YouTube chrome */}
            <div
              role="region"
              aria-label={`${clip.title} 사운드 플레이어`}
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
                  isScrubbingRef.current ||
                  isHoveringControlsRef.current
                ) {
                  clearHideTimer();
                } else {
                  scheduleHideOverlay(IDLE_HIDE_MS);
                }
              }}
              onBlur={(event) => {
                if (
                  event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                ) {
                  return;
                }
                isKeyboardFocusRef.current = false;
                if (
                  !isPointerInsideRef.current &&
                  !isHoveringControlsRef.current
                ) {
                  hideOverlayRespectingNativeCover();
                } else if (
                  isPlayingRef.current &&
                  !isScrubbingRef.current &&
                  !isHoveringControlsRef.current
                ) {
                  scheduleHideOverlay(IDLE_HIDE_MS);
                }
              }}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  event.target === event.currentTarget
                ) {
                  event.preventDefault();
                  handleTogglePlay();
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
                handleTogglePlay();
              }}
              className={`relative w-full select-none overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 ${
                isPlaying && !overlayShown ? 'cursor-none' : 'cursor-pointer'
              } ${isVertical ? 'aspect-[9/16]' : 'aspect-video'}`}
            >
              <ThumbnailImage
                youtubeId={clip.youtubeId}
                localThumbnail={clip.localThumbnail}
                alt={clip.title}
                loading="eager"
                className="h-full w-full object-cover"
              />
              <iframe
                ref={iframeRef}
                key={clip.id}
                src={getYoutubeModalEmbedUrl(clip.youtubeId, clip.aspect)}
                title={clip.title}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                onLoad={handleIframeLoad}
                className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-300 ${
                  isIframeVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />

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
                      if (
                        isPlayingRef.current &&
                        !isScrubbingRef.current &&
                        !isKeyboardFocusRef.current
                      ) {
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
                    disabled={!canPrev}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (!canPrev) return;
                      handlePrevAction();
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
                      handleTogglePlay();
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
                      handleNextAction();
                    }}
                    aria-label="다음 클립"
                    title="다음 클립 (L)"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0C0C0F]/90 text-zinc-100 shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:bg-[#141418] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 active:scale-95 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100 disabled:hover:border-white/20 disabled:hover:bg-[#0C0C0F]/90"
                  >
                    <SkipForward className="h-4 w-4 fill-current" />
                  </button>
                </div>
              </div>

              {/* Bottom Playback Bar Overlay — synchronized with native-like show/persist UX */}
              <div
                onClick={(event) => event.stopPropagation()}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') {
                    isHoveringControlsRef.current = true;
                    clearHideTimer();
                  }
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== 'touch') {
                    isHoveringControlsRef.current = false;
                    if (
                      isPlayingRef.current &&
                      !isScrubbingRef.current &&
                      !isKeyboardFocusRef.current
                    ) {
                      scheduleHideOverlay(IDLE_HIDE_MS);
                    }
                  }
                }}
                className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-2.5 pt-8 transition-opacity duration-200 sm:px-4 ${
                  overlayShown ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                {/* Seekable Progress Track */}
                <div
                  ref={progressBarRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="재생 위치 탐색"
                  aria-valuemin={0}
                  aria-valuemax={Math.floor(duration)}
                  aria-valuenow={Math.floor(displayTime)}
                  onPointerDown={(event) => {
                    if (event.pointerType === 'mouse' && event.button !== 0) {
                      return;
                    }
                    event.stopPropagation();
                    if (duration <= 0) return;
                    const target = getTimeFromPointerX(event.clientX);
                    setIsScrubbing(true);
                    setScrubTime(target);
                    setCurrentTime(target);
                    sendYoutubeCommand(iframeRef.current, 'seekTo', [
                      target,
                      false,
                    ]);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowLeft') {
                      event.preventDefault();
                      seekToSeconds(currentTime - 5, true);
                    } else if (event.key === 'ArrowRight') {
                      event.preventDefault();
                      seekToSeconds(currentTime + 5, true);
                    }
                  }}
                  className="group/bar relative flex h-5 w-full cursor-pointer touch-none items-center"
                >
                  <div className="relative h-1 w-full rounded-full bg-white/25 transition-all group-hover/bar:h-1.5">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-[#E5484D]"
                      style={{ width: `${progressPercent}%` }}
                    />
                    <div
                      className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow transition-transform ${
                        isScrubbing
                          ? 'scale-125'
                          : 'scale-0 group-hover/bar:scale-100'
                      }`}
                      style={{ left: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Playback Controls Row */}
                <div className="mt-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-pressed={isPlaying}
                      aria-label={isPlaying ? '일시정지' : '재생'}
                      title={isPlaying ? '일시정지 (Space / K)' : '재생 (Space / K)'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-100 transition-colors hover:bg-white/15"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={isMuted ? '음소거 해제' : '음소거'}
                      title={isMuted ? '음소거 해제 (M)' : '음소거 (M)'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-white/15 hover:text-white"
                    >
                      {isMuted ? (
                        <VolumeX className="h-3.5 w-3.5 text-[#E5484D]" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <span className="font-mono text-[11px] tabular-nums text-zinc-200">
                      {formatShortTime(displayTime)}
                      <span className="mx-1 text-zinc-500">/</span>
                      <span className="text-zinc-400">
                        {formatShortTime(duration)}
                      </span>
                    </span>
                  </div>

                  <span className="hidden font-mono text-[10px] text-zinc-400 sm:inline">
                    Space · ←/→ 5s · M
                  </span>
                </div>
              </div>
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
