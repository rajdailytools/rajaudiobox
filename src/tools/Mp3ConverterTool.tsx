import React, { useState } from 'react';
import { FileAudio } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import { encodeAudioBuffer } from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

const BITRATES = [
  { value: 64, label: '64 kbps', hint: 'Voice compact' },
  { value: 96, label: '96 kbps', hint: 'Podcast speech' },
  { value: 128, label: '128 kbps', hint: 'Standard web' },
  { value: 192, label: '192 kbps', hint: 'Balanced music' },
  { value: 256, label: '256 kbps', hint: 'High fidelity' },
  { value: 320, label: '320 kbps', hint: 'Max CBR' },
];

export const Mp3ConverterTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [bitrate, setBitrate] = useState(192);
  const [channels, setChannels] = useState<number>(0);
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
    setProgress(4);
    try {
      const encoded = await encodeAudioBuffer(audio.buffer, {
        format: 'mp3',
        bitrateKbps: bitrate,
        channels: channels > 0 ? channels : Math.min(2, audio.numberOfChannels),
        onProgress: setProgress,
      });
      const base = sanitizeBaseName(audio.file.name, 'converted');
      setResult({
        blob: encoded.blob,
        filename: `${base}-${bitrate}kbps.mp3`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'MP3 encoding failed.');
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
          label={isDecoding ? 'Decoding source audio...' : 'Drop WAV, M4A, OGG, FLAC, or WebM to convert to MP3'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                {audio.formatLabel} · {formatBytes(audio.sizeBytes)} · {formatTime(audio.duration)} ·{' '}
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

          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              Select MP3 Bitrate (CBR)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {BITRATES.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setBitrate(b.value)}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    bitrate === b.value
                      ? 'border-[#7C3AED] dark:border-[#22D3EE] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <p className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {b.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-[#A5B4CC] mt-0.5">{b.hint}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <div className="w-56 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Channel Mode
              </label>
              <select
                value={channels}
                onChange={(e) => setChannels(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={0}>Keep Original ({audio.numberOfChannels === 1 ? 'Mono' : 'Stereo'})</option>
                <option value={2}>Stereo (2 Channels)</option>
                <option value={1}>Mono (1 Channel)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleConvert}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
            >
              <FileAudio className="w-4 h-4" />
              Convert to MP3
            </button>
          </div>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && (
            <ProcessingBar progress={progress} label={`Encoding MP3 at ${bitrate} kbps...`} />
          )}
          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={audio.duration}
              formatLabel={`MP3 · ${bitrate} kbps`}
            />
          )}
        </>
      )}
    </div>
  );
};
