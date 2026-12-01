import {
  cleanText,
  isValidEmail,
  isValidPhone,
  readJsonBody,
  requireMethod,
  sendJson,
} from './_lib/http.js';
import { ConfigError, insertInquiry } from './_lib/supabase.js';
import { sendContactNotifications } from './_lib/email.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!enforceRateLimit(req, res, { namespace: 'contact', limit: 6, windowMs: 10 * 60_000 })) {
    return;
  }

  try {
    const body = await readJsonBody(req);

    // Silent honeypot rejection for automated bots
    if (cleanText(body.website, 100)) {
      sendJson(res, 200, { ok: true, ticketId: 'INQ-RECEIVED' });
      return;
    }

    const name = cleanText(body.name, 140);
    const email = cleanText(body.email, 180);
    const phone = cleanText(body.phone, 40);
    const topic = cleanText(body.topic, 160) || 'General Inquiry';
    const message = cleanText(body.message, 4000);

    if (name.length < 2) {
      sendJson(res, 400, { ok: false, error: 'Please enter your full name.' });
      return;
    }
    if (!isValidPhone(phone)) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid phone / WhatsApp number.' });
      return;
    }
    if (!isValidEmail(email)) {
      sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 10) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please share a brief message (at least 10 characters) about your inquiry.',
      });
      return;
    }

    const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const ticketId = `INQ-${dateStamp}-${suffix}`;

    const saved = await insertInquiry({
      ticket_id: ticketId,
      name,
      email,
      phone,
      topic,
      message,
      status: 'New',
    });

    const emailStatus = await sendContactNotifications(saved);

    sendJson(res, 201, {
      ok: true,
      ticketId: saved.ticket_id,
      receivedAt: saved.created_at,
      emailDelivered: Boolean(emailStatus.business?.sent),
    });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, { ok: false, error: 'Invalid inquiry payload.' });
      return;
    }
    sendJson(res, err.statusCode || 500, {
      ok: false,
      error: err.message || 'Unable to submit inquiry right now.',
    });
  }
}

