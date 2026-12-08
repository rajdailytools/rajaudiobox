import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo, extractWaveformPeaks } from '../audio/core';
import { reverseAudioBuffer } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { WaveformCanvas } from '../components/WaveformCanvas';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const AudioReverseTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [origPeaks, setOrigPeaks] = useState<number[]>([]);
  const [revPeaks, setRevPeaks] = useState<number[]>([]);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; duration: number } | null>(
    null
  );

  const originalUrl = useObjectUrl(audio?.file ?? null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    setResult(null);
    setRevPeaks([]);
    setIsDecoding(true);
    try {
      const info = await decodeAudioFile(files[0]);
      setAudio(info);
      setOrigPeaks(extractWaveformPeaks(info.buffer, 200));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode audio file.');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleReverse = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(20);
    try {
      const reversed = reverseAudioBuffer(audio.buffer);
      setRevPeaks(extractWaveformPeaks(reversed, 200));
      setProgress(45);
      const encoded = await encodeAudioBuffer(reversed, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(45 + Math.round(p * 0.55)),
      });
      const base = sanitizeBaseName(audio.file.name, 'reversed-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}-reversed.${encoded.extension}`,
        duration: reversed.duration,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reversal failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setAudio(null);
    setOrigPeaks([]);
    setRevPeaks([]);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Decoding audio samples...' : 'Drop an audio file to reverse backwards'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {audio.formatLabel} · {formatTime(audio.duration)} · {formatBytes(audio.sizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] cursor-pointer"
            >
              Reset / Upload New
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              Original Waveform
            </span>
            <WaveformCanvas peaks={origPeaks} duration={audio.duration} height={116} />
            {originalUrl && <audio controls src={originalUrl} className="w-full h-10 mt-2" />}
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <div className="w-44 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Output Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="mp3">MP3 (192 kbps)</option>
                <option value="wav">WAV (16-bit PCM)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleReverse}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
            >
              <RotateCcw className="w-4 h-4" />
              Reverse Audio
            </button>
          </div>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && <ProcessingBar progress={progress} label="Reversing audio samples..." />}

          {revPeaks.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
                Reversed Waveform (Mirrored Timeline)
              </span>
              <WaveformCanvas peaks={revPeaks} duration={audio.duration} height={116} />
            </div>
          )}

          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={format.toUpperCase()}
              onReset={handleReset}
            />
          )}
        </>
      )}
    </div>
  );
};
