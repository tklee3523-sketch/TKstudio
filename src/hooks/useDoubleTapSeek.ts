import { useCallback, useEffect, useRef, useState } from 'react';

export interface SeekFeedbackState {
  side: 'left' | 'right';
  totalSec: number;
  key: number;
}

interface UseDoubleTapSeekOptions {
  seekStepSec?: number;
  doubleTapWindowMs?: number;
  feedbackDurationMs?: number;
  onSeek: (deltaSec: number) => void;
  onSingleTap: () => void;
}

/**
 * Handles YouTube-style left/right edge double-tap (±5s) vs center single-tap
 * interaction with cumulative visual feedback state.
 */
export function useDoubleTapSeek({
  seekStepSec = 5,
  doubleTapWindowMs = 320,
  feedbackDurationMs = 750,
  onSeek,
  onSingleTap,
}: UseDoubleTapSeekOptions) {
  const singleClickTimerRef = useRef<number | null>(null);
  const seekFeedbackTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ side: 'left' | 'right'; at: number } | null>(
    null,
  );
  const [seekFeedback, setSeekFeedback] = useState<SeekFeedbackState | null>(
    null,
  );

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

  const reset = useCallback(() => {
    clearSingleClickTimer();
    clearSeekFeedbackTimer();
    lastTapRef.current = null;
    setSeekFeedback(null);
  }, [clearSeekFeedbackTimer, clearSingleClickTimer]);

  const showSeekFeedback = useCallback(
    (deltaSec: number) => {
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
      }, feedbackDurationMs);
    },
    [clearSeekFeedbackTimer, feedbackDurationMs],
  );

  const handleStageClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const ratio =
        rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5;
      const side: 'left' | 'right' | 'center' =
        ratio <= 0.32 ? 'left' : ratio >= 0.68 ? 'right' : 'center';

      if (side === 'center') {
        clearSingleClickTimer();
        lastTapRef.current = null;
        onSingleTap();
        return;
      }

      const now = performance.now();
      if (
        lastTapRef.current &&
        lastTapRef.current.side === side &&
        now - lastTapRef.current.at <= doubleTapWindowMs
      ) {
        clearSingleClickTimer();
        lastTapRef.current = { side, at: now };
        const delta = side === 'left' ? -seekStepSec : seekStepSec;
        onSeek(delta);
        showSeekFeedback(delta);
        return;
      }

      lastTapRef.current = { side, at: now };
      clearSingleClickTimer();
      singleClickTimerRef.current = window.setTimeout(() => {
        singleClickTimerRef.current = null;
        onSingleTap();
      }, doubleTapWindowMs);
    },
    [
      clearSingleClickTimer,
      doubleTapWindowMs,
      onSeek,
      onSingleTap,
      seekStepSec,
      showSeekFeedback,
    ],
  );

  useEffect(() => reset, [reset]);

  return {
    seekFeedback,
    handleStageClick,
    showSeekFeedback,
    reset,
  };
}
