import { cleanText, requireMethod, sendJson, sendServerError } from '../_lib/http.js';
import { ConfigError, getBookingByRef, getFoodOrderByRef } from '../_lib/db.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'mpesa_status', limit: 40, windowMs: 5 * 60_000 }))) {
    return;
  }

  try {
    const bookingRef = cleanText(req.query?.bookingRef || req.query?.orderRef, 40).toUpperCase();
    const checkoutRequestId = cleanText(req.query?.checkoutRequestId, 120);

    if (!bookingRef || !checkoutRequestId) {
      sendJson(res, 400, { ok: false, error: 'Reference and checkoutRequestId are required.' });
      return;
    }

    const booking = await getBookingByRef(bookingRef);
    if (booking) {
      if (booking.checkoutRequestId !== checkoutRequestId) {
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
          error:
            'M-Pesa STK Push was declined, cancelled, or timed out. Please try again or use M-Pesa Till.',
        });
        return;
      }

      sendJson(res, 200, { ok: true, state: 'pending' });
      return;
    }

    // Also support polling for Food Orders (DSO-...)
    const order = await getFoodOrderByRef(bookingRef);
    if (!order || order.checkoutRequestId !== checkoutRequestId) {
      sendJson(res, 404, { ok: false, error: 'Payment session not found.' });
      return;
    }

    if (order.paymentStatus === 'Paid') {
      sendJson(res, 200, { ok: true, state: 'confirmed', order });
      return;
    }

    if (order.paymentStatus === 'Payment Failed') {
      sendJson(res, 200, {
        ok: true,
        state: 'failed',
        error:
          'M-Pesa STK Push was declined, cancelled, or timed out. Please try again or switch to M-Pesa Till.',
      });
      return;
    }

    sendJson(res, 200, { ok: true, state: 'pending' });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    sendServerError(res, 'api/payments/mpesa-status', err, 'Payment status lookup failed.');
  }
}
