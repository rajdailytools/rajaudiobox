import { resampleAudioBuffer } from './core';

export type SupportedOutputFormat = 'wav' | 'mp3' | 'webm';

export interface EncodeOptions {
  format: SupportedOutputFormat;
  bitrateKbps?: number; // For MP3 (64, 96, 128, 192, 256, 320)
  sampleRate?: number; // Optional resampling
  channels?: number; // 1 = Mono, 2 = Stereo
  bitDepth?: 16 | 24; // For WAV
  onProgress?: (percent: number) => void;
}

export function isWebmOpusSupported(): boolean {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return false;
  return (
    MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ||
    MediaRecorder.isTypeSupported('audio/webm')
  );
}

/**
 * Genuine uncompressed PCM WAV encoder (16-bit or 24-bit)
 */
export function encodeWavFromBuffer(
  buffer: AudioBuffer,
  bitDepth: 16 | 24 = 16,
  onProgress?: (percent: number) => void
): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const dataByteLength = numFrames * blockAlign;
  const totalLength = 44 + dataByteLength;

  const arrayBuffer = new ArrayBuffer(totalLength);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF chunk descriptor
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(8, 'WAVE');

  // fmt sub-chunk
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  // data sub-chunk
  writeString(36, 'data');
  view.setUint32(40, dataByteLength, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  if (bitDepth === 16) {
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < numChannels; c++) {
        const s = Math.max(-1, Math.min(1, channels[c][i]));
        const int16 = s < 0 ? s * 0x8000 : s * 0x7fff;
        view.setInt16(offset, int16, true);
        offset += 2;
      }
    }
  } else {
    // 24-bit signed little-endian PCM
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < numChannels; c++) {
        const s = Math.max(-1, Math.min(1, channels[c][i]));
        const int24 = Math.round(s < 0 ? s * 0x800000 : s * 0x7fffff);
        view.setUint8(offset, int24 & 0xff);
        view.setUint8(offset + 1, (int24 >> 8) & 0xff);
        view.setUint8(offset + 2, (int24 >> 16) & 0xff);
        offset += 3;
      }
    }
  }

  onProgress?.(100);
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function floatToInt16(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }
  return output;
}

/**
 * Genuine MP3 encoder dynamically loading @breezystack/lamejs with chunked UI-friendly progress
 */
export async function encodeMp3FromBuffer(
  buffer: AudioBuffer,
  bitrateKbps = 192,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  onProgress?.(5);
  const lameMod = (await import('@breezystack/lamejs')) as unknown as {
    Mp3Encoder?: new (channels: number, sampleRate: number, kbps: number) => {
      encodeBuffer: (left: Int16Array, right?: Int16Array) => Uint8Array;
      flush: () => Uint8Array;
    };
    default?: {
      Mp3Encoder?: new (channels: number, sampleRate: number, kbps: number) => {
        encodeBuffer: (left: Int16Array, right?: Int16Array) => Uint8Array;
        flush: () => Uint8Array;
      };
    };
  };

  const Mp3Encoder = lameMod.Mp3Encoder ?? lameMod.default?.Mp3Encoder;
  if (!Mp3Encoder) {
    throw new Error('MP3 encoder failed to load in this browser.');
  }

  // LameJS supports standard MPEG sample rates cleanly (8k..48k)
  let workingBuffer = buffer;
  if (buffer.sampleRate > 48000 || buffer.sampleRate < 8000) {
    workingBuffer = await resampleAudioBuffer(buffer, 44100, Math.min(2, buffer.numberOfChannels));
  }

  const numChannels = Math.min(2, workingBuffer.numberOfChannels);
  const sampleRate = workingBuffer.sampleRate;
  const safeBitrate = [32, 48, 64, 96, 128, 160, 192, 256, 320].includes(bitrateKbps)
    ? bitrateKbps
    : 192;

  const encoder = new Mp3Encoder(numChannels, sampleRate, safeBitrate);
  const left = floatToInt16(workingBuffer.getChannelData(0));
  const right = numChannels > 1 ? floatToInt16(workingBuffer.getChannelData(1)) : undefined;

  const blockSize = 1152;
  const mp3Chunks: BlobPart[] = [];
  const totalSamples = left.length;
  let lastYield = performance.now();

  for (let i = 0; i < totalSamples; i += blockSize) {
    const leftChunk = left.subarray(i, i + blockSize);
    const encoded = right
      ? encoder.encodeBuffer(leftChunk, right.subarray(i, i + blockSize))
      : encoder.encodeBuffer(leftChunk);

    if (encoded.length > 0) {
      mp3Chunks.push(new Uint8Array(encoded));
    }

    const now = performance.now();
    if (now - lastYield > 28) {
      const pct = Math.min(95, Math.round(5 + (i / totalSamples) * 90));
      onProgress?.(pct);
      await new Promise((resolve) => window.setTimeout(resolve, 0));
      lastYield = performance.now();
    }
  }

  const finalChunk = encoder.flush();
  if (finalChunk.length > 0) {
    mp3Chunks.push(new Uint8Array(finalChunk));
  }

  onProgress?.(100);
  return new Blob(mp3Chunks, { type: 'audio/mpeg' });
}

