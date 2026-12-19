import type { Campaign, LedScreen, ServiceTicket } from '../types/domain';

export const COMPANY_INFO = {
  legalName: 'Hadash Vision Technologies Ltd',
  shortName: 'Hadash Vision',
  tagline: 'A New Light. A New Vision. A New Era.',
  directorName: 'John Maina',
  directorRole: 'Managing Director',
  phones: ['0718 264 262', '0793 583 350'],
  email: 'info@hadashvision.co.ke',
  website: 'www.hadashvision.co.ke',
  city: 'Nairobi, Kenya',
  buildingAddress: 'Reliable Towers, 5th Floor, Door 9',
  streetAddress: 'Mogotio Road, Westlands',
  postalAddress: 'P.O. Box 70907 - 00400, Tom Mboya St',
  registrationNo: 'BN-J9S6VJEJ',
  businessCardUrl: '/assets/aistudio/WhatsApp_Image_2026-12-18_at_21.44.20_f2c74b1a.jpeg',
  natureOfBusiness:
    'Digital out-of-home advertising services using outdoor LED display screens, alongside the importation, wholesale and retail supply, installation, and maintenance of LED screens and electronic visual display systems.',
};

export const INITIAL_SCREENS: LedScreen[] = [];

export const INITIAL_CAMPAIGNS: Campaign[] = [];

export const INITIAL_TICKETS: ServiceTicket[] = [];

export const CORE_SERVICES = [
  {
    index: '01.',
    title: 'Outdoor LED Ad Management',
    summary:
      'Full-service campaign booking, loop scheduling, peak-hour creative rotation, and proof-of-play reporting across high-traffic Nairobi corridors.',
    detail: 'Weekly & monthly slots · 15–20 sec HD spots · Same-day upload',
  },
  {
    index: '02.',
    title: 'LED Screen Supply & Importation',
    summary:
      'Wholesale and retail sourcing of IP65 weatherproof outdoor cabinets (P4–P10) and high-refresh indoor video walls (P1.8–P3.9) direct from trusted manufacturers.',
    detail: 'Turnkey cabinets · Receiving cards · Spare module kits',
  },
  {
    index: '03.',
    title: 'Installation & Calibration',
    summary:
      'Structural steel fabrication, monopole and rooftop rigging, fiber data routing, and color-matched processor calibration for clear daylight visibility.',
    detail: 'Monopoles · Curved facades · Auditorium triple walls',
  },
  {
    index: '04.',
    title: 'Maintenance & Remote Support',
    summary:
      'Preventive hardware checks, power-supply diagnostics, brightness scheduling, and rapid fault response to keep client-owned displays running cleanly.',
    detail: 'On-call technicians · Preventive SLAs · Module servicing',
  },
];

export const INSTALLATION_HIGHLIGHTS: Array<{
  id: string;
  title: string;
  category: string;
  location: string;
  metric: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
}> = [];
