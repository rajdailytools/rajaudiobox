import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProcessingBarProps {
  progress: number;
  label: string;
}

export const ProcessingBar: React.FC<ProcessingBarProps> = ({ progress, label }) => {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-[#F8FAFC]">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED] dark:text-[#22D3EE]" />
          {label}
        </span>
        <span className="font-mono tabular-nums text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
          {pct}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#22D3EE] transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
