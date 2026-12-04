# 🚀 Day 1 Master Execution Plan: Prompt-Driven Full-Stack

> **Event:** Dev to Cloud: Zero to Hero  
> **Theme:** Day 1 — BUILD (Client–Server–Database Pipeline)  
> **Approach:** Prompt-Driven Architecture & Feature Injection (No Blank-Slate Live Coding)

---

## 1. Core Architectural Mental Model (What Students Must Learn)

Even though AI assists in generating code, students must clearly understand the 3-tier boundary:

```
[ Browser / Next.js 16 ]  ── HTTP Request ──►  [ FastAPI Server ]  ── BSON Driver ──►  [ MongoDB Atlas ]
       (Port 3000)                                (Port 8000)                                (Cloud DB)
  • UI State & Forms                        • Request Validation (Pydantic)             • Collections & Documents
  • Network Calls (Fetch Client)            • Route Handlers & Business Logic           • Async I/O (PyMongo/Motor)
  • Session Token Storage                   • Auth Dependency & JWT Verification        • User-Scoped Isolation
```

### The 5 Essential Concepts to Cover:
1. **The Network Boundary & Request-Response Cycle**: The frontend and backend live in separate runtimes. Tracing data from button click → JSON payload → HTTP POST → Server validation → Database insert → Response.
2. **Contract-Driven Validation (Pydantic & TypeScript)**: Why input must be validated at the boundary. If the client sends `"priority": "super-urgent"`, Pydantic rejects it with `422 Unprocessable Entity`.
3. **Asynchronous Non-Blocking I/O**: Why Python uses `async def` and `await db["tasks"].insert_one()` so server performance doesn't bottleneck while waiting for the cloud database.
4. **CORS (Cross-Origin Resource Sharing)**: Why browsers block port 3000 from calling port 8000 by default, and how the backend safely whitelists trusted origins.
5. **Zero-Trust Security & Data Isolation**: Why we never pass `user_id` in a JSON request body. The user identity is extracted securely on the server from the signed authentication token.

---

## 2. Pre-Built Starter Scaffold (`day1-start`) vs. Student Work

To prevent spending time on CSS, forms, and boilerplate layout, the repo is divided:

```
expert-assistant/
├── frontend/
│   ├── components/       <-- 100% PRE-BUILT (Navbar, Sidebar, Modals, Task Cards, UI)
│   ├── app/              <-- 100% PRE-BUILT (All pages, routing, layouts)
│   └── lib/api/tasks.ts  <-- 🔴 EMPTY (Student implements fetch client here)
└── backend/
    ├── core/             <-- 100% PRE-BUILT (CORS, DB connection lifecycle, config)
    ├── main.py           <-- 100% PRE-BUILT (Server entry point)
    └── api/v1/tasks.py   <-- 🔴 EMPTY (Student builds schemas & routes here)
```

- **Pre-Built (100%)**: Responsive layout, Tailwind CSS, shadcn/ui components, task cards, empty mock state, MongoDB connection setup, CORS middleware.
- **Student Work (3 Targeted Labs)**:
  - **Lab 1**: Write the FastAPI Task router + Pydantic schemas.
  - **Lab 2**: Write the Next.js API client and connect the frontend modal form.
  - **Lab 3**: Protect the route with an authentication dependency.

---

## 3. The Git Branch Safety Net (Zero-Stall Protocol)

```
day1-start ──────────► day1-checkpoint-1 ──────────► day1-checkpoint-2 ──────────► day1-complete
(Empty stubs + UI)     (FastAPI CRUD working)        (Frontend Form Connected)      (Auth & Security Added)
```

| Branch Name | What Works on This Branch | When a Student Uses It |
| :--- | :--- | :--- |
| **`day1-start`** | 100% complete UI, Tailwind, dummy mock data, empty backend route stubs. | **Start of Session**: Every student clones and runs this. |
| **`day1-checkpoint-1`** | Pydantic schemas, `POST /api/tasks`, `GET /api/tasks` working in FastAPI & Swagger UI. | **End of Lab 1**: Any student whose backend didn't compile or connect to Mongo switches here. |
| **`day1-checkpoint-2`** | Next.js API client connected. Creating a task in the UI saves to MongoDB and updates dashboard. | **End of Lab 2**: Any student whose frontend fetch or state didn't update switches here. |
| **`day1-complete`** | Full Auth with JWT, user data isolation, error toasts, AI Chat placeholder UI ready for Day 2. | **End of Day 1**: Final working state every student pushes to their GitHub. |

