import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { ToolCard } from '../components/ToolCard';
import { AUDIO_TOOLS, searchTools, TOOL_CATEGORIES, ToolCategoryId } from '../data/tools';
import { useSEO } from '../hooks/useSEO';

export const AllToolsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategory = searchParams.get('category') || 'all';
  const query = searchParams.get('q') || '';

  const validCategory: ToolCategoryId | 'all' = TOOL_CATEGORIES.some((c) => c.id === rawCategory)
    ? (rawCategory as ToolCategoryId)
    : 'all';

  const filteredTools = useMemo(
    () => searchTools(query, validCategory),
    [query, validCategory]
  );

  const activeCategoryObj = TOOL_CATEGORIES.find((c) => c.id === validCategory);

  useSEO({
    title: activeCategoryObj
      ? `${activeCategoryObj.name} – RajAudioBox`
      : 'All 18 Free Online Audio Tools – RajAudioBox',
    description:
      activeCategoryObj?.description ||
      'Browse all 18 free online audio editing, conversion, recording, enhancement, analysis, and transcription tools on RajAudioBox.',
    path: '/all-tools',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'All Tools', path: '/all-tools' },
    ],
  });

  const updateParams = (nextCategory: ToolCategoryId | 'all', nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextCategory !== 'all') params.set('category', nextCategory);
    if (nextQuery.trim()) params.set('q', nextQuery);
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-[#A5B4CC]">
        <Link to="/" className="hover:text-[#7C3AED] dark:hover:text-[#22D3EE]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">All Audio Tools</span>
      </nav>

      {/* Header */}
      <div className="space-y-3 max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          {activeCategoryObj ? activeCategoryObj.name : 'All 18 Online Audio Tools'}
        </h1>
        <p className="text-base text-slate-600 dark:text-[#A5B4CC]">
          {activeCategoryObj
            ? activeCategoryObj.description
            : 'Every audio editing, conversion, enhancement, recording, analysis, and transcription tool in the RajAudioBox suite.'}
        </p>
      </div>

      {/* Search + Category Filter Toolbar */}
      <div className="space-y-4">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-slate-400 dark:text-[#A5B4CC] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => updateParams(validCategory, e.target.value)}
            placeholder="Filter by tool name, keyword, or format (e.g., MP3, pitch, trim)..."
            aria-label="Filter audio tools"
            className="w-full h-11 pl-11 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151E33] text-sm text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:border-[#7C3AED] dark:focus:border-[#22D3EE]"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateParams(validCategory, '')}
              aria-label="Clear filter query"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter tools by category">
          <button
            type="button"
            role="tab"
            aria-selected={validCategory === 'all'}
            onClick={() => updateParams('all', query)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              validCategory === 'all'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Tools ({AUDIO_TOOLS.length})
          </button>

          {TOOL_CATEGORIES.map((cat) => {
            const count = AUDIO_TOOLS.filter((t) => t.category === cat.id).length;
            const active = validCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateParams(cat.id, query)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
                    : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat.shortName} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#A5B4CC]">
        Showing {filteredTools.length} of {AUDIO_TOOLS.length} audio tools
      </p>

      {/* Grid or Empty State */}
      {filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151E33] p-12 text-center space-y-3">
          <p className="text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
            No matching audio tools found
          </p>
          <p className="text-sm text-slate-600 dark:text-[#A5B4CC] max-w-md mx-auto">
            We couldn’t find any tool matching "{query}" in this category. Try another keyword or
            reset your filters.
          </p>
          <button
            type="button"
            onClick={() => updateParams('all', '')}
            className="mt-2 inline-flex items-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white text-sm font-semibold cursor-pointer"
          >
            Show All 18 Tools
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
};
