import { useEffect, useMemo, useState } from 'react';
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

  useEffect(() => {
    setIndex(0);
  }, [youtubeId, localThumbnail]);

  const src = candidates[index];

  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-zinc-900 font-mono text-[10px] uppercase tracking-widest text-zinc-600">
        No Preview
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => {
        if (index < candidates.length - 1) {
          setIndex((prev) => prev + 1);
        }
      }}
      className={className}
    />
  );
}
