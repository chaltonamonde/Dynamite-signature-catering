import crypto from 'node:crypto';
import { PRICING_POLICY, normalizeKenyanPhone } from '../../shared/catalog.js';
import {
  allowVirtualPayments,
  cleanText,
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

function getDarajaConfig() {
  const consumerKey = (process.env.MPESA_CONSUMER_KEY || '').trim();
  const consumerSecret = (process.env.MPESA_CONSUMER_SECRET || '').trim();
  const shortcode = (process.env.MPESA_SHORTCODE || '').trim();
  const passkey = (process.env.MPESA_PASSKEY || '').trim();
  const callbackBase = (process.env.MPESA_CALLBACK_URL || '').trim();
  const callbackSecret = (process.env.MPESA_CALLBACK_SECRET || '').trim();
  const env = (process.env.MPESA_ENV || 'sandbox').trim().toLowerCase();
  const transactionType =
    (process.env.MPESA_TRANSACTION_TYPE || '').trim() === 'CustomerBuyGoodsOnline'
      ? 'CustomerBuyGoodsOnline'
      : 'CustomerPayBillOnline';
  const partyB = (process.env.MPESA_PARTY_B || '').trim() || shortcode;

  if (!consumerKey || !consumerSecret || !shortcode || !passkey || !callbackBase || !callbackSecret) {
    return null;
  }

  const baseUrl =
    env === 'production'
      ? 'https://api.safaricom.co.ke'
      : 'https://sandbox.safaricom.co.ke';

  const separator = callbackBase.includes('?') ? '&' : '?';
  const callbackUrl = `${callbackBase}${separator}token=${encodeURIComponent(callbackSecret)}`;

  return {
    consumerKey,
    consumerSecret,
    shortcode,
    partyB,
    transactionType,
    passkey,
    callbackUrl,
    baseUrl,
  };
}

function getDarajaTimestamp() {
  const nairobi = new Date(Date.now() + 3 * 3600 * 1000);
  const y = nairobi.getUTCFullYear();
  const m = String(nairobi.getUTCMonth() + 1).padStart(2, '0');
  const d = String(nairobi.getUTCDate()).padStart(2, '0');
  const hh = String(nairobi.getUTCHours()).padStart(2, '0');
  const mm = String(nairobi.getUTCMinutes()).padStart(2, '0');
  const ss = String(nairobi.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}${hh}${mm}${ss}`;
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'mpesa_stk', limit: 5, windowMs: 10 * 60_000 }))) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const bookingRef = cleanText(body.bookingRef, 40).toUpperCase();
    const email = cleanText(body.email, 180).toLowerCase();
    const paymentPlan = body.paymentPlan === 'full' ? 'full' : 'half';
    const normalizedPhone = normalizeKenyanPhone(body.phone);

    if (!bookingRef || !isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'A valid booking reference and email are required.' });
      return;
    }
    if (!normalizedPhone) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please enter a valid Kenyan M-Pesa number (e.g., 0712 345 678 or 254712345678).',
      });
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

    const cfg = getDarajaConfig();

    const amountKES =
      paymentPlan === 'full'
        ? booking.totalAmount
        : Math.round(booking.totalAmount * PRICING_POLICY.depositPercentage);

    if (amountKES < 1) {
      sendJson(res, 400, { ok: false, error: 'Invalid payment amount calculated.' });
      return;
    }

    if (!cfg) {
      if (!allowVirtualPayments()) {
        sendJson(res, 503, {
          ok: false,
          error:
            'M-Pesa STK Push is being finalized. Please use M-Pesa Till or message our WhatsApp concierge to complete your booking.',
        });
        return;
      }

      const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
      const virtualRef = `VTESTSTK${suffix}`;
      const newStatus = paymentPlan === 'full' ? 'Paid' : 'Deposit Paid';
      const remainingBalance = Math.max(0, booking.totalAmount - amountKES);

      const updated = await updateBookingByRef(bookingRef, {
        payment_plan: paymentPlan,
        payment_method: 'M-Pesa STK Push (Virtual Test)',
        amount_paid: amountKES,
        remaining_balance: remainingBalance,
        status: newStatus,
        transaction_ref: virtualRef,
        checkout_request_id: `VIRTUAL-${virtualRef}`,
      });

      await logPaymentEvent({
        bookingRef,
        channel: 'mpesa_stk_virtual',
        eventType: 'virtual_test_confirmed',
        externalRef: virtualRef,
        amountKes: amountKES,
        status: newStatus,
        rawPayload: { virtualTest: true, phone: normalizedPhone, paymentPlan, amountKES },
      });

      await sendBookingNotifications(updated, `M-Pesa STK Virtual Test (${newStatus})`);

      sendJson(res, 200, {
        ok: true,
        virtualTest: true,
        pending: false,
        bookingRef,
        booking: updated,
        amountKES,
        message: 'Virtual test M-Pesa STK payment confirmed (staging only).',
      });
      return;
    }

    // 1. Fetch Safaricom OAuth token
    const basicAuth = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString('base64');
    const authRes = await fetch(
      `${cfg.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${basicAuth}` } }
    );
    const authJson = await authRes.json();
    if (!authRes.ok || !authJson.access_token) {
      throw new Error('Could not authenticate with Safaricom Daraja API.');
    }

    // 2. Initiate STK Push
    const timestamp = getDarajaTimestamp();
    const password = Buffer.from(`${cfg.shortcode}${cfg.passkey}${timestamp}`).toString('base64');

    const stkPayload = {
      BusinessShortCode: cfg.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: cfg.transactionType,
      Amount: Math.round(amountKES),
      PartyA: normalizedPhone,
      PartyB: cfg.partyB,
      PhoneNumber: normalizedPhone,
      CallBackURL: cfg.callbackUrl,
      AccountReference: bookingRef.slice(0, 12),
      TransactionDesc: `Dynamite Catering ${bookingRef}`.slice(0, 20),
    };

    const stkRes = await fetch(`${cfg.baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authJson.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(stkPayload),
    });
    const stkJson = await stkRes.json();

    if (!stkRes.ok || stkJson.ResponseCode !== '0') {
      await logPaymentEvent({
        bookingRef,
        channel: 'mpesa_stk',
        eventType: 'stk_initiate_failed',
        amountKes: amountKES,
        status: 'failed',
        rawPayload: stkJson,
      });
      sendJson(res, 502, {
        ok: false,
        error:
          stkJson.errorMessage ||
          stkJson.ResponseDescription ||
          'M-Pesa STK Push could not be sent. Please retry or use M-Pesa Till.',
      });
      return;
    }

    await updateBookingByRef(bookingRef, {
      payment_plan: paymentPlan,
      payment_method: 'M-Pesa STK Push',
      checkout_request_id: stkJson.CheckoutRequestID || '',
      status: 'Awaiting Payment',
    });

    await logPaymentEvent({
      bookingRef,
      channel: 'mpesa_stk',
      eventType: 'stk_initiated',
      externalRef: stkJson.CheckoutRequestID || '',
      amountKes: amountKES,
      status: 'pending',
      rawPayload: stkJson,
    });

    sendJson(res, 200, {
      ok: true,
      pending: true,
      bookingRef,
      checkoutRequestId: stkJson.CheckoutRequestID,
      amountKES,
      message: 'M-Pesa PIN prompt sent to your phone. Enter your PIN to confirm payment.',
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid payment request payload.' });
      return;
    }
    sendServerError(res, 'api/payments/mpesa-stk', err, 'Unable to initiate M-Pesa STK Push.');
  }
}
