import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { decodeAudioFile, DecodedAudioInfo, extractWaveformPeaks } from '../audio/core';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { formatBytes, formatTime, sanitizeBaseName, triggerBlobDownload } from '../utils/format';

type WaveStyle = 'mirror-bars' | 'classic-bars' | 'smooth-wave';

const RESOLUTIONS = [
  { label: '1200 × 400 (Web Banner)', width: 1200, height: 400 },
  { label: '1920 × 600 (Full HD)', width: 1920, height: 600 },
  { label: '2400 × 800 (4K Print/Cover)', width: 2400, height: 800 },
];

export const AudioWaveformGeneratorTool: React.FC = () => {
  const [audio, setAudio] = useState<DecodedAudioInfo | null>(null);
  const [barCount, setBarCount] = useState(140);
  const [style, setStyle] = useState<WaveStyle>('mirror-bars');
  const [primaryColor, setPrimaryColor] = useState('#7C3AED');
  const [secondaryColor, setSecondaryColor] = useState('#22D3EE');
  const [bgColor, setBgColor] = useState('#0B1020');
  const [transparentBg, setTransparentBg] = useState(false);
  const [resolutionIdx, setResolutionIdx] = useState(1);
  const [isDecoding, setIsDecoding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    setIsDecoding(true);
    try {
      const info = await decodeAudioFile(files[0]);
      setAudio(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode audio.');
    } finally {
      setIsDecoding(false);
    }
  };

  useEffect(() => {
    if (!audio || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const res = RESOLUTIONS[resolutionIdx];
    canvas.width = res.width;
    canvas.height = res.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, res.width, res.height);

    if (!transparentBg) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, res.width, res.height);
    }

    const peaks = extractWaveformPeaks(audio.buffer, barCount);
    const padX = Math.round(res.width * 0.04);
    const padY = Math.round(res.height * 0.12);
    const drawW = res.width - padX * 2;
    const drawH = res.height - padY * 2;

    const grad = ctx.createLinearGradient(padX, 0, padX + drawW, 0);
    grad.addColorStop(0, primaryColor);
    grad.addColorStop(1, secondaryColor);

    if (style === 'smooth-wave') {
      ctx.strokeStyle = grad;
      ctx.fillStyle = grad;
      ctx.lineWidth = Math.max(2, Math.round(res.width / 450));
      const midY = res.height / 2;

      ctx.beginPath();
      ctx.moveTo(padX, midY);
      peaks.forEach((p, i) => {
        const x = padX + (i / (peaks.length - 1)) * drawW;
        const y = midY - Math.max(0.03, p) * (drawH / 2);
        ctx.lineTo(x, y);
      });
      for (let i = peaks.length - 1; i >= 0; i--) {
        const x = padX + (i / (peaks.length - 1)) * drawW;
        const y = midY + Math.max(0.03, peaks[i]) * (drawH / 2);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
    } else {
      const step = drawW / peaks.length;
      const barW = Math.max(2, step * 0.64);
      ctx.fillStyle = grad;

      peaks.forEach((p, i) => {
        const amp = Math.max(0.04, Math.min(1, p));
        const x = padX + i * step + (step - barW) / 2;
        if (style === 'mirror-bars') {
          const barH = amp * drawH;
          const y = (res.height - barH) / 2;
          ctx.beginPath();
          ctx.roundRect(x, y, barW, barH, barW / 2);
          ctx.fill();
        } else {
          // SoundCloud-style top/bottom split bars
          const topH = amp * drawH * 0.68;
          const botH = amp * drawH * 0.28;
          const baseline = padY + drawH * 0.7;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.roundRect(x, baseline - topH, barW, topH, Math.min(4, barW / 2));
          ctx.fill();
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.roundRect(x, baseline + 4, barW, botH, Math.min(4, barW / 2));
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      });
    }
  }, [audio, barCount, style, primaryColor, secondaryColor, bgColor, transparentBg, resolutionIdx]);

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !audio) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        setError('Could not generate PNG image from canvas.');
        return;
      }
      const base = sanitizeBaseName(audio.file.name, 'waveform');
      triggerBlobDownload(blob, `${base}-waveform.png`);
    }, 'image/png');
  };

  return (
    <div className="space-y-6">
      {!audio ? (
        <AudioUploadZone
          onFilesSelected={handleFiles}
          disabled={isDecoding}
          error={error}
          label={isDecoding ? 'Analyzing audio amplitude...' : 'Drop an audio file to generate a PNG waveform'}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">{audio.file.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC] mt-0.5">
                Duration: {formatTime(audio.duration)} · {formatBytes(audio.sizeBytes)} ·{' '}
                {(audio.sampleRate / 1000).toFixed(1)} kHz · {audio.numberOfChannels === 1 ? 'Mono' : 'Stereo'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAudio(null)}
              className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] cursor-pointer"
            >
              Change File
            </button>
          </div>

          {/* Live High-Res Preview Canvas */}
          <div
            className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            style={
              transparentBg
                ? {
                    backgroundImage:
                      'linear-gradient(45deg, rgba(148,163,184,0.18) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.18) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.18) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.18) 75%)',
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                  }
                : undefined
            }
          >
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          {/* Styling Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Waveform Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as WaveStyle)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="mirror-bars">Mirrored Studio Bars</option>
                <option value="classic-bars">Split Reflection Bars</option>
                <option value="smooth-wave">Smooth Filled Wave</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Export Resolution
              </label>
              <select
                value={resolutionIdx}
                onChange={(e) => setResolutionIdx(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] font-mono text-xs text-slate-900 dark:text-[#F8FAFC]"
              >
                {RESOLUTIONS.map((r, i) => (
                  <option key={r.label} value={i}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Waveform Colors (Gradient)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Waveform primary color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-11 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
                />
                <input
                  type="color"
                  aria-label="Waveform secondary gradient color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-11 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-500 dark:text-[#A5B4CC]">
                  {primaryColor} → {secondaryColor}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Background Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  aria-label="Background color"
                  disabled={transparentBg}
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-11 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer disabled:opacity-40"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-[#F8FAFC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={transparentBg}
                    onChange={(e) => setTransparentBg(e.target.checked)}
                    className="w-4 h-4 accent-[#7C3AED]"
                  />
                  Transparent PNG
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 max-w-md">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
              <span>Waveform Detail / Bar Density</span>
              <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#22D3EE]">
                {barCount} bars
              </span>
            </div>
            <input
              type="range"
              min={40}
              max={320}
              step={10}
              value={barCount}
              onChange={(e) => setBarCount(Number(e.target.value))}
              className="w-full audio-slider"
            />
          </div>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Waveform as PNG
          </button>
        </>
      )}
    </div>
  );
};
