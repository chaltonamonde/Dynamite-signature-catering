import { useEffect, useState } from 'react';
import { BookingContext } from './bookingHelpers';
import { useCatalog } from './catalogHelpers';

const STORAGE_KEYS = {
  DRAFT: 'dsc_booking_draft_v2',
  ACTIVE_BOOKING: 'dsc_active_booking_v2',
  LAST_CONFIRMED: 'dsc_last_confirmed_v2',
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

export function BookingProvider({ children }) {
  const { services: liveServices } = useCatalog();
  const [draft, setDraft] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.DRAFT);
      if (saved) return { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    return DEFAULT_DRAFT;
  });

  // Authoritative server-created booking awaiting payment (holds real DSC-YYYY-XXXX ref)
  const [activeBooking, setActiveBooking] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.ACTIVE_BOOKING);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return null;
  });

  const [lastConfirmedBooking, setLastConfirmedBooking] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.LAST_CONFIRMED);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  }, [draft]);

  useEffect(() => {
    try {
      if (activeBooking) {
        sessionStorage.setItem(STORAGE_KEYS.ACTIVE_BOOKING, JSON.stringify(activeBooking));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_BOOKING);
      }
    } catch {
      // Ignore
    }
  }, [activeBooking]);

  useEffect(() => {
    try {
      if (lastConfirmedBooking) {
        sessionStorage.setItem(STORAGE_KEYS.LAST_CONFIRMED, JSON.stringify(lastConfirmedBooking));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.LAST_CONFIRMED);
      }
    } catch {
      // Ignore
    }
  }, [lastConfirmedBooking]);

  const updateDraft = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    // Clear stale server booking reference whenever booking details change so server recalculates fresh
    setActiveBooking(null);
  };

  const preselectService = (serviceId) => {
    const svc = liveServices.find((s) => s.id === serviceId);
    setDraft((prev) => ({
      ...prev,
      selectedServiceIds: [serviceId],
      guests: svc?.minGuests
        ? Math.max(svc.minGuests, svc.pricingModel === 'package' ? 10 : svc.minGuests)
        : prev.guests,
    }));
    setActiveBooking(null);
  };

  const applyPresetBooking = ({
    serviceId,
    extraIds = [],
    guests,
    eventOccasion = '',
    specialRequests = '',
  }) => {
    const svc = liveServices.find((s) => s.id === serviceId);
    setDraft((prev) => ({
      ...prev,
      selectedServiceIds: serviceId ? [serviceId] : prev.selectedServiceIds,
      selectedExtraIds: Array.isArray(extraIds) ? extraIds : prev.selectedExtraIds,
      guests:
        Number(guests) > 0
          ? Number(guests)
          : svc?.minGuests
            ? Math.max(svc.minGuests, 20)
            : prev.guests,
      eventOccasion: eventOccasion || prev.eventOccasion,
      specialRequests: specialRequests || prev.specialRequests,
    }));
    setActiveBooking(null);
  };

  const resetDraft = () => {
    setDraft(DEFAULT_DRAFT);
    setActiveBooking(null);
  };

  return (
    <BookingContext.Provider
      value={{
        draft,
        updateDraft,
        preselectService,
        applyPresetBooking,
        resetDraft,
        activeBooking,
        setActiveBooking,
        lastConfirmedBooking,
        setLastConfirmedBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}
