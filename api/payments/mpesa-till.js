import { PRICING_POLICY } from '../../shared/catalog.js';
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

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'mpesa_till', limit: 6, windowMs: 10 * 60_000 }))) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const bookingRef = cleanText(body.bookingRef, 40).toUpperCase();
    const email = cleanText(body.email, 180).toLowerCase();
    const paymentPlan = body.paymentPlan === 'full' ? 'full' : 'half';
    const transactionCode = cleanText(body.transactionCode, 20).toUpperCase();

    if (!bookingRef || !isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'A valid booking reference and email are required.' });
      return;
    }
    if (!/^[A-Z0-9]{8,14}$/.test(transactionCode)) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please enter a valid M-Pesa confirmation code (8–14 alphanumeric characters, e.g. SLK84X92QP).',
      });
      return;
    }

    const isVirtualTest = Boolean(body.virtualTest) || transactionCode.startsWith('VTEST');
    if (isVirtualTest && !allowVirtualPayments()) {
      sendJson(res, 400, {
        ok: false,
        error: 'Test transaction codes are disabled in production. Please enter your real Safaricom M-Pesa code.',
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

    const submittedAmount =
      paymentPlan === 'full'
        ? booking.totalAmount
        : Math.round(booking.totalAmount * PRICING_POLICY.depositPercentage);

    // Keep amount_paid at 0 until finance verifies the Till SMS code in Admin Studio
    const updated = await updateBookingByRef(bookingRef, {
      payment_plan: paymentPlan,
      payment_method: isVirtualTest ? 'M-Pesa Till (Virtual Test)' : 'M-Pesa Till Number',
      transaction_ref: transactionCode,
      status: 'Pending Verification',
    });

    await logPaymentEvent({
      bookingRef,
      channel: isVirtualTest ? 'mpesa_till_virtual' : 'mpesa_till',
      eventType: isVirtualTest ? 'virtual_till_code_submitted' : 'till_code_submitted',
      externalRef: transactionCode,
      amountKes: submittedAmount,
      status: 'Pending Verification',
      rawPayload: { paymentPlan, submittedAmount, virtualTest: isVirtualTest },
    });

    await sendBookingNotifications(
      updated,
      isVirtualTest
        ? 'M-Pesa Till Virtual Test Submitted (Pending Verification)'
        : 'M-Pesa Till Code Submitted (Pending Verification)'
    );

    sendJson(res, 200, {
      ok: true,
      virtualTest: isVirtualTest,
      booking: updated,
      submittedAmount,
      message: `M-Pesa code ${transactionCode} recorded for verification.`,
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid request payload.' });
      return;
    }
    sendServerError(
      res,
      'api/payments/mpesa-till',
      err,
      'Could not submit M-Pesa Till confirmation code.'
    );
  }
}
