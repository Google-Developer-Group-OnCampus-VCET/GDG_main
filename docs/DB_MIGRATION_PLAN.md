# Database & Storage Migration Plan (Firebase + SQLite → Supabase)

> **Goal:** Replace the dual-engine Cloud Firestore + `node:sqlite` layer ([`src/lib/db/index.ts`](../src/lib/db/index.ts) and [`src/lib/db/firestore.ts`](../src/lib/db/firestore.ts)) with **Supabase (PostgreSQL + Storage)**, eliminate serverless `/tmp` split-brain crashes, and split the 6,000+ line DB monolith into clean, testable domain repositories.

---

## 1. Resources Required

### Accounts & Services (Free Tier)
| Resource | Purpose | Free Tier Limits |
| :--- | :--- | :--- |
| **Supabase** | Primary PostgreSQL DB + File Storage | 500 MB DB, 1 GB Storage, 5 GB egress, 50k MAUs |
| **GitHub** | Repo, Issues, PR Reviews, Actions CI | 2,000 CI mins/month (public repos: unlimited) |
| **Vercel** (or current host) | Preview deployments per PR + Production | Automatic PR previews |
| **Resend** (existing) | Transactional emails (passes, announcements) | 3,000 emails/month |

### Packages to Install (Phase 2)
- `@supabase/supabase-js` (runtime client)
- `tsx` (devDependency, for running TypeScript seed/migration scripts cleanly)

### Environment Variables (`.env.local` & Hosting)
```bash
# Public (safe for client if needed, e.g. Storage public URLs)
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-key>"

# Server-only (NEVER expose to client or commit to git)
SUPABASE_SERVICE_ROLE_KEY="<service-role-key>"
```

> **Note on Supabase Free Tier Pausing:** Free projects pause after 7 days of zero traffic. Once deployed, configure a lightweight weekly health-check ping (e.g., GitHub Action cron or UptimeRobot hitting `/api/events/dev-to-cloud/stats`).

### Learning Resources for Juniors
Before touching code (even when using AI coding agents), every junior on the DB team should read:
1. **PostgreSQL Basics (30 min):** Tables, Primary Keys, Foreign Keys, `UNIQUE` constraints, and `JSONB` columns.
2. **Supabase JS Client (`supabase-js`):** `.from('table').select()`, `.insert()`, `.update()`, `.delete()`, and `.eq()` / `.ilike()`.
3. **Repository Pattern:** Why API routes should call `eventsRepo.getBySlug(slug)` instead of raw DB queries—so the backend can be tested and swapped without touching routes or UI.
4. **Row Level Security (RLS):** Why server-side Next.js API routes use `SUPABASE_SERVICE_ROLE_KEY` (bypassing RLS safely on the server) while public/anon keys stay locked down.

---

## 2. Target PostgreSQL Schema (`supabase/schema.sql`)

This schema maps 1:1 to [`src/types/index.ts`](../src/types/index.ts) so **zero existing UI or API contracts break**.

```sql
-- 1. Events
create table if not exists events (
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
  workshop jsonb, -- Stores WorkshopDetails (agenda, speakers, sponsors, pillars, etc.)
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Registrations
create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references events(slug) on delete cascade,
  reference_id text unique not null, -- e.g. "GDG-VCET-2026-0842"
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

create index if not exists idx_registrations_event_slug on registrations(event_slug);
create index if not exists idx_registrations_status on registrations(event_slug, status);

-- 3. Confirmed Attendees (Workshop Roster)
create table if not exists confirmed_attendees (
  id uuid primary key default gen_random_uuid(),
  sr_no integer not null,
  event_slug text not null references events(slug) on delete cascade,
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

create index if not exists idx_confirmed_attendees_slug on confirmed_attendees(event_slug);

-- 4. Event Feedback
create table if not exists event_feedback (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references events(slug) on delete cascade,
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
create table if not exists email_logs (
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
create table if not exists audit_logs (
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

create index if not exists idx_audit_logs_timestamp on audit_logs(timestamp desc);

-- 7. Site Settings & Participant Portal Config (Key-Value JSONB docs)
create table if not exists app_config (
  key text primary key, -- e.g. 'chapter_settings', 'participant_portal'
  value jsonb not null,
  updated_at timestamptz not null default now()
);
```

### Storage Buckets (Supabase Storage)
Create two public-read, server-write buckets:
- `event-media`: Event banners, thumbnails, sponsor logos.
- `speaker-photos`: Speaker profile images.

