import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, ChevronDown, Expand, Flame, MapPin, Play } from 'lucide-react';
import { SITE_CONFIG } from '../config/config';
import PageHeroBanner from '../components/PageHeroBanner';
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

  const heroHighlight = SITE_CONFIG.gallery[0] || {};

  return (
    <div className="bg-bg pb-12 sm:pb-16 text-ink">
      {/* Option-A Architectural Page Hero */}
      <PageHeroBanner
        breadcrumbLabel="Signature Gallery"
        eyebrow="Culinary Showcase"
        title="The Dynamite"
        highlight="Signature Gallery"
        subtitle="Authentic plates, gold-trim chafing banquets, artisan canapés, and signature catering craft captured straight from our Nairobi kitchen and flagship events."
        badges={[
          `${SITE_CONFIG.gallery.length} Curated Captures`,
          `${categories.length - 1} Event Specialties`,
          'Live Video Reels',
        ]}
        actions={
          <>
            <Link
              to="/booking"
              className="btn-gold min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm"
            >
              <span>Reserve Your Event Date</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {SITE_CONFIG.images.about.chefActionVideo && (
              <a
                href="#gallery-video-reels"
                className="btn-outline-gold min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium"
              >
                <Play className="h-3.5 w-3.5 text-goldtext fill-current" />
                <span>Watch Live Reels</span>
              </a>
            )}
          </>
        }
        aside={
          heroHighlight?.image ? (
            <div className="hidden lg:flex items-center justify-end">
              <div className="relative w-full max-w-[380px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2.5 rounded-[999px_999px_24px_24px] border border-gold/45"
                />
                <div className="relative overflow-hidden rounded-[999px_999px_22px_22px] border border-line bg-card shadow-[0_22px_50px_-22px_rgba(42,33,24,0.28)]">
                  <SafeImage
                    src={heroHighlight.image}
                    alt={heroHighlight.title || 'Dynamite Signature Showcase'}
                    loading="eager"
                    className="h-[270px] w-full object-cover"
                  />
                  <div className="border-t border-line bg-card/95 px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                        Featured Frame
                      </p>
                      <p className="truncate text-xs font-semibold text-ink">
                        {heroHighlight.title || 'Signature Banquet Presentation'}
                      </p>
                    </div>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-goldtext">
                      <Camera className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {/* Architectural Category Filter Toolbar */}
        <div className="mb-7 sm:mb-9 rounded-2xl border border-line bg-card p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-[0_8px_24px_-16px_rgba(42,33,24,0.12)]">
          <div
            className="flex overflow-x-auto no-scrollbar gap-2 lg:flex-wrap"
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
                  className={`shrink-0 min-h-[42px] inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition ${
                    active
                      ? 'bg-gold text-ink font-semibold'
                      : 'border border-line bg-bg text-muted hover:border-gold hover:text-ink'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] sm:text-[11px] tabular-nums ${
                      active ? 'bg-ink/10 text-ink' : 'bg-card text-muted'
                    }`}
                  >
                    {counts[category] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="hidden lg:block shrink-0 pr-2 text-xs font-medium text-muted">
            Showing <span className="font-semibold text-ink tabular-nums">{filteredItems.length}</span> curated frames
          </p>
        </div>

        {/* Signature Past Events Spotlight */}
        <EventHighlightsStrip />

        {/* Live Cooking & Banquet Reels Side-by-Side (Swipeable on Mobile) */}
        {SITE_CONFIG.images.about.chefActionVideo && (
          <section
            id="gallery-video-reels"
            aria-label="Dynamite Signature live video reels"
            className="mb-8 sm:mb-12"
          >
            <div className="rounded-2xl border border-line bg-card p-3.5 sm:p-7 space-y-4 sm:space-y-5 shadow-[0_12px_32px_-18px_rgba(42,33,24,0.14)]">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-3 border-b border-line pb-4">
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

              <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-3.5 px-3.5 gap-2.5 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:gap-6">
                <div className="w-[75vw] max-w-[300px] shrink-0 snap-center sm:w-auto sm:max-w-none overflow-hidden rounded-2xl border border-line bg-ink transition hover:border-gold">
                  <video
                    src={SITE_CONFIG.images.about.chefActionVideo}
                    poster={SITE_CONFIG.images.about.chefActionPoster || undefined}
                    controls
                    playsInline
                    preload="none"
                    className="w-full h-[140px] sm:h-[400px] lg:h-[420px] object-cover object-top"
                  />
                  <div className="border-t border-line bg-card px-4 py-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-goldtext truncate">01 &bull; Chef Daniel Live</span>
                    <span className="hidden sm:inline text-muted">Outdoor Wok &amp; Plating</span>
                  </div>
                </div>

                {SITE_CONFIG.images.about.banquetShowcaseVideo && (
                  <div className="w-[75vw] max-w-[300px] shrink-0 snap-center sm:w-auto sm:max-w-none overflow-hidden rounded-2xl border border-line bg-ink transition hover:border-gold">
                    <video
                      src={SITE_CONFIG.images.about.banquetShowcaseVideo}
                      poster={SITE_CONFIG.images.about.banquetShowcasePoster || undefined}
                      controls
                      playsInline
                      preload="none"
                      className="w-full h-[140px] sm:h-[400px] lg:h-[420px] object-cover object-center"
                    />
                    <div className="border-t border-line bg-card px-4 py-3 flex items-center justify-between text-xs">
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
          <div className="mb-4 hidden sm:flex items-end justify-between border-b border-line pb-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                <span className="h-px w-6 bg-gold" />
                <span>Exhibition Plates &amp; Setup Archive</span>
              </div>
              <h2 className="mt-1 text-2xl font-semibold text-ink">
                {selectedCategory === 'All' ? 'All Signature Photographs' : selectedCategory}
              </h2>
            </div>
            <span className="text-xs text-muted">Click any plate to inspect full screen</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5 lg:gap-6">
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
                    className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-line bg-card text-left transition duration-200 hover:border-gold hover:shadow-[0_14px_34px_-16px_rgba(42,33,24,0.18)] focus:outline-none focus:ring-2 focus:ring-goldtext"
                  >
                    <div className="relative h-[110px] sm:h-64 lg:h-68 w-full overflow-hidden bg-bg">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                          item.category === 'Chef & Live Stations' ? 'object-top' : 'object-center'
                        }`}
                      />
                      <div className="absolute right-2 top-2 sm:right-3 sm:top-3 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-line bg-card/95 text-ink opacity-90 sm:opacity-0 transition sm:group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between border-t border-line p-2.5 sm:p-4 lg:p-5">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                          {item.category}
                        </span>
                        <h3 className="mt-0.5 sm:mt-1 text-xs sm:text-base font-semibold text-ink group-hover:text-goldtext transition line-clamp-1 sm:line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <p className="hidden sm:inline-flex mt-2.5 items-center gap-1.5 text-xs text-muted">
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
