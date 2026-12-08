import React, { useState } from 'react';
import { Music } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { changeAudioPitch } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

const PITCH_PRESETS = [
  { label: '-7 st (Down 5th)', value: -7 },
  { label: '-4 st', value: -4 },
  { label: '-2 st (Whole Step)', value: -2 },
  { label: '+2 st (Whole Step)', value: 2 },
  { label: '+4 st', value: 4 },
  { label: '+7 st (Up 5th)', value: 7 },
];

export const AudioPitchChangerTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [semitones, setSemitones] = useState(2);
  const [preserveTempo, setPreserveTempo] = useState(true);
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

  const handleShiftPitch = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(8);
    try {
      const shifted = await changeAudioPitch(audio.buffer, semitones, preserveTempo, (p) =>
        setProgress(Math.round(p * 0.65))
      );
      const encoded = await encodeAudioBuffer(shifted, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(65 + Math.round(p * 0.35)),
      });
      const base = sanitizeBaseName(audio.file.name, 'pitched-audio');
      const tag = `${semitones >= 0 ? 'up' : 'down'}${Math.abs(semitones)}st`;
      setResult({
        blob: encoded.blob,
        filename: `${base}-${tag}.${encoded.extension}`,
        duration: shifted.duration,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pitch shifting failed.');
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
          label={isDecoding ? 'Decoding audio...' : 'Drop an audio track to shift pitch higher or lower'}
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

          <div className="flex flex-wrap gap-2">
            {PITCH_PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setSemitones(p.value)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  semitones === p.value
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-[#A5B4CC] hover:border-[#7C3AED]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              <span>Pitch Shift (Semitones)</span>
              <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                {semitones > 0 ? `+${semitones.toFixed(1)}` : semitones.toFixed(1)} semitones (
                {semitones > 0 ? 'Higher' : semitones < 0 ? 'Lower' : 'Original'})
              </span>
            </div>
            <input
              type="range"
              min={-12}
              max={12}
              step={0.5}
              value={semitones}
              onChange={(e) => setSemitones(Number(e.target.value))}
              className="w-full audio-slider"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={preserveTempo}
                onChange={(e) => setPreserveTempo(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED] mt-0.5"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Preserve Original Tempo (WSOLA)
                </p>
                <p className="text-xs text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                  Keeps song duration unchanged while shifting pitch via genuine browser DSP.
                </p>
              </div>
            </label>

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
            onClick={handleShiftPitch}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
          >
            <Music className="w-4 h-4" />
            Apply Pitch Shift ({semitones >= 0 ? `+${semitones}` : semitones} st)
          </button>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && (
            <ProcessingBar progress={progress} label="Applying DSP pitch shift and encoding..." />
          )}
          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={`${format.toUpperCase()} · ${semitones >= 0 ? '+' : ''}${semitones} st`}
            />
          )}
        </>
      )}
    </div>
  );
};
