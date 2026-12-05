import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Users } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import SafeImage from './SafeImage';

export default function EventHighlightsStrip() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const spotlights = SITE_CONFIG.eventSpotlights || [];

  if (spotlights.length === 0) return null;

  const handleBookSimilar = (spot) => {
    applyPresetBooking({
      serviceId: spot.serviceId,
      guests: spot.guests,
      eventOccasion: spot.occasion,
      specialRequests: `Inspired by "${spot.title}" (${spot.highlight}).`,
    });
    navigate('/booking');
  };

  return (
    <section aria-label="Signature events executed" className="mb-8 sm:mb-12">
      <div className="mb-4 sm:mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-line pb-3.5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
            <span className="h-px w-6 bg-gold" />
            <span>Featured Event Highlights</span>
          </div>
          <h2 className="mt-1.5 text-[22px] sm:text-2xl lg:text-[28px] font-semibold text-ink leading-tight">
            Signature Celebrations Executed Across Nairobi
          </h2>
        </div>
        <span className="text-xs text-muted">
          <span className="md:hidden">Swipe &amp; tap to book a similar setup</span>
          <span className="hidden md:inline">Tap any spotlight to prefill your booking</span>
        </span>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 gap-2.5 pb-1 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-5">
        {spotlights.map((spot) => (
          <article
            key={spot.id}
            className="group w-[75vw] max-w-[290px] shrink-0 snap-center md:w-auto md:max-w-none flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-200 hover:border-gold hover:shadow-[0_14px_34px_-16px_rgba(42,33,24,0.18)]"
          >
            <div className="relative h-[120px] sm:h-44 lg:h-48 overflow-hidden bg-bg">
              <SafeImage
                src={spot.image}
                alt={spot.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>

            <div className="flex flex-1 flex-col p-3.5 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted mb-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2.5 py-0.5 text-goldtext font-semibold">
                  <Users className="h-3 w-3" />
                  {spot.guests} Guests
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-goldtext" />
                  {spot.location}
                </span>
              </div>
              <h3 className="text-sm sm:text-base lg:text-[17px] font-semibold text-ink group-hover:text-goldtext transition leading-snug line-clamp-2">
                {spot.title}
              </h3>
              <p className="mt-1.5 flex-1 text-xs text-muted leading-relaxed line-clamp-2">
                {spot.highlight}
              </p>
              <button
                type="button"
                onClick={() => handleBookSimilar(spot)}
                className="mt-3 sm:mt-4 inline-flex min-h-[40px] items-center gap-1.5 border-t border-line pt-2.5 w-full text-xs font-semibold text-goldtext hover:text-ink transition justify-between"
              >
                <span>Book Similar Event</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
