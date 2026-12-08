import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, Copy, Info, Mail } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Tool Feedback');
  const [message, setMessage] = useState('');
  const [validated, setValidated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useSEO({
    title: 'Contact Us – RajAudioBox',
    description:
      'Get in touch with RajAudioBox and the RajToolBox Network for tool suggestions, bug reports, or general inquiries.',
    path: '/contact',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact Us', path: '/contact' },
    ],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError('Please fill in your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setValidated(true);
  };

  const formattedMessage = `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\nWebsite: RajAudioBox (rajaudiobox.online)\n\nMessage:\n${message}`;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setFormError('Could not copy automatically.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">Contact Us</span>
      </nav>

      <header className="space-y-3 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          Contact RajAudioBox
        </h1>
        <p className="text-base text-slate-600 dark:text-[#A5B4CC]">
          Have a question, bug report, or feature request for RajAudioBox or the RajToolBox
          Network? Compose your inquiry below.
        </p>
      </header>

      {/* Transparent notice: frontend form with real email integration instructions */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-5 py-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
        <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Frontend Form Notice (No Email Server Connected Yet)</p>
          <p className="text-xs sm:text-sm leading-relaxed">
            This contact form validates your input on the client side and prepares your message for
            copying, without pretending an email was silently delivered. To send real emails on
            production deployment, connect a real email provider using the deployment guide on the
            right.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setValidated(false);
                  }}
                  placeholder="Enter your name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setValidated(false);
                  }}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Subject / Topic
              </label>
              <select
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setValidated(false);
                }}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              >
                <option value="Tool Feedback">Tool Feedback</option>
                <option value="Report a Bug">Report a Bug</option>
                <option value="Request an Audio Tool">Request an Audio Tool</option>
                <option value="Partnership / Network Inquiry">Partnership / Network Inquiry</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#A5B4CC]">
                Message
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setValidated(false);
                }}
                placeholder="Describe your question, browser/device details, or suggestion..."
                className="w-full p-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm text-slate-900 dark:text-[#F8FAFC]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-[#7C3AED]/25 cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              Prepare Message
            </button>
          </form>

          {validated && (
            <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Form validated — message is ready (not sent automatically because no mail backend is
                configured):
              </p>
              <pre className="text-xs font-mono whitespace-pre-wrap text-slate-600 dark:text-[#A5B4CC] bg-white dark:bg-[#151E33] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                {formattedMessage}
              </pre>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-[#F8FAFC] hover:border-[#7C3AED] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied to Clipboard' : 'Copy Formatted Inquiry'}
              </button>
            </div>
          )}
        </div>

        {/* Instructions for connecting a real email backend */}
        <aside className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-7 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            Connecting a Real Email Service
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            To deliver submissions from <code className="font-mono text-xs">rajaudiobox.online</code>{' '}
            directly to your inbox on Vercel or Node.js, connect one of these options:
          </p>
          <ol className="space-y-3 text-sm text-slate-600 dark:text-[#A5B4CC] list-decimal list-inside">
            <li>
              <strong className="text-slate-900 dark:text-[#F8FAFC]">Formspree / Web3Forms:</strong>{' '}
              Point the form <code className="font-mono text-xs">fetch()</code> POST endpoint to your
              Formspree form URL for zero-backend static Vercel hosting.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#F8FAFC]">Resend + API Route:</strong> Add
              a server route (<code className="font-mono text-xs">POST /api/contact</code>) in{' '}
              <code className="font-mono text-xs">server.ts</code> or a Vercel Serverless Function
              using <code className="font-mono text-xs">RESEND_API_KEY</code> stored strictly in
              server environment variables.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-[#F8FAFC]">SMTP / Nodemailer:</strong>{' '}
              Configure SMTP credentials via server-side environment variables and add rate limiting
              and spam protection before production launch.
            </li>
          </ol>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-[#A5B4CC] space-y-1">
            <p>
              <strong className="text-slate-800 dark:text-[#F8FAFC]">Founder:</strong> Raj Singh Sengar
            </p>
            <p>
              <strong className="text-slate-800 dark:text-[#F8FAFC]">Network:</strong> RajToolBox Network
            </p>
            <p>
              <strong className="text-slate-800 dark:text-[#F8FAFC]">Website:</strong> https://rajaudiobox.online
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
