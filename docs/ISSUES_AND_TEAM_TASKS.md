# GitHub Issues & Team Task Breakdown (`GDG_main`)

Use this document to create GitHub Issues and assign them across our **3–4 Leads** and **7–8 Juniors**.
Every task is scoped to 1 PR targeting `dev`, with a Lead acting as reviewer.

> **Before starting any task:** Read [`CONTRIBUTING.md`](../CONTRIBUTING.md) and [`docs/DB_MIGRATION_PLAN.md`](./DB_MIGRATION_PLAN.md).

---

## Team 1: Database & Storage Migration (Lead + 3 Juniors)

**Lead:** *(You)* — Owns schema, Supabase client, `events` reference repository, migration script, and final cutover.
**Learning Goal for Juniors:** Understand PostgreSQL tables/constraints, the Repository Pattern, mapping `snake_case` SQL rows to TypeScript types, and writing isolated unit tests with mocked clients.

### Issue #1 `[DB]` Provision Supabase, Client & Reference `events` Repository (Team Walkthrough)
- **Labels:** `database`, `lead-only`
- **Status:** `supabase/schema.sql` ready
- **Tasks:**
  - Create Supabase project and run `supabase/schema.sql` in SQL Editor together so the team sees tables, foreign keys, and constraints.
  - Build `src/lib/db/client.ts` and `src/lib/db/repositories/events.ts` + `events.test.ts` together as the live reference pattern.
  - Write and run `scripts/migrate-firebase-to-supabase.ts` against staging Supabase and verify row counts.

### Issue #2 `[DB]` Implement `feedback` & `audit-logs` Repositories
- **Labels:** `database`, `junior-task`
- **Reference Template:** `src/lib/db/repositories/events.ts` & `events.test.ts`
- **Files to Create:**
  - `src/lib/db/repositories/feedback.ts`
  - `src/lib/db/repositories/audit-logs.ts`
  - `src/lib/db/repositories/feedback.test.ts`
  - `src/lib/db/repositories/audit-logs.test.ts`
- **Acceptance Criteria:**
  - Matches `FeedbackRecord` and `AuditLogEntry` in `src/types/index.ts`.
  - Enforces unique `(event_slug, attendee_key)` on feedback and handles duplicate errors cleanly.
  - `audit-logs` queries sort by `timestamp DESC` with a configurable `limit`.
  - Unit tests cover happy path + DB error handling; `npm test`, `npm run lint`, and `npx tsc --noEmit` pass.

### Issue #3 `[DB]` Implement `registrations` & `confirmed-attendees` Repositories
- **Labels:** `database`, `junior-task`
- **Reference Template:** `src/lib/db/repositories/events.ts` & `events.test.ts`
- **Files to Create:**
  - `src/lib/db/repositories/registrations.ts`
  - `src/lib/db/repositories/confirmed-attendees.ts`
  - `src/lib/db/repositories/registrations.test.ts`
  - `src/lib/db/repositories/confirmed-attendees.test.ts`
- **Acceptance Criteria:**
  - Matches `RegistrationRecord` and `ConfirmedAttendeeRecord` in `src/types/index.ts`.
  - Supports pagination (`page`, `pageSize`), filtering (`status`, `track`, `checkedIn`, `search`), and check-in day updates (`checked_in_days`, `check_ins`).
  - Handles duplicate `(event_slug, email)` constraint error (`23505`) by returning `DUPLICATE_EMAIL`.
  - Unit tests cover pagination, filtering, duplicate email, and check-in state.

### Issue #4 `[DB]` Implement `config` & `email-logs` Repositories + Storage Image Config
- **Labels:** `database`, `junior-task`
- **Files to Create / Update:**
  - `src/lib/db/repositories/config.ts` (`site_settings` & `participant_portal` in `app_config` table)
  - `src/lib/db/repositories/email-logs.ts`
  - `src/lib/db/repositories/config.test.ts`
  - `next.config.ts` (add `*.supabase.co` to `images.remotePatterns`)
