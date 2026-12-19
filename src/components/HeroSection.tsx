import { ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/seedData';
import type { Campaign, LedScreen } from '../types/domain';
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
              alt="LED digital advertising display"
              className="h-full w-full object-cover"
              fallbackTitle="LED Advertising Displays"
              fallbackSubtitle="Hadash Vision Technologies Ltd"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1018]/90 via-[#0B1018]/50 to-transparent p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-semibold text-white">
                    Digital LED advertising solutions
                  </p>
                  <p className="mt-0.5 text-xs text-slate-200">
                    Outdoor campaigns · Indoor displays · Technical support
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

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E2E6EC] pt-8 sm:grid-cols-4">
          {[
            'Outdoor LED advertising',
            'Campaign planning & scheduling',
            'LED supply & installation',
            'Maintenance & technical support',
          ].map((service) => (
            <div key={service} className="border-l-2 border-[#E5B32E] pl-3">
              <p className="text-sm font-semibold leading-snug text-[#0B1018]">{service}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
