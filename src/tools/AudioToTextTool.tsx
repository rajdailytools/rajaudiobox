import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileText,
  Info,
  Mic,
  Square,
  Trash2,
} from 'lucide-react';
import { validateAudioFile } from '../audio/core';
import { AudioUploadZone } from '../components/AudioUploadZone';
import { ProcessingBar } from '../components/ProcessingBar';
import { transcribeAudioFile } from '../services/transcriptionService';
import { formatBytes, sanitizeBaseName, triggerBlobDownload } from '../utils/format';

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const LANGUAGES = [
  { value: 'auto', label: 'Auto-Detect Language', bcp47: 'en-US' },
  { value: 'English', label: 'English', bcp47: 'en-US' },
  { value: 'Hindi', label: 'Hindi (हिन्दी)', bcp47: 'hi-IN' },
  { value: 'Spanish', label: 'Spanish (Español)', bcp47: 'es-ES' },
  { value: 'French', label: 'French (Français)', bcp47: 'fr-FR' },
  { value: 'German', label: 'German (Deutsch)', bcp47: 'de-DE' },
  { value: 'Portuguese', label: 'Portuguese', bcp47: 'pt-BR' },
  { value: 'Arabic', label: 'Arabic', bcp47: 'ar-SA' },
  { value: 'Japanese', label: 'Japanese', bcp47: 'ja-JP' },
  { value: 'Mandarin Chinese', label: 'Mandarin Chinese', bcp47: 'zh-CN' },
];