- **Acceptance Criteria:**
  - `getSiteSettings()` / `updateSiteSettings()` and `getParticipantPortalConfig()` / `updateParticipantPortalConfig()` match `ChapterSettings` and `ParticipantPortalConfig`.
  - `next.config.ts` allows Supabase Storage URLs for `next/image`.
  - Unit tests pass and `npm run build` succeeds.

### Issue #5 `[DB]` Wire Repositories into `src/lib/db/index.ts` & Remove Firebase/SQLite
- **Labels:** `database`, `lead-only`
- **Acceptance Criteria:**
  - `src/lib/db/index.ts` re-exports from `src/lib/db/repositories/*`.
  - Remove Firestore-specific imports from API routes (e.g. `src/app/api/events/[slug]/confirmed-attendees/route.ts`).
  - Remove `node:sqlite` fallback, `src/lib/db/firestore.ts`, `src/lib/firebase/*`, and `firebase-admin`.
  - Full E2E verification checklist in `docs/DB_MIGRATION_PLAN.md` passes on Vercel Preview.

---

## Team 2: Auth, Security & API Hardening (Lead + 1–2 Juniors)

### Issue #6 `[Security]` Unify & Harden Admin, Check-in & Participant Portal Auth
- **Labels:** `security`, `lead-only`
- **Files:** `src/lib/auth.ts`, `src/lib/participant-portal-auth.ts`, `src/app/api/admin/login/route.ts`, `src/app/api/checkin-portal/login/route.ts`, `src/app/api/zero-to-hero/auth/login/route.ts`
- **Acceptance Criteria:**
  - Remove Firebase Auth client-token dependency once Firebase is retired (or replace with Supabase Auth / env-configured RBAC).
  - Ensure all 3 login routes share consistent cookie flags (`HttpOnly`, `SameSite=Lax`, `Secure` in prod) and audit logging.

### Issue #7 `[API]` Standardize API Error Responses & Input Validation
- **Labels:** `api`, `junior-task`
- **Files:** `src/app/api/events/[slug]/**/route.ts`, `src/lib/registration-validation.ts`
- **Acceptance Criteria:**
  - Every API route returns consistent `{ error, message }` JSON shapes on 400/401/403/404/500.
  - Malformed JSON request bodies return `400` instead of `500`.
  - Add unit tests for validation edge cases.

---

## Team 3: Admin Console Cleanup & Refactor (Lead + 2 Juniors)

### Issue #8 `[Admin]` Remove Dead Code in `registrations-table.tsx`
- **Labels:** `refactor`, `good-first-issue`, `junior-task`
- **File:** `src/components/admin/registrations-table.tsx`
- **Acceptance Criteria:**
  - Remove all 13 unused handlers/variables flagged by `npm run lint` (`handleEmailPass`, `handleToggleCheckIn`, `handleRevokeCheckIn`, `openEditModal`, `handleReviewDecision`, `handleCancelOrDelete`, `Link`, etc.).
  - Zero ESLint warnings in `registrations-table.tsx`.
  - Verify registrations table UI still renders and filters properly in `npm run dev`.

### Issue #9 `[Admin]` Split `email-hub.tsx` (2,325 lines) into Subcomponents
- **Labels:** `refactor`, `junior-task`
- **File:** `src/components/admin/email-hub.tsx`
- **Acceptance Criteria:**
  - Extract composer form, recipient selector, template preview, and email logs table into `src/components/admin/email-hub/` subcomponents.
  - Each file stays under ~350 lines with no behavior regressions.

### Issue #10 `[Admin]` Clean Up Remaining ESLint Warnings in Admin & Tests
- **Labels:** `refactor`, `good-first-issue`, `junior-task`
- **Files:** `src/components/admin/admin-header.tsx`, `src/components/admin/check-in-terminal.tsx`, `src/components/workshop/event-details-view.tsx`, `src/lib/*.test.ts`
- **Acceptance Criteria:**
  - `npm run lint` reports **0 errors and 0 warnings** across the entire repo.

---

