import { timingSafeEqual } from 'node:crypto';
import { readJsonBody, requireMethod, sendJson, sendServerError } from '../_lib/http.js';
import {
  getBookingByCheckoutRequestId,
  getFoodOrderByCheckoutRequestId,
  hasPaymentEventByExternalRef,
  logPaymentEvent,
  updateBookingByRef,
  updateFoodOrderByRef,
} from '../_lib/db.js';
import { sendBookingNotifications, sendFoodOrderNotifications } from '../_lib/email.js';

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

    const resultCode = Number(stkCallback.ResultCode);
    const items = stkCallback?.CallbackMetadata?.Item || [];
    const getMeta = (name) => items.find((i) => i.Name === name)?.Value;

    // 1. Check Catering Bookings first
    const booking = await getBookingByCheckoutRequestId(checkoutRequestId);
    if (booking) {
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

        // Never downgrade an already-paid booking on a late failed retry
        if (booking.status !== 'Paid' && booking.status !== 'Deposit Paid') {
          await updateBookingByRef(booking.ref, { status: 'Payment Failed' });
        }

        sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted' });
        return;
      }

      const paidAmount = Math.round(Number(getMeta('Amount')) || 0);
      const receiptNumber = String(getMeta('MpesaReceiptNumber') || checkoutRequestId).trim();

      // Strict idempotency guard: prevent duplicate Daraja webhook deliveries double-crediting
      const alreadyProcessed =
        booking.transactionRef === receiptNumber ||
        (await hasPaymentEventByExternalRef(booking.ref, receiptNumber));

      if (alreadyProcessed) {
        sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Duplicate callback ignored' });
        return;
      }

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
      return;
    }

    // 2. Fallback: Check Restaurant Food Orders by CheckoutRequestID
    const foodOrder = await getFoodOrderByCheckoutRequestId(checkoutRequestId);
    if (foodOrder) {
      if (resultCode !== 0) {
        if (foodOrder.paymentStatus !== 'Paid') {
          await updateFoodOrderByRef(foodOrder.ref, {
            payment_status: 'Payment Failed',
          });
        }
        sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted' });
        return;
      }

      const receiptNumber = String(getMeta('MpesaReceiptNumber') || checkoutRequestId).trim();

      // Idempotent settlement guard for food orders
      if (foodOrder.paymentStatus === 'Paid' && foodOrder.transactionRef === receiptNumber) {
        sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Duplicate callback ignored' });
        return;
      }

      const updatedOrder = await updateFoodOrderByRef(foodOrder.ref, {
        payment_status: 'Paid',
        payment_method: 'M-Pesa STK Push',
        transaction_ref: receiptNumber,
      });

      await sendFoodOrderNotifications(updatedOrder, 'M-Pesa Payment Confirmed');

      sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted' });
      return;
    }

    sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted (unmatched CheckoutRequestID)' });
  } catch (err) {
    sendServerError(res, 'api/payments/mpesa-callback', err, 'Callback processing failed.');
  }
}
