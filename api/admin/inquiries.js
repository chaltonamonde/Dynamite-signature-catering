import { cleanText, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';
import { requireAdmin } from '../_lib/auth.js';
import { ConfigError, listAllInquiries, updateInquiryStatus } from '../_lib/supabase.js';

const VALID_STATUSES = new Set(['New', 'Replied', 'Closed']);

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET', 'PATCH'])) return;

  const session = requireAdmin(req, res);
  if (!session) return;

  try {
    if (req.method === 'GET') {
      const inquiries = await listAllInquiries(200);
      sendJson(res, 200, { ok: true, inquiries });
      return;
    }

    const body = await readJsonBody(req);
    const ticketId = cleanText(body.ticketId, 40).toUpperCase();
    const status = cleanText(body.status, 20);

    if (!ticketId || !VALID_STATUSES.has(status)) {
      sendJson(res, 400, {
        ok: false,
        error: 'Valid ticketId and status (New, Replied, or Closed) are required.',
      });
      return;
    }

    const updated = await updateInquiryStatus(ticketId, status);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: 'Inquiry ticket not found.' });
      return;
    }

    sendJson(res, 200, { ok: true, inquiry: updated });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    sendJson(res, err.statusCode || 500, {
      ok: false,
      error: err.message || 'Could not load or update inquiries.',
    });
  }
}

