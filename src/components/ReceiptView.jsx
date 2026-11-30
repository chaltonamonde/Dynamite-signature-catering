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
  const [fallbackIssuedAt] = useState(() => new Date().toISOString());

  if (!booking) return null;

  const { whatsappMessage, emailSubject, emailBody } = buildConfirmationTemplates(booking);
  const issuedDate = new Date(booking.createdAt || fallbackIssuedAt).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      // Fallback ignored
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
    <div className="space-y-8">
      {/* Confirmation Hero Banner (Hidden on print) */}
      <div className="no-print rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#1B1712] via-[#12100E] to-[#1A0D10] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#D4AF37] uppercase">
              <Sparkles className="h-4 w-4 text-[#C8102E]" />
              <span>
                {booking.status === 'Quote Requested'
                  ? 'Custom Quote Request Received'
                  : 'Booking & Payment Recorded'}
              </span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-white">
              Reference:{' '}
              <span className="text-gold-gradient font-mono tracking-wider">{booking.ref}</span>
            </h2>
            <p className="mt-2 text-sm text-white/70 max-w-xl">
              Thank you, <span className="text-white font-medium">{booking.clientName}</span>. Your
              reservation with {SITE_CONFIG.brand.shortName} is logged in our system. Save or print
              your PDF receipt below and send your confirmation straight to Chef Daniel’s WhatsApp
              concierge.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <StatusBadge status={booking.status} />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save PDF Receipt</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download Copy</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Printable High-Contrast Luxury Receipt Document */}
      <div className="printable-receipt rounded-3xl border border-[#D4AF37]/50 bg-[#FAF7F2] text-[#111111] p-6 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b-2 border-[#D4AF37]/50 pb-6">
          <div>
            <p
              className="text-xs font-bold tracking-[0.26em] text-[#9E771A] uppercase"
              style={{ fontFamily: 'var(--font-crest)' }}
            >
              {SITE_CONFIG.brand.name}
            </p>
            <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0A0A0A]">
              Official Booking Receipt
            </h3>
            <p className="mt-1 text-xs text-neutral-600">
              {SITE_CONFIG.brand.fullName} &bull; {SITE_CONFIG.brand.location}
            </p>
            <p className="text-xs text-neutral-600">
              {SITE_CONFIG.brand.phoneDisplay} &bull; {SITE_CONFIG.brand.email}
            </p>
          </div>

          <div className="sm:text-right space-y-1.5">
            <p className="text-xs uppercase tracking-widest text-neutral-500">Booking Ref</p>
            <p className="text-xl font-bold font-mono text-[#0A0A0A]">{booking.ref}</p>
            <p className="text-xs text-neutral-600">Issued: {issuedDate}</p>
            <div className="pt-1">
              <span className="inline-block rounded-full border border-[#D4AF37] bg-[#0A0A0A] px-3 py-1 text-xs font-semibold text-[#F3DA82] print:bg-neutral-100 print:text-black">
                Status: {booking.status}
              </span>
            </div>
          </div>
        </div>

        {/* Client & Event Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 rounded-2xl bg-white p-5 border border-neutral-200">
          <div className="space-y-1 text-sm">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#9E771A]">
              Billed To
            </p>
            <p className="font-semibold text-[#0A0A0A] text-base">{booking.clientName}</p>
            {booking.phone && <p className="text-neutral-600">{booking.phone}</p>}
            {booking.email && <p className="text-neutral-600">{booking.email}</p>}
          </div>
          <div className="space-y-1 text-sm">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#9E771A]">
              Event Details
            </p>
            <p className="font-semibold text-[#0A0A0A]">
              {booking.eventDate || 'Date TBD'} at {booking.eventTime || 'Time TBD'}
            </p>
            <p className="text-neutral-600">{booking.venue || 'Nairobi, Kenya'}</p>
            <p className="text-neutral-600">
              Estimated Guests: <strong className="text-[#0A0A0A]">{booking.guests}</strong>
            </p>
            {booking.dietary?.length > 0 && (
              <p className="text-xs text-neutral-600">
                Dietary: <span className="font-medium">{booking.dietary.join(', ')}</span>
              </p>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="mt-6 overflow-x-auto">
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
        <div className="mt-6 flex flex-col sm:flex-row justify-between gap-6 border-t-2 border-neutral-200 pt-6">
          <div className="space-y-1.5 text-xs text-neutral-600 max-w-md">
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
              <p>
                Transaction / Ref Code:{' '}
                <strong className="font-mono text-[#0A0A0A]">{booking.transactionRef}</strong>
              </p>
            )}
            {booking.proofFileName && (
              <p>
                Uploaded Proof:{' '}
                <strong className="text-[#0A0A0A]">{booking.proofFileName}</strong>
              </p>
            )}
            {booking.specialRequests && (
              <p className="pt-2 italic text-neutral-600">
                Notes: &ldquo;{booking.specialRequests}&rdquo;
              </p>
            )}
          </div>

          <div className="w-full sm:w-80 space-y-2.5 rounded-2xl bg-white p-5 border border-[#D4AF37]/40">
            <div className="flex justify-between text-sm text-neutral-600">
              <span>Estimated Total</span>
              <span className="font-semibold text-[#0A0A0A]">{formatKES(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-500">
              <span>USD Equivalent</span>
              <span>{formatUSDFromKES(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-sm text-emerald-700 font-semibold border-t border-neutral-200 pt-2">
              <span>
                {booking.status === 'Pending Verification'
                  ? 'Amount Submitted'
                  : 'Amount Paid'}
              </span>
              <span>{formatKES(booking.amountPaid)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-neutral-200 pt-2.5 text-[#0A0A0A]">
              <span>Remaining Balance</span>
              <span className={booking.remainingBalance > 0 ? 'text-[#C8102E]' : 'text-emerald-700'}>
                {formatKES(booking.remainingBalance)}
              </span>
            </div>
            {booking.remainingBalance > 0 && booking.paymentPlan === 'half' && (
              <p className="text-[11px] text-[#C8102E] font-medium pt-1">
                Balance due 3 days before event ({getBalanceDueDate(booking.eventDate)}).
              </p>
            )}
          </div>
        </div>

        {/* Receipt Sign-off */}
        <div className="mt-8 border-t border-neutral-300 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>
            {SITE_CONFIG.brand.founderName} &mdash; {SITE_CONFIG.brand.founderTitle}
          </p>
          <p className="font-semibold italic text-[#9E771A]" style={{ fontFamily: 'var(--font-display)' }}>
            &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
          </p>
        </div>
      </div>

      {/* Confirmation Email & WhatsApp Templates (Hidden on print) */}
      <div className="no-print rounded-3xl border border-white/10 bg-[#141210] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <h3 className="text-xl font-semibold text-white">
              Confirmation Email &amp; WhatsApp Templates
            </h3>
            <p className="text-xs sm:text-sm text-white/60 mt-1">
              Ready-to-send confirmation copy pre-filled with your reference number.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-[#0A0A0A] p-1">
            <button
              type="button"
              onClick={() => setTemplateTab('whatsapp')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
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
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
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

        {templateTab === 'whatsapp' ? (
          <div className="mt-5 space-y-4">
            <pre className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#0A0A0A] p-5 text-xs sm:text-sm text-white/85 font-mono leading-relaxed">
              {whatsappMessage}
            </pre>
            <div className="flex flex-wrap gap-3">
              <a
                href={getWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0A0A0A] transition hover:brightness-105"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send via WhatsApp to Chef Daniel</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(whatsappMessage, 'wa')}
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm"
              >
                {copiedKey === 'wa' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedKey === 'wa' ? 'Copied!' : 'Copy WhatsApp Text'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] px-4 py-3 text-xs sm:text-sm">
              <span className="text-white/50">Subject: </span>
              <span className="text-[#F3DA82] font-medium">{emailSubject}</span>
            </div>
            <pre className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#0A0A0A] p-5 text-xs sm:text-sm text-white/85 font-mono leading-relaxed">
              {emailBody}
            </pre>
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${SITE_CONFIG.brand.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm"
              >
                <Mail className="h-4 w-4" />
                <span>Open in Email Client</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(`Subject: ${emailSubject}\n\n${emailBody}`, 'email')}
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm"
              >
                {copiedKey === 'email' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedKey === 'email' ? 'Copied!' : 'Copy Email Template'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer navigation actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <Link to="/admin" className="text-xs sm:text-sm text-[#D4AF37] hover:underline">
            View this booking live in Admin Dashboard &rarr;
          </Link>
          <div className="flex gap-3">
            {onStartNew && (
              <button
                type="button"
                onClick={onStartNew}
                className="rounded-full border border-white/20 px-5 py-2 text-xs sm:text-sm text-white/80 hover:border-[#D4AF37] hover:text-white transition"
              >
                Create Another Booking
              </button>
            )}
            <Link
              to="/"
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs sm:text-sm text-white hover:bg-white/10 transition"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
