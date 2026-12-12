import { useId } from 'react';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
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
        fill={`url(#${gradientId})`}
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="2.5"
      />
      <circle cx="51.5" cy="13" r="3.25" fill="#E5484D" />
      <path d="M10 19H29.5V24.6H22.6V45H16.9V24.6H10V19Z" fill="#FAFAFA" />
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
  );
}
