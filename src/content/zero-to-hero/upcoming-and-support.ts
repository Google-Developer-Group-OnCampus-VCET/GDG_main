import { createMentorPrompt } from "./prompts-helper";
import type {
  AiPromptBlock,
  HandbookModule,
  HandbookPayload,
  ResourceLinkItem,
  TroubleshootingEntry,
} from "./types";

export const upcomingModules: HandbookModule[] = [
  // =========================================================================
  // DAY 2 — INTELLIGENCE (PREVIEW)
  // =========================================================================
  {
    id: "day-2-intelligence",
    slug: "day-2-intelligence",
    navLabel: "Day 2 · INTELLIGENCE",
    sectionNumber: "D2",
    group: "upcoming",
    dayTag: "Day 2 · INTELLIGENCE",
    title: "Day 2 — INTELLIGENCE (AI Team Preview)",
    shortExplanation:
      "Preview how the AI Team extends your Day 1 Expert Assistant backend with LLMs, vector search, grounded RAG citations, tool-calling agents, and safety evaluations.",
    estimatedMinutes: 15,
    difficulty: "Intermediate",
    prerequisites: ["Day 1 Expert Assistant working locally", "Documents upload endpoint verified"],
    implementationStatus: "future-day-2",
    sections: [
      {
        id: "d2-preview-banner",
        title: "AI Team Roadmap (Implementation Guide Coming Soon)",
        badge: "future-day-2",
        callout: {
          tone: "info",
          title: "Preview Only — Detailed Commands Finalized on Day 2",
          body: "Exact Python AI SDK versions, model IDs, and prompt templates will be unlocked by the AI Team at the start of Day 2. Do not run unverified commands ahead of Day 2.",
        },
        explanation: [
          "On Day 1, you built the `/api/documents/upload` endpoint, `conversations` collection, and `/chat` UI shell. On Day 2, the AI Team transforms Expert Assistant from a static productivity workspace into an intelligent, grounded assistant.",
        ],
        bulletPoints: [
          "LLM Fundamentals: System instructions, context windows, structured JSON outputs, and temperature control.",
          "Document Processing & Chunking: Splitting uploaded `.pdf`, `.txt`, and `.md` files into overlapping semantic chunks.",
          "Embeddings & Vector Databases: Converting text chunks into dense numerical vectors for semantic similarity search.",
          "Retrieval-Augmented Generation (RAG) & Citations: Retrieving top-matching user chunks scoped by `owner_id` and citing exact document filenames and sections.",
          "Tool Calling & Agent Workflows: Letting the assistant safely invoke FastAPI services (e.g. searching your notes, creating tasks, listing upcoming calendar events).",
          "Prompt-Injection Testing & Evaluation: Testing adversarial inputs inside uploaded documents or user prompts and benchmarking answer faithfulness across test queries.",
        ],
      },
    ],
    checklist: [
      {
        id: "d2-prep",
        label: "Confirmed Day 1 `/api/documents/upload` and `/chat` UI are ready for Day 2 integration",
      },
    ],
  },

  // =========================================================================
  // DAY 3 — DEPLOY (PREVIEW)
  // =========================================================================
  {
    id: "day-3-deploy",
    slug: "day-3-deploy",
    navLabel: "Day 3 · DEPLOY",
    sectionNumber: "D3",
    group: "upcoming",
    dayTag: "Day 3 · DEPLOY",
    title: "Day 3 — DEPLOY (Cloud Team Preview)",
    shortExplanation:
      "Preview how the Cloud Team packages your Next.js frontend and FastAPI backend into containers and ships them securely to Google Cloud Run with CI/CD.",
    estimatedMinutes: 15,
    difficulty: "Intermediate",
    prerequisites: ["Day 1 & Day 2 code pushed to GitHub", "Zero secrets committed to Git"],
    implementationStatus: "future-day-3",
    sections: [
      {
        id: "d3-preview-banner",
        title: "Cloud Team Roadmap (Implementation Guide Coming Soon)",
        badge: "future-day-3",
        callout: {
          tone: "info",
          title: "Preview Only — Detailed Cloud Run Commands Pending Cloud Team Approval",
          body: "Exact Dockerfile templates, GCP project IDs, and GitHub Actions workflow YAML will be published by the Cloud Team for Day 3.",
        },
        explanation: [
          "Because you separated `frontend/` and `backend/` and stored configuration in `.env` variables on Day 1, both services are ready to be containerized and deployed independently.",
        ],
        bulletPoints: [
          "Docker & Multi-Stage Dockerfiles: Packaging reproducible runtime images for both Next.js (`frontend/`) and FastAPI (`backend/`).",
          "Frontend Containerization: Standalone production Next.js server configured with production `NEXT_PUBLIC_API_URL`.",
          "FastAPI Containerization: Production ASGI server listening on Cloud Run's `$PORT` with `/api/health` readiness probes.",
          "Google Cloud Run: Serverless container hosting that scales automatically to zero when idle.",
          "Google Cloud Secret Manager: Storing `MONGODB_URI`, `JWT_SECRET_KEY`, and AI API keys outside source code and images.",
          "GitHub Actions & CI/CD: Automated build, test, and deployment pipelines on push to `main`.",
          "Cloud Budget Alerts: Setting billing thresholds and max-instance caps so student deployments stay within free/safe limits.",
        ],
      },
    ],
    checklist: [
      {
        id: "d3-prep",
        label: "Verified no `.env` files exist in Git history and `NEXT_PUBLIC_API_URL` is configurable",
      },
    ],
  },

  // =========================================================================
  // DAY 4 — SCALE & SHOWCASE
  // =========================================================================
  {
    id: "day-4-scale",
    slug: "day-4-scale",
    navLabel: "Day 4 · SCALE & Showcase",
    sectionNumber: "D4",
    group: "upcoming",
    dayTag: "Day 4 · SCALE",
    title: "Day 4 — SCALE (Hardening & Project Showcase)",
    shortExplanation:
      "Audit your full-stack AI application for security, user-data isolation, prompt-injection resilience, and live Cloud Run reliability before the final showcase.",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    prerequisites: ["Day 1, Day 2, and Day 3 milestones completed"],
    implementationStatus: "day-4-showcase",
    sections: [
      {
        id: "d4-audit-pillars",
        title: "Production Hardening & Showcase Pillars",
        badge: "day-4-showcase",
        objective: "Verify your deployed Expert Assistant passes security, isolation, AI quality, and live demo standards.",
        explanation: [
          "Day 4 bridges the gap between a working workshop project and production-grade software. Reviewers from the Web, AI, and Cloud teams will evaluate your live deployment across these areas:",
        ],
        bulletPoints: [
          "Automated & Manual Testing: Verify API health, CRUD endpoints, auth cookies, and TypeScript builds.",
          "Code Review: Clean module separation, typed schemas, no dead code or debug `print()` leaks.",
          "Security Audit: Confirm zero hardcoded credentials, strict CORS origins (`allow_credentials=True` without wildcard `*`), `HttpOnly` + `Secure` cookies in HTTPS production, and sanitized filenames.",
          "User-Data Isolation: Prove Account B cannot read, patch, delete, or RAG-retrieve Account A's tasks, notes, or documents (`owner_id` enforced on every query).",
          "AI Evaluation & Prompt-Injection Testing: Confirm untrusted document text cannot override system instructions or trigger unauthorized tool calls.",
          "Deployment Verification: Confirm public Cloud Run URLs respond cleanly, `/api/health` is green, and Secret Manager + budget alerts are active.",
          "Production-Readiness Review & Live Project Showcase: 3-minute live walkthrough of your deployed Expert Assistant.",
        ],
      },
    ],
    checklist: [
      { id: "d4-c1", label: "Showcase Check 1: Frontend & Backend pass lint/build with zero exposed secrets" },
      { id: "d4-c2", label: "Showcase Check 2: User A vs User B data isolation tested on tasks, notes, and documents" },
      { id: "d4-c3", label: "Showcase Check 3: CORS and HttpOnly cookies verified on deployed HTTPS URL" },
      { id: "d4-c4", label: "Showcase Check 4: RAG citations and prompt-injection defense tested" },
      { id: "d4-c5", label: "Showcase Check 5: Live Cloud Run URL & budget alerts verified for demo" },
    ],
  },
];

