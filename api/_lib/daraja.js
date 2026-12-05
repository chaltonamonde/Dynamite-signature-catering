/**
 * Shared Safaricom Daraja (M-Pesa Express / STK Push) helper.
 *
 * Defaults to Buy Goods Till settlement (CustomerBuyGoodsOnline) so STK Push
 * sends funds directly to the configured Till Number (PartyB).
 */

async function readSafeJson(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text.slice(0, 200) };
  }
}

export function getDarajaTimestamp(nowMs = Date.now()) {
  const nairobi = new Date(nowMs + 3 * 3600 * 1000);
  const y = nairobi.getUTCFullYear();
  const m = String(nairobi.getUTCMonth() + 1).padStart(2, '0');
  const d = String(nairobi.getUTCDate()).padStart(2, '0');
  const hh = String(nairobi.getUTCHours()).padStart(2, '0');
  const mm = String(nairobi.getUTCMinutes()).padStart(2, '0');
  const ss = String(nairobi.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}${hh}${mm}${ss}`;
}

/**
 * Resolve Daraja STK Push configuration from environment variables.
 *
 * For Buy Goods Till:
 * - BusinessShortCode: MPESA_SHORTCODE / MPESA_STORE_NUMBER (Store / Head Office number; falls back to Till if identical)
 * - PartyB: MPESA_PARTY_B / MPESA_TILL_NUMBER / VITE_MPESA_TILL_NUMBER (the Buy Goods Till receiving the money)
 * - TransactionType: CustomerBuyGoodsOnline (unless explicitly set to CustomerPayBillOnline)
 */
export function getDarajaConfig(envSource = process.env) {
  const read = (key) => String(envSource[key] || '').trim();

  const consumerKey = read('MPESA_CONSUMER_KEY');
  const consumerSecret = read('MPESA_CONSUMER_SECRET');
  const passkey = read('MPESA_PASSKEY');
  const callbackBase = read('MPESA_CALLBACK_URL');
  const callbackSecret = read('MPESA_CALLBACK_SECRET');
  const env = (read('MPESA_ENV') || 'sandbox').toLowerCase();

  const explicitTxType = read('MPESA_TRANSACTION_TYPE');
  const transactionType =
    explicitTxType === 'CustomerPayBillOnline'
      ? 'CustomerPayBillOnline'
      : 'CustomerBuyGoodsOnline';

  const tillNumber =
    read('MPESA_PARTY_B') || read('MPESA_TILL_NUMBER') || read('VITE_MPESA_TILL_NUMBER');
  const rawShortcode = read('MPESA_SHORTCODE') || read('MPESA_STORE_NUMBER');

  const shortcode = rawShortcode || tillNumber;
  const partyB =
    transactionType === 'CustomerBuyGoodsOnline'
      ? tillNumber || shortcode
      : read('MPESA_PARTY_B') || shortcode;

  if (
    !consumerKey ||
    !consumerSecret ||
    !shortcode ||
    !partyB ||
    !passkey ||
    !callbackBase ||
    !callbackSecret
  ) {
    return null;
  }

  const baseUrl =
    env === 'production'
      ? 'https://api.safaricom.co.ke'
      : 'https://sandbox.safaricom.co.ke';

  const separator = callbackBase.includes('?') ? '&' : '?';
  const callbackUrl = `${callbackBase}${separator}token=${encodeURIComponent(callbackSecret)}`;

  return {
    consumerKey,
    consumerSecret,
    shortcode,
    partyB,
    transactionType,
    passkey,
    callbackUrl,
    baseUrl,
  };
}

/**
 * Build a Safaricom Daraja STK Push request payload enforcing strict field limits.
 */
export function buildDarajaStkPayload(
  cfg,
  { amountKES, phone, accountRef, description, timestamp = getDarajaTimestamp() }
) {
  const password = Buffer.from(`${cfg.shortcode}${cfg.passkey}${timestamp}`).toString('base64');
  const cleanAccountRef =
    String(accountRef || '')
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 12) || 'DYNAMITE';
  const cleanDescription =
    String(description || '')
      .replace(/[^A-Za-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 13) || 'Dynamite Pay';

  return {
    BusinessShortCode: cfg.shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: cfg.transactionType,
    Amount: Math.round(Number(amountKES) || 0),
    PartyA: phone,
    PartyB: cfg.partyB,
    PhoneNumber: phone,
    CallBackURL: cfg.callbackUrl,
    AccountReference: cleanAccountRef,
    TransactionDesc: cleanDescription,
  };
}

/**
 * Authenticate with Safaricom Daraja OAuth and send an STK Push request.
 */
export async function initiateDarajaStkPush(cfg, { amountKES, phone, accountRef, description }) {
  const basicAuth = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString('base64');
  const authRes = await fetch(
    `${cfg.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${basicAuth}` } }
  );
  const authJson = await readSafeJson(authRes);
  if (!authRes.ok || !authJson.access_token) {
    throw new Error('Could not authenticate with Safaricom Daraja API.');
  }

  const stkPayload = buildDarajaStkPayload(cfg, {
    amountKES,
    phone,
    accountRef,
    description,
  });

  const stkRes = await fetch(`${cfg.baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authJson.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(stkPayload),
  });
  const stkJson = await readSafeJson(stkRes);

  if (!stkRes.ok || stkJson.ResponseCode !== '0') {
    return {
      ok: false,
      stkJson,
      error:
        stkJson.errorMessage ||
        stkJson.ResponseDescription ||
        'M-Pesa STK Push could not be sent. Please retry or use M-Pesa Till.',
    };
  }

  return { ok: true, stkJson };
}

