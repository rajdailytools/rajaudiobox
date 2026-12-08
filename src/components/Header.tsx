import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { Logo } from './Logo';
import { SearchBar } from './SearchBar';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'All Tools', to: '/all-tools' },
  { label: 'Audio Editing', to: '/all-tools?category=editing' },
  { label: 'Audio Conversion', to: '/all-tools?category=conversion' },
  { label: 'Recording Tools', to: '/all-tools?category=recording' },
  { label: 'Audio Enhancement', to: '/all-tools?category=enhancement' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActiveLink = (to: string) => {
    const fullCurrent = `${location.pathname}${location.search}`;
    if (to === '/') return location.pathname === '/';
    if (to.includes('?')) return fullCurrent === to;
    return location.pathname === to && !location.search;
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-[#0B1020]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" aria-label="RajAudioBox Home" className="shrink-0">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-5">
            {NAV_LINKS.map((item) => {
              const active = isActiveLink(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#7C3AED] dark:text-[#22D3EE]'
                      : 'text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Search, Theme Toggle, Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search audio tools"
              className="inline-flex items-center gap-2 h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#151E33] text-slate-600 dark:text-[#A5B4CC] hover:text-slate-900 dark:hover:text-[#F8FAFC] hover:border-[#7C3AED]/50 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-medium whitespace-nowrap">Search</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#151E33] text-slate-700 dark:text-[#F8FAFC] hover:border-[#7C3AED]/50 flex items-center justify-center transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#22D3EE]" /> : <Moon className="w-4 h-4 text-[#7C3AED]" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="xl:hidden w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#151E33] text-slate-700 dark:text-[#F8FAFC] flex items-center justify-center transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182B]">
            <nav aria-label="Mobile navigation" className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {NAV_LINKS.map((item) => {
                const active = isActiveLink(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#22D3EE]'
                        : 'text-slate-700 dark:text-[#A5B4CC] hover:bg-slate-100 dark:hover:bg-[#151E33] hover:text-slate-900 dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Global tool search"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#11182B] p-4 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Find an Audio Tool
              </span>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SearchBar variant="modal" autoFocus onSelect={() => setSearchOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
};
