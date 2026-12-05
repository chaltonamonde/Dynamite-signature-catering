import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  CalendarCheck2,
  ChefHat,
  Flame,
  MessageCircle,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { SITE_CONFIG, formatKES, getWhatsAppUrl } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import { useCart } from '../context/cartHelpers';
import { useCatalog } from '../context/catalogHelpers';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import TestimonialsSlider from '../components/TestimonialsSlider';
import FaqAccordion from '../components/FaqAccordion';
import LightboxModal from '../components/LightboxModal';
import SafeImage from '../components/SafeImage';
import FounderCrestCard from '../components/FounderCrestCard';
import ChefLiveShowcase from '../components/ChefLiveShowcase';
import PackageEstimator from '../components/PackageEstimator';

const INTRO_SESSION_KEY = 'dsc_home_intro_seen_v1';

const BOKEH_DOTS = [
  { id: 'b1', top: '12%', left: '8%', size: 120, dur: '6.5s', delay: '0s' },
  { id: 'b2', top: '22%', right: '10%', size: 145, dur: '8s', delay: '1.2s' },
  { id: 'b3', bottom: '22%', left: '20%', size: 130, dur: '7.2s', delay: '0.6s' },
  { id: 'b4', bottom: '12%', right: '18%', size: 155, dur: '8.8s', delay: '2s' },
];

const DUST_PARTICLES = [
  { id: 'd1', left: '14%', bottom: '16%', size: 4, dur: '11s', delay: '0s' },
  { id: 'd2', left: '28%', bottom: '26%', size: 3, dur: '13s', delay: '2.1s' },
  { id: 'd3', left: '52%', bottom: '12%', size: 4, dur: '10s', delay: '1.2s' },
  { id: 'd4', left: '68%', bottom: '30%', size: 3, dur: '12.5s', delay: '3.4s' },
  { id: 'd5', left: '84%', bottom: '20%', size: 4, dur: '11.5s', delay: '0.8s' },
  { id: 'd6', left: '91%', bottom: '36%', size: 3, dur: '14s', delay: '4.2s' },
];

const ARCH_SLIDES = [
  {
    src: '/images/plated-croquettes-greens.webp',
    alt: 'Artisanal plated dining course crafted by Dynamite Signature Catering',
  },
  {
    src: '/images/services/service-bbq.webp',
    alt: 'Live-fire acacia charcoal BBQ kitchen station in Nairobi',
  },
  {
    src: '/images/services/service-wedding.webp',
    alt: 'Luxury corporate and wedding banquet table setting',
  },
];

const EVENT_TYPES = [
  { id: 'wedding', label: 'Wedding', serviceId: 'wedding-catering' },
  { id: 'corporate', label: 'Corporate', serviceId: 'corporate-catering' },
  { id: 'bbq', label: 'BBQ', serviceId: 'outdoor-bbq' },
  { id: 'private-chef', label: 'Private chef', serviceId: 'private-chef' },
];

const MARQUEE_ITEMS = ['Weddings', 'Corporate dining', 'Live-fire BBQ', 'Private chefs'];

