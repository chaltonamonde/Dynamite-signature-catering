import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  DELIVERY_ZONES,
  RESTAURANT_CONFIG,
} from '../../shared/menuCatalog.js';
import { formatKES, getWhatsAppUrl } from '../config/config';
import { useCart } from '../context/cartHelpers';
import {
  buildFoodOrderReceiptText,
  createFoodOrder,
  fetchGatewayStatus,
  pollMpesaStkStatus,
} from '../services/paymentHandlers';
import { BankAccountDetailsCard, MpesaTillDetailsCard } from './ChannelAccountCards';
import LivePaymentTelemetry from './LivePaymentTelemetry';
import SafeImage from './SafeImage';
import FoodOrderTrackerCard from './FoodOrderTrackerCard';

const PAYMENT_OPTIONS = [
  {
    id: 'mpesa_stk',
    label: 'M-Pesa STK Push',
    subtitle: 'Instant PIN prompt on your phone',
    icon: Smartphone,
  },
  {
    id: 'mpesa_till',
    label: 'M-Pesa Buy Goods Till',
    subtitle: 'Copy Till & enter confirmation code',
    icon: Sparkles,
  },
  {
    id: 'bank_transfer',
    label: 'Bank Account Transfer',
    subtitle: 'EFT / PesaLink + Transfer Ref',
    icon: Building2,
  },
  {
    id: 'pay_on_delivery',
    label: 'Pay on Delivery / Pickup',
    subtitle: 'M-Pesa or Cash at your door',
    icon: Banknote,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp Concierge Order',
    subtitle: 'Log ticket & confirm on WhatsApp',
    icon: MessageCircle,
  },
];

