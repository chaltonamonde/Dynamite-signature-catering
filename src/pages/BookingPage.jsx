import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import PageHeroBanner from '../components/PageHeroBanner';
import ReceiptView from '../components/ReceiptView';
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
  const { draft, updateDraft, resetDraft, setLastConfirmedBooking } = useBooking();
  const { services: liveServices } = useCatalog();

  const [step, setStep] = useState(1);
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

  if (confirmedQuote) {
    return (
      <div className="min-h-screen bg-bg py-10 sm:py-14 pb-24 text-ink">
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
    <div className="min-h-screen bg-bg pb-24 sm:pb-16 text-ink">
      {/* Option-A Architectural Page Hero — aligned 8+4 with Wizard & Summary below */}
      <PageHeroBanner
        compact
        breadcrumbLabel="Book an Event"
        eyebrow="Instant Reservation & Estimate"
        title="Book Your"
        highlight="Culinary Experience"
        subtitle="Pick your services, choose your date and guest count, customize menu stations, and preview transparent live KES pricing instantly."
        badges={['Live KES Calculator', '50% Deposit Option', 'Instant PDF & Trackable Code']}
        leftColClass="lg:col-span-8"
        rightColClass="lg:col-span-4"
        aside={
          <div className="rounded-2xl border border-gold/35 bg-card p-5 space-y-3 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                Booking Wizard Progress
              </span>
              <span className="rounded-full border border-gold bg-bg px-2.5 py-0.5 font-mono text-[11px] font-bold text-goldtext">
                Step {step} / {STEPS.length}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-muted">Current Estimate</span>
              <span className="text-xl font-bold text-ink tabular-nums">
                {formatKES(totals.totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted border-t border-line pt-2.5">
              <span>50% Deposit Lock</span>
              <span className="font-semibold text-goldtext tabular-nums">
                {formatKES(totals.depositAmount)}
              </span>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* Multi-Step Architectural Progress Bar (aligned full-width to max-w-7xl grid) */}
        <div className="mb-6 sm:mb-7 rounded-2xl border border-line bg-card px-4 py-4 sm:px-6 sm:py-5 shadow-[0_10px_28px_-18px_rgba(42,33,24,0.12)]">
          <div className="relative">
            <div className="h-1.5 w-full rounded-full bg-line overflow-hidden">
              <div
                className="h-full rounded-full bg-gold transition-all duration-500"
                style={{ width: `${Math.max(12, progressPercent)}%` }}
              />
            </div>

            <div className="mt-3.5 sm:mt-4 grid grid-cols-4 gap-2 sm:gap-4">
              {STEPS.map((item) => {
                const isDone = step > item.id;
                const isActive = step === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.id > step}
                    onClick={() => item.id < step && setStep(item.id)}
                    className={`flex flex-col items-center text-center transition ${
                      item.id > step ? 'cursor-default opacity-50' : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold transition ${
                        isDone
                          ? 'border-gold bg-gold text-ink'
                          : isActive
                            ? 'border-gold bg-bg text-goldtext ring-2 ring-gold/25'
                            : 'border-line bg-card text-muted'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4" /> : item.id}
                    </span>
                    <span
                      className={`mt-1.5 text-[10px] sm:text-xs font-medium leading-tight ${
                        isActive ? 'text-goldtext font-semibold' : isDone ? 'text-ink' : 'text-muted'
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

        {/* Mobile Top Collapsible Summary */}
        <div className="lg:hidden mb-5 rounded-2xl border border-line bg-card overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((v) => !v)}
            aria-expanded={mobileSummaryOpen}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-goldtext font-semibold">
                <UtensilsCrossed className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {totals.serviceLineItems.length}{' '}
                  {totals.serviceLineItems.length === 1 ? 'Service' : 'Services'} &bull;{' '}
                  {totals.guests} Guests
                </span>
              </div>
              <p className="mt-0.5 text-base font-bold text-ink tabular-nums">
                {formatKES(totals.totalAmount)}{' '}
                <span className="text-[11px] font-normal text-muted">
                  (50% dep: {formatKES(totals.depositAmount)})
                </span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-3 py-1.5 text-[11px] font-medium text-ink shrink-0">
              <span>{mobileSummaryOpen ? 'Hide' : 'Details'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  mobileSummaryOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {mobileSummaryOpen && (
            <div className="border-t border-line bg-bg px-4 py-3.5 space-y-2.5 text-xs">
              {totals.serviceLineItems.length === 0 ? (
                <p className="text-muted italic">No services selected yet.</p>
              ) : (
                totals.serviceLineItems.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-2">
                    <span className="text-ink">{item.name}</span>
                    <span className="font-semibold text-goldtext shrink-0">
                      {formatKES(item.cost)}
                    </span>
                  </div>
                ))
              )}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex items-start justify-between gap-2">
                  <span className="text-muted">+ {extra.name}</span>
                  <span className="text-ink shrink-0">{formatKES(extra.cost)}</span>
                </div>
              ))}
              <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-2.5 text-[11px] text-muted">
                <span>Date: {draft.eventDate || 'Not set'}</span>
                <span>Venue: {draft.venue || 'Nairobi'}</span>
                <span>{formatUSDFromKES(totals.totalAmount)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Wizard Form */}
          <div className="lg:col-span-8 rounded-2xl border border-line bg-card p-4 sm:p-7 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-ink bg-bg p-3.5 sm:p-4 text-xs sm:text-sm text-ink"
              >
                <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-goldtext mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* STEP 1 */}
            {step === 1 && (
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-line">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-ink">
                      Step 1: Choose Service(s)
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-muted">
                      Multi-select allowed — tap one or more culinary experiences.
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center rounded-full border border-gold bg-bg px-3 py-1 text-[11px] sm:text-xs font-semibold text-goldtext">
                    {draft.selectedServiceIds.length} Selected
                  </span>
                </div>

                <div className="mt-4 sm:mt-5 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                  {liveServices.map((service) => {
                    const selected = draft.selectedServiceIds.includes(service.id);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className={`group relative flex flex-col items-stretch overflow-hidden rounded-xl border text-left transition ${
                          selected
                            ? 'border-gold bg-bg ring-1 ring-gold'
                            : 'border-line bg-card hover:border-gold/70'
                        }`}
                      >
                        <div className="relative h-[76px] sm:h-28 w-full overflow-hidden bg-bg">
                          <SafeImage
                            src={service.image}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          <span
                            className={`flex absolute right-2 top-2 sm:right-2.5 sm:top-2.5 h-6 w-6 items-center justify-center rounded-full border transition ${
                              selected
                                ? 'border-gold bg-gold text-ink'
                                : 'border-line bg-card/90 text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>

                          {service.quoteEligible && (
                            <span className="hidden sm:inline-block absolute left-2.5 top-2.5 rounded-full border border-line bg-card/95 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-goldtext">
                              Quote / Pay
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col p-2.5 sm:p-3.5">
                          <h3 className="text-xs sm:text-sm font-semibold text-ink group-hover:text-goldtext transition leading-snug line-clamp-2">
                            {service.name}
                          </h3>
                          <p className="hidden sm:block mt-1 text-[11px] text-muted line-clamp-1 flex-1">
                            {service.tagline}
                          </p>
                          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline justify-between gap-x-2 border-t border-line pt-1.5 sm:pt-2">
                            <span className="text-[11px] sm:text-xs font-bold text-goldtext tabular-nums">
                              from {formatKES(service.startingPrice)}{' '}
                              <span className="hidden sm:inline text-[10px] font-normal text-muted">
                                {service.unitLabel}
                              </span>
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="pb-4 sm:pb-5 border-b border-line">
                  <h2 className="text-xl sm:text-2xl font-semibold text-ink">
                    Step 2: Event Date, Venue &amp; Guests
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted">
                    Pick an available date, share your venue, and set your guest count.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext">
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

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="event-occasion"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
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
                        className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                      />
                      <div className="mt-2 flex overflow-x-auto no-scrollbar gap-1.5 pb-1">
                        {SITE_CONFIG.eventOccasions.map((occ) => (
                          <button
                            key={occ}
                            type="button"
                            onClick={() => updateDraft({ eventOccasion: occ })}
                            className={`shrink-0 min-h-[36px] rounded-full border px-3 py-1 text-[11px] transition ${
                              draft.eventOccasion === occ
                                ? 'border-gold bg-bg text-goldtext font-semibold'
                                : 'border-line bg-card text-muted hover:border-gold hover:text-ink'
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
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Preferred Service Time *</span>
                      </label>
                      <input
                        id="event-time"
                        type="time"
                        value={draft.eventTime}
                        onChange={(e) => updateDraft({ eventTime: e.target.value })}
                        className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="event-venue"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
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
                        className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                      />
                      <div className="mt-2 flex overflow-x-auto no-scrollbar gap-1.5 pb-1">
                        {QUICK_VENUES.map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => updateDraft({ venue: loc })}
                            className="shrink-0 min-h-[36px] rounded-full border border-line bg-card px-3 py-1 text-[11px] text-muted hover:border-gold hover:text-ink transition"
                          >
                            + {loc}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label
                          htmlFor="guest-count"
                          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>Number of Guests *</span>
                        </label>
                        <span className="text-sm font-bold text-goldtext">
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
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink hover:border-gold hover:text-goldtext transition"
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
                          className="min-h-[44px] w-20 sm:w-24 rounded-xl border border-line bg-bg px-2.5 py-2 text-center text-sm font-semibold text-ink focus:border-gold focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Increase guests by 5"
                          onClick={() =>
                            updateDraft({
                              guests: Math.min(5000, (Number(draft.guests) || 0) + 5),
                            })
                          }
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink hover:border-gold hover:text-goldtext transition"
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
                          className="flex-1 accent-gold"
                        />
                      </div>
                      {requiredMinGuests > 1 && (
                        <p className="mt-1.5 text-[11px] text-muted">
                          Minimum {requiredMinGuests} guests for your selected service package.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Culinary Extras */}
                <div className="border-t border-line pt-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-goldtext" />
                      <h3 className="text-sm sm:text-base font-semibold text-ink">
                        Optional Enhancements
                      </h3>
                    </div>
                    <span className="sm:hidden inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-goldtext">
                      Swipe <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>

                  <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-2.5 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-3">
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
                          className={`w-[74vw] max-w-[270px] shrink-0 snap-center sm:w-auto sm:max-w-none flex items-start justify-between gap-2.5 rounded-xl border p-3.5 text-left transition ${
                            active
                              ? 'border-gold bg-bg'
                              : 'border-line bg-card hover:border-gold/60'
                          }`}
                        >
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-ink leading-snug">
                              {extra.name}
                            </p>
                            <p className="text-[11px] text-muted line-clamp-2">
                              {extra.description}
                            </p>
                            <p className="text-[11px] font-semibold text-goldtext pt-0.5 tabular-nums">
                              +{formatKES(extra.price)}
                              {extra.pricingModel === 'per_guest'
                                ? `/g (${formatKES(computedCost)})`
                                : ' flat'}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-gold bg-gold text-ink'
                                : 'border-line text-muted'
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

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-5 sm:space-y-6">
                <div className="pb-4 sm:pb-5 border-b border-line">
                  <h2 className="text-xl sm:text-2xl font-semibold text-ink">
                    Step 3: Dietary &amp; Contact Details
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted">
                    Share dietary preferences, special requests, and where to send your receipt.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext">
                    Dietary Requirements
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIETARY_OPTIONS.map((tag) => {
                      const active = (draft.dietary || []).includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleDietary(tag)}
                          className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'bg-gold text-ink font-semibold'
                              : 'border border-line bg-bg text-muted hover:border-gold hover:text-ink'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="special-requests"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                  >
                    Special Requests or Menu Ideas
                  </label>
                  <textarea
                    id="special-requests"
                    rows={3}
                    placeholder="e.g., Live Nyama Choma & Swahili coastal dishes, gold & emerald table theme, VIP executive table..."
                    value={draft.specialRequests}
                    onChange={(e) => updateDraft({ specialRequests: e.target.value })}
                    className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-line pt-5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="client-name"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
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
                      className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      placeholder="+254 7XX XXX XXX"
                      value={draft.phone}
                      onChange={(e) => updateDraft({ phone: e.target.value })}
                      className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                    >
                      Email Address *
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      placeholder="you@example.com"
                      value={draft.email}
                      onChange={(e) => updateDraft({ email: e.target.value })}
                      className="min-h-[46px] w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="pb-4 sm:pb-5 border-b border-line">
                  <h2 className="text-xl sm:text-2xl font-semibold text-ink">
                    Step 4: Review &amp; Proceed
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted">
                    Verify your KES quotation and choose 50% deposit, 100% full payment, or custom
                    quote.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-line bg-bg p-4 sm:p-5 text-xs sm:text-sm">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                      Event Schedule
                    </p>
                    {draft.eventOccasion && (
                      <p className="text-goldtext font-semibold">{draft.eventOccasion}</p>
                    )}
                    <p className="text-ink font-medium">
                      {draft.eventDate} at {draft.eventTime}
                    </p>
                    <p className="text-muted">
                      {draft.venue} &bull; {totals.guests} Guests
                    </p>
                  </div>
                  <div className="space-y-1 border-t border-line pt-3 sm:border-t-0 sm:pt-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                      Client Details
                    </p>
                    <p className="text-ink font-medium">{draft.clientName}</p>
                    <p className="text-muted break-all">
                      {draft.phone} &bull; {draft.email}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-bg p-4 sm:p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-goldtext mb-3.5">
                    Itemized Price Breakdown (KES)
                  </h3>
                  <div className="space-y-3 text-xs sm:text-sm">
                    {totals.serviceLineItems.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{item.name}</p>
                          <p className="text-[11px] sm:text-xs text-muted">
                            {item.pricingModel === 'per_guest'
                              ? `${totals.guests} guests × ${formatKES(item.rate)}`
                              : `Base package (${formatKES(item.rate)})`}
                          </p>
                        </div>
                        <span className="font-semibold text-goldtext shrink-0 tabular-nums">
                          {formatKES(item.cost)}
                        </span>
                      </div>
                    ))}

                    {totals.extraLineItems.map((extra) => (
                      <div key={extra.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-ink">Extra: {extra.name}</p>
                          <p className="text-[11px] sm:text-xs text-muted">
                            {extra.pricingModel === 'per_guest'
                              ? `${totals.guests} guests × ${formatKES(extra.rate)}`
                              : 'Flat upgrade fee'}
                          </p>
                        </div>
                        <span className="font-medium text-ink shrink-0 tabular-nums">
                          {formatKES(extra.cost)}
                        </span>
                      </div>
                    ))}

                    <div className="border-t border-line pt-3.5 mt-3.5 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted">
                          Estimated Total
                        </p>
                        <p className="text-[11px] text-muted">
                          Approx. {formatUSDFromKES(totals.totalAmount)}
                        </p>
                      </div>
                      <p className="text-xl sm:text-3xl font-bold text-goldtext tabular-nums">
                        {formatKES(totals.totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Option Cards */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-goldtext">
                    Choose Payment Option
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => updateDraft({ paymentPlan: 'half' })}
                      className={`rounded-xl border p-4 sm:p-5 text-left transition ${
                        draft.paymentPlan === 'half'
                          ? 'border-gold bg-bg ring-1 ring-gold'
                          : 'border-line bg-card hover:border-gold/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-goldtext">
                          A &bull; 50% Deposit
                        </span>
                        <span className="rounded-full border border-line bg-card px-2.5 py-0.5 text-[10px] font-semibold text-ink">
                          Popular
                        </span>
                      </div>
                      <p className="mt-1.5 text-xl sm:text-2xl font-bold text-ink tabular-nums">
                        {formatKES(totals.depositAmount)}
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-muted leading-relaxed">
                        Balance{' '}
                        <strong className="text-ink">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                        due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateDraft({ paymentPlan: 'full' })}
                      className={`rounded-xl border p-4 sm:p-5 text-left transition ${
                        draft.paymentPlan === 'full'
                          ? 'border-gold bg-bg ring-1 ring-gold'
                          : 'border-line bg-card hover:border-gold/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-goldtext">
                          B &bull; 100% Full Pay
                        </span>
                        <span className="rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold text-card">
                          Zero Balance
                        </span>
                      </div>
                      <p className="mt-1.5 text-xl sm:text-2xl font-bold text-ink tabular-nums">
                        {formatKES(totals.totalAmount)}
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-muted leading-relaxed">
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
                    className="btn-gold flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm sm:text-base"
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
                      className="btn-outline-gold min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs sm:text-sm font-semibold disabled:opacity-60"
                    >
                      {submittingQuote ? (
                        <Loader2 className="h-4 w-4 animate-spin text-goldtext shrink-0" />
                      ) : (
                        <FileSpreadsheet className="h-4 w-4 text-goldtext shrink-0" />
                      )}
                      <span>
                        {submittingQuote ? 'Submitting Quote...' : 'Request Custom Quote'}
                      </span>
                    </button>
                  )}
                </div>

                {totals.hasQuoteEligibleService && (
                  <p className="text-[11px] sm:text-xs text-muted">
                    Custom event or advisory service included: you may pay online now OR tap{' '}
                    <strong className="text-ink">Request Custom Quote</strong> for a tailored proposal from Chef Daniel
                    Evans.
                  </p>
                )}
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="mt-6 sm:mt-8 flex items-center justify-between gap-3 border-t border-line pt-5 sm:pt-6">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-outline-gold min-h-[48px] inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-xs text-muted">Step 1 of 4</span>
              )}

              {step < 4 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-gold min-h-[48px] inline-flex items-center gap-2 rounded-full px-6 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Live Estimate Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-line bg-card p-5 space-y-4 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4 text-goldtext" />
                <h3 className="text-sm font-semibold text-ink">Live Booking Summary</h3>
              </div>
              <span className="text-xs font-mono font-semibold text-goldtext">KES</span>
            </div>

            <div className="space-y-2 text-sm">
              {totals.serviceLineItems.length === 0 ? (
                <p className="text-xs text-muted italic">No services selected yet.</p>
              ) : (
                totals.serviceLineItems.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-2">
                    <span className="text-ink text-xs leading-snug">{item.name}</span>
                    <span className="text-xs font-semibold text-goldtext shrink-0 tabular-nums">
                      {formatKES(item.cost)}
                    </span>
                  </div>
                ))
              )}

              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex items-start justify-between gap-2">
                  <span className="text-muted text-xs leading-snug">+ {extra.name}</span>
                  <span className="text-xs text-ink shrink-0 tabular-nums">{formatKES(extra.cost)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-xl border border-line bg-bg p-3.5 text-xs text-muted">
              {draft.eventOccasion && (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-goldtext" /> Occasion
                  </span>
                  <span className="font-medium text-goldtext truncate max-w-[160px]">
                    {draft.eventOccasion}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-goldtext" /> Date
                </span>
                <span className="font-medium text-ink">{draft.eventDate || 'Not set yet'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-goldtext" /> Guests
                </span>
                <span className="font-medium text-ink">{totals.guests}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-goldtext" /> Venue
                </span>
                <span className="font-medium text-ink truncate max-w-[160px]">
                  {draft.venue || 'Nairobi'}
                </span>
              </div>
            </div>

            <div className="border-t border-line pt-3.5 space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-wider text-muted">
                  Estimated Total
                </span>
                <span className="text-xl font-bold text-goldtext tabular-nums">
                  {formatKES(totals.totalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>50% Deposit Option</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatKES(totals.depositAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>USD Equivalent (PayPal)</span>
                <span>{formatUSDFromKES(totals.totalAmount)}</span>
              </div>
            </div>

            <p className="text-[11px] text-muted leading-relaxed border-t border-line pt-3">
              Starting estimates in KES. Final menus can be tailored directly with Chef Daniel
              Evans after reservation.
            </p>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      {step < 4 && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur-md px-4 py-2.5 safe-bottom">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-muted">Estimate</p>
              <p className="text-sm font-bold text-goldtext tabular-nums truncate">
                {formatKES(totals.totalAmount)}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-outline-gold min-h-[44px] inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-medium"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="btn-gold min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
              >
                <span>Continue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
