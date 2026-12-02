import crypto from 'node:crypto';
import { PRICING_POLICY } from '../../shared/catalog.js';
import {
  allowVirtualPayments,
  cleanText,
  getSiteOrigin,
  isValidEmail,
  readJsonBody,
  requireMethod,
  sendJson,
  sendServerError,
} from '../_lib/http.js';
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
  const fxRate = Number(process.env.KES_TO_USD_RATE) || PRICING_POLICY.defaultKesToUsdRate;

  if (!clientId || !clientSecret) {
    return { configured: false, fxRate };
  }

  const baseUrl =
    env === 'production'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';

  return { configured: true, clientId, clientSecret, baseUrl, fxRate };
}

async function fetchPayPalToken({ clientId, clientSecret, baseUrl }) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error('Could not authenticate with PayPal API.');
  }
  return data.access_token;
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'paypal_create', limit: 6, windowMs: 10 * 60_000 }))) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const bookingRef = cleanText(body.bookingRef, 40).toUpperCase();
    const email = cleanText(body.email, 180).toLowerCase();
    const paymentPlan = body.paymentPlan === 'full' ? 'full' : 'half';

    if (!bookingRef || !isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'A valid booking reference and email are required.' });
      return;
    }

    const booking = await getBookingByRef(bookingRef);
    if (!booking) {
      sendJson(res, 404, { ok: false, error: 'Booking record not found.' });
      return;
    }
    if (booking.email.toLowerCase() !== email) {
      sendJson(res, 403, { ok: false, error: 'Booking email does not match this reservation.' });
      return;
    }
    if (booking.status === 'Paid') {
      sendJson(res, 409, { ok: false, error: 'This booking has already been paid in full.' });
      return;
    }

    const cfg = getPayPalConfig();
    const amountKES =
      paymentPlan === 'full'
        ? booking.totalAmount
        : Math.round(booking.totalAmount * PRICING_POLICY.depositPercentage);
    const amountUSD = Math.max(1, amountKES / cfg.fxRate).toFixed(2);

    if (!cfg.configured) {
      if (!allowVirtualPayments()) {
        sendJson(res, 503, {
          ok: false,
          error:
            'PayPal checkout is not enabled yet. Please pay via M-Pesa or contact our WhatsApp concierge.',
        });
        return;
      }

      const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
      const virtualRef = `VTESTPP${suffix}`;
      const newStatus = paymentPlan === 'full' ? 'Paid' : 'Deposit Paid';
      const remainingBalance = Math.max(0, booking.totalAmount - amountKES);

      const updated = await updateBookingByRef(bookingRef, {
        payment_plan: paymentPlan,
        payment_method: 'PayPal USD (Virtual Test)',
        amount_paid: amountKES,
        remaining_balance: remainingBalance,
        status: newStatus,
        transaction_ref: virtualRef,
        paypal_order_id: virtualRef,
      });

      await logPaymentEvent({
        bookingRef,
        channel: 'paypal_virtual',
        eventType: 'virtual_test_captured',
        externalRef: virtualRef,
        amountKes: amountKES,
        status: newStatus,
        rawPayload: { virtualTest: true, paymentPlan, amountKES, amountUSD },
      });

      await sendBookingNotifications(updated, `PayPal USD Virtual Test (${newStatus})`);

      sendJson(res, 200, {
        ok: true,
        virtualTest: true,
        bookingRef,
        booking: updated,
        orderId: virtualRef,
        amountUSD,
        amountKES,
        message: 'Virtual test PayPal payment confirmed (staging only).',
      });
      return;
    }

    const accessToken = await fetchPayPalToken(cfg);
    const origin = getSiteOrigin(req);

    const orderRes = await fetch(`${cfg.baseUrl}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            reference_id: bookingRef,
            custom_id: `${bookingRef}|${paymentPlan}`,
            description: `Dynamite Signature Catering (${bookingRef})`,
            amount: {
              currency_code: 'USD',
              value: amountUSD,
            },
          },
        ],
        application_context: {
          brand_name: 'Dynamite Signature Catering',
          user_action: 'PAY_NOW',
          return_url: `${origin}/checkout?paypalReturn=1&bookingRef=${encodeURIComponent(bookingRef)}&plan=${paymentPlan}`,
          cancel_url: `${origin}/checkout?paypalCancelled=1&bookingRef=${encodeURIComponent(bookingRef)}`,
        },
      }),
    });

    const orderJson = await orderRes.json();
    const approveUrl = (orderJson.links || []).find((l) => l.rel === 'approve')?.href;

    if (!orderRes.ok || !orderJson.id || !approveUrl) {
      throw new Error(orderJson.message || 'Unable to create PayPal order.');
    }

    await updateBookingByRef(bookingRef, {
      payment_plan: paymentPlan,
      payment_method: 'PayPal (USD)',
      paypal_order_id: orderJson.id,
    });

    await logPaymentEvent({
      bookingRef,
      channel: 'paypal',
      eventType: 'order_created',
      externalRef: orderJson.id,
      amountKes: amountKES,
      status: 'pending',
      rawPayload: { orderId: orderJson.id, amountUSD },
    });

    sendJson(res, 200, {
      ok: true,
      orderId: orderJson.id,
      approveUrl,
      amountUSD,
      amountKES,
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid PayPal checkout payload.' });
      return;
    }
    sendServerError(res, 'api/payments/paypal-create', err, 'Unable to initialize PayPal checkout.');
  }
}
