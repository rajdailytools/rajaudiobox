import { analyzeAudioLevels, getAudioContext, resampleAudioBuffer } from './core';

function createEmptyBuffer(channels: number, length: number, sampleRate: number): AudioBuffer {
  const ctx = getAudioContext();
  return ctx.createBuffer(channels, Math.max(1, length), sampleRate);
}

/**
 * 1 & 2. Cut or Trim AudioBuffer (Keep selected region or remove selected region + optional fade)
 */
export function sliceAudioBuffer(
  source: AudioBuffer,
  startSec: number,
  endSec: number,
  options?: { mode?: 'keep' | 'remove'; fadeInSec?: number; fadeOutSec?: number }
): AudioBuffer {
  const mode = options?.mode ?? 'keep';
  const sr = source.sampleRate;
  const startSample = Math.max(0, Math.min(source.length, Math.floor(startSec * sr)));
  const endSample = Math.max(startSample + 1, Math.min(source.length, Math.floor(endSec * sr)));

  let outLength: number;
  if (mode === 'keep') {
    outLength = endSample - startSample;
  } else {
    outLength = startSample + (source.length - endSample);
  }

  if (outLength <= 0) {
    throw new Error('Resulting audio selection would be empty. Adjust your start and end markers.');
  }

  const output = createEmptyBuffer(source.numberOfChannels, outLength, sr);
  const fadeInSamples = Math.min(
    Math.floor((options?.fadeInSec ?? 0) * sr),
    Math.floor(outLength / 2)
  );
  const fadeOutSamples = Math.min(
    Math.floor((options?.fadeOutSec ?? 0) * sr),
    Math.floor(outLength / 2)
  );

  for (let c = 0; c < source.numberOfChannels; c++) {
    const src = source.getChannelData(c);
    const dst = output.getChannelData(c);

    if (mode === 'keep') {
      dst.set(src.subarray(startSample, endSample), 0);
    } else {
      dst.set(src.subarray(0, startSample), 0);
      dst.set(src.subarray(endSample), startSample);
    }

    if (fadeInSamples > 0) {
      for (let i = 0; i < fadeInSamples; i++) {
        dst[i] *= i / fadeInSamples;
      }
    }
    if (fadeOutSamples > 0) {
      for (let i = 0; i < fadeOutSamples; i++) {
        const idx = outLength - 1 - i;
        dst[idx] *= i / fadeOutSamples;
      }
    }
  }

  return output;
}

/**
 * 3. Merge multiple AudioBuffers sequentially, automatically harmonizing sample rate & channels
 */
export async function mergeAudioBuffers(
  buffers: AudioBuffer[],
  options?: { targetSampleRate?: number; targetChannels?: number; gapSeconds?: number; onProgress?: (p: number) => void }
): Promise<{ merged: AudioBuffer; sampleRate: number; channels: number; resampledCount: number }> {
  if (buffers.length < 2) {
    throw new Error('Please add at least two audio files to merge.');
  }

  const targetSampleRate =
    options?.targetSampleRate ?? Math.max(...buffers.map((b) => b.sampleRate));
  const targetChannels =
    options?.targetChannels ?? Math.min(2, Math.max(...buffers.map((b) => b.numberOfChannels)));
  const gapSamples = Math.max(0, Math.round((options?.gapSeconds ?? 0) * targetSampleRate));

  const harmonized: AudioBuffer[] = [];
  let resampledCount = 0;

  for (let i = 0; i < buffers.length; i++) {
    const b = buffers[i];
    if (b.sampleRate !== targetSampleRate || b.numberOfChannels !== targetChannels) {
      resampledCount++;
      const resampled = await resampleAudioBuffer(b, targetSampleRate, targetChannels);
      harmonized.push(resampled);
    } else {
      harmonized.push(b);
    }
    options?.onProgress?.(Math.round(((i + 1) / buffers.length) * 60));
  }

  const totalLength =
    harmonized.reduce((acc, b) => acc + b.length, 0) + gapSamples * (harmonized.length - 1);

  const output = createEmptyBuffer(targetChannels, totalLength, targetSampleRate);

  for (let c = 0; c < targetChannels; c++) {
    const dst = output.getChannelData(c);
    let offset = 0;
    for (let i = 0; i < harmonized.length; i++) {
      const src = harmonized[i].getChannelData(Math.min(c, harmonized[i].numberOfChannels - 1));
      dst.set(src, offset);
      offset += src.length + gapSamples;
    }
  }

  options?.onProgress?.(80);
  return { merged: output, sampleRate: targetSampleRate, channels: targetChannels, resampledCount };
}

