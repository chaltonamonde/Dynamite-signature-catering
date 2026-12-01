import { timingSafeEqual } from 'node:crypto';
import { readJsonBody, requireMethod, sendJson } from '../_lib/http.js';
import {
  getBookingByCheckoutRequestId,
  logPaymentEvent,
  updateBookingByRef,
} from '../_lib/supabase.js';
import { sendBookingNotifications } from '../_lib/email.js';

function verifyCallbackToken(provided) {
  const expected = (process.env.MPESA_CALLBACK_SECRET || '').trim();
  if (!expected || !provided) return false;
  const a = Buffer.from(String(provided), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;

  if (!verifyCallbackToken(req.query?.token)) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized webhook token.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const stkCallback = body?.Body?.stkCallback;
    const checkoutRequestId = stkCallback?.CheckoutRequestID || '';

    if (!stkCallback || !checkoutRequestId) {
      sendJson(res, 400, { ok: false, error: 'Invalid Daraja callback payload.' });
      return;
    }

    const booking = await getBookingByCheckoutRequestId(checkoutRequestId);
    if (!booking) {
      sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted (unmatched CheckoutRequestID)' });
      return;
    }

    const resultCode = Number(stkCallback.ResultCode);

    if (resultCode !== 0) {
      await logPaymentEvent({
        bookingRef: booking.ref,
        channel: 'mpesa_stk',
        eventType: 'stk_callback_failed',
        externalRef: checkoutRequestId,
        amountKes: 0,
        status: 'failed',
        rawPayload: stkCallback,
      });

      await updateBookingByRef(booking.ref, {
        status: 'Payment Failed',
      });

      sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted' });
      return;
    }

    const items = stkCallback?.CallbackMetadata?.Item || [];
    const getMeta = (name) => items.find((i) => i.Name === name)?.Value;
    const paidAmount = Math.round(Number(getMeta('Amount')) || 0);
    const receiptNumber = String(getMeta('MpesaReceiptNumber') || checkoutRequestId);

    const totalPaid = Math.min(booking.totalAmount, booking.amountPaid + paidAmount);
    const remaining = Math.max(0, booking.totalAmount - totalPaid);
    const nextStatus = remaining === 0 ? 'Paid' : 'Deposit Paid';

    const updated = await updateBookingByRef(booking.ref, {
      amount_paid: totalPaid,
      remaining_balance: remaining,
      transaction_ref: receiptNumber,
      payment_method: 'M-Pesa STK Push',
      status: nextStatus,
    });

    await logPaymentEvent({
      bookingRef: booking.ref,
      channel: 'mpesa_stk',
      eventType: 'stk_callback_confirmed',
      externalRef: receiptNumber,
      amountKes: paidAmount,
      status: nextStatus,
      rawPayload: stkCallback,
    });

    await sendBookingNotifications(
      updated,
      nextStatus === 'Paid' ? 'M-Pesa Full Payment Confirmed' : 'M-Pesa 50% Deposit Confirmed'
    );

    sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message || 'Callback processing failed.' });
  }
}

