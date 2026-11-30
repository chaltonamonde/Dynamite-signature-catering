import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck2,
  ChefHat,
  Flame,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { SITE_CONFIG, formatKES, getWhatsAppUrl } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import TestimonialsSlider from '../components/TestimonialsSlider';
import FaqAccordion from '../components/FaqAccordion';
import LightboxModal from '../components/LightboxModal';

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
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const featuredServices = SITE_CONFIG.services.slice(0, 4);
  const featuredGallery = SITE_CONFIG.gallery.slice(0, 6);

  const handleBookService = (serviceId) => {
    preselectService(serviceId);
    navigate('/booking');
  };

  return (
    <div className="bg-[#0A0A0A] text-white">
      {/* =====================================================================
          1. FULL-SCREEN LUXURY HERO WITH SLOW ZOOM / VIDEO BACKGROUND
         ===================================================================== */}
      <section className="relative flex min-h-[88svh] sm:min-h-screen items-center justify-center overflow-hidden pt-24 pb-10 sm:pt-28 sm:pb-16">
        {/* Background Media */}
        <div className="absolute inset-0">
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
            <img
              src={SITE_CONFIG.images.hero.primary}
              alt="Flame-grilled steak and luxury catering experience by Dynamite Signature"
              className="h-full w-full object-cover animate-hero-zoom"
            />
          )}

          {/* Deep dark editorial overlay + subtle crimson/gold ember atmosphere */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(10,10,10,0.58) 45%, rgba(10,10,10,0.93) 95%, #0A0A0A 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/2 h-72 w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(200,16,46,0.45) 0%, rgba(212,175,55,0.28) 48%, transparent 78%)',
            }}
          />
        </div>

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

          <h1 className="mt-5 sm:mt-7 text-[34px] sm:text-6xl lg:text-7xl font-semibold leading-[1.08] tracking-tight text-white">
            Exceptional Food.{' '}
            <span className="block sm:inline text-gold-gradient italic">
              Explosive Experiences.
            </span>
          </h1>

          <p className="mx-auto mt-4 sm:mt-6 max-w-xl sm:max-w-2xl text-sm sm:text-lg lg:text-xl leading-relaxed text-white/80 font-light">
            Bespoke wedding banquets, executive corporate dining, live-fire BBQ, private chefs, and{' '}
            <span className="text-white font-normal">custom event hosting tailored to your own needs</span>{' '}
            — crafted by{' '}
            <span className="text-[#F3DA82] font-medium">{SITE_CONFIG.brand.founderName}</span> in
            Nairobi, Kenya.
          </p>

          {/* Primary Gold CTAs */}
          <div className="mt-7 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base"
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>Book Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/services"
              className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-medium"
            >
              <UtensilsCrossed className="h-4 w-4 text-[#D4AF37]" />
              <span>View Services</span>
            </Link>
          </div>

          {/* Luxury Trust Strip */}
          <div className="mt-9 sm:mt-16 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-6 sm:border-t sm:border-[#D4AF37]/25 sm:pt-8 max-w-4xl mx-auto">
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
                <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-white/60">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SHORT ABOUT — COMPACT EDITORIAL CHEF SPOTLIGHT ON MOBILE
         ===================================================================== */}
      <section className="relative py-12 sm:py-20 lg:py-24 bg-[#0D0B0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-12 lg:gap-16 items-center">
            {/* Editorial Portrait with Overlaid Mobile Plaque */}
            <Reveal className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                  <img
                    src={SITE_CONFIG.images.about.chefPortrait}
                    alt={`${SITE_CONFIG.brand.founderName} — ${SITE_CONFIG.brand.founderTitle}`}
                    loading="lazy"
                    className="h-[260px] sm:h-[460px] lg:h-[520px] w-full object-cover object-top transition duration-700 hover:scale-105"
                  />
                  {/* Mobile-only clean bottom gradient overlay + founder plaque */}
                  <div className="sm:hidden absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/25 to-transparent" />
                  <div className="sm:hidden absolute inset-x-3 bottom-3 rounded-xl border border-[#D4AF37]/40 bg-[#0A0A0A]/85 px-4 py-3 backdrop-blur-md">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                      {SITE_CONFIG.brand.founderTitle}
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-white">
                      {SITE_CONFIG.brand.founderName}
                    </p>
                  </div>
                </div>

                {/* Desktop Floating Corner Plaque */}
                <div className="hidden sm:block sm:absolute sm:-bottom-6 sm:-right-6 rounded-2xl border border-[#D4AF37]/45 bg-[#12100E]/95 p-5 backdrop-blur-md shadow-2xl max-w-xs">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37]">
                    {SITE_CONFIG.brand.founderTitle}
                  </p>
                  <p className="mt-1 text-xl font-semibold text-white">
                    {SITE_CONFIG.brand.founderName}
                  </p>
                  <div className="mt-2 h-0.5 w-12 bg-gradient-to-r from-[#C8102E] to-[#D4AF37]" />
                  <p className="mt-2 text-xs text-white/65 leading-relaxed">
                    Elevating East African hospitality through culinary artistry, fire, and heart.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Story Copy */}
            <Reveal delay={100} className="lg:col-span-6 space-y-4 sm:space-y-6">
              <SectionHeading
                align="left"
                eyebrow="Our Culinary House"
                title="Where Fine Dining Meets"
                highlight="Unforgettable Flame"
              />
              <p className="text-sm sm:text-lg leading-relaxed text-white/75">
                Born in Nairobi with an obsession for bold flavour and effortless elegance,{' '}
                <strong className="text-white">
                  Dynamite Signature Catering &amp; Culinary Experiences
                </strong>{' '}
                transforms weddings, executive galas, private dinners, and hotel kitchens into
                unforgettable sensory milestones.
              </p>
              <p className="hidden sm:block text-sm sm:text-base leading-relaxed text-white/65">
                Whether orchestrating a 400-guest garden wedding in Karen, sizzling prime cuts live
                under the Naivasha stars, plating an intimate private dinner in Muthaiga, or
                consulting for East Africa&rsquo;s leading hotels, Chef Daniel Evans brings
                unwavering discipline and warmth to every plate.
              </p>

              {/* Side-by-side compact Promise & Ethos cards even on phones */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-1">
                <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-[#141210] p-3.5 sm:p-4">
                  <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                    Our Promise
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-white/80 leading-snug">
                    Fresh Kenyan produce finished with five-star technique.
                  </p>
                </div>
                <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-[#141210] p-3.5 sm:p-4">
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
                  className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-medium"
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SERVICES PREVIEW — LUXURY HORIZONTAL SWIPE CAROUSEL ON MOBILE
         ===================================================================== */}
      <section className="relative py-12 sm:py-20 lg:py-24 bg-[#0A0A0A]">
        <div className="gold-hairline mb-10 sm:mb-20" />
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

          {/* Horizontal Snap Carousel on Mobile -> 2/4-col Grid on Tablet/Desktop */}
          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3.5 pb-2 md:mt-14 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {featuredServices.map((service) => (
              <article
                key={service.id}
                className="group w-[76vw] max-w-[295px] shrink-0 snap-center md:w-auto md:max-w-none flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141210] transition duration-500 hover:-translate-y-1 hover:border-[#D4AF37]/50 hover:shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
              >
                <div className="relative h-36 sm:h-52 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/25 to-transparent" />
                  <span className="absolute left-3 top-3 sm:left-4 sm:top-4 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/80 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-medium tracking-wider text-[#F3DA82] backdrop-blur-md">
                    {service.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 sm:mt-2.5 flex-1 text-xs sm:text-sm leading-relaxed text-white/65 line-clamp-2 sm:line-clamp-none">
                    {service.description}
                  </p>

                  <div className="mt-3.5 sm:mt-5 border-t border-white/10 pt-3 sm:pt-4 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-white/45">
                        From
                      </p>
                      <p className="text-base sm:text-lg font-bold text-[#F3DA82]">
                        {formatKES(service.startingPrice)}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-white/50">
                        {service.unitLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookService(service.id)}
                      className="btn-outline-gold rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold shrink-0"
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
            <div className="mt-5 sm:mt-8 rounded-2xl sm:rounded-3xl border border-[#D4AF37]/25 bg-[#12100E] p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
              <div>
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#D4AF37]">
                  Custom Event Hosting, Production &amp; Advisory
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {SITE_CONFIG.services.slice(4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleBookService(svc.id)}
                      className={`rounded-xl sm:rounded-full border px-3 py-2 sm:px-3.5 sm:py-1.5 text-left sm:text-center text-[11px] sm:text-xs transition ${
                        svc.id === 'custom-event-hosting'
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
                className="btn-gold w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 sm:px-7 sm:py-3.5 text-xs sm:text-sm"
              >
                <span>Explore All Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          4. WHY CHOOSE US — COMPACT 2x2 IVORY LUXURY TILES ON MOBILE
         ===================================================================== */}
      <section className="relative py-12 sm:py-20 lg:py-24 bg-[#FAF7F2] text-[#0A0A0A]">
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

          <div className="mt-8 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 60}>
                  <div className="group h-full rounded-2xl sm:rounded-3xl border border-neutral-200 bg-white p-4 sm:p-7 shadow-[0_10px_30px_rgba(10,10,10,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]">
                    <div className="flex h-10 w-10 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-[#0A0A0A] text-[#D4AF37] shadow-md transition group-hover:bg-gradient-to-br group-hover:from-[#D4AF37] group-hover:to-[#A67C1E] group-hover:text-[#0A0A0A]">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <h3 className="mt-3.5 sm:mt-6 text-sm sm:text-xl font-semibold text-[#0A0A0A] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-3 text-xs sm:text-sm leading-relaxed text-neutral-600">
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
          5. FEATURED GALLERY — COMPACT 2-COLUMN EDITORIAL MOSAIC ON MOBILE
         ===================================================================== */}
      <section className="relative py-12 sm:py-20 lg:py-24 bg-[#0A0A0A]">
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
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-medium shrink-0 self-start md:self-auto"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-7 sm:mt-12 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
            {featuredGallery.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 45}>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative block w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141210] text-left focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-36 sm:h-64 lg:h-72 w-full object-cover transition duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-85 transition group-hover:opacity-95" />
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
                    <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-2 py-0.5 sm:px-2.5 text-[9px] sm:text-[10px] uppercase tracking-wider sm:tracking-widest text-[#F3DA82]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 sm:mt-2 text-xs sm:text-lg font-semibold text-white group-hover:text-[#F3DA82] transition line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="hidden sm:block text-xs text-white/65 mt-0.5">{item.location}</p>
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
      <section className="relative overflow-hidden py-12 sm:py-20 lg:py-24 bg-[#0A0A0A]">
        <div className="absolute inset-0">
          <img
            src={SITE_CONFIG.images.about.ctaBanner}
            alt="Luxury candlelit dining hall setup"
            loading="lazy"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 to-[#0A0A0A]/90" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="rounded-3xl sm:rounded-[2rem] border border-[#D4AF37]/45 bg-[#12100E]/88 p-6 sm:p-14 text-center backdrop-blur-md shadow-[0_25px_80px_rgba(0,0,0,0.8)]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C8102E]/45 bg-[#C8102E]/15 px-3.5 py-1 sm:px-4 sm:py-1.5 text-[10px] sm:text-xs font-semibold tracking-[0.18em] sm:tracking-[0.22em] text-rose-200 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>2026 &amp; 2027 Dates Open</span>
              </div>

              <h2 className="mt-4 sm:mt-6 text-2xl sm:text-5xl font-semibold text-white leading-tight">
                Ready to Ignite Your{' '}
                <span className="text-gold-gradient italic">Next Event?</span>
              </h2>
              <p className="mx-auto mt-3 sm:mt-4 max-w-2xl text-sm sm:text-lg text-white/75">
                Lock in your event date online with live KES pricing, 50% deposit or full payment
                via M-Pesa, PayPal, or Bank Transfer.
              </p>

              <div className="mt-6 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <Link
                  to="/booking"
                  className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Book Your Experience</span>
                </Link>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-medium"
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
