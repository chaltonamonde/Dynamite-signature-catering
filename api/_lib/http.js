/**
 * Shared HTTP & validation helpers for Vercel Serverless Functions (api/*)
 */

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

export function requireMethod(req, res, allowedMethods) {
  if (!allowedMethods.includes(req.method)) {
    res.setHeader('Allow', allowedMethods.join(', '));
    sendJson(res, 405, { ok: false, error: `Method ${req.method} not allowed.` });
    return false;
  }
  return true;
}

export async function readJsonBody(req, maxBytes = 1024 * 1024) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}

export function cleanText(value, maxLen = 500) {
  return String(value ?? '')
    .replace(/\0/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

export function isUpcomingIsoDate(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))) return false;
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  // Compare against today in Nairobi (UTC+3)
  const nowNairobi = new Date(Date.now() + 3 * 3600 * 1000);
  const todayIso = nowNairobi.toISOString().slice(0, 10);
  return isoDate >= todayIso;
}

export function formatKESServer(amount) {
  const num = Math.round(Number(amount) || 0);
  return `KES ${num.toLocaleString('en-KE')}`;
}

export function getSiteOrigin(req) {
  if (process.env.VITE_SITE_URL) {
    return process.env.VITE_SITE_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'dynamite-signature-catering.vercel.app';
  return `${proto}://${host}`;
}

/**
 * Inspect binary magic bytes rather than trusting client-declared MIME types.
 * Supports JPEG, PNG, WebP, and PDF.
 */
export function detectFileMagicType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}

/**
 * Virtual payment testing is strictly forbidden on live Vercel Production.
 */
export function allowVirtualPayments() {
  return (
    String(process.env.ALLOW_VIRTUAL_PAYMENTS || '').trim().toLowerCase() === 'true' &&
    String(process.env.VERCEL_ENV || '').trim().toLowerCase() !== 'production'
  );
}

/**
 * Log internal errors on the server while returning a safe, generic message to clients.
 */
export function sendServerError(res, context, err, publicMessage = 'An unexpected server error occurred.') {
  console.error(`[${context}]`, err?.stack || err?.message || err);
  sendJson(res, 500, { ok: false, error: publicMessage });
}

