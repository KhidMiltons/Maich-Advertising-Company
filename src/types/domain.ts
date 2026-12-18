export type ScreenCategory =
  | 'Outdoor Billboard'
  | 'Urban Facade'
  | 'Indoor Stage'
  | 'Retail & Corner';

export type ScreenStatus = 'Active' | 'Maintenance' | 'Scheduled';

export type CampaignStatus =
  | 'Pending'
  | 'Scheduled'
  | 'Active'
  | 'Completed'
  | 'Cancelled';

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export type ServiceType =
  | 'Outdoor Ad Campaign'
  | 'LED Screen Purchase'
  | 'Installation & Setup'
  | 'Maintenance & Support';

export interface LedScreen {
  id: string;
  code: string;
  name: string;
  corridor: string;
  district: string;
  category: ScreenCategory;
  status: ScreenStatus;
  pixelPitch: string;
  dimensionsMeters: string;
  resolutionPx: string;
  brightnessNits: number;
  brightnessLevelPct: number;
  refreshRateHz: number;
  dailyImpressions: number;
  weeklyRateKes: number;
  spotDurationSec: number;
  maxSlots: number;
  operatingHours: string;
  facingDirection: string;
  imageUrl?: string;
  imageAlt: string;
  specNotes: string;
  installedAt: string;
}

export interface Campaign {
  id: string;
  referenceCode: string;
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  brandTitle: string;
  creativeHeadline: string;
  creativeSubline: string;
  creativeAccent: string;
  screenId: string;
  slots: number;
  durationWeeks: number;
  startDate: string;
  includeVat: boolean;
  totalKes: number;
  estimatedImpressions: number;
  status: CampaignStatus;
  playsLogged: number;
  notes?: string;
  createdAt: string;
}

export interface ServiceTicket {
  id: string;
  referenceCode: string;
  clientName: string;
  email: string;
  phone: string;
  serviceType: ServiceType;
  screenLocation: string;
  priority: 'Standard' | 'Urgent';
  status: TicketStatus;
  description: string;
  createdAt: string;
}

export interface PricingInput {
  weeklyRateKes: number;
  slots: number;
  durationWeeks: number;
  includeVat: boolean;
  dailyScreenImpressions: number;
  maxSlots: number;
  spotDurationSec: number;
  operatingHoursPerDay?: number;
}

export interface PricingBreakdown {
  baseSubtotalKes: number;
  discountRate: number;
  discountAmountKes: number;
  taxableSubtotalKes: number;
  vatAmountKes: number;
  totalKes: number;
  shareOfVoicePct: number;
  dailyPlays: number;
  totalPlays: number;
  estimatedImpressions: number;
  cpmKes: number;
}

export type AppView = 'site' | 'console';
export type ConsoleTab = 'overview' | 'screens' | 'campaigns' | 'tickets';
