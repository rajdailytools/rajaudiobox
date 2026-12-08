import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { getCategoryById, searchTools } from '../data/tools';
import { ToolIcon } from './ToolIcon';

interface SearchBarProps {
  variant?: 'hero' | 'modal';
  placeholder?: string;
  onSelect?: () => void;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  variant = 'hero',
  placeholder = 'Search 18 audio tools (e.g., cut MP3, boost volume, convert WAV, record voice)...',
  onSelect,
  autoFocus = false,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(variant === 'modal');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const matches = searchTools(query);
  const displayResults = query.trim() ? matches.slice(0, 7) : matches.slice(0, 5);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (variant === 'modal') return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [variant]);

  const openPath = (path: string) => {
    setIsOpen(false);
    setQuery('');
    onSelect?.();
    navigate(path);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (displayResults.length > 0 && activeIndex >= 0 && displayResults[activeIndex]) {
      openPath(displayResults[activeIndex].path);
    } else if (query.trim()) {
      openPath(`/all-tools?q=${encodeURIComponent(query.trim())}`);
    } else {
      openPath('/all-tools');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (displayResults.length ? (prev + 1) % displayResults.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        displayResults.length ? (prev - 1 + displayResults.length) % displayResults.length : 0
      );
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      onSelect?.();
    }
  };

  const showDropdown = isOpen && (variant === 'modal' || query.trim().length > 0);

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" aria-label="Search RajAudioBox tools">
        <div
          className={`flex items-center rounded-xl border transition-all ${
            variant === 'hero'
              ? 'bg-white dark:bg-[#151E33] border-slate-200 dark:border-slate-700/70 shadow-lg shadow-slate-900/5 dark:shadow-black/30 focus-within:border-[#7C3AED] dark:focus-within:border-[#22D3EE] p-1.5 pl-4'
              : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-slate-700/80 focus-within:border-[#7C3AED] dark:focus-within:border-[#22D3EE] px-4 py-2.5'
          }`}
        >
          <Search className="w-5 h-5 text-slate-400 dark:text-[#A5B4CC] shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Search audio tools"
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#A5B4CC]/75 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {variant === 'hero' && (
            <button
              type="submit"
              className="ml-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:from-[#6D28D9] hover:to-[#1D4ED8] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          )}
        </div>
      </form>

      {showDropdown && (
        <div
          className={`${
            variant === 'hero'
              ? 'absolute left-0 right-0 top-full mt-2 z-40 shadow-2xl shadow-black/20'
              : 'mt-3'
          } rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#151E33] overflow-hidden`}
        >
          <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-[#A5B4CC]">
            <span>
              {query.trim()
                ? `${matches.length} matching ${matches.length === 1 ? 'tool' : 'tools'}`
                : 'Popular audio tools'}
            </span>
            {query.trim() && matches.length > 0 && (
              <button
                type="button"
                onClick={() => openPath(`/all-tools?q=${encodeURIComponent(query.trim())}`)}
                className="font-medium text-[#7C3AED] dark:text-[#22D3EE] hover:underline cursor-pointer"
              >
                View all results
              </button>
            )}
          </div>

          {displayResults.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                No audio tools found for "{query}"
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#A5B4CC]">
                Try searching by task like "cut", "mp3", "normalize", "pitch", "record", or "waveform".
              </p>
              <button
                type="button"
                onClick={() => openPath('/all-tools')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE] hover:underline cursor-pointer"
              >
                Browse all 18 audio tools
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <ul role="listbox" className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-80 overflow-y-auto">
              {displayResults.map((tool, idx) => {
                const cat = getCategoryById(tool.category);
                const isActive = idx === activeIndex;
                return (
                  <li key={tool.slug} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => openPath(tool.path)}
                      className={`w-full text-left px-4 py-3 flex items-center gap-3.5 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-slate-50 dark:bg-[#1B2640]'
                          : 'hover:bg-slate-50 dark:hover:bg-[#1B2640]'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#22D3EE] flex items-center justify-center shrink-0">
                        <ToolIcon name={tool.icon} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                            {tool.name}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-[#A5B4CC]/70 shrink-0">
                            · {cat.shortName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#A5B4CC] truncate mt-0.5">
                          {tool.shortDescription}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 dark:text-[#A5B4CC] shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
