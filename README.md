# GDG on Campus VCET — Official Web Platform, Hello 

Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4) platform for **Google Developer Groups on Campus VCET**, powering public chapter pages, event registrations, QR check-in, email passes, feedback, and the Admin Console.

---

## Quick Links
- **Codebase Lookup Index:** [`docs/README.md`](./docs/README.md)
- **Contributing Guide & Rules:** [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- **DB Migration Plan (Supabase):** [`docs/DB_MIGRATION_PLAN.md`](./docs/DB_MIGRATION_PLAN.md)
- **Team Issues & Tasks:** [`docs/ISSUES_AND_TEAM_TASKS.md`](./docs/ISSUES_AND_TEAM_TASKS.md)
- **GitHub Issues:** [Google-Developer-Group-OnCampus-VCET/GDG_main/issues](https://github.com/Google-Developer-Group-OnCampus-VCET/GDG_main/issues)

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in dev/staging values from your Lead
cp .env.example .env.local

# 3. Start dev server
npm run dev
```

## Verification Commands
Run before opening any PR (enforced by [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)):

```bash
npx tsc --noEmit   # TypeScript typecheck
npm run lint       # ESLint
npm test           # Vitest unit tests
npm run build      # Production build
```
