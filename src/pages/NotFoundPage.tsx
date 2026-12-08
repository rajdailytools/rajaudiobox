import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { useSEO } from '../hooks/useSEO';

export const NotFoundPage: React.FC = () => {
  useSEO({
    title: '404 Page Not Found – RajAudioBox',
    description: 'The requested page could not be found on RajAudioBox. Search our 18 free online audio tools or return home.',
    path: '/404',
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center space-y-6">
      <p className="font-mono text-sm font-bold text-[#7C3AED] dark:text-[#22D3EE]">Error 404</p>
      <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
        Audio Page Not Found
      </h1>
      <p className="text-base text-slate-600 dark:text-[#A5B4CC] max-w-lg mx-auto">
        The link you opened doesn’t match an existing RajAudioBox page or tool. Use the search bar
        below to find any of our 18 audio tools.
      </p>

      <div className="max-w-xl mx-auto pt-2 text-left">
        <SearchBar variant="hero" />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Homepage
        </Link>
        <Link
          to="/all-tools"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151E33] text-slate-900 dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#7C3AED]"
        >
          <Compass className="w-4 h-4 text-[#7C3AED] dark:text-[#22D3EE]" />
          Browse All 18 Tools
        </Link>
      </div>
    </div>
  );
};
