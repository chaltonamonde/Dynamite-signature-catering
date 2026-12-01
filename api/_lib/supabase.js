/**
 * Zero-dependency Supabase PostgREST + Private Storage client for Vercel Serverless.
 * Uses SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY strictly on the server.
 */

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
    this.statusCode = 503;
  }
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !key) {
    throw new ConfigError(
      'Database is not configured yet. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.'
    );
  }
  return {
    url,
    key,
    bucket: process.env.SUPABASE_STORAGE_BUCKET || 'payment-proofs',
  };
}

async function supabaseRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const { url, key } = getSupabaseConfig();
  const res = await fetch(`${url}${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const msg =
      (data && typeof data === 'object' && (data.message || data.error_description || data.error)) ||
      `Supabase request failed (${res.status})`;
    const err = new Error(msg);
    err.statusCode = res.status >= 500 ? 502 : res.status;
    throw err;
  }

  return data;
}

export function rowToBooking(row) {
  if (!row) return null;
  return {
    id: row.id,
    ref: row.ref,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    clientName: row.client_name,
    email: row.email,
    phone: row.phone,
    services: Array.isArray(row.services) ? row.services : [],
    extras: Array.isArray(row.extras) ? row.extras : [],
    eventOccasion: row.event_occasion || '',
    eventDate: row.event_date,
    eventTime: row.event_time,
    venue: row.venue,
    guests: row.guests,
    dietary: Array.isArray(row.dietary) ? row.dietary : [],
    specialRequests: row.special_requests || '',
    totalAmount: Number(row.total_amount) || 0,
    paymentPlan: row.payment_plan,
    amountPaid: Number(row.amount_paid) || 0,
    remainingBalance: Number(row.remaining_balance) || 0,
    paymentMethod: row.payment_method || '',
    transactionRef: row.transaction_ref || '',
    checkoutRequestId: row.checkout_request_id || '',
    paypalOrderId: row.paypal_order_id || '',
    proofFileName: row.proof_file_name || '',
    proofStoragePath: row.proof_storage_path || '',
    status: row.status,
  };
}

export async function generateServerBookingRef() {
  const ref = await supabaseRequest('/rest/v1/rpc/next_booking_ref', {
    method: 'POST',
    body: {},
  });
  if (typeof ref === 'string' && ref.startsWith('DSC-')) {
    return ref;
  }
  const yr = new Date().getFullYear();
  return `DSC-${yr}-${String(Date.now()).slice(-6)}`;
}

export async function insertBooking(record) {
  const rows = await supabaseRequest('/rest/v1/bookings', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: record,
  });
  return rowToBooking(Array.isArray(rows) ? rows[0] : rows);
}

export async function getBookingByRef(ref) {
  const safeRef = encodeURIComponent(String(ref || '').trim());
  const rows = await supabaseRequest(`/rest/v1/bookings?ref=eq.${safeRef}&limit=1`);
  return Array.isArray(rows) && rows[0] ? rowToBooking(rows[0]) : null;
}

export async function getBookingByCheckoutRequestId(checkoutRequestId) {
  const safeId = encodeURIComponent(String(checkoutRequestId || '').trim());
  const rows = await supabaseRequest(
    `/rest/v1/bookings?checkout_request_id=eq.${safeId}&limit=1`
  );
  return Array.isArray(rows) && rows[0] ? rowToBooking(rows[0]) : null;
}

export async function updateBookingByRef(ref, patch) {
  const safeRef = encodeURIComponent(String(ref || '').trim());
  const rows = await supabaseRequest(`/rest/v1/bookings?ref=eq.${safeRef}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: patch,
  });
  return Array.isArray(rows) && rows[0] ? rowToBooking(rows[0]) : null;
}

export async function listAllBookings(limit = 200) {
  const rows = await supabaseRequest(
    `/rest/v1/bookings?order=created_at.desc&limit=${Math.min(500, Math.max(1, limit))}`
  );
  return Array.isArray(rows) ? rows.map(rowToBooking) : [];
}

export async function logPaymentEvent({
  bookingRef,
  channel,
  eventType,
  externalRef = '',
  amountKes = 0,
  status,
  rawPayload = {},
}) {
  try {
    await supabaseRequest('/rest/v1/payment_events', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: {
        booking_ref: bookingRef,
        channel,
        event_type: eventType,
        external_ref: externalRef,
        amount_kes: Math.round(Number(amountKes) || 0),
        status,
        raw_payload: rawPayload,
      },
    });
  } catch {
    // Non-blocking audit log error should not abort a verified payment update
  }
}

export async function insertInquiry(record) {
  const rows = await supabaseRequest('/rest/v1/inquiries', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: record,
  });
  return Array.isArray(rows) ? rows[0] : rows;
}

export async function listAllInquiries(limit = 200) {
  const rows = await supabaseRequest(
    `/rest/v1/inquiries?order=created_at.desc&limit=${Math.min(500, Math.max(1, limit))}`
  );
  return Array.isArray(rows) ? rows : [];
}

export async function updateInquiryStatus(ticketId, status) {
  const safeTicket = encodeURIComponent(String(ticketId || '').trim());
  const rows = await supabaseRequest(`/rest/v1/inquiries?ticket_id=eq.${safeTicket}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: { status },
  });
  return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

export async function uploadPaymentProof({ bookingRef, fileName, mimeType, buffer }) {
  const { url, key, bucket } = getSupabaseConfig();
  const safeName = String(fileName || 'proof')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
  const storagePath = `${bookingRef}/${Date.now()}-${safeName}`;

  const res = await fetch(`${url}/storage/v1/object/${bucket}/${storagePath}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': mimeType,
      'x-upsert': 'true',
    },
    body: buffer,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Storage upload failed (${res.status}): ${errText.slice(0, 160)}`);
  }

  return { storagePath, safeName };
}

