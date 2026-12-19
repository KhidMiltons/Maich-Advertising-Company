import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Search, Wrench } from 'lucide-react';
import type { Campaign, LedScreen, ScreenCategory } from '../types/domain';
import { formatCompactNumber, formatKes, getAvailableSlots } from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface ScreenCatalogProps {
  screens: LedScreen[];
  campaigns: Campaign[];
  onInspectScreen: (screen: LedScreen) => void;
  onBookScreen: (screenId: string) => void;
}

const CATEGORIES: Array<'All' | ScreenCategory> = [
  'All',
  'Outdoor Billboard',
  'Urban Facade',
  'Indoor Stage',
  'Retail & Corner',
];

function StatusIndicator({ status }: { status: LedScreen['status'] }) {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Active
      </span>
    );
  }
  if (status === 'Scheduled') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0369A1]">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Scheduled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
      <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
      Maintenance
    </span>
  );
}

export function ScreenCatalog({
  screens,
  campaigns,
  onInspectScreen,
  onBookScreen,
}: ScreenCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ScreenCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredScreens = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return screens.filter((screen) => {
      const matchesCategory =
        selectedCategory === 'All' || screen.category === selectedCategory;
      const matchesQuery =
        !q ||
        screen.name.toLowerCase().includes(q) ||
        screen.corridor.toLowerCase().includes(q) ||
        screen.district.toLowerCase().includes(q) ||
        screen.pixelPitch.toLowerCase().includes(q) ||
        screen.code.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [screens, selectedCategory, searchQuery]);

  return (
    <section id="screens" className="scroll-mt-16 border-b border-[#E2E6EC] bg-[#F6F7F9] py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="balance-text font-display text-3xl font-bold tracking-tight text-[#0B1018] sm:text-4xl">
              LED screen availability
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Verified screen locations, specifications, available airtime and rates will be published here as each listing is confirmed.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="screen-search" className="sr-only">
              Search LED screens by location or pitch
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="screen-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search corridor, district, pitch..."
              className="h-10 w-full rounded-md border border-[#E2E6EC] bg-white pl-9 pr-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
            />
          </div>
        </div>

        {/* Interactive segmented filter bar */}
        <div
          role="tablist"
          aria-label="Filter screens by format"
          className="mt-8 flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg bg-[#E9EDF2] p-1"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                  active
                    ? 'bg-white text-[#0B1018] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1018]'
                }`}
              >
                {category === 'All' ? 'All Screens' : category}
              </button>
            );
          })}
        </div>

        {filteredScreens.length === 0 ? (
          <div className="mt-8 rounded-lg border border-[#E2E6EC] bg-white p-12 text-center">
            <p className="font-display text-lg font-semibold text-[#0B1018]">
              {screens.length === 0 ? 'Screen inventory is being updated.' : 'No screens match your filter.'}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {screens.length === 0
                ? 'Our team is preparing verified screen locations, specifications, availability and rates. Contact us for a tailored proposal in the meantime.'
                : 'Try clearing your search term or selecting All Screens to view every location.'}
            </p>
            {screens.length === 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a
                  href={`mailto:info@hadashvision.co.ke?subject=${encodeURIComponent('LED screen availability enquiry')}`}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-[#0369A1] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#075985]"
                >
                  Ask about availability
                </a>
                <a
                  href="https://wa.me/254718264262?text=Hello%20Hadash%20Vision%2C%20please%20share%20your%20current%20LED%20screen%20availability."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-md border border-[#D5E3EA] px-4 text-sm font-semibold text-[#0369A1] transition-colors hover:bg-sky-50"
                >
                  WhatsApp the team
                </a>
              </div>
            )}
            {screens.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-[#E2E6EC] bg-white px-4 text-sm font-medium text-[#0B1018] hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredScreens.map((screen) => {
              const availableSlots = getAvailableSlots(screen, campaigns);
              const utilizationPct = Math.round(
                ((screen.maxSlots - availableSlots) / screen.maxSlots) * 100,
              );

              return (
                <article
                  key={screen.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#E2E6EC] bg-white transition-colors hover:border-slate-300"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E1522]">
                    <SafeImage
                      src={screen.imageUrl}
                      alt={screen.imageAlt}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={screen.name}
                      fallbackSubtitle={`${screen.pixelPitch} · ${screen.district}`}
                      fallbackDimensions={`${screen.dimensionsMeters} · ${screen.resolutionPx}`}
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">
                        {screen.district} · {screen.pixelPitch}
                      </span>
                      <StatusIndicator status={screen.status} />
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#0B1018]">
                      {screen.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-600">
                      {screen.dimensionsMeters} · {screen.spotDurationSec}s spot ·{' '}
                      <span className="font-mono tabular-nums">
                        {formatCompactNumber(screen.dailyImpressions)}
                      </span>{' '}
                      daily views
                    </p>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span className="tabular-nums">
                          {availableSlots} of {screen.maxSlots} slots open
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {utilizationPct}% booked
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0284C7] transition-transform duration-300"
                          style={{ width: `${utilizationPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#E2E6EC] pt-4 mt-5">
                      <div>
                        <p className="text-xs text-slate-500">Weekly slot rate</p>
                        <p className="font-mono text-base font-semibold text-[#0B1018] tabular-nums">
                          {formatKes(screen.weeklyRateKes)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectScreen(screen)}
                          className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#E2E6EC] px-3 text-xs font-semibold text-[#0B1018] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                        >
                          Specs
                        </button>
                        <button
                          type="button"
                          disabled={availableSlots === 0}
                          onClick={() => onBookScreen(screen.id)}
                          className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-[#0B1018] px-3.5 text-xs font-semibold text-white hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                        >
                          {availableSlots === 0 ? 'Full' : 'Book'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
