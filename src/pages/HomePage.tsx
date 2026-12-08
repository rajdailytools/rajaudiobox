import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Download,
  Globe,
  Lock,
  Scissors,
  ShieldCheck,
  Smartphone,
  Sliders,
  Upload,
  Zap,
} from 'lucide-react';
import { AUDIO_TOOLS, TOOL_CATEGORIES } from '../data/tools';
import { useSEO } from '../hooks/useSEO';
import { HeroAudioDemo } from '../components/HeroAudioDemo';
import { SearchBar } from '../components/SearchBar';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';

const HOME_FAQS = [
  {
    question: 'Are all audio tools on RajAudioBox really free to use?',
    answer:
      'Yes. All 18 online audio tools on RajAudioBox are free to access in your browser with no software installation or mandatory account registration.',
  },
  {
    question: 'Are my audio files uploaded to external servers?',
    answer:
      '17 of our 18 tools—including cutting, trimming, merging, MP3/WAV conversion, speed/pitch shifting, volume boosting, normalization, noise reduction, recording, metadata editing, and waveform export—process files 100% locally in your browser. Only the Audio to Text Converter sends uploaded audio to our server transcription endpoint when you choose file transcription, and this is clearly disclosed on the tool page.',
  },
  {
    question: 'Which audio formats are supported?',
    answer:
      'You can upload standard browser-decodable audio formats including MP3, WAV, OGG, M4A, AAC, FLAC, and WebM. Output encoding genuinely generates uncompressed PCM WAV (16/24-bit), MPEG Layer-3 MP3 (64–320 kbps), and WebM/Opus where supported by your browser.',
  },
  {
    question: 'Does RajAudioBox work on mobile phones and tablets?',
    answer:
      'Yes. Every audio tool, upload dropzone, interactive waveform, and recorder is designed with mobile-first responsive controls for Android, iPhone, iPad, laptop, and desktop screens.',
  },
];

