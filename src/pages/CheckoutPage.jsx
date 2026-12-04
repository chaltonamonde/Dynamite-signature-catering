import { useEffect, useRef, useState } from 'react';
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
  CreditCard,
  FileCheck2,
  FileText,
  Globe,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Store,
  Upload,
} from 'lucide-react';
import {
  SITE_CONFIG,
  formatKES,
  formatUSDFromKES,
  getBalanceDueDate,
  getWhatsAppUrl,
} from '../config/config';
import { calculateBookingTotals, useBooking } from '../context/bookingHelpers';
import { useCatalog } from '../context/catalogHelpers';
import {
  capturePayPalOrder,
  createPayPalOrder,
  createServerBooking,
  fetchGatewayStatus,
  initiateMpesaStkPush,
  pollMpesaStkStatus,
  submitBankTransferProof,
  submitMpesaTillCode,
} from '../services/paymentHandlers';
import { BankAccountDetailsCard, MpesaTillDetailsCard } from '../components/ChannelAccountCards';
import LivePaymentTelemetry from '../components/LivePaymentTelemetry';
import ReceiptView from '../components/ReceiptView';
import SectionHeading from '../components/SectionHeading';

const ALL_PAYMENT_METHODS = [
  {
    id: 'mpesa_stk',
    title: 'M-Pesa (STK Push)',
    shortTitle: 'M-Pesa STK',
    subtitle: 'Instant PIN prompt via Safaricom Daraja',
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
    id: 'bank_transfer',
    title: 'Bank Account Transfer',
    shortTitle: 'Bank Account',
    subtitle: 'EFT / PesaLink + Receipt Slip Upload',
    liveBadge: 'Bank EFT',
    icon: Building2,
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
    id: 'concierge_invoice',
    title: 'Reserve & Pay via Concierge Invoice',
    shortTitle: 'Reserve / Invoice',
    subtitle: 'Lock date now & settle via invoice / WhatsApp',
    liveBadge: 'Always Open',
    icon: FileText,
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
  const { services: liveServices } = useCatalog();

  const [paymentPlan, setPaymentPlan] = useState(draft.paymentPlan || 'half');
  const [selectedMethod, setSelectedMethod] = useState(
    SITE_CONFIG.payments.mpesaTill.enabled ? 'mpesa_till' : 'concierge_invoice'
  );
  const [selectedMethod, setSelectedMethod] = useState('mpesa_stk');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [mobileOrderOpen, setMobileOrderOpen] = useState(false);

  const [gatewayStatus, setGatewayStatus] = useState({
    loaded: false,
    mpesaStkLive: false,
    paypalLive: false,
    virtualAllowed: false,
  });

  const [mpesaPhone, setMpesaPhone] = useState(draft.phone || '');
  const [tillCode, setTillCode] = useState('');
  const [bankRefNote, setBankRefNote] = useState('');
  const [bankProofFile, setBankProofFile] = useState(null);

  const [processing, setProcessing] = useState(false);
  const [telemetryStage, setTelemetryStage] = useState(0);
  const [stkWaiting, setStkWaiting] = useState(false);
  const [stkRemainingSec, setStkRemainingSec] = useState(45);
  const stkAbortRef = useRef(false);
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
      const mpesaStkLive = Boolean(res.configured.mpesaStk);
      const paypalLive = Boolean(res.configured.paypal);
      const virtualAllowed = Boolean(res.configured.virtualPaymentsAllowed);
      setGatewayStatus({
        loaded: true,
        mpesaStkLive,
        paypalLive,
        virtualAllowed,
      });
      if (mpesaStkLive) {
        setSelectedMethod('mpesa_stk');
      } else {
        setSelectedMethod('mpesa_till');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const totals = calculateBookingTotals(draft, liveServices);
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

  const handleSwitchMethodFromTelemetry = (nextMethod) => {
    stkAbortRef.current = true;
    setProcessing(false);
    setStkWaiting(false);
    setStatusMessage('');
    setErrorMessage('');
    setSelectedMethod(nextMethod);
  };

  const handleMpesaStkPay = async (e) => {
    e.preventDefault();
    stkAbortRef.current = false;
    setErrorMessage('');
    setProcessing(true);
    setTelemetryStage(0);
    setStkWaiting(false);
    setStkRemainingSec(45);
    setStatusMessage('Creating your verified booking reference...');

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    setTelemetryStage(1);
    setStatusMessage(
      `Sending M-Pesa STK Push prompt for ${created.booking.ref}... Check your phone & enter PIN.`
    );
    const stkRes = await initiateMpesaStkPush({
      bookingRef: created.booking.ref,
      email: created.booking.email,
      phone: mpesaPhone,
      paymentPlan,
    });

    if (!stkRes.ok) {
      setProcessing(false);
      setStkWaiting(false);
      setStatusMessage('');
      setErrorMessage(stkRes.error);
      return;
    }

    if (stkRes.virtualTest && stkRes.booking) {
      setTelemetryStage(2);
      setProcessing(false);
      setStkWaiting(false);
      setStatusMessage('');
      setActiveBooking(null);
      setLastConfirmedBooking(stkRes.booking);
      setConfirmedBooking(stkRes.booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setStkWaiting(true);
    setStatusMessage(
      `Prompt sent to ${mpesaPhone} (${created.booking.ref}). Listening for Safaricom PIN authorization...`
    );
    const pollRes = await pollMpesaStkStatus({
      bookingRef: created.booking.ref,
      checkoutRequestId: stkRes.checkoutRequestId,
      shouldAbort: () => stkAbortRef.current,
      onTick: ({ remainingSeconds }) => setStkRemainingSec(remainingSeconds),
    });

    if (pollRes.state === 'aborted' || stkAbortRef.current) {
      return;
    }

    setProcessing(false);
    setStkWaiting(false);
    setStatusMessage('');

    if (!pollRes.ok || !pollRes.booking) {
      setErrorMessage(pollRes.error || 'M-Pesa payment was not confirmed.');
      return;
    }

    setTelemetryStage(2);
    setActiveBooking(null);
    setLastConfirmedBooking(pollRes.booking);
    setConfirmedBooking(pollRes.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMpesaTillSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);
    setTelemetryStage(0);
    setStkWaiting(false);
    setStatusMessage('Locking your booking reference & verifying Till SMS code...');

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    setTelemetryStage(1);
    setStatusMessage(`Recording M-Pesa Till code ${tillCode.trim().toUpperCase()}...`);
    const res = await submitMpesaTillCode({
      bookingRef: created.booking.ref,
      email: created.booking.email,
      transactionCode: tillCode,
      paymentPlan,
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok || !res.booking) {
      setErrorMessage(res.error);
      return;
    }

    setTelemetryStage(2);
    setActiveBooking(null);
    setLastConfirmedBooking(res.booking);
    setConfirmedBooking(res.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBankTransferSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!bankProofFile) {
      setErrorMessage(
        'Please attach a screenshot or PDF slip of your bank transfer (max 3 MB) before submitting.'
      );
      return;
    }

    setProcessing(true);
    setTelemetryStage(0);
    setStkWaiting(false);
    setStatusMessage('Creating your verified booking reference...');

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    setTelemetryStage(1);
    setStatusMessage(`Uploading bank transfer slip (${bankProofFile.name}) cleanly for verification...`);
    const res = await submitBankTransferProof({
      bookingRef: created.booking.ref,
      email: created.booking.email,
      file: bankProofFile,
      referenceNote: bankRefNote.trim().toUpperCase(),
      paymentPlan,
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok || !res.booking) {
      setErrorMessage(res.error || 'Could not upload bank transfer proof.');
      return;
    }

    setTelemetryStage(2);
    setActiveBooking(null);
    setLastConfirmedBooking(res.booking);
    setConfirmedBooking(res.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePayPalPay = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);
    setStatusMessage('Creating verified booking and connecting to PayPal...');

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    const res = await createPayPalOrder({
      bookingRef: created.booking.ref,
      email: created.booking.email,
      paymentPlan,
    });

    if (!res.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(res.error || 'PayPal checkout could not be initialized.');
      return;
    }

    if (res.virtualTest && res.booking) {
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

  const handleConciergeReserve = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setProcessing(true);
    setStatusMessage('Locking your booking reference and preparing your proforma invoice...');

    const created = await ensureServerBooking();
    setProcessing(false);
    setStatusMessage('');

    if (!created.ok) {
      setErrorMessage(created.error);
      return;
    }

    setActiveBooking(null);
    setLastConfirmedBooking(created.booking);
    setConfirmedBooking(created.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-bg py-10 sm:py-14 pb-24 text-ink">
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

  if (!hasValidBookingDraft && !processing) {
    return (
      <div className="min-h-screen bg-bg py-16 pb-20 text-ink">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-2xl border border-line bg-card p-6 sm:p-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
              <CalendarCheck2 className="h-6 w-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
              Complete Your Event Details First
            </h1>
            <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-lg mx-auto">
              Before proceeding to payment, please select your catering services, event date,
              venue, guest count, and contact details so we can calculate your verified KES total
              and issue an official booking reference.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/booking"
                className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm"
              >
                <span>Open Booking Wizard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                <MessageCircle className="h-4 w-4 text-goldtext" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { kesToUsdRate } = SITE_CONFIG.payments;
  const mpesaStkAvailable = gatewayStatus.mpesaStkLive || gatewayStatus.virtualAllowed;
  const paypalAvailable = gatewayStatus.paypalLive || gatewayStatus.virtualAllowed;

  const availableMethods = ALL_PAYMENT_METHODS.filter((method) => {
    if (method.id === 'mpesa_stk') return mpesaStkAvailable;
    if (method.id === 'paypal') return paypalAvailable;
    return true; // M-Pesa Till, Bank Account Transfer & Concierge Invoice are always visible
    return true; // M-Pesa STK Push, Till, Bank Account Transfer & Concierge Invoice are always visible
  });

  const activeMethodId = availableMethods.some((m) => m.id === selectedMethod)
    ? selectedMethod
    : availableMethods[0]?.id || 'mpesa_till';
    : availableMethods[0]?.id || 'mpesa_stk';

  return (
    <div className="min-h-screen bg-bg pt-8 sm:pt-12 pb-24 sm:pb-16 text-ink">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-4 sm:py-6">
          <SectionHeading
            eyebrow="Secure Checkout"
            title="Payment &"
            highlight="Booking Confirmation"
            subtitle="Choose 50% deposit or 100% full settlement in KES via M-Pesa STK, Till Number, Bank Account Transfer, or PayPal, then dispatch your official receipt on WhatsApp."
          />
        </div>

        {/* Mobile Top Collapsible Order Summary */}
        <div className="lg:hidden mb-5 rounded-2xl border border-line bg-card overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileOrderOpen((v) => !v)}
            aria-expanded={mobileOrderOpen}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-goldtext font-semibold">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-goldtext" />
                <span>Due Now ({paymentPlan === 'full' ? '100% Full' : '50% Deposit'})</span>
              </div>
              <p className="mt-0.5 text-lg font-bold text-ink tabular-nums">
                {formatKES(amountDueNow)}{' '}
                <span className="text-[11px] font-normal text-muted">
                  ({formatUSDFromKES(amountDueNow)})
                </span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-3 py-1.5 text-[11px] font-medium text-ink shrink-0">
              <span>{mobileOrderOpen ? 'Hide' : 'Summary'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${mobileOrderOpen ? 'rotate-180' : ''
                  }`}
              />
            </span>
          </button>

          {mobileOrderOpen && (
            <div className="border-t border-line bg-bg px-4 py-3.5 space-y-2.5 text-xs">
              {totals.serviceLineItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-ink">{item.name}</span>
                  <span className="font-semibold text-goldtext shrink-0 tabular-nums">
                    {formatKES(item.cost)}
                  </span>
                </div>
              ))}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex justify-between gap-2">
                  <span className="text-muted">+ {extra.name}</span>
                  <span className="text-ink shrink-0 tabular-nums">{formatKES(extra.cost)}</span>
                </div>
              ))}

              <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-2.5 text-[11px] text-muted">
                {draft.eventOccasion && (
                  <span className="text-goldtext font-semibold">
                    Occasion: {draft.eventOccasion}
                  </span>
                )}
                <span>Date: {draft.eventDate}</span>
                <span>Guests: {totals.guests}</span>
                <span>Total: {formatKES(totals.totalAmount)}</span>
              </div>

              {remainingAfterPayment > 0 && (
                <p className="rounded-xl border border-line bg-card px-3 py-2 text-[11px] text-ink">
                  Remaining Balance: <strong>{formatKES(remainingAfterPayment)}</strong> (due{' '}
                  {getBalanceDueDate(draft.eventDate)})
                </p>
              )}

              <Link
                to="/booking"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-goldtext pt-1"
              >
                <ArrowLeft className="h-3 w-3" /> Edit services, date or guests
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Checkout Area */}
          <div className="lg:col-span-8 space-y-5">
            {/* 1. Payment Option */}
            <div className="rounded-2xl border border-line bg-card p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-ink">1. Payment Option</h2>
                <span className="text-[11px] uppercase tracking-wider text-muted">
                  {activeBooking?.ref ? `Ref: ${activeBooking.ref}` : 'Live KES'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => handlePlanChange('half')}
                  className={`rounded-xl border p-4 text-left transition ${paymentPlan === 'half'
                      ? 'border-gold bg-bg ring-1 ring-gold'
                      : 'border-line bg-card hover:border-gold/60'
                    }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-goldtext">
                      <span className="sm:hidden">50% Deposit</span>
                      <span className="hidden sm:inline">A) Half Payment (50% Deposit)</span>
                    </span>
                    <span
                      className={`h-5 w-5 shrink-0 rounded-full border flex items-center justify-center ${paymentPlan === 'half'
                          ? 'border-gold bg-gold text-ink'
                          : 'border-line'
                        }`}
                    >
                      {paymentPlan === 'half' && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <p className="mt-2 text-lg sm:text-xl font-bold text-ink tabular-nums">
                    {formatKES(totals.depositAmount)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Bal. <strong className="text-ink">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                    due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlanChange('full')}
                  className={`rounded-xl border p-4 text-left transition ${paymentPlan === 'full'
                      ? 'border-gold bg-bg ring-1 ring-gold'
                      : 'border-line bg-card hover:border-gold/60'
                    }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-goldtext">
                      <span className="sm:hidden">100% Full</span>
                      <span className="hidden sm:inline">B) Full Payment (100%)</span>
                    </span>
                    <span
                      className={`h-5 w-5 shrink-0 rounded-full border flex items-center justify-center ${paymentPlan === 'full'
                          ? 'border-gold bg-gold text-ink'
                          : 'border-line'
                        }`}
                    >
                      {paymentPlan === 'full' && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <p className="mt-2 text-lg sm:text-xl font-bold text-ink tabular-nums">
                    {formatKES(totals.totalAmount)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    100% settlement today with zero balance &amp; instant Paid receipt.
                  </p>
                </button>
              </div>
            </div>

            {/* 2. Payment Method */}
            <div className="rounded-2xl border border-line bg-card p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h2 className="text-lg font-semibold text-ink">2. Payment Method</h2>
                <p className="text-xs text-muted">
                  Select your preferred verified settlement channel
                </p>
              </div>

              <div
                className={`mt-4 grid gap-2.5 ${availableMethods.length <= 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : availableMethods.length === 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-2 lg:grid-cols-3'
                  }`}
              >
                {availableMethods.map((method) => {
                  const Icon = method.icon;
                  const active = activeMethodId === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedMethod(method.id);
                        setErrorMessage('');
                      }}
                      className={`flex min-h-[88px] flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${active
                          ? 'border-gold bg-bg ring-1 ring-gold'
                          : 'border-line bg-card hover:border-gold/60'
                        }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${active
                              ? 'border-gold bg-gold text-ink'
                              : 'border-line bg-bg text-goldtext'
                            }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="rounded-full border border-line bg-bg px-2 py-0.5 text-[9px] font-semibold text-goldtext">
                          {method.liveBadge}
                        </span>
                      </div>

                      <div className="min-w-0 w-full">
                        <p className="text-xs font-semibold text-ink leading-snug">
                          {method.shortTitle}
                        </p>
                        <p className="hidden sm:block mt-0.5 text-[11px] text-muted line-clamp-1">
                          {method.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Terms Checkbox */}
              <div className="mt-4 rounded-xl border border-line bg-bg p-3.5">
                <label
                  htmlFor="checkout-terms-checkbox"
                  className="flex items-start gap-2.5 text-[11px] sm:text-xs text-muted cursor-pointer"
                >
                  <input
                    id="checkout-terms-checkbox"
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => {
                      setTermsAccepted(e.target.checked);
                      setErrorMessage('');
                    }}
                    className="mt-0.5 h-4 w-4 rounded accent-gold"
                  />
                  <span>
                    I confirm my event details and agree to the{' '}
                    <Link
                      to="/terms"
                      target="_blank"
                      rel="noreferrer"
                      className="text-goldtext underline hover:text-ink"
                    >
                      Booking Terms &amp; Cancellation Policy
                    </Link>{' '}
                    (50% deposit / 3-day balance due) and{' '}
                    <Link
                      to="/privacy"
                      target="_blank"
                      rel="noreferrer"
                      className="text-goldtext underline hover:text-ink"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </div>

              {/* Alerts */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-ink bg-bg p-3.5 sm:p-4 text-xs sm:text-sm text-ink"
                >
                  <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-goldtext mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {processing && (
                <div className="mt-5">
                  <LivePaymentTelemetry
                    method={activeMethodId}
                    stageIndex={telemetryStage}
                    statusMessage={statusMessage}
                    amountKes={amountDueNow}
                    reference={activeBooking?.ref || ''}
                    phoneNumber={mpesaPhone}
                    stkWaiting={stkWaiting}
                    remainingSeconds={stkRemainingSec}
                    onSwitchToTill={() => handleSwitchMethodFromTelemetry('mpesa_till')}
                    onSwitchToBank={() => handleSwitchMethodFromTelemetry('bank_transfer')}
                  />
                </div>
              )}

              {/* PANEL 1: M-PESA STK PUSH */}
              {activeMethodId === 'mpesa_stk' && (
                <form
                  onSubmit={handleMpesaStkPay}
                  className="mt-5 space-y-4 rounded-xl border border-line bg-bg p-4 sm:p-6"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-card px-3 py-1 text-xs font-semibold text-goldtext">
                    Lipa na M-Pesa Online (STK Push)
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-card px-3 py-1 text-xs font-semibold text-goldtext">
                      Lipa na M-Pesa Online (STK Push)
                    </span>
                    <span className="rounded-full border border-line bg-card px-2.5 py-0.5 text-[10px] font-semibold text-goldtext">
                      {gatewayStatus.mpesaStkLive
                        ? 'Daraja Live Ready'
                        : gatewayStatus.virtualAllowed
                          ? 'Staging STK Test'
                          : 'Daraja Keys Needed'}
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">
                    Enter your Safaricom M-Pesa number to receive an instant PIN prompt for{' '}
                    Enter your Safaricom M-Pesa number below to send an instant STK PIN prompt to
                    your phone for{' '}
                    <strong className="text-ink">{formatKES(amountDueNow)}</strong>.
                  </p>
                  {gatewayStatus.loaded &&
                    !gatewayStatus.mpesaStkLive &&
                    !gatewayStatus.virtualAllowed && (
                      <p className="rounded-xl border border-gold/50 bg-card px-3.5 py-2.5 text-[11px] text-muted leading-relaxed">
                        Live Safaricom prompts require{' '}
                        <code className="font-mono text-ink">MPESA_CONSUMER_KEY</code>,{' '}
                        <code className="font-mono text-ink">MPESA_CONSUMER_SECRET</code>,{' '}
                        <code className="font-mono text-ink">MPESA_SHORTCODE</code>,{' '}
                        <code className="font-mono text-ink">MPESA_PASSKEY</code>,{' '}
                        <code className="font-mono text-ink">MPESA_CALLBACK_URL</code> &amp;{' '}
                        <code className="font-mono text-ink">MPESA_CALLBACK_SECRET</code> on the
                        server. You can still test the trigger or switch to Till / Bank anytime.
                      </p>
                    )}

                  <div>
                    <label
                      htmlFor="mpesa-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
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
                      className="min-h-[48px] w-full rounded-xl border border-line bg-card px-4 py-3 text-sm sm:text-base font-mono text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold pay-btn-shimmer w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm sm:text-base disabled:opacity-60"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Waiting for M-Pesa PIN...</span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="h-4 w-4 shrink-0" />
                        <span>Pay Now &bull; {formatKES(amountDueNow)}</span>
                        <span>Send M-Pesa STK Push &bull; {formatKES(amountDueNow)}</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* PANEL 2: M-PESA BUY GOODS TILL */}
              {activeMethodId === 'mpesa_till' && (
                <form
                  onSubmit={handleMpesaTillSubmit}
                  className="mt-5 space-y-4 rounded-xl border border-line bg-bg p-4 sm:p-6"
                >
                  <MpesaTillDetailsCard
                    amountKes={amountDueNow}
                    referenceLabel={activeBooking?.ref || 'New Booking'}
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                  />

                  <div>
                    <label
                      htmlFor="till-code"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                    >
                      M-Pesa Transaction Code *
                    </label>
                    <input
                      id="till-code"
                      type="text"
                      required
                      placeholder="e.g., SLK84X92QP"
                      value={tillCode}
                      onChange={(e) => setTillCode(e.target.value.toUpperCase())}
                      className="min-h-[48px] w-full rounded-xl border border-line bg-card px-4 py-3 text-sm sm:text-base font-mono uppercase tracking-widest text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold pay-btn-shimmer w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm sm:text-base disabled:opacity-60"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>Verify Till Code &amp; Get Receipt ({formatKES(amountDueNow)})</span>
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedMethod('mpesa_stk')}
                      className="text-xs font-semibold text-goldtext underline hover:text-ink"
                    >
                      Prefer an automatic M-Pesa PIN popup? Send M-Pesa STK Push instead &rarr;
                    </button>
                  </div>
                </form>
              )}

              {/* PANEL 3: BANK ACCOUNT TRANSFER + SLIP PROOF UPLOAD */}
              {activeMethodId === 'bank_transfer' && (
                <form
                  onSubmit={handleBankTransferSubmit}
                  className="mt-5 space-y-4 rounded-xl border border-line bg-bg p-4 sm:p-6"
                >
                  <BankAccountDetailsCard
                    amountKes={amountDueNow}
                    referenceLabel={activeBooking?.ref || 'Booking Deposit'}
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="bank-ref-note"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                      >
                        Bank / PesaLink Reference (Optional)
                      </label>
                      <input
                        id="bank-ref-note"
                        type="text"
                        placeholder="e.g., FT26045K89X"
                        value={bankRefNote}
                        onChange={(e) => setBankRefNote(e.target.value.toUpperCase())}
                        className="min-h-[48px] w-full rounded-xl border border-line bg-card px-4 py-3 text-xs sm:text-sm font-mono uppercase tracking-wider text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="bank-proof-upload"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                      >
                        Upload Transfer Receipt / Slip *
                      </label>
                      <label
                        htmlFor="bank-proof-upload"
                        className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed px-3.5 py-2.5 text-xs transition ${bankProofFile
                            ? 'border-gold bg-card text-ink'
                            : 'border-line bg-card text-muted hover:border-gold'
                          }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0 truncate">
                          {bankProofFile ? (
                            <FileCheck2 className="h-4 w-4 shrink-0 text-goldtext" aria-hidden="true" />
                          ) : (
                            <Upload className="h-4 w-4 shrink-0 text-goldtext" aria-hidden="true" />
                          )}
                          <span className="truncate font-medium">
                            {bankProofFile ? bankProofFile.name : 'Choose PDF, PNG, JPG or WEBP'}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-semibold text-goldtext">
                          Max 3 MB
                        </span>
                        <input
                          id="bank-proof-upload"
                          type="file"
                          accept=".pdf,image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const selected = e.target.files?.[0] || null;
                            setBankProofFile(selected);
                            setErrorMessage('');
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold pay-btn-shimmer w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm sm:text-base disabled:opacity-60"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>Submit Bank Receipt &amp; Proceed ({formatKES(amountDueNow)})</span>
                  </button>
                </form>
              )}

              {/* PANEL 3: PAYPAL ORDERS V2 */}
              {activeMethodId === 'paypal' && (
                <form
                  onSubmit={handlePayPalPay}
                  className="mt-5 space-y-4 rounded-xl border border-line bg-bg p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-line bg-card p-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-goldtext font-semibold">
                        KES &rarr; USD Conversion
                      </p>
                      <p className="mt-1 text-xl sm:text-2xl font-bold text-ink tabular-nums">
                        {formatUSDFromKES(amountDueNow)}
                      </p>
                      <p className="text-xs text-muted">
                        {formatKES(amountDueNow)} @ 1 USD = KES {kesToUsdRate}
                      </p>
                    </div>
                    <span className="rounded-full border border-line bg-bg px-3 py-1 text-[11px] font-medium text-ink self-start">
                      Visa / Mastercard / PayPal
                    </span>
                  </div>

                  <p className="text-xs text-muted leading-relaxed">
                    You will be redirected to PayPal&rsquo;s official checkout page to authorize{' '}
                    <strong className="text-ink">{formatUSDFromKES(amountDueNow)}</strong>, then
                    returned here automatically for your official booking receipt.
                  </p>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold w-full min-h-[48px] rounded-full py-3.5 px-5 font-bold text-sm sm:text-base disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                    )}
                    <span>
                      Continue to <span className="italic font-extrabold">PayPal</span> &bull;{' '}
                      {formatUSDFromKES(amountDueNow)}
                    </span>
                  </button>
                </form>
              )}

              {/* PANEL 4: RESERVE & PAY VIA CONCIERGE INVOICE */}
              {activeMethodId === 'concierge_invoice' && (
                <form
                  onSubmit={handleConciergeReserve}
                  className="mt-5 space-y-4 rounded-xl border border-line bg-bg p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Official Booking &amp; Proforma Invoice</span>
                    </span>
                    <span className="text-xs font-bold text-goldtext tabular-nums">
                      Due Now: {formatKES(amountDueNow)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    Lock in your booking reference immediately and generate your printable proforma
                    invoice. Chef Daniel&rsquo;s Nairobi accounts desk will confirm payment via
                    official M-Pesa or corporate EFT directly with you.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={processing}
                      className="btn-gold w-full min-h-[48px] sm:flex-1 inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-5 text-sm font-semibold disabled:opacity-60"
                    >
                      {processing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      )}
                      <span>Generate Official Booking &amp; Invoice</span>
                    </button>

                    <a
                      href={getWhatsAppUrl(
                        `Hello Chef Daniel! I am booking catering for ${draft.eventDate} (${totals.guests} guests, ${formatKES(amountDueNow)} due now) and would like official M-Pesa / Bank payment details.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline-gold min-h-[48px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-semibold"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-goldtext" />
                      <span>WhatsApp Desk</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Order Summary Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-line bg-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-semibold text-ink">Order Summary</h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-goldtext">
                <ShieldCheck className="h-3.5 w-3.5" /> Server-Verified
              </span>
            </div>

            <div className="space-y-2 text-sm">
              {totals.serviceLineItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-ink text-xs">{item.name}</span>
                  <span className="font-medium text-ink text-xs shrink-0 tabular-nums">
                    {formatKES(item.cost)}
                  </span>
                </div>
              ))}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex justify-between gap-2">
                  <span className="text-muted text-xs">+ {extra.name}</span>
                  <span className="text-ink text-xs shrink-0 tabular-nums">{formatKES(extra.cost)}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-line bg-bg p-3.5 space-y-1.5 text-xs text-muted">
              <div className="flex justify-between gap-2">
                <span>Client</span>
                <span className="text-ink font-medium truncate max-w-[170px]">
                  {draft.clientName}
                </span>
              </div>
              {draft.eventOccasion && (
                <div className="flex justify-between gap-2">
                  <span>Occasion</span>
                  <span className="text-goldtext font-medium truncate max-w-[160px]">
                    {draft.eventOccasion}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Event Date</span>
                <span className="text-ink">{draft.eventDate}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Venue</span>
                <span className="text-ink truncate max-w-[160px]">{draft.venue}</span>
              </div>
              <div className="flex justify-between">
                <span>Guests</span>
                <span className="text-ink">{totals.guests}</span>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-line pt-4">
              <div className="flex justify-between text-xs text-muted">
                <span>Full Booking Value</span>
                <span className="tabular-nums">{formatKES(totals.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span>Payment Plan</span>
                <span className="text-goldtext font-semibold">
                  {paymentPlan === 'full' ? '100% Full' : '50% Deposit'}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <span className="text-sm font-semibold text-ink">Amount Due Now</span>
                <span className="text-2xl font-bold text-goldtext tabular-nums">
                  {formatKES(amountDueNow)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span>PayPal USD Equivalent</span>
                <span>{formatUSDFromKES(amountDueNow)}</span>
              </div>

              {remainingAfterPayment > 0 && (
                <div className="rounded-xl border border-line bg-bg p-3 text-xs text-ink mt-2">
                  Remaining Balance:{' '}
                  <strong>{formatKES(remainingAfterPayment)}</strong>
                  <p className="text-[11px] text-muted mt-0.5">
                    Due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/booking"
              className="block text-center text-xs font-semibold text-goldtext hover:underline pt-2"
            >
              &larr; Modify services, guests, or date
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
