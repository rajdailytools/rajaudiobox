import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Mic, Pause, Play, Square, Trash2 } from 'lucide-react';
import { getAudioContext } from '../audio/core';
import { encodeAudioBuffer } from '../audio/encoders';
import { ProcessingBar } from '../components/ProcessingBar';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { formatBytes, formatTime, triggerBlobDownload } from '../utils/format';

type RecState = 'idle' | 'recording' | 'paused';

export const AudioRecorderTool: React.FC = () => {
  const [recState, setRecState] = useState<RecState>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedMime, setRecordedMime] = useState<string>('audio/webm');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [converting, setConverting] = useState<'wav' | 'mp3' | null>(null);
  const [convProgress, setConvProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedSecRef = useRef<number>(0);

  const previewUrl = useObjectUrl(recordedBlob);

  const cleanupMedia = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    try {
      sourceNodeRef.current?.disconnect();
    } catch {
      // Ignore
    }
    sourceNodeRef.current = null;
    analyserRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      cleanupMedia();
    };
  }, []);

  const drawLiveWaveform = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.fftSize;
    const data = new Uint8Array(bufferLength);

    const render = () => {
      rafRef.current = requestAnimationFrame(render);
      analyser.getByteTimeDomainData(data);

      const width = canvas.width;
      const height = canvas.height;
      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? '#0B1020' : '#F1F5F9';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = isDark ? 'rgba(165,180,204,0.16)' : 'rgba(100,116,139,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, '#7C3AED');
      grad.addColorStop(0.5, '#2563EB');
      grad.addColorStop(1, '#22D3EE');

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = grad;
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = data[i] / 128.0;
        const y = (v * height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(width, height / 2);
      ctx.stroke();
    };

    render();
  };

  const startRecording = async () => {
    setError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Microphone recording is not supported in this browser or requires an HTTPS connection.');
      return;
    }
    if (typeof MediaRecorder === 'undefined') {
      setError('Your browser does not support the MediaRecorder API.');
      return;
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : { echoCancellation: true, noiseSuppression: true },
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Populate available audio inputs after permission is granted
      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        setDevices(allDevices.filter((d) => d.kind === 'audioinput'));
      } catch {
        // Optional
      }

      const audioCtx = getAudioContext();
      const src = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      sourceNodeRef.current = src;
      analyserRef.current = analyser;

      const mimeCandidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      setRecordedBlob(null);
      setRecordedMime(recorder.mimeType || chosenMime || 'audio/webm');

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const finalType = recorder.mimeType || chosenMime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalType });
        setRecordedBlob(blob);
        setRecordedMime(finalType);
        setRecState('idle');
        cleanupMedia();
      };

      recorder.start(250);
      recorderRef.current = recorder;
      accumulatedSecRef.current = 0;
      startTimeRef.current = performance.now();
      setElapsedSec(0);
      setRecState('recording');

      timerRef.current = window.setInterval(() => {
        const delta = (performance.now() - startTimeRef.current) / 1000;
        setElapsedSec(accumulatedSecRef.current + delta);
      }, 100);

      drawLiveWaveform();
    } catch (err) {
      cleanupMedia();
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setError(
          'Microphone permission was denied. Allow microphone access in your browser address bar settings and try again.'
        );
      } else if (name === 'NotFoundError') {
        setError('No microphone input device was found on your system.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to start microphone recording.');
      }
    }
  };

  const pauseRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'recording') return;
    if (typeof rec.pause !== 'function') {
      setError('Pause/resume is not supported by this browser version.');
      return;
    }
    rec.pause();
    accumulatedSecRef.current += (performance.now() - startTimeRef.current) / 1000;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecState('paused');
  };

  const resumeRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'paused') return;
    rec.resume();
    startTimeRef.current = performance.now();
    timerRef.current = window.setInterval(() => {
      const delta = (performance.now() - startTimeRef.current) / 1000;
      setElapsedSec(accumulatedSecRef.current + delta);
    }, 100);
    setRecState('recording');
  };

  const stopRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
  };

  const exportConverted = async (targetFormat: 'wav' | 'mp3') => {
    if (!recordedBlob) return;
    setError(null);
    setConverting(targetFormat);
    setConvProgress(12);
    try {
      const arr = await recordedBlob.arrayBuffer();
      const ctx = getAudioContext();
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      setConvProgress(35);
      const encoded = await encodeAudioBuffer(decoded, {
        format: targetFormat,
        bitrateKbps: 192,
        onProgress: (p) => setConvProgress(35 + Math.round(p * 0.65)),
      });
      triggerBlobDownload(encoded.blob, `rajaudiobox-recording.${encoded.extension}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not convert recording to ${targetFormat.toUpperCase()}. Download the native file instead.`
      );
    } finally {
      setConverting(null);
    }
  };

  const nativeExt = recordedMime.includes('mp4')
    ? 'm4a'
    : recordedMime.includes('ogg')
    ? 'ogg'
    : 'webm';

  return (
    <div className="space-y-6">
      {/* Live Waveform Display */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] overflow-hidden">
        <canvas ref={canvasRef} width={920} height={150} className="w-full h-36 block" />
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC]">
              Status:{' '}
              <strong
                className={
                  recState === 'recording'
                    ? 'text-red-500'
                    : recState === 'paused'
                    ? 'text-amber-500'
                    : 'text-slate-900 dark:text-[#F8FAFC]'
                }
              >
                {recState === 'recording'
                  ? 'Recording Microphone'
                  : recState === 'paused'
                  ? 'Paused'
                  : recordedBlob
                  ? 'Recording Ready'
                  : 'Ready (Mic Idle)'}
              </strong>
            </span>
          </div>
          <span className="font-mono tabular-nums text-lg font-bold text-[#7C3AED] dark:text-[#22D3EE]">
            {formatTime(elapsedSec)}
          </span>
        </div>
      </div>

      {/* Optional Microphone Input Selector (shown once enumerated) */}
      {devices.length > 1 && recState === 'idle' && (
        <div className="max-w-md space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
            Microphone Input Device
          </label>
          <select
            value={selectedDeviceId}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
          >
            <option value="">System Default Microphone</option>
            {devices.map((d, i) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Microphone ${i + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Recording Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {recState === 'idle' && (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            Start Recording
          </button>
        )}

        {recState === 'recording' && (
          <>
            <button
              type="button"
              onClick={pauseRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Square className="w-4 h-4" />
              Stop Recording
            </button>
          </>
        )}

        {recState === 'paused' && (
          <>
            <button
              type="button"
              onClick={resumeRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Resume
            </button>
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Square className="w-4 h-4" />
              Stop Recording
            </button>
          </>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 px-4 py-3 flex items-start gap-2.5 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {converting && (
        <ProcessingBar
          progress={convProgress}
          label={`Encoding recording to ${converting.toUpperCase()}...`}
        />
      )}

      {/* Playback & Multi-Format Export */}
      {recordedBlob && previewUrl && (
        <div className="rounded-xl border border-[#7C3AED]/35 dark:border-[#22D3EE]/35 bg-slate-50 dark:bg-[#0B1020] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                Recorded Audio Preview
              </h3>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC]">
                Duration: {formatTime(elapsedSec)} · Size: {formatBytes(recordedBlob.size)} · Native:{' '}
                {nativeExt.toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRecordedBlob(null);
                setElapsedSec(0);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Discard Recording
            </button>
          </div>

          <audio controls src={previewUrl} className="w-full h-11" />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                triggerBlobDownload(recordedBlob, `rajaudiobox-recording.${nativeExt}`)
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download {nativeExt.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => exportConverted('wav')}
              disabled={Boolean(converting)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151E33] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#7C3AED] cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export WAV
            </button>
            <button
              type="button"
              onClick={() => exportConverted('mp3')}
              disabled={Boolean(converting)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151E33] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#7C3AED] cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export MP3
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
