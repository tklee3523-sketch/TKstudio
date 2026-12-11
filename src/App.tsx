import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Header } from './components/Header';
import { ProgramMonitor } from './components/ProgramMonitor';
import { SelectedWorksPanel } from './components/SelectedWorksPanel';
import { Timeline } from './components/Timeline';
import { VideoModal } from './components/VideoModal';
import { buildTimelineClips } from './data/portfolio';
import type {
  PlayerMode,
  PortfolioCategory,
  TimelineClip,
} from './types/portfolio';

export function App() {
  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategory>('all');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playerMode, setPlayerMode] = useState<PlayerMode>('embed');
  const [modalClip, setModalClip] = useState<TimelineClip | null>(null);

  const wasPlayingBeforeModalRef = useRef(true);

  const { clips, totalDuration } = useMemo(
    () => buildTimelineClips(activeCategory),
    [activeCategory],
  );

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
    if (!isPlaying || modalClip) return;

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
  }, [isPlaying, modalClip, totalDuration]);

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

  // NLE Keyboard Shortcuts: Space / K (Play/Pause), J (Prev), L (Next)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (modalClip) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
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
  }, [modalClip, handleShuttle]);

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
              onSeek={handleSeek}
              onOpenModal={handleOpenModal}
            />
          </div>

          <SelectedWorksPanel
            clips={clips}
            activeClipId={activeClip?.id ?? null}
            onSelectClip={handleSelectClip}
            onOpenModal={handleOpenModal}
          />
        </div>
      </main>

      {/* Minimal Footer — Channels & Copyright only (No Contact section) */}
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
          </div>
        </div>
      </footer>

      <VideoModal clip={modalClip} onClose={handleCloseModal} />
    </div>
  );
}

export default App;
