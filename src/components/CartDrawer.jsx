import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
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
import { SITE_CONFIG, formatKES, getWhatsAppUrl } from '../config/config';
import { useCart } from '../context/cartHelpers';
import { createFoodOrder, fetchGatewayStatus } from '../services/paymentHandlers';
import SafeImage from './SafeImage';
import FoodOrderTrackerCard from './FoodOrderTrackerCard';

const PAYMENT_OPTIONS = [
  {
    id: 'mpesa_stk',
    label: 'M-Pesa STK Push',
    subtitle: 'Instant prompt on your phone',
    icon: Smartphone,
  },
  {
    id: 'pay_on_delivery',
    label: 'Pay on Delivery / Pickup',
    subtitle: 'M-Pesa or Cash at your door',
    icon: Banknote,
  },
  {
    id: 'mpesa_till',
    label: 'M-Pesa Buy Goods Till',
    subtitle: 'Enter your confirmation code',
    icon: Sparkles,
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
  const [mpesaStkReady, setMpesaStkReady] = useState(false);
  const [paymentChoice, setPaymentChoice] = useState('pay_on_delivery');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [mpesaCode, setMpesaCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedData, setConfirmedData] = useState(null);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    let active = true;
    fetchGatewayStatus().then((res) => {
      if (!active || !res?.ok || !res.configured) return;
      const ready = Boolean(res.configured.mpesaStk || res.configured.virtualPaymentsAllowed);
      setMpesaStkReady(ready);
      if (ready) {
        setPaymentChoice((prev) => (prev === 'pay_on_delivery' ? 'mpesa_stk' : prev));
      }
    });
    return () => {
      active = false;
    };
  }, [drawerOpen]);

  // Body scroll lock & Escape close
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
    setError('');
    setSubmitting(true);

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
    };

    const res = await createFoodOrder(payload);
    setSubmitting(false);

    if (!res.ok || !res.order) {
      setError(res.error || 'Could not place your order right now. Please try again or order on WhatsApp.');
      return;
    }

    const result = {
      order: res.order,
      message: res.message || 'Order received by Chef Daniel’s kitchen!',
      whatsappUrl: res.whatsappUrl || '',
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
      className="animate-cinema-fade fixed inset-0 z-[65] flex justify-end bg-black/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full max-w-md flex-col border-l border-[#D4AF37]/30 bg-[#0D0B09] text-white shadow-[-20px_0_70px_rgba(0,0,0,0.9)]"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            {view === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setView('bag');
                }}
                aria-label="Back to bag"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                Dynamite Kitchen
              </p>
              <h2 className="text-lg font-semibold text-white leading-tight">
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
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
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
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#161310] text-[#D4AF37]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-white">Your Bag Is Empty</h3>
                  <p className="mt-1.5 max-w-xs text-xs text-white/65 leading-relaxed">
                    Explore Chef Daniel’s signature plates, live-fire grills, artisanal brunch, and
                    feast platters cooked fresh to order in Nairobi.
                  </p>
                  <Link
                    to="/order"
                    onClick={handleClose}
                    className="btn-gold mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm"
                  >
                    <span>Browse Restaurant Menu</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {lastOrder?.order && (
                    <button
                      type="button"
                      onClick={() => setView('confirmed')}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#F3DA82] hover:underline"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>View Latest Order ({lastOrder.order.ref})</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Free Delivery Incentive Bar */}
                  {fulfillmentType === 'delivery' && (
                    <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#15120E] p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        {totals.freeDeliveryApplied ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                            <Sparkles className="h-3.5 w-3.5 text-[#F3DA82]" />
                            <span>Complimentary Nairobi Delivery Unlocked!</span>
                          </span>
                        ) : (
                          <span className="text-white/80">
                            Add{' '}
                            <strong className="text-[#F3DA82]">
                              {formatKES(totals.amountToFreeDelivery)}
                            </strong>{' '}
                            for <strong className="text-white">FREE delivery</strong>
                          </span>
                        )}
                        <span className="font-mono text-[10px] text-[#D4AF37]">
                          {freeProgress}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            totals.freeDeliveryApplied
                              ? 'bg-emerald-400'
                              : 'bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82]'
                          }`}
                          style={{ width: `${freeProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Fulfillment Toggle (Delivery vs Self Pickup) */}
                  <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#141210] p-1.5">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('delivery')}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                        fulfillmentType === 'delivery'
                          ? 'bg-gold-gradient text-[#0A0A0A]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('pickup')}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                        fulfillmentType === 'pickup'
                          ? 'bg-gold-gradient text-[#0A0A0A]'
                          : 'text-white/70 hover:text-white'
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
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
                      >
                        Nairobi Delivery Zone
                      </label>
                      <select
                        id="cart-delivery-zone"
                        value={deliveryZoneId}
                        onChange={(e) => setDeliveryZoneId(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#141210] px-3.5 py-2.5 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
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
                    <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-[#141210] p-3 text-xs text-white/75">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                      <div>
                        <p className="font-medium text-white">Self Pickup Ready in 25–35 min</p>
                        <p className="text-[11px] text-white/55">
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
                        className="flex gap-3 rounded-2xl border border-white/10 bg-[#141210] p-3"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="h-18 w-18 shrink-0 rounded-xl object-cover border border-white/10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2">
                              {item.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label={`Remove ${item.name}`}
                              className="text-white/40 hover:text-rose-400 transition shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-white/65">
                              {item.spiceLevel}
                            </span>
                            {item.addons.map((addon) => (
                              <span
                                key={addon.id}
                                className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-0.5 text-[#F3DA82]"
                              >
                                + {addon.name}
                              </span>
                            ))}
                          </div>

                          {item.notes && (
                            <p className="mt-1 text-[10px] italic text-white/50 truncate">
                              &ldquo;{item.notes}&rdquo;
                            </p>
                          )}

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A] px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-5 w-5 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-[#F3DA82]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[16px] text-center text-xs font-bold tabular-nums text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, 1)}
                                aria-label="Increase quantity"
                                className="flex h-5 w-5 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-[#F3DA82]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-xs sm:text-sm font-bold tabular-nums text-[#F3DA82]">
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
              <div className="border-t border-white/10 bg-[#12100E] px-4 py-4 sm:px-5 space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-white/65">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatKES(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-white/65">
                    <span>
                      {fulfillmentType === 'pickup'
                        ? 'Self Pickup'
                        : `Delivery (${totals.eta})`}
                    </span>
                    <span
                      className={
                        totals.deliveryFee === 0 ? 'font-semibold text-emerald-400' : 'tabular-nums'
                      }
                    >
                      {totals.deliveryFee === 0 ? 'FREE' : formatKES(totals.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-white">
                    <span>Total</span>
                    <span className="text-[#F3DA82] tabular-nums">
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
                  className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm"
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
              <div className="flex items-center justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#15120E] px-3.5 py-2.5 text-xs">
                <span className="text-white/80">
                  {totals.totalItemCount} {totals.totalItemCount === 1 ? 'dish' : 'dishes'} &bull;{' '}
                  {fulfillmentType === 'pickup' ? 'Self Pickup' : totals.deliveryZone?.shortLabel}
                </span>
                <span className="font-bold text-[#F3DA82] tabular-nums">
                  {formatKES(totals.totalAmount)}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3 text-xs text-rose-100 space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
                    <span>{error}</span>
                  </div>
                  <a
                    href={buildFallbackWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-[11px] font-semibold text-[#0A0A0A]"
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
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                    className="w-full rounded-xl border border-white/15 bg-[#141210] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                    className="w-full rounded-xl border border-white/15 bg-[#141210] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {fulfillmentType === 'delivery' && (
                  <div>
                    <label
                      htmlFor="order-address"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]"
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
                      className="w-full rounded-xl border border-white/15 bg-[#141210] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="order-notes"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60"
                    >
                      Rider / Kitchen Note
                    </label>
                    <input
                      id="order-notes"
                      type="text"
                      placeholder="Call at gate / extra serviettes"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#141210] px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-email"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#141210] px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Cards */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                  Choose Payment Option
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {PAYMENT_OPTIONS.filter((opt) => {
                    if (opt.id === 'mpesa_stk') return mpesaStkReady;
                    if (opt.id === 'mpesa_till') return SITE_CONFIG.payments.mpesaTill.enabled;
                    return true;
                  }).map((opt) => {
                    const Icon = opt.icon;
                    const selected = paymentChoice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentChoice(opt.id)}
                        className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                          selected
                            ? 'border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_24px_rgba(212,175,55,0.14)]'
                            : 'border-white/10 bg-[#141210] hover:border-white/25'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? 'bg-gold-gradient text-[#0A0A0A]'
                              : 'border border-white/10 bg-[#0A0A0A] text-[#D4AF37]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white">{opt.label}</p>
                          <p className="text-[11px] text-white/60">{opt.subtitle}</p>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            selected
                              ? 'border-[#F3DA82] bg-[#D4AF37]'
                              : 'border-white/25 bg-transparent'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Extra M-Pesa STK Phone Input */}
                {paymentChoice === 'mpesa_stk' && (
                  <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#15120E] p-3 space-y-1.5">
                    <label
                      htmlFor="order-mpesa-phone"
                      className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3DA82]"
                    >
                      M-Pesa Number For STK Prompt
                    </label>
                    <input
                      id="order-mpesa-phone"
                      type="tel"
                      placeholder={phone || '0712 345 678'}
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
                    />
                    <p className="text-[10px] text-white/55">
                      Leave blank to prompt the phone number entered above.
                    </p>
                  </div>
                )}

                {/* Extra M-Pesa Till Code Input */}
                {paymentChoice === 'mpesa_till' && SITE_CONFIG.payments.mpesaTill.enabled && (
                  <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#15120E] p-3 space-y-2">
                    <label htmlFor="order-mpesa-code" className="block text-[11px] text-white/80">
                      Pay{' '}
                      <strong className="text-[#F3DA82]">{formatKES(totals.totalAmount)}</strong> to{' '}
                      <strong>Till {SITE_CONFIG.payments.mpesaTill.tillNumber}</strong> (
                      {SITE_CONFIG.payments.mpesaTill.businessName}), then enter your confirmation
                      code:
                    </label>
                    <input
                      id="order-mpesa-code"
                      type="text"
                      required
                      placeholder="e.g., UCD48K92LM"
                      value={mpesaCode}
                      onChange={(e) => setMpesaCode(e.target.value.toUpperCase())}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2 font-mono text-xs uppercase tracking-wider text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Place Order Button */}
            <div className="border-t border-white/10 bg-[#12100E] px-4 py-4 sm:px-5">
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>
                  {submitting
                    ? 'Sending To Kitchen...'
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
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-2.5 text-lg font-semibold text-white">
                Order Sent To Kitchen!
              </h3>
              <p className="mt-1 text-xs text-emerald-200/90 leading-relaxed">
                {activeConfirmation.message}
              </p>
              {activeConfirmation.virtualTest && (
                <p className="mt-2 inline-block rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F3DA82]">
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
                className="btn-outline-gold inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-medium"
              >
                <span>Track Anytime</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setView('bag');
                  closeDrawer();
                }}
                className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs"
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

