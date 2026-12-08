import React from 'react';
import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { formatBytes, formatTime, triggerBlobDownload } from '../utils/format';

interface AudioResultCardProps {
  blob: Blob;
  filename: string;
  durationSec?: number;
  formatLabel?: string;
  extraMeta?: string;
  onReset?: () => void;
}

export const AudioResultCard: React.FC<AudioResultCardProps> = ({
  blob,
  filename,
  durationSec,
  formatLabel,
  extraMeta,
  onReset,
}) => {
  const url = useObjectUrl(blob);

  return (
    <div className="rounded-xl border border-[#7C3AED]/35 dark:border-[#22D3EE]/35 bg-gradient-to-br from-[#7C3AED]/5 via-white to-[#2563EB]/5 dark:from-[#151E33] dark:via-[#151E33] dark:to-[#11182B] p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
              Processed Audio Ready
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#A5B4CC] mt-0.5 font-mono tabular-nums break-all">
              {filename} · {formatBytes(blob.size)}
              {typeof durationSec === 'number' && durationSec > 0 ? ` · ${formatTime(durationSec)}` : ''}
              {formatLabel ? ` · ${formatLabel}` : ''}
              {extraMeta ? ` · ${extraMeta}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => triggerBlobDownload(blob, filename)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download File
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          )}
        </div>
      </div>

      {url && (
        <div className="pt-1">
          <audio controls src={url} className="w-full h-11" preload="metadata" />
        </div>
      )}
    </div>
  );
};
