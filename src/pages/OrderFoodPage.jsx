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
import PageHeroBanner from '../components/PageHeroBanner';
import SafeImage from '../components/SafeImage';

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
      className="animate-cinema-fade fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-ink/75 sm:p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-cinema-zoom relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-line bg-card text-ink"
      >
        {/* Modal Header with Uniform Thumbnail */}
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
                {dish.category}
              </span>
              <h3 className="mt-0.5 text-lg font-semibold text-ink leading-snug">
                {dish.name}
              </h3>
              <p className="mt-0.5 text-sm font-bold text-goldtext tabular-nums">
                {formatKES(dish.price)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish customization"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-ink hover:border-gold hover:text-goldtext transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Customization Options */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-5">
          <p className="text-xs sm:text-sm leading-relaxed text-muted">{dish.description}</p>

          {/* Spice Level */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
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

          {/* Chef Add-ons */}
          {availableAddons.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-goldtext">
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
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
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
                      <span className="font-semibold text-goldtext tabular-nums">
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
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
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
              className="mt-1.5 w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Footer Quantity & Add CTA */}
        <div className="flex items-center gap-3 border-t border-line bg-bg px-4 py-3.5 sm:px-5 safe-bottom">
          <div className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-line bg-card px-3 py-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-bg hover:text-goldtext"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[20px] text-center text-sm font-bold tabular-nums text-ink">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(25, q + 1))}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-bg hover:text-goldtext"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="btn-gold flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full py-3 text-xs sm:text-sm"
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
  const [showAllMobile, setShowAllMobile] = useState(false);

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

  // Group filtered dishes by category for corporate catering layout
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
          1. OPTION-A EDITORIAL ARCHITECTURAL MENU HEADER & FULFILLMENT CONSOLE
         ===================================================================== */}
      <PageHeroBanner
        compact
        breadcrumbLabel="Order Food"
        eyebrow={`Kitchen Open Now • ${RESTAURANT_CONFIG.kitchenHours}`}
        title="Order Fresh From"
        highlight="Chef Daniel’s Kitchen"
        subtitle={`Five-star plates, open-flame steaks, executive brunch, and gourmet platters cooked to order across Nairobi — with FREE delivery on orders over ${formatKES(RESTAURANT_CONFIG.freeDeliveryThreshold)}.`}
        badges={[
          'Cooked Fresh to Order',
          `Free Delivery Over ${formatKES(RESTAURANT_CONFIG.freeDeliveryThreshold)}`,
          'M-Pesa STK & Till',
        ]}
        aside={
          <div className="w-full rounded-2xl border border-gold/35 bg-card p-4 sm:p-5 space-y-3 shadow-[0_16px_38px_-18px_rgba(42,33,24,0.16)]">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-goldtext">
                Delivery &amp; Pickup Desk
              </span>
              <span className="text-[11px] font-medium text-muted">
                {fulfillmentType === 'delivery' ? 'Doorstep Courier' : 'Central Kitchen'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-bg p-1 border border-line">
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  fulfillmentType === 'delivery'
                    ? 'bg-gold text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Truck className="h-3.5 w-3.5" />
                <span>Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  fulfillmentType === 'pickup'
                    ? 'bg-gold text-ink'
                    : 'text-muted hover:text-ink'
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
                className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-xs text-ink focus:border-gold focus:outline-none"
              >
                {DELIVERY_ZONES.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.shortLabel} &bull; {formatKES(zone.fee)} ({zone.eta})
                  </option>
                ))}
              </select>
            ) : (
              <p className="flex min-h-[44px] items-center justify-between rounded-xl border border-line bg-bg px-3.5 py-2 text-xs text-ink">
                <span>Nairobi Central Kitchen</span>
                <span className="font-semibold text-goldtext">FREE &bull; 25–35 min</span>
              </p>
            )}

            {totals.totalItemCount > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="flex w-full min-h-[42px] items-center justify-between rounded-xl border border-gold/40 bg-[#FAF5EC] px-3.5 py-2 text-xs font-semibold text-ink hover:border-gold transition"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="h-3.5 w-3.5 text-goldtext" />
                  <span>{totals.totalItemCount} items in order bag</span>
                </span>
                <span className="text-goldtext tabular-nums">{formatKES(totals.totalAmount)} &rarr;</span>
              </button>
            )}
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
              aria-label="Restaurant menu categories"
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
                aria-label="Search menu dishes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search steaks, bowls, platters..."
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
              Showing <span className="font-semibold text-ink tabular-nums">{filteredDishes.length}</span> crafted dishes
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. CORPORATE CATERING MENU — GROUPED BY CATEGORY WITH CLEAN CARDS
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {groupedDishes.length === 0 ? (
          <div className="rounded-2xl border border-line bg-card p-10 text-center">
            <UtensilsCrossed className="mx-auto h-8 w-8 text-goldtext" />
            <h2 className="mt-3 text-lg font-semibold text-ink">No Dishes Match Your Filter</h2>
            <p className="mt-1 text-xs text-muted">
              Try clearing your search or switching back to All categories.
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
                    {/* Category Heading + Short Divider + Request a Quote */}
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
                        <span>Request Group Quote</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Clean Corporate Rows / Architectural Cards */}
                    <div className="mt-3.5 sm:mt-5 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
                      {items.map((dish, itemIdx) => {
                        const globalIdx = groupStartIdx + itemIdx;
                        const hideDishOnMobile =
                          selectedCategory === 'All' && !showAllMobile && globalIdx >= 6;
                        const countInBag = getDishCount(dish.id);
                        return (
                          <article
                            key={dish.id}
                            className={`group flex flex-col justify-between rounded-2xl border border-line bg-card p-3 sm:p-4 lg:p-5 transition duration-200 hover:border-gold hover:shadow-[0_14px_34px_-18px_rgba(42,33,24,0.16)] ${
                              hideDishOnMobile ? 'hidden sm:flex' : 'flex'
                            }`}
                          >
                            <div className="flex items-center sm:items-start gap-3 sm:gap-4">
                              <button
                                type="button"
                                onClick={() => setCustomizingDish(dish)}
                                aria-label={`Customize ${dish.name}`}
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
                                    onClick={() => setCustomizingDish(dish)}
                                    className="text-left min-w-0"
                                  >
                                    <h3 className="text-sm sm:text-[17px] font-semibold text-ink group-hover:text-goldtext transition leading-snug line-clamp-2">
                                      {dish.name}
                                    </h3>
                                  </button>
                                  <p className="shrink-0 rounded-full border border-line bg-bg px-2.5 py-0.5 text-xs sm:text-sm font-bold text-goldtext tabular-nums">
                                    {formatKES(dish.price)}
                                  </p>
                                </div>

                                <p className="mt-1 sm:mt-1.5 text-xs sm:text-[13px] leading-relaxed text-muted line-clamp-2">
                                  {dish.description}
                                </p>

                                <div className="hidden sm:flex mt-2.5 flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                                    <Clock className="h-3 w-3 text-goldtext" />
                                    {dish.prepTime}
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

                              {/* Mobile inline Add / Stepper */}
                              <div className="sm:hidden shrink-0">
                                {countInBag > 0 ? (
                                  <div className="inline-flex items-center gap-1 rounded-lg border border-gold bg-bg px-1.5 py-1 text-ink">
                                    <button
                                      type="button"
                                      onClick={() => quickDecrementDish(dish.id)}
                                      aria-label={`Remove one ${dish.name}`}
                                      className="flex h-8 w-8 items-center justify-center rounded-md bg-card"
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
                                      className="flex h-8 w-8 items-center justify-center rounded-md bg-card"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink hover:border-gold"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>Add</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Desktop Customize + Add row */}
                            <div className="hidden sm:flex mt-4 items-center justify-between gap-2 border-t border-line pt-3">
                              <span className="text-[11px] font-medium text-muted">
                                Tap photo or customize for spice &amp; pairings
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setCustomizingDish(dish)}
                                  aria-label={`Customize ${dish.name}`}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-medium text-muted hover:border-gold hover:text-ink transition"
                                >
                                  <SlidersHorizontal className="h-3.5 w-3.5" />
                                  <span>Customize</span>
                                </button>

                                {countInBag > 0 ? (
                                  <div className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold bg-bg px-2 py-1 text-ink">
                                    <button
                                      type="button"
                                      onClick={() => quickDecrementDish(dish.id)}
                                      aria-label={`Remove one ${dish.name}`}
                                      className="flex h-7 w-7 items-center justify-center rounded-full bg-card hover:bg-gold transition"
                                    >
                                      <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="min-w-[18px] text-center text-xs font-bold tabular-nums">
                                      {countInBag}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                                      aria-label={`Add one more ${dish.name}`}
                                      className="flex h-7 w-7 items-center justify-center rounded-full bg-card hover:bg-gold transition"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => addItem({ itemId: dish.id, quantity: 1 })}
                                    className="btn-gold inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>Add</span>
                                  </button>
                                )}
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

        {/* Catering Upsell Strip for Large Groups */}
        <div className="mt-8 sm:mt-12 rounded-2xl border border-line bg-card p-4 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-bg">
              <Flame className="h-5 w-5 text-goldtext" />
            </span>
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-ink">
                Ordering For 20+ Guests, a Wedding, or Corporate Summit?
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-muted">
                Use our full Event Catering Booking Wizard for live buffet chafers, waitstaff, and
                50% deposit plans.
              </p>
            </div>
          </div>

          <Link
            to="/booking"
            className="btn-gold w-full md:w-auto min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm"
          >
            <span>Book Full Event Catering</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          4. STICKY BAG DOCK
         ===================================================================== */}
      {totals.totalItemCount > 0 && (
        <div className="fixed inset-x-4 bottom-4 sm:bottom-6 sm:left-1/2 sm:inset-x-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md z-40 safe-bottom">
          <button
            type="button"
            onClick={openDrawer}
            className="w-full min-h-[56px] flex items-center justify-between gap-3 rounded-full border border-gold bg-ink px-4 py-2.5 text-bg shadow-[0_18px_42px_-12px_rgba(28,24,20,0.42)] transition hover:opacity-95 active:scale-[0.99]"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-xs font-bold text-ink tabular-nums">
                {totals.totalItemCount}
              </span>
              <span className="text-left">
                <span className="block text-xs font-semibold text-card">View Order Bag</span>
                <span className="block text-[10px] text-gold">
                  {totals.freeDeliveryApplied
                    ? 'FREE Delivery Unlocked'
                    : fulfillmentType === 'pickup'
                      ? 'Self Pickup (Free)'
                      : `ETA ${totals.eta}`}
                </span>
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-ink tabular-nums">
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
