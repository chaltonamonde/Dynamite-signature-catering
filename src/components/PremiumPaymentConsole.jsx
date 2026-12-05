import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  FileCheck2,
  FileText,
  Globe,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Upload,
} from 'lucide-react';
import { normalizeKenyanPhone } from '../../shared/catalog.js';
import { SITE_CONFIG, formatKES, formatUSDFromKES, getWhatsAppUrl } from '../config/config';

const PRIMARY_CHANNELS = [
  { id: 'mpesa_stk', label: 'M-Pesa STK', sub: 'Instant PIN', icon: Smartphone },
  { id: 'mpesa_till', label: 'Till Number', sub: 'Buy Goods', icon: Store },
  { id: 'bank_transfer', label: 'Bank Account', sub: 'EFT / Slip', icon: Building2 },
];

const PIPELINE_STEPS = [
  { id: 'lock', label: 'Lock Ticket' },
  { id: 'auth', label: 'Authorize' },
  { id: 'receipt', label: 'Official Receipt' },
];

/**
 * Unified Direct & Animated Luxury Payment Console for Bookings (CheckoutPage) & Food Orders (CartDrawer).
 */
export default function PremiumPaymentConsole({
  mode = 'booking', // 'booking' | 'order'
  compact = false,
  amountKes = 0,
  reference = '',
  selectedMethod = 'mpesa_stk',
  onSelectMethod,
  gatewayStatus = { loaded: false, mpesaStkLive: false, paypalLive: false, virtualAllowed: false },
  mpesaPhone = '',
  onChangeMpesaPhone,
  phonePlaceholder = '0712 345 678',
  tillCode = '',
  onChangeTillCode,
  bankRef = '',
  onChangeBankRef,
  bankFile = null,
  onChangeBankFile,
  termsAccepted = true,
  onToggleTerms = null,
  processing = false,
  phaseStep = 0,
  stkActive = false,
  remainingSec = 45,
  maxWaitSec = 45,
  statusText = '',
  errorText = '',
  fallbackWhatsAppUrl = '',
  onAbortToMethod = null,
}) {
  const [copiedKey, setCopiedKey] = useState('');

  const handleCopy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  const { mpesaTill, bankTransfer, kesToUsdRate } = SITE_CONFIG.payments;
  const tillReady = Boolean(mpesaTill.enabled && mpesaTill.tillNumber);
  const bankReady = Boolean(bankTransfer.enabled && bankTransfer.bankName && bankTransfer.accountNumber);
  const stkPhoneValid = Boolean(normalizeKenyanPhone(mpesaPhone || (mode === 'order' ? phonePlaceholder : '')));
  const tillCodeValid = /^[A-Z0-9]{8,16}$/.test(String(tillCode || '').trim().toUpperCase());
  const bankRefValid = /^[A-Z0-9-]{4,40}$/.test(String(bankRef || '').trim().toUpperCase());

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clampedRemain = Math.max(0, Math.min(maxWaitSec, remainingSec));
  const strokeDashoffset = circumference * (1 - clampedRemain / maxWaitSec);

  const askTillWa = getWhatsAppUrl(
    `Hello Dynamite Signature Catering! I am paying ${formatKES(amountKes)}${reference ? ` (${reference})` : ''
    } via M-Pesa Buy Goods Till. Please confirm the live Till number.`
  );
  const askBankWa = getWhatsAppUrl(
    `Hello Dynamite Signature Catering! I am paying ${formatKES(amountKes)}${reference ? ` (${reference})` : ''
    } by Bank Transfer / PesaLink. Please confirm the bank account details.`
  );

  const secondaryOptions =
    mode === 'order'
      ? [
        { id: 'pay_on_delivery', label: 'Pay on Delivery / Pickup', icon: Banknote },
        { id: 'whatsapp', label: 'WhatsApp Order', icon: MessageCircle },
      ]
      : [
        ...(gatewayStatus.paypalLive || gatewayStatus.virtualAllowed
          ? [{ id: 'paypal', label: `PayPal (${formatUSDFromKES(amountKes)})`, icon: Globe }]
          : []),
        { id: 'concierge_invoice', label: 'Concierge Invoice', icon: FileText },
      ];

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {/* =====================================================================
          1. CLEAN 3-CHANNEL LUXURY TAB SWITCHER
         ===================================================================== */}
      <div
        role="tablist"
        aria-label="Primary payment methods"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-bg p-1.5"
      >
        {PRIMARY_CHANNELS.map((ch) => {
          const Icon = ch.icon;
          const active = selectedMethod === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectMethod?.(ch.id)}
              className={`flex flex-col items-center justify-center rounded-xl px-2 py-2.5 text-center transition ${active
                  ? 'bg-card border border-gold shadow-xs text-ink'
                  : 'border border-transparent text-muted hover:text-ink'
                }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${active ? 'bg-gold text-ink' : 'bg-card border border-line text-goldtext'
                  }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="mt-1 text-[11px] sm:text-xs font-semibold leading-tight">
                {ch.label}
              </span>
              <span className="hidden sm:block text-[9px] uppercase tracking-[0.14em] text-goldtext mt-0.5">
                {ch.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Secondary Options Strip */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-muted mr-1">Or:</span>
        {secondaryOptions.map((opt) => {
          const Icon = opt.icon;
          const active = selectedMethod === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectMethod?.(opt.id)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-medium transition ${active
                  ? 'border-gold bg-gold/20 text-ink font-semibold'
                  : 'border-line bg-card text-muted hover:border-gold hover:text-ink'
                }`}
            >
              <Icon className="h-3 w-3 text-goldtext" aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          2. LIVE SETTLEMENT TELEMETRY (ACTIVE WHILE PROCESSING / STK POLLING)
         ===================================================================== */}
      {processing && (
        <div
          role="status"
          aria-live="polite"
          className="animate-cinema-zoom rounded-2xl border-2 border-gold bg-card p-4 sm:p-5 space-y-3.5 shadow-sm"
        >
          {/* Pipeline Pills */}
          <div className="grid grid-cols-3 gap-2">
            {PIPELINE_STEPS.map((st, idx) => {
              const done = idx < phaseStep;
              const current = idx === phaseStep;
              return (
                <div key={st.id} className="flex flex-col items-center text-center">
                  <div className="relative flex h-7 w-7 items-center justify-center">
                    {current && (
                      <span
                        aria-hidden="true"
                        className="pay-radar-ring absolute inset-0 rounded-full border border-gold"
                      />
                    )}
                    <span
                      className={`relative flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold ${done
                          ? 'border-gold bg-gold text-ink'
                          : current
                            ? 'border-gold bg-bg text-goldtext'
                            : 'border-line bg-bg text-muted'
                        }`}
                    >
                      {done ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : current ? (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                  </div>
                  <span
                    className={`mt-1 text-[10px] font-medium ${current ? 'text-goldtext font-semibold' : done ? 'text-ink' : 'text-muted'
                      }`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>

          {selectedMethod === 'mpesa_stk' && stkActive ? (
            <div className="rounded-xl border border-line bg-bg p-4 text-center space-y-3">
              {/* Circular SVG 45s Countdown + Pulsing Handset */}
              <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="pay-radar-ring absolute inset-1 rounded-full border border-[#25D366]/60"
                />
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#E6DCC8"
                    strokeWidth="4"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#D4A93C"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Smartphone className="h-5 w-5 text-goldtext" aria-hidden="true" />
                  <span className="mt-0.5 text-xs font-bold font-mono text-ink tabular-nums">
                    {clampedRemain}s
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs sm:text-sm font-semibold text-ink">
                  Check Your Phone {mpesaPhone ? `(${mpesaPhone})` : ''} &amp; Enter M-Pesa PIN
                </p>
                <p className="mt-1 text-[11px] text-muted">{statusText}</p>
              </div>

              <div className="rounded-xl border border-gold/50 bg-card px-3 py-2 text-left text-[11px] font-mono text-ink">
                <span className="text-goldtext font-bold">Lipa na M-Pesa &bull; </span>
                Enter PIN to pay <strong>{formatKES(amountKes)}</strong> to{' '}
                <strong>{mpesaTill.businessName || 'DYNAMITE SIGNATURE'}</strong>
                {tillReady && (
                  <>
                    {' '}
                    (Till <strong>{mpesaTill.tillNumber}</strong>)
                  </>
                )}
              </div>

              {onAbortToMethod && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px]">
                  <span className="text-muted">No phone popup?</span>
                  <button
                    type="button"
                    onClick={() => onAbortToMethod('mpesa_till')}
                    className="font-semibold text-goldtext underline hover:text-ink"
                  >
                    Switch to Till Number
                  </button>
                  <button
                    type="button"
                    onClick={() => onAbortToMethod('bank_transfer')}
                    className="font-semibold text-ink underline hover:text-goldtext"
                  >
                    Use Bank Transfer
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-bg p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-ink">
                <Sparkles className="h-4 w-4 shrink-0 text-goldtext" aria-hidden="true" />
                <span className="font-medium">
                  {statusText || 'Securing verified reference & preparing official receipt...'}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-card border border-line">
                <div className="pay-progress-stream h-full w-4/5 rounded-full" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          3. ACTIVE CHANNEL PANEL
         ===================================================================== */}
      {selectedMethod === 'mpesa_stk' && !processing && (
        <div className="pay-step-rise rounded-2xl border border-gold/70 bg-bg p-3.5 sm:p-5 space-y-3.5">
          {/* Interactive Handset STK Preview Card */}
          <div className="pay-phone-float flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg border border-gold text-goldtext">
                <span
                  aria-hidden="true"
                  className="pay-radar-ring absolute inset-0 rounded-xl border border-[#25D366]/60"
                />
                <Smartphone className="relative h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-goldtext">
                  {tillReady
                    ? `Direct M-Pesa STK • Till ${mpesaTill.tillNumber}`
                    : 'Direct M-Pesa STK • Buy Goods Till'}
                </p>
                <p className="text-xs font-medium text-ink truncate">
                  Pushes <strong>{formatKES(amountKes)}</strong> prompt straight to your phone
                </p>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-ink">
              <span
                className={`h-1.5 w-1.5 rounded-full ${gatewayStatus.mpesaStkLive
                    ? 'bg-[#25D366]'
                    : gatewayStatus.virtualAllowed
                      ? 'bg-gold'
                      : 'bg-goldtext'
                  }`}
              />
              <span>
                {gatewayStatus.mpesaStkLive
                  ? 'Live Daraja'
                  : gatewayStatus.virtualAllowed
                    ? 'Test Ready'
                    : 'Server Keys'}
              </span>
            </span>
          </div>

          {gatewayStatus.loaded && !gatewayStatus.mpesaStkLive && !gatewayStatus.virtualAllowed && (
            <p className="rounded-xl border border-gold/50 bg-card px-3 py-2 text-[11px] text-muted leading-relaxed">
              Live Safaricom PIN popups trigger once <code className="font-mono text-ink">MPESA_*</code>{' '}
              Daraja credentials are set in Vercel. You can test the STK trigger or switch straight
              to <strong>Till Number</strong> or <strong>Bank Account</strong> above.
            </p>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor={`${mode}-stk-phone`}
                className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
              >
                Safaricom M-Pesa Number {mode === 'booking' ? '*' : ''}
              </label>
              {stkPhoneValid && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#127D3B]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Valid KE Number
                </span>
              )}
            </div>
            <input
              id={`${mode}-stk-phone`}
              type="tel"
              required={mode === 'booking'}
              placeholder={phonePlaceholder || '0712 345 678'}
              value={mpesaPhone}
              onChange={(e) => onChangeMpesaPhone?.(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
            />
          </div>
        </div>
      )}

      {selectedMethod === 'mpesa_till' && !processing && (
        <div className="pay-step-rise rounded-2xl border border-line bg-bg p-3.5 sm:p-5 space-y-3.5">
          {tillReady ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-gold bg-card p-3.5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                  Lipa na M-Pesa &bull; Buy Goods Till
                </p>
                <p className="mt-0.5 text-xl font-bold font-mono tracking-wider text-ink">
                  {mpesaTill.tillNumber}
                </p>
                <p className="text-[11px] text-muted">{mpesaTill.businessName}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(mpesaTill.tillNumber, 'till')}
                className="btn-outline-gold min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shrink-0"
              >
                {copiedKey === 'till' ? (
                  <Check className="h-3.5 w-3.5 text-goldtext" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedKey === 'till' ? 'Copied Till!' : 'Copy Till'}</span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-gold/50 bg-card p-3.5 space-y-2">
              <p className="text-xs font-semibold text-ink">
                M-Pesa Buy Goods Till ({mpesaTill.businessName})
              </p>
              <p className="text-[11px] text-muted leading-relaxed">
                Add <code className="font-mono text-ink">VITE_MPESA_TILL_NUMBER</code> to display
                your Till here automatically, or request it via WhatsApp before entering your M-Pesa
                code below.
              </p>
              <a
                href={askTillWa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/60 bg-[#25D366]/10 px-3 py-1 text-[11px] font-semibold text-ink hover:bg-[#25D366]/20"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#127D3B]" aria-hidden="true" />
                <span>Request Till on WhatsApp</span>
              </a>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor={`${mode}-till-code`}
                className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
              >
                M-Pesa SMS Confirmation Code *
              </label>
              {tillCodeValid && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#127D3B]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Valid Code
                </span>
              )}
            </div>
            <input
              id={`${mode}-till-code`}
              type="text"
              required
              placeholder="e.g., SLK84X92QP"
              value={tillCode}
              onChange={(e) => onChangeTillCode?.(e.target.value.toUpperCase())}
              className="min-h-[46px] w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-mono text-sm uppercase tracking-widest text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
            />
          </div>
        </div>
      )}

      {selectedMethod === 'bank_transfer' && !processing && (
        <div className="pay-step-rise rounded-2xl border border-line bg-bg p-3.5 sm:p-5 space-y-3.5">
          {bankReady ? (
            <div className="rounded-xl border border-gold bg-card p-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                    Direct Bank / PesaLink
                  </p>
                  <p className="font-semibold text-ink">{bankTransfer.bankName}</p>
                </div>
                <span className="font-bold text-goldtext tabular-nums">{formatKES(amountKes)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase text-muted">
                    {bankTransfer.accountName || 'Account Number'}
                  </p>
                  <p className="font-mono font-bold text-ink truncate">{bankTransfer.accountNumber}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(bankTransfer.accountNumber, 'acct')}
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-card px-2.5 text-[10px] font-semibold text-ink hover:border-gold shrink-0"
                >
                  {copiedKey === 'acct' ? (
                    <Check className="h-3 w-3 text-goldtext" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'acct' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-gold/50 bg-card p-3.5 space-y-2">
              <p className="text-xs font-semibold text-ink">Corporate Bank Account / PesaLink</p>
              <p className="text-[11px] text-muted leading-relaxed">
                Add <code className="font-mono text-ink">VITE_BANK_NAME</code>,{' '}
                <code className="font-mono text-ink">VITE_BANK_ACCOUNT_NAME</code> &amp;{' '}
                <code className="font-mono text-ink">VITE_BANK_ACCOUNT_NUMBER</code> to display bank
                details here, or request EFT details directly on WhatsApp.
              </p>
              <a
                href={askBankWa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/60 bg-[#25D366]/10 px-3 py-1 text-[11px] font-semibold text-ink hover:bg-[#25D366]/20"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#127D3B]" aria-hidden="true" />
                <span>Request Bank Details on WhatsApp</span>
              </a>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor={`${mode}-bank-ref`}
                className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
              >
                {mode === 'booking'
                  ? 'Transfer Reference (Optional if Uploading Slip)'
                  : 'Bank / PesaLink Reference *'}
              </label>
              {bankRefValid && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#127D3B]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Formatted
                </span>
              )}
            </div>
            <input
              id={`${mode}-bank-ref`}
              type="text"
              required={mode === 'order'}
              placeholder="e.g., FT26045K89X"
              value={bankRef}
              onChange={(e) => onChangeBankRef?.(e.target.value.toUpperCase())}
              className="min-h-[46px] w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-mono text-sm uppercase tracking-wider text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
            />
          </div>

          {mode === 'booking' && onChangeBankFile && (
            <div>
              <label
                htmlFor="checkout-bank-slip"
                className="mb-1.5 block text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
              >
                Upload Bank Receipt / Slip (PDF or Image) *
              </label>
              <label
                htmlFor="checkout-bank-slip"
                className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed px-3.5 py-2.5 text-xs transition ${bankFile
                    ? 'border-gold bg-card text-ink'
                    : 'border-line bg-card text-muted hover:border-gold'
                  }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0 truncate">
                  {bankFile ? (
                    <FileCheck2 className="h-4 w-4 shrink-0 text-[#127D3B]" aria-hidden="true" />
                  ) : (
                    <Upload className="h-4 w-4 shrink-0 text-goldtext" aria-hidden="true" />
                  )}
                  <span className="truncate font-medium">
                    {bankFile ? bankFile.name : 'Tap to upload PDF, PNG, JPG or WEBP'}
                  </span>
                </span>
                <span className="shrink-0 rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-semibold text-goldtext">
                  Max 3 MB
                </span>
                <input
                  id="checkout-bank-slip"
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/webp"
                  onChange={(e) => onChangeBankFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {selectedMethod === 'paypal' && !processing && (
        <div className="pay-step-rise rounded-2xl border border-line bg-bg p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold uppercase tracking-[0.16em] text-goldtext">
              PayPal / Cards (USD)
            </span>
            <span className="text-base font-bold text-ink tabular-nums">
              {formatUSDFromKES(amountKes)}
            </span>
          </div>
          <p className="text-muted leading-relaxed">
            {formatKES(amountKes)} @ 1 USD = KES {kesToUsdRate}. Redirects securely to PayPal and
            returns here automatically for your official receipt.
          </p>
        </div>
      )}

      {selectedMethod === 'concierge_invoice' && !processing && (
        <div className="pay-step-rise rounded-2xl border border-line bg-bg p-4 space-y-2 text-xs text-muted">
          <p className="font-semibold text-ink">Official Booking &amp; Proforma Invoice</p>
          <p className="leading-relaxed">
            Locks your booking reference immediately and issues your printable invoice + WhatsApp
            concierge receipt for direct settlement.
          </p>
        </div>
      )}

      {/* Terms Acceptance for Catering Bookings */}
      {mode === 'booking' && onToggleTerms && (
        <label
          htmlFor="checkout-terms-check"
          className="flex items-start gap-2.5 rounded-xl border border-line bg-bg p-3 text-[11px] sm:text-xs text-muted cursor-pointer"
        >
          <input
            id="checkout-terms-check"
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => onToggleTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-gold"
          />
          <span>
            I confirm event details &amp; agree to the{' '}
            <Link to="/terms" target="_blank" rel="noreferrer" className="text-goldtext underline">
              Booking Terms
            </Link>{' '}
            and{' '}
            <Link to="/privacy" target="_blank" rel="noreferrer" className="text-goldtext underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
      )}

      {/* Clear Error & 1-Tap Recovery Dock */}
      {errorText && (
        <div
          role="alert"
          className="rounded-xl border border-ink bg-card p-3.5 space-y-2.5 text-xs text-ink"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-goldtext mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{errorText}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedMethod !== 'mpesa_till' && (
              <button
                type="button"
                onClick={() => onSelectMethod?.('mpesa_till')}
                className="rounded-full border border-line bg-bg px-3 py-1 text-[11px] font-semibold text-ink hover:border-gold"
              >
                Use Till Number
              </button>
            )}
            {selectedMethod !== 'bank_transfer' && (
              <button
                type="button"
                onClick={() => onSelectMethod?.('bank_transfer')}
                className="rounded-full border border-line bg-bg px-3 py-1 text-[11px] font-semibold text-ink hover:border-gold"
              >
                Use Bank Account
              </button>
            )}
            {fallbackWhatsAppUrl && (
              <a
                href={fallbackWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-[#127D3B] px-3 py-1 text-[11px] font-semibold text-white"
              >
                <MessageCircle className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>Send via WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Primary Action Button */}
      <button
        type="submit"
        disabled={processing}
        className="btn-gold pay-btn-shimmer w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold disabled:opacity-60"
      >
        {processing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>
              {selectedMethod === 'mpesa_stk'
                ? stkActive
                  ? `Waiting for M-Pesa PIN (${clampedRemain}s)...`
                  : 'Triggering M-Pesa STK Push...'
                : 'Recording Settlement...'}
            </span>
          </>
        ) : (
          <>
            {selectedMethod === 'mpesa_stk' ? (
              <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : selectedMethod === 'paypal' ? (
              <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {selectedMethod === 'mpesa_stk'
                ? `Trigger M-Pesa STK Push • ${formatKES(amountKes)}`
                : selectedMethod === 'mpesa_till'
                  ? `Verify Till Code & Issue Receipt • ${formatKES(amountKes)}`
                  : selectedMethod === 'bank_transfer'
                    ? `Record Bank Payment & Receipt • ${formatKES(amountKes)}`
                    : selectedMethod === 'paypal'
                      ? `Continue to PayPal • ${formatUSDFromKES(amountKes)}`
                      : `Confirm & Issue Official Receipt`}
            </span>
          </>
        )}
      </button>
    </div>
  );
}