export default function CartDrawer() {
  const {
    items,
    rawItems,
    fulfillmentType,
    deliveryZoneId,
    totals,
    drawerOpen,
    lastOrder,
    updateQuantity,
    removeItem,
    clearCart,
    setFulfillmentType,
    setDeliveryZoneId,
    closeDrawer,
    setLastOrder,
  } = useCart();

  const [view, setView] = useState('bag'); // 'bag' | 'checkout' | 'confirmed'
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [gatewayInfo, setGatewayInfo] = useState({
    loaded: false,
    stkLive: false,
    virtualAllowed: false,
  });
  const [paymentChoice, setPaymentChoice] = useState('mpesa_stk');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [mpesaCode, setMpesaCode] = useState('');
  const [bankReference, setBankReference] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [telemetryStage, setTelemetryStage] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [stkWaiting, setStkWaiting] = useState(false);
  const [stkRemainingSec, setStkRemainingSec] = useState(45);
  const [activeOrderRef, setActiveOrderRef] = useState('');
  const stkAbortRef = useRef(false);
  const [error, setError] = useState('');
  const [confirmedData, setConfirmedData] = useState(null);

  const handleCopyDetail = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setError('Clipboard copy was blocked — please copy the number manually.');
    }
  };

  useEffect(() => {
    if (!drawerOpen) return undefined;
    let active = true;
    fetchGatewayStatus().then((res) => {
      if (!active || !res?.ok || !res.configured) return;
      setGatewayInfo({
        loaded: true,
        stkLive: Boolean(res.configured.mpesaStk),
        virtualAllowed: Boolean(res.configured.virtualPaymentsAllowed),
      });
    });
    return () => {
      active = false;
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  const freeProgress = Math.min(
    100,
    Math.round((totals.subtotal / RESTAURANT_CONFIG.freeDeliveryThreshold) * 100)
  );

  const buildFallbackWhatsAppLink = () => {
    const lines = items
      .map((item) => {
        const addons = item.addons.length ? ` (+ ${item.addons.map((a) => a.name).join(', ')})` : '';
        return `• ${item.quantity}x ${item.name}${addons} [${item.spiceLevel}] — ${formatKES(item.lineTotal)}`;
      })
      .join('\n');
    const summary = [
      `*DYNAMITE SIGNATURE FOOD ORDER*`,
      `Name: ${customerName || 'Guest'}`,
      `Phone: ${phone || 'N/A'}`,
      fulfillmentType === 'pickup'
        ? `Fulfillment: Self Pickup (Nairobi Kitchen)`
        : `Delivery: ${totals.deliveryZone?.shortLabel} — ${deliveryAddress}`,
      deliveryNotes ? `Notes: ${deliveryNotes}` : '',
      '',
      lines,
      '',
      `*Total: ${formatKES(totals.totalAmount)}*`,
    ]
      .filter(Boolean)
      .join('\n');
    return getWhatsAppUrl(summary);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    stkAbortRef.current = false;
    setError('');
    setSubmitting(true);
    setTelemetryStage(0);
    setStkWaiting(false);
    setStkRemainingSec(45);
    setActiveOrderRef('');
    setStatusMessage('Locking items & creating kitchen ticket...');

    const payload = {
      items: rawItems.map((entry) => ({
        itemId: entry.itemId,
        quantity: entry.quantity,
        addonIds: entry.addonIds,
        spiceLevel: entry.spiceLevel,
        notes: entry.notes,
      })),
      fulfillmentType,
      deliveryZoneId,
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      deliveryAddress: deliveryAddress.trim(),
      deliveryNotes: deliveryNotes.trim(),
      paymentChoice,
      mpesaPhone: (mpesaPhone || phone).trim(),
      mpesaCode: mpesaCode.trim().toUpperCase(),
      bankReference: bankReference.trim().toUpperCase(),
    };

    const res = await createFoodOrder(payload);
    if (!res.ok || !res.order) {
      setSubmitting(false);
      setStatusMessage('');
      setError(
        res.error || 'Could not place your order right now. Please try again or order on WhatsApp.'
      );
      return;
    }

    setActiveOrderRef(res.order.ref);
    setTelemetryStage(1);

    // For live Daraja STK Push, poll Safaricom status cleanly inside the drawer
    if (paymentChoice === 'mpesa_stk' && res.pending && res.order.checkoutRequestId) {
      setStkWaiting(true);
      setStatusMessage(
        `Safaricom PIN prompt sent (${res.order.ref}). Confirm on your phone to unlock receipt...`
      );
      const pollRes = await pollMpesaStkStatus({
        bookingRef: res.order.ref,
        checkoutRequestId: res.order.checkoutRequestId,
        shouldAbort: () => stkAbortRef.current,
        onTick: ({ remainingSeconds }) => setStkRemainingSec(remainingSeconds),
      });

      if (pollRes.state === 'aborted' || stkAbortRef.current) {
        return;
      }

      setSubmitting(false);
      setStkWaiting(false);
      setStatusMessage('');

      if (!pollRes.ok || !pollRes.order) {
        setError(
          pollRes.error ||
            `Payment still pending for ticket ${res.order.ref}. Switch to M-Pesa Till or send via WhatsApp.`
        );
        return;
      }

      const finalResult = {
        order: pollRes.order,
        message: 'M-Pesa payment verified! Your kitchen ticket & official receipt are ready.',
        whatsappUrl: getWhatsAppUrl(buildFoodOrderReceiptText(pollRes.order)),
        virtualTest: false,
        pending: false,
      };
      setTelemetryStage(2);
      setConfirmedData(finalResult);
      setLastOrder(finalResult);
      clearCart();
      setView('confirmed');
      return;
    }

    setSubmitting(false);
    setStatusMessage('');
    setTelemetryStage(2);

    const result = {
      order: res.order,
      message: res.message || 'Order received by Dynamite Signature Kitchen!',
      whatsappUrl: res.whatsappUrl || getWhatsAppUrl(buildFoodOrderReceiptText(res.order)),
      virtualTest: Boolean(res.virtualTest),
      pending: Boolean(res.pending),
    };

    setConfirmedData(result);
    setLastOrder(result);
    clearCart();
    setView('confirmed');
  };

  const activeConfirmation = confirmedData || lastOrder;

  const handleClose = () => {
    closeDrawer();
    if (view === 'confirmed') {
      setView('bag');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dynamite Signature Restaurant Bag and Checkout"
      onClick={handleClose}
      className="animate-cinema-fade fixed inset-0 z-[65] flex justify-end bg-ink/70 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full max-w-md flex-col border-l border-line bg-card text-ink safe-top safe-bottom"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            {view === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setView('bag');
                }}
                aria-label="Back to bag"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-bg text-ink hover:border-gold hover:text-goldtext transition"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                Dynamite Kitchen
              </p>
              <h2 className="text-lg font-semibold text-ink leading-tight">
                {view === 'bag'
                  ? `Your Order Bag (${totals.totalItemCount})`
                  : view === 'checkout'
                    ? 'Express Checkout'
                    : 'Order Confirmed'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close order drawer"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-bg text-ink hover:border-gold hover:text-goldtext transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ===================================================================
            VIEW 1: BAG REVIEW
           =================================================================== */}
        {view === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-bg text-goldtext">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-ink">Your Bag Is Empty</h3>
                  <p className="mt-1.5 max-w-xs text-xs text-muted leading-relaxed">
                    Explore Chef Daniel’s signature plates, live-fire grills, artisanal brunch, and
                    feast platters cooked fresh to order in Nairobi.
                  </p>
                  <Link
                    to="/order"
                    onClick={handleClose}
                    className="btn-gold mt-6 min-h-[48px] inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm"
                  >
                    <span>Browse Restaurant Menu</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {lastOrder?.order && (
                    <button
                      type="button"
                      onClick={() => setView('confirmed')}
                      className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-goldtext hover:underline"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-goldtext" />
                      <span>View Latest Order ({lastOrder.order.ref})</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Free Delivery Incentive Bar */}
                  {fulfillmentType === 'delivery' && (
                    <div className="rounded-xl border border-line bg-bg p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        {totals.freeDeliveryApplied ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-goldtext">
                            <Sparkles className="h-3.5 w-3.5 text-goldtext" />
                            <span>Complimentary Nairobi Delivery Unlocked!</span>
                          </span>
                        ) : (
                          <span className="text-muted">
                            Add{' '}
                            <strong className="text-goldtext">
                              {formatKES(totals.amountToFreeDelivery)}
                            </strong>{' '}
                            for <strong className="text-ink">FREE delivery</strong>
                          </span>
                        )}
                        <span className="font-mono text-[10px] font-semibold text-goldtext">
                          {freeProgress}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-gold transition-all duration-500"
                          style={{ width: `${freeProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Fulfillment Toggle */}
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-bg p-1">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('delivery')}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                        fulfillmentType === 'delivery'
                          ? 'bg-gold text-ink'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('pickup')}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                        fulfillmentType === 'pickup'
                          ? 'bg-gold text-ink'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      <Store className="h-3.5 w-3.5" />
                      <span>Self Pickup (Free)</span>
                    </button>
                  </div>

                  {/* Nairobi Delivery Zone Picker */}
                  {fulfillmentType === 'delivery' ? (
                    <div>
                      <label
                        htmlFor="cart-delivery-zone"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext"
                      >
                        Nairobi Delivery Zone
                      </label>
                      <select
                        id="cart-delivery-zone"
                        value={deliveryZoneId}
                        onChange={(e) => setDeliveryZoneId(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs text-ink focus:border-gold focus:outline-none"
                      >
                        {DELIVERY_ZONES.map((zone) => (
                          <option key={zone.id} value={zone.id}>
                            {zone.shortLabel} —{' '}
                            {totals.freeDeliveryApplied ? 'FREE' : formatKES(zone.fee)} ({zone.eta})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 rounded-xl border border-line bg-bg p-3 text-xs text-muted">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-goldtext" />
                      <div>
                        <p className="font-medium text-ink">Self Pickup Ready in 25–35 min</p>
                        <p className="text-[11px] text-muted">
                          {RESTAURANT_CONFIG.pickupLocation}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Cart Dish Cards */}
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.cartKey}
                        className="flex gap-3 rounded-xl border border-line bg-bg p-3"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="h-18 w-18 shrink-0 rounded-lg object-cover border border-line"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs sm:text-sm font-semibold text-ink leading-snug line-clamp-2">
                              {item.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label={`Remove ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:text-ink transition shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
                            <span className="rounded-full border border-line bg-card px-2 py-0.5 text-muted">
                              {item.spiceLevel}
                            </span>
                            {item.addons.map((addon) => (
                              <span
                                key={addon.id}
                                className="rounded-full border border-gold bg-card px-2 py-0.5 text-goldtext font-medium"
                              >
                                + {addon.name}
                              </span>
                            ))}
                          </div>

                          {item.notes && (
                            <p className="mt-1 text-[10px] italic text-muted truncate">
                              &ldquo;{item.notes}&rdquo;
                            </p>
                          )}

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-ink hover:bg-bg hover:text-goldtext"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[16px] text-center text-xs font-bold tabular-nums text-ink">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-ink hover:bg-bg hover:text-goldtext"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-xs sm:text-sm font-bold tabular-nums text-goldtext">
                              {formatKES(item.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {/* Sticky Bag Footer */}
            {items.length > 0 && (
              <div className="border-t border-line bg-bg px-4 py-4 sm:px-5 space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatKES(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>
                      {fulfillmentType === 'pickup'
                        ? 'Self Pickup'
                        : `Delivery (${totals.eta})`}
                    </span>
                    <span
                      className={
                        totals.deliveryFee === 0 ? 'font-semibold text-goldtext' : 'tabular-nums'
                      }
                    >
                      {totals.deliveryFee === 0 ? 'FREE' : formatKES(totals.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-sm font-bold text-ink">
                    <span>Total</span>
                    <span className="text-goldtext tabular-nums">
                      {formatKES(totals.totalAmount)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setView('checkout');
                  }}
                  className="btn-gold w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm"
                >
                  <span>Proceed to Checkout &bull; {formatKES(totals.totalAmount)}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* ===================================================================
            VIEW 2: EXPRESS CHECKOUT
           =================================================================== */}
        {view === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-4">
              {/* Compact Order Bar */}
              <div className="flex items-center justify-between rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs">
                <span className="text-muted">
                  {totals.totalItemCount} {totals.totalItemCount === 1 ? 'dish' : 'dishes'} &bull;{' '}
                  {fulfillmentType === 'pickup' ? 'Self Pickup' : totals.deliveryZone?.shortLabel}
                </span>
                <span className="font-bold text-goldtext tabular-nums">
                  {formatKES(totals.totalAmount)}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-ink bg-bg p-3.5 text-xs text-ink space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-goldtext" />
                    <span>{error}</span>
                  </div>
                  <a
                    href={buildFallbackWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Send Order Directly via WhatsApp</span>
                  </a>
                </div>
              )}

              {/* Contact & Delivery Details */}
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="order-name"
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext"
                  >
                    Full Name *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    placeholder="e.g., Wanjiku Kamau"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs sm:text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    placeholder="0712 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs sm:text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  />
                </div>

                {fulfillmentType === 'delivery' && (
                  <div>
                    <label
                      htmlFor="order-address"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext"
                    >
                      Delivery Building, Estate &amp; Apartment *
                    </label>
                    <input
                      id="order-address"
                      type="text"
                      required
                      placeholder="e.g., Riverside Drive, 4th Floor, Office 4B"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs sm:text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="order-notes"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted"
                    >
                      Rider / Kitchen Note
                    </label>
                    <input
                      id="order-notes"
                      type="text"
                      placeholder="Call at gate / extra serviettes"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-email"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Cards */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                  Choose Payment Option
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = paymentChoice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentChoice(opt.id)}
                        className={`flex min-h-[56px] items-center gap-3 rounded-xl border p-3 text-left transition ${
                          selected
                            ? 'border-gold bg-bg'
                            : 'border-line bg-card hover:border-gold/60'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            selected
                              ? 'bg-gold text-ink'
                              : 'border border-line bg-bg text-goldtext'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-ink">{opt.label}</p>
                          <p className="text-[11px] text-muted">{opt.subtitle}</p>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            selected
                              ? 'border-goldtext bg-gold'
                              : 'border-line bg-transparent'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Extra M-Pesa STK Phone Input */}
                {paymentChoice === 'mpesa_stk' && (
                  <div className="rounded-xl border border-gold/60 bg-bg p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="order-mpesa-phone"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext"
                      >
                        M-Pesa Number For STK Push *
                      </label>
                      <span className="rounded-full border border-line bg-card px-2 py-0.5 text-[9px] font-semibold text-goldtext">
                        {gatewayInfo.stkLive
                          ? 'Daraja STK Live'
                          : gatewayInfo.virtualAllowed
                            ? 'Staging STK Test'
                            : 'Daraja Keys Needed'}
                      </span>
                    </div>
                    <input
                      id="order-mpesa-phone"
                      type="tel"
                      placeholder={phone || '0712 345 678'}
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-line bg-card px-3 py-2 text-xs text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                    <p className="text-[10px] text-muted leading-relaxed">
                      Leave blank to trigger the Safaricom PIN prompt on the phone number entered
                      above.
                      {gatewayInfo.loaded && !gatewayInfo.stkLive && !gatewayInfo.virtualAllowed
                        ? ' Requires MPESA_* Daraja keys in Vercel environment variables for live PIN prompts.'
                        : ''}
                    </p>
                  </div>
                )}

                {/* Extra M-Pesa Till Code Input & Copyable Till Card */}
                {paymentChoice === 'mpesa_till' && (
                  <div className="rounded-xl border border-line bg-bg p-3 space-y-2.5">
                    <MpesaTillDetailsCard
                      amountKes={totals.totalAmount}
                      referenceLabel={customerName ? `Food Order (${customerName})` : 'Food Order'}
                      copiedKey={copiedKey}
                      onCopy={handleCopyDetail}
                      compact
                    />
                    <label htmlFor="order-mpesa-code" className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                      M-Pesa SMS Confirmation Code *
                    </label>
                    <input
                      id="order-mpesa-code"
                      type="text"
                      required
                      placeholder="e.g., UCD48K92LM"
                      value={mpesaCode}
                      onChange={(e) => setMpesaCode(e.target.value.toUpperCase())}
                      className="min-h-[44px] w-full rounded-xl border border-line bg-card px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setPaymentChoice('mpesa_stk')}
                      className="text-[11px] font-semibold text-goldtext underline hover:text-ink"
                    >
                      Send automatic M-Pesa STK Push instead &rarr;
                    </button>
                  </div>
                )}

                {/* Extra Bank Account Transfer Details & Reference */}
                {paymentChoice === 'bank_transfer' && (
                  <div className="rounded-xl border border-line bg-bg p-3 space-y-2.5">
                    <BankAccountDetailsCard
                      amountKes={totals.totalAmount}
                      referenceLabel={customerName ? `Food (${customerName})` : 'Food Order'}
                      copiedKey={copiedKey}
                      onCopy={handleCopyDetail}
                      compact
                    />
                    <label htmlFor="order-bank-ref" className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                      Bank / PesaLink Transfer Reference *
                    </label>
                    <input
                      id="order-bank-ref"
                      type="text"
                      required
                      placeholder="e.g., FT26045K89X"
                      value={bankReference}
                      onChange={(e) => setBankReference(e.target.value.toUpperCase())}
                      className="min-h-[44px] w-full rounded-xl border border-line bg-card px-3 py-2 font-mono text-xs uppercase tracking-wider text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                )}

                {submitting && (
                  <div className="pt-1">
                    <LivePaymentTelemetry
                      compact
                      method={paymentChoice}
                      stageIndex={telemetryStage}
                      statusMessage={statusMessage}
                      amountKes={totals.totalAmount}
                      reference={activeOrderRef}
                      phoneNumber={mpesaPhone || phone}
                      stkWaiting={stkWaiting}
                      remainingSeconds={stkRemainingSec}
                      onSwitchToTill={() => {
                        stkAbortRef.current = true;
                        setSubmitting(false);
                        setStkWaiting(false);
                        setStatusMessage('');
                        setPaymentChoice('mpesa_till');
                      }}
                      onSwitchToBank={() => {
                        stkAbortRef.current = true;
                        setSubmitting(false);
                        setStkWaiting(false);
                        setStatusMessage('');
                        setPaymentChoice('bank_transfer');
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Place Order / STK Push Trigger Button */}
            <div className="border-t border-line bg-bg px-4 py-4 sm:px-5 space-y-2">
              {error && (
                <p role="alert" className="text-[11px] font-medium text-[#8B1E1E]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold pay-btn-shimmer w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : paymentChoice === 'mpesa_stk' ? (
                  <Smartphone className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>
                  {submitting
                    ? paymentChoice === 'mpesa_stk'
                      ? 'Waiting for M-Pesa PIN...'
                      : 'Sending To Kitchen...'
                    : paymentChoice === 'mpesa_stk'
                      ? `Send M-Pesa STK Push • ${formatKES(totals.totalAmount)}`
                      : `Place Order • ${formatKES(totals.totalAmount)}`}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* ===================================================================
            VIEW 3: LIVE ORDER CONFIRMATION & TRACKER
           =================================================================== */}
        {view === 'confirmed' && activeConfirmation?.order && (
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-5 space-y-4">
            <div className="pay-step-rise rounded-2xl border border-gold bg-bg p-4 text-center space-y-2">
              <div className="pay-seal-stamp mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold bg-card text-goldtext shadow-xs">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-ink">
                Official Order Receipt Ready!
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                {activeConfirmation.message}
              </p>
              {activeConfirmation.virtualTest && (
                <p className="mt-1 inline-block rounded-full border border-gold bg-card px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-goldtext">
                  Virtual Test Mode — No Real Charge
                </p>
              )}
            </div>

            <FoodOrderTrackerCard
              order={activeConfirmation.order}
              whatsappUrl={activeConfirmation.whatsappUrl}
              compact
            />

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/track"
                onClick={handleClose}
                className="btn-outline-gold min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-medium"
              >
                <span>Track Anytime</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setView('bag');
                  closeDrawer();
                }}
                className="btn-gold min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs"
              >
                <span>Order More</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
