import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarRange,
  Download,
  LayoutDashboard,
  Monitor,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type {
  Campaign,
  CampaignStatus,
  ConsoleTab,
  LedScreen,
  ScreenCategory,
  ScreenStatus,
  ServiceTicket,
  TicketStatus,
} from '../types/domain';
import {
  buildCampaignsCsv,
  calculateCampaignPricing,
  formatCompactNumber,
  formatKes,
  getAvailableSlots,
  getScreenUtilizationPct,
} from '../utils/pricing';
import { validateBookingForm, validateNewScreen } from '../utils/validation';
import { BrandMark } from './BrandMark';
import { PlaylistPreviewModal } from './PlaylistPreviewModal';

interface ConsoleViewProps {
  activeTab: ConsoleTab;
  onChangeTab: (tab: ConsoleTab) => void;
  onBackToSite: () => void;
  screens: LedScreen[];
  campaigns: Campaign[];
  tickets: ServiceTicket[];
  onAddCampaign: (
    payload: Omit<Campaign, 'id' | 'referenceCode' | 'createdAt' | 'playsLogged' | 'status'>,
    initialStatus?: CampaignStatus,
  ) => Campaign;
  onUpdateCampaignStatus: (id: string, status: CampaignStatus) => void;
  onLogPlays: (id: string, increment?: number) => void;
  onDeleteCampaign: (id: string) => void;
  onAddScreen: (
    payload: Omit<LedScreen, 'id' | 'code' | 'installedAt' | 'brightnessLevelPct' | 'refreshRateHz'>,
  ) => LedScreen;
  onUpdateScreenStatus: (id: string, status: ScreenStatus) => void;
  onUpdateScreenBrightness: (id: string, pct: number) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
  onResetDemoData: () => void;
}

const SIDEBAR_ITEMS: Array<{ id: ConsoleTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'screens', label: 'Screen Fleet', icon: Monitor },
  { id: 'campaigns', label: 'Campaigns', icon: CalendarRange },
  { id: 'tickets', label: 'Service Queue', icon: Wrench },
];

const CAMPAIGN_STATUSES: Array<'All' | CampaignStatus> = [
  'All',
  'Active',
  'Scheduled',
  'Pending',
  'Completed',
  'Cancelled',
];

