import { allowVirtualPayments, requireMethod, sendJson } from './_lib/http.js';
import { hasDatabaseConfig, pingDatabase } from './_lib/db.js';

/**
 * Public uptime & readiness probe (returns strictly booleans — never secret values).
 */
export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET'])) return;

  const has = (name) => Boolean((process.env[name] || '').trim());
  const dbConfigured = hasDatabaseConfig();
  const databaseReachable = dbConfigured ? await pingDatabase() : false;

  const status = !dbConfigured || databaseReachable ? 200 : 503;

  sendJson(res, status, {
    ok: status === 200,
    service: 'dynamite-signature-catering',
    timestamp: new Date().toISOString(),
    configured: {
      database: dbConfigured,
      databaseReachable,
      email: has('RESEND_API_KEY'),
      adminAuth:
        has('ADMIN_EMAIL') && has('ADMIN_PASSWORD_HASH') && has('ADMIN_SESSION_SECRET'),
      mpesaStk:
        has('MPESA_CONSUMER_KEY') &&
        has('MPESA_CONSUMER_SECRET') &&
        has('MPESA_SHORTCODE') &&
        has('MPESA_PASSKEY') &&
        has('MPESA_CALLBACK_URL') &&
        has('MPESA_CALLBACK_SECRET'),
      mpesaTill: has('VITE_MPESA_TILL_NUMBER'),
      paypal: has('PAYPAL_CLIENT_ID') && has('PAYPAL_CLIENT_SECRET'),
      bankTransfer: has('VITE_BANK_NAME') && has('VITE_BANK_ACCOUNT_NUMBER'),
      virtualPaymentsAllowed: allowVirtualPayments(),
    },
  });
}
