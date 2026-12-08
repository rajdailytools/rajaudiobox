import React, { useState } from 'react';
import { Disc } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const WavConverterTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [sampleRate, setSampleRate] = useState(44100);
  const [channels, setChannels] = useState(2);
  const [bitDepth, setBitDepth] = useState<16 | 24>(16);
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
      if ([16000, 22050, 44100, 48000].includes(info.sampleRate)) {
        setSampleRate(info.sampleRate);
      }
      setChannels(Math.min(2, info.numberOfChannels));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode audio file.');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleConvert = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(15);
    try {
      const encoded = await encodeAudioBuffer(audio.buffer, {
        format: 'wav',
        sampleRate,
        channels,
        bitDepth,
        onProgress: setProgress,
      });
      const base = sanitizeBaseName(audio.file.name, 'converted');
      setResult({
        blob: encoded.blob,
        filename: `${base}-${Math.round(sampleRate / 1000)}kHz-${bitDepth}bit.wav`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'WAV conversion failed.');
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
          label={isDecoding ? 'Decoding source audio...' : 'Drop MP3, OGG, M4A, FLAC, or WebM to convert to PCM WAV'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {audio.formatLabel} · {formatBytes(audio.sizeBytes)} · {formatTime(audio.duration)} ·{' '}
                {(audio.sampleRate / 1000).toFixed(1)} kHz · {audio.numberOfChannels === 1 ? 'Mono' : 'Stereo'}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Sample Rate
              </label>
              <select
                value={sampleRate}
                onChange={(e) => setSampleRate(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={16000}>16,000 Hz (Speech / Telephony)</option>
                <option value={22050}>22,050 Hz (Compact)</option>
                <option value={44100}>44,100 Hz (CD Standard)</option>
                <option value={48000}>48,000 Hz (Video / Studio)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Channels
              </label>
              <select
                value={channels}
                onChange={(e) => setChannels(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={2}>Stereo (2 Channels)</option>
                <option value={1}>Mono (1 Channel)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                PCM Bit Depth
              </label>
              <select
                value={bitDepth}
                onChange={(e) => setBitDepth(Number(e.target.value) as 16 | 24)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={16}>16-bit Signed PCM</option>
                <option value={24}>24-bit Signed PCM</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConvert}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
          >
            <Disc className="w-4 h-4" />
            Convert to WAV
          </button>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && <ProcessingBar progress={progress} label="Resampling and writing WAV PCM..." />}
          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={audio.duration}
              formatLabel={`WAV ${bitDepth}-bit · ${(sampleRate / 1000).toFixed(1)} kHz`}
            />
          )}
        </>
      )}
    </div>
  );
};
