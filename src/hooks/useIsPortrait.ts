import { useEffect, useState } from 'react';

/** Tracks whether the current viewport is in portrait orientation. */
export function useIsPortrait(): boolean {
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(orientation: portrait)').matches ||
        window.innerHeight > window.innerWidth
      : false,
  );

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

  return isPortrait;
}
