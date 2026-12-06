import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Crown, Sparkles, Star, Users } from 'lucide-react';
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
    badge: 'Sterling Tier',
    starCount: 3,
    subtitle: 'Chef-crafted signature menu & punctual platinum buffet setup.',
    extraIds: [],
    features: [
      'Full chef-curated event menu for all guests',
      'Chafing dishes & temperature-controlled delivery',
      'Dedicated dietary & Halal meal options',
    ],
  },
  {
    key: 'gold',
    name: 'Signature Gold',
    badge: 'Most Popular',
    starCount: 4,
    subtitle: 'Full 24K luxury hospitality with gold tableware & uniformed stewards.',
    extraIds: ['waitstaff-brigade', 'luxury-tableware'],
    features: [
      'Everything in Essential Silver',
      'White-glove waitstaff & Banquet Captain',
      'Gold-rimmed crockery, crystal stemware & pressed linens',
    ],
  },
  {
    key: 'royal',
    name: 'Royal Exclusive',
    badge: 'Royalty Choice',
    starCount: 5,
    subtitle: 'Imperial open-flame theatre, craft cocktail bar & gold-leaf patisserie.',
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
  },
];

const STAR_COORDS = [
  { top: '9%', right: '11%', size: 15, cls: 'pkg-star-twinkle', delay: '0s' },
  { top: '18%', right: '5%', size: 10, cls: 'pkg-star-float', delay: '0.7s' },
  { top: '34%', left: '5%', size: 11, cls: 'pkg-star-twinkle', delay: '1.25s' },
  { bottom: '28%', right: '7%', size: 13, cls: 'pkg-star-float', delay: '1.8s' },
  { bottom: '15%', left: '8%', size: 12, cls: 'pkg-star-twinkle', delay: '2.35s' },
  { top: '6%', left: '46%', size: 9, cls: 'pkg-star-float', delay: '0.4s' },
];

const STAR_PALETTE = {
  silver: ['#FFFFFF', '#94A3B8', '#CBD5E1'],
  gold: ['#FFFBE6', '#D4A93C', '#B8860B'],
  royal: ['#F6D778', '#E9D5FF', '#FDE68A'],
};

function TierStarsOverlay({ tone }) {
  const palette = STAR_PALETTE[tone] || STAR_PALETTE.gold;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {STAR_COORDS.map((star, idx) => (
        <svg
          key={`${tone}-star-${idx}`}
          viewBox="0 0 24 24"
          width={star.size}
          height={star.size}
          className={`absolute ${star.cls}`}
          style={{
            top: star.top,
            right: star.right,
            bottom: star.bottom,
            left: star.left,
            animationDelay: star.delay,
            color: palette[idx % palette.length],
            filter:
              tone === 'royal'
                ? 'drop-shadow(0 0 5px rgba(246, 215, 120, 0.55))'
                : tone === 'gold'
                  ? 'drop-shadow(0 0 4px rgba(184, 134, 11, 0.32))'
                  : 'drop-shadow(0 0 4px rgba(148, 163, 184, 0.45))',
          }}
        >
          <path
            fill="currentColor"
            d="M12 1.5L14.65 9.35L22.5 12L14.65 14.65L12 22.5L9.35 14.65L1.5 12L9.35 9.35Z"
          />
        </svg>
      ))}
    </div>
  );
}