Update [`next.config.ts`](../next.config.ts) `images.remotePatterns` to allow `*.supabase.co`.

---

## 3. Target Repository Architecture

Instead of one 3,238-line `src/lib/db/index.ts`, split into clean, single-purpose modules:

```text
src/lib/db/
├── client.ts                  # Supabase server client (service role, singleton)
├── cache.ts                   # Existing Next.js tag revalidation helpers
├── repositories/
│   ├── events.ts              # Lead builds first as reference pattern
│   ├── registrations.ts       # Junior + Lead review
│   ├── confirmed-attendees.ts # Junior + Lead review
│   ├── feedback.ts            # Junior + Lead review
│   ├── email-logs.ts          # Junior + Lead review
│   ├── audit-logs.ts          # Junior + Lead review
│   └── config.ts              # site_settings + participant_portal
└── index.ts                   # Thin barrel re-exporting repo functions (keeps API routes working)
```

---

## 4. Phased Execution Plan (Zero Breakage)

### Phase 0: Pre-Migration Safety (Before Any DB Code)
- **Fix critical security hole in [`src/lib/auth.ts`](../src/lib/auth.ts):** Remove unconditional acceptance of hardcoded `DEFAULT_MASTER_PASSCODE` / `DEFAULT_CORE_PASSCODE` / `DEFAULT_VOLUNTEER_PASSCODE` in production.
- **Fix ESLint errors:** Fix `react-hooks/immutability` in [`src/components/admin/analytics-view.tsx`](../src/components/admin/analytics-view.tsx#L187-L195) and `scripts/export_all_data.js` so CI starts green.
- **Turn on CI + Branch Protection:** Merge `CONTRIBUTING.md`, PR template, and `.github/workflows/ci.yml` first.

### Phase 1: Reference Implementation (Lead)
1. Provision Supabase project, run `supabase/schema.sql`, and create Storage buckets.
2. Add `src/lib/db/client.ts` (Supabase server client).
3. Implement `src/lib/db/repositories/events.ts` + Vitest unit tests (`events.repo.test.ts`).
4. Write `scripts/migrate-firebase-to-supabase.ts` to import [`firebase-data-export.json`](../firebase-data-export.json) idempotently (`ON CONFLICT DO NOTHING / UPDATE`).

### Phase 2: Parallel Junior Tasks (Guided by Lead)
Each junior picks **one** domain repository, follows `events.ts` as the exact template, and writes unit tests:
- **Junior 1:** `feedback.ts` + `audit-logs.ts`
- **Junior 2:** `registrations.ts` + `confirmed-attendees.ts`
- **Junior 3:** `config.ts` (`site_settings` + `participant_portal`) + `email-logs.ts`

> **Rule:** Keep [`src/lib/db/index.ts`](../src/lib/db/index.ts) exporting the same function signatures during Phase 2 so no API route breaks while repositories are built one by one.

### Phase 3: Cutover & Cleanup (Lead + Team)
1. Run `scripts/migrate-firebase-to-supabase.ts` against staging Supabase and verify row counts match [`firebase-data-export.json`](../firebase-data-export.json).
2. Switch [`src/lib/db/index.ts`](../src/lib/db/index.ts) exports to the new Supabase repositories.
3. Remove Firestore-specific imports from API routes (e.g. [`src/app/api/events/[slug]/confirmed-attendees/route.ts`](../src/app/api/events/[slug]/confirmed-attendees/route.ts)).
4. Update `next.config.ts` `images.remotePatterns` for Supabase Storage.
5. Delete `src/lib/db/firestore.ts`, `src/lib/firebase/*`, `firebase-admin`, and `node:sqlite` fallback code once all 116+ tests and manual E2E flows pass.

---

## 5. Verification Checklist (Must Pass Before Merging Phase 3)
- [ ] `npx tsc --noEmit` passes with 0 errors
- [ ] `npm run lint` passes with 0 errors
- [ ] `npm test` passes all unit & repository tests
- [ ] `npm run build` succeeds cleanly
- [ ] Manual E2E check on Vercel Preview:
  - [ ] Public events list & `/events/[slug]` load from Supabase
  - [ ] New registration creates row + sends/logs email + enforces duplicate email constraint
  - [ ] Admin console login, attendee check-in, and CSV/JSON export work
  - [ ] Feedback submission & audit log recording work
