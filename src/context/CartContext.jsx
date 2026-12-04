import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DELIVERY_ZONES,
  calculateOrderTotals,
  getMenuItemById,
} from '../../shared/menuCatalog.js';
import { CartContext, buildCartKey } from './cartHelpers';
import { useCatalog } from './catalogHelpers';

const STORAGE_KEY = 'dsc_restaurant_cart_v1';

function loadInitialCart() {
  if (typeof window === 'undefined') {
    return { items: [], fulfillmentType: 'delivery', deliveryZoneId: DELIVERY_ZONES[0].id };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { items: [], fulfillmentType: 'delivery', deliveryZoneId: DELIVERY_ZONES[0].id };
    }
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter((entry) => Boolean(entry?.itemId))
      : [];
    const fulfillmentType = parsed.fulfillmentType === 'pickup' ? 'pickup' : 'delivery';
    const deliveryZoneId =
      DELIVERY_ZONES.find((z) => z.id === parsed.deliveryZoneId)?.id || DELIVERY_ZONES[0].id;
    return { items, fulfillmentType, deliveryZoneId };
  } catch {
    return { items: [], fulfillmentType: 'delivery', deliveryZoneId: DELIVERY_ZONES[0].id };
  }
}

export function CartProvider({ children }) {
  const { menuItems } = useCatalog();
  const [state, setState] = useState(loadInitialCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState('bag'); // 'bag' | 'checkout' | 'confirmed'
  const [cartBumpCount, setCartBumpCount] = useState(0);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing modes
    }
  }, [state]);

  const addItem = useCallback(
    ({ itemId, quantity = 1, addonIds = [], spiceLevel = '', notes = '' }) => {
      const dish = getMenuItemById(itemId, menuItems);
      if (!dish) return;
      const safeSpice = spiceLevel || dish.defaultSpice;
      const cleanNotes = String(notes || '').trim().slice(0, 220);
      const cartKey = buildCartKey({ itemId, addonIds, spiceLevel: safeSpice, notes: cleanNotes });

      setCartBumpCount((c) => c + 1);
      setState((prev) => {
        const existingIdx = prev.items.findIndex((i) => i.cartKey === cartKey);
        if (existingIdx >= 0) {
          const updated = prev.items.map((entry, idx) =>
            idx === existingIdx
              ? { ...entry, quantity: Math.min(25, entry.quantity + Math.max(1, quantity)) }
              : entry
          );
          return { ...prev, items: updated };
        }
        return {
          ...prev,
          items: [
            ...prev.items,
            {
              cartKey,
              itemId: dish.id,
              quantity: Math.min(25, Math.max(1, quantity)),
              addonIds: [...new Set(addonIds)],
              spiceLevel: safeSpice,
              notes: cleanNotes,
            },
          ],
        };
      });
    },
    [menuItems]
  );

  const updateQuantity = useCallback((cartKey, delta) => {
    setState((prev) => {
      const nextItems = prev.items
        .map((entry) => {
          if (entry.cartKey !== cartKey) return entry;
          const nextQty = entry.quantity + delta;
          return nextQty <= 0 ? null : { ...entry, quantity: Math.min(25, nextQty) };
        })
        .filter(Boolean);
      return { ...prev, items: nextItems };
    });
  }, []);

  const quickDecrementDish = useCallback((itemId) => {
    setState((prev) => {
      // Decrement the last matching entry for this dish
      let targetIdx = -1;
      for (let i = prev.items.length - 1; i >= 0; i -= 1) {
        if (prev.items[i].itemId === itemId) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx < 0) return prev;
      const target = prev.items[targetIdx];
      const nextItems =
        target.quantity <= 1
          ? prev.items.filter((_, idx) => idx !== targetIdx)
          : prev.items.map((entry, idx) =>
              idx === targetIdx ? { ...entry, quantity: entry.quantity - 1 } : entry
            );
      return { ...prev, items: nextItems };
    });
  }, []);

  const removeItem = useCallback((cartKey) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((entry) => entry.cartKey !== cartKey),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, items: [] }));
  }, []);

  const setFulfillmentType = useCallback((fulfillmentType) => {
    setState((prev) => ({
      ...prev,
      fulfillmentType: fulfillmentType === 'pickup' ? 'pickup' : 'delivery',
    }));
  }, []);

  const setDeliveryZoneId = useCallback((deliveryZoneId) => {
    setState((prev) => ({ ...prev, deliveryZoneId }));
  }, []);

  const openDrawer = useCallback(() => {
    setDrawerView('bag');
    setDrawerOpen(true);
  }, []);
  const openCheckoutDrawer = useCallback(() => {
    setDrawerView('checkout');
    setDrawerOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setDrawerOpen((v) => !v), []);

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: state.items,
        fulfillmentType: state.fulfillmentType,
        deliveryZoneId: state.deliveryZoneId,
        menuItems,
      }),
    [state.items, state.fulfillmentType, state.deliveryZoneId, menuItems]
  );

  // Merge cartKey onto computed line items so UI stepper/remove map 1-to-1
  const enrichedItems = useMemo(
    () =>
      totals.lineItems.map((line, idx) => ({
        ...line,
        cartKey: state.items[idx]?.cartKey || `${line.itemId}-${idx}`,
      })),
    [totals.lineItems, state.items]
  );

  const getDishCount = useCallback(
    (itemId) =>
      state.items
        .filter((entry) => entry.itemId === itemId)
        .reduce((sum, entry) => sum + entry.quantity, 0),
    [state.items]
  );

  const value = useMemo(
    () => ({
      items: enrichedItems,
      rawItems: state.items,
      fulfillmentType: state.fulfillmentType,
      deliveryZoneId: state.deliveryZoneId,
      totals,
      drawerOpen,
      drawerView,
      cartBumpCount,
      lastOrder,
      addItem,
      updateQuantity,
      quickDecrementDish,
      removeItem,
      clearCart,
      setFulfillmentType,
      setDeliveryZoneId,
      openDrawer,
      openCheckoutDrawer,
      closeDrawer,
      toggleDrawer,
      setDrawerView,
      setLastOrder,
      getDishCount,
    }),
    [
      enrichedItems,
      state.items,
      state.fulfillmentType,
      state.deliveryZoneId,
      totals,
      drawerOpen,
      drawerView,
      cartBumpCount,
      lastOrder,
      addItem,
      updateQuantity,
      quickDecrementDish,
      removeItem,
      clearCart,
      setFulfillmentType,
      setDeliveryZoneId,
      openDrawer,
      openCheckoutDrawer,
      closeDrawer,
      toggleDrawer,
      getDishCount,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

