-- ==============================================================================
-- GDG on Campus VCET — Supabase (PostgreSQL) Schema
-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New query)
-- ==============================================================================

-- 1. Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  starts_at text not null,
  ends_at text,
  timezone text default 'Asia/Kolkata',
  format text default 'in-person' check (format in ('in-person', 'online', 'hybrid')),
  location text,
  topics jsonb not null default '["general"]'::jsonb,
  summary text,
  image text,
  url text,
  registration_url text,
  cancelled boolean not null default false,
  price_note text,
  capacity integer not null default 120,
  is_registration_open boolean not null default true,
  require_approval boolean not null default false,
  registered_count integer not null default 0,
  workshop jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Registrations
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references public.events(slug) on delete cascade,
  reference_id text unique not null,
  full_name text not null,
  email text not null,
  phone text not null,
  college text not null default '',
  department text not null default '',
  year_of_study text not null default '',
  track text,
  experience_level text not null default '',
  portfolio_url text,
  notes text,
  status text not null default 'confirmed'
    check (status in ('pending', 'confirmed', 'waitlisted', 'declined', 'cancelled')),
  reviewed_at timestamptz,
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_days jsonb not null default '[]'::jsonb,
  check_ins jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (event_slug, email)
);

create index if not exists idx_registrations_event_slug on public.registrations(event_slug);
create index if not exists idx_registrations_status on public.registrations(event_slug, status);

-- 3. Confirmed Attendees (Workshop Roster)
create table if not exists public.confirmed_attendees (
  id uuid primary key default gen_random_uuid(),
  sr_no integer not null,
  event_slug text not null references public.events(slug) on delete cascade,
  registration_id text not null,
  full_name text not null,
  email text not null,
  phone text not null,
  college text not null default '',
  department text not null default '',
  year_of_study text not null default '',
  track text not null default '',
  experience_level text not null default '',
  portfolio_url text,
  confirmation_source text not null default '',
  registration_source text not null default '',
  confirmation_date text not null default '',
  notes text,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_days jsonb not null default '[]'::jsonb,
  check_ins jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (event_slug, registration_id)
);

create index if not exists idx_confirmed_attendees_slug on public.confirmed_attendees(event_slug);

-- 4. Event Feedback
create table if not exists public.event_feedback (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references public.events(slug) on delete cascade,
  attendee_key text not null,
  attendee_name text not null,
  attendee_email text not null,
  registration_id text not null,
  checked_in_days_count integer not null default 0,
  overall_rating integer not null check (overall_rating between 1 and 5),
  favorite_day_or_topic text not null,
  favorite_speaker text,
  highlight_takeaway text not null,
  improvement_suggestion text,
  would_recommend boolean not null default true,
  created_at timestamptz not null default now(),
  unique (event_slug, attendee_key)
);

-- 5. Email Logs
create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null,
  type text not null check (type in ('pass', 'announcement', 'speaker')),
  subject text not null,
  recipient_count integer not null default 0,
  recipients jsonb not null default '[]'::jsonb,
  status text not null check (status in ('sent', 'simulated', 'failed')),
  sender text,
  preview_text text,
  sent_at timestamptz not null default now()
);

-- 6. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  actor_role text not null check (actor_role in ('admin', 'core', 'volunteer', 'system')),
  actor_identifier text,
  ip_address text,
  user_agent text,
  event_slug text,
  details jsonb not null default '{}'::jsonb,
  timestamp timestamptz not null default now()
);

create index if not exists idx_audit_logs_timestamp on public.audit_logs(timestamp desc);

-- 7. Site Settings & Participant Portal Config
create table if not exists public.app_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- Storage Buckets (Run once, or create via Supabase Dashboard -> Storage)
-- ==============================================================================
insert into storage.buckets (id, name, public)
values
  ('event-media', 'event-media', true),
  ('speaker-photos', 'speaker-photos', true)
on conflict (id) do nothing;
