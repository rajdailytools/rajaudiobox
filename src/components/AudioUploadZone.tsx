import React, { useRef, useState } from 'react';
import { AlertCircle, Upload } from 'lucide-react';

interface AudioUploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  label?: string;
  helperText?: string;
  error?: string | null;
  disabled?: boolean;
}

export const AudioUploadZone: React.FC<AudioUploadZoneProps> = ({
  onFilesSelected,
  multiple = false,
  accept = 'audio/*,.mp3,.wav,.ogg,.webm,.m4a,.aac,.flac',
  label = 'Drop your audio file here, or click to browse',
  helperText = 'Supports MP3, WAV, OGG, M4A, AAC, FLAC, and WebM (up to 120 MB)',
  error = null,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList);
    onFilesSelected(multiple ? arr : [arr[0]]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        className={`relative rounded-xl border-2 border-dashed p-7 sm:p-10 text-center transition-all cursor-pointer select-none ${
          disabled
            ? 'opacity-60 pointer-events-none border-slate-300 dark:border-slate-700'
            : dragging
            ? 'border-[#22D3EE] bg-[#7C3AED]/10 dark:bg-[#22D3EE]/10'
            : 'border-slate-300 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0B1020]/60 hover:border-[#7C3AED] dark:hover:border-[#22D3EE]/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        <div className="mx-auto w-13 h-13 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-white flex items-center justify-center shadow-lg shadow-[#7C3AED]/25 mb-4">
          <Upload className="w-6 h-6" />
        </div>

        <p className="text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">{label}</p>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">{helperText}</p>

        <div className="mt-5">
          <span className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold shadow-sm">
            {multiple ? 'Select Audio Files' : 'Choose Audio File'}
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 px-4 py-3 flex items-start gap-2.5 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
