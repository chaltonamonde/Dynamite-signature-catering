import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck2,
  Loader2,
  MessageCircle,
  Search,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { SITE_CONFIG, formatKES, getWhatsAppUrl } from '../config/config';
import { lookupPublicBooking, lookupPublicFoodOrder } from '../services/paymentHandlers';
import ReceiptView from '../components/ReceiptView';
import FoodOrderTrackerCard from '../components/FoodOrderTrackerCard';
import PageHeroBanner from '../components/PageHeroBanner';

export default function TrackBookingPage() {
  const [mode, setMode] = useState('booking'); // 'booking' | 'order'
  const [refInput, setRefInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshingOrder, setRefreshingOrder] = useState(false);
  const [error, setError] = useState('');
  const [foundBooking, setFoundBooking] = useState(null);
  const [foundOrder, setFoundOrder] = useState(null);
  const [orderWhatsAppUrl, setOrderWhatsAppUrl] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (mode === 'order') {
      const res = await lookupPublicFoodOrder(refInput, phoneInput);
      setLoading(false);

      if (!res.ok || !res.order) {
        setFoundOrder(null);
        setError(
          res.error ||
          'We could not find a food order matching that reference and phone number. Please verify both fields or message us on WhatsApp.'
        );
        return;
      }

      setFoundOrder(res.order);
      setOrderWhatsAppUrl(res.whatsappUrl || '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const res = await lookupPublicBooking(refInput, emailInput);
    setLoading(false);

    if (!res.ok || !res.booking) {
      setFoundBooking(null);
      setError(
        res.error ||
        'We could not find a booking matching that reference and email address. Please verify both fields or message us on WhatsApp.'
      );
      return;
    }

    setFoundBooking(res.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRefreshFoodOrder = async () => {
    if (!foundOrder) return;
    setRefreshingOrder(true);
    const res = await lookupPublicFoodOrder(foundOrder.ref, phoneInput || foundOrder.phone);
    setRefreshingOrder(false);
    if (res.ok && res.order) {
      setFoundOrder(res.order);
      if (res.whatsappUrl) setOrderWhatsAppUrl(res.whatsappUrl);
    }
  };

  const resetResults = () => {
    setFoundBooking(null);
    setFoundOrder(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-bg pb-20 text-ink">
      {!foundBooking && !foundOrder && (
        <PageHeroBanner
          compact
          breadcrumbLabel="Track Order & Booking"
          eyebrow="Client Self-Service Portal"
          title="Track Your"
          highlight="Booking or Food Order"
          subtitle="Check live kitchen progress for restaurant orders (DSO) or view event catering confirmations and PDF receipts (DSC)."
          badges={['Live DSO Kitchen Status', 'Official DSC Receipts', 'Instant Balance Link']}
          aside={
            <div className="rounded-2xl border border-gold/35 bg-card p-5 space-y-2.5 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext border-b border-line pb-2">
                Quick Reference Guide
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs pt-0.5">
                <div className="rounded-xl border border-line bg-bg p-3">
                  <span className="font-mono font-bold text-goldtext">DSO-2026</span>
                  <p className="mt-1 text-[11px] text-muted">Restaurant food orders (verified by phone)</p>
                </div>
                <div className="rounded-xl border border-line bg-bg p-3">
                  <span className="font-mono font-bold text-goldtext">DSC-2026</span>
                  <p className="mt-1 text-[11px] text-muted">Catering bookings (verified by email)</p>
                </div>
              </div>
            </div>
          }
        />
      )}

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {foundBooking ? (
          <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 text-goldtext font-semibold">
                <ShieldCheck className="h-4 w-4" />
                <span>Verified Booking Record — {foundBooking.ref}</span>
              </span>
              <div className="flex items-center gap-2.5">
                {foundBooking.remainingBalance > 0 && (
                  <a
                    href={getWhatsAppUrl(
                      `Hello Chef Daniel! I would like to settle my remaining balance of ${formatKES(foundBooking.remainingBalance)} for booking ${foundBooking.ref} (${foundBooking.eventDate}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Settle Balance ({formatKES(foundBooking.remainingBalance)})</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={resetResults}
                  className="btn-outline-gold min-h-[40px] rounded-full px-4 py-1.5"
                >
                  Look Up Another
                </button>
              </div>
            </div>

            <ReceiptView booking={foundBooking} />
          </div>
        ) : foundOrder ? (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 text-goldtext font-semibold">
                <ShieldCheck className="h-4 w-4" />
                <span>Live Kitchen Order — {foundOrder.ref}</span>
              </span>
              <button
                type="button"
                onClick={resetResults}
                className="btn-outline-gold min-h-[40px] rounded-full px-4 py-1.5"
              >
                Track Another
              </button>
            </div>

            <FoodOrderTrackerCard
              order={foundOrder}
              whatsappUrl={orderWhatsAppUrl}
              onRefresh={handleRefreshFoodOrder}
              refreshing={refreshingOrder}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Lookup Terminal */}
            <div className="lg:col-span-7 rounded-2xl border border-line bg-card p-6 sm:p-8 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.14)]">
              {/* Switcher: Event Booking Primary, Historical Order Lookup Secondary */}
              <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-bg p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('booking');
                    setError('');
                  }}
                  className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${mode === 'booking'
                    ? 'bg-gold text-ink'
                    : 'text-muted hover:text-ink'
                    }`}
                >
                  <CalendarCheck2 className="h-3.5 w-3.5" />
                  <span>Event Booking (DSC)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('order');
                    setError('');
                  }}
                  className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${mode === 'order'
                    ? 'bg-gold text-ink'
                    : 'text-muted hover:text-ink'
                    }`}
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  <span>Reference Code (DSO)</span>
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-ink bg-bg p-3.5 text-xs text-ink"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-goldtext mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLookup} className="space-y-4">
                <div>
                  <label
                    htmlFor="track-ref"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                  >
                    {mode === 'order' ? 'Food Order Reference *' : 'Booking Reference *'}
                  </label>
                  <input
                    id="track-ref"
                    type="text"
                    required
                    placeholder={mode === 'order' ? 'e.g., DSO-2026-0001' : 'e.g., DSC-2026-0001'}
                    value={refInput}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setRefInput(val);
                      if (val.startsWith('DSO')) setMode('order');
                      else if (val.startsWith('DSC')) setMode('booking');
                    }}
                    className="min-h-[48px] w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm font-mono uppercase tracking-wider text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  />
                </div>

                {mode === 'order' ? (
                  <div>
                    <label
                      htmlFor="track-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                    >
                      Phone Number Used On Order *
                    </label>
                    <input
                      id="track-phone"
                      type="tel"
                      required
                      placeholder="0712 345 678"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="track-email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-goldtext"
                    >
                      Email Used During Booking *
                    </label>
                    <input
                      id="track-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gold w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  <span>
                    {loading
                      ? 'Searching Live Records...'
                      : mode === 'order'
                        ? 'Track My Food Order'
                        : 'Find My Booking'}
                  </span>
                </button>
              </form>

              <div className="mt-6 border-t border-line pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
                <span>Need quick assistance?</span>
                <div className="flex items-center gap-3">
                  <a
                    href={getWhatsAppUrl(
                      `Hello ${SITE_CONFIG.brand.founderName}! Could you help me check my booking or food order status?`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-goldtext font-semibold hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Desk</span>
                  </a>
                  <span>&bull;</span>
                  <Link
                    to="/menus"
                    className="inline-flex items-center gap-1 text-goldtext font-semibold hover:underline"
                  >
                    <UtensilsCrossed className="h-3.5 w-3.5" />
                    <span>Culinary Menus</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Architectural Concierge Assurance Panel */}
            <aside className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-line bg-card p-6 sm:p-7 space-y-5 shadow-[0_14px_34px_-18px_rgba(42,33,24,0.12)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <h2 className="text-lg font-semibold text-ink">What This Portal Shows</h2>
                  <ShieldCheck className="h-4 w-4 text-goldtext" />
                </div>

                <div className="rounded-xl border border-line bg-bg p-4 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-goldtext">
                    01 &bull; Food Orders (DSO)
                  </p>
                  <p className="text-xs leading-relaxed text-muted">
                    Real-time kitchen prep updates, courier rider dispatch status, itemized dishes,
                    and instant one-tap WhatsApp coordination with Chef Daniel’s kitchen.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-bg p-4 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-goldtext">
                    02 &bull; Catering Bookings (DSC)
                  </p>
                  <p className="text-xs leading-relaxed text-muted">
                    Official printable &amp; PDF receipt, verified deposit &amp; balance breakdown,
                    assigned event date lock, and direct WhatsApp balance settlement link.
                  </p>
                </div>
              </div>

              <div className="border-t border-line pt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-muted">Lost your reference code?</span>
                <Link to="/contact" className="font-semibold text-goldtext hover:underline">
                  Contact Concierge Desk &rarr;
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
