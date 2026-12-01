import { PRICING_POLICY } from '../../shared/catalog.js';
import { cleanText, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';
import {
  ConfigError,
  getBookingByRef,
  logPaymentEvent,
  updateBookingByRef,
} from '../_lib/db.js';
import { sendBookingNotifications } from '../_lib/email.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;

  try {
    const body = await readJsonBody(req);
    const bookingRef = cleanText(body.bookingRef, 40).toUpperCase();
    const paymentPlan = body.paymentPlan === 'full' ? 'full' : 'half';
    const transactionCode = cleanText(body.transactionCode, 20).toUpperCase();

    if (!bookingRef) {
      sendJson(res, 400, { ok: false, error: 'A valid booking reference is required.' });
      return;
    }
    if (!/^[A-Z0-9]{8,14}$/.test(transactionCode)) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please enter a valid M-Pesa confirmation code (8–14 alphanumeric characters, e.g. SLK84X92QP).',
      });
      return;
    }

    const booking = await getBookingByRef(bookingRef);
    if (!booking) {
      sendJson(res, 404, { ok: false, error: 'Booking record not found.' });
      return;
    }

    const submittedAmount =
      paymentPlan === 'full'
        ? booking.totalAmount
        : Math.round(booking.totalAmount * PRICING_POLICY.depositPercentage);

    const isVirtualTest = Boolean(body.virtualTest) || transactionCode.startsWith('VTEST');

    // Keep amount_paid at 0 until finance verifies the Till SMS code in Admin Portal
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
      message: isVirtualTest
        ? `Virtual test M-Pesa code ${transactionCode} recorded (no real funds charged).`
        : `M-Pesa code ${transactionCode} recorded for verification.`,
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    sendJson(res, err.statusCode || 500, {
      ok: false,
      error: err.message || 'Could not submit M-Pesa Till confirmation code.',
    });
  }
}

