import { PRICING_POLICY } from '../../shared/catalog.js';
import { cleanText, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';
import { requireAdmin } from '../_lib/auth.js';
import {
  ConfigError,
  getBookingByRef,
  listAllBookings,
  logPaymentEvent,
  updateBookingByRef,
} from '../_lib/supabase.js';
import { sendBookingNotifications } from '../_lib/email.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET', 'PATCH'])) return;

  const session = requireAdmin(req, res);
  if (!session) return;

  try {
    if (req.method === 'GET') {
      const bookings = await listAllBookings(250);
      sendJson(res, 200, { ok: true, bookings });
      return;
    }

    // PATCH /api/admin/bookings — verify deposit or mark booking as Paid
    const body = await readJsonBody(req);
    const ref = cleanText(body.ref, 40).toUpperCase();
    const action = cleanText(body.action, 40);

    if (!ref || !['verify_deposit', 'mark_paid'].includes(action)) {
      sendJson(res, 400, { ok: false, error: 'Valid booking ref and action are required.' });
      return;
    }

    const existing = await getBookingByRef(ref);
    if (!existing) {
      sendJson(res, 404, { ok: false, error: 'Booking not found.' });
      return;
    }

    let patch;
    let headline;

    if (action === 'mark_paid') {
      patch = {
        amount_paid: existing.totalAmount,
        remaining_balance: 0,
        status: 'Paid',
      };
      headline = 'Payment Verified — Paid in Full';
    } else {
      const expectedDeposit = Math.round(existing.totalAmount * PRICING_POLICY.depositPercentage);
      const verifiedPaid =
        existing.paymentPlan === 'full'
          ? existing.totalAmount
          : Math.max(existing.amountPaid, expectedDeposit);
      const remaining = Math.max(0, existing.totalAmount - verifiedPaid);
      patch = {
        amount_paid: verifiedPaid,
        remaining_balance: remaining,
        status: remaining === 0 ? 'Paid' : 'Deposit Paid',
      };
      headline = remaining === 0 ? 'Payment Verified — Paid in Full' : '50% Deposit Verified';
    }

    const updated = await updateBookingByRef(ref, patch);

    await logPaymentEvent({
      bookingRef: ref,
      channel: 'admin_portal',
      eventType: action,
      externalRef: existing.transactionRef || '',
      amountKes: updated.amountPaid,
      status: updated.status,
      rawPayload: { verifiedBy: session.sub },
    });

    await sendBookingNotifications(updated, headline);
    sendJson(res, 200, { ok: true, booking: updated });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    sendJson(res, err.statusCode || 500, {
      ok: false,
      error: err.message || 'Admin operation failed.',
    });
  }
}

