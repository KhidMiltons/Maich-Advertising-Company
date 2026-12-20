import { useEffect, useMemo, useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/seedData';
import type { Campaign, LedScreen, ServiceType } from '../types/domain';
import {
  calculateCampaignPricing,
  formatCompactNumber,
  formatKes,
  getAvailableSlots,
} from '../utils/pricing';
import { validateBookingForm, validateTicketForm } from '../utils/validation';
import { SafeImage } from './SafeImage';
import { supabase } from '../lib/supabase';

interface BookingContactSectionProps {
  screens: LedScreen[];
  campaigns: Campaign[];
  preselectedScreenId?: string;
  preselectedMode?: 'campaign' | 'service';
  preselectedServiceTitle?: string;
}

function getDefaultStartDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function BookingContactSection({
  screens,
  campaigns,
  preselectedScreenId,
  preselectedMode,
  preselectedServiceTitle,
}: BookingContactSectionProps) {
  const [mode, setMode] = useState<'campaign' | 'service'>('campaign');

  // Campaign booking state
  const [clientName, setClientName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [brandTitle, setBrandTitle] = useState('');
  const [creativeHeadline, setCreativeHeadline] = useState('');
  const [creativeSubline, setCreativeSubline] = useState('');
  const [screenId, setScreenId] = useState<string>(screens[0]?.id ?? '');
  const [slots, setSlots] = useState(1);
  const [durationWeeks, setDurationWeeks] = useState(4);
  const [startDate, setStartDate] = useState(getDefaultStartDate);
  const [includeVat, setIncludeVat] = useState(true);
  const [notes, setNotes] = useState('');
  const [bookingErrors, setBookingErrors] = useState<Record<string, string>>({});
  const [campaignEmailUrl, setCampaignEmailUrl] = useState<string | null>(null);

  // Hardware / Maintenance service inquiry state
  const [svcName, setSvcName] = useState('');
  const [svcEmail, setSvcEmail] = useState('');
  const [svcPhone, setSvcPhone] = useState('');
  const [svcType, setSvcType] = useState<ServiceType>('LED Screen Purchase');
  const [svcLocation, setSvcLocation] = useState('');
  const [svcDescription, setSvcDescription] = useState('');
  const [svcErrors, setSvcErrors] = useState<Record<string, string>>({});
  const [serviceEmailUrl, setServiceEmailUrl] = useState<string | null>(null);
  const [submissionMessage, setSubmissionMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (preselectedScreenId && screens.some((s) => s.id === preselectedScreenId)) {
      setMode('campaign');
      setScreenId(preselectedScreenId);
      setCampaignEmailUrl(null);
    }
  }, [preselectedScreenId, screens]);

  useEffect(() => {
    if (preselectedMode) {
      setMode(preselectedMode);
    }
    if (preselectedServiceTitle && preselectedMode !== 'campaign') {
      const normalized = preselectedServiceTitle.toLowerCase();
      if (normalized.includes('ad management') || normalized.includes('ad campaign') || normalized.includes('advertising')) {
        setMode('service');
        setSvcType('Outdoor Ad Campaign');
      } else if (normalized.includes('supply') || normalized.includes('import')) {
        setMode('service');
        setSvcType('LED Screen Purchase');
      } else if (normalized.includes('install')) {
        setMode('service');
        setSvcType('Installation & Setup');
      } else if (normalized.includes('maint')) {
        setMode('service');
        setSvcType('Maintenance & Support');
      }
    }
  }, [preselectedMode, preselectedServiceTitle]);

  const selectedScreen = useMemo(
    () => screens.find((s) => s.id === screenId) ?? screens[0],
    [screens, screenId],
  );

  const availableSlots = useMemo(
    () => (selectedScreen ? getAvailableSlots(selectedScreen, campaigns) : 0),
    [selectedScreen, campaigns],
  );

  const estimate = useMemo(() => {
    if (!selectedScreen) return null;
    return calculateCampaignPricing({
      weeklyRateKes: selectedScreen.weeklyRateKes,
      slots,
      durationWeeks,
      includeVat,
      dailyScreenImpressions: selectedScreen.dailyImpressions,
      maxSlots: selectedScreen.maxSlots,
      spotDurationSec: selectedScreen.spotDurationSec,
    });
  }, [selectedScreen, slots, durationWeeks, includeVat]);

  const handleCampaignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScreen || !estimate) return;
    const result = validateBookingForm({
      clientName, contactPerson, email, phone, brandTitle, creativeHeadline,
      screenId: selectedScreen.id, slots, durationWeeks, startDate,
    }, availableSlots);
    if (!result.valid) { setBookingErrors(result.errors); return; }
    setBookingErrors({});
    setSubmissionMessage('');
    if (!supabase) {
      setSubmissionMessage('Enquiry submission is temporarily unavailable. Please contact the Hadash Vision team directly.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const { data, error } = await supabase.from('campaign_requests').insert({
        client_user_id: authData.user?.id ?? null,
        client_name: clientName.trim(),
        contact_person: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        brand_title: brandTitle.trim(),
        creative_headline: [creativeHeadline.trim(), creativeSubline.trim()].filter(Boolean).join(' — ') || null,
        screen_id: selectedScreen.id,
        requested_slots: slots,
        duration_weeks: durationWeeks,
        requested_start_date: startDate,
        include_vat: includeVat,
        notes: notes.trim() || null,
      }).select('reference_code').single();
      if (error) throw error;
      setSubmissionMessage('Your campaign enquiry has been received. Reference: ' + data.reference_code + '. The team will review availability and confirm a quote.');
      setCampaignEmailUrl(null);
    } catch (error) {
      console.error('Campaign enquiry submission failed:', error);
      setSubmissionMessage('We could not submit your enquiry just now. Please try again or contact the team directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateTicketForm({
      clientName: svcName, email: svcEmail, phone: svcPhone,
      screenLocation: svcLocation, description: svcDescription,
    });
    if (!result.valid) { setSvcErrors(result.errors); return; }
    setSvcErrors({});
    setSubmissionMessage('');
    if (!supabase) {
      setSubmissionMessage('Enquiry submission is temporarily unavailable. Please contact the Hadash Vision team directly.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const { data, error } = await supabase.from('service_requests').insert({
        client_user_id: authData.user?.id ?? null,
        client_name: svcName.trim(),
        email: svcEmail.trim(),
        phone: svcPhone.trim(),
        service_type: svcType,
        screen_location: svcLocation.trim(),
        priority: 'Standard',
        description: svcDescription.trim(),
      }).select('reference_code').single();
      if (error) throw error;
      setSubmissionMessage('Your service enquiry has been received. Reference: ' + data.reference_code + '. Our team will contact you.');
      setServiceEmailUrl(null);
    } catch (error) {
      console.error('Service enquiry submission failed:', error);
      setSubmissionMessage('We could not submit your enquiry just now. Please try again or contact the team directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-16 bg-[#F6F7F9] py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="balance-text font-display text-3xl font-bold tracking-tight text-[#0B1018] sm:text-4xl">
            Plan a campaign or request an LED quote.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Prepare a campaign or project enquiry for the Hadash Vision team. Your email app will open with the details for you to review and send; this preview does not store or transmit form entries.
          </p>
        </div>

        {/* Mode toggle */}
        <div
          role="group"
          aria-label="Choose enquiry type"
          className="mt-8 inline-flex max-w-full flex-wrap rounded-lg bg-[#E9EDF2] p-1"
        >
          <button
            type="button"
            aria-pressed={mode === 'campaign'}
            onClick={() => setMode('campaign')}
            className={`shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'campaign'
                ? 'bg-white text-[#0B1018] shadow-xs'
                : 'text-slate-600 hover:text-[#0B1018]'
            }`}
          >
            Book Ad Campaign
          </button>
          <button
            type="button"
            aria-pressed={mode === 'service'}
            onClick={() => setMode('service')}
            className={`shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'service'
                ? 'bg-white text-[#0B1018] shadow-xs'
                : 'text-slate-600 hover:text-[#0B1018]'
            }`}
          >
            LED Supply & Support
          </button>
        </div>

        {submissionMessage && <p className="mt-4 rounded-md border border-[#D7E2EA] bg-white px-4 py-3 text-sm text-[#0B1018]" role="status" aria-live="polite">{submissionMessage}</p>}

        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Form Column */}
          <div className="min-w-0 rounded-lg border border-[#E2E6EC] bg-white p-6 sm:p-8 lg:col-span-7">
            {mode === 'campaign' ? (
              campaignEmailUrl ? (
                <div className="py-4" role="status" aria-live="polite" data-testid="booking-email-draft">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-[#0369A1]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#0B1018]">
                    Campaign email draft is ready
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Your details have been prepared in an email addressed to Hadash Vision. Nothing has been sent or stored by this preview. Review the message in your email app and press Send to contact the team.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a href={campaignEmailUrl} className="inline-flex h-10 items-center justify-center rounded-md bg-[#0369A1] px-5 text-sm font-semibold text-white hover:bg-[#075985]">
                      Open email draft
                    </a>
                    <button type="button" onClick={() => setCampaignEmailUrl(null)} className="h-10 rounded-md border border-[#E2E6EC] px-4 text-sm font-medium text-[#0B1018] hover:bg-slate-50">
                      Edit details
                    </button>
                  </div>
                </div>
              ) : screens.length === 0 ? (
                <div className="py-5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-[#0369A1]" aria-hidden="true">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#0B1018]">Campaign inventory is being prepared</h3>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">
                    Screen locations, available airtime and rates are being verified before publication. You can still send the team a campaign brief to request a tailored proposal.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setSvcType('Outdoor Ad Campaign'); setMode('service'); }}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-[#0369A1] px-5 text-sm font-semibold text-white hover:bg-[#075985]"
                  >
                    Request a tailored quote
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCampaignSubmit} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="bk-screen" className="block text-xs font-semibold text-slate-700">
                      LED Screen Location
                    </label>
                    <select
                      id="bk-screen"
                      value={screenId}
                      onChange={(e) => setScreenId(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] bg-white px-3 text-sm text-[#0B1018] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                    >
                      {screens.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} — {formatKes(s.weeklyRateKes)}/wk
                        </option>
                      ))}
                    </select>
                    {bookingErrors.screenId && (
                      <p className="mt-1 text-xs text-red-600">{bookingErrors.screenId}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="bk-start" className="block text-xs font-semibold text-slate-700">
                        Preferred Start Date
                      </label>
                      <input
                        id="bk-start"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] tabular-nums focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.startDate && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.startDate}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="bk-slots" className="block text-xs font-semibold text-slate-700">
                        Loop Slots ({availableSlots} open)
                      </label>
                      <input
                        id="bk-slots"
                        type="number"
                        min={1}
                        max={Math.max(1, availableSlots)}
                        value={slots}
                        onChange={(e) => setSlots(Number(e.target.value))}
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm text-[#0B1018] tabular-nums focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.slots && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.slots}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="bk-weeks" className="block text-xs font-semibold text-slate-700">
                        Duration (Weeks)
                      </label>
                      <input
                        id="bk-weeks"
                        type="number"
                        min={1}
                        max={52}
                        value={durationWeeks}
                        onChange={(e) => setDurationWeeks(Number(e.target.value))}
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 font-mono text-sm text-[#0B1018] tabular-nums focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.durationWeeks && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.durationWeeks}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={includeVat}
                        onChange={(e) => setIncludeVat(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-[#0284C7]"
                      />
                      Include 16% VAT in estimate
                    </label>
                  </div>

                  {/* Live Estimate Summary */}
                  {estimate && selectedScreen && (
                    <div className="rounded-md bg-[#F6F7F9] p-4">
                      <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                        <div>
                          <p className="text-slate-500">Share of Voice</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B1018] tabular-nums">
                            {estimate.shareOfVoicePct}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Est. Daily Plays</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B1018] tabular-nums">
                            {estimate.dailyPlays.toLocaleString('en-KE')}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Est. Impressions</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B1018] tabular-nums">
                            {formatCompactNumber(estimate.estimatedImpressions)}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">
                            Total {estimate.discountRate > 0 ? `(-${Math.round(estimate.discountRate * 100)}%)` : ''}
                          </p>
                          <p
                            data-testid="estimate-total"
                            className="mt-0.5 font-mono text-sm font-bold text-[#0369A1] tabular-nums"
                          >
                            {formatKes(estimate.totalKes)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 border-t border-[#E2E6EC] pt-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bk-client" className="block text-xs font-semibold text-slate-700">
                        Company / Client Name
                      </label>
                      <input
                        id="bk-client"
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g., Rift Motors Ltd"
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.clientName && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.clientName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="bk-contact" className="block text-xs font-semibold text-slate-700">
                        Contact Person
                      </label>
                      <input
                        id="bk-contact"
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Full name"
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.contactPerson && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.contactPerson}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="bk-email" className="block text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        id="bk-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.co.ke"
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.email && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="bk-phone" className="block text-xs font-semibold text-slate-700">
                        Phone Number
                      </label>
                      <input
                        id="bk-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0718 264 262"
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.phone && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bk-brand" className="block text-xs font-semibold text-slate-700">
                        Campaign / Brand Name
                      </label>
                      <input
                        id="bk-brand"
                        type="text"
                        value={brandTitle}
                        onChange={(e) => setBrandTitle(e.target.value)}
                        placeholder="e.g., Festive Showroom Offer"
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                      {bookingErrors.brandTitle && (
                        <p className="mt-1 text-xs text-red-600">{bookingErrors.brandTitle}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="bk-headline" className="block text-xs font-semibold text-slate-700">
                        Screen Headline (optional)
                      </label>
                      <input
                        id="bk-headline"
                        type="text"
                        value={creativeHeadline}
                        onChange={(e) => setCreativeHeadline(e.target.value)}
                        placeholder="Short copy for loop preview"
                        className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-notes" className="block text-xs font-semibold text-slate-700">
                      Creative or Scheduling Notes (optional)
                    </label>
                    <textarea
                      id="bk-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Peak hours, video format, or special launch instructions..."
                      className="mt-1.5 w-full rounded-md border border-[#E2E6EC] px-3 py-2 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#0369A1] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 sm:w-auto"
                  >
                    Prepare campaign email
                  </button>
                </form>
              )
            ) : serviceEmailUrl ? (
              <div className="py-4" role="status" aria-live="polite" data-testid="service-email-draft">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-[#0369A1]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#0B1018]">
                  Your enquiry email is ready
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  We have prepared your details in an email to Hadash Vision. This preview does not transmit or store your information. Review the email and press Send in your email app.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a href={serviceEmailUrl} className="inline-flex h-10 items-center justify-center rounded-md bg-[#0369A1] px-5 text-sm font-semibold text-white hover:bg-[#075985]">
                    Open email draft
                  </a>
                  <button type="button" onClick={() => setServiceEmailUrl(null)} className="h-10 rounded-md border border-[#E2E6EC] px-4 text-sm font-medium text-[#0B1018] hover:bg-slate-50">
                    Edit details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTicketSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="svc-type" className="block text-xs font-semibold text-slate-700">
                      Service Required
                    </label>
                    <select
                      id="svc-type"
                      value={svcType}
                      onChange={(e) => setSvcType(e.target.value as ServiceType)}
                      className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] bg-white px-3 text-sm text-[#0B1018] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                    >
                      <option value="Outdoor Ad Campaign">Outdoor Advertising Campaign</option>
                      <option value="LED Screen Purchase">LED Screen Supply / Purchase</option>
                      <option value="Installation & Setup">Installation & Setup</option>
                      <option value="Maintenance & Support">Maintenance & Repair Support</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="svc-name" className="block text-xs font-semibold text-slate-700">
                      Name / Organization
                    </label>
                    <input
                      id="svc-name"
                      type="text"
                      value={svcName}
                      onChange={(e) => setSvcName(e.target.value)}
                      placeholder="Your name or business"
                      className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                    />
                    {svcErrors.clientName && (
                      <p className="mt-1 text-xs text-red-600">{svcErrors.clientName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="svc-email" className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      id="svc-email"
                      type="email"
                      value={svcEmail}
                      onChange={(e) => setSvcEmail(e.target.value)}
                      placeholder="name@organization.co.ke"
                      className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                    />
                    {svcErrors.email && (
                      <p className="mt-1 text-xs text-red-600">{svcErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="svc-phone" className="block text-xs font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      id="svc-phone"
                      type="tel"
                      value={svcPhone}
                      onChange={(e) => setSvcPhone(e.target.value)}
                      placeholder="0793 583 350"
                      className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                    />
                    {svcErrors.phone && (
                      <p className="mt-1 text-xs text-red-600">{svcErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="svc-location" className="block text-xs font-semibold text-slate-700">
                    Site or Screen Location
                  </label>
                  <input
                    id="svc-location"
                    type="text"
                    value={svcLocation}
                    onChange={(e) => setSvcLocation(e.target.value)}
                    placeholder="e.g., Westlands Mall facade, Thika Road auditorium"
                    className="mt-1.5 h-10 w-full rounded-md border border-[#E2E6EC] px-3 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                  />
                  {svcErrors.screenLocation && (
                    <p className="mt-1 text-xs text-red-600">{svcErrors.screenLocation}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="svc-desc" className="block text-xs font-semibold text-slate-700">
                    Project Requirements / Details
                  </label>
                  <textarea
                    id="svc-desc"
                    rows={3}
                    value={svcDescription}
                    onChange={(e) => setSvcDescription(e.target.value)}
                    placeholder="Describe your campaign goals, display size, indoor or outdoor placement, or support request..."
                    className="mt-1.5 w-full rounded-md border border-[#E2E6EC] px-3 py-2 text-sm text-[#0B1018] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                  />
                  {svcErrors.description && (
                    <p className="mt-1 text-xs text-red-600">{svcErrors.description}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#0369A1] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#075985] sm:w-auto"
                >
                  Prepare enquiry email
                </button>
              </form>
            )}
          </div>

          {/* Right Official Contact & Brand Card Column */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-[#E2E6EC] bg-white">
              <div className="aspect-[16/9] w-full overflow-hidden bg-white p-3">
                <SafeImage
                  src={COMPANY_INFO.businessCardUrl}
                  alt="Hadash Vision Technologies Ltd official business card showing contact numbers and Managing Director John Maina"
                  className="h-full w-full rounded-md object-contain"
                  fallbackTitle={COMPANY_INFO.legalName}
                  fallbackSubtitle={COMPANY_INFO.tagline}
                />
              </div>

              <div className="p-6">
                <h3 className="font-display text-lg font-bold text-[#0B1018]">
                  {COMPANY_INFO.directorName}
                </h3>
                <p className="text-xs font-medium text-[#0369A1]">
                  {COMPANY_INFO.directorRole} · {COMPANY_INFO.legalName}
                </p>

                <div className="mt-5 space-y-3 text-sm text-slate-700">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                    <div className="font-mono text-xs tabular-nums">
                      <a href="tel:+254718264262" className="block hover:text-[#0369A1]">
                        {COMPANY_INFO.phones[0]}
                      </a>
                      <a href="tel:+254793583350" className="block hover:text-[#0369A1]">
                        {COMPANY_INFO.phones[1]}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="text-xs hover:text-[#0369A1] hover:underline"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>

                  <a
                    href={`https://wa.me/254718264262?text=${encodeURIComponent('Hello Hadash Vision, I would like to discuss an LED display or advertising project.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-[#D5E3EA] px-3 py-2 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Chat with us on WhatsApp
                  </a>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                    <div className="text-xs leading-relaxed text-slate-600">
                      <p className="font-medium text-[#0B1018]">{COMPANY_INFO.buildingAddress}</p>
                      <p>{COMPANY_INFO.streetAddress}</p>
                      <p>{COMPANY_INFO.postalAddress}</p>
                    </div>
                  </div>
                </div>

                <p className="mt-5 border-t border-[#E2E6EC] pt-4 text-xs text-slate-500">
                  Multi-week campaign discounts apply automatically: 5% off 4–7 weeks, 10% off 8–11 weeks, and 15% off 12+ weeks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
