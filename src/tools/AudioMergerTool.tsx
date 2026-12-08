import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Info, Layers, Plus, Trash2 } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { mergeAudioBuffers } from '../audio/dsp';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime } from '../utils/format';

interface TrackItem {
  id: string;
  info: DecodedAudioInfo;
  previewUrl: string;
}

export const AudioMergerTool: React.FC = () => {
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [gapSeconds, setGapSeconds] = useState(0);
  const [targetRate, setTargetRate] = useState<number>(44100);
  const [targetChannels, setTargetChannels] = useState<number>(2);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');

  const [isDecoding, setIsDecoding] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    duration: number;
    meta: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      tracks.forEach((t) => URL.revokeObjectURL(t.previewUrl));
    };
  }, [tracks]);

  const handleFiles = async (files: File[]) => {
    setError(null);
    setResult(null);
    setIsDecoding(true);
    try {
      const added: TrackItem[] = [];
      for (const file of files) {
        const info = await decodeAudioFile(file);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          info,
          previewUrl: URL.createObjectURL(file),
        });
      }
      setTracks((prev) => {
        const next = [...prev, ...added];
        const maxRate = Math.max(...next.map((t) => t.info.sampleRate));
        if ([22050, 44100, 48000].includes(maxRate)) {
          setTargetRate(maxRate);
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decode one of the audio files.');
    } finally {
      setIsDecoding(false);
    }
  };

  const moveTrack = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= tracks.length) return;
    setTracks((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setResult(null);
  };

  const removeTrack = (id: string) => {
    setTracks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((t) => t.id !== id);
    });
    setResult(null);
  };

  const uniqueRates = Array.from(new Set(tracks.map((t) => t.info.sampleRate)));
  const uniqueChannels = Array.from(new Set(tracks.map((t) => t.info.numberOfChannels)));
  const hasMismatch = uniqueRates.length > 1 || uniqueChannels.length > 1;
  const totalDuration =
    tracks.reduce((sum, t) => sum + t.info.duration, 0) +
    Math.max(0, tracks.length - 1) * gapSeconds;

  const handleMerge = async () => {
    if (tracks.length < 2) {
      setError('Add at least two audio tracks to merge.');
      return;
    }
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(8);
    try {
      const { merged, sampleRate, channels, resampledCount } = await mergeAudioBuffers(
        tracks.map((t) => t.info.buffer),
        {
          targetSampleRate: targetRate,
          targetChannels,
          gapSeconds,
          onProgress: (p) => setProgress(Math.round(p * 0.55)),
        }
      );

      const encoded = await encodeAudioBuffer(merged, {
        format,
        bitrateKbps: 192,
        onProgress: (p) => setProgress(55 + Math.round(p * 0.45)),
      });

      setResult({
        blob: encoded.blob,
        filename: `rajaudiobox-merged-${tracks.length}-tracks.${encoded.extension}`,
        duration: merged.duration,
        meta: `${(sampleRate / 1000).toFixed(1)} kHz ${channels === 1 ? 'Mono' : 'Stereo'}${
          resampledCount > 0 ? ` (${resampledCount} harmonized)` : ''
        }`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge audio tracks.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <AudioUploadZone
        multiple
        onFilesSelected={handleFiles}
        disabled={isDecoding || isProcessing}
        error={error}
        label={
          isDecoding
            ? 'Decoding uploaded tracks...'
            : tracks.length === 0
            ? 'Drop two or more audio files to merge sequentially'
            : 'Add more audio files to the merge queue'
        }
      />

      {tracks.length > 0 && (
        <>
          {hasMismatch && (
            <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-slate-800 dark:text-[#F8FAFC]">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>
                <strong>Sample-rate / channel mismatch detected:</strong> Your uploaded files use
                different sample rates ({uniqueRates.map((r) => `${(r / 1000).toFixed(1)} kHz`).join(', ')})
                or channel counts ({uniqueChannels.map((c) => (c === 1 ? 'Mono' : 'Stereo')).join(', ')}).
                RajAudioBox will automatically resample and harmonize every track to{' '}
                <strong>{(targetRate / 1000).toFixed(1)} kHz {targetChannels === 1 ? 'Mono' : 'Stereo'}</strong>{' '}
                before merging.
              </span>
            </div>
          )}

          {/* Track Queue */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-[#A5B4CC]">
              <span>Merge Queue ({tracks.length} tracks)</span>
              <span className="font-mono tabular-nums">
                Estimated Total: {formatTime(totalDuration)}
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] overflow-hidden">
              {tracks.map((track, idx) => (
                <div
                  key={track.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="w-7 h-7 rounded-md bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#22D3EE] font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                        {track.info.file.name}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                        {formatTime(track.info.duration)} · {(track.info.sampleRate / 1000).toFixed(1)} kHz ·{' '}
                        {track.info.numberOfChannels === 1 ? 'Mono' : 'Stereo'} ·{' '}
                        {formatBytes(track.info.sizeBytes)}
                      </p>
                      <audio controls src={track.previewUrl} className="mt-2.5 w-full max-w-md h-9" />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveTrack(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${track.info.file.name} up`}
                      className="w-9 h-9 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#A5B4CC] hover:border-[#7C3AED] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveTrack(idx, 1)}
                      disabled={idx === tracks.length - 1}
                      aria-label={`Move ${track.info.file.name} down`}
                      className="w-9 h-9 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-[#A5B4CC] hover:border-[#7C3AED] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTrack(track.id)}
                      aria-label={`Remove ${track.info.file.name}`}
                      className="w-9 h-9 rounded-lg border border-red-300 dark:border-red-500/40 flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Harmonization & Output Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Target Sample Rate
              </label>
              <select
                value={targetRate}
                onChange={(e) => setTargetRate(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={22050}>22,050 Hz</option>
                <option value={44100}>44,100 Hz (Standard)</option>
                <option value={48000}>48,000 Hz (Broadcast)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Channel Layout
              </label>
              <select
                value={targetChannels}
                onChange={(e) => setTargetChannels(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={2}>Stereo (2 Channels)</option>
                <option value={1}>Mono (1 Channel)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Silence Gap ({gapSeconds.toFixed(1)}s)
              </label>
              <input
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={gapSeconds}
                onChange={(e) => setGapSeconds(Number(e.target.value))}
                className="w-full audio-slider mt-2"
              />
            </div>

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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleMerge}
              disabled={tracks.length < 2 || isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-50"
            >
              <Layers className="w-4 h-4" />
              Merge {tracks.length} Audio Files
            </button>
            <button
              type="button"
              onClick={() => {
                tracks.forEach((t) => URL.revokeObjectURL(t.previewUrl));
                setTracks([]);
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-[#A5B4CC] hover:text-red-500 cursor-pointer"
            >
              <Plus className="w-4 h-4 rotate-45" />
              Clear All
            </button>
          </div>

          {isProcessing && (
            <ProcessingBar progress={progress} label="Resampling and merging audio tracks..." />
          )}

          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={format.toUpperCase()}
              extraMeta={result.meta}
            />
          )}
        </>
      )}
    </div>
  );
};
