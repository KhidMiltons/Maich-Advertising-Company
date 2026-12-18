import { useState } from 'react';
import { BookingContactSection } from './components/BookingContactSection';
import { ConsoleView } from './components/ConsoleView';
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
    setPreselectedMode('campaign');
    setPreselectedServiceTitle(undefined);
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
    setPreselectedMode(serviceTitle.toLowerCase().includes('ad management') ? 'campaign' : 'service');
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
            screens={store.screens}
            campaigns={store.campaigns}
            onBookClick={() => handleBookClick()}
            onOpenConsole={() => handleOpenConsoleTab('overview')}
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
        <ConsoleView
          activeTab={consoleTab}
          onChangeTab={setConsoleTab}
          onBackToSite={() => {
            setActiveView('site');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          screens={store.screens}
          campaigns={store.campaigns}
          tickets={store.tickets}
          onAddCampaign={store.addCampaign}
          onUpdateCampaignStatus={store.updateCampaignStatus}
          onLogPlays={store.logCampaignPlays}
          onDeleteCampaign={store.deleteCampaign}
          onAddScreen={store.addScreen}
          onUpdateScreenStatus={store.updateScreenStatus}
          onUpdateScreenBrightness={store.updateScreenBrightness}
          onUpdateTicketStatus={store.updateTicketStatus}
          onResetDemoData={store.resetDemoData}
        />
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
