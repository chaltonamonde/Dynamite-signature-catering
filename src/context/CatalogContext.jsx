import { useCallback, useEffect, useMemo, useState } from 'react';
import { SERVICES_CATALOG } from '../../shared/catalog.js';
import { MENU_ITEMS } from '../../shared/menuCatalog.js';
import { fetchLiveCatalog } from '../services/paymentHandlers';
import { CatalogContext } from './catalogHelpers';

const CATALOG_CACHE_KEY = 'dsc_live_catalog_snapshot_v1';
const CATALOG_SYNC_KEY = 'dsc_catalog_updated_at';
const CATALOG_CHANNEL_NAME = 'dsc-catalog-sync';

function readCachedCatalog() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      services:
        Array.isArray(parsed?.services) && parsed.services.length > 0
          ? parsed.services
          : SERVICES_CATALOG,
      menuItems:
        Array.isArray(parsed?.menuItems) && parsed.menuItems.length > 0
          ? parsed.menuItems
          : MENU_ITEMS,
    };
  } catch {
    return null;
  }
}

function writeCachedCatalog(services, menuItems) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CATALOG_CACHE_KEY,
      JSON.stringify({ services, menuItems, savedAt: Date.now() })
    );
  } catch {
    // Ignore private-browsing quota errors
  }
}

export function CatalogProvider({ children }) {
  const [services, setServices] = useState(() => readCachedCatalog()?.services || SERVICES_CATALOG);
  const [menuItems, setMenuItems] = useState(() => readCachedCatalog()?.menuItems || MENU_ITEMS);
  const [loaded, setLoaded] = useState(false);
  const [customized, setCustomized] = useState({ services: false, menuItems: false });

  const refreshCatalog = useCallback(async () => {
    const res = await fetchLiveCatalog();
    if (res.ok) {
      const nextServices =
        Array.isArray(res.services) && res.services.length > 0 ? res.services : null;
      const nextMenu =
        Array.isArray(res.menuItems) && res.menuItems.length > 0 ? res.menuItems : null;

      if (nextServices) setServices(nextServices);
      if (nextMenu) setMenuItems(nextMenu);
      if (nextServices && nextMenu) {
        writeCachedCatalog(nextServices, nextMenu);
      }
      if (res.customized) {
        setCustomized(res.customized);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    let active = true;

    const loadFresh = async () => {
      const res = await fetchLiveCatalog();
      if (!active) return;
      if (res.ok) {
        const nextServices =
          Array.isArray(res.services) && res.services.length > 0 ? res.services : null;
        const nextMenu =
          Array.isArray(res.menuItems) && res.menuItems.length > 0 ? res.menuItems : null;

        if (nextServices) setServices(nextServices);
        if (nextMenu) setMenuItems(nextMenu);
        if (nextServices && nextMenu) {
          writeCachedCatalog(nextServices, nextMenu);
        }
        if (res.customized) {
          setCustomized(res.customized);
        }
      }
      setLoaded(true);
    };

    loadFresh();

    // Auto-sync live prices whenever the tab regains focus or Admin Studio publishes in another tab
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadFresh();
      }
    };
    const handleFocus = () => {
      loadFresh();
    };
    const handleStorage = (e) => {
      if (e.key === CATALOG_SYNC_KEY || e.key === CATALOG_CACHE_KEY) {
        loadFresh();
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibility);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(CATALOG_CHANNEL_NAME);
        channel.onmessage = () => {
          loadFresh();
        };
      } catch {
        channel = null;
      }
    }

    return () => {
      active = false;
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (channel) channel.close();
    };
  }, []);

  const value = useMemo(
    () => ({ services, menuItems, loaded, customized, refreshCatalog }),
    [services, menuItems, loaded, customized, refreshCatalog]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
