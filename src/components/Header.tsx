import { motion } from 'motion/react';
import { Film } from 'lucide-react';
import { CATEGORY_OPTIONS } from '../data/portfolio';
import { useScrollDirection } from '../hooks/useScrollDirection';
import type { PortfolioCategory } from '../types/portfolio';

interface HeaderProps {
  activeCategory: PortfolioCategory;
  onSelectCategory: (category: PortfolioCategory) => void;
  totalCount: number;
}

export function Header({
  activeCategory,
  onSelectCategory,
  totalCount,
}: HeaderProps) {
  const { hidden, atTop } = useScrollDirection({ threshold: 10, topOffset: 56 });
  const trackOptions = CATEGORY_OPTIONS.filter((opt) => opt.id !== 'all');

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        atTop
          ? 'border-white/8 bg-[#09090B]/85 backdrop-blur-md'
          : 'border-white/12 bg-[#09090B]/92 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-3 py-2.5 sm:px-5 md:flex-row md:items-center md:justify-between md:py-3">
        <div className="flex items-center justify-between gap-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-zinc-100 transition-opacity hover:opacity-85"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-zinc-900 text-zinc-100">
              <Film className="h-3.5 w-3.5" />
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
        <nav
          aria-label="Portfolio categories"
          role="tablist"
          className="hidden items-center gap-1 rounded-lg border border-white/10 bg-[#111113] p-1 md:flex"
        >
          {CATEGORY_OPTIONS.map((option) => {
            const isActive = activeCategory === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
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
        </nav>

        {/* Mobile: All + 2x2 grid navigation */}
        <nav
          aria-label="Portfolio categories mobile"
          role="tablist"
          className="flex flex-col gap-1.5 md:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {trackOptions.map((option) => {
              const isActive = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() =>
                    onSelectCategory(isActive ? 'all' : option.id)
                  }
                  className={`relative flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'border-zinc-100 bg-zinc-100 text-zinc-950'
                      : 'border-white/10 bg-[#111113] text-zinc-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] ${
                      isActive ? 'text-zinc-600' : 'text-zinc-500'
                    }`}
                  >
                    {option.code}
                  </span>
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
          {activeCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="rounded-md border border-white/10 bg-zinc-900/80 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300 hover:text-white"
            >
              Show All Tracks
            </button>
          )}
        </nav>
      </div>
    </motion.header>
  );
}
