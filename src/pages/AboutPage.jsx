import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  HeartHandshake,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';

const PILLARS = [
  {
    icon: Flame,
    title: 'Culinary Craft',
    fullTitle: 'Signature Culinary Craft',
    shortDesc: 'Scratch marinades & bold Kenyan-international fusion.',
    description:
      'Every marinade, reduction, and spice blend is created from scratch in our Nairobi kitchen—pairing East African heritage with refined international technique.',
  },
  {
    icon: ShieldCheck,
    title: 'HACCP Hygiene',
    fullTitle: 'HACCP Hygiene & Precision',
    shortDesc: 'Cold-chain transport, allergen care & verified service.',
    description:
      'Strict cold-chain transport, immaculate culinary hygiene, allergen segregation, and temperature-verified buffet & plated delivery.',
  },
  {
    icon: HeartHandshake,
    title: 'Warm Hospitality',
    fullTitle: 'Warm Kenyan Hospitality',
    shortDesc: 'Uniformed stewards anticipating every guest need.',
    description:
      'Our front-of-house stewards anticipate every guest need with grace, turning high-pressure events into relaxed, joyful celebrations.',
  },
  {
    icon: Award,
    title: 'Industry Advisory',
    fullTitle: 'Advisory & Industry Leadership',
    shortDesc: 'Kitchen systems, menu costing & chef mentorship.',
    description:
      'Beyond catering, we elevate hotels, lodges, and restaurants across East Africa through kitchen systems, recipe costing, and chef mentorship.',
  },
];

