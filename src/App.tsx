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
  PlayerMode,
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
  const [playerMode, setPlayerMode] = useState<PlayerMode>('embed');
  const [modalClip, setModalClip] = useState<TimelineClip | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminModal, setAdminModal] = useState<AdminModalState>(null);

  const wasPlayingBeforeModalRef = useRef(true);

  const { clips, totalDuration } = useMemo(
    () => buildTimelineClips(activeCategory, items),
    [activeCategory, items],
  );

  // Clamp currentTime if clips were edited or deleted
  useEffect(() => {
    setCurrentTime((prev) => (prev >= totalDuration ? 0 : prev));
  }, [totalDuration]);

  // Derive active clip from current playhead position
  const activeClip = useMemo<TimelineClip | null>(() => {
    if (clips.length === 0) return null;
    const found = clips.find(
      (clip) => currentTime >= clip.startSec && currentTime < clip.endSec,
    );
    return found ?? clips[clips.length - 1];
  }, [clips, currentTime]);

  // Continuous timeline playhead clock (never paused by hover)
  useEffect(() => {
    if (!isPlaying || modalClip || adminModal || clips.length === 0) return;

    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        return next >= totalDuration ? next % totalDuration : next;
      });
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, modalClip, adminModal, clips.length, totalDuration]);

  const handleSelectCategory = useCallback((category: PortfolioCategory) => {
    setActiveCategory(category);
    setCurrentTime(0);
  }, []);

  const handleSeek = useCallback(
    (timeSec: number) => {
      const clamped = Math.min(
        Math.max(0, timeSec),
        Math.max(0, totalDuration - 0.01),
      );
      setCurrentTime(clamped);
    },
    [totalDuration],
  );

  const handleSelectClip = useCallback((clip: TimelineClip) => {
    setCurrentTime(clip.startSec + 0.01);
  }, []);

  const handleShuttle = useCallback(
    (direction: -1 | 1) => {
      if (clips.length === 0) return;
      const currentIndex = activeClip
        ? clips.findIndex((c) => c.id === activeClip.id)
        : 0;
      const nextIndex =
        (currentIndex + direction + clips.length) % clips.length;
      setCurrentTime(clips[nextIndex].startSec + 0.01);
    },
    [clips, activeClip],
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

      if (event.code === 'Space' || event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (event.key.toLowerCase() === 'j') {
        event.preventDefault();
        handleShuttle(-1);
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleShuttle(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalClip, adminModal, handleShuttle]);

  return (
    <div id="top" className="min-h-screen bg-[#09090B] text-zinc-100">
      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        totalCount={clips.length}
      />

      <main className="mx-auto max-w-[1600px] px-3 pb-14 pt-32 sm:px-5 md:pt-20">
        {/* Compact Positioning Strip — Work-First */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
          <p className="text-xs text-zinc-400 sm:text-sm">
            <span className="font-medium text-zinc-200">
              Digital Content Creator &amp; Motion Designer
            </span>
            <span className="mx-2 text-zinc-700">|</span>
            <span>
              기획력을 바탕으로 대중에게 다가갈 수 있는 영상을 만듭니다.
            </span>
          </p>
          <span className="hidden font-mono text-[10px] uppercase tracking-wider text-zinc-500 lg:inline">
            Shortcuts: J / K / L · Space
          </span>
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
          <div className="min-w-0 space-y-4">
            <ProgramMonitor
              activeClip={activeClip}
              currentTime={currentTime}
              totalDuration={totalDuration}
              isPlaying={isPlaying}
              playerMode={playerMode}
              onChangePlayerMode={setPlayerMode}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              onPrevClip={() => handleShuttle(-1)}
              onNextClip={() => handleShuttle(1)}
              onOpenModal={handleOpenModal}
            />

            <Timeline
              clips={clips}
              totalDuration={totalDuration}
              currentTime={currentTime}
              activeClipId={activeClip?.id ?? null}
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              onSeek={handleSeek}
              onOpenModal={handleOpenModal}
            />
          </div>

          <SelectedWorksPanel
            clips={clips}
            activeClipId={activeClip?.id ?? null}
            isAdmin={isAdmin}
            onSelectClip={handleSelectClip}
            onOpenModal={handleOpenModal}
            onAddProject={() => setAdminModal({ type: 'add' })}
            onEditProject={(clip) => setAdminModal({ type: 'edit', item: clip })}
            onDeleteProject={handleDeleteProject}
          />
        </div>
      </main>

      {/* Minimal Footer — Channels, Copyright, and subtle Local Admin toggle */}
      <footer className="border-t border-white/8 bg-[#09090B]">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 px-3 py-6 text-xs text-zinc-500 sm:flex-row sm:px-5">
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

      <VideoModal clip={modalClip} onClose={handleCloseModal} />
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
