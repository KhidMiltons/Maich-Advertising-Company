import { useState } from 'react';
import { BookingContactSection } from './components/BookingContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ScreenCatalog } from './components/ScreenCatalog';
import { ScreenSpecModal } from './components/ScreenSpecModal';
import { ServicesAndProof } from './components/ServicesAndProof';
import { useHadashStore } from './hooks/useHadashStore';
import type { AppView, ConsoleTab, LedScreen } from './types/domain';

export default function App() {
  const store = useHadashStore();

  const [activeView, setActiveView] = useState<AppView>('site');
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('overview');
  const [inspectedScreen, setInspectedScreen] = useState<LedScreen | null>(null);
  const [preselectedScreenId, setPreselectedScreenId] = useState<string | undefined>(undefined);
  const [preselectedMode, setPreselectedMode] = useState<'campaign' | 'service' | undefined>(
    undefined,
  );
  const [preselectedServiceTitle, setPreselectedServiceTitle] = useState<string | undefined>(
    undefined,
  );

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookClick = (screenId?: string) => {
    setPreselectedMode(store.screens.length > 0 ? 'campaign' : 'service');
    setPreselectedServiceTitle(store.screens.length > 0 ? undefined : 'Outdoor Ad Campaign');
    if (screenId) {
      setPreselectedScreenId(screenId);
    }
    if (activeView !== 'site') {
      setActiveView('site');
      window.setTimeout(() => jumpToSection('contact'), 90);
      return;
    }
    jumpToSection('contact');
  };

  const handleRequestService = (serviceTitle: string) => {
    setPreselectedServiceTitle(serviceTitle);
    setPreselectedMode(
      serviceTitle.toLowerCase().includes('ad management') && store.screens.length > 0
        ? 'campaign'
        : 'service',
    );
    if (activeView !== 'site') {
      setActiveView('site');
      window.setTimeout(() => jumpToSection('contact'), 90);
      return;
    }
    jumpToSection('contact');
  };

  const handleOpenConsoleTab = (tab: ConsoleTab) => {
    setConsoleTab(tab);
    setActiveView('console');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col bg-[#F6F7F9] text-[#0B1018]">
      <Header
        activeView={activeView}
        onNavigateView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={jumpToSection}
        onBookClick={() => handleBookClick()}
      />

      {activeView === 'site' ? (
        <main className="min-w-0 flex-1">
          <HeroSection
            onBookClick={() => handleBookClick()}
            onBrowseScreens={() => jumpToSection('screens')}
          />

          <ScreenCatalog
            screens={store.screens}
            campaigns={store.campaigns}
            onInspectScreen={setInspectedScreen}
            onBookScreen={(id) => handleBookClick(id)}
          />

          <ServicesAndProof onRequestService={handleRequestService} />

          <BookingContactSection
            screens={store.screens}
            campaigns={store.campaigns}
            preselectedScreenId={preselectedScreenId}
            preselectedMode={preselectedMode}
            preselectedServiceTitle={preselectedServiceTitle}
            onSubmitBooking={(payload) => store.addCampaign(payload, 'Pending')}
            onSubmitTicket={store.addTicket}
            onOpenConsoleTab={(tab) => handleOpenConsoleTab(tab)}
          />
        </main>
      ) : (
        <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#F6F7F9] px-5 py-16">
          <section className="w-full max-w-xl rounded-xl border border-[#E2E6EC] bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-2xl" aria-hidden="true">🔐</div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#0369A1]">Hadash Vision · Secure Access</p>
            <h1 className="mt-3 font-display text-2xl font-bold text-[#0B1018] sm:text-3xl">Operations console is being secured</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
              The internal dashboard is temporarily unavailable while account authentication and database permissions are being connected. No operational records are exposed from this page.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveView('site');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mt-7 inline-flex h-11 items-center justify-center rounded-md bg-[#0369A1] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#075985]"
            >
              Return to website
            </button>
          </section>
        </main>
      )}

      {activeView === 'site' && (
        <Footer
          onNavigateView={(view) => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onJumpToSection={jumpToSection}
        />
      )}

      <ScreenSpecModal
        screen={inspectedScreen}
        campaigns={store.campaigns}
        onClose={() => setInspectedScreen(null)}
        onBookScreen={(id) => handleBookClick(id)}
      />
    </div>
  );
}
