'use client';

export function VerifyBadge({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block align-middle drop-shadow-lg"
      aria-label="verified"
    >
      <defs>
        <linearGradient id="verifyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent, #22d3ee)" />
          <stop offset="50%" stopColor="var(--accent2, #a78bfa)" />
          <stop offset="100%" stopColor="var(--accent3, #f472b6)" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <circle cx="12" cy="12" r="11" fill="url(#verifyGrad)" filter="url(#glow)" />
      <path
        d="M7.2 12.8 L10.8 16.2 L17 9"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
