import { neon } from '@neondatabase/serverless';

/**
 * Neon Serverless PostgreSQL data layer for Vercel Serverless Functions.
 * Automatically reads DATABASE_URL (or POSTGRES_URL) injected by Vercel Storage
 * and auto-initializes tables/sequences idempotently on first cold start.
 */

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
    this.statusCode = 503;
  }
}

let cachedClient = null;
let cachedUrl = '';
let schemaReadyPromise = null;

export function hasDatabaseConfig() {
  return Boolean((process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim());
}

function getSqlClient() {
  const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  if (!url) {
    throw new ConfigError(
      'Database is not configured yet. Connect free Neon Postgres in Vercel Dashboard -> Storage (sets DATABASE_URL automatically).'
    );
  }
  if (!cachedClient || cachedUrl !== url) {
    cachedClient = neon(url);
    cachedUrl = url;
    schemaReadyPromise = null;
  }
  return cachedClient;
}

async function getReadySql() {
  const sql = getSqlClient();
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`create sequence if not exists booking_ref_seq start with 1 increment by 1`;

      await sql`
        create table if not exists bookings (
          id bigserial primary key,
          ref text not null unique,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now(),
          client_name text not null,
          email text not null,
          phone text not null,
          services jsonb not null default '[]'::jsonb,
          extras jsonb not null default '[]'::jsonb,
          event_occasion text not null default '',
          event_date text not null,
          event_time text not null,
          venue text not null,
          guests integer not null check (guests >= 1 and guests <= 5000),
          dietary jsonb not null default '[]'::jsonb,
          special_requests text not null default '',
          total_amount integer not null check (total_amount >= 0),
          payment_plan text not null check (payment_plan in ('half', 'full', 'quote')),
          amount_paid integer not null default 0 check (amount_paid >= 0),
          remaining_balance integer not null default 0 check (remaining_balance >= 0),
          payment_method text not null default 'Awaiting Payment',
          transaction_ref text not null default '',
          checkout_request_id text not null default '',
          paypal_order_id text not null default '',
          proof_file_name text not null default '',
          proof_storage_path text not null default '',
          status text not null default 'Awaiting Payment'
        )
      `;

      await sql`
        create table if not exists payment_events (
          id bigserial primary key,
          created_at timestamptz not null default now(),
          booking_ref text not null references bookings (ref) on delete cascade,
          channel text not null,
          event_type text not null,
          external_ref text not null default '',
          amount_kes integer not null default 0,
          status text not null,
          raw_payload jsonb not null default '{}'::jsonb
        )
      `;

      await sql`
        create table if not exists inquiries (
          id bigserial primary key,
          ticket_id text not null unique,
          created_at timestamptz not null default now(),
          name text not null,
          email text not null,
          phone text not null,
          topic text not null,
          message text not null,
          status text not null default 'New' check (status in ('New', 'Replied', 'Closed'))
        )
      `;

      await sql`
        create table if not exists payment_proofs (
          id bigserial primary key,
          created_at timestamptz not null default now(),
          booking_ref text not null unique references bookings (ref) on delete cascade,
          file_name text not null,
          mime_type text not null,
          size_bytes integer not null,
          file_base64 text not null
        )
      `;

      await sql`create index if not exists idx_bookings_created_at on bookings (created_at desc)`;
      await sql`create index if not exists idx_bookings_status on bookings (status)`;
      await sql`create index if not exists idx_bookings_checkout_req on bookings (checkout_request_id) where checkout_request_id <> ''`;
      await sql`create index if not exists idx_bookings_event_date on bookings (event_date)`;
      await sql`create index if not exists idx_payment_events_booking_ref on payment_events (booking_ref)`;
      await sql`create index if not exists idx_inquiries_created_at on inquiries (created_at desc)`;

      await sql`create sequence if not exists order_ref_seq start with 1 increment by 1`;

      await sql`
        create table if not exists food_orders (
          id bigserial primary key,
          ref text not null unique,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now(),
          customer_name text not null,
          phone text not null,
          email text not null default '',
          fulfillment_type text not null check (fulfillment_type in ('delivery', 'pickup')),
          delivery_zone text not null default '',
          delivery_address text not null default '',
          delivery_notes text not null default '',
          items jsonb not null default '[]'::jsonb,
          subtotal integer not null check (subtotal >= 0),
          delivery_fee integer not null default 0 check (delivery_fee >= 0),
          total_amount integer not null check (total_amount >= 0),
          payment_method text not null default 'Pay on Delivery',
          payment_status text not null default 'Pending Verification',
          transaction_ref text not null default '',
          checkout_request_id text not null default '',
          order_status text not null default 'Received'
        )
      `;

      await sql`create index if not exists idx_food_orders_created_at on food_orders (created_at desc)`;
      await sql`create index if not exists idx_food_orders_status on food_orders (order_status)`;
      await sql`create index if not exists idx_food_orders_checkout_req on food_orders (checkout_request_id) where checkout_request_id <> ''`;

      await sql`
        create table if not exists site_catalog (
          key text primary key,
          data jsonb not null,
          updated_at timestamptz not null default now(),
          updated_by text not null default ''
        )
      `;

      await sql`
        create table if not exists media_assets (
          id text primary key,
          created_at timestamptz not null default now(),
          file_name text not null,
          mime_type text not null,
          size_bytes integer not null,
          data_base64 text not null
        )
      `;

      await sql`
        create table if not exists schema_migrations (
          id text primary key,
          applied_at timestamptz not null default now()
        )
      `;

      await sql`
        create table if not exists rate_limits (
          key text primary key,
          hits jsonb not null default '[]'::jsonb,
          updated_at timestamptz not null default now()
        )
      `;

      await sql`
        insert into schema_migrations (id)
        values
          ('001_core_bookings_and_inquiries'),
          ('002_food_orders_and_cms_catalog'),
          ('003_indexes_and_rate_limits')
        on conflict (id) do nothing
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
  return sql;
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
    guests: Number(row.guests) || 1,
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
  const sql = await getReadySql();
  const rows = await sql`select nextval('booking_ref_seq') as seq_num`;
  const seq = Number(rows[0]?.seq_num) || 1;
  const nairobiYear = new Date(Date.now() + 3 * 3600 * 1000).getUTCFullYear();
  return `DSC-${nairobiYear}-${String(seq).padStart(4, '0')}`;
}

export async function insertBooking(record) {
  const sql = await getReadySql();
  const rows = await sql`
    insert into bookings (
      ref, client_name, email, phone, services, extras, event_occasion,
      event_date, event_time, venue, guests, dietary, special_requests,
      total_amount, payment_plan, amount_paid, remaining_balance,
      payment_method, transaction_ref, status
    ) values (
      ${record.ref},
      ${record.client_name},
      ${record.email},
      ${record.phone},
      ${JSON.stringify(record.services || [])}::jsonb,
      ${JSON.stringify(record.extras || [])}::jsonb,
      ${record.event_occasion || ''},
      ${record.event_date},
      ${record.event_time},
      ${record.venue},
      ${record.guests},
      ${JSON.stringify(record.dietary || [])}::jsonb,
      ${record.special_requests || ''},
      ${record.total_amount},
      ${record.payment_plan},
      ${record.amount_paid || 0},
      ${record.remaining_balance || 0},
      ${record.payment_method || 'Awaiting Payment'},
      ${record.transaction_ref || ''},
      ${record.status || 'Awaiting Payment'}
    )
    returning *
  `;
  return rowToBooking(rows[0]);
}

export async function getBookingByRef(ref) {
  const sql = await getReadySql();
  const rows = await sql`select * from bookings where ref = ${String(ref || '').trim()} limit 1`;
  return rows[0] ? rowToBooking(rows[0]) : null;
}

export async function getBookingByCheckoutRequestId(checkoutRequestId) {
  const sql = await getReadySql();
  const rows = await sql`
    select * from bookings
    where checkout_request_id = ${String(checkoutRequestId || '').trim()}
    limit 1
  `;
  return rows[0] ? rowToBooking(rows[0]) : null;
}

export async function updateBookingByRef(ref, patch) {
  const sql = await getReadySql();
  const existingRows = await sql`
    select * from bookings where ref = ${String(ref || '').trim()} limit 1
  `;
  if (!existingRows[0]) return null;
  const cur = existingRows[0];

  const rows = await sql`
    update bookings
    set
      updated_at = now(),
      payment_plan = ${patch.payment_plan ?? cur.payment_plan},
      amount_paid = ${patch.amount_paid ?? cur.amount_paid},
      remaining_balance = ${patch.remaining_balance ?? cur.remaining_balance},
      payment_method = ${patch.payment_method ?? cur.payment_method},
      transaction_ref = ${patch.transaction_ref ?? cur.transaction_ref},
      checkout_request_id = ${patch.checkout_request_id ?? cur.checkout_request_id},
      paypal_order_id = ${patch.paypal_order_id ?? cur.paypal_order_id},
      proof_file_name = ${patch.proof_file_name ?? cur.proof_file_name},
      proof_storage_path = ${patch.proof_storage_path ?? cur.proof_storage_path},
      status = ${patch.status ?? cur.status}
    where ref = ${cur.ref}
    returning *
  `;
  return rows[0] ? rowToBooking(rows[0]) : null;
}

export async function listAllBookings(limit = 250) {
  const sql = await getReadySql();
  const safeLimit = Math.min(500, Math.max(1, Number(limit) || 200));
  const rows = await sql`select * from bookings order by created_at desc limit ${safeLimit}`;
  return rows.map(rowToBooking);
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
    const sql = await getReadySql();
    await sql`
      insert into payment_events (
        booking_ref, channel, event_type, external_ref, amount_kes, status, raw_payload
      ) values (
        ${bookingRef},
        ${channel},
        ${eventType},
        ${externalRef},
        ${Math.round(Number(amountKes) || 0)},
        ${status},
        ${JSON.stringify(rawPayload || {})}::jsonb
      )
    `;
  } catch {
    // Non-blocking audit log error should not abort a verified payment update
  }
}

export async function insertInquiry(record) {
  const sql = await getReadySql();
  const rows = await sql`
    insert into inquiries (ticket_id, name, email, phone, topic, message, status)
    values (
      ${record.ticket_id},
      ${record.name},
      ${record.email},
      ${record.phone},
      ${record.topic},
      ${record.message},
      ${record.status || 'New'}
    )
    returning *
  `;
  return rows[0];
}

export async function listAllInquiries(limit = 200) {
  const sql = await getReadySql();
  const safeLimit = Math.min(500, Math.max(1, Number(limit) || 200));
  return sql`select * from inquiries order by created_at desc limit ${safeLimit}`;
}

export async function updateInquiryStatus(ticketId, status) {
  const sql = await getReadySql();
  const rows = await sql`
    update inquiries
    set status = ${status}
    where ticket_id = ${String(ticketId || '').trim()}
    returning *
  `;
  return rows[0] || null;
}

export async function uploadPaymentProof({ bookingRef, fileName, mimeType, buffer }) {
  const sql = await getReadySql();
  const safeName = String(fileName || 'proof')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
  const fileBase64 = buffer.toString('base64');

  await sql`
    insert into payment_proofs (booking_ref, file_name, mime_type, size_bytes, file_base64)
    values (${bookingRef}, ${safeName}, ${mimeType}, ${buffer.length}, ${fileBase64})
    on conflict (booking_ref)
    do update set
      file_name = excluded.file_name,
      mime_type = excluded.mime_type,
      size_bytes = excluded.size_bytes,
      file_base64 = excluded.file_base64,
      created_at = now()
  `;

  return { storagePath: `db://payment_proofs/${bookingRef}`, safeName };
}

export async function getPaymentProofByRef(bookingRef) {
  const sql = await getReadySql();
  const rows = await sql`
    select booking_ref, file_name, mime_type, size_bytes, file_base64
    from payment_proofs
    where booking_ref = ${String(bookingRef || '').trim()}
    limit 1
  `;
  return rows[0] || null;
}

export function rowToFoodOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    ref: row.ref,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email || '',
    fulfillmentType: row.fulfillment_type,
    deliveryZone: row.delivery_zone || '',
    deliveryAddress: row.delivery_address || '',
    deliveryNotes: row.delivery_notes || '',
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal) || 0,
    deliveryFee: Number(row.delivery_fee) || 0,
    totalAmount: Number(row.total_amount) || 0,
    paymentMethod: row.payment_method || '',
    paymentStatus: row.payment_status || '',
    transactionRef: row.transaction_ref || '',
    checkoutRequestId: row.checkout_request_id || '',
    orderStatus: row.order_status || 'Received',
  };
}

