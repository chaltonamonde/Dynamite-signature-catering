import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  CreditCard,
  Globe,
  Loader2,
  Lock,
  Smartphone,
  Store,
  Upload,
} from 'lucide-react';
import {
  SITE_CONFIG,
  formatKES,
  formatUSDFromKES,
  getBalanceDueDate,
} from '../config/config';
import { calculateBookingTotals, useBooking } from '../context/bookingHelpers';
import {
  initiateMpesaStkPush,
  processPayPalSandboxCheckout,
  submitBankTransferProof,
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
    badge: 'Instant',
    icon: Smartphone,
  },
  {
    id: 'mpesa_till',
    title: 'M-Pesa Till Number',
    shortTitle: 'M-Pesa Till',
    subtitle: 'Lipa na M-Pesa • Buy Goods & Services',
    badge: 'Till Code',
    icon: Store,
  },
  {
    id: 'paypal',
    title: 'PayPal (USD)',
    shortTitle: 'PayPal USD',
    subtitle: 'Cards & PayPal Balance • Diaspora / Intl',
    badge: 'Sandbox',
    icon: Globe,
  },
  {
    id: 'bank_transfer',
    title: 'Bank Transfer',
    shortTitle: 'Bank EFT',
    subtitle: 'EFT / RTGS / PesaLink + Upload Proof',
    badge: 'Corporate',
    icon: Building2,
  },
];