/**
 * 4. Reverse every sample across all channels
 */
export function reverseAudioBuffer(source: AudioBuffer): AudioBuffer {
  const output = createEmptyBuffer(source.numberOfChannels, source.length, source.sampleRate);
  for (let c = 0; c < source.numberOfChannels; c++) {
    const src = source.getChannelData(c);
    const dst = output.getChannelData(c);
    const len = src.length;
    for (let i = 0; i < len; i++) {
      dst[i] = src[len - 1 - i];
    }
  }
  return output;
}

/**
 * 10. Volume Booster with optional Soft-Clip Limiter to prevent harsh digital distortion
 */
export function boostVolumeBuffer(
  source: AudioBuffer,
  gainDb: number,
  preventClipping = true
): { buffer: AudioBuffer; peaksLimited: number } {
  const linearGain = Math.pow(10, gainDb / 20);
  const output = createEmptyBuffer(source.numberOfChannels, source.length, source.sampleRate);
  const ceiling = 0.966; // ~ -0.3 dBFS
  const kneeStart = 0.85;
  let peaksLimited = 0;

  for (let c = 0; c < source.numberOfChannels; c++) {
    const src = source.getChannelData(c);
    const dst = output.getChannelData(c);
    for (let i = 0; i < src.length; i++) {
      let val = src[i] * linearGain;
      if (preventClipping) {
        const abs = Math.abs(val);
        if (abs > kneeStart) {
          peaksLimited++;
          const sign = val >= 0 ? 1 : -1;
          // Smooth tanh soft-saturation above kneeStart into ceiling
          const excess = (abs - kneeStart) / (ceiling - kneeStart);
          val = sign * (kneeStart + (ceiling - kneeStart) * Math.tanh(excess));
        }
      } else {
        if (Math.abs(val) > 1) {
          peaksLimited++;
          val = Math.max(-1, Math.min(1, val));
        }
      }
      dst[i] = val;
    }
  }

  return { buffer: output, peaksLimited };
}

/**
 * 11. Volume Normalizer (Peak Normalization OR RMS Loudness Normalization with soft-clip safety)
 */
export function normalizeAudioBuffer(
  source: AudioBuffer,
  mode: 'peak' | 'rms',
  targetDb: number
): { buffer: AudioBuffer; appliedGainDb: number; limitedSamples: number } {
  const stats = analyzeAudioLevels(source);
  const targetLinear = Math.pow(10, targetDb / 20);

  let gainLinear = 1;
  if (mode === 'peak') {
    if (stats.peakLinear > 1e-6) {
      gainLinear = targetLinear / stats.peakLinear;
    }
  } else {
    if (stats.rmsLinear > 1e-6) {
      gainLinear = targetLinear / stats.rmsLinear;
      // Cap extreme boost on near-silent tracks to +24 dB
      gainLinear = Math.min(gainLinear, Math.pow(10, 24 / 20));
    }
  }

  const appliedGainDb = 20 * Math.log10(Math.max(1e-6, gainLinear));
  const { buffer, peaksLimited } = boostVolumeBuffer(
    source,
    appliedGainDb,
    mode === 'rms' // RMS normalization applies soft limiter to prevent clipping; peak normalization is pure linear scaling
  );

  return { buffer, appliedGainDb, limitedSamples: peaksLimited };
}

/**
 * Pure-DSP WSOLA (Waveform Similarity Overlap-Add) time-stretcher.
 * Preserves pitch while changing tempo/duration genuinely in the exported AudioBuffer.
 * tempoRatio > 1.0 = faster (shorter); tempoRatio < 1.0 = slower (longer).
 */
