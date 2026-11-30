import { createContext, useContext } from 'react';
import { SITE_CONFIG } from '../config/config';

export const BookingContext = createContext(null);

/**
 * Pure pricing calculator shared across Booking Step 4 & Checkout
 */
export function calculateBookingTotals(draft) {
  const guests = Math.max(1, Number(draft.guests) || 1);

  const serviceLineItems = (draft.selectedServiceIds || [])
    .map((id) => SITE_CONFIG.services.find((s) => s.id === id))
    .filter(Boolean)
    .map((service) => {
      const lineTotal =
        service.pricingModel === 'per_guest'
          ? service.startingPrice * guests
          : service.startingPrice;
      return {
        id: service.id,
        name: service.name,
        rate: service.startingPrice,
        pricingModel: service.pricingModel,
        unitLabel: service.unitLabel,
        quoteEligible: service.quoteEligible,
        cost: lineTotal,
      };
    });

  const extraLineItems = (draft.selectedExtraIds || [])
    .map((id) => SITE_CONFIG.extras.find((e) => e.id === id))
    .filter(Boolean)
    .map((extra) => {
      const lineTotal =
        extra.pricingModel === 'per_guest' ? extra.price * guests : extra.price;
      return {
        id: extra.id,
        name: extra.name,
        rate: extra.price,
        pricingModel: extra.pricingModel,
        cost: lineTotal,
      };
    });

  const servicesSubtotal = serviceLineItems.reduce((sum, item) => sum + item.cost, 0);
  const extrasSubtotal = extraLineItems.reduce((sum, item) => sum + item.cost, 0);
  const totalAmount = servicesSubtotal + extrasSubtotal;
  const depositAmount = Math.round(totalAmount * SITE_CONFIG.payments.depositPercentage);
  const hasQuoteEligibleService = serviceLineItems.some((item) => item.quoteEligible);

  return {
    guests,
    serviceLineItems,
    extraLineItems,
    servicesSubtotal,
    extrasSubtotal,
    totalAmount,
    depositAmount,
    remainingIfHalf: totalAmount - depositAmount,
    hasQuoteEligibleService,
  };
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within a BookingProvider');
  return ctx;
}