/**
 * Genuine WebM/Opus encoding using Web Audio MediaStreamDestination + MediaRecorder
 * Note: Encodes in real time as browser MediaRecorder captures PCM stream.
 */
export async function encodeWebmOpusFromBuffer(
  buffer: AudioBuffer,
  bitrateKbps = 128,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  if (!isWebmOpusSupported()) {
    throw new Error('WebM/Opus encoding is not supported by this browser.');
  }

  const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
    ? 'audio/webm;codecs=opus'
    : 'audio/webm';

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx({ sampleRate: buffer.sampleRate });

  return new Promise<Blob>((resolve, reject) => {
    const destination = ctx.createMediaStreamDestination();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(destination);

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(destination.stream, {
      mimeType,
      audioBitsPerSecond: bitrateKbps * 1000,
    });

    const startTime = performance.now();
    const durationMs = Math.max(100, buffer.duration * 1000);
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      onProgress?.(Math.min(96, Math.round((elapsed / durationMs) * 95)));
    }, 150);

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onerror = () => {
      window.clearInterval(interval);
      void ctx.close();
      reject(new Error('WebM encoding encountered a browser recorder error.'));
    };

    recorder.onstop = () => {
      window.clearInterval(interval);
      onProgress?.(100);
      void ctx.close();
      resolve(new Blob(chunks, { type: mimeType }));
    };

    source.onended = () => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    };

    recorder.start(200);
    source.start(0);
  });
}

/**
 * Unified entry point for encoding any processed AudioBuffer
 */
export async function encodeAudioBuffer(
  buffer: AudioBuffer,
  options: EncodeOptions
): Promise<{ blob: Blob; extension: string; mimeType: string }> {
  const targetSampleRate = options.sampleRate ?? buffer.sampleRate;
  const targetChannels = options.channels ?? Math.min(2, buffer.numberOfChannels);

  let prepared = buffer;
  if (targetSampleRate !== buffer.sampleRate || targetChannels !== buffer.numberOfChannels) {
    options.onProgress?.(8);
    prepared = await resampleAudioBuffer(buffer, targetSampleRate, targetChannels);
  }

  if (options.format === 'wav') {
    const blob = encodeWavFromBuffer(prepared, options.bitDepth ?? 16, options.onProgress);
    return { blob, extension: 'wav', mimeType: 'audio/wav' };
  }

  if (options.format === 'webm') {
    const blob = await encodeWebmOpusFromBuffer(
      prepared,
      options.bitrateKbps ?? 128,
      options.onProgress
    );
    return { blob, extension: 'webm', mimeType: blob.type || 'audio/webm' };
  }

  const blob = await encodeMp3FromBuffer(
    prepared,
    options.bitrateKbps ?? 192,
    options.onProgress
  );
  return { blob, extension: 'mp3', mimeType: 'audio/mpeg' };
}