## Team 4: Public Pages, UX & Techfest Demo Readiness (Lead + 1–2 Juniors)

### Issue #11 `[UI]` Mobile Responsiveness & Loading/Error States Audit
- **Labels:** `ui`, `good-first-issue`, `junior-task`
- **Files:** `src/app/events/`, `src/app/speakers/`, `src/app/team/`, `src/app/about/`, `src/app/join/`, `src/app/feedback/`
- **Acceptance Criteria:**
  - Test every public page at 375px (mobile) and 1280px (desktop); fix any overflow, clipped text, or broken nav states.
  - Ensure every data-fetching view has a clean loading skeleton and fallback empty/error state.

### Issue #12 `[CMS/Demo]` Replace Hardcoded Content Fallbacks with DB-Driven CMS
- **Labels:** `cms`, `techfest-ready`, `lead-only`
- **Files:** `src/content/events.ts`, `src/content/speakers/data.ts`, `src/content/team.ts`, `src/content/confirmed-attendees-fallback.ts`
- **Acceptance Criteria:**
  - Public pages read from DB (`app_config` / `events`) first and only use minimal typed defaults if DB is empty during initial setup.

---

## Team 5: Event-Agnostic Admin & Self-Serve Publishing

**Goal:** Remove all `dev-to-cloud` / `devcraft-2025` / `zero-to-hero` bias so **any** future event (workshop, hackathon, speaker session, Techfest demo) can be created, configured, published, and managed 100% from the Admin Panel with zero code changes.

### Issue #13 `[CMS]` Make Admin Console & Public Navigation Event-Agnostic
- **Labels:** `cms`, `refactor`, `lead-only`
- **Files:** `src/app/admin/console/page.tsx`, `src/components/admin/admin-header.tsx`, `src/components/admin/chapter-events-directory.tsx`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/app/feedback/page.tsx`, `src/app/checkin/page.tsx`
- **Acceptance Criteria:**
  - Remove hardcoded `dev-to-cloud` / `devcraft-2025` / `zero-to-hero` defaults and hardcoded dates (`2026-11-01`, `2026-11-19`) across admin and public pages.
  - Admin Console Overview shows chapter-wide metrics across **all** events and lets admins pick any event (or create a new one) to manage registrations, check-in, email, feedback, and analytics.
  - Public header/footer, `/checkin`, and `/feedback` dynamically resolve the currently active/featured event(s) from the DB (or let attendees pick an open event) instead of hardcoding one slug.

### Issue #14 `[Admin]` Self-Serve Event Builder & Live Publish Toggle
- **Labels:** `cms`, `ui`, `techfest-ready`, `junior-task`
- **Files:** `src/components/admin/event-edit-form.tsx`, `src/components/admin/workshop-cms-editor.tsx`, `src/app/admin/console/events/`, `src/types/index.ts`
- **Acceptance Criteria:**
  - Add `status` (`draft` | `published` | `archived`) and `isFeatured` flags to `ChapterEvent` so admins can draft an event in the panel and toggle it **Live** in one click without a code deploy.
  - Generalize event creation/editing so admins can configure: event type (workshop / hackathon / talk / techfest), registration form fields/tracks, multi-day or single-day check-in, agenda, and speakers directly from the Admin Panel.
  - Draft events are hidden from public `/events` and registration routes until published.

### Issue #15 `[DB/API]` Generalize Reference IDs, Email Templates & Participant Portal per Event
- **Labels:** `api`, `refactor`, `junior-task`
- **Files:** `src/lib/db/index.ts`, `src/lib/email.ts`, `src/lib/participant-portal-config.ts`, `src/components/admin/participant-portal-admin-panel.tsx`
- **Acceptance Criteria:**
  - Remove `dev-to-cloud` / `devcraft-2025` special-casing in `buildEventReferenceId` and email templates; derive pass reference prefixes and branding dynamically from each event's `slug` / `title`.
  - Scope Participant Portal / handbook configuration by `eventSlug` (or make it optional per event) instead of assuming a single global `zero-to-hero` event.
