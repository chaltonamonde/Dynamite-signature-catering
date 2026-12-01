import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChefHat,
  Flame,
  MapPin,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

const LIVE_CHAPTERS = [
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
];

const THEATRE_HIGHLIGHTS = [
  {
    icon: Flame,
    label: 'Cooked Live',
    value: 'To Order On Site',
  },
  {
    icon: ChefHat,
    label: 'Chef-Led',
    value: 'Uniformed Brigade',
  },
  {
    icon: MapPin,
    label: 'Any Venue',
    value: 'Nairobi & Beyond',
  },
];

function formatClock(seconds) {
  const safe = Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Super-Premium Hybrid Live Video Showcase:
 * - Mobile (<lg): Compact, one-screen horizontal Swipeable Cinema Deck
 *   (Slide 1: Jewelry-Grade 4:5 Live Video Card; Slide 2: Interactive Scene
 *   Jumpers & Instant Booking Card) so vertical scrolling stays short and crisp.
 * - Desktop (lg+): Full 2-column atmospheric Cinema Theatre with 9:16 portrait
 *   bezel, rotating champagne-gold rim, 3D micro-tilt, synced chapters, and
 *   Fullscreen Sound Theater Modal.
 */
export default function ChefLiveShowcase() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const { brand, images } = SITE_CONFIG;

  const videoSrc = (images.about.chefActionVideo || '').trim();
  const posterSrc = (images.about.chefActionPoster || '').trim();

  const sectionRef = useRef(null);
  const deckRef = useRef(null);
  const videoRef = useRef(null);
  const modalVideoRef = useRef(null);
  const closeModalBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const stageTiltRef = useRef(null);
  const tiltRafRef = useRef(0);
  const userPausedRef = useRef(false);
  const isInViewRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(59.87);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isTheaterOpen, setIsTheaterOpen] = useState(false);
  const [theaterStartTime, setTheaterStartTime] = useState(0);

  // Smart viewport autoplay: plays smoothly when scrolled into view, pauses offscreen
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || !videoSrc || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        isInViewRef.current = visible;
        const vid = videoRef.current;
        if (!vid) return;

        if (visible && !userPausedRef.current && !isTheaterOpen) {
          vid.play().catch(() => {});
        } else if (!visible && !vid.paused) {
          vid.pause();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [videoSrc, isTheaterOpen]);

  const handleCloseTheater = useCallback(() => {
    const modalVid = modalVideoRef.current;
    const inlineVid = videoRef.current;
    const resumeAt = modalVid ? modalVid.currentTime : theaterStartTime;
    if (modalVid && !modalVid.paused) {
      modalVid.pause();
    }
    setIsTheaterOpen(false);

    if (inlineVid) {
      try {
        inlineVid.currentTime = resumeAt;
      } catch {
        // Ignore if metadata unavailable
      }
      setCurrentTime(resumeAt);
      if (isInViewRef.current && !userPausedRef.current) {
        inlineVid.play().catch(() => {});
      }
    }
  }, [theaterStartTime]);

  // Manage fullscreen theater modal body lock, Escape key, focus restore, and seamless timestamp sync
  useEffect(() => {
    if (!isTheaterOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    closeModalBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleCloseTheater();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    const modalVid = modalVideoRef.current;
    if (modalVid) {
      const seekAndPlay = () => {
        try {
          modalVid.currentTime = theaterStartTime;
        } catch {
          // Ignore seek errors before metadata is loaded
        }
        modalVid.muted = false;
        modalVid.play().catch(() => {});
      };

      if (modalVid.readyState >= 1) {
        seekAndPlay();
      } else {
        modalVid.addEventListener('loadedmetadata', seekAndPlay, { once: true });
      }
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [isTheaterOpen, theaterStartTime, handleCloseTheater]);

  // Cleanup any pending RAF on unmount
  useEffect(() => {
    return () => {
      if (tiltRafRef.current) {
        window.cancelAnimationFrame(tiltRafRef.current);
      }
    };
  }, []);

  const scrollToSlide = useCallback((slideIndex) => {
    const deck = deckRef.current;
    if (!deck) return;
    const maxScroll = Math.max(deck.scrollWidth - deck.clientWidth, 0);
    deck.scrollTo({
      left: slideIndex === 0 ? 0 : maxScroll,
      behavior: 'smooth',
    });
    setActiveSlide(slideIndex);
  }, []);

  const handleDeckScroll = useCallback(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const maxScroll = deck.scrollWidth - deck.clientWidth;
    if (maxScroll <= 16) return;
    const nextSlide = deck.scrollLeft > maxScroll * 0.45 ? 1 : 0;
    setActiveSlide((prev) => (prev === nextSlide ? prev : nextSlide));
  }, []);

  const handleTogglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      userPausedRef.current = false;
      vid.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      vid.pause();
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !isMuted;
    vid.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && vid.paused) {
      userPausedRef.current = false;
      vid.play().catch(() => {});
    }
  }, [isMuted]);

  const handleJumpToTime = useCallback(
    (targetSeconds, focusVideoOnMobile = false) => {
      const vid = videoRef.current;
      if (!vid) return;
      const maxDur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : duration;
      const clamped = Math.min(Math.max(targetSeconds, 0), Math.max(maxDur - 0.1, 0));
      vid.currentTime = clamped;
      setCurrentTime(clamped);
      userPausedRef.current = false;
      vid.play().catch(() => {});

      if (focusVideoOnMobile && typeof window !== 'undefined' && window.innerWidth < 1024) {
        scrollToSlide(0);
      }
    },
    [duration, scrollToSlide]
  );

  const handleScrubClick = useCallback(
    (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      handleJumpToTime(ratio * duration, false);
    },
    [duration, handleJumpToTime]
  );

  const handleScrubKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleJumpToTime(currentTime + 5, false);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleJumpToTime(currentTime - 5, false);
      } else if (event.key === 'Home') {
        event.preventDefault();
        handleJumpToTime(0, false);
      } else if (event.key === 'End') {
        event.preventDefault();
        handleJumpToTime(duration, false);
      }
    },
    [currentTime, duration, handleJumpToTime]
  );

  const handleOpenTheater = useCallback(() => {
    const inlineVid = videoRef.current;
    const resumeAt = inlineVid ? inlineVid.currentTime : currentTime;
    if (inlineVid && !inlineVid.paused) {
      inlineVid.pause();
    }
    setTheaterStartTime(resumeAt);
    setIsTheaterOpen(true);
  }, [currentTime]);

  const handleBookLiveStation = useCallback(() => {
    applyPresetBooking({
      serviceId: 'outdoor-bbq',
      extraIds: ['live-grill-theatre'],
      guests: 60,
      eventOccasion: 'Garden Celebration / Live Chef Station',
      specialRequests:
        'Interested in booking Chef Daniel Evans & a live on-site cooking station (as featured in the live showcase reel).',
    });
    navigate('/booking');
  }, [applyPresetBooking, navigate]);

  const handleStagePointerMove = useCallback((event) => {
    if (event.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const el = stageTiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (px * 6.5).toFixed(2);
    const rotateX = (-py * 6.5).toFixed(2);

    if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = window.requestAnimationFrame(() => {
      el.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    });
  }, []);

  const handleStagePointerLeave = useCallback(() => {
    const el = stageTiltRef.current;
    if (!el) return;
    if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  }, []);

  if (!videoSrc) return null;

  const activeChapterIndex = Math.max(
    0,
    LIVE_CHAPTERS.findIndex((ch, idx) => {
      const isLast = idx === LIVE_CHAPTERS.length - 1;
      return currentTime >= ch.start && (isLast || currentTime < ch.end);
    })
  );
  const activeChapter = LIVE_CHAPTERS[activeChapterIndex] || LIVE_CHAPTERS[0];
  const progressPct = duration > 0 ? Math.min(Math.max((currentTime / duration) * 100, 0), 100) : 0;

  return (
    <section
      id="live-kitchen-cinema"
      ref={sectionRef}
      aria-label="Chef Daniel Evans live culinary cinema showcase"
      className="relative overflow-hidden bg-[#0A0A0A] py-10 sm:py-14 lg:py-22 scroll-mt-20"
    >
      {/* Top Gold Hairline */}
      <div className="gold-hairline absolute inset-x-0 top-0" />

      {/* =====================================================================
          LAYER 0: ATMOSPHERIC FULL-BLEED CINEMA BACKDROP & BREATHING AURA
         ===================================================================== */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {posterSrc && (
          <img
            src={posterSrc}
            alt=""
            loading="lazy"
            className="h-full w-full scale-125 object-cover opacity-[0.13] blur-3xl saturate-125"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, #0A0A0A 0%, rgba(10,10,10,0.68) 22%, rgba(10,10,10,0.78) 78%, #0A0A0A 100%)',
          }}
        />
        {/* Breathing Gold & Crimson Ambient Orbs */}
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

        {/* Delicate Rising Flame Embers */}
        <span
          className="animate-ember-rise absolute left-[12%] bottom-[18%] h-1.5 w-1.5 rounded-full bg-[#F3DA82]"
          style={{ animationDelay: '0s' }}
        />
        <span
          className="animate-ember-rise absolute left-[38%] bottom-[12%] h-2 w-2 rounded-full bg-[#C8102E]"
          style={{ animationDelay: '1.8s' }}
        />
        <span
          className="animate-ember-rise absolute right-[20%] bottom-[22%] h-1.5 w-1.5 rounded-full bg-[#D4AF37]"
          style={{ animationDelay: '2.4s' }}
        />
        <span
          className="animate-ember-rise absolute right-[10%] top-[28%] h-1.5 w-1.5 rounded-full bg-[#C8102E]"
          style={{ animationDelay: '4.2s' }}
        />
      </div>

      {/* =====================================================================
          LAYER 1: COMPACT MOBILE HEADER + SWIPEABLE CINEMA DECK -> 2-COL DESKTOP
         ===================================================================== */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Compact Mobile / Tablet Header (keeps section height short and punchy) */}
        <div className="mb-4 flex items-end justify-between gap-3 lg:hidden">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              <span className="h-px w-4 bg-gradient-to-r from-transparent to-[#D4AF37]" />
              <span>Live Culinary Cinema</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C8102E]" />
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold leading-tight text-white">
              Chef Daniel <span className="text-gold-gradient italic">Live On Site</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => scrollToSlide(activeSlide === 0 ? 1 : 0)}
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/35 bg-[#12100E]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3DA82] backdrop-blur-md transition active:scale-95"
          >
            <span>{activeSlide === 0 ? 'Scenes' : 'Video'}</span>
            <ArrowRight
              className={`h-3 w-3 ${activeSlide === 0 ? 'animate-swipe-nudge' : 'rotate-180'}`}
            />
          </button>
        </div>

        {/* Horizontal Snap Deck on Mobile/Tablet (<lg) -> 12-Col Theatre Grid on Desktop (lg+) */}
        <div
          ref={deckRef}
          onScroll={handleDeckScroll}
          className="flex items-stretch overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-3.5 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible lg:grid lg:grid-cols-12 lg:gap-12 xl:gap-14 lg:items-center"
        >
          {/* =================================================================
              SLIDE 1 (MOBILE) / LEFT STAGE (DESKTOP): JEWELRY-GRADE VIDEO CARD
             ================================================================= */}
          <div className="w-[84vw] max-w-[360px] shrink-0 snap-center lg:w-auto lg:max-w-none lg:col-span-5">
            <Reveal className="h-full">
              <div className="relative mx-auto h-full max-w-[360px] lg:max-w-[380px]">
                {/* Warm Ambient Gold & Crimson Halo Behind Card */}
                <div
                  aria-hidden="true"
                  className="animate-aura-breath pointer-events-none absolute -inset-2.5 rounded-[2.2rem] bg-gradient-to-tr from-[#C8102E]/28 via-[#D4AF37]/26 to-[#F3DA82]/14 blur-2xl"
                />

                {/* Subtle Floating Signature Chip (Extra-Large Desktop Only) */}
                <div className="animate-float-gentle hidden xl:flex items-center gap-2.5 absolute -right-10 top-14 z-20 rounded-2xl border border-[#D4AF37]/45 bg-[#0E0C0A]/90 px-3.5 py-2.5 backdrop-blur-xl shadow-[0_16px_40px_rgba(0,0,0,0.75)]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37]/25 to-[#C8102E]/25 border border-[#D4AF37]/40">
                    <Sparkles className="h-4 w-4 text-[#F3DA82]" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                      100% Real Event
                    </p>
                    <p className="text-xs font-medium text-white">Unscripted Live Craft</p>
                  </div>
                </div>

                {/* Slim Champagne-Gold Rotating Conic Rim + Smooth Desktop 3D Micro-Tilt */}
                <div
                  ref={stageTiltRef}
                  onPointerMove={handleStagePointerMove}
                  onPointerLeave={handleStagePointerLeave}
                  className="cinema-gold-ring relative rounded-[1.85rem] sm:rounded-[2rem] p-[1.5px] shadow-[0_28px_80px_rgba(0,0,0,0.9)] transition-transform duration-300 ease-out will-change-transform"
                >
                  <div className="relative aspect-[4/5] lg:aspect-[9/16] w-full overflow-hidden rounded-[calc(1.85rem-1.5px)] sm:rounded-[calc(2rem-1.5px)] bg-[#080706]">
                    {/* Main Live Action Video (Balanced framing on 4:5 mobile & 9:16 desktop) */}
                    <video
                      ref={videoRef}
                      src={videoSrc}
                      poster={posterSrc || undefined}
                      muted={isMuted}
                      loop
                      playsInline
                      preload="metadata"
                      onClick={handleTogglePlay}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onLoadedMetadata={(e) => {
                        if (
                          Number.isFinite(e.currentTarget.duration) &&
                          e.currentTarget.duration > 0
                        ) {
                          setDuration(e.currentTarget.duration);
                        }
                      }}
                      onTimeUpdate={(e) => {
                        setCurrentTime(e.currentTarget.currentTime);
                      }}
                      aria-label={`${brand.founderName} cooking live at an outdoor catering station in Nairobi`}
                      className="h-full w-full cursor-pointer object-cover object-[50%_36%] lg:object-center"
                    />

                    {/* Jewelry-Grade Inner Champagne Hairline Frame & Top Glass Sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[7px] z-10 rounded-[calc(1.85rem-8px)] sm:rounded-[calc(2rem-8px)] border border-[#F3DA82]/18"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-10 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    />

                    {/* Silky Edge-to-Edge Vignette (No Bulky Box) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/62 via-transparent via-32% to-[#0A0A0A]/92"
                    />

                    {/* Subtle Center Play Emblem When Paused */}
                    {!isPlaying && (
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label="Resume live chef reel"
                        className="absolute inset-0 z-20 m-auto flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#D4AF37]/75 bg-[#0A0A0A]/75 text-[#F3DA82] backdrop-blur-md shadow-[0_0_38px_rgba(212,175,55,0.45)] transition hover:scale-105 hover:bg-[#D4AF37] hover:text-[#0A0A0A]"
                      >
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </button>
                    )}

                    {/* Minimal Top Floating Pills (Status + Sound EQ + Fullscreen) */}
                    <div className="absolute inset-x-3.5 top-3.5 z-20 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/78 px-3 py-1.5 backdrop-blur-xl shadow-lg">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8102E] opacity-80" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C8102E]" />
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3DA82]">
                          Live &bull; Nairobi
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          aria-label={isMuted ? 'Unmute live video sound' : 'Mute live video sound'}
                          className={`flex h-8 sm:h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 backdrop-blur-xl transition ${
                            !isMuted
                              ? 'border-[#D4AF37]/75 bg-[#D4AF37]/25 text-[#F3DA82]'
                              : 'border-white/20 bg-[#0A0A0A]/75 text-white hover:border-[#D4AF37] hover:text-[#F3DA82]'
                          }`}
                        >
                          {isMuted ? (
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
                          onClick={handleOpenTheater}
                          aria-label="Open fullscreen cinema mode"
                          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/20 bg-[#0A0A0A]/75 text-white backdrop-blur-xl transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Ultra-Clean Bottom Floating Overlay (Minimal Chrome + Edge Hairline Scrubber) */}
                    <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-3.5 pt-8">
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleTogglePlay}
                            aria-label={isPlaying ? 'Pause video' : 'Play video'}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-[#0A0A0A] shadow-[0_4px_18px_rgba(212,175,55,0.45)] transition hover:brightness-105 active:scale-95"
                          >
                            {isPlaying ? (
                              <Pause className="h-3.5 w-3.5 fill-current" />
                            ) : (
                              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                            )}
                          </button>

                          <div key={activeChapter.id} className="animate-scene-caption min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                              Scene {activeChapter.num} &bull; {brand.founderName}
                            </p>
                            <p className="truncate text-xs sm:text-[13px] font-medium text-white">
                              {activeChapter.title}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 font-mono text-[10px] sm:text-[11px] tabular-nums text-white/75">
                          {formatClock(currentTime)} / {formatClock(duration)}
                        </span>
                      </div>

                      {/* Sleek Metallic Hairline Timeline Scrubber */}
                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Video playback position"
                        aria-valuemin={0}
                        aria-valuemax={Math.round(duration)}
                        aria-valuenow={Math.round(currentTime)}
                        onClick={handleScrubClick}
                        onKeyDown={handleScrubKeyDown}
                        className="group/scrub relative mt-2.5 flex h-4 cursor-pointer items-center"
                      >
                        <div className="relative h-[3px] group-hover/scrub:h-1.5 w-full overflow-hidden rounded-full bg-white/20 transition-[height]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82] transition-[width] duration-150"
                            style={{ width: `${progressPct}%` }}
                          />
                          {LIVE_CHAPTERS.slice(1).map((ch) => (
                            <span
                              key={ch.id}
                              aria-hidden="true"
                              className="absolute top-0 bottom-0 w-[2px] bg-[#0A0A0A]/80"
                              style={{ left: `${(ch.start / duration) * 100}%` }}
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
            </Reveal>
          </div>

          {/* =================================================================
              SLIDE 2 (MOBILE) / RIGHT PANEL (DESKTOP): SCENES & BOOKING CARD
             ================================================================= */}
          <div className="w-[84vw] max-w-[360px] shrink-0 snap-center lg:w-auto lg:max-w-none lg:col-span-7 flex">
            <Reveal
              delay={80}
              className="flex w-full flex-col justify-between rounded-[1.85rem] border border-[#D4AF37]/30 bg-gradient-to-b from-[#161310]/95 to-[#0E0C0A]/95 p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)] lg:rounded-none lg:border-0 lg:bg-none lg:p-0 lg:shadow-none lg:gap-6"
            >
              {/* Full Editorial Heading (Desktop Only — Mobile has compact header above) */}
              <div className="hidden lg:block">
                <SectionHeading
                  align="left"
                  eyebrow="Live Culinary Cinema"
                  title="Watch Chef Daniel"
                  highlight="Cook Live On Site"
                  subtitle="Step inside a real Dynamite Signature live station. From the first splash of oil to the final fresh basil garnish, our brigade turns every gathering into unforgettable culinary theatre."
                />
              </div>

              {/* Compact Slide 2 Header (Mobile / Tablet Only) */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10 lg:hidden">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                    Interactive Moments
                  </p>
                  <p className="text-sm font-semibold text-white">Tap Any Scene To Jump</p>
                </div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#F3DA82]">
                  <Flame className="h-4 w-4 text-[#C8102E]" />
                </span>
              </div>

              {/* Interactive Live-Synced Scene Chapters */}
              <ol
                className="my-2.5 space-y-2 lg:my-0 lg:space-y-2.5"
                aria-label="Interactive video chapters"
              >
                {LIVE_CHAPTERS.map((chapter, idx) => {
                  const isActive = idx === activeChapterIndex;
                  const chapterSpan = Math.max(chapter.end - chapter.start, 1);
                  const chapterProgress = isActive
                    ? Math.min(Math.max(((currentTime - chapter.start) / chapterSpan) * 100, 0), 100)
                    : currentTime >= chapter.end
                      ? 100
                      : 0;

                  return (
                    <li key={chapter.id}>
                      <button
                        type="button"
                        onClick={() => handleJumpToTime(chapter.start, true)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`group relative w-full overflow-hidden rounded-xl lg:rounded-2xl border p-3 lg:p-4 text-left transition duration-300 ${
                          isActive
                            ? 'border-[#D4AF37]/65 bg-gradient-to-r from-[#1D1711] via-[#16120E] to-[#12100E] shadow-[0_10px_32px_rgba(212,175,55,0.14)]'
                            : 'border-white/10 bg-[#0E0C0A]/80 hover:border-[#D4AF37]/40 hover:bg-[#171411]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 lg:gap-3.5">
                          <span
                            className={`mt-0.5 flex h-7 w-7 lg:h-9 lg:w-9 shrink-0 items-center justify-center rounded-lg lg:rounded-xl text-[11px] lg:text-xs font-bold tracking-wider transition ${
                              isActive
                                ? 'bg-gold-gradient text-[#0A0A0A] shadow-[0_0_16px_rgba(212,175,55,0.45)]'
                                : 'border border-white/15 bg-[#0A0A0A] text-[#D4AF37] group-hover:border-[#D4AF37]/50'
                            }`}
                          >
                            {chapter.num}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3
                                className={`truncate text-xs sm:text-sm lg:text-base font-semibold transition ${
                                  isActive
                                    ? 'text-[#F3DA82]'
                                    : 'text-white group-hover:text-[#F3DA82]'
                                }`}
                              >
                                {chapter.title}
                              </h3>

                              <div className="flex shrink-0 items-center gap-1.5">
                                {isActive && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C8102E]/20 border border-[#C8102E]/45 px-1.5 py-0.5 text-[9px] lg:text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" />
                                    Live
                                  </span>
                                )}
                                <span className="rounded-full border border-white/10 bg-[#0A0A0A]/80 px-1.5 py-0.5 font-mono text-[9px] lg:text-[10px] text-white/65">
                                  {chapter.timeLabel}
                                </span>
                              </div>
                            </div>

                            <p className="mt-0.5 lg:mt-1 text-[11px] lg:text-[13px] leading-snug lg:leading-relaxed text-white/65">
                              <span className="lg:hidden">{chapter.shortDetail}</span>
                              <span className="hidden lg:inline">{chapter.detail}</span>
                            </p>
                          </div>
                        </div>

                        {/* Live Synced Bottom Progress Hairline */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5"
                        >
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

              {/* Compact Live Craft Proof Strip (Desktop Only — Keeps Mobile Slide 2 Trim) */}
              <div className="hidden lg:grid grid-cols-3 gap-3">
                {THEATRE_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-white/10 bg-[#12100E]/80 px-4 py-3.5 backdrop-blur-md transition hover:border-[#D4AF37]/40"
                    >
                      <Icon className="h-4 w-4 text-[#D4AF37]" />
                      <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-white/50">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-white">{item.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Primary & Secondary Cinema Action Row */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBookLiveStation}
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 lg:px-7 lg:py-3.5 text-xs sm:text-sm lg:text-base"
                >
                  <Flame className="h-4 w-4" />
                  <span>Book a Live Chef Station</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenTheater}
                  className="btn-outline-gold inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 lg:px-6 lg:py-3.5 text-xs sm:text-sm font-medium"
                >
                  <Volume2 className="h-4 w-4 text-[#D4AF37]" />
                  <span>Fullscreen With Sound</span>
                </button>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Mobile Interactive Slide Dots + Quick One-Tap Book Link (<lg only) */}
        <div className="mt-4 flex items-center justify-between gap-3 lg:hidden">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Cinema deck slides">
            {[
              { idx: 0, label: '01 Reel' },
              { idx: 1, label: '02 Scenes' },
            ].map((tab) => {
              const isSelected = activeSlide === tab.idx;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => scrollToSlide(tab.idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] transition ${
                    isSelected
                      ? 'bg-gold-gradient text-[#0A0A0A] shadow-[0_0_16px_rgba(212,175,55,0.4)]'
                      : 'border border-white/15 bg-[#12100E] text-white/65 hover:text-[#F3DA82]'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleBookLiveStation}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3DA82] hover:text-white transition"
          >
            <span>Book Live Station</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Gold Hairline */}
      <div className="gold-hairline absolute inset-x-0 bottom-0" />

      {/* =====================================================================
          FULLSCREEN CINEMA THEATER LIGHTBOX MODAL
         ===================================================================== */}
      {isTheaterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${brand.founderName} fullscreen live cooking film`}
          onClick={handleCloseTheater}
          className="animate-cinema-fade fixed inset-0 z-[60] flex items-center justify-center bg-black/92 p-4 sm:p-6 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-cinema-zoom relative flex max-h-[92svh] w-full max-w-[430px] flex-col overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#0D0B09] shadow-[0_30px_100px_rgba(0,0,0,0.95)]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C8102E] animate-pulse" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                    Live Culinary Cinema
                  </p>
                  <p className="text-xs font-medium text-white">{brand.founderName}</p>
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

            {/* Fullscreen Crisp 9:16 Video With Sound & Native Controls */}
            <div className="relative flex-1 bg-black overflow-hidden">
              <video
                ref={modalVideoRef}
                src={videoSrc}
                poster={posterSrc || undefined}
                controls
                playsInline
                loop
                className="h-full max-h-[72svh] w-full object-contain bg-black"
              />
            </div>

            {/* Modal Footer Quick-Book Action */}
            <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#12100E] px-4 py-3">
              <p className="text-[11px] text-white/70 leading-snug">
                Bring this exact live station to your Nairobi or East Africa event.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleCloseTheater();
                  handleBookLiveStation();
                }}
                className="btn-gold shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <span>Reserve Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
