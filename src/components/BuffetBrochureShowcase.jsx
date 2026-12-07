import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Check,
  ChevronDown,
  Crown,
  Flame,
  Globe,
  Info,
  MessageCircle,
  Sparkles,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { SITE_CONFIG, formatKES, getWhatsAppUrl } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SafeImage from './SafeImage';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

const GUEST_PRESETS = [30, 50, 100, 150, 250];

const STAR_POSITIONS = [
  { top: '8%', right: '7%', size: 15, cls: 'pkg-star-twinkle', delay: '0s' },
  { top: '20%', right: '14%', size: 10, cls: 'pkg-star-float', delay: '0.65s' },
  { bottom: '24%', right: '6%', size: 12, cls: 'pkg-star-twinkle', delay: '1.3s' },
  { bottom: '12%', left: '7%', size: 11, cls: 'pkg-star-float', delay: '1.9s' },
  { top: '44%', left: '4%', size: 10, cls: 'pkg-star-twinkle', delay: '0.95s' },
];

const TIER_THEMES = {
  'buffet-kenyan-heritage': {
    icon: Flame,
    isDark: false,
    cardStyle: {
      background: 'linear-gradient(155deg, #FFFDF8 0%, #FCF0DC 48%, #F2D7A8 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-heritage border-[#C88A2E] text-[#241708] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_18px_42px_-20px_rgba(180,105,14,0.28)] hover:-translate-y-1.5 hover:border-[#A86914]',
    topBarClass: 'bg-gradient-to-r from-[#B45309] via-[#FBBF24] to-[#92400E] pkg-coat-flow',
    ambientStyle: {
      background: 'radial-gradient(circle at 86% 14%, rgba(251,191,36,0.22), transparent 55%)',
    },
    innerFrameClass: 'border-[#D97706]/25',
    badgeClass: 'border border-[#B45309]/40 bg-[#FFF8EB] text-[#92400E]',
    pricePillClass: 'border border-[#D97706]/40 bg-[#FFFDF7]/95 text-[#78350F]',
    tabActiveClass: 'bg-[#92400E] text-[#FFFBEB] border-[#92400E]',
    tabIdleClass: 'bg-white/75 text-[#5C3A16] border-[#C88A2E]/35 hover:border-[#92400E]',
    boxClass: 'border-[#C88A2E]/35 bg-white/80',
    accentText: 'text-[#92400E]',
    mutedText: 'text-[#5C4123]',
    starColors: ['#F59E0B', '#D97706', '#FFFBEB'],
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#78350F] via-[#92400E] to-[#78350F] text-[#FFFBEB] border border-[#F59E0B]/60 hover:brightness-110',
    secondaryBtnClass:
      'border border-[#92400E]/40 bg-white/80 text-[#78350F] hover:border-[#92400E] hover:bg-white',
  },
  'buffet-afro-arabian': {
    icon: Sparkles,
    isDark: false,
    cardStyle: {
      background: 'linear-gradient(155deg, #F8FCFA 0%, #E7F5ED 48%, #CBE6D8 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-emerald border-[#2B8A63]/75 text-[#0F291E] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_18px_42px_-20px_rgba(15,106,74,0.28)] hover:-translate-y-1.5 hover:border-[#0F6A4A]',
    topBarClass: 'bg-gradient-to-r from-[#0F6A4A] via-[#D4A93C] to-[#0B533A] pkg-coat-flow',
    ambientStyle: {
      background: 'radial-gradient(circle at 86% 14%, rgba(16,185,129,0.16), transparent 55%)',
    },
    innerFrameClass: 'border-[#0F6A4A]/20',
    badgeClass: 'border border-[#0F6A4A]/35 bg-[#ECFDF5] text-[#065F46]',
    pricePillClass: 'border border-[#D4A93C]/65 bg-[#FFFDF7]/95 text-[#064E3B]',
    tabActiveClass: 'bg-[#065F46] text-[#ECFDF5] border-[#065F46]',
    tabIdleClass: 'bg-white/75 text-[#1E4D3B] border-[#0F6A4A]/25 hover:border-[#065F46]',
    boxClass: 'border-[#0F6A4A]/25 bg-white/80',
    accentText: 'text-[#065F46]',
    mutedText: 'text-[#285442]',
    starColors: ['#D4A93C', '#10B981', '#FFFBEB'],
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#064E3B] via-[#0F6A4A] to-[#064E3B] text-[#ECFDF5] border border-[#D4A93C]/70 hover:brightness-110',
    secondaryBtnClass:
      'border border-[#065F46]/40 bg-white/80 text-[#065F46] hover:border-[#065F46] hover:bg-white',
  },
  'buffet-international': {
    icon: Globe,
    isDark: false,
    cardStyle: {
      background: 'linear-gradient(155deg, #FFFFFF 0%, #EFF3F8 48%, #DAE2EC 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-continental border-[#64748B]/75 text-[#0F172A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_18px_42px_-20px_rgba(30,41,59,0.28)] hover:-translate-y-1.5 hover:border-[#334155]',
    topBarClass: 'bg-gradient-to-r from-[#1E293B] via-[#94A3B8] via-[#D4A93C] to-[#1E293B] pkg-coat-flow',
    ambientStyle: {
      background: 'radial-gradient(circle at 86% 14%, rgba(148,163,184,0.22), transparent 55%)',
    },
    innerFrameClass: 'border-[#475569]/20',
    badgeClass: 'border border-[#64748B]/40 bg-[#F8FAFC] text-[#1E293B]',
    pricePillClass: 'border border-[#64748B]/45 bg-white/95 text-[#0F172A]',
    tabActiveClass: 'bg-[#1E293B] text-[#F8FAFC] border-[#1E293B]',
    tabIdleClass: 'bg-white/75 text-[#334155] border-[#64748B]/25 hover:border-[#1E293B]',
    boxClass: 'border-[#64748B]/25 bg-white/80',
    accentText: 'text-[#1E293B]',
    mutedText: 'text-[#475569]',
    starColors: ['#FFFFFF', '#64748B', '#D4A93C'],
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-[#F8FAFC] border border-[#D4A93C]/65 hover:brightness-110',
    secondaryBtnClass:
      'border border-[#334155]/40 bg-white/80 text-[#1E293B] hover:border-[#1E293B] hover:bg-white',
  },
  'buffet-world-class': {
    icon: Crown,
    isDark: true,
    cardStyle: {
      background: 'linear-gradient(155deg, #211A12 0%, #14100B 48%, #090705 100%)',
    },
    cardClass:
      'pkg-foil-sweep pkg-foil-obsidian bf-world-glow border-[#D4A93C] text-[#FAF5EC] hover:-translate-y-1.5 hover:border-[#F6D778]',
    topBarClass: 'bg-gradient-to-r from-[#9A6B11] via-[#FFF0A6] via-[#D4A93C] to-[#9A6B11] pkg-coat-flow',
    ambientStyle: {
      background:
        'radial-gradient(circle at 86% 14%, rgba(212,169,60,0.22), transparent 52%), radial-gradient(circle at 14% 86%, rgba(212,169,60,0.12), transparent 52%)',
    },
    innerFrameClass: 'border-[#D4A93C]/30',
    badgeClass: 'bg-gradient-to-r from-[#F6D778] via-[#D4A93C] to-[#E6B84C] text-[#14110D] font-bold',
    pricePillClass: 'border border-[#D4A93C]/70 bg-[#14110D]/90 text-[#F6D778]',
    tabActiveClass: 'bg-[#D4A93C] text-[#14110D] border-[#F6D778] font-bold',
    tabIdleClass: 'bg-[#1D1811]/85 text-[#F6EFDF]/85 border-[#D4A93C]/30 hover:border-[#D4A93C]',
    boxClass: 'border-[#D4A93C]/30 bg-[#0B0907]/70',
    accentText: 'text-[#F6D778]',
    mutedText: 'text-[#E6DCC8]/85',
    starColors: ['#F6D778', '#FFFBEB', '#D4A93C'],
    ctaClass:
      'pay-btn-shimmer bg-gradient-to-r from-[#F8DC81] via-[#D4A93C] to-[#EAB849] text-[#14110D] font-bold border border-[#FFF3C4]/80 hover:brightness-105',
    secondaryBtnClass:
      'border border-[#D4A93C]/55 bg-[#14110D]/80 text-[#F6D778] hover:border-[#F6D778] hover:bg-[#1E1810]',
  },
};

function BuffetStarsOverlay({ buffetId, colors }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {STAR_POSITIONS.map((star, idx) => (
        <svg
          key={`${buffetId}-star-${idx}`}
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
            color: colors[idx % colors.length],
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

function BuffetFolioModal({ buffet, guests, onChangeGuests, onClose, onBookBuffet }) {
  const theme = TIER_THEMES[buffet.id] || TIER_THEMES['buffet-kenyan-heritage'];
  const totalEstimate = buffet.pricePerPerson * guests;
  const depositEstimate = Math.round(totalEstimate * 0.5);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const totalDishCount = buffet.courses.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${buffet.title} complete brochure menu`}
      onClick={onClose}
      className="animate-cinema-fade fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-ink/80 sm:p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-cinema-zoom relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-gold/60 bg-card text-ink shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)]"
      >
        {/* Top Photographic Brochure Header */}
        <div className="relative h-44 sm:h-52 shrink-0 overflow-hidden bg-ink">
          <SafeImage
            src={buffet.image}
            alt={buffet.title}
            className="h-full w-full object-cover opacity-80"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#14110d] via-[#14110d]/55 to-[#14110d]/25"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close buffet folio"
            className="absolute right-3 top-3 sm:right-4 sm:top-4 flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-[#14110d]/85 text-[#e0b94a] hover:bg-[#e0b94a] hover:text-[#14110d] transition"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-[#f6efdf]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#d4a431] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#14110d]">
                  COLLECTION {buffet.number}
                </span>
                <span className="rounded-full border border-[#e0b94a]/50 bg-[#14110d]/70 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0b94a]">
                  {buffet.badge} &bull; {totalDishCount} Dishes
                </span>
              </div>
              <h3
                className="mt-1.5 text-xl sm:text-3xl font-semibold text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {buffet.title}
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm text-[#f6efdf]/85">{buffet.tagline}</p>
            </div>

            <div className="shrink-0 sm:text-right">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#e0b94a]">Proposed Rate</p>
              <p className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                {formatKES(buffet.pricePerPerson)}{' '}
                <span className="text-xs font-normal text-[#f6efdf]/80">/ person</span>
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Full 5-Course Folio Spread */}
        <div className="flex-1 overflow-y-auto bg-bg p-4 sm:p-6 space-y-5">
          {/* Interactive Guest Count Estimator inside Folio */}
          <div className="rounded-xl border border-line bg-card p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink shrink-0">
                <Users className="h-4 w-4 text-goldtext" />
                <span className="tabular-nums">{guests} Guests</span>
              </span>
              <input
                type="range"
                min={30}
                max={400}
                step={5}
                aria-label="Folio guest count estimator"
                value={guests}
                onChange={(e) => onChangeGuests(Number(e.target.value))}
                className="flex-1 accent-gold"
              />
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-2.5 md:pt-0 border-line text-xs">
              <div>
                <span className="text-muted">Event Estimate: </span>
                <strong className="text-goldtext font-bold tabular-nums">
                  {formatKES(totalEstimate)}
                </strong>
              </div>
              <div>
                <span className="text-muted">50% Deposit: </span>
                <strong className="text-ink tabular-nums">{formatKES(depositEstimate)}</strong>
              </div>
            </div>
          </div>

          {/* All 5 Courses Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {buffet.courses.map((course, idx) => (
              <div
                key={course.category}
                className={`rounded-xl border border-line bg-card p-4 ${
                  idx === buffet.courses.length - 1 ? 'md:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-goldtext">
                    <Sparkles className="h-3.5 w-3.5 text-goldtext" />
                    {course.category}
                  </span>
                  <span className="font-mono text-[10px] text-muted">COURSE 0{idx + 1}</span>
                </div>
                <ul
                  className={`mt-2.5 ${
                    idx === buffet.courses.length - 1
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'
                      : 'space-y-1.5'
                  }`}
                >
                  {course.items.map((dish) => (
                    <li
                      key={dish}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-ink leading-snug"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <span>{dish}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-muted leading-relaxed">
            Suggested minimum booking: <strong>30 guests</strong>. Halal, vegetarian &amp; vegan
            segregation prepared on request. Setup, service staff, crockery, cutlery &amp; logistics
            tailored inside your final quotation.
          </p>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 border-t border-line bg-card px-4 py-3.5 sm:px-6 safe-bottom">
          <a
            href={getWhatsAppUrl(
              `Hello Chef Daniel! I am interested in Buffet ${buffet.number} (${buffet.title} at KSh ${buffet.pricePerPerson}/person) for roughly ${guests} guests.`
            )}
            target="_blank"
            rel="noreferrer"
            className="btn-outline-gold w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <MessageCircle className="h-4 w-4 text-goldtext" />
            <span>Discuss On WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => {
              onBookBuffet(buffet);
              onClose();
            }}
            className={`w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold transition ${
              theme.isDark ? 'btn-gold' : 'btn-gold'
            }`}
          >
            <CalendarCheck2 className="h-4 w-4" />
            <span>
              Book {buffet.shortTitle} ({formatKES(totalEstimate)})
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BuffetBrochureShowcase() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const buffets = SITE_CONFIG.buffetCollection || [];
  const bookingNotes = SITE_CONFIG.buffetBookingInfo || [];

  const [guests, setGuests] = useState(50);
  const [activeCourseByCard, setActiveCourseByCard] = useState({});
  const [folioBuffet, setFolioBuffet] = useState(null);
  const [showTermsMobile, setShowTermsMobile] = useState(false);

  if (buffets.length === 0) return null;

  const handleBookBuffet = (buffet) => {
    const courseLines = buffet.courses
      .map((c) => `${c.category}: ${c.items.join(', ')}`)
      .join(' | ');

    applyPresetBooking({
      serviceId: buffet.id,
      guests,
      eventOccasion: `Buffet Experience (${buffet.title})`,
      specialRequests: `Selected Brochure Package ${buffet.number} — ${buffet.title} (KSh ${buffet.pricePerPerson}/person for ${guests} guests). Menu overview: ${courseLines}`,
    });
    navigate('/booking');
  };

  return (
    <section
      id="signature-buffet-collection"
      aria-label="Signature Buffet Collection Brochure"
      className="border-t border-line bg-[#FAF5EC]/75 py-8 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Official Brochure Collection • KSh 1,000 – 3,500 / Person"
            title="Signature"
            highlight="Buffet Experiences"
            subtitle="Four curated 5-course buffet collections celebrating Kenyan heritage, Afro-Arabian flavour, international hotel cuisine, and world-class luxury dining."
          />
        </Reveal>

        {/* Live Guest Count Estimator Control Strip */}
        <div className="mt-6 sm:mt-8 rounded-2xl border border-gold/35 bg-card p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_12px_30px_-18px_rgba(42,33,24,0.14)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext mr-1">
              <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
              Quick Guest Count:
            </span>
            {GUEST_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setGuests(preset)}
                className={`min-h-[38px] rounded-full px-3.5 py-1 text-xs font-semibold transition tabular-nums ${
                  guests === preset
                    ? 'bg-gold text-ink'
                    : 'border border-line bg-bg text-muted hover:border-gold hover:text-ink'
                }`}
              >
                {preset}
                {preset === 30 ? ' (Min)' : ''}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 lg:w-[370px] shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink shrink-0">
              <Users className="h-4 w-4 text-goldtext" aria-hidden="true" />
              <strong className="tabular-nums">{guests}</strong> Guests
            </span>
            <input
              type="range"
              min={30}
              max={400}
              step={5}
              aria-label="Adjust guest count to compare buffet collection pricing"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="flex-1 accent-gold"
            />
          </div>
        </div>

        {/* 4 Bespoke Animated Buffet Experience Cards (2x2 Architectural Grid on md+) */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-7 items-stretch">
          {buffets.map((buffet, bIdx) => {
            const theme = TIER_THEMES[buffet.id] || TIER_THEMES['buffet-kenyan-heritage'];
            const TierIcon = theme.icon;
            const activeCourseIdx = activeCourseByCard[buffet.id] ?? 0;
            const activeCourse = buffet.courses[activeCourseIdx] || buffet.courses[0];
            const totalForGuests = buffet.pricePerPerson * guests;
            const depositForGuests = Math.round(totalForGuests * 0.5);

            return (
              <Reveal key={buffet.id} delay={(bIdx % 2) * 80} className="flex">
                <article
                  style={theme.cardStyle}
                  className={`group relative flex w-full flex-col overflow-hidden rounded-2xl border transition duration-300 ${theme.cardClass}`}
                >
                  {/* Animated Metallic Top Bar */}
                  <div aria-hidden="true" className={`h-1.5 w-full ${theme.topBarClass}`} />

                  {/* Ambient Glow & Inner Hairline Bezel */}
                  <div
                    aria-hidden="true"
                    style={theme.ambientStyle}
                    className="pointer-events-none absolute inset-0"
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-2.5 rounded-[14px] border ${theme.innerFrameClass}`}
                  />

                  {/* Live Floating Starlight Constellation */}
                  <BuffetStarsOverlay buffetId={buffet.id} colors={theme.starColors} />

                  {/* Framed Culinary Photography Strip */}
                  <div className="relative h-44 sm:h-52 overflow-hidden border-b border-current/10 bg-ink">
                    <SafeImage
                      src={buffet.image}
                      alt={buffet.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#14110d]/85 via-[#14110d]/25 to-transparent"
                    />

                    {/* Top Corner Edition Number & Badge */}
                    <div className="absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#14110d]/80 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#f6efdf] backdrop-blur-xs">
                        <TierIcon className="pkg-emblem-float h-3.5 w-3.5 text-[#e0b94a]" aria-hidden="true" />
                        <span>EDITION {buffet.number}</span>
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xs ${theme.badgeClass}`}
                      >
                        {buffet.badge}
                      </span>
                    </div>

                    {/* Floating Per-Person Rate Plaque */}
                    <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-[22px] font-semibold text-white leading-tight drop-shadow-xs">
                          {buffet.title}
                        </h3>
                      </div>

                      <div
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-right shadow-sm backdrop-blur-xs ${theme.pricePillClass}`}
                      >
                        <p className="text-sm sm:text-base font-bold tabular-nums leading-none">
                          {formatKES(buffet.pricePerPerson)}
                        </p>
                        <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest opacity-80">
                          Per Person
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Card Body */}
                  <div className="relative z-10 flex flex-1 flex-col p-4 sm:p-6">
                    <p className={`text-xs sm:text-[13px] italic leading-relaxed ${theme.mutedText}`}>
                      &ldquo;{buffet.tagline}&rdquo;
                    </p>

                    {/* Interactive Course Explorer Pills */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${theme.accentText}`}>
                          Tap Course to Preview ({buffet.courses.length} Courses)
                        </span>
                        <span className={`text-[11px] font-medium ${theme.mutedText}`}>
                          Min. {buffet.minGuests} guests
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {buffet.courses.map((course, cIdx) => {
                          const isSelected = activeCourseIdx === cIdx;
                          return (
                            <button
                              key={`${buffet.id}-${course.category}`}
                              type="button"
                              onClick={() =>
                                setActiveCourseByCard((prev) => ({ ...prev, [buffet.id]: cIdx }))
                              }
                              className={`min-h-[34px] rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                                isSelected ? theme.tabActiveClass : theme.tabIdleClass
                              }`}
                            >
                              0{cIdx + 1} &bull; {course.category}
                            </button>
                          );
                        })}
                      </div>

                      {/* Animated Course Dish Box */}
                      <div
                        key={`${buffet.id}-course-${activeCourseIdx}`}
                        className={`bf-course-reveal mt-3 rounded-xl border p-3.5 sm:p-4 min-h-[120px] ${theme.boxClass}`}
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-2 mb-2.5">
                          <span className={`text-[11px] font-bold uppercase tracking-[0.14em] ${theme.accentText}`}>
                            {activeCourse.category}
                          </span>
                          <span className={`text-[10px] font-mono ${theme.mutedText}`}>
                            {activeCourse.items.length} selections
                          </span>
                        </div>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5">
                          {activeCourse.items.map((dish) => (
                            <li key={dish} className="flex items-start gap-2 text-xs leading-snug">
                              <Check
                                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${theme.accentText}`}
                                aria-hidden="true"
                              />
                              <span>{dish}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Live Event Estimate Strip */}
                    <div
                      className={`mt-4 rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs ${theme.boxClass}`}
                    >
                      <div>
                        <span className={`block text-[10px] uppercase tracking-wider ${theme.mutedText}`}>
                          Estimate for {guests} Guests
                        </span>
                        <span className={`text-base sm:text-lg font-bold tabular-nums ${theme.accentText}`}>
                          {formatKES(totalForGuests)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`block text-[10px] uppercase tracking-wider ${theme.mutedText}`}>
                          50% Deposit Lock
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatKES(depositForGuests)}
                        </span>
                      </div>
                    </div>

                    {/* Dual CTA Row */}
                    <div className="mt-4 pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setFolioBuffet(buffet)}
                        className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition ${theme.secondaryBtnClass}`}
                      >
                        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Full 5-Course Menu</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBookBuffet(buffet)}
                        className={`flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-semibold transition ${theme.ctaClass}`}
                      >
                        <CalendarCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Reserve {buffet.shortTitle}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Brochure Page 4: Booking & Service Information Panel */}
        <div className="mt-8 sm:mt-10 rounded-2xl border border-line bg-card p-4 sm:p-7 shadow-[0_12px_32px_-18px_rgba(42,33,24,0.12)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-goldtext">
                <Info className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                  Good Food. Memorable Moments.
                </p>
                <h3 className="text-base sm:text-xl font-semibold text-ink">
                  Buffet Booking &amp; Service Information
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTermsMobile((v) => !v)}
              aria-expanded={showTermsMobile}
              className="sm:hidden inline-flex min-h-[40px] items-center gap-1 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-goldtext"
            >
              <span>{showTermsMobile ? 'Hide' : 'Details'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showTermsMobile ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          <div
            className={`mt-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 ${
              showTermsMobile ? 'grid' : 'hidden sm:grid'
            }`}
          >
            {bookingNotes.map((note) => (
              <div
                key={note.label}
                className="rounded-xl border border-line bg-bg/75 p-3.5 sm:p-4"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-goldtext">
                  {note.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{note.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Interactive Double-Page Brochure Tasting Folio Modal */}
      {folioBuffet && (
        <BuffetFolioModal
          buffet={folioBuffet}
          guests={guests}
          onChangeGuests={setGuests}
          onClose={() => setFolioBuffet(null)}
          onBookBuffet={handleBookBuffet}
        />
      )}
    </section>
  );
}

