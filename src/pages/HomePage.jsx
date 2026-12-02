import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck2,
  ChefHat,
  Clock,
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

const WHY_CHOOSE_US = [
  {
    icon: ChefHat,
    title: 'Chef-Led Mastery',
    shortDesc: 'Every menu authored and led personally by Chef Daniel Evans.',
    description:
      'Every menu is personally authored and overseen by Chef Daniel Evans and a disciplined brigade trained in five-star hospitality.',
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
  const { preselectService } = useBooking();
  const { addItem, quickDecrementDish, getDishCount, openDrawer, totals: cartTotals } = useCart();
  const { services: liveServices, menuItems: liveMenuItems } = useCatalog();
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const backdropWrapperRef = useRef(null);
  const parallaxLayerRef = useRef(null);

  const featuredServices = liveServices.slice(0, 4);
  const featuredGallery = SITE_CONFIG.gallery.slice(0, 6);
  const featuredDishes = (
    liveMenuItems.filter((dish) => dish.featured).length > 0
      ? liveMenuItems.filter((dish) => dish.featured)
      : liveMenuItems
  ).slice(0, 6);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const wrapper = backdropWrapperRef.current;
      const layer = parallaxLayerRef.current;
      if (!wrapper || !layer) return;

      const rect = wrapper.getBoundingClientRect();
      const totalTravel = Math.max(rect.height, 1);
      const progress = Math.min(Math.max(-rect.top / totalTravel, 0), 1);
      const shiftY = (0.5 - progress) * 56;
      layer.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleBookService = (serviceId) => {
    preselectService(serviceId);
    navigate('/booking');
  };

  return (
    <div className="bg-[#0A0A0A] text-white">
      {/* =====================================================================
          CONTINUOUS FULL-BLEED BACKDROP WRAPPER (HERO + OUR CULINARY HOUSE)
          Layer 0 (z-0): Sticky viewport food photo + soft scroll parallax
          Layer 1 (z-[1]): Continuous dark readability gradient (no dark band)
          Layer 2 (z-10): Hero & transparent Our Culinary House content
         ===================================================================== */}
      <div ref={backdropWrapperRef} className="relative isolate">
        {/* Layer 0: Shared Full-Bleed Food Background (works on Desktop & iOS Safari) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-clip"
        >
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
            {SITE_CONFIG.images.hero.videoUrl ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                poster={SITE_CONFIG.images.hero.primary}
                className="h-full w-full object-cover"
              >
                <source src={SITE_CONFIG.images.hero.videoUrl} type="video/mp4" />
              </video>
            ) : (
              <div
                ref={parallaxLayerRef}
                className="absolute -inset-y-12 inset-x-0 bg-cover bg-center will-change-transform"
                style={{
                  backgroundImage: `url(${SITE_CONFIG.images.hero.primary})`,
                }}
              />
            )}
          </div>
        </div>

        {/* Layer 1: Continuous Dark Gradient Overlay Across Both Sections */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(10,12,20,0.35) 0%, rgba(10,12,20,0.65) 60%, rgba(10,12,20,0.85) 100%)',
          }}
        />

        {/* ===================================================================
            1. LUXURY HERO CONTENT (TRANSPARENT OVER SHARED BACKDROP)
           =================================================================== */}
        <section className="relative z-10 flex items-center justify-center pt-24 pb-8 sm:pt-28 sm:pb-10 lg:pt-28 lg:pb-10">
          {/* Floating Subtle Ember Shimmer Dots */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="animate-ember absolute left-[14%] top-[28%] h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
            <span
              className="animate-ember absolute right-[18%] top-[34%] h-2 w-2 rounded-full bg-[#C8102E]"
              style={{ animationDelay: '1.5s' }}
            />
            <span
              className="animate-ember absolute left-[24%] bottom-[24%] h-1 w-1 rounded-full bg-[#F3DA82]"
              style={{ animationDelay: '2.8s' }}
            />
          </div>

          {/* Hero Foreground Content */}
          <div className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/75 px-3.5 py-1.5 sm:px-5 sm:py-2 backdrop-blur-md">
              <Flame className="h-3.5 w-3.5 shrink-0 text-[#C8102E]" />
              <span className="text-[10px] sm:text-xs font-semibold tracking-[0.16em] sm:tracking-[0.26em] text-[#F3DA82] uppercase">
                Nairobi&rsquo;s Luxury Culinary House
              </span>
            </div>

            <h1 className="mt-5 sm:mt-6 text-[34px] sm:text-5xl lg:text-[56px] xl:text-[64px] font-semibold leading-[1.08] tracking-tight text-white">
              Exceptional Food.{' '}
              <span className="block sm:inline text-gold-gradient italic">
                Explosive Experiences.
              </span>
            </h1>

            <p className="mx-auto mt-4 sm:mt-5 max-w-xl sm:max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-white/85 font-light">
              Bespoke wedding banquets, executive corporate dining, live-fire BBQ, private chefs, and{' '}
              <span className="text-white font-normal">
                custom event hosting tailored to your own needs
              </span>{' '}
              — crafted by{' '}
              <span className="text-[#F3DA82] font-medium">{SITE_CONFIG.brand.founderName}</span> in
              Nairobi, Kenya.
            </p>

            {/* Primary Gold CTAs */}
            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                to="/booking"
                className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base"
              >
                <CalendarCheck2 className="h-4 w-4" />
                <span>Book Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/order"
                className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base font-medium"
              >
                <UtensilsCrossed className="h-4 w-4 text-[#D4AF37]" />
                <span>Order Food Online</span>
              </Link>
            </div>

            {/* Subtle Jump Pill to Dedicated Live Chef Cinema Section Below */}
            {SITE_CONFIG.images.about.chefActionVideo && (
              <div className="mt-4 sm:mt-5 flex justify-center">
                <a
                  href="#live-kitchen-cinema"
                  className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0A0A0A]/60 px-4 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md transition hover:border-[#D4AF37]/60 hover:bg-[#0A0A0A]/80 hover:text-[#F3DA82]"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8102E] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C8102E]" />
                  </span>
                  <Play className="h-3 w-3 fill-current text-[#D4AF37] transition-transform group-hover:scale-110" />
                  <span>Watch Chef Daniel Cook Live</span>
                </a>
              </div>
            )}

            {/* Luxury Trust Strip */}
            <div className="mt-8 sm:mt-9 lg:mt-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-6 sm:border-t sm:border-[#D4AF37]/25 sm:pt-6 max-w-4xl mx-auto">
              {[
                { stat: '500+', label: 'Events Hosted' },
                { stat: 'Any Event', label: 'Built To Your Needs' },
                { stat: '50% / 100%', label: 'Flexible Pay' },
                { stat: 'East Africa', label: 'Nairobi & Beyond' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-[#0A0A0A]/50 px-2 py-2.5 backdrop-blur-sm sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 text-center"
                >
                  <p
                    className="text-lg sm:text-2xl font-semibold text-gold-gradient"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {item.stat}
                  </p>
                  <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-white/70">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===================================================================
            2. OUR CULINARY HOUSE — TRANSPARENT OVER CONTINUOUS BACKDROP
           =================================================================== */}
        <section className="relative z-10 bg-transparent py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
              {/* Editorial Founder Crest / Portrait */}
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

              {/* Story Copy */}
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <SectionHeading
                  align="left"
                  eyebrow="Our Culinary House"
                  title="Where Fine Dining Meets"
                  highlight="Unforgettable Flame"
                />
                <p className="text-sm sm:text-base leading-relaxed text-white/85">
                  Born in Nairobi with an obsession for bold flavour and effortless elegance,{' '}
                  <strong className="text-white">
                    Dynamite Signature Catering &amp; Culinary Experiences
                  </strong>{' '}
                  transforms weddings, executive galas, private dinners, and custom celebrations into
                  unforgettable sensory milestones.
                </p>
                <p className="hidden sm:block text-sm leading-relaxed text-white/75">
                  Whether orchestrating a 400-guest garden wedding in Karen, sizzling prime cuts live
                  under the Naivasha stars, plating an intimate private dinner in Muthaiga, or
                  consulting for East Africa&rsquo;s leading hotels, Chef Daniel Evans brings
                  unwavering discipline and warmth to every plate.
                </p>

                {/* Side-by-side translucent Promise & Ethos cards */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-1">
                  <div className="rounded-xl sm:rounded-2xl border border-white/15 bg-[#0A0C14]/55 p-3.5 backdrop-blur-md">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                      Our Promise
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-white/85 leading-snug">
                      Fresh Kenyan produce finished with five-star technique.
                    </p>
                  </div>
                  <div className="rounded-xl sm:rounded-2xl border border-white/15 bg-[#0A0C14]/55 p-3.5 backdrop-blur-md">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#C8102E]">
                      Our Ethos
                    </p>
                    <p
                      className="mt-1 text-sm sm:text-base italic text-[#F3DA82]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-3">
                  <Link
                    to="/about"
                    className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium"
                  >
                    <span>Our Story</span>
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Link>
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-xs sm:text-sm font-medium text-[#F3DA82] hover:text-white transition"
                  >
                    <span>Book Tasting</span>
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =====================================================================
          2B. LIVE CULINARY CINEMA — DEDICATED HYBRID VIDEO SHOWCASE
         ===================================================================== */}
      <ChefLiveShowcase />

      {/* =====================================================================
          2C. ORDER FROM OUR RESTAURANT — 6-DISH SIDE-BY-SIDE GRID (2x3 / 3x2)
         ===================================================================== */}
      <section className="relative py-10 sm:py-14 lg:py-16 bg-[#0D0B09]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Order Online • Nairobi Delivery & Pickup"
              title="Fresh From"
              highlight="Our Kitchen Now"
              subtitle="Order signature plates, artisan bites, and gourmet brunch cooked to order and delivered piping hot across Nairobi."
            />
          </Reveal>

          {/* Side-by-Side 2x3 Grid on Mobile -> Balanced 3x2 Editorial Grid on Laptop */}
          <div className="mt-7 sm:mt-10 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-5">
            {featuredDishes.map((dish, idx) => {
              const count = getDishCount(dish.id);
              return (
                <Reveal key={dish.id} delay={Math.min(idx * 40, 200)}>
                  <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141210] transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/50 hover:shadow-[0_18px_45px_rgba(0,0,0,0.7)]">
                    <Link
                      to="/order"
                      className="relative h-32 sm:h-44 lg:h-48 overflow-hidden block bg-black"
                    >
                      <SafeImage
                        src={dish.image}
                        alt={dish.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/20 to-transparent" />
                      {dish.badge && (
                        <span className="absolute left-2 top-2 sm:left-3 sm:top-3 rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/82 px-2 py-0.5 sm:px-2.5 text-[9px] sm:text-[10px] font-medium tracking-wider text-[#F3DA82] backdrop-blur-md">
                          {dish.badge}
                        </span>
                      )}
                      <span className="hidden sm:inline-flex absolute right-3 top-3 items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[10px] text-white/80 backdrop-blur-md">
                        <Clock className="h-2.5 w-2.5 text-[#D4AF37]" />
                        {dish.prepTime}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-2.5 sm:p-4 lg:p-5">
                      <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]/85">
                        {dish.category}
                      </p>
                      <Link to="/order" className="mt-0.5 sm:mt-1 mb-2.5 sm:mb-0 block">
                        <h3 className="text-xs sm:text-base font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug line-clamp-2">
                          {dish.name}
                        </h3>
                      </Link>
                      <p className="hidden sm:block mt-1.5 mb-3.5 flex-1 text-xs leading-relaxed text-white/60 line-clamp-2">
                        {dish.description}
                      </p>

                      <div className="mt-auto pt-2.5 sm:pt-3 border-t border-white/10 flex items-center justify-between gap-1.5 sm:gap-2">
                        <p className="text-xs sm:text-base font-bold text-[#F3DA82] tabular-nums">
                          {formatKES(dish.price)}
                        </p>

                        {count > 0 ? (
                          <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-gold-gradient px-1.5 py-0.5 sm:px-2 sm:py-1 text-[#0A0A0A]">
                            <button
                              type="button"
                              onClick={() => quickDecrementDish(dish.id)}
                              aria-label={`Remove one ${dish.name}`}
                              className="flex h-5 w-5 items-center justify-center rounded-full bg-black/15"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[14px] text-center text-[11px] sm:text-xs font-bold tabular-nums">
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                              aria-label={`Add one more ${dish.name}`}
                              className="flex h-5 w-5 items-center justify-center rounded-full bg-black/15"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                            className="btn-gold inline-flex items-center gap-1 rounded-full px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-semibold"
                          >
                            <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Centered View Full Menu CTA After Showing All 6 Dishes */}
          <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/order"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>View Full Menu ({liveMenuItems.length} Dishes)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {cartTotals.totalItemCount > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs sm:text-sm font-semibold"
              >
                <ShoppingBag className="h-4 w-4 text-[#D4AF37]" />
                <span>
                  Open Bag ({cartTotals.totalItemCount}) &bull; {formatKES(cartTotals.totalAmount)}
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="gold-hairline absolute inset-x-0 bottom-0" />
      </section>

      {/* =====================================================================
          3. SERVICES PREVIEW — SWIPE ON MOBILE, TAILORED 4-COL ON LAPTOP
         ===================================================================== */}
      <section className="relative py-12 sm:py-14 lg:py-16 bg-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Offerings"
              title="Every Discipline of"
              highlight="Culinary & Event Hosting"
              subtitle="From weddings, corporate galas, and live-fire BBQ to hosting birthdays, graduations, ruracio, and custom events tailored to your needs."
            />
          </Reveal>

          {/* Mobile Swipe Cue */}
          <div className="mt-6 mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]/85 md:hidden">
            <span>Featured Experiences</span>
            <span className="inline-flex items-center gap-1 text-[#F3DA82]">
              Swipe <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          {/* Horizontal Snap Carousel on Mobile -> Tailored 2/4-col Grid on Tablet/Laptop */}
          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3.5 pb-2 md:mt-10 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-4 lg:gap-5">
            {featuredServices.map((service) => (
              <article
                key={service.id}
                className="group w-[76vw] max-w-[295px] shrink-0 snap-center md:w-auto md:max-w-none flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141210] transition duration-500 hover:-translate-y-1 hover:border-[#D4AF37]/50 hover:shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
              >
                <div className="relative h-36 sm:h-40 overflow-hidden">
                  <SafeImage
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/25 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/80 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#F3DA82] backdrop-blur-md">
                    {service.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="text-lg font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs sm:text-[13px] leading-relaxed text-white/65 line-clamp-2 sm:line-clamp-3">
                    {service.description}
                  </p>

                  <div className="mt-3.5 sm:mt-4 border-t border-white/10 pt-3 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-white/45">From</p>
                      <p className="text-base font-bold text-[#F3DA82]">
                        {formatKES(service.startingPrice)}
                      </p>
                      <p className="text-[10px] text-white/50">{service.unitLabel}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookService(service.id)}
                      className="btn-outline-gold rounded-full px-3.5 py-1.5 text-xs font-semibold shrink-0"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Compact strip of remaining services (including Custom Event Hosting) + View All CTA */}
          <Reveal delay={100}>
            <div className="mt-5 sm:mt-6 rounded-2xl border border-[#D4AF37]/25 bg-[#12100E] p-4 sm:p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#D4AF37]">
                  Custom Event Hosting, Production &amp; Advisory
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {liveServices.slice(4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleBookService(svc.id)}
                      className={`rounded-xl sm:rounded-full border px-3 py-2 sm:px-3.5 sm:py-1.5 text-left sm:text-center text-[11px] sm:text-xs transition ${svc.id === 'custom-event-hosting'
                        ? 'col-span-2 sm:col-span-1 border-[#D4AF37]/50 bg-[#D4AF37]/12 text-[#F3DA82] hover:bg-[#D4AF37]/20'
                        : 'border-white/12 bg-[#0A0A0A] text-white/85 hover:border-[#D4AF37] hover:text-[#F3DA82]'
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
                      <span className="block sm:inline text-[10px] sm:text-xs text-[#D4AF37]">
                        from {formatKES(svc.startingPrice)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <Link
                to="/services"
                className="btn-gold w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm"
              >
                <span>Explore All Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          3B. INTERACTIVE 3-TIER PACKAGE ESTIMATOR (SILVER / GOLD / ROYAL)
         ===================================================================== */}
      <PackageEstimator />

      {/* =====================================================================
          4. WHY CHOOSE US — COMPACT IVORY LUXURY TILES
         ===================================================================== */}
      <section className="relative py-12 sm:py-14 lg:py-16 bg-[#FAF7F2] text-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              light
              eyebrow="The Dynamite Standard"
              title="Why Discerning Hosts"
              highlight="Choose Us"
              subtitle="Luxury hospitality measured in every flavour, flame, and seamless detail."
            />
          </Reveal>

          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 60}>
                  <div className="group h-full rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 shadow-[0_10px_28px_rgba(10,10,10,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]">
                    <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-[#0A0A0A] text-[#D4AF37] shadow-md transition group-hover:bg-gradient-to-br group-hover:from-[#D4AF37] group-hover:to-[#A67C1E] group-hover:text-[#0A0A0A]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3.5 sm:mt-4 text-sm sm:text-lg font-semibold text-[#0A0A0A] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 text-xs sm:text-[13px] leading-relaxed text-neutral-600">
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
          5. FEATURED GALLERY — COMPACT 2-COL MOBILE / 3x2 LAPTOP GRID
         ===================================================================== */}
      <section className="relative py-12 sm:py-14 lg:py-16 bg-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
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
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium shrink-0 self-start md:self-auto"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-7 sm:mt-9 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {featuredGallery.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 45}>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141210] text-left focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-36 sm:h-48 lg:h-52 w-full object-cover transition duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-85 transition group-hover:opacity-95" />
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                    <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-2 py-0.5 text-[9px] sm:text-[10px] uppercase tracking-wider text-[#F3DA82]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 sm:mt-1.5 text-xs sm:text-base font-semibold text-white group-hover:text-[#F3DA82] transition line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="hidden sm:block text-[11px] text-white/65 mt-0.5">{item.location}</p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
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
          8. FINAL CTA BANNER
         ===================================================================== */}
      <section className="relative overflow-hidden py-12 sm:py-14 lg:py-16 bg-[#0A0A0A]">
        <div className="absolute inset-0">
          <SafeImage
            src={SITE_CONFIG.images.about.ctaBanner}
            alt="Dynamite Signature pan-seared fish banquet chafing presentation"
            loading="lazy"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 to-[#0A0A0A]/90" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-3xl border border-[#D4AF37]/45 bg-[#12100E]/88 p-6 sm:p-10 text-center backdrop-blur-md shadow-[0_25px_80px_rgba(0,0,0,0.8)]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C8102E]/45 bg-[#C8102E]/15 px-3.5 py-1 sm:px-4 text-[10px] sm:text-xs font-semibold tracking-[0.18em] sm:tracking-[0.22em] text-rose-200 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>2026 &amp; 2027 Dates Open</span>
              </div>

              <h2 className="mt-4 sm:mt-5 text-2xl sm:text-4xl font-semibold text-white leading-tight">
                Ready to Ignite Your{' '}
                <span className="text-gold-gradient italic">Next Event?</span>
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-white/75">
                Lock in your event date online with live KES pricing and 50% deposit or full
                settlement via M-Pesa or PayPal.
              </p>

              <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <Link
                  to="/booking"
                  className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Book Your Experience</span>
                </Link>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 sm:px-7 text-sm sm:text-base font-medium"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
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
