import React, { useEffect, useRef, useState } from 'react';
import { Crop, Pause, Play, RotateCcw } from 'lucide-react';
import {
  decodeAudioFile,
  DecodedAudioInfo,
  extractWaveformPeaks,
  getAudioContext,
} from '../audio/core';
import { sliceAudioBuffer } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { WaveformCanvas } from '../components/WaveformCanvas';
import { clamp, formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const AudioTrimmerTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0); // seconds trimmed from the end
  const [fadeIn, setFadeIn] = useState(0.1);
  const [fadeOut, setFadeOut] = useState(0.1);
  const [format, setFormat] = useState<'wav' | 'mp3'>('mp3');

  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [result, setResult] = useState<{ blob: Blob; filename: string; duration: number } | null>(
    null
  );

  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopPreview = () => {
    try {
      sourceRef.current?.stop();
    } catch {
      // Ignore
    }
    sourceRef.current = null;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setIsPreviewing(false);
  };

  useEffect(() => () => stopPreview(), []);

  const handleFiles = async (files: File[]) => {
    stopPreview();
    setError(null);
    setResult(null);
    setIsDecoding(true);
    try {
      const info = await decodeAudioFile(files[0]);
      setAudio(info);
      setPeaks(extractWaveformPeaks(info.buffer, 240));
      setTrimStart(0);
      setTrimEnd(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode audio.');
    } finally {
      setIsDecoding(false);
    }
  };

  const endTimestamp = audio ? Math.max(trimStart + 0.1, audio.duration - trimEnd) : 0;
  const keptDuration = Math.max(0, endTimestamp - trimStart);

  const togglePreview = () => {
    if (!audio) return;
    if (isPreviewing) {
      stopPreview();
      return;
    }
    try {
      const ctx = getAudioContext();
      const trimmed = sliceAudioBuffer(audio.buffer, trimStart, endTimestamp, {
        mode: 'keep',
        fadeInSec: fadeIn,
        fadeOutSec: fadeOut,
      });
      const node = ctx.createBufferSource();
      node.buffer = trimmed;
      node.connect(ctx.destination);
      const startedAt = ctx.currentTime;
      sourceRef.current = node;
      setIsPreviewing(true);
      node.onended = () => stopPreview();
      const tick = () => {
        const elapsed = ctx.currentTime - startedAt;
        if (elapsed >= trimmed.duration) {
          stopPreview();
          return;
        }
        setPlayhead(trimStart + elapsed);
        rafRef.current = requestAnimationFrame(tick);
      };
      node.start(0);
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview error.');
    }
  };

  const handleTrimExport = async () => {
    if (!audio) return;
    stopPreview();
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(15);
    try {
      const trimmed = sliceAudioBuffer(audio.buffer, trimStart, endTimestamp, {
        mode: 'keep',
        fadeInSec: fadeIn,
        fadeOutSec: fadeOut,
      });
      setProgress(35);
      const encoded = await encodeAudioBuffer(trimmed, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(35 + Math.round(p * 0.65)),
      });
      const base = sanitizeBaseName(audio.file.name, 'trimmed-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}-trimmed.${encoded.extension}`,
        duration: trimmed.duration,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to trim audio.');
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
          label={isDecoding ? 'Analyzing audio waveform...' : 'Drop an audio file to trim start & end'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                Original: {formatTime(audio.duration)} · Trimmed Length: {formatTime(keptDuration)} ·{' '}
                {formatBytes(audio.sizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                setAudio(null);
                setResult(null);
              }}
              className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] cursor-pointer"
            >
              Upload Different File
            </button>
          </div>

          <WaveformCanvas
            peaks={peaks}
            duration={audio.duration}
            startTime={trimStart}
            endTime={endTimestamp}
            currentTime={playhead}
            selectable
            selectionMode="keep"
            onRangeChange={(s, e) => {
              setTrimStart(Number(s.toFixed(2)));
              setTrimEnd(Number(Math.max(0, audio.duration - e).toFixed(2)));
              setResult(null);
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                <span>Trim From Beginning</span>
                <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                  -{formatTime(trimStart)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, audio.duration - trimEnd - 0.1)}
                step={0.05}
                value={trimStart}
                onChange={(e) =>
                  setTrimStart(clamp(Number(e.target.value), 0, Math.max(0, audio.duration - trimEnd - 0.1)))
                }
                className="w-full audio-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                <span>Trim From Ending</span>
                <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                  -{formatTime(trimEnd)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, audio.duration - trimStart - 0.1)}
                step={0.05}
                value={trimEnd}
                onChange={(e) =>
                  setTrimEnd(clamp(Number(e.target.value), 0, Math.max(0, audio.duration - trimStart - 0.1)))
                }
                className="w-full audio-slider"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Fade In ({fadeIn.toFixed(1)}s)
              </label>
              <input
                type="range"
                min={0}
                max={3}
                step={0.1}
                value={fadeIn}
                onChange={(e) => setFadeIn(Number(e.target.value))}
                className="w-full audio-slider"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Fade Out ({fadeOut.toFixed(1)}s)
              </label>
              <input
                type="range"
                min={0}
                max={3}
                step={0.1}
                value={fadeOut}
                onChange={(e) => setFadeOut(Number(e.target.value))}
                className="w-full audio-slider"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Export Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'wav' | 'mp3')}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="mp3">MP3 (192 kbps)</option>
                <option value="wav">WAV (16-bit PCM)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={togglePreview}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] hover:border-[#7C3AED] dark:hover:border-[#22D3EE] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold cursor-pointer"
            >
              {isPreviewing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPreviewing ? 'Stop Preview' : 'Preview Trimmed Audio'}
            </button>
            <button
              type="button"
              onClick={handleTrimExport}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
            >
              <Crop className="w-4 h-4" />
              Trim &amp; Export
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                setTrimStart(0);
                setTrimEnd(0);
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Trim
            </button>
          </div>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && <ProcessingBar progress={progress} label="Trimming and encoding audio..." />}
          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={format.toUpperCase()}
            />
          )}
        </>
      )}
    </div>
  );
};
