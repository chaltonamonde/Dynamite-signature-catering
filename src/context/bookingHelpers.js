import { createContext, useContext } from 'react';
import { calculateAuthoritativeTotals } from '../../shared/catalog.js';

export const BookingContext = createContext(null);

/**
 * Pure pricing calculator shared with server-side /api/bookings & /api/payments/*
 */
export function calculateBookingTotals(draft, servicesCatalog) {
  return calculateAuthoritativeTotals({
    selectedServiceIds: draft?.selectedServiceIds || [],
    selectedExtraIds: draft?.selectedExtraIds || [],
    guests: draft?.guests ?? 1,
    servicesCatalog,
  });
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within a BookingProvider');
  return ctx;
}