export function wsolaTimeStretch(
  source: AudioBuffer,
  tempoRatio: number,
  onProgress?: (percent: number) => void
): AudioBuffer {
  const ratio = Math.max(0.25, Math.min(3.5, tempoRatio));
  if (Math.abs(ratio - 1) < 0.005) {
    return source;
  }

  const sr = source.sampleRate;
  const channels = source.numberOfChannels;
  const inLen = source.length;
  const outLen = Math.max(1, Math.round(inLen / ratio));
  const output = createEmptyBuffer(channels, outLen, sr);

  // Frame size ~ 46ms (2048 @ 44.1kHz), 50% overlap Hann window
  const frameSize = Math.min(2048, Math.max(512, Math.round(sr * 0.046)));
  const hopOut = Math.floor(frameSize / 2);
  const searchRadius = Math.floor(frameSize * 0.25);

  const hann = new Float32Array(frameSize);
  for (let i = 0; i < frameSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (frameSize - 1)));
  }

  // Use channel 0 for waveform similarity cross-correlation
  const ref = source.getChannelData(0);
  const numFrames = Math.ceil(outLen / hopOut);
  const bestOffsets = new Int32Array(numFrames);

  let prevInPos = 0;
  for (let f = 0; f < numFrames; f++) {
    const outPos = f * hopOut;
    const nominalInPos = Math.round(outPos * ratio);

    if (f === 0 || nominalInPos + frameSize >= inLen) {
      bestOffsets[f] = Math.min(Math.max(0, nominalInPos), Math.max(0, inLen - frameSize));
    } else {
      const naturalContinuation = prevInPos + hopOut;
      const minSearch = Math.max(0, nominalInPos - searchRadius);
      const maxSearch = Math.min(inLen - frameSize, nominalInPos + searchRadius);

      let bestPos = nominalInPos;
      let bestScore = -Infinity;

      // Subsample correlation every 4th sample for fast, clean browser execution
      for (let cand = minSearch; cand <= maxSearch; cand += 4) {
        let corr = 0;
        let normA = 1e-9;
        let normB = 1e-9;
        for (let k = 0; k < hopOut; k += 4) {
          const a = ref[naturalContinuation + k] ?? 0;
          const b = ref[cand + k] ?? 0;
          corr += a * b;
          normA += a * a;
          normB += b * b;
        }
        const score = corr / Math.sqrt(normA * normB);
        if (score > bestScore) {
          bestScore = score;
          bestPos = cand;
        }
      }
      bestOffsets[f] = bestPos;
    }
    prevInPos = bestOffsets[f];
  }

  // Overlap-add all channels using the exact same phase-coherent offsets
  const normWeights = new Float32Array(outLen);
  for (let f = 0; f < numFrames; f++) {
    const outPos = f * hopOut;
    for (let k = 0; k < frameSize && outPos + k < outLen; k++) {
      normWeights[outPos + k] += hann[k];
    }
  }

  for (let c = 0; c < channels; c++) {
    const src = source.getChannelData(c);
    const dst = output.getChannelData(c);
    for (let f = 0; f < numFrames; f++) {
      const outPos = f * hopOut;
      const inPos = bestOffsets[f];
      for (let k = 0; k < frameSize && outPos + k < outLen && inPos + k < inLen; k++) {
        dst[outPos + k] += src[inPos + k] * hann[k];
      }
    }
    for (let i = 0; i < outLen; i++) {
      if (normWeights[i] > 1e-4) {
        dst[i] /= normWeights[i];
      }
    }
    onProgress?.(Math.round(((c + 1) / channels) * 75));
  }

  return output;
}

/**
 * 9. Speed Changer: either Preserve Pitch (WSOLA) or Classic Resample (alters speed & pitch like tape)
 */
