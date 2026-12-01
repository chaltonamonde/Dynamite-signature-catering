import { requireMethod, sendJson } from '../_lib/http.js';
import { buildClearSessionCookie } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['POST'])) return;

  sendJson(
    res,
    200,
    { ok: true, authenticated: false },
    { 'Set-Cookie': buildClearSessionCookie() }
  );
}

