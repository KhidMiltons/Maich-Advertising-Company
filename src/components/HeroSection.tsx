import { ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/seedData';
import type { Campaign, LedScreen } from '../types/domain';
import { formatCompactNumber } from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  screens: LedScreen[];
  campaigns: Campaign[];
  onBookClick: () => void;
  onOpenConsole: () => void;
  onBrowseScreens: () => void;
}

export function HeroSection({
  screens,
  campaigns,
  onBookClick,
  onOpenConsole,
  onBrowseScreens,
}: HeroSectionProps) {
  const activeScreensCount = screens.filter((s) => s.status === 'Active').length;
  const totalDailyImpressions = screens.reduce((sum, s) => sum + s.dailyImpressions, 0);
  const monthlyImpressions = totalDailyImpressions * 30;
  const activeCampaignsCount = campaigns.filter(
    (c) => c.status === 'Active' || c.status === 'Scheduled',
  ).length;
  const totalPlaysLogged = campaigns.reduce((sum, c) => sum + c.playsLogged, 0);

  return (
    <section className="border-b border-[#E2E6EC] bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-8 lg:pb-16 lg:pt-14">
        {/* Asymmetric 12-column editorial split */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-sm font-medium text-[#0369A1]">
                {COMPANY_INFO.tagline}
              </p>

              <h1 className="balance-text mt-4 font-display text-[clamp(2.35rem,3.85vw,3.55rem)] font-bold leading-[1.07] tracking-tight text-[#0B1018]">
                A new light for outdoor LED advertising in Nairobi.
              </h1>

              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-slate-600 sm:text-lg">
                Hadash Vision Technologies Ltd runs digital out-of-home campaigns
                across managed LED billboards, and supplies, installs, and
                maintains indoor and outdoor LED display systems for businesses,
                venues, and brands across Kenya.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBookClick}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#0369A1] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2"
                >
                  <span>Book a Screen</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenConsole}
                  className="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#E2E6EC] bg-white px-5 text-sm font-semibold text-[#0B1018] transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2"
                >
                  Open Screen Console
                </button>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E2E6EC] pt-5 text-xs text-slate-500">
              <span>{COMPANY_INFO.buildingAddress}</span>
              <span aria-hidden="true">·</span>
              <span>{COMPANY_INFO.streetAddress}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Reg. {COMPANY_INFO.registrationNo}</span>
            </div>
          </div>

          {/* Dominant hero media carrier */}
          <div className="relative min-h-[340px] overflow-hidden rounded-lg bg-[#0B1018] lg:col-span-6 lg:min-h-[460px]">
            <SafeImage
              src="/assets/aistudio/WhatsApp_Image_2026-12-18_at_21.45.11__1__58714aea.jpeg"
              alt="Dual-format outdoor urban LED pylon illuminated at a busy commercial intersection"
              className="h-full w-full object-cover"
              fallbackTitle="Urban Dual-Format LED Pylon"
              fallbackSubtitle="Westlands Ring Road"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1018]/90 via-[#0B1018]/50 to-transparent p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-semibold text-white">
                    Westlands Ring Road Pylon
                  </p>
                  <p className="mt-0.5 text-xs text-slate-200">
                    P4.0 Outdoor · 6.0 × 12.0 m · Dual-format intersection display
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onBrowseScreens}
                  className="pointer-events-auto shrink-0 whitespace-nowrap text-xs font-semibold text-[#E5B32E] underline-offset-4 hover:underline"
                >
                  Explore all {screens.length} screens
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip directly below hero split */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E2E6EC] pt-8 sm:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1018] tabular-nums sm:text-3xl">
              {activeScreensCount} / {screens.length}
            </p>
            <p className="mt-1 text-sm text-slate-600">Managed LED screens live</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1018] tabular-nums sm:text-3xl">
              {formatCompactNumber(monthlyImpressions)}
            </p>
            <p className="mt-1 text-sm text-slate-600">Est. monthly impressions</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1018] tabular-nums sm:text-3xl">
              {activeCampaignsCount}
            </p>
            <p className="mt-1 text-sm text-slate-600">Active & scheduled campaigns</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0B1018] tabular-nums sm:text-3xl">
              {formatCompactNumber(totalPlaysLogged)}
            </p>
            <p className="mt-1 text-sm text-slate-600">Verified ad plays logged</p>
          </div>
        </div>
      </div>
    </section>
  );
}