export function ConsoleView({
  activeTab,
  onChangeTab,
  onBackToSite,
  screens,
  campaigns,
  tickets,
  onAddCampaign,
  onUpdateCampaignStatus,
  onLogPlays,
  onDeleteCampaign,
  onAddScreen,
  onUpdateScreenStatus,
  onUpdateScreenBrightness,
  onUpdateTicketStatus,
  onResetDemoData,
}: ConsoleViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [campaignFilter, setCampaignFilter] = useState<'All' | CampaignStatus>('All');
  const [previewScreen, setPreviewScreen] = useState<LedScreen | null>(null);
  const [showAddScreen, setShowAddScreen] = useState(false);
  const [showAddCampaign, setShowAddCampaign] = useState(false);

  // Add Screen modal state
  const [scrName, setScrName] = useState('');
  const [scrCorridor, setScrCorridor] = useState('');
  const [scrDistrict, setScrDistrict] = useState('');
  const [scrCategory, setScrCategory] = useState<ScreenCategory>('Outdoor Billboard');
  const [scrPitch, setScrPitch] = useState('P5.0 Outdoor');
  const [scrDimensions, setScrDimensions] = useState('8.0 × 4.0 m');
  const [scrRate, setScrRate] = useState(75000);
  const [scrMaxSlots, setScrMaxSlots] = useState(10);
  const [scrImpressions, setScrImpressions] = useState(120000);
  const [scrErrors, setScrErrors] = useState<Record<string, string>>({});

  // Add Campaign modal state
  const [cmpClient, setCmpClient] = useState('');
  const [cmpContact, setCmpContact] = useState('');
  const [cmpEmail, setCmpEmail] = useState('');
  const [cmpPhone, setCmpPhone] = useState('');
  const [cmpBrand, setCmpBrand] = useState('');
  const [cmpHeadline, setCmpHeadline] = useState('');
  const [cmpScreenId, setCmpScreenId] = useState(screens[0]?.id ?? '');
  const [cmpSlots, setCmpSlots] = useState(1);
  const [cmpWeeks, setCmpWeeks] = useState(4);
  const [cmpStart, setCmpStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [cmpVat, setCmpVat] = useState(true);
  const [cmpErrors, setCmpErrors] = useState<Record<string, string>>({});

  const screenMap = useMemo(() => new Map(screens.map((s) => [s.id, s])), [screens]);

  // Dynamic KPIs
  const activeScreens = screens.filter((s) => s.status === 'Active').length;
  const activeCampaigns = campaigns.filter((c) => c.status === 'Active').length;
  const contractedValue = campaigns
    .filter((c) => c.status === 'Active' || c.status === 'Scheduled')
    .reduce((sum, c) => sum + c.totalKes, 0);
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchesStatus = campaignFilter === 'All' || c.status === campaignFilter;
      const screen = screenMap.get(c.screenId);
      const matchesQuery =
        !q ||
        c.clientName.toLowerCase().includes(q) ||
        c.brandTitle.toLowerCase().includes(q) ||
        c.referenceCode.toLowerCase().includes(q) ||
        (screen?.name.toLowerCase().includes(q) ?? false);
      return matchesStatus && matchesQuery;
    });
  }, [campaigns, campaignFilter, searchQuery, screenMap]);

  const handleExportCsv = () => {
    const csv = buildCampaignsCsv(campaigns, screens);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hadash-vision-campaigns-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateScreen = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateNewScreen({
      name: scrName,
      corridor: scrCorridor,
      district: scrDistrict,
      pixelPitch: scrPitch,
      dimensionsMeters: scrDimensions,
      weeklyRateKes: scrRate,
      maxSlots: scrMaxSlots,
      dailyImpressions: scrImpressions,
    });
    if (!check.valid) {
      setScrErrors(check.errors);
      return;
    }
    setScrErrors({});
    onAddScreen({
      name: scrName.trim(),
      corridor: scrCorridor.trim(),
      district: scrDistrict.trim(),
      category: scrCategory,
      status: 'Active',
      pixelPitch: scrPitch.trim(),
      dimensionsMeters: scrDimensions.trim(),
      resolutionPx: '1600 × 800 px',
      brightnessNits: 7200,
      dailyImpressions: scrImpressions,
      weeklyRateKes: scrRate,
      spotDurationSec: 15,
      maxSlots: scrMaxSlots,
      operatingHours: '06:00 – 23:00 EAT',
      facingDirection: 'Primary Commuter Flow',
      imageAlt: `Architectural blueprint for ${scrName.trim()} LED display`,
      specNotes: 'Newly provisioned managed screen registered via Hadash Vision Operations Console.',
    });
    setShowAddScreen(false);
    setScrName('');
    setScrCorridor('');
    setScrDistrict('');
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const targetScreen = screens.find((s) => s.id === cmpScreenId) ?? screens[0];
    if (!targetScreen) return;

    const available = getAvailableSlots(targetScreen, campaigns);
    const check = validateBookingForm(
      {
        clientName: cmpClient,
        contactPerson: cmpContact,
        email: cmpEmail,
        phone: cmpPhone,
        brandTitle: cmpBrand,
        creativeHeadline: cmpHeadline,
        screenId: targetScreen.id,
        slots: cmpSlots,
        durationWeeks: cmpWeeks,
        startDate: cmpStart,
      },
      available,
    );
    if (!check.valid) {
      setCmpErrors(check.errors);
      return;
    }

    setCmpErrors({});
    const pricing = calculateCampaignPricing({
      weeklyRateKes: targetScreen.weeklyRateKes,
      slots: cmpSlots,
      durationWeeks: cmpWeeks,
      includeVat: cmpVat,
      dailyScreenImpressions: targetScreen.dailyImpressions,
      maxSlots: targetScreen.maxSlots,
      spotDurationSec: targetScreen.spotDurationSec,
    });

    onAddCampaign(
      {
        clientName: cmpClient.trim(),
        contactPerson: cmpContact.trim(),
        email: cmpEmail.trim(),
        phone: cmpPhone.trim(),
        brandTitle: cmpBrand.trim(),
        creativeHeadline: cmpHeadline.trim() || cmpBrand.trim(),
        creativeSubline: `Booked on ${targetScreen.name} (${cmpWeeks} weeks).`,
        creativeAccent: '#0284C7',
        screenId: targetScreen.id,
        slots: cmpSlots,
        durationWeeks: cmpWeeks,
        startDate: cmpStart,
        includeVat: cmpVat,
        totalKes: pricing.totalKes,
        estimatedImpressions: pricing.estimatedImpressions,
      },
      'Scheduled',
    );
    setShowAddCampaign(false);
    setCmpClient('');
    setCmpContact('');
    setCmpEmail('');
    setCmpPhone('');
    setCmpBrand('');
    setCmpHeadline('');
  };

  const tabTitles: Record<ConsoleTab, string> = {
    overview: 'Operations Overview',
    screens: 'LED Screen Fleet',
    campaigns: 'Campaigns & Bookings',
    tickets: 'Maintenance & Inquiries',
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F7F9]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="border-b border-[#E2E6EC] bg-white lg:min-h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-4 py-4 lg:flex-col lg:items-start lg:gap-4 lg:border-b lg:border-[#E2E6EC] lg:px-5 lg:py-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#0B1018]">
              <BrandMark className="h-5 w-5" />
              <span>Operations Console</span>
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#0369A1] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </button>
          </div>

          <nav
            aria-label="Console sections"
            className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-1 lg:px-3 lg:py-4"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0B1018] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1018]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden border-t border-[#E2E6EC] px-4 py-4 lg:block">
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1018]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample Records
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Contextual Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EC] pb-5">
            <div>
              <p className="text-xs text-slate-500">
                Hadash Vision / {tabTitles[activeTab]}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1018]">
                {tabTitles[activeTab]}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeTab === 'screens' && (
                <button
                  type="button"
                  onClick={() => setShowAddScreen(true)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0369A1] px-4 text-xs font-semibold text-white hover:bg-[#075985]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Screen
                </button>
              )}
              {(activeTab === 'campaigns' || activeTab === 'overview') && (
                <>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E2E6EC] bg-white px-3.5 text-xs font-semibold text-[#0B1018] hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCmpScreenId(screens[0]?.id ?? '');
                      setShowAddCampaign(true);
                    }}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0369A1] px-4 text-xs font-semibold text-white hover:bg-[#075985]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Campaign
                  </button>
                </>
              )}
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-lg border border-[#E2E6EC] bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Active Screens</p>
                  <p
                    data-testid="kpi-active-screens"
                    className="mt-2 font-mono text-2xl font-bold text-[#0B1018] tabular-nums"
                  >
                    {activeScreens} / {screens.length}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E6EC] bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Active Campaigns</p>
                  <p
                    data-testid="kpi-active-campaigns"
                    className="mt-2 font-mono text-2xl font-bold text-[#0B1018] tabular-nums"
                  >
                    {activeCampaigns}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E6EC] bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Contracted Value</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0369A1] tabular-nums">
                    KES {formatCompactNumber(contractedValue)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E6EC] bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Open Service Tickets</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[#0B1018] tabular-nums">
                    {openTickets}
                  </p>
                </div>
              </div>

              {/* Screen Slot Utilization Bar Chart */}
              <div className="rounded-lg border border-[#E2E6EC] bg-white p-6">
                <h2 className="font-display text-base font-semibold text-[#0B1018]">
                  Loop Slot Utilization by Screen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Percentage of available advertising loop slots reserved across active, scheduled, and pending bookings.
                </p>

                <div className="mt-5 space-y-4">
                  {screens.map((screen) => {
                    const pct = getScreenUtilizationPct(screen, campaigns);
                    const open = getAvailableSlots(screen, campaigns);
                    return (
                      <div key={screen.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                        <div className="min-w-0 sm:col-span-4">
                          <p className="truncate text-sm font-medium text-[#0B1018]">
                            {screen.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {screen.code} · {open} open
                          </p>
                        </div>
                        <div className="sm:col-span-6">
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#0284C7] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="font-mono text-xs font-semibold text-[#0B1018] tabular-nums sm:col-span-2 sm:text-right">
                          {pct}% booked
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Campaigns Summary */}
              <div className="overflow-hidden rounded-lg border border-[#E2E6EC] bg-white">
                <div className="flex items-center justify-between border-b border-[#E2E6EC] px-6 py-4">
                  <h2 className="font-display text-base font-semibold text-[#0B1018]">
                    Recent Campaign Bookings
                  </h2>
                  <button
                    type="button"
                    onClick={() => onChangeTab('campaigns')}
                    className="text-xs font-semibold text-[#0369A1] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E6EC] bg-[#F6F7F9] text-xs font-semibold text-slate-600">
                        <th className="px-6 py-3">Client / Campaign</th>
                        <th className="px-4 py-3">Screen</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E6EC]">
                      {campaigns.slice(0, 5).map((cmp) => (
                        <tr key={cmp.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3">
                            <p className="font-medium text-[#0B1018]">{cmp.clientName}</p>
                            <p className="font-mono text-xs text-slate-500">
                              {cmp.referenceCode} · {cmp.brandTitle}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            {screenMap.get(cmp.screenId)?.name ?? cmp.screenId}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-slate-700">
                            {cmp.status}
                          </td>
                          <td className="px-6 py-3 text-right font-mono text-xs font-semibold text-[#0B1018] tabular-nums">
                            {formatKes(cmp.totalKes)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN FLEET TAB */}
          {activeTab === 'screens' && (
            <div className="mt-6 overflow-hidden rounded-lg border border-[#E2E6EC] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E6EC] bg-[#F6F7F9] text-xs font-semibold text-slate-600">
                      <th className="px-5 py-3">Screen</th>
                      <th className="px-4 py-3">Spec</th>
                      <th className="px-4 py-3">Brightness</th>
                      <th className="px-4 py-3">Open Slots</th>
                      <th className="px-4 py-3">State</th>
                      <th className="px-5 py-3 text-right">Preview</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC]">
                    {screens.map((screen) => {
                      const open = getAvailableSlots(screen, campaigns);
                      return (
                        <tr key={screen.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-[#0B1018]">{screen.name}</p>
                            <p className="font-mono text-xs text-slate-500">
                              {screen.code} · {screen.district}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                            {screen.pixelPitch} · {screen.dimensionsMeters}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min={20}
                                max={100}
                                aria-label={`Brightness for ${screen.name}`}
                                value={screen.brightnessLevelPct}
                                onChange={(e) =>
                                  onUpdateScreenBrightness(screen.id, Number(e.target.value))
                                }
                                className="h-1.5 w-20 accent-[#0284C7]"
                              />
                              <span className="w-9 font-mono text-xs text-slate-700 tabular-nums">
                                {screen.brightnessLevelPct}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                            {open} / {screen.maxSlots}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Operational status for ${screen.name}`}
                              value={screen.status}
                              onChange={(e) =>
                                onUpdateScreenStatus(screen.id, e.target.value as ScreenStatus)
                              }
                              className="h-8 rounded-md border border-[#E2E6EC] bg-white px-2 text-xs font-medium text-[#0B1018]"
                            >
                              <option value="Active">Active</option>
                              <option value="Scheduled">Scheduled</option>
                              <option value="Maintenance">Maintenance</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setPreviewScreen(screen)}
                              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E2E6EC] bg-white px-3 text-xs font-semibold text-[#0B1018] hover:border-[#0284C7] hover:text-[#0369A1]"
                            >
                              <Play className="h-3 w-3" />
                              Preview Loop
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CAMPAIGNS TAB */}
          {activeTab === 'campaigns' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E9EDF2] p-1">
                  {CAMPAIGN_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setCampaignFilter(status)}
                      className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        campaignFilter === status
                          ? 'bg-white text-[#0B1018] shadow-xs'
                          : 'text-slate-600 hover:text-[#0B1018]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <label htmlFor="cmp-search" className="sr-only">
                    Search campaigns
                  </label>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="cmp-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client or ref..."
                    className="h-9 w-full rounded-md border border-[#E2E6EC] bg-white pl-9 pr-3 text-xs text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-[#E2E6EC] bg-white">
                {filteredCampaigns.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="font-display text-base font-semibold text-[#0B1018]">
                      No matching campaigns found.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create a new booking or clear your active filters.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E6EC] bg-[#F6F7F9] text-xs font-semibold text-slate-600">
                          <th className="px-5 py-3">Client / Ref</th>
                          <th className="px-4 py-3">Screen</th>
                          <th className="px-4 py-3 whitespace-nowrap">Schedule</th>
                          <th className="px-4 py-3 text-right whitespace-nowrap">Total</th>
                          <th className="px-4 py-3 text-right whitespace-nowrap">Plays</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E6EC]">
                        {filteredCampaigns.map((cmp) => (
                          <tr key={cmp.id} className="hover:bg-slate-50">
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-[#0B1018]">{cmp.clientName}</p>
                              <p className="font-mono text-xs text-slate-500">
                                {cmp.referenceCode} · {cmp.brandTitle}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-600">
                              {screenMap.get(cmp.screenId)?.name ?? cmp.screenId}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                              {cmp.slots} slot{cmp.slots === 1 ? '' : 's'} · {cmp.durationWeeks} wk
                              <br />
                              <span className="text-slate-400">From {cmp.startDate}</span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#0B1018] tabular-nums">
                              {formatKes(cmp.totalKes)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                              {cmp.playsLogged.toLocaleString('en-KE')}
                            </td>
                            <td className="px-4 py-3.5">
                              <select
                                aria-label={`Status for ${cmp.clientName}`}
                                value={cmp.status}
                                onChange={(e) =>
                                  onUpdateCampaignStatus(cmp.id, e.target.value as CampaignStatus)
                                }
                                className="h-8 rounded-md border border-[#E2E6EC] bg-white px-2 text-xs font-medium text-[#0B1018]"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  title="Record 120 verified plays"
                                  onClick={() => onLogPlays(cmp.id, 120)}
                                  className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md border border-[#E2E6EC] bg-white px-2.5 text-xs font-medium text-[#0B1018] hover:border-[#0284C7] hover:text-[#0369A1]"
                                >
                                  +120 Plays
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete campaign ${cmp.clientName}`}
                                  onClick={() => onDeleteCampaign(cmp.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SERVICE TICKETS TAB */}
          {activeTab === 'tickets' && (
            <div className="mt-6 space-y-4">
              {tickets.map((ticket) => (
                <article
                  key={ticket.id}
                  className="rounded-lg border border-[#E2E6EC] bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono">{ticket.referenceCode}</span> ·{' '}
                        {ticket.serviceType} · {ticket.priority} priority
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-[#0B1018]">
                        {ticket.clientName}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#0369A1]">
                        {ticket.screenLocation}
                      </p>
                    </div>

                    <select
                      aria-label={`Ticket status for ${ticket.clientName}`}
                      value={ticket.status}
                      onChange={(e) =>
                        onUpdateTicketStatus(ticket.id, e.target.value as TicketStatus)
                      }
                      className="h-9 rounded-md border border-[#E2E6EC] bg-white px-3 text-xs font-semibold text-[#0B1018]"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {ticket.description}
                  </p>

                  <p className="mt-3 border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
                    {ticket.phone} · {ticket.email}
                  </p>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Screen Modal */}
      {showAddScreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1018]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-screen-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddScreen(false);
          }}
        >
          <form
            onSubmit={handleCreateScreen}
            noValidate
            className="animate-screen-fade max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#E2E6EC] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-screen-title" className="font-display text-xl font-bold text-[#0B1018]">
                Add Managed LED Screen
              </h2>
              <button
                type="button"
                aria-label="Close add screen dialog"
                onClick={() => setShowAddScreen(false)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1018]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="new-scr-name" className="block text-xs font-semibold text-slate-700">
                  Screen Name
                </label>
                <input
                  id="new-scr-name"
                  type="text"
                  value={scrName}
                  onChange={(e) => setScrName(e.target.value)}
                  placeholder="e.g., Mombasa Road Gateway"
                  className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                />
                {scrErrors.name && <p className="mt-1 text-xs text-red-600">{scrErrors.name}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-scr-corridor" className="block text-xs font-semibold text-slate-700">
                    Corridor / Road
                  </label>
                  <input
                    id="new-scr-corridor"
                    type="text"
                    value={scrCorridor}
                    onChange={(e) => setScrCorridor(e.target.value)}
                    placeholder="Mombasa Road"
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {scrErrors.corridor && <p className="mt-1 text-xs text-red-600">{scrErrors.corridor}</p>}
                </div>
                <div>
                  <label htmlFor="new-scr-district" className="block text-xs font-semibold text-slate-700">
                    District
                  </label>
                  <input
                    id="new-scr-district"
                    type="text"
                    value={scrDistrict}
                    onChange={(e) => setScrDistrict(e.target.value)}
                    placeholder="Embakasi"
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {scrErrors.district && <p className="mt-1 text-xs text-red-600">{scrErrors.district}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-scr-cat" className="block text-xs font-semibold text-slate-700">
                    Format
                  </label>
                  <select
                    id="new-scr-cat"
                    value={scrCategory}
                    onChange={(e) => setScrCategory(e.target.value as ScreenCategory)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] bg-white px-3 text-sm"
                  >
                    <option value="Outdoor Billboard">Outdoor Billboard</option>
                    <option value="Urban Facade">Urban Facade</option>
                    <option value="Indoor Stage">Indoor Stage</option>
                    <option value="Retail & Corner">Retail & Corner</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="new-scr-pitch" className="block text-xs font-semibold text-slate-700">
                    Pixel Pitch
                  </label>
                  <input
                    id="new-scr-pitch"
                    type="text"
                    value={scrPitch}
                    onChange={(e) => setScrPitch(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-scr-dim" className="block text-xs font-semibold text-slate-700">
                    Dimensions
                  </label>
                  <input
                    id="new-scr-dim"
                    type="text"
                    value={scrDimensions}
                    onChange={(e) => setScrDimensions(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="new-scr-rate" className="block text-xs font-semibold text-slate-700">
                    Weekly Rate (KES)
                  </label>
                  <input
                    id="new-scr-rate"
                    type="number"
                    value={scrRate}
                    onChange={(e) => setScrRate(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-scr-slots" className="block text-xs font-semibold text-slate-700">
                    Max Loop Slots
                  </label>
                  <input
                    id="new-scr-slots"
                    type="number"
                    value={scrMaxSlots}
                    onChange={(e) => setScrMaxSlots(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="new-scr-imp" className="block text-xs font-semibold text-slate-700">
                    Daily Impressions
                  </label>
                  <input
                    id="new-scr-imp"
                    type="number"
                    value={scrImpressions}
                    onChange={(e) => setScrImpressions(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddScreen(false)}
                className="h-10 rounded-md border border-[#E2E6EC] px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-md bg-[#0369A1] px-5 text-sm font-semibold text-white hover:bg-[#075985]"
              >
                Save Screen
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showAddCampaign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1018]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-cmp-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddCampaign(false);
          }}
        >
          <form
            onSubmit={handleCreateCampaign}
            noValidate
            className="animate-screen-fade max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#E2E6EC] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-cmp-title" className="font-display text-xl font-bold text-[#0B1018]">
                Create Client Campaign
              </h2>
              <button
                type="button"
                aria-label="Close create campaign dialog"
                onClick={() => setShowAddCampaign(false)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1018]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="cmp-screen" className="block text-xs font-semibold text-slate-700">
                  Target Screen
                </label>
                <select
                  id="cmp-screen"
                  value={cmpScreenId}
                  onChange={(e) => setCmpScreenId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] bg-white px-3 text-sm"
                >
                  {screens.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({getAvailableSlots(s, campaigns)} open)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cmp-client" className="block text-xs font-semibold text-slate-700">
                    Client Name
                  </label>
                  <input
                    id="cmp-client"
                    type="text"
                    value={cmpClient}
                    onChange={(e) => setCmpClient(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {cmpErrors.clientName && (
                    <p className="mt-1 text-xs text-red-600">{cmpErrors.clientName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="cmp-contact" className="block text-xs font-semibold text-slate-700">
                    Contact Person
                  </label>
                  <input
                    id="cmp-contact"
                    type="text"
                    value={cmpContact}
                    onChange={(e) => setCmpContact(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {cmpErrors.contactPerson && (
                    <p className="mt-1 text-xs text-red-600">{cmpErrors.contactPerson}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cmp-email" className="block text-xs font-semibold text-slate-700">
                    Email
                  </label>
                  <input
                    id="cmp-email"
                    type="email"
                    value={cmpEmail}
                    onChange={(e) => setCmpEmail(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {cmpErrors.email && <p className="mt-1 text-xs text-red-600">{cmpErrors.email}</p>}
                </div>
                <div>
                  <label htmlFor="cmp-phone" className="block text-xs font-semibold text-slate-700">
                    Phone
                  </label>
                  <input
                    id="cmp-phone"
                    type="tel"
                    value={cmpPhone}
                    onChange={(e) => setCmpPhone(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {cmpErrors.phone && <p className="mt-1 text-xs text-red-600">{cmpErrors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cmp-brand" className="block text-xs font-semibold text-slate-700">
                    Brand / Campaign Title
                  </label>
                  <input
                    id="cmp-brand"
                    type="text"
                    value={cmpBrand}
                    onChange={(e) => setCmpBrand(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                  {cmpErrors.brandTitle && (
                    <p className="mt-1 text-xs text-red-600">{cmpErrors.brandTitle}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="cmp-headline" className="block text-xs font-semibold text-slate-700">
                    Creative Headline
                  </label>
                  <input
                    id="cmp-headline"
                    type="text"
                    value={cmpHeadline}
                    onChange={(e) => setCmpHeadline(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="cmp-slots" className="block text-xs font-semibold text-slate-700">
                    Slots
                  </label>
                  <input
                    id="cmp-slots"
                    type="number"
                    min={1}
                    value={cmpSlots}
                    onChange={(e) => setCmpSlots(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm"
                  />
                  {cmpErrors.slots && <p className="mt-1 text-xs text-red-600">{cmpErrors.slots}</p>}
                </div>
                <div>
                  <label htmlFor="cmp-weeks" className="block text-xs font-semibold text-slate-700">
                    Weeks
                  </label>
                  <input
                    id="cmp-weeks"
                    type="number"
                    min={1}
                    value={cmpWeeks}
                    onChange={(e) => setCmpWeeks(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cmp-start" className="block text-xs font-semibold text-slate-700">
                    Start Date
                  </label>
                  <input
                    id="cmp-start"
                    type="date"
                    value={cmpStart}
                    onChange={(e) => setCmpStart(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E2E6EC] px-2 text-xs"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={cmpVat}
                  onChange={(e) => setCmpVat(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0369A1]"
                />
                Include 16% VAT
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCampaign(false)}
                className="h-10 rounded-md border border-[#E2E6EC] px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-md bg-[#0369A1] px-5 text-sm font-semibold text-white hover:bg-[#075985]"
              >
                Schedule Campaign
              </button>
            </div>
          </form>
        </div>
      )}

      <PlaylistPreviewModal
        screen={previewScreen}
        campaigns={campaigns}
        onClose={() => setPreviewScreen(null)}
      />
    </div>
  );
}
