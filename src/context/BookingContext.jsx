import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/config';
import { BookingContext, calculateBookingTotals } from './bookingHelpers';

const STORAGE_KEYS = {
  BOOKINGS: 'dsc_bookings_v1',
  DRAFT: 'dsc_booking_draft_v1',
  LAST_CONFIRMED: 'dsc_last_confirmed_v1',
};

const DEFAULT_DRAFT = {
  selectedServiceIds: ['wedding-catering'],
  eventOccasion: '',
  eventDate: '',
  eventTime: '13:00',
  venue: '',
  guests: 80,
  selectedExtraIds: [],
  dietary: [],
  specialRequests: '',
  clientName: '',
  phone: '',
  email: '',
  paymentPlan: 'half', // 'half' | 'full'
};

/**
 * Generates sequential human-friendly reference numbers e.g. DSC-2026-0006
 * TODO: Generate authoritative booking references server-side in your database.
 */
function generateNextBookingRef(existingBookings) {
  const year = new Date().getFullYear();
  const maxNum = existingBookings.reduce((max, item) => {
    const match = String(item.ref || '').match(/DSC-\d{4}-(\d+)/);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `DSC-${year}-${String(maxNum + 1).padStart(4, '0')}`;
}

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to seeded initial bookings
    }
    return SITE_CONFIG.initialMockBookings;
  });

  const [draft, setDraft] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DRAFT);
      if (saved) return { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    return DEFAULT_DRAFT;
  });

  const [lastConfirmedBooking, setLastConfirmedBooking] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LAST_CONFIRMED);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch {
      // Ignore quota errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
    } catch {
      // Ignore
    }
  }, [draft]);

  useEffect(() => {
    try {
      if (lastConfirmedBooking) {
        localStorage.setItem(STORAGE_KEYS.LAST_CONFIRMED, JSON.stringify(lastConfirmedBooking));
      }
    } catch {
      // Ignore
    }
  }, [lastConfirmedBooking]);

  const updateDraft = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const preselectService = (serviceId) => {
    const svc = SITE_CONFIG.services.find((s) => s.id === serviceId);
    setDraft((prev) => ({
      ...prev,
      selectedServiceIds: [serviceId],
      guests: svc?.minGuests
        ? Math.max(svc.minGuests, svc.pricingModel === 'package' ? 10 : svc.minGuests)
        : prev.guests,
    }));
  };

  const resetDraft = () => {
    setDraft(DEFAULT_DRAFT);
  };

  /**
   * Persist a completed booking (paid, pending verification, or quote request)
   * TODO: Replace with POST /api/bookings to save into PostgreSQL / Firestore / Supabase
   */
  const recordBooking = ({
    customDraft = draft,
    paymentPlan,
    paymentMethod,
    amountPaid,
    status,
    transactionRef = '',
    proofFileName = '',
  }) => {
    const totals = calculateBookingTotals(customDraft);
    const ref = generateNextBookingRef(bookings);
    const paid = Number(amountPaid) || 0;
    const remaining = Math.max(0, totals.totalAmount - paid);

    const newBooking = {
      ref,
      createdAt: new Date().toISOString(),
      clientName: customDraft.clientName || 'Valued Guest',
      email: customDraft.email || '',
      phone: customDraft.phone || '',
      services: totals.serviceLineItems,
      extras: totals.extraLineItems,
      eventOccasion: customDraft.eventOccasion || '',
      eventDate: customDraft.eventDate,
      eventTime: customDraft.eventTime,
      venue: customDraft.venue,
      guests: totals.guests,
      dietary: customDraft.dietary || [],
      specialRequests: customDraft.specialRequests || '',
      totalAmount: totals.totalAmount,
      paymentPlan,
      amountPaid: paid,
      remainingBalance: remaining,
      paymentMethod,
      transactionRef,
      proofFileName,
      status,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setLastConfirmedBooking(newBooking);
    return newBooking;
  };

  /**
   * Admin Dashboard Actions
   * TODO: Protect with JWT/Admin authentication and sync with PATCH /api/admin/bookings/:ref
   */
  const markBookingAsPaid = (ref) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.ref === ref
          ? {
              ...b,
              amountPaid: b.totalAmount,
              remainingBalance: 0,
              status: 'Paid',
            }
          : b
      )
    );
  };

  const verifyDepositPaid = (ref) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.ref !== ref) return b;
        const isFull = b.paymentPlan === 'full' || b.amountPaid >= b.totalAmount;
        return {
          ...b,
          status: isFull ? 'Paid' : 'Deposit Paid',
          remainingBalance: isFull ? 0 : Math.max(0, b.totalAmount - b.amountPaid),
        };
      })
    );
  };

  const resetDemoBookings = () => {
    setBookings(SITE_CONFIG.initialMockBookings);
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        draft,
        updateDraft,
        preselectService,
        resetDraft,
        lastConfirmedBooking,
        setLastConfirmedBooking,
        recordBooking,
        markBookingAsPaid,
        verifyDepositPaid,
        resetDemoBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}
