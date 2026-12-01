-- ============================================================================
-- DYNAMITE SIGNATURE CATERING — NEON POSTGRESQL SCHEMA (REFERENCE)
-- ============================================================================
-- Note: api/_lib/db.js automatically creates all tables and indexes on first
-- request once Neon Postgres is connected in Vercel Storage (DATABASE_URL).
-- You may also run this file manually in Neon SQL Editor if desired.

create sequence if not exists booking_ref_seq start with 1 increment by 1;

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
);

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
);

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
);

create table if not exists payment_proofs (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  booking_ref text not null unique references bookings (ref) on delete cascade,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null,
  file_base64 text not null
);

create index if not exists idx_bookings_created_at on bookings (created_at desc);
create index if not exists idx_bookings_status on bookings (status);
create index if not exists idx_inquiries_created_at on inquiries (created_at desc);

