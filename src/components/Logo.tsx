import React from 'react';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', showWordmark = true }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="rabLogoBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="rabLogoWave" x1="14" y1="32" x2="50" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#rabLogoBg)" />
        {/* Acoustic arch motif */}
        <path
          d="M15 35C15 24.5 22.6 16 32 16C41.4 16 49 24.5 49 35"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Soundwave bars */}
        <rect x="14" y="29" width="4.5" height="10" rx="2.25" fill="url(#rabLogoWave)" />
        <rect x="22" y="21" width="4.5" height="26" rx="2.25" fill="url(#rabLogoWave)" />
        <rect x="30" y="14" width="4.5" height="36" rx="2.25" fill="url(#rabLogoWave)" />
        <rect x="38" y="22" width="4.5" height="24" rx="2.25" fill="url(#rabLogoWave)" />
        <rect x="46" y="28" width="4.5" height="12" rx="2.25" fill="url(#rabLogoWave)" />
      </svg>
      {showWordmark && (
        <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          Raj<span className="bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#22D3EE] bg-clip-text text-transparent">Audio</span>Box
        </span>
      )}
    </span>
  );
};
