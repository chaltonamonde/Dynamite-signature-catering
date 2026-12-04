import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  Mail,
  MessageCircle,
  Printer,
  Sparkles,
} from 'lucide-react';
import {
  SITE_CONFIG,
  formatKES,
  formatUSDFromKES,
  getBalanceDueDate,
  getWhatsAppUrl,
} from '../config/config';
import { buildConfirmationTemplates } from '../services/paymentHandlers';
import StatusBadge from './StatusBadge';

export default function ReceiptView({ booking, onStartNew }) {
  const [templateTab, setTemplateTab] = useState('whatsapp');
  const [copiedKey, setCopiedKey] = useState('');
  const [copyError, setCopyError] = useState('');
  const [fallbackIssuedAt] = useState(() => new Date().toISOString());

  if (!booking) return null;

  const isVirtualTest = Boolean(
    booking.transactionRef?.startsWith('VTEST') ||
      booking.paymentMethod?.toLowerCase().includes('virtual test')
  );

  const { whatsappMessage, emailSubject, emailBody } = buildConfirmationTemplates(booking);
  const issuedDate = new Date(booking.createdAt || fallbackIssuedAt).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleCopy = async (text, key) => {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      setCopyError('Clipboard access was blocked — please select and copy the text box manually.');
    }
  };

  const handleDownloadTxt = () => {
    const content = `${emailSubject}\n${'='.repeat(68)}\n\n${emailBody}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dynamite-Signature-Receipt-${booking.ref}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Confirmation Hero Banner (Hidden on print) */}
      <div className="no-print rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#1B1712] via-[#12100E] to-[#1A0D10] p-5 sm:p-6 shadow-2xl">
        {isVirtualTest && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/12 px-3.5 py-2 text-xs text-amber-200">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-400 shrink-0" />
            <span>
              <strong>Virtual Test Transaction:</strong> Simulated checkout for testing only — no
              real money was charged.
            </span>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-[#D4AF37] uppercase">
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#C8102E]" />
              <span>
                {booking.status === 'Quote Requested'
                  ? 'Quote Request Received'
                  : 'Booking & Payment Recorded'}
              </span>
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-white">
              Ref:{' '}
              <span className="text-gold-gradient font-mono tracking-wider">{booking.ref}</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed">
              Thank you, <span className="text-white font-medium">{booking.clientName}</span>. Print
              or save your PDF receipt and send your confirmation straight to Chef Daniel’s WhatsApp
              concierge.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2.5 shrink-0">
            <StatusBadge status={booking.status} />
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 sm:px-5 text-xs sm:text-sm"
              >
                <Printer className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span>Print PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="btn-outline-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm"
              >
                <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Split on Laptop (Receipt Left 7 Cols + Templates Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
      {/* Printable High-Contrast Luxury Receipt Document */}
      <div className="lg:col-span-7 printable-receipt rounded-2xl border border-[#D4AF37]/50 bg-[#FAF7F2] text-[#111111] p-4 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
        {isVirtualTest && (
          <div className="mb-4 rounded-xl border border-amber-600/35 bg-amber-100 px-3.5 py-2 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-amber-900">
            Virtual Test Receipt &bull; No Real Funds Charged
          </div>
        )}
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-6 border-b-2 border-[#D4AF37]/50 pb-5 sm:pb-6">
          <div className="flex items-start gap-3.5">
            <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/65 bg-[#0E0E0E] shadow-md">
              <img
                src="/images/logo-icon.png"
                alt="Dynamite Signature Catering official logo"
                width={64}
                height={64}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p
                className="text-[11px] sm:text-xs font-bold tracking-[0.22em] text-[#9E771A] uppercase"
                style={{ fontFamily: 'var(--font-crest)' }}
              >
                {SITE_CONFIG.brand.name}
              </p>
              <h3 className="mt-1 text-xl sm:text-3xl font-bold text-[#0A0A0A]">
                Official Booking Receipt
              </h3>
              <p className="mt-1 text-[11px] sm:text-xs text-neutral-600">
                {SITE_CONFIG.brand.phoneDisplay} &bull; {SITE_CONFIG.brand.email}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 sm:text-right border-t border-neutral-200 pt-3 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-neutral-500">
                Booking Ref
              </p>
              <p className="text-base sm:text-xl font-bold font-mono text-[#0A0A0A]">
                {booking.ref}
              </p>
              <p className="text-[11px] text-neutral-600">Issued: {issuedDate}</p>
            </div>
            <span className="inline-block rounded-full border border-[#D4AF37] bg-[#0A0A0A] px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#F3DA82] print:bg-neutral-100 print:text-black">
              {booking.status}
            </span>
          </div>
        </div>

        {/* Client & Event Grid */}
        <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 rounded-2xl bg-white p-4 sm:p-5 border border-neutral-200">
          <div className="space-y-0.5 text-xs sm:text-sm">
            <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#9E771A]">
              Billed To
            </p>
            <p className="font-semibold text-[#0A0A0A] text-sm sm:text-base">
              {booking.clientName}
            </p>
            {booking.phone && <p className="text-neutral-600">{booking.phone}</p>}
            {booking.email && <p className="text-neutral-600 break-all">{booking.email}</p>}
          </div>
          <div className="space-y-0.5 text-xs sm:text-sm border-t border-neutral-200 pt-3 sm:border-t-0 sm:pt-0">
            <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#9E771A]">
              Event Details
            </p>
            {booking.eventOccasion && (
              <p className="font-semibold text-[#9E771A]">{booking.eventOccasion}</p>
            )}
            <p className="font-semibold text-[#0A0A0A]">
              {booking.eventDate || 'Date TBD'} at {booking.eventTime || 'Time TBD'}
            </p>
            <p className="text-neutral-600">{booking.venue || 'Nairobi, Kenya'}</p>
            <p className="text-neutral-600">
              Guests: <strong className="text-[#0A0A0A]">{booking.guests}</strong>
            </p>
            {booking.dietary?.length > 0 && (
              <p className="text-[11px] text-neutral-600">
                Dietary: <span className="font-medium">{booking.dietary.join(', ')}</span>
              </p>
            )}
          </div>
        </div>

        {/* MOBILE-NATIVE STACKED LINE ITEMS (Zero Horizontal Scroll on Phones) */}
        <div className="mt-4 sm:hidden print:hidden rounded-2xl bg-white border border-neutral-200 divide-y divide-neutral-200">
          {booking.services.map((item) => {
            const lineCost =
              item.cost ??
              (item.pricingModel === 'per_guest' ? item.rate * booking.guests : item.rate);
            return (
              <div key={item.id} className="flex items-start justify-between gap-3 p-3.5 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#0A0A0A]">{item.name}</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {item.pricingModel === 'per_guest'
                      ? `${booking.guests} guests × ${formatKES(item.rate)}`
                      : `Package (${formatKES(item.rate)})`}
                  </p>
                </div>
                <span className="font-bold text-[#0A0A0A] shrink-0">{formatKES(lineCost)}</span>
              </div>
            );
          })}
          {(booking.extras || []).map((extra) => (
            <div key={extra.id} className="flex items-start justify-between gap-3 p-3.5 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-neutral-700">Add-on: {extra.name}</p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {extra.pricingModel === 'per_guest' ? `${booking.guests} guests` : 'Flat'}
                </p>
              </div>
              <span className="font-semibold text-[#0A0A0A] shrink-0">{formatKES(extra.cost)}</span>
            </div>
          ))}
        </div>

        {/* DESKTOP & PRINT PDF 4-COLUMN TABLE */}
        <div className="hidden sm:block print:block mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-neutral-300 text-[11px] uppercase tracking-wider text-neutral-500">
                <th className="py-3 pr-4">Service / Item</th>
                <th className="py-3 px-4 text-right">Rate</th>
                <th className="py-3 px-4 text-right">Qty / Basis</th>
                <th className="py-3 pl-4 text-right">Amount (KES)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {booking.services.map((item) => {
                const lineCost =
                  item.cost ??
                  (item.pricingModel === 'per_guest' ? item.rate * booking.guests : item.rate);
                return (
                  <tr key={item.id}>
                    <td className="py-3.5 pr-4 font-medium text-[#0A0A0A]">{item.name}</td>
                    <td className="py-3.5 px-4 text-right text-neutral-600">
                      {formatKES(item.rate)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-neutral-600">
                      {item.pricingModel === 'per_guest'
                        ? `${booking.guests} guests`
                        : 'Package'}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-semibold text-[#0A0A0A]">
                      {formatKES(lineCost)}
                    </td>
                  </tr>
                );
              })}

              {(booking.extras || []).map((extra) => (
                <tr key={extra.id}>
                  <td className="py-3 pr-4 text-neutral-700">Add-on: {extra.name}</td>
                  <td className="py-3 px-4 text-right text-neutral-500">
                    {extra.rate ? formatKES(extra.rate) : '—'}
                  </td>
                  <td className="py-3 px-4 text-right text-neutral-500">
                    {extra.pricingModel === 'per_guest' ? `${booking.guests} guests` : 'Flat'}
                  </td>
                  <td className="py-3 pl-4 text-right font-semibold text-[#0A0A0A]">
                    {formatKES(extra.cost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Remaining Balance */}
        <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row justify-between gap-4 sm:gap-6 border-t-2 border-neutral-200 pt-5 sm:pt-6">
          <div className="space-y-1 text-xs text-neutral-600 max-w-md">
            <p className="font-semibold text-[#0A0A0A] uppercase tracking-wider">
              Payment Information
            </p>
            <p>
              Method: <strong className="text-[#0A0A0A]">{booking.paymentMethod}</strong>
            </p>
            <p>
              Plan:{' '}
              <strong className="text-[#0A0A0A]">
                {booking.paymentPlan === 'full'
                  ? 'Full Payment (100%)'
                  : booking.paymentPlan === 'half'
                    ? 'Half Payment (50% Deposit)'
                    : 'Custom Quote Requested'}
              </strong>
            </p>
            {booking.transactionRef && (
              <p className="break-all">
                Ref Code:{' '}
                <strong className="font-mono text-[#0A0A0A]">{booking.transactionRef}</strong>
              </p>
            )}
            {booking.proofFileName && (
              <p className="break-all">
                Proof: <strong className="text-[#0A0A0A]">{booking.proofFileName}</strong>
              </p>
            )}
            {booking.specialRequests && (
              <p className="pt-1.5 italic text-neutral-600">
                Notes: &ldquo;{booking.specialRequests}&rdquo;
              </p>
            )}
          </div>

          <div className="w-full sm:w-80 space-y-2 rounded-2xl bg-white p-4 sm:p-5 border border-[#D4AF37]/40">
            <div className="flex justify-between text-xs sm:text-sm text-neutral-600">
              <span>Estimated Total</span>
              <span className="font-semibold text-[#0A0A0A]">{formatKES(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-[11px] sm:text-xs text-neutral-500">
              <span>USD Equivalent</span>
              <span>{formatUSDFromKES(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm text-emerald-700 font-semibold border-t border-neutral-200 pt-2">
              <span>
                {booking.status === 'Pending Verification' ? 'Amount Submitted' : 'Amount Paid'}
              </span>
              <span>{formatKES(booking.amountPaid)}</span>
            </div>
            <div className="flex justify-between text-sm sm:text-base font-bold border-t border-neutral-200 pt-2 text-[#0A0A0A]">
              <span>Remaining Balance</span>
              <span className={booking.remainingBalance > 0 ? 'text-[#C8102E]' : 'text-emerald-700'}>
                {formatKES(booking.remainingBalance)}
              </span>
            </div>
            {booking.remainingBalance > 0 && booking.paymentPlan === 'half' && (
              <p className="text-[11px] text-[#C8102E] font-medium pt-0.5">
                Due 3 days before event ({getBalanceDueDate(booking.eventDate)}).
              </p>
            )}
          </div>
        </div>

        {/* Receipt Sign-off */}
        <div className="mt-6 sm:mt-8 border-t border-neutral-300 pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500 text-center sm:text-left">
          <p>
            {SITE_CONFIG.brand.founderName} &mdash; {SITE_CONFIG.brand.founderTitle}
          </p>
          <p
            className="font-semibold italic text-[#9E771A]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
          </p>
        </div>
      </div>

      {/* Confirmation Email & WhatsApp Templates (Hidden on print, Right Column on Laptop) */}
      <div className="no-print lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-white/10 bg-[#141210] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white">
              Confirmation Templates
            </h3>
            <p className="text-xs text-white/60 mt-0.5">
              Pre-filled with your reference number.
            </p>
          </div>

          <div className="inline-flex self-start rounded-full border border-white/15 bg-[#0A0A0A] p-1">
            <button
              type="button"
              onClick={() => setTemplateTab('whatsapp')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                templateTab === 'whatsapp'
                  ? 'bg-[#D4AF37] text-[#0A0A0A]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setTemplateTab('email')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                templateTab === 'email'
                  ? 'bg-[#D4AF37] text-[#0A0A0A]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </button>
          </div>
        </div>

        {copyError && (
          <p role="alert" className="mt-3 text-[11px] text-rose-200">
            {copyError}
          </p>
        )}

        {templateTab === 'whatsapp' ? (
          <div className="mt-3.5 space-y-3">
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5 text-[11px] sm:text-xs text-white/85 font-mono leading-relaxed">
              {whatsappMessage}
            </pre>
            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={getWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#0A0A0A] transition hover:brightness-105"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Send WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(whatsappMessage, 'wa')}
                className="btn-outline-gold flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
              >
                {copiedKey === 'wa' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'wa' ? 'Copied!' : 'Copy Text'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3.5 space-y-3">
            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-xs break-words">
              <span className="text-white/50">Subject: </span>
              <span className="text-[#F3DA82] font-medium">{emailSubject}</span>
            </div>
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5 text-[11px] sm:text-xs text-white/85 font-mono leading-relaxed">
              {emailBody}
            </pre>
            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={`mailto:${SITE_CONFIG.brand.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                className="btn-gold flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>Open Email</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(`Subject: ${emailSubject}\n\n${emailBody}`, 'email')}
                className="btn-outline-gold flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
              >
                {copiedKey === 'email' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'email' ? 'Copied!' : 'Copy Email'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer navigation actions */}
        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4">
          <div className="flex gap-2">
            {onStartNew && (
              <button
                type="button"
                onClick={onStartNew}
                className="flex-1 rounded-full border border-white/20 px-3.5 py-2 text-xs text-white/80 hover:border-[#D4AF37] hover:text-white transition"
              >
                New Booking
              </button>
            )}
            <Link
              to="/"
              className="flex-1 text-center rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white hover:bg-white/10 transition"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
