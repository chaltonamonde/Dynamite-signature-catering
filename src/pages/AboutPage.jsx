import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Compass,
  Flame,
  HeartHandshake,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import PageHeroBanner from '../components/PageHeroBanner';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import FounderCrestCard from '../components/FounderCrestCard';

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
  const [bioExpanded, setBioExpanded] = useState(false);
  const [openMobileVm, setOpenMobileVm] = useState('vision');
  const [openPillarIdx, setOpenPillarIdx] = useState(0);

  return (
    <div className="bg-bg text-ink">
      {/* Option-A Architectural Page Hero */}
      <PageHeroBanner
        breadcrumbLabel="About The House"
        eyebrow="Our Story & Heritage"
        title="Crafting East Africa’s Most"
        highlight="Memorable Tables"
        subtitle={`${brand.fullName} was founded in ${brand.location} on a bold conviction: great food should ignite warmth, conversation, and lasting memories.`}
        badges={['Founded in Nairobi', 'Executive Brigade', 'HACCP & Five-Star Standards']}
        actions={
          <>
            <Link
              to="/booking"
              className="btn-gold min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm"
            >
              <span>Plan Your Event</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/services"
              className="btn-outline-gold min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium"
            >
              <span>Explore Services</span>
            </Link>
          </>
        }
        aside={
          <div className="rounded-2xl border border-gold/35 bg-card p-5 sm:p-6 shadow-[0_16px_38px_-18px_rgba(42,33,24,0.16)] space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                The Culinary House
              </span>
              <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                Est. Nairobi
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="font-display text-lg sm:text-xl font-bold text-goldtext">100%</p>
                <p className="mt-0.5 text-[11px] font-medium text-muted">Bespoke Menus</p>
              </div>
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="font-display text-lg sm:text-xl font-bold text-goldtext">5-Star</p>
                <p className="mt-0.5 text-[11px] font-medium text-muted">Steward Service</p>
              </div>
              <div className="rounded-xl border border-line bg-bg p-3">
                <p className="font-display text-lg sm:text-xl font-bold text-goldtext">EA</p>
                <p className="mt-0.5 text-[11px] font-medium text-muted">Regional Reach</p>
              </div>
            </div>

            <p className="text-xs text-muted leading-relaxed border-t border-line pt-3">
              Directed personally by <strong className="text-ink">{brand.founderName}</strong> across flagship weddings, diplomatic galas, live flame tables, and hospitality turnarounds.
            </p>
          </div>
        }
      />

      {/* Chef Daniel Evans Feature */}
      <section className="py-6 sm:py-16 bg-card border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
            <Reveal className="lg:col-span-5">
              <div className="relative">
                <FounderCrestCard variant="about" loading="eager" />
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-7 space-y-3 sm:space-y-5">
              <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-goldtext uppercase">
                <span className="h-px w-6 sm:w-8 bg-gold" />
                Meet The Founder
              </span>
              <h2 className="text-[22px] sm:text-3xl font-semibold text-ink leading-tight">
                {brand.founderName} — Culinary Visionary &amp; Hospitality Leader
              </h2>
              <div>
                <p
                  className={`text-sm sm:text-base leading-relaxed text-muted ${
                    bioExpanded ? '' : 'line-clamp-2 sm:line-clamp-none'
                  }`}
                >
                  With years of executive kitchen leadership across fine-dining establishments,
                  luxury events, and large-scale culinary operations,{' '}
                  <strong className="text-ink">{brand.founderName}</strong> established Dynamite
                  Signature Catering &amp; Culinary Experiences to bridge world-class gastronomy with
                  the vibrant spirit of Kenyan hospitality.
                </p>
                <button
                  type="button"
                  onClick={() => setBioExpanded((v) => !v)}
                  className="mt-1 sm:hidden min-h-[36px] text-xs font-semibold text-goldtext"
                >
                  {bioExpanded ? 'Show less' : 'Read more'}
                </button>
              </div>
              <p className="hidden sm:block text-sm leading-relaxed text-muted">
                Known for his mastery of open-fire roasting, precision plating, disciplined kitchen
                management, and menu profitability engineering, Chef Daniel personally oversees
                flagship weddings, executive corporate events, private chef evenings, and hotel
                turnarounds across Nairobi and the broader East African region.
              </p>

              <blockquote
                className="rounded-xl border-l-4 border-gold bg-bg p-3 sm:p-5 italic text-sm sm:text-base text-ink leading-relaxed"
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
                    className="flex items-start gap-2 text-xs sm:text-sm text-ink"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-goldtext" />
                    <span className="leading-snug">{point}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="relative py-6 sm:py-16 lg:py-20 bg-bg border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Purpose & Direction"
              title="Our Vision &"
              highlight="Mission"
              subtitle="The principles guiding every dish we plate, every team we train, and every celebration we serve."
            />
          </Reveal>

          <div className="mt-5 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
            <Reveal delay={50}>
              <div className="h-full rounded-2xl border border-line bg-card p-3.5 sm:p-7 shadow-[0_12px_30px_-20px_rgba(42,33,24,0.14)]">
                <button
                  type="button"
                  onClick={() => setOpenMobileVm((v) => (v === 'vision' ? '' : 'vision'))}
                  aria-expanded={openMobileVm === 'vision'}
                  className="flex w-full items-center justify-between gap-3 sm:pointer-events-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                      <Compass className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-goldtext uppercase">
                      Our Vision
                    </p>
                  </div>
                  <span className="hidden sm:inline font-mono text-xs font-semibold text-muted">01</span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted sm:hidden transition-transform ${
                      openMobileVm === 'vision' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <p
                  className={`mt-3 sm:mt-5 text-sm sm:text-xl leading-relaxed text-ink font-medium border-l-2 border-gold/60 pl-4 ${
                    openMobileVm === 'vision' ? 'block' : 'hidden sm:block'
                  }`}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  &ldquo;{brand.vision}&rdquo;
                </p>
              </div>
            </Reveal>

            <Reveal delay={110}>
              <div className="h-full rounded-2xl border border-line bg-card p-3.5 sm:p-7 shadow-[0_12px_30px_-20px_rgba(42,33,24,0.14)]">
                <button
                  type="button"
                  onClick={() => setOpenMobileVm((v) => (v === 'mission' ? '' : 'mission'))}
                  aria-expanded={openMobileVm === 'mission'}
                  className="flex w-full items-center justify-between gap-3 sm:pointer-events-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                      <Target className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-goldtext uppercase">
                      Our Mission
                    </p>
                  </div>
                  <span className="hidden sm:inline font-mono text-xs font-semibold text-muted">02</span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted sm:hidden transition-transform ${
                      openMobileVm === 'mission' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <p
                  className={`mt-3 sm:mt-5 text-sm sm:text-xl leading-relaxed text-ink font-medium border-l-2 border-gold/60 pl-4 ${
                    openMobileVm === 'mission' ? 'block' : 'hidden sm:block'
                  }`}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  &ldquo;{brand.mission}&rdquo;
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Culinary Pillars */}
      <section className="py-6 sm:py-16 lg:py-20 bg-card border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Craft & Discipline"
              title="Built On Four"
              highlight="Uncompromising Pillars"
            />
          </Reveal>

          <div className="mt-5 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isOpen = openPillarIdx === idx;
              return (
                <Reveal key={pillar.title} delay={idx * 55}>
                  <div className="h-full rounded-2xl border border-line bg-bg p-3.5 sm:p-6 transition hover:border-gold">
                    <button
                      type="button"
                      onClick={() => setOpenPillarIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-2.5 sm:block text-left sm:pointer-events-none"
                    >
                      <div className="flex items-center gap-2.5 sm:block">
                        <div className="sm:flex sm:items-start sm:justify-between">
                          <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-gold">
                            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                          </div>
                          <span className="hidden sm:inline font-mono text-xs font-semibold text-goldtext/70">
                            0{idx + 1}
                          </span>
                        </div>
                        <h3 className="sm:mt-4 text-sm sm:text-lg font-semibold text-ink leading-snug">
                          <span className="sm:hidden">{pillar.title}</span>
                          <span className="hidden sm:inline">{pillar.fullTitle}</span>
                        </h3>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-muted sm:hidden transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <p
                      className={`mt-2 text-xs sm:text-[13px] leading-relaxed text-muted ${
                        isOpen ? 'block' : 'hidden sm:block'
                      }`}
                    >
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

      {/* Behind the Kitchen Action Strip & CTA */}
      <section className="py-8 sm:py-16 lg:py-20 bg-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-6 sm:mb-10">
            <Reveal>
              <div className="group overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-card transition hover:border-gold">
                <div className="overflow-hidden">
                  <SafeImage
                    src={images.about.kitchenAction}
                    alt="Spiced braised meat chafing spread by Dynamite Signature"
                    loading="lazy"
                    className="h-[115px] sm:h-72 lg:h-80 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="hidden sm:flex items-center justify-between border-t border-line px-5 py-3 text-xs">
                  <span className="font-semibold text-ink">Signature Banquet Chafing Spreads</span>
                  <span className="text-goldtext font-medium">Full Service Setup</span>
                </div>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="group overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-card transition hover:border-gold">
                <div className="overflow-hidden">
                  <SafeImage
                    src={images.about.platingDetail}
                    alt="Precision chef plating for luxury dining"
                    loading="lazy"
                    className="h-[115px] sm:h-72 lg:h-80 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="hidden sm:flex items-center justify-between border-t border-line px-5 py-3 text-xs">
                  <span className="font-semibold text-ink">Executive Brigade Plating Precision</span>
                  <span className="text-goldtext font-medium">Nairobi Kitchen</span>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="text-center">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base"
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
