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
    <section aria-label="Signature events executed" className="mb-8 sm:mb-10">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            Featured Event Highlights
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-white">
            Signature Celebrations Executed Across Nairobi
          </h2>
        </div>
        <span className="text-xs text-white/55">Tap any spotlight to book a similar setup</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {spotlights.map((spot) => (
          <article
            key={spot.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141210] transition hover:border-[#D4AF37]/50"
          >
            <div className="relative h-36 sm:h-40 overflow-hidden">
              <SafeImage
                src={spot.image}
                alt={spot.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-[#141210]/30 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A]/85 px-2.5 py-0.5 text-[#F3DA82] backdrop-blur-md">
                  <Users className="h-3 w-3" />
                  {spot.guests} Guests
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0A]/80 px-2.5 py-0.5 text-white/80 backdrop-blur-md">
                  <MapPin className="h-3 w-3 text-[#C8102E]" />
                  {spot.location}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <h3 className="text-base font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug">
                {spot.title}
              </h3>
              <p className="mt-1.5 flex-1 text-xs text-white/65 leading-relaxed">
                {spot.highlight}
              </p>
              <button
                type="button"
                onClick={() => handleBookSimilar(spot)}
                className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3DA82] hover:text-white transition self-start"
              >
                <span>Book Similar Event</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

