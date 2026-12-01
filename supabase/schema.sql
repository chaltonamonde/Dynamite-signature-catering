
-- ============================================================================
-- DYNAMITE SIGNATURE CATERING — SUPABASE POSTGRESQL PRODUCTION SCHEMA
-- ============================================================================
-- Run this SQL once in Supabase Dashboard -> SQL Editor.
-- Also create a PRIVATE Storage bucket named `payment-proofs` in Supabase Storage.

create extension if not exists pgcrypto;

-- 1. Atomic sequential booking reference generator (e.g., DSC-2026-0001)
create sequence if not exists public.booking_ref_seq start with 1 increment by 1;

create or replace function public.next_booking_ref()
returns text
language plpgsql
security definer
as $$
declare
  seq_num bigint;
  yr text;
begin
  seq_num := nextval('public.booking_ref_seq');
  yr := to_char(now() at time zone 'Africa/Nairobi', 'YYYY');
  return 'DSC-' || yr || '-' || lpad(seq_num::text, 4, '0');
end;
$$;

-- 2. Bookings table (authoritative server-side records)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_name text not null,
  email text not null,
  phone text not null,
  services jsonb not null default '[]'::jsonb,
  extras jsonb not null default '[]'::jsonb,
  event_occasion text not null default '',
  event_date date not null,
  event_time text not null,
  venue text not null,
  guests integer not null check (guests >= 1 and guests <= 5000),
  dietary jsonb not null default '[]'::jsonb,
  special_requests text not null default '',
  total_amount integer not null check (total_amount >= 0),
  payment_plan text not null check (payment_plan in ('half', 'full', 'quote')),
  amount_paid integer not null default 0 check (amount_paid >= 0),
  remaining_balance integer not null default 0 check (remaining_balance >= 0),
  payment_method text not null default 'Pending Selection',
  transaction_ref text not null default '',
  checkout_request_id text not null default '',
  paypal_order_id text not null default '',
  proof_file_name text not null default '',
  proof_storage_path text not null default '',
  status text not null default 'Awaiting Payment' check (
    status in (
      'Awaiting Payment',
      'Paid',
      'Deposit Paid',
      'Pending Verification',
      'Quote Requested',
      'Payment Failed',
      'Cancelled'
    )
  )
);

create index if not exists idx_bookings_created_at on public.bookings (created_at desc);
create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_event_date on public.bookings (event_date);
create index if not exists idx_bookings_checkout_req on public.bookings (checkout_request_id)
  where checkout_request_id <> '';

-- 3. Payment audit log (every STK push, Daraja callback, Till code, PayPal order, bank upload)
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  booking_ref text not null references public.bookings (ref) on delete cascade,
  channel text not null,
  event_type text not null,
  external_ref text not null default '',
  amount_kes integer not null default 0,
  status text not null,
  raw_payload jsonb not null default '{}'::jsonb
);

create index if not exists idx_payment_events_ref on public.payment_events (booking_ref, created_at desc);

-- 4. Contact & general inquiries table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  ticket_id text not null unique,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  topic text not null,
  message text not null,
  status text not null default 'New' check (status in ('New', 'Replied', 'Closed'))
);

create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);

-- 5. Keep updated_at current automatically
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
before update on public.bookings
for each row execute function public.touch_updated_at();

-- 6. Strict Row Level Security (block all direct anon access; only server service_role accesses DB)
alter table public.bookings enable row level security;
alter table public.payment_events enable row level security;
alter table public.inquiries enable row level security;

revoke all on public.bookings from anon, authenticated;
revoke all on public.payment_events from anon, authenticated;
revoke all on public.inquiries from anon, authenticated;
revoke all on function public.next_booking_ref() from anon, authenticated;

