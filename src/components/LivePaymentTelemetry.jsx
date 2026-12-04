import { Check, Loader2, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { formatKES } from '../config/config';

const TELEMETRY_STEPS = [
  { id: 'lock', label: 'Lock Ref' },
  { id: 'authorize', label: 'Authorize' },
  { id: 'receipt', label: 'Issue Receipt' },
];

/**
 * Live animated settlement stage showing real-time progress, concentric M-Pesa PIN radar,
 * 45-second Safaricom countdown timer, and instant fallback triggers.
 */
export default function LivePaymentTelemetry({
  method = 'mpesa_stk',
  stageIndex = 1, // 0 = locking ref, 1 = waiting PIN / verifying, 2 = confirmed
  statusMessage = '',
  amountKes = 0,
  reference = '',
  phoneNumber = '',
  stkWaiting = false,
  remainingSeconds = 45,
  maxWaitSeconds = 45,
  onSwitchToTill = null,
  onSwitchToBank = null,
  compact = false,
}) {
  const isStkRadar = method === 'mpesa_stk' && stkWaiting;
  const pctRemaining = Math.max(4, Math.min(100, Math.round((remainingSeconds / maxWaitSeconds) * 100)));

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-cinema-zoom rounded-2xl border border-gold bg-card text-ink shadow-sm ${
        compact ? 'p-3.5 space-y-3' : 'p-4 sm:p-6 space-y-4'
      }`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
        <div className="inline-flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="pay-radar-ring absolute inline-flex h-full w-full rounded-full bg-gold" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-goldtext" />
          </span>
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-goldtext">
            {isStkRadar ? 'Safaricom M-Pesa Live Prompt' : 'Processing Verification'}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-ink tabular-nums">
          <ShieldCheck className="h-3 w-3 text-goldtext" aria-hidden="true" />
          <span>{formatKES(amountKes)}</span>
          {reference && <span className="text-muted">· {reference}</span>}
        </span>
      </div>

      {/* 3-Step Animated Pipeline */}
      <div className="grid grid-cols-3 gap-2">
        {TELEMETRY_STEPS.map((step, idx) => {
          const isDone = idx < stageIndex;
          const isCurrent = idx === stageIndex;
          return (
            <div key={step.id} className="flex flex-col items-center text-center">
              <div className="relative flex h-8 w-8 items-center justify-center">
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="pay-radar-ring absolute inset-0 rounded-full border border-gold"
                  />
                )}
                <span
                  className={`relative flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition ${
                    isDone
                      ? 'border-gold bg-gold text-ink'
                      : isCurrent
                        ? 'border-gold bg-bg text-goldtext'
                        : 'border-line bg-bg text-muted'
                  }`}
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : isCurrent ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    idx + 1
                  )}
                </span>
              </div>
              <span
                className={`mt-1 text-[10px] sm:text-[11px] font-medium ${
                  isCurrent ? 'text-goldtext font-semibold' : isDone ? 'text-ink' : 'text-muted'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* STK Dual-Radar + Live Countdown OR Verification Stream Bar */}
      {isStkRadar ? (
        <div className="rounded-xl border border-line bg-bg p-3.5 sm:p-4 text-center space-y-3">
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
            <span
              aria-hidden="true"
              className="pay-radar-ring absolute inset-0 rounded-full border-2 border-gold"
            />
            <span
              aria-hidden="true"
              className="pay-radar-ring-delayed absolute inset-0 rounded-full border border-[#25D366]"
            />
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-card text-goldtext shadow-xs">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          <div>
            <p className="text-xs sm:text-sm font-semibold text-ink">
              Check your phone {phoneNumber ? `(${phoneNumber})` : ''} &amp; enter your M-Pesa PIN
            </p>
            <p className="mt-0.5 text-[11px] text-muted">{statusMessage}</p>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-card border border-line">
              <div
                className="pay-progress-stream h-full rounded-full transition-all duration-700"
                style={{ width: `${pctRemaining}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-medium text-muted tabular-nums">
              <span>Listening for Safaricom callback...</span>
              <span className="font-semibold text-goldtext">{remainingSeconds}s remaining</span>
            </div>
          </div>

          {(onSwitchToTill || onSwitchToBank) && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px]">
              <span className="text-muted">No popup?</span>
              {onSwitchToTill && (
                <button
                  type="button"
                  onClick={onSwitchToTill}
                  className="font-semibold text-goldtext underline hover:text-ink"
                >
                  Pay via Till Number instead
                </button>
              )}
              {onSwitchToBank && (
                <button
                  type="button"
                  onClick={onSwitchToBank}
                  className="font-semibold text-ink underline hover:text-goldtext"
                >
                  Use Bank Transfer
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-bg p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-ink">
            <Sparkles className="h-4 w-4 shrink-0 text-goldtext" aria-hidden="true" />
            <span className="font-medium">
              {statusMessage || 'Securing your verified reference & official receipt...'}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-card border border-line">
            <div className="pay-progress-stream h-full w-3/4 rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
}

