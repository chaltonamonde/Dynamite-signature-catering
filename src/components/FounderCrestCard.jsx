import { useRef, useState } from 'react';
import { Flame, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SafeImage from './SafeImage';

/**
 * Displays Chef Daniel Evans' studio portrait (when set), real live-cooking
 * action video reel, or the Culinary House Founder Crest fallback.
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
      <div className="relative overflow-hidden rounded-2xl border border-line bg-card">
        <SafeImage
          src={portraitSrc}
          alt={`${brand.founderName} — ${brand.founderTitle}`}
          loading={loading}
          className="h-[140px] sm:h-[440px] lg:h-[480px] w-full object-cover object-[50%_28%]"
        />

        {watchLiveHref && videoSrc && (
          <a
            href={watchLiveHref}
            className="absolute right-3 top-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-card/95 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-gold hover:text-goldtext"
          >
            <Play className="h-3 w-3 fill-current text-goldtext" />
            <span>Watch Live Reels</span>
          </a>
        )}

        <div className="border-t border-line bg-card px-3.5 py-3 sm:px-5 sm:py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
            {brand.founderTitle}
          </p>
          <p className="mt-0.5 text-base font-semibold text-ink">{brand.founderName}</p>
          {variant === 'home' && (
            <p className="mt-1 text-xs text-muted leading-relaxed">
              Elevating East African hospitality through culinary artistry, fire, and heart.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!disableVideo && videoSrc) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-line bg-card">
        <div className="relative">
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
            className="h-[140px] sm:h-[390px] lg:h-[410px] w-full object-cover object-top"
          />

          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span>Chef In Action</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={paused ? 'Play video' : 'Pause video'}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/95 text-ink hover:border-gold hover:text-goldtext transition"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video' : 'Mute video'}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/95 text-ink hover:border-gold hover:text-goldtext transition"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-card px-3.5 py-3 sm:px-5 sm:py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
            {brand.founderTitle}
          </p>
          <p className="mt-0.5 text-base font-semibold text-ink">{brand.founderName}</p>
          {variant === 'home' && (
            <p className="mt-1 text-xs text-muted leading-relaxed">
              Live outdoor culinary craft, precision plating, and unforgettable Kenyan hospitality.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[280px] sm:h-[360px] lg:h-[385px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-line bg-ink p-6 text-center text-bg">
      {backdropSrc && (
        <SafeImage
          src={backdropSrc}
          alt="Dynamite Signature authentic banquet dish"
          loading={loading}
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-xl border border-gold/30"
      />

      <div className="relative z-10 flex flex-col items-center max-w-xs">
        <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-gold bg-ink">
          <div className="flex flex-col items-center">
            <Flame className="h-4 w-4 text-gold -mb-0.5" />
            <span
              className="text-xl sm:text-2xl font-bold text-gold leading-none"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              DE
            </span>
          </div>
        </div>

        <p className="mt-4 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
          {brand.founderTitle}
        </p>
        <h3
          className="mt-1 text-xl sm:text-2xl font-semibold text-card"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {brand.founderName}
        </h3>

        <div className="my-3 h-px w-14 bg-gold/60" />

        <p className="text-xs sm:text-sm italic text-bg/90">
          &ldquo;{brand.tagline}&rdquo;
        </p>
        <p className="mt-2 text-[11px] text-bg/70 tracking-wide">{brand.regionServed}</p>

        {watchLiveHref && videoSrc && (
          <a
            href={watchLiveHref}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/60 bg-ink px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold transition hover:bg-gold hover:text-ink"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Watch Live Reel</span>
          </a>
        )}
      </div>
    </div>
  );
}
