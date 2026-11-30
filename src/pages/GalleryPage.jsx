import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Expand, Flame, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import LightboxModal from '../components/LightboxModal';

const CATEGORIES = ['All', 'Weddings', 'Corporate', 'BBQ', 'Private Dining'];

const ASPECT_HEIGHTS = {
  tall: 'h-80 sm:h-96',
  wide: 'h-60 sm:h-64',
  square: 'h-72 sm:h-80',
};

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIdx, setLightboxIdx] = useState(null);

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

  return (
    <div className="bg-[#0A0A0A] pt-28 pb-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <section className="py-10 sm:py-14">
          <Reveal>
            <SectionHeading
              eyebrow="Culinary Showcase"
              title="The Dynamite"
              highlight="Signature Gallery"
              subtitle="Explore real culinary artistry—from candlelit Karen wedding banquets and diplomatic corporate buffets to live acacia-fire BBQ grills and intimate private chef tables."
            />
          </Reveal>

          {/* Category Filter Bar */}
          <div
            className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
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
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition ${
                    active
                      ? 'bg-gold-gradient text-[#0A0A0A] font-semibold shadow-[0_0_24px_rgba(212,175,55,0.45)]'
                      : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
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

        {/* True Masonry Layout */}
        <section aria-label="Photography gallery">
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {filteredItems.map((item, idx) => (
              <div key={item.id} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-[#141210] text-left shadow-xl transition duration-500 hover:border-[#D4AF37]/60 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className={`w-full object-cover transition duration-700 group-hover:scale-108 ${
                      ASPECT_HEIGHTS[item.aspect] || 'h-72'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-80 transition duration-300 group-hover:opacity-95" />

                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-black/65 text-[#F3DA82] opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-3 py-0.5 text-[10px] uppercase tracking-[0.2em] text-[#F3DA82]">
                      {item.category}
                    </span>
                    <h3 className="mt-2 text-lg font-semibold text-white group-hover:text-[#F3DA82] transition">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/70 line-clamp-2">{item.description}</p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#D4AF37]">
                      <MapPin className="h-3 w-3 text-[#C8102E]" />
                      <span>{item.location}</span>
                    </p>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="mt-16 rounded-3xl border border-[#D4AF37]/30 bg-[#141210] p-8 sm:p-10 text-center">
          <Flame className="mx-auto h-7 w-7 text-[#C8102E]" />
          <h3 className="mt-3 text-2xl sm:text-3xl font-semibold text-white">
            Picture Your Event Framed Like This
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-white/65">
            Every menu, live grill station, and dining table is customized to your colour palette,
            guest list, and culinary dreams.
          </p>
          <div className="mt-6">
            <Link
              to="/booking"
              className="btn-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm"
            >
              Reserve Your Date Now
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Lightbox */}
      <LightboxModal
        items={filteredItems}
        currentIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
}

