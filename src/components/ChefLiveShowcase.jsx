import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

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
 * Twin Side-by-Side Luxury Video Card used inside ChefLiveShowcase
 */
function LuxuryReelCard({
  reel,
  videoElRef,
  state,
  isFocused,
  onFocus,
  onTogglePlay,
  onToggleMute,
  onSeek,
  onExpand,
  onPlayState,
  onMetaLoaded,
  onTimeUpdate,
}) {
  const chapters = reel.chapters;
  const activeIdx = Math.max(
    0,
    chapters.findIndex((ch, idx) => {
      const isLast = idx === chapters.length - 1;
      return state.currentTime >= ch.start && (isLast || state.currentTime < ch.end);
    })
  );
  const activeChapter = chapters[activeIdx] || chapters[0];
  const progressPct =
    state.duration > 0 ? Math.min(Math.max((state.currentTime / state.duration) * 100, 0), 100) : 0;

  const handleScrubClick = (event) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    onSeek(ratio * state.duration);
  };

  const handleScrubKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onSeek(state.currentTime + 5);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onSeek(state.currentTime - 5);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onSeek(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      onSeek(state.duration);
    }
  };

  return (
    <div
      onClick={onFocus}
      className={`relative mx-auto h-full w-full transition duration-300 ${
        isFocused ? 'opacity-100' : 'opacity-90 hover:opacity-100'
      }`}
    >
      {/* Ambient Gold/Crimson Halo */}
      <div
        aria-hidden="true"
        className={`animate-aura-breath pointer-events-none absolute -inset-2 rounded-[2rem] bg-gradient-to-tr from-[#C8102E]/26 via-[#D4AF37]/24 to-[#F3DA82]/14 blur-xl transition-opacity ${
          isFocused ? 'opacity-100' : 'opacity-50'
        }`}
      />

      {/* Slim Rotating Champagne-Gold Rim */}
      <div
        className={`relative rounded-[1.75rem] p-[1.5px] shadow-[0_24px_70px_rgba(0,0,0,0.9)] transition ${
          isFocused
            ? 'cinema-gold-ring'
            : 'bg-gradient-to-b from-[#D4AF37]/45 via-white/15 to-[#D4AF37]/30'
        }`}
      >
        <div className="relative aspect-[4/5] lg:aspect-[9/16] w-full overflow-hidden rounded-[calc(1.75rem-1.5px)] bg-[#080706]">
          <video
            ref={videoElRef}
            src={reel.src}
            poster={reel.poster || undefined}
            muted={state.muted}
            loop
            playsInline
            preload="metadata"
            onClick={(e) => {
              e.stopPropagation();
              onFocus();
              onTogglePlay();
            }}
            onPlay={() => onPlayState(true)}
            onPause={() => onPlayState(false)}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                onMetaLoaded(e.currentTarget.duration);
              }
            }}
            onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
            aria-label={reel.ariaLabel}
            className="h-full w-full cursor-pointer object-cover object-[50%_36%] lg:object-center"
          />

          {/* Jewelry-Grade Inner Hairline & Top Glass Specular Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] z-10 rounded-[calc(1.75rem-7px)] border border-[#F3DA82]/18"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
          />

          {/* Silky Edge-to-Edge Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/62 via-transparent via-32% to-[#0A0A0A]/94"
          />

          {/* Center Play Button When Paused */}
          {!state.playing && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFocus();
                onTogglePlay();
              }}
              aria-label={`Play ${reel.shortLabel}`}
              className="absolute inset-0 z-20 m-auto flex h-13 w-13 items-center justify-center rounded-full border border-[#D4AF37]/75 bg-[#0A0A0A]/75 text-[#F3DA82] backdrop-blur-md shadow-[0_0_32px_rgba(212,175,55,0.45)] transition hover:scale-105 hover:bg-[#D4AF37] hover:text-[#0A0A0A]"
            >
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </button>
          )}

          {/* Top Floating Pill + Sound EQ + Fullscreen */}
          <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/80 px-2.5 py-1 backdrop-blur-xl shadow-md">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8102E] opacity-80" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C8102E]" />
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3DA82]">
                {reel.badge}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocus();
                  onToggleMute();
                }}
                aria-label={state.muted ? `Unmute ${reel.shortLabel}` : `Mute ${reel.shortLabel}`}
                className={`flex h-8 items-center justify-center gap-1 rounded-full border px-2 backdrop-blur-xl transition ${
                  !state.muted
                    ? 'border-[#D4AF37]/75 bg-[#D4AF37]/25 text-[#F3DA82]'
                    : 'border-white/20 bg-[#0A0A0A]/75 text-white hover:border-[#D4AF37] hover:text-[#F3DA82]'
                }`}
              >
                {state.muted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
                      <span
                        className="animate-eq-bar h-full w-[2px] rounded-full bg-[#F3DA82]"
                        style={{ animationDelay: '0ms' }}
                      />
                      <span
                        className="animate-eq-bar h-full w-[2px] rounded-full bg-[#D4AF37]"
                        style={{ animationDelay: '180ms' }}
                      />
                      <span
                        className="animate-eq-bar h-full w-[2px] rounded-full bg-[#F3DA82]"
                        style={{ animationDelay: '340ms' }}
                      />
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocus();
                  onExpand();
                }}
                aria-label={`Fullscreen ${reel.shortLabel}`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0A0A0A]/75 text-white backdrop-blur-xl transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Ultra-Clean Bottom Floating Controls + Edge Scrubber */}
          <div className="absolute inset-x-0 bottom-0 z-20 px-3.5 pb-3 pt-8">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onFocus();
                    onTogglePlay();
                  }}
                  aria-label={state.playing ? `Pause ${reel.shortLabel}` : `Play ${reel.shortLabel}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-[#0A0A0A] shadow-md transition hover:brightness-105 active:scale-95"
                >
                  {state.playing ? (
                    <Pause className="h-3 w-3 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-3 w-3 fill-current" />
                  )}
                </button>

                <div key={activeChapter.id} className="animate-scene-caption min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                    {reel.eyebrow}
                  </p>
                  <p className="truncate text-[11px] sm:text-xs font-medium text-white">
                    {activeChapter.title}
                  </p>
                </div>
              </div>

              <span className="shrink-0 font-mono text-[10px] tabular-nums text-white/75">
                {formatClock(state.currentTime)} / {formatClock(state.duration)}
              </span>
            </div>

            <div
              role="slider"
              tabIndex={0}
              aria-label={`${reel.shortLabel} playback position`}
              aria-valuemin={0}
              aria-valuemax={Math.round(state.duration)}
              aria-valuenow={Math.round(state.currentTime)}
              onClick={handleScrubClick}
              onKeyDown={handleScrubKeyDown}
              className="group/scrub relative mt-2 flex h-3.5 cursor-pointer items-center"
            >
              <div className="relative h-[3px] group-hover/scrub:h-1.5 w-full overflow-hidden rounded-full bg-white/20 transition-[height]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82] transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
                {chapters.slice(1).map((ch) => (
                  <span
                    key={ch.id}
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-[2px] bg-[#0A0A0A]/80"
                    style={{ left: `${(ch.start / state.duration) * 100}%` }}
                  />
                ))}
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[#0A0A0A] bg-[#F3DA82] shadow-[0_0_10px_rgba(243,218,130,0.95)] transition-transform group-hover/scrub:scale-125"
                style={{ left: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Super-Premium Twin-Reel Hybrid Live Culinary Cinema Showcase:
 * - Displays BOTH real 9:16 videos side-by-side right next to each other!
 * - Mobile (<lg): Compact one-screen horizontal Swipeable Cinema Deck
 *   (Slide 1: Reel 01 Live Chef • Slide 2: Reel 02 Banquet Buffet • Slide 3: Scenes & Book)
 * - Desktop (lg+): Twin side-by-side 9:16 luxury bezels + right-hand synced chapters panel.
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
        shortLabel: 'Live Chef Reel',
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
        shortLabel: 'Banquet Buffet Reel',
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

  const sectionRef = useRef(null);
  const deckRef = useRef(null);
  const videoRefs = useRef({});
  const userPausedRef = useRef({ chef: false, banquet: false });
  const isInViewRef = useRef(false);
  const modalVideoRef = useRef(null);
  const closeModalBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const [activeReelKey, setActiveReelKey] = useState('chef');
  const [activeSlide, setActiveSlide] = useState(0);
  const [theaterReelKey, setTheaterReelKey] = useState(null);
  const [theaterStartTime, setTheaterStartTime] = useState(0);

  const [reelStates, setReelStates] = useState({
    chef: { playing: false, muted: true, currentTime: 0, duration: 59.87 },
    banquet: { playing: false, muted: true, currentTime: 0, duration: 43.54 },
  });

  // Smart viewport autoplay for both reels
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reels.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        isInViewRef.current = visible;

        reels.forEach((reel) => {
          const vid = videoRefs.current[reel.key];
          if (!vid) return;
          if (visible && !userPausedRef.current[reel.key] && !theaterReelKey) {
            vid.play().catch(() => {});
          } else if (!visible && !vid.paused) {
            vid.pause();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [reels, theaterReelKey]);

  const handleCloseTheater = useCallback(() => {
    const closingKey = theaterReelKey;
    const modalVid = modalVideoRef.current;
    const resumeAt = modalVid ? modalVid.currentTime : theaterStartTime;
    if (modalVid && !modalVid.paused) {
      modalVid.pause();
    }
    setTheaterReelKey(null);

    if (closingKey) {
      const inlineVid = videoRefs.current[closingKey];
      if (inlineVid) {
        try {
          inlineVid.currentTime = resumeAt;
        } catch {
          // Ignore seek errors
        }
        setReelStates((prev) => ({
          ...prev,
          [closingKey]: { ...prev[closingKey], currentTime: resumeAt },
        }));
      }
    }

    if (isInViewRef.current) {
      reels.forEach((reel) => {
        const vid = videoRefs.current[reel.key];
        if (vid && !userPausedRef.current[reel.key]) {
          vid.play().catch(() => {});
        }
      });
    }
  }, [reels, theaterReelKey, theaterStartTime]);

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

  const scrollToSlide = useCallback(
    (slideIndex) => {
      const deck = deckRef.current;
      if (!deck) return;
      const totalSlides = reels.length + 1;
      const maxScroll = Math.max(deck.scrollWidth - deck.clientWidth, 0);
      const targetLeft =
        totalSlides <= 1 ? 0 : (maxScroll * slideIndex) / Math.max(totalSlides - 1, 1);
      deck.scrollTo({ left: targetLeft, behavior: 'smooth' });
      setActiveSlide(slideIndex);
      if (reels[slideIndex]) {
        setActiveReelKey(reels[slideIndex].key);
      }
    },
    [reels]
  );

  const handleDeckScroll = useCallback(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const maxScroll = deck.scrollWidth - deck.clientWidth;
    if (maxScroll <= 16) return;
    const totalSlides = reels.length + 1;
    const approx = Math.round((deck.scrollLeft / maxScroll) * (totalSlides - 1));
    const clamped = Math.min(Math.max(approx, 0), totalSlides - 1);
    setActiveSlide((prev) => (prev === clamped ? prev : clamped));
    if (reels[clamped]) {
      setActiveReelKey(reels[clamped].key);
    }
  }, [reels]);

  const handleTogglePlay = useCallback((key) => {
    const vid = videoRefs.current[key];
    if (!vid) return;
    if (vid.paused) {
      userPausedRef.current[key] = false;
      vid.play().catch(() => {});
    } else {
      userPausedRef.current[key] = true;
      vid.pause();
    }
  }, []);

  const handleToggleMute = useCallback((key) => {
    const targetVid = videoRefs.current[key];
    if (!targetVid) return;

    setReelStates((prev) => {
      const nextMuted = !prev[key].muted;
      const nextState = { ...prev };

      // Ensure only one reel plays audio at a time
      Object.keys(nextState).forEach((k) => {
        const v = videoRefs.current[k];
        if (k === key) {
          if (v) {
            v.muted = nextMuted;
            if (!nextMuted && v.paused) {
              userPausedRef.current[k] = false;
              v.play().catch(() => {});
            }
          }
          nextState[k] = { ...nextState[k], muted: nextMuted };
        } else if (!nextMuted) {
          if (v) v.muted = true;
          nextState[k] = { ...nextState[k], muted: true };
        }
      });

      return nextState;
    });
  }, []);

  const handleSeek = useCallback(
    (key, seconds, focusSlideOnMobile = false) => {
      const vid = videoRefs.current[key];
      if (!vid) return;
      const maxDur =
        Number.isFinite(vid.duration) && vid.duration > 0
          ? vid.duration
          : reelStates[key]?.duration || 50;
      const clamped = Math.min(Math.max(seconds, 0), Math.max(maxDur - 0.1, 0));
      vid.currentTime = clamped;
      userPausedRef.current[key] = false;
      vid.play().catch(() => {});
      setReelStates((prev) => ({
        ...prev,
        [key]: { ...prev[key], currentTime: clamped },
      }));

      if (focusSlideOnMobile && typeof window !== 'undefined' && window.innerWidth < 1024) {
        const slideIdx = reels.findIndex((r) => r.key === key);
        if (slideIdx >= 0) scrollToSlide(slideIdx);
      }
    },
    [reelStates, reels, scrollToSlide]
  );

  const handleOpenTheater = useCallback(
    (key) => {
      const vid = videoRefs.current[key];
      const resumeAt = vid ? vid.currentTime : reelStates[key]?.currentTime || 0;
      reels.forEach((r) => {
        const v = videoRefs.current[r.key];
        if (v && !v.paused) v.pause();
      });
      setTheaterStartTime(resumeAt);
      setTheaterReelKey(key);
    },
    [reelStates, reels]
  );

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
  const activeState = reelStates[activeReel.key] || reelStates.chef;
  const activeChapters = activeReel.chapters;
  const activeChapterIdx = Math.max(
    0,
    activeChapters.findIndex((ch, idx) => {
      const isLast = idx === activeChapters.length - 1;
      return activeState.currentTime >= ch.start && (isLast || activeState.currentTime < ch.end);
    })
  );
  const theaterReel = reels.find((r) => r.key === theaterReelKey) || null;

  return (
    <section
      id="live-kitchen-cinema"
      ref={sectionRef}
      aria-label="Dynamite Signature live culinary cinema showcase"
      className="relative overflow-hidden bg-[#0A0A0A] py-10 sm:py-14 lg:py-20 scroll-mt-20"
    >
      <div className="gold-hairline absolute inset-x-0 top-0" />

      {/* Atmospheric Full-Bleed Aura Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {activeReel.poster && (
          <img
            src={activeReel.poster}
            alt=""
            loading="lazy"
            className="h-full w-full scale-125 object-cover opacity-[0.12] blur-3xl saturate-125"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, #0A0A0A 0%, rgba(10,10,10,0.68) 22%, rgba(10,10,10,0.78) 78%, #0A0A0A 100%)',
          }}
        />
        <div
          className="animate-aura-breath absolute -left-24 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(200,16,46,0.12) 48%, transparent 72%)',
          }}
        />
        <div
          className="animate-aura-breath absolute -right-24 top-1/3 h-[340px] w-[340px] rounded-full blur-3xl"
          style={{
            animationDelay: '3.2s',
            background:
              'radial-gradient(circle, rgba(200,16,46,0.16) 0%, rgba(212,175,55,0.12) 45%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Compact Mobile / Tablet Header */}
        <div className="mb-4 flex items-end justify-between gap-3 lg:hidden">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              <span className="h-px w-4 bg-gradient-to-r from-transparent to-[#D4AF37]" />
              <span>Live Culinary Cinema</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C8102E]" />
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold leading-tight text-white">
              Live Kitchen <span className="text-gold-gradient italic">&amp; Banquets</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => scrollToSlide((activeSlide + 1) % (reels.length + 1))}
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/35 bg-[#12100E]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3DA82] backdrop-blur-md transition active:scale-95"
          >
            <span>Next Reel</span>
            <ArrowRight className="h-3 w-3 animate-swipe-nudge" />
          </button>
        </div>

        {/* Mobile/Tablet: Horizontal 3-Slide Snap Deck (Video 1 | Video 2 | Scenes)
            Desktop (lg+): 12-Col Grid -> Twin Side-by-Side Videos (7 cols) + Interactive Story (5 cols) */}
        <div
          ref={deckRef}
          onScroll={handleDeckScroll}
          className="flex items-stretch overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3.5 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible lg:grid lg:grid-cols-12 lg:gap-8 xl:gap-10 lg:items-center"
        >
          {/* Twin Side-by-Side Reels (contents on mobile so each video is its own snap slide; 2-col grid on lg+) */}
          <div className="contents lg:grid lg:col-span-7 lg:grid-cols-2 lg:gap-4 xl:gap-5">
            {reels.map((reel, idx) => (
              <div
                key={reel.key}
                className="w-[80vw] max-w-[335px] shrink-0 snap-center lg:w-auto lg:max-w-none"
              >
                <Reveal delay={idx * 70} className="h-full">
                  <LuxuryReelCard
                    reel={reel}
                    videoElRef={(node) => {
                      videoRefs.current[reel.key] = node;
                    }}
                    state={reelStates[reel.key]}
                    isFocused={activeReel.key === reel.key}
                    onFocus={() => setActiveReelKey(reel.key)}
                    onTogglePlay={() => handleTogglePlay(reel.key)}
                    onToggleMute={() => handleToggleMute(reel.key)}
                    onSeek={(sec) => handleSeek(reel.key, sec, false)}
                    onExpand={() => handleOpenTheater(reel.key)}
                    onPlayState={(playing) =>
                      setReelStates((prev) => ({
                        ...prev,
                        [reel.key]: { ...prev[reel.key], playing },
                      }))
                    }
                    onMetaLoaded={(dur) =>
                      setReelStates((prev) => ({
                        ...prev,
                        [reel.key]: { ...prev[reel.key], duration: dur },
                      }))
                    }
                    onTimeUpdate={(t) =>
                      setReelStates((prev) => ({
                        ...prev,
                        [reel.key]: { ...prev[reel.key], currentTime: t },
                      }))
                    }
                  />
                </Reveal>
              </div>
            ))}
          </div>

          {/* Slide 3 (Mobile) / Right Editorial Story & Synced Scenes Panel (Desktop 5 cols) */}
          <div className="w-[82vw] max-w-[345px] shrink-0 snap-center lg:w-auto lg:max-w-none lg:col-span-5 flex">
            <Reveal
              delay={120}
              className="flex w-full flex-col justify-between rounded-[1.75rem] border border-[#D4AF37]/30 bg-gradient-to-b from-[#161310]/95 to-[#0E0C0A]/95 p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)] lg:rounded-none lg:border-0 lg:bg-none lg:p-0 lg:shadow-none lg:gap-5"
            >
              {/* Full Editorial Heading (Desktop Only) */}
              <div className="hidden lg:block">
                <SectionHeading
                  align="left"
                  eyebrow="Live Culinary Cinema"
                  title="Watch Our Craft"
                  highlight="&amp; Banquets Live"
                  subtitle="Two unscripted reels from real Nairobi events — Chef Daniel cooking live on site alongside our gleaming gold-trim banquet presentation."
                />
              </div>

              {/* Reel Switcher Pill Bar (Controls Which Reel's Scenes Are Shown) */}
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0A0A0A]/90 p-1">
                {reels.map((reel) => {
                  const selected = activeReel.key === reel.key;
                  return (
                    <button
                      key={reel.key}
                      type="button"
                      onClick={() => setActiveReelKey(reel.key)}
                      className={`rounded-xl py-2 px-2.5 text-[11px] font-semibold transition ${
                        selected
                          ? 'bg-gold-gradient text-[#0A0A0A]'
                          : 'text-white/70 hover:text-[#F3DA82]'
                      }`}
                    >
                      {reel.tabLabel}
                    </button>
                  );
                })}
              </div>

              {/* Interactive Live-Synced Scene Chapters for Active Reel */}
              <ol className="my-2.5 space-y-2 lg:my-0 lg:space-y-2.5" aria-label="Interactive reel chapters">
                {activeChapters.map((chapter, idx) => {
                  const isActive = idx === activeChapterIdx;
                  const span = Math.max(chapter.end - chapter.start, 1);
                  const chapterProgress = isActive
                    ? Math.min(Math.max(((activeState.currentTime - chapter.start) / span) * 100, 0), 100)
                    : activeState.currentTime >= chapter.end
                      ? 100
                      : 0;

                  return (
                    <li key={`${activeReel.key}-${chapter.id}`}>
                      <button
                        type="button"
                        onClick={() => handleSeek(activeReel.key, chapter.start, true)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`group relative w-full overflow-hidden rounded-xl lg:rounded-2xl border p-3 lg:p-3.5 text-left transition duration-300 ${
                          isActive
                            ? 'border-[#D4AF37]/65 bg-gradient-to-r from-[#1D1711] via-[#16120E] to-[#12100E] shadow-[0_10px_30px_rgba(212,175,55,0.14)]'
                            : 'border-white/10 bg-[#0E0C0A]/80 hover:border-[#D4AF37]/40 hover:bg-[#171411]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tracking-wider transition ${
                              isActive
                                ? 'bg-gold-gradient text-[#0A0A0A]'
                                : 'border border-white/15 bg-[#0A0A0A] text-[#D4AF37]'
                            }`}
                          >
                            {chapter.num}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3
                                className={`truncate text-xs sm:text-sm font-semibold transition ${
                                  isActive ? 'text-[#F3DA82]' : 'text-white group-hover:text-[#F3DA82]'
                                }`}
                              >
                                {chapter.title}
                              </h3>
                              <span className="shrink-0 rounded-full border border-white/10 bg-[#0A0A0A]/80 px-1.5 py-0.5 font-mono text-[9px] text-white/65">
                                {chapter.timeLabel}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-white/65">
                              <span className="lg:hidden">{chapter.shortDetail}</span>
                              <span className="hidden lg:inline">{chapter.detail}</span>
                            </p>
                          </div>
                        </div>

                        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
                          <div
                            className={`h-full transition-[width] duration-200 ${
                              isActive
                                ? 'bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82]'
                                : 'bg-[#D4AF37]/30'
                            }`}
                            style={{ width: `${chapterProgress}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Action Row */}
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleBookLiveStation}
                  className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm"
                >
                  <Flame className="h-4 w-4" />
                  <span>Book Live Station &amp; Banquet</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenTheater(activeReel.key)}
                  className="btn-outline-gold w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium"
                >
                  <Volume2 className="h-4 w-4 text-[#D4AF37]" />
                  <span>Watch {activeReel.shortLabel} Fullscreen</span>
                </button>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Mobile 3-Slide Interactive Pills + Quick Book Link */}
        <div className="mt-4 flex items-center justify-between gap-2 lg:hidden">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Cinema deck slides">
            {[...reels.map((r, i) => ({ idx: i, label: r.tabLabel })), { idx: reels.length, label: '03 Scenes' }].map(
              (tab) => {
                const isSelected = activeSlide === tab.idx;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => scrollToSlide(tab.idx)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
                      isSelected
                        ? 'bg-gold-gradient text-[#0A0A0A] shadow-[0_0_14px_rgba(212,175,55,0.4)]'
                        : 'border border-white/15 bg-[#12100E] text-white/65 hover:text-[#F3DA82]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              }
            )}
          </div>

          <button
            type="button"
            onClick={handleBookLiveStation}
            className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-[#F3DA82] hover:text-white transition"
          >
            <span>Book</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="gold-hairline absolute inset-x-0 bottom-0" />

      {/* Fullscreen Cinema Theater Modal */}
      {theaterReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${theaterReel.shortLabel} fullscreen video`}
          onClick={handleCloseTheater}
          className="animate-cinema-fade fixed inset-0 z-[60] flex items-center justify-center bg-black/92 p-4 sm:p-6 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-cinema-zoom relative flex max-h-[92svh] w-full max-w-[430px] flex-col overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#0D0B09] shadow-[0_30px_100px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C8102E] animate-pulse" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                    {theaterReel.badge}
                  </p>
                  <p className="text-xs font-medium text-white">{theaterReel.eyebrow}</p>
                </div>
              </div>
              <button
                ref={closeModalBtnRef}
                type="button"
                onClick={handleCloseTheater}
                aria-label="Close fullscreen cinema"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex-1 bg-black overflow-hidden">
              <video
                ref={modalVideoRef}
                src={theaterReel.src}
                poster={theaterReel.poster || undefined}
                controls
                playsInline
                loop
                className="h-full max-h-[72svh] w-full object-contain bg-black"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#12100E] px-4 py-3">
              <p className="text-[11px] text-white/70 leading-snug">
                Bring this exact culinary experience to your event across Nairobi &amp; East Africa.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleCloseTheater();
                  handleBookLiveStation();
                }}
                className="btn-gold shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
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
