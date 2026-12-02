import { PRICING_POLICY } from '../../shared/catalog.js';
import { cleanText, readJsonBody, requireMethod, sendJson, sendServerError } from '../_lib/http.js';
import {
  ConfigError,
  getBookingByRef,
  logPaymentEvent,
  updateBookingByRef,
} from '../_lib/db.js';
import { sendBookingNotifications } from '../_lib/email.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';

function getPayPalConfig() {
  const clientId = (process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const env = (process.env.PAYPAL_ENV || 'sandbox').trim().toLowerCase();

  if (!clientId || !clientSecret) {
    throw new ConfigError('PayPal API credentials are not configured on the server.');
  }

  return {
    clientId,
    clientSecret,
    baseUrl:
      env === 'production'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com',
  };
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'paypal_capture', limit: 10, windowMs: 10 * 60_000 }))) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const orderId = cleanText(body.orderId, 80);
    const bookingRef = cleanText(body.bookingRef, 40).toUpperCase();

    if (!orderId || !bookingRef) {
      sendJson(res, 400, { ok: false, error: 'PayPal orderId and bookingRef are required.' });
      return;
    }

    const booking = await getBookingByRef(bookingRef);
    if (!booking || booking.paypalOrderId !== orderId) {
      sendJson(res, 404, { ok: false, error: 'Matching PayPal booking order not found.' });
      return;
    }

    // Idempotency guard: if already captured with this orderId, return existing booking
    if (booking.transactionRef === orderId && (booking.status === 'Paid' || booking.status === 'Deposit Paid')) {
      sendJson(res, 200, { ok: true, booking });
      return;
    }

    const cfg = getPayPalConfig();
    const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
    const authRes = await fetch(`${cfg.baseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
    const authData = await authRes.json();
    if (!authRes.ok || !authData.access_token) {
      throw new Error('Could not authenticate with PayPal API.');
    }

    const captureRes = await fetch(`${cfg.baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authData.access_token}`,
        'Content-Type': 'application/json',
      },
    });
    const captureJson = await captureRes.json();

    if (!captureRes.ok || captureJson.status !== 'COMPLETED') {
      await logPaymentEvent({
        bookingRef,
        channel: 'paypal',
        eventType: 'capture_failed',
        externalRef: orderId,
        amountKes: 0,
        status: 'failed',
        rawPayload: captureJson,
      });
      sendJson(res, 502, {
        ok: false,
        error: captureJson.message || 'PayPal payment was not completed.',
      });
      return;
    }

    const paidKES =
      booking.paymentPlan === 'full'
        ? booking.totalAmount
        : Math.round(booking.totalAmount * PRICING_POLICY.depositPercentage);
    const remaining = Math.max(0, booking.totalAmount - paidKES);
    const nextStatus = remaining === 0 ? 'Paid' : 'Deposit Paid';

    const updated = await updateBookingByRef(bookingRef, {
      amount_paid: paidKES,
      remaining_balance: remaining,
      transaction_ref: orderId,
      payment_method: 'PayPal (USD)',
      status: nextStatus,
    });

    await logPaymentEvent({
      bookingRef,
      channel: 'paypal',
      eventType: 'order_captured',
      externalRef: orderId,
      amountKes: paidKES,
      status: nextStatus,
      rawPayload: { status: captureJson.status, id: captureJson.id },
    });

    await sendBookingNotifications(
      updated,
      nextStatus === 'Paid' ? 'PayPal Full Payment Confirmed' : 'PayPal 50% Deposit Confirmed'
    );

    sendJson(res, 200, { ok: true, booking: updated });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid capture payload.' });
      return;
    }
    sendServerError(res, 'api/payments/paypal-capture', err, 'Unable to capture PayPal payment.');
  }
}
