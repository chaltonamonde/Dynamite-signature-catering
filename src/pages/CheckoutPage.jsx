import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  Check,
  ChevronDown,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import {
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
import PageHeroBanner from '../components/PageHeroBanner';
import PremiumPaymentConsole from '../components/PremiumPaymentConsole';
import ReceiptView from '../components/ReceiptView';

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
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [phaseStep, setPhaseStep] = useState(0);
  const [stkActive, setStkActive] = useState(false);
  const [stkRemainingSec, setStkRemainingSec] = useState(45);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState(() =>
    new URLSearchParams(location.search).get('paypalCancelled') === '1'
      ? 'PayPal checkout was cancelled. You can retry or select another payment method.'
      : ''
  );
  const stkAbortRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetchGatewayStatus().then((res) => {
      if (cancelled || !res?.ok || !res.configured) return;
      setGatewayStatus({
        loaded: true,
        mpesaStkLive: Boolean(res.configured.mpesaStk),
        paypalLive: Boolean(res.configured.paypal),
        virtualAllowed: Boolean(res.configured.virtualPaymentsAllowed),
      });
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
      setPhaseStep(1);
      setErrorMessage('');
      setStatusMessage('Verifying and capturing your PayPal settlement...');

      const res = await capturePayPalOrder({ bookingRef, orderId: token });
      if (cancelled) return;

      setProcessing(false);
      setStatusMessage('');

      if (!res.ok || !res.booking) {
        setErrorMessage(res.error || 'Could not confirm PayPal payment.');
        navigate('/checkout', { replace: true });
        return;
      }

      setPhaseStep(2);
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

  const ensureServerBooking = async () => {
    if (!termsAccepted) {
      return {
        ok: false,
        error:
          'Please agree to the Booking Terms & Cancellation Policy and Privacy Policy first.',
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

  const finalizeBookingReceipt = (booking) => {
    setPhaseStep(2);
    setProcessing(false);
    setStkActive(false);
    setStatusMessage('');
    setActiveBooking(null);
    setLastConfirmedBooking(booking);
    setConfirmedBooking(booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    stkAbortRef.current = false;
    setErrorMessage('');

    if (selectedMethod === 'bank_transfer' && !bankProofFile) {
      setErrorMessage('Please attach a PDF, PNG, JPG or WEBP bank transfer slip (max 3 MB).');
      return;
    }

    setProcessing(true);
    setPhaseStep(0);
    setStkActive(false);
    setStkRemainingSec(45);
    setStatusMessage('Locking verified booking reference...');

    const created = await ensureServerBooking();
    if (!created.ok) {
      setProcessing(false);
      setStatusMessage('');
      setErrorMessage(created.error);
      return;
    }

    setPhaseStep(1);

    if (selectedMethod === 'mpesa_stk') {
      setStatusMessage(
        `Connecting to Safaricom Daraja for ${created.booking.ref}... Check your handset.`
      );
      const stkRes = await initiateMpesaStkPush({
        bookingRef: created.booking.ref,
        email: created.booking.email,
        phone: mpesaPhone,
        paymentPlan,
      });

      if (!stkRes.ok) {
        setProcessing(false);
        setStkActive(false);
        setStatusMessage('');
        setErrorMessage(stkRes.error);
        return;
      }

      if (stkRes.virtualTest && stkRes.booking) {
        finalizeBookingReceipt(stkRes.booking);
        return;
      }

      setStkActive(true);
      setStatusMessage(
        `PIN prompt sent to ${mpesaPhone} (${created.booking.ref}). Listening for M-Pesa callback...`
      );
      const pollRes = await pollMpesaStkStatus({
        bookingRef: created.booking.ref,
        checkoutRequestId: stkRes.checkoutRequestId,
        shouldAbort: () => stkAbortRef.current,
        onTick: ({ remainingSeconds }) => setStkRemainingSec(remainingSeconds),
      });

      if (pollRes.state === 'aborted' || stkAbortRef.current) return;

      if (!pollRes.ok || !pollRes.booking) {
        setProcessing(false);
        setStkActive(false);
        setStatusMessage('');
        setErrorMessage(pollRes.error || 'M-Pesa STK confirmation timed out or was cancelled.');
        return;
      }

      finalizeBookingReceipt(pollRes.booking);
      return;
    }

    if (selectedMethod === 'mpesa_till') {
      setStatusMessage(`Verifying M-Pesa Till code ${tillCode.trim().toUpperCase()}...`);
      const res = await submitMpesaTillCode({
        bookingRef: created.booking.ref,
        email: created.booking.email,
        transactionCode: tillCode,
        paymentPlan,
      });
      if (!res.ok || !res.booking) {
        setProcessing(false);
        setStatusMessage('');
        setErrorMessage(res.error);
        return;
      }
      finalizeBookingReceipt(res.booking);
      return;
    }

    if (selectedMethod === 'bank_transfer') {
      setStatusMessage(`Uploading encrypted bank receipt (${bankProofFile.name})...`);
      const res = await submitBankTransferProof({
        bookingRef: created.booking.ref,
        email: created.booking.email,
        file: bankProofFile,
        referenceNote: bankRefNote.trim().toUpperCase(),
        paymentPlan,
      });
      if (!res.ok || !res.booking) {
        setProcessing(false);
        setStatusMessage('');
        setErrorMessage(res.error || 'Unable to upload bank transfer proof.');
        return;
      }
      finalizeBookingReceipt(res.booking);
      return;
    }

    if (selectedMethod === 'paypal') {
      setStatusMessage('Connecting securely to PayPal Checkout...');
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
        finalizeBookingReceipt(res.booking);
        return;
      }
      if (!res.approveUrl) {
        setProcessing(false);
        setStatusMessage('');
        setErrorMessage('PayPal redirect URL was not returned.');
        return;
      }
      window.location.assign(res.approveUrl);
      return;
    }

    // Concierge Invoice fallback
    finalizeBookingReceipt(created.booking);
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
      <div className="min-h-screen bg-bg pb-20 text-ink">
        <PageHeroBanner
          compact
          breadcrumbLabel="Payment & Checkout"
          eyebrow="Direct Settlement & Receipt"
          title="Express"
          highlight="Payment Console"
          subtitle="Lock your catering event date with verified M-Pesa STK Push, Buy Goods Till, PayPal, or Bank Transfer."
        />
        <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-line bg-card p-6 sm:p-10 text-center space-y-4 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
              <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
              Complete Your Event Details First
            </h2>
            <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-lg mx-auto">
              Please choose your services, date, venue, and contact info first so we can lock your
              KES total and send your M-Pesa STK prompt or official receipt.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/booking"
                className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm"
              >
                <span>Open Booking Wizard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                <MessageCircle className="h-4 w-4 text-goldtext" aria-hidden="true" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const bookingFallbackWa = getWhatsAppUrl(
    `Hello Dynamite Signature Catering! I am finalizing payment for ${draft.eventOccasion || 'Event'} on ${draft.eventDate} (${totals.guests} guests · ${formatKES(amountDueNow)}).`
  );

  return (
    <div className="min-h-screen bg-bg pb-24 sm:pb-16 text-ink">
      {/* Option-A Architectural Page Hero — aligned 8+4 with Payment Terminal & Summary */}
      <PageHeroBanner
        compact
        breadcrumbLabel="Checkout & Payment"
        eyebrow="Direct Settlement & Receipt"
        title="Express"
        highlight="Payment Console"
        subtitle="Choose 50% deposit or 100% full settlement, trigger M-Pesa STK directly or settle via Till / Bank Transfer, and dispatch your receipt straight to WhatsApp."
        leftColClass="lg:col-span-8"
        rightColClass="lg:col-span-4"
        aside={
          <div className="rounded-2xl border border-gold/35 bg-card p-5 space-y-2.5 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Server-Verified Rails
              </span>
              <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-ink">
                KES / USD
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-xs text-muted">Amount Due Now</span>
              <span className="text-xl font-bold text-goldtext tabular-nums">
                {formatKES(amountDueNow)}
              </span>
            </div>
            <p className="text-[11px] text-muted">
              Instant M-Pesa STK Push &bull; Buy Goods Till &bull; PayPal &bull; Bank EFT
            </p>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">

        {/* Mobile Collapsible Order Summary */}
        <div className="lg:hidden mb-5 rounded-2xl border border-line bg-card overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileOrderOpen((v) => !v)}
            aria-expanded={mobileOrderOpen}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-goldtext font-semibold">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-goldtext" aria-hidden="true" />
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
              <span>{mobileOrderOpen ? 'Hide' : 'Details'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  mobileOrderOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </span>
          </button>

          {mobileOrderOpen && (
            <div className="border-t border-line bg-bg px-4 py-3.5 space-y-2 text-xs">
              {totals.serviceLineItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-ink">{item.name}</span>
                  <span className="font-semibold text-goldtext tabular-nums">
                    {formatKES(item.cost)}
                  </span>
                </div>
              ))}
              {totals.extraLineItems.map((extra) => (
                <div key={extra.id} className="flex justify-between gap-2">
                  <span className="text-muted">+ {extra.name}</span>
                  <span className="text-ink tabular-nums">{formatKES(extra.cost)}</span>
                </div>
              ))}
              <Link
                to="/booking"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-goldtext pt-1"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Edit services, date or guests
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Direct Payment Console */}
          <div className="lg:col-span-8 space-y-5">
            {/* 1. Payment Plan (50% Deposit vs 100% Full) */}
            <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base sm:text-lg font-semibold text-ink">1. Settlement Plan</h2>
                {activeBooking?.ref && (
                  <span className="rounded-full border border-gold bg-bg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-goldtext">
                    {activeBooking.ref}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handlePlanChange('half')}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    paymentPlan === 'half'
                      ? 'border-gold bg-bg ring-1 ring-gold'
                      : 'border-line bg-card hover:border-gold/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-goldtext">
                      50% Deposit
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        paymentPlan === 'half'
                          ? 'border-gold bg-gold text-ink'
                          : 'border-line'
                      }`}
                    >
                      {paymentPlan === 'half' && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-base sm:text-xl font-bold text-ink tabular-nums">
                    {formatKES(totals.depositAmount)}
                  </p>
                  <p className="mt-0.5 text-[10px] sm:text-[11px] text-muted">
                    Bal. {formatKES(totals.remainingIfHalf)} due 3 days prior
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlanChange('full')}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    paymentPlan === 'full'
                      ? 'border-gold bg-bg ring-1 ring-gold'
                      : 'border-line bg-card hover:border-gold/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-goldtext">
                      100% Full Pay
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        paymentPlan === 'full'
                          ? 'border-gold bg-gold text-ink'
                          : 'border-line'
                      }`}
                    >
                      {paymentPlan === 'full' && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-base sm:text-xl font-bold text-ink tabular-nums">
                    {formatKES(totals.totalAmount)}
                  </p>
                  <p className="mt-0.5 text-[10px] sm:text-[11px] text-muted">
                    Zero balance &amp; instant Paid seal
                  </p>
                </button>
              </div>
            </div>

            {/* 2. Unified Direct Payment Terminal */}
            <form
              onSubmit={handleSubmitPayment}
              className="rounded-2xl border border-line bg-card p-4 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-ink">
                  2. Trigger Payment &amp; Get Receipt
                </h2>
                <span className="text-[11px] text-muted font-medium">
                  Instant STK &bull; Till &bull; Bank
                </span>
              </div>

              <PremiumPaymentConsole
                mode="booking"
                amountKes={amountDueNow}
                reference={activeBooking?.ref || ''}
                selectedMethod={selectedMethod}
                onSelectMethod={(next) => {
                  setSelectedMethod(next);
                  setErrorMessage('');
                }}
                gatewayStatus={gatewayStatus}
                mpesaPhone={mpesaPhone}
                onChangeMpesaPhone={setMpesaPhone}
                tillCode={tillCode}
                onChangeTillCode={setTillCode}
                bankRef={bankRefNote}
                onChangeBankRef={setBankRefNote}
                bankFile={bankProofFile}
                onChangeBankFile={(f) => {
                  setBankProofFile(f);
                  setErrorMessage('');
                }}
                termsAccepted={termsAccepted}
                onToggleTerms={(val) => {
                  setTermsAccepted(val);
                  setErrorMessage('');
                }}
                processing={processing}
                phaseStep={phaseStep}
                stkActive={stkActive}
                remainingSec={stkRemainingSec}
                statusText={statusMessage}
                errorText={errorMessage}
                fallbackWhatsAppUrl={bookingFallbackWa}
                onAbortToMethod={(next) => {
                  stkAbortRef.current = true;
                  setProcessing(false);
                  setStkActive(false);
                  setStatusMessage('');
                  setErrorMessage('');
                  setSelectedMethod(next);
                }}
              />
            </form>
          </div>

          {/* Right Order Summary Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-line bg-card p-5 space-y-4 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-semibold text-ink">Order Summary</h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-goldtext">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Server-Verified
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
                  <span className="text-ink text-xs shrink-0 tabular-nums">
                    {formatKES(extra.cost)}
                  </span>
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
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <span className="text-sm font-semibold text-ink">Amount Due Now</span>
                <span className="text-2xl font-bold text-goldtext tabular-nums">
                  {formatKES(amountDueNow)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span>USD Equivalent</span>
                <span>{formatUSDFromKES(amountDueNow)}</span>
              </div>
              {remainingAfterPayment > 0 && (
                <div className="rounded-xl border border-line bg-bg p-3 text-xs text-ink mt-2">
                  Balance: <strong>{formatKES(remainingAfterPayment)}</strong>
                  <p className="text-[11px] text-muted mt-0.5">
                    Due 3 days prior ({getBalanceDueDate(draft.eventDate)}).
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/booking"
              className="block text-center text-xs font-semibold text-goldtext hover:underline pt-1"
            >
              &larr; Modify services, guests, or date
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
