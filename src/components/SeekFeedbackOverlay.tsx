import { FastForward, Rewind } from 'lucide-react';
import type { SeekFeedbackState } from '../hooks/useDoubleTapSeek';

interface SeekFeedbackOverlayProps {
  feedback: SeekFeedbackState | null;
}

export function SeekFeedbackOverlay({ feedback }: SeekFeedbackOverlayProps) {
  if (!feedback) return null;

  const isLeft = feedback.side === 'left';
  const label = `${isLeft ? '-' : '+'}${feedback.totalSec}초`;

  return (
    <div
      key={feedback.key}
      role="status"
      aria-live="polite"
      aria-label={`${isLeft ? '뒤로' : '앞으로'} ${feedback.totalSec}초 이동`}
      className={`pointer-events-none absolute inset-y-0 z-20 flex w-[34%] items-center justify-center bg-white/10 backdrop-blur-[2px] ${
        isLeft ? 'left-0 rounded-r-full' : 'right-0 rounded-l-full'
      }`}
    >
      <div className="flex flex-col items-center gap-1 rounded-full bg-black/55 px-4 py-2.5 text-white shadow-lg backdrop-blur-md">
        {isLeft ? (
          <Rewind className="h-5 w-5 fill-current" aria-hidden="true" />
        ) : (
          <FastForward className="h-5 w-5 fill-current" aria-hidden="true" />
        )}
        <span className="font-mono text-xs font-semibold tabular-nums">
          {label}
        </span>
      </div>
    </div>
  );
}
