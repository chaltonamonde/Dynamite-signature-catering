import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  FlaskConical,
  Globe,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Store,
} from 'lucide-react';
import {
  SITE_CONFIG,
  formatKES,
  formatUSDFromKES,
  getBalanceDueDate,
  getWhatsAppUrl,
} from '../config/config';
import { calculateBookingTotals, useBooking } from '../context/bookingHelpers';
import {
  capturePayPalOrder,
  createPayPalOrder,
  createServerBooking,
  fetchGatewayStatus,
  initiateMpesaStkPush,
  pollMpesaStkStatus,
  submitMpesaTillCode,
} from '../services/paymentHandlers';
import ReceiptView from '../components/ReceiptView';
import SectionHeading from '../components/SectionHeading';

const PAYMENT_METHODS = [
  {
    id: 'mpesa_stk',
    title: 'M-Pesa (STK Push)',
    shortTitle: 'M-Pesa STK',
    subtitle: 'Instant mobile prompt via Safaricom Daraja',
    liveBadge: 'Instant',
    icon: Smartphone,
  },
  {
    id: 'mpesa_till',
    title: 'M-Pesa Till Number',
    shortTitle: 'M-Pesa Till',
    subtitle: 'Lipa na M-Pesa • Buy Goods & Services',
    liveBadge: 'Till Code',
    icon: Store,
  },
  {
    id: 'paypal',
    title: 'PayPal (USD)',
    shortTitle: 'PayPal USD',
    subtitle: 'Cards & PayPal Balance • Diaspora / Intl',
    liveBadge: 'USD',
    icon: Globe,
  },
  {
    id: 'bank_transfer',
    title: 'Bank Transfer',
    shortTitle: 'Bank EFT',
    subtitle: 'Corporate EFT / RTGS — Launching soon',
    liveBadge: 'Coming Soon',
    comingSoon: true,
    icon: Building2,
  },
];

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    draft,
    updateDraft,
    resetDraft,
    activeBooking,
    setActiveBooking,
    setLastConfirmedBooking,
  } = useBooking();

  const [paymentPlan, setPaymentPlan] = useState(draft.paymentPlan || 'half');
  const [selectedMethod, setSelectedMethod] = useState('mpesa_stk');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [mobileOrderOpen, setMobileOrderOpen] = useState(false);

  // Live vs Virtual Test gateway detection
  const [gatewayStatus, setGatewayStatus] = useState({
    mpesaStkLive: false,
    paypalLive: false,
  });

  // Method-specific form states
  const [mpesaPhone, setMpesaPhone] = useState(draft.phone || '');
  const [tillCode, setTillCode] = useState('');

  // UI feedback states
  const [processing, setProcessing] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState(() =>
    new URLSearchParams(location.search).get('paypalCancelled') === '1'
      ? 'PayPal checkout was cancelled. You can retry or select another payment method.'
      : ''
  );
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchGatewayStatus().then((res) => {
      if (cancelled || !res?.ok || !res.configured) return;
      setGatewayStatus({
        mpesaStkLive: Boolean(res.configured.mpesaStk),
        paypalLive: Boolean(res.configured.paypal),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Complete PayPal order automatically when redirected back from PayPal approval
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const isReturn = params.get('paypalReturn') === '1';
    const isCancelled = params.get('paypalCancelled') === '1';
    const token = params.get('token');
    const bookingRef = params.get('bookingRef');

    if (isCancelled) {
      navigate('/checkout', { replace: true });
      return;
    }

    if (!isReturn || !token || !bookingRef) return;

    let cancelled = false;
    async function finalizePayPal() {
      setProcessing(true);
      setErrorMessage('');
      setStatusMessage('Verifying and capturing your PayPal payment...');

      const res = await capturePayPalOrder({ bookingRef, orderId: token });
      if (cancelled) return;

      setProcessing(false);
      setStatusMessage('');

      if (!res.ok || !res.booking) {
        setErrorMessage(res.error || 'Could not confirm PayPal payment.');
        navigate('/checkout', { replace: true });
        return;
      }

      setActiveBooking(null);
      setLastConfirmedBooking(res.booking);
      setConfirmedBooking(res.booking);
      navigate('/checkout', { replace: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    finalizePayPal();
    return () => {
      cancelled = true;
    };
  }, [location.search, navigate, setActiveBooking, setLastConfirmedBooking]);

  const totals = calculateBookingTotals(draft);
  const amountDueNow = paymentPlan === 'full' ? totals.totalAmount : totals.depositAmount;
  const remainingAfterPayment =
    paymentPlan === 'full' ? 0 : Math.max(0, totals.totalAmount - amountDueNow);

  const hasValidBookingDraft =
    totals.serviceLineItems.length > 0 &&
    Boolean(draft.eventDate) &&
    Boolean(draft.venue && draft.venue.trim().length >= 3) &&
    Boolean(draft.clientName && draft.clientName.trim().length >= 2) &&
    Boolean(draft.phone && draft.phone.trim().length >= 9) &&
    Boolean(draft.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim()));

  const handlePlanChange = (nextPlan) => {
    setPaymentPlan(nextPlan);
    updateDraft({ paymentPlan: nextPlan });
    setErrorMessage('');
  };

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      setErrorMessage('Copy to clipboard was blocked by your browser. Please highlight and copy manually.');
    }
  };

  /**
   * Ensure legal terms are accepted and an authoritative server booking exists
   * (generates real DSC-YYYY-XXXX ref) before initiating any payment channel.
   */
  const ensureServerBooking = async () => {
    if (!termsAccepted) {
      return {
        ok: false,
        error:
          'Please agree to the Booking Terms & Cancellation Policy and Privacy Policy before proceeding.',
      };
    }
    if (activeBooking?.ref && activeBooking.paymentPlan === paymentPlan) {
      return { ok: true, booking: activeBooking };
    }
    const res = await createServerBooking(draft, paymentPlan);
    if (!res.ok || !res.booking) {
      return {
        ok: false,
        error: res.error || 'Unable to lock your booking on the server. Please try again.',
      };
    }
    setActiveBooking(res.booking);
    return { ok: true, booking: res.booking };
  };

  // 1. M-PESA DARAJA STK PUSH HANDLER (LIVE DARAJA OR VIRTUAL TEST MODE)
  const handleMpesaStkPay = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);
    setStatusMessage('Creating your verified booking reference...');

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    setStatusMessage(
      gatewayStatus.mpesaStkLive
        ? `Sending M-Pesa STK Push prompt for ${created.booking.ref}... Check your phone & enter PIN.`
        : `Running virtual M-Pesa STK test for ${created.booking.ref} (no real charge)...`
    );
    const stkRes = await initiateMpesaStkPush({
      bookingRef: created.booking.ref,
      phone: mpesaPhone,
      paymentPlan,
    });

    if (!stkRes.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(stkRes.error);
      return;
    }

    if (stkRes.virtualTest && stkRes.booking) {
      setStatusMessage('Simulating M-Pesa PIN approval & saving receipt...');
      await new Promise((resolve) => setTimeout(resolve, 650));
      setProcessing(false);
      setStatusMessage('');
      setActiveBooking(null);
      setLastConfirmedBooking(stkRes.booking);
      setConfirmedBooking(stkRes.booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setStatusMessage(
      `M-Pesa prompt sent (${created.booking.ref}). Waiting for Safaricom PIN confirmation...`
    );
    const pollRes = await pollMpesaStkStatus({
      bookingRef: created.booking.ref,
      checkoutRequestId: stkRes.checkoutRequestId,
    });

    setProcessing(false);
    setStatusMessage('');

    if (!pollRes.ok || !pollRes.booking) {
      setErrorMessage(pollRes.error || 'M-Pesa payment was not confirmed.');
      return;
    }

    setActiveBooking(null);
    setLastConfirmedBooking(pollRes.booking);
    setConfirmedBooking(pollRes.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 2. M-PESA TILL NUMBER HANDLER (LIVE TILL OR VIRTUAL TEST TILL)
  const handleFillVirtualTillCode = () => {
    const suffix = Math.random().toString(36).slice(2, 7).toUpperCase().padEnd(5, 'X');
    setTillCode(`VTEST${suffix}`);
    setErrorMessage('');
  };

  const handleMpesaTillSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);
    setStatusMessage(
      SITE_CONFIG.payments.mpesaTill.enabled
        ? 'Recording your booking and M-Pesa Till confirmation code...'
        : 'Recording virtual test M-Pesa Till code in database...'
    );

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    const res = await submitMpesaTillCode({
      bookingRef: created.booking.ref,
      transactionCode: tillCode,
      paymentPlan,
      virtualTest: !SITE_CONFIG.payments.mpesaTill.enabled,
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok || !res.booking) {
      setErrorMessage(res.error);
      return;
    }

    setActiveBooking(null);
    setLastConfirmedBooking(res.booking);
    setConfirmedBooking(res.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. PAYPAL ORDERS V2 HANDLER (LIVE PAYPAL OR VIRTUAL TEST MODE)
  const handlePayPalPay = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);
    setStatusMessage(
      gatewayStatus.paypalLive
        ? 'Creating verified booking and connecting to PayPal...'
        : 'Running virtual PayPal USD test (no real charge)...'
    );

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    const res = await createPayPalOrder({
      bookingRef: created.booking.ref,
      paymentPlan,
    });

    if (!res.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(res.error || 'PayPal checkout could not be initialized.');
      return;
    }

    if (res.virtualTest && res.booking) {
      setStatusMessage('Simulating PayPal USD authorization & generating receipt...');
      await new Promise((resolve) => setTimeout(resolve, 650));
      setProcessing(false);
      setStatusMessage('');
      setActiveBooking(null);
      setLastConfirmedBooking(res.booking);
      setConfirmedBooking(res.booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!res.approveUrl) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage('PayPal checkout redirect URL was not returned.');
      return;
    }

    setStatusMessage('Redirecting securely to PayPal...');
    window.location.assign(res.approveUrl);
  };

  // Post-Payment Confirmation, Status Badge & Printable PDF Receipt
  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-24 sm:pb-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ReceiptView
            booking={confirmedBooking}
            onStartNew={() => {
              resetDraft();
              setConfirmedBooking(null);
            }}
          />
        </div>
      </div>
    );
  }

  // Guard: require complete event & guest details from /booking instead of substituting fake defaults
  if (!hasValidBookingDraft && !processing) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-20 text-white">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#141210] p-6 sm:p-10 text-center shadow-2xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#F3DA82]">
              <CalendarCheck2 className="h-6 w-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white">
              Complete Your Event Details First
            </h1>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-lg mx-auto">
              Before proceeding to payment, please select your catering services, event date,
              venue, guest count, and contact details so we can calculate your verified KES total
              and issue an official booking reference.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/booking"
                className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm"
              >
                <span>Open Booking Wizard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { mpesaTill, kesToUsdRate } = SITE_CONFIG.payments;
  const mpesaTillLive = mpesaTill.enabled;
  const activeTillNumber = mpesaTillLive ? mpesaTill.tillNumber : '000000';
  const activeTillBusiness = mpesaTillLive
    ? mpesaTill.businessName
    : 'DYNAMITE SIGNATURE (VIRTUAL TEST TILL)';
  const anyVirtualTestMode =
    !gatewayStatus.mpesaStkLive || !mpesaTillLive || !gatewayStatus.paypalLive;

  const getMethodBadge = (method) => {
    if (method.comingSoon) return 'Coming Soon';
    if (method.id === 'mpesa_stk') return gatewayStatus.mpesaStkLive ? 'Instant' : 'Virtual Test';
    if (method.id === 'mpesa_till') return mpesaTillLive ? 'Till Code' : 'Virtual Test';
    if (method.id === 'paypal') return gatewayStatus.paypalLive ? 'USD' : 'Virtual Test';
    return method.liveBadge;
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-24 sm:pb-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Heading */}
        <div className="py-5 sm:py-6">
          <SectionHeading
            eyebrow="Secure Checkout"
            title="Payment &"
            highlight="Booking Confirmation"
            subtitle="Choose 50% deposit or 100% full settlement in KES, then test or pay via M-Pesa STK, M-Pesa Till, or PayPal."
          />
        </div>

        {/* MOBILE TOP COLLAPSIBLE LIVE ORDER SUMMARY BAR */}
        <div className="lg:hidden mb-5 rounded-2xl border border-[#D4AF37]/35 bg-[#141210] shadow-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileOrderOpen((v) => !v)}
            aria-expanded={mobileOrderOpen}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#D4AF37]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>Due Now ({paymentPlan === 'full' ? '100% Full' : '50% Deposit'})</span>
              </div>
              <p className="mt-0.5 text-lg font-bold text-gold-gradient">
                {formatKES(amountDueNow)}{' '}
                <span className="text-[11px] font-normal text-white/55">
                  ({formatUSDFromKES(amountDueNow)})
                </span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-1.5 text-[11px] font-medium text-[#F3DA82] shrink-0">
              <span>{mobileOrderOpen ? 'Hide' : 'Summary'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  mobileOrderOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {mobileOrderOpen && (
            <div className="border-t border-white/10 bg-[#0F0E0C] px-4 py-3.5 space-y-2.5 text-xs">
              {totals.serviceLineItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-white/80">{item.name}</span>
                  <span className="font-semibold text-[#F3DA82] shrink-0">
                    {formatKES(item.cost)}
                  </span>
                </div>
              ))}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex justify-between gap-2">
                  <span className="text-white/60">+ {extra.name}</span>
                  <span className="text-white/80 shrink-0">{formatKES(extra.cost)}</span>
                </div>
              ))}

              <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-white/60">
                {draft.eventOccasion && (
                  <span className="text-[#F3DA82] font-medium">
                    Occasion: {draft.eventOccasion}
                  </span>
                )}
                <span>Date: {draft.eventDate}</span>
                <span>Guests: {totals.guests}</span>
                <span>Total: {formatKES(totals.totalAmount)}</span>
              </div>

              {remainingAfterPayment > 0 && (
                <p className="rounded-xl border border-[#C8102E]/40 bg-[#C8102E]/10 px-3 py-2 text-[11px] text-rose-100">
                  Remaining Balance: <strong>{formatKES(remainingAfterPayment)}</strong> (due{' '}
                  {getBalanceDueDate(draft.eventDate)})
                </p>
              )}

              <Link
                to="/booking"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D4AF37] pt-1"
              >
                <ArrowLeft className="h-3 w-3" /> Edit services, date or guests
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Checkout Area */}
          <div className="lg:col-span-8 space-y-4">
            {/* STEP 1: COMPACT SIDE-BY-SIDE 2-COLUMN PAYMENT PLAN TOGGLE */}
            <div className="rounded-2xl border border-white/10 bg-[#141210] p-4 sm:p-5 lg:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">1. Payment Option</h2>
                <span className="text-[11px] uppercase tracking-wider text-white/50">
                  {activeBooking?.ref ? `Ref: ${activeBooking.ref}` : 'Live KES'}
                </span>
              </div>

              <div className="mt-3.5 sm:mt-4 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => handlePlanChange('half')}
                  className={`rounded-2xl border p-3.5 sm:p-4 text-left transition ${
                    paymentPlan === 'half'
                      ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_20px_rgba(212,175,55,0.22)]'
                      : 'border-white/15 bg-[#0A0A0A] hover:border-[#D4AF37]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F3DA82]">
                      <span className="sm:hidden">50% Deposit</span>
                      <span className="hidden sm:inline">A) Half Payment (50% Deposit)</span>
                    </span>
                    <span
                      className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 rounded-full border flex items-center justify-center ${
                        paymentPlan === 'half'
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-black'
                          : 'border-white/30'
                      }`}
                    >
                      {paymentPlan === 'half' && <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
                    </span>
                  </div>
                  <p className="mt-2 text-base sm:text-xl font-bold text-white">
                    {formatKES(totals.depositAmount)}
                  </p>
                  <p className="hidden sm:block mt-1 text-[11px] text-white/65">
                    Bal. <strong className="text-white">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                    due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                  </p>
                  <p className="sm:hidden mt-1 text-[10px] text-white/60">
                    Bal. due 3 days prior
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlanChange('full')}
                  className={`rounded-2xl border p-3.5 sm:p-4 text-left transition ${
                    paymentPlan === 'full'
                      ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_20px_rgba(212,175,55,0.22)]'
                      : 'border-white/15 bg-[#0A0A0A] hover:border-[#D4AF37]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#F3DA82]">
                      <span className="sm:hidden">100% Full</span>
                      <span className="hidden sm:inline">B) Full Payment (100%)</span>
                    </span>
                    <span
                      className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 rounded-full border flex items-center justify-center ${
                        paymentPlan === 'full'
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-black'
                          : 'border-white/30'
                      }`}
                    >
                      {paymentPlan === 'full' && <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
                    </span>
                  </div>
                  <p className="mt-2 text-base sm:text-xl font-bold text-white">
                    {formatKES(totals.totalAmount)}
                  </p>
                  <p className="hidden sm:block mt-1 text-[11px] text-white/65">
                    100% settlement today with zero balance &amp; instant Paid receipt.
                  </p>
                  <p className="sm:hidden mt-1 text-[10px] text-emerald-300/90">
                    Zero remaining balance
                  </p>
                </button>
              </div>

              {paymentPlan === 'half' && (
                <p className="sm:hidden mt-3 rounded-xl border border-[#D4AF37]/25 bg-[#0A0A0A] px-3 py-2 text-[11px] text-white/75">
                  Remaining{' '}
                  <strong className="text-[#F3DA82]">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                  due 3 days before event ({getBalanceDueDate(draft.eventDate)}).
                </p>
              )}
            </div>

            {/* STEP 2: 2x2 ON MOBILE -> SINGLE CRISP 4-COL ROW ON LAPTOP */}
            <div className="rounded-2xl border border-white/10 bg-[#141210] p-4 sm:p-5 lg:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h2 className="text-lg font-semibold text-white">2. Payment Method</h2>
                <p className="text-xs text-white/55">
                  M-Pesa STK, Till Number, PayPal, or Bank Transfer
                </p>
              </div>

              {anyVirtualTestMode && (
                <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-[11px] sm:text-xs text-amber-100">
                  <FlaskConical className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                  <span>
                    <strong className="text-amber-200">Virtual Payment Testing Mode:</strong> No
                    real money is charged. Test bookings and receipts still save to your live
                    database so you can verify checkout, receipts, and{' '}
                    <code className="font-mono text-amber-200">/track</code> end-to-end.
                  </span>
                </div>
              )}

              <div className="mt-3.5 sm:mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const active = selectedMethod === method.id;
                  const badgeText = getMethodBadge(method);
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedMethod(method.id);
                        setErrorMessage('');
                      }}
                      className={`flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-[#D4AF37] bg-[#1E1913] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                          : method.comingSoon
                            ? 'border-white/10 bg-[#0A0A0A]/80 opacity-80 hover:border-white/25'
                            : 'border-white/10 bg-[#0A0A0A] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                              : method.comingSoon
                                ? 'border-white/10 bg-[#141210] text-white/50'
                                : 'border-white/15 bg-[#141210] text-[#D4AF37]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${
                            method.comingSoon
                              ? 'bg-white/10 text-white/70'
                              : badgeText === 'Virtual Test'
                                ? 'bg-amber-400/15 text-amber-200 border border-amber-400/30'
                                : 'bg-white/10 text-[#F3DA82]'
                          }`}
                        >
                          {badgeText}
                        </span>
                      </div>

                      <div className="min-w-0 w-full">
                        <p className="text-xs font-semibold text-white leading-snug">
                          {method.shortTitle}
                        </p>
                        <p className="hidden sm:block mt-0.5 text-[11px] text-white/50 line-clamp-1">
                          {method.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Required Terms & Privacy Consent (KDPA 2019 & Deposit Policy) */}
              {selectedMethod !== 'bank_transfer' && (
                <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5">
                  <label className="flex items-start gap-2.5 text-[11px] sm:text-xs text-white/75 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => {
                        setTermsAccepted(e.target.checked);
                        setErrorMessage('');
                      }}
                      className="mt-0.5 rounded accent-[#D4AF37]"
                    />
                    <span>
                      I confirm my event details and agree to the{' '}
                      <Link
                        to="/terms"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#F3DA82] underline hover:text-white"
                      >
                        Booking Terms &amp; Cancellation Policy
                      </Link>{' '}
                      (50% deposit / 3-day balance due) and{' '}
                      <Link
                        to="/privacy"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#F3DA82] underline hover:text-white"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                </div>
              )}

              {/* Alerts */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl sm:rounded-2xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3.5 sm:p-4 text-xs sm:text-sm text-rose-100"
                >
                  <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#C8102E] mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {processing && statusMessage && (
                <div className="mt-5 flex items-center gap-3 rounded-xl sm:rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/12 p-3.5 sm:p-4 text-xs sm:text-sm text-[#F3DA82]">
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 animate-spin text-[#D4AF37]" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {/* PANEL 1: M-PESA STK PUSH (LIVE OR VIRTUAL TEST) */}
              {selectedMethod === 'mpesa_stk' && (
                <form
                  onSubmit={handleMpesaStkPay}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-emerald-500/30 bg-[#0B120E] p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] sm:text-xs font-semibold text-emerald-300">
                      Lipa na M-Pesa Online (STK Push)
                    </span>
                    {!gatewayStatus.mpesaStkLive && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                        <FlaskConical className="h-3 w-3" /> Virtual Test
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/65 leading-relaxed">
                    {gatewayStatus.mpesaStkLive ? (
                      <>
                        Enter your Safaricom M-Pesa number to receive an instant PIN prompt for{' '}
                        <strong className="text-white">{formatKES(amountDueNow)}</strong>.
                      </>
                    ) : (
                      <>
                        Enter any valid Kenyan phone number (e.g.{' '}
                        <span className="font-mono text-white">0712 345 678</span>) to simulate an
                        M-Pesa STK confirmation for{' '}
                        <strong className="text-white">{formatKES(amountDueNow)}</strong> and
                        generate a saved test receipt.
                      </>
                    )}
                  </p>

                  <div>
                    <label
                      htmlFor="mpesa-phone"
                      className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                    >
                      M-Pesa Phone Number *
                    </label>
                    <input
                      id="mpesa-phone"
                      type="tel"
                      required
                      placeholder="0712 345 678 or 254712345678"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-3 sm:px-4 sm:py-3.5 text-sm sm:text-base font-mono text-white placeholder:text-white/35 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 sm:py-4 text-sm sm:text-base disabled:opacity-60"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>
                          {gatewayStatus.mpesaStkLive
                            ? 'Waiting for M-Pesa PIN...'
                            : 'Simulating M-Pesa Test...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="h-4 w-4 shrink-0" />
                        <span>
                          {gatewayStatus.mpesaStkLive
                            ? `Pay Now • ${formatKES(amountDueNow)}`
                            : `Run Virtual M-Pesa Test • ${formatKES(amountDueNow)}`}
                        </span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* PANEL 2: M-PESA TILL NUMBER (LIVE OR VIRTUAL TEST) */}
              {selectedMethod === 'mpesa_till' && (
                <form
                  onSubmit={handleMpesaTillSubmit}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0F0E0C] p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/45 bg-[#17130D] p-3.5 sm:p-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                          M-Pesa Buy Goods Till
                        </p>
                        {!mpesaTillLive && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                            <FlaskConical className="h-2.5 w-2.5" /> Virtual Test
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-lg sm:text-2xl font-bold font-mono tracking-wide text-white break-all">
                        {activeTillNumber}
                      </p>
                      <p className="text-[11px] sm:text-xs text-white/60">{activeTillBusiness}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeTillNumber, 'till')}
                      className="btn-outline-gold inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold w-full sm:w-auto shrink-0"
                    >
                      {copiedKey === 'till' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedKey === 'till' ? 'Copied Till!' : 'Copy Till Number'}</span>
                    </button>
                  </div>

                  {mpesaTillLive ? (
                    <ol className="space-y-1.5 text-xs sm:text-sm text-white/75 list-decimal list-inside rounded-xl bg-[#0A0A0A] p-3.5 sm:p-4 border border-white/10">
                      <li>
                        Open M-Pesa &rarr; <strong className="text-white">Lipa na M-Pesa</strong>{' '}
                        &rarr; <strong className="text-white">Buy Goods</strong>.
                      </li>
                      <li>
                        Till Number:{' '}
                        <strong className="font-mono text-[#F3DA82] break-all">
                          {activeTillNumber}
                        </strong>
                      </li>
                      <li>
                        Amount: <strong className="text-[#F3DA82]">{formatKES(amountDueNow)}</strong>
                        .
                      </li>
                      <li>Enter PIN, then paste your M-Pesa SMS confirmation code below.</li>
                    </ol>
                  ) : (
                    <p className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5 text-xs text-white/70 leading-relaxed">
                      Enter any 8–14 character test code (or tap{' '}
                      <strong className="text-[#F3DA82]">Fill Test Code</strong>) to simulate
                      submitting a Buy Goods Till receipt. Your booking will save with status{' '}
                      <strong className="text-white">Pending Verification</strong> so you can test
                      approval inside <code className="font-mono text-[#F3DA82]">/admin</code>.
                    </p>
                  )}

                  <div>
                    <div className="mb-1.5 sm:mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="till-code"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                      >
                        M-Pesa Transaction Code *
                      </label>
                      {!mpesaTillLive && (
                        <button
                          type="button"
                          onClick={handleFillVirtualTillCode}
                          className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25 transition"
                        >
                          Fill Test Code
                        </button>
                      )}
                    </div>
                    <input
                      id="till-code"
                      type="text"
                      required
                      placeholder={mpesaTillLive ? 'e.g., SLK84X92QP' : 'e.g., VTEST84X92'}
                      value={tillCode}
                      onChange={(e) => setTillCode(e.target.value.toUpperCase())}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-3 sm:px-4 sm:py-3.5 text-sm sm:text-base font-mono uppercase tracking-widest text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 sm:py-4 text-sm sm:text-base disabled:opacity-60"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>
                      {mpesaTillLive
                        ? `Submit Code for Verification (${formatKES(amountDueNow)})`
                        : `Submit Virtual Till Test (${formatKES(amountDueNow)})`}
                    </span>
                  </button>
                </form>
              )}

              {/* PANEL 3: PAYPAL ORDERS V2 (LIVE OR VIRTUAL TEST) */}
              {selectedMethod === 'paypal' && (
                <form
                  onSubmit={handlePayPalPay}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-sky-400/30 bg-[#0B1016] p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-sky-400/30 bg-[#0F1722] p-3.5 sm:p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-sky-300">
                          KES &rarr; USD Conversion
                        </p>
                        {!gatewayStatus.paypalLive && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                            <FlaskConical className="h-2.5 w-2.5" /> Virtual Test
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xl sm:text-2xl font-bold text-white">
                        {formatUSDFromKES(amountDueNow)}
                      </p>
                      <p className="text-[11px] sm:text-xs text-white/60">
                        {formatKES(amountDueNow)} @ 1 USD = KES {kesToUsdRate}
                      </p>
                    </div>
                    <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-[11px] font-medium text-sky-200 self-start">
                      Visa / Mastercard / PayPal
                    </span>
                  </div>

                  <p className="text-xs text-white/65 leading-relaxed">
                    {gatewayStatus.paypalLive ? (
                      <>
                        You will be redirected to PayPal&rsquo;s official checkout page to authorize{' '}
                        <strong className="text-white">{formatUSDFromKES(amountDueNow)}</strong>,
                        then returned here automatically for your official booking receipt.
                      </>
                    ) : (
                      <>
                        Click below to simulate an instant PayPal USD checkout for{' '}
                        <strong className="text-white">{formatUSDFromKES(amountDueNow)}</strong>{' '}
                        with zero real charge. Your test receipt will be saved straight to the
                        database.
                      </>
                    )}
                  </p>

                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full rounded-full bg-[#FFC439] py-3.5 sm:py-4 px-5 text-[#003087] font-bold text-sm sm:text-base shadow-lg transition hover:brightness-105 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                    )}
                    <span>
                      {gatewayStatus.paypalLive ? (
                        <>
                          Continue to <span className="italic font-extrabold">PayPal</span> &bull;{' '}
                          {formatUSDFromKES(amountDueNow)}
                        </>
                      ) : (
                        <>
                          Run Virtual <span className="italic font-extrabold">PayPal</span> Test
                          &bull; {formatUSDFromKES(amountDueNow)}
                        </>
                      )}
                    </span>
                  </button>
                </form>
              )}

              {/* PANEL 4: BANK TRANSFER — COMING SOON */}
              {selectedMethod === 'bank_transfer' && (
                <div className="mt-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0F0E0C] p-5 sm:p-7 text-center space-y-3.5">
                  <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F3DA82]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Coming Soon</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    Direct Bank Transfer (EFT / RTGS) Is Coming Soon
                  </h3>

                  <p className="text-xs sm:text-sm text-white/65 max-w-md mx-auto leading-relaxed">
                    Online corporate bank transfer details and automated transfer-slip verification
                    are launching soon. Please use M-Pesa STK, M-Pesa Till, or PayPal above — or
                    message our Nairobi desk on WhatsApp if your company requires a stamped proforma
                    invoice.
                  </p>

                  <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMethod('mpesa_stk');
                        setErrorMessage('');
                      }}
                      className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>Switch to M-Pesa STK</span>
                    </button>

                    <a
                      href={getWhatsAppUrl(
                        `Hello Chef Daniel! I would like to request a corporate proforma invoice for ${formatKES(amountDueNow)} for my event on ${draft.eventDate} (${totals.guests} guests).`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white/85 hover:border-[#25D366]/60 hover:text-white transition"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                      <span>WhatsApp Proforma Desk</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Order Summary Sidebar (Compact Sticky on Laptop) */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-[#D4AF37]/35 bg-[#141210] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-semibold text-white">Order Summary</h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Server-Verified
              </span>
            </div>

            <div className="space-y-2 text-sm">
              {totals.serviceLineItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-white/80 text-xs">{item.name}</span>
                  <span className="font-medium text-white text-xs shrink-0">
                    {formatKES(item.cost)}
                  </span>
                </div>
              ))}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex justify-between gap-2">
                  <span className="text-white/60 text-xs">+ {extra.name}</span>
                  <span className="text-white/80 text-xs shrink-0">{formatKES(extra.cost)}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#0A0A0A] p-3.5 space-y-1.5 text-xs text-white/70">
              <div className="flex justify-between gap-2">
                <span className="text-white/45">Client</span>
                <span className="text-white font-medium truncate max-w-[170px]">
                  {draft.clientName}
                </span>
              </div>
              {draft.eventOccasion && (
                <div className="flex justify-between gap-2">
                  <span className="text-white/45">Occasion</span>
                  <span className="text-[#F3DA82] font-medium truncate max-w-[160px]">
                    {draft.eventOccasion}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/45">Event Date</span>
                <span className="text-white">{draft.eventDate}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-white/45">Venue</span>
                <span className="text-white truncate max-w-[160px]">{draft.venue}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/45">Guests</span>
                <span className="text-white">{totals.guests}</span>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <div className="flex justify-between text-xs text-white/60">
                <span>Full Booking Value</span>
                <span>{formatKES(totals.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-white/60">
                <span>Payment Plan</span>
                <span className="text-[#F3DA82] font-medium">
                  {paymentPlan === 'full' ? '100% Full' : '50% Deposit'}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                <span className="text-sm font-semibold text-white">Amount Due Now</span>
                <span className="text-2xl font-bold text-gold-gradient">
                  {formatKES(amountDueNow)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-white/50">
                <span>PayPal USD Equivalent</span>
                <span>{formatUSDFromKES(amountDueNow)}</span>
              </div>

              {remainingAfterPayment > 0 && (
                <div className="rounded-xl border border-[#C8102E]/40 bg-[#C8102E]/10 p-3 text-xs text-rose-100 mt-2">
                  Remaining Balance:{' '}
                  <strong className="text-white">{formatKES(remainingAfterPayment)}</strong>
                  <p className="text-[11px] text-rose-200/80 mt-0.5">
                    Due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/booking"
              className="block text-center text-xs text-[#D4AF37] hover:underline pt-2"
            >
              &larr; Modify services, guests, or date
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
