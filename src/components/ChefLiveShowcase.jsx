import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Flame,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import SafeImage from './SafeImage';

const REEL_CHAPTERS = {
  chef: [
    {
      id: 'aromatics',
      num: '01',
      timeLabel: '0:00',
      start: 0,
      end: 20,
      title: 'Wok Heat & Fresh Aromatics',
      shortDetail: 'Hot-pan glaze infused with hand-chopped Kenyan herbs.',
      detail:
        'Oil glazes the hot pan as Chef Daniel infuses hand-chopped Kenyan herbs straight from our outdoor mise en place.',
    },
    {
      id: 'simmer',
      num: '02',
      timeLabel: '0:20',
      start: 20,
      end: 49,
      title: 'Signature Sauce & Live Toss',
      shortDetail: 'Spiced tomato-herb reduction tossed live with steaming penne.',
      detail:
        'Rich spiced tomato-herb reduction simmers to perfection before steaming penne is folded live before your guests.',
    },
    {
      id: 'plating',
      num: '03',
      timeLabel: '0:49',
      start: 49,
      end: 60,
      title: 'Artisanal Plating & Finish',
      shortDetail: 'Aged cheese & crisp fresh basil handed straight to guests.',
      detail:
        'Dusted with aged cheese, crowned with fresh basil, and handed piping hot straight from the live chef station.',
    },
  ],
  banquet: [
    {
      id: 'rice-setup',
      num: '01',
      timeLabel: '0:00',
      start: 0,
      end: 11,
      title: 'Rose-Petal Table & Fragrant Rice',
      shortDetail: 'Polished roll-top chafers, rose petals & stacked porcelain.',
      detail:
        'Gold-handled roll-top chafers filled with steaming vegetable rice, rose petals on obsidian linen, and crisp white porcelain.',
    },
    {
      id: 'roast-veg',
      num: '02',
      timeLabel: '0:11',
      start: 11,
      end: 32,
      title: 'Golden Roast Potatoes & Garden Veg',
      shortDetail: 'Herb-roasted potatoes & vibrant steamed broccoli medley.',
      detail:
        'Golden herb-roasted potatoes and crisp garden-fresh steamed broccoli, cauliflower, and carrots presented piping hot.',
    },
    {
      id: 'fish-finale',
      num: '03',
      timeLabel: '0:32',
      start: 32,
      end: 44,
      title: 'Pan-Fried Lemon Fish Showcase',
      shortDetail: 'Golden seared fillets with citrus wheels in saffron butter.',
      detail:
        'Signature pan-seared fish fillets resting in rich lemon-saffron cream inside gleaming brass-trimmed banquet service.',
    },
  ],
};

