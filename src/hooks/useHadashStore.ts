import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type {
  Campaign,
  CampaignStatus,
  LedScreen,
  ScreenStatus,
  ServiceTicket,
  TicketStatus,
} from '../types/domain';
import { generateReferenceCode } from '../utils/pricing';

function mapScreen(row: Record<string, unknown>): LedScreen {
  return {
    id: String(row.id), code: String(row.code ?? ''), name: String(row.name ?? ''),
    corridor: String(row.corridor ?? ''), district: String(row.district ?? ''),
    category: row.category as LedScreen['category'], status: row.status as LedScreen['status'],
    pixelPitch: String(row.pixel_pitch ?? ''), dimensionsMeters: String(row.dimensions_meters ?? ''),
    resolutionPx: String(row.resolution_px ?? ''), brightnessNits: Number(row.brightness_nits ?? 0),
    brightnessLevelPct: 85, refreshRateHz: 3840,
    dailyImpressions: Number(row.daily_impressions ?? 0), weeklyRateKes: Number(row.weekly_rate_kes ?? 0),
    spotDurationSec: Number(row.spot_duration_sec ?? 15), maxSlots: Number(row.max_slots ?? 1),
    operatingHours: String(row.operating_hours ?? ''), facingDirection: String(row.facing_direction ?? ''),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    imageAlt: String(row.image_alt ?? row.name ?? 'LED screen'),
    specNotes: String(row.spec_notes ?? ''), installedAt: row.installed_at ? String(row.installed_at) : '',
  };
}

export function useHadashStore() {
  const [screens, setScreens] = useState<LedScreen[]>([]);
  // Enquiry records stay in memory only until the secure backend is connected.
  // Do not persist visitor contact details in public-browser localStorage.
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);

  useEffect(() => {
    let active = true;
    if (!supabase) return;
    void supabase.from('screens')
      .select('id, code, name, corridor, district, category, status, pixel_pitch, dimensions_meters, resolution_px, brightness_nits, daily_impressions, weekly_rate_kes, spot_duration_sec, max_slots, operating_hours, facing_direction, image_url, image_alt, spec_notes, installed_at')
      .eq('status', 'Active').order('name')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) { console.error('Unable to load public screen inventory:', error.message); return; }
        setScreens((data ?? []).map((row) => mapScreen(row as Record<string, unknown>)));
      });
    return () => { active = false; };
  }, []);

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
    setScreens([]);
    setCampaigns([]);
    setTickets([]);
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
