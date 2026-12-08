import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Scissors } from 'lucide-react';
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

export const AudioCutterTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [cutMode, setCutMode] = useState<'keep' | 'remove'>('keep');
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [bitrate, setBitrate] = useState(192);

  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [isPreviewing, setIsPreviewing] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const [result, setResult] = useState<{ blob: Blob; filename: string; duration: number } | null>(
    null
  );

  const stopPreview = () => {
    try {
      sourceRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    sourceRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsPreviewing(false);
  };

  useEffect(() => {
    return () => stopPreview();
  }, []);

  const handleFiles = async (files: File[]) => {
    stopPreview();
    setError(null);
    setResult(null);
    setIsDecoding(true);
    try {
      const info = await decodeAudioFile(files[0]);
      setAudio(info);
      setPeaks(extractWaveformPeaks(info.buffer, 240));
      setStartTime(0);
      setEndTime(Number(info.duration.toFixed(2)));
      setPlayhead(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decode audio file.');
    } finally {
      setIsDecoding(false);
    }
  };

  const togglePreviewSelection = () => {
    if (!audio) return;
    if (isPreviewing) {
      stopPreview();
      return;
    }

    try {
      const ctx = getAudioContext();
      const previewBuffer = sliceAudioBuffer(audio.buffer, startTime, endTime, {
        mode: cutMode,
        fadeInSec: fadeIn,
        fadeOutSec: fadeOut,
      });
      const node = ctx.createBufferSource();
      node.buffer = previewBuffer;
      node.connect(ctx.destination);

      const startedAt = ctx.currentTime;
      const previewDur = previewBuffer.duration;
      sourceRef.current = node;
      setIsPreviewing(true);

      node.onended = () => {
        stopPreview();
      };

      const tick = () => {
        const elapsed = ctx.currentTime - startedAt;
        if (elapsed >= previewDur) {
          stopPreview();
          return;
        }
        setPlayhead(cutMode === 'keep' ? startTime + elapsed : elapsed);
        rafRef.current = requestAnimationFrame(tick);
      };

      node.start(0);
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview failed.');
    }
  };

  const handleCut = async () => {
    if (!audio) return;
    stopPreview();
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(10);

    try {
      const sliced = sliceAudioBuffer(audio.buffer, startTime, endTime, {
        mode: cutMode,
        fadeInSec: fadeIn,
        fadeOutSec: fadeOut,
      });
      setProgress(30);

      const encoded = await encodeAudioBuffer(sliced, {
        format,
        bitrateKbps: bitrate,
        onProgress: (p) => setProgress(30 + Math.round(p * 0.7)),
      });

      const base = sanitizeBaseName(audio.file.name, 'cut-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}-cut.${encoded.extension}`,
        duration: sliced.duration,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cut audio.');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetSelection = () => {
    if (!audio) return;
    stopPreview();
    setStartTime(0);
    setEndTime(Number(audio.duration.toFixed(2)));
    setFadeIn(0);
    setFadeOut(0);
    setCutMode('keep');
    setResult(null);
  };

  const resetAll = () => {
    stopPreview();
    setAudio(null);
    setPeaks([]);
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
          label={isDecoding ? 'Decoding audio waveform...' : 'Drop an audio file to cut, or click to browse'}
        />
      ) : (
        <>
          {/* File Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
                {audio.file.name}
              </p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {audio.formatLabel} · {formatBytes(audio.sizeBytes)} · {formatTime(audio.duration)} ·{' '}
                {(audio.sampleRate / 1000).toFixed(1)} kHz · {audio.numberOfChannels === 1 ? 'Mono' : 'Stereo'}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors cursor-pointer"
            >
              Change Audio File
            </button>
          </div>

          {/* Interactive Waveform */}
          <WaveformCanvas
            peaks={peaks}
            duration={audio.duration}
            startTime={startTime}
            endTime={endTime}
            currentTime={playhead}
            selectable
            selectionMode={cutMode}
            onRangeChange={(s, e) => {
              setStartTime(s);
              setEndTime(e);
              setResult(null);
            }}
          />

          {/* Controls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Start Time (sec)
              </label>
              <input
                type="number"
                min={0}
                max={Math.max(0, endTime - 0.1)}
                step={0.1}
                value={startTime}
                onChange={(e) =>
                  setStartTime(clamp(Number(e.target.value) || 0, 0, Math.max(0, endTime - 0.1)))
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono tabular-nums text-sm text-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                End Time (sec)
              </label>
              <input
                type="number"
                min={Math.min(audio.duration, startTime + 0.1)}
                max={Number(audio.duration.toFixed(2))}
                step={0.1}
                value={endTime}
                onChange={(e) =>
                  setEndTime(
                    clamp(Number(e.target.value) || audio.duration, startTime + 0.1, audio.duration)
                  )
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono tabular-nums text-sm text-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Cut Behavior
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCutMode('keep')}
                  className={`h-8 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    cutMode === 'keep'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-600 dark:text-[#A5B4CC]'
                  }`}
                >
                  Keep Region
                </button>
                <button
                  type="button"
                  onClick={() => setCutMode('remove')}
                  className={`h-8 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    cutMode === 'remove'
                      ? 'bg-red-600 text-white'
                      : 'text-slate-600 dark:text-[#A5B4CC]'
                  }`}
                >
                  Remove Region
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Output Format
              </label>
              <div className="flex gap-2">
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')}
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                >
                  <option value="mp3">MP3</option>
                  <option value="wav">WAV (PCM)</option>
                </select>
                {format === 'mp3' && (
                  <select
                    value={bitrate}
                    onChange={(e) => setBitrate(Number(e.target.value))}
                    aria-label="MP3 Bitrate"
                    className="w-24 h-10 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-xs text-slate-900 dark:text-[#F8FAFC]"
                  >
                    <option value={128}>128k</option>
                    <option value={192}>192k</option>
                    <option value={256}>256k</option>
                    <option value={320}>320k</option>
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Optional Fades */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#A5B4CC]">
                <span>Fade In</span>
                <span className="font-mono tabular-nums">{fadeIn.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={fadeIn}
                onChange={(e) => setFadeIn(Number(e.target.value))}
                className="w-full audio-slider"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#A5B4CC]">
                <span>Fade Out</span>
                <span className="font-mono tabular-nums">{fadeOut.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={fadeOut}
                onChange={(e) => setFadeOut(Number(e.target.value))}
                className="w-full audio-slider"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={togglePreviewSelection}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] hover:border-[#7C3AED] dark:hover:border-[#22D3EE] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold transition-colors cursor-pointer"
            >
              {isPreviewing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPreviewing ? 'Stop Preview' : 'Preview Selection'}
            </button>

            <button
              type="button"
              onClick={handleCut}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 transition-all cursor-pointer disabled:opacity-60"
            >
              <Scissors className="w-4 h-4" />
              Cut Audio
            </button>

            <button
              type="button"
              onClick={resetSelection}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Selection
            </button>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {isProcessing && <ProcessingBar progress={progress} label="Cutting and encoding audio..." />}

          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={format.toUpperCase()}
              onReset={resetSelection}
            />
          )}
        </>
      )}
    </div>
  );
};