export async function changeAudioSpeed(
  source: AudioBuffer,
  speed: number,
  preservePitch: boolean,
  onProgress?: (percent: number) => void
): Promise<AudioBuffer> {
  const safeSpeed = Math.max(0.25, Math.min(3.0, speed));
  if (Math.abs(safeSpeed - 1) < 0.005) return source;

  if (preservePitch) {
    return wsolaTimeStretch(source, safeSpeed, onProgress);
  }

  // Genuine resampling via OfflineAudioContext playbackRate
  const targetLen = Math.max(1, Math.round(source.length / safeSpeed));
  const offline = new OfflineAudioContext(source.numberOfChannels, targetLen, source.sampleRate);
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;
  srcNode.playbackRate.value = safeSpeed;
  srcNode.connect(offline.destination);
  srcNode.start(0);
  onProgress?.(50);
  const rendered = await offline.startRendering();
  onProgress?.(80);
  return rendered;
}

/**
 * 12. Pitch Changer: Shifts pitch by semitones (-12..+12) while preserving original duration
 * Mechanism: Resample by pitchFactor (2^(semitones/12)), then restore original duration via WSOLA.
 */
export async function changeAudioPitch(
  source: AudioBuffer,
  semitones: number,
  preserveTempo = true,
  onProgress?: (percent: number) => void
): Promise<AudioBuffer> {
  if (Math.abs(semitones) < 0.05) return source;
  const pitchFactor = Math.pow(2, semitones / 12);

  // Step 1: Resample to shift pitch (also shifts length by 1 / pitchFactor)
  const resampledLen = Math.max(1, Math.round(source.length / pitchFactor));
  const offline = new OfflineAudioContext(
    source.numberOfChannels,
    resampledLen,
    source.sampleRate
  );
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;
  srcNode.playbackRate.value = pitchFactor;
  srcNode.connect(offline.destination);
  srcNode.start(0);
  onProgress?.(30);
  const pitched = await offline.startRendering();

  if (!preserveTempo) {
    onProgress?.(80);
    return pitched;
  }

  // Step 2: Time-stretch by (1 / pitchFactor) to restore original duration without altering new pitch
  const restored = wsolaTimeStretch(pitched, 1 / pitchFactor, (p) => {
    onProgress?.(30 + Math.round(p * 0.6));
  });
  return restored;
}

/**
 * Simple Radix-2 Cooley-Tukey FFT in-place (for genuine spectral noise subtraction)
 */
