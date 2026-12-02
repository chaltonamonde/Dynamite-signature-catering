import { PRICING_POLICY } from '../../shared/catalog.js';
import {
  cleanText,
  detectFileMagicType,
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
  uploadPaymentProof,
} from '../_lib/db.js';
import { sendBookingNotifications } from '../_lib/email.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);
const MAX_RAW_FILE_BYTES = 3 * 1024 * 1024;
const MAX_JSON_BODY_BYTES = 4.4 * 1024 * 1024;

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'bank_proof', limit: 5, windowMs: 10 * 60_000 }))) {
    return;
  }

  try {
    const body = await readJsonBody(req, MAX_JSON_BODY_BYTES);
    const bookingRef = cleanText(body.bookingRef, 40).toUpperCase();
    const email = cleanText(body.email, 180).toLowerCase();
    const paymentPlan = body.paymentPlan === 'full' ? 'full' : 'half';
    const referenceNote = cleanText(body.referenceNote, 80);
    const fileName = cleanText(body.fileName, 140);
    const fileBase64 = String(body.fileBase64 || '').replace(/^data:[^;]+;base64,/, '').trim();

    if (!bookingRef || !isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'A valid booking reference and email are required.' });
      return;
    }
    if (!fileName || !fileBase64) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please attach a PDF, PNG, JPG, or WEBP proof of payment file.',
      });
      return;
    }

    const buffer = Buffer.from(fileBase64, 'base64');
    if (!buffer.length || buffer.length > MAX_RAW_FILE_BYTES) {
      sendJson(res, 413, {
        ok: false,
        error: 'Proof file must be 3 MB or smaller. Please compress or screenshot the slip.',
      });
      return;
    }

    // Verify true binary magic bytes instead of trusting client-declared MIME type
    const detectedMime = detectFileMagicType(buffer);
    if (!detectedMime || !ALLOWED_MIME_TYPES.has(detectedMime)) {
      sendJson(res, 400, {
        ok: false,
        error: 'Invalid file format detected. Upload a genuine PDF, PNG, JPG, or WEBP receipt.',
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

    const { storagePath, safeName } = await uploadPaymentProof({
      bookingRef,
      fileName,
      mimeType: detectedMime,
      buffer,
    });

    const submittedAmount =
      paymentPlan === 'full'
        ? booking.totalAmount
        : Math.round(booking.totalAmount * PRICING_POLICY.depositPercentage);
    const txRef = referenceNote || `BANK-${Date.now().toString().slice(-6)}`;

    const updated = await updateBookingByRef(bookingRef, {
      payment_plan: paymentPlan,
      payment_method: 'Bank Transfer',
      transaction_ref: txRef,
      proof_file_name: safeName,
      proof_storage_path: storagePath,
      status: 'Pending Verification',
    });

    await logPaymentEvent({
      bookingRef,
      channel: 'bank_transfer',
      eventType: 'proof_uploaded',
      externalRef: txRef,
      amountKes: submittedAmount,
      status: 'Pending Verification',
      rawPayload: { safeName, storagePath, sizeBytes: buffer.length, mimeType: detectedMime },
    });

    await sendBookingNotifications(updated, 'Bank Transfer Proof Uploaded (Pending Verification)');

    sendJson(res, 200, {
      ok: true,
      booking: updated,
      message: `Bank transfer proof (${safeName}) uploaded securely for verification.`,
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'Proof file exceeds the 3 MB upload limit.' });
      return;
    }
    if (err.message === 'INVALID_JSON') {
      sendJson(res, 400, { ok: false, error: 'Invalid upload payload.' });
      return;
    }
    sendServerError(res, 'api/payments/bank-proof', err, 'Unable to upload bank transfer proof.');
  }
}
