import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export const TermsPage: React.FC = () => {
  useSEO({
    title: 'Terms & Conditions – RajAudioBox',
    description:
      'Terms and conditions governing use of RajAudioBox online audio tools and the RajToolBox Network.',
    path: '/terms-and-conditions',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms-and-conditions' },
    ],
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">Terms &amp; Conditions</span>
      </nav>

      <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A5B4CC]">
            RajAudioBox (https://rajaudiobox.online) · Founded by Raj Singh Sengar
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            1. Acceptance of Terms
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            By accessing or using RajAudioBox, you agree to these Terms &amp; Conditions and our
            Privacy Policy. If you do not agree, please discontinue use of the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            2. Permitted Use
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            You may use RajAudioBox audio tools for lawful personal, educational, and commercial
            audio editing, conversion, recording, analysis, and transcription workflows. You agree
            not to abuse server endpoints, attempt automated scraping or denial-of-service attacks,
            or process unlawful content.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            3. Intellectual Property
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            You retain full ownership of all audio files you upload, record, or export. The
            RajAudioBox brand name, visual identity, interface design, and website content belong to
            RajAudioBox and the RajToolBox Network.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            4. Limitation of Liability
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            RajAudioBox is provided without warranties of any kind. Neither RajAudioBox nor its
            founder, Raj Singh Sengar, shall be liable for indirect or incidental damages, data
            loss, or interrupted availability resulting from use of browser-based audio utilities.
          </p>
        </section>
      </article>
    </div>
  );
};
