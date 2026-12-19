export interface BookingFormValues {
  clientName: string;
  contactPerson: string;
  email: string;
  phone: string;
  brandTitle: string;
  creativeHeadline: string;
  screenId: string;
  slots: number;
  durationWeeks: number;
  startDate: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_RE = /^\d{9,13}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/**
 * Accepts Kenyan local formats (0718 264 262, 0112345678) and international (+254718264262).
 */
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, '');
  return PHONE_DIGITS_RE.test(digits);
}

export function validateBookingForm(
  values: BookingFormValues,
  availableSlots: number,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!values.clientName.trim()) {
    errors.clientName = 'Enter the company or client name.';
  }
  if (!values.contactPerson.trim()) {
    errors.contactPerson = 'Enter a contact person.';
  }
  if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid Kenyan or international phone number.';
  }
  if (!values.brandTitle.trim()) {
    errors.brandTitle = 'Enter the campaign or brand name.';
  }
  if (!values.screenId) {
    errors.screenId = 'Select an LED screen location.';
  }
  if (!Number.isInteger(values.durationWeeks) || values.durationWeeks < 1 || values.durationWeeks > 52) {
    errors.durationWeeks = 'Duration must be a whole number between 1 and 52 weeks.';
  }
  if (!Number.isInteger(values.slots) || values.slots < 1) {
    errors.slots = 'Select a whole number of at least 1 loop slot.';
  } else if (values.slots > availableSlots) {
    errors.slots =
      availableSlots <= 0
        ? 'No loop slots are currently open on this screen.'
        : `Only ${availableSlots} loop ${availableSlots === 1 ? 'slot is' : 'slots are'} open on this screen.`;
  }
  if (!values.startDate) {
    errors.startDate = 'Choose a preferred campaign start date.';
  } else {
    const selectedDate = new Date(`${values.startDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(selectedDate.getTime()) || selectedDate < today) {
      errors.startDate = 'Choose today or a future campaign start date.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface NewScreenValues {
  name: string;
  corridor: string;
  district: string;
  pixelPitch: string;
  dimensionsMeters: string;
  weeklyRateKes: number;
  maxSlots: number;
  dailyImpressions: number;
}

export function validateNewScreen(values: NewScreenValues): ValidationResult {
  const errors: Record<string, string> = {};
  if (!values.name.trim()) errors.name = 'Screen name is required.';
  if (!values.corridor.trim()) errors.corridor = 'Street or road corridor is required.';
  if (!values.district.trim()) errors.district = 'District or area is required.';
  if (!values.pixelPitch.trim()) errors.pixelPitch = 'Specify pixel pitch (e.g., P5.0 Outdoor).';
  if (!values.dimensionsMeters.trim()) errors.dimensionsMeters = 'Specify width × height in meters.';
  if (!Number.isFinite(values.weeklyRateKes) || values.weeklyRateKes <= 0) {
    errors.weeklyRateKes = 'Weekly rate must be greater than zero.';
  }
  if (!Number.isFinite(values.maxSlots) || values.maxSlots < 1 || values.maxSlots > 30) {
    errors.maxSlots = 'Max loop slots must be between 1 and 30.';
  }
  if (!Number.isFinite(values.dailyImpressions) || values.dailyImpressions < 100) {
    errors.dailyImpressions = 'Daily impressions must be at least 100.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export interface TicketFormValues {
  clientName: string;
  email: string;
  phone: string;
  screenLocation: string;
  description: string;
}

export function validateTicketForm(values: TicketFormValues): ValidationResult {
  const errors: Record<string, string> = {};
  if (!values.clientName.trim()) errors.clientName = 'Enter your name or organization.';
  if (!isValidEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (!isValidPhone(values.phone)) errors.phone = 'Enter a valid phone number.';
  if (!values.screenLocation.trim()) errors.screenLocation = 'Specify the screen or site location.';
  if (values.description.trim().length < 10) {
    errors.description = 'Describe your requirement in at least 10 characters.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
