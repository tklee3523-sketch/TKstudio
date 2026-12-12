import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  FastForward,
  Maximize,
  Minimize,
  Pause,
  Play,
  Rewind,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TimelineClip } from '../types/portfolio';
import {
  disableYoutubeCaptions,
  formatShortTime,
  getYoutubeModalEmbedUrl,
  getYoutubePreviewEmbedUrl,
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
const DOUBLE_TAP_WINDOW_MS = 320;
const DOUBLE_TAP_SEEK_SEC = 5;
const SEEK_FEEDBACK_MS = 750;
const SHOW_PLAYER_NAV_OVERLAY = false;

export function VideoModal({
  clip,
  canGoPrevClip,
  canNextClip,
  onPrevClip,
  onNextClip,
  onClose,
}: VideoModalProps) {
  const playerStageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const bgIframeRef = useRef<HTMLIFrameElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastCommandAtRef = useRef(0);
  const lastInfoTimeAtRef = useRef(0);
  const bridgeConnectedRef = useRef(false);
  const handshakeTimerRef = useRef<number | null>(null);

  const hideOverlayTimerRef = useRef<number | null>(null);
  const iframeRevealTimerRef = useRef<number | null>(null);
  const singleClickTimerRef = useRef<number | null>(null);
  const seekFeedbackTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ side: 'left' | 'right'; at: number } | null>(
    null,
  );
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
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isFallbackFullscreen, setIsFallbackFullscreen] = useState(false);
  const isFullscreen = isNativeFullscreen || isFallbackFullscreen;
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(orientation: portrait)').matches
      : false,
  );
  const [seekFeedback, setSeekFeedback] = useState<{
    side: 'left' | 'right';
    totalSec: number;
    key: number;
  } | null>(null);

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

  const clearSingleClickTimer = useCallback(() => {
    if (singleClickTimerRef.current !== null) {
      window.clearTimeout(singleClickTimerRef.current);
      singleClickTimerRef.current = null;
    }
  }, []);

  const clearSeekFeedbackTimer = useCallback(() => {
    if (seekFeedbackTimerRef.current !== null) {
      window.clearTimeout(seekFeedbackTimerRef.current);
      seekFeedbackTimerRef.current = null;
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const stage = playerStageRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const activeFs = doc.fullscreenElement ?? doc.webkitFullscreenElement;

    if (activeFs) {
      if (doc.exitFullscreen) {
        void doc.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        void doc.webkitExitFullscreen();
      }
      setIsFallbackFullscreen(false);
      return;
    }

    if (isFallbackFullscreen) {
      setIsFallbackFullscreen(false);
      return;
    }

    if (stage?.requestFullscreen) {
      void stage.requestFullscreen().catch(() => {
        setIsFallbackFullscreen(true);
      });
    } else if (stage?.webkitRequestFullscreen) {
      try {
        const result = stage.webkitRequestFullscreen();
        if (result && typeof (result as Promise<void>).catch === 'function') {
          void (result as Promise<void>).catch(() => {
            setIsFallbackFullscreen(true);
          });
        }
      } catch {
        setIsFallbackFullscreen(true);
      }
    } else {
      setIsFallbackFullscreen(true);
    }
  }, [isFallbackFullscreen]);

  useEffect(() => {
    const syncFullscreen = () => {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      const activeFs = doc.fullscreenElement ?? doc.webkitFullscreenElement;
      const nativeActive = Boolean(activeFs && activeFs === playerStageRef.current);
      setIsNativeFullscreen(nativeActive);
      if (nativeActive) {
        setIsFallbackFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(orientation: portrait)');
    const syncOrientation = () => {
      setIsPortrait(mql.matches || window.innerHeight > window.innerWidth);
    };
    syncOrientation();
    mql.addEventListener('change', syncOrientation);
    window.addEventListener('resize', syncOrientation);
    return () => {
      mql.removeEventListener('change', syncOrientation);
      window.removeEventListener('resize', syncOrientation);
    };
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
    clearSingleClickTimer();
    clearSeekFeedbackTimer();
    setSeekFeedback(null);
    setIsFallbackFullscreen(false);
    lastTapRef.current = null;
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
      clearSingleClickTimer();
      clearSeekFeedbackTimer();
      clearHideTimer();
      stopHandshake();
    };
  }, [
    clip?.id,
    clip,
    stopHandshake,
    clearHideTimer,
    clearIframeRevealTimer,
    clearSingleClickTimer,
    clearSeekFeedbackTimer,
  ]);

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

  const handleBgIframeLoad = useCallback(() => {
    const bgIframe = bgIframeRef.current;
    if (!bgIframe) return;
    if (!isPlayingRef.current) {
      sendYoutubeCommand(bgIframe, 'pauseVideo');
    } else if (currentTimeRef.current > 0.25) {
      sendYoutubeCommand(bgIframe, 'seekTo', [currentTimeRef.current, true]);
    }
    window.setTimeout(() => disableYoutubeCaptions(bgIframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(bgIframeRef.current), 1500);
  }, []);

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
      sendYoutubeCommand(bgIframeRef.current, 'playVideo');
      showOverlay(RESUME_COVER_HOLD_MS);
      return;
    }
    if (isPlayingRef.current) {
      awaitingPlayConfirmRef.current = false;
      clearIframeRevealTimer();
      isPlayingRef.current = false;
      setIsPlaying(false);
      sendYoutubeCommand(iframe, 'pauseVideo');
      sendYoutubeCommand(bgIframeRef.current, 'pauseVideo');
      clearHideTimer();
      setIsOverlayVisible(true);
      return;
    }

    const dur = durationRef.current;
    if (dur > 0 && currentTimeRef.current >= dur - 0.35) {
      setCurrentTime(0);
      sendYoutubeCommand(iframe, 'seekTo', [0, true]);
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [0, true]);
    }
    if (hasStartedRef.current && lastYoutubeStateRef.current !== 1) {
      awaitingPlayConfirmRef.current = true;
    }
    extendNativeCover(RESUME_COVER_HOLD_MS);
    isPlayingRef.current = true;
    setIsPlaying(true);
    sendYoutubeCommand(iframe, 'playVideo');
    sendYoutubeCommand(bgIframeRef.current, 'playVideo');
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
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      lastInfoTimeAtRef.current = performance.now();
      extendNativeCover(RESUME_COVER_HOLD_MS);
      sendYoutubeCommand(iframeRef.current, 'seekTo', [
        clamped,
        allowSeekAhead,
      ]);
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [
        clamped,
        allowSeekAhead,
      ]);
      showOverlay(IDLE_HIDE_MS);
    },
    [extendNativeCover, showOverlay],
  );

  const seekByDoubleTap = useCallback(
    (deltaSec: number) => {
      const dur = durationRef.current;
      const clamped =
        dur > 0
          ? Math.min(Math.max(0, currentTimeRef.current + deltaSec), dur)
          : Math.max(0, currentTimeRef.current + deltaSec);
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      lastInfoTimeAtRef.current = performance.now();
      sendYoutubeCommand(iframeRef.current, 'seekTo', [clamped, true]);
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [clamped, true]);

      const side: 'left' | 'right' = deltaSec < 0 ? 'left' : 'right';
      setSeekFeedback((prev) => ({
        side,
        totalSec:
          prev && prev.side === side
            ? prev.totalSec + Math.abs(deltaSec)
            : Math.abs(deltaSec),
        key: Date.now(),
      }));
      clearSeekFeedbackTimer();
      seekFeedbackTimerRef.current = window.setTimeout(() => {
        setSeekFeedback(null);
      }, SEEK_FEEDBACK_MS);
    },
    [clearSeekFeedbackTimer],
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
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [0, true]);
      sendYoutubeCommand(bgIframeRef.current, 'playVideo');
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
            sendYoutubeCommand(bgIframeRef.current, 'playVideo');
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
            sendYoutubeCommand(bgIframeRef.current, 'pauseVideo');
          }
        } else if (state === 0) {
          awaitingPlayConfirmRef.current = false;
          clearIframeRevealTimer();
          clearHideTimer();
          setIsOverlayVisible(true);
          setIsPlaying(false);
          sendYoutubeCommand(bgIframeRef.current, 'pauseVideo');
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
      sendYoutubeCommand(bgIframeRef.current, 'seekTo', [nextTime, false]);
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
      if (event.key === 'Escape') {
        const doc = document as Document & {
          webkitFullscreenElement?: Element | null;
        };
        if (doc.fullscreenElement || doc.webkitFullscreenElement) {
          return;
        }
        if (isFallbackFullscreen) {
          event.preventDefault();
          setIsFallbackFullscreen(false);
          return;
        }
        event.preventDefault();
        onClose();
      } else if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) {
          handleTogglePlay();
        }
      } else if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!event.repeat) {
          handleTogglePlay();
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        seekToSeconds(currentTimeRef.current - 5, true);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        seekToSeconds(currentTimeRef.current + 5, true);
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        handleToggleMute();
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        handleToggleFullscreen();
      } else if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        handlePrevAction();
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleNextAction();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [
    clip,
    onClose,
    isFallbackFullscreen,
    handleTogglePlay,
    handleToggleMute,
    handleToggleFullscreen,
    seekToSeconds,
    handlePrevAction,
    handleNextAction,
  ]);

  const isVertical = clip?.aspect === '9:16';
  const usePortraitLetterboxBlur = isPortrait && !isVertical;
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
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm ${
            isFallbackFullscreen ? 'p-0' : 'p-3 sm:p-6'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className={`relative flex w-full flex-col overflow-hidden bg-[#111113] shadow-2xl ${
              isFallbackFullscreen
                ? 'h-dvh max-h-dvh max-w-none rounded-none border-0 bg-black'
                : `max-h-[92dvh] rounded-xl border border-white/15 ${
                    isVertical || usePortraitLetterboxBlur
                      ? 'max-w-[min(420px,calc(74dvh*9/16))]'
                      : 'max-w-[min(56rem,calc(74dvh*16/9))]'
                  }`
            }`}
          >
            {/* Modal Header */}
            {!isFallbackFullscreen && (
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
            )}

            {/* Player Stage: Custom Center Controller Overlay + Bottom Seek Bar covering native YouTube chrome */}
            <div
              ref={playerStageRef}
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
              onClick={(event) => {
                const runSingleClick = () => {
                  if (lastPointerTypeRef.current === 'touch') {
                    if (!isPlayingRef.current) {
                      handleTogglePlay();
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
                };

                const rect = event.currentTarget.getBoundingClientRect();
                const ratio =
                  rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5;
                const side: 'left' | 'right' | 'center' =
                  ratio <= 0.32 ? 'left' : ratio >= 0.68 ? 'right' : 'center';

                if (side === 'center') {
                  clearSingleClickTimer();
                  lastTapRef.current = null;
                  runSingleClick();
                  return;
                }

                const now = performance.now();
                if (
                  lastTapRef.current &&
                  lastTapRef.current.side === side &&
                  now - lastTapRef.current.at <= DOUBLE_TAP_WINDOW_MS
                ) {
                  clearSingleClickTimer();
                  lastTapRef.current = { side, at: now };
                  seekByDoubleTap(
                    side === 'left'
                      ? -DOUBLE_TAP_SEEK_SEC
                      : DOUBLE_TAP_SEEK_SEC,
                  );
                  return;
                }

                lastTapRef.current = { side, at: now };
                clearSingleClickTimer();
                singleClickTimerRef.current = window.setTimeout(() => {
                  singleClickTimerRef.current = null;
                  runSingleClick();
                }, DOUBLE_TAP_WINDOW_MS);
              }}
              className={`relative w-full select-none touch-manipulation overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60 ${
                isPlaying && !overlayShown ? 'cursor-none' : 'cursor-pointer'
              } ${
                isFullscreen
                  ? 'flex-1 h-full'
                  : isVertical || usePortraitLetterboxBlur
                    ? 'aspect-[9/16]'
                    : 'aspect-video'
              }`}
            >
              {usePortraitLetterboxBlur ? (
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060608]">
                  {/* Blurred ambient video backdrop covering top/bottom letterbox bars in portrait */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <ThumbnailImage
                      youtubeId={clip.youtubeId}
                      localThumbnail={clip.localThumbnail}
                      alt=""
                      loading="eager"
                      className="h-full w-full scale-110 object-cover opacity-55 blur-2xl brightness-[0.6]"
                    />
                    <iframe
                      ref={bgIframeRef}
                      key={`${clip.id}-modal-bg`}
                      src={getYoutubePreviewEmbedUrl(clip.youtubeId)}
                      title=""
                      aria-hidden="true"
                      tabIndex={-1}
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      onLoad={handleBgIframeLoad}
                      className={`pointer-events-none absolute left-1/2 top-1/2 aspect-video h-full w-auto min-w-full max-w-none -translate-x-1/2 -translate-y-1/2 scale-110 border-0 blur-2xl brightness-[0.65] transition-opacity duration-300 ${
                        isIframeVisible ? 'opacity-80' : 'opacity-0'
                      }`}
                    />
                    <div className="absolute inset-0 bg-black/25" />
                  </div>

                  {/* Crisp centered 16:9 stage */}
                  <div className="relative z-10 aspect-video w-full overflow-hidden border-y border-white/12 bg-black shadow-2xl">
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
                  </div>
                </div>
              ) : (
                <>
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
                </>
              )}

              {/* Custom Prev/Next Overlay (temporarily hidden) */}
              {SHOW_PLAYER_NAV_OVERLAY && (
              <div
                className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-between px-4 transition-opacity duration-200 sm:px-6 ${
                  overlayShown ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <button
                  type="button"
                  disabled={!canPrev}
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
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!canPrev) return;
                    handlePrevAction();
                  }}
                  aria-label={isPrevRestart ? '처음부터 다시 재생' : '이전 클립'}
                  title={prevTitle}
                  className={`relative flex h-12 w-12 items-center justify-center rounded-[28px] bg-black/30 text-white backdrop-blur-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 after:pointer-events-none after:absolute after:inset-1 after:rounded-[28px] after:bg-transparent after:transition-colors after:duration-200 after:ease-[cubic-bezier(0.05,0,0,1)] after:content-[''] hover:after:bg-white/10 active:after:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:after:bg-transparent disabled:active:after:bg-transparent ${
                    overlayShown ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="relative z-10 h-6 w-6 fill-current drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]"
                    aria-hidden="true"
                  >
                    <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                  </svg>
                </button>

                <button
                  type="button"
                  disabled={!canNextClip}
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
                  onClick={(event) => {
                    event.stopPropagation();
                    handleNextAction();
                  }}
                  aria-label="다음 클립"
                  title="다음 클립 (L)"
                  className={`relative flex h-12 w-12 items-center justify-center rounded-[28px] bg-black/30 text-white backdrop-blur-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 after:pointer-events-none after:absolute after:inset-1 after:rounded-[28px] after:bg-transparent after:transition-colors after:duration-200 after:ease-[cubic-bezier(0.05,0,0,1)] after:content-[''] hover:after:bg-white/10 active:after:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:after:bg-transparent disabled:active:after:bg-transparent ${
                    overlayShown ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="relative z-10 h-6 w-6 fill-current drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]"
                    aria-hidden="true"
                  >
                    <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                  </svg>
                </button>
              </div>
              )}

              {/* Double-tap / double-click ±10s seek visual feedback */}
              {seekFeedback && (
                <div
                  key={seekFeedback.key}
                  className={`pointer-events-none absolute inset-y-0 z-20 flex w-[34%] items-center justify-center bg-white/10 backdrop-blur-[2px] ${
                    seekFeedback.side === 'left'
                      ? 'left-0 rounded-r-full'
                      : 'right-0 rounded-l-full'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1 rounded-full bg-black/55 px-4 py-2.5 text-white shadow-lg backdrop-blur-md">
                    {seekFeedback.side === 'left' ? (
                      <Rewind className="h-5 w-5 fill-current" />
                    ) : (
                      <FastForward className="h-5 w-5 fill-current" />
                    )}
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {seekFeedback.side === 'left' ? '-' : '+'}
                      {seekFeedback.totalSec}초
                    </span>
                  </div>
                </div>
              )}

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
                    sendYoutubeCommand(bgIframeRef.current, 'seekTo', [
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

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleFullscreen}
                      aria-label={isFullscreen ? '전체화면 종료' : '전체화면'}
                      title={isFullscreen ? '전체화면 종료' : '전체화면'}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-white/15 hover:text-white"
                    >
                      {isFullscreen ? (
                        <Minimize className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Planning Note & Archive Link Footer */}
            {!isFallbackFullscreen && (clip.description || clip.moreUrl) && (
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
