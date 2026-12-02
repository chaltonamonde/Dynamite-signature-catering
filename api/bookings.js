import { calculateAuthoritativeTotals } from '../shared/catalog.js';
import {
  cleanText,
  isUpcomingIsoDate,
  isValidEmail,
  isValidPhone,
  readJsonBody,
  requireMethod,
  sendJson,
  sendServerError,
} from './_lib/http.js';
import {
  ConfigError,
  generateServerBookingRef,
  getBookingByRef,
  insertBooking,
} from './_lib/db.js';
import { sendBookingNotifications } from './_lib/email.js';
import { enforceRateLimit } from './_lib/rateLimit.js';
import { getLiveCatalog } from './catalog.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET', 'POST'])) return;
  if (
    req.method === 'POST' &&
    !(await enforceRateLimit(req, res, { namespace: 'bookings', limit: 10, windowMs: 10 * 60_000 }))
  ) {
    return;
  }

  try {
    // Public single-receipt lookup requires BOTH booking ref AND matching client email
    if (req.method === 'GET') {
      if (
        !(await enforceRateLimit(req, res, {
          namespace: 'booking_lookup',
          limit: 20,
          windowMs: 10 * 60_000,
        }))
      ) {
        return;
      }
      const ref = cleanText(req.query?.ref, 40).toUpperCase();
      const email = cleanText(req.query?.email, 180).toLowerCase();
      if (!ref || !isValidEmail(email)) {
        sendJson(res, 400, { ok: false, error: 'Booking reference and matching email are required.' });
        return;
      }

      const booking = await getBookingByRef(ref);
      if (!booking || booking.email.toLowerCase() !== email) {
        sendJson(res, 404, { ok: false, error: 'Booking not found.' });
        return;
      }

      sendJson(res, 200, { ok: true, booking });
      return;
    }

    // POST /api/bookings — create authoritative server-priced booking or quote request
    const body = await readJsonBody(req);

    // Reject automated bots filling hidden honeypot field
    if (cleanText(body.website, 100)) {
      sendJson(res, 400, { ok: false, error: 'Unable to validate submission.' });
      return;
    }

    const selectedServiceIds = Array.isArray(body.selectedServiceIds) ? body.selectedServiceIds : [];
    const selectedExtraIds = Array.isArray(body.selectedExtraIds) ? body.selectedExtraIds : [];
    const guests = Math.round(Number(body.guests) || 0);
    const eventOccasion = cleanText(body.eventOccasion, 120);
    const eventDate = cleanText(body.eventDate, 20);
    const eventTime = cleanText(body.eventTime, 20);
    const venue = cleanText(body.venue, 200);
    const dietary = Array.isArray(body.dietary)
      ? body.dietary.map((d) => cleanText(d, 40)).filter(Boolean).slice(0, 12)
      : [];
    const specialRequests = cleanText(body.specialRequests, 1500);
    const clientName = cleanText(body.clientName, 140);
    const phone = cleanText(body.phone, 40);
    const email = cleanText(body.email, 180);
    const paymentPlan = ['half', 'full', 'quote'].includes(body.paymentPlan)
      ? body.paymentPlan
      : 'half';

    const { services: liveServices } = await getLiveCatalog();
    const totals = calculateAuthoritativeTotals({
      selectedServiceIds,
      selectedExtraIds,
      guests,
      servicesCatalog: liveServices,
    });

    if (totals.serviceLineItems.length === 0) {
      sendJson(res, 400, { ok: false, error: 'Select at least one valid culinary service.' });
      return;
    }
    if (!isUpcomingIsoDate(eventDate)) {
      sendJson(res, 400, { ok: false, error: 'Please select a valid upcoming event date.' });
      return;
    }
    if (!eventTime) {
      sendJson(res, 400, { ok: false, error: 'Please provide an event start time.' });
      return;
    }
    if (venue.length < 3) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid venue or location.' });
      return;
    }
    if (guests < 1 || guests > 5000) {
      sendJson(res, 400, { ok: false, error: 'Guest count must be between 1 and 5,000.' });
      return;
    }
    if (clientName.length < 2) {
      sendJson(res, 400, { ok: false, error: 'Please enter your full name or organization.' });
      return;
    }
    if (!isValidPhone(phone)) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid phone / WhatsApp number.' });
      return;
    }
    if (!isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (paymentPlan === 'quote' && !totals.hasQuoteEligibleService) {
      sendJson(res, 400, {
        ok: false,
        error: 'Custom quote requests are available for consultancy, training, or custom event hosting.',
      });
      return;
    }

    const ref = await generateServerBookingRef();
    const isQuote = paymentPlan === 'quote';

    const booking = await insertBooking({
      ref,
      client_name: clientName,
      email,
      phone,
      services: totals.serviceLineItems,
      extras: totals.extraLineItems,
      event_occasion: eventOccasion,
      event_date: eventDate,
      event_time: eventTime,
      venue,
      guests: totals.guests,
      dietary,
      special_requests: specialRequests,
      total_amount: totals.totalAmount,
      payment_plan: paymentPlan,
      amount_paid: 0,
      remaining_balance: totals.totalAmount,
      payment_method: isQuote ? 'Custom Quote Requested' : 'Awaiting Payment',
      transaction_ref: isQuote ? 'QUOTE-REQ' : '',
      status: isQuote ? 'Quote Requested' : 'Awaiting Payment',
    });

    if (isQuote) {
      await sendBookingNotifications(booking, 'Custom Quote Request Received');
    }

    const amountDueNow =
      paymentPlan === 'full' ? totals.totalAmount : isQuote ? 0 : totals.depositAmount;

    sendJson(res, 201, { ok: true, booking, amountDueNow });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid request payload.' });
      return;
    }
    sendServerError(res, 'api/bookings', err, 'Unable to process booking request.');
  }
}