function formatClock(seconds) {
  const safe = Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Editorial Cinema Preview Card (Option E) — uniform 4:3 poster stage with
 * crisp gold Play button; tapping opens the fullscreen 9:16 Cinema Theater modal.
 */
function CinemaPreviewCard({ reel, isFocused, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(reel.key, 0)}
      aria-label={`Play ${reel.shortLabel} in fullscreen theater`}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card text-left transition duration-200 hover:border-gold focus:outline-none focus:ring-2 focus:ring-goldtext ${
        isFocused ? 'border-gold' : 'border-line'
      }`}
    >
      <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-ink">
        <SafeImage
          src={reel.poster}
          alt={reel.ariaLabel}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-ink/35"
        />

        {/* Top Badge + Fullscreen Cue */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-card">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            <span>{reel.badge}</span>
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-card/30 bg-ink/80 text-card transition group-hover:border-gold group-hover:text-gold">
            <Maximize2 className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Center Play Button */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-13 w-13 items-center justify-center rounded-full border border-gold bg-ink/85 text-gold transition duration-200 group-hover:scale-105 group-hover:bg-gold group-hover:text-ink">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>

        {/* Bottom Duration Pill */}
        <div className="absolute bottom-2.5 right-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-0.5 font-mono text-[10px] text-card">
            <Clock className="h-3 w-3 text-gold" />
            {formatClock(reel.defaultDuration)}
          </span>
        </div>
      </div>

      {/* Card Footer */}
      <div className="flex flex-1 flex-col justify-between border-t border-line p-3.5 sm:p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-goldtext">
            {reel.eyebrow}
          </p>
          <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-ink group-hover:text-goldtext transition leading-snug">
            {reel.shortLabel}
          </h3>
          <p className="mt-1 text-xs text-muted line-clamp-2">
            {reel.chapters[0]?.shortDetail}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-xs">
          <span className="text-muted">{reel.chapters.length} Scenes</span>
          <span className="inline-flex items-center gap-1 font-semibold text-goldtext">
            <span>Watch Reel</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </button>
  );
}

/**
 * Live Culinary Cinema Showcase (Option E: Editorial Preview Cards + Instant Fullscreen Theater Modal)
 */
export default function ChefLiveShowcase() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const { brand, images } = SITE_CONFIG;

  const reels = useMemo(() => {
    const list = [];
    if (images.about.chefActionVideo) {
      list.push({
        key: 'chef',
        badge: 'Reel 01 • Live Chef',
        eyebrow: 'Live Cooking Station',
        shortLabel: 'Chef Daniel Live Station',
        tabLabel: '01 Live Chef',
        src: images.about.chefActionVideo,
        poster: images.about.chefActionPoster || '',
        defaultDuration: 59.87,
        ariaLabel: `${brand.founderName} cooking live at an outdoor catering station in Nairobi`,
        chapters: REEL_CHAPTERS.chef,
      });
    }
    if (images.about.banquetShowcaseVideo) {
      list.push({
        key: 'banquet',
        badge: 'Reel 02 • Banquet',
        eyebrow: 'Gold-Trim Buffet',
        shortLabel: 'Gold-Trim Banquet Buffet',
        tabLabel: '02 Banquet',
        src: images.about.banquetShowcaseVideo,
        poster: images.about.banquetShowcasePoster || '',
        defaultDuration: 43.54,
        ariaLabel: 'Dynamite Signature luxury gold-trim chafing buffet showcase',
        chapters: REEL_CHAPTERS.banquet,
      });
    }
    return list;
  }, [
    brand.founderName,
    images.about.chefActionVideo,
    images.about.chefActionPoster,
    images.about.banquetShowcaseVideo,
    images.about.banquetShowcasePoster,
  ]);

  const modalVideoRef = useRef(null);
  const closeModalBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const [activeReelKey, setActiveReelKey] = useState('chef');
  const [theaterReelKey, setTheaterReelKey] = useState(null);
  const [theaterStartTime, setTheaterStartTime] = useState(0);
  const [modalCurrentTime, setModalCurrentTime] = useState(0);

  const handleCloseTheater = useCallback(() => {
    const modalVid = modalVideoRef.current;
    if (modalVid && !modalVid.paused) {
      modalVid.pause();
    }
    setTheaterReelKey(null);
  }, []);

  useEffect(() => {
    if (!theaterReelKey) return undefined;

    previousFocusRef.current = document.activeElement;
    closeModalBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleCloseTheater();
    };
    window.addEventListener('keydown', onKeyDown);

    const modalVid = modalVideoRef.current;
    if (modalVid) {
      const seekAndPlay = () => {
        try {
          modalVid.currentTime = theaterStartTime;
        } catch {
          // Ignore seek error before metadata loads
        }
        modalVid.muted = false;
        modalVid.play().catch(() => {});
      };
      if (modalVid.readyState >= 1) seekAndPlay();
      else modalVid.addEventListener('loadedmetadata', seekAndPlay, { once: true });
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [theaterReelKey, theaterStartTime, handleCloseTheater]);

  const handleOpenTheater = useCallback((key, startSeconds = 0) => {
    setActiveReelKey(key);
    setTheaterStartTime(startSeconds);
    setModalCurrentTime(startSeconds);
    setTheaterReelKey(key);
  }, []);

  const handleModalSeek = useCallback((seconds) => {
    const vid = modalVideoRef.current;
    if (!vid) return;
    try {
      vid.currentTime = seconds;
      vid.play().catch(() => {});
    } catch {
      // Ignore seek errors
    }
  }, []);

  const handleBookLiveStation = useCallback(() => {
    applyPresetBooking({
      serviceId: 'outdoor-bbq',
      extraIds: ['live-grill-theatre'],
      guests: 60,
      eventOccasion: 'Garden Celebration / Live Chef Station',
      specialRequests:
        'Interested in booking Chef Daniel Evans, a live cooking station & luxury gold-trim chafing banquet setup.',
    });
    navigate('/booking');
  }, [applyPresetBooking, navigate]);

  if (reels.length === 0) return null;

  const activeReel = reels.find((r) => r.key === activeReelKey) || reels[0];
  const activeChapters = activeReel.chapters;
  const theaterReel = reels.find((r) => r.key === theaterReelKey) || null;

  return (
    <section
      id="live-kitchen-cinema"
      aria-label="Dynamite Signature live culinary cinema showcase"
      className="relative overflow-hidden bg-bg border-b border-line py-6 sm:py-16 lg:py-20 scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Mobile / Tablet Heading */}
        <div className="mb-4 lg:hidden">
          <SectionHeading
            align="left"
            eyebrow="Live Culinary Cinema"
            title="Watch Our Craft"
            highlight="&amp; Banquets Live"
            subtitle="Tap either reel to watch in fullscreen theater with sound and scene chapters."
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 xl:gap-10 items-center">
          {/* Left: 2 Editorial Preview Cards (Side-by-Side on sm+, Stacked or 2-Col Compact on Mobile) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
            {reels.map((reel, idx) => (
              <Reveal key={reel.key} delay={idx * 60} className="h-full">
                <CinemaPreviewCard
                  reel={reel}
                  isFocused={activeReel.key === reel.key}
                  onOpen={handleOpenTheater}
                />
              </Reveal>
            ))}
          </div>

          {/* Right: Scene Chapters & Booking CTA */}
          <div className="lg:col-span-5">
            <Reveal
              delay={100}
              className="flex flex-col justify-between rounded-2xl border border-line bg-card p-4 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 gap-4 sm:gap-5"
            >
              <div className="hidden lg:block">
                <SectionHeading
                  align="left"
                  eyebrow="Live Culinary Cinema"
                  title="Watch Our Craft"
                  highlight="&amp; Banquets Live"
                  subtitle="Two unscripted reels from real Nairobi events — Chef Daniel cooking live on site alongside our gleaming gold-trim banquet presentation."
                />
              </div>

              {/* Reel Switcher Pill Bar */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-bg p-1">
                {reels.map((reel) => {
                  const selected = activeReel.key === reel.key;
                  return (
                    <button
                      key={reel.key}
                      type="button"
                      onClick={() => setActiveReelKey(reel.key)}
                      className={`min-h-[42px] rounded-lg py-2 px-2.5 text-xs font-semibold transition ${
                        selected ? 'bg-gold text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {reel.tabLabel}
                    </button>
                  );
                })}
              </div>

              {/* Clickable Scene Chapters (Tap to Launch Theater at Timestamp) */}
              <ol className="space-y-2" aria-label="Interactive reel chapters">
                {activeChapters.map((chapter) => (
                  <li key={`${activeReel.key}-${chapter.id}`}>
                    <button
                      type="button"
                      onClick={() => handleOpenTheater(activeReel.key, chapter.start)}
                      className="group flex w-full items-start gap-2.5 rounded-xl border border-line bg-bg p-3 text-left transition hover:border-gold hover:bg-card"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-[11px] font-bold text-goldtext group-hover:bg-gold group-hover:text-ink transition">
                        {chapter.num}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-xs sm:text-sm font-semibold text-ink group-hover:text-goldtext transition">
                            {chapter.title}
                          </h3>
                          <span className="shrink-0 rounded-full border border-line bg-card px-2 py-0.5 font-mono text-[10px] text-muted">
                            {chapter.timeLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-muted line-clamp-2">
                          <span className="lg:hidden">{chapter.shortDetail}</span>
                          <span className="hidden lg:inline">{chapter.detail}</span>
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ol>

              {/* Action Row */}
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleBookLiveStation}
                  className="btn-gold w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm"
                >
                  <Flame className="h-4 w-4" />
                  <span>Book Live Station &amp; Banquet</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Fullscreen 9:16 Cinema Theater Modal */}
      {theaterReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${theaterReel.shortLabel} fullscreen video`}
          onClick={handleCloseTheater}
          className="animate-cinema-fade fixed inset-0 z-[60] flex items-center justify-center bg-ink/85 p-3 sm:p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-cinema-zoom relative flex max-h-[94svh] w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-line bg-card text-ink"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-gold" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                    {theaterReel.badge}
                  </p>
                  <p className="text-xs font-medium text-ink">{theaterReel.eyebrow}</p>
                </div>
              </div>
              <button
                ref={closeModalBtnRef}
                type="button"
                onClick={handleCloseTheater}
                aria-label="Close fullscreen cinema"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-bg text-ink transition hover:border-gold hover:text-goldtext"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex-1 bg-ink overflow-hidden">
              <video
                ref={modalVideoRef}
                src={theaterReel.src}
                poster={theaterReel.poster || undefined}
                controls
                playsInline
                loop
                onTimeUpdate={(e) => setModalCurrentTime(e.currentTarget.currentTime)}
                className="h-full max-h-[62svh] w-full object-contain bg-ink"
              />
            </div>

            {/* Clickable Scene Chapters inside Theater Modal */}
            <div className="flex overflow-x-auto no-scrollbar gap-1.5 border-t border-line bg-card px-3 py-2.5">
              {theaterReel.chapters.map((ch, idx) => {
                const isLast = idx === theaterReel.chapters.length - 1;
                const active =
                  modalCurrentTime >= ch.start && (isLast || modalCurrentTime < ch.end);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleModalSeek(ch.start)}
                    className={`shrink-0 min-h-[36px] rounded-full px-3 py-1 text-[11px] font-medium transition ${
                      active
                        ? 'bg-gold text-ink font-semibold'
                        : 'border border-line bg-bg text-muted hover:text-ink'
                    }`}
                  >
                    {ch.timeLabel} &bull; {ch.title.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line bg-bg px-4 py-3 safe-bottom">
              <p className="text-[11px] text-muted leading-snug">
                Bring this exact culinary experience to your event across Nairobi &amp; East Africa.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleCloseTheater();
                  handleBookLiveStation();
                }}
                className="btn-gold shrink-0 min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <span>Reserve</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
