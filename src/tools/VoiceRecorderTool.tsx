import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Mic, Pause, Play, Square, Trash2 } from 'lucide-react';
import { getAudioContext } from '../audio/core';
import { encodeAudioBuffer } from '../audio/encoders';
import { ProcessingBar } from '../components/ProcessingBar';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { formatBytes, formatTime, triggerBlobDownload } from '../utils/format';

export const VoiceRecorderTool: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [durationSec, setDurationSec] = useState(0);
  const [levelPct, setLevelPct] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [mime, setMime] = useState('audio/webm');
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'wav' | 'mp3' | null>(null);
  const [exportProgress, setExportProgress] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startMsRef = useRef<number>(0);
  const accSecRef = useRef<number>(0);

  const previewUrl = useObjectUrl(blob);

  const releaseResources = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setLevelPct(0);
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
      releaseResources();
    };
  }, []);

  const handleStart = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Your browser does not support MediaRecorder microphone voice capture.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const ctx = getAudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const updateMeter = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        setLevelPct(Math.min(100, Math.round((avg / 120) * 100)));
        rafRef.current = requestAnimationFrame(updateMeter);
      };
      rafRef.current = requestAnimationFrame(updateMeter);

      const mimeType =
        ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) =>
          MediaRecorder.isTypeSupported(m)
        ) || '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      setBlob(null);
      setMime(recorder.mimeType || mimeType || 'audio/webm');

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        setBlob(new Blob(chunksRef.current, { type: finalMime }));
        setMime(finalMime);
        setStatus('idle');
        releaseResources();
      };

      recorder.start(200);
      recorderRef.current = recorder;
      accSecRef.current = 0;
      startMsRef.current = performance.now();
      setDurationSec(0);
      setStatus('recording');

      timerRef.current = window.setInterval(() => {
        setDurationSec(accSecRef.current + (performance.now() - startMsRef.current) / 1000);
      }, 100);
    } catch (err) {
      releaseResources();
      const domName = err instanceof DOMException ? err.name : '';
      if (domName === 'NotAllowedError' || domName === 'PermissionDeniedError') {
        setError(
          'Microphone permission was denied. Enable microphone access in your browser site permissions and click Start Voice Recording again.'
        );
      } else if (domName === 'NotFoundError') {
        setError('No microphone detected. Connect a microphone and try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to start voice recording.');
      }
    }
  };

  const handlePauseToggle = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (status === 'recording' && typeof rec.pause === 'function') {
      rec.pause();
      accSecRef.current += (performance.now() - startMsRef.current) / 1000;
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      setStatus('paused');
    } else if (status === 'paused' && typeof rec.resume === 'function') {
      rec.resume();
      startMsRef.current = performance.now();
      timerRef.current = window.setInterval(() => {
        setDurationSec(accSecRef.current + (performance.now() - startMsRef.current) / 1000);
      }, 100);
      setStatus('recording');
    }
  };

  const handleStop = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleClear = () => {
    setBlob(null);
    setDurationSec(0);
    setError(null);
  };

  const exportAs = async (fmt: 'wav' | 'mp3') => {
    if (!blob) return;
    setExporting(fmt);
    setExportProgress(10);
    try {
      const buf = await getAudioContext().decodeAudioData((await blob.arrayBuffer()).slice(0));
      setExportProgress(35);
      const encoded = await encodeAudioBuffer(buf, {
        format: fmt,
        bitrateKbps: 128,
        onProgress: (p) => setExportProgress(35 + Math.round(p * 0.65)),
      });
      triggerBlobDownload(encoded.blob, `rajaudiobox-voice-memo.${encoded.extension}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(null);
    }
  };

  const nativeExt = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';

  return (
    <div className="space-y-6">
      {/* Centered Voice Recorder Console */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-6 sm:p-8 text-center space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 dark:text-[#A5B4CC]">
            {status === 'recording'
              ? 'Recording Voice Memo'
              : status === 'paused'
              ? 'Recording Paused'
              : blob
              ? 'Voice Memo Captured'
              : 'Press Start to Record Your Voice'}
          </p>
          <p className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            {formatTime(durationSec)}
          </p>
        </div>

        {/* Voice Activity Meter */}
        <div className="max-w-md mx-auto space-y-1.5">
          <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#2563EB] to-[#22D3EE] transition-all duration-75"
              style={{ width: `${status === 'recording' ? Math.max(4, levelPct) : 0}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#A5B4CC]">
            Live Microphone Input Level
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {status === 'idle' ? (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/25 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              Start Voice Recording
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handlePauseToggle}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151E33] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold cursor-pointer"
              >
                {status === 'recording' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {status === 'recording' ? 'Pause' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Square className="w-4 h-4" />
                Stop
              </button>
            </>
          )}

          {blob && status === 'idle' && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#A5B4CC] hover:text-red-500 text-sm font-semibold cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Recording
            </button>
          )}
        </div>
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

      {exporting && (
        <ProcessingBar progress={exportProgress} label={`Encoding voice memo as ${exporting.toUpperCase()}...`} />
      )}

      {blob && previewUrl && (
        <div className="rounded-xl border border-[#7C3AED]/35 dark:border-[#22D3EE]/35 bg-white dark:bg-[#151E33] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
              Voice Memo Playback
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC]">
              {formatTime(durationSec)} · {formatBytes(blob.size)}
            </span>
          </div>

          <audio controls src={previewUrl} className="w-full h-11" />

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => triggerBlobDownload(blob, `rajaudiobox-voice-memo.${nativeExt}`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download {nativeExt.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => exportAs('mp3')}
              disabled={Boolean(exporting)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#7C3AED] cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download MP3
            </button>
            <button
              type="button"
              onClick={() => exportAs('wav')}
              disabled={Boolean(exporting)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#7C3AED] cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download WAV
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
