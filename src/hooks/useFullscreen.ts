import { useCallback, useEffect, useState, type RefObject } from 'react';

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

interface UseFullscreenOptions {
  /** Whether Escape key should exit fallback fullscreen directly (default: true). */
  handleEscape?: boolean;
}

/**
 * Manages native Fullscreen API with automatic viewport-fixed fallback for iOS Safari
 * and browsers where element-level requestFullscreen is unavailable or rejected.
 */
export function useFullscreen(
  targetRef: RefObject<HTMLElement | null>,
  { handleEscape = true }: UseFullscreenOptions = {},
) {
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isFallbackFullscreen, setIsFallbackFullscreen] = useState(false);

  const isFullscreen = isNativeFullscreen || isFallbackFullscreen;

  const exitFullscreen = useCallback(() => {
    const doc = document as FullscreenDocument;
    if (doc.fullscreenElement && doc.exitFullscreen) {
      void doc.exitFullscreen().catch(() => {});
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      void doc.webkitExitFullscreen();
    }
    setIsFallbackFullscreen(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const stage = targetRef.current as FullscreenElement | null;
    const doc = document as FullscreenDocument;
    const activeFs = doc.fullscreenElement ?? doc.webkitFullscreenElement;

    if (activeFs) {
      exitFullscreen();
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
  }, [exitFullscreen, isFallbackFullscreen, targetRef]);

  useEffect(() => {
    const syncFullscreen = () => {
      const doc = document as FullscreenDocument;
      const activeFs = doc.fullscreenElement ?? doc.webkitFullscreenElement;
      const nativeActive = Boolean(activeFs && activeFs === targetRef.current);
      setIsNativeFullscreen(nativeActive);
      if (nativeActive) {
        setIsFallbackFullscreen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (handleEscape && event.key === 'Escape' && isFallbackFullscreen) {
        event.preventDefault();
        setIsFallbackFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    if (handleEscape) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      if (handleEscape) {
        window.removeEventListener('keydown', onKeyDown);
      }
    };
  }, [handleEscape, isFallbackFullscreen, targetRef]);

  return {
    isFullscreen,
    isNativeFullscreen,
    isFallbackFullscreen,
    toggleFullscreen,
    exitFullscreen,
    setIsFallbackFullscreen,
  };
}
