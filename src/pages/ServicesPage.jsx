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
    <div className="bg-bg pt-8 sm:pt-12 text-ink">
      {/* Header & Filter Pills */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              as="h1"
              eyebrow="Bespoke Culinary Portfolio"
              title="Our Signature"
              highlight="Catering, Hosting & Advisory"
              subtitle="Book weddings, corporate events, live BBQ, private chefs, consultancy—or host any custom celebration tailored completely to your own needs."
            />
          </Reveal>

          <div className="mt-8 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-2.5">
            {FILTER_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveGroup(group.id)}
                className={`shrink-0 min-h-[44px] rounded-full px-4 py-2 sm:px-5 text-xs sm:text-sm font-medium transition ${
                  activeGroup === group.id
                    ? 'bg-gold text-ink font-semibold'
                    : 'border border-line bg-card text-muted hover:border-gold hover:text-ink'
                }`}
              >
                <span className="sm:hidden">{group.shortLabel}</span>
                <span className="hidden sm:inline">{group.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Service Cards */}
      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredServices.map((service, idx) => {
              const isExpanded = Boolean(expandedCards[service.id]);
              return (
                <Reveal key={service.id} delay={(idx % 3) * 55}>
                  <article
                    id={`service-${service.id}`}
                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition duration-200 hover:border-gold ${
                      highlightedServiceId === service.id
                        ? 'border-gold ring-2 ring-gold/40'
                        : 'border-line'
                    }`}
                  >
                    {/* Desktop Image */}
                    <div className="hidden md:block relative h-44 overflow-hidden bg-bg border-b border-line">
                      <SafeImage
                        src={service.image}
                        alt={service.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-5">
                      {/* Mobile Compact Header */}
                      <div className="flex md:hidden items-start gap-3.5">
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-bg">
                          <SafeImage
                            src={service.image}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-goldtext">
                              {service.category}
                            </span>
                            {service.quoteEligible && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-medium text-muted">
                                Quote / Pay
                              </span>
                            )}
                          </div>
                          <h2 className="mt-1.5 text-lg font-semibold text-ink leading-snug">
                            {service.name}
                          </h2>
                          <p className="mt-1 text-sm font-bold text-goldtext tabular-nums">
                            from {formatKES(service.startingPrice)}{' '}
                            <span className="text-[11px] font-normal text-muted">
                              {service.unitLabel}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Desktop Title, Category & Price */}
                      <div className="hidden md:block">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[11px] font-semibold text-goldtext">
                            {service.category}
                          </span>
                          {service.quoteEligible && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-medium text-muted">
                              <FileSpreadsheet className="h-3 w-3 text-goldtext" />
                              Quote / Pay
                            </span>
                          )}
                        </div>
                        <h2 className="text-lg xl:text-xl font-semibold text-ink leading-snug">
                          {service.name}
                        </h2>
                        <p className="mt-1 text-xs italic text-goldtext line-clamp-1">
                          {service.tagline}
                        </p>
                        <p className="mt-2 text-sm font-bold text-goldtext tabular-nums">
                          from {formatKES(service.startingPrice)}{' '}
                          <span className="text-xs font-normal text-muted">{service.unitLabel}</span>
                        </p>
                      </div>

                      {/* Description */}
                      <p
                        className={`mt-3 text-xs sm:text-[13px] leading-relaxed text-muted ${
                          isExpanded ? '' : 'line-clamp-2'
                        }`}
                      >
                        {service.description}
                      </p>

                      {/* Mobile collapsible details */}
                      {(service.highlights || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleHighlights(service.id)}
                          aria-expanded={isExpanded}
                          className="mt-2.5 inline-flex md:hidden min-h-[40px] items-center gap-1.5 text-xs font-semibold text-goldtext self-start"
                        >
                          <span>
                            {isExpanded
                              ? 'Hide details'
                              : `What’s included (${(service.highlights || []).length})`}
                          </span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}

                      {/* Highlights List */}
                      <ul
                        className={`mt-3 space-y-1.5 flex-1 ${
                          isExpanded ? 'block' : 'hidden md:block'
                        }`}
                      >
                        {(service.highlights || []).map((item, hIdx) => (
                          <li
                            key={`${service.id}-hl-${hIdx}`}
                            className="flex items-start gap-2 text-xs text-ink leading-snug"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-goldtext" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Footer Action */}
                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                        <div className="hidden xl:block text-[11px] text-muted">
                          {service.pricingModel === 'per_guest'
                            ? `Min. ${service.minGuests} guests`
                            : 'Custom scope'}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBookThisService(service.id)}
                          className="btn-gold w-full xl:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-[13px]"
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

      {/* Curated Add-Ons */}
      <section className="border-t border-line bg-card py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Upgrades"
              title="Optional Culinary"
              highlight="Enhancements & Stations"
              subtitle="Add live flame carving, fine gold-rimmed tableware, uniformed stewards, or craft cocktail bars inside Step 2 of the booking wizard."
            />
          </Reveal>

          <div className="mt-6 mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-goldtext md:hidden">
            <span>5 Optional Add-Ons</span>
            <span className="inline-flex items-center gap-1">
              Swipe <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3 pb-2 md:mt-9 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-5 md:gap-4">
            {SITE_CONFIG.extras.map((extra) => (
              <div
                key={extra.id}
                className="w-[74vw] max-w-[280px] shrink-0 snap-center md:w-auto md:max-w-none rounded-2xl border border-line bg-bg p-4 hover:border-gold transition flex flex-col"
              >
                <div className="flex items-start justify-between gap-2">
                  <Sparkles className="h-4 w-4 text-goldtext shrink-0 mt-0.5" />
                  <span className="rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-semibold text-goldtext tabular-nums">
                    +{formatKES(extra.price)}
                    {extra.pricingModel === 'per_guest' ? '/g' : ''}
                  </span>
                </div>
                <h3 className="mt-3 text-sm sm:text-[15px] font-semibold text-ink leading-snug">
                  {extra.name}
                </h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed line-clamp-3">
                  {extra.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-10 text-center">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs sm:text-sm"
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
