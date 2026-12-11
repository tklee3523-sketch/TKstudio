import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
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
  onClose: () => void;
}

const PLAYBACK_RATES = [1, 1.25, 1.5, 2, 0.75] as const;
const CONTROLS_AUTO_HIDE_MS = 2400;

export function VideoModal({ clip, onClose }: VideoModalProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [iframeReady, setIframeReady] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [volume, setVolume] = useState(85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const sendCommand = useCallback(
    (func: string, args: unknown[] = []) => {
      sendYoutubeCommand(iframeRef.current, func, args);
    },
    [],
  );

  const initYoutubeBridge = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    initYoutubePlayerBridge(iframe, 202);
    sendCommand('setVolume', [volume]);
    if (isMuted) {
      sendCommand('mute');
    } else {
      sendCommand('unMute');
    }
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 500);
    window.setTimeout(() => disableYoutubeCaptions(iframeRef.current), 1500);
  }, [sendCommand, volume, isMuted]);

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

  // Reset modal playback state when opening a clip
  useEffect(() => {
    if (!clip) return;
    setIsPlaying(true);
    setIframeReady(false);
    setHasEnded(false);
    setCurrentTime(0);
    setDuration(0);
    setIsSeeking(false);
    setPlaybackRate(1);
    setControlsVisible(true);
    scheduleHide();
    return () => clearHideTimer();
  }, [clip, scheduleHide, clearHideTimer]);

  // Keep controls visible when paused, auto-hide when playing
  useEffect(() => {
    if (!clip) return;
    if (!isPlaying) {
      clearHideTimer();
      setControlsVisible(true);
    } else if (controlsVisible && !isSeeking) {
      scheduleHide();
    }
  }, [clip, isPlaying, controlsVisible, isSeeking, clearHideTimer, scheduleHide]);

  // Listen for YouTube IFrame API postMessage updates (currentTime, duration, playerState)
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
              currentTime?: number;
              duration?: number;
              playerState?: number;
              volume?: number;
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

      if (data.event === 'onReady') {
        disableYoutubeCaptions(iframeRef.current);
        return;
      }

      if (typeof data.info === 'number') {
        if (data.info === 1) {
          setIsPlaying(true);
          setIframeReady(true);
          setHasEnded(false);
          disableYoutubeCaptions(iframeRef.current);
        } else if (data.info === 3) {
          disableYoutubeCaptions(iframeRef.current);
        } else if (data.info === 2) {
          setIsPlaying(false);
        } else if (data.info === 0) {
          setIsPlaying(false);
          setHasEnded(true);
        }
        return;
      }

      if (
        (data.event === 'infoDelivery' || data.event === 'initialDelivery') &&
        data.info
      ) {
        const { info } = data;
        if (data.event === 'initialDelivery') {
          disableYoutubeCaptions(iframeRef.current);
        }
        if (typeof info.duration === 'number' && info.duration > 0) {
          setDuration(info.duration);
        }
        if (typeof info.currentTime === 'number' && !isSeeking) {
          setCurrentTime(info.currentTime);
        }
        if (typeof info.playerState === 'number') {
          if (info.playerState === 1) {
            setIsPlaying(true);
            setIframeReady(true);
            setHasEnded(false);
            disableYoutubeCaptions(iframeRef.current);
          } else if (info.playerState === 3) {
            disableYoutubeCaptions(iframeRef.current);
          } else if (info.playerState === 2) {
            setIsPlaying(false);
          } else if (info.playerState === 0) {
            setIsPlaying(false);
            setHasEnded(true);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [clip, isSeeking]);

  // Track fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const togglePlay = useCallback(() => {
    if (hasEnded) {
      setHasEnded(false);
      setCurrentTime(0);
      sendCommand('seekTo', [0, true]);
      sendCommand('playVideo');
      setIsPlaying(true);
      revealControls(true);
      return;
    }
    if (!iframeReady) {
      sendCommand('playVideo');
      setIsPlaying(true);
      revealControls(true);
      return;
    }
    setIsPlaying((prev) => {
      const next = !prev;
      sendCommand(next ? 'playVideo' : 'pauseVideo');
      revealControls(next);
      return next;
    });
  }, [hasEnded, iframeReady, sendCommand, revealControls]);

  const seekTo = useCallback(
    (seconds: number) => {
      const max = duration > 0 ? duration : Math.max(seconds, 0);
      const clamped = Math.min(Math.max(0, seconds), max);
      setCurrentTime(clamped);
      sendCommand('seekTo', [clamped, true]);
      revealControls(isPlaying);
    },
    [duration, sendCommand, revealControls, isPlaying],
  );

  const skipBy = useCallback(
    (delta: number) => {
      seekTo(currentTime + delta);
    },
    [currentTime, seekTo],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      sendCommand(next ? 'mute' : 'unMute');
      if (!next && volume === 0) {
        setVolume(50);
        sendCommand('setVolume', [50]);
      }
      revealControls(isPlaying);
      return next;
    });
  }, [sendCommand, volume, revealControls, isPlaying]);

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      const clamped = Math.min(100, Math.max(0, nextVol));
      setVolume(clamped);
      sendCommand('setVolume', [clamped]);
      if (clamped === 0) {
        setIsMuted(true);
        sendCommand('mute');
      } else {
        setIsMuted(false);
        sendCommand('unMute');
      }
      revealControls(isPlaying);
    },
    [sendCommand, revealControls, isPlaying],
  );

  const cyclePlaybackRate = useCallback(() => {
    const currentIdx = PLAYBACK_RATES.indexOf(
      playbackRate as (typeof PLAYBACK_RATES)[number],
    );
    const nextRate = PLAYBACK_RATES[(currentIdx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(nextRate);
    sendCommand('setPlaybackRate', [nextRate]);
    revealControls(isPlaying);
  }, [playbackRate, sendCommand, revealControls, isPlaying]);

  const toggleFullscreen = useCallback(async () => {
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  }, []);

  // Body scroll lock & keyboard shortcuts inside modal
  useEffect(() => {
    if (!clip) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        } else {
          onClose();
        }
        return;
      }

      if (event.code === 'Space' || event.key.toLowerCase() === 'k') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'j') {
        event.preventDefault();
        skipBy(-5);
      } else if (
        event.key === 'ArrowRight' ||
        event.key.toLowerCase() === 'l'
      ) {
        event.preventDefault();
        skipBy(5);
      } else if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        toggleMute();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        handleVolumeChange(volume + 10);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        handleVolumeChange(volume - 10);
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        void toggleFullscreen();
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
    togglePlay,
    skipBy,
    toggleMute,
    handleVolumeChange,
    volume,
    toggleFullscreen,
  ]);

  const isVertical = clip?.aspect === '9:16';
  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const shouldShowControls = !isPlaying || controlsVisible || isSeeking;
  const effectiveVolume = isMuted ? 0 : volume;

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
                ? 'max-w-[min(420px,calc(72dvh*9/16))]'
                : 'max-w-[min(56rem,calc(72dvh*16/9))]'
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

            {/* Interactive Video Player Stage */}
            <div
              ref={playerContainerRef}
              onClick={togglePlay}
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
                if (event.pointerType === 'mouse' && isPlaying && !isSeeking) {
                  clearHideTimer();
                  setControlsVisible(false);
                }
              }}
              className={`relative flex min-h-0 w-full flex-1 cursor-pointer select-none items-center justify-center overflow-hidden bg-black ${
                isFullscreen
                  ? 'h-screen w-screen'
                  : isVertical
                    ? 'aspect-[9/16]'
                    : 'aspect-video'
              }`}
            >
              {/* Exact-aspect inner stage so vertical overscan clips 100% of YouTube chrome & pause overlays */}
              <div
                className={`relative overflow-hidden bg-black ${
                  isFullscreen
                    ? isVertical
                      ? 'aspect-[9/16] h-full max-w-full'
                      : 'aspect-video max-h-full w-full'
                    : 'h-full w-full'
                }`}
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
                  onLoad={initYoutubeBridge}
                  className={`pointer-events-none absolute inset-x-0 -top-[320px] h-[calc(100%+640px)] w-full border-0 transition-opacity duration-200 ${
                    iframeReady && !hasEnded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>

              {/* Center Play / Pause / ±5s Overlay */}
              <div
                className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-200 ${
                  shouldShowControls
                    ? isPlaying
                      ? 'bg-black/15 opacity-100'
                      : 'bg-black/45 opacity-100'
                    : 'opacity-0'
                }`}
              >
                <div
                  className={`flex items-center gap-3 sm:gap-4 ${
                    shouldShowControls
                      ? 'pointer-events-auto'
                      : 'pointer-events-none'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      skipBy(-5);
                    }}
                    aria-label="Rewind 5 seconds"
                    title="Rewind 5s (← / J)"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-zinc-200 backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:text-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      togglePlay();
                    }}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    title={isPlaying ? 'Pause (Space / K)' : 'Play (Space / K)'}
                    className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/95 text-zinc-950 shadow-2xl backdrop-blur-md transition-transform hover:scale-105 hover:bg-white"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      skipBy(5);
                    }}
                    aria-label="Forward 5 seconds"
                    title="Forward 5s (→ / L)"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-zinc-200 backdrop-blur-md transition-all hover:scale-105 hover:border-white/40 hover:text-white"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Custom Control Bar (Seek + Volume + Speed + Fullscreen) */}
              <div
                onClick={(event) => event.stopPropagation()}
                className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-3 pb-3 pt-8 transition-opacity duration-200 sm:px-4 ${
                  shouldShowControls
                    ? 'pointer-events-auto opacity-100'
                    : 'pointer-events-none opacity-0'
                }`}
              >
                {/* Seek Bar (larger touch hit-area + touch-none for smooth mobile scrubbing) */}
                <div className="mb-2 flex items-center gap-2.5">
                  <div className="relative flex h-7 flex-1 touch-none items-center sm:h-5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20 sm:h-1">
                      <div
                        className="h-full bg-[#E5484D]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      aria-label="Seek video timeline"
                      min={0}
                      max={duration > 0 ? duration : 100}
                      step={0.1}
                      value={duration > 0 ? Math.min(currentTime, duration) : 0}
                      onPointerDown={() => setIsSeeking(true)}
                      onPointerUp={() => setIsSeeking(false)}
                      onPointerCancel={() => setIsSeeking(false)}
                      onBlur={() => setIsSeeking(false)}
                      onChange={(event) => {
                        const nextSec = Number(event.target.value);
                        seekTo(nextSec);
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span
                      className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-[#E5484D] shadow sm:h-3 sm:w-3"
                      style={{ left: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-zinc-200">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20 active:scale-95 sm:h-7 sm:w-7"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-current sm:h-3.5 sm:w-3.5" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 fill-current sm:h-3.5 sm:w-3.5" />
                      )}
                    </button>

                    {/* Volume Mute + Slider (slider hidden on narrow mobile; hardware volume + mute toggle used) */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                        title="Mute / Unmute (M)"
                        className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-white/10 hover:text-white active:scale-95 sm:h-7 sm:w-7"
                      >
                        {effectiveVolume === 0 ? (
                          <VolumeX className="h-4 w-4 text-[#E5484D]" />
                        ) : effectiveVolume < 50 ? (
                          <Volume1 className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>

                      <input
                        type="range"
                        aria-label="Volume"
                        min={0}
                        max={100}
                        step={1}
                        value={effectiveVolume}
                        onChange={(event) =>
                          handleVolumeChange(Number(event.target.value))
                        }
                        className="hidden h-1 w-20 cursor-pointer accent-[#E5484D] sm:block"
                      />
                    </div>

                    {/* Timecode */}
                    <span className="tabular-nums text-[10px] text-zinc-300 sm:text-[11px]">
                      {formatShortTime(currentTime)}
                      <span className="mx-1 text-zinc-500">/</span>
                      <span className="text-zinc-400">
                        {duration > 0 ? formatShortTime(duration) : '--:--'}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={cyclePlaybackRate}
                      title="Playback speed"
                      className="rounded-md border border-white/15 bg-white/8 px-2.5 py-1.5 text-[10px] font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:text-white active:scale-95 sm:px-2 sm:py-1"
                    >
                      {playbackRate}x
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleFullscreen()}
                      aria-label={
                        isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
                      }
                      title="Fullscreen (F)"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-white/10 hover:text-white active:scale-95 sm:h-7 sm:w-7"
                    >
                      {isFullscreen ? (
                        <Minimize className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                      ) : (
                        <Maximize className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                      )}
                    </button>
                  </div>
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