const HOME_HERO_CSS = `
@keyframes homeHeroBgDrift {
  0% { transform: scale(1.02) translate3d(0, 0, 0); }
  100% { transform: scale(1.14) translate3d(-1%, -1%, 0); }
}
@keyframes homeHeroBokeh {
  0% { opacity: 0.25; transform: scale(0.95); }
  100% { opacity: 0.6; transform: scale(1.1); }
}
@keyframes homeHeroDust {
  0% { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.8); }
  20% { opacity: 0.75; }
  80% { opacity: 0.5; }
  100% { opacity: 0; transform: translate3d(6px, -110px, 0) scale(1.1); }
}
@keyframes homeHeroCurtainLine {
  0% { transform: scaleX(0); opacity: 0.4; }
  55% { transform: scaleX(1); opacity: 1; }
  100% { transform: scaleX(1); opacity: 0; }
}
@keyframes homeHeroCurtainOut {
  0%, 62% { opacity: 1; visibility: visible; }
  100% { opacity: 0; visibility: hidden; }
}
@keyframes homeHeroFadeReveal {
  0% { opacity: 0; transform: translate3d(0, 14px, 0); }
  100% { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes homeHeroMaskRise {
  0% { opacity: 0; transform: translate3d(0, 108%, 0); }
  100% { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes homeHeroArchReveal {
  0% { opacity: 0.15; clip-path: inset(100% 0 0 0 round 999px 999px 22px 22px); transform: translate3d(0, 18px, 0); }
  100% { opacity: 1; clip-path: inset(0 0 0 0 round 999px 999px 22px 22px); transform: translate3d(0, 0, 0); }
}
@keyframes homeHeroArchZoom {
  0% { transform: scale(1); }
  100% { transform: scale(1.18); }
}
@keyframes homeHeroSealSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes homeHeroShimmer {
  0%, 72% { transform: translateX(-140%) skewX(-20deg); }
  100% { transform: translateX(260%) skewX(-20deg); }
}
@keyframes homeHeroMarquee {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
@keyframes homeHeroWaRing {
  0% { transform: scale(1); opacity: 0.72; }
  75%, 100% { transform: scale(1.6); opacity: 0; }
}
.home-hero-bg-drift { animation: homeHeroBgDrift 22s ease-in-out infinite alternate; will-change: transform; }
.home-hero-bokeh { animation: homeHeroBokeh var(--bokeh-dur, 7s) ease-in-out var(--bokeh-delay, 0s) infinite alternate; }
.home-hero-dust { animation: homeHeroDust var(--dust-dur, 11s) linear var(--dust-delay, 0s) infinite; }
.home-hero-curtain { animation: homeHeroCurtainOut 1.6s cubic-bezier(0.2, 0.7, 0.2, 1) forwards; }
.home-hero-curtain-line { transform-origin: center; animation: homeHeroCurtainLine 1.3s cubic-bezier(0.2, 0.7, 0.2, 1) forwards; }
.home-hero-reveal { opacity: 0; animation: homeHeroFadeReveal 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--reveal-delay, 0s) forwards; }
.home-hero-rise { opacity: 0; animation: homeHeroMaskRise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--reveal-delay, 0s) forwards; }
.home-hero-arch-reveal { opacity: 0.15; clip-path: inset(100% 0 0 0 round 999px 999px 22px 22px); animation: homeHeroArchReveal 0.95s cubic-bezier(0.2, 0.7, 0.2, 1) var(--reveal-delay, 0.45s) forwards; }
.home-hero-arch-zoom { animation: homeHeroArchZoom 6.5s ease-out forwards; will-change: transform; }
.home-hero-seal-spin { animation: homeHeroSealSpin 20s linear infinite; transform-origin: center; }
.home-hero-shimmer::after {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 45%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  animation: homeHeroShimmer 4s ease-in-out infinite;
  pointer-events: none;
}
.home-hero-marquee { display: flex; width: max-content; animation: homeHeroMarquee 26s linear infinite; }
.home-hero-wa-pulse { animation: homeHeroWaRing 2.6s cubic-bezier(0.2, 0.7, 0.2, 1) infinite; }
@media (prefers-reduced-motion: reduce) {
  .home-hero-bg-drift, .home-hero-bokeh, .home-hero-dust, .home-hero-arch-zoom,
  .home-hero-seal-spin, .home-hero-shimmer::after, .home-hero-marquee, .home-hero-wa-pulse {
    animation: none !important;
  }
  .home-hero-curtain { display: none !important; }
  .home-hero-reveal, .home-hero-rise, .home-hero-arch-reveal {
    opacity: 1 !important;
    transform: none !important;
    clip-path: none !important;
    animation: none !important;
  }
}
`;

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const WHY_CHOOSE_US = [
  {
    icon: ChefHat,
    title: 'Executive Culinary Mastery',
    shortDesc: 'Every menu authored and led by Dynamite’s executive culinary team.',
    description:
      'Every menu is personally authored and overseen by Dynamite Signature’s senior brigade trained in five-star hospitality.',
  },
  {
    icon: Flame,
    title: 'Live-Fire & Freshness',
    shortDesc: 'Open-flame steaks, gourmet nyama choma & fresh Kenyan produce.',
    description:
      'From open-flame prime cuts and gourmet nyama choma to coastal seafood infusions, we cook with bold aroma and peak Kenyan produce.',
  },
  {
    icon: Award,
    title: 'White-Glove Service',
    shortDesc: 'Punctual setup, gleaming gold tables & uniformed stewards.',
    description:
      'Punctual setup, gleaming gold-trimmed presentation, uniformed stewards, and calm event flow from first canapé to final espresso.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear KES Pricing',
    shortDesc: '50% deposit or full pay via M-Pesa, PayPal & Bank Transfer.',
    description:
      'Clear per-guest & package estimates with flexible 50% deposit options via M-Pesa STK Push, Till Number, PayPal, or Bank Transfer.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { preselectService, updateDraft } = useBooking();
  const { addItem, quickDecrementDish, getDishCount, openDrawer, totals: cartTotals } = useCart();
  const { services: liveServices, menuItems: liveMenuItems } = useCatalog();
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [showAllDishesMobile, setShowAllDishesMobile] = useState(false);
  const [expandedDishIds, setExpandedDishIds] = useState({});
  const [showAllGalleryMobile, setShowAllGalleryMobile] = useState(false);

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
  const [selectedEventId, setSelectedEventId] = useState('corporate');
  const [eventDate, setEventDate] = useState('');
  const [guests, setGuests] = useState(50);
  const [dateError, setDateError] = useState('');
  const dateInputRef = useRef(null);
  const todayIso = getTodayIso();

  useEffect(() => {
    if (!showIntro) return undefined;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    const timer = window.setTimeout(() => setShowIntro(false), 1650);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;
    const interval = window.setInterval(() => {
      setArchIdx((prev) => (prev + 1) % ARCH_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const featuredServices = liveServices.slice(0, 4);
  const featuredGallery = SITE_CONFIG.gallery.slice(0, 6);
  const featuredDishes = (
    liveMenuItems.filter((dish) => dish.featured).length > 0
      ? liveMenuItems.filter((dish) => dish.featured)
      : liveMenuItems
  ).slice(0, 6);

  const handleBookService = (serviceId) => {
    preselectService(serviceId);
    navigate('/booking');
  };

  const handleAdjustGuests = (delta) => {
    setGuests((prev) => Math.min(1000, Math.max(10, prev + delta)));
  };

  const handleHeroBookNow = (e) => {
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
    navigate('/booking');
  };

  const handleWatchLive = () => {
    document.getElementById('live-kitchen-cinema')?.scrollIntoView({ behavior: 'smooth' });
  };

  const whatsappHref = getWhatsAppUrl(
    'Hello Dynamite Signature Catering & Culinary Experiences, I would like to reserve a date for an upcoming event.'
  );

  return (
    <div className="bg-bg text-ink">
      <style>{HOME_HERO_CSS}</style>

      {/* Once-per-session Intro Curtain */}
      {showIntro && (
        <div
          aria-hidden="true"
          className="home-hero-curtain fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#FAF5EC] px-6 text-center pointer-events-none"
        >
          <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.28em] text-[#2A2118]">
            DYNAMITE
          </span>
          <span className="home-hero-curtain-line mt-3 block h-[1px] w-36 bg-[#D4A63A]" />
          <span className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8A6A1F]">
            SIGNATURE CATERING &amp; CULINARY EXPERIENCES
          </span>
        </div>
      )}

      {/* =====================================================================
          1. EDITORIAL CREAM & GOLD HERO (BALANCED MAX-W-7XL ARCHITECTURE)
         ===================================================================== */}
      <section className="relative isolate flex flex-col justify-between overflow-hidden bg-[#FAF5EC] text-[#2A2118] pt-4 sm:pt-7 lg:min-h-[calc(100dvh-76px)]">
        {/* Background Photo + Cream Wash + Bokeh + Gradient Fallback */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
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
            className="h-full w-full object-cover blur-[2px] opacity-90 home-hero-bg-drift"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(250, 245, 236, 0.34) 0%, rgba(250, 245, 236, 0.68) 52%, rgba(250, 245, 236, 0.92) 100%)',
            }}
          />
          {BOKEH_DOTS.map((dot) => (
            <span
              key={dot.id}
              className="home-hero-bokeh absolute rounded-full blur-2xl"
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

        {/* Thin 0.5px Rounded Gold Frame (Clipped Strictly Above Marquee) + Gold Dust */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-2 bottom-[48px] sm:inset-x-3 sm:top-3 sm:bottom-[52px] z-[2] rounded-[20px] border-[0.5px] border-[#D4A63A]/55 overflow-hidden"
        >
          {DUST_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="home-hero-dust absolute rounded-full bg-[#D4A63A]"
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

        {/* Hero Main Content: Mobile 1-Col / Desktop max-w-7xl Straight Architectural Split */}
        <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-2 pb-6 sm:px-6 lg:px-8 lg:py-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-14">
          {/* Left Column: Aligned Headline, Subtitle, Reserve Your Date Card, Order Link */}
          <div className="lg:col-span-7">
            <div className="relative pl-6 sm:pl-7 lg:pl-0">
              {/* Mobile vertical rotated spine */}
              <span
                className="home-hero-reveal lg:hidden pointer-events-none select-none absolute left-0 top-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]"
                style={{
                  '--reveal-delay': '0.35s',
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                }}
              >
                NAIROBI&apos;S LUXURY HOUSE
              </span>

              {/* Desktop flush horizontal eyebrow rail */}
              <div
                className="home-hero-reveal hidden lg:inline-flex items-center gap-2.5 mb-3"
                style={{ '--reveal-delay': '0.25s' }}
              >
                <span className="h-px w-6 bg-[#D4A63A]" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6A1F]">
                  NAIROBI&apos;S LUXURY HOUSE
                </span>
              </div>

              <h1 className="font-display text-[clamp(28px,8.2vw,36px)] sm:text-[40px] lg:text-[52px] xl:text-[58px] font-semibold leading-[1.06] tracking-[-0.02em] text-[#2A2118]">
                <span className="block overflow-hidden pb-0.5">
                  <span className="home-hero-rise block" style={{ '--reveal-delay': '0.35s' }}>
                    Exceptional Food.
                  </span>
                </span>
                <span className="block overflow-hidden pb-0.5">
                  <span
                    className="home-hero-rise block italic font-semibold text-[#8A6A1F]"
                    style={{ '--reveal-delay': '0.55s' }}
                  >
                    Explosive
                  </span>
                </span>
                <span className="block overflow-hidden pb-0.5">
                  <span className="home-hero-rise block" style={{ '--reveal-delay': '0.75s' }}>
                    Experiences.
                  </span>
                </span>
              </h1>

              <p
                className="home-hero-reveal hidden lg:block mt-3.5 max-w-lg text-sm xl:text-[15px] leading-relaxed text-[#4A3D2C]"
                style={{ '--reveal-delay': '0.82s' }}
              >
                Bespoke corporate dining, luxury weddings, live-fire BBQ &amp; private chefs curated
                across Nairobi and East Africa.
              </p>
            </div>

            {/* Mobile Arch Window & Seal */}
            <div className="my-4 lg:hidden">
              <HeroArchShowcase archIdx={archIdx} onWatchLive={handleWatchLive} />
            </div>

            {/* Reserve Your Date Conversion Card (Aligned Flush on Desktop) */}
            <form
              onSubmit={handleHeroBookNow}
              noValidate
              className="home-hero-reveal mt-1 lg:mt-6 lg:max-w-[540px] rounded-2xl border border-[#D4A63A]/80 bg-[rgba(255,255,255,0.88)] p-3.5 sm:p-5 backdrop-blur-md shadow-[0_14px_34px_-14px_rgba(42,33,24,0.16)]"
              style={{ '--reveal-delay': '0.9s' }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6A1F]">
                RESERVE YOUR DATE
              </p>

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

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="relative">
                  <label htmlFor="home-hero-event-date" className="sr-only">
                    Event date
                  </label>
                  <div className="flex h-10 items-center rounded-xl border border-[#E6D9BC] bg-[#FAF5EC] px-3 focus-within:border-[#D4A63A]">
                    <Calendar className="mr-2 h-3.5 w-3.5 shrink-0 text-[#8A6A1F]" aria-hidden="true" />
                    <input
                      ref={dateInputRef}
                      id="home-hero-event-date"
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
                className="home-hero-shimmer relative mt-3 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#D4A63A] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#2A2118] shadow-sm transition hover:brightness-95"
              >
                <span>BOOK NOW &rarr;</span>
              </button>
            </form>

            {/* Centered Order Food Online Link */}
            <div
              className="home-hero-reveal mt-3 text-center lg:text-left"
              style={{ '--reveal-delay': '1.05s' }}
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

          {/* Right Column on Desktop: Balanced Arch Dome + Seal Aligned to Right Rail */}
          <div className="hidden lg:flex lg:col-span-5 lg:justify-end lg:items-center">
            <HeroArchShowcase archIdx={archIdx} onWatchLive={handleWatchLive} desktop />
          </div>
        </div>

        {/* Hero Bottom Scrolling Marquee Ribbon */}
        <div
          className="home-hero-reveal relative z-10 border-t border-b border-[#E6D9BC] bg-[#FAF5EC]/95 backdrop-blur-sm overflow-hidden py-2.5"
          style={{ '--reveal-delay': '1.15s' }}
        >
          <div className="home-hero-marquee items-center">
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
        </div>
      </section>

      {/* Floating WhatsApp Concierge Circle (Lifted Clear Above Marquee) */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Dynamite Signature Catering on WhatsApp"
        className="fixed bottom-14 right-4 sm:bottom-16 sm:right-6 z-40 flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
      >
        <span
          aria-hidden="true"
          className="home-hero-wa-pulse absolute inset-0 rounded-full border-2 border-[#25D366]"
        />
        <MessageCircle className="relative h-5 w-5 fill-current" aria-hidden="true" />
      </a>

      {/* =====================================================================
          2. OUR CULINARY HOUSE (SOFT CREAM-TO-WHITE TRANSITION SEAM)
         ===================================================================== */}
      <section className="relative bg-gradient-to-b from-[#FAF5EC]/55 via-card to-card border-b border-line py-8 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <FounderCrestCard
                  variant="home"
                  loading="lazy"
                  disableVideo
                  watchLiveHref="#live-kitchen-cinema"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3 sm:space-y-5">
              <SectionHeading
                align="left"
                eyebrow="Our Culinary House"
                title="Where Fine Dining Meets"
                highlight="Unforgettable Flame"
              />
              <div>
                <p
                  className={`text-sm sm:text-base leading-relaxed text-muted ${
                    storyExpanded ? '' : 'line-clamp-2 sm:line-clamp-none'
                  }`}
                >
                  Born in Nairobi with an obsession for bold flavour and effortless elegance,{' '}
                  <strong className="text-ink">
                    Dynamite Signature Catering &amp; Culinary Experiences
                  </strong>{' '}
                  transforms weddings, executive galas, private dinners, and custom celebrations into
                  unforgettable sensory milestones.
                </p>
                <button
                  type="button"
                  onClick={() => setStoryExpanded((v) => !v)}
                  className="mt-1 sm:hidden min-h-[36px] text-xs font-semibold text-goldtext"
                >
                  {storyExpanded ? 'Show less' : 'Read more'}
                </button>
              </div>
              <p className="hidden sm:block text-sm leading-relaxed text-muted">
                Whether orchestrating a 400-guest garden wedding in Karen, sizzling prime cuts live
                under the Naivasha stars, plating an intimate private dinner in Muthaiga, or
                consulting for East Africa&rsquo;s leading hotels, Dynamite Signature Catering brings
                unwavering discipline and warmth to every plate.
              </p>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-1">
                <div className="rounded-xl border border-line bg-bg p-3 sm:p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                    Our Promise
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-ink leading-snug line-clamp-2 sm:line-clamp-none">
                    Fresh Kenyan produce finished with five-star technique.
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-bg p-3 sm:p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                    Our Ethos
                  </p>
                  <p
                    className="mt-1 text-sm sm:text-base italic text-ink"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
                  </p>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  to="/about"
                  className="btn-outline-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-medium"
                >
                  <span>Our Story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/booking"
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-goldtext hover:text-ink transition"
                >
                  <span>Book Tasting</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2B. LIVE CULINARY CINEMA — DEDICATED HYBRID VIDEO SHOWCASE
         ===================================================================== */}
      <ChefLiveShowcase />

      {/* =====================================================================
          2C. CORPORATE CATERING MENU PREVIEW — COMPACT LIST ROWS ON MOBILE
         ===================================================================== */}
      <section className="relative py-6 sm:py-16 lg:py-20 bg-card border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Order Online • Nairobi Delivery & Pickup"
              title="Fresh From"
              highlight="Our Kitchen Now"
              subtitle="Order signature plates, artisan bites, and gourmet brunch cooked to order and delivered piping hot across Nairobi."
            />
          </Reveal>

          <div className="mt-5 sm:mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {featuredDishes.map((dish, idx) => {
              const count = getDishCount(dish.id);
              const hideOnMobile = !showAllDishesMobile && idx >= 4;
              const isExpanded = Boolean(expandedDishIds[dish.id]);
              return (
                <Reveal
                  key={dish.id}
                  delay={Math.min(idx * 40, 200)}
                  className={hideOnMobile ? 'hidden sm:block' : 'block'}
                >
                  <article className="flex h-full flex-col justify-between rounded-xl border border-line bg-bg p-3 sm:p-4 transition hover:border-gold">
                    <div className="flex items-center sm:items-start gap-3">
                      <Link
                        to="/order"
                        className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-card"
                      >
                        <SafeImage
                          src={dish.image}
                          alt={dish.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link to="/order" className="min-w-0">
                            <p className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                              {dish.category}
                            </p>
                            <h3 className="text-sm sm:text-base font-semibold text-ink hover:text-goldtext transition leading-snug line-clamp-2">
                              {dish.name}
                            </h3>
                          </Link>
                          <p className="shrink-0 text-sm font-bold text-goldtext tabular-nums">
                            {formatKES(dish.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDishIds((prev) => ({ ...prev, [dish.id]: !prev[dish.id] }))
                          }
                          className="mt-1 text-left"
                        >
                          <p
                            className={`text-xs sm:text-xs leading-relaxed text-muted ${
                              isExpanded ? '' : 'line-clamp-2'
                            }`}
                          >
                            {dish.description}
                          </p>
                        </button>
                      </div>

                      {/* Compact inline action on mobile */}
                      <div className="sm:hidden shrink-0">
                        {count > 0 ? (
                          <div className="inline-flex items-center gap-1 rounded-lg border border-gold bg-card px-1.5 py-1 text-ink">
                            <button
                              type="button"
                              onClick={() => quickDecrementDish(dish.id)}
                              aria-label={`Remove one ${dish.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-md bg-bg text-ink"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[16px] text-center text-xs font-bold tabular-nums">
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                              aria-label={`Add one more ${dish.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-md bg-bg text-ink"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink hover:border-gold"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="hidden sm:flex mt-4 items-center justify-between gap-2 border-t border-line pt-3">
                      <span className="text-[11px] text-muted">{dish.prepTime}</span>

                      {count > 0 ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-gold bg-card px-2 py-1 text-ink">
                          <button
                            type="button"
                            onClick={() => quickDecrementDish(dish.id)}
                            aria-label={`Remove one ${dish.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md bg-bg text-ink hover:bg-gold transition"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[18px] text-center text-xs font-bold tabular-nums">
                            {count}
                          </span>
                          <button
                            type="button"
                            onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                            aria-label={`Add one more ${dish.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md bg-bg text-ink hover:bg-gold transition"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink transition hover:border-gold hover:text-goldtext"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {featuredDishes.length > 4 && (
            <div className="mt-3 text-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllDishesMobile((v) => !v)}
                className="btn-outline-gold min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold"
              >
                {showAllDishesMobile
                  ? 'Show fewer'
                  : `Show ${featuredDishes.length - 4} more`}
              </button>
            </div>
          )}

          <div className="mt-5 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
            <Link
              to="/order"
              className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm sm:text-base"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>View Full Menu ({liveMenuItems.length} Dishes)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {cartTotals.totalItemCount > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="btn-outline-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-semibold"
              >
                <ShoppingBag className="h-4 w-4 text-goldtext" />
                <span>
                  Open Bag ({cartTotals.totalItemCount}) &bull; {formatKES(cartTotals.totalAmount)}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SERVICES PREVIEW
         ===================================================================== */}
      <section className="relative py-6 sm:py-16 lg:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Offerings"
              title="Every Discipline of"
              highlight="Culinary & Event Hosting"
              subtitle="From weddings, corporate galas, and live-fire BBQ to hosting birthdays, graduations, ruracio, and custom events tailored to your needs."
            />
          </Reveal>

          <div className="mt-4 mb-2 flex items-center justify-between text-xs uppercase tracking-[0.14em] text-goldtext md:hidden">
            <span>Featured Experiences</span>
            <span className="inline-flex items-center gap-1">
              Swipe <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-2.5 pb-1 md:mt-10 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-5">
            {featuredServices.map((service) => (
              <article
                key={service.id}
                className="group w-[75vw] max-w-[290px] shrink-0 snap-center md:w-auto md:max-w-none flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-200 hover:border-gold"
              >
                <div className="relative h-[120px] sm:h-40 overflow-hidden bg-bg">
                  <SafeImage
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                    {service.category}
                  </span>
                  <h3 className="mt-1 text-base sm:text-lg font-semibold text-ink leading-snug line-clamp-2">
                    {service.name}
                  </h3>
                  <p className="mt-1 flex-1 text-sm sm:text-[13px] leading-relaxed text-muted line-clamp-2 sm:line-clamp-3">
                    {service.description}
                  </p>

                  <div className="mt-3 sm:mt-4 border-t border-line pt-3 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">From</p>
                      <p className="text-sm sm:text-base font-bold text-goldtext tabular-nums">
                        {formatKES(service.startingPrice)}
                      </p>
                      <p className="text-[10px] text-muted">{service.unitLabel}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookService(service.id)}
                      className="btn-outline-gold min-h-[44px] rounded-full px-4 py-1.5 text-xs font-semibold shrink-0"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Remaining Services Strip */}
          <Reveal delay={100}>
            <div className="mt-4 sm:mt-6 rounded-2xl border border-line bg-card p-3.5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                  Custom Event Hosting, Production &amp; Advisory
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {liveServices.slice(4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleBookService(svc.id)}
                      className={`min-h-[44px] rounded-xl sm:rounded-full border px-3 py-2 text-left sm:text-center text-xs transition ${
                        svc.id === 'custom-event-hosting'
                          ? 'col-span-2 sm:col-span-1 border-gold bg-bg text-ink font-semibold hover:bg-gold/15'
                          : 'border-line bg-bg text-ink hover:border-gold hover:text-goldtext'
                      }`}
                    >
                      <span className="block sm:inline font-medium sm:font-normal">
                        <span className="sm:hidden">
                          {svc.id === 'custom-event-hosting'
                            ? 'Host Any Custom Event (Birthdays, Ruracio, Parties...)'
                            : svc.shortName}
                        </span>
                        <span className="hidden sm:inline">{svc.name}</span>
                      </span>
                      <span className="hidden sm:inline"> &bull; </span>
                      <span className="block sm:inline text-[11px] sm:text-xs text-goldtext font-medium">
                        from {formatKES(svc.startingPrice)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <Link
                to="/services"
                className="btn-gold w-full sm:w-auto min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm"
              >
                <span>Explore All Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          3B. INTERACTIVE 3-TIER PACKAGE ESTIMATOR (1 DARK PREMIUM CARD)
         ===================================================================== */}
      <PackageEstimator />

      {/* =====================================================================
          4. WHY CHOOSE US (2x2 GRID ON MOBILE)
         ===================================================================== */}
      <section className="relative py-6 sm:py-16 lg:py-20 bg-card border-y border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="The Dynamite Standard"
              title="Why Discerning Hosts"
              highlight="Choose Us"
              subtitle="Luxury hospitality measured in every flavour, flame, and seamless detail."
            />
          </Reveal>

          <div className="mt-5 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 60}>
                  <div className="group h-full rounded-2xl border border-line bg-bg p-3 sm:p-5 transition duration-200 hover:border-gold">
                    <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-ink text-gold">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <h3 className="mt-3 sm:mt-4 text-sm sm:text-lg font-semibold text-ink leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-xs sm:text-[13px] leading-relaxed text-muted line-clamp-2 sm:line-clamp-none">
                      <span className="sm:hidden">{item.shortDesc}</span>
                      <span className="hidden sm:inline">{item.description}</span>
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. FEATURED GALLERY (2-COL COMPACT GRID ON MOBILE)
         ===================================================================== */}
      <section className="relative py-6 sm:py-16 lg:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6">
            <Reveal>
              <SectionHeading
                align="left"
                eyebrow="Visual Feast"
                title="Moments From"
                highlight="Our Tables & Flames"
                subtitle="Weddings, corporate galas, live BBQ firepits, and private chef dinners across Nairobi."
              />
            </Reveal>
            <Reveal delay={80}>
              <Link
                to="/gallery"
                className="btn-outline-gold min-h-[46px] inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-medium shrink-0 self-start md:self-auto"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-5 sm:mt-8 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {featuredGallery.map((item, idx) => {
              const hideOnMobile = !showAllGalleryMobile && idx >= 4;
              return (
                <Reveal
                  key={item.id}
                  delay={idx * 45}
                  className={hideOnMobile ? 'hidden sm:block' : 'block'}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group block w-full overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-card text-left transition hover:border-gold focus:outline-none focus:ring-2 focus:ring-goldtext"
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-[110px] sm:h-52 w-full object-cover"
                    />
                    <div className="border-t border-line p-2.5 sm:p-4">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-goldtext">
                        {item.category}
                      </span>
                      <h3 className="mt-0.5 text-xs sm:text-base font-semibold text-ink group-hover:text-goldtext transition line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="hidden sm:block text-xs text-muted mt-0.5">{item.location}</p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {featuredGallery.length > 4 && (
            <div className="mt-4 text-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllGalleryMobile((v) => !v)}
                className="btn-outline-gold min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold"
              >
                {showAllGalleryMobile
                  ? 'Show fewer'
                  : `Show ${featuredGallery.length - 4} more`}
              </button>
            </div>
          )}
        </div>

        <LightboxModal
          items={featuredGallery}
          currentIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onNavigate={setLightboxIdx}
        />
      </section>

      {/* =====================================================================
          6. TESTIMONIALS SLIDER
         ===================================================================== */}
      <TestimonialsSlider />

      {/* =====================================================================
          7. FAQ ACCORDION
         ===================================================================== */}
      <FaqAccordion />

      {/* =====================================================================
          8. FINAL CTA BANNER (DARK SECTION WITH LIGHT TEXT)
         ===================================================================== */}
      <section className="relative py-6 sm:py-16 lg:py-20 bg-ink text-bg">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-2xl border border-gold/40 bg-ink p-4 sm:p-10 text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-1 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                <span>2026 &amp; 2027 Dates Open</span>
              </div>

              <h2 className="mt-4 sm:mt-5 text-[22px] sm:text-4xl font-semibold text-card leading-tight">
                Ready to Ignite Your{' '}
                <span className="text-gold italic">Next Event?</span>
              </h2>
              <p className="mx-auto mt-2.5 sm:mt-3 max-w-2xl text-sm sm:text-base text-bg/80">
                Lock in your event date online with live KES pricing and 50% deposit or full
                settlement via M-Pesa or PayPal.
              </p>

              <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4">
                <Link
                  to="/booking"
                  className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Book Your Experience</span>
                </Link>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-bg/30 px-7 py-3 text-sm sm:text-base font-medium text-bg transition hover:border-gold hover:text-gold"
                >
                  <MessageCircle className="h-4 w-4 text-gold" />
                  <span>WhatsApp Chef Team</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/**
 * Arch photo slideshow window with offset gold outline and rotating 500+ Events seal.
 */
function HeroArchShowcase({ archIdx, onWatchLive, desktop = false }) {
  const sealPathId = desktop ? 'home-hero-seal-desktop' : 'home-hero-seal-mobile';

  return (
    <div
      className={`relative ${
        desktop
          ? 'w-[360px] xl:w-[400px] aspect-[4/4.5] mx-auto lg:ml-auto lg:mr-3'
          : 'ml-auto w-[252px] h-[240px] mr-1'
      }`}
    >
      {/* Symmetric Hairline Halo on Desktop (Zero Diagonal Skew) */}
      <div
        aria-hidden="true"
        className={`home-hero-reveal pointer-events-none absolute border border-[#D4A63A]/85 ${
          desktop ? '-inset-2.5' : 'inset-0 -translate-x-[8px] -translate-y-[8px]'
        }`}
        style={{
          borderRadius: '999px 999px 22px 22px',
          '--reveal-delay': '0.45s',
        }}
      />

      <div
        className="home-hero-arch-reveal relative h-full w-full overflow-hidden border border-[#D4A63A] bg-[#FAF5EC]"
        style={{
          borderRadius: '999px 999px 22px 22px',
          boxShadow: '0 20px 44px -14px rgba(212, 166, 58, 0.36)',
          '--reveal-delay': '0.45s',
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
                isActive ? 'opacity-100 home-hero-arch-zoom' : 'opacity-0'
              }`}
            />
          );
        })}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#2A2118]/35 to-transparent"
        />

        <button
          type="button"
          onClick={onWatchLive}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-[#E6D9BC] bg-[rgba(255,255,255,0.88)] py-1.5 pr-3.5 pl-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2118] backdrop-blur-md shadow-sm transition hover:border-[#D4A63A]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D4A63A] text-[#2A2118]">
            <Play className="h-3 w-3 fill-current ml-0.5" aria-hidden="true" />
          </span>
          <span>WATCH LIVE</span>
        </button>
      </div>

      <div
        className="home-hero-reveal absolute -bottom-4 -left-7 sm:-left-9 z-10 flex h-24 w-24 items-center justify-center rounded-full border border-[#D4A63A] bg-[rgba(255,255,255,0.88)] backdrop-blur-md shadow-[0_12px_28px_-10px_rgba(42,33,24,0.22)]"
        style={{ '--reveal-delay': '1.05s' }}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" className="home-hero-seal-spin h-[88px] w-[88px]">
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
