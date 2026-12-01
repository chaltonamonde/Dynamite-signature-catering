import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChefHat,
  Copy,
  Flame,
  MapPin,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { ORDER_STATUS_STEPS, RESTAURANT_CONFIG } from '../../shared/menuCatalog.js';
import { formatKES, getWhatsAppUrl } from '../config/config';
import StatusBadge from './StatusBadge';

const STEP_ICONS = {
  Received: ShoppingBag,
  Preparing: ChefHat,
  'Out for Delivery': Truck,
  'Ready for Pickup': PackageCheck,
  Delivered: CheckCircle2,
};

export default function FoodOrderTrackerCard({
  order,
  whatsappUrl = '',
  onRefresh = null,
  refreshing = false,
  compact = false,
}) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const isPickup = order.fulfillmentType === 'pickup';
  const steps = isPickup ? ORDER_STATUS_STEPS.pickup : ORDER_STATUS_STEPS.delivery;
  const isCancelled = order.orderStatus === 'Cancelled';
  const activeIdx = Math.max(0, steps.indexOf(order.orderStatus));

  const handleCopyRef = () => {
    if (!order.ref || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(order.ref).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  const fallbackWa = getWhatsAppUrl(
    `Hello Dynamite Signature Kitchen! Checking on my food order ${order.ref} (${formatKES(order.totalAmount)}).`
  );

  return (
    <div
      className={`rounded-2xl sm:rounded-3xl border border-[#D4AF37]/35 bg-[#12100E] ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } shadow-2xl space-y-5`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            Dynamite Kitchen Ticket
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-lg sm:text-xl font-bold tracking-wider text-white">
              {order.ref}
            </span>
            <button
              type="button"
              onClick={handleCopyRef}
              aria-label="Copy order reference"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-white/75 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          {order.createdAt && (
            <p className="mt-1 text-[11px] text-white/50">
              Placed{' '}
              {new Date(order.createdAt).toLocaleString('en-KE', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={order.orderStatus} size="sm" />
          <StatusBadge status={order.paymentStatus} size="sm" />
        </div>
      </div>

      {/* Live 4-Stage Visual Kitchen Progress Stepper */}
      {isCancelled ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
          <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>This order has been cancelled. Reach us on WhatsApp if you need assistance.</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.18em] text-[#F3DA82]">
              <Flame className="h-3.5 w-3.5 text-[#C8102E]" />
              <span>Live Kitchen Progress</span>
            </span>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1 text-white/70 hover:text-[#F3DA82] transition disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {steps.map((step, idx) => {
              const done = idx <= activeIdx;
              const current = idx === activeIdx;
              const Icon = STEP_ICONS[step] || CheckCircle2;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  <div
                    className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition ${
                      current
                        ? 'border-[#F3DA82] bg-gold-gradient text-[#0A0A0A] shadow-[0_0_20px_rgba(212,175,55,0.5)]'
                        : done
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                          : 'border-white/15 bg-[#0A0A0A] text-white/35'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {current && step !== 'Delivered' && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8102E] opacity-80" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C8102E]" />
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1.5 text-[10px] sm:text-[11px] font-medium leading-tight ${
                      current ? 'text-[#F3DA82]' : done ? 'text-white/85' : 'text-white/40'
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fulfillment & Customer Summary */}
      <div className="rounded-2xl border border-white/10 bg-[#0A0A0A]/80 p-3.5 text-xs space-y-1.5">
        <div className="flex items-start gap-2 text-white/85">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
          <div>
            <p className="font-semibold text-white">
              {isPickup ? 'Self Pickup' : `Delivery — ${order.deliveryZone}`}
            </p>
            <p className="text-white/65">
              {isPickup ? RESTAURANT_CONFIG.pickupLocation : order.deliveryAddress}
            </p>
          </div>
        </div>
        {order.deliveryNotes && (
          <p className="pl-5 text-[11px] italic text-white/55">Note: {order.deliveryNotes}</p>
        )}
      </div>

      {/* Ordered Dishes Breakdown */}
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
          Items Ordered ({(order.items || []).reduce((s, i) => s + (i.quantity || 1), 0)})
        </p>
        <ul className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0A0A0A]/65">
          {(order.items || []).map((item, idx) => (
            <li key={`${item.itemId || idx}-${idx}`} className="flex items-start justify-between gap-3 p-3 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-white">
                  <span className="text-[#F3DA82] font-semibold">{item.quantity}x</span>{' '}
                  {item.name}
                </p>
                <div className="mt-0.5 flex flex-wrap gap-1.5 text-[10px] text-white/55">
                  {item.spiceLevel && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5">
                      {item.spiceLevel}
                    </span>
                  )}
                  {(item.addons || []).map((addon) => (
                    <span
                      key={addon.id || addon.name}
                      className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-0.5 text-[#F3DA82]"
                    >
                      + {addon.name}
                    </span>
                  ))}
                </div>
                {item.notes && (
                  <p className="mt-1 text-[10px] italic text-white/50">&ldquo;{item.notes}&rdquo;</p>
                )}
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-white/90">
                {formatKES(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Totals & Payment Method */}
      <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs">
        <div className="flex justify-between text-white/65">
          <span>Dishes Subtotal</span>
          <span className="tabular-nums">{formatKES(order.subtotal)}</span>
        </div>
        <div className="flex justify-between text-white/65">
          <span>{isPickup ? 'Self Pickup' : 'Delivery Fee'}</span>
          <span className={order.deliveryFee === 0 ? 'font-semibold text-emerald-400' : 'tabular-nums'}>
            {order.deliveryFee === 0 ? 'FREE' : formatKES(order.deliveryFee)}
          </span>
        </div>
        <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-white">
          <span>Total ({order.paymentMethod})</span>
          <span className="text-[#F3DA82] tabular-nums">{formatKES(order.totalAmount)}</span>
        </div>
        {order.transactionRef && (
          <p className="text-[11px] text-white/50 font-mono">
            Transaction Ref: {order.transactionRef}
          </p>
        )}
      </div>

      {/* Direct Kitchen WhatsApp Button */}
      <a
        href={whatsappUrl || fallbackWa}
        target="_blank"
        rel="noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs sm:text-sm font-semibold text-[#0A0A0A] transition hover:brightness-105"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Share Order Ticket on WhatsApp</span>
      </a>
    </div>
  );
}

