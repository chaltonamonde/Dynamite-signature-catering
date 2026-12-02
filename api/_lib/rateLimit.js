import { sendJson } from './http.js';
import { checkDbRateLimit, hasDatabaseConfig } from './db.js';

/**
 * Postgres-backed sliding-window rate limiter for Vercel Serverless Functions,
 * with in-memory fallback when database is not configured.
 */
const memoryBuckets = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

function checkMemoryRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const windowStart = now - windowMs;
  const hits = (memoryBuckets.get(key) || []).filter((ts) => ts > windowStart);

  if (hits.length >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  hits.push(now);
  memoryBuckets.set(key, hits);

  if (memoryBuckets.size > 2000) {
    for (const [k, timestamps] of memoryBuckets.entries()) {
      if (!timestamps.some((ts) => ts > windowStart)) {
        memoryBuckets.delete(k);
      }
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

export async function enforceRateLimit(
  req,
  res,
  { namespace, limit = 10, windowMs = 60_000 }
) {
  const key = `${namespace}:${getClientIp(req)}`;
  let result;

  if (hasDatabaseConfig()) {
    try {
      result = await checkDbRateLimit(key, limit, windowMs);
    } catch {
      result = checkMemoryRateLimit(key, limit, windowMs);
    }
  } else {
    result = checkMemoryRateLimit(key, limit, windowMs);
  }

  if (!result.allowed) {
    sendJson(
      res,
      429,
      {
        ok: false,
        error: `Too many requests. Please wait ${result.retryAfterSec} seconds and try again.`,
      },
      { 'Retry-After': String(result.retryAfterSec) }
    );
    return false;
  }

  return true;
}
