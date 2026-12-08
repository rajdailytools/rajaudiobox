import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export const DisclaimerPage: React.FC = () => {
  useSEO({
    title: 'Disclaimer – RajAudioBox',
    description:
      'Technical and legal disclaimer for using browser-based audio processing tools on RajAudioBox.',
    path: '/disclaimer',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Disclaimer', path: '/disclaimer' },
    ],
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">Disclaimer</span>
      </nav>

      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Disclaimer
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">
            RajAudioBox · RajToolBox Network
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            Browser Capability &amp; Codec Support
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            Audio decoding and MediaRecorder support depend on the codecs available in your
            operating system and web browser. While RajAudioBox validates files and displays clear
            error messages, extremely large files may exceed available browser tab memory on older
            or mobile devices. Always keep backup copies of important original audio recordings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            Processing Accuracy &amp; Scope
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            All utilities on RajAudioBox are provided on an "as-is" basis for general editing,
            conversion, educational, and creative workflows. Features such as DSP noise reduction,
            WSOLA time/pitch processing, RMS loudness normalization, and automated speech
            transcription may vary in quality depending on source recording clarity.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            Copyright &amp; Responsible Use
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            You are solely responsible for ensuring you have the legal rights and permissions to
            edit, convert, transcribe, or distribute any audio files you process with RajAudioBox.
          </p>
        </section>
      </article>
    </div>
  );
};
