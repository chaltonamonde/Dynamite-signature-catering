import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  FileSpreadsheet,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  User,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  SITE_CONFIG,
  formatKES,
  formatUSDFromKES,
  getBalanceDueDate,
} from '../config/config';
import { calculateBookingTotals, useBooking } from '../context/bookingHelpers';
import { useCatalog } from '../context/catalogHelpers';
import { createServerBooking } from '../services/paymentHandlers';
import DatePickerCalendar from '../components/DatePickerCalendar';
import ReceiptView from '../components/ReceiptView';
import SectionHeading from '../components/SectionHeading';
import SafeImage from '../components/SafeImage';

const STEPS = [
  { id: 1, title: 'Select Services', short: 'Services' },
  { id: 2, title: 'Date, Venue & Guests', short: 'Details' },
  { id: 3, title: 'Dietary & Contact', short: 'Contact' },
  { id: 4, title: 'Price Summary & Action', short: 'Review' },
];

const DIETARY_OPTIONS = [
  'Halal',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Nut-Free',
  'Dairy-Free',
  'Keto / Low-Carb',
  'No Pork',
];

const QUICK_VENUES = [
  'Karen, Nairobi',
  'Westlands, Nairobi',
  'Runda Estate',
  'Muthaiga, Nairobi',
  'Kilimani / Lavington',
  'Gigiri, Nairobi',
  'Naivasha (Destination)',
];

