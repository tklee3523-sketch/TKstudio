import { motion } from 'motion/react';
import { CATEGORY_OPTIONS } from '../data/portfolio';
import { useScrollDirection } from '../hooks/useScrollDirection';
import type { PortfolioCategory } from '../types/portfolio';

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
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="tk-header-bg"
                    x1="0"
                    y1="0"
                    x2="64"
                    y2="64"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#18181D" />
                    <stop offset="100%" stopColor="#09090B" />
                  </linearGradient>
                </defs>
                <rect
                  x="2"
                  y="2"
                  width="60"
                  height="60"
                  rx="14"
                  fill="url(#tk-header-bg)"
                  stroke="#FFFFFF"
                  strokeOpacity="0.18"
                  strokeWidth="2.5"
                />
                <circle cx="51.5" cy="13" r="3.25" fill="#E5484D" />
                <path
                  d="M10 19H29.5V24.6H22.6V45H16.9V24.6H10V19Z"
                  fill="#FAFAFA"
                />
                <path
                  d="M32.5 19H38.2V30.1L46.9 19H53.8L43.9 31.4L54.4 45H47.2L38.2 33.1V45H32.5V19Z"
                  fill="#FAFAFA"
                />
                <rect
                  x="10"
                  y="50.5"
                  width="44"
                  height="2.8"
                  rx="1.4"
                  fill="#FFFFFF"
                  fillOpacity="0.16"
                />
                <rect
                  x="10"
                  y="50.5"
                  width="18"
                  height="2.8"
                  rx="1.4"
                  fill="#E5484D"
                />
              </svg>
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

        {/* Mobile: single-row at-a-glance pill bar without scrollbar */}
        <nav
          aria-label="Portfolio categories mobile"
          role="tablist"
          className="scrollbar-none grid grid-cols-[auto_repeat(4,minmax(0,1fr))] items-center gap-1 overflow-x-auto rounded-lg border border-white/10 bg-[#111113] p-0.5 md:hidden"
        >
          {CATEGORY_OPTIONS.map((option) => {
            const isActive = activeCategory === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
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
        </nav>
      </div>
    </motion.header>
  );
}
