import { createContext, useContext } from 'react';

export const CartContext = createContext(null);

export function buildCartKey({ itemId, addonIds = [], spiceLevel = '', notes = '' }) {
  const sortedAddons = [...new Set(addonIds)].sort().join(',');
  return `${itemId}::${sortedAddons}::${spiceLevel}::${String(notes || '').trim().toLowerCase()}`;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}

