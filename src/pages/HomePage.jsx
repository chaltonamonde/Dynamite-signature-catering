import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Flame,
  Menu,
  MessageCircle,
  Minus,
  Play,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatKES, getWhatsAppUrl } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import { useCart } from '../context/cartHelpers';

const INTRO_SESSION_KEY = 'dsc_home_intro_seen_v1';

const DUST_PARTICLES = [
  { id: 'd1', left: '14%', bottom: '18%', size: 4, dur: '11s', delay: '0s' },
  { id: 'd2', left: '28%', bottom: '28%', size: 3, dur: '13s', delay: '2.1s' },
  { id: 'd3', left: '52%', bottom: '12%', size: 4, dur: '10s', delay: '1.2s' },
  { id: 'd4', left: '68%', bottom: '32%', size: 3, dur: '12.5s', delay: '3.4s' },
  { id: 'd5', left: '84%', bottom: '22%', size: 4, dur: '11.5s', delay: '0.8s' },
  { id: 'd6', left: '91%', bottom: '40%', size: 3, dur: '14s', delay: '4.2s' },
];

const BOKEH_DOTS = [
  { id: 'b1', top: '12%', left: '8%', size: 120, dur: '6.5s', delay: '0s' },
  { id: 'b2', top: '24%', right: '10%', size: 150, dur: '8s', delay: '1.4s' },
  { id: 'b3', bottom: '24%', left: '22%', size: 135, dur: '7.2s', delay: '0.7s' },
  { id: 'b4', bottom: '14%', right: '18%', size: 160, dur: '8.8s', delay: '2.2s' },
];

const ARCH_SLIDES = [
  {
    src: '/images/plated-croquettes-greens.webp',
    alt: 'Artisanal plated dining course crafted by Dynamite Signature Catering',
    label: 'Plated Fine Dining',
  },
  {
    src: '/images/services/service-bbq.webp',
    alt: 'Live-fire acacia charcoal BBQ kitchen station in Nairobi',
    label: 'Live-Fire BBQ',
  },
  {
    src: '/images/services/service-wedding.webp',
    alt: 'Luxury corporate and wedding banquet table setting',
    label: 'Corporate & Weddings',
  },
];

const EVENT_TYPES = [
  { id: 'wedding', label: 'Wedding', serviceId: 'wedding-catering' },
  { id: 'corporate', label: 'Corporate', serviceId: 'corporate-catering' },
  { id: 'bbq', label: 'BBQ', serviceId: 'outdoor-bbq' },
  { id: 'private-chef', label: 'Private chef', serviceId: 'private-chef' },
];

const LIVE_REELS = [
  {
    id: 'banquet',
    title: 'Banquet Service Showcase',
    caption: 'Gleaming gold-trimmed chafers, hot carvings & white-glove setup',
    videoSrc: '/videos/banquet-buffet-showcase.mp4',
    posterSrc: '/images/banquet-buffet-poster.webp',
  },
  {
    id: 'live-fire',
    title: 'Live Culinary Station',
    caption: 'Fresh aromatics, high-heat flair & plated service for guests',
    videoSrc: '/videos/chef-daniel-live-cooking.mp4',
    posterSrc: '/images/chef-daniel-live-poster.webp',
  },
];

const MARQUEE_ITEMS = ['Weddings', 'Corporate dining', 'Live-fire BBQ', 'Private chefs'];

