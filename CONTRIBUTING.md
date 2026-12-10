# Contributing to GDG on Campus VCET (`GDG_main`)

Welcome! This guide keeps our codebase stable while 3–4 leads and 7–8 contributors build and ship features together.

---

## 1. Branching & Review Workflow

We use a **protected `main` + `dev` branching model** (no separate lead forks needed—all work happens on feature branches with mandatory Lead review):

- **`main`**: Production-ready code only. Never push directly to `main`.
- **`dev`**: Active integration branch. All feature/fix PRs target `dev`.
- **Your branch**: Always branch off the latest `dev`:
  ```bash
  git checkout dev
  git pull origin dev
  git checkout -b <type>/<short-description>
  ```
  **Branch naming:**
  - `feat/supabase-events-repo` (new feature)
  - `fix/analytics-render-bug` (bug fix)
  - `refactor/split-email-hub` (code cleanup)
  - `test/feedback-repo-tests` (tests)
  - `docs/update-readme` (documentation)

---

## 2. Local Setup

1. **Node.js**: Use Node 20+ (check with `node -v`).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Environment variables**:
   - Copy `.env.example` to `.env.local` and ask your Lead for the **development/staging** keys (never production keys).
   - **NEVER commit `.env.local`, service account JSONs, or API keys.**
4. **Run the dev server**:
   ```bash
   npm run dev
   ```

---

## 3. Rules for Using AI Coding Agents

You are welcome to use AI agents/copilots to learn faster and write boilerplate, **as long as you follow these rules**:

1. **You own every line you PR.** Before opening a PR, read the full `git diff` yourself. Your Lead will ask you to explain *why* your code works during review.
2. **Keep PRs small and focused.** One issue = one PR. Do not let an agent rewrite unrelated files.
3. **Never bypass types or tests.** Do not add `@ts-ignore`, `any`, `eslint-disable`, or delete failing tests just to make checks pass.
4. **Check existing patterns first.** Follow [`src/types/index.ts`](src/types/index.ts) and the repository/component patterns your Lead points you to.

---

## 4. Mandatory Checks Before Opening a PR

Every PR is automatically checked by GitHub Actions CI. Run all 4 commands locally before pushing so CI stays green:

```bash
npx tsc --noEmit   # 1. Zero TypeScript errors
npm run lint       # 2. Zero ESLint errors
npm test           # 3. All Vitest unit tests pass
npm run build      # 4. Production Next.js build succeeds
```

---

## 5. Pull Request & Merge Rules

1. Open a PR targeting **`dev`** (not `main`).
2. Fill out the PR template completely.
3. Request review from your **assigned Lead**.
4. **At least 1 Lead approval + passing CI** is required before merging.
5. Use **Squash and Merge** so git history stays clean.

---

## 6. Project Structure Quick Map

- `src/app/` — Next.js App Router pages and API routes (`src/app/api/`)
- `src/components/` — UI components (`admin/`, `workshop/`, `ui/`)
- `src/lib/db/` — Database layer (see [`docs/DB_MIGRATION_PLAN.md`](docs/DB_MIGRATION_PLAN.md))
- `src/lib/` — Auth, email, PDF generation, validation, rate limiting
- `src/types/index.ts` — Shared TypeScript types (source of truth)
- `docs/` — Architecture, migration plan, and setup guides
