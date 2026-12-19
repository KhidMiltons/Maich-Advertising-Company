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
  businessCardUrl: `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-18_at_21.44.20_f2c74b1a.jpeg`,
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
      'Campaign planning, media scheduling and coordinated creative placement for brands seeking digital outdoor visibility.',
    detail: 'Campaign briefs · Media planning · Scheduling discussions',
  },
  {
    index: '02.',
    title: 'LED Screen Supply & Importation',
    summary:
      'Sourcing support for indoor and outdoor LED display systems, with guidance on screen format, pixel pitch and project requirements.',
    detail: 'Indoor & outdoor displays · Specification support · Sourcing',
  },
  {
    index: '03.',
    title: 'Installation & Calibration',
    summary:
      'Installation planning, mounting coordination, system configuration and display calibration for commercial and venue environments.',
    detail: 'Site assessment · Installation coordination · Calibration',
  },
  {
    index: '04.',
    title: 'Maintenance & Technical Support',
    summary:
      'Technical support and maintenance planning for LED displays, including fault assessment, component checks and performance troubleshooting.',
    detail: 'Fault assessment · Preventive maintenance planning · Technical support',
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