export default function BookingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { draft, updateDraft, resetDraft, setLastConfirmedBooking } = useBooking();
  const { services: liveServices } = useCatalog();

  const hasPrefillParams = Boolean(
    searchParams.get('date') && (searchParams.get('service') || searchParams.get('type'))
  );
  const [step, setStep] = useState(() => (hasPrefillParams ? 2 : 1));
  const [error, setError] = useState('');
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [confirmedQuote, setConfirmedQuote] = useState(null);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const totals = calculateBookingTotals(draft, liveServices);
  const requiredMinGuests = (draft.selectedServiceIds || []).reduce((minVal, id) => {
    const svc = liveServices.find((s) => s.id === id);
    if (svc && svc.pricingModel === 'per_guest' && svc.minGuests) {
      return Math.max(minVal, svc.minGuests);
    }
    return minVal;
  }, 1);

  const toggleService = (serviceId) => {
    setError('');
    const exists = draft.selectedServiceIds.includes(serviceId);
    const next = exists
      ? draft.selectedServiceIds.filter((id) => id !== serviceId)
      : [...draft.selectedServiceIds, serviceId];
    updateDraft({ selectedServiceIds: next });
  };

  const toggleExtra = (extraId) => {
    const exists = (draft.selectedExtraIds || []).includes(extraId);
    const next = exists
      ? draft.selectedExtraIds.filter((id) => id !== extraId)
      : [...(draft.selectedExtraIds || []), extraId];
    updateDraft({ selectedExtraIds: next });
  };

  const toggleDietary = (tag) => {
    const exists = (draft.dietary || []).includes(tag);
    const next = exists
      ? draft.dietary.filter((d) => d !== tag)
      : [...(draft.dietary || []), tag];
    updateDraft({ dietary: next });
  };

  const validateStep = (targetStep) => {
    setError('');
    if (targetStep === 1) {
      if (!draft.selectedServiceIds || draft.selectedServiceIds.length === 0) {
        setError('Please select at least one catering or culinary service to continue.');
        return false;
      }
    }
    if (targetStep === 2) {
      if (!draft.eventDate) {
        setError('Please choose an upcoming event date from the calendar.');
        return false;
      }
      if (!draft.eventTime) {
        setError('Please specify your preferred event start time.');
        return false;
      }
      if (!draft.venue || draft.venue.trim().length < 3) {
        setError('Please enter your event venue or location in Nairobi / East Africa.');
        return false;
      }
      if (!draft.guests || Number(draft.guests) < requiredMinGuests) {
        setError(
          `Your selected service requires a minimum of ${requiredMinGuests} guests. Increase guest count or contact us for an intimate custom menu.`
        );
        return false;
      }
    }
    if (targetStep === 3) {
      if (!draft.clientName || draft.clientName.trim().length < 2) {
        setError('Please enter your full name.');
        return false;
      }
      const phoneDigits = String(draft.phone || '').replace(/\D/g, '');
      if (phoneDigits.length < 9 || phoneDigits.length > 15) {
        setError('Please enter a valid phone / WhatsApp number (9–15 digits, e.g. +254 712 345 678).');
        return false;
      }
      if (!draft.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
        setError('Please enter a valid email address for your receipt and confirmation.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Request a Custom Quote via authoritative server booking endpoint (POST /api/bookings)
   */
  const handleRequestQuote = async () => {
    setError('');
    setSubmittingQuote(true);
    const res = await createServerBooking(draft, 'quote');
    setSubmittingQuote(false);

    if (!res.ok || !res.booking) {
      setError(
        res.error ||
        'Unable to submit your custom quote right now. Please try again or reach Chef Daniel on WhatsApp.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLastConfirmedBooking(res.booking);
    setConfirmedQuote(res.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToPayment = (plan) => {
    updateDraft({ paymentPlan: plan });
    navigate('/checkout');
  };

  // Show Booking Confirmation & Printable Receipt if user submitted a Quote Request
  if (confirmedQuote) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-20 sm:pb-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ReceiptView
            booking={confirmedQuote}
            onStartNew={() => {
              resetDraft();
              setConfirmedQuote(null);
              setStep(1);
            }}
          />
        </div>
      </div>
    );
  }

  const progressPercent = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-24 sm:pb-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="py-5 sm:py-6">
          <SectionHeading
            as="h1"
            eyebrow="Instant Reservation & Estimate"
            title="Book Your"
            highlight="Culinary Experience"
            subtitle="Pick your services, choose your date and guest count, and view live KES pricing instantly."
          />
          {hasPrefillParams && (
            <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#161412] px-4 py-1.5 text-xs text-[#F3DA82]">
              <span className="h-2 w-2 rounded-full bg-[#D4AF37]" aria-hidden="true" />
              <span>
                Reservation prefilled{draft.eventOccasion ? ` · ${draft.eventOccasion}` : ''}
                {draft.eventDate ? ` · ${draft.eventDate}` : ''}
                {draft.guests ? ` · ${draft.guests} guests` : ''}
              </span>
            </div>
          )}
        </div>

        {/* Multi-Step Progress Bar */}
        <div className="mx-auto max-w-4xl mb-6 sm:mb-7">
          <div className="relative">
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82] transition-all duration-500"
                style={{ width: `${Math.max(12, progressPercent)}%` }}
              />
            </div>

            <div className="mt-3 sm:mt-4 grid grid-cols-4 gap-1.5 sm:gap-2">
              {STEPS.map((item) => {
                const isDone = step > item.id;
                const isActive = step === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.id > step}
                    onClick={() => item.id < step && setStep(item.id)}
                    className={`flex flex-col items-center text-center transition ${item.id > step ? 'cursor-default opacity-50' : 'cursor-pointer'
                      }`}
                  >
                    <span
                      className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border text-xs font-bold transition ${isDone
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                          : isActive
                            ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F3DA82] shadow-[0_0_16px_rgba(212,175,55,0.4)]'
                            : 'border-white/20 bg-[#141210] text-white/50'
                        }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : item.id}
                    </span>
                    <span
                      className={`mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-medium leading-tight ${isActive ? 'text-[#F3DA82]' : isDone ? 'text-white/85' : 'text-white/45'
                        }`}
                    >
                      <span className="hidden sm:inline">{item.title}</span>
                      <span className="sm:hidden">{item.short}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* MOBILE TOP COLLAPSIBLE LIVE KES SUMMARY BAR (Replaces buried bottom sidebar) */}
        <div className="lg:hidden mb-5 rounded-2xl border border-[#D4AF37]/35 bg-[#141210] shadow-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((v) => !v)}
            aria-expanded={mobileSummaryOpen}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#D4AF37]">
                <UtensilsCrossed className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {totals.serviceLineItems.length}{' '}
                  {totals.serviceLineItems.length === 1 ? 'Service' : 'Services'} &bull;{' '}
                  {totals.guests} Guests
                </span>
              </div>
              <p className="mt-0.5 text-base font-bold text-gold-gradient">
                {formatKES(totals.totalAmount)}{' '}
                <span className="text-[11px] font-normal text-white/60">
                  (50% dep: {formatKES(totals.depositAmount)})
                </span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-1.5 text-[11px] font-medium text-[#F3DA82] shrink-0">
              <span>{mobileSummaryOpen ? 'Hide' : 'Details'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${mobileSummaryOpen ? 'rotate-180' : ''
                  }`}
              />
            </span>
          </button>

          {mobileSummaryOpen && (
            <div className="border-t border-white/10 bg-[#0F0E0C] px-4 py-3.5 space-y-2.5 text-xs">
              {totals.serviceLineItems.length === 0 ? (
                <p className="text-white/45 italic">No services selected yet.</p>
              ) : (
                totals.serviceLineItems.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-2">
                    <span className="text-white/85">{item.name}</span>
                    <span className="font-semibold text-[#F3DA82] shrink-0">
                      {formatKES(item.cost)}
                    </span>
                  </div>
                ))
              )}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex items-start justify-between gap-2">
                  <span className="text-white/60">+ {extra.name}</span>
                  <span className="text-white/80 shrink-0">{formatKES(extra.cost)}</span>
                </div>
              ))}
              <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-white/55">
                <span>Date: {draft.eventDate || 'Not set'}</span>
                <span>Venue: {draft.venue || 'Nairobi'}</span>
                <span>{formatUSDFromKES(totals.totalAmount)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Grid: Wizard + Desktop Sticky Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Wizard Form */}
          <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#141210] p-4 sm:p-6 shadow-2xl">
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl sm:rounded-2xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3.5 sm:p-4 text-xs sm:text-sm text-rose-100"
              >
                <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* ===============================================================
                STEP 1: CHOOSE SERVICE(S) — COMPACT HORIZONTAL ROWS ON MOBILE
               =============================================================== */}
            {step === 1 && (
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-white/10">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-white">
                      Step 1: Choose Service(s)
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-white/60">
                      Multi-select allowed — tap one or more culinary experiences.
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#F3DA82]">
                    {draft.selectedServiceIds.length} Selected
                  </span>
                </div>

                <div className="mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                  {liveServices.map((service) => {
                    const selected = draft.selectedServiceIds.includes(service.id);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className={`group relative flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 overflow-hidden rounded-2xl border p-2.5 sm:p-0 text-left transition duration-300 ${selected
                            ? 'border-[#D4AF37] bg-[#1D1812] shadow-[0_0_22px_rgba(212,175,55,0.2)]'
                            : 'border-white/10 bg-[#0F0E0C] hover:border-[#D4AF37]/40'
                          }`}
                      >
                        {/* Mobile Thumbnail / Laptop Compact Banner */}
                        <div className="relative h-16 w-16 shrink-0 sm:h-24 sm:w-full overflow-hidden rounded-xl sm:rounded-none">
                          <SafeImage
                            src={service.image}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#0F0E0C] via-[#0F0E0C]/35 to-transparent" />

                          {/* Desktop Selection Check Circle */}
                          <span
                            className={`hidden sm:flex absolute right-2.5 top-2.5 h-6 w-6 items-center justify-center rounded-full border transition ${selected
                                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                                : 'border-white/40 bg-black/50 text-transparent'
                              }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>

                          {service.quoteEligible && (
                            <span className="hidden sm:inline-block absolute left-2.5 top-2.5 rounded-full bg-[#C8102E]/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                              Quote / Pay
                            </span>
                          )}
                        </div>

                        {/* Content */}
                        <div className="min-w-0 flex-1 sm:flex sm:flex-col sm:p-3">
                          <div className="flex items-center gap-1.5 sm:block">
                            <h3 className="text-sm sm:text-[13px] xl:text-sm font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug">
                              {service.name}
                            </h3>
                          </div>
                          <p className="hidden sm:block mt-1 text-[11px] text-white/55 line-clamp-1 flex-1">
                            {service.tagline}
                          </p>
                          <div className="mt-1 sm:mt-2 flex flex-wrap items-baseline justify-between gap-x-2 sm:border-t sm:border-white/10 sm:pt-2">
                            <span className="text-xs font-bold text-[#F3DA82]">
                              from {formatKES(service.startingPrice)}{' '}
                              <span className="text-[10px] font-normal text-white/50">
                                {service.unitLabel}
                              </span>
                            </span>
                            {service.quoteEligible && (
                              <span className="sm:hidden rounded-full bg-[#C8102E]/25 border border-[#C8102E]/45 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-rose-200">
                                Quote
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Mobile Right Selection Circle */}
                        <span
                          className={`sm:hidden flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${selected
                              ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                              : 'border-white/30 bg-black/40 text-transparent'
                            }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===============================================================
                STEP 2: EVENT DATE, TIME, VENUE, GUEST STEPPER & SWIPE EXTRAS
               =============================================================== */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="pb-4 sm:pb-5 border-b border-white/10">
                  <h2 className="text-xl sm:text-2xl font-semibold text-white">
                    Step 2: Event Date, Venue &amp; Guests
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-white/60">
                    Pick an available date, share your venue, and set your guest count.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  {/* Calendar blocking past dates */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                      Event Date *
                    </label>
                    <DatePickerCalendar
                      value={draft.eventDate}
                      onChange={(iso) => {
                        setError('');
                        updateDraft({ eventDate: iso });
                      }}
                    />
                  </div>

                  {/* Time, Occasion, Venue, Guests */}
                  <div className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="event-occasion"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Event Type / Your Own Occasion</span>
                      </label>
                      <input
                        id="event-occasion"
                        type="text"
                        placeholder="e.g., 30th Birthday, Graduation, Ruracio, Product Launch..."
                        value={draft.eventOccasion || ''}
                        onChange={(e) => updateDraft({ eventOccasion: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                      <div className="mt-1.5 flex overflow-x-auto no-scrollbar gap-1.5 pb-1">
                        {SITE_CONFIG.eventOccasions.map((occ) => (
                          <button
                            key={occ}
                            type="button"
                            onClick={() => updateDraft({ eventOccasion: occ })}
                            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] transition ${draft.eventOccasion === occ
                                ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F3DA82] font-medium'
                                : 'border-white/10 bg-white/5 text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                              }`}
                          >
                            {occ}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="event-time"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Preferred Service Time *</span>
                      </label>
                      <input
                        id="event-time"
                        type="time"
                        value={draft.eventTime}
                        onChange={(e) => updateDraft({ eventTime: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="event-venue"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>Venue / Location *</span>
                      </label>
                      <input
                        id="event-venue"
                        type="text"
                        placeholder="e.g., Karen Gardens, Westlands GTC, Runda..."
                        value={draft.venue}
                        onChange={(e) => updateDraft({ venue: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                      {/* Single-line scrollable quick-venue chips across mobile & laptop */}
                      <div className="mt-1.5 flex overflow-x-auto no-scrollbar gap-1.5 pb-1">
                        {QUICK_VENUES.map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => updateDraft({ venue: loc })}
                            className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82] transition"
                          >
                            + {loc}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Guest Count with Thumb-Friendly -/+ Stepper + Slider */}
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label
                          htmlFor="guest-count"
                          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>Number of Guests *</span>
                        </label>
                        <span className="text-sm font-bold text-[#F3DA82]">
                          {draft.guests} Guests
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease guests by 5"
                          onClick={() =>
                            updateDraft({ guests: Math.max(1, (Number(draft.guests) || 1) - 5) })
                          }
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0A0A0A] text-[#F3DA82] hover:border-[#D4AF37] transition"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          id="guest-count"
                          type="number"
                          min="1"
                          max="5000"
                          value={draft.guests}
                          onChange={(e) =>
                            updateDraft({ guests: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className="w-20 sm:w-24 rounded-xl border border-white/15 bg-[#0A0A0A] px-2.5 py-2 text-center text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Increase guests by 5"
                          onClick={() =>
                            updateDraft({
                              guests: Math.min(5000, (Number(draft.guests) || 0) + 5),
                            })
                          }
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0A0A0A] text-[#F3DA82] hover:border-[#D4AF37] transition"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <input
                          type="range"
                          min="2"
                          max="600"
                          step="1"
                          aria-label="Guest count slider"
                          value={Math.min(600, draft.guests || 2)}
                          onChange={(e) => updateDraft({ guests: Number(e.target.value) })}
                          className="flex-1 accent-[#D4AF37]"
                        />
                      </div>
                      {requiredMinGuests > 1 && (
                        <p className="mt-1.5 text-[11px] text-white/60">
                          Minimum {requiredMinGuests} guests for your selected service package.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Culinary Extras — Horizontal Swipe Strip on Mobile */}
                <div className="border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                      <h3 className="text-sm sm:text-base font-semibold text-white">
                        Optional Enhancements
                      </h3>
                    </div>
                    <span className="sm:hidden inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-[#F3DA82]">
                      Swipe <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>

                  <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-2.5 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-2.5">
                    {SITE_CONFIG.extras.map((extra) => {
                      const active = (draft.selectedExtraIds || []).includes(extra.id);
                      const computedCost =
                        extra.pricingModel === 'per_guest'
                          ? extra.price * totals.guests
                          : extra.price;
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          onClick={() => toggleExtra(extra.id)}
                          className={`w-[74vw] max-w-[270px] shrink-0 snap-center sm:w-auto sm:max-w-none flex items-start justify-between gap-2.5 rounded-2xl border p-3 text-left transition ${active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/12'
                              : 'border-white/10 bg-[#0F0E0C] hover:border-white/25'
                            }`}
                        >
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-white leading-snug">
                              {extra.name}
                            </p>
                            <p className="text-[11px] text-white/55 line-clamp-2">
                              {extra.description}
                            </p>
                            <p className="text-[11px] font-semibold text-[#F3DA82] pt-0.5">
                              +{formatKES(extra.price)}
                              {extra.pricingModel === 'per_guest'
                                ? `/g (${formatKES(computedCost)})`
                                : ' flat'}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${active
                                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                                : 'border-white/25 text-white/50'
                              }`}
                          >
                            {active ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                STEP 3: DIETARY NEEDS, SPECIAL REQUESTS & CLIENT CONTACT
               =============================================================== */}
            {step === 3 && (
              <div className="space-y-5 sm:space-y-6">
                <div className="pb-4 sm:pb-5 border-b border-white/10">
                  <h2 className="text-xl sm:text-2xl font-semibold text-white">
                    Step 3: Dietary &amp; Contact Details
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-white/60">
                    Share dietary preferences, special requests, and where to send your receipt.
                  </p>
                </div>

                {/* Dietary Multi-select */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                    Dietary Requirements
                  </label>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {DIETARY_OPTIONS.map((tag) => {
                      const active = (draft.dietary || []).includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleDietary(tag)}
                          className={`rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-medium transition ${active
                              ? 'bg-[#D4AF37] text-[#0A0A0A] font-semibold'
                              : 'border border-white/15 bg-[#0A0A0A] text-white/75 hover:border-[#D4AF37]/50'
                            }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Special Requests */}
                <div>
                  <label
                    htmlFor="special-requests"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                  >
                    Special Requests or Menu Ideas
                  </label>
                  <textarea
                    id="special-requests"
                    rows={3}
                    placeholder="e.g., Live Nyama Choma & Swahili coastal dishes, gold & emerald table theme, VIP executive table..."
                    value={draft.specialRequests}
                    onChange={(e) => updateDraft({ specialRequests: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {/* Contact Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 border-t border-white/10 pt-4 sm:pt-5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="client-name"
                      className="mb-1.5 sm:mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                    >
                      <User className="h-3.5 w-3.5" />
                      <span>Full Name / Organization *</span>
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      placeholder="e.g., Wanjiku Kamau / Savannah Capital Ltd"
                      value={draft.clientName}
                      onChange={(e) => updateDraft({ clientName: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-phone"
                      className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      placeholder="+254 7XX XXX XXX"
                      value={draft.phone}
                      onChange={(e) => updateDraft({ phone: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      placeholder="you@example.com"
                      value={draft.email}
                      onChange={(e) => updateDraft({ email: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                STEP 4: PRICE SUMMARY & PAYMENT CHOICE
               =============================================================== */}
            {step === 4 && (
              <div className="space-y-5 sm:space-y-7">
                <div className="pb-4 sm:pb-5 border-b border-white/10">
                  <h2 className="text-xl sm:text-2xl font-semibold text-white">
                    Step 4: Review &amp; Proceed
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-white/60">
                    Verify your KES quotation and choose 50% deposit, 100% full payment, or custom
                    quote.
                  </p>
                </div>

                {/* Event & Contact Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 rounded-2xl border border-white/10 bg-[#0F0E0C] p-4 sm:p-5 text-xs sm:text-sm">
                  <div className="space-y-1">
                    <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                      Event Schedule
                    </p>
                    {draft.eventOccasion && (
                      <p className="text-[#F3DA82] font-medium">{draft.eventOccasion}</p>
                    )}
                    <p className="text-white font-medium">
                      {draft.eventDate} at {draft.eventTime}
                    </p>
                    <p className="text-white/65">
                      {draft.venue} &bull; {totals.guests} Guests
                    </p>
                  </div>
                  <div className="space-y-1 border-t border-white/10 pt-3 sm:border-t-0 sm:pt-0">
                    <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                      Client Details
                    </p>
                    <p className="text-white font-medium">{draft.clientName}</p>
                    <p className="text-white/65 break-all">
                      {draft.phone} &bull; {draft.email}
                    </p>
                  </div>
                </div>

                {/* Itemized Calculation Table */}
                <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0F0E0C] p-4 sm:p-5">
                  <h3 className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-3.5">
                    Itemized Price Breakdown (KES)
                  </h3>
                  <div className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
                    {totals.serviceLineItems.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-[11px] sm:text-xs text-white/50">
                            {item.pricingModel === 'per_guest'
                              ? `${totals.guests} guests × ${formatKES(item.rate)}`
                              : `Base package (${formatKES(item.rate)})`}
                          </p>
                        </div>
                        <span className="font-semibold text-[#F3DA82] shrink-0">
                          {formatKES(item.cost)}
                        </span>
                      </div>
                    ))}

                    {totals.extraLineItems.map((extra) => (
                      <div key={extra.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-white/85">Extra: {extra.name}</p>
                          <p className="text-[11px] sm:text-xs text-white/50">
                            {extra.pricingModel === 'per_guest'
                              ? `${totals.guests} guests × ${formatKES(extra.rate)}`
                              : 'Flat upgrade fee'}
                          </p>
                        </div>
                        <span className="font-medium text-white shrink-0">
                          {formatKES(extra.cost)}
                        </span>
                      </div>
                    ))}

                    <div className="border-t border-white/10 pt-3.5 mt-3.5 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/50">
                          Estimated Total
                        </p>
                        <p className="text-[11px] text-white/45">
                          Approx. {formatUSDFromKES(totals.totalAmount)}
                        </p>
                      </div>
                      <p className="text-xl sm:text-3xl font-bold text-gold-gradient">
                        {formatKES(totals.totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Option Cards */}
                <div className="space-y-2.5 sm:space-y-3">
                  <h3 className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                    Choose Payment Option
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => updateDraft({ paymentPlan: 'half' })}
                      className={`rounded-2xl border p-4 sm:p-5 text-left transition ${draft.paymentPlan === 'half'
                          ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                          : 'border-white/15 bg-[#0F0E0C] hover:border-[#D4AF37]/40'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F3DA82]">
                          A &bull; 50% Deposit
                        </span>
                        <span className="rounded-full bg-[#C8102E]/25 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                          Popular
                        </span>
                      </div>
                      <p className="mt-1.5 text-xl sm:text-2xl font-bold text-white">
                        {formatKES(totals.depositAmount)}
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-white/65 leading-relaxed">
                        Balance{' '}
                        <strong className="text-white">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                        due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateDraft({ paymentPlan: 'full' })}
                      className={`rounded-2xl border p-4 sm:p-5 text-left transition ${draft.paymentPlan === 'full'
                          ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                          : 'border-white/15 bg-[#0F0E0C] hover:border-[#D4AF37]/40'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F3DA82]">
                          B &bull; 100% Full Pay
                        </span>
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Zero Balance
                        </span>
                      </div>
                      <p className="mt-1.5 text-xl sm:text-2xl font-bold text-white">
                        {formatKES(totals.totalAmount)}
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-white/65 leading-relaxed">
                        Settle full amount today for instant VIP confirmation.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleProceedToPayment(draft.paymentPlan)}
                    className="btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 sm:px-7 sm:py-4 text-xs sm:text-base"
                  >
                    <CreditCard className="h-4 w-4 shrink-0" />
                    <span>
                      Pay{' '}
                      {formatKES(
                        draft.paymentPlan === 'full' ? totals.totalAmount : totals.depositAmount
                      )}{' '}
                      Now
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>

                  {totals.hasQuoteEligibleService && (
                    <button
                      type="button"
                      disabled={submittingQuote}
                      onClick={handleRequestQuote}
                      className="btn-outline-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 sm:px-6 sm:py-4 text-xs sm:text-sm font-semibold disabled:opacity-60"
                    >
                      {submittingQuote ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37] shrink-0" />
                      ) : (
                        <FileSpreadsheet className="h-4 w-4 text-[#D4AF37] shrink-0" />
                      )}
                      <span>
                        {submittingQuote ? 'Submitting Quote...' : 'Request Custom Quote'}
                      </span>
                    </button>
                  )}
                </div>

                {totals.hasQuoteEligibleService && (
                  <p className="text-[11px] sm:text-xs text-[#F3DA82]/80">
                    Custom event or advisory service included: you may pay online now OR tap{' '}
                    <strong>Request Custom Quote</strong> for a tailored proposal from Chef Daniel
                    Evans.
                  </p>
                )}
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="mt-6 sm:mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5 sm:pt-6">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 sm:px-5 text-xs sm:text-sm text-white/80 hover:border-[#D4AF37] hover:text-white transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-xs text-white/45">Step 1 of 4</span>
              )}

              {step < 4 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Live Estimate Sidebar (Desktop lg+ compact) */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-[#D4AF37]/30 bg-[#141210] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4 text-[#D4AF37]" />
                <h3 className="text-sm font-semibold text-white">Live Booking Summary</h3>
              </div>
              <span className="text-xs font-mono text-[#D4AF37]">KES</span>
            </div>

            <div className="space-y-2 text-sm">
              {totals.serviceLineItems.length === 0 ? (
                <p className="text-xs text-white/45 italic">No services selected yet.</p>
              ) : (
                totals.serviceLineItems.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-2">
                    <span className="text-white/85 text-xs leading-snug">{item.name}</span>
                    <span className="text-xs font-semibold text-[#F3DA82] shrink-0">
                      {formatKES(item.cost)}
                    </span>
                  </div>
                ))
              )}

              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex items-start justify-between gap-2">
                  <span className="text-white/60 text-xs leading-snug">+ {extra.name}</span>
                  <span className="text-xs text-white/80 shrink-0">{formatKES(extra.cost)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-xl bg-[#0A0A0A] p-3.5 text-xs text-white/70">
              {draft.eventOccasion && (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-white/50">
                    <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" /> Occasion
                  </span>
                  <span className="font-medium text-[#F3DA82] truncate max-w-[160px]">
                    {draft.eventOccasion}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-white/50">
                  <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" /> Date
                </span>
                <span className="font-medium text-white">{draft.eventDate || 'Not set yet'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-white/50">
                  <Users className="h-3.5 w-3.5 text-[#D4AF37]" /> Guests
                </span>
                <span className="font-medium text-white">{totals.guests}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-white/50">
                  <MapPin className="h-3.5 w-3.5 text-[#C8102E]" /> Venue
                </span>
                <span className="font-medium text-white truncate max-w-[160px]">
                  {draft.venue || 'Nairobi'}
                </span>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3.5 space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-wider text-white/55">
                  Estimated Total
                </span>
                <span className="text-xl font-bold text-gold-gradient">
                  {formatKES(totals.totalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-white/65">
                <span>50% Deposit Option</span>
                <span className="font-semibold text-[#F3DA82]">
                  {formatKES(totals.depositAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-white/45">
                <span>USD Equivalent (PayPal)</span>
                <span>{formatUSDFromKES(totals.totalAmount)}</span>
              </div>
            </div>

            <p className="text-[11px] text-white/45 leading-relaxed border-t border-white/10 pt-3">
              Starting estimates in KES. Final menus can be tailored directly with Chef Daniel
              Evans after reservation.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