export const AudioToTextTool: React.FC = () => {
  const [mode, setMode] = useState<'file' | 'live'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('auto');
  const [includeTimestamps, setIncludeTimestamps] = useState(false);

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [providerUsed, setProviderUsed] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Live dictation state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }).SpeechRecognition ||
        (window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }).webkitSpeechRecognition
      : undefined;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
    };
  }, []);

  const handleFiles = (files: File[]) => {
    setError(null);
    const file = files[0];
    const validationErr = validateAudioFile(file, {
      maxBytes: 20 * 1024 * 1024,
      allowedExtensions: ['mp3', 'wav', 'ogg', 'webm', 'm4a', 'aac', 'flac', 'mp4'],
    });
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setSelectedFile(file);
  };

  const handleTranscribeFile = async () => {
    if (!selectedFile) return;
    setError(null);
    setIsTranscribing(true);
    setProgress(22);

    const ticker = window.setInterval(() => {
      setProgress((prev) => (prev < 86 ? prev + 6 : prev));
    }, 650);

    try {
      const res = await transcribeAudioFile(selectedFile, {
        language,
        includeTimestamps,
      });
      setProgress(100);
      setTranscript(res.transcript);
      setProviderUsed(res.provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      window.clearInterval(ticker);
      setIsTranscribing(false);
    }
  };

  const startLiveDictation = () => {
    setError(null);
    if (!SpeechRecognitionCtor) {
      setError(
        'Your browser does not support the Web Speech API (SpeechRecognition). Try Chrome, Edge, or Safari, or use Uploaded Audio File mode.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      const langMeta = LANGUAGES.find((l) => l.value === language) ?? LANGUAGES[0];
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langMeta.bcp47;

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item.isFinal) {
            finalChunk += `${item[0].transcript.trim()} `;
          } else {
            interim += item[0].transcript;
          }
        }
        if (finalChunk) {
          setTranscript((prev) => (prev ? `${prev.trimEnd()} ${finalChunk}` : finalChunk).trim());
        }
        setInterimText(interim);
      };

      recognition.onerror = (ev) => {
        if (ev.error === 'not-allowed') {
          setError('Microphone permission denied for live speech recognition.');
        } else if (ev.error !== 'no-speech') {
          setError(`Speech recognition error: ${ev.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimText('');
      };

      recognition.start();
      recognitionRef.current = recognition;
      setProviderUsed('Browser Web Speech API (Live Microphone Dictation)');
      setIsListening(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start browser speech recognition.');
    }
  };

  const stopLiveDictation = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setIsListening(false);
    setInterimText('');
  };

  const handleCopy = async () => {
    if (!transcript.trim()) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy to clipboard automatically. Select and copy the text box manually.');
    }
  };

  const handleDownloadTxt = () => {
    if (!transcript.trim()) return;
    const base = selectedFile ? sanitizeBaseName(selectedFile.name, 'transcript') : 'rajaudiobox-transcript';
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    triggerBlobDownload(blob, `${base}-transcript.txt`);
  };

  const wordCount = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            stopLiveDictation();
            setMode('file');
            setError(null);
          }}
          className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            mode === 'file'
              ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
              : 'text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Upload Audio File
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('live');
            setError(null);
          }}
          className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            mode === 'live'
              ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
              : 'text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Live Microphone Dictation
        </button>
      </div>

      {/* Mode Transparency Notice */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-[#A5B4CC]">
        <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
        <div className="space-y-1">
          {mode === 'file' ? (
            <p>
              <strong>Uploaded File Transcription:</strong> Supports MP3, WAV, OGG, WebM, M4A, AAC,
              and FLAC files up to 20 MB. Files are processed securely in memory solely to generate
              your written transcript and are never stored permanently.
            </p>
          ) : (
            <p>
              <strong>Live Browser Dictation:</strong> Uses your browser’s built-in{' '}
              <code className="font-mono">SpeechRecognition</code> engine (supported on Chrome, Edge,
              and Safari). Microphone permission is requested only when you click Start Live Dictation.
            </p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
            Spoken Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {mode === 'file' && (
          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-[#F8FAFC] cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={includeTimestamps}
              onChange={(e) => setIncludeTimestamps(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            Include [MM:SS] paragraph timestamps
          </label>
        )}
      </div>

      {mode === 'file' ? (
        <div className="space-y-4">
          {!selectedFile ? (
            <AudioUploadZone
              onFilesSelected={handleFiles}
              disabled={isTranscribing}
              helperText="Supports MP3, WAV, OGG, WebM, M4A, AAC, FLAC (up to 20 MB for API transcription)"
              label="Drop an audio file to transcribe speech into text"
            />
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {selectedFile.name}
                </p>
                <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC]">
                  {formatBytes(selectedFile.size)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTranscribeFile}
                  disabled={isTranscribing}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer disabled:opacity-60"
                >
                  <FileText className="w-4 h-4" />
                  {isTranscribing ? 'Transcribing...' : 'Transcribe Audio'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  disabled={isTranscribing}
                  className="text-xs font-semibold text-slate-600 dark:text-[#A5B4CC] hover:text-red-500 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {isTranscribing && (
            <ProcessingBar
              progress={progress}
              label="Transcribing speech from audio..."
            />
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {!isListening ? (
            <button
              type="button"
              onClick={startLiveDictation}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              Start Live Dictation
            </button>
          ) : (
            <button
              type="button"
              onClick={stopLiveDictation}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Square className="w-4 h-4" />
              Stop Listening
            </button>
          )}
          {isListening && (
            <span className="text-xs font-semibold text-[#22D3EE]">
              Listening via microphone... speak clearly.
            </span>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 px-4 py-3 flex items-start gap-2.5 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Transcript Output Editor */}
      {(transcript || interimText) && (
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Transcription Result
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#A5B4CC] font-mono tabular-nums">
                {wordCount} words · {transcript.length} characters
                {providerUsed ? ` · ${providerUsed}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] hover:border-[#7C3AED] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Text'}
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download .TXT
              </button>
              <button
                type="button"
                onClick={() => {
                  setTranscript('');
                  setInterimText('');
                }}
                aria-label="Clear transcript"
                className="p-2 rounded-lg text-slate-500 hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <textarea
            value={interimText ? `${transcript}${transcript ? ' ' : ''}${interimText}` : transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={10}
            aria-label="Transcribed text"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] p-4 text-sm leading-relaxed text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:border-[#7C3AED] dark:focus:border-[#22D3EE]"
          />
        </div>
      )}
    </div>
  );
};
