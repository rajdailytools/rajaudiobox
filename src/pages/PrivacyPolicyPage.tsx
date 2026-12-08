import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export const PrivacyPolicyPage: React.FC = () => {
  useSEO({
    title: 'Privacy Policy – RajAudioBox',
    description:
      'Read how RajAudioBox handles local browser audio processing, microphone permissions, server-side transcription disclosure, and local theme storage.',
    path: '/privacy-policy',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">Privacy Policy</span>
      </nav>

      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">
            RajAudioBox (https://rajaudiobox.online) · Part of RajToolBox Network
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            1. Local Browser-Side Audio Processing
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            Most RajAudioBox utilities—including Audio Cutter, Audio Trimmer, Audio Merger, Audio
            Reverse Tool, Audio Converter, MP3 Converter, WAV Converter, Audio Compressor, Audio
            Speed Changer, Audio Volume Booster, Audio Volume Normalizer, Audio Pitch Changer, Audio
            Noise Reducer, Audio Recorder, Voice Recorder, Audio Metadata Editor, and Audio Waveform
            Generator—process your audio files exclusively inside your browser using the Web Audio
            API, MediaRecorder API, Canvas API, and client-side encoders. Those files are never
            uploaded to our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            2. Audio to Text Converter (External API Disclosure)
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            When you explicitly choose Uploaded Audio File mode inside the Audio to Text Converter
            and click Transcribe Audio, your audio file is transmitted securely to our server
            transcription service and processed in memory solely to generate your written
            transcript. RajAudioBox does not permanently store uploaded audio files or transcripts.
            If you choose Live Browser Dictation, speech recognition is handled directly by your
            browser’s built-in Web Speech API.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            3. Microphone Permissions
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            RajAudioBox never accesses your microphone in the background. Permission is requested
            strictly after you click Start Recording or Start Live Dictation. Microphone streams are
            stopped and released immediately when you stop recording or leave the page.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            4. Local Storage Preferences
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            We use browser <code className="font-mono text-xs">localStorage</code> solely to
            remember your selected Light or Dark theme preference (<code className="font-mono text-xs">rajaudiobox-theme</code>).
          </p>
        </section>
      </article>
    </div>
  );
};
