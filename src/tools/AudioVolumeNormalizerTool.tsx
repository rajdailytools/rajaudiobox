import React, { useMemo, useState } from 'react';
import { BarChart2, Info } from 'lucide-react';
import { analyzeAudioLevels, decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { normalizeAudioBuffer } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const AudioVolumeNormalizerTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [mode, setMode] = useState<'peak' | 'rms'>('peak');
  const [targetPeakDb, setTargetPeakDb] = useState(-1.0);
  const [targetRmsDb, setTargetRmsDb] = useState(-16.0);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');

  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    appliedGainDb: number;
    afterPeakDb: number;
    afterRmsDb: number;
  } | null>(null);

  const origStats = useMemo(() => (audio ? analyzeAudioLevels(audio.buffer) : null), [audio]);

  const handleFiles = async (files: File[]) => {
    setError(null);
    setResult(null);
    setIsDecoding(true);
    try {
      const info = await decodeAudioFile(files[0]);
      setAudio(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode audio file.');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleNormalize = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(15);
    try {
      const target = mode === 'peak' ? targetPeakDb : targetRmsDb;
      const { buffer: normBuf, appliedGainDb } = normalizeAudioBuffer(audio.buffer, mode, target);
      const after = analyzeAudioLevels(normBuf);
      setProgress(40);
      const encoded = await encodeAudioBuffer(normBuf, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(40 + Math.round(p * 0.6)),
      });
      const base = sanitizeBaseName(audio.file.name, 'normalized');
      setResult({
        blob: encoded.blob,
        filename: `${base}-${mode}-normalized.${encoded.extension}`,
        appliedGainDb,
        afterPeakDb: after.peakDb,
        afterRmsDb: after.rmsDb,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Normalization failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Analyzing peak & RMS levels...' : 'Drop an audio file to analyze and normalize'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {formatTime(audio.duration)} · {formatBytes(audio.sizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAudio(null);
                setResult(null);
              }}
              className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] cursor-pointer"
            >
              Change File
            </button>
          </div>

          {origStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4 font-mono tabular-nums">
              <div>
                <p className="text-xs text-slate-500 dark:text-[#A5B4CC] font-sans">Measured Peak</p>
                <p className="text-base font-bold text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                  {origStats.peakDb.toFixed(1)} dBFS
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#A5B4CC] font-sans">Measured RMS</p>
                <p className="text-base font-bold text-[#7C3AED] dark:text-[#22D3EE] mt-0.5">
                  {origStats.rmsDb.toFixed(1)} dBFS
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#A5B4CC] font-sans">Headroom to 0 dB</p>
                <p className="text-base font-bold text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                  {Math.max(0, -origStats.peakDb).toFixed(1)} dB
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#A5B4CC] font-sans">Clipped Samples</p>
                <p className="text-base font-bold text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                  {origStats.clippedSamples.toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Mode Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setMode('peak')}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                mode === 'peak'
                  ? 'border-[#7C3AED] dark:border-[#22D3EE] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020]'
              }`}
            >
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Peak Normalization (Linear)
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A5B4CC] mt-1">
                Scales the entire audio uniformly so the loudest sample hits your chosen ceiling (e.g.,
                -1.0 dBFS). Preserves 100% of original dynamic range.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('rms')}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                mode === 'rms'
                  ? 'border-[#7C3AED] dark:border-[#22D3EE] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020]'
              }`}
            >
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                RMS Loudness Normalization (+ Soft Limiter)
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A5B4CC] mt-1">
                Matches average perceived energy to a target RMS dBFS (e.g., -16 dBFS for podcasts)
                while protecting transient peaks with a -0.3 dBFS soft limiter.
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {mode === 'peak' ? (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                  Target Peak Ceiling
                </label>
                <select
                  value={targetPeakDb}
                  onChange={(e) => setTargetPeakDb(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
                >
                  <option value={-0.1}>-0.1 dBFS (Maximum Loudness)</option>
                  <option value={-0.5}>-0.5 dBFS (Safe Mastering)</option>
                  <option value={-1.0}>-1.0 dBFS (Streaming Standard)</option>
                  <option value={-3.0}>-3.0 dBFS (Editing Headroom)</option>
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                  Target RMS Loudness
                </label>
                <select
                  value={targetRmsDb}
                  onChange={(e) => setTargetRmsDb(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
                >
                  <option value={-12}>-12 dBFS (Loud Music)</option>
                  <option value={-14}>-14 dBFS (Modern Streaming)</option>
                  <option value={-16}>-16 dBFS (Podcast / Spoken Word)</option>
                  <option value={-20}>-20 dBFS (Broadcast / Dynamic)</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5">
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
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center gap-2 text-xs text-slate-600 dark:text-[#A5B4CC]">
            <Info className="w-4 h-4 text-[#22D3EE] shrink-0" />
            <span>
              Method active:{' '}
              <strong className="text-slate-900 dark:text-[#F8FAFC]">
                {mode === 'peak'
                  ? `Linear Peak Normalization to ${targetPeakDb.toFixed(1)} dBFS`
                  : `Unweighted RMS Loudness Normalization to ${targetRmsDb.toFixed(1)} dBFS with -0.3 dBFS soft limiter`}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={handleNormalize}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
          >
            <BarChart2 className="w-4 h-4" />
            Normalize Audio
          </button>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && <ProcessingBar progress={progress} label="Normalizing and encoding audio..." />}

          {result && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4 font-mono tabular-nums text-xs">
                <div>
                  <span className="text-slate-500 dark:text-[#A5B4CC] block font-sans">Gain Applied</span>
                  <strong className="text-sm text-[#7C3AED] dark:text-[#22D3EE]">
                    {result.appliedGainDb >= 0 ? '+' : ''}
                    {result.appliedGainDb.toFixed(2)} dB
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-[#A5B4CC] block font-sans">Result Peak</span>
                  <strong className="text-sm text-slate-900 dark:text-[#F8FAFC]">
                    {result.afterPeakDb.toFixed(1)} dBFS
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-[#A5B4CC] block font-sans">Result RMS</span>
                  <strong className="text-sm text-slate-900 dark:text-[#F8FAFC]">
                    {result.afterRmsDb.toFixed(1)} dBFS
                  </strong>
                </div>
              </div>

              <AudioResultCard
                blob={result.blob}
                filename={result.filename}
                durationSec={audio.duration}
                formatLabel={format.toUpperCase()}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