export default function CheckoutPage() {
  const { draft, updateDraft, resetDraft, recordBooking } = useBooking();

  const [paymentPlan, setPaymentPlan] = useState(draft.paymentPlan || 'half');
  const [selectedMethod, setSelectedMethod] = useState('mpesa_stk');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [mobileOrderOpen, setMobileOrderOpen] = useState(false);

  // Method-specific form states
  const [mpesaPhone, setMpesaPhone] = useState(draft.phone || '');
  const [simulateStkFail, setSimulateStkFail] = useState(false);
  const [tillCode, setTillCode] = useState('');
  const [paypalEmail, setPaypalEmail] = useState(draft.email || '');
  const [bankRefNote, setBankRefNote] = useState('');
  const [proofFile, setProofFile] = useState(null);

  // Quick client fields fallback if user visited /checkout directly
  const [quickName, setQuickName] = useState(draft.clientName || '');
  const [quickEmail, setQuickEmail] = useState(draft.email || '');

  // UI feedback states
  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [defaultFutureDate] = useState(
    () => new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );

  const totals = calculateBookingTotals(draft);
  const amountDueNow = paymentPlan === 'full' ? totals.totalAmount : totals.depositAmount;
  const remainingAfterPayment =
    paymentPlan === 'full' ? 0 : Math.max(0, totals.totalAmount - amountDueNow);

  const effectiveDraft = {
    ...draft,
    clientName: draft.clientName || quickName || 'Nairobi Guest',
    email: draft.email || quickEmail || 'guest@example.co.ke',
    phone: draft.phone || mpesaPhone || SITE_CONFIG.brand.phoneDisplay,
    eventDate: draft.eventDate || defaultFutureDate,
    venue: draft.venue || 'Nairobi, Kenya',
  };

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
      // Clipboard fallback ignored
    }
  };

  // 1. M-PESA STK PUSH HANDLER
  const handleMpesaStkPay = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('Sending M-Pesa STK Push prompt to your phone... Check handset & enter PIN.');
    setProcessing(true);

    // TODO: Backend Daraja API call happens inside initiateMpesaStkPush()
    const res = await initiateMpesaStkPush({
      phone: mpesaPhone,
      amountKES: amountDueNow,
      bookingRef: 'PENDING-REF',
      simulateFailure: simulateStkFail,
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }

    const booking = recordBooking({
      customDraft: { ...effectiveDraft, phone: mpesaPhone || effectiveDraft.phone },
      paymentPlan,
      paymentMethod: 'M-Pesa STK Push',
      amountPaid: amountDueNow,
      status: paymentPlan === 'full' ? 'Paid' : 'Deposit Paid',
      transactionRef: res.transactionRef,
    });
    setConfirmedBooking(booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 2. M-PESA TILL NUMBER HANDLER
  const handleMpesaTillSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('Logging your M-Pesa confirmation code for verification...');
    setProcessing(true);

    // TODO: Connect C2B Till verification endpoint inside submitMpesaTillCode()
    const res = await submitMpesaTillCode({
      transactionCode: tillCode,
      amountKES: amountDueNow,
      bookingRef: 'PENDING-REF',
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }

    const booking = recordBooking({
      customDraft: effectiveDraft,
      paymentPlan,
      paymentMethod: 'M-Pesa Till Number',
      amountPaid: amountDueNow,
      status: 'Pending Verification',
      transactionRef: res.transactionRef,
    });
    setConfirmedBooking(booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. PAYPAL SANDBOX HANDLER
  const handlePayPalPay = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('Connecting to PayPal Sandbox Checkout...');
    setProcessing(true);

    // TODO: Replace with live PayPal JS SDK order capture inside processPayPalSandboxCheckout()
    const res = await processPayPalSandboxCheckout({
      amountKES: amountDueNow,
      bookingRef: 'PENDING-REF',
      payerEmail: paypalEmail,
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok) {
      setErrorMessage(res.error || 'PayPal checkout could not be completed.');
      return;
    }

    const booking = recordBooking({
      customDraft: { ...effectiveDraft, email: paypalEmail || effectiveDraft.email },
      paymentPlan,
      paymentMethod: 'PayPal (USD)',
      amountPaid: amountDueNow,
      status: paymentPlan === 'full' ? 'Paid' : 'Deposit Paid',
      transactionRef: res.transactionRef,
    });
    setConfirmedBooking(booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 4. BANK TRANSFER HANDLER
  const handleBankTransferSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('Uploading bank transfer proof securely...');
    setProcessing(true);

    // TODO: Upload proof file to Cloud Storage / S3 inside submitBankTransferProof()
    const res = await submitBankTransferProof({
      fileName: proofFile?.name || '',
      referenceNote: bankRefNote,
      amountKES: amountDueNow,
      bookingRef: 'PENDING-REF',
    });

    setProcessing(false);
    setStatusMessage('');

    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }

    const booking = recordBooking({
      customDraft: effectiveDraft,
      paymentPlan,
      paymentMethod: 'Bank Transfer',
      amountPaid: amountDueNow,
      status: 'Pending Verification',
      transactionRef: res.transactionRef,
      proofFileName: res.proofFileName,
    });
    setConfirmedBooking(booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Post-Payment Confirmation, Status Badge & Printable PDF Receipt
  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-28 pb-24 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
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

  const { mpesaTill, bankTransfer, paypal, kesToUsdRate } = SITE_CONFIG.payments;

  const fullBankCopyText = [
    `Bank Name: ${bankTransfer.bankName}`,
    `Account Name: ${bankTransfer.accountName}`,
    `Account Number: ${bankTransfer.accountNumber}`,
    `Branch: ${bankTransfer.branch}`,
    `SWIFT Code: ${bankTransfer.swiftCode}`,
    `Amount Due: ${formatKES(amountDueNow)}`,
  ].join('\n');

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-28 pb-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Heading */}
        <div className="py-5 sm:py-10">
          <SectionHeading
            eyebrow="Secure Checkout"
            title="Payment &"
            highlight="Booking Confirmation"
            subtitle="Choose 50% deposit or 100% full settlement in KES, then pay via M-Pesa, PayPal, or Bank Transfer."
          />
        </div>

        {/* MOBILE TOP COLLAPSIBLE LIVE ORDER SUMMARY BAR (Replaces buried bottom sidebar) */}
        <div className="lg:hidden mb-5 rounded-2xl border border-[#D4AF37]/35 bg-[#141210] shadow-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileOrderOpen((v) => !v)}
            aria-expanded={mobileOrderOpen}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#D4AF37]">
                <Lock className="h-3 w-3 shrink-0 text-emerald-400" />
                <span>
                  Due Now ({paymentPlan === 'full' ? '100% Full' : '50% Deposit'})
                </span>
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
                className={`h-3.5 w-3.5 transition-transform ${mobileOrderOpen ? 'rotate-180' : ''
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
                {effectiveDraft.eventOccasion && (
                  <span className="text-[#F3DA82] font-medium">
                    Occasion: {effectiveDraft.eventOccasion}
                  </span>
                )}
                <span>Date: {effectiveDraft.eventDate}</span>
                <span>Guests: {totals.guests}</span>
                <span>Total: {formatKES(totals.totalAmount)}</span>
              </div>

              {remainingAfterPayment > 0 && (
                <p className="rounded-xl border border-[#C8102E]/40 bg-[#C8102E]/10 px-3 py-2 text-[11px] text-rose-100">
                  Remaining Balance: <strong>{formatKES(remainingAfterPayment)}</strong> (due{' '}
                  {getBalanceDueDate(effectiveDraft.eventDate)})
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Checkout Area */}
          <div className="lg:col-span-8 space-y-4 sm:space-y-6">
            {/* Quick client info strip if user opened /checkout directly without filling Step 3 */}
            {(!draft.clientName || !draft.email) && (
              <div className="rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-3.5">
                  <h3 className="text-sm sm:text-base font-semibold text-[#F3DA82]">
                    Guest Details for Receipt
                  </h3>
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-1 text-xs text-white/65 hover:text-[#F3DA82]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Full Booking Wizard
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    value={quickName}
                    onChange={(e) => {
                      setQuickName(e.target.value);
                      updateDraft({ clientName: e.target.value });
                    }}
                    className="rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Email for PDF Receipt"
                    value={quickEmail}
                    onChange={(e) => {
                      setQuickEmail(e.target.value);
                      updateDraft({ email: e.target.value });
                    }}
                    className="rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 1: COMPACT SIDE-BY-SIDE 2-COLUMN PAYMENT PLAN TOGGLE */}
            <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141210] p-4 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-semibold text-white">
                  1. Payment Option
                </h2>
                <span className="text-[11px] uppercase tracking-wider text-white/50">
                  Live KES
                </span>
              </div>

              <div className="mt-3.5 sm:mt-5 grid grid-cols-2 gap-2.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => handlePlanChange('half')}
                  className={`rounded-2xl border p-3.5 sm:p-5 text-left transition ${paymentPlan === 'half'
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
                      className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 rounded-full border flex items-center justify-center ${paymentPlan === 'half'
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-black'
                        : 'border-white/30'
                        }`}
                    >
                      {paymentPlan === 'half' && <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
                    </span>
                  </div>
                  <p className="mt-2 sm:mt-3 text-base sm:text-2xl font-bold text-white">
                    {formatKES(totals.depositAmount)}
                  </p>
                  <p className="hidden sm:block mt-1 text-xs text-white/65">
                    50% deposit today. Remaining{' '}
                    <strong className="text-white">{formatKES(totals.remainingIfHalf)}</strong> due
                    3 days before the event ({getBalanceDueDate(effectiveDraft.eventDate)}).
                  </p>
                  <p className="sm:hidden mt-1 text-[10px] text-white/60">
                    Bal. due 3 days prior
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlanChange('full')}
                  className={`rounded-2xl border p-3.5 sm:p-5 text-left transition ${paymentPlan === 'full'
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
                      className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 rounded-full border flex items-center justify-center ${paymentPlan === 'full'
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-black'
                        : 'border-white/30'
                        }`}
                    >
                      {paymentPlan === 'full' && <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
                    </span>
                  </div>
                  <p className="mt-2 sm:mt-3 text-base sm:text-2xl font-bold text-white">
                    {formatKES(totals.totalAmount)}
                  </p>
                  <p className="hidden sm:block mt-1 text-xs text-white/65">
                    Complete 100% settlement now with zero remaining balance and instant Paid
                    receipt.
                  </p>
                  <p className="sm:hidden mt-1 text-[10px] text-emerald-300/90">
                    Zero remaining balance
                  </p>
                </button>
              </div>

              {/* Mobile concise balance due note when Half Payment selected */}
              {paymentPlan === 'half' && (
                <p className="sm:hidden mt-3 rounded-xl border border-[#D4AF37]/25 bg-[#0A0A0A] px-3 py-2 text-[11px] text-white/75">
                  Remaining{' '}
                  <strong className="text-[#F3DA82]">{formatKES(totals.remainingIfHalf)}</strong>{' '}
                  due 3 days before event ({getBalanceDueDate(effectiveDraft.eventDate)}).
                </p>
              )}
            </div>

            {/* STEP 2: CRISP 2x2 SELECTABLE PAYMENT METHOD CARDS */}
            <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141210] p-4 sm:p-8">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                2. Payment Method
              </h2>
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-white/60">
                Select M-Pesa, PayPal, or Bank Transfer below.
              </p>

              <div className="mt-3.5 sm:mt-5 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const active = selectedMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedMethod(method.id);
                        setErrorMessage('');
                      }}
                      className={`flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 rounded-2xl border p-3 sm:p-4 text-left transition ${active
                        ? 'border-[#D4AF37] bg-[#1E1913] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                        : 'border-white/10 bg-[#0A0A0A] hover:border-[#D4AF37]/40'
                        }`}
                    >
                      <div className="flex w-full sm:w-auto items-center justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border ${active
                            ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                            : 'border-white/15 bg-[#141210] text-[#D4AF37]'
                            }`}
                        >
                          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className="sm:hidden rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-medium text-[#F3DA82]">
                          {method.badge}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs sm:text-sm font-semibold text-white">
                            <span className="sm:hidden">{method.shortTitle}</span>
                            <span className="hidden sm:inline">{method.title}</span>
                          </p>
                          <span className="hidden sm:inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#F3DA82]">
                            {method.badge}
                          </span>
                        </div>
                        <p className="hidden sm:block mt-1 text-xs text-white/55">
                          {method.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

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

              {/* =============================================================
                  PAYMENT METHOD PANEL 1: M-PESA STK PUSH (MOCK DARAJA API)
                 ============================================================= */}
              {selectedMethod === 'mpesa_stk' && (
                <form
                  onSubmit={handleMpesaStkPay}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-emerald-500/30 bg-[#0B120E] p-4 sm:p-6"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] sm:text-xs font-semibold text-emerald-300">
                      Lipa na M-Pesa Online (STK Push)
                    </span>
                    <p className="mt-2 text-xs text-white/65 leading-relaxed">
                      Enter your Safaricom M-Pesa number to receive an instant PIN prompt for{' '}
                      <strong className="text-white">{formatKES(amountDueNow)}</strong>.
                    </p>
                  </div>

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

                  <label className="flex items-start gap-2.5 text-[11px] sm:text-xs text-white/60 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simulateStkFail}
                      onChange={(e) => setSimulateStkFail(e.target.checked)}
                      className="mt-0.5 rounded accent-[#C8102E]"
                    />
                    <span>Demo mode: simulate failed / cancelled STK Push</span>
                  </label>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 sm:py-4 text-sm sm:text-base disabled:opacity-60"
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
                      </>
                    )}
                  </button>

                  <p className="text-[10px] sm:text-[11px] text-white/45 break-words">
                    Mock Daraja handler active — connect live STK Push in{' '}
                    <code className="text-[#F3DA82]">src/services/paymentHandlers.js</code>.
                  </p>
                </form>
              )}

              {/* =============================================================
                  PAYMENT METHOD PANEL 2: M-PESA TILL NUMBER
                 ============================================================= */}
              {selectedMethod === 'mpesa_till' && (
                <form
                  onSubmit={handleMpesaTillSubmit}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0F0E0C] p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/45 bg-[#17130D] p-3.5 sm:p-4">
                    <div className="min-w-0">
                      <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                        M-Pesa Buy Goods Till
                      </p>
                      <p className="mt-1 text-lg sm:text-2xl font-bold font-mono tracking-wide text-white break-all">
                        {mpesaTill.tillNumber}
                      </p>
                      <p className="text-[11px] sm:text-xs text-white/60">
                        {mpesaTill.businessName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(mpesaTill.tillNumber, 'till')}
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

                  <ol className="space-y-1.5 text-xs sm:text-sm text-white/75 list-decimal list-inside rounded-xl bg-[#0A0A0A] p-3.5 sm:p-4 border border-white/10">
                    <li>
                      Open M-Pesa &rarr; <strong className="text-white">Lipa na M-Pesa</strong>{' '}
                      &rarr; <strong className="text-white">Buy Goods</strong>.
                    </li>
                    <li>
                      Till Number:{' '}
                      <strong className="font-mono text-[#F3DA82] break-all">
                        {mpesaTill.tillNumber}
                      </strong>
                    </li>
                    <li>
                      Amount: <strong className="text-[#F3DA82]">{formatKES(amountDueNow)}</strong>.
                    </li>
                    <li>Enter PIN, then paste your M-Pesa SMS confirmation code below.</li>
                  </ol>

                  <div>
                    <label
                      htmlFor="till-code"
                      className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                    <span>Confirm Payment ({formatKES(amountDueNow)})</span>
                  </button>
                </form>
              )}

              {/* =============================================================
                  PAYMENT METHOD PANEL 3: PAYPAL (SANDBOX PLACEHOLDER + USD)
                 ============================================================= */}
              {selectedMethod === 'paypal' && (
                <form
                  onSubmit={handlePayPalPay}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-sky-400/30 bg-[#0B1016] p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-sky-400/30 bg-[#0F1722] p-3.5 sm:p-4">
                    <div>
                      <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-sky-300">
                        Live KES &rarr; USD Conversion
                      </p>
                      <p className="mt-1 text-xl sm:text-2xl font-bold text-white">
                        {formatUSDFromKES(amountDueNow)}
                      </p>
                      <p className="text-[11px] sm:text-xs text-white/60">
                        {formatKES(amountDueNow)} @ 1 USD = KES {kesToUsdRate}
                      </p>
                    </div>
                    <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-[11px] font-mono text-sky-200 self-start">
                      {paypal.environment.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="paypal-email"
                      className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                    >
                      PayPal / Receipt Email
                    </label>
                    <input
                      id="paypal-email"
                      type="email"
                      required
                      placeholder="buyer@example.com"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-3 text-sm text-white placeholder:text-white/35 focus:border-sky-400 focus:outline-none"
                    />
                  </div>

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
                      Pay with <span className="italic font-extrabold">PayPal</span> &bull;{' '}
                      {formatUSDFromKES(amountDueNow)}
                    </span>
                  </button>

                  <p className="text-[10px] sm:text-[11px] text-white/45 break-words">
                    Sandbox Client ID: <code className="text-sky-300">{paypal.clientId}</code> in{' '}
                    <code>src/config/config.js</code>.
                  </p>
                </form>
              )}

              {/* =============================================================
                  PAYMENT METHOD PANEL 4: BANK TRANSFER + COPY + UPLOAD PROOF
                 ============================================================= */}
              {selectedMethod === 'bank_transfer' && (
                <form
                  onSubmit={handleBankTransferSubmit}
                  className="mt-5 space-y-4 sm:space-y-5 rounded-2xl border border-[#D4AF37]/30 bg-[#0F0E0C] p-4 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                    <div>
                      <h3 className="text-sm sm:text-base font-semibold text-[#F3DA82]">
                        Corporate Bank Details (EFT / RTGS)
                      </h3>
                      <p className="text-[11px] sm:text-xs text-white/60 mt-0.5">
                        {bankTransfer.paybillRefNote}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(fullBankCopyText, 'bank_all')}
                      className="btn-outline-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold w-full sm:w-auto shrink-0"
                    >
                      {copiedKey === 'bank_all' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedKey === 'bank_all' ? 'Copied All Info!' : 'Copy All Bank Info'}
                      </span>
                    </button>
                  </div>

                  {/* Wrap cleanly on narrow screens instead of truncating bank info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:text-sm">
                    {[
                      { label: 'Bank Name', value: bankTransfer.bankName, key: 'b_name' },
                      { label: 'Account Name', value: bankTransfer.accountName, key: 'b_acc_name' },
                      {
                        label: 'Account Number',
                        value: bankTransfer.accountNumber,
                        key: 'b_acc_no',
                      },
                      { label: 'Branch', value: bankTransfer.branch, key: 'b_branch' },
                    ].map((field) => (
                      <div
                        key={field.key}
                        className="flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-wider text-white/45">
                            {field.label}
                          </p>
                          <p className="font-mono text-xs sm:text-sm text-white break-words mt-0.5">
                            {field.value}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(field.value, field.key)}
                          aria-label={`Copy ${field.label}`}
                          className="shrink-0 rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-[#F3DA82]"
                        >
                          {copiedKey === field.key ? (
                            <Check className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label
                      htmlFor="bank-ref"
                      className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                    >
                      Transfer Reference (Optional)
                    </label>
                    <input
                      id="bank-ref"
                      type="text"
                      placeholder="e.g., EFT-KCB-984312"
                      value={bankRefNote}
                      onChange={(e) => setBankRefNote(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm font-mono text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {/* Upload Proof of Payment */}
                  <div>
                    <label className="mb-1.5 sm:mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                      Upload Proof of Payment *
                    </label>
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#D4AF37]/40 bg-[#0A0A0A] p-4 sm:p-6 text-center transition hover:border-[#D4AF37] hover:bg-[#141210]">
                      <Upload className="h-5 w-5 sm:h-6 sm:w-6 text-[#D4AF37]" />
                      {proofFile ? (
                        <div className="max-w-full">
                          <p className="text-xs sm:text-sm font-semibold text-emerald-300 break-all">
                            {proofFile.name}
                          </p>
                          <p className="text-[11px] text-white/50">
                            {(proofFile.size / 1024).toFixed(1)} KB &bull; Tap to replace
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs sm:text-sm text-white/85 font-medium">
                            Tap to attach transfer slip or screenshot
                          </p>
                          <p className="text-[11px] text-white/45 mt-0.5">
                            PDF, PNG, or JPG (max 10 MB)
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept=".pdf,image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={processing}
                    className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 sm:py-4 text-sm sm:text-base disabled:opacity-60"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Building2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>Submit Proof ({formatKES(amountDueNow)})</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Order Summary Sidebar (Desktop lg+ only — mobile uses top collapsible bar) */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 rounded-3xl border border-[#D4AF37]/35 bg-[#141210] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-semibold text-white">Order Summary</h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                <Lock className="h-3 w-3" /> Encrypted
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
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

            <div className="rounded-2xl bg-[#0A0A0A] p-4 space-y-2 text-xs text-white/70">
              <div className="flex justify-between">
                <span className="text-white/45">Client</span>
                <span className="text-white font-medium">{effectiveDraft.clientName}</span>
              </div>
              {effectiveDraft.eventOccasion && (
                <div className="flex justify-between gap-2">
                  <span className="text-white/45">Occasion</span>
                  <span className="text-[#F3DA82] font-medium truncate max-w-[160px]">
                    {effectiveDraft.eventOccasion}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/45">Event Date</span>
                <span className="text-white">{effectiveDraft.eventDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/45">Venue</span>
                <span className="text-white truncate max-w-[160px]">{effectiveDraft.venue}</span>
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
                    Due 3 days prior ({getBalanceDueDate(effectiveDraft.eventDate)}).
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