> **Mentor Rescue Command (under 10 seconds):**
> ```bash
> git stash
> git checkout day1-checkpoint-X
> ```

---

## 4. The 3 Prompt-Driven Labs (Hands-on Core)

Teach students the **4-Part Prompt Engineering Formula**:  
`[Role]` + `[Context & Stack]` + `[Specific Task]` + `[Strict Constraints]`

---

### 🧪 LAB 1: The Backend Task Route (FastAPI + Pydantic + PyMongo)
**Target File**: `backend/app/api/v1/endpoints/tasks.py`  
**Time**: 45 minutes  
**Teaching Point**: Open `http://localhost:8000/docs` to show automatic Swagger UI generation from Pydantic schemas.

#### 📝 Prompt Recipe 1:
```text
Act as a Senior Python Backend Engineer using FastAPI and PyMongo Async.

Context:
- Existing FastAPI app with MongoDB Atlas.
- Database access is available via `db = request.app.state.db`.

Task:
Write the router module for task management with:
1. Pydantic Schemas:
   - TaskBase: title (str, min 1 char), description (optional str), priority (Literal['low', 'medium', 'high']), status (Literal['pending', 'completed'])
   - TaskCreate: inherits TaskBase
   - TaskResponse: inherits TaskBase, id (str), user_id (str), created_at (datetime)
2. API Endpoints:
   - POST /api/tasks: Inserts into MongoDB "tasks" collection, sets default user_id="demo_user", returns TaskResponse with 201 Created.
   - GET /api/tasks: Queries all tasks matching user_id="demo_user", returns List[TaskResponse].

Constraints:
- Use async/await syntax with PyMongo (e.g., await db["tasks"].insert_one(...)).
- Convert MongoDB `_id` (ObjectId) to string `id`.
- Do NOT generate full server setup or main.py. Only output the router and schemas.
```

#### Verification:
1. Refresh `http://localhost:8000/docs`.
2. Click `POST /api/tasks` → **Try it out** → Execute.
3. Verify **Status 201** with the generated task ID. Open MongoDB Atlas and confirm document insertion.

---

### 🧪 LAB 2: Connecting the Frontend Form (Next.js + TypeScript)
**Target File**: `frontend/lib/api/tasks.ts`  
**Time**: 45 minutes  
**Teaching Point**: Open Chrome DevTools → **Network Tab** to show how client applications communicate with APIs via HTTP requests.

#### 📝 Prompt Recipe 2:
```text
Act as a Senior Next.js (App Router) and TypeScript Engineer.

Context:
- Backend endpoint: POST http://localhost:8000/api/tasks
- Accepts JSON: { "title": string, "description": string, "priority": "low"|"medium"|"high", "status": "pending"|"completed" }
- Base URL is configured in process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

Task:
1. Define TypeScript interfaces for TaskInput and TaskItem.
2. Write an exported async function `createTask(payload: TaskInput): Promise<TaskItem>` using native `fetch`.
3. Handle non-2xx HTTP responses by throwing an Error with the server's error message.
4. Write an exported async function `getTasks(): Promise<TaskItem[]>` to fetch user tasks.

Constraints:
- Use strict TypeScript (no `any`).
- Include headers: { 'Content-Type': 'application/json' }.
- Output clean, modular functions ready to import into a React component.
```

#### Verification:
1. Open the UI on `http://localhost:3000`.
2. Click **"New Task"** → Type title → Click Submit.
3. The modal closes, the dashboard updates immediately, and the task persists across page refreshes.

---

### 🧪 LAB 3: Security, Auth Guard & User Isolation
**Target Files**: `backend/app/core/dependencies.py` & `backend/app/api/v1/endpoints/tasks.py`  
**Time**: 40 minutes  
**Teaching Point**: Explain why hardcoding `user_id="demo_user"` is insecure and how JWT authentication protects private user data.

#### 📝 Prompt Recipe 3:
```text
Act as a Security Specialist for FastAPI.

Context:
- Working FastAPI and MongoDB Atlas setup.
- Incoming requests carry a JWT in the `Authorization: Bearer <token>` header.

Task:
1. Write a dependency function `get_current_user(token: str = Depends(oauth2_scheme))` that:
   - Decodes the JWT token.
   - Extracts the `sub` (user_id).
   - If invalid or expired, raises HTTPException(status_code=401, detail="Invalid session").
   - Returns a User dict { "user_id": str, "email": str }.
2. Show how to update `POST /api/tasks` and `GET /api/tasks` to accept `current_user = Depends(get_current_user)` and scope MongoDB queries to `current_user["user_id"]`.

Constraints:
- Use PyJWT or python-jose.
- Provide clear error handling for missing/malformed tokens.
```

