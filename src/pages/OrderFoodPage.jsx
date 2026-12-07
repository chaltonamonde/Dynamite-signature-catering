import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  ChefHat,
  Flame,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  MENU_ADDONS,
  MENU_CATEGORIES,
  RESTAURANT_CONFIG,
} from '../../shared/menuCatalog.js';
import { formatKES } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import { useCatalog } from '../context/catalogHelpers';
import PageHeroBanner from '../components/PageHeroBanner';
import SafeImage from '../components/SafeImage';

const DIETARY_FILTERS = ['All', 'Halal', 'Vegetarian', 'Gluten-Free'];

const CATERING_FORMATS = [
  {
    id: 'banquet',
    label: 'Banquet Buffet',
    serviceId: 'wedding-catering',
    occasion: 'Banquet Reception & Celebrations',
    note: 'Gold chafing spreads & uniformed buffet stewards',
  },
  {
    id: 'plated',
    label: 'Plated Gala',
    serviceId: 'corporate-catering',
    occasion: 'Executive Plated Gala / Corporate Summit',
    note: 'Multi-course table service & banquet captains',
  },
  {
    id: 'grill',
    label: 'Live Fire BBQ',
    serviceId: 'outdoor-bbq',
    occasion: 'Outdoor Live-Fire Grill & Carving',
    note: 'Acacia charcoal grills & open-flame show stations',
  },
  {
    id: 'private',
    label: 'Private Chef',
    serviceId: 'private-chef',
    occasion: 'Intimate Private Chef Tasting Evening',
    note: 'Bespoke chef-at-home fine dining experience',
  },
];

const SHORTLIST_STORAGE_KEY = 'dsc_menu_shortlist_v1';

