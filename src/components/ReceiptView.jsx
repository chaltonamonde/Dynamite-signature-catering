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
import { downloadVisualReceiptPng } from '../utils/receiptCanvas';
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

  const handleDownloadVisualPng = () => {
    const lineItems = [
      ...(booking.services || []).map((item) => ({
        label: item.name,
        meta:
          item.pricingModel === 'per_guest'
            ? `${booking.guests} guests × ${formatKES(item.rate)}`
            : 'Full Package',
        amount:
          item.cost ??
          (item.pricingModel === 'per_guest' ? item.rate * booking.guests : item.rate),
      })),
      ...(booking.extras || []).map((extra) => ({
        label: `Add-on: ${extra.name}`,
        meta: extra.pricingModel === 'per_guest' ? `${booking.guests} guests` : 'Flat Add-on',
        amount: extra.cost,
      })),
    ];
    downloadVisualReceiptPng({
      refNumber: booking.ref,
      clientName: booking.clientName,
      phone: booking.phone,
      subtitle: `${booking.eventOccasion || 'Catering Event'} · ${booking.eventDate || ''} · ${booking.venue || 'Nairobi'}`,
      dateLabel: issuedDate,
      method: booking.paymentMethod,
      status: booking.status,
      transactionRef: booking.transactionRef,
      lineItems,
      totalAmount: booking.totalAmount,
      amountPaid: booking.amountPaid,
      remainingBalance: booking.remainingBalance,
      dueDate: booking.eventDate,
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Confirmation Hero Banner with Gold Seal & Direct WhatsApp Dispatch (Hidden on print) */}
      <div className="no-print pay-step-rise rounded-2xl border border-gold bg-card p-5 sm:p-6 shadow-sm">
        {isVirtualTest && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-gold bg-bg px-3.5 py-2 text-xs text-ink">
            <span className="inline-block h-2 w-2 rounded-full bg-gold shrink-0" />
            <span>
              <strong>Virtual Test Transaction:</strong> Simulated checkout for testing only — no
              real money was charged.
            </span>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="pay-seal-stamp hidden sm:flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-gold bg-bg text-center">
              <Sparkles className="h-4 w-4 text-goldtext" aria-hidden="true" />
              <span className="mt-0.5 text-[8px] font-bold uppercase tracking-widest text-goldtext">
                {booking.status === 'Paid' ? 'PAID' : 'VERIFIED'}
              </span>
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-goldtext uppercase">
                <Sparkles className="h-4 w-4 text-goldtext" aria-hidden="true" />
                <span>
                  {booking.status === 'Quote Requested'
                    ? 'Quote Request Received'
                    : 'Booking & Settlement Receipt Ready'}
                </span>
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-ink">
                Ref:{' '}
                <span className="text-goldtext font-mono tracking-wider">{booking.ref}</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-muted max-w-xl leading-relaxed">
                Thank you, <span className="text-ink font-medium">{booking.clientName}</span>. Your
                official receipt is ready — send it directly to our WhatsApp desk or download/print
                your PDF copy below.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2.5 shrink-0">
            <StatusBadge status={booking.status} />
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <a
                href={getWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                className="relative flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#127D3B] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <span
                  aria-hidden="true"
                  className="pay-wa-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#25D366]"
                />
                <MessageCircle className="relative h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                <span className="relative">Send Receipt to WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleDownloadVisualPng}
                className="btn-gold min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Receipt Card (PNG)</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-outline-gold min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm"
              >
                <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Print PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="btn-outline-gold min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm"
              >
                <span>TXT</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Split on Laptop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
        {/* Printable High-Contrast Receipt Document */}
        <div className="lg:col-span-7 printable-receipt rounded-2xl border border-line bg-card text-ink p-4 sm:p-7">
          {isVirtualTest && (
            <div className="mb-4 rounded-xl border border-gold bg-bg px-3.5 py-2 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-goldtext">
              Virtual Test Receipt &bull; No Real Funds Charged
            </div>
          )}
          {/* Receipt Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-6 border-b-2 border-line pb-5 sm:pb-6">
            <div className="flex items-start gap-3.5">
              <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-full border border-gold bg-ink">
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
                  className="text-[11px] sm:text-xs font-bold tracking-[0.18em] text-goldtext uppercase"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {SITE_CONFIG.brand.name}
                </p>
                <h3 className="mt-1 text-xl sm:text-3xl font-bold text-ink">
                  Official Booking Receipt
                </h3>
                <p className="mt-1 text-[11px] sm:text-xs text-muted">
                  {SITE_CONFIG.brand.phoneDisplay} &bull; {SITE_CONFIG.brand.email}
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 sm:text-right border-t border-line pt-3 sm:border-t-0 sm:pt-0">
              <div>
                <p className="text-[10px] sm:text-xs uppercase tracking-widest text-muted">
                  Booking Ref
                </p>
                <p className="text-base sm:text-xl font-bold font-mono text-ink">
                  {booking.ref}
                </p>
                <p className="text-[11px] text-muted">Issued: {issuedDate}</p>
              </div>
              <span className="inline-block rounded-full border border-gold bg-ink px-3 py-1 text-[11px] sm:text-xs font-semibold text-gold print:bg-bg print:text-ink">
                {booking.status}
              </span>
            </div>
          </div>

          {/* Client & Event Grid */}
          <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 rounded-xl bg-bg p-4 sm:p-5 border border-line">
            <div className="space-y-0.5 text-xs sm:text-sm">
              <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-goldtext">
                Billed To
              </p>
              <p className="font-semibold text-ink text-sm sm:text-base">
                {booking.clientName}
              </p>
              {booking.phone && <p className="text-muted">{booking.phone}</p>}
              {booking.email && <p className="text-muted break-all">{booking.email}</p>}
            </div>
            <div className="space-y-0.5 text-xs sm:text-sm border-t border-line pt-3 sm:border-t-0 sm:pt-0">
              <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-goldtext">
                Event Details
              </p>
              {booking.eventOccasion && (
                <p className="font-semibold text-goldtext">{booking.eventOccasion}</p>
              )}
              <p className="font-semibold text-ink">
                {booking.eventDate || 'Date TBD'} at {booking.eventTime || 'Time TBD'}
              </p>
              <p className="text-muted">{booking.venue || 'Nairobi, Kenya'}</p>
              <p className="text-muted">
                Guests: <strong className="text-ink">{booking.guests}</strong>
              </p>
              {booking.dietary?.length > 0 && (
                <p className="text-[11px] text-muted">
                  Dietary: <span className="font-medium text-ink">{booking.dietary.join(', ')}</span>
                </p>
              )}
            </div>
          </div>

          {/* Mobile Stacked Line Items */}
          <div className="mt-4 sm:hidden print:hidden rounded-xl bg-bg border border-line divide-y divide-line">
            {booking.services.map((item) => {
              const lineCost =
                item.cost ??
                (item.pricingModel === 'per_guest' ? item.rate * booking.guests : item.rate);
              return (
                <div key={item.id} className="flex items-start justify-between gap-3 p-3.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {item.pricingModel === 'per_guest'
                        ? `${booking.guests} guests × ${formatKES(item.rate)}`
                        : `Package (${formatKES(item.rate)})`}
                    </p>
                  </div>
                  <span className="font-bold text-ink shrink-0">{formatKES(lineCost)}</span>
                </div>
              );
            })}
            {(booking.extras || []).map((extra) => (
              <div key={extra.id} className="flex items-start justify-between gap-3 p-3.5 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-ink">Add-on: {extra.name}</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    {extra.pricingModel === 'per_guest' ? `${booking.guests} guests` : 'Flat'}
                  </p>
                </div>
                <span className="font-semibold text-ink shrink-0">{formatKES(extra.cost)}</span>
              </div>
            ))}
          </div>

          {/* Desktop & Print PDF 4-Column Table */}
          <div className="hidden sm:block print:block mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted">
                  <th className="py-3 pr-4">Service / Item</th>
                  <th className="py-3 px-4 text-right">Rate</th>
                  <th className="py-3 px-4 text-right">Qty / Basis</th>
                  <th className="py-3 pl-4 text-right">Amount (KES)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {booking.services.map((item) => {
                  const lineCost =
                    item.cost ??
                    (item.pricingModel === 'per_guest' ? item.rate * booking.guests : item.rate);
                  return (
                    <tr key={item.id}>
                      <td className="py-3.5 pr-4 font-medium text-ink">{item.name}</td>
                      <td className="py-3.5 px-4 text-right text-muted">
                        {formatKES(item.rate)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-muted">
                        {item.pricingModel === 'per_guest'
                          ? `${booking.guests} guests`
                          : 'Package'}
                      </td>
                      <td className="py-3.5 pl-4 text-right font-semibold text-ink">
                        {formatKES(lineCost)}
                      </td>
                    </tr>
                  );
                })}

                {(booking.extras || []).map((extra) => (
                  <tr key={extra.id}>
                    <td className="py-3 pr-4 text-ink">Add-on: {extra.name}</td>
                    <td className="py-3 px-4 text-right text-muted">
                      {extra.rate ? formatKES(extra.rate) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right text-muted">
                      {extra.pricingModel === 'per_guest' ? `${booking.guests} guests` : 'Flat'}
                    </td>
                    <td className="py-3 pl-4 text-right font-semibold text-ink">
                      {formatKES(extra.cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Remaining Balance */}
          <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row justify-between gap-4 sm:gap-6 border-t-2 border-line pt-5 sm:pt-6">
            <div className="space-y-1 text-xs text-muted max-w-md">
              <p className="font-semibold text-ink uppercase tracking-wider">
                Payment Information
              </p>
              <p>
                Method: <strong className="text-ink">{booking.paymentMethod}</strong>
              </p>
              <p>
                Plan:{' '}
                <strong className="text-ink">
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
                  <strong className="font-mono text-ink">{booking.transactionRef}</strong>
                </p>
              )}
              {booking.proofFileName && (
                <p className="break-all">
                  Proof: <strong className="text-ink">{booking.proofFileName}</strong>
                </p>
              )}
              {booking.specialRequests && (
                <p className="pt-1.5 italic text-muted">
                  Notes: &ldquo;{booking.specialRequests}&rdquo;
                </p>
              )}
            </div>

            <div className="w-full sm:w-80 space-y-2 rounded-xl bg-bg p-4 sm:p-5 border border-line">
              <div className="flex justify-between text-xs sm:text-sm text-muted">
                <span>Estimated Total</span>
                <span className="font-semibold text-ink">{formatKES(booking.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-[11px] sm:text-xs text-muted">
                <span>USD Equivalent</span>
                <span>{formatUSDFromKES(booking.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm text-goldtext font-semibold border-t border-line pt-2">
                <span>
                  {booking.status === 'Pending Verification' ? 'Amount Submitted' : 'Amount Paid'}
                </span>
                <span>{formatKES(booking.amountPaid)}</span>
              </div>
              <div className="flex justify-between text-sm sm:text-base font-bold border-t border-line pt-2 text-ink">
                <span>Remaining Balance</span>
                <span className={booking.remainingBalance > 0 ? 'text-goldtext' : 'text-ink'}>
                  {formatKES(booking.remainingBalance)}
                </span>
              </div>
              {booking.remainingBalance > 0 && booking.paymentPlan === 'half' && (
                <p className="text-[11px] text-muted font-medium pt-0.5">
                  Due 3 days before event ({getBalanceDueDate(booking.eventDate)}).
                </p>
              )}
            </div>
          </div>

          {/* Receipt Sign-off */}
          <div className="mt-6 sm:mt-8 border-t border-line pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted text-center sm:text-left">
            <p>
              {SITE_CONFIG.brand.founderName} &mdash; {SITE_CONFIG.brand.founderTitle}
            </p>
            <p
              className="font-semibold italic text-goldtext"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
            </p>
          </div>
        </div>

        {/* Confirmation Email & WhatsApp Templates */}
        <div className="no-print lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-line bg-card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-line">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-ink">
                Confirmation Templates
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Pre-filled with your reference number.
              </p>
            </div>

            <div className="inline-flex self-start rounded-full border border-line bg-bg p-1">
              <button
                type="button"
                onClick={() => setTemplateTab('whatsapp')}
                className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  templateTab === 'whatsapp'
                    ? 'bg-gold text-ink font-semibold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setTemplateTab('email')}
                className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  templateTab === 'email'
                    ? 'bg-gold text-ink font-semibold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </button>
            </div>
          </div>

          {copyError && (
            <p role="alert" className="mt-3 text-[11px] text-ink font-medium">
              {copyError}
            </p>
          )}

          {templateTab === 'whatsapp' ? (
            <div className="mt-3.5 space-y-3">
              <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3.5 text-[11px] sm:text-xs text-ink font-mono leading-relaxed">
                {whatsappMessage}
              </pre>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={getWhatsAppUrl(whatsappMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#127D3B] px-4 py-2.5 text-xs font-semibold text-white transition hover:brightness-110"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                  <span>Send Receipt to WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(whatsappMessage, 'wa')}
                  className="btn-outline-gold flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
                >
                  {copiedKey === 'wa' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === 'wa' ? 'Copied!' : 'Copy Receipt Text'}</span>
                </button>
              </div>
              {booking.paymentMethod?.toLowerCase().includes('bank') && (
                <p className="rounded-xl border border-line bg-bg px-3 py-2 text-[11px] text-muted">
                  Paying via Bank Transfer? Your uploaded slip is already stored safely — you can
                  also attach your bank receipt image directly inside the WhatsApp chat above.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-3.5 space-y-3">
              <div className="rounded-xl border border-line bg-bg px-3 py-2 text-xs break-words">
                <span className="text-muted">Subject: </span>
                <span className="text-goldtext font-medium">{emailSubject}</span>
              </div>
              <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-bg p-3.5 text-[11px] sm:text-xs text-ink font-mono leading-relaxed">
                {emailBody}
              </pre>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={`mailto:${SITE_CONFIG.brand.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                  className="btn-gold flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Open Email</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`Subject: ${emailSubject}\n\n${emailBody}`, 'email')}
                  className="btn-outline-gold flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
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
          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
            <div className="flex gap-2">
              {onStartNew && (
                <button
                  type="button"
                  onClick={onStartNew}
                  className="btn-outline-gold flex-1 min-h-[44px] rounded-full px-3.5 py-2 text-xs"
                >
                  New Booking
                </button>
              )}
              <Link
                to="/"
                className="btn-outline-gold flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs"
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
