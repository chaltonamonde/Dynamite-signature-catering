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
import SectionHeading from '../components/SectionHeading';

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
    <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {foundBooking ? (
          <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#141210] px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 text-emerald-300 font-medium">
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 font-semibold text-[#0A0A0A]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Settle Balance ({formatKES(foundBooking.remainingBalance)})</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={resetResults}
                  className="rounded-full border border-white/20 px-3.5 py-1.5 text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                >
                  Look Up Another
                </button>
              </div>
            </div>

            <ReceiptView booking={foundBooking} />
          </div>
        ) : foundOrder ? (
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#141210] px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 text-emerald-300 font-medium">
                <ShieldCheck className="h-4 w-4" />
                <span>Live Kitchen Order — {foundOrder.ref}</span>
              </span>
              <button
                type="button"
                onClick={resetResults}
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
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
          <div className="py-6 sm:py-8">
            <SectionHeading
              as="h1"
              eyebrow="Client Self-Service Portal"
              title="Track Your"
              highlight="Booking or Food Order"
              subtitle="Check live kitchen progress for restaurant orders (DSO) or view event catering confirmations and PDF receipts (DSC)."
            />

            <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-6 sm:p-8 shadow-2xl">
              {/* Dual Mode Switcher */}
              <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0A0A0A] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('order');
                    setError('');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
                    mode === 'order'
                      ? 'bg-gold-gradient text-[#0A0A0A]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  <span>Food Order (DSO)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('booking');
                    setError('');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
                    mode === 'booking'
                      ? 'bg-gold-gradient text-[#0A0A0A]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  <CalendarCheck2 className="h-3.5 w-3.5" />
                  <span>Event Booking (DSC)</span>
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3.5 text-xs text-rose-100"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#C8102E] mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLookup} className="space-y-4">
                <div>
                  <label
                    htmlFor="track-ref"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm font-mono uppercase tracking-wider text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {mode === 'order' ? (
                  <div>
                    <label
                      htmlFor="track-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="track-email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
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
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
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

              <div className="mt-6 border-t border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
                <span>Need quick assistance?</span>
                <div className="flex items-center gap-3">
                  <a
                    href={getWhatsAppUrl(
                      `Hello ${SITE_CONFIG.brand.founderName}! Could you help me check my booking or food order status?`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#25D366] font-medium hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Desk</span>
                  </a>
                  <span>&bull;</span>
                  <Link
                    to="/order"
                    className="inline-flex items-center gap-1 text-[#F3DA82] hover:underline"
                  >
                    <UtensilsCrossed className="h-3.5 w-3.5" />
                    <span>Order Food</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
