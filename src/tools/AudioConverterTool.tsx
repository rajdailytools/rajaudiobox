import React, { useMemo, useState } from 'react';
import { Repeat } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo } from '../audio/core';
import {
  encodeAudioBuffer,
  isWebmOpusSupported,
  SupportedOutputFormat,
} from '../audio/encoders';
import { AudioResultCard } from '../components/AudioResultCard';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { formatBytes, formatTime, sanitizeBaseName } from '../utils/format';

export const AudioConverterTool: React.FC = () => {
  const webmAvailable = useMemo(() => isWebmOpusSupported(), []);
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [outputFormat, setOutputFormat] = useState<SupportedOutputFormat>('mp3');
  const [bitrate, setBitrate] = useState(192);
  const [wavBitDepth, setWavBitDepth] = useState<16 | 24>(16);
  const [sampleRate, setSampleRate] = useState<number>(0); // 0 = keep original
  const [channels, setChannels] = useState<number>(0); // 0 = keep original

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
      setError(err instanceof Error ? err.message : 'Unable to decode input audio.');
    } finally {
      setIsDecoding(false);
    }
  };

  const handleConvert = async () => {
    if (!audio) return;
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(5);
    try {
      const encoded = await encodeAudioBuffer(audio.buffer, {
        format: outputFormat,
        bitrateKbps: bitrate,
        bitDepth: wavBitDepth,
        sampleRate: sampleRate > 0 ? sampleRate : audio.sampleRate,
        channels: channels > 0 ? channels : Math.min(2, audio.numberOfChannels),
        onProgress: setProgress,
      });
      const base = sanitizeBaseName(audio.file.name, 'converted-audio');
      setResult({
        blob: encoded.blob,
        filename: `${base}.${encoded.extension}`,
        duration: audio.duration,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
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
          label={isDecoding ? 'Inspecting audio file...' : 'Drop an audio file to convert format'}
        />
      ) : (
        <>
          {/* Detected Input Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">Input Format</p>
              <p className="text-sm font-bold font-mono text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                {audio.formatLabel}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">File Size</p>
              <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                {formatBytes(audio.sizeBytes)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">Duration</p>
              <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                {formatTime(audio.duration)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">Sample Rate / Ch</p>
              <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                {(audio.sampleRate / 1000).toFixed(1)} kHz · {audio.numberOfChannels}ch
              </p>
            </div>
          </div>

          {/* Conversion Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Output Format (Genuinely Encoded)
              </label>
              <select
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as SupportedOutputFormat)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="mp3">MP3 (MPEG Layer-3 via LameJS)</option>
                <option value="wav">WAV (Uncompressed PCM)</option>
                {webmAvailable && <option value="webm">WebM / Opus (Real-Time Browser Encoder)</option>}
              </select>
            </div>

            {outputFormat === 'wav' ? (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                  WAV Bit Depth
                </label>
                <select
                  value={wavBitDepth}
                  onChange={(e) => setWavBitDepth(Number(e.target.value) as 16 | 24)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
                >
                  <option value={16}>16-bit PCM (CD Quality)</option>
                  <option value={24}>24-bit PCM (Studio)</option>
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                  Target Bitrate
                </label>
                <select
                  value={bitrate}
                  onChange={(e) => setBitrate(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
                >
                  <option value={64}>64 kbps (Compact Speech)</option>
                  <option value={96}>96 kbps (Voice)</option>
                  <option value={128}>128 kbps (Standard)</option>
                  <option value={192}>192 kbps (High Quality)</option>
                  <option value={256}>256 kbps (Very High)</option>
                  <option value={320}>320 kbps (Maximum CBR)</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Sample Rate
              </label>
              <select
                value={sampleRate}
                onChange={(e) => setSampleRate(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value={0}>Keep Original ({(audio.sampleRate / 1000).toFixed(1)} kHz)</option>
                <option value={22050}>22,050 Hz</option>
                <option value={44100}>44,100 Hz</option>
                <option value={48000}>48,000 Hz</option>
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
                <option value={0}>Keep Original ({audio.numberOfChannels === 1 ? 'Mono' : 'Stereo'})</option>
                <option value={2}>Stereo (2 ch)</option>
                <option value={1}>Mono (1 ch)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
            >
              <Repeat className="w-4 h-4" />
              Convert to {outputFormat.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => {
                setAudio(null);
                setResult(null);
                setError(null);
              }}
              className="text-sm font-medium text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Choose Different File
            </button>
          </div>

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {isProcessing && (
            <ProcessingBar
              progress={progress}
              label={`Encoding genuine ${outputFormat.toUpperCase()} audio...`}
            />
          )}
          {result && (
            <AudioResultCard
              blob={result.blob}
              filename={result.filename}
              durationSec={result.duration}
              formatLabel={outputFormat.toUpperCase()}
            />
          )}
        </>
      )}
    </div>
  );
};
