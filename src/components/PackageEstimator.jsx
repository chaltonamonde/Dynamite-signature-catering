import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Crown, Sparkles, Users } from 'lucide-react';
import { formatKES } from '../config/config';
import { calculateBookingTotals, useBooking } from '../context/bookingHelpers';
import { useCatalog } from '../context/catalogHelpers';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

const EVENT_PRESETS = [
  { id: 'wedding-catering', label: 'Wedding Banquet', occasion: 'Wedding Reception', minGuests: 50 },
  { id: 'corporate-catering', label: 'Corporate Event', occasion: 'Corporate Gala / Retreat', minGuests: 20 },
  { id: 'outdoor-bbq', label: 'Live-Fire BBQ', occasion: 'Housewarming / Family Reunion', minGuests: 25 },
  { id: 'custom-event-hosting', label: 'Custom Celebration', occasion: 'Birthday Celebration', minGuests: 20 },
];

const PACKAGE_TIERS = [
  {
    key: 'silver',
    name: 'Essential Silver',
    subtitle: 'Chef-crafted signature menu & punctual buffet setup.',
    extraIds: [],
    features: [
      'Full chef-curated event menu for all guests',
      'Chafing dishes & temperature-controlled delivery',
      'Dedicated dietary & Halal meal options',
    ],
    featured: false,
  },
  {
    key: 'gold',
    name: 'Signature Gold',
    badge: 'Most Popular',
    subtitle: 'Complete luxury hospitality with tableware & uniformed stewards.',
    extraIds: ['waitstaff-brigade', 'luxury-tableware'],
    features: [
      'Everything in Essential Silver',
      'White-glove waitstaff & Banquet Captain',
      'Gold-rimmed crockery, crystal stemware & pressed linens',
    ],
    featured: false,
  },
  {
    key: 'royal',
    name: 'Royal All-Inclusive',
    badge: 'Five-Star Theatre',
    subtitle: 'Open-flame grilling, craft cocktail bar & gold-leaf patisserie.',
    extraIds: [
      'live-grill-theatre',
      'waitstaff-brigade',
      'luxury-tableware',
      'mixology-bar',
      'pastry-dessert-table',
    ],
    features: [
      'Everything in Signature Gold',
      'Live charcoal grill & carving station chef',
      'Craft cocktail/mocktail bar + artisanal dessert showcase',
    ],
    featured: true,
  },
];

