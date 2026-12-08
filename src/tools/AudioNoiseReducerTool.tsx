import React, { useState } from 'react';
import { Info, Wand2 } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { reduceNoiseBuffer } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const AudioNoiseReducerTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [strength, setStrength] = useState(45);
  const [highPassHz, setHighPassHz] = useState(90);
  const [lowPassHz, setLowPassHz] = useState(12500);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');

  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null);

  const originalUrl = useObjectUrl(audio?.file ?? null);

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

  const handleReduceNoise = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(8);
    try {
      const cleaned = await reduceNoiseBuffer(audio.buffer, {
        strength,
        highPassHz,
        lowPassHz,
        onProgress: (p) => setProgress(Math.round(p * 0.65)),
      });
      const encoded = await encodeAudioBuffer(cleaned, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(65 + Math.round(p * 0.35)),
      });
      const base = sanitizeBaseName(audio.file.name, 'cleaned-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}-denoised.${encoded.extension}`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Noise reduction failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-[#A5B4CC]">
        <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
        <span>
          <strong>DSP Filter &amp; Spectral Subtraction Engine:</strong> This tool uses local Web
          Audio Biquad high-pass/low-pass filtering combined with STFT FFT spectral noise-floor
          subtraction—not a cloud AI voice-isolation model. It works best on steady hum, fan noise,
          and broadband hiss.
        </span>
      </div>

      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Decoding audio...' : 'Drop a noisy recording to filter background hum & hiss'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {formatTime(audio.duration)} · {formatBytes(audio.sizeBytes)} ·{' '}
                {(audio.sampleRate / 1000).toFixed(1)} kHz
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

          {originalUrl && (
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Original Audio (Before Filtering)
              </span>
              <audio controls src={originalUrl} className="w-full h-10" />
            </div>
          )}

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                <span>Spectral Reduction Strength</span>
                <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                  {strength}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={strength}
                onChange={(e) => setStrength(Number(e.target.value))}
                className="w-full audio-slider"
              />
              <p className="text-[11px] text-slate-500 dark:text-[#A5B4CC]">
                30%–55% is recommended to avoid metallic artifacts.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                <span>High-Pass Filter (Rumble / Hum)</span>
                <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                  {highPassHz} Hz
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={10}
                value={highPassHz}
                onChange={(e) => setHighPassHz(Number(e.target.value))}
                className="w-full audio-slider"
              />
              <p className="text-[11px] text-slate-500 dark:text-[#A5B4CC]">
                Cuts AC hum (50/60 Hz), wind, and desk rumble.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                <span>Low-Pass Filter (Upper Hiss)</span>
                <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                  {(lowPassHz / 1000).toFixed(1)} kHz
                </span>
              </div>
              <input
                type="range"
                min={4000}
                max={18000}
                step={500}
                value={lowPassHz}
                onChange={(e) => setLowPassHz(Number(e.target.value))}
                className="w-full audio-slider"
              />
              <p className="text-[11px] text-slate-500 dark:text-[#A5B4CC]">
                Rolls off high-frequency static above voice range.
              </p>
            </div>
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
              onClick={handleReduceNoise}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
            >
              <Wand2 className="w-4 h-4" />
              Reduce Background Noise
            </button>
          </div>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && (
            <ProcessingBar
              progress={progress}
              label="Running Biquad filters & FFT spectral noise attenuation..."
            />
          )}

          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={audio.duration}
              formatLabel={`${format.toUpperCase()} · DSP Filtered`}
            />
          )}
        </>
      )}
    </div>
  );
};
