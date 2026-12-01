import { createMentorPrompt } from "./prompts-helper";
import type { HandbookModule } from "./types";

export const day1Part1Modules: HandbookModule[] = [
  // =========================================================================
  // SECTION 01 — Welcome to Expert Assistant
  // =========================================================================
  {
    id: "section-01",
    slug: "welcome",
    navLabel: "01 · Welcome to Expert Assistant",
    sectionNumber: "01",
    group: "getting-started",
    dayTag: "Overview",
    title: "Welcome to Expert Assistant",
    shortExplanation:
      "Understand the Expert Assistant architecture, what you will ship by the end of Day 1, and how Days 2, 3, and 4 build directly on top of your foundation.",
    estimatedMinutes: 10,
    difficulty: "Beginner",
    prerequisites: ["Registered Zero to Hero participant", "Laptop with internet access"],
    implementationStatus: "required",
    sections: [
      {
        id: "what-is-expert-assistant",
        title: "What Is Expert Assistant?",
        badge: "required",
        objective:
          "Understand the product scope and engineering architecture of the personal workspace you are building today.",
        explanation: [
          "Expert Assistant is your personal full-stack developer and student productivity workspace. Instead of scattering tasks, lecture notes, deadlines, uploaded PDFs, and AI queries across five separate apps, Expert Assistant unifies them into one fast web application.",
          "On Day 1 (Web Development — BUILD), led by Suraj Phirke and Dhruv Jain with the GDG VCET Web Team, you will build the complete end-to-end foundation: a Next.js 16 frontend talking over REST/JSON to a Python FastAPI backend connected to MongoDB Atlas.",
        ],
        bulletPoints: [
          "Tasks: Create, prioritize, filter, complete, and delete actionable tasks stored per user.",
          "Notes: Write and organize study/project notes with categories.",
          "Calendar & Events: Track upcoming deadlines, labs, and campus sessions.",
          "Document Upload & AI Chat UI: Upload reference files and prepare the conversational workspace for Day 2 AI.",
          "Authentication & Preferences: Register/sign in with HttpOnly session cookies so every user only sees their own data.",
        ],
      },
      {
        id: "why-separate-frontend-backend",
        title: "Why Separate Frontend and Backend?",
        badge: "required",
        explanation: [
          "In real-world engineering teams, the user interface (Next.js) and the business/data server (FastAPI) have distinct responsibilities. Separating them gives us clean API boundaries, language specialization, and effortless cloud scaling on Day 3.",
          "Crucially: the browser and Next.js client code NEVER connect directly to MongoDB Atlas. Only the Python FastAPI backend holds database credentials, validates payloads with Pydantic, hashes passwords, verifies session cookies, and enforces per-user ownership.",
        ],
        diagram: {
          caption: "Day 1 Architecture — Expert Assistant System Boundary",
          flowAscii: `Next.js 16 Frontend (http://localhost:3000)
      |
      | HTTP / REST / JSON (+ HttpOnly session cookie)
      v
Python FastAPI Backend (http://localhost:8000)
      +--- Authentication (bcrypt + PyJWT + HttpOnly Cookie)
      +--- API Routes (/api/tasks, /api/notes, /api/events, /api/documents...)
      +--- Business Logic & Ownership Checks (owner_id === current_user.id)
      +--- Pydantic v2 Request / Response Validation
      |
      | PyMongo Async (AsyncMongoClient) over TLS
      v
MongoDB Atlas (expert_assistant database)`,
          nodes: [
            {
              title: "Next.js 16 Frontend",
              subtitle: "App Router · TypeScript · Tailwind · shadcn/ui",
              items: [
                "Renders Dashboard, Tasks, Notes, Events, Settings, AI Chat UI",
                "Calls FastAPI via typed fetch wrapper (credentials: 'include')",
                "Never stores DB URIs or hashes passwords",
              ],
              tone: "blue",
            },
            {
              title: "Python FastAPI Backend",
              subtitle: "FastAPI · Pydantic · PyMongo Async",
              items: [
                "Owns authentication, authorization & CORS policy",
                "Validates all JSON inputs via Pydantic models",
                "Auto-generates interactive Swagger UI at /docs",
              ],
              tone: "green",
            },
            {
              title: "MongoDB Atlas",
              subtitle: "Managed Document Database",
              items: [
                "Stores users, tasks, notes, events, categories, preferences, documents",
                "Every user record enforces an owner_id reference",
                "Accessible only from the backend service",
              ],
              tone: "yellow",
            },
          ],
        },
      },
      {
        id: "four-day-roadmap",
        title: "How Days 2, 3, and 4 Extend Your Day 1 App",
        badge: "required",
        explanation: [
          "Nothing you build today is throwaway code. Every Day 1 endpoint, database collection, and UI component is designed specifically for what the AI Team and Cloud Team plug in next:",
        ],
        bulletPoints: [
          "Day 1 — BUILD (Web Team): Full-stack Next.js + FastAPI + MongoDB Atlas CRUD, Auth, File Upload metadata, and AI Chat UI shell.",
          "Day 2 — INTELLIGENCE (AI Team): Connects the Chat UI and uploaded Documents to LLMs, chunking, embeddings, vector search, RAG with citations, and tool calling.",
          "Day 3 — DEPLOY (Cloud Team): Containerizes Frontend & FastAPI with Docker, deploys to Google Cloud Run, secures secrets in Secret Manager, and automates CI/CD via GitHub Actions.",
          "Day 4 — SCALE (All Teams): Security audit, user-data isolation verification, prompt-injection defense testing, production readiness review, and live project showcase.",
        ],
        // aiPrompt: createMentorPrompt(
        //   "prompt-01-understand-project",
        //   "Prompt 01 — Understanding an Unfamiliar Project",
        //   "Use this whenever you open a starter or teammate repository and want to map its files, routes, and architecture before editing anything.",
        //   "Inspect the current directory tree (`frontend/` and `backend/`). Summarize what each top-level folder does, identify the entry points (`app/layout.tsx`, `app/page.tsx`, `app/main.py`), and explain how HTTP requests travel from the Next.js UI to FastAPI and MongoDB Atlas. Do not modify any files yet."
        // ),
      },
    ],
    checklist: [
      {
        id: "s01-arch",
        label: "I understand why Next.js never connects directly to MongoDB Atlas",
        hint: "FastAPI owns auth, Pydantic validation, and DB credentials.",
      },
      {
        id: "s01-goal",
        label: "I know the Day 1 target: working local Frontend + FastAPI + MongoDB Atlas task flow",
      },
    ],
  },

  // =========================================================================
  // SECTION 02 — Prerequisites
  // =========================================================================
  {
    id: "section-02",
    slug: "prerequisites",
    navLabel: "02 · Prerequisites",
    sectionNumber: "02",
    group: "setup",
    dayTag: "Day 1 · BUILD",
    title: "Prerequisites & Tool Verification",
    shortExplanation:
      "Install and verify every tool required for Day 1 on Windows or macOS before writing a single line of application code.",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    prerequisites: ["Laptop with admin/install permissions", "Reliable internet connection"],
    implementationStatus: "required",
    sections: [
      {
        id: "prereq-checklist",
        title: "Required Tools & Accounts (9 Items)",
        badge: "required",
        objective: "Verify versions of Node.js, npm, Python, Git, VS Code, and cloud accounts.",
        explanation: [
          "Run the verification commands below in your terminal first. If a tool is already installed with a compatible version, you can skip reinstalling it.",
          "Official installation links: Node.js LTS (https://nodejs.org), Python 3.11+ (https://www.python.org/downloads/), VS Code (https://code.visualstudio.com), Git (https://git-scm.com/downloads), GitHub (https://github.com), MongoDB Atlas (https://www.mongodb.com/cloud/atlas).",
        ],
        commands: [
          {
            label: "1–2. Verify Node.js LTS (v20+ or v22+) and npm",
            windowsPowershell: "node -v\nnpm -v",
            windowsCmd: "node -v && npm -v",
            macLinux: "node -v && npm -v",
            explanation:
              "Next.js 16 requires Node.js 20.9+ (LTS recommended). npm ships bundled with Node.js.",
            expectedOutput: "v22.12.0 (or any v20.9+ / v22.x LTS)\n10.9.0",
          },
          {
            label: "3. Verify Python 3.11+ (Tested with Python 3.11 / 3.12 / 3.13)",
            windowsPowershell: "python --version\n# If 'python' fails on Windows, try the Python Launcher:\npy -3.11 --version",
            windowsCmd: "python --version || py -3 --version",
            macLinux: "python3 --version",
            explanation:
              "FastAPI and PyMongo Async require Python 3.10+. We standardize on Python 3.11 or newer. On Windows installer, always check 'Add python.exe to PATH'.",
            expectedOutput: "Python 3.11.9 (or 3.12.x / 3.13.x)",
          },
          {
            label: "4–5. Verify Git & VS Code CLI",
            windowsPowershell: "git --version\ncode --version",
            windowsCmd: "git --version && code --version",
            macLinux: "git --version && code --version",
            explanation:
              "Git tracks your commits across all 4 workshop days. `code --version` confirms VS Code is on PATH so `code .` opens any folder.",
            expectedOutput: "git version 2.47.x\n1.95.x",
          },
          {
            label: "Configure Git Identity (Required before first commit)",
            command:
              'git config --global user.name "Your Full Name"\ngit config --global user.email "your-github-email@example.com"',
            explanation:
              "Use the same email linked to your GitHub account so your commits appear on your GitHub profile.",
            expectedOutput: "(no output on success; verify with `git config --list`)",
          },
        ],
        bulletPoints: [
          "6. GitHub Account: Sign in at https://github.com and confirm you can create a new repository.",
          "7. MongoDB Atlas Account: Sign up for the free M0 Sandbox tier at https://www.mongodb.com/cloud/atlas (details covered in Section 06).",
          "8. Modern Browser: Chrome, Edge, or Firefox with DevTools (F12) ready for inspecting Network requests and Cookies.",
          "9. Terminal: Windows Terminal (PowerShell 7 / Windows PowerShell), macOS Terminal, or VS Code Integrated Terminal (`Ctrl + ~`).",
        ],
      },
      {
        id: "prereq-os-install",
        title: "Quick Install Commands (If Anything Is Missing)",
        badge: "optional",
        explanation: [
          "If any verification command failed above, install the missing tool using your OS package manager or the official installer.",
        ],
        commands: [
          {
            label: "Install Node LTS, Python 3.11, Git & VS Code via winget (Windows)",
            windowsPowershell:
              "winget install OpenJS.NodeJS.LTS\nwinget install Python.Python.3.11\nwinget install Git.Git\nwinget install Microsoft.VisualStudioCode",
            macLinux:
              "# macOS (Homebrew):\nbrew install node@22 python@3.11 git\nbrew install --cask visual-studio-code",
            explanation:
              "After installing on Windows, CLOSE and REOPEN your terminal so the updated PATH environment variables take effect.",
            expectedOutput: "Successfully installed",
          },
        ],
        troubleshooting: [
          {
            symptom: "'node' or 'python' is not recognized as an internal or external command",
            cause: "The installer did not add the binary to PATH, or the terminal was open before installation.",
            fix: "Restart your terminal/VS Code completely. On Windows, re-run the Python installer -> Modify -> check 'Add Python to environment variables'.",
            verifyCommand: "where.exe node && where.exe python",
          },
          {
            symptom: "Windows opens Microsoft Store when running `python`",
            cause: "Windows App Execution Aliases intercept `python.exe` before your real Python install.",
            fix: "Open Windows Settings -> Apps -> Advanced app settings -> App execution aliases -> turn OFF `python.exe` and `python3.exe`.",
            verifyCommand: "python --version",
          },
        ],
      },
    ],
    checklist: [
      { id: "s02-node", label: "Node.js 20.9+ LTS and npm verified in terminal" },
      { id: "s02-python", label: "Python 3.11+ verified in terminal" },
      { id: "s02-git", label: "Git installed and global user.name / user.email configured" },
      { id: "s02-accounts", label: "GitHub and MongoDB Atlas accounts ready" },
    ],
  },

  // =========================================================================
  // SECTION 03 — Development Environment Setup
  // =========================================================================
  {
    id: "section-03",
    slug: "dev-environment",
    navLabel: "03 · Development Environment",
    sectionNumber: "03",
    group: "setup",
    dayTag: "Day 1 · BUILD",
    title: "Development Environment Setup",
    shortExplanation:
      "Create your clean monorepo workspace folder, open it in VS Code, initialize Git, understand `.env` secrets, and prepare your GitHub repository.",
    estimatedMinutes: 15,
    difficulty: "Beginner",
    prerequisites: ["Section 02 completed"],
    implementationStatus: "required",
    sections: [
      {
        id: "create-workspace",
        title: "Create & Open the Expert Assistant Workspace",
        badge: "required",
        objective: "Organize `frontend/` and `backend/` inside one root `expert-assistant` directory.",
        explanation: [
          "Keeping `frontend` and `backend` inside a single parent folder `expert-assistant/` makes Git commits, environment management, and Day 3 Docker builds straightforward.",
          "Notice what each command below does: `mkdir` creates a directory, `cd` changes your current working directory, and `code .` launches VS Code scoped to that folder.",
        ],
        commands: [
          {
            label: "Create workspace folder and open in VS Code",
            windowsPowershell:
              "mkdir expert-assistant\ncd expert-assistant\ncode .",
            windowsCmd: "mkdir expert-assistant && cd expert-assistant && code .",
            macLinux: "mkdir -p expert-assistant && cd expert-assistant && code .",
            explanation:
              "Verify your prompt now ends with `expert-assistant>` before running any generator commands.",
            expectedOutput: "VS Code opens with an empty `EXPERT-ASSISTANT` explorer sidebar.",
          },
          {
            label: "Initialize Git repository and create root .gitignore",
            command: "git init -b main",
            explanation:
              "`git init -b main` creates a hidden `.git` folder and sets your default branch name to `main` (matching GitHub).",
            expectedOutput: "Initialized empty Git repository in .../expert-assistant/.git/",
          },
        ],
        codeBlocks: [
          {
            filename: ".gitignore",
            language: "gitignore",
            badge: "required",
            description:
              "Create `.gitignore` at the root of `expert-assistant/` BEFORE creating `.env` files so secrets and heavy dependency folders are never tracked by Git.",
            code: `# Dependencies
node_modules/
.venv/
__pycache__/
*.pyc

# Environment secrets (NEVER commit these!)
.env
.env.local
.env*.local

# Build outputs
.next/
out/
dist/

# Local uploaded files (Day 1 dev storage)
backend/uploads/

# OS & editor files
.DS_Store
Thumbs.db`,
            keyTakeaways: [
              "Always create `.gitignore` first — Git checks it before staging files with `git add`.",
              "Both `node_modules/` and `.venv/` can be huge (hundreds of MB) and are always regenerated from `package.json` / `requirements.txt`.",
            ],
          },
        ],
      },
      {
        id: "env-vars-explained",
        title: "Understanding Environment Variables (.env)",
        badge: "required",
        explanation: [
          "Environment variables separate configuration and secrets (database passwords, JWT signing keys, API URLs) from your source code. Your code reads `process.env.NEXT_PUBLIC_API_URL` (frontend) or `os.getenv('MONGODB_URI')` (backend) at runtime.",
          "Rule of thumb: Anything prefixed with `NEXT_PUBLIC_` in Next.js is bundled into browser JavaScript and visible to anyone opening DevTools. NEVER put MongoDB URIs, JWT secrets, or API keys in `NEXT_PUBLIC_*` variables!",
        ],
        callout: {
          tone: "danger",
          title: "Security Rule: Never Commit .env Files",
          body: "Pushing a MongoDB Atlas connection string or JWT secret to a public GitHub repository exposes your database within minutes to automated bots. Always commit `.env.example` (with placeholder values) instead of `.env`.",
        },
        commands: [
          {
            label: "Link your local folder to a new GitHub repository",
            command:
              "git remote add origin https://github.com/<your-username>/expert-assistant.git\ngit remote -v",
            explanation:
              "Create an empty repository named `expert-assistant` on GitHub first (without README or .gitignore so there are no merge conflicts), then replace `<your-username>` with your GitHub handle.",
            expectedOutput:
              "origin  https://github.com/<your-username>/expert-assistant.git (fetch)\norigin  https://github.com/<your-username>/expert-assistant.git (push)",
          },
        ],
      },
    ],
    checklist: [
      { id: "s03-folder", label: "Created `expert-assistant/` and opened it in VS Code" },
      { id: "s03-git", label: "Initialized Git on `main` and created root `.gitignore`" },
      { id: "s03-remote", label: "Created empty GitHub repo `expert-assistant` and added `origin`" },
    ],
  },

  // =========================================================================
  // SECTION 04 — Frontend Development (Steps 1–10)
  // =========================================================================
  {
    id: "section-04",
    slug: "frontend",
    navLabel: "04 · Frontend Development",
    sectionNumber: "04",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Frontend Development (Next.js 16 + shadcn/ui)",
    shortExplanation:
      "Scaffold the Expert Assistant Next.js 16 frontend, configure Tailwind CSS and shadcn/ui, and build the Dashboard, Tasks, Notes, Calendar, Settings, and AI Chat workspace.",
    estimatedMinutes: 75,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Section 03 completed", "Node.js 20.9+ LTS installed"],
    implementationStatus: "required",
    sections: [
      {
        id: "fe-step-1",
        title: "Step 1: Create the Next.js 16 Project",
        badge: "required",
        objective: "Scaffold `frontend/` with Next.js App Router, TypeScript, Tailwind CSS, and ESLint.",
        explanation: [
          "From inside `expert-assistant/`, run `create-next-app` with explicit flags so everyone in the room gets the exact same directory layout (`app/`, `components/`, `lib/`, `types/`, `public/`) without interactive prompt confusion.",
          "Selected flags: `--typescript` (type safety), `--tailwind` (utility styling), `--eslint` (code quality), `--app` (App Router), `--no-src-dir` (clean top-level `app/`), `--import-alias \"@/*\"` (clean imports like `@/components/...`).",
        ],
        commands: [
          {
            label: "Scaffold Next.js 16 inside frontend/",
            command:
              'npx create-next-app@latest frontend --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"\ncd frontend\nnpm run dev',
            explanation:
              "If prompted for Turbopack or React Compiler defaults, press Enter to accept the recommended defaults. Once `npm run dev` starts, open http://localhost:3000.",
            expectedOutput:
              "▲ Next.js 16.x\n- Local: http://localhost:3000\n✓ Ready in ~1.5s",
          },
        ],
        testingSteps: [
          "Open http://localhost:3000 in your browser and confirm the Next.js welcome screen loads.",
          "Press `Ctrl + C` in the terminal whenever you want to stop the dev server to install packages.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-02-create-nextjs",
          "Prompt 02 — Creating & Verifying the Next.js Application",
          "Use when scaffolding `frontend/` or debugging `create-next-app` options.",
          "I just ran `create-next-app` inside `frontend/` with App Router, TypeScript, Tailwind CSS, and `--no-src-dir`. Explain `package.json`, `tsconfig.json`, and `next.config.ts` in this generated project, and check whether everything is ready before we install shadcn/ui."
        ),
        troubleshooting: [
          {
            symptom: "`npx create-next-app` hangs or fails with ETIMEDOUT",
            cause: "Slow or proxied npm registry connection.",
            fix: "Check `npm ping` or switch to mobile hotspot if campus Wi-Fi blocks registry downloads.",
            verifyCommand: "npm ping",
          },
        ],
      },
      {
        id: "fe-step-2",
        title: "Step 2: Understand the Next.js App Router Structure",
        badge: "required",
        objective: "Know where routes, layouts, shared UI components, utilities, and TypeScript types live.",
        explanation: [
          "In Next.js App Router, folders inside `app/` define URL routes automatically. Every folder with a `page.tsx` becomes a reachable route.",
        ],
        bulletPoints: [
          "`app/`: Route tree. `app/page.tsx` -> `/`, `app/tasks/page.tsx` -> `/tasks`, `app/notes/page.tsx` -> `/notes`, `app/events/page.tsx` -> `/events`, `app/chat/page.tsx` -> `/chat`, `app/settings/page.tsx` -> `/settings`.",
          "`app/layout.tsx`: Root shell wrapping every page (fonts, global CSS, sidebar/header navigation).",
          "`app/page.tsx`: The home page (`/`) — our Expert Assistant Dashboard.",
          "`components/`: Reusable UI building blocks (`Sidebar`, `TaskCard`, `NoteEditor`, `ui/` from shadcn).",
          "`public/`: Static assets served at `/` (logo, icons, sample images).",
          "`lib/`: Client API fetch helpers (`lib/api.ts`), formatting utilities (`lib/utils.ts`).",
          "`types/`: Shared TypeScript interfaces (`types/workspace.ts`) matching FastAPI Pydantic schemas 1-to-1.",
        ],
        codeBlocks: [
          {
            filename: "frontend/types/workspace.ts",
            language: "typescript",
            badge: "required",
            description:
              "Create shared TypeScript contracts in `frontend/types/workspace.ts` so every page and component uses the exact field names FastAPI returns.",
            code: `export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface User {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string | null;
  category_id?: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  category_id?: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string | null;
  starts_at: string;
  ends_at?: string | null;
  location?: string | null;
  owner_id: string;
  created_at: string;
}

export interface WorkspacePreferences {
  theme: "light" | "dark" | "system";
  compact_mode: boolean;
  default_task_priority: TaskPriority;
  daily_digest_enabled: boolean;
}

export interface UploadedDocument {
  id: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  status: "uploaded" | "indexed";
  owner_id: string;
  created_at: string;
}`,
          },
        ],
        aiPrompt: createMentorPrompt(
          "prompt-03-app-router",
          "Prompt 03 — Understanding App Router & Server vs Client Components",
          "Use when deciding whether a Next.js file should be a Server Component or `'use client'`.",
          "Explain the difference between Server Components and `'use client'` components in our `frontend/app/` directory. Tell me which parts of Expert Assistant (`layout.tsx`, dashboard widgets, interactive task forms) should be Client Components and why."
        ),
      },
      {
        id: "fe-step-3",
        title: "Step 3: Configure Tailwind CSS, shadcn/ui & Lucide Icons",
        badge: "required",
        objective: "Install shadcn/ui primitives and Lucide icons inside `frontend/`.",
        explanation: [
          "shadcn/ui copies clean, accessible Tailwind components directly into `frontend/components/ui/` so you own the code and can customize it freely. `lucide-react` provides crisp vector icons.",
        ],
        commands: [
          {
            label: "Initialize shadcn/ui and install core components + lucide-react",
            command:
              "cd frontend\nnpx shadcn@latest init -d\nnpx shadcn@latest add button card input textarea badge checkbox select dialog tabs\nnpm install lucide-react",
            explanation:
              "`-d` accepts default Tailwind/CSS variable setup. If prompted for base color, Neutral or Slate works great.",
            expectedOutput:
              "✔ Created components.json\n✔ Updated app/globals.css\n✔ Added components/ui/*.tsx",
          },
          {
            label: "Create frontend/.env.local for the FastAPI base URL",
            windowsPowershell:
              'Set-Content -Path .env.local -Value "NEXT_PUBLIC_API_URL=http://localhost:8000"',
            macLinux: 'echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local',
            explanation:
              "Centralizes the backend URL so we never hardcode `localhost:8000` across dozens of components (essential for Day 3 Cloud Run deployment!).",
            expectedOutput: "File frontend/.env.local created with NEXT_PUBLIC_API_URL=http://localhost:8000",
          },
        ],
        troubleshooting: [
          {
            symptom: "`npx shadcn@latest init` complains about peer dependencies on React 19",
            cause: "Older package cache or npm strict peer dependency check.",
            fix: "Re-run with `npx shadcn@latest init --force` or verify `package.json` uses the latest shadcn CLI.",
            verifyCommand: "dir components/ui",
          },
        ],
      },
      {
        id: "fe-step-4",
        title: "Step 4: Create the Typed API Client & Main App Layout",
        badge: "required",
        objective: "Build a single shared `lib/api.ts` wrapper and a responsive workspace shell (sidebar + top bar).",
        explanation: [
          "Every request from Next.js to FastAPI should pass through one helper (`frontend/lib/api.ts`) configured with `credentials: 'include'` so HttpOnly auth cookies are automatically sent and received.",
          "Then build `components/app-shell.tsx` with navigation links to Dashboard (`/`), Tasks (`/tasks`), Notes (`/notes`), Events (`/events`), AI Chat (`/chat`), and Settings (`/settings`).",
        ],
        codeBlocks: [
          {
            filename: "frontend/lib/api.ts",
            language: "typescript",
            badge: "required",
            description:
              "Centralized HTTP client with `credentials: 'include'` and consistent JSON error handling.",
            code: `const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\\/$/, "") || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = new Headers(options.headers);
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(\`\${API_BASE}\${path}\`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const detail =
      typeof errBody?.detail === "string"
        ? errBody.detail
        : \`Request failed with status \${res.status}\`;
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}`,
          },
          {
            filename: "frontend/components/app-shell.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Responsive sidebar navigation shell using Lucide icons and Next.js `<Link>`.",
            code: `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  Calendar,
  MessageSquare,
  Settings,
  Sparkles,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/events", label: "Calendar", icon: Calendar },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="hidden md:flex w-64 flex-col border-r bg-white p-4">
        <div className="flex items-center gap-2 px-2 py-3 mb-4">
          <Sparkles className="h-5 w-5 text-blue-600" />
          <span className="font-bold text-lg tracking-tight">Expert Assistant</span>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={\`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors \${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }\`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b bg-white px-4 md:px-8 flex items-center justify-between">
          <span className="font-semibold text-sm text-slate-600">
            Personal Workspace · Zero to Hero
          </span>
          <Link href="/auth" className="text-sm font-medium text-blue-600 hover:underline">
            Account
          </Link>
        </header>
        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}`,
          },
          {
            filename: "frontend/app/layout.tsx",
            language: "tsx",
            badge: "required",
            description: "Wrap all App Router pages inside `<AppShell>`.",
            code: `import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Expert Assistant",
  description: "Personal Workspace built during Zero to Hero Day 1",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={geist.className}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}`,
          },
        ],
        testingSteps: [
          "Import `<AppShell>` inside `frontend/app/layout.tsx` wrapping `{children}`.",
          "Run `npm run dev` and confirm the sidebar renders on desktop and the header displays cleanly.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-05-reusable-components",
          "Prompt 05 — Creating Reusable Components",
          "Use when building clean, typed UI cards, badges, or modal forms.",
          "Help me refine `frontend/components/app-shell.tsx` so it also includes a mobile drawer menu button on small screens using shadcn/ui and Lucide icons. Show exact changes and explain the responsive Tailwind classes."
        ),
      },
      {
        id: "fe-step-5",
        title: "Step 5: Build the Expert Assistant Dashboard",
        badge: "required",
        objective: "Create `frontend/app/page.tsx` with Welcome header, Today's overview, Task summary, Upcoming events, Recent notes, Quick actions, and summary widgets.",
        explanation: [
          "The dashboard gives participants an immediate command center when they sign in. Start with typed placeholder/live state that hydrates from `/api/tasks`, `/api/notes`, and `/api/events` once the backend is running in Section 08.",
        ],
        codeBlocks: [
          {
            filename: "frontend/app/page.tsx",
            language: "tsx",
            badge: "required",
            description: "Dashboard with overview widgets, quick actions, and live data fetch hooks.",
            code: `"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, CheckCircle2, CalendarClock, FileText, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { CalendarEvent, Note, Task } from "@/types/workspace";

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      apiFetch<Task[]>("/api/tasks"),
      apiFetch<Note[]>("/api/notes"),
      apiFetch<CalendarEvent[]>("/api/events"),
    ]).then(([tRes, nRes, eRes]) => {
      if (tRes.status === "fulfilled") setTasks(tRes.value);
      if (nRes.status === "fulfilled") setNotes(nRes.value);
      if (eRes.status === "fulfilled") setEvents(eRes.value);
      setLoading(false);
    });
  }, []);

  const pendingTasks = tasks.filter((t) => t.status !== "done");

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border bg-white p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome to Expert Assistant</h1>
          <p className="text-sm text-slate-600 mt-1">
            Today&apos;s overview: {pendingTasks.length} open tasks · {events.length} upcoming events · {notes.length} notes
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/tasks"><Plus className="h-4 w-4 mr-1" /> New Task</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/chat"><Sparkles className="h-4 w-4 mr-1" /> Ask AI</Link>
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Open Tasks</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : pendingTasks.length}</div>
            <p className="text-xs text-slate-500 mt-1">Synced from FastAPI + MongoDB</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <CalendarClock className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : events.length}</div>
            <p className="text-xs text-slate-500 mt-1">Deadlines &amp; sessions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Recent Notes</CardTitle>
            <FileText className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : notes.length}</div>
            <p className="text-xs text-slate-500 mt-1">Ready for Day 2 RAG indexing</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}`,
          },
        ],
        testingSteps: [
          "Visit http://localhost:3000. Before starting FastAPI, `Promise.allSettled` ensures the dashboard still renders gracefully with 0 counts instead of crashing.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-04-dashboard",
          "Prompt 04 — Building the Dashboard Widgets",
          "Use when adding Recent Notes and Upcoming Events preview lists to `app/page.tsx`.",
          "Inspect `frontend/app/page.tsx` and `frontend/types/workspace.ts`. Guide me step by step to add two preview cards below the summary grid: one showing the 3 most recent notes and one showing the next 3 upcoming events, with empty-state messages when arrays are empty."
        ),
      },
      {
        id: "fe-step-6",
        title: "Step 6: Build Task Management UI",
        badge: "required",
        objective: "Create `frontend/app/tasks/page.tsx` to create, filter, toggle status, and delete tasks via `/api/tasks`.",
        explanation: [
          "This page fetches the signed-in user's tasks on load, creates new tasks with title, priority, and optional due date, lets participants toggle completion (`todo` ↔ `done`), and removes tasks cleanly.",
        ],
        codeBlocks: [
          {
            filename: "frontend/app/tasks/page.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Complete Task Management UI wired to `GET`, `POST`, `PATCH`, and `DELETE /api/tasks`.",
            code: `"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiFetch, ApiError } from "@/lib/api";
import type { Task, TaskPriority, TaskStatus } from "@/types/workspace";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | TaskStatus>("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadTasks() {
    setLoading(true);
    try {
      const data = await apiFetch<Task[]>("/api/tasks");
      setTasks(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Please sign in at /auth to view and manage your tasks."
          : "Could not load tasks from FastAPI backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      const created = await apiFetch<Task>("/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          priority,
          status: "todo",
          due_date: dueDate || null,
        }),
      });
      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setDueDate("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    try {
      const updated = await apiFetch<Task>(\`/api/tasks/\${task.id}\`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch<void>(\`/api/tasks/\${id}\`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task.");
    }
  }

  const visibleTasks =
    filterStatus === "all" ? tasks : tasks.filter((t) => t.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-slate-600">Create, prioritize, and track your daily work.</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as "all" | TaskStatus)}
          className="h-9 rounded-md border bg-white px-3 text-sm"
        >
          <option value="all">All ({tasks.length})</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <Link href="/auth" className="font-semibold underline">Sign in</Link>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add a New Task</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <Input
              className="sm:col-span-6"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finish FastAPI Pydantic schemas"
              required
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="sm:col-span-2 h-9 rounded-md border bg-white px-3 text-sm"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="sm:col-span-2"
            />
            <Button type="submit" disabled={submitting} className="sm:col-span-2">
              <Plus className="h-4 w-4 mr-1" />
              {submitting ? "Saving..." : "Add"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-slate-500">Loading tasks...</p>
      ) : visibleTasks.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-sm text-slate-500">
            No tasks match this filter yet. Add your first task above.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {visibleTasks.map((task) => (
            <Card key={task.id}>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.status === "done"}
                    onChange={() =>
                      handleStatusChange(task, task.status === "done" ? "todo" : "done")
                    }
                    className="h-4 w-4 accent-blue-600"
                  />
                  <div className="min-w-0">
                    <p
                      className={
                        task.status === "done"
                          ? "line-through text-slate-400 font-medium"
                          : "font-medium"
                      }
                    >
                      {task.title}
                    </p>
                    {task.due_date ? (
                      <p className="text-xs text-slate-500">Due: {task.due_date}</p>
                    ) : null}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{task.priority}</Badge>
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                    className="h-8 rounded-md border bg-white px-2 text-xs"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(task.id)}
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}`,
          },
        ],
        testingSteps: [
          "Open http://localhost:3000/tasks after signing in at /auth.",
          "Create a task, change its status dropdown to `In Progress`, refresh the page, and confirm it persists.",
        ],
      },
      {
        id: "fe-step-7",
        title: "Step 7: Build Notes Management UI",
        badge: "required",
        objective: "Create `frontend/app/notes/page.tsx` with note creation, tag chips, live search, inline edit, and delete via `/api/notes`.",
        explanation: [
          "Participants write lecture or project notes with comma-separated tags (e.g. `fastapi, mongodb`) and filter them in real time. Notes stored here will also be searchable by Day 2 AI tools.",
        ],
        codeBlocks: [
          {
            filename: "frontend/app/notes/page.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Complete Notes Management UI supporting create, search, inline edit, and delete.",
            code: `"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiFetch, ApiError } from "@/lib/api";
import type { Note } from "@/types/workspace";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadNotes() {
    setLoading(true);
    try {
      const data = await apiFetch<Note[]>("/api/notes");
      setNotes(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Please sign in at /auth to manage your notes."
          : "Could not load notes from FastAPI backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim() || submitting) return;
    setSubmitting(true);
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const created = await apiFetch<Note>("/api/notes", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), content: content.trim(), tags }),
      });
      setNotes((prev) => [created, ...prev]);
      setTitle("");
      setContent("");
      setTagsInput("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note.");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(note: Note) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  }

  async function saveEdit(id: string) {
    try {
      const updated = await apiFetch<Note>(\`/api/notes/\${id}\`, {
        method: "PATCH",
        body: JSON.stringify({ title: editTitle.trim(), content: editContent.trim() }),
      });
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update note.");
    }
  }

  async function deleteNote(id: string) {
    try {
      await apiFetch<void>(\`/api/notes/\${id}\`, { method: "DELETE" });
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete note.");
    }
  }

  const filtered = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notes</h1>
          <p className="text-sm text-slate-600">Capture study notes and project ideas.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes or tags..."
            className="pl-9"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <Link href="/auth" className="font-semibold underline">Sign in</Link>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create a Note</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title (e.g. FastAPI CORS Rules)"
                required
              />
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags comma-separated (e.g. backend, day1)"
              />
            </div>
            <Textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note content..."
              required
            />
            <Button type="submit" disabled={submitting}>
              <Plus className="h-4 w-4 mr-1" />
              {submitting ? "Saving..." : "Save Note"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-slate-500">Loading notes...</p>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-sm text-slate-500">
            No notes found. Create one above to get started.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((note) => (
            <Card key={note.id}>
              <CardContent className="p-4 space-y-3">
                {editingId === note.id ? (
                  <div className="space-y-2">
                    <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                    <Textarea
                      rows={3}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(note.id)}>
                        <Check className="h-4 w-4 mr-1" /> Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                        <X className="h-4 w-4 mr-1" /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-base">{note.title}</h3>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => startEdit(note)}>
                          <Pencil className="h-4 w-4 text-slate-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteNote(note.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 whitespace-pre-wrap">{note.content}</p>
                    {note.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {note.tags.map((tag) => (
                          <Badge key={tag} variant="secondary">#{tag}</Badge>
                        ))}
                      </div>
                    ) : null}
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}`,
          },
        ],
        testingSteps: [
          "Open http://localhost:3000/notes, add a note with tags `day1, fastapi`, search by `fastapi`, edit it, and refresh to confirm persistence.",
        ],
      },
      {
        id: "fe-step-8",
        title: "Step 8: Build Calendar & Events UI",
        badge: "required",
        objective: "Create `frontend/app/events/page.tsx` to schedule, view chronologically, and delete events via `/api/events`.",
        explanation: [
          "Uses native `datetime-local` inputs converted to ISO strings so participants can track deadlines, workshop sessions, and reminders.",
        ],
        codeBlocks: [
          {
            filename: "frontend/app/events/page.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Complete Calendar & Events UI wired to `GET`, `POST`, and `DELETE /api/events`.",
            code: `"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar as CalendarIcon, MapPin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch, ApiError } from "@/lib/api";
import type { CalendarEvent } from "@/types/workspace";

export default function EventsPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    try {
      const data = await apiFetch<CalendarEvent[]>("/api/events");
      setEvents(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Please sign in at /auth to manage your calendar events."
          : "Could not load events from FastAPI backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !startsAt || submitting) return;
    setSubmitting(true);
    try {
      const created = await apiFetch<CalendarEvent>("/api/events", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          starts_at: new Date(startsAt).toISOString(),
          location: location.trim() || null,
          description: description.trim() || null,
        }),
      });
      setEvents((prev) =>
        [...prev, created].sort((a, b) => a.starts_at.localeCompare(b.starts_at))
      );
      setTitle("");
      setStartsAt("");
      setLocation("");
      setDescription("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create event.");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteEvent(id: string) {
    try {
      await apiFetch<void>(\`/api/events/\${id}\`, { method: "DELETE" });
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Calendar &amp; Events</h1>
        <p className="text-sm text-slate-600">Track upcoming deadlines, labs, and milestones.</p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <Link href="/auth" className="font-semibold underline">Sign in</Link>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Schedule an Event</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title (e.g. Day 1 Checkpoint Demo)"
              required
            />
            <Input
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              required
            />
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (optional, e.g. Seminar Hall)"
            />
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
            />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                <Plus className="h-4 w-4 mr-1" />
                {submitting ? "Scheduling..." : "Add Event"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-slate-500">Loading events...</p>
      ) : events.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-sm text-slate-500">
            No upcoming events scheduled yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => (
            <Card key={ev.id}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-semibold">{ev.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <CalendarIcon className="h-3.5 w-3.5 text-blue-600" />
                      {new Date(ev.starts_at).toLocaleString()}
                    </span>
                    {ev.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        {ev.location}
                      </span>
                    ) : null}
                  </div>
                  {ev.description ? (
                    <p className="text-xs text-slate-500">{ev.description}</p>
                  ) : null}
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteEvent(ev.id)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}`,
          },
        ],
        testingSteps: [
          "Open http://localhost:3000/events, schedule an event, and verify it appears sorted by date and persists after refresh.",
        ],
      },
      {
        id: "fe-step-9",
        title: "Step 9: Build Settings & Workspace Preferences UI",
        badge: "required",
        objective: "Create `frontend/app/settings/page.tsx` to read and update `/api/preferences` and display/sign out the current user via `/api/auth/me` and `/api/auth/logout`.",
        explanation: [
          "Preferences are stored per user in MongoDB (`preferences` collection). `GET /api/preferences` automatically returns defaults on first visit and `PATCH /api/preferences` saves changes.",
        ],
        codeBlocks: [
          {
            filename: "frontend/app/settings/page.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Complete Settings & Preferences page wired to `/api/preferences` and `/api/auth/me`.",
            code: `"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch, ApiError } from "@/lib/api";
import type { TaskPriority, User, WorkspacePreferences } from "@/types/workspace";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [prefs, setPrefs] = useState<WorkspacePreferences>({
    theme: "light",
    compact_mode: false,
    default_task_priority: "medium",
    daily_digest_enabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<User>("/api/auth/me"),
      apiFetch<WorkspacePreferences>("/api/preferences"),
    ])
      .then(([me, loadedPrefs]) => {
        setUser(me);
        setPrefs(loadedPrefs);
        setError(null);
      })
      .catch((err) => {
        setError(
          err instanceof ApiError && err.status === 401
            ? "Please sign in at /auth to manage workspace settings."
            : "Could not load preferences from backend."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const updated = await apiFetch<WorkspacePreferences>("/api/preferences", {
        method: "PATCH",
        body: JSON.stringify(prefs),
      });
      setPrefs(updated);
      setStatusMsg("Preferences saved to MongoDB!");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save preferences.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await apiFetch<{ success: boolean }>("/api/auth/logout", { method: "POST" });
    router.push("/auth");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Workspace Settings</h1>
        <p className="text-sm text-slate-600">Customize defaults and manage your session.</p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <Link href="/auth" className="font-semibold underline">Sign in</Link>
        </div>
      ) : null}

      {user ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Signed-in Account</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm">
              <p className="font-semibold">{user.full_name}</p>
              <p className="text-slate-500">{user.email}</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" /> Sign Out
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!loading && !error ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="pref-theme" className="font-medium">Theme</label>
                <select
                  id="pref-theme"
                  value={prefs.theme}
                  onChange={(e) =>
                    setPrefs((p) => ({
                      ...p,
                      theme: e.target.value as WorkspacePreferences["theme"],
                    }))
                  }
                  className="h-9 rounded-md border bg-white px-3"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-4">
                <label htmlFor="pref-priority" className="font-medium">Default Task Priority</label>
                <select
                  id="pref-priority"
                  value={prefs.default_task_priority}
                  onChange={(e) =>
                    setPrefs((p) => ({
                      ...p,
                      default_task_priority: e.target.value as TaskPriority,
                    }))
                  }
                  className="h-9 rounded-md border bg-white px-3"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <span className="font-medium">Compact List Mode</span>
                <input
                  type="checkbox"
                  checked={prefs.compact_mode}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, compact_mode: e.target.checked }))
                  }
                  className="h-4 w-4 accent-blue-600"
                />
              </label>

              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <span className="font-medium">Daily Digest Summary</span>
                <input
                  type="checkbox"
                  checked={prefs.daily_digest_enabled}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, daily_digest_enabled: e.target.checked }))
                  }
                  className="h-4 w-4 accent-blue-600"
                />
              </label>

              {statusMsg ? (
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md p-2.5">
                  {statusMsg}
                </p>
              ) : null}

              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4 mr-1" />
                {saving ? "Saving..." : "Save Preferences"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}`,
          },
        ],
        testingSteps: [
          "Open http://localhost:3000/settings, change Default Task Priority to `High`, click Save Preferences, refresh, and verify `High` stays selected.",
        ],
      },
      {
        id: "fe-step-10",
        title: "Step 10: Build the AI Assistant Chat Interface Shell",
        badge: "required",
        objective: "Create `frontend/app/chat/page.tsx` with conversation history, message bubbles, file attachment button, loading state, and Day 2 readiness banner.",
        explanation: [
          "On Day 1, we build and test the complete Chat UI, file upload trigger, loading/error states, and message list. On Day 2, the AI Team connects this UI to Gemini / RAG retrieval / tool calling without needing to rewrite the frontend layout.",
          "See Section 11 (AI Workspace Preparation) for the full chat component code and Day 2 integration contract.",
        ],
        testingSteps: [
          "Navigate between `/`, `/tasks`, `/notes`, `/events`, `/chat`, and `/settings` using the sidebar.",
          "Confirm `npm run build` in `frontend/` compiles with zero TypeScript errors.",
        ],
      },
    ],
    checklist: [
      { id: "s04-init", label: "Created Next.js 16 project in `frontend/` and verified http://localhost:3000" },
      { id: "s04-shadcn", label: "Installed shadcn/ui components, Lucide icons, and `.env.local`" },
      { id: "s04-shell", label: "Built `lib/api.ts`, `types/workspace.ts`, and `components/app-shell.tsx`" },
      { id: "s04-pages", label: "Built Dashboard, Tasks, Notes, Events, Settings, and Chat UI routes" },
    ],
  },
];
