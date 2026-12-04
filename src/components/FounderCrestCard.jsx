import { useRef, useState } from 'react';
import { Flame, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SafeImage from './SafeImage';

/**
 * Displays Chef Daniel Evans' studio portrait (when set), real live-cooking
 * action video reel, or the dark-gold Culinary House Founder Crest fallback.
 */
export default function FounderCrestCard({
  variant = 'home',
  loading = 'lazy',
  disableVideo = false,
  watchLiveHref = '',
}) {
  const { brand, images } = SITE_CONFIG;
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const portraitSrc = (images.about.chefPortrait || '').trim();
  const videoSrc = (images.about.chefActionVideo || '').trim();
  const posterSrc = (images.about.chefActionPoster || '').trim();
  const backdropSrc = images.hero.secondary || images.hero.primary;

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !muted;
    setMuted(!muted);
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPaused(false);
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  if (portraitSrc) {
    return (
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/40 bg-[#0D0B09] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <SafeImage
          src={portraitSrc}
          alt={`${brand.founderName} — ${brand.founderTitle}`}
          loading={loading}
          className="h-[420px] sm:h-[480px] lg:h-[520px] w-full object-cover object-[50%_28%] transition duration-700 hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0C14]/88 via-[#0A0C14]/10 to-transparent" />

        {watchLiveHref && videoSrc && (
          <a
            href={watchLiveHref}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#0A0A0A]/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3DA82] backdrop-blur-md transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/20 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" />
            <Play className="h-3 w-3 fill-current" />
            <span>Watch Live Reels</span>
          </a>
        )}

        <div className="sm:hidden absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-[#D4AF37]/40 bg-[#0A0A0A]/85 px-4 py-2.5 backdrop-blur-md">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
              {brand.founderTitle}
            </p>
            <p className="mt-0.5 text-base font-semibold text-white">{brand.founderName}</p>
          </div>
          <Flame className="h-5 w-5 shrink-0 text-[#C8102E]" />
        </div>
        {variant === 'home' && (
          <div className="hidden sm:block sm:absolute sm:bottom-3 sm:right-3 rounded-2xl border border-[#D4AF37]/45 bg-[#0A0C14]/85 p-3.5 backdrop-blur-md shadow-2xl max-w-[250px]">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">
              {brand.founderTitle}
            </p>
            <p className="mt-0.5 text-base font-semibold text-white">{brand.founderName}</p>
            <div className="mt-1.5 h-0.5 w-10 bg-gradient-to-r from-[#C8102E] to-[#D4AF37]" />
            <p className="mt-1.5 text-[11px] text-white/75 leading-relaxed">
              Elevating East African hospitality through culinary artistry, fire, and heart.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (!disableVideo && videoSrc) {
    return (
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/40 bg-[#0D0B09] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc || undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`${brand.founderName} cooking live at an outdoor catering station`}
          className="h-[340px] sm:h-[410px] lg:h-[430px] w-full object-cover object-top"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0C14]/90 via-transparent to-[#0A0C14]/35"
        />

        {/* Top Live Badge & Playback Controls */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3DA82] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" />
            <span>Chef In Action</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={paused ? 'Play video' : 'Pause video'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0A0A0A]/75 text-white hover:border-[#D4AF37] hover:text-[#F3DA82] backdrop-blur-md transition"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute video' : 'Mute video'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0A0A0A]/75 text-white hover:border-[#D4AF37] hover:text-[#F3DA82] backdrop-blur-md transition"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Founder Plaque */}
        <div className="sm:hidden absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-[#D4AF37]/40 bg-[#0A0A0A]/85 px-4 py-2.5 backdrop-blur-md">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
              {brand.founderTitle}
            </p>
            <p className="mt-0.5 text-base font-semibold text-white">{brand.founderName}</p>
          </div>
          <Flame className="h-5 w-5 shrink-0 text-[#C8102E]" />
        </div>

        {/* Desktop Inset Founder Plaque on Home */}
        {variant === 'home' && (
          <div className="hidden sm:block sm:absolute sm:bottom-3 sm:right-3 rounded-2xl border border-[#D4AF37]/45 bg-[#0A0C14]/85 p-3.5 backdrop-blur-md shadow-2xl max-w-[250px]">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">
              {brand.founderTitle}
            </p>
            <p className="mt-0.5 text-base font-semibold text-white">{brand.founderName}</p>
            <div className="mt-1.5 h-0.5 w-10 bg-gradient-to-r from-[#C8102E] to-[#D4AF37]" />
            <p className="mt-1.5 text-[11px] text-white/75 leading-relaxed">
              Live outdoor culinary craft, precision plating, and unforgettable Kenyan hospitality.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex h-[280px] sm:h-[360px] lg:h-[385px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/40 bg-[#110F0D] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
      {backdropSrc && (
        <SafeImage
          src={backdropSrc}
          alt="Dynamite Signature authentic banquet dish"
          loading={loading}
          className="absolute inset-0 h-full w-full object-cover opacity-22 scale-105"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#120F0C]/80 to-[#0A0A0A]/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-2xl border border-[#D4AF37]/25"
      />

      <div className="relative z-10 flex flex-col items-center max-w-xs">
        <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-gradient-to-br from-[#231C11] to-[#0A0A0A] shadow-[0_0_30px_rgba(212,175,55,0.28)]">
          <div className="flex flex-col items-center">
            <Flame className="h-4 w-4 text-[#C8102E] -mb-0.5" />
            <span
              className="text-xl sm:text-2xl font-bold text-gold-gradient leading-none"
              style={{ fontFamily: 'var(--font-crest)' }}
            >
              DE
            </span>
          </div>
        </div>

        <p className="mt-4 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
          {brand.founderTitle}
        </p>
        <h3
          className="mt-1 text-xl sm:text-2xl font-semibold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {brand.founderName}
        </h3>

        <div className="my-3 h-0.5 w-14 bg-gradient-to-r from-[#C8102E] via-[#D4AF37] to-[#C8102E]" />

        <p className="text-xs sm:text-sm italic text-[#F3DA82]/90">
          &ldquo;{brand.tagline}&rdquo;
        </p>
        <p className="mt-2 text-[11px] text-white/60 tracking-wide">{brand.regionServed}</p>

        {watchLiveHref && videoSrc && (
          <a
            href={watchLiveHref}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#0A0A0A]/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3DA82] backdrop-blur-md transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/15 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8102E] animate-pulse" />
            <Play className="h-3 w-3 fill-current" />
            <span>Watch Live Reel</span>
          </a>
        )}
      </div>
    </div>
  );
}
