import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Check, Lock, Server } from 'lucide-react';
import { AUDIO_TOOLS, getCategoryById, ToolDefinition } from '../data/tools';
import { useSEO } from '../hooks/useSEO';
import { ToolCard } from './ToolCard';
import { ToolIcon } from './ToolIcon';

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export const ToolPageLayout: React.FC<ToolPageLayoutProps> = ({ tool, children }) => {
  const category = getCategoryById(tool.category);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'All Tools', path: '/all-tools' },
      { name: category.shortName, path: `/all-tools?category=${category.id}` },
      { name: tool.name, path: tool.path },
    ],
    [category.id, category.shortName, tool.name, tool.path]
  );

  useSEO({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: tool.path,
    breadcrumbs,
    faqs: tool.faqs,
    isToolPage: true,
    toolName: tool.name,
  });

  const relatedTools = useMemo(
    () =>
      tool.relatedSlugs
        .map((slug) => AUDIO_TOOLS.find((t) => t.slug === slug))
        .filter((t): t is ToolDefinition => Boolean(t)),
    [tool.relatedSlugs]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* 1. Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link to="/all-tools" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors">
          All Tools
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link
          to={`/all-tools?category=${category.id}`}
          className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
        >
          {category.shortName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">{tool.name}</span>
      </nav>

      {/* 2 & 3. Tool Header: Title & Unique Description */}
      <section className="space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-white flex items-center justify-center shadow-lg shadow-[#7C3AED]/20 shrink-0">
            <ToolIcon name={tool.icon} className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#7C3AED] dark:text-[#22D3EE]">
              {category.name} · RajAudioBox
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC] text-balance">
              {tool.name}
            </h1>
          </div>
        </div>
        <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-[#A5B4CC] max-w-3xl">
          {tool.longDescription}
        </p>
      </section>

      {/* 4–9. Main Interactive Tool Workspace */}
      <section
        aria-label={`${tool.name} Workspace`}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-5 sm:p-7 lg:p-8 shadow-sm space-y-6"
      >
        {children}
      </section>

      {/* 15. Privacy & Processing Transparency Notice */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#11182B] px-5 py-4 flex items-start gap-3.5">
        {tool.processingMode === 'local' ? (
          <Lock className="w-5 h-5 text-[#22D3EE] shrink-0 mt-0.5" />
        ) : (
          <Server className="w-5 h-5 text-[#7C3AED] dark:text-[#22D3EE] shrink-0 mt-0.5" />
        )}
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
            {tool.processingMode === 'local'
              ? 'Local Browser Privacy Notice'
              : 'Server API Processing Disclosure'}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
            {tool.privacyNotice}
          </p>
        </div>
      </section>

      {/* 10, 11, 12. How to Use, Practical Example, Features & Benefits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-7 space-y-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            How to Use {tool.name}
          </h2>
          <ol className="space-y-3.5">
            {tool.howToUse.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3.5 text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
                <span className="w-6 h-6 rounded-md bg-[#7C3AED]/10 dark:bg-[#7C3AED]/25 text-[#7C3AED] dark:text-[#22D3EE] font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
              Practical Example: {tool.practicalExample.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
              <strong className="text-slate-800 dark:text-[#F8FAFC]">Scenario: </strong>
              {tool.practicalExample.scenario}
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
              <strong className="text-slate-800 dark:text-[#F8FAFC]">Outcome: </strong>
              {tool.practicalExample.result}
            </p>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-6 sm:p-7 space-y-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            Features &amp; Benefits
          </h2>
          <ul className="space-y-3">
            {tool.features.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC]">
                <Check className="w-4 h-4 text-[#22D3EE] shrink-0 mt-1" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 13. FAQs */}
      <section className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] overflow-hidden">
          {tool.faqs.map((faq, idx) => {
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

      {/* 14. Related Audio Tools */}
      {relatedTools.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              Related Audio Tools
            </h2>
            <Link
              to="/all-tools"
              className="text-sm font-semibold text-[#7C3AED] dark:text-[#22D3EE] hover:underline"
            >
              View All 18 Tools
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