// ===========================================================================
// 17 AI CODING PROMPTS LIBRARY (Section 8)
// ===========================================================================
export const aiPromptsLibrary: AiPromptBlock[] = [
  createMentorPrompt(
    "lib-01",
    "01. Understanding an Unfamiliar Project",
    "When opening a repository or starter branch for the first time.",
    "Inspect the directory structure of `frontend/` and `backend/`. Explain the role of each folder, identify the entry points, and trace how data flows from the browser to FastAPI and MongoDB Atlas. Do not modify any files."
  ),
  createMentorPrompt(
    "lib-02",
    "02. Creating the Next.js Application",
    "When scaffolding `frontend/` with Next.js 16 App Router and TypeScript.",
    "Guide me step by step to scaffold `frontend/` using `create-next-app` with TypeScript, Tailwind CSS, ESLint, App Router, and `--no-src-dir`. Explain the generated config files (`package.json`, `tsconfig.json`, `next.config.ts`) before we install UI libraries."
  ),
  createMentorPrompt(
    "lib-03",
    "03. Understanding App Router",
    "When deciding where routes, layouts, Server Components, and Client Components go.",
    "Look at my `frontend/app/` directory. Explain how `layout.tsx`, `page.tsx`, and nested route folders (`/tasks`, `/notes`, `/events`, `/chat`, `/settings`) work in Next.js App Router, and clarify when a file needs `'use client'`."
  ),
  createMentorPrompt(
    "lib-04",
    "04. Building the Dashboard",
    "When building `frontend/app/page.tsx` overview cards and quick actions.",
    "Inspect `frontend/app/page.tsx` and `frontend/types/workspace.ts`. Guide me step by step to add the Today's Overview summary cards, Upcoming Events preview, Recent Notes preview, and Quick Actions without overwhelming the layout."
  ),
  createMentorPrompt(
    "lib-05",
    "05. Creating Reusable Components",
    "When extracting repeated UI cards, badges, or navigation bars.",
    "Review my UI components inside `frontend/components/`. Identify any duplicated card or form markup and guide me to extract one clean, reusable TypeScript component using shadcn/ui primitives and Lucide icons."
  ),
  createMentorPrompt(
    "lib-06",
    "06. Creating the FastAPI Project",
    "When setting up `backend/`, `.venv`, and core FastAPI modules.",
    "Guide me step by step to initialize `backend/` with a Python 3.11+ virtual environment, install `fastapi[standard]` and `pymongo>=4.9`, and structure `app/main.py`, `app/core/config.py`, `app/db/`, `app/schemas/`, and `app/routers/`."
  ),
  createMentorPrompt(
    "lib-07",
    "07. Understanding API Routes",
    "When designing REST endpoints, path/query parameters, and status codes.",
    "Explain how FastAPI `APIRouter` maps HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`), path parameters (`{id}`), query parameters, and status codes (`200`, `201`, `204`, `401`, `404`, `422`) in our Expert Assistant API contract."
  ),
  createMentorPrompt(
    "lib-08",
    "08. Creating Pydantic Schemas",
    "When creating request validation and response serialization models.",
    "Inspect `frontend/types/workspace.ts` and `backend/app/schemas/`. Guide me step by step to create Pydantic v2 `Create`, `Update`, and `Out` schemas for Notes and Calendar Events so field names and validation constraints match the frontend."
  ),
  createMentorPrompt(
    "lib-09",
    "09. Connecting MongoDB Using PyMongo Async",
    "When configuring `AsyncMongoClient` and testing `/api/health`.",
    "Inspect `backend/app/db/mongo.py` and `backend/app/main.py`. Explain how `pymongo.AsyncMongoClient` works inside FastAPI's `lifespan` hook (without Motor) and walk me through verifying the Atlas ping via `/api/health`."
  ),
  createMentorPrompt(
    "lib-10",
    "10. Creating CRUD Endpoints",
    "When building Tasks, Notes, Events, Categories, and Preferences routers.",
    "Inspect `backend/app/routers/tasks.py`. Guide me one endpoint at a time to build CRUD endpoints for Notes (`/api/notes`) with ObjectId validation, `owner_id` filtering from `Depends(get_current_user)`, and Swagger UI verification."
  ),
  createMentorPrompt(
    "lib-11",
    "11. Implementing Authentication Securely",
    "When setting up registration, login, bcrypt hashing, and HttpOnly cookies.",
    "Inspect `backend/app/routers/auth.py`, `backend/app/services/auth_service.py`, and `backend/app/dependencies.py`. Explain why we use `bcrypt` + `HttpOnly` cookies instead of `localStorage`, and guide me to wire `frontend/app/auth/page.tsx`."
  ),
  createMentorPrompt(
    "lib-12",
    "12. Connecting Frontend and Backend",
    "When wiring Next.js `apiFetch` calls to live FastAPI endpoints.",
    "Inspect `frontend/lib/api.ts`, `frontend/.env.local`, and `frontend/app/tasks/page.tsx`. Walk me through connecting `GET /api/tasks` and `POST /api/tasks`, handling loading/error states, and verifying persistence in MongoDB after a page refresh."
  ),
  createMentorPrompt(
    "lib-13",
    "13. Debugging CORS",
    "When browser DevTools blocks requests between `localhost:3000` and `localhost:8000`.",
    "I am seeing a CORS error in the browser console when calling FastAPI from Next.js: [PASTE EXACT CONSOLE ERROR]. Inspect `backend/app/main.py` CORS middleware and `frontend/lib/api.ts` (`credentials: 'include'`), explain why it failed, and guide me to fix it without using wildcard `*` with credentials."
  ),
  createMentorPrompt(
    "lib-14",
    "14. Debugging API Errors",
    "When Swagger UI or Next.js receives 400, 401, 404, 422, or 500 errors.",
    "My API request to `[METHOD] [ENDPOINT]` returned HTTP `[STATUS CODE]` with body: [PASTE RESPONSE JSON]. Inspect the corresponding FastAPI router and Pydantic schema, explain the exact validation or auth mismatch, and ask me to verify the fix."
  ),
  createMentorPrompt(
    "lib-15",
    "15. Understanding Git Errors",
    "When encountering merge conflicts, rejected pushes, or accidental untracked secrets.",
    "I encountered this Git error while working on `expert-assistant`: [PASTE GIT OUTPUT]. Explain what Git state caused it, make sure no `.env` file is staged, and guide me safely step by step."
  ),
  createMentorPrompt(
    "lib-16",
    "16. Reviewing Application Security",
    "Before pushing code or presenting at the Day 1 / Day 4 checkpoint.",
    "Perform a security review of `frontend/` and `backend/`. Check specifically for: exposed secrets in `NEXT_PUBLIC_*` or Git, missing `Depends(get_current_user)`, missing `owner_id` query filters, permissive CORS, password hashes in responses, and unsafe file upload paths."
  ),
  createMentorPrompt(
    "lib-17",
    "17. Completing the Final Challenge",
    "When running a pre-check before your Day 1 mentor sign-off.",
    "Guide me through verifying all 9 steps of the Final Day 1 Challenge for Expert Assistant. Ask me to run each verification command/test one at a time and confirm expected outputs before checking it off."
  ),
];

