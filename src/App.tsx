import { useState } from 'react';
import { BookingContactSection } from './components/BookingContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ScreenCatalog } from './components/ScreenCatalog';
import { ScreenSpecModal } from './components/ScreenSpecModal';
import { ServicesAndProof } from './components/ServicesAndProof';
import { StaffAccess } from './components/StaffAccess';
import { useHadashStore } from './hooks/useHadashStore';
import type { AppView, LedScreen } from './types/domain';

export default function App() {
  const store = useHadashStore();

  const [activeView, setActiveView] = useState<AppView>(() => new URLSearchParams(window.location.search).get('view') === 'staff' ? 'console' : 'site');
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
    setPreselectedScreenId(screenId);
    if (activeView !== 'site') {
      setActiveView('site');
      window.setTimeout(() => jumpToSection('contact'), 90);
      return;
    }
    jumpToSection('contact');
  };

  const handleRequestService = (serviceTitle: string) => {
    setPreselectedScreenId(undefined);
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



  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col bg-[#F6F7F9] text-[#0B1018]">
      <a href="#main-content" className="sr-only z-50 rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#0B1018] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-[#0284C7]">
        Skip to main content
      </a>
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
        <main id="main-content" className="min-w-0 flex-1">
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
          />
        </main>
      ) : (
        <StaffAccess onBackToSite={() => {
          setActiveView('site');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} />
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