const DRAWER_NAV_LINKS = [
  { to: '/booking', label: 'Reserve Event Date' },
  { to: '/services', label: 'Catering Services' },
  { to: '/order', label: 'Order Food Online' },
  { to: '/gallery', label: 'Event Gallery' },
  { to: '/about', label: 'Our House' },
  { to: '/contact', label: 'Concierge & Contact' },
  { to: '/track', label: 'Track Order or Booking' },
];

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function HomePage() {
  const navigate = useNavigate();
  const { updateDraft } = useBooking();
  const { items, totals, updateQuantity, removeItem, cartBumpCount, openCheckoutDrawer } =
    useCart();

  // Intro curtain runs at most once per session and never when reduced-motion is preferred
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return false;
    try {
      return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
    } catch {
      return false;
    }
  });

  const [archIdx, setArchIdx] = useState(0);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [cartTapCount, setCartTapCount] = useState(0);

  // Reserve Your Date card state
  const [selectedEventId, setSelectedEventId] = useState('corporate');
  const [eventDate, setEventDate] = useState('');
  const [guests, setGuests] = useState(50);
  const [dateError, setDateError] = useState('');

  const dateInputRef = useRef(null);
  const miniCartWrapRef = useRef(null);
  const todayIso = getTodayIso();

  // Dismiss intro curtain after 1.6s and record session view
  useEffect(() => {
    if (!showIntro) return undefined;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    const timer = window.setTimeout(() => setShowIntro(false), 1650);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  // Cross-fade arch slideshow every 5 seconds (disabled under prefers-reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;
    const interval = window.setInterval(() => {
      setArchIdx((prev) => (prev + 1) % ARCH_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, []);

  // Close mini cart on outside tap or Escape
  useEffect(() => {
    if (!miniCartOpen) return undefined;
    const handlePointerDown = (e) => {
      if (miniCartWrapRef.current && !miniCartWrapRef.current.contains(e.target)) {
        setMiniCartOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMiniCartOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [miniCartOpen]);

  // Close menu drawer or live video modal on Escape
  useEffect(() => {
    if (!menuOpen && !liveModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setLiveModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, liveModalOpen]);

  const handleToggleCart = () => {
    setCartTapCount((c) => c + 1);
    setMenuOpen(false);
    setMiniCartOpen((open) => !open);
  };

  const handleCheckoutFromMiniCart = () => {
    setMiniCartOpen(false);
    if (items.length === 0) {
      navigate('/order');
      return;
    }
    openCheckoutDrawer();
  };

  const handleAdjustGuests = (delta) => {
    setGuests((prev) => Math.min(1000, Math.max(10, prev + delta)));
  };

  const handleBookNow = (e) => {
    e.preventDefault();
    if (!eventDate) {
      setDateError('Please choose your preferred event date to continue.');
      dateInputRef.current?.focus();
      return;
    }
    setDateError('');
    const chosen = EVENT_TYPES.find((item) => item.id === selectedEventId) || EVENT_TYPES[1];
    updateDraft({
      selectedServiceIds: [chosen.serviceId],
      eventOccasion: chosen.label,
      eventDate,
      guests,
    });
    const params = new URLSearchParams({
      type: chosen.id,
      service: chosen.serviceId,
      date: eventDate,
      guests: String(guests),
    });
    navigate(`/booking?${params.toString()}`);
  };

  const badgeAnimKey = `${cartBumpCount}-${cartTapCount}`;
  const shouldPopBadge = cartBumpCount > 0 || cartTapCount > 0;
  const whatsappHref = getWhatsAppUrl(
    'Hello Dynamite Signature Catering & Culinary Experiences, I would like to reserve a date for an upcoming event.'
  );
  const currentReel = LIVE_REELS[activeReelIdx] || LIVE_REELS[0];

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#FAF5EC] text-[#2A2118] flex flex-col justify-between">
      {/* =====================================================================
          1. FULL-PAGE BACKGROUND IMAGE + CREAM WASH + GOLD BOKEH
         ===================================================================== */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        style={{
          background: 'linear-gradient(155deg, #FAF5EC 0%, #F1E3C6 52%, #E5CE9A 100%)',
        }}
      >
        <img
          src="/images/signature-arancini-hero.webp"
          alt=""
          width={1600}
          height={2400}
          fetchPriority="high"
          className="h-full w-full object-cover blur-[2px] opacity-90 home-bg-kenburns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250, 245, 236, 0.30) 0%, rgba(250, 245, 236, 0.62) 48%, rgba(250, 245, 236, 0.82) 100%)',
          }}
        />
        {BOKEH_DOTS.map((dot) => (
          <span
            key={dot.id}
            className="home-bokeh-dot absolute rounded-full blur-2xl"
            style={{
              top: dot.top,
              bottom: dot.bottom,
              left: dot.left,
              right: dot.right,
              width: dot.size,
              height: dot.size,
              background: 'radial-gradient(circle, rgba(212,166,58,0.48) 0%, transparent 72%)',
              '--bokeh-dur': dot.dur,
              '--bokeh-delay': dot.delay,
            }}
          />
        ))}
      </div>

      {/* =====================================================================
          2. INTRO CURTAIN (shown once per session, skipped in reduced-motion)
         ===================================================================== */}
      {showIntro && (
        <div
          aria-hidden="true"
          className="home-curtain fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#FAF5EC] px-6 text-center pointer-events-none"
        >
          <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.28em] text-[#2A2118]">
            DYNAMITE
          </span>
          <span className="home-curtain-line mt-3 block h-[1px] w-36 bg-[#D4A63A]" />
          <span className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8A6A1F]">
            SIGNATURE CATERING &amp; CULINARY EXPERIENCES
          </span>
        </div>
      )}

      {/* =====================================================================
          3. GOLD FRAME & FLOATING GOLD DUST PARTICLES
         ===================================================================== */}
      <div
        aria-hidden="true"
        className="fixed inset-2 sm:inset-3 z-[5] pointer-events-none rounded-[20px] border-[0.5px] border-[#D4A63A]/60 overflow-hidden"
      >
        {DUST_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="home-dust-particle absolute rounded-full bg-[#D4A63A]"
            style={{
              left: p.left,
              bottom: p.bottom,
              width: p.size,
              height: p.size,
              '--dust-dur': p.dur,
              '--dust-delay': p.delay,
            }}
          />
        ))}
      </div>

      {/* =====================================================================
          4. HEADER (1.0s reveal)
         ===================================================================== */}
      <header
        className="home-reveal relative z-40 mx-auto flex w-full max-w-[1200px] items-center justify-between px-4 pt-4 pb-2 sm:px-6 lg:px-8"
        style={{ '--reveal-delay': '1.0s' }}
      >
        {/* Left Brand Monogram & Name */}
        <Link
          to="/"
          aria-label="Dynamite Signature Catering & Culinary Experiences Home"
          className="inline-flex items-center gap-2.5 rounded-full bg-[rgba(255,255,255,0.72)] pr-3.5 pl-1 py-1 backdrop-blur-md border border-[#E6D9BC]/90 shadow-xs"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A63A] bg-[rgba(255,255,255,0.92)] font-display text-base font-bold text-[#2A2118]">
            D
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-sm font-semibold tracking-[0.22em] text-[#2A2118]">
              DYNAMITE
            </span>
            <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]">
              SIGNATURE CATERING
            </span>
          </span>
        </Link>

        {/* Right Frosted Controls & Mini Cart Dropdown */}
        <div ref={miniCartWrapRef} className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleCart}
            aria-label={`Open shopping bag (${totals.totalItemCount} items)`}
            aria-expanded={miniCartOpen}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E6D9BC] bg-[rgba(255,255,255,0.85)] text-[#2A2118] backdrop-blur-md shadow-xs transition hover:border-[#D4A63A]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span
              key={badgeAnimKey}
              className={`absolute -top-1 -right-1 flex min-w-[18px] h-[18px] items-center justify-center rounded-full border border-white bg-[#D4A63A] px-1 text-[10px] font-bold text-[#2A2118] tabular-nums ${
                shouldPopBadge ? 'home-badge-pop' : ''
              }`}
            >
              {totals.totalItemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMiniCartOpen(false);
              setMenuOpen(true);
            }}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6D9BC] bg-[rgba(255,255,255,0.85)] text-[#2A2118] backdrop-blur-md shadow-xs transition hover:border-[#D4A63A]"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Mini Cart Dropdown Panel */}
          {miniCartOpen && (
            <div
              role="dialog"
              aria-label="Mini shopping bag"
              className="animate-cinema-zoom absolute top-12 right-0 z-50 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-[#D4A63A] bg-white p-4 text-[#2A2118] shadow-[0_20px_48px_-14px_rgba(42,33,24,0.28)]"
            >
              <div className="flex items-center justify-between border-b border-[#E6D9BC] pb-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6A1F]">
                  Your Culinary Bag
                </span>
                <button
                  type="button"
                  onClick={() => setMiniCartOpen(false)}
                  aria-label="Close mini cart"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#4A3D2C] hover:bg-[#FAF5EC] hover:text-[#2A2118]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {items.length === 0 ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#E6D9BC] bg-[#FAF5EC] text-[#8A6A1F]">
                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-display text-base font-semibold text-[#2A2118]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-[#4A3D2C]">
                    Explore chef-prepared gourmet platters &amp; corporate trays in Nairobi.
                  </p>
                  <Link
                    to="/order"
                    onClick={() => setMiniCartOpen(false)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#D4A63A] px-5 py-2.5 text-xs font-semibold text-[#2A2118] transition hover:brightness-95"
                  >
                    <span>Order Food Online</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="max-h-56 divide-y divide-[#E6D9BC]/70 overflow-y-auto py-1">
                    {items.map((item) => (
                      <li key={item.cartKey} className="flex items-center gap-2.5 py-2.5">
                        <img
                          src={item.dish.image}
                          alt={item.dish.name}
                          width={44}
                          height={44}
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-lg border border-[#E6D9BC] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#2A2118]">
                            {item.dish.name}
                          </p>
                          <p className="text-[11px] text-[#4A3D2C] tabular-nums">
                            {formatKES(item.lineTotal)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 rounded-full border border-[#E6D9BC] bg-[#FAF5EC] px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, -1)}
                            aria-label={`Decrease quantity of ${item.dish.name}`}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#2A2118] hover:bg-white"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="min-w-[16px] text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, 1)}
                            aria-label={`Increase quantity of ${item.dish.name}`}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#2A2118] hover:bg-white"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.cartKey)}
                          aria-label={`Remove ${item.dish.name}`}
                          className="p-1 text-[#4A3D2C] hover:text-[#2A2118]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-2 border-t border-[#E6D9BC] pt-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="uppercase tracking-[0.14em] text-[#4A3D2C]">Subtotal</span>
                      <span className="font-display text-base font-bold text-[#2A2118] tabular-nums">
                        {formatKES(totals.subtotal)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCheckoutFromMiniCart}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#D4A63A] py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#2A2118] transition hover:brightness-95"
                    >
                      <span>CHECKOUT</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <p className="mt-2 text-center text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8A6A1F]">
                      PAY SECURELY WITH M-PESA
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* =====================================================================
          MAIN ONE-SCREEN CONTENT (Mobile 1-col / Desktop 1024px+ 2-col)
         ===================================================================== */}
      <div className="relative z-20 mx-auto w-full max-w-[1200px] flex-1 px-4 pt-1 pb-3 sm:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* LEFT COLUMN ON DESKTOP: Headline, Reserve Your Date Card, Order Link */}
        <div className="lg:col-span-6 lg:flex lg:flex-col lg:justify-center">
          {/* 5. HEADLINE + VERTICAL LABEL */}
          <div className="relative pl-6 sm:pl-7">
            <span
              className="home-reveal pointer-events-none select-none absolute left-0 top-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]"
              style={{
                '--reveal-delay': '1.2s',
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
              }}
            >
              NAIROBI&apos;S LUXURY HOUSE
            </span>

            <p className="sr-only">
              Dynamite Signature Catering &amp; Culinary Experiences — Nairobi, Kenya
            </p>
            <h1 className="font-display text-[clamp(28px,8.2vw,36px)] sm:text-[40px] lg:text-[52px] font-semibold leading-[1.08] tracking-[-0.02em] text-[#2A2118]">
              <span className="block overflow-hidden pb-0.5">
                <span className="home-line-rise block" style={{ '--reveal-delay': '1.2s' }}>
                  Exceptional Food.
                </span>
              </span>
              <span className="block overflow-hidden pb-0.5">
                <span
                  className="home-line-rise block italic font-semibold text-[#8A6A1F]"
                  style={{ '--reveal-delay': '1.45s' }}
                >
                  Explosive
                </span>
              </span>
              <span className="block overflow-hidden pb-0.5">
                <span className="home-line-rise block" style={{ '--reveal-delay': '1.7s' }}>
                  Experiences.
                </span>
              </span>
            </h1>
          </div>

          {/* Mobile-only Arch + Seal placed cleanly between Headline and Booking Card */}
          <div className="my-4 lg:hidden">
            <ArchShowcase
              archIdx={archIdx}
              onOpenLive={() => setLiveModalOpen(true)}
            />
          </div>

          {/* 8. RESERVE YOUR DATE CARD (2.5s reveal) */}
          <form
            onSubmit={handleBookNow}
            noValidate
            className="home-reveal mt-1 lg:mt-7 rounded-2xl border border-[#D4A63A]/80 bg-[rgba(255,255,255,0.85)] p-3.5 sm:p-5 backdrop-blur-md shadow-[0_14px_34px_-14px_rgba(42,33,24,0.16)]"
            style={{ '--reveal-delay': '2.5s' }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]">
              RESERVE YOUR DATE
            </p>

            {/* Event Type Single-Select Chips */}
            <div
              role="group"
              aria-label="Select event type"
              className="mt-2.5 flex flex-wrap gap-1.5 sm:gap-2"
            >
              {EVENT_TYPES.map((type) => {
                const isSelected = selectedEventId === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedEventId(type.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition ${
                      isSelected
                        ? 'border-[#D4A63A] bg-[#D4A63A] font-semibold text-[#2A2118] shadow-xs'
                        : 'border-[#E6D9BC] bg-[#FAF5EC] font-medium text-[#4A3D2C] hover:border-[#D4A63A] hover:text-[#2A2118]'
                    }`}
                  >
                    {type.label}
                  </button>
                );
              })}
            </div>

            {/* Date Picker + Guest Stepper */}
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="relative">
                <label htmlFor="home-event-date" className="sr-only">
                  Event date
                </label>
                <div className="flex h-10 items-center rounded-xl border border-[#E6D9BC] bg-[#FAF5EC] px-3 focus-within:border-[#D4A63A]">
                  <Calendar className="mr-2 h-3.5 w-3.5 shrink-0 text-[#8A6A1F]" aria-hidden="true" />
                  <input
                    ref={dateInputRef}
                    id="home-event-date"
                    type="date"
                    min={todayIso}
                    value={eventDate}
                    onChange={(e) => {
                      setEventDate(e.target.value);
                      if (dateError) setDateError('');
                    }}
                    aria-invalid={Boolean(dateError)}
                    className="w-full bg-transparent text-xs font-medium text-[#2A2118] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex h-10 items-center justify-between rounded-xl border border-[#E6D9BC] bg-[#FAF5EC] px-2">
                <button
                  type="button"
                  onClick={() => handleAdjustGuests(-10)}
                  disabled={guests <= 10}
                  aria-label="Decrease guests by 10"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E6D9BC] bg-white text-[#2A2118] transition hover:border-[#D4A63A] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="text-xs font-semibold text-[#2A2118] tabular-nums">
                  {guests} guests
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustGuests(10)}
                  disabled={guests >= 1000}
                  aria-label="Increase guests by 10"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E6D9BC] bg-white text-[#2A2118] transition hover:border-[#D4A63A] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {dateError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#8B1E1E]">
                {dateError}
              </p>
            )}

            <button
              type="submit"
              className="home-book-shimmer relative mt-3 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#D4A63A] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#2A2118] shadow-sm transition hover:brightness-95"
            >
              <span>BOOK NOW &rarr;</span>
            </button>
          </form>

          {/* 9. ORDER FOOD ONLINE LINK (2.7s reveal) */}
          <div
            className="home-reveal mt-3 text-center lg:text-left"
            style={{ '--reveal-delay': '2.7s' }}
          >
            <Link
              to="/order"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A2118] underline decoration-[#8A6A1F] underline-offset-4 transition hover:text-[#8A6A1F]"
            >
              <Flame className="h-3.5 w-3.5 text-[#8A6A1F]" aria-hidden="true" />
              <span>Order food online</span>
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN ON DESKTOP: Larger Arch + Seal */}
        <div className="hidden lg:flex lg:col-span-6 lg:justify-center lg:items-center">
          <ArchShowcase
            archIdx={archIdx}
            onOpenLive={() => setLiveModalOpen(true)}
            desktop
          />
        </div>
      </div>

      {/* =====================================================================
          10. SCROLLING MARQUEE (2.9s reveal)
         ===================================================================== */}
      <footer
        className="home-reveal relative z-20 border-t border-b border-[#D4A63A]/55 bg-[rgba(255,255,255,0.72)] backdrop-blur-sm overflow-hidden py-2"
        style={{ '--reveal-delay': '2.9s' }}
      >
        <div className="home-marquee-track items-center">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 items-center"
            >
              {MARQUEE_ITEMS.map((label) => (
                <span
                  key={`${dupIndex}-${label}`}
                  className="inline-flex items-center font-display italic text-sm text-[#2A2118]"
                >
                  <span>{label}</span>
                  <span
                    aria-hidden="true"
                    className="mx-4 inline-block h-1.5 w-1.5 rotate-45 bg-[#D4A63A]"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </footer>

      {/* =====================================================================
          11. FLOATING WHATSAPP BUTTON
         ===================================================================== */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Dynamite Signature Catering on WhatsApp"
        className="fixed bottom-12 right-4 sm:bottom-14 sm:right-6 z-40 flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
      >
        <span
          aria-hidden="true"
          className="home-whatsapp-pulse absolute inset-0 rounded-full border-2 border-[#25D366]"
        />
        <MessageCircle className="relative h-5 w-5 fill-current" aria-hidden="true" />
      </a>

      {/* =====================================================================
          NAVIGATION DRAWER (opened by MENU button)
         ===================================================================== */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={() => setMenuOpen(false)}
          className="animate-cinema-fade fixed inset-0 z-50 flex justify-end bg-[#2A2118]/45 backdrop-blur-xs"
        >
          <nav
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-[min(320px,86vw)] flex-col border-l border-[#E6D9BC] bg-[#FAF5EC] p-5 text-[#2A2118] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6D9BC] pb-3.5">
              <div>
                <p className="font-display text-base font-semibold tracking-[0.2em] text-[#2A2118]">
                  DYNAMITE
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8A6A1F]">
                  SIGNATURE CATERING
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6D9BC] bg-white text-[#2A2118] hover:border-[#D4A63A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-4 flex-1 space-y-1.5 overflow-y-auto">
              {DRAWER_NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-transparent px-3.5 py-2.5 text-sm font-medium text-[#2A2118] transition hover:border-[#E6D9BC] hover:bg-white"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#8A6A1F]" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#E6D9BC] pt-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6A1F]">
                Nairobi &amp; East Africa
              </p>
              <p className="mt-1 text-xs text-[#4A3D2C]">
                Dynamite Signature Catering &amp; Culinary Experiences
              </p>
            </div>
          </nav>
        </div>
      )}

      {/* =====================================================================
          WATCH LIVE VIDEO REELS MODAL (opened by pill inside Arch)
         ===================================================================== */}
      {liveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Live culinary showcase video"
          onClick={() => setLiveModalOpen(false)}
          className="animate-cinema-fade fixed inset-0 z-50 flex items-center justify-center bg-[#2A2118]/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-cinema-zoom relative w-full max-w-md overflow-hidden rounded-3xl border border-[#D4A63A] bg-[#FAF5EC] p-4 text-[#2A2118] shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]">
                  LIVE CULINARY REEL
                </p>
                <h2 className="font-display text-lg font-semibold text-[#2A2118]">
                  {currentReel.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLiveModalOpen(false)}
                aria-label="Close live video preview"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6D9BC] bg-white text-[#2A2118] hover:border-[#D4A63A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E6D9BC] bg-[#2A2118] aspect-[9/12] max-h-[60dvh]">
              <video
                key={currentReel.videoSrc}
                src={currentReel.videoSrc}
                poster={currentReel.posterSrc}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-2.5 text-xs text-[#4A3D2C]">{currentReel.caption}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              {LIVE_REELS.map((reel, idx) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => setActiveReelIdx(idx)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    idx === activeReelIdx
                      ? 'border-[#D4A63A] bg-[#D4A63A] font-semibold text-[#2A2118]'
                      : 'border-[#E6D9BC] bg-white font-medium text-[#4A3D2C] hover:border-[#D4A63A]'
                  }`}
                >
                  {reel.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 6 & 7: Arch image slideshow window + offset gold arch outline + 96px rotating gold seal.
 */
function ArchShowcase({ archIdx, onOpenLive, desktop = false }) {
  const sealPathId = desktop ? 'home-seal-circle-desktop' : 'home-seal-circle-mobile';

  return (
    <div
      className={`relative ml-auto ${
        desktop ? 'mr-auto w-[360px] h-[420px]' : 'w-[252px] h-[240px] mr-1'
      }`}
    >
      {/* Offset Second Gold Outline Arch (10px up and left behind main window) */}
      <div
        aria-hidden="true"
        className="home-reveal pointer-events-none absolute inset-0 border border-[#D4A63A] -translate-x-[10px] -translate-y-[10px]"
        style={{
          borderRadius: '126px 126px 18px 18px',
          '--reveal-delay': '1.5s',
        }}
      />

      {/* Main Arch Image Window with Upward Clip-Path Reveal */}
      <div
        className="home-arch-reveal relative h-full w-full overflow-hidden border border-[#D4A63A] bg-[#FAF5EC]"
        style={{
          borderRadius: '126px 126px 18px 18px',
          boxShadow: '0 20px 44px -14px rgba(212, 166, 58, 0.36)',
        }}
      >
        {ARCH_SLIDES.map((slide, idx) => {
          const isActive = idx === archIdx;
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              width={1200}
              height={1500}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                isActive ? 'opacity-100 home-arch-zoom' : 'opacity-0'
              }`}
            />
          );
        })}

        {/* Subtle warm bottom scrim for contrast behind WATCH LIVE pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#2A2118]/35 to-transparent"
        />

        {/* Frosted WATCH LIVE Pill at bottom center */}
        <button
          type="button"
          onClick={onOpenLive}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-[#E6D9BC] bg-[rgba(255,255,255,0.88)] py-1.5 pr-3.5 pl-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2118] backdrop-blur-md shadow-sm transition hover:border-[#D4A63A]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D4A63A] text-[#2A2118]">
            <Play className="h-3 w-3 fill-current ml-0.5" aria-hidden="true" />
          </span>
          <span>WATCH LIVE</span>
        </button>
      </div>

      {/* 7. Rotating Gold Seal (96px circle overlapping bottom-left edge, 2.3s reveal) */}
      <div
        className="home-reveal absolute -bottom-4 -left-7 sm:-left-9 z-10 flex h-24 w-24 items-center justify-center rounded-full border border-[#D4A63A] bg-[rgba(255,255,255,0.88)] backdrop-blur-md shadow-[0_12px_28px_-10px_rgba(42,33,24,0.22)]"
        style={{ '--reveal-delay': '2.3s' }}
      >
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="home-seal-spin h-[88px] w-[88px]"
        >
          <defs>
            <path
              id={sealPathId}
              d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
            />
          </defs>
          <text
            fill="#8A6A1F"
            fontSize="6"
            fontWeight="600"
            letterSpacing="1.1"
            className="uppercase"
          >
            <textPath href={`#${sealPathId}`} startOffset="0%">
              EAST AFRICA · FLEXIBLE PAY 50/100 · ANY EVENT ·{' '}
            </textPath>
          </text>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-lg font-bold leading-none text-[#2A2118]">
            500+
          </span>
          <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]">
            EVENTS
          </span>
        </div>
      </div>
    </div>
  );
}
