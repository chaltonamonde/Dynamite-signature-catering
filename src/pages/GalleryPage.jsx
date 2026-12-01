import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Expand, Flame, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import LightboxModal from '../components/LightboxModal';
import SafeImage from '../components/SafeImage';
import EventHighlightsStrip from '../components/EventHighlightsStrip';

const ASPECT_HEIGHTS = {
  tall: 'h-48 sm:h-60',
  wide: 'h-32 sm:h-40',
  square: 'h-40 sm:h-48',
};

const MOBILE_INITIAL_COUNT = 8;

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [showAllMobile, setShowAllMobile] = useState(false);

  const categories = useMemo(() => {
    const unique = [];
    SITE_CONFIG.gallery.forEach((item) => {
      if (item.category && !unique.includes(item.category)) {
        unique.push(item.category);
      }
    });
    return ['All', ...unique];
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return SITE_CONFIG.gallery;
    return SITE_CONFIG.gallery.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const counts = useMemo(() => {
    const map = { All: SITE_CONFIG.gallery.length };
    SITE_CONFIG.gallery.forEach((item) => {
      map[item.category] = (map[item.category] || 0) + 1;
    });
    return map;
  }, []);

  const remainingMobileCount = Math.max(0, filteredItems.length - MOBILE_INITIAL_COUNT);
  const useBalancedGrid = filteredItems.length <= 6;

  return (
    <div className="bg-[#0A0A0A] pt-20 sm:pt-24 pb-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <section className="py-8 sm:py-10">
          <Reveal>
            <SectionHeading
              eyebrow="Culinary Showcase"
              title="The Dynamite"
              highlight="Signature Gallery"
              subtitle="Authentic plates, gold-trim chafing banquets, artisan canapés, and signature catering craft from our Nairobi kitchen."
            />
          </Reveal>

          {/* Single-Line Scrollable Category Filter Bar on Mobile -> Centered Pills on sm+ */}
          <div
            className="mt-7 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-2.5"
            role="tablist"
            aria-label="Gallery categories"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIdx(null);
                    setShowAllMobile(false);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2 sm:px-5 text-xs sm:text-sm font-medium transition ${
                    active
                      ? 'bg-gold-gradient text-[#0A0A0A] font-semibold shadow-[0_0_20px_rgba(212,175,55,0.45)]'
                      : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] sm:text-[11px] ${
                      active ? 'bg-black/15 text-[#0A0A0A]' : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {counts[category] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Signature Past Events Spotlight */}
        <EventHighlightsStrip />

        {/* Live Cooking Reel Feature */}
        {SITE_CONFIG.images.about.chefActionVideo && (
          <section aria-label="Chef Daniel Evans live cooking reel" className="mb-10 sm:mb-12">
            <div className="overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-[#141210] shadow-2xl grid grid-cols-1 md:grid-cols-12 items-center">
              <div className="md:col-span-5 bg-black">
                <video
                  src={SITE_CONFIG.images.about.chefActionVideo}
                  poster={SITE_CONFIG.images.about.chefActionPoster || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[420px] object-cover object-top"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 space-y-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8102E]/45 bg-[#C8102E]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-rose-200">
                  <Flame className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span>Live Culinary Theatre</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white leading-tight">
                  Watch {SITE_CONFIG.brand.founderName}{' '}
                  <span className="text-gold-gradient italic">Cook Live On Site</span>
                </h2>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  From live outdoor pasta and sauté stations to open-fire roasting and bespoke
                  plating, our uniformed culinary brigade brings five-star aroma, energy, and
                  precision straight to your garden, residence, or corporate venue across Nairobi.
                </p>
                <div className="pt-2">
                  <Link
                    to="/booking"
                    className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-semibold"
                  >
                    <span>Book a Live Cooking Station</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Balanced Editorial Grid for Curated Collections (<=6) -> 4-Col Masonry for Larger Galleries */}
        <section aria-label="Photography gallery">
          <div
            className={
              useBalancedGrid
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5'
                : 'columns-2 gap-2.5 space-y-2.5 sm:gap-4 sm:space-y-4 md:columns-3 lg:columns-4'
            }
          >
            {filteredItems.map((item, idx) => {
              const hideOnMobile = !showAllMobile && idx >= MOBILE_INITIAL_COUNT;
              return (
                <div
                  key={item.id}
                  className={`${useBalancedGrid ? '' : 'break-inside-avoid'} ${
                    hideOnMobile ? 'hidden sm:block' : 'block'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141210] text-left shadow-xl transition duration-500 hover:border-[#D4AF37]/60 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className={`w-full object-cover transition duration-700 group-hover:scale-108 ${
                        useBalancedGrid
                          ? 'h-60 sm:h-72 lg:h-76'
                          : ASPECT_HEIGHTS[item.aspect] || 'h-40 sm:h-48'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-85 transition duration-300 group-hover:opacity-95" />

                    {/* Visible tap-to-zoom cue on phones, hover-reveal on laptop */}
                    <div className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/65 text-[#F3DA82] opacity-90 sm:opacity-0 backdrop-blur-md transition duration-300 sm:group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3.5">
                      <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-2 py-0.5 text-[9px] sm:text-[10px] uppercase tracking-wider text-[#F3DA82]">
                        {item.category}
                      </span>
                      <h3 className="mt-1 sm:mt-1.5 text-xs sm:text-sm xl:text-[15px] font-semibold text-white group-hover:text-[#F3DA82] transition line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <p className="hidden sm:inline-flex mt-1 items-center gap-1 text-[11px] text-[#D4AF37]/90">
                        <MapPin className="h-3 w-3 shrink-0 text-[#C8102E]" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile-only Load More toggle */}
          {remainingMobileCount > 0 && (
            <div className="mt-6 text-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllMobile((v) => !v)}
                className="btn-outline-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
              >
                <span>
                  {showAllMobile
                    ? 'Show Fewer Photos'
                    : `Load More Photos (+${remainingMobileCount})`}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    showAllMobile ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          )}
        </section>

        {/* Sleek Horizontal CTA Strip on Laptop (Centered Card on Mobile) */}
        <div className="mt-10 sm:mt-12 rounded-2xl border border-[#D4AF37]/30 bg-[#141210] p-5 sm:px-8 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0A]">
              <Flame className="h-5 w-5 text-[#C8102E]" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-white">
                Picture Your Event Framed Like This
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-white/65">
                Every menu, live grill station, and table setting customized to your guest list.
              </p>
            </div>
          </div>

          <Link
            to="/booking"
            className="btn-gold w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm"
          >
            <span>Reserve Your Date</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Interactive Touch-Swipe Lightbox */}
      <LightboxModal
        items={filteredItems}
        currentIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
}
