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

function getQueryBookingOverrides() {
  try {
    const hashQueryIndex = window.location.hash.indexOf('?');
    const search =
      window.location.search || (hashQueryIndex >= 0 ? window.location.hash.slice(hashQueryIndex) : '');
    const isBookingRoute =
      window.location.pathname.includes('/booking') || window.location.hash.includes('/booking');
    if (!isBookingRoute || !search) return null;

    const params = new URLSearchParams(search);
    const serviceParam = params.get('service');
    const typeParam = params.get('type');
    const dateParam = params.get('date');
    const guestsParam = Number(params.get('guests'));

    const TYPE_TO_SERVICE = {
      wedding: 'wedding-catering',
      corporate: 'corporate-catering',
      bbq: 'outdoor-bbq',
      'private-chef': 'private-chef',
    };

    const TYPE_TO_LABEL = {
      wedding: 'Wedding',
      corporate: 'Corporate',
      bbq: 'BBQ',
      'private-chef': 'Private chef',
    };

    const patch = {};
    const resolvedService = serviceParam || (typeParam && TYPE_TO_SERVICE[typeParam]) || '';
    if (resolvedService) {
      patch.selectedServiceIds = [resolvedService];
    }
    if (typeParam && TYPE_TO_LABEL[typeParam]) {
      patch.eventOccasion = TYPE_TO_LABEL[typeParam];
    }
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      patch.eventDate = dateParam;
    }
    if (Number.isFinite(guestsParam) && guestsParam >= 10 && guestsParam <= 1000) {
      patch.guests = guestsParam;
    }

    return Object.keys(patch).length > 0 ? patch : null;
  } catch {
    return null;
  }
}

export function BookingProvider({ children }) {
  const { services: liveServices } = useCatalog();
  const [draft, setDraft] = useState(() => {
    let base = DEFAULT_DRAFT;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.DRAFT);
      if (saved) base = { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    const queryOverrides = getQueryBookingOverrides();
    return queryOverrides ? { ...base, ...queryOverrides } : base;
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
