import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/domain';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  activeView: AppView;
  onNavigateView: (view: AppView) => void;
  onJumpToSection: (sectionId: string) => void;
  onBookClick: () => void;
}

const NAV_ITEMS = [
  { id: 'screens', label: 'Screens' },
  { id: 'services', label: 'Services' },
  { id: 'campaigns', label: 'Installations' },
  { id: 'contact', label: 'Contact' },
] as const;

export function Header({
  activeView,
  onNavigateView,
  onJumpToSection,
  onBookClick,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    if (id === 'console') {
      onNavigateView('console');
      return;
    }
    if (activeView !== 'site') {
      onNavigateView('site');
      window.setTimeout(() => onJumpToSection(id), 80);
      return;
    }
    onJumpToSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6EC] bg-white/95 backdrop-blur-sm">
      <div className="border-b border-[#E2E6EC] bg-[#F6F7F9] px-4 py-2 text-center text-[11px] font-medium tracking-wide text-slate-600 sm:text-xs">
        Preview website · Online enquiries will be enabled after secure backend setup
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigateView('site');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left font-display text-lg font-bold tracking-tight text-[#0B1018] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2"
        >
          <BrandMark className="h-6 w-6 shrink-0" />
          <span>Hadash Vision</span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isConsoleActive = item.id === 'console' && activeView === 'console';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 ${
                  isConsoleActive
                    ? 'text-[#0369A1]'
                    : 'text-slate-600 hover:text-[#0B1018]'
                }`}
              >
                {item.label}
                {isConsoleActive && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#0284C7]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onBookClick();
            }}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-[#0B1018] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 sm:inline-flex"
          >
            Get a Campaign Quote
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#0B1018] hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E6EC] bg-white px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="flex h-11 w-full items-center rounded-md px-3 text-left text-base font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0B1018]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBookClick();
              }}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-md bg-[#0B1018] px-4 text-sm font-medium text-white hover:bg-[#1E293B]"
            >
              Get a Campaign Quote
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