const TIER_THEMES = {
  silver: {
    cardStyle: {
      background: 'linear-gradient(155deg, #FFFFFF 0%, #F1F5F9 44%, #DCE4EE 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-silver border-[#94A3B8]/80 text-[#0F172A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_18px_40px_-22px_rgba(71,85,105,0.3)] hover:border-[#64748B] hover:-translate-y-1.5',
    topBarClass: 'bg-gradient-to-r from-[#94A3B8] via-[#FFFFFF] to-[#64748B] pkg-coat-flow',
    ambientStyle: {
      background: 'radial-gradient(circle at 82% 14%, rgba(255,255,255,0.85), transparent 55%)',
    },
    innerFrameClass: 'border-white/70',
    iconWrapClass:
      'bg-gradient-to-br from-[#F8FAFC] to-[#CBD5E1] text-[#334155] border border-[#94A3B8]/60 shadow-xs',
    titleClass: 'text-[#0F172A]',
    badgeClass:
      'border border-[#94A3B8]/70 bg-gradient-to-r from-[#F8FAFC] to-[#E2E8F0] text-[#334155]',
    starActiveClass: 'text-[#475569] fill-[#94A3B8]',
    subtitleClass: 'text-[#475569]',
    priceBoxClass: 'border-[#94A3B8]/40 bg-white/75 backdrop-blur-xs',
    priceLabelClass: 'text-[#475569]',
    priceValueClass: 'text-[#1E293B]',
    depositClass: 'text-[#334155] font-semibold',
    featureClass: 'text-[#1E293B]',
    checkWrapClass: 'bg-[#E2E8F0] text-[#334155] border border-[#CBD5E1]',
    toggleClass: 'text-[#334155]',
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#334155] via-[#1E293B] to-[#0F172A] text-[#F8FAFC] border border-[#94A3B8]/60 hover:shadow-[0_12px_26px_-8px_rgba(30,41,59,0.45)]',
  },
  gold: {
    cardStyle: {
      background: 'linear-gradient(155deg, #FFFDF2 0%, #F9EBB8 45%, #ECC868 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-gold border-[#C99622] text-[#1F1606] shadow-[inset_0_1px_0_rgba(255,253,240,0.95),0_22px_48px_-18px_rgba(184,134,11,0.42)] hover:border-[#996515] hover:-translate-y-1.5',
    topBarClass: 'bg-gradient-to-r from-[#9A6B11] via-[#FFF0A6] via-[#D4A93C] to-[#9A6B11] pkg-coat-flow',
    ambientStyle: {
      background: 'radial-gradient(circle at 80% 16%, rgba(255,252,226,0.75), transparent 55%)',
    },
    innerFrameClass: 'border-[#FFF9DC]/75',
    iconWrapClass:
      'bg-gradient-to-br from-[#9A6B11] via-[#D4A93C] to-[#7A5309] text-[#FFFDF5] border border-[#FFF2B2]/60 shadow-sm',
    titleClass: 'text-[#1F1606]',
    badgeClass:
      'border border-[#F5D97E]/70 bg-gradient-to-r from-[#7A5309] via-[#A16E10] to-[#6B4707] text-[#FFF9DC]',
    starActiveClass: 'text-[#9A6B11] fill-[#D4A93C]',
    subtitleClass: 'text-[#4F390C]',
    priceBoxClass: 'border-[#C99622]/45 bg-[#FFFDF4]/78 backdrop-blur-xs',
    priceLabelClass: 'text-[#5D4310]',
    priceValueClass: 'text-[#6E4A06]',
    depositClass: 'text-[#7A5309] font-semibold',
    featureClass: 'text-[#241A07]',
    checkWrapClass: 'bg-[#7A5309]/12 text-[#7A5309] border border-[#C99622]/45',
    toggleClass: 'text-[#7A5309]',
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#241A07] via-[#3A2B0D] to-[#1D1505] text-[#FCE494] border border-[#D4A93C]/80 hover:shadow-[0_14px_28px_-8px_rgba(42,33,24,0.45)]',
  },
  royal: {
    cardStyle: {
      background: 'linear-gradient(155deg, #3A156E 0%, #220A44 48%, #130428 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-royal pkg-royal-glow border-[#D4A93C] text-[#FFFDF7] md:-translate-y-2 hover:md:-translate-y-3 hover:border-[#F6D778]',
    topBarClass: 'bg-gradient-to-r from-[#D4A93C] via-[#FFF1AC] via-[#A855F7] to-[#D4A93C] pkg-coat-flow',
    ambientStyle: {
      background:
        'radial-gradient(circle at 82% 14%, rgba(212,169,60,0.22), transparent 52%), radial-gradient(circle at 16% 86%, rgba(168,85,247,0.28), transparent 56%)',
    },
    innerFrameClass: 'border-[#D4A93C]/30',
    iconWrapClass:
      'bg-gradient-to-br from-[#F6D778] via-[#D4A93C] to-[#996515] text-[#1A0830] border border-[#FFF3C4]/80 shadow-[0_6px_18px_rgba(212,169,60,0.45)]',
    titleClass: 'text-[#FFFDF7]',
    badgeClass:
      'bg-gradient-to-r from-[#F8DC81] via-[#D4A93C] to-[#F6D778] text-[#1A0830] shadow-[0_4px_14px_rgba(212,169,60,0.45)]',
    starActiveClass: 'text-[#F6D778] fill-[#F6D778]',
    subtitleClass: 'text-[#E5D7FA]',
    priceBoxClass: 'border-[#D4A93C]/35 bg-[#120424]/60 backdrop-blur-xs',
    priceLabelClass: 'text-[#D8C8F2]',
    priceValueClass: 'text-[#F6D778]',
    depositClass: 'text-[#F6D778] font-semibold',
    featureClass: 'text-[#F5EEFF]',
    checkWrapClass: 'bg-[#D4A93C]/20 text-[#F6D778] border border-[#D4A93C]/50',
    toggleClass: 'text-[#F6D778]',
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#F8DC81] via-[#D4A93C] to-[#EAB849] text-[#1D0936] font-bold border border-[#FFF3C4]/80 hover:brightness-105 shadow-[0_14px_30px_-8px_rgba(212,169,60,0.6)]',
  },
};

export default function PackageEstimator() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const { services: liveServices } = useCatalog();
  const [selectedEventId, setSelectedEventId] = useState(EVENT_PRESETS[0].id);
  const [guests, setGuests] = useState(100);
  const [expandedTiers, setExpandedTiers] = useState({});

  const toggleTierDetails = (key) => {
    setExpandedTiers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
    <section className="relative py-8 sm:py-16 lg:py-20 bg-bg border-t border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Instant KES Estimator"
            title="Compare Luxury"
            highlight="Event Packages"
            subtitle="Slide your guest count and pick your event type to compare Essential Silver, Signature Gold, and Royal Exclusive pricing live."
          />
        </Reveal>

        {/* Compact Filter & Guest Slider Bar */}
        <div className="mt-5 sm:mt-8 rounded-2xl border border-line bg-card p-3 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-[0_10px_28px_-16px_rgba(42,33,24,0.12)]">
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

        {/* Mobile Swipe Cue */}
        <div className="mt-4 mb-2 flex items-center justify-between text-xs uppercase tracking-[0.14em] text-goldtext md:hidden">
          <span>3 Signature Editions</span>
          <span className="inline-flex items-center gap-1">
            Swipe <ArrowRight className="h-3 w-3" />
          </span>
        </div>

        {/* 3-Tier Swipeable Row on Mobile -> Elevated Metallic & Royal Grid on md+ */}
        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3 pt-2 pb-3 md:mt-7 md:pt-4 md:mx-0 md:px-0 md:pb-2 md:grid md:grid-cols-3 md:gap-5 lg:gap-7 items-stretch">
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
            const isExpanded = Boolean(expandedTiers[tier.key]);
            const theme = TIER_THEMES[tier.key];
            const TierIcon = tier.key === 'royal' ? Crown : tier.key === 'gold' ? Sparkles : Star;

            return (
              <div
                key={tier.key}
                style={theme.cardStyle}
                className={`relative w-[82vw] max-w-[310px] shrink-0 snap-center md:w-auto md:max-w-none flex flex-col overflow-hidden rounded-2xl border transition duration-300 ${theme.cardClass}`}
              >
                {/* Flowing Metallic Top Rim */}
                <div aria-hidden="true" className={`h-1.5 w-full ${theme.topBarClass}`} />

                {/* Subtle Ambient Glint & Inner Filigree Frame */}
                <div
                  aria-hidden="true"
                  style={theme.ambientStyle}
                  className="pointer-events-none absolute inset-0"
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-2.5 rounded-[14px] border ${theme.innerFrameClass}`}
                />

                {/* Animated Live Sparkling Star Constellation */}
                <TierStarsOverlay tone={tier.key} />

                {/* Card Body */}
                <div className="relative z-10 flex flex-1 flex-col p-4 sm:p-6">
                  {/* Top Crest & Star Rank */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`pkg-emblem-float flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconWrapClass}`}
                      >
                        <TierIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className={`text-base sm:text-lg lg:text-xl font-semibold leading-tight ${theme.titleClass}`}>
                          {tier.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-0.5" aria-label={`${tier.starCount} star hospitality tier`}>
                          {Array.from({ length: tier.starCount }).map((_, starIdx) => (
                            <Star
                              key={`${tier.key}-rank-${starIdx}`}
                              className={`h-3 w-3 pkg-star-twinkle ${theme.starActiveClass}`}
                              style={{ animationDelay: `${starIdx * 0.25}s` }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {tier.badge && (
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${theme.badgeClass}`}
                      >
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <p className={`mt-3 text-xs sm:text-[13px] leading-relaxed line-clamp-2 ${theme.subtitleClass}`}>
                    {tier.subtitle}
                  </p>

                  {/* Pricing Plaque */}
                  <div className={`mt-4 rounded-xl border p-3.5 sm:p-4 ${theme.priceBoxClass}`}>
                    <p className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] ${theme.priceLabelClass}`}>
                      Estimated Total ({effectiveGuests} guests)
                    </p>
                    <p className={`mt-1 text-xl sm:text-2xl lg:text-[26px] font-bold tabular-nums leading-none ${theme.priceValueClass}`}>
                      {formatKES(totals.totalAmount)}
                    </p>
                    <div className={`mt-2 flex items-center justify-between text-xs border-t border-current/10 pt-2 ${theme.priceLabelClass}`}>
                      <span>~{formatKES(perGuestApprox)} / guest</span>
                      <span className={theme.depositClass}>
                        50% dep: {formatKES(totals.depositAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Mobile Expand Inclusions Button */}
                  <button
                    type="button"
                    onClick={() => toggleTierDetails(tier.key)}
                    aria-expanded={isExpanded}
                    className={`mt-3 inline-flex md:hidden min-h-[40px] items-center gap-1 text-xs font-semibold self-start ${theme.toggleClass}`}
                  >
                    <span>{isExpanded ? 'Hide inclusions' : 'View inclusions'}</span>
                  </button>

                  {/* Inclusions List */}
                  <ul className={`mt-2 md:mt-5 space-y-2.5 flex-1 ${isExpanded ? 'block' : 'hidden md:block'}`}>
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className={`flex items-start gap-2.5 text-xs sm:text-[13px] leading-snug ${theme.featureClass}`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${theme.checkWrapClass}`}
                        >
                          <Check className="h-2.5 w-2.5 stroke-[2.75]" aria-hidden="true" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Action CTA */}
                  <button
                    type="button"
                    onClick={() => handleSelectTier(tier)}
                    className={`mt-5 sm:mt-6 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3 px-5 text-xs sm:text-sm font-semibold transition ${theme.ctaClass}`}
                  >
                    <span>Reserve {tier.name}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
