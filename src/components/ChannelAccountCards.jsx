import { Building2, Check, Copy, MessageCircle, Store } from 'lucide-react';
import { SITE_CONFIG, formatKES, getWhatsAppUrl } from '../config/config';

/**
 * Copyable M-Pesa Buy Goods Till account panel (or WhatsApp Till setup fallback).
 */
export function MpesaTillDetailsCard({
  amountKes,
  referenceLabel = '',
  copiedKey = '',
  onCopy,
  compact = false,
}) {
  const { mpesaTill } = SITE_CONFIG.payments;
  const tillReady = Boolean(mpesaTill.enabled && mpesaTill.tillNumber);

  const askTillUrl = getWhatsAppUrl(
    `Hello Dynamite Signature Catering! I would like to pay ${formatKES(amountKes)}${
      referenceLabel ? ` for ${referenceLabel}` : ''
    } via M-Pesa Buy Goods Till. Please confirm the live Till number.`
  );

  if (!tillReady) {
    return (
      <div className="rounded-xl border border-gold/60 bg-card p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg border border-line text-goldtext">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                M-Pesa Buy Goods Till
              </p>
              <p className="text-xs font-medium text-ink">
                {mpesaTill.businessName || 'DYNAMITE SIGNATURE CATERING'}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-muted">
            Till Number Needed
          </span>
        </div>

        <p className="text-[11px] sm:text-xs text-muted leading-relaxed">
          Set <code className="rounded bg-bg px-1 py-0.5 font-mono text-[11px] text-ink">VITE_MPESA_TILL_NUMBER</code>{' '}
          to display your live Till automatically, or request today&rsquo;s Till number via WhatsApp
          before entering your M-Pesa confirmation code below.
        </p>

        <a
          href={askTillUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-3.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-[#25D366]/20 transition"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#128C7E]" aria-hidden="true" />
          <span>Request Till via WhatsApp</span>
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-gold bg-card p-3.5 sm:p-4">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-goldtext font-semibold">
            M-Pesa Buy Goods Till
          </p>
          <p className="mt-0.5 text-lg sm:text-2xl font-bold font-mono tracking-wider text-ink break-all">
            {mpesaTill.tillNumber}
          </p>
          <p className="text-[11px] text-muted">{mpesaTill.businessName}</p>
        </div>

        <button
          type="button"
          onClick={() => onCopy?.(mpesaTill.tillNumber, 'till')}
          className="btn-outline-gold min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shrink-0"
        >
          {copiedKey === 'till' ? (
            <Check className="h-3.5 w-3.5 text-goldtext" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{copiedKey === 'till' ? 'Copied Till!' : 'Copy Till'}</span>
        </button>
      </div>

      {!compact && (
        <ol className="space-y-1 text-xs text-muted list-decimal list-inside rounded-xl bg-card p-3.5 border border-line">
          <li>
            Open M-Pesa &rarr; <strong className="text-ink">Lipa na M-Pesa</strong> &rarr;{' '}
            <strong className="text-ink">Buy Goods &amp; Services</strong>.
          </li>
          <li>
            Enter Till{' '}
            <strong className="font-mono text-goldtext">{mpesaTill.tillNumber}</strong> &bull;
            Amount: <strong className="text-goldtext">{formatKES(amountKes)}</strong>.
          </li>
          <li>Confirm PIN, then paste your M-Pesa SMS confirmation code below.</li>
        </ol>
      )}
    </div>
  );
}

/**
 * Copyable Bank Account Transfer card (or WhatsApp bank-account request fallback).
 */
export function BankAccountDetailsCard({
  amountKes,
  referenceLabel = '',
  copiedKey = '',
  onCopy,
  compact = false,
}) {
  const { bankTransfer } = SITE_CONFIG.payments;
  const bankReady = Boolean(bankTransfer.enabled && bankTransfer.bankName && bankTransfer.accountNumber);

  const askBankUrl = getWhatsAppUrl(
    `Hello Dynamite Signature Catering! I would like to pay ${formatKES(amountKes)}${
      referenceLabel ? ` for ${referenceLabel}` : ''
    } by Bank Transfer / PesaLink. Please share the live bank account details.`
  );

  if (!bankReady) {
    return (
      <div className="rounded-xl border border-gold/60 bg-card p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg border border-line text-goldtext">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                Bank Account / PesaLink EFT
              </p>
              <p className="text-xs font-medium text-ink">
                Dynamite Signature Catering &amp; Culinary Experiences
              </p>
            </div>
          </div>
          <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-muted">
            Account Needed
          </span>
        </div>

        <p className="text-[11px] sm:text-xs text-muted leading-relaxed">
          Configure{' '}
          <code className="rounded bg-bg px-1 py-0.5 font-mono text-[11px] text-ink">
            VITE_BANK_NAME
          </code>
          ,{' '}
          <code className="rounded bg-bg px-1 py-0.5 font-mono text-[11px] text-ink">
            VITE_BANK_ACCOUNT_NAME
          </code>{' '}
          &amp;{' '}
          <code className="rounded bg-bg px-1 py-0.5 font-mono text-[11px] text-ink">
            VITE_BANK_ACCOUNT_NUMBER
          </code>{' '}
          to display your bank details here, or request corporate EFT instructions on WhatsApp and
          submit your reference / slip below.
        </p>

        <a
          href={askBankUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-3.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-[#25D366]/20 transition"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#128C7E]" aria-hidden="true" />
          <span>Request Bank Details on WhatsApp</span>
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gold bg-card p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg border border-line text-goldtext">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
              Direct Bank Transfer / PesaLink
            </p>
            <p className="text-xs font-semibold text-ink">{bankTransfer.bankName}</p>
          </div>
        </div>
        <span className="text-xs font-bold text-goldtext tabular-nums">
          {formatKES(amountKes)}
        </span>
      </div>

      <div className={`grid gap-2 text-xs ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div className="rounded-lg border border-line bg-bg px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-muted">Account Name</p>
          <p className="font-semibold text-ink truncate">
            {bankTransfer.accountName || 'Dynamite Signature Catering'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3 py-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted">Account Number</p>
            <p className="font-mono font-bold text-ink truncate">{bankTransfer.accountNumber}</p>
          </div>
          <button
            type="button"
            onClick={() => onCopy?.(bankTransfer.accountNumber, 'bank_acct')}
            aria-label="Copy bank account number"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-line bg-card px-2.5 text-[10px] font-semibold text-ink hover:border-gold"
          >
            {copiedKey === 'bank_acct' ? (
              <Check className="h-3 w-3 text-goldtext" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{copiedKey === 'bank_acct' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {(bankTransfer.branch || bankTransfer.swiftCode) && (
          <div className="rounded-lg border border-line bg-bg px-3 py-2 sm:col-span-2 flex flex-wrap justify-between gap-2 text-[11px]">
            {bankTransfer.branch && (
              <span>
                <span className="text-muted">Branch: </span>
                <strong className="text-ink">{bankTransfer.branch}</strong>
              </span>
            )}
            {bankTransfer.swiftCode && (
              <span>
                <span className="text-muted">SWIFT: </span>
                <strong className="font-mono text-ink">{bankTransfer.swiftCode}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {referenceLabel && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-gold bg-bg px-3 py-2 text-[11px]">
          <span className="text-muted">
            Narration Ref: <strong className="font-mono text-ink">{referenceLabel}</strong>
          </span>
          <button
            type="button"
            onClick={() => onCopy?.(referenceLabel, 'bank_ref')}
            className="text-goldtext font-semibold hover:underline shrink-0"
          >
            {copiedKey === 'bank_ref' ? 'Copied!' : 'Copy Ref'}
          </button>
        </div>
      )}
    </div>
  );
}

