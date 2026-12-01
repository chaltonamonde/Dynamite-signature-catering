import { sendJson } from './http.js';

/**
 * Lightweight per-instance sliding-window rate limiter for Vercel Serverless Functions.
 * Protects login, contact, booking, and payment routes against automated bursts.
 */
const buckets = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

export function enforceRateLimit(req, res, { namespace, limit = 10, windowMs = 60_000 }) {
  const now = Date.now();
  const key = `${namespace}:${getClientIp(req)}`;
  const windowStart = now - windowMs;

  const hits = (buckets.get(key) || []).filter((ts) => ts > windowStart);

  if (hits.length >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000));
    sendJson(
      res,
      429,
      {
        ok: false,
        error: `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
      },
      { 'Retry-After': String(retryAfterSec) }
    );
    return false;
  }

  hits.push(now);
  buckets.set(key, hits);

  // Prevent unbounded memory growth across long-lived warm serverless instances
  if (buckets.size > 2000) {
    for (const [k, timestamps] of buckets.entries()) {
      if (!timestamps.some((ts) => ts > windowStart)) {
        buckets.delete(k);
      }
    }
  }

  return true;
}

