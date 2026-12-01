import { cleanText, requireMethod, sendJson } from '../_lib/http.js';
import { ConfigError, getBookingByRef } from '../_lib/supabase.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET'])) return;

  try {
    const bookingRef = cleanText(req.query?.bookingRef, 40).toUpperCase();
    const checkoutRequestId = cleanText(req.query?.checkoutRequestId, 120);

    if (!bookingRef || !checkoutRequestId) {
      sendJson(res, 400, { ok: false, error: 'bookingRef and checkoutRequestId are required.' });
      return;
    }

    const booking = await getBookingByRef(bookingRef);
    if (!booking || booking.checkoutRequestId !== checkoutRequestId) {
      sendJson(res, 404, { ok: false, error: 'Payment session not found.' });
      return;
    }

    if (booking.status === 'Paid' || booking.status === 'Deposit Paid') {
      sendJson(res, 200, { ok: true, state: 'confirmed', booking });
      return;
    }

    if (booking.status === 'Payment Failed') {
      sendJson(res, 200, {
        ok: true,
        state: 'failed',
        error: 'M-Pesa STK Push was declined, cancelled, or timed out. Please try again or use M-Pesa Till.',
      });
      return;
    }

    sendJson(res, 200, { ok: true, state: 'pending' });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    sendJson(res, 500, { ok: false, error: err.message || 'Status lookup failed.' });
  }
}

