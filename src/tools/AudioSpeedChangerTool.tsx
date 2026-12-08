import React, { useState } from 'react';
import { Gauge } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { changeAudioSpeed } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

const SPEED_PRESETS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

export const AudioSpeedChangerTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [speed, setSpeed] = useState(1.25);
  const [preservePitch, setPreservePitch] = useState(true);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string; duration: number } | null>(
    null
  );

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

  const handleProcess = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(8);
    try {
      const stretched = await changeAudioSpeed(audio.buffer, speed, preservePitch, (p) =>
        setProgress(Math.round(p * 0.6))
      );
      const encoded = await encodeAudioBuffer(stretched, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(60 + Math.round(p * 0.4)),
      });
      const base = sanitizeBaseName(audio.file.name, 'speed-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}-${speed.toFixed(2)}x.${encoded.extension}`,
        duration: stretched.duration,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Speed processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const estimatedDuration = audio ? audio.duration / speed : 0;

  return (
    <div className="space-y-6">
      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Decoding audio...' : 'Drop an audio file to speed up or slow down'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                Original: {formatTime(audio.duration)} → Estimated New: {formatTime(estimatedDuration)} ·{' '}
                {formatBytes(audio.sizeBytes)}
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

          {/* Presets */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              Quick Slow &amp; Fast Presets
            </span>
            <div className="flex flex-wrap gap-2">
              {SPEED_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSpeed(preset)}
                  className={`px-3.5 py-2 rounded-lg font-mono tabular-nums text-xs font-bold border transition-colors cursor-pointer ${
                    Math.abs(speed - preset) < 0.01
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-[#A5B4CC] hover:border-[#7C3AED]'
                  }`}
                >
                  {preset}x
                </button>
              ))}
            </div>
          </div>

          {/* Speed Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              <span>Playback Speed Multiplier</span>
              <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                {speed.toFixed(2)}x ({speed < 1 ? 'Slower' : speed > 1 ? 'Faster' : 'Normal'})
              </span>
            </div>
            <input
              type="range"
              min={0.25}
              max={3.0}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full audio-slider"
            />
          </div>

          {/* Pitch Mode + Format */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                DSP Algorithm
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreservePitch(true)}
                  className={`py-2 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    preservePitch
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-600 dark:text-[#A5B4CC]'
                  }`}
                >
                  Preserve Pitch (WSOLA)
                </button>
                <button
                  type="button"
                  onClick={() => setPreservePitch(false)}
                  className={`py-2 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    !preservePitch
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 dark:text-[#A5B4CC]'
                  }`}
                >
                  Classic Tape Resample
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Export Format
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
            onClick={handleProcess}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
          >
            <Gauge className="w-4 h-4" />
            Process &amp; Export at {speed.toFixed(2)}x
          </button>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && (
            <ProcessingBar
              progress={progress}
              label={
                preservePitch
                  ? 'Running WSOLA pitch-preserving time stretch...'
                  : 'Resampling audio buffer...'
              }
            />
          )}
          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={`${format.toUpperCase()} · ${speed.toFixed(2)}x`}
            />
          )}
        </>
      )}
    </div>
  );
};
