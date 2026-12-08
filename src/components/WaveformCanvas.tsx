import React, { useEffect, useRef, useState } from 'react';
import { clamp, formatTime } from '../utils/format';

interface WaveformCanvasProps {
  peaks: number[];
  duration: number;
  startTime?: number;
  endTime?: number;
  currentTime?: number;
  selectable?: boolean;
  selectionMode?: 'keep' | 'remove';
  onRangeChange?: (start: number, end: number) => void;
  height?: number;
  barColor?: string;
}

export const WaveformCanvas: React.FC<WaveformCanvasProps> = ({
  peaks,
  duration,
  startTime = 0,
  endTime = duration,
  currentTime = 0,
  selectable = false,
  selectionMode = 'keep',
  onRangeChange,
  height = 148,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingHandle, setDraggingHandle] = useState<'start' | 'end' | null>(null);

  const safeDur = Math.max(0.01, duration);
  const startFrac = clamp(startTime / safeDur, 0, 1);
  const endFrac = clamp(endTime / safeDur, 0, 1);
  const playFrac = clamp(currentTime / safeDur, 0, 1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(260, container.clientWidth);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const isDark = document.documentElement.classList.contains('dark');
    const bg = isDark ? '#0B1020' : '#F1F5F9';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle center baseline
    ctx.strokeStyle = isDark ? 'rgba(165,180,204,0.16)' : 'rgba(100,116,139,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Selection shading
    if (selectable) {
      const x1 = startFrac * width;
      const x2 = endFrac * width;
      if (selectionMode === 'keep') {
        ctx.fillStyle = isDark ? 'rgba(124, 58, 237, 0.18)' : 'rgba(124, 58, 237, 0.13)';
        ctx.fillRect(x1, 0, Math.max(0, x2 - x1), height);
      } else {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
        ctx.fillRect(x1, 0, Math.max(0, x2 - x1), height);
      }
    }

    // Draw waveform bars
    const count = peaks.length;
    if (count > 0) {
      const step = width / count;
      const barW = Math.max(1.5, step * 0.68);
      const activeGrad = ctx.createLinearGradient(0, 0, width, 0);
      activeGrad.addColorStop(0, '#7C3AED');
      activeGrad.addColorStop(0.55, '#2563EB');
      activeGrad.addColorStop(1, '#22D3EE');

      const mutedFill = isDark ? 'rgba(165, 180, 204, 0.25)' : 'rgba(100, 116, 139, 0.32)';

      for (let i = 0; i < count; i++) {
        const frac = i / count;
        const inRange = !selectable || (frac >= startFrac && frac <= endFrac);
        const isKeptBar = selectionMode === 'keep' ? inRange : !inRange;

        const amp = Math.max(0.04, Math.min(1, peaks[i]));
        const barH = Math.max(4, amp * (height - 24));
        const x = i * step + (step - barW) / 2;
        const y = (height - barH) / 2;

        ctx.fillStyle = isKeptBar ? activeGrad : mutedFill;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, Math.min(3, barW / 2));
        ctx.fill();
      }
    }

    // Start & end handles
    if (selectable) {
      const x1 = startFrac * width;
      const x2 = endFrac * width;

      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, 0);
      ctx.lineTo(x1, height);
      ctx.moveTo(x2, 0);
      ctx.lineTo(x2, height);
      ctx.stroke();

      // Handle knobs
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(Math.max(0, x1 - 5), 0, 10, 18);
      ctx.fillRect(Math.min(width - 10, x2 - 5), 0, 10, 18);
    }

    // Playhead line
    if (currentTime > 0 && currentTime < duration) {
      const px = playFrac * width;
      ctx.strokeStyle = isDark ? '#F8FAFC' : '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
  }, [peaks, duration, startFrac, endFrac, playFrac, currentTime, selectable, selectionMode, height]);

  const timeFromClientX = (clientX: number): number => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 0;
    const frac = clamp((clientX - rect.left) / rect.width, 0, 1);
    return Number((frac * safeDur).toFixed(2));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!selectable || !onRangeChange) return;
    const t = timeFromClientX(e.clientX);
    const distStart = Math.abs(t - startTime);
    const distEnd = Math.abs(t - endTime);
    const target: 'start' | 'end' = distStart <= distEnd ? 'start' : 'end';
    setDraggingHandle(target);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (target === 'start') {
      onRangeChange(Math.min(t, Math.max(0, endTime - 0.1)), endTime);
    } else {
      onRangeChange(startTime, Math.max(t, Math.min(safeDur, startTime + 0.1)));
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingHandle || !selectable || !onRangeChange) return;
    const t = timeFromClientX(e.clientX);
    if (draggingHandle === 'start') {
      onRangeChange(clamp(t, 0, Math.max(0, endTime - 0.1)), endTime);
    } else {
      onRangeChange(startTime, clamp(t, Math.min(safeDur, startTime + 0.1), safeDur));
    }
  };

  const handlePointerUp = () => {
    setDraggingHandle(null);
  };

  return (
    <div className="w-full space-y-2">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 ${
          selectable ? 'cursor-ew-resize touch-none' : ''
        }`}
      >
        <canvas ref={canvasRef} style={{ height: `${height}px` }} className="w-full block" />
      </div>
      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC]">
        <span>00:00.0</span>
        {selectable && (
          <span className="text-[#7C3AED] dark:text-[#22D3EE]">
            Selection: {formatTime(startTime)} – {formatTime(endTime)} ({formatTime(Math.max(0, endTime - startTime))})
          </span>
        )}
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
};
