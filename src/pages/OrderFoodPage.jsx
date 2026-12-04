import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  Flame,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Store,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  DELIVERY_ZONES,
  MENU_ADDONS,
  MENU_CATEGORIES,
  RESTAURANT_CONFIG,
} from '../../shared/menuCatalog.js';
import { formatKES } from '../config/config';
import { useCart } from '../context/cartHelpers';
import { useCatalog } from '../context/catalogHelpers';
import SafeImage from '../components/SafeImage';
import Reveal from '../components/Reveal';

const DIETARY_FILTERS = ['All', 'Halal', 'Vegetarian', 'Gluten-Free'];

function DishCustomizerModal({ dish, onClose, onConfirmAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState(dish.defaultSpice || "Chef's Medium");
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [notes, setNotes] = useState('');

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

  const availableAddons = (dish.addonIds || [])
    .map((id) => MENU_ADDONS[id])
    .filter(Boolean);

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addonsCost = selectedAddons.reduce(
    (sum, id) => sum + (MENU_ADDONS[id]?.price || 0),
    0
  );
  const lineTotal = (dish.price + addonsCost) * quantity;

  const handleSubmit = () => {
    onConfirmAdd({
      itemId: dish.id,
      quantity,
      addonIds: selectedAddons,
      spiceLevel,
      notes,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${dish.name}`}
      onClick={onClose}
      className="animate-cinema-fade fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/85 sm:p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-cinema-zoom relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#D4AF37]/40 bg-[#12100E] text-white shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
      >
        {/* Dish Hero Image */}
        <div className="relative h-44 sm:h-52 shrink-0 overflow-hidden bg-black">
          <SafeImage
            src={dish.image}
            alt={dish.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12100E] via-[#12100E]/35 to-black/40" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish customization"
            className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <div>
              <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#0A0A0A]/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F3DA82]">
                {dish.category}
              </span>
              <h3 className="mt-1.5 text-lg sm:text-xl font-semibold text-white leading-snug">
                {dish.name}
              </h3>
            </div>
            <span className="shrink-0 text-base sm:text-lg font-bold text-[#F3DA82] tabular-nums">
              {formatKES(dish.price)}
            </span>
          </div>
        </div>

        {/* Scrollable Customization Options */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-5">
          <p className="text-xs sm:text-sm leading-relaxed text-white/75">{dish.description}</p>

          {/* Spice Level */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              Preferred Heat / Seasoning
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {RESTAURANT_CONFIG.spiceLevels.map((level) => {
                const active = spiceLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSpiceLevel(level)}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 px-2 text-xs font-medium transition ${active
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3DA82]'
                      : 'border-white/10 bg-[#0A0A0A] text-white/70 hover:border-white/25'
                      }`}
                  >
                    {level === 'Dynamite Hot' && <Flame className="h-3 w-3 text-[#C8102E]" />}
                    <span>{level}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chef Add-ons */}
          {availableAddons.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                Chef Pairings &amp; Extras (Optional)
              </p>
              <div className="mt-2 space-y-2">
                {availableAddons.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${checked
                        ? 'border-[#D4AF37]/65 bg-[#D4AF37]/12 text-white'
                        : 'border-white/10 bg-[#0A0A0A] text-white/80 hover:border-white/25'
                        }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${checked
                            ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0A]'
                            : 'border-white/30 bg-transparent'
                            }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className="font-medium">{addon.name}</span>
                      </span>
                      <span className="font-semibold text-[#F3DA82] tabular-nums">
                        +{formatKES(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Kitchen Note */}
          <div>
            <label
              htmlFor="dish-custom-notes"
              className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60"
            >
              Special Kitchen Note (Optional)
            </label>
            <textarea
              id="dish-custom-notes"
              rows={2}
              maxLength={220}
              placeholder="e.g., Sauce on the side, no cilantro, medium-rare steak..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Footer Quantity & Add CTA */}
        <div className="flex items-center gap-3 border-t border-white/10 bg-[#0D0B09] px-4 py-3.5 sm:px-5">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#141210] px-3 py-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-[#F3DA82]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[20px] text-center text-sm font-bold tabular-nums text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(25, q + 1))}
              aria-label="Increase quantity"
              className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-[#F3DA82]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-full py-3 text-xs sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add To Bag &bull; {formatKES(lineTotal)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderFoodPage() {
  const {
    fulfillmentType,
    deliveryZoneId,
    totals,
    addItem,
    quickDecrementDish,
    setFulfillmentType,
    setDeliveryZoneId,
    openDrawer,
    getDishCount,
  } = useCart();

  const { menuItems } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customizingDish, setCustomizingDish] = useState(null);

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

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-28 sm:pb-24 text-white">
      {/* =====================================================================
          1. COMPACT LUXURY RESTAURANT HERO & FULFILLMENT BAR
         ===================================================================== */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/20 pb-8 pt-5 sm:pb-10 sm:pt-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(212,175,55,0.34), rgba(200,16,46,0.18), transparent 72%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#141210]/90 px-3.5 py-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F3DA82] backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span>Kitchen Open Now</span>
                <span className="text-white/30">&bull;</span>
                <span className="text-white/75">{RESTAURANT_CONFIG.kitchenHours}</span>
              </div>

              <h1 className="mt-3.5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.1]">
                Order Fresh From{' '}
                <span className="text-gold-gradient italic">Chef Daniel&rsquo;s Kitchen</span>
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm lg:text-base text-white/75 leading-relaxed">
                Five-star plates, open-flame steaks, executive brunch, and gourmet platters cooked
                to order and delivered piping hot across Nairobi — with{' '}
                <span className="text-[#F3DA82] font-medium">
                  FREE delivery on orders over {formatKES(RESTAURANT_CONFIG.freeDeliveryThreshold)}
                </span>
                .
              </p>
            </div>

            {/* Express Delivery / Pickup Control Card */}
            <div className="w-full lg:w-[370px] shrink-0 rounded-2xl border border-[#D4AF37]/30 bg-[#141210]/95 p-3.5 shadow-2xl backdrop-blur-md space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0A0A0A] p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => setFulfillmentType('delivery')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${fulfillmentType === 'delivery'
                    ? 'bg-gold-gradient text-[#0A0A0A]'
                    : 'text-white/70 hover:text-white'
                    }`}
                >
                  <Truck className="h-3.5 w-3.5" />
                  <span>Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType('pickup')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${fulfillmentType === 'pickup'
                    ? 'bg-gold-gradient text-[#0A0A0A]'
                    : 'text-white/70 hover:text-white'
                    }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>Self Pickup</span>
                </button>
              </div>

              {fulfillmentType === 'delivery' ? (
                <select
                  aria-label="Select Nairobi delivery zone"
                  value={deliveryZoneId}
                  onChange={(e) => setDeliveryZoneId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  {DELIVERY_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.shortLabel} &bull; {formatKES(zone.fee)} ({zone.eta})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-[11px] text-white/80">
                  <span>Nairobi Central Kitchen</span>
                  <span className="font-semibold text-emerald-400">FREE &bull; 25–35 min</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. STICKY CATEGORY PILLS, DIETARY FILTERS & LIVE SEARCH
         ===================================================================== */}
      <div className="sticky top-[56px] sm:top-[64px] z-30 border-b border-white/10 bg-[#0A0A0A]/94 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 space-y-2.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            {/* Scrollable Category Pills */}
            <div
              role="tablist"
              aria-label="Restaurant menu categories"
              className="flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 md:mx-0 md:px-0"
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
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${active
                      ? 'bg-gold-gradient text-[#0A0A0A] font-semibold shadow-[0_0_18px_rgba(212,175,55,0.4)]'
                      : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                      }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-black/15 text-[#0A0A0A]' : 'bg-white/10 text-white/60'
                        }`}
                    >
                      {categoryCounts[category] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & Dietary Filters */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
                <input
                  id="menu-dish-search"
                  type="search"
                  aria-label="Search menu dishes"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes..."
                  className="w-full rounded-full border border-white/15 bg-[#141210] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="hidden sm:flex items-center gap-1">
                {DIETARY_FILTERS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedDietary(tag)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${selectedDietary === tag
                      ? 'border border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3DA82]'
                      : 'border border-white/10 bg-[#141210] text-white/60 hover:text-white'
                      }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. RESTAURANT MENU GRID (COMPACT LUXURY CARDS)
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {filteredDishes.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#141210] p-10 text-center">
            <UtensilsCrossed className="mx-auto h-8 w-8 text-[#D4AF37]" />
            <h2 className="mt-3 text-lg font-semibold text-white">No Dishes Match Your Filter</h2>
            <p className="mt-1 text-xs text-white/60">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedDietary('All');
                setSearchQuery('');
              }}
              className="btn-outline-gold mt-4 rounded-full px-5 py-2 text-xs font-semibold"
            >
              Reset Menu Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredDishes.map((dish, idx) => {
              const countInBag = getDishCount(dish.id);
              return (
                <Reveal key={dish.id} delay={Math.min(idx * 35, 180)}>
                  <article className="group flex h-full flex-row sm:flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141210] transition duration-300 hover:border-[#D4AF37]/50 hover:shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
                    {/* Dish Photo (Compact Left Square on Phone -> Wide Editorial Header on sm+) */}
                    <button
                      type="button"
                      onClick={() => setCustomizingDish(dish)}
                      aria-label={`Customize ${dish.name}`}
                      className="relative w-32 shrink-0 sm:w-full sm:h-48 overflow-hidden bg-black text-left focus:outline-none"
                    >
                      <SafeImage
                        src={dish.image}
                        alt={dish.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-transparent to-black/25" />

                      {dish.badge && (
                        <span className="absolute left-2 top-2 sm:left-3 sm:top-3 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 bg-[#0A0A0A]/85 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#F3DA82] backdrop-blur-md">
                          <Sparkles className="h-2.5 w-2.5 text-[#D4AF37]" />
                          <span>{dish.badge}</span>
                        </span>
                      )}

                      <span className="hidden sm:inline-flex absolute right-3 top-3 items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[10px] text-white/80 backdrop-blur-md">
                        <Clock className="h-3 w-3 text-[#D4AF37]" />
                        <span>{dish.prepTime}</span>
                      </span>
                    </button>

                    {/* Dish Details & Quick Add Controls */}
                    <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-white/50">
                          <span className="text-[#D4AF37]/90 font-semibold">{dish.category}</span>
                          <span className="sm:hidden inline-flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5 text-[#D4AF37]" />
                            {dish.prepTime}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setCustomizingDish(dish)}
                          className="mt-1 block text-left"
                        >
                          <h2 className="text-sm sm:text-lg font-semibold text-white group-hover:text-[#F3DA82] transition leading-snug line-clamp-2">
                            {dish.name}
                          </h2>
                        </button>

                        <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-white/65 line-clamp-2 sm:line-clamp-3">
                          {dish.description}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          {(dish.dietary || []).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/10 bg-[#0A0A0A] px-2 py-0.5 text-[9px] sm:text-[10px] text-white/65"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 sm:mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:pt-3">
                        <p className="text-sm sm:text-lg font-bold text-[#F3DA82] tabular-nums">
                          {formatKES(dish.price)}
                        </p>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCustomizingDish(dish)}
                            aria-label={`Customize ${dish.name}`}
                            title="Customize spice & add-ons"
                            className="inline-flex h-8 w-8 sm:h-9 sm:w-auto sm:px-3 items-center justify-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] text-[11px] font-medium text-white/75 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Customize</span>
                          </button>

                          {countInBag > 0 ? (
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-2 py-1 text-[#0A0A0A] shadow-md">
                              <button
                                type="button"
                                onClick={() => quickDecrementDish(dish.id)}
                                aria-label={`Remove one ${dish.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/15 hover:bg-black/25 transition"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[16px] text-center text-xs font-bold tabular-nums">
                                {countInBag}
                              </span>
                              <button
                                type="button"
                                onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                                aria-label={`Add one more ${dish.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/15 hover:bg-black/25 transition"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                              className="btn-gold inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* Catering Upsell Strip for Large Groups */}
        <div className="mt-10 rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#161310] via-[#12100E] to-[#161310] p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#0A0A0A]">
              <Flame className="h-5 w-5 text-[#C8102E]" />
            </span>
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-white">
                Ordering For 20+ Guests, a Wedding, or Corporate Summit?
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm text-white/65">
                Use our full Event Catering Booking Wizard for live buffet chafers, waitstaff, and
                50% deposit plans.
              </p>
            </div>
          </div>

          <Link
            to="/booking"
            className="btn-outline-gold w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm font-semibold"
          >
            <span>Book Full Event Catering</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          4. FLOATING STICKY BAG DOCK (CLEAR OF FLOATING WHATSAPP ON PHONES)
         ===================================================================== */}
      {totals.totalItemCount > 0 && (
        <div className="fixed inset-x-4 bottom-[78px] sm:bottom-6 sm:left-1/2 sm:inset-x-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md z-40">
          <button
            type="button"
            onClick={openDrawer}
            className="w-full flex items-center justify-between gap-3 rounded-full border border-[#F3DA82]/70 bg-[#12100E]/95 px-4 py-3 text-white shadow-[0_18px_50px_rgba(0,0,0,0.85),0_0_25px_rgba(212,175,55,0.28)] backdrop-blur-xl transition hover:border-[#F3DA82] hover:scale-[1.01] active:scale-[0.99]"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-gradient text-xs font-bold text-[#0A0A0A] tabular-nums">
                {totals.totalItemCount}
              </span>
              <span className="text-left">
                <span className="block text-xs font-semibold text-white">View Order Bag</span>
                <span className="block text-[10px] text-[#F3DA82]">
                  {totals.freeDeliveryApplied
                    ? 'FREE Delivery Unlocked'
                    : fulfillmentType === 'pickup'
                      ? 'Self Pickup (Free)'
                      : `ETA ${totals.eta}`}
                </span>
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A] tabular-nums">
              <span>{formatKES(totals.totalAmount)}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Dish Customization Modal */}
      {customizingDish && (
        <DishCustomizerModal
          dish={customizingDish}
          onClose={() => setCustomizingDish(null)}
          onConfirmAdd={addItem}
        />
      )}
    </div>
  );
}

