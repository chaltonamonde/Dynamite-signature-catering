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
    title: 'Chef-Led Culinary Mastery',
    description:
      'Every menu is personally authored and overseen by Chef Daniel Evans and a disciplined brigade trained in five-star hospitality.',
  },
  {
    icon: Flame,
    title: 'Live-Fire Theatre & Freshness',
    description:
      'From open-flame prime cuts and gourmet nyama choma to coastal seafood infusions, we cook with bold aroma and peak Kenyan produce.',
  },
  {
    icon: Award,
    title: 'White-Glove Execution',
    description:
      'Punctual setup, gleaming gold-trimmed presentation, uniformed stewards, and calm event flow from first canapé to final espresso.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent KES Pricing',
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
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-24 pb-16">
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
                'linear-gradient(180deg, rgba(10,10,10,0.78) 0%, rgba(10,10,10,0.58) 45%, rgba(10,10,10,0.92) 95%, #0A0A0A 100%)',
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
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/70 px-5 py-2 backdrop-blur-md">
            <Flame className="h-3.5 w-3.5 text-[#C8102E]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] text-[#F3DA82] uppercase">
              Nairobi&rsquo;s Premier Luxury Culinary House
            </span>
          </div>

          <h1 className="mt-7 text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.07] tracking-tight text-white">
            Exceptional Food.{' '}
            <span className="block sm:inline text-gold-gradient italic">
              Explosive Experiences.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg lg:text-xl leading-relaxed text-white/80 font-light">
            Bespoke wedding banquets, executive corporate dining, live-fire BBQ theatre, private
            chef tables, and hospitality consultancy crafted by{' '}
            <span className="text-[#F3DA82] font-medium">{SITE_CONFIG.brand.founderName}</span> in
            Nairobi, Kenya.
          </p>

          {/* Primary Gold CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm sm:text-base"
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>Book Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/services"
              className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm sm:text-base font-medium"
            >
              <UtensilsCrossed className="h-4 w-4 text-[#D4AF37]" />
              <span>View Services</span>
            </Link>
          </div>

          {/* Luxury Trust Strip */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 border-t border-[#D4AF37]/25 pt-8 max-w-4xl mx-auto">
            {[
              { stat: '500+', label: 'Events Catered' },
              { stat: '8', label: 'Culinary Services' },
              { stat: '50% / 100%', label: 'Flexible Payment' },
              { stat: 'East Africa', label: 'Nairobi & Beyond' },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <p
                  className="text-xl sm:text-2xl font-semibold text-gold-gradient"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.stat}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs uppercase tracking-[0.2em] text-white/60">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SHORT ABOUT — CHEF DANIEL EVANS & CULINARY PHILOSOPHY
         ===================================================================== */}
      <section className="relative py-24 bg-[#0D0B0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Editorial Stacked Photography */}
            <Reveal className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/30 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                  <img
                    src={SITE_CONFIG.images.about.chefPortrait}
                    alt={`${SITE_CONFIG.brand.founderName} — ${SITE_CONFIG.brand.founderTitle}`}
                    loading="lazy"
                    className="h-[460px] sm:h-[520px] w-full object-cover object-top transition duration-700 hover:scale-105"
                  />
                </div>
                {/* Gold Corner Accent Badge */}
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-6 rounded-2xl border border-[#D4AF37]/45 bg-[#12100E]/95 p-5 backdrop-blur-md shadow-2xl max-w-xs">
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
            <Reveal delay={120} className="lg:col-span-6 space-y-6">
              <SectionHeading
                align="left"
                eyebrow="Our Culinary House"
                title="Where Fine Dining Meets"
                highlight="Unforgettable Flame"
              />
              <p className="text-base sm:text-lg leading-relaxed text-white/75">
                Born in Nairobi with an obsession for bold flavour and effortless elegance,{' '}
                <strong className="text-white">
                  Dynamite Signature Catering &amp; Culinary Experiences
                </strong>{' '}
                transforms gatherings into sensory milestones.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-white/65">
                Whether orchestrating a 400-guest garden wedding in Karen, sizzling prime cuts live
                under the Naivasha stars, plating an intimate private dinner in Muthaiga, or
                consulting for East Africa&rsquo;s leading hotels, Chef Daniel Evans brings
                unwavering discipline and warmth to every plate.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl border border-white/10 bg-[#141210] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">Our Promise</p>
                  <p className="mt-1.5 text-sm text-white/80">
                    Fresh, locally sourced Kenyan ingredients finished with world-class technique.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#141210] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#C8102E]">Our Ethos</p>
                  <p className="mt-1.5 text-sm italic text-[#F3DA82]" style={{ fontFamily: 'var(--font-display)' }}>
                    &ldquo;{SITE_CONFIG.brand.footerSignOff}&rdquo;
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/about"
                  className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                >
                  <span>Read Our Full Story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#F3DA82] hover:text-white transition"
                >
                  <span>Book a Tasting / Event</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SERVICES PREVIEW CARDS
         ===================================================================== */}
      <section className="relative py-24 bg-[#0A0A0A]">
        <div className="gold-hairline mb-20" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Offerings"
              title="Eight Disciplines of"
              highlight="Culinary Excellence"
              subtitle="From opulent wedding receptions and open-fire BBQ stations to executive meal production and strategic hospitality consultancy."
            />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredServices.map((service, idx) => (
              <Reveal key={service.id} delay={idx * 70}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141210] transition duration-500 hover:-translate-y-1.5 hover:border-[#D4AF37]/50 hover:shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/25 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/80 px-3 py-1 text-[11px] font-medium tracking-wider text-[#F3DA82] backdrop-blur-md">
                      {service.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-semibold text-white group-hover:text-[#F3DA82] transition">
                      {service.name}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/65">
                      {service.description}
                    </p>

                    <div className="mt-5 border-t border-white/10 pt-4 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-white/45">From</p>
                        <p className="text-lg font-bold text-[#F3DA82]">
                          {formatKES(service.startingPrice)}
                        </p>
                        <p className="text-[11px] text-white/50">{service.unitLabel}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBookService(service.id)}
                        className="btn-outline-gold rounded-full px-4 py-2 text-xs font-semibold"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Compact strip of the remaining 4 services + View All button */}
          <Reveal delay={140}>
            <div className="mt-8 rounded-3xl border border-[#D4AF37]/25 bg-[#12100E] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                  Also Available — Production &amp; Hospitality Advisory
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SITE_CONFIG.services.slice(4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleBookService(svc.id)}
                      className="rounded-full border border-white/15 bg-[#0A0A0A] px-3.5 py-1.5 text-xs text-white/80 transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
                    >
                      {svc.name} &bull;{' '}
                      <span className="text-[#D4AF37]">from {formatKES(svc.startingPrice)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <Link
                to="/services"
                className="btn-gold shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm"
              >
                <span>Explore All 8 Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================================
          4. WHY CHOOSE US — 4 LUXURY ICON PILLARS (WARM IVORY BREATHING BAND)
         ===================================================================== */}
      <section className="relative py-24 bg-[#FAF7F2] text-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              light
              eyebrow="The Dynamite Standard"
              title="Why Discerning Hosts"
              highlight="Choose Us"
              subtitle="Luxury hospitality is measured in details you taste, see, and feel long after the final toast."
            />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 80}>
                  <div className="group h-full rounded-3xl border border-neutral-200 bg-white p-7 shadow-[0_14px_40px_rgba(10,10,10,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A0A0A] text-[#D4AF37] shadow-md transition group-hover:bg-gradient-to-br group-hover:from-[#D4AF37] group-hover:to-[#A67C1E] group-hover:text-[#0A0A0A]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-[#0A0A0A]">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. FEATURED GALLERY PREVIEW (CLICKABLE TO LIGHTBOX)
         ===================================================================== */}
      <section className="relative py-24 bg-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <Reveal>
              <SectionHeading
                align="left"
                eyebrow="Visual Feast"
                title="Moments From"
                highlight="Our Tables & Flames"
                subtitle="A glimpse into our weddings, corporate galas, live BBQ firepits, and private dining tables across Nairobi."
              />
            </Reveal>
            <Reveal delay={100}>
              <Link
                to="/gallery"
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium shrink-0"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredGallery.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 60}>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-[#141210] text-left focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-72 w-full object-cover transition duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-85 transition group-hover:opacity-95" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/75 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-[#F3DA82]">
                      {item.category}
                    </span>
                    <h3 className="mt-2 text-lg font-semibold text-white group-hover:text-[#F3DA82] transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-white/65">{item.location}</p>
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
      <section className="relative overflow-hidden py-24 bg-[#0A0A0A]">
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
            <div className="rounded-[2rem] border border-[#D4AF37]/45 bg-[#12100E]/85 p-8 sm:p-14 text-center backdrop-blur-md shadow-[0_25px_80px_rgba(0,0,0,0.8)]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C8102E]/45 bg-[#C8102E]/15 px-4 py-1.5 text-xs font-semibold tracking-[0.22em] text-rose-200 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>2026 &amp; 2027 Dates Open</span>
              </div>

              <h2 className="mt-6 text-3xl sm:text-5xl font-semibold text-white leading-tight">
                Ready to Ignite Your{' '}
                <span className="text-gold-gradient italic">Next Event?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-white/75">
                Lock in your event date online with instant KES pricing, 50% deposit or full
                payment via M-Pesa, PayPal, or Bank Transfer — or speak directly with Chef Daniel
                Evans today.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/booking"
                  className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Book Your Experience</span>
                </Link>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm sm:text-base font-medium"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  <span>WhatsApp {SITE_CONFIG.brand.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
