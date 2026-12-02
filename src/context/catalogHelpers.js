import { createContext, useContext } from 'react';
import { SERVICES_CATALOG } from '../../shared/catalog.js';
import { MENU_ITEMS } from '../../shared/menuCatalog.js';

export const CatalogContext = createContext({
  services: SERVICES_CATALOG,
  menuItems: MENU_ITEMS,
  loaded: false,
  customized: { services: false, menuItems: false },
  refreshCatalog: async () => {},
});

export function useCatalog() {
  return useContext(CatalogContext);
}

