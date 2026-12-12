import { useCallback } from 'react';
import { motion } from 'motion/react';
import { CATEGORY_OPTIONS } from '../data/portfolio';
import { useScrollDirection } from '../hooks/useScrollDirection';
import type { PortfolioCategory } from '../types/portfolio';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  activeCategory: PortfolioCategory;
  onSelectCategory: (category: PortfolioCategory) => void;
  totalCount: number;
}

const MOBILE_SHORT_LABELS: Record<PortfolioCategory, string> = {
  all: 'All',
  production: 'Prod',
  'short-form': 'Short',
  'video-journalist': 'VJ',
  'motion-2d': '2D',
};

export function Header({
  activeCategory,
  onSelectCategory,
  totalCount,
}: HeaderProps) {
  const { hidden, atTop } = useScrollDirection({ threshold: 10, topOffset: 56 });

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex = -1;
      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % CATEGORY_OPTIONS.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex =
          (index - 1 + CATEGORY_OPTIONS.length) % CATEGORY_OPTIONS.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = CATEGORY_OPTIONS.length - 1;
      }
      if (nextIndex < 0) return;

      event.preventDefault();
      onSelectCategory(CATEGORY_OPTIONS[nextIndex].id);
      const tablist = event.currentTarget.closest('[role="tablist"]');
      const tabs = tablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      tabs?.[nextIndex]?.focus();
    },
    [onSelectCategory],
  );

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={`studio-header fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        atTop
          ? 'border-white/8 bg-[#09090B]/85 backdrop-blur-md'
          : 'border-white/12 bg-[#09090B]/92 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-1.5 px-3 py-1.5 sm:px-5 md:flex-row md:items-center md:justify-between md:py-3">
        <div className="flex items-center justify-between gap-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-zinc-100 transition-opacity hover:opacity-85"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md">
              <BrandMark className="h-7 w-7" />
            </span>
            <span className="font-display text-sm font-bold tracking-tight sm:text-base">
              TK STUDIO
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-widest text-zinc-500 sm:inline">
              // TIMELINE
            </span>
          </a>

          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 md:hidden">
            {totalCount} CLIPS
          </span>
        </div>

        {/* Desktop: single horizontal pill bar */}
        <nav aria-label="Portfolio categories" className="hidden md:block">
          <div
            role="tablist"
            aria-label="트랙 카테고리 필터"
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111113] p-1"
          >
            {CATEGORY_OPTIONS.map((option, index) => {
              const isActive = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  onClick={() =>
                    onSelectCategory(
                      option.id !== 'all' && isActive ? 'all' : option.id,
                    )
                  }
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-category-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {option.code && (
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? 'text-zinc-600' : 'text-zinc-500'
                        }`}
                      >
                        {option.code}
                      </span>
                    )}
                    <span>{option.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile: single-row at-a-glance pill bar without scrollbar */}
        <nav aria-label="Portfolio categories mobile" className="md:hidden">
          <div
            role="tablist"
            aria-label="모바일 트랙 카테고리 필터"
            className="scrollbar-none grid grid-cols-[auto_repeat(4,minmax(0,1fr))] items-center gap-1 overflow-x-auto rounded-lg border border-white/10 bg-[#111113] p-0.5"
          >
            {CATEGORY_OPTIONS.map((option, index) => {
              const isActive = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  title={option.code ? `${option.code} ${option.label}` : option.label}
                  onClick={() =>
                    onSelectCategory(
                      option.id !== 'all' && isActive ? 'all' : option.id,
                    )
                  }
                  className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium leading-none transition-colors sm:px-2.5 sm:text-[11px] ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {option.code && (
                    <span
                      className={`shrink-0 font-mono text-[9px] sm:text-[10px] ${
                        isActive ? 'text-zinc-600' : 'text-zinc-500'
                      }`}
                    >
                      {option.code}
                    </span>
                  )}
                  <span className="truncate sm:hidden">
                    {MOBILE_SHORT_LABELS[option.id]}
                  </span>
                  <span className="hidden truncate sm:inline">{option.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </motion.header>
  );
}
