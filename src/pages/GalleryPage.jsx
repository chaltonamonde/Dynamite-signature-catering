import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Expand, Flame, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import LightboxModal from '../components/LightboxModal';

const CATEGORIES = ['All', 'Weddings', 'Corporate', 'BBQ', 'Private Dining'];

const ASPECT_HEIGHTS = {
  tall: 'h-48 sm:h-96',
  wide: 'h-32 sm:h-64',
  square: 'h-40 sm:h-80',
};

const MOBILE_INITIAL_COUNT = 8;

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [showAllMobile, setShowAllMobile] = useState(false);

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

  return (
    <div className="bg-[#0A0A0A] pt-20 sm:pt-28 pb-16 sm:pb-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <section className="py-8 sm:py-14">
          <Reveal>
            <SectionHeading
              eyebrow="Culinary Showcase"
              title="The Dynamite"
              highlight="Signature Gallery"
              subtitle="Candlelit Karen weddings, executive corporate spreads, live acacia-fire BBQ, and intimate private dining across Nairobi."
            />
          </Reveal>

          {/* Single-Line Scrollable Category Filter Bar on Mobile -> Wrap on sm+ */}
          <div
            className="mt-7 sm:mt-10 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-2.5"
            role="tablist"
            aria-label="Gallery categories"
          >
            {CATEGORIES.map((category) => {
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
                  className={`shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-medium transition ${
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

        {/* True 2-Column Compact Masonry on Mobile -> 3-Column Masonry on Desktop */}
        <section aria-label="Photography gallery">
          <div className="columns-2 gap-2.5 space-y-2.5 sm:gap-5 sm:space-y-5 lg:columns-3">
            {filteredItems.map((item, idx) => {
              const hideOnMobile = !showAllMobile && idx >= MOBILE_INITIAL_COUNT;
              return (
                <div
                  key={item.id}
                  className={`break-inside-avoid ${hideOnMobile ? 'hidden sm:block' : 'block'}`}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative block w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141210] text-left shadow-xl transition duration-500 hover:border-[#D4AF37]/60 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className={`w-full object-cover transition duration-700 group-hover:scale-108 ${
                        ASPECT_HEIGHTS[item.aspect] || 'h-40 sm:h-72'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-85 transition duration-300 group-hover:opacity-95" />

                    {/* Visible tap-to-zoom cue on phones, hover-reveal on desktop */}
                    <div className="absolute right-2.5 top-2.5 sm:right-4 sm:top-4 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/65 text-[#F3DA82] opacity-90 sm:opacity-0 backdrop-blur-md transition duration-300 sm:group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-5">
                      <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-2 py-0.5 sm:px-3 text-[9px] sm:text-[10px] uppercase tracking-wider sm:tracking-[0.2em] text-[#F3DA82]">
                        {item.category}
                      </span>
                      <h3 className="mt-1 sm:mt-2 text-xs sm:text-lg font-semibold text-white group-hover:text-[#F3DA82] transition line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <p className="hidden sm:block mt-1 text-xs text-white/70 line-clamp-2">
                        {item.description}
                      </p>
                      <p className="hidden sm:inline-flex mt-2 items-center gap-1 text-[11px] text-[#D4AF37]">
                        <MapPin className="h-3 w-3 text-[#C8102E]" />
                        <span>{item.location}</span>
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile-only Load More toggle so initial gallery scroll stays crisp */}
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

        {/* Compact Bottom CTA */}
        <div className="mt-10 sm:mt-16 rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-5 sm:p-10 text-center">
          <Flame className="mx-auto h-6 w-6 sm:h-7 sm:w-7 text-[#C8102E]" />
          <h3 className="mt-2.5 sm:mt-3 text-xl sm:text-3xl font-semibold text-white">
            Picture Your Event Framed Like This
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-xs sm:text-base text-white/65">
            Every menu, live grill station, and dining table is customized to your guest list and
            culinary vision.
          </p>
          <div className="mt-5 sm:mt-6">
            <Link
              to="/booking"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm"
            >
              Reserve Your Date Now
            </Link>
          </div>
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