function DishTastingModal({ dish, existingEntry, onClose, onToggleBrief }) {
  const [spicePref, setSpicePref] = useState(
    existingEntry?.spiceLevel || dish.defaultSpice || "Chef's Medium"
  );
  const [selectedPairings, setSelectedPairings] = useState(existingEntry?.pairingIds || []);
  const [eventNote, setEventNote] = useState(existingEntry?.notes || '');

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const suggestedPairings = (dish.addonIds || [])
    .map((id) => MENU_ADDONS[id])
    .filter(Boolean);

  const togglePairing = (id) => {
    setSelectedPairings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveToBrief = () => {
    onToggleBrief(dish, {
      spiceLevel: spicePref,
      pairingIds: selectedPairings,
      notes: eventNote,
      forceInclude: true,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tasting notes for ${dish.name}`}
      onClick={onClose}
      className="animate-cinema-fade fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-ink/75 sm:p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-cinema-zoom relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-line bg-card text-ink"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line p-4 sm:p-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-bg">
              <SafeImage
                src={dish.image}
                alt={dish.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-goldtext">
                {dish.category} &bull; Event Tasting Guide
              </span>
              <h3 className="mt-0.5 text-lg font-semibold text-ink leading-snug">
                {dish.name}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-goldtext tabular-nums">
                Guide rate ~{formatKES(dish.price)} / serving (included in catering quotes)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tasting notes"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-ink hover:border-gold hover:text-goldtext transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Tasting Customization Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-5">
          <p className="text-xs sm:text-sm leading-relaxed text-muted">{dish.description}</p>

          <div className="rounded-xl border border-gold/35 bg-[#FAF5EC] p-3 text-[11px] text-ink leading-relaxed">
            <strong>Catering-Exclusive Creation:</strong> Prepared on-site or by our event brigade for your wedding, gala, or private table. Add dishes to your <strong>Event Tasting Brief</strong> to include them in your quotation request.
          </div>

          {/* Seasoning Preference for Your Event */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
              Event Seasoning &amp; Heat Preference
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {RESTAURANT_CONFIG.spiceLevels.map((level) => {
                const active = spicePref === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSpicePref(level)}
                    className={`min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border py-2 px-2 text-xs font-medium transition ${
                      active
                        ? 'border-gold bg-bg text-ink font-semibold'
                        : 'border-line bg-card text-muted hover:border-gold/60 hover:text-ink'
                    }`}
                  >
                    {level === 'Dynamite Hot' && <Flame className="h-3 w-3 text-goldtext" />}
                    <span>{level}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chef Recommended Pairings */}
          {suggestedPairings.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
                Suggested Chef Accompaniments (Note For Brief)
              </p>
              <div className="mt-2 space-y-2">
                {suggestedPairings.map((addon) => {
                  const checked = selectedPairings.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => togglePairing(addon.id)}
                      className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        checked
                          ? 'border-gold bg-bg text-ink'
                          : 'border-line bg-card text-ink hover:border-gold/60'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked
                              ? 'border-gold bg-gold text-ink'
                              : 'border-muted/40 bg-transparent'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className="font-medium">{addon.name}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-goldtext">Pairing</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Catering Note */}
          <div>
            <label
              htmlFor="dish-tasting-notes"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Plating or Guest Note (Optional)
            </label>
            <textarea
              id="dish-tasting-notes"
              rows={2}
              maxLength={220}
              placeholder="e.g., Serve as passed canapés, keep sauce separate for VIP table, Halal prep..."
              value={eventNote}
              onChange={(e) => setEventNote(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center gap-3 border-t border-line bg-bg px-4 py-3.5 sm:px-5 safe-bottom">
          <button
            type="button"
            onClick={onClose}
            className="btn-outline-gold min-h-[48px] rounded-full px-5 py-3 text-xs font-semibold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSaveToBrief}
            className="btn-gold flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3 text-xs sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {existingEntry ? 'Update in Event Brief' : 'Include in Event Tasting Brief'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderFoodPage() {
  const navigate = useNavigate();
  const { applyPresetBooking } = useBooking();
  const { menuItems } = useCatalog();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormatId, setSelectedFormatId] = useState(CATERING_FORMATS[0].id);
  const [inspectingDish, setInspectingDish] = useState(null);
  const [showAllMobile, setShowAllMobile] = useState(false);

  const [shortlist, setShortlist] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SHORTLIST_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage error
    }
    return [];
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(shortlist));
    } catch {
      // Ignore quota errors
    }
  }, [shortlist]);

  const activeFormat =
    CATERING_FORMATS.find((f) => f.id === selectedFormatId) || CATERING_FORMATS[0];

  const getShortlistEntry = (dishId) => shortlist.find((entry) => entry.itemId === dishId);

  const toggleDishInBrief = (dish, options = {}) => {
    const {
      spiceLevel = dish.defaultSpice || "Chef's Medium",
      pairingIds = [],
      notes = '',
      forceInclude = false,
    } = options;

    setShortlist((prev) => {
      const exists = prev.some((item) => item.itemId === dish.id);
      if (exists && !forceInclude) {
        return prev.filter((item) => item.itemId !== dish.id);
      }
      const nextItem = {
        itemId: dish.id,
        name: dish.name,
        spiceLevel,
        pairingIds,
        notes,
      };
      if (exists) {
        return prev.map((item) => (item.itemId === dish.id ? nextItem : item));
      }
      return [...prev, nextItem];
    });
  };

  const handleBookWithShortlist = () => {
    const dishLines = shortlist.map((entry) => {
      const pairingNames = (entry.pairingIds || [])
        .map((id) => MENU_ADDONS[id]?.name)
        .filter(Boolean);
      const extras = [
        entry.spiceLevel ? `Seasoning: ${entry.spiceLevel}` : '',
        pairingNames.length > 0 ? `Pairings: ${pairingNames.join(', ')}` : '',
        entry.notes ? `Note: ${entry.notes}` : '',
      ]
        .filter(Boolean)
        .join(' | ');
      return extras ? `${entry.name} (${extras})` : entry.name;
    });

    const summaryRequest =
      dishLines.length > 0
        ? `Service Format: ${activeFormat.label}. Event Menu Shortlist: ${dishLines.join('; ')}.`
        : `Service Format: ${activeFormat.label}. Requesting a custom catering menu proposal.`;

    applyPresetBooking({
      serviceId: activeFormat.serviceId,
      eventOccasion: activeFormat.occasion,
      specialRequests: summaryRequest,
    });
    navigate('/booking');
  };

  const dynamicCategories = useMemo(() => {
    const base = [...MENU_CATEGORIES];
    menuItems.forEach((item) => {
      if (item.category && !base.includes(item.category)) {
        base.push(item.category);
      }
    });
    return base;
  }, [menuItems]);

  const categoryCounts = useMemo(() => {
    const counts = { All: menuItems.length };
    menuItems.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [menuItems]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((dish) => {
      if (selectedCategory !== 'All' && dish.category !== selectedCategory) return false;
      if (selectedDietary !== 'All' && !(dish.dietary || []).includes(selectedDietary)) {
        return false;
      }
      if (q) {
        const hay = `${dish.name} ${dish.category} ${dish.description} ${(dish.dietary || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [menuItems, selectedCategory, selectedDietary, searchQuery]);

  // Group filtered dishes by category for corporate catering atelier layout
  const groupedDishes = useMemo(() => {
    const groups = new Map();
    dynamicCategories
      .filter((cat) => cat !== 'All')
      .forEach((cat) => groups.set(cat, []));

    filteredDishes.forEach((dish) => {
      const cat = dish.category || 'Chef Specials';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(dish);
    });

    return Array.from(groups.entries()).filter(([, items]) => items.length > 0);
  }, [dynamicCategories, filteredDishes]);

  return (
    <div className="min-h-screen bg-bg pb-28 sm:pb-24 text-ink">
      {/* =====================================================================
          1. CATERING MENU ATELIER HERO & EVENT BRIEF BUILDER
         ===================================================================== */}
      <PageHeroBanner
        compact
        breadcrumbLabel="Culinary Menu Atelier"
        eyebrow="Bespoke Catering Gastronomy • Events & Private Tables"
        title="Curate Your"
        highlight="Event Tasting Menu"
        subtitle="Explore Chef Daniel’s signature dishes, acacia live-fire grills, and banquet platters. Every plate is prepared exclusively for catered events, executive galas & private chef evenings — never dispatched as single-meal restaurant delivery."
        badges={[
          'Events & Private Dining Only',
          `${menuItems.length} Signature Creations`,
          '100% Bespoke Menu Briefs',
        ]}
        aside={
          <div className="w-full rounded-2xl border border-gold/35 bg-card p-4 sm:p-5 space-y-3.5 shadow-[0_16px_38px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
                Event Presentation Format
              </span>
              <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-semibold text-ink tabular-nums">
                {shortlist.length} Shortlisted
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-bg p-1 border border-line">
              {CATERING_FORMATS.map((fmt) => {
                const active = selectedFormatId === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setSelectedFormatId(fmt.id)}
                    className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-gold text-ink shadow-xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {fmt.label}
                  </button>
                );
              })}
            </div>

            <p className="rounded-xl border border-line bg-bg px-3.5 py-2 text-xs text-muted leading-snug">
              <strong className="text-ink">{activeFormat.label}:</strong> {activeFormat.note}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBookWithShortlist}
                className="btn-gold flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <CalendarCheck2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {shortlist.length > 0
                    ? `Quote ${shortlist.length} Selected Dishes`
                    : 'Request Event Menu Quote'}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>

              {shortlist.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShortlist([])}
                  aria-label="Clear shortlisted dishes"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-muted hover:border-gold hover:text-ink transition"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        }
      />

      {/* =====================================================================
          2. STICKY CATEGORY TABS, DIETARY FILTERS & LIVE SEARCH
         ===================================================================== */}
      <div className="sticky top-[69px] z-30 border-b border-line bg-card/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-4">
            <div
              role="tablist"
              aria-label="Catering menu categories"
              className="flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 lg:mx-0 lg:px-0 lg:flex-wrap"
            >
              {dynamicCategories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 min-h-[42px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
                      active
                        ? 'bg-gold text-ink font-semibold'
                        : 'border border-line bg-bg text-muted hover:border-gold hover:text-ink'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active ? 'bg-ink/10 text-ink' : 'bg-card text-muted'
                      }`}
                    >
                      {categoryCounts[category] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64 shrink-0">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="menu-dish-search"
                type="search"
                aria-label="Search catering dishes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search banquet & grill dishes..."
                className="min-h-[42px] w-full rounded-full border border-line bg-bg py-2 pl-10 pr-3.5 text-xs text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-between gap-4 border-t border-line/70 pt-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted mr-1">
                Dietary:
              </span>
              {DIETARY_FILTERS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedDietary(tag)}
                  className={`min-h-[34px] rounded-full px-3.5 py-1 text-[11px] font-medium transition ${
                    selectedDietary === tag
                      ? 'border border-gold bg-bg text-goldtext font-semibold'
                      : 'border border-line bg-card text-muted hover:border-gold/60 hover:text-ink'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <p className="text-xs text-muted">
              Catering Tasting Index &bull;{' '}
              <span className="font-semibold text-ink tabular-nums">{filteredDishes.length}</span>{' '}
              creations
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. BESPOKE CATERING MENU ARCHIVE — GROUPED BY COURSE / STYLE
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {groupedDishes.length === 0 ? (
          <div className="rounded-2xl border border-line bg-card p-10 text-center">
            <UtensilsCrossed className="mx-auto h-8 w-8 text-goldtext" />
            <h2 className="mt-3 text-lg font-semibold text-ink">No Creations Match Your Filter</h2>
            <p className="mt-1 text-xs text-muted">
              Try clearing your search or switching back to All menu collections.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedDietary('All');
                setSearchQuery('');
              }}
              className="btn-outline-gold mt-4 min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold"
            >
              Reset Menu Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-12">
            {(() => {
              let runningIndex = 0;
              return groupedDishes.map(([categoryName, items]) => {
                const groupStartIdx = runningIndex;
                runningIndex += items.length;
                const hideGroupOnMobile =
                  selectedCategory === 'All' && !showAllMobile && groupStartIdx >= 6;

                return (
                  <div key={categoryName} className={hideGroupOnMobile ? 'hidden sm:block' : 'block'}>
                    {/* Category Heading */}
                    <div className="flex items-end justify-between gap-3 pb-3 sm:pb-4 border-b border-line">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-[22px] sm:text-3xl font-semibold text-ink">
                            {categoryName}
                          </h2>
                          <span className="hidden sm:inline-flex rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-semibold text-goldtext tabular-nums">
                            {items.length}
                          </span>
                        </div>
                        <div className="mt-1.5 sm:mt-2 h-0.5 w-12 bg-gold" />
                      </div>
                      <Link
                        to="/booking"
                        className="btn-outline-gold shrink-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium"
                      >
                        <span>Customize For Event</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Dish Cards Grid */}
                    <div className="mt-3.5 sm:mt-5 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
                      {items.map((dish, itemIdx) => {
                        const globalIdx = groupStartIdx + itemIdx;
                        const hideDishOnMobile =
                          selectedCategory === 'All' && !showAllMobile && globalIdx >= 6;
                        const entry = getShortlistEntry(dish.id);
                        const isShortlisted = Boolean(entry);

                        return (
                          <article
                            key={dish.id}
                            className={`group flex flex-col justify-between rounded-2xl border bg-card p-3 sm:p-4 lg:p-5 transition duration-200 hover:shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)] ${
                              isShortlisted
                                ? 'border-gold ring-1 ring-gold/40'
                                : 'border-line hover:border-gold'
                            } ${hideDishOnMobile ? 'hidden sm:flex' : 'flex'}`}
                          >
                            <div className="flex items-center sm:items-start gap-3 sm:gap-4">
                              <button
                                type="button"
                                onClick={() => setInspectingDish(dish)}
                                aria-label={`Inspect tasting notes for ${dish.name}`}
                                className="h-14 w-14 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-bg focus:outline-none"
                              >
                                <SafeImage
                                  src={dish.image}
                                  alt={dish.name}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                                />
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2 sm:gap-3">
                                  <button
                                    type="button"
                                    onClick={() => setInspectingDish(dish)}
                                    className="text-left min-w-0"
                                  >
                                    <h3 className="text-sm sm:text-[17px] font-semibold text-ink group-hover:text-goldtext transition leading-snug line-clamp-2">
                                      {dish.name}
                                    </h3>
                                  </button>
                                  <span className="shrink-0 rounded-full border border-line bg-bg px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-goldtext tabular-nums">
                                    ~{formatKES(dish.price)} / g
                                  </span>
                                </div>

                                <p className="mt-1 sm:mt-1.5 text-xs sm:text-[13px] leading-relaxed text-muted line-clamp-2">
                                  {dish.description}
                                </p>

                                <div className="hidden sm:flex mt-2.5 flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-goldtext">
                                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                                    {activeFormat.label} Ready
                                  </span>
                                  {(dish.dietary || []).map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-[10px] font-medium text-muted"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Mobile inline Shortlist Toggle */}
                              <div className="sm:hidden shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleDishInBrief(dish)}
                                  className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                    isShortlisted
                                      ? 'bg-gold text-ink'
                                      : 'border border-line bg-bg text-ink hover:border-gold'
                                  }`}
                                >
                                  {isShortlisted ? (
                                    <>
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>In Brief</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Select</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Desktop Tasting Notes + Shortlist Action Bar */}
                            <div className="hidden sm:flex mt-4 items-center justify-between gap-2 border-t border-line pt-3">
                              <span className="text-[11px] font-medium text-muted">
                                Served exclusively via catered event packages
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setInspectingDish(dish)}
                                  aria-label={`Tasting notes for ${dish.name}`}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-medium text-muted hover:border-gold hover:text-ink transition"
                                >
                                  <SlidersHorizontal className="h-3.5 w-3.5" />
                                  <span>Tasting Notes</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleDishInBrief(dish)}
                                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                    isShortlisted
                                      ? 'btn-gold'
                                      : 'btn-outline-gold'
                                  }`}
                                >
                                  {isShortlisted ? (
                                    <>
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>In Event Brief</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Add to Brief</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        )}

        {selectedCategory === 'All' && filteredDishes.length > 6 && (
          <div className="mt-5 text-center sm:hidden">
            <button
              type="button"
              onClick={() => setShowAllMobile((v) => !v)}
              className="btn-outline-gold min-h-[44px] rounded-full px-6 py-2 text-xs font-semibold"
            >
              {showAllMobile
                ? 'Show fewer dishes'
                : `Show ${filteredDishes.length - 6} more dishes`}
            </button>
          </div>
        )}

        {/* Catering Booking Wizard CTA Banner */}
        <div className="mt-8 sm:mt-12 rounded-2xl border border-line bg-card p-4 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-center md:text-left shadow-[0_14px_34px_-18px_rgba(42,33,24,0.12)]">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-bg">
              <Flame className="h-5 w-5 text-goldtext" />
            </span>
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-ink">
                Ready to Curate a Wedding, Corporate Gala, or Private Chef Table?
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-muted">
                Every creation above is freshly prepared exclusively for full-service catering bookings with live KES estimates and 50% deposit plans.
              </p>
            </div>
          </div>

          <Link
            to="/booking"
            className="btn-gold w-full md:w-auto min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm"
          >
            <span>Open Booking Wizard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          4. STICKY EVENT TASTING BRIEF DOCK
         ===================================================================== */}
      {shortlist.length > 0 && (
        <div className="fixed inset-x-4 bottom-4 sm:bottom-6 sm:left-1/2 sm:inset-x-auto sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-40 safe-bottom">
          <button
            type="button"
            onClick={handleBookWithShortlist}
            className="w-full min-h-[56px] flex items-center justify-between gap-3 rounded-full border border-gold bg-[#14110d] px-4 py-2.5 text-[#f6efdf] shadow-[0_18px_42px_-12px_rgba(20,17,13,0.5)] transition hover:opacity-95 active:scale-[0.99]"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-ink tabular-nums">
                {shortlist.length}
              </span>
              <span className="text-left min-w-0">
                <span className="block truncate text-xs font-semibold text-white">
                  Event Tasting Brief Ready
                </span>
                <span className="block truncate text-[10px] text-[#e0b94a]">
                  Format: {activeFormat.label} &bull; Tap to quote event
                </span>
              </span>
            </span>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-ink">
              <span>Book Event</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Tasting Notes & Event Preference Modal */}
      {inspectingDish && (
        <DishTastingModal
          dish={inspectingDish}
          existingEntry={getShortlistEntry(inspectingDish.id)}
          onClose={() => setInspectingDish(null)}
          onToggleBrief={toggleDishInBrief}
        />
      )}
    </div>
  );
}
