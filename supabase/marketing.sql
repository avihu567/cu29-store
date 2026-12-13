-- CU29 — newsletter subscribers + abandoned checkouts.
-- Run once in Supabase → SQL Editor. Safe to re-run (IF NOT EXISTS everywhere).
--
-- Access model: Row Level Security is ON and there are NO policies for the
-- public roles, so the browser (anon / authenticated keys) can't read or write
-- these tables at all. Only the site's server routes touch them, with the
-- service-role key, which bypasses RLS by design.

create extension if not exists pgcrypto;

-- ───────────────────────── Newsletter subscribers ─────────────────────────
create table if not exists public.subscribers (
  id               uuid primary key default gen_random_uuid(),
  -- stored lower-cased by the server
  email            text not null unique check (email = lower(email) and position('@' in email) > 1),
  status           text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  source           text check (source in ('footer', 'popup', 'banner')),
  -- secret used in the unsubscribe link
  token            text not null unique default encode(gen_random_bytes(24), 'hex'),
  consent_at       timestamptz not null default now(),
  welcome_sent_at  timestamptz,
  unsubscribed_at  timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists subscribers_status_idx on public.subscribers (status, created_at desc);

alter table public.subscribers enable row level security;
revoke all on table public.subscribers from anon, authenticated;

-- ───────────────────────── Abandoned checkouts ─────────────────────────
create table if not exists public.abandoned_checkouts (
  id                uuid primary key default gen_random_uuid(),
  -- one draft per customer email (lower-cased by the server)
  email             text not null unique check (email = lower(email) and position('@' in email) > 1),
  full_name         text,
  phone             text,
  -- [{ slug, quantity, color?, size?, offer?, name, options[] }] — enough to rebuild the cart
  cart_items        jsonb not null default '[]'::jsonb,
  total_amount      numeric(10, 2) not null default 0,
  coupon            text,
  status            text not null default 'abandoned' check (status in ('abandoned', 'recovered', 'opted_out')),
  reminder_sent     boolean not null default false,
  reminder_sent_at  timestamptz,
  -- secret used in the reminder's restore + unsubscribe links
  token             text not null unique default encode(gen_random_bytes(24), 'hex'),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- the hourly reminder job: abandoned, not yet reminded, oldest first
create index if not exists abandoned_checkouts_due_idx
  on public.abandoned_checkouts (updated_at)
  where status = 'abandoned' and reminder_sent = false;

alter table public.abandoned_checkouts enable row level security;
revoke all on table public.abandoned_checkouts from anon, authenticated;
