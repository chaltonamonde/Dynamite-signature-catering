import { readJsonBody, requireMethod, sendJson } from '../_lib/http.js';
import {
  buildSessionCookie,
  createSessionToken,
  verifyAdminCredentials,
} from '../_lib/auth.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'admin_login', limit: 5, windowMs: 15 * 60_000 }))) {
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = verifyAdminCredentials(body.email, body.password);

    if (!result.ok) {
      sendJson(res, result.notConfigured ? 503 : 401, {
        ok: false,
        error: result.error,
      });
      return;
    }

    const token = createSessionToken(result.email);
    sendJson(
      res,
      200,
      { ok: true, authenticated: true, email: result.email },
      { 'Set-Cookie': buildSessionCookie(token) }
    );
  } catch {
    sendJson(res, 400, { ok: false, error: 'Invalid sign-in request.' });
  }
}