// ===========================================================================
// SEARCHABLE TROUBLESHOOTING CENTRE (Section 12)
// ===========================================================================
export const troubleshootingEntries: TroubleshootingEntry[] = [
  {
    id: "ts-node-not-found",
    category: "Environment",
    title: "Node.js or npm command not found",
    symptoms: "`node: command not found` or `'npm' is not recognized as an internal or external command`.",
    likelyCause: "Node.js LTS is not installed, or your terminal was open before the installer updated PATH.",
    steps: [
      "Close and reopen VS Code and all terminal windows completely.",
      "If still missing, install Node.js LTS from https://nodejs.org (or `winget install OpenJS.NodeJS.LTS`).",
      "Verify `C:\\Program Files\\nodejs\\` (Windows) or `/usr/local/bin` (macOS) is in PATH.",
    ],
    verificationCommand: "node -v && npm -v",
  },
  {
    id: "ts-python-not-found",
    category: "Environment",
    title: "Python not found or opens Microsoft Store",
    symptoms: "`python` fails, reports an old 2.7 version, or launches the Microsoft Store on Windows.",
    likelyCause: "Python was installed without 'Add python.exe to PATH', or Windows App Execution Aliases intercept `python`.",
    steps: [
      "On Windows, open Settings -> Apps -> Advanced app settings -> App execution aliases -> disable `python.exe` and `python3.exe`.",
      "Re-run Python 3.11+ installer -> Modify -> check 'Add Python to environment variables'.",
      "On macOS/Linux, use `python3` instead of `python`.",
    ],
    verificationCommand: "python --version",
  },
  {
    id: "ts-venv-activate",
    category: "Backend",
    title: "Virtual environment activation fails in PowerShell",
    symptoms: "`Activate.ps1 cannot be loaded because running scripts is disabled on this system` (PSSecurityException).",
    likelyCause: "Windows PowerShell default execution policy blocks local `.ps1` scripts.",
    steps: [
      "Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` in PowerShell.",
      "Re-run `.\\.venv\\Scripts\\Activate.ps1` from inside `backend/`.",
      "Alternatively, use Command Prompt (`cmd`) and run `.venv\\Scripts\\activate.bat`.",
    ],
    verificationCommand: "python -c \"import sys; print(sys.prefix)\"",
  },
  {
    id: "ts-pip-install",
    category: "Backend",
    title: "pip installation errors or packages installed globally",
    symptoms: "`ModuleNotFoundError: No module named 'fastapi'` even after running `pip install`, or compiler/SSL errors.",
    likelyCause: "Virtual environment was not activated before `pip install`, or `pip` itself is outdated.",
    steps: [
      "Verify `(.venv)` appears at the start of your terminal prompt.",
      "Upgrade pip inside the venv: `python -m pip install --upgrade pip`.",
      "Reinstall dependencies: `pip install \"fastapi[standard]\" \"pymongo>=4.9\" pydantic-settings bcrypt pyjwt python-multipart`.",
    ],
    verificationCommand: "python -m pip show fastapi pymongo",
  },
  {
    id: "ts-nextjs-dev",
    category: "Frontend",
    title: "Next.js development server errors or missing module",
    symptoms: "`npm run dev` fails with `Cannot find module`, stale `.next` cache errors, or `NEXT_PUBLIC_API_URL` undefined.",
    likelyCause: "Running `npm run dev` from the root `expert-assistant/` instead of `frontend/`, or editing `.env.local` without restarting.",
    steps: [
      "Check `pwd` / `cd` to ensure you are inside `expert-assistant/frontend`.",
      "If you edited `frontend/.env.local`, press `Ctrl + C` and restart `npm run dev`.",
      "If `.next` cache is corrupted, delete `frontend/.next` and restart `npm run dev`.",
    ],
    verificationCommand: "npm run build",
  },
  {
    id: "ts-port-in-use",
    category: "Environment",
    title: "Port 3000 or 8000 already in use (EADDRINUSE)",
    symptoms: "`Error: listen EADDRINUSE: address already in use :::3000` or Uvicorn `[Errno 10048] only one usage of each socket address`.",
    likelyCause: "A previous Next.js or FastAPI terminal is still running in the background.",
    steps: [
      "Close duplicate terminal tabs running old servers.",
      "Windows PowerShell: find PID with `netstat -ano | findstr :8000`, then `taskkill /PID <pid> /F`.",
      "macOS/Linux: run `lsof -ti:8000 | xargs kill -9` (or `:3000`).",
    ],
    verificationCommand: "netstat -ano | findstr :8000",
  },
  {
    id: "ts-fastapi-startup",
    category: "Backend",
    title: "FastAPI startup failure (ValidationError or ImportError)",
    symptoms: "`pydantic_core._pydantic_core.ValidationError: Field required [MONGODB_URI]` or `Error loading ASGI app`.",
    likelyCause: "Running `uvicorn` outside `backend/`, missing `backend/.env`, or wrong module path.",
    steps: [
      "Confirm you are inside `expert-assistant/backend` (the folder containing `app/` and `.env`).",
      "Confirm `backend/.env` exists (not `backend/.env.example`) and defines `MONGODB_URI` and `JWT_SECRET_KEY`.",
      "Run `uvicorn app.main:app --reload --port 8000`.",
    ],
    verificationCommand: "uvicorn app.main:app --port 8000",
  },
  {
    id: "ts-mongo-connect",
    category: "Database",
    title: "MongoDB Atlas connection timeout or ServerSelectionTimeoutError",
    symptoms: "`pymongo.errors.ServerSelectionTimeoutError: SSL handshake failed` or `timed out`.",
    likelyCause: "Your current IP address is not whitelisted in MongoDB Atlas Network Access, or campus firewall blocks port 27017.",
    steps: [
      "Log in to MongoDB Atlas -> Security -> Network Access -> Add IP Address -> Allow Access from Anywhere (`0.0.0.0/0`) for workshop Wi-Fi.",
      "Wait 30–60 seconds for Atlas to deploy the firewall rule.",
      "If campus Wi-Fi blocks outbound port 27017, switch to your mobile hotspot.",
    ],
    verificationCommand: "curl http://localhost:8000/api/health",
  },
  {
    id: "ts-mongo-creds",
    category: "Database",
    title: "Invalid MongoDB credentials (OperationFailure: bad auth)",
    symptoms: "`pymongo.errors.OperationFailure: bad auth : authentication failed`.",
    likelyCause: "Wrong database username/password in `MONGODB_URI`, unencoded special characters (`@`, `:`, `#`), or `<password>` placeholders left in the URI.",
    steps: [
      "Ensure you replaced `<db_password>` (including `<` and `>`) with your real Atlas Database User password.",
      "In MongoDB Atlas -> Database Access, reset the password to letters and numbers only, OR URL-encode special characters with `urllib.parse.quote_plus`.",
      "Verify `MONGODB_URI` has no extra spaces or quotes around it in `backend/.env`.",
    ],
    verificationCommand: "curl http://localhost:8000/api/health",
  },
  {
    id: "ts-cors",
    category: "API & CORS",
    title: "CORS policy blocked request from localhost:3000",
    symptoms: "Browser DevTools shows `Access to fetch at 'http://localhost:8000/...' from origin 'http://localhost:3000' has been blocked by CORS policy`.",
    likelyCause: "`FRONTEND_ORIGINS` mismatch (e.g. `127.0.0.1:3000` vs `localhost:3000`, or frontend running on port 3001/3002), missing `CORSMiddleware`, or using `allow_origins=['*']` together with `allow_credentials=True`.",
    steps: [
      "Always browse your frontend at `http://localhost:3000` (not `127.0.0.1:3000`).",
      "In `backend/app/main.py`, verify `allow_origins=settings.cors_origins` (including `http://localhost:3000` and `http://localhost:3001`) and `allow_credentials=True`.",
      "If FastAPI crashed with a 500 error before CORS headers were added, check the Uvicorn terminal traceback first!",
    ],
    verificationCommand: "curl -i -X OPTIONS http://localhost:8000/api/tasks -H \"Origin: http://localhost:3000\" -H \"Access-Control-Request-Method: GET\"",
  },
  {
    id: "ts-404-422",
    category: "API & CORS",
    title: "404 Not Found or 422 Unprocessable Entity on API requests",
    symptoms: "Network tab shows `404 Not Found` or `422 Unprocessable Content` with `field required`.",
    likelyCause: "404: Router wasn't included in `main.py` or URL prefix mismatch (`/tasks` vs `/api/tasks`). 422: JSON keys/types sent by Next.js don't match the FastAPI Pydantic schema.",
    steps: [
      "For 404: Open http://localhost:8000/docs to inspect the exact registered route paths.",
      "For 422: Expand the response JSON in DevTools Network (`detail[0].loc` and `detail[0].msg`) to see the exact field Pydantic rejected.",
      "Ensure `frontend/lib/api.ts` sets `Content-Type: application/json` for JSON requests.",
    ],
    verificationCommand: "curl http://localhost:8000/openapi.json",
  },
  {
    id: "ts-auth-fail",
    category: "Auth",
    title: "401 Unauthorized even after logging in",
    symptoms: "`POST /api/auth/login` returns `200 OK`, but `GET /api/tasks` immediately returns `401 Authentication required`.",
    likelyCause: "Frontend `fetch` omitted `credentials: 'include'`, `COOKIE_SECURE=true` was set on plain HTTP `http://localhost`, or domain mismatch (`localhost` vs `127.0.0.1`).",
    steps: [
      "Confirm `COOKIE_SECURE=false` in `backend/.env` for local HTTP development.",
      "Confirm `credentials: 'include'` is set in `frontend/lib/api.ts`.",
      "Access both frontend (`http://localhost:3000`) and `NEXT_PUBLIC_API_URL` (`http://localhost:8000`) using `localhost`, not `127.0.0.1`.",
    ],
    verificationCommand: "curl -i http://localhost:8000/api/auth/me",
  },
  {
    id: "ts-git-push-pull",
    category: "Git",
    title: "Git push/pull rejected (non-fast-forward or remote origin errors)",
    symptoms: "`! [rejected] main -> main (fetch first)` or `fatal: remote origin already exists`.",
    likelyCause: "GitHub repo was initialized with a README/LICENSE, creating a commit not present locally.",
    steps: [
      "Run `git pull origin main --rebase` to bring remote commits cleanly beneath your local commits.",
      "If `remote origin already exists` and points to the wrong URL, update it via `git remote set-url origin <your-url>`.",
      "Always run `git status` to ensure `.env` is NOT tracked before pushing.",
    ],
    verificationCommand: "git status && git remote -v",
  },
  {
    id: "ts-env-vars",
    category: "Environment",
    title: "Environment variables undefined in Next.js or FastAPI",
    symptoms: "`process.env.NEXT_PUBLIC_API_URL` is `undefined` or `pydantic_settings` cannot find `MONGODB_URI`.",
    likelyCause: "File named `.env.local.txt` (hidden Windows extension), missing `NEXT_PUBLIC_` prefix on client variables, or server wasn't restarted after editing `.env`.",
    steps: [
      "Check exact filenames: `frontend/.env.local` and `backend/.env` (disable 'Hide extensions for known file types' in Windows Explorer if unsure).",
      "Browser-accessible Next.js variables MUST start with `NEXT_PUBLIC_`.",
      "Restart both `npm run dev` and `uvicorn` after any `.env` change.",
    ],
    verificationCommand: "dir frontend\\.env.local backend\\.env",
  },
];

