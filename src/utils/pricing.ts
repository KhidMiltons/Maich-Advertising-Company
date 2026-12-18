import type { Campaign, LedScreen, PricingBreakdown, PricingInput } from '../types/domain';

export const VAT_RATE = 0.16;
export const DEFAULT_OPERATING_HOURS = 17;

/**
 * Returns the volume discount rate for multi-week outdoor LED bookings.
 * 4–7 weeks: 5%, 8–11 weeks: 10%, 12+ weeks: 15%.
 */
export function getVolumeDiscountRate(durationWeeks: number): number {
  if (durationWeeks >= 12) return 0.15;
  if (durationWeeks >= 8) return 0.1;
  if (durationWeeks >= 4) return 0.05;
  return 0;
}

/**
 * Calculates full campaign pricing, VAT, loop share-of-voice, and impression projections.
 */
export function calculateCampaignPricing(input: PricingInput): PricingBreakdown {
  const safeRate = Math.max(0, Number(input.weeklyRateKes) || 0);
  const safeSlots = Math.max(1, Math.floor(Number(input.slots) || 1));
  const safeWeeks = Math.max(1, Math.floor(Number(input.durationWeeks) || 1));
  const safeMaxSlots = Math.max(safeSlots, Math.floor(Number(input.maxSlots) || 1));
  const safeSpotSec = Math.max(5, Number(input.spotDurationSec) || 15);
  const operatingHours = input.operatingHoursPerDay ?? DEFAULT_OPERATING_HOURS;

  const baseSubtotalKes = Math.round(safeRate * safeSlots * safeWeeks);
  const discountRate = getVolumeDiscountRate(safeWeeks);
  const discountAmountKes = Math.round(baseSubtotalKes * discountRate);
  const taxableSubtotalKes = baseSubtotalKes - discountAmountKes;
  const vatAmountKes = input.includeVat ? Math.round(taxableSubtotalKes * VAT_RATE) : 0;
  const totalKes = taxableSubtotalKes + vatAmountKes;

  const shareOfVoicePct = Math.round((safeSlots / safeMaxSlots) * 1000) / 10;
  const loopDurationSec = safeMaxSlots * safeSpotSec;
  const dailyOperatingSec = operatingHours * 3600;
  const dailyLoops = Math.floor(dailyOperatingSec / loopDurationSec);
  const dailyPlays = dailyLoops * safeSlots;
  const totalPlays = dailyPlays * safeWeeks * 7;

  const estimatedImpressions = Math.round(
    input.dailyScreenImpressions * (safeSlots / safeMaxSlots) * safeWeeks * 7,
  );
  const cpmKes =
    estimatedImpressions > 0 ? Math.round((taxableSubtotalKes / estimatedImpressions) * 1000) : 0;

  return {
    baseSubtotalKes,
    discountRate,
    discountAmountKes,
    taxableSubtotalKes,
    vatAmountKes,
    totalKes,
    shareOfVoicePct,
    dailyPlays,
    totalPlays,
    estimatedImpressions,
    cpmKes,
  };
}

/**
 * Counts how many loop slots are actively reserved (Active, Scheduled, or Pending) on a screen.
 */
export function getReservedSlots(
  screenId: string,
  campaigns: Campaign[],
  excludeCampaignId?: string,
): number {
  return campaigns
    .filter(
      (c) =>
        c.screenId === screenId &&
        c.id !== excludeCampaignId &&
        (c.status === 'Active' || c.status === 'Scheduled' || c.status === 'Pending'),
    )
    .reduce((sum, c) => sum + c.slots, 0);
}

/**
 * Computes remaining bookable slots on a given LED screen.
 */
export function getAvailableSlots(
  screen: LedScreen,
  campaigns: Campaign[],
  excludeCampaignId?: string,
): number {
  const reserved = getReservedSlots(screen.id, campaigns, excludeCampaignId);
  return Math.max(0, screen.maxSlots - reserved);
}

/**
 * Returns slot utilization percentage (0–100) for charts and capacity indicators.
 */
export function getScreenUtilizationPct(screen: LedScreen, campaigns: Campaign[]): number {
  if (screen.maxSlots <= 0) return 0;
  const reserved = getReservedSlots(screen.id, campaigns);
  return Math.min(100, Math.round((reserved / screen.maxSlots) * 100));
}

/**
 * Formats integer amounts in Kenyan Shillings (KES) cleanly for tabular layouts.
 */
export function formatKes(amount: number): string {
  const rounded = Math.round(amount);
  return `KES ${rounded.toLocaleString('en-KE')}`;
}

/**
 * Compact format for KPI cards / charts (e.g., KES 4.9M or 1.6M).
 */
export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(Math.round(value));
}

/**
 * Escapes a single CSV field according to RFC 4180.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Builds a complete CSV document for exporting client campaigns.
 */
export function buildCampaignsCsv(campaigns: Campaign[], screens: LedScreen[]): string {
  const screenMap = new Map(screens.map((s) => [s.id, s]));
  const header = [
    'Reference',
    'Client',
    'Contact',
    'Email',
    'Phone',
    'Brand',
    'Screen Code',
    'Screen Name',
    'Slots',
    'Duration (Weeks)',
    'Start Date',
    'VAT Included',
    'Total (KES)',
    'Status',
    'Plays Logged',
  ].join(',');

  const rows = campaigns.map((c) => {
    const screen = screenMap.get(c.screenId);
    return [
      c.referenceCode,
      c.clientName,
      c.contactPerson,
      c.email,
      c.phone,
      c.brandTitle,
      screen?.code ?? c.screenId,
      screen?.name ?? 'Unknown Screen',
      c.slots,
      c.durationWeeks,
      c.startDate,
      c.includeVat ? 'Yes' : 'No',
      c.totalKes,
      c.status,
      c.playsLogged,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}

export function generateReferenceCode(prefix: 'HV' | 'SR', existingCount: number): string {
  const year = new Date().getFullYear();
  const suffix = String(1060 + existingCount + Math.floor(Math.random() * 40)).padStart(4, '0');
  return `${prefix}-${year}-${suffix}`;
}
