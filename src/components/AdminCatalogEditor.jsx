import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MENU_CATEGORIES, RESTAURANT_CONFIG } from '../../shared/menuCatalog.js';
import { formatKES } from '../config/config';
import {
  resetAdminCatalog,
  saveAdminCatalog,
  uploadAdminImage,
} from '../services/paymentHandlers';
import SafeImage from './SafeImage';

const CATALOG_CACHE_KEY = 'dsc_live_catalog_snapshot_v1';
const CATALOG_SYNC_KEY = 'dsc_catalog_updated_at';
const CATALOG_CHANNEL_NAME = 'dsc-catalog-sync';

function broadcastCatalogUpdated(targetKey, updatedList) {
  if (typeof window === 'undefined') return;
  try {
    // Update warm snapshot for same-browser tabs so returning to the site has zero flash
    const existingRaw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : {};
    if (Array.isArray(updatedList) && updatedList.length > 0) {
      const nextSnapshot = {
        ...existing,
        ...(targetKey === 'menu_items' ? { menuItems: updatedList } : { services: updatedList }),
        savedAt: Date.now(),
      };
      window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(nextSnapshot));
    }
    window.localStorage.setItem(CATALOG_SYNC_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors in private browsing
  }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(CATALOG_CHANNEL_NAME);
      ch.postMessage({ type: 'catalog-updated', target: targetKey, at: Date.now() });
      ch.close();
    } catch {
      // Ignore BroadcastChannel errors
    }
  }
}

const SERVICE_CATEGORIES = [
  'Catering',
  'Events',
  'Live Fire',
  'Bespoke Dining',
  'Production',
  'Advisory',
  'Custom Events',
];

const DIETARY_OPTIONS = ['Halal', 'Vegetarian', 'Vegan', 'Gluten-Free'];

/**
 * Client-side Canvas image resizer & JPEG compressor so large phone camera photos
 * upload reliably (< 200 KB) and load fast for customers.
 */