export async function generateServerOrderRef() {
  const sql = await getReadySql();
  const rows = await sql`select nextval('order_ref_seq') as seq_num`;
  const seq = Number(rows[0]?.seq_num) || 1;
  const nairobiYear = new Date(Date.now() + 3 * 3600 * 1000).getUTCFullYear();
  return `DSO-${nairobiYear}-${String(seq).padStart(4, '0')}`;
}

export async function insertFoodOrder(record) {
  const sql = await getReadySql();
  const rows = await sql`
    insert into food_orders (
      ref, customer_name, phone, email, fulfillment_type, delivery_zone,
      delivery_address, delivery_notes, items, subtotal, delivery_fee,
      total_amount, payment_method, payment_status, transaction_ref,
      checkout_request_id, order_status
    ) values (
      ${record.ref},
      ${record.customer_name},
      ${record.phone},
      ${record.email || ''},
      ${record.fulfillment_type},
      ${record.delivery_zone || ''},
      ${record.delivery_address || ''},
      ${record.delivery_notes || ''},
      ${JSON.stringify(record.items || [])}::jsonb,
      ${record.subtotal},
      ${record.delivery_fee || 0},
      ${record.total_amount},
      ${record.payment_method},
      ${record.payment_status},
      ${record.transaction_ref || ''},
      ${record.checkout_request_id || ''},
      ${record.order_status || 'Received'}
    )
    returning *
  `;
  return rowToFoodOrder(rows[0]);
}

