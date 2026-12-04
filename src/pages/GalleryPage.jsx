import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Expand, Flame, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import LightboxModal from '../components/LightboxModal';
import SafeImage from '../components/SafeImage';
import EventHighlightsStrip from '../components/EventHighlightsStrip';

const MOBILE_INITIAL_COUNT = 6;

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

  return (
    <div className="bg-bg pt-4 sm:pt-12 pb-10 sm:pb-16 text-ink">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <section className="py-4 sm:py-8">
          <Reveal>
            <SectionHeading
              as="h1"
              eyebrow="Culinary Showcase"
              title="The Dynamite"
              highlight="Signature Gallery"
              subtitle="Authentic plates, gold-trim chafing banquets, artisan canapés, and signature catering craft from our Nairobi kitchen."
            />
          </Reveal>

          <div
            className="mt-5 sm:mt-7 flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-2.5"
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
                  className={`shrink-0 min-h-[44px] inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2 sm:px-5 text-xs sm:text-sm font-medium transition ${
                    active
                      ? 'bg-gold text-ink font-semibold'
                      : 'border border-line bg-card text-muted hover:border-gold hover:text-ink'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] sm:text-[11px] ${
                      active ? 'bg-ink/10 text-ink' : 'bg-bg text-muted'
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

        {/* Live Cooking & Banquet Reels Side-by-Side (Swipeable on Mobile) */}
        {SITE_CONFIG.images.about.chefActionVideo && (
          <section aria-label="Dynamite Signature live video reels" className="mb-6 sm:mb-12">
            <div className="rounded-2xl border border-line bg-card p-3.5 sm:p-7 space-y-4 sm:space-y-5">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                    <Flame className="h-3.5 w-3.5 text-goldtext" />
                    <span>Live Culinary Theatre</span>
                  </span>
                  <h2 className="mt-2 text-[22px] sm:text-3xl font-semibold text-ink leading-tight">
                    Watch {SITE_CONFIG.brand.founderName}{' '}
                    <span className="text-goldtext italic">&amp; Our Banquet Spreads Live</span>
                  </h2>
                </div>

                <Link
                  to="/booking"
                  className="btn-gold self-start md:self-auto min-h-[44px] shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold"
                >
                  <span>Book Live Catering</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-3.5 px-3.5 gap-2.5 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:gap-5">
                <div className="w-[75vw] max-w-[300px] shrink-0 snap-center sm:w-auto sm:max-w-none overflow-hidden rounded-2xl border border-line bg-ink">
                  <video
                    src={SITE_CONFIG.images.about.chefActionVideo}
                    poster={SITE_CONFIG.images.about.chefActionPoster || undefined}
                    controls
                    playsInline
                    preload="none"
                    className="w-full h-[140px] sm:h-[420px] object-cover object-top"
                  />
                  <div className="border-t border-line bg-card px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-goldtext truncate">01 &bull; Chef Daniel Live</span>
                    <span className="hidden sm:inline text-muted">Outdoor Wok &amp; Plating</span>
                  </div>
                </div>

                {SITE_CONFIG.images.about.banquetShowcaseVideo && (
                  <div className="w-[75vw] max-w-[300px] shrink-0 snap-center sm:w-auto sm:max-w-none overflow-hidden rounded-2xl border border-line bg-ink">
                    <video
                      src={SITE_CONFIG.images.about.banquetShowcaseVideo}
                      poster={SITE_CONFIG.images.about.banquetShowcasePoster || undefined}
                      controls
                      playsInline
                      preload="none"
                      className="w-full h-[140px] sm:h-[420px] object-cover object-center"
                    />
                    <div className="border-t border-line bg-card px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-goldtext truncate">02 &bull; Banquet Buffet</span>
                      <span className="hidden sm:inline text-muted">Chafing &amp; Fish Showcase</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Photography Grid: 2 cols mobile, 2 cols sm, 3 cols lg */}
        <section aria-label="Photography gallery">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
            {filteredItems.map((item, idx) => {
              const hideOnMobile = !showAllMobile && idx >= MOBILE_INITIAL_COUNT;
              return (
                <div
                  key={item.id}
                  className={hideOnMobile ? 'hidden sm:block' : 'block'}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-card text-left transition hover:border-gold focus:outline-none focus:ring-2 focus:ring-goldtext"
                  >
                    <div className="relative h-[110px] sm:h-60 w-full overflow-hidden bg-bg">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className={`h-full w-full object-cover ${
                          item.category === 'Chef & Live Stations' ? 'object-top' : 'object-center'
                        }`}
                      />
                      <div className="absolute right-2 top-2 sm:right-3 sm:top-3 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-line bg-card/90 text-ink opacity-90 sm:opacity-0 transition sm:group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between border-t border-line p-2.5 sm:p-4">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-goldtext">
                          {item.category}
                        </span>
                        <h3 className="mt-0.5 sm:mt-1 text-xs sm:text-base font-semibold text-ink group-hover:text-goldtext transition line-clamp-1 sm:line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <p className="hidden sm:inline-flex mt-2 items-center gap-1 text-xs text-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-goldtext" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {remainingMobileCount > 0 && (
            <div className="mt-4 text-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllMobile((v) => !v)}
                className="btn-outline-gold min-h-[44px] inline-flex items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold"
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

        {/* CTA Strip */}
        <div className="mt-6 sm:mt-12 rounded-2xl border border-line bg-card p-4 sm:px-8 sm:py-7 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-bg">
              <Flame className="h-5 w-5 text-goldtext" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-ink">
                Picture Your Event Framed Like This
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-muted">
                Every menu, live grill station, and table setting customized to your guest list.
              </p>
            </div>
          </div>

          <Link
            to="/booking"
            className="btn-gold w-full md:w-auto min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm"
          >
            <span>Reserve Your Date</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <LightboxModal
        items={filteredItems}
        currentIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
}