async function compressImageFile(file, maxWidth = 1200, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          fileName: (file.name || 'photo.jpg').replace(/\.[^.]+$/, '.jpg'),
          mimeType: 'image/jpeg',
          base64: dataUrl,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function createBlankDish() {
  return {
    id: `dish-${Date.now().toString(36)}`,
    name: '',
    category: 'Signature Plates',
    price: 1500,
    prepTime: '20–30 min',
    badge: 'New Arrival',
    featured: false,
    image: '/images/signature-arancini-hero.jpg',
    description: '',
    dietary: ['Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['chili-aioli', 'passion-spritz', 'kenyan-dawa'],
  };
}

function createBlankService() {
  return {
    id: `service-${Date.now().toString(36)}`,
    name: '',
    shortName: '',
    category: 'Catering',
    tagline: '',
    description: '',
    startingPrice: 3000,
    pricingModel: 'per_guest',
    unitLabel: 'per guest',
    minGuests: 20,
    quoteEligible: false,
    featured: false,
    image: '/images/services/service-corporate.jpg',
    highlights: [''],
  };
}

export default function AdminCatalogEditor({
  mode = 'menu', // 'menu' | 'services'
  items = [],
  onItemsUpdated,
  onUnauthorized,
}) {
  const isMenu = mode === 'menu';
  const targetKey = isMenu ? 'menu_items' : 'services';

  const [draftItems, setDraftItems] = useState(items);
  const [dirty, setDirty] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [resetting, setResetting] = useState(false);
  const [uploadingId, setUploadingId] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [editingItem, setEditingItem] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const quickFileInputRef = useRef(null);
  const quickUploadTargetIdRef = useRef('');
  const latestItemsRef = useRef(items);
  const inFlightRef = useRef(false);
  const queuedSaveMsgRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Keep draft synchronized when fresh server items arrive and no save is pending
  const [syncedSource, setSyncedSource] = useState(items);
  if (items !== syncedSource) {
    setSyncedSource(items);
    if (!dirty && !saving) {
      setDraftItems(items);
    }
  }

  useEffect(() => {
    latestItemsRef.current = draftItems;
  }, [draftItems]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  /**
   * Serialized instant live persistence: immediately writes changes to Neon Postgres,
   * prevents race conditions on rapid edits, and broadcasts live updates to open tabs.
   */
  const persistLive = useCallback(
    async (itemsToSave, successMessage) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      latestItemsRef.current = itemsToSave;

      if (inFlightRef.current) {
        queuedSaveMsgRef.current = successMessage || 'Changes saved live on the website!';
        return true;
      }

      inFlightRef.current = true;
      setSaving(true);
      setFeedback({ type: '', text: '' });

      let ok = false;
      let currentPayload = itemsToSave;
      let currentMsg =
        successMessage ||
        (isMenu
          ? 'Menu price & dish changes saved live on the website!'
          : 'Service pricing & updates saved live on the website!');

      while (currentPayload) {
        queuedSaveMsgRef.current = null;
        const res = await saveAdminCatalog(targetKey, currentPayload);

        if (res.status === 401) {
          inFlightRef.current = false;
          setSaving(false);
          onUnauthorized?.();
          return false;
        }

        if (!res.ok) {
          inFlightRef.current = false;
          setSaving(false);
          setDirty(true);
          setFeedback({
            type: 'error',
            text: res.error || 'Could not save live changes. Tap "Save Now" to retry.',
          });
          return false;
        }

        const updatedList = isMenu ? res.menuItems : res.services;
        ok = true;

        // If another edit happened while this save was in-flight, flush the newer list next
        if (queuedSaveMsgRef.current !== null) {
          currentPayload = latestItemsRef.current;
          currentMsg = queuedSaveMsgRef.current;
          continue;
        }

        if (Array.isArray(updatedList)) {
          setDraftItems(updatedList);
          latestItemsRef.current = updatedList;
          onItemsUpdated?.(updatedList);
          broadcastCatalogUpdated(targetKey, updatedList);
        }

        setDirty(false);
        setLastSavedAt(
          new Date().toLocaleTimeString('en-KE', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        );
        setFeedback({ type: 'success', text: currentMsg });
        currentPayload = null;
      }

      inFlightRef.current = false;
      setSaving(false);
      return ok;
    },
    [isMenu, onItemsUpdated, onUnauthorized, targetKey]
  );

  const scheduleAutoSave = useCallback(
    (nextItems, successMessage) => {
      latestItemsRef.current = nextItems;
      setDirty(true);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null;
        persistLive(latestItemsRef.current, successMessage);
      }, 550);
    },
    [persistLive]
  );

  const categories = isMenu
    ? ['All', ...new Set([...MENU_CATEGORIES.slice(1), ...draftItems.map((i) => i.category).filter(Boolean)])]
    : ['All', ...new Set([...SERVICE_CATEGORIES, ...draftItems.map((i) => i.category).filter(Boolean)])];

  const filtered = draftItems.filter((item) => {
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${item.name} ${item.category} ${item.description || ''}`.toLowerCase().includes(q);
  });

  const handleQuickPriceChange = (id, rawVal) => {
    const cleanedVal = rawVal === '' ? '' : Math.max(0, Math.round(Number(rawVal) || 0));
    const numericVal = Math.max(0, Math.round(Number(rawVal) || 0));

    const nextUiList = draftItems.map((item) =>
      item.id === id
        ? isMenu
          ? { ...item, price: cleanedVal }
          : { ...item, startingPrice: cleanedVal }
        : item
    );
    const nextPersistList = draftItems.map((item) =>
      item.id === id
        ? isMenu
          ? { ...item, price: numericVal }
          : { ...item, startingPrice: numericVal }
        : item
    );

    setDraftItems(nextUiList);
    setFeedback({ type: '', text: '' });

    const targetItem = nextPersistList.find((item) => item.id === id);
    scheduleAutoSave(
      nextPersistList,
      `Saved ${targetItem?.name || 'price'} (${formatKES(numericVal)}) live on the website!`
    );
  };

  const handlePriceBlur = (id) => {
    if (!dirty && !debounceTimerRef.current) return;
    const normalized = latestItemsRef.current.map((item) =>
      isMenu
        ? { ...item, price: Math.max(0, Math.round(Number(item.price) || 0)) }
        : { ...item, startingPrice: Math.max(0, Math.round(Number(item.startingPrice) || 0)) }
    );
    const targetItem = normalized.find((item) => item.id === id);
    const val = isMenu ? targetItem?.price : targetItem?.startingPrice;
    persistLive(
      normalized,
      `Saved ${targetItem?.name || 'price'} (${formatKES(val || 0)}) live on the website!`
    );
  };

  const handleToggleFeatured = (id) => {
    const nextList = draftItems.map((item) =>
      item.id === id ? { ...item, featured: !item.featured } : item
    );
    const changed = nextList.find((item) => item.id === id);
    setDraftItems(nextList);
    persistLive(
      nextList,
      changed?.featured
        ? `"${changed.name}" is now featured live on the homepage!`
        : `"${changed?.name || 'Item'}" homepage highlight updated live.`
    );
  };

  const handleDeleteItem = (id, name) => {
    if (draftItems.length <= 1) {
      setFeedback({
        type: 'error',
        text: `Keep at least one ${isMenu ? 'dish' : 'service'} active in the catalog.`,
      });
      return;
    }
    if (!window.confirm(`Remove "${name}" from the live website now?`)) {
      return;
    }
    const nextList = draftItems.filter((item) => item.id !== id);
    setDraftItems(nextList);
    persistLive(nextList, `Removed "${name}" from the live website.`);
  };

  const handleUploadImageFile = async (
    file,
    onSuccessUrl,
    targetId = 'modal',
    autoFeedback = true
  ) => {
    if (!file) return;
    setFeedback({ type: '', text: '' });
    setUploadingId(targetId);

    try {
      const compressed = await compressImageFile(file);
      const res = await uploadAdminImage(compressed);
      setUploadingId('');

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (!res.ok || !res.imageUrl) {
        setFeedback({ type: 'error', text: res.error || 'Image upload failed.' });
        return;
      }

      await onSuccessUrl(res.imageUrl);
      if (autoFeedback) {
        setFeedback({
          type: 'success',
          text: 'Photo uploaded! Click "Save & Publish Live" below to confirm.',
        });
      }
    } catch (err) {
      setUploadingId('');
      setFeedback({ type: 'error', text: err.message || 'Could not process image.' });
    }
  };

  const triggerQuickUpload = (itemId) => {
    quickUploadTargetIdRef.current = itemId;
    if (quickFileInputRef.current) {
      quickFileInputRef.current.value = '';
      quickFileInputRef.current.click();
    }
  };

  const handleQuickFileSelected = async (e) => {
    const file = e.target.files?.[0];
    const targetId = quickUploadTargetIdRef.current;
    if (!file || !targetId) return;

    await handleUploadImageFile(
      file,
      async (imageUrl) => {
        const nextList = latestItemsRef.current.map((item) =>
          item.id === targetId ? { ...item, image: imageUrl } : item
        );
        const changed = nextList.find((item) => item.id === targetId);
        setDraftItems(nextList);
        await persistLive(
          nextList,
          `New photo for "${changed?.name || 'item'}" is now LIVE on the website!`
        );
      },
      targetId,
      false
    );
  };

  const handleApplyModalSave = async (e) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;

    const prepared = isMenu
      ? {
          ...editingItem,
          name: editingItem.name.trim(),
          price: Math.max(0, Math.round(Number(editingItem.price) || 0)),
          badge: editingItem.badge?.trim() || null,
          description: (editingItem.description || '').trim(),
        }
      : {
          ...editingItem,
          name: editingItem.name.trim(),
          shortName: (editingItem.shortName || editingItem.name).trim(),
          startingPrice: Math.max(0, Math.round(Number(editingItem.startingPrice) || 0)),
          minGuests: Math.max(1, Math.round(Number(editingItem.minGuests) || 1)),
          tagline: (editingItem.tagline || '').trim(),
          description: (editingItem.description || '').trim(),
          highlights: (editingItem.highlights || []).map((h) => h.trim()).filter(Boolean),
        };

    const nextList = isCreatingNew
      ? [prepared, ...latestItemsRef.current]
      : latestItemsRef.current.map((item) => (item.id === prepared.id ? prepared : item));

    setDraftItems(nextList);
    const saved = await persistLive(
      nextList,
      isCreatingNew
        ? `"${prepared.name}" has been added and published LIVE on the website!`
        : `"${prepared.name}" changes are now LIVE on the website!`
    );

    if (saved) {
      setEditingItem(null);
      setIsCreatingNew(false);
    }
  };

  const handlePublish = async () => {
    const normalized = latestItemsRef.current.map((item) =>
      isMenu
        ? { ...item, price: Math.max(0, Math.round(Number(item.price) || 0)) }
        : { ...item, startingPrice: Math.max(0, Math.round(Number(item.startingPrice) || 0)) }
    );
    await persistLive(
      normalized,
      isMenu
        ? 'All restaurant menu prices, dishes & photos are LIVE for customers!'
        : 'All catering services, pricing & images are LIVE for customers!'
    );
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        `Restore built-in default ${isMenu ? 'restaurant menu' : 'catering services'}? Custom price/item edits will revert.`
      )
    ) {
      return;
    }
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setResetting(true);
    setFeedback({ type: '', text: '' });
    const res = await resetAdminCatalog(targetKey);
    setResetting(false);

    if (res.status === 401) {
      onUnauthorized?.();
      return;
    }
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || 'Could not reset catalog.' });
      return;
    }

    const freshList = isMenu ? res.menuItems : res.services;
    if (Array.isArray(freshList)) {
      setDraftItems(freshList);
      latestItemsRef.current = freshList;
      onItemsUpdated?.(freshList);
      broadcastCatalogUpdated(targetKey, freshList);
    }
    setDirty(false);
    setFeedback({ type: 'success', text: 'Restored default catalog live on the website.' });
  };

  return (
    <div className="mt-5 space-y-4">
      {/* Hidden Shared File Input For Quick 1-Tap Photo Replacement */}
      <input
        ref={quickFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleQuickFileSelected}
        className="hidden"
      />

      {/* Sticky Action & Live Auto-Save Status Bar */}
      <div className="sticky top-16 z-30 rounded-2xl border border-[#D4AF37]/30 bg-[#141210]/95 backdrop-blur-xl p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-semibold text-white">
              {isMenu ? 'Restaurant Food Menu & Photos' : 'Catering Services & KES Pricing'}
            </h2>
            {saving ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Saving Live...</span>
              </span>
            ) : dirty ? (
              <span className="rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Syncing...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                <span>Auto-Save Live{lastSavedAt ? ` • ${lastSavedAt}` : ''}</span>
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-white/60">
            {isMenu
              ? 'Every price edit, photo upload, or new dish saves automatically to the live website.'
              : 'Every rate change, photo upload, or service edit saves automatically to the live website.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsCreatingNew(true);
              setEditingItem(isMenu ? createBlankDish() : createBlankService());
            }}
            className="btn-outline-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isMenu ? 'Add New Meal' : 'Add New Service'}</span>
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={saving}
            className="btn-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>{saving ? 'Saving Live...' : dirty ? 'Save Now' : 'Saved Live'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={resetting}
            title="Restore built-in defaults"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-2 text-xs text-white/65 hover:border-rose-400/50 hover:text-rose-200 transition disabled:opacity-50"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.text && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 rounded-2xl border p-3.5 text-xs ${
            feedback.type === 'error'
              ? 'border-[#C8102E]/60 bg-[#C8102E]/15 text-rose-100'
              : 'border-emerald-500/45 bg-emerald-500/12 text-emerald-200'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#C8102E]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                categoryFilter === cat
                  ? 'bg-gold-gradient text-[#0A0A0A] font-semibold'
                  : 'border border-white/15 bg-[#141210] text-white/70 hover:border-[#D4AF37]/50 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
          <input
            id={`cms-search-${mode}`}
            type="search"
            aria-label={`Search ${isMenu ? 'meals' : 'services'}`}
            placeholder={`Search ${isMenu ? 'meals' : 'services'}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-white/15 bg-[#141210] py-2 pl-8 pr-3 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </div>

      {/* Editable Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((item) => {
          const priceValue = isMenu ? item.price : item.startingPrice;
          const isUploadingThis = uploadingId === item.id;

          return (
            <div
              key={item.id}
              className="flex gap-3.5 rounded-2xl border border-white/10 bg-[#141210] p-3.5 transition hover:border-[#D4AF37]/40"
            >
              {/* Photo Thumbnail with Instant Upload Overlay */}
              <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black group">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  disabled={isUploadingThis}
                  onClick={() => triggerQuickUpload(item.id)}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/65 text-[10px] font-semibold text-[#F3DA82] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition backdrop-blur-[2px]"
                >
                  {isUploadingThis ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  <span>{isUploadingThis ? 'Uploading...' : 'Change Photo'}</span>
                </button>
              </div>

              {/* Details & Inline Price Input */}
              <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-semibold text-white leading-snug line-clamp-1">
                        {item.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(item.id)}
                      title={
                        item.featured
                          ? 'Featured on Homepage (click to unfeature)'
                          : 'Feature on Homepage'
                      }
                      className={`shrink-0 rounded-full p-1.5 border transition ${
                        item.featured
                          ? 'border-[#D4AF37]/60 bg-[#D4AF37]/18 text-[#F3DA82]'
                          : 'border-white/10 bg-[#0A0A0A] text-white/35 hover:text-white/75'
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${item.featured ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="mt-1 text-[11px] text-white/60 line-clamp-2 leading-snug">
                    {item.description}
                  </p>
                </div>

                {/* Inline KES Price Editor + Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-white/50">KES</span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      aria-label={`Price for ${item.name}`}
                      value={priceValue}
                      onChange={(e) => handleQuickPriceChange(item.id, e.target.value)}
                      onBlur={() => handlePriceBlur(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.currentTarget.blur();
                        }
                      }}
                      className="w-24 rounded-lg border border-white/15 bg-[#0A0A0A] px-2.5 py-1 text-xs font-bold tabular-nums text-[#F3DA82] focus:border-[#D4AF37] focus:outline-none"
                    />
                    {!isMenu && (
                      <span className="text-[10px] text-white/45">{item.unitLabel}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingNew(false);
                        setEditingItem({
                          ...item,
                          highlights: Array.isArray(item.highlights) ? [...item.highlights] : [],
                          dietary: Array.isArray(item.dietary) ? [...item.dietary] : [],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] px-2.5 py-1 text-[11px] text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id, item.name)}
                      aria-label={`Delete ${item.name}`}
                      className="rounded-full border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500 hover:text-white transition"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          FULL ITEM EDITOR / ADD NEW MODAL
         ===================================================================== */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isCreatingNew ? 'Add New Item' : `Edit ${editingItem.name}`}
          onClick={() => setEditingItem(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 sm:p-5 backdrop-blur-md"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleApplyModalSave}
            className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#D4AF37]/45 bg-[#12100E] text-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  {isMenu ? 'Restaurant Menu CMS' : 'Catering Service CMS'}
                </p>
                <h3 className="text-lg font-semibold text-white">
                  {isCreatingNew
                    ? isMenu
                      ? 'Add New Meal'
                      : 'Add New Service'
                    : `Edit ${editingItem.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Close editor"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#D4AF37]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs">
              {/* Live Photo Preview + Upload Button */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-3.5">
                <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/35 bg-black">
                  <SafeImage
                    src={editingItem.image}
                    alt={editingItem.name || 'Preview'}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2 w-full">
                  <p className="font-semibold text-[#F3DA82]">
                    {isMenu ? 'Meal / Dish Photograph' : 'Service Cover Photograph'}
                  </p>
                  <label className="btn-outline-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold">
                    {uploadingId === 'modal' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {uploadingId === 'modal' ? 'Compressing & Uploading...' : 'Upload Photo From Device'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        handleUploadImageFile(
                          file,
                          (imageUrl) =>
                            setEditingItem((prev) => (prev ? { ...prev, image: imageUrl } : prev)),
                          'modal'
                        );
                      }}
                    />
                  </label>
                  <input
                    id="cms-modal-image"
                    type="text"
                    aria-label="Image path or uploaded photo URL"
                    placeholder="/images/..."
                    value={editingItem.image || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#141210] px-2.5 py-1.5 font-mono text-[11px] text-white/80 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              {/* Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cms-modal-name"
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                  >
                    {isMenu ? 'Dish Name *' : 'Service Name *'}
                  </label>
                  <input
                    id="cms-modal-name"
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    placeholder={isMenu ? 'e.g., Swahili Coconut Prawns' : 'e.g., VIP Diplomatic Catering'}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cms-modal-category"
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                  >
                    Category *
                  </label>
                  <select
                    id="cms-modal-category"
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    {(isMenu ? MENU_CATEGORIES.slice(1) : SERVICE_CATEGORIES).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pricing Row */}
              {isMenu ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="cms-modal-price"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                    >
                      Price (KES) *
                    </label>
                    <input
                      id="cms-modal-price"
                      type="number"
                      min={0}
                      required
                      value={editingItem.price}
                      onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 font-bold text-[#F3DA82] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-modal-prep"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                    >
                      Prep Time
                    </label>
                    <input
                      id="cms-modal-prep"
                      type="text"
                      value={editingItem.prepTime || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, prepTime: e.target.value })}
                      placeholder="20–30 min"
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label
                      htmlFor="cms-modal-badge"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                    >
                      Ribbon Badge
                    </label>
                    <input
                      id="cms-modal-badge"
                      type="text"
                      value={editingItem.badge || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, badge: e.target.value })}
                      placeholder="Chef's Signature"
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="cms-modal-starting-price"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                    >
                      Starting KES *
                    </label>
                    <input
                      id="cms-modal-starting-price"
                      type="number"
                      min={0}
                      required
                      value={editingItem.startingPrice}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, startingPrice: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 font-bold text-[#F3DA82] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-modal-pricing-model"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                    >
                      Pricing Model
                    </label>
                    <select
                      id="cms-modal-pricing-model"
                      value={editingItem.pricingModel}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          pricingModel: e.target.value,
                          unitLabel: e.target.value === 'package' ? 'per engagement' : 'per guest',
                        })
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-2.5 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                    >
                      <option value="per_guest">Per Guest</option>
                      <option value="package">Flat Package</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="cms-modal-unit-label"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                    >
                      Unit Label
                    </label>
                    <input
                      id="cms-modal-unit-label"
                      type="text"
                      value={editingItem.unitLabel || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, unitLabel: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cms-modal-min-guests"
                      className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                    >
                      Min Guests
                    </label>
                    <input
                      id="cms-modal-min-guests"
                      type="number"
                      min={1}
                      value={editingItem.minGuests || 1}
                      onChange={(e) => setEditingItem({ ...editingItem, minGuests: e.target.value })}
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <label
                  htmlFor="cms-modal-description"
                  className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                >
                  Description
                </label>
                <textarea
                  id="cms-modal-description"
                  rows={3}
                  value={editingItem.description || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  placeholder="Describe flavours, presentation, and what makes it special..."
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2.5 text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {/* Menu-Specific Dietary & Spice Controls OR Service Highlights */}
              {isMenu ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                      Dietary Tags
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {DIETARY_OPTIONS.map((tag) => {
                        const has = (editingItem.dietary || []).includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              setEditingItem({
                                ...editingItem,
                                dietary: has
                                  ? editingItem.dietary.filter((d) => d !== tag)
                                  : [...(editingItem.dietary || []), tag],
                              })
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] border transition ${
                              has
                                ? 'border-[#D4AF37] bg-[#D4AF37]/18 text-[#F3DA82]'
                                : 'border-white/15 bg-[#0A0A0A] text-white/60'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cms-modal-spice"
                      className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                    >
                      Default Spice Level
                    </label>
                    <select
                      id="cms-modal-spice"
                      value={editingItem.defaultSpice || "Chef's Medium"}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, defaultSpice: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2 text-white focus:border-[#D4AF37] focus:outline-none"
                    >
                      {RESTAURANT_CONFIG.spiceLevels.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="cms-modal-highlights"
                    className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60"
                  >
                    Key Highlights (One per line)
                  </label>
                  <textarea
                    id="cms-modal-highlights"
                    rows={3}
                    value={(editingItem.highlights || []).join('\n')}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        highlights: e.target.value.split('\n'),
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3 py-2 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              )}

              {/* Homepage Featured Toggle */}
              <label
                htmlFor="cms-modal-featured"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5"
              >
                <input
                  id="cms-modal-featured"
                  type="checkbox"
                  checked={Boolean(editingItem.featured)}
                  onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span className="text-white/85">
                  {isMenu
                    ? 'Feature in the 6-dish Homepage Kitchen Grid'
                    : 'Feature in the Homepage Services Showcase'}
                </span>
              </label>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#0D0B09] px-5 py-3.5">
              <span className="text-xs text-[#F3DA82] font-semibold">
                {formatKES(isMenu ? editingItem.price : editingItem.startingPrice)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/75 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {saving
                      ? 'Saving Live...'
                      : isCreatingNew
                        ? 'Add & Publish Live'
                        : 'Save & Publish Live'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