export async function getFoodOrderByRef(ref) {
  const sql = await getReadySql();
  const rows = await sql`
    select * from food_orders
    where ref = ${String(ref || '').trim()}
    limit 1
  `;
  return rows[0] ? rowToFoodOrder(rows[0]) : null;
}

export async function getFoodOrderByCheckoutRequestId(checkoutRequestId) {
  const cleanId = String(checkoutRequestId || '').trim();
  if (!cleanId) return null;
  const sql = await getReadySql();
  const rows = await sql`
    select * from food_orders
    where checkout_request_id = ${cleanId}
    limit 1
  `;
  return rows[0] ? rowToFoodOrder(rows[0]) : null;
}

export async function hasPaymentEventByExternalRef(bookingRef, externalRef) {
  const cleanRef = String(bookingRef || '').trim();
  const cleanExt = String(externalRef || '').trim();
  if (!cleanRef || !cleanExt) return false;
  const sql = await getReadySql();
  const rows = await sql`
    select id from payment_events
    where booking_ref = ${cleanRef}
      and external_ref = ${cleanExt}
      and event_type = 'stk_callback_confirmed'
    limit 1
  `;
  return Boolean(rows[0]);
}

export async function pingDatabase() {
  if (!hasDatabaseConfig()) return false;
  try {
    const sql = getSqlClient();
    await sql`select 1 as ok`;
    return true;
  } catch {
    return false;
  }
}

