import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Cpu, Globe, ShieldCheck } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export const AboutPage: React.FC = () => {
  useSEO({
    title: 'About Us – RajAudioBox | RajToolBox Network',
    description:
      'Learn about RajAudioBox, founded by Raj Singh Sengar as part of the RajToolBox Network—delivering accessible, privacy-focused online audio tools.',
    path: '/about',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ],
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">About Us</span>
      </nav>

      <header className="space-y-4">
        <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
          RajToolBox Network · Founded by Raj Singh Sengar
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          About RajAudioBox
        </h1>
        <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-[#A5B4CC] max-w-3xl">
          RajAudioBox is an online audio tools platform and a part of RajToolBox Network. It
          provides accessible audio editing, conversion, recording and enhancement utilities.
        </p>
      </header>

      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B1020]">
        <img
          src="/src/assets/images/audio_waveform_banner_1796723821111.jpg"
          alt="RajAudioBox purple and electric blue audio spectrum artwork"
          referrerPolicy="no-referrer"
          className="w-full aspect-[16/7] object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 space-y-3">
          <Cpu className="w-6 h-6 text-[#7C3AED] dark:text-[#22D3EE]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
            Genuine Signal Processing
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            Every tool performs real audio operations using Web Audio API DSP, MediaRecorder, PCM
            WAV encoding, LameJS MP3 encoding, and lossless tag writing—never mock shortcuts.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#7C3AED] dark:text-[#22D3EE]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
            Privacy-First Architecture
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            Audio editing, conversion, recording, metadata tagging, and waveform export execute
            locally inside your browser. Any server-side API transcription is explicitly disclosed.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 space-y-3">
          <Globe className="w-6 h-6 text-[#7C3AED] dark:text-[#22D3EE]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
            Built for Every Device
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            Designed for creators, podcasters, educators, musicians, and students across desktop
            and mobile browsers with dark and light themes.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
          Founder &amp; Network
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
          RajAudioBox was founded by <strong className="text-slate-900 dark:text-[#F8FAFC]">Raj Singh Sengar</strong>{' '}
          as a dedicated audio-processing member of the{' '}
          <strong className="text-slate-900 dark:text-[#F8FAFC]">RajToolBox Network</strong>.
          Sharing the same clear navigation, accessible interface standards, and browser-first
          reliability across the network, RajAudioBox focuses exclusively on making everyday audio
          tasks simple, accurate, and fast at{' '}
          <span className="font-mono text-xs text-[#7C3AED] dark:text-[#22D3EE]">
            https://rajaudiobox.online
          </span>
          .
        </p>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            to="/all-tools"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold"
          >
            Explore All 18 Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#7C3AED]"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
};