export const workshopResources: ResourceLinkItem[] = [
  {
    category: "Frontend",
    title: "Next.js 16 App Router Documentation",
    description: "Official guide to layouts, pages, Server/Client Components, and routing.",
    url: "https://nextjs.org/docs/app",
    tag: "Official Docs",
  },
  {
    category: "Frontend",
    title: "shadcn/ui Component Registry",
    description: "Accessible Tailwind + Radix primitives installed directly into `components/ui/`.",
    url: "https://ui.shadcn.com/docs",
    tag: "UI Kit",
  },
  {
    category: "Backend",
    title: "FastAPI Official Tutorial & Reference",
    description: "Path operations, Pydantic v2 models, Depends(), CORS, and UploadFile.",
    url: "https://fastapi.tiangolo.com/tutorial/",
    tag: "Official Docs",
  },
  {
    category: "Database",
    title: "PyMongo Asynchronous API (AsyncMongoClient)",
    description: "Official PyMongo async documentation (replaces legacy Motor).",
    url: "https://pymongo.readthedocs.io/en/stable/async-tutorial.html",
    tag: "PyMongo Async",
  },
  {
    category: "Database",
    title: "MongoDB Atlas Cloud Console",
    description: "Manage your M0 cluster, Database Users, Network IP rules, and Data Explorer.",
    url: "https://cloud.mongodb.com",
    tag: "Database",
  },
  {
    category: "Version Control",
    title: "GitHub Docs — Ignoring Files (.gitignore)",
    description: "Best practices for keeping `.env`, `node_modules`, and `.venv` out of repositories.",
    url: "https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files",
    tag: "Git",
  },
];

export const workshopMeta: HandbookPayload["meta"] = {
  event: "Dev to Cloud: Zero to Hero",
  series: "Zero to Hero",
  organiser: "GDG on Campus VCET",
  project: "Expert Assistant",
  day1Lead: "Suraj Phirke",
  day1CoLead: "Dhruv Jain",
  technicalOwnership: "Web Team",
  supportingTeams: "AI Team & Cloud Team",
  audience: "~120 student participants",
};
