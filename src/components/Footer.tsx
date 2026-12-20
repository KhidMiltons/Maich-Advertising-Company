import { COMPANY_INFO } from '../data/seedData';
import type { AppView } from '../types/domain';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigateView: (view: AppView) => void;
  onJumpToSection: (sectionId: string) => void;
}

export function Footer({ onNavigateView, onJumpToSection }: FooterProps) {
  const handleLink = (sectionId: string) => {
    onNavigateView('site');
    window.setTimeout(() => onJumpToSection(sectionId), 60);
  };

  return (
    <footer className="bg-[#0B1018] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#232D3D] pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 font-display text-lg font-bold text-white">
              <BrandMark className="h-6 w-6" />
              <span>{COMPANY_INFO.legalName}</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              {COMPANY_INFO.tagline} Digital out-of-home advertising and LED display solutions, including
              campaign planning, screen supply, installation coordination and
              technical support.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Navigation</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => handleLink('screens')}
                  className="text-slate-400 hover:text-white"
                >
                  LED Screen Network
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink('services')}
                  className="text-slate-400 hover:text-white"
                >
                  Services & Supply
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink('campaigns')}
                  className="text-slate-400 hover:text-white"
                >
                  Projects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLink('contact')}
                  className="text-slate-400 hover:text-white"
                >
                  Contact
                </button>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateView('console')}
                  className="text-sky-400 hover:text-white"
                >
                  Staff Access
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Nairobi Office</h3>
            <address className="mt-3 space-y-1.5 text-sm not-italic text-slate-400">
              <p>{COMPANY_INFO.buildingAddress}</p>
              <p>{COMPANY_INFO.streetAddress}</p>
              <p>{COMPANY_INFO.postalAddress}</p>
              <div className="flex flex-col gap-1 pt-1 font-mono text-xs text-slate-300 tabular-nums">
                <a href="tel:+254718264262" className="w-fit hover:text-white hover:underline">
                  +254 718 264 262
                </a>
                <a href="tel:+254793583350" className="w-fit hover:text-white hover:underline">
                  +254 793 583 350
                </a>
              </div>
              <p>
                <a
                  href="https://wa.me/254718264262?text=Hello%20Hadash%20Vision%2C%20I%20would%20like%20to%20make%20an%20enquiry."
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-400 hover:underline"
                >
                  WhatsApp our team
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="text-sky-400 hover:underline"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights reserved.
          </p>
          <p className="font-mono tabular-nums">
            Business Reg. {COMPANY_INFO.registrationNo} · {COMPANY_INFO.city}
          </p>
        </div>
      </div>
    </footer>
  );
}
