# Project & Codebase Lookup Index (`GDG_main`)

Quick reference for Leads and Contributors to find any doc, module, API route, or script in seconds.

---

## 1. Active Documentation
| File | Purpose |
| :--- | :--- |
| [`README.md`](../README.md) | Project overview, local setup, and scripts |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md) | Branching (`main`/`dev`), AI-agent rules, and PR checklist |
| [`docs/DB_MIGRATION_PLAN.md`](./DB_MIGRATION_PLAN.md) | Firebase + SQLite → Supabase migration plan & schema design |
| [`docs/ISSUES_AND_TEAM_TASKS.md`](./ISSUES_AND_TEAM_TASKS.md) | All 15 scoped GitHub issues grouped by team |
| [`supabase/schema.sql`](../supabase/schema.sql) | Target PostgreSQL tables, constraints, and Storage buckets |
| [`docs/archive/`](./archive) | Historical audit, design brief, and initial implementation docs |

---

## 2. Core Source Code Map (`src/`)

### Shared Types & Config
- **Types (Source of Truth):** [`src/types/index.ts`](../src/types/index.ts)
- **Next.js Config (Image domains, Turbopack):** [`next.config.ts`](../next.config.ts)
- **Middleware / Proxy:** [`src/proxy.ts`](../src/proxy.ts)

### Database & Caching (`src/lib/db/`)
- **DB Entry Point (Barrel):** [`src/lib/db/index.ts`](../src/lib/db/index.ts)
- **Legacy Firestore Adapter (to be retired):** [`src/lib/db/firestore.ts`](../src/lib/db/firestore.ts)
- **Cache & Tag Revalidation:** [`src/lib/db/cache.ts`](../src/lib/db/cache.ts), [`src/lib/db/cached.ts`](../src/lib/db/cached.ts)
- **Target Supabase Repositories (Phase 1–2):** `src/lib/db/client.ts` & `src/lib/db/repositories/*`

### Auth, Email, Validation & Utilities (`src/lib/`)
- **Admin & Check-in Auth:** [`src/lib/auth.ts`](../src/lib/auth.ts)
- **Participant Portal Auth & Config:** [`src/lib/participant-portal-auth.ts`](../src/lib/participant-portal-auth.ts), [`src/lib/participant-portal-config.ts`](../src/lib/participant-portal-config.ts)
- **Email Dispatch & Templates:** [`src/lib/email.ts`](../src/lib/email.ts)
- **Validation & Rate Limiting:** [`src/lib/registration-validation.ts`](../src/lib/registration-validation.ts), [`src/lib/rate-limit.ts`](../src/lib/rate-limit.ts)
- **PDF Generators:** [`src/lib/pass-pdf.ts`](../src/lib/pass-pdf.ts), [`src/lib/schedule-pdf.ts`](../src/lib/schedule-pdf.ts)

### App Router Pages (`src/app/`)
- **Public Pages:** `/` (`page.tsx`), `/about`, `/events`, `/events/[slug]`, `/speakers`, `/team`, `/join`, `/checkin`, `/feedback`, `/challenge`
- **Admin Console:** `/admin` and `/admin/console` (overview, events, registrations, confirmed-attendees, check-in, email, feedback, analytics, audit)
- **Zero to Hero Portal:** `/zero-to-hero` and `/zero-to-hero/participants`

### API Routes (`src/app/api/`)
- **Admin:** `src/app/api/admin/` (`login`, `logout`, `session`, `events`, `site-settings`, `audit-logs`, `participant-portal`)
- **Events:** `src/app/api/events/[slug]/` (`register`, `registrations`, `confirmed-attendees`, `check-in`, `email`, `feedback`, `stats`)
- **Check-in Portal:** `src/app/api/checkin-portal/` (`login`, `logout`, `status`)
- **Participant Portal:** `src/app/api/zero-to-hero/auth/` (`login`, `logout`, `status`)

### UI Components (`src/components/`)
- **Admin UI:** `src/components/admin/` (`admin-header.tsx`, `chapter-events-directory.tsx`, `registrations-table.tsx`, `confirmed-attendees-table.tsx`, `email-hub.tsx`, `analytics-view.tsx`, `check-in-terminal.tsx`, `workshop-cms-editor.tsx`, `event-edit-form.tsx`, `site-settings-editor.tsx`)
- **Event / Workshop Views:** `src/components/workshop/`
- **Shared UI Primitives:** `src/components/ui/`

---

## 3. Data & Scripts
- **Firebase Snapshot:** [`firebase-data-export.json`](../firebase-data-export.json) & [`FIREBASE_DATA_EXPORT.md`](../FIREBASE_DATA_EXPORT.md)
- **Export Script:** [`scripts/export_all_data.js`](../scripts/export_all_data.js)
- **Unit Tests:** `src/lib/**/*.test.ts` (run with `npm test`)
