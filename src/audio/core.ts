import { getExtension } from '../utils/format';

export const MAX_BROWSER_AUDIO_MB = 120;
export const MAX_BROWSER_AUDIO_BYTES = MAX_BROWSER_AUDIO_MB * 1024 * 1024;
export const MAX_RECOMMENDED_DURATION_SEC = 30 * 60; // 30 minutes

export const SUPPORTED_AUDIO_EXTENSIONS = [
  'mp3',
  'wav',
  'ogg',
  'webm',
  'm4a',
  'aac',
  'flac',
  'opus',
  'mp4',
];

export interface DecodedAudioInfo {
  file: File;
  buffer: AudioBuffer;
  duration: number;
  sampleRate: number;
  numberOfChannels: number;
  formatLabel: string;
  sizeBytes: number;
}

let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('Web Audio API is only available in the browser.');
  }
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) {
    throw new Error('Your browser does not support the Web Audio API.');
  }
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function validateAudioFile(
  file: File,
  options?: { maxBytes?: number; allowedExtensions?: string[] }
): string | null {
  const maxBytes = options?.maxBytes ?? MAX_BROWSER_AUDIO_BYTES;
  const allowed = options?.allowedExtensions ?? SUPPORTED_AUDIO_EXTENSIONS;

  if (!file || file.size === 0) {
    return 'The selected file is empty. Please choose a valid audio file.';
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return `File exceeds the ${maxMb} MB browser processing limit. Try a smaller or shorter clip to avoid memory issues.`;
  }

  const ext = getExtension(file.name);
  const isAudioMime = file.type.startsWith('audio/') || file.type === 'video/webm' || file.type === 'video/mp4';
  const isAllowedExt = allowed.includes(ext);

  if (!isAudioMime && !isAllowedExt) {
    return `Unsupported file type (${ext ? `.${ext}` : file.type || 'unknown'}). Supported audio formats: ${allowed.map((e) => e.toUpperCase()).join(', ')}.`;
  }

  if (options?.allowedExtensions && !isAllowedExt) {
    return `This tool requires one of these formats: ${allowed.map((e) => e.toUpperCase()).join(', ')}.`;
  }

  return null;
}

export function detectFormatLabel(file: File): string {
  const ext = getExtension(file.name);
  if (ext) return ext.toUpperCase();
  if (file.type) {
    const sub = file.type.split('/')[1]?.split(';')[0];
    if (sub) return sub.toUpperCase();
  }
  return 'AUDIO';
}

export async function decodeAudioFile(
  file: File,
  options?: { maxBytes?: number; maxDurationSec?: number }
): Promise<DecodedAudioInfo> {
  const validationError = validateAudioFile(file, { maxBytes: options?.maxBytes });
  if (validationError) {
    throw new Error(validationError);
  }

  let arrayBuffer: ArrayBuffer;
  try {
    arrayBuffer = await file.arrayBuffer();
  } catch {
    throw new Error('Could not read the selected audio file from your device.');
  }

  const ctx = getAudioContext();
  let audioBuffer: AudioBuffer;
  try {
    // Pass a copy because decodeAudioData detaches the ArrayBuffer in some browsers
    audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
  } catch {
    throw new Error(
      `Your browser could not decode "${file.name}". The file may be corrupted or encoded with a codec not supported by this browser.`
    );
  }

  const maxDur = options?.maxDurationSec ?? MAX_RECOMMENDED_DURATION_SEC;
  if (audioBuffer.duration > maxDur) {
    throw new Error(
      `Audio duration (${Math.round(audioBuffer.duration / 60)} min) exceeds the ${Math.round(
        maxDur / 60
      )}-minute browser memory limit. Please trim the file into a shorter segment first.`
    );
  }

  return {
    file,
    buffer: audioBuffer,
    duration: audioBuffer.duration,
    sampleRate: audioBuffer.sampleRate,
    numberOfChannels: audioBuffer.numberOfChannels,
    formatLabel: detectFormatLabel(file),
    sizeBytes: file.size,
  };
}

/**
 * Resample and/or convert channel count of an AudioBuffer using OfflineAudioContext
 */
export async function resampleAudioBuffer(
  source: AudioBuffer,
  targetSampleRate: number,
  targetChannels: number
): Promise<AudioBuffer> {
  const channels = Math.max(1, Math.min(2, targetChannels));
  const rate = Math.max(8000, Math.min(96000, targetSampleRate));

  if (source.sampleRate === rate && source.numberOfChannels === channels) {
    return source;
  }

  const targetLength = Math.max(1, Math.ceil(source.duration * rate));
  const offline = new OfflineAudioContext(channels, targetLength, rate);
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;
  srcNode.connect(offline.destination);
  srcNode.start(0);
  return offline.startRendering();
}

/**
 * Extract normalized peak amplitudes [0..1] for waveform visualization
 */
export function extractWaveformPeaks(buffer: AudioBuffer, buckets = 200): number[] {
  const safeBuckets = Math.max(16, Math.min(2000, buckets));
  const channels = buffer.numberOfChannels;
  const totalSamples = buffer.length;
  const samplesPerBucket = Math.max(1, Math.floor(totalSamples / safeBuckets));
  const peaks: number[] = new Array(safeBuckets).fill(0);

  const channelData: Float32Array[] = [];
  for (let c = 0; c < channels; c++) {
    channelData.push(buffer.getChannelData(c));
  }

  for (let i = 0; i < safeBuckets; i++) {
    const start = i * samplesPerBucket;
    const end = Math.min(totalSamples, start + samplesPerBucket);
    const step = Math.max(1, Math.floor((end - start) / 64));
    let maxVal = 0;
    for (let s = start; s < end; s += step) {
      let avg = 0;
      for (let c = 0; c < channels; c++) {
        avg += Math.abs(channelData[c][s]);
      }
      avg /= channels;
      if (avg > maxVal) maxVal = avg;
    }
    peaks[i] = maxVal;
  }

  return peaks;
}

/**
 * Analyze peak and RMS loudness levels in linear and dBFS
 */
export function analyzeAudioLevels(buffer: AudioBuffer): {
  peakLinear: number;
  peakDb: number;
  rmsLinear: number;
  rmsDb: number;
  clippedSamples: number;
} {
  let peakLinear = 0;
  let sumSq = 0;
  let totalCount = 0;
  let clippedSamples = 0;

  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      if (abs > peakLinear) peakLinear = abs;
      if (abs >= 0.999) clippedSamples++;
      sumSq += data[i] * data[i];
      totalCount++;
    }
  }

  const rmsLinear = totalCount > 0 ? Math.sqrt(sumSq / totalCount) : 0;
  const peakDb = peakLinear > 1e-6 ? 20 * Math.log10(peakLinear) : -96;
  const rmsDb = rmsLinear > 1e-6 ? 20 * Math.log10(rmsLinear) : -96;

  return { peakLinear, peakDb, rmsLinear, rmsDb, clippedSamples };
}
