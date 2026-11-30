import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  CreditCard,
  FileSpreadsheet,
  MapPin,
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
import DatePickerCalendar from '../components/DatePickerCalendar';
import ReceiptView from '../components/ReceiptView';
import SectionHeading from '../components/SectionHeading';

const STEPS = [
  { id: 1, title: 'Select Services', short: 'Services' },
  { id: 2, title: 'Date, Venue & Guests', short: 'Event Details' },
  { id: 3, title: 'Dietary & Contact', short: 'Your Info' },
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
  const { draft, updateDraft, resetDraft, recordBooking } = useBooking();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [confirmedQuote, setConfirmedQuote] = useState(null);

  const totals = calculateBookingTotals(draft);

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
      if (!draft.guests || Number(draft.guests) < 1) {
        setError('Please enter at least 1 guest.');
        return false;
      }
    }
    if (targetStep === 3) {
      if (!draft.clientName || draft.clientName.trim().length < 2) {
        setError('Please enter your full name.');
        return false;
      }
      if (!draft.phone || draft.phone.trim().length < 9) {
        setError('Please enter a valid phone / WhatsApp number.');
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
   * Request a Custom Quote (available when Hospitality Consultancy, Menu Development,
   * or Culinary Training is included in the selected services)
   * TODO: Send quote request payload to backend CRM / email chef-danielevans@hotmail.com
   */
  const handleRequestQuote = () => {
    const booking = recordBooking({
      paymentPlan: 'quote',
      paymentMethod: 'Custom Quote Requested',
      amountPaid: 0,
      status: 'Quote Requested',
      transactionRef: 'QUOTE-REQ',
    });
    setConfirmedQuote(booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToPayment = (plan) => {
    updateDraft({ paymentPlan: plan });
    navigate('/checkout');
  };

  // Show Booking Confirmation & Printable Receipt if user submitted a Quote Request
  if (confirmedQuote) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-24 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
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
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-24 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="py-6 sm:py-10">
          <SectionHeading
            eyebrow="Instant Reservation & Estimate"
            title="Book Your"
            highlight="Culinary Experience"
            subtitle="Select one or more services, choose your date and guest count, see live KES pricing, and secure your booking with a 50% deposit, full payment, or custom quote."
          />
        </div>

        {/* Multi-Step Progress Bar */}
        <div className="mx-auto max-w-4xl mb-10">
          <div className="relative">
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82] transition-all duration-500"
                style={{ width: `${Math.max(12, progressPercent)}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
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
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                          : isActive
                            ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F3DA82] shadow-[0_0_18px_rgba(212,175,55,0.4)]'
                            : 'border-white/20 bg-[#141210] text-white/50'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4" /> : item.id}
                    </span>
                    <span
                      className={`mt-2 text-[11px] sm:text-xs font-medium ${
                        isActive ? 'text-[#F3DA82]' : isDone ? 'text-white/85' : 'text-white/45'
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

        {/* Main Content Grid: Wizard + Live Sticky Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Wizard Form */}
          <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-[#141210] p-6 sm:p-8 shadow-2xl">
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-2xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-4 text-sm text-rose-100"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* ===============================================================
                STEP 1: CHOOSE SERVICE(S) (MULTI-SELECT ALLOWED)
               =============================================================== */}
            {step === 1 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-white/10">
                  <div>
                    <h2 className="text-2xl font-semibold text-white">
                      Step 1: Choose Your Service(s)
                    </h2>
                    <p className="mt-1 text-sm text-white/60">
                      Multi-select allowed — combine catering, live BBQ, private dining, or
                      advisory services in one seamless reservation.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold text-[#F3DA82] self-start">
                    {draft.selectedServiceIds.length} Selected
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SITE_CONFIG.services.map((service) => {
                    const selected = draft.selectedServiceIds.includes(service.id);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition duration-300 ${
                          selected
                            ? 'border-[#D4AF37] bg-[#1D1812] shadow-[0_0_26px_rgba(212,175,55,0.2)]'
                            : 'border-white/10 bg-[#0F0E0C] hover:border-[#D4AF37]/40'
                        }`}
                      >
                        <div className="relative h-32 w-full overflow-hidden">
                          <img
                            src={service.image}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0E0C] via-[#0F0E0C]/35 to-transparent" />

                          {/* Selection Check Circle */}
                          <span
                            className={`absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border transition ${
                              selected
                                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                                : 'border-white/40 bg-black/50 text-transparent'
                            }`}
                          >
                            <Check className="h-4 w-4" />
                          </span>

                          {service.quoteEligible && (
                            <span className="absolute left-3 top-3 rounded-full bg-[#C8102E]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                              Quote / Pay Now
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="text-base font-semibold text-white group-hover:text-[#F3DA82] transition">
                            {service.name}
                          </h3>
                          <p className="mt-1 text-xs text-white/60 line-clamp-2 flex-1">
                            {service.tagline}
                          </p>
                          <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-2.5">
                            <span className="text-sm font-bold text-[#F3DA82]">
                              from {formatKES(service.startingPrice)}
                            </span>
                            <span className="text-[11px] text-white/50">{service.unitLabel}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===============================================================
                STEP 2: EVENT DATE (BLOCKS PAST DATES), TIME, VENUE & GUESTS
               =============================================================== */}
            {step === 2 && (
              <div className="space-y-7">
                <div className="pb-5 border-b border-white/10">
                  <h2 className="text-2xl font-semibold text-white">
                    Step 2: Event Date, Venue &amp; Guest Count
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Choose an available upcoming date, share your location in Nairobi or East
                    Africa, and tailor your guest count &amp; optional upgrades.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                  {/* Time, Venue, Guests */}
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="event-time"
                        className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Preferred Service Time *</span>
                      </label>
                      <input
                        id="event-time"
                        type="time"
                        value={draft.eventTime}
                        onChange={(e) => updateDraft({ eventTime: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="event-venue"
                        className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>Venue / Location *</span>
                      </label>
                      <input
                        id="event-venue"
                        type="text"
                        placeholder="e.g., Karen Gardens, Westlands GTC, Runda Home..."
                        value={draft.venue}
                        onChange={(e) => updateDraft({ venue: e.target.value })}
                        className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {QUICK_VENUES.map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => updateDraft({ venue: loc })}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/70 hover:border-[#D4AF37]/50 hover:text-[#F3DA82] transition"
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
                          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>Number of Guests *</span>
                        </label>
                        <span className="text-sm font-bold text-[#F3DA82]">
                          {draft.guests} Guests
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="2"
                          max="600"
                          step="1"
                          value={Math.min(600, draft.guests || 2)}
                          onChange={(e) => updateDraft({ guests: Number(e.target.value) })}
                          className="flex-1 accent-[#D4AF37]"
                        />
                        <input
                          id="guest-count"
                          type="number"
                          min="1"
                          max="5000"
                          value={draft.guests}
                          onChange={(e) =>
                            updateDraft({ guests: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className="w-24 rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-center text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional Culinary Extras */}
                <div className="border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                    <h3 className="text-base font-semibold text-white">
                      Optional Enhancements &amp; Live Stations
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/12'
                              : 'border-white/10 bg-[#0F0E0C] hover:border-white/25'
                          }`}
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-white">{extra.name}</p>
                            <p className="text-xs text-white/55">{extra.description}</p>
                            <p className="text-xs font-semibold text-[#F3DA82] pt-0.5">
                              +{formatKES(extra.price)}{' '}
                              {extra.pricingModel === 'per_guest'
                                ? `/ guest (${formatKES(computedCost)})`
                                : 'flat'}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                              active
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
              <div className="space-y-6">
                <div className="pb-5 border-b border-white/10">
                  <h2 className="text-2xl font-semibold text-white">
                    Step 3: Dietary Preferences &amp; Your Contact Details
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Share any dietary accommodations, menu inspirations, and where we should send
                    your confirmation receipt.
                  </p>
                </div>

                {/* Dietary Multi-select */}
                <div>
                  <label className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                    Dietary Requirements (Select all that apply)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIETARY_OPTIONS.map((tag) => {
                      const active = (draft.dietary || []).includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleDietary(tag)}
                          className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                            active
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
                    Special Requests, Menu Ideas or Event Theme
                  </label>
                  <textarea
                    id="special-requests"
                    rows={3}
                    placeholder="e.g., Live Nyama Choma & Swahili coastal dishes, gold & emerald table theme, VIP executive table, kitchen audit scope..."
                    value={draft.specialRequests}
                    onChange={(e) => updateDraft({ specialRequests: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {/* Contact Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/10 pt-5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="client-name"
                      className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-phone"
                      className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      placeholder="+254 7XX XXX XXX"
                      value={draft.phone}
                      onChange={(e) => updateDraft({ phone: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      placeholder="you@example.com"
                      value={draft.email}
                      onChange={(e) => updateDraft({ email: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                STEP 4: PRICE SUMMARY (GUESTS x RATE + EXTRAS) & PAYMENT CHOICE
               =============================================================== */}
            {step === 4 && (
              <div className="space-y-7">
                <div className="pb-5 border-b border-white/10">
                  <h2 className="text-2xl font-semibold text-white">
                    Step 4: Price Summary &amp; Choose How To Proceed
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Review your itemized KES quotation and choose your preferred payment plan — or
                    request a bespoke quote for advisory services.
                  </p>
                </div>

                {/* Event & Contact Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-[#0F0E0C] p-5 text-sm">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                      Event Schedule
                    </p>
                    <p className="text-white font-medium">
                      {draft.eventDate} at {draft.eventTime}
                    </p>
                    <p className="text-white/65">{draft.venue}</p>
                    <p className="text-white/65">{totals.guests} Guests</p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                      Client Details
                    </p>
                    <p className="text-white font-medium">{draft.clientName}</p>
                    <p className="text-white/65">{draft.phone}</p>
                    <p className="text-white/65">{draft.email}</p>
                  </div>
                </div>

                {/* Itemized Calculation Table */}
                <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0F0E0C] p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37] mb-4">
                    Itemized Price Breakdown (KES)
                  </h3>
                  <div className="space-y-3 text-sm">
                    {totals.serviceLineItems.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-xs text-white/50">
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
                      <div key={extra.id} className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-white/85">Extra: {extra.name}</p>
                          <p className="text-xs text-white/50">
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

                    <div className="border-t border-white/10 pt-4 mt-4 flex items-end justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-white/50">
                          Total Estimated Amount
                        </p>
                        <p className="text-xs text-white/45 mt-0.5">
                          Approx. {formatUSDFromKES(totals.totalAmount)} (for PayPal)
                        </p>
                      </div>
                      <p className="text-2xl sm:text-3xl font-bold text-gold-gradient">
                        {formatKES(totals.totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Option Cards (A: Half 50% vs B: Full 100%) */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                    Choose Payment Option
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => updateDraft({ paymentPlan: 'half' })}
                      className={`rounded-2xl border p-5 text-left transition ${
                        draft.paymentPlan === 'half'
                          ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_24px_rgba(212,175,55,0.2)]'
                          : 'border-white/15 bg-[#0F0E0C] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F3DA82]">
                          Option A &bull; 50% Deposit
                        </span>
                        <span className="rounded-full bg-[#C8102E]/25 px-2.5 py-0.5 text-[10px] font-semibold text-rose-200">
                          Most Popular
                        </span>
                      </div>
                      <p className="mt-2 text-2xl font-bold text-white">
                        {formatKES(totals.depositAmount)}
                      </p>
                      <p className="mt-1 text-xs text-white/65 leading-relaxed">
                        Pay 50% now to lock your date. Remaining{' '}
                        <strong className="text-white">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                        due 3 days before event ({getBalanceDueDate(draft.eventDate)}).
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateDraft({ paymentPlan: 'full' })}
                      className={`rounded-2xl border p-5 text-left transition ${
                        draft.paymentPlan === 'full'
                          ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_24px_rgba(212,175,55,0.2)]'
                          : 'border-white/15 bg-[#0F0E0C] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F3DA82]">
                          Option B &bull; 100% Full Payment
                        </span>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Zero Balance
                        </span>
                      </div>
                      <p className="mt-2 text-2xl font-bold text-white">
                        {formatKES(totals.totalAmount)}
                      </p>
                      <p className="mt-1 text-xs text-white/65 leading-relaxed">
                        Settle the full amount today for instant VIP confirmation and zero pending
                        balance before event day.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Action Buttons: Pay Now + (if Consultancy / Menu Costing / Training) Request Quote */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleProceedToPayment(draft.paymentPlan)}
                    className="btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm sm:text-base"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>
                      Proceed to Payment (
                      {formatKES(
                        draft.paymentPlan === 'full' ? totals.totalAmount : totals.depositAmount
                      )}
                      )
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {totals.hasQuoteEligibleService && (
                    <button
                      type="button"
                      onClick={handleRequestQuote}
                      className="btn-outline-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold"
                    >
                      <FileSpreadsheet className="h-4 w-4 text-[#D4AF37]" />
                      <span>Request Custom Quote</span>
                    </button>
                  )}
                </div>

                {totals.hasQuoteEligibleService && (
                  <p className="text-xs text-[#F3DA82]/80">
                    Advisory service detected (Hospitality Consultancy, Menu Costing, or Culinary
                    Training): you may pay the retainer online now OR click{' '}
                    <strong>Request Custom Quote</strong> to receive a formal reference &amp;
                    tailored proposal from Chef Daniel Evans.
                  </p>
                )}
              </div>
            )}

            {/* Wizard Navigation Footer (Steps 1–3, plus Back on Step 4) */}
            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm text-white/80 hover:border-[#D4AF37] hover:text-white transition"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous Step</span>
                </button>
              ) : (
                <span className="text-xs text-white/45">Step 1 of 4</span>
              )}

              {step < 4 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Live Estimate Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4 text-[#D4AF37]" />
                <h3 className="text-base font-semibold text-white">Live Booking Summary</h3>
              </div>
              <span className="text-xs font-mono text-[#D4AF37]">KES</span>
            </div>

            {/* Selected Services */}
            <div className="space-y-2.5 text-sm">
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

            {/* Meta badges */}
            <div className="space-y-2 rounded-2xl bg-[#0A0A0A] p-4 text-xs text-white/70">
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

            {/* Totals */}
            <div className="border-t border-white/10 pt-4 space-y-2">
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

            <p className="text-[11px] text-white/45 leading-relaxed border-t border-white/10 pt-4">
              Prices are starting estimates in Kenyan Shillings (KES). Final menus can be fine-tuned
              directly with Chef Daniel Evans after reservation.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