#### Verification:
1. In Swagger UI (`/docs`), calling `GET /api/tasks` without authorization returns **401 Unauthorized**.
2. Click **Authorize** in Swagger (or log in via the Next.js UI) → Retest → returns **200 OK** with user-scoped tasks.

---

## 5. Minute-by-Minute Session Schedule (3.5 Hours)

| Time | Duration | Stage Action | Student / Floor Action | Branch Sync |
| :--- | :--- | :--- | :--- | :--- |
| **00:00 – 00:25** | 25 min | **Live Architecture Demo**: Show finished app running. Explain 3-tier system design. | Students observe goal. Mentors ensure Wi-Fi connectivity. | — |
| **00:25 – 00:45** | 20 min | **Engine Boot**: Guide cloning, `.env` setup, and running `npm run dev:all`. | Every student verifies dashboard running on `localhost:3000`. | `day1-start` |
| **00:45 – 01:25** | 40 min | **Lab 1 Walkthrough**: Present Prompt Recipe 1. Explain Pydantic validation & async Mongo syntax. | Students run Prompt 1, inspect code, paste into `tasks.py`, test in `/docs`. | **`day1-checkpoint-1`** |
| **01:25 – 01:40** | 15 min | **Reset / Break**: Open Q&A from stage. | Mentors sync any lagging students using `git checkout day1-checkpoint-1`. | — |
| **01:40 – 02:20** | 40 min | **Lab 2 Walkthrough**: Present Prompt Recipe 2. Explain Network tab, fetch requests, and CORS. | Students run Prompt 2, wire form in UI, verify task saves in MongoDB Atlas. | **`day1-checkpoint-2`** |
| **02:20 – 02:55** | 35 min | **Lab 3 Walkthrough**: Present Prompt Recipe 3. Explain JWTs, token extraction, and data isolation. | Students lock routes with `Depends(get_current_user)`, test 401 vs 200. | **`day1-complete`** |
| **02:55 – 03:15** | 20 min | **Interactive Challenge**: Prompting exercise: Add a custom field (e.g. `due_date`, `tag`) to the model. | Students prompt on their own to extend their schemas. | — |
| **03:15 – 03:30** | 15 min | **Wrap & Teaser**: Verify GitHub push. Preview Day 2 RAG & Vector Search integration. | Students run: `git add . && git commit -m "Day 1 Complete" && git push origin main`. | `day1-complete` |

---

## 6. Top 4 Technical Traps & 10-Second Fixes

| Problem | Cause | Immediate Hall Fix |
| :--- | :--- | :--- |
| **CORS Error in Browser Console** | Frontend (`:3000`) calling Backend (`:8000`) without matching origin. | Ensure `backend/app/core/config.py` includes `origins = ["http://localhost:3000", "http://127.0.0.1:3000"]` with `allow_credentials=True`. |
| **MongoDB Atlas Timeout (`ServerSelectionTimeoutError`)** | College Wi-Fi blocking port 27017, or IP not whitelisted. | 1. Ensure Atlas Network Access allows `0.0.0.0/0`.<br/>2. If Wi-Fi blocks port 27017, connect laptop to phone hotspot for 1 minute to verify. |
| **Python Virtualenv / PATH Error (Windows)** | Python not added to system PATH during installation. | In VS Code: press `Ctrl+Shift+P` → **Python: Select Interpreter** → Point directly to installed Python executable. |
| **Port Conflict (`EADDRINUSE :3000` or `:8000`)** | Previous background process didn't terminate. | **Windows**: `npx kill-port 3000 8000`<br/>**macOS**: `kill -9 $(lsof -ti:3000,8000)` |

---

## 7. Definition of Day 1 Success

When Day 1 ends:
1. Every student has a **working full-stack app running locally on their machine**.
2. They understand the complete data pipeline: **React Form → FastAPI REST Endpoint → MongoDB Atlas Database**.
3. They learned **real-world prompt engineering** (context, schemas, constraints) instead of manual syntax hunting.
4. Their repository is pushed to GitHub, with the **AI Assistant interface ready for Day 2 vector search injection**.