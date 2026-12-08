import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { getAudioContext } from '../audio/core';

const BAR_COUNT = 38;
const STATIC_HEIGHTS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const norm = i / (BAR_COUNT - 1);
  const env = Math.sin(norm * Math.PI);
  const wave = 0.45 + 0.55 * Math.abs(Math.sin(i * 0.65) * Math.cos(i * 0.28));
  return Math.max(16, Math.round(env * wave * 100));
});

/**
 * Interactive Hero Audio Player visual powered by real Web Audio synthesis
 */
export const HeroAudioDemo: React.FC = () => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bars, setBars] = useState<number[]>(STATIC_HEIGHTS);
  const rafRef = useRef<number | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const stopDemo = () => {
    stopRef.current?.();
    stopRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setPlaying(false);
    setProgress(0);
    setBars(STATIC_HEIGHTS);
  };

  useEffect(() => {
    return () => {
      stopDemo();
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      stopDemo();
      return;
    }

    try {
      const ctx = getAudioContext();
      const durationSec = 4.5;
      const now = ctx.currentTime;
      const master = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;

      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.16, now + 0.35);
      master.gain.setValueAtTime(0.16, now + durationSec - 0.8);
      master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      master.connect(analyser);
      analyser.connect(ctx.destination);

      // Warm studio major-9th harmonic chord arpeggio
      const freqs = [220, 277.18, 329.63, 440, 493.88];
      const oscs: OscillatorNode[] = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.14);
        g.gain.setValueAtTime(0.001, now);
        g.gain.setValueAtTime(0.001, now + idx * 0.14);
        g.gain.linearRampToValueAtTime(0.22 / freqs.length, now + idx * 0.14 + 0.2);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.14);
        osc.stop(now + durationSec + 0.05);
        return osc;
      });

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const startMs = performance.now();
      setPlaying(true);

      stopRef.current = () => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // Already stopped
          }
        });
        master.disconnect();
      };

      const tick = () => {
        const elapsed = (performance.now() - startMs) / 1000;
        if (elapsed >= durationSec) {
          stopDemo();
          return;
        }
        setProgress(Math.min(100, (elapsed / durationSec) * 100));
        analyser.getByteFrequencyData(freqData);
        const nextBars = STATIC_HEIGHTS.map((base, idx) => {
          const bin = freqData[idx % freqData.length] ?? 0;
          const live = Math.round((bin / 255) * 90 + 14);
          return Math.max(14, Math.min(100, Math.round(base * 0.35 + live * 0.65)));
        });
        setBars(nextBars);
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] overflow-hidden shadow-xl shadow-slate-900/10 dark:shadow-black/40">
      {/* Studio visual banner */}
      <div className="relative aspect-[16/9] w-full bg-[#0B1020] overflow-hidden">
        <img
          src="/src/assets/images/hero_audio_studio_1796723821695.jpg"
          alt="RajAudioBox dark acoustic mastering studio with luminous purple and electric blue audio waveform"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/30 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#F8FAFC]">
          <span className="font-semibold tracking-tight">Browser DSP Engine</span>
          <span className="font-mono tabular-nums text-[#22D3EE]">48 kHz · 24-bit PCM</span>
        </div>
      </div>

      {/* Interactive waveform audio player visual */}
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause studio audio preview' : 'Play studio audio preview'}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white flex items-center justify-center shadow-md shadow-[#7C3AED]/30 shrink-0 transition-transform active:scale-95 cursor-pointer"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                Studio Acoustic Test Tone
              </p>
              <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">
                Click play to preview live Web Audio waveform
              </p>
            </div>
          </div>
          <Volume2 className="w-4 h-4 text-slate-400 dark:text-[#22D3EE] shrink-0" />
        </div>

        {/* Animated Waveform Bars */}
        <div
          aria-hidden="true"
          className="h-14 flex items-center justify-between gap-[3px] px-1"
        >
          {bars.map((h, i) => {
            const barPct = (i / (BAR_COUNT - 1)) * 100;
            const passed = barPct <= progress;
            return (
              <span
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-full transition-all duration-100 ${
                  passed
                    ? 'bg-gradient-to-t from-[#7C3AED] via-[#2563EB] to-[#22D3EE]'
                    : 'bg-slate-300 dark:bg-slate-700/80'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC]">
          <span>{playing ? `00:0${Math.min(4, Math.floor((progress / 100) * 4.5))}` : '00:00'}</span>
          <span>00:04.5</span>
        </div>
      </div>
    </div>
  );
};
