import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChefHat,
  Copy,
  Download,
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
import { buildFoodOrderReceiptText } from '../services/paymentHandlers';
import { downloadVisualReceiptPng } from '../utils/receiptCanvas';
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
  const [receiptCopied, setReceiptCopied] = useState(false);

  if (!order) return null;

  const isPickup = order.fulfillmentType === 'pickup';
  const steps = isPickup ? ORDER_STATUS_STEPS.pickup : ORDER_STATUS_STEPS.delivery;
  const isCancelled = order.orderStatus === 'Cancelled';
  const activeIdx = Math.max(0, steps.indexOf(order.orderStatus));

  const receiptText = buildFoodOrderReceiptText(order);

  const handleCopyRef = () => {
    if (!order.ref || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(order.ref).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  const handleCopyReceipt = () => {
    if (!receiptText || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(receiptText).then(() => {
      setReceiptCopied(true);
      setTimeout(() => setReceiptCopied(false), 2000);
    }).catch(() => {});
  };

  const handleDownloadCard = () => {
    downloadVisualReceiptPng({
      refNumber: order.ref,
      clientName: order.customerName,
      phone: order.phone,
      subtitle: isPickup ? 'Self Pickup (Nairobi Kitchen)' : `Delivery · ${order.deliveryZone}`,
      dateLabel: order.createdAt
        ? new Date(order.createdAt).toLocaleDateString('en-KE')
        : new Date().toLocaleDateString('en-KE'),
      method: order.paymentMethod,
      status: order.paymentStatus,
      transactionRef: order.transactionRef,
      lineItems: (order.items || []).map((i) => ({
        label: `${i.quantity}x ${i.name}`,
        meta: i.spiceLevel || 'Freshly Prepared',
        amount: i.lineTotal,
      })),
      totalAmount: order.totalAmount,
      amountPaid: order.paymentStatus === 'Paid' ? order.totalAmount : 0,
      remainingBalance: order.paymentStatus === 'Paid' ? 0 : order.totalAmount,
    });
  };

  const fallbackWa = getWhatsAppUrl(receiptText);

  return (
    <div
      className={`rounded-2xl border border-line bg-card text-ink ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } space-y-5`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
            Dynamite Kitchen Ticket
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-lg sm:text-xl font-bold tracking-wider text-ink">
              {order.ref}
            </span>
            <button
              type="button"
              onClick={handleCopyRef}
              aria-label="Copy order reference"
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-medium text-ink hover:border-gold hover:text-goldtext transition"
            >
              {copied ? <Check className="h-3 w-3 text-goldtext" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          {order.createdAt && (
            <p className="mt-1 text-[11px] text-muted">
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
        <div className="flex items-center gap-2.5 rounded-xl border border-ink bg-bg p-3.5 text-xs text-ink">
          <XCircle className="h-4 w-4 shrink-0 text-ink" />
          <span>This order has been cancelled. Reach us on WhatsApp if you need assistance.</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.16em] text-goldtext">
              <Flame className="h-3.5 w-3.5 text-goldtext" />
              <span>Live Kitchen Progress</span>
            </span>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex min-h-[32px] items-center gap-1 text-muted hover:text-ink transition disabled:opacity-50"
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
                        ? 'border-gold bg-gold text-ink'
                        : done
                          ? 'border-ink bg-ink text-card'
                          : 'border-line bg-bg text-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p
                    className={`mt-1.5 text-[10px] sm:text-[11px] font-medium leading-tight ${
                      current ? 'text-goldtext font-semibold' : done ? 'text-ink' : 'text-muted'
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
      <div className="rounded-xl border border-line bg-bg p-3.5 text-xs space-y-1.5">
        <div className="flex items-start gap-2 text-ink">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-goldtext" />
          <div>
            <p className="font-semibold text-ink">
              {isPickup ? 'Self Pickup' : `Delivery — ${order.deliveryZone}`}
            </p>
            <p className="text-muted">
              {isPickup ? RESTAURANT_CONFIG.pickupLocation : order.deliveryAddress}
            </p>
          </div>
        </div>
        {order.deliveryNotes && (
          <p className="pl-5 text-[11px] italic text-muted">Note: {order.deliveryNotes}</p>
        )}
      </div>

      {/* Ordered Dishes Breakdown */}
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          Items Ordered ({(order.items || []).reduce((s, i) => s + (i.quantity || 1), 0)})
        </p>
        <ul className="divide-y divide-line rounded-xl border border-line bg-bg">
          {(order.items || []).map((item, idx) => (
            <li key={`${item.itemId || idx}-${idx}`} className="flex items-start justify-between gap-3 p-3 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-ink">
                  <span className="text-goldtext font-semibold">{item.quantity}x</span>{' '}
                  {item.name}
                </p>
                <div className="mt-0.5 flex flex-wrap gap-1.5 text-[10px] text-muted">
                  {item.spiceLevel && (
                    <span className="rounded-full border border-line bg-card px-2 py-0.5">
                      {item.spiceLevel}
                    </span>
                  )}
                  {(item.addons || []).map((addon) => (
                    <span
                      key={addon.id || addon.name}
                      className="rounded-full border border-gold bg-card px-2 py-0.5 text-goldtext"
                    >
                      + {addon.name}
                    </span>
                  ))}
                </div>
                {item.notes && (
                  <p className="mt-1 text-[10px] italic text-muted">&ldquo;{item.notes}&rdquo;</p>
                )}
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-ink">
                {formatKES(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Totals & Payment Method */}
      <div className="space-y-1.5 border-t border-line pt-3 text-xs">
        <div className="flex justify-between text-muted">
          <span>Dishes Subtotal</span>
          <span className="tabular-nums">{formatKES(order.subtotal)}</span>
        </div>
        <div className="flex justify-between text-muted">
          <span>{isPickup ? 'Self Pickup' : 'Delivery Fee'}</span>
          <span className={order.deliveryFee === 0 ? 'font-semibold text-goldtext' : 'tabular-nums'}>
            {order.deliveryFee === 0 ? 'FREE' : formatKES(order.deliveryFee)}
          </span>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-sm font-bold text-ink">
          <span>Total ({order.paymentMethod})</span>
          <span className="text-goldtext tabular-nums">{formatKES(order.totalAmount)}</span>
        </div>
        {order.transactionRef && (
          <p className="text-[11px] text-muted font-mono">
            Transaction Ref: {order.transactionRef}
          </p>
        )}
      </div>

      {/* Direct WhatsApp Official Receipt Dispatch + Copy */}
      <div className="space-y-2">
        <a
          href={whatsappUrl || fallbackWa}
          target="_blank"
          rel="noreferrer"
          className="relative w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#127D3B] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <span
            aria-hidden="true"
            className="pay-wa-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#25D366]"
          />
          <MessageCircle className="relative h-4 w-4 fill-current" aria-hidden="true" />
          <span className="relative">Send Official Receipt to WhatsApp</span>
        </a>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadCard}
            className="btn-gold min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Card (PNG)</span>
          </button>
          <button
            type="button"
            onClick={handleCopyReceipt}
            className="btn-outline-gold min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium"
          >
            {receiptCopied ? (
              <Check className="h-3.5 w-3.5 text-goldtext" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{receiptCopied ? 'Copied!' : 'Copy Receipt'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
