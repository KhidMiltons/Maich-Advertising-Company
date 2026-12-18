import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCampaignsCsv,
  calculateCampaignPricing,
  escapeCsvCell,
  formatCompactNumber,
  formatKes,
  getAvailableSlots,
  getScreenUtilizationPct,
  getVolumeDiscountRate,
} from './pricing';
import { isValidEmail, isValidPhone, validateBookingForm, validateNewScreen } from './validation';
import { INITIAL_CAMPAIGNS, INITIAL_SCREENS } from '../data/seedData';

test('getVolumeDiscountRate applies expected tiered discounts', () => {
  assert.equal(getVolumeDiscountRate(1), 0);
  assert.equal(getVolumeDiscountRate(3), 0);
  assert.equal(getVolumeDiscountRate(4), 0.05);
  assert.equal(getVolumeDiscountRate(7), 0.05);
  assert.equal(getVolumeDiscountRate(8), 0.1);
  assert.equal(getVolumeDiscountRate(12), 0.15);
  assert.equal(getVolumeDiscountRate(24), 0.15);
});

test('calculateCampaignPricing computes subtotal, discount, VAT, SOV, and plays', () => {
  const result = calculateCampaignPricing({
    weeklyRateKes: 100000,
    slots: 2,
    durationWeeks: 8,
    includeVat: true,
    dailyScreenImpressions: 100000,
    maxSlots: 10,
    spotDurationSec: 15,
    operatingHoursPerDay: 10,
  });

  // 100,000 * 2 * 8 = 1,600,000
  assert.equal(result.baseSubtotalKes, 1600000);
  // 8 weeks = 10% discount
  assert.equal(result.discountRate, 0.1);
  assert.equal(result.discountAmountKes, 160000);
  assert.equal(result.taxableSubtotalKes, 1440000);
  // 16% VAT on 1,440,000 = 230,400
  assert.equal(result.vatAmountKes, 230400);
  assert.equal(result.totalKes, 1670400);
  // 2 of 10 slots = 20% share of voice
  assert.equal(result.shareOfVoicePct, 20);
  // loop = 150s; 10h = 36000s -> 240 loops/day * 2 slots = 480 plays/day
  assert.equal(result.dailyPlays, 480);
  assert.equal(result.totalPlays, 480 * 56);
  // impressions = 100,000 * 0.2 * 56 = 1,120,000
  assert.equal(result.estimatedImpressions, 1120000);
});

test('calculateCampaignPricing omits VAT when includeVat is false', () => {
  const result = calculateCampaignPricing({
    weeklyRateKes: 50000,
    slots: 1,
    durationWeeks: 2,
    includeVat: false,
    dailyScreenImpressions: 60000,
    maxSlots: 6,
    spotDurationSec: 20,
  });

  assert.equal(result.discountRate, 0);
  assert.equal(result.vatAmountKes, 0);
  assert.equal(result.totalKes, 100000);
});

test('slot availability excludes completed and cancelled campaigns', () => {
  const screen = INITIAL_SCREENS[0]; // maxSlots = 10, initial active kamp has 2 slots
  const extraCompleted = {
    ...INITIAL_CAMPAIGNS[0],
    id: 'cmp-done',
    slots: 5,
    status: 'Completed' as const,
  };
  const extraCancelled = {
    ...INITIAL_CAMPAIGNS[0],
    id: 'cmp-cancel',
    slots: 3,
    status: 'Cancelled' as const,
  };
  const campaigns = [INITIAL_CAMPAIGNS[0], extraCompleted, extraCancelled];

  assert.equal(getAvailableSlots(screen, campaigns), 8);
  assert.equal(getScreenUtilizationPct(screen, campaigns), 20);
});

test('formatKes and formatCompactNumber produce readable outputs', () => {
  assert.match(formatKes(125000), /^KES 125,000$/);
  assert.equal(formatCompactNumber(145000), '145K');
  assert.equal(formatCompactNumber(2400000), '2.4M');
  assert.equal(formatCompactNumber(850), '850');
});

test('CSV escaping and serialization handle commas and quotes', () => {
  assert.equal(escapeCsvCell('Westlands, Nairobi'), '"Westlands, Nairobi"');
  assert.equal(escapeCsvCell('Screen "A"'), '"Screen ""A"""');

  const csv = buildCampaignsCsv([INITIAL_CAMPAIGNS[0]], INITIAL_SCREENS);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].includes('Reference'));
  assert.ok(lines[1].includes('Savannah Mobility Kenya'));
  assert.ok(lines[1].includes('HV-WST-01'));
});

test('validation accepts Kenyan phone numbers and rejects invalid bookings', () => {
  assert.equal(isValidPhone('0718 264 262'), true);
  assert.equal(isValidPhone('+254793583350'), true);
  assert.equal(isValidPhone('12345'), false);

  assert.equal(isValidEmail('info@hadashvision.co.ke'), true);
  assert.equal(isValidEmail('bad-email'), false);

  const invalid = validateBookingForm(
    {
      clientName: '',
      contactPerson: 'Jane',
      email: 'not-an-email',
      phone: '070',
      brandTitle: '',
      creativeHeadline: '',
      screenId: 'scr-westlands-pylon',
      slots: 9,
      durationWeeks: 0,
      startDate: '',
    },
    3,
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.clientName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.slots);
  assert.ok(invalid.errors.durationWeeks);
  assert.ok(invalid.errors.startDate);

  const screenCheck = validateNewScreen({
    name: 'Kenyatta Avenue Wall',
    corridor: 'Kenyatta Avenue',
    district: 'CBD',
    pixelPitch: 'P4 Outdoor',
    dimensionsMeters: '6 × 4 m',
    weeklyRateKes: 75000,
    maxSlots: 8,
    dailyImpressions: 120000,
  });
  assert.equal(screenCheck.valid, true);
});
