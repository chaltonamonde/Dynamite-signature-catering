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
create index if not exists idx_bookings_checkout_req on bookings (checkout_request_id) where checkout_request_id <> '';
create index if not exists idx_bookings_event_date on bookings (event_date);
create index if not exists idx_payment_events_booking_ref on payment_events (booking_ref);
create index if not exists idx_inquiries_created_at on inquiries (created_at desc);

create sequence if not exists order_ref_seq start with 1 increment by 1;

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
);

create index if not exists idx_food_orders_created_at on food_orders (created_at desc);
create index if not exists idx_food_orders_status on food_orders (order_status);
create index if not exists idx_food_orders_checkout_req on food_orders (checkout_request_id) where checkout_request_id <> '';

create table if not exists site_catalog (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text not null default ''
);

create table if not exists media_assets (
  id text primary key,
  created_at timestamptz not null default now(),
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null,
  data_base64 text not null
);

create table if not exists rate_limits (
  key text primary key,
  hits jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists schema_migrations (
  id text primary key,
  applied_at timestamptz not null default now()
);

insert into schema_migrations (id)
values
  ('001_core_bookings_and_inquiries'),
  ('002_food_orders_and_cms_catalog'),
  ('003_indexes_and_rate_limits')
on conflict (id) do nothing;

