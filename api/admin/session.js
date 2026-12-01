import { requireMethod, sendJson } from '../_lib/http.js';
import { readAdminSession } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET'])) return;

  const session = readAdminSession(req);
  if (!session) {
    sendJson(res, 200, { ok: true, authenticated: false });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    authenticated: true,
    email: session.sub,
  });
}

