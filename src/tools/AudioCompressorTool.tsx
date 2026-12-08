import React, { useState } from 'react';
import { Info, Minimize2 } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

const PRESETS = [
  { id: 'voice-max', label: 'Maximum Voice Compression', bitrate: 48, channels: 1, rate: 22050, desc: 'Smallest files for lectures & notes' },
  { id: 'podcast', label: 'Balanced Podcast', bitrate: 64, channels: 1, rate: 44100, desc: 'Clear speech at low file size' },
  { id: 'standard', label: 'Standard Music', bitrate: 96, channels: 2, rate: 44100, desc: 'Compact stereo audio' },
  { id: 'high', label: 'Light Compression', bitrate: 128, channels: 2, rate: 44100, desc: 'Good stereo fidelity' },
];

export const AudioCompressorTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [bitrate, setBitrate] = useState(96);
  const [downmixMono, setDownmixMono] = useState(false);
  const [reduceSampleRate, setReduceSampleRate] = useState(false);
  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null);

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

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setBitrate(p.bitrate);
    setDownmixMono(p.channels === 1);
    setReduceSampleRate(p.rate === 22050);
  };

  const handleCompress = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(5);
    try {
      const targetRate = reduceSampleRate ? 22050 : Math.min(44100, audio.sampleRate);
      const targetCh = downmixMono ? 1 : Math.min(2, audio.numberOfChannels);
      const encoded = await encodeAudioBuffer(audio.buffer, {
        format: 'mp3',
        bitrateKbps: bitrate,
        sampleRate: targetRate,
        channels: targetCh,
        onProgress: setProgress,
      });
      const base = sanitizeBaseName(audio.file.name, 'compressed');
      setResult({
        blob: encoded.blob,
        filename: `${base}-compressed-${bitrate}kbps.mp3`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const isLosslessInput = audio ? ['WAV', 'FLAC', 'AIFF'].includes(audio.formatLabel) : false;
  const savingsBytes = audio && result ? audio.sizeBytes - result.blob.size : 0;
  const savingsPct = audio && result && audio.sizeBytes > 0 ? (savingsBytes / audio.sizeBytes) * 100 : 0;

  return (
    <div className="space-y-6">
      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Analyzing audio file...' : 'Drop a WAV, FLAC, M4A, or MP3 file to compress'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                Original: {audio.formatLabel} · {formatBytes(audio.sizeBytes)} · {formatTime(audio.duration)}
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

          {/* Transparent explanation of lossless -> lossy MP3 compression */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-[#A5B4CC]">
            <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
            <span>
              {isLosslessInput ? (
                <>
                  <strong>Lossless to Lossy Conversion:</strong> Your input is an uncompressed/lossless{' '}
                  <strong>{audio.formatLabel}</strong> file. Audio Compressor reduces file size by
                  re-encoding it into lossy <strong>MP3</strong> at your chosen bitrate—it does not keep
                  an uncompressed WAV container.
                </>
              ) : (
                <>
                  <strong>Bitrate Re-Encoding:</strong> Audio Compressor re-encodes your audio to lossy{' '}
                  <strong>MP3</strong> at the selected target bitrate. To reduce an already-compressed
                  MP3, pick a bitrate lower than your source file.
                </>
              )}
            </span>
          </div>

          {/* Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  bitrate === p.bitrate &&
                  downmixMono === (p.channels === 1) &&
                  reduceSampleRate === (p.rate === 22050)
                    ? 'border-[#7C3AED] dark:border-[#22D3EE] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] hover:border-slate-400'
                }`}
              >
                <p className="text-xs font-bold text-slate-900 dark:text-[#F8FAFC]">{p.label}</p>
                <p className="font-mono text-[11px] text-[#7C3AED] dark:text-[#22D3EE] mt-0.5">
                  {p.bitrate} kbps · {p.channels === 1 ? 'Mono' : 'Stereo'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-[#A5B4CC] mt-1">{p.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Target MP3 Bitrate
              </label>
              <select
                value={bitrate}
                onChange={(e) => setBitrate(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={32}>32 kbps (Ultra-Small Voice)</option>
                <option value={48}>48 kbps (Compact Voice)</option>
                <option value={64}>64 kbps (Voice / Speech)</option>
                <option value={96}>96 kbps (Compact Stereo)</option>
                <option value={128}>128 kbps (Standard)</option>
                <option value={160}>160 kbps (Moderate)</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-[#F8FAFC] cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={downmixMono}
                onChange={(e) => setDownmixMono(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED]"
              />
              Downmix to Mono (1 ch)
            </label>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-[#F8FAFC] cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={reduceSampleRate}
                onChange={(e) => setReduceSampleRate(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED]"
              />
              Resample to 22.05 kHz
            </label>
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
          >
            <Minimize2 className="w-4 h-4" />
            Compress Audio to MP3
          </button>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && (
            <ProcessingBar progress={progress} label={`Compressing audio to ${bitrate} kbps MP3...`} />
          )}

          {result && (
            <div className="space-y-4">
              {/* Size Comparison Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">Original Size</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                    {formatBytes(audio.sizeBytes)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">Compressed Size</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                    {formatBytes(result.blob.size)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">Size Reduction</p>
                  <p
                    className={`text-lg font-bold font-mono tabular-nums ${
                      savingsPct >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {savingsPct >= 0
                      ? `-${savingsPct.toFixed(1)}% saved`
                      : `+${Math.abs(savingsPct).toFixed(1)}% larger (pick lower bitrate)`}
                  </p>
                </div>
              </div>

              <AudioResultCard
                blob={result.blob}
                filename={result.filename}
                durationSec={audio.duration}
                formatLabel={`MP3 · ${bitrate} kbps`}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
