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
    detail:
      'Oil glazes the hot pan as Chef Daniel infuses hand-chopped Kenyan herbs straight from our outdoor mise en place.',
  },
  {
    id: 'simmer',
    num: '02',
    timeLabel: '0:20',
    start: 20,
    end: 49,
    title: 'Signature Sauce & Live Wok Toss',
    detail:
      'Rich spiced tomato-herb reduction simmers to perfection before steaming penne is folded live before your guests.',
  },
  {
    id: 'plating',
    num: '03',
    timeLabel: '0:49',
    start: 49,
    end: 60,
    title: 'Artisanal Plating & Garden Finish',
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
 * Combines a full-bleed ambient cinema backdrop, a 9:16 portrait video stage
 * with rotating gold bezel + subtle 3D desktop hover tilt, live synced scene
 * chapters, interactive metallic progress scrubber, and a Fullscreen Theater Modal.
 */
export default function ChefLiveShowcase() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const { brand, images } = SITE_CONFIG;

  const videoSrc = (images.about.chefActionVideo || '').trim();
  const posterSrc = (images.about.chefActionPoster || '').trim();

  const sectionRef = useRef(null);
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

  const handleJumpToTime = useCallback((targetSeconds) => {
    const vid = videoRef.current;
    if (!vid) return;
    const maxDur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : duration;
    const clamped = Math.min(Math.max(targetSeconds, 0), Math.max(maxDur - 0.1, 0));
    vid.currentTime = clamped;
    setCurrentTime(clamped);
    userPausedRef.current = false;
    vid.play().catch(() => {});
  }, [duration]);

  const handleScrubClick = useCallback(
    (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      handleJumpToTime(ratio * duration);
    },
    [duration, handleJumpToTime]
  );

  const handleScrubKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleJumpToTime(currentTime + 5);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleJumpToTime(currentTime - 5);
      } else if (event.key === 'Home') {
        event.preventDefault();
        handleJumpToTime(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        handleJumpToTime(duration);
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
    const rotateY = (px * 7).toFixed(2);
    const rotateX = (-py * 7).toFixed(2);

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
      className="relative overflow-hidden bg-[#0A0A0A] py-16 sm:py-20 lg:py-24 scroll-mt-20"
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
          className="animate-aura-breath absolute -left-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(200,16,46,0.12) 48%, transparent 72%)',
          }}
        />
        <div
          className="animate-aura-breath absolute -right-24 top-1/3 h-[360px] w-[360px] rounded-full blur-3xl"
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
          className="animate-ember-rise absolute left-[26%] top-[34%] h-1 w-1 rounded-full bg-[#D4AF37]"
          style={{ animationDelay: '3.4s' }}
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
          LAYER 1: HYBRID EDITORIAL CINEMA STAGE + INTERACTIVE CHAPTER TIMELINE
         ===================================================================== */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-center">
          {/* LEFT STAGE: 9:16 LUXURY PORTRAIT CINEMA FRAME */}
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-[330px] sm:max-w-[365px] lg:max-w-[385px]">
              {/* Soft Ambient Gold Halo Glow Directly Behind Frame */}
              <div
                aria-hidden="true"
                className="animate-aura-breath pointer-events-none absolute -inset-3 rounded-[2.4rem] bg-gradient-to-tr from-[#C8102E]/30 via-[#D4AF37]/28 to-[#F3DA82]/15 blur-2xl"
              />

              {/* Subtle Floating Signature Chip (Large Screens) */}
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

              {/* Rotating Conic Gold Rim + Smooth Interactive Desktop 3D Tilt */}
              <div
                ref={stageTiltRef}
                onPointerMove={handleStagePointerMove}
                onPointerLeave={handleStagePointerLeave}
                className="cinema-gold-ring relative rounded-[2rem] p-[2px] shadow-[0_32px_90px_rgba(0,0,0,0.88)] transition-transform duration-300 ease-out will-change-transform"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[calc(2rem-2px)] bg-[#080706]">
                  {/* Main 9:16 Live Action Video */}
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
                      if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
                        setDuration(e.currentTarget.duration);
                      }
                    }}
                    onTimeUpdate={(e) => {
                      setCurrentTime(e.currentTarget.currentTime);
                    }}
                    aria-label={`${brand.founderName} cooking live at an outdoor catering station in Nairobi`}
                    className="h-full w-full cursor-pointer object-cover object-center"
                  />

                  {/* Cinematic Edge Vignette & Readability Scrims */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/65 via-transparent via-30% to-[#0A0A0A]/92"
                  />

                  {/* Subtle Center Play Pulse When Paused */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label="Resume live chef reel"
                      className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#0A0A0A]/75 text-[#F3DA82] backdrop-blur-md shadow-[0_0_40px_rgba(212,175,55,0.45)] transition hover:scale-105 hover:bg-[#D4AF37] hover:text-[#0A0A0A]"
                    >
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </button>
                  )}

                  {/* Top Frosted Status Pill + Sound / Fullscreen Dock */}
                  <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/88 px-3 py-1.5 backdrop-blur-md shadow-lg">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8102E] opacity-80" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C8102E]" />
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3DA82]">
                        Live Station &bull; Nairobi
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={isMuted ? 'Unmute live video sound' : 'Mute live video sound'}
                        className={`flex h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 backdrop-blur-md transition ${
                          !isMuted
                            ? 'border-[#D4AF37]/70 bg-[#D4AF37]/20 text-[#F3DA82]'
                            : 'border-white/20 bg-[#0A0A0A]/80 text-white hover:border-[#D4AF37] hover:text-[#F3DA82]'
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
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#0A0A0A]/80 text-white backdrop-blur-md transition hover:border-[#D4AF37] hover:text-[#F3DA82]"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Frosted Cinema Dock (Scrubber + Active Scene + Founder Signature) */}
                  <div className="absolute inset-x-3 bottom-3 z-10 rounded-2xl border border-[#D4AF37]/30 bg-[#0A0A0A]/88 px-3.5 py-3 backdrop-blur-xl shadow-2xl">
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleTogglePlay}
                          aria-label={isPlaying ? 'Pause video' : 'Play video'}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-[#0A0A0A] shadow-md transition hover:brightness-105"
                        >
                          {isPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                            Scene {activeChapter.num} &bull; {brand.founderName}
                          </p>
                          <p className="truncate text-xs font-medium text-white">
                            {activeChapter.title}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-white/75">
                        {formatClock(currentTime)} / {formatClock(duration)}
                      </span>
                    </div>

                    {/* Interactive Metallic Gold Timeline Scrubber */}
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
                      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        {/* Active Metallic Fill */}
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#F3DA82] transition-[width] duration-150"
                          style={{ width: `${progressPct}%` }}
                        />
                        {/* Chapter Marker Notches */}
                        {LIVE_CHAPTERS.slice(1).map((ch) => (
                          <span
                            key={ch.id}
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 w-[2px] bg-[#0A0A0A]/85"
                            style={{ left: `${(ch.start / duration) * 100}%` }}
                          />
                        ))}
                      </div>
                      {/* Playhead Ember Dot */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full border border-[#0A0A0A] bg-[#F3DA82] shadow-[0_0_12px_rgba(243,218,130,0.95)] transition-transform group-hover/scrub:scale-125"
                        style={{ left: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* RIGHT PANEL: EDITORIAL STORY + SYNCED INTERACTIVE CHAPTERS + CTAs */}
          <Reveal delay={90} className="lg:col-span-7 space-y-6">
            <SectionHeading
              align="left"
              eyebrow="Live Culinary Cinema"
              title="Watch Chef Daniel"
              highlight="Cook Live On Site"
              subtitle="Step inside a real Dynamite Signature live station. From the first splash of oil to the final fresh basil garnish, our brigade turns every gathering into unforgettable culinary theatre."
            />

            {/* Interactive Live-Synced Scene Chapters */}
            <ol className="space-y-2.5" aria-label="Interactive video chapters">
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
                      onClick={() => handleJumpToTime(chapter.start)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition duration-300 ${
                        isActive
                          ? 'border-[#D4AF37]/65 bg-gradient-to-r from-[#1A1510]/95 via-[#15120E]/95 to-[#12100E]/90 shadow-[0_14px_40px_rgba(212,175,55,0.14)]'
                          : 'border-white/10 bg-[#12100E]/75 hover:border-[#D4AF37]/40 hover:bg-[#171411]'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-wider transition ${
                            isActive
                              ? 'bg-gold-gradient text-[#0A0A0A] shadow-[0_0_20px_rgba(212,175,55,0.45)]'
                              : 'border border-white/15 bg-[#0A0A0A] text-[#D4AF37] group-hover:border-[#D4AF37]/50'
                          }`}
                        >
                          {chapter.num}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3
                              className={`text-sm sm:text-base font-semibold transition ${
                                isActive
                                  ? 'text-[#F3DA82]'
                                  : 'text-white group-hover:text-[#F3DA82]'
                              }`}
                            >
                              {chapter.title}
                            </h3>

                            <div className="flex items-center gap-2">
                              {isActive && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#C8102E]/20 border border-[#C8102E]/45 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" />
                                  Playing
                                </span>
                              )}
                              <span className="rounded-full border border-white/10 bg-[#0A0A0A]/80 px-2 py-0.5 font-mono text-[10px] text-white/65">
                                {chapter.timeLabel}
                              </span>
                            </div>
                          </div>

                          <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-white/65">
                            {chapter.detail}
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

            {/* Compact Live Craft Proof Strip */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {THEATRE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-[#12100E]/80 px-3 py-3 sm:px-4 sm:py-3.5 backdrop-blur-md transition hover:border-[#D4AF37]/40"
                  >
                    <Icon className="h-4 w-4 text-[#D4AF37]" />
                    <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-white/50">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm font-medium text-white">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Primary & Secondary Cinema Action Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleBookLiveStation}
                className="btn-gold inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm sm:text-base"
              >
                <Flame className="h-4 w-4" />
                <span>Book a Live Chef Station</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleOpenTheater}
                className="btn-outline-gold inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                <Volume2 className="h-4 w-4 text-[#D4AF37]" />
                <span>Fullscreen With Sound</span>
              </button>
            </div>
          </Reveal>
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