export default function PackageEstimator() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const { services: liveServices } = useCatalog();
  const [selectedEventId, setSelectedEventId] = useState(EVENT_PRESETS[0].id);
  const [guests, setGuests] = useState(100);

  const activeEvent = EVENT_PRESETS.find((e) => e.id === selectedEventId) || EVENT_PRESETS[0];
  const effectiveGuests = Math.max(activeEvent.minGuests, guests);

  const handleSelectTier = (tier) => {
    applyPresetBooking({
      serviceId: activeEvent.id,
      extraIds: tier.extraIds,
      guests: effectiveGuests,
      eventOccasion: activeEvent.occasion,
      specialRequests: `Selected ${tier.name} package estimate for ${effectiveGuests} guests.`,
    });
    navigate('/booking');
  };

  return (
    <section className="relative py-14 sm:py-16 lg:py-20 bg-bg border-t border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Instant KES Estimator"
            title="Compare Luxury"
            highlight="Event Packages"
            subtitle="Slide your guest count and pick your event type to compare Essential, Signature Gold, and Royal All-Inclusive pricing live."
          />
        </Reveal>

        {/* Compact Filter & Guest Slider Bar */}
        <div className="mt-8 rounded-2xl border border-line bg-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex overflow-x-auto no-scrollbar -mx-1 px-1 gap-2 sm:flex-wrap">
            {EVENT_PRESETS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => {
                  setSelectedEventId(ev.id);
                  if (guests < ev.minGuests) setGuests(ev.minGuests);
                }}
                className={`shrink-0 min-h-[44px] rounded-full px-4 py-2 text-xs font-medium transition ${
                  selectedEventId === ev.id
                    ? 'bg-gold text-ink font-semibold'
                    : 'border border-line bg-bg text-muted hover:border-gold hover:text-ink'
                }`}
              >
                {ev.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 lg:w-[360px] shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink shrink-0">
              <Users className="h-4 w-4 text-goldtext" />
              <strong className="tabular-nums">{effectiveGuests}</strong> Guests
            </span>
            <input
              type="range"
              min={activeEvent.minGuests}
              max={400}
              step={5}
              aria-label="Estimated guest count"
              value={effectiveGuests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="flex-1 accent-gold"
            />
          </div>
        </div>

        {/* 3-Tier Side-by-Side Comparison (1 dark highlighted card for premium tier) */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {PACKAGE_TIERS.map((tier) => {
            const totals = calculateBookingTotals(
              {
                selectedServiceIds: [activeEvent.id],
                selectedExtraIds: tier.extraIds,
                guests: effectiveGuests,
              },
              liveServices
            );
            const perGuestApprox = Math.round(totals.totalAmount / effectiveGuests);
            const isPremiumDark = tier.featured;

            return (
              <div
                key={tier.key}
                className={`relative flex flex-col rounded-2xl border p-6 transition duration-200 ${
                  isPremiumDark
                    ? 'border-ink bg-ink text-bg'
                    : 'border-line bg-card text-ink hover:border-gold'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`text-lg font-semibold inline-flex items-center gap-1.5 ${
                      isPremiumDark ? 'text-card' : 'text-ink'
                    }`}
                  >
                    {tier.key === 'royal' ? (
                      <Crown className={`h-4 w-4 ${isPremiumDark ? 'text-gold' : 'text-goldtext'}`} />
                    ) : (
                      <Sparkles className={`h-4 w-4 ${isPremiumDark ? 'text-gold' : 'text-goldtext'}`} />
                    )}
                    <span>{tier.name}</span>
                  </h3>
                  {tier.badge && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        isPremiumDark
                          ? 'bg-gold text-ink'
                          : 'border border-line bg-bg text-goldtext'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                </div>

                <p className={`mt-1.5 text-xs leading-relaxed ${isPremiumDark ? 'text-bg/80' : 'text-muted'}`}>
                  {tier.subtitle}
                </p>

                <div className={`mt-4 border-y py-4 ${isPremiumDark ? 'border-bg/15' : 'border-line'}`}>
                  <p className={`text-[10px] uppercase tracking-wider ${isPremiumDark ? 'text-bg/70' : 'text-muted'}`}>
                    Estimated Total ({effectiveGuests} guests)
                  </p>
                  <p className={`mt-0.5 text-2xl font-bold tabular-nums ${isPremiumDark ? 'text-gold' : 'text-goldtext'}`}>
                    {formatKES(totals.totalAmount)}
                  </p>
                  <div className={`mt-1 flex items-center justify-between text-[11px] ${isPremiumDark ? 'text-bg/75' : 'text-muted'}`}>
                    <span>~{formatKES(perGuestApprox)} / guest</span>
                    <span className={`font-medium ${isPremiumDark ? 'text-gold' : 'text-goldtext'}`}>
                      50% dep: {formatKES(totals.depositAmount)}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2.5 flex-1">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className={`flex items-start gap-2 text-xs leading-snug ${
                        isPremiumDark ? 'text-bg/90' : 'text-ink'
                      }`}
                    >
                      <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${isPremiumDark ? 'text-gold' : 'text-goldtext'}`} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectTier(tier)}
                  className={`mt-6 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-2.5 px-5 text-xs sm:text-sm font-semibold transition ${
                    isPremiumDark ? 'btn-gold' : 'btn-outline-gold'
                  }`}
                >
                  <span>Reserve {tier.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
