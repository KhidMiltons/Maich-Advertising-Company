import { useCallback, useEffect, useState } from 'react';
import { INITIAL_CAMPAIGNS, INITIAL_SCREENS, INITIAL_TICKETS } from '../data/seedData';
import type {
  Campaign,
  CampaignStatus,
  LedScreen,
  ScreenStatus,
  ServiceTicket,
  TicketStatus,
} from '../types/domain';
import { generateReferenceCode } from '../utils/pricing';

const STORAGE_KEYS = {
  screens: 'hadash_vision_screens_v1',
  campaigns: 'hadash_vision_campaigns_v1',
  tickets: 'hadash_vision_tickets_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function useHadashStore() {
  const [screens, setScreens] = useState<LedScreen[]>(() =>
    readStorage(STORAGE_KEYS.screens, INITIAL_SCREENS),
  );
  const [campaigns, setCampaigns] = useState<Campaign[]>(() =>
    readStorage(STORAGE_KEYS.campaigns, INITIAL_CAMPAIGNS),
  );
  const [tickets, setTickets] = useState<ServiceTicket[]>(() =>
    readStorage(STORAGE_KEYS.tickets, INITIAL_TICKETS),
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.screens, screens);
  }, [screens]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.campaigns, campaigns);
  }, [campaigns]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.tickets, tickets);
  }, [tickets]);

  const addCampaign = useCallback(
    (
      payload: Omit<Campaign, 'id' | 'referenceCode' | 'createdAt' | 'playsLogged' | 'status'>,
      initialStatus: CampaignStatus = 'Pending',
    ): Campaign => {
      const created: Campaign = {
        ...payload,
        id: `cmp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceCode: generateReferenceCode('HV', campaigns.length),
        status: initialStatus,
        playsLogged: 0,
        createdAt: new Date().toISOString(),
      };
      setCampaigns((prev) => [created, ...prev]);
      return created;
    },
    [campaigns.length],
  );

  const updateCampaignStatus = useCallback((campaignId: string, status: CampaignStatus) => {
    setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? { ...c, status } : c)));
  }, []);

  const logCampaignPlays = useCallback((campaignId: string, increment = 120) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId ? { ...c, playsLogged: c.playsLogged + increment } : c,
      ),
    );
  }, []);

  const deleteCampaign = useCallback((campaignId: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== campaignId));
  }, []);

  const addScreen = useCallback(
    (
      payload: Omit<LedScreen, 'id' | 'code' | 'installedAt' | 'brightnessLevelPct' | 'refreshRateHz'>,
    ): LedScreen => {
      const nextNum = String(screens.length + 1).padStart(2, '0');
      const districtCode = payload.district.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'NRB';
      const created: LedScreen = {
        ...payload,
        id: `scr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        code: `HV-${districtCode}-${nextNum}`,
        brightnessLevelPct: 85,
        refreshRateHz: 3840,
        installedAt: new Date().toISOString().slice(0, 10),
      };
      setScreens((prev) => [...prev, created]);
      return created;
    },
    [screens.length],
  );

  const updateScreenStatus = useCallback((screenId: string, status: ScreenStatus) => {
    setScreens((prev) => prev.map((s) => (s.id === screenId ? { ...s, status } : s)));
  }, []);

  const updateScreenBrightness = useCallback((screenId: string, brightnessLevelPct: number) => {
    const clamped = Math.max(20, Math.min(100, Math.round(brightnessLevelPct)));
    setScreens((prev) =>
      prev.map((s) => (s.id === screenId ? { ...s, brightnessLevelPct: clamped } : s)),
    );
  }, []);

  const deleteScreen = useCallback((screenId: string) => {
    setScreens((prev) => prev.filter((s) => s.id !== screenId));
  }, []);

  const addTicket = useCallback(
    (payload: Omit<ServiceTicket, 'id' | 'referenceCode' | 'status' | 'createdAt'>): ServiceTicket => {
      const created: ServiceTicket = {
        ...payload,
        id: `tkt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceCode: generateReferenceCode('SR', tickets.length),
        status: 'Open',
        createdAt: new Date().toISOString(),
      };
      setTickets((prev) => [created, ...prev]);
      return created;
    },
    [tickets.length],
  );

  const updateTicketStatus = useCallback((ticketId: string, status: TicketStatus) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
  }, []);

  const resetDemoData = useCallback(() => {
    setScreens(INITIAL_SCREENS);
    setCampaigns(INITIAL_CAMPAIGNS);
    setTickets(INITIAL_TICKETS);
  }, []);

  return {
    screens,
    campaigns,
    tickets,
    addCampaign,
    updateCampaignStatus,
    logCampaignPlays,
    deleteCampaign,
    addScreen,
    updateScreenStatus,
    updateScreenBrightness,
    deleteScreen,
    addTicket,
    updateTicketStatus,
    resetDemoData,
  };
}