const WHY_CHOOSE = [
  {
    icon: Zap,
    title: 'Free Online Audio Tools',
    description:
      'Access 18 practical audio editing, conversion, recording, and enhancement utilities in one unified platform.',
  },
  {
    icon: Sliders,
    title: 'Easy to Use',
    description:
      'Clear waveforms, intuitive controls, and live previews let anyone edit or convert audio without complex DAW menus.',
  },
  {
    icon: Cpu,
    title: 'Browser-Based Processing',
    description:
      'Powered by the Web Audio API, MediaRecorder API, and client-side encoders for fast, genuine signal processing.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Friendly',
    description:
      'Touch-friendly sliders, responsive layouts, and mobile microphone recording work smoothly across phones and tablets.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy Focused',
    description:
      'Audio editing, conversion, and recording stay on your device locally—no silent background uploads or permanent storage.',
  },
  {
    icon: Globe,
    title: 'No Installation Required',
    description:
      'Open any tool directly in Chrome, Edge, Safari, or Firefox on Windows, macOS, Linux, iOS, or Android.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Scissors,
    title: 'Choose an Audio Tool',
    text: 'Pick from 18 specialized tools across editing, conversion, enhancement, recording, analysis, and transcription.',
  },
  {
    step: '02',
    icon: Upload,
    title: 'Upload or Record Audio',
    text: 'Drop an audio file from your device or record directly with your microphone after granting permission.',
  },
  {
    step: '03',
    icon: Sliders,
    title: 'Adjust Required Settings',
    text: 'Set cut markers, bitrate, sample rate, gain, speed, semitones, noise reduction, or metadata fields.',
  },
  {
    step: '04',
    icon: Lock,
    title: 'Preview the Result',
    text: 'Listen back to your processed audio right inside the workspace to confirm quality before saving.',
  },
  {
    step: '05',
    icon: Download,
    title: 'Download Processed File',
    text: 'Export your genuinely encoded WAV, MP3, WebM, PNG waveform, or TXT transcript immediately.',
  },
];

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const popularTools = AUDIO_TOOLS.filter((t) => t.popular);

  useSEO({
    title: 'RajAudioBox – Free Online Audio Tools for Editing, Converting & Enhancing',
    description:
      'Cut, trim, merge, convert, compress, record, and enhance audio files online for free with RajAudioBox. Privacy-focused browser audio tools by RajToolBox Network.',
    path: '/',
    faqs: HOME_FAQS,
  });

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-white via-[#F7F8FC] to-[#F7F8FC] dark:from-[#0B1020] dark:via-[#0E1529] dark:to-[#0B1020]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-gradient-to-r from-[#7C3AED]/15 via-[#2563EB]/12 to-[#22D3EE]/12 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Functional Search */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-sm font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
                RajToolBox Network · 18 Browser-Based Audio Utilities
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-[#F8FAFC] text-balance">
                Free Online Audio Tools for Editing, Converting and Enhancing Audio
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-[#A5B4CC] max-w-2xl">
                Cut, trim, merge, convert, compress and enhance audio files with easy-to-use online
                audio tools. Process your audio with RajAudioBox.
              </p>

              {/* Large Functional Global Tool Search */}
              <div className="pt-1 max-w-2xl">
                <SearchBar variant="hero" />
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/all-tools"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/25 transition-all whitespace-nowrap"
                >
                  Explore All Tools
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/tools/audio-cutter"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151E33] hover:border-[#7C3AED] dark:hover:border-[#22D3EE] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Scissors className="w-4 h-4 text-[#7C3AED] dark:text-[#22D3EE]" />
                  Audio Cutter
                </Link>
              </div>
            </div>

            {/* Right Studio Waveform Visual & Interactive Audio Player */}
            <div className="lg:col-span-5">
              <HeroAudioDemo />
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR AUDIO TOOLS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              Popular Audio Tools
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#A5B4CC]">
              Start editing, converting, recording, or enhancing audio right in your browser.
            </p>
          </div>
          <Link
            to="/all-tools"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3AED] dark:text-[#22D3EE] hover:underline whitespace-nowrap"
          >
            View all 18 tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* TOOL CATEGORIES */}
      <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#11182B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              Audio Tool Categories
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#A5B4CC]">
              Organized into six focused workspaces so you can jump straight to the right audio workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TOOL_CATEGORIES.map((category) => {
              const count = AUDIO_TOOLS.filter((t) => t.category === category.id).length;
              return (
                <Link
                  key={category.id}
                  to={`/all-tools?category=${category.id}`}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-[#151E33] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/60 dark:hover:border-[#22D3EE]/50"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-white flex items-center justify-center shadow-md shadow-[#7C3AED]/20">
                      <ToolIcon name={category.icon} className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono tabular-nums font-medium text-slate-500 dark:text-[#A5B4CC]">
                      {count} {count === 1 ? 'tool' : 'tools'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC] group-hover:text-[#7C3AED] dark:group-hover:text-[#22D3EE] transition-colors">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
                    {category.description}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
                    Explore category
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE RAJAUDIOBOX */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              Why Choose RajAudioBox?
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
              Every tool is engineered for real audio processing in your browser—no fake extension
              renaming, no bloated software downloads, and full transparency on how your files are
              handled.
            </p>
            <div className="pt-2 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B1020]">
              <img
                src="/src/assets/images/studio_condenser_mic_1796723822619.jpg"
                alt="Professional black studio condenser microphone illuminated with violet and cyan edge light"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#22D3EE] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#11182B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              How It Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#A5B4CC]">
              From raw recording to finished audio export in five straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F8FC] dark:bg-[#151E33] p-5 space-y-3"
              >
                <span className="inline-block font-mono tabular-nums text-xs font-bold text-[#7C3AED] dark:text-[#22D3EE]">
                  {item.step}.
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOMEPAGE FAQS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#A5B4CC]">
            Common questions about browser audio processing, supported formats, and privacy.
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] overflow-hidden">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-[#1B2640]/60 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#7C3AED] dark:text-[#22D3EE]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-[#7C3AED]/30 bg-[#0B1020] p-8 sm:p-12 text-center">
          <img
            src="/src/assets/images/audio_waveform_banner_1796723821111.jpg"
            alt="Digital acoustic waveform graphic backdrop"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/90 via-[#0B1020]/75 to-[#0B1020]/90" />
          <div className="relative max-w-2xl mx-auto space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] text-balance">
              Ready to Edit, Convert, or Record Your Next Audio Track?
            </h2>
            <p className="text-sm sm:text-base text-[#A5B4CC]">
              Browse all 18 audio tools in the RajAudioBox studio suite—built for podcasters,
              musicians, students, and creators.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <Link
                to="/all-tools"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 transition-all whitespace-nowrap"
              >
                Open All 18 Tools
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tools/audio-recorder"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-600 bg-[#151E33]/80 hover:border-[#22D3EE] text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Launch Audio Recorder
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
