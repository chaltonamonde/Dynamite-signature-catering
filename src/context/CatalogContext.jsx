import { useCallback, useEffect, useMemo, useState } from 'react';
import { SERVICES_CATALOG } from '../../shared/catalog.js';
import { MENU_ITEMS } from '../../shared/menuCatalog.js';
import { fetchLiveCatalog } from '../services/paymentHandlers';
import { CatalogContext } from './catalogHelpers';

export function CatalogProvider({ children }) {
  const [services, setServices] = useState(SERVICES_CATALOG);
  const [menuItems, setMenuItems] = useState(MENU_ITEMS);
  const [loaded, setLoaded] = useState(false);
  const [customized, setCustomized] = useState({ services: false, menuItems: false });

  const refreshCatalog = useCallback(async () => {
    const res = await fetchLiveCatalog();
    if (res.ok) {
      if (Array.isArray(res.services) && res.services.length > 0) {
        setServices(res.services);
      }
      if (Array.isArray(res.menuItems) && res.menuItems.length > 0) {
        setMenuItems(res.menuItems);
      }
      if (res.customized) {
        setCustomized(res.customized);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    let active = true;
    fetchLiveCatalog().then((res) => {
      if (!active) return;
      if (res.ok) {
        if (Array.isArray(res.services) && res.services.length > 0) {
          setServices(res.services);
        }
        if (Array.isArray(res.menuItems) && res.menuItems.length > 0) {
          setMenuItems(res.menuItems);
        }
        if (res.customized) {
          setCustomized(res.customized);
        }
      }
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({ services, menuItems, loaded, customized, refreshCatalog }),
    [services, menuItems, loaded, customized, refreshCatalog]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