export default function AboutPage() {
  const { brand, images } = SITE_CONFIG;

  return (
    <div className="bg-[#0A0A0A] pt-20 sm:pt-28 text-white">
      {/* Page Hero */}
      <section className="relative overflow-hidden py-10 sm:py-20">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(212,175,55,0.35), rgba(200,16,46,0.16), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Our Story & Heritage"
              title="Crafting East Africa’s Most"
              highlight="Memorable Tables"
              subtitle={`${brand.fullName} was founded in ${brand.location} on a bold conviction: great food should ignite warmth, conversation, and lasting memories.`}
            />
          </Reveal>
        </div>
      </section>

      {/* Chef Daniel Evans Feature — Compact Mobile Spotlight */}
      <section className="pb-12 sm:py-12 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-12 items-center">
            <Reveal className="lg:col-span-5">
              <div className="relative">
                {/* Outer gold frame only on sm+ so it never bleeds past mobile edges */}
                <div className="hidden sm:block absolute -inset-3 rounded-[2rem] border border-[#D4AF37]/30 pointer-events-none" />
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/45 bg-[#141210] shadow-2xl">
                  <img
                    src={images.about.chefPortrait}
                    alt={`${brand.founderName}, ${brand.founderTitle}`}
                    className="h-[260px] sm:h-[460px] lg:h-[520px] w-full object-cover object-top"
                  />
                  {/* Mobile overlaid founder plaque inside image frame */}
                  <div className="sm:hidden absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/25 to-transparent" />
                  <div className="sm:hidden absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-[#D4AF37]/40 bg-[#0A0A0A]/85 px-4 py-2.5 backdrop-blur-md">
                    <div>
                      <p className="text-base font-semibold text-[#F3DA82]">{brand.founderName}</p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/65">
                        {brand.founderTitle}
                      </p>
                    </div>
                    <Flame className="h-5 w-5 shrink-0 text-[#C8102E]" />
                  </div>
                </div>

                {/* Desktop nameplate below portrait */}
                <div className="hidden sm:flex mt-4 items-center justify-between rounded-2xl border border-white/10 bg-[#141210] px-5 py-4">
                  <div>
                    <p className="text-lg font-semibold text-[#F3DA82]">{brand.founderName}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                      {brand.founderTitle}
                    </p>
                  </div>
                  <Flame className="h-6 w-6 text-[#C8102E]" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-7 space-y-4 sm:space-y-6">
              <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#D4AF37] uppercase">
                <span className="h-px w-6 sm:w-8 bg-[#D4AF37]" />
                Meet The Founder
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold text-white leading-tight">
                {brand.founderName} — Culinary Visionary &amp; Hospitality Leader
              </h2>
              <p className="text-sm sm:text-lg leading-relaxed text-white/80">
                With years of executive kitchen leadership across fine-dining establishments,
                luxury events, and large-scale culinary operations,{' '}
                <strong className="text-white">{brand.founderName}</strong> established Dynamite
                Signature Catering &amp; Culinary Experiences to bridge world-class gastronomy with
                the vibrant spirit of Kenyan hospitality.
              </p>
              <p className="hidden sm:block text-sm sm:text-base leading-relaxed text-white/65">
                Known for his mastery of open-fire roasting, precision plating, disciplined kitchen
                management, and menu profitability engineering, Chef Daniel personally oversees
                flagship weddings, executive corporate events, private chef evenings, and hotel
                turnarounds across Nairobi and the broader East African region.
              </p>

              <blockquote
                className="rounded-xl sm:rounded-2xl border-l-4 border-[#D4AF37] bg-[#141210] p-4 sm:p-6 italic text-sm sm:text-lg text-[#F3DA82] leading-relaxed"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                &ldquo;When guests take that first bite and pause in delight—that spark is our
                signature. Every sauce, ember, and table setting is built for that exact moment. Eat
                Well. Live Well.&rdquo;
              </blockquote>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                {[
                  'Executive Banquet Brigade',
                  'Menu R&D & Recipe Costing',
                  'Live Flame Grill Theatre',
                  'Consultancy & Chef Training',
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2 text-xs sm:text-sm text-white/80"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#D4AF37]" />
                    <span className="leading-snug">{point}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision & Mission — Slim Refined Plaques (Both Visible Immediately) */}
      <section className="relative py-12 sm:py-20 lg:py-24 bg-[#110F0D] border-y border-[#D4AF37]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Purpose & Direction"
              title="Our Vision &"
              highlight="Mission"
              subtitle="The principles guiding every dish we plate, every team we train, and every celebration we serve."
            />
          </Reveal>

          <div className="mt-7 sm:mt-14 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
            <Reveal delay={50}>
              <div className="h-full rounded-2xl sm:rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#1A1612] to-[#12100E] p-5 sm:p-10 shadow-2xl">
                <div className="flex items-center gap-3 sm:block">
                  <div className="flex h-10 w-10 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#F3DA82]">
                    <Compass className="h-5 w-5 sm:h-7 sm:w-7" />
                  </div>
                  <p className="sm:mt-6 text-xs font-semibold tracking-[0.24em] text-[#D4AF37] uppercase">
                    Our Vision
                  </p>
                </div>
                <p
                  className="mt-3 sm:mt-4 text-lg sm:text-[26px] leading-relaxed text-white font-medium"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  &ldquo;{brand.vision}&rdquo;
                </p>
              </div>
            </Reveal>

            <Reveal delay={110}>
              <div className="h-full rounded-2xl sm:rounded-3xl border border-[#C8102E]/40 bg-gradient-to-b from-[#1B1214] to-[#12100E] p-5 sm:p-10 shadow-2xl">
                <div className="flex items-center gap-3 sm:block">
                  <div className="flex h-10 w-10 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border border-[#C8102E]/45 bg-[#C8102E]/15 text-rose-200">
                    <Target className="h-5 w-5 sm:h-7 sm:w-7" />
                  </div>
                  <p className="sm:mt-6 text-xs font-semibold tracking-[0.24em] text-[#D4AF37] uppercase">
                    Our Mission
                  </p>
                </div>
                <p
                  className="mt-3 sm:mt-4 text-lg sm:text-[26px] leading-relaxed text-white font-medium"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  &ldquo;{brand.mission}&rdquo;
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Culinary Pillars — Compact 2x2 Ivory Grid on Mobile */}
      <section className="py-12 sm:py-20 lg:py-24 bg-[#FAF7F2] text-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              light
              eyebrow="Craft & Discipline"
              title="Built On Four"
              highlight="Uncompromising Pillars"
            />
          </Reveal>

          <div className="mt-8 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delay={idx * 55}>
                  <div className="h-full rounded-2xl sm:rounded-3xl border border-neutral-200 bg-white p-4 sm:p-7 shadow-sm">
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[#0A0A0A] text-[#D4AF37]">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <h3 className="mt-3.5 sm:mt-5 text-sm sm:text-xl font-semibold text-[#0A0A0A] leading-snug">
                      <span className="sm:hidden">{pillar.title}</span>
                      <span className="hidden sm:inline">{pillar.fullTitle}</span>
                    </h3>
                    <p className="mt-1.5 sm:mt-3 text-xs sm:text-sm leading-relaxed text-neutral-600">
                      <span className="sm:hidden">{pillar.shortDesc}</span>
                      <span className="hidden sm:inline">{pillar.description}</span>
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Behind the Kitchen Action Strip (Side-by-Side on Mobile) & Full-Width CTA */}
      <section className="py-12 sm:py-20 bg-[#0A0A0A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-6 mb-8 sm:mb-12">
            <Reveal>
              <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10">
                <img
                  src={images.about.kitchenAction}
                  alt="Live flames in Dynamite Signature kitchen"
                  loading="lazy"
                  className="h-36 sm:h-72 w-full object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10">
                <img
                  src={images.about.platingDetail}
                  alt="Precision chef plating for luxury dining"
                  loading="lazy"
                  className="h-36 sm:h-72 w-full object-cover"
                />
              </div>
            </Reveal>
          </div>

          <div className="text-center">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base"
            >
              <span>Plan Your Event With Chef Daniel</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
