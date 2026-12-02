import { cleanText, requireMethod, sendJson, sendServerError } from '../_lib/http.js';
import { requireAdmin } from '../_lib/auth.js';
import { ConfigError, getPaymentProofByRef } from '../_lib/db.js';

/**
 * Authenticated Admin Proof Viewer: streams stored Bank Transfer proof slip
 * (PDF, PNG, JPG, or WEBP) directly to verified staff inside /admin.
 */
export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET'])) return;

  const session = requireAdmin(req, res);
  if (!session) return;

  try {
    const ref = cleanText(req.query?.ref, 40).toUpperCase();
    if (!ref) {
      sendJson(res, 400, { ok: false, error: 'Booking ref is required.' });
      return;
    }

    const proof = await getPaymentProofByRef(ref);
    if (!proof) {
      sendJson(res, 404, { ok: false, error: 'No payment proof file found for this booking.' });
      return;
    }

    const buf = Buffer.from(proof.file_base64, 'base64');
    res.statusCode = 200;
    res.setHeader('Content-Type', proof.mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${proof.file_name}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Cache-Control', 'private, no-store');
    res.end(buf);
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    sendServerError(res, 'api/admin/proof', err, 'Unable to fetch proof file.');
  }
}

