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
import { getDarajaConfig, initiateDarajaStkPush } from '../_lib/daraja.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';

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

    // Initiate Safaricom Daraja STK Push (Buy Goods Till by default)
    const stkResult = await initiateDarajaStkPush(cfg, {
      amountKES,
      phone: normalizedPhone,
      accountRef: bookingRef,
      description: 'Catering Pay',
    });

    if (!stkResult.ok) {
      await logPaymentEvent({
        bookingRef,
        channel: 'mpesa_stk',
        eventType: 'stk_initiate_failed',
        amountKes: amountKES,
        status: 'failed',
        rawPayload: stkResult.stkJson,
      });
      sendJson(res, 502, {
        ok: false,
        error: stkResult.error,
      });
      return;
    }

    const { stkJson } = stkResult;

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
