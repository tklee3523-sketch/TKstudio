import { useEffect, useRef, useState } from 'react';

export type ScrollDirection = 'up' | 'down';

interface UseScrollDirectionOptions {
  threshold?: number;
  topOffset?: number;
}

export function useScrollDirection({
  threshold = 12,
  topOffset = 64,
}: UseScrollDirectionOptions = {}) {
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      setAtTop(currentY <= 16);

      if (currentY <= topOffset) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      if (Math.abs(delta) < threshold) {
        return;
      }

      setHidden(delta > 0);
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, topOffset]);

  return { hidden, atTop };
}
