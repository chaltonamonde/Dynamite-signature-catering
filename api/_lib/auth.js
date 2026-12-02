import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { sendJson } from './http.js';

const COOKIE_NAME = 'dsc_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getAuthConfig() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const secret = (process.env.ADMIN_SESSION_SECRET || '').trim();

  if (!email || !passwordHash || secret.length < 24) {
    return null;
  }
  return { email, passwordHash, secret };
}

function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(inputEmail, inputPassword) {
  const cfg = getAuthConfig();
  if (!cfg) {
    return {
      ok: false,
      notConfigured: true,
      error:
        'Admin authentication is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and ADMIN_SESSION_SECRET in Vercel Environment Variables.',
    };
  }

  const normalizedEmail = String(inputEmail || '').trim().toLowerCase();
  if (!safeEqualString(normalizedEmail, cfg.email)) {
    return { ok: false, error: 'Invalid admin email or password.' };
  }

  const pwd = String(inputPassword || '');
  if (cfg.passwordHash.startsWith('scrypt:')) {
    const parts = cfg.passwordHash.split(':');
    if (parts.length !== 3) {
      return { ok: false, error: 'Malformed ADMIN_PASSWORD_HASH format.' };
    }
    const [, salt, storedHex] = parts;
    const derivedHex = scryptSync(pwd, salt, 64).toString('hex');
    if (!safeEqualString(derivedHex, storedHex)) {
      return { ok: false, error: 'Invalid admin email or password.' };
    }
    return { ok: true, email: cfg.email };
  }

  // Fallback exact match if operator stored plain secret temporarily during setup
  if (!safeEqualString(pwd, cfg.passwordHash)) {
    return { ok: false, error: 'Invalid admin email or password.' };
  }
  return { ok: true, email: cfg.email };
}

function signPayload(encodedPayload, secret) {
  return createHmac('sha256', secret).update(encodedPayload).digest('base64url');
}

export function createSessionToken(email) {
  const cfg = getAuthConfig();
  if (!cfg) throw new Error('Admin auth not configured');
  const payload = {
    sub: email,
    role: 'admin',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded, cfg.secret);
  return `${encoded}.${sig}`;
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  });
  return cookies;
}

export function readAdminSession(req) {
  const cfg = getAuthConfig();
  if (!cfg) return null;

  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) return null;

  const [encoded, sig] = token.split('.');
  const expectedSig = signPayload(encoded, cfg.secret);
  if (!safeEqualString(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.role !== 'admin' || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function buildSessionCookie(token) {
  const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearSessionCookie() {
  const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
  ];
  if (isProd) attrs.push('Secure');
  return attrs.join('; ');
}

function verifySameOriginCsrf(req) {
  const method = String(req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }

  const origin = String(req.headers.origin || '').trim();
  if (!origin) return true; // Non-browser / same-origin server call

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(
      req.headers['x-forwarded-host'] || req.headers.host || ''
    ).toLowerCase();
    return Boolean(requestHost) && originHost === requestHost;
  } catch {
    return false;
  }
}

export function requireAdmin(req, res) {
  if (!verifySameOriginCsrf(req)) {
    sendJson(res, 403, { ok: false, error: 'Cross-origin admin request rejected.' });
    return null;
  }

  const session = readAdminSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Admin authentication required.' });
    return null;
  }
  return session;
}

