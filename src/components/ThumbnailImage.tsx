import { useEffect, useMemo, useState } from 'react';
import { Film } from 'lucide-react';
import { getThumbnailCandidates } from '../utils/youtube';

interface ThumbnailImageProps {
  youtubeId: string;
  localThumbnail?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function ThumbnailImage({
  youtubeId,
  localThumbnail,
  alt,
  className = 'h-full w-full object-cover',
  loading = 'lazy',
}: ThumbnailImageProps) {
  const candidates = useMemo(
    () => getThumbnailCandidates(youtubeId, localThumbnail),
    [youtubeId, localThumbnail],
  );
  const [index, setIndex] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setIndex(0);
    setExhausted(false);
  }, [youtubeId, localThumbnail]);

  const src = candidates[index];

  if (!src || exhausted) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-zinc-900 text-zinc-600">
        <Film className="h-4 w-4" />
        <span className="font-mono text-[9px] uppercase tracking-widest">
          No Preview
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (index < candidates.length - 1) {
          setIndex((prev) => prev + 1);
        } else {
          setExhausted(true);
        }
      }}
      className={className}
    />
  );
}