function fftInPlace(re: Float32Array, im: Float32Array, inverse: boolean): void {
  const n = re.length;
  // Bit reversal
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      const tr = re[i];
      const ti = im[i];
      re[i] = re[j];
      im[i] = im[j];
      re[j] = tr;
      im[j] = ti;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const angle = ((inverse ? 2 : -2) * Math.PI) / size;
    const wStepRe = Math.cos(angle);
    const wStepIm = Math.sin(angle);

    for (let start = 0; start < n; start += size) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < half; k++) {
        const uIdx = start + k;
        const vIdx = uIdx + half;
        const vRe = re[vIdx] * wRe - im[vIdx] * wIm;
        const vIm = re[vIdx] * wIm + im[vIdx] * wRe;

        re[vIdx] = re[uIdx] - vRe;
        im[vIdx] = im[uIdx] - vIm;
        re[uIdx] += vRe;
        im[uIdx] += vIm;

        const nextWRe = wRe * wStepRe - wIm * wStepIm;
        wIm = wRe * wStepIm + wIm * wStepRe;
        wRe = nextWRe;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

/**
 * 13. DSP Noise Reduction:
 * Stage 1: Web Audio OfflineAudioContext Biquad High-Pass (rumble/hum) + Low-Pass (hiss) filtering
 * Stage 2: STFT Spectral Subtraction (estimates noise profile from quietest 15% of frames and attenuates background floor)
 */
export async function reduceNoiseBuffer(
  source: AudioBuffer,
  options: {
    strength: number; // 0..100
    highPassHz: number; // e.g., 80..250
    lowPassHz: number; // e.g., 6000..18000
    onProgress?: (percent: number) => void;
  }
): Promise<AudioBuffer> {
  const strength = Math.max(0, Math.min(100, options.strength)) / 100;
  const sr = source.sampleRate;

  // Stage 1: Biquad filtering via OfflineAudioContext
  const offline = new OfflineAudioContext(source.numberOfChannels, source.length, sr);
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;

  const hp = offline.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = Math.max(20, Math.min(400, options.highPassHz));
  hp.Q.value = 0.707;

  const lp = offline.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.max(2000, Math.min(sr * 0.45, options.lowPassHz));
  lp.Q.value = 0.707;

  srcNode.connect(hp);
  hp.connect(lp);
  lp.connect(offline.destination);
  srcNode.start(0);

  options.onProgress?.(15);
  const filtered = await offline.startRendering();

  if (strength <= 0.01) {
    options.onProgress?.(85);
    return filtered;
  }

  // Stage 2: STFT Spectral Subtraction with Hann window (50% overlap)
  const fftSize = 1024;
  const hop = fftSize / 2;
  const hann = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
  }

  const output = createEmptyBuffer(filtered.numberOfChannels, filtered.length, sr);
  const halfBins = fftSize / 2 + 1;
  const overSubtraction = 0.8 + strength * 2.2; // 0.8..3.0
  const spectralFloor = Math.max(0.03, 0.28 - strength * 0.24);

  for (let c = 0; c < filtered.numberOfChannels; c++) {
    const input = filtered.getChannelData(c);
    const out = output.getChannelData(c);
    const len = input.length;
    const frameCount = Math.max(1, Math.floor((len - fftSize) / hop) + 1);

    // Pass A: compute frame RMS energies to locate quietest 15% frames for noise floor profile
    const frameEnergies: { idx: number; energy: number }[] = [];
    for (let f = 0; f < frameCount; f++) {
      const start = f * hop;
      let sum = 0;
      for (let i = 0; i < fftSize; i += 4) {
        const v = input[start + i] ?? 0;
        sum += v * v;
      }
      frameEnergies.push({ idx: f, energy: sum });
    }
    frameEnergies.sort((a, b) => a.energy - b.energy);
    const noiseFrameCount = Math.max(1, Math.min(40, Math.ceil(frameCount * 0.15)));

    const noiseMag = new Float32Array(halfBins);
    const re = new Float32Array(fftSize);
    const im = new Float32Array(fftSize);

    for (let n = 0; n < noiseFrameCount; n++) {
      const start = frameEnergies[n].idx * hop;
      re.fill(0);
      im.fill(0);
      for (let i = 0; i < fftSize && start + i < len; i++) {
        re[i] = input[start + i] * hann[i];
      }
      fftInPlace(re, im, false);
      for (let b = 0; b < halfBins; b++) {
        noiseMag[b] += Math.hypot(re[b], im[b]);
      }
    }
    for (let b = 0; b < halfBins; b++) {
      noiseMag[b] /= noiseFrameCount;
    }

    // Pass B: spectral attenuation + overlap-add synthesis
    const norm = new Float32Array(len);
    for (let f = 0; f < frameCount; f++) {
      const start = f * hop;
      re.fill(0);
      im.fill(0);
      for (let i = 0; i < fftSize && start + i < len; i++) {
        re[i] = input[start + i] * hann[i];
      }
      fftInPlace(re, im, false);

      for (let b = 0; b < halfBins; b++) {
        const mag = Math.hypot(re[b], im[b]);
        if (mag > 1e-8) {
          const subtracted = mag - overSubtraction * noiseMag[b];
          const cleanMag = Math.max(mag * spectralFloor, subtracted);
          const gain = cleanMag / mag;
          re[b] *= gain;
          im[b] *= gain;
          if (b > 0 && b < fftSize / 2) {
            re[fftSize - b] *= gain;
            im[fftSize - b] *= gain;
          }
        }
      }

      fftInPlace(re, im, true);
      for (let i = 0; i < fftSize && start + i < len; i++) {
        out[start + i] += re[i] * hann[i];
        norm[start + i] += hann[i] * hann[i];
      }
    }

    for (let i = 0; i < len; i++) {
      if (norm[i] > 1e-4) {
        out[i] = Math.max(-1, Math.min(1, out[i] / norm[i]));
      } else {
        out[i] = input[i];
      }
    }

    options.onProgress?.(20 + Math.round(((c + 1) / filtered.numberOfChannels) * 65));
  }

  return output;
}