export async function checkDbRateLimit(key, limit, windowMs) {
  const sql = await getReadySql();
  const now = Date.now();
  const windowStart = now - windowMs;

  const rows = await sql`
    select hits from rate_limits
    where key = ${key}
    limit 1
  `;
  const prevHits = Array.isArray(rows[0]?.hits) ? rows[0].hits : [];
  const activeHits = prevHits.filter((ts) => Number(ts) > windowStart);

  if (activeHits.length >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((Number(activeHits[0]) + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  activeHits.push(now);
  await sql`
    insert into rate_limits (key, hits, updated_at)
    values (${key}, ${JSON.stringify(activeHits)}::jsonb, now())
    on conflict (key)
    do update set
      hits = excluded.hits,
      updated_at = now()
  `;

  // Periodic lightweight pruning of stale keys (> 1 hour old)
  if (Math.random() < 0.05) {
    sql`delete from rate_limits where updated_at < now() - interval '1 hour'`.catch(() => {});
  }

  return { allowed: true, retryAfterSec: 0 };
}

export async function updateFoodOrderByRef(ref, patch) {
  const sql = await getReadySql();
  const existingRows = await sql`
    select * from food_orders
    where ref = ${String(ref || '').trim()}
    limit 1
  `;
  if (!existingRows[0]) return null;
  const cur = existingRows[0];

  const rows = await sql`
    update food_orders
    set
      updated_at = now(),
      payment_method = ${patch.payment_method ?? cur.payment_method},
      payment_status = ${patch.payment_status ?? cur.payment_status},
      transaction_ref = ${patch.transaction_ref ?? cur.transaction_ref},
      checkout_request_id = ${patch.checkout_request_id ?? cur.checkout_request_id},
      order_status = ${patch.order_status ?? cur.order_status}
    where ref = ${cur.ref}
    returning *
  `;
  return rows[0] ? rowToFoodOrder(rows[0]) : null;
}

export async function listAllFoodOrders(limit = 200) {
  const sql = await getReadySql();
  const safeLimit = Math.min(400, Math.max(1, Number(limit) || 200));
  const rows = await sql`select * from food_orders order by created_at desc limit ${safeLimit}`;
  return rows.map(rowToFoodOrder);
}

export async function getCatalogEntry(key) {
  const sql = await getReadySql();
  const rows = await sql`
    select key, data, updated_at, updated_by
    from site_catalog
    where key = ${String(key || '').trim()}
    limit 1
  `;
  return rows[0] || null;
}

export async function upsertCatalogEntry({ key, data, updatedBy = '' }) {
  const sql = await getReadySql();
  const rows = await sql`
    insert into site_catalog (key, data, updated_at, updated_by)
    values (${key}, ${JSON.stringify(data)}::jsonb, now(), ${updatedBy})
    on conflict (key)
    do update set
      data = excluded.data,
      updated_at = now(),
      updated_by = excluded.updated_by
    returning key, data, updated_at, updated_by
  `;
  return rows[0] || null;
}

export async function deleteCatalogEntry(key) {
  const sql = await getReadySql();
  await sql`delete from site_catalog where key = ${String(key || '').trim()}`;
}

export async function insertMediaAsset({ id, fileName, mimeType, buffer }) {
  const sql = await getReadySql();
  const safeName = String(fileName || 'upload.jpg')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
  const dataBase64 = buffer.toString('base64');

  await sql`
    insert into media_assets (id, file_name, mime_type, size_bytes, data_base64)
    values (${id}, ${safeName}, ${mimeType}, ${buffer.length}, ${dataBase64})
  `;
  return { id, fileName: safeName, mimeType, sizeBytes: buffer.length };
}

export async function getMediaAssetById(id) {
  const sql = await getReadySql();
  const rows = await sql`
    select id, file_name, mime_type, size_bytes, data_base64
    from media_assets
    where id = ${String(id || '').trim()}
    limit 1
  `;
  return rows[0] || null;
}

