import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Code2,
  ExternalLink,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { AdminModal, type AdminModalState } from './components/AdminModal';
import { Header } from './components/Header';
import { ProgramMonitor } from './components/ProgramMonitor';
import { SelectedWorksPanel } from './components/SelectedWorksPanel';
import { Timeline } from './components/Timeline';
import { VideoModal } from './components/VideoModal';
import { buildTimelineClips } from './data/portfolio';
import { usePortfolioStore } from './hooks/usePortfolioStore';
import type {
  PortfolioCategory,
  TimelineClip,
} from './types/portfolio';

export function App() {
  const {
    items,
    isCustomized,
    addItem,
    updateItem,
    deleteItem,
    resetItems,
    exportJson,
  } = usePortfolioStore();

  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategory>('all');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [modalClip, setModalClip] = useState<TimelineClip | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminModal, setAdminModal] = useState<AdminModalState>(null);
  const [viewedClipIds, setViewedClipIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [restartSignal, setRestartSignal] = useState(0);

  const wasPlayingBeforeModalRef = useRef(true);

  // Keep all clips at their fixed master timeline positions regardless of category filter
  const { clips: allClips, totalDuration } = useMemo(
    () => buildTimelineClips('all', items),
    [items],
  );

  // Enabled clips for the currently selected track (or all tracks)
  const activeClips = useMemo(
    () =>
      activeCategory === 'all'
        ? allClips
        : allClips.filter((clip) => clip.category === activeCategory),
    [allClips, activeCategory],
  );

  // Keep currentTime aligned to an enabled clip when items or activeCategory change
  useEffect(() => {
    if (activeClips.length === 0) return;
    setCurrentTime((prev) => {
      const inEnabled = activeClips.some(
        (clip) => prev >= clip.startSec && prev < clip.endSec,
      );
      return inEnabled ? prev : activeClips[0].startSec + 0.01;
    });
  }, [activeClips]);

  // Derive active clip from current playhead position among enabled clips
  const activeClip = useMemo<TimelineClip | null>(() => {
    if (activeClips.length === 0) return null;
    const found = activeClips.find(
      (clip) => currentTime >= clip.startSec && currentTime < clip.endSec,
    );
    return found ?? activeClips[0];
  }, [activeClips, currentTime]);

  // Record viewed clips whenever activeClip or modalClip changes
  useEffect(() => {
    const idsToMark = [activeClip?.id, modalClip?.id].filter(
      (id): id is string => Boolean(id),
    );
    if (idsToMark.length === 0) return;
    setViewedClipIds((prev) => {
      if (idsToMark.every((id) => prev.has(id))) return prev;
      const next = new Set(prev);
      for (const id of idsToMark) {
        next.add(id);
      }
      return next;
    });
  }, [activeClip?.id, modalClip?.id]);

  const activeClipIndex = useMemo(() => {
    if (!activeClip) return -1;
    return activeClips.findIndex((clip) => clip.id === activeClip.id);
  }, [activeClips, activeClip]);

  const lastActiveClipId =
    activeClips.length > 0 ? activeClips[activeClips.length - 1].id : null;
  const hasViewedLastClip = Boolean(
    lastActiveClipId && viewedClipIds.has(lastActiveClipId),
  );

  const activeClipDuration = activeClip
    ? Math.max(0.001, activeClip.endSec - activeClip.startSec)
    : 0;
  const activeClipElapsed = activeClip
    ? Math.max(0, currentTime - activeClip.startSec)
    : 0;
  const previewRestartThreshold = Math.min(3, activeClipDuration / 2);
  const isPastPreviewRestart =
    Boolean(activeClip) && activeClipElapsed >= previewRestartThreshold;

  const canGoPrevPreviewClip =
    activeClips.length > 1 && (activeClipIndex > 0 || hasViewedLastClip);
  const canPrevClip = isPastPreviewRestart || canGoPrevPreviewClip;
  const canNextClip = activeClips.length > 1;

  const modalClipIndex = useMemo(() => {
    if (!modalClip) return -1;
    return activeClips.findIndex((clip) => clip.id === modalClip.id);
  }, [activeClips, modalClip]);

  const canGoPrevModalClip =
    activeClips.length > 1 && (modalClipIndex > 0 || hasViewedLastClip);
  const canNextModalClip = activeClips.length > 1;

  // Continuous timeline playhead clock (skips disabled tracks when a single track is soloed)
  useEffect(() => {
    if (!isPlaying || modalClip || adminModal || activeClips.length === 0) {
      return;
    }

    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        const insideActive = activeClips.some(
          (clip) => next >= clip.startSec && next < clip.endSec,
        );
        if (insideActive) {
          return next;
        }
        const upcoming = activeClips.find((clip) => clip.startSec >= next - 0.001);
        return (upcoming ?? activeClips[0]).startSec + 0.001;
      });
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, modalClip, adminModal, activeClips]);

  const handleSelectCategory = useCallback(
    (category: PortfolioCategory) => {
      setActiveCategory(category);
      if (category === 'all') {
        return;
      }
      const targetClips = allClips.filter((clip) => clip.category === category);
      if (targetClips.length > 0) {
        setCurrentTime((prev) => {
          const alreadyInTrack = targetClips.some(
            (clip) => prev >= clip.startSec && prev < clip.endSec,
          );
          return alreadyInTrack ? prev : targetClips[0].startSec + 0.01;
        });
        setIsPlaying(true);
      } else {
        setCurrentTime(0);
      }
    },
    [allClips],
  );

  const handleSeek = useCallback(
    (timeSec: number) => {
      if (activeClips.length === 0) return;
      const clamped = Math.min(
        Math.max(0, timeSec),
        Math.max(0, totalDuration - 0.01),
      );

      // If seeking within an enabled clip, jump directly there;
      // otherwise snap to the nearest enabled clip when a track is soloed.
      const directClip = activeClips.find(
        (clip) => clamped >= clip.startSec && clamped < clip.endSec,
      );

      if (directClip) {
        setCurrentTime(clamped);
      } else {
        let nearest = activeClips[0];
        let minDist = Infinity;
        for (const clip of activeClips) {
          const dist = Math.min(
            Math.abs(clamped - clip.startSec),
            Math.abs(clamped - clip.endSec),
          );
          if (dist < minDist) {
            minDist = dist;
            nearest = clip;
          }
        }
        setCurrentTime(nearest.startSec + 0.01);
      }
      setIsPlaying(true);
    },
    [activeClips, totalDuration],
  );

  const handleSelectClip = useCallback((clip: TimelineClip) => {
    setCurrentTime(clip.startSec + 0.01);
    setIsPlaying(true);
  }, []);

  const handleActivateClip = useCallback(
    (clip: TimelineClip, timeSec?: number) => {
      if (activeCategory !== 'all' && activeCategory !== clip.category) {
        setActiveCategory(clip.category);
      }
      const targetTime =
        typeof timeSec === 'number' &&
        timeSec >= clip.startSec &&
        timeSec < clip.endSec
          ? timeSec
          : clip.startSec + 0.01;
      setCurrentTime(targetTime);
      setIsPlaying(true);
    },
    [activeCategory],
  );

  const handleShuttle = useCallback(
    (direction: -1 | 1) => {
      if (activeClipIndex < 0 || !activeClip) return;

      if (direction === -1) {
        if (isPastPreviewRestart) {
          setCurrentTime(activeClip.startSec + 0.01);
          setRestartSignal((prev) => prev + 1);
          setIsPlaying(true);
          return;
        }
        if (activeClipIndex > 0) {
          setCurrentTime(activeClips[activeClipIndex - 1].startSec + 0.01);
          setIsPlaying(true);
          return;
        }
        if (activeClips.length > 1 && hasViewedLastClip) {
          setCurrentTime(activeClips[activeClips.length - 1].startSec + 0.01);
          setIsPlaying(true);
        }
        return;
      }

      if (activeClips.length <= 1) return;
      const nextIndex = (activeClipIndex + 1) % activeClips.length;
      setCurrentTime(activeClips[nextIndex].startSec + 0.01);
      setIsPlaying(true);
    },
    [
      activeClips,
      activeClip,
      activeClipIndex,
      isPastPreviewRestart,
      hasViewedLastClip,
    ],
  );

  const handleModalShuttle = useCallback(
    (direction: -1 | 1) => {
      if (modalClipIndex < 0 || activeClips.length <= 1) return;

      if (direction === -1) {
        let prevIndex = -1;
        if (modalClipIndex > 0) {
          prevIndex = modalClipIndex - 1;
        } else if (hasViewedLastClip) {
          prevIndex = activeClips.length - 1;
        }
        if (prevIndex < 0) return;
        const prevClip = activeClips[prevIndex];
        setCurrentTime(prevClip.startSec + 0.01);
        setModalClip(prevClip);
        return;
      }

      const nextIndex = (modalClipIndex + 1) % activeClips.length;
      const nextClip = activeClips[nextIndex];
      setCurrentTime(nextClip.startSec + 0.01);
      setModalClip(nextClip);
    },
    [activeClips, modalClipIndex, hasViewedLastClip],
  );

  const handleOpenModal = useCallback(
    (clip: TimelineClip) => {
      wasPlayingBeforeModalRef.current = isPlaying;
      setCurrentTime(clip.startSec + 0.01);
      setModalClip(clip);
    },
    [isPlaying],
  );

  const handleCloseModal = useCallback(() => {
    setModalClip(null);
    setIsPlaying(wasPlayingBeforeModalRef.current);
  }, []);

  const handleCloseAdminModal = useCallback(() => {
    setAdminModal(null);
  }, []);

  const handleDeleteProject = useCallback(
    (id: string) => {
      deleteItem(id);
    },
    [deleteItem],
  );

  // NLE Keyboard Shortcuts: Space / K (Play/Pause), J (Prev), L (Next), Ctrl/Cmd+Shift+A (Admin)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        setIsAdmin((prev) => !prev);
        return;
      }

      if (modalClip || adminModal) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) {
          setIsPlaying((prev) => !prev);
        }
      } else if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!event.repeat) {
          setIsPlaying((prev) => !prev);
        }
      } else if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        handleShuttle(-1);
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleShuttle(1);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [modalClip, adminModal, handleShuttle]);

  return (
    <div
      id="top"
      className="studio-shell bg-[#09090B] text-zinc-100"
    >
      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        totalCount={activeClips.length}
      />

      <main className="studio-main mx-auto w-full max-w-[1600px] px-3 pb-10 pt-32 sm:px-5 md:pt-20">
        {/* Compact Positioning Strip — Work-First */}
        <div className="mb-2.5 flex shrink-0 flex-wrap items-center justify-between gap-2 px-0.5">
          <p className="text-xs text-zinc-400 sm:text-sm">
            <span className="font-medium text-zinc-200">
              Digital Content Creator &amp; Motion Designer
            </span>
            <span className="mx-2 text-zinc-700">|</span>
            <span>
              기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다.
            </span>
          </p>
        </div>

        {/* Local Admin Mode Bar (visible only when toggled on) */}
        <AnimatePresence>
          {isAdmin && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5484D]/35 bg-[#141012] px-3.5 py-2 font-mono text-[11px]">
                <div className="flex items-center gap-2 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-[#E5484D]" />
                  <span>LOCAL ADMIN MODE</span>
                  {isCustomized && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                      localStorage active
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAdminModal({ type: 'add' })}
                    className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2.5 py-1 font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    <Plus className="h-3 w-3" />
                    Add Project
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAdminModal({ type: 'export', json: exportJson() })
                    }
                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Code2 className="h-3 w-3" />
                    Export JSON
                  </button>
                  {isCustomized && (
                    <button
                      type="button"
                      onClick={resetItems}
                      className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsAdmin(false)}
                    className="rounded border border-white/10 px-2.5 py-1 text-zinc-400 transition-colors hover:text-white"
                  >
                    Exit
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Studio Workspace:
            Left = Program Monitor + 4-Track Timeline
            Right (Wide Desktop & Mobile Landscape) / Bottom (Portrait & Narrow) = Selected Works */}
        <div className="studio-workspace">
          <div className="studio-main-col">
            <ProgramMonitor
              activeClip={activeClip}
              currentTime={currentTime}
              totalDuration={totalDuration}
              isPlaying={isPlaying}
              canPrevClip={canPrevClip}
              canNextClip={canNextClip}
              isPrevRestart={isPastPreviewRestart}
              restartSignal={restartSignal}
              onSetPlaying={setIsPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              onPrevClip={() => handleShuttle(-1)}
              onNextClip={() => handleShuttle(1)}
              onOpenModal={handleOpenModal}
            />

            <Timeline
              clips={allClips}
              totalDuration={totalDuration}
              currentTime={currentTime}
              activeClipId={activeClip?.id ?? null}
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              onActivateClip={handleActivateClip}
              onSeek={handleSeek}
              onOpenModal={handleOpenModal}
            />
          </div>

          <div className="studio-bin-slot">
            <SelectedWorksPanel
              clips={activeClips}
              activeClipId={activeClip?.id ?? null}
              isAdmin={isAdmin}
              onSelectClip={handleSelectClip}
              onOpenModal={handleOpenModal}
              onAddProject={() => setAdminModal({ type: 'add' })}
              onEditProject={(clip) =>
                setAdminModal({ type: 'edit', item: clip })
              }
              onDeleteProject={handleDeleteProject}
            />
          </div>
        </div>
      </main>

      {/* Minimal Footer — Channels, Copyright, and subtle Local Admin toggle */}
      <footer className="shrink-0 border-t border-white/8 bg-[#09090B]">
        <div className="studio-footer-inner mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 px-3 py-6 text-xs text-zinc-500 sm:flex-row sm:px-5">
          <p className="font-mono text-[11px]">
            © 2026 TK Studio. All rights reserved.
          </p>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <a
              href="https://www.youtube.com/@biggam_couple/shorts"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TK Studio YouTube Channel"
              className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-white"
            >
              <span>YouTube</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://www.instagram.com/biggam_couple/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TK Studio Instagram"
              className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-white"
            >
              <span>Instagram</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => setIsAdmin((prev) => !prev)}
              aria-pressed={isAdmin}
              title="Local Admin Mode (Ctrl/Cmd + Shift + A)"
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors ${
                isAdmin
                  ? 'bg-[#E5484D]/15 text-[#E5484D]'
                  : 'text-zinc-600 hover:text-zinc-300'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </footer>

      <VideoModal
        clip={modalClip}
        canGoPrevClip={canGoPrevModalClip}
        canNextClip={canNextModalClip}
        onPrevClip={() => handleModalShuttle(-1)}
        onNextClip={() => handleModalShuttle(1)}
        onClose={handleCloseModal}
      />
      <AdminModal
        state={adminModal}
        onClose={handleCloseAdminModal}
        onSaveAdd={addItem}
        onSaveEdit={updateItem}
      />
    </div>
  );
}

export default App;
