import React from 'react';
import { Link } from 'react-router-dom';
import { AUDIO_TOOLS, TOOL_CATEGORIES } from '../data/tools';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const popularTools = AUDIO_TOOLS.filter((t) => t.popular).slice(0, 6);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#11182B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" aria-label="RajAudioBox Home">
              <Logo />
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC] max-w-sm">
              Free online audio tools for cutting, trimming, merging, converting, recording, and
              enhancing audio directly in your browser. Built for speed, clarity, and privacy.
            </p>
            <p className="text-xs text-slate-500 dark:text-[#A5B4CC]/80">
              Part of the <strong className="font-semibold text-slate-700 dark:text-[#F8FAFC]">RajToolBox Network</strong> · Founded by Raj Singh Sengar
            </p>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] mb-4">
              Audio Categories
            </h2>
            <ul className="space-y-2.5 text-sm">
              {TOOL_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/all-tools?category=${cat.id}`}
                    className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Tools */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] mb-4">
              Popular Audio Tools
            </h2>
            <ul className="space-y-2.5 text-sm">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    to={tool.path}
                    className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] mb-4">
              Platform
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/all-tools"
                  className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                >
                  All 18 Tools
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/disclaimer"
                  className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                >
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link
                  to="/terms-and-conditions"
                  className="text-slate-600 dark:text-[#A5B4CC] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#A5B4CC]">
          <p>© {currentYear} RajAudioBox · RajToolBox Network. All rights reserved.</p>
          <p>Domain: rajaudiobox.online</p>
        </div>
      </div>
    </footer>
  );
};
