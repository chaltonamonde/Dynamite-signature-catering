import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  ChevronDown,
  FileSpreadsheet,
  Flame,
  Sparkles,
} from 'lucide-react';
import { SITE_CONFIG, formatKES } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import { useCatalog } from '../context/catalogHelpers';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import SampleMenusSection from '../components/SampleMenusSection';

const FILTER_GROUPS = [
  {
    id: 'all',
    label: 'All Services',
    shortLabel: 'All',
  },
  {
    id: 'events',
    label: 'Catering & Custom Events',
    shortLabel: 'Events & Hosting',
    categories: ['Catering', 'Events', 'Custom Events', 'Production'],
  },
  {
    id: 'fire',
    label: 'Live BBQ & Private Chef',
    shortLabel: 'BBQ & Chef',
    categories: ['Live Fire', 'Bespoke Dining'],
  },
  {
    id: 'advisory',
    label: 'Consultancy, Costing & Training',
    shortLabel: 'Advisory',
    categories: ['Advisory'],
  },
];

export default function ServicesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightedServiceId = searchParams.get('service') || '';
  const { preselectService } = useBooking();
  const { services: liveServices } = useCatalog();
  const [activeGroup, setActiveGroup] = useState('all');
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    if (!highlightedServiceId) return;
    const target = document.getElementById(`service-${highlightedServiceId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedServiceId]);

  const filteredServices =
    activeGroup === 'all'
      ? liveServices
      : liveServices.filter((svc) => {
        const group = FILTER_GROUPS.find((g) => g.id === activeGroup);
        return group?.categories?.includes(svc.category);
      });

  const handleBookThisService = (serviceId) => {
    preselectService(serviceId);
    navigate('/booking');
  };

  const toggleHighlights = (serviceId) => {
    setExpandedCards((prev) => ({ ...prev, [serviceId]: !prev[serviceId] }));
  };

  return (
    <div className="bg-[#0A0A0A] pt-20 sm:pt-24 text-white">
      {/* Header & Filter Pills */}
      <section className="relative py-10 sm:py-12">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64 opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(212,175,55,0.35), rgba(200,16,46,0.18), transparent 72%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              as="h1"
              eyebrow="Bespoke Culinary Portfolio"
              title="Our Signature"
              highlight="Catering, Hosting & Advisory"
              subtitle="Book weddings, corporate events, live BBQ, private chefs, consultancy—or host any custom celebration tailored completely to your own needs."
            />
          </Reveal>

          {/* Single-Line Scroll Bar on Mobile -> Centered Pills on sm+ */}
          <div className="mt-7 sm:mt-8 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-2.5">
            {FILTER_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveGroup(group.id)}
                className={`shrink-0 rounded-full px-4 py-2 sm:px-5 sm:py-2 text-xs sm:text-sm font-medium transition ${activeGroup === group.id
                    ? 'bg-gold-gradient text-[#0A0A0A] font-semibold shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                    : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                  }`}
              >
                <span className="sm:hidden">{group.shortLabel}</span>
                <span className="hidden sm:inline">{group.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Symmetrical 3x3 Luxury Card Grid on Laptop (Mobile Compact Layout Untouched) */}
      <section className="pb-14 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredServices.map((service, idx) => {
              const isExpanded = Boolean(expandedCards[service.id]);
              return (
                <Reveal key={service.id} delay={(idx % 3) * 55}>
                  <article
                    id={`service-${service.id}`}
                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-[#141210] shadow-[0_16px_44px_rgba(0,0,0,0.55)] transition duration-500 hover:-translate-y-1 hover:border-[#D4AF37]/50 ${highlightedServiceId === service.id
                        ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/60'
                        : 'border-white/10'
                      }`}
                  >
                    {/* DESKTOP / TABLET TAILORED HEADER IMAGE (md+) */}
                    <div className="hidden md:block relative h-44 overflow-hidden">
                      <SafeImage
                        src={service.image}
                        alt={service.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/30 to-transparent" />

                      <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#F3DA82] backdrop-blur-md">
                          {service.category}
                        </span>
                        {service.quoteEligible && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#C8102E]/50 bg-[#C8102E]/85 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                            <FileSpreadsheet className="h-3 w-3" />
                            Quote / Pay
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 right-3.5 rounded-xl border border-[#D4AF37]/45 bg-[#0A0A0A]/90 px-3 py-1.5 text-right backdrop-blur-md">
                        <p className="text-sm font-bold text-[#F3DA82] leading-tight">
                          from {formatKES(service.startingPrice)}
                        </p>
                        <p className="text-[10px] text-white/60">{service.unitLabel}</p>
                      </div>
                    </div>

                    {/* BODY */}
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      {/* MOBILE COMPACT HORIZONTAL CARD HEADER (Untouched) */}
                      <div className="flex md:hidden items-start gap-3.5">
                        <div className="h-22 w-22 shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/30 bg-[#0A0A0A]">
                          <SafeImage
                            src={service.image}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#F3DA82]">
                              {service.category}
                            </span>
                            {service.quoteEligible && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#C8102E]/25 border border-[#C8102E]/45 px-2 py-0.5 text-[10px] font-medium text-rose-200">
                                Quote / Pay
                              </span>
                            )}
                          </div>
                          <h2 className="mt-1.5 text-lg font-semibold text-white leading-snug">
                            {service.name}
                          </h2>
                          <p className="mt-1 text-sm font-bold text-[#F3DA82]">
                            from {formatKES(service.startingPrice)}{' '}
                            <span className="text-[11px] font-normal text-white/55">
                              {service.unitLabel}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* DESKTOP TITLE & TAGLINE */}
                      <div className="hidden md:block">
                        <h2 className="text-lg xl:text-xl font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug">
                          {service.name}
                        </h2>
                        <p className="mt-1 text-xs italic text-[#D4AF37] line-clamp-1">
                          {service.tagline}
                        </p>
                      </div>

                      {/* Description (2-line concise on mobile & 3-line balanced on laptop) */}
                      <p
                        className={`mt-3 text-xs sm:text-[13px] leading-relaxed text-white/70 ${isExpanded ? '' : 'line-clamp-2 md:line-clamp-2'
                          }`}
                      >
                        {service.description}
                      </p>

                      {/* Mobile collapsible "What's included" trigger */}
                      {(service.highlights || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleHighlights(service.id)}
                          aria-expanded={isExpanded}
                          className="mt-2.5 inline-flex md:hidden items-center gap-1.5 text-xs font-medium text-[#D4AF37] self-start"
                        >
                          <span>
                            {isExpanded
                              ? 'Hide details'
                              : `What’s included (${(service.highlights || []).length})`}
                          </span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''
                              }`}
                          />
                        </button>
                      )}

                      {/* Highlights List */}
                      <ul
                        className={`mt-3 space-y-1.5 flex-1 ${isExpanded ? 'block' : 'hidden md:block'
                          }`}
                      >
                        {(service.highlights || []).map((item, hIdx) => (
                          <li
                            key={`${service.id}-hl-${hIdx}`}
                            className="flex items-start gap-2 text-xs text-white/80 leading-snug"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Footer Action */}
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                        <div className="hidden xl:block text-[11px] text-white/50">
                          {service.pricingModel === 'per_guest'
                            ? `Min. ${service.minGuests} guests`
                            : 'Custom scope'}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBookThisService(service.id)}
                          className="btn-gold w-full xl:w-auto inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-[13px]"
                        >
                          <CalendarCheck2 className="h-3.5 w-3.5" />
                          <span>Book This Service</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 4-Tab Sample Menus Showcase */}
      <SampleMenusSection />

      {/* Curated Add-Ons: Swipe on Mobile -> Single 5-Column Row on Laptop */}
      <section className="border-t border-[#D4AF37]/20 bg-[#110F0D] py-12 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Upgrades"
              title="Optional Culinary"
              highlight="Enhancements & Stations"
              subtitle="Add live flame carving, fine gold-rimmed tableware, uniformed stewards, or craft cocktail bars inside Step 2 of the booking wizard."
            />
          </Reveal>

          {/* Mobile swipe cue */}
          <div className="mt-6 mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]/85 md:hidden">
            <span>5 Optional Add-Ons</span>
            <span className="inline-flex items-center gap-1 text-[#F3DA82]">
              Swipe <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3 pb-2 md:mt-9 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-5 md:gap-3.5">
            {SITE_CONFIG.extras.map((extra) => (
              <div
                key={extra.id}
                className="w-[74vw] max-w-[280px] shrink-0 snap-center md:w-auto md:max-w-none rounded-2xl border border-white/10 bg-[#161412] p-4 hover:border-[#D4AF37]/40 transition flex flex-col"
              >
                <div className="flex items-start justify-between gap-2">
                  <Sparkles className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F3DA82]">
                    +{formatKES(extra.price)}
                    {extra.pricingModel === 'per_guest' ? '/g' : ''}
                  </span>
                </div>
                <h3 className="mt-3 text-sm sm:text-[15px] font-semibold text-white leading-snug">
                  {extra.name}
                </h3>
                <p className="mt-1.5 text-xs text-white/65 leading-relaxed line-clamp-3">
                  {extra.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-10 text-center">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs sm:text-sm"
            >
              <Flame className="h-4 w-4 shrink-0" />
              <span>Combine Services in One Booking</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
