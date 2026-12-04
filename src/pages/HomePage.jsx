import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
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

  return (
    <div className="bg-bg text-ink">
      {/* =====================================================================
          1. CORPORATE EDITORIAL HERO
         ===================================================================== */}
      <section className="relative border-b border-line bg-bg py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5">
                <Flame className="h-3.5 w-3.5 shrink-0 text-goldtext" />
                <span className="text-[11px] font-semibold tracking-[0.16em] text-goldtext uppercase">
                  Nairobi&rsquo;s Luxury Culinary House
                </span>
              </div>

              <h1 className="mt-5 text-[34px] sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-ink">
                Exceptional Food.{' '}
                <span className="block sm:inline text-goldtext italic">
                  Explosive Experiences.
                </span>
              </h1>

              <p className="mx-auto lg:mx-0 mt-4 sm:mt-5 max-w-xl sm:max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-muted">
                Bespoke wedding banquets, executive corporate dining, live-fire BBQ, private chefs, and{' '}
                <span className="text-ink font-medium">
                  custom event hosting tailored to your own needs
                </span>{' '}
                — crafted by{' '}
                <span className="text-goldtext font-semibold">{SITE_CONFIG.brand.founderName}</span> in
                Nairobi, Kenya.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
                <Link
                  to="/booking"
                  className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Book Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/order"
                  className="btn-outline-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base font-medium"
                >
                  <UtensilsCrossed className="h-4 w-4 text-goldtext" />
                  <span>Order Food Online</span>
                </Link>
              </div>

              {SITE_CONFIG.images.about.chefActionVideo && (
                <div className="mt-4 flex justify-center lg:justify-start">
                  <a
                    href="#live-kitchen-cinema"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs font-medium text-ink transition hover:border-gold hover:text-goldtext"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-goldtext" />
                    <span>Watch Chef Daniel Cook Live</span>
                  </a>
                </div>
              )}
            </div>

            {/* Framed Hero Media */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-line bg-card">
                {SITE_CONFIG.images.hero.videoUrl ? (
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    poster={SITE_CONFIG.images.hero.primary}
                    className="aspect-[4/3] w-full object-cover"
                  >
                    <source src={SITE_CONFIG.images.hero.videoUrl} type="video/mp4" />
                  </video>
                ) : (
                  <SafeImage
                    src={SITE_CONFIG.images.hero.primary}
                    alt="Dynamite Signature Catering presentation"
                    loading="eager"
                    className="aspect-[4/3] w-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Trust Strip */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 border-t border-line pt-7">
            {[
              { stat: '500+', label: 'Events Hosted' },
              { stat: 'Any Event', label: 'Built To Your Needs' },
              { stat: '50% / 100%', label: 'Flexible Pay' },
              { stat: 'East Africa', label: 'Nairobi & Beyond' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-line bg-card px-3 py-3.5 sm:border-0 sm:bg-transparent sm:p-0 text-center"
              >
                <p
                  className="text-lg sm:text-2xl font-semibold text-goldtext"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.stat}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. OUR CULINARY HOUSE
         ===================================================================== */}
      <section className="relative bg-card border-b border-line py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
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

            <div className="lg:col-span-7 space-y-5">
              <SectionHeading
                align="left"
                eyebrow="Our Culinary House"
                title="Where Fine Dining Meets"
                highlight="Unforgettable Flame"
              />
              <p className="text-sm sm:text-base leading-relaxed text-muted">
                Born in Nairobi with an obsession for bold flavour and effortless elegance,{' '}
                <strong className="text-ink">
                  Dynamite Signature Catering &amp; Culinary Experiences
                </strong>{' '}
                transforms weddings, executive galas, private dinners, and custom celebrations into
                unforgettable sensory milestones.
              </p>
              <p className="hidden sm:block text-sm leading-relaxed text-muted">
                Whether orchestrating a 400-guest garden wedding in Karen, sizzling prime cuts live
                under the Naivasha stars, plating an intimate private dinner in Muthaiga, or
                consulting for East Africa&rsquo;s leading hotels, Chef Daniel Evans brings
                unwavering discipline and warmth to every plate.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div className="rounded-xl border border-line bg-bg p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                    Our Promise
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-ink leading-snug">
                    Fresh Kenyan produce finished with five-star technique.
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-bg p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                    Our Ethos
                  </p>
                  <p
                    className="mt-1.5 text-sm sm:text-base italic text-ink"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/about"
                  className="btn-outline-gold inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-medium"
                >
                  <span>Our Story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/booking"
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-goldtext hover:text-ink transition"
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
          2C. CORPORATE CATERING MENU PREVIEW — CLEAN ROWS
         ===================================================================== */}
      <section className="relative py-14 sm:py-16 lg:py-20 bg-card border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Order Online • Nairobi Delivery & Pickup"
              title="Fresh From"
              highlight="Our Kitchen Now"
              subtitle="Order signature plates, artisan bites, and gourmet brunch cooked to order and delivered piping hot across Nairobi."
            />
          </Reveal>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredDishes.map((dish, idx) => {
              const count = getDishCount(dish.id);
              return (
                <Reveal key={dish.id} delay={Math.min(idx * 40, 200)}>
                  <article className="flex h-full flex-col justify-between rounded-xl border border-line bg-bg p-4 transition hover:border-gold">
                    <div className="flex items-start gap-3.5">
                      <Link
                        to="/order"
                        className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-card"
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
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                              {dish.category}
                            </p>
                            <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-ink hover:text-goldtext transition leading-snug">
                              {dish.name}
                            </h3>
                          </Link>
                          <p className="shrink-0 text-sm font-bold text-goldtext tabular-nums">
                            {formatKES(dish.price)}
                          </p>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted line-clamp-2">
                          {dish.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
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

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/order"
              className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>View Full Menu ({liveMenuItems.length} Dishes)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {cartTotals.totalItemCount > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="btn-outline-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs sm:text-sm font-semibold"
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
      <section className="relative py-14 sm:py-16 lg:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Offerings"
              title="Every Discipline of"
              highlight="Culinary & Event Hosting"
              subtitle="From weddings, corporate galas, and live-fire BBQ to hosting birthdays, graduations, ruracio, and custom events tailored to your needs."
            />
          </Reveal>

          <div className="mt-6 mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-goldtext md:hidden">
            <span>Featured Experiences</span>
            <span className="inline-flex items-center gap-1">
              Swipe <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-4 pb-2 md:mt-10 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-5">
            {featuredServices.map((service) => (
              <article
                key={service.id}
                className="group w-[78vw] max-w-[300px] shrink-0 snap-center md:w-auto md:max-w-none flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-200 hover:border-gold"
              >
                <div className="relative h-40 overflow-hidden bg-bg">
                  <SafeImage
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                    {service.category}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold text-ink leading-snug">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs sm:text-[13px] leading-relaxed text-muted line-clamp-3">
                    {service.description}
                  </p>

                  <div className="mt-4 border-t border-line pt-3.5 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">From</p>
                      <p className="text-base font-bold text-goldtext tabular-nums">
                        {formatKES(service.startingPrice)}
                      </p>
                      <p className="text-[10px] text-muted">{service.unitLabel}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookService(service.id)}
                      className="btn-outline-gold min-h-[42px] rounded-full px-4 py-1.5 text-xs font-semibold shrink-0"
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
            <div className="mt-6 rounded-2xl border border-line bg-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                  Custom Event Hosting, Production &amp; Advisory
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {liveServices.slice(4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleBookService(svc.id)}
                      className={`min-h-[44px] rounded-xl sm:rounded-full border px-3.5 py-2 text-left sm:text-center text-xs transition ${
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
          4. WHY CHOOSE US
         ===================================================================== */}
      <section className="relative py-14 sm:py-16 lg:py-20 bg-card border-y border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="The Dynamite Standard"
              title="Why Discerning Hosts"
              highlight="Choose Us"
              subtitle="Luxury hospitality measured in every flavour, flame, and seamless detail."
            />
          </Reveal>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 60}>
                  <div className="group h-full rounded-2xl border border-line bg-bg p-5 transition duration-200 hover:border-gold">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base sm:text-lg font-semibold text-ink leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-muted">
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
          5. FEATURED GALLERY
         ===================================================================== */}
      <section className="relative py-14 sm:py-16 lg:py-20 bg-bg">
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
                className="btn-outline-gold min-h-[48px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium shrink-0 self-start md:self-auto"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredGallery.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 45}>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group block w-full overflow-hidden rounded-2xl border border-line bg-card text-left transition hover:border-gold focus:outline-none focus:ring-2 focus:ring-goldtext"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-44 sm:h-52 w-full object-cover"
                  />
                  <div className="border-t border-line p-4">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                      {item.category}
                    </span>
                    <h3 className="mt-1 text-sm sm:text-base font-semibold text-ink group-hover:text-goldtext transition line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted mt-0.5">{item.location}</p>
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
          8. FINAL CTA BANNER (DARK SECTION WITH LIGHT TEXT)
         ===================================================================== */}
      <section className="relative py-14 sm:py-16 lg:py-20 bg-ink text-bg">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-2xl border border-gold/40 bg-ink p-6 sm:p-10 text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-1 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                <span>2026 &amp; 2027 Dates Open</span>
              </div>

              <h2 className="mt-5 text-2xl sm:text-4xl font-semibold text-card leading-tight">
                Ready to Ignite Your{' '}
                <span className="text-gold italic">Next Event?</span>
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-bg/80">
                Lock in your event date online with live KES pricing and 50% deposit or full
                settlement via M-Pesa or PayPal.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <Link
                  to="/booking"
                  className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Book Your Experience</span>
                </Link>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-bg/30 px-7 py-3.5 text-sm sm:text-base font-medium text-bg transition hover:border-gold hover:text-gold"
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
