import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  FileSpreadsheet,
  Flame,
  Sparkles,
} from 'lucide-react';
import { SITE_CONFIG, formatKES } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';

const FILTER_GROUPS = [
  { id: 'all', label: 'All 8 Services' },
  { id: 'events', label: 'Catering & Events', categories: ['Catering', 'Events', 'Production'] },
  { id: 'fire', label: 'Live BBQ & Private Chef', categories: ['Live Fire', 'Bespoke Dining'] },
  { id: 'advisory', label: 'Consultancy, Costing & Training', categories: ['Advisory'] },
];

export default function ServicesPage() {
  const navigate = useNavigate();
  const { preselectService } = useBooking();
  const [activeGroup, setActiveGroup] = useState('all');

  const filteredServices =
    activeGroup === 'all'
      ? SITE_CONFIG.services
      : SITE_CONFIG.services.filter((svc) => {
          const group = FILTER_GROUPS.find((g) => g.id === activeGroup);
          return group?.categories?.includes(svc.category);
        });

  const handleBookThisService = (serviceId) => {
    preselectService(serviceId);
    navigate('/booking');
  };

  return (
    <div className="bg-[#0A0A0A] pt-28 text-white">
      {/* Header */}
      <section className="relative py-16 sm:py-20">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(212,175,55,0.35), rgba(200,16,46,0.18), transparent 72%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Bespoke Culinary Portfolio"
              title="Our Signature"
              highlight="Catering & Advisory Services"
              subtitle="Eight tailored culinary pillars crafted for Nairobi’s grandest weddings, corporate leaders, private residences, and East Africa’s finest hospitality brands."
            />
          </Reveal>

          {/* Category Filter Pills */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {FILTER_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setActiveGroup(group.id)}
                className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition ${
                  activeGroup === group.id
                    ? 'bg-gold-gradient text-[#0A0A0A] font-semibold shadow-[0_0_24px_rgba(212,175,55,0.4)]'
                    : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                }`}
              >
                {group.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* All 8 Service Cards Grid */}
      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredServices.map((service, idx) => (
              <Reveal key={service.id} delay={(idx % 2) * 80}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141210] shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition duration-500 hover:border-[#D4AF37]/50">
                  {/* Image */}
                  <div className="relative h-64 sm:h-72 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/30 to-transparent" />

                    <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                      <span className="rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-3.5 py-1 text-xs font-medium text-[#F3DA82] backdrop-blur-md">
                        {service.category}
                      </span>
                      {service.quoteEligible && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#C8102E]/50 bg-[#C8102E]/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          <FileSpreadsheet className="h-3 w-3" />
                          Custom Quote &amp; Pay Now
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-4 right-5 rounded-2xl border border-[#D4AF37]/45 bg-[#0A0A0A]/90 px-4 py-2 text-right backdrop-blur-md">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/55">
                        Starting Price
                      </p>
                      <p className="text-lg font-bold text-[#F3DA82]">
                        from {formatKES(service.startingPrice)}
                      </p>
                      <p className="text-[11px] text-white/60">{service.unitLabel}</p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <h2 className="text-2xl sm:text-[26px] font-semibold text-white group-hover:text-[#F3DA82] transition">
                      {service.name}
                    </h2>
                    <p className="mt-1.5 text-sm italic text-[#D4AF37]">{service.tagline}</p>
                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/70">
                      {service.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 flex-1">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-white/80">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-5">
                      <div className="text-xs text-white/55">
                        {service.pricingModel === 'per_guest'
                          ? `Recommended minimum: ${service.minGuests} guests`
                          : 'Tailored scope & on-site East Africa engagement'}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBookThisService(service.id)}
                        className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm"
                      >
                        <CalendarCheck2 className="h-4 w-4" />
                        <span>Book This Service</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Add-Ons & Enhancements */}
      <section className="border-t border-[#D4AF37]/20 bg-[#110F0D] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Signature Upgrades"
              title="Optional Culinary"
              highlight="Enhancements & Stations"
              subtitle="Add live flame carving, fine gold-rimmed tableware, uniformed stewards, or craft cocktail bars inside Step 2 of the booking wizard."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SITE_CONFIG.extras.map((extra, idx) => (
              <Reveal key={extra.id} delay={idx * 60}>
                <div className="h-full rounded-2xl border border-white/10 bg-[#161412] p-6 hover:border-[#D4AF37]/40 transition">
                  <div className="flex items-start justify-between gap-3">
                    <Sparkles className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span className="rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#F3DA82]">
                      +{formatKES(extra.price)}{' '}
                      {extra.pricingModel === 'per_guest' ? '/ guest' : 'flat'}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">{extra.name}</h3>
                  <p className="mt-2 text-sm text-white/65 leading-relaxed">{extra.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/booking"
              className="btn-gold inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm sm:text-base"
            >
              <Flame className="h-4 w-4" />
              <span>Combine Multiple Services in One Booking</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
