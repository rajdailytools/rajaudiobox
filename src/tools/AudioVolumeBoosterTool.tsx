import React, { useMemo, useState } from 'react';
import { ShieldCheck, Volume2 } from 'lucide-react';
import { analyzeAudioLevels, decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { boostVolumeBuffer } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const AudioVolumeBoosterTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [gainDb, setGainDb] = useState(6);
  const [preventClipping, setPreventClipping] = useState(true);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    newPeakDb: number;
    newRmsDb: number;
    peaksLimited: number;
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
      setError(err instanceof Error ? err.message : 'Unable to decode audio.');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleBoost = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(15);
    try {
      const { buffer: boosted, peaksLimited } = boostVolumeBuffer(
        audio.buffer,
        gainDb,
        preventClipping
      );
      const afterStats = analyzeAudioLevels(boosted);
      setProgress(40);
      const encoded = await encodeAudioBuffer(boosted, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(40 + Math.round(p * 0.6)),
      });
      const base = sanitizeBaseName(audio.file.name, 'boosted-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}-${gainDb >= 0 ? 'plus' : 'minus'}${Math.abs(gainDb)}dB.${encoded.extension}`,
        newPeakDb: afterStats.peakDb,
        newRmsDb: afterStats.rmsDb,
        peaksLimited,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Volume boost failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const pctGain = Math.round(Math.pow(10, gainDb / 20) * 100);

  return (
    <div className="space-y-6">
      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Measuring peak levels...' : 'Drop a quiet audio file to boost volume'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {formatTime(audio.duration)} · {formatBytes(audio.sizeBytes)}
                {origStats &&
                  ` · Original Peak: ${origStats.peakDb.toFixed(1)} dBFS · RMS: ${origStats.rmsDb.toFixed(1)} dBFS`}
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

          {/* Quick dB Presets */}
          <div className="flex flex-wrap gap-2">
            {[-6, -3, 3, 6, 9, 12, 18].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setGainDb(preset)}
                className={`px-3.5 py-2 rounded-lg font-mono tabular-nums text-xs font-bold border transition-colors cursor-pointer ${
                  gainDb === preset
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-[#A5B4CC] hover:border-[#7C3AED]'
                }`}
              >
                {preset > 0 ? `+${preset} dB` : `${preset} dB`}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              <span>Gain Adjustment</span>
              <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                {gainDb >= 0 ? `+${gainDb.toFixed(1)}` : gainDb.toFixed(1)} dB ({pctGain}%)
              </span>
            </div>
            <input
              type="range"
              min={-12}
              max={24}
              step={0.5}
              value={gainDb}
              onChange={(e) => setGainDb(Number(e.target.value))}
              className="w-full audio-slider"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={preventClipping}
                onChange={(e) => setPreventClipping(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED] mt-0.5"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#22D3EE]" />
                  Soft-Clip Peak Limiter (-0.3 dBFS Ceiling)
                </p>
                <p className="text-xs text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                  Smoothly saturates loud peaks to prevent harsh digital clipping distortion.
                </p>
              </div>
            </label>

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

          <button
            type="button"
            onClick={handleBoost}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
          >
            <Volume2 className="w-4 h-4" />
            Apply {gainDb >= 0 ? `+${gainDb}` : gainDb} dB Gain
          </button>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && <ProcessingBar progress={progress} label="Amplifying and encoding audio..." />}

          {result && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4 font-mono tabular-nums text-xs">
                <div>
                  <span className="text-slate-500 dark:text-[#A5B4CC] block">New Peak Level</span>
                  <strong className="text-sm text-slate-900 dark:text-[#F8FAFC]">
                    {result.newPeakDb.toFixed(1)} dBFS
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-[#A5B4CC] block">New RMS Loudness</span>
                  <strong className="text-sm text-[#7C3AED] dark:text-[#22D3EE]">
                    {result.newRmsDb.toFixed(1)} dBFS
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-[#A5B4CC] block">
                    {preventClipping ? 'Soft-Limited Samples' : 'Hard-Clipped Samples'}
                  </span>
                  <strong className="text-sm text-slate-900 dark:text-[#F8FAFC]">
                    {result.peaksLimited.toLocaleString()}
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
