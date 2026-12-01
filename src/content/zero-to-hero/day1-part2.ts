import { createMentorPrompt } from "./prompts-helper";
import type { HandbookModule } from "./types";

export const day1Part2Modules: HandbookModule[] = [
  // =========================================================================
  // SECTION 05 — Backend Development (FastAPI + PyMongo Async)
  // =========================================================================
  {
    id: "section-05",
    slug: "backend",
    navLabel: "05 · Backend Development",
    sectionNumber: "05",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Backend Development (FastAPI + PyMongo Async)",
    shortExplanation:
      "Build your Python FastAPI backend step by step: create the exact folder tree, verify FastAPI boots cleanly first, then add MongoDB Atlas and your REST API routers.",
    estimatedMinutes: 75,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Section 03 completed", "Python 3.11+ installed"],
    implementationStatus: "required",
    sections: [
      {
        id: "be-steps-1-to-4",
        title: "Steps 1–4: Create backend/, Activate .venv & Install Packages",
        badge: "required",
        objective: "Set up an isolated Python virtual environment inside `expert-assistant/backend` and install FastAPI + PyMongo Async.",
        explanation: [
          "Think of `.venv` as a private toolbox just for this project. Every time you open a NEW terminal for the backend, you must activate `.venv` first so `uvicorn` and `pymongo` are found.",
          "Important: We use PyMongo 4.9+ (`pymongo.AsyncMongoClient`) directly. Do NOT install `motor` — PyMongo now has built-in async support.",
        ],
        commands: [
          {
            label: "Steps 1–2: Create backend/ folder and .venv inside expert-assistant/",
            windowsPowershell:
              "cd expert-assistant\nmkdir backend\ncd backend\npython -m venv .venv",
            windowsCmd:
              "cd expert-assistant && mkdir backend && cd backend && python -m venv .venv",
            macLinux:
              "cd expert-assistant && mkdir -p backend && cd backend && python3 -m venv .venv",
            explanation:
              "Make sure you are inside `expert-assistant/` (next to `frontend/`), NOT inside `frontend/`!",
            expectedOutput: "(completes quietly; `backend/.venv` folder now exists)",
          },
          {
            label: "Step 3: Activate the Virtual Environment (Run this in EVERY new backend terminal)",
            windowsPowershell: ".\\.venv\\Scripts\\Activate.ps1",
            windowsCmd: ".venv\\Scripts\\activate.bat",
            macLinux: "source .venv/bin/activate",
            explanation:
              "Look for `(.venv)` at the start of your prompt. If you do not see `(.venv)`, packages will install to the wrong place.",
            expectedOutput: "(.venv) PS D:\\expert-assistant\\backend>",
          },
          {
            label: "Step 4: Install FastAPI, PyMongo Async, Auth & Upload Packages",
            command:
              'pip install "fastapi[standard]" "pymongo>=4.9" pydantic-settings bcrypt pyjwt python-multipart\npip freeze > requirements.txt',
            explanation:
              "Installs FastAPI + Uvicorn (`fastapi[standard]`), MongoDB async driver (`pymongo>=4.9`), `.env` loader (`pydantic-settings`), password hashing (`bcrypt`), JWT tokens (`pyjwt`), and file uploads (`python-multipart`).",
            expectedOutput: "Successfully installed fastapi pymongo pydantic-settings bcrypt pyjwt python-multipart ...",
          },
        ],
        troubleshooting: [
          {
            symptom: "PowerShell blocks Activate.ps1 with `running scripts is disabled on this system`",
            cause: "Windows PowerShell blocks local `.ps1` scripts by default.",
            fix: "Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once, then run `.\\.venv\\Scripts\\Activate.ps1` again.",
            verifyCommand: "Get-ExecutionPolicy -Scope CurrentUser",
          },
        ],
        aiPrompt: createMentorPrompt(
          "prompt-06-fastapi-project",
          "Prompt 06 — Creating & Structuring the FastAPI Project",
          "Use when setting up `backend/` or verifying your `.venv` and `requirements.txt`.",
          "Guide me through setting up a clean `backend/` FastAPI project using Python 3.11+, `pymongo.AsyncMongoClient` (not Motor), and `pydantic-settings`. Explain why each folder (`app/core`, `app/db`, `app/schemas`, `app/services`, `app/routers`) exists before writing code."
        ),
      },
      {
        id: "be-step-5-6",
        title: "Steps 5–6: Create the Exact Folder Tree & Config Files",
        badge: "required",
        objective: "Create every backend folder and `__init__.py` file in one command so Python imports never fail.",
        explanation: [
          "90% of beginner FastAPI startup errors happen because a file was saved in the wrong folder or a folder is missing `__init__.py`. Run the command below inside `expert-assistant/backend` to create the exact folder tree cleanly:",
        ],
        commands: [
          {
            label: "Step 5: Create all app/ subfolders and __init__.py files",
            windowsPowershell:
              "mkdir app, app\\core, app\\db, app\\schemas, app\\services, app\\routers, uploads -Force | Out-Null\nNew-Item -ItemType File -Force app\\__init__.py, app\\core\\__init__.py, app\\db\\__init__.py, app\\schemas\\__init__.py, app\\services\\__init__.py, app\\routers\\__init__.py | Out-Null",
            windowsCmd:
              "mkdir app\\core app\\db app\\schemas app\\services app\\routers uploads && type nul > app\\__init__.py && type nul > app\\core\\__init__.py && type nul > app\\db\\__init__.py && type nul > app\\schemas\\__init__.py && type nul > app\\services\\__init__.py && type nul > app\\routers\\__init__.py",
            macLinux:
              "mkdir -p app/core app/db app/schemas app/services app/routers uploads && touch app/__init__.py app/core/__init__.py app/db/__init__.py app/schemas/__init__.py app/services/__init__.py app/routers/__init__.py",
            explanation:
              "Empty `__init__.py` files tell Python that `app`, `app.core`, `app.db`, `app.schemas`, `app.services`, and `app.routers` are importable packages.",
            expectedOutput:
              "Folder tree inside backend/: app/ (core, db, schemas, services, routers), uploads/, .venv/",
          },
        ],
        bulletPoints: [
          "`backend/.env` -> Holds your secret MongoDB Atlas connection string (`MONGODB_URI`) and `JWT_SECRET_KEY`. Must sit directly inside `backend/`, NOT inside `backend/app/`!",
          "`app/core/config.py` -> Reads `backend/.env` safely so any file can use `settings.MONGODB_URI`.",
          "`app/db/mongo.py` -> Connects to MongoDB Atlas once when FastAPI starts and closes cleanly on shutdown.",
          "`app/schemas/*.py` -> Validates incoming JSON from the frontend before it touches the database.",
          "`app/services/*.py` -> Helper logic like password hashing and JWT token signing.",
          "`app/dependencies.py` -> Checks the user's `HttpOnly` cookie on every protected route.",
          "`app/routers/*.py` -> API endpoints (`/api/auth`, `/api/tasks`, `/api/notes`, `/api/events`, `/api/preferences`, `/api/documents`).",
          "`app/main.py` -> Entry point that combines CORS + database + all routers.",
        ],
        codeBlocks: [
          {
            filename: "backend/app/core/config.py",
            language: "python",
            badge: "required",
            description:
              "Reads `backend/.env`. Supports both `http://localhost:3000` and `http://localhost:3001` by default so CORS works even if Next.js picks port 3001.",
            code: `from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Expert Assistant API"
    MONGODB_URI: str
    MONGODB_DB_NAME: str = "expert_assistant"
    JWT_SECRET_KEY: str = "change-me-in-env-32-chars-minimum"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    FRONTEND_ORIGINS: str = "http://localhost:3000,http://localhost:3001"
    UPLOAD_DIR: str = "uploads"
    COOKIE_SECURE: bool = False  # Keep False on http://localhost; True on HTTPS (Day 3)

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.FRONTEND_ORIGINS.split(",") if o.strip()]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()`,
          },
          {
            filename: "backend/.env",
            language: "dotenv",
            badge: "required",
            description:
              "Create this file directly inside `backend/.env` (NOT `.env.txt`!). Replace `<db_user>`, `<db_password>`, and `<cluster>` in Section 06 with your real MongoDB Atlas values.",
            code: `MONGODB_URI=mongodb+srv://<db_user>:<db_password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=expert_assistant
JWT_SECRET_KEY=gdg-vcet-day1-super-secret-jwt-key-2026
FRONTEND_ORIGINS=http://localhost:3000,http://localhost:3001
COOKIE_SECURE=false`,
          },
        ],
      },
      {
        id: "be-step-7-to-9",
        title: "Steps 7–9: PyMongo Async Database Layer & Safe Health Check",
        badge: "required",
        objective: "Connect FastAPI to MongoDB Atlas using `AsyncMongoClient` and build `/api/health` with clear diagnostics.",
        explanation: [
          "Before building tasks or notes, we create `app/db/mongo.py` and `app/main.py` with one job: start FastAPI, ping MongoDB Atlas, and tell you clearly at `http://localhost:8000/api/health` whether the database is connected.",
          "Notice: If MongoDB Atlas credentials or IP access aren't ready yet, this code logs a clear warning instead of crashing silently, and `/api/health` tells you the exact error!",
        ],
        callout: {
          tone: "info",
          title: "Do Section 06 Before Testing Database Connection",
          body: "Make sure you complete Section 06 (creating your MongoDB Atlas cluster and pasting your real `MONGODB_URI` into `backend/.env`) before expecting `\"database\": \"connected\"`.",
        },
        codeBlocks: [
          {
            filename: "backend/app/db/mongo.py",
            language: "python",
            badge: "required",
            description:
              "Async MongoDB connection manager using native `pymongo.AsyncMongoClient` (NOT Motor).",
            code: `from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from app.core.config import settings


class MongoManager:
    client: AsyncMongoClient | None = None
    db: AsyncDatabase | None = None
    last_error: str | None = None


mongo = MongoManager()


async def connect_to_mongo() -> None:
    if "<db_password>" in settings.MONGODB_URI or "<cluster>" in settings.MONGODB_URI:
        mongo.last_error = "Placeholder MONGODB_URI detected in backend/.env. Replace it with your Atlas URI."
        print(f"[WARNING] {mongo.last_error}")
        return

    try:
        mongo.client = AsyncMongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
        mongo.db = mongo.client[settings.MONGODB_DB_NAME]
        await mongo.client.admin.command("ping")
        mongo.last_error = None
        print("[OK] Connected to MongoDB Atlas!")
    except Exception as exc:
        mongo.last_error = str(exc)
        print(f"[ERROR] MongoDB connection failed: {mongo.last_error}")


async def close_mongo_connection() -> None:
    if mongo.client is not None:
        await mongo.client.close()
        mongo.client = None
        mongo.db = None


def get_db() -> AsyncDatabase:
    if mongo.db is None:
        raise RuntimeError(
            mongo.last_error or "Database is not connected. Check backend/.env MONGODB_URI."
        )
    return mongo.db`,
          },
          {
            filename: "backend/app/main.py",
            language: "python",
            badge: "required",
            description:
              "Starter `main.py` for testing `/api/health` and Swagger UI first. (We add the other routers at the end of Step 16.)",
            code: `from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.mongo import close_mongo_connection, connect_to_mongo, mongo


@asynccontextmanager
async def lifespan(_: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(title=settings.APP_NAME, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/api/health", tags=["Health"])
async def health_check():
    if mongo.client is None:
        return {
            "status": "degraded",
            "database": "disconnected",
            "detail": mongo.last_error or "MongoDB client not initialized.",
        }
    try:
        await mongo.client.admin.command("ping")
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        return {
            "status": "degraded",
            "database": "error",
            "detail": str(exc),
        }`,
          },
        ],
        commands: [
          {
            label: "Start the FastAPI server from inside backend/ (with .venv active)",
            command: "uvicorn app.main:app --reload --port 8000",
            explanation:
              "Once started, open http://localhost:8000/api/health and http://localhost:8000/docs in your browser.",
            expectedOutput:
              "INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)\n[OK] Connected to MongoDB Atlas!",
          },
        ],
        testingSteps: [
          "1. Open http://localhost:8000/api/health in your browser.",
          "2. If `database` says `\"connected\"`, your backend + MongoDB Atlas setup is 100% working!",
          "3. If `database` says `\"disconnected\"` or `\"error\"`, read the `detail` message right in the browser and follow Section 06 to fix your Atlas URI or IP access.",
          "4. Open http://localhost:8000/docs to verify Swagger UI loads.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-09-pymongo-async",
          "Prompt 09 — Connecting MongoDB Using PyMongo Async",
          "Use if `/api/health` shows `disconnected` or you need help creating indexes with `AsyncMongoClient`.",
          "Inspect `backend/app/db/mongo.py` and `backend/app/main.py`. Explain how `pymongo.AsyncMongoClient` differs from the legacy `motor` library, and help me diagnose why `/api/health` returned: [PASTE /api/health JSON]."
        ),
      },
      {
        id: "be-step-10-to-16",
        title: "Steps 10–16: Schemas, CRUD Routers, Auth, Validation & Uploads",
        badge: "required",
        objective: "Add the complete Pydantic schemas and protected endpoints for Tasks, Notes, Events, Preferences, Auth, and File Uploads.",
        explanation: [
          "Now that FastAPI + MongoDB are talking, create these router files inside `backend/app/routers/` (plus the Auth files in Section 09 and Documents router in Section 10), then update `backend/app/main.py` at the bottom of this step to mount all routers.",
          "Every route uses `current_user: dict = Depends(get_current_user)` so only logged-in users can read/write data, and every query filters by `owner_id: current_user['id']`.",
        ],
        codeBlocks: [
          {
            filename: "backend/app/schemas/task.py",
            language: "python",
            badge: "required",
            description: "Pydantic v2 schemas matching `frontend/types/workspace.ts`.",
            code: `from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field

TaskStatus = Literal["todo", "in_progress", "done"]
TaskPriority = Literal["low", "medium", "high"]


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    due_date: Optional[str] = None
    category_id: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[str] = None
    category_id: Optional[str] = None


class TaskOut(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    status: TaskStatus
    priority: TaskPriority
    due_date: Optional[str] = None
    category_id: Optional[str] = None
    owner_id: str
    created_at: datetime
    updated_at: datetime`,
          },
          {
            filename: "backend/app/routers/tasks.py",
            language: "python",
            badge: "required",
            description:
              "Protected CRUD router for `/api/tasks` enforcing `owner_id` isolation and ObjectId validation.",
            code: `from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from app.db.mongo import get_db
from app.dependencies import get_current_user
from app.schemas.task import TaskCreate, TaskOut, TaskUpdate

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])


def serialize_task(doc: dict) -> TaskOut:
    return TaskOut(
        id=str(doc["_id"]),
        title=doc["title"],
        description=doc.get("description"),
        status=doc["status"],
        priority=doc["priority"],
        due_date=doc.get("due_date"),
        category_id=doc.get("category_id"),
        owner_id=doc["owner_id"],
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


def parse_object_id(raw_id: str) -> ObjectId:
    if not ObjectId.is_valid(raw_id):
        raise HTTPException(status_code=400, detail="Invalid resource ID format.")
    return ObjectId(raw_id)


@router.get("", response_model=list[TaskOut])
async def list_tasks(current_user: dict = Depends(get_current_user)):
    db = get_db()
    cursor = db.tasks.find({"owner_id": current_user["id"]}).sort("created_at", -1)
    docs = await cursor.to_list(length=200)
    return [serialize_task(d) for d in docs]


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
async def create_task(payload: TaskCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    now = datetime.now(timezone.utc)
    doc = {
        **payload.model_dump(),
        "owner_id": current_user["id"],
        "created_at": now,
        "updated_at": now,
    }
    result = await db.tasks.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize_task(doc)


@router.get("/{task_id}", response_model=TaskOut)
async def get_task(task_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    oid = parse_object_id(task_id)
    doc = await db.tasks.find_one({"_id": oid, "owner_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Task not found.")
    return serialize_task(doc)


@router.patch("/{task_id}", response_model=TaskOut)
async def update_task(task_id: str, payload: TaskUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    oid = parse_object_id(task_id)
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided for update.")
    updates["updated_at"] = datetime.now(timezone.utc)

    doc = await db.tasks.find_one_and_update(
        {"_id": oid, "owner_id": current_user["id"]},
        {"$set": updates},
        return_document=True,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Task not found.")
    return serialize_task(doc)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    oid = parse_object_id(task_id)
    result = await db.tasks.delete_one({"_id": oid, "owner_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found.")`,
          },
          {
            filename: "backend/app/routers/notes.py",
            language: "python",
            badge: "required",
            description:
              "Protected CRUD router for `/api/notes` matching Step 7 (`frontend/app/notes/page.tsx`).",
            code: `from datetime import datetime, timezone
from typing import Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.db.mongo import get_db
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/notes", tags=["Notes"])


class NoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    content: str = Field(..., min_length=1, max_length=10000)
    tags: list[str] = Field(default_factory=list)
    category_id: Optional[str] = None


class NoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    content: Optional[str] = Field(default=None, min_length=1, max_length=10000)
    tags: Optional[list[str]] = None
    category_id: Optional[str] = None


def serialize_note(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "title": doc["title"],
        "content": doc["content"],
        "tags": doc.get("tags", []),
        "category_id": doc.get("category_id"),
        "owner_id": doc["owner_id"],
        "created_at": doc["created_at"],
        "updated_at": doc["updated_at"],
    }


@router.get("")
async def list_notes(current_user: dict = Depends(get_current_user)):
    db = get_db()
    cursor = db.notes.find({"owner_id": current_user["id"]}).sort("created_at", -1)
    docs = await cursor.to_list(length=200)
    return [serialize_note(d) for d in docs]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_note(payload: NoteCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    now = datetime.now(timezone.utc)
    doc = {
        **payload.model_dump(),
        "owner_id": current_user["id"],
        "created_at": now,
        "updated_at": now,
    }
    res = await db.notes.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_note(doc)


@router.patch("/{note_id}")
async def update_note(
    note_id: str,
    payload: NoteUpdate,
    current_user: dict = Depends(get_current_user),
):
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID.")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided for update.")
    updates["updated_at"] = datetime.now(timezone.utc)

    db = get_db()
    doc = await db.notes.find_one_and_update(
        {"_id": ObjectId(note_id), "owner_id": current_user["id"]},
        {"$set": updates},
        return_document=True,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Note not found.")
    return serialize_note(doc)


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_note(note_id: str, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID.")
    db = get_db()
    res = await db.notes.delete_one({"_id": ObjectId(note_id), "owner_id": current_user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found.")`,
          },
          {
            filename: "backend/app/routers/events.py",
            language: "python",
            badge: "required",
            description:
              "Protected CRUD router for `/api/events` matching Step 8 (`frontend/app/events/page.tsx`).",
            code: `from datetime import datetime, timezone
from typing import Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.db.mongo import get_db
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/events", tags=["Events"])


class EventCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    description: Optional[str] = Field(default=None, max_length=1000)
    starts_at: str
    ends_at: Optional[str] = None
    location: Optional[str] = Field(default=None, max_length=160)


class EventUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    description: Optional[str] = Field(default=None, max_length=1000)
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    location: Optional[str] = Field(default=None, max_length=160)


def serialize_event(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "title": doc["title"],
        "description": doc.get("description"),
        "starts_at": doc["starts_at"],
        "ends_at": doc.get("ends_at"),
        "location": doc.get("location"),
        "owner_id": doc["owner_id"],
        "created_at": doc["created_at"],
    }


@router.get("")
async def list_events(current_user: dict = Depends(get_current_user)):
    db = get_db()
    cursor = db.events.find({"owner_id": current_user["id"]}).sort("starts_at", 1)
    docs = await cursor.to_list(length=200)
    return [serialize_event(d) for d in docs]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_event(payload: EventCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    now = datetime.now(timezone.utc)
    doc = {
        **payload.model_dump(),
        "owner_id": current_user["id"],
        "created_at": now,
    }
    res = await db.events.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_event(doc)


@router.patch("/{event_id}")
async def update_event(
    event_id: str,
    payload: EventUpdate,
    current_user: dict = Depends(get_current_user),
):
    if not ObjectId.is_valid(event_id):
        raise HTTPException(status_code=400, detail="Invalid event ID.")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided for update.")

    db = get_db()
    doc = await db.events.find_one_and_update(
        {"_id": ObjectId(event_id), "owner_id": current_user["id"]},
        {"$set": updates},
        return_document=True,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Event not found.")
    return serialize_event(doc)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_event(event_id: str, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(event_id):
        raise HTTPException(status_code=400, detail="Invalid event ID.")
    db = get_db()
    res = await db.events.delete_one({"_id": ObjectId(event_id), "owner_id": current_user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found.")`,
          },
          {
            filename: "backend/app/routers/preferences.py",
            language: "python",
            badge: "required",
            description:
              "Protected `/api/preferences` router matching Step 9 (`frontend/app/settings/page.tsx`).",
            code: `from datetime import datetime, timezone
from typing import Literal, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.db.mongo import get_db
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/preferences", tags=["Preferences"])


class PreferencesUpdate(BaseModel):
    theme: Optional[Literal["light", "dark", "system"]] = None
    compact_mode: Optional[bool] = None
    default_task_priority: Optional[Literal["low", "medium", "high"]] = None
    daily_digest_enabled: Optional[bool] = None


DEFAULT_PREFS = {
    "theme": "light",
    "compact_mode": False,
    "default_task_priority": "medium",
    "daily_digest_enabled": True,
}


@router.get("")
async def get_preferences(current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = await db.preferences.find_one({"owner_id": current_user["id"]})
    if not doc:
        return DEFAULT_PREFS
    return {
        "theme": doc.get("theme", "light"),
        "compact_mode": doc.get("compact_mode", False),
        "default_task_priority": doc.get("default_task_priority", "medium"),
        "daily_digest_enabled": doc.get("daily_digest_enabled", True),
    }


@router.patch("")
async def update_preferences(
    payload: PreferencesUpdate,
    current_user: dict = Depends(get_current_user),
):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    updates["updated_at"] = datetime.now(timezone.utc)

    doc = await db.preferences.find_one_and_update(
        {"owner_id": current_user["id"]},
        {
            "$set": updates,
            "$setOnInsert": {"owner_id": current_user["id"]},
        },
        upsert=True,
        return_document=True,
    )
    return {
        "theme": doc.get("theme", "light"),
        "compact_mode": doc.get("compact_mode", False),
        "default_task_priority": doc.get("default_task_priority", "medium"),
        "daily_digest_enabled": doc.get("daily_digest_enabled", True),
    }`,
          },
          {
            filename: "backend/app/main.py (final version with all routers)",
            language: "python",
            badge: "required",
            description:
              "Update `backend/app/main.py` with this final version once you have also created `auth.py` (Section 09) and `documents.py` (Section 10).",
            code: `from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.mongo import close_mongo_connection, connect_to_mongo, mongo
from app.routers import auth, documents, events, notes, preferences, tasks


@asynccontextmanager
async def lifespan(_: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(title=settings.APP_NAME, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(notes.router)
app.include_router(events.router)
app.include_router(preferences.router)
app.include_router(documents.router)


@app.get("/api/health", tags=["Health"])
async def health_check():
    if mongo.client is None:
        return {
            "status": "degraded",
            "database": "disconnected",
            "detail": mongo.last_error or "MongoDB client not initialized.",
        }
    try:
        await mongo.client.admin.command("ping")
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        return {
            "status": "degraded",
            "database": "error",
            "detail": str(exc),
        }`,
          },
        ],
        testingSteps: [
          "1. Make sure you also copied `auth_service.py`, `dependencies.py`, and `routers/auth.py` from Section 09, plus `routers/documents.py` from Section 10.",
          "2. Restart or check Uvicorn (`uvicorn app.main:app --reload --port 8000`).",
          "3. Open http://localhost:8000/docs and confirm all sections (`Authentication`, `Tasks`, `Notes`, `Events`, `Preferences`, `Documents`) appear.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-10-crud-endpoints",
          "Prompt 10 — Creating CRUD Endpoints for Notes & Events",
          "Use if one of your FastAPI routers fails to import or returns a 422/500 error.",
          "Inspect `backend/app/routers/tasks.py` and `backend/app/main.py`. Explain why one of my routes is returning an ImportError or 422 validation error, and walk me through fixing it one step at a time."
        ),
      },
    ],
    checklist: [
      { id: "s05-venv", label: "Created `backend/.venv`, activated it (`(.venv)` visible), and installed packages without Motor" },
      { id: "s05-tree", label: "Created `app/` subfolders with `__init__.py` and `backend/.env`" },
      { id: "s05-health", label: "`GET /api/health` returns `{\"status\":\"ok\",\"database\":\"connected\"}`" },
      { id: "s05-swagger", label: "All routers mounted and visible in Swagger UI at http://localhost:8000/docs" },
    ],
  },

  // =========================================================================
  // SECTION 06 — Database Setup (MongoDB Atlas)
  // =========================================================================
  {
    id: "section-06",
    slug: "database",
    navLabel: "06 · Database Setup",
    sectionNumber: "06",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Database Setup (Simple Step-by-Step MongoDB Atlas Guide)",
    shortExplanation:
      "Follow this foolproof 6-step MongoDB Atlas setup, fix the 3 most common connection-string mistakes, and test your database connection in 10 seconds.",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    prerequisites: ["MongoDB Atlas account", "Section 05 Steps 1–6 completed"],
    implementationStatus: "required",
    sections: [
      {
        id: "db-fundamentals",
        title: "Step-by-Step MongoDB Atlas Connection (6 Simple Steps)",
        badge: "required",
        objective: "Get a verified `MONGODB_URI` working in `backend/.env` without auth or firewall errors.",
        explanation: [
          "Think of MongoDB like a filing cabinet: **Database** (`expert_assistant`) = the cabinet, **Collections** (`tasks`, `notes`, `users`) = folders inside it, **Documents** = individual JSON sheets inside each folder.",
          "Follow these 6 exact steps in MongoDB Atlas (https://cloud.mongodb.com):",
        ],
        bulletPoints: [
          "Step 1 — Create Cluster: Click **+ Create** -> choose **M0 (Free)** -> Provider **AWS** -> Region **Mumbai (ap-south-1)** -> click **Create Deployment**.",
          "Step 2 — Create Database User (IMPORTANT): Go to **Security -> Database Access -> Add New Database User**. Username: `expert_app`. Password: use **ONLY letters and numbers** (example: `ExpertApp2026`). Avoid `@`, `#`, `:`, `/` in the password—special characters break `mongodb+srv://` URLs!",
          "Step 3 — Allow Network Access (Most Common Fix!): Go to **Security -> Network Access -> Add IP Address -> Allow Access From Anywhere (`0.0.0.0/0`)** -> Confirm. Wait ~30 seconds until status says **Active**.",
          "Step 4 — Get Connection String: Go back to **Database -> Connect -> Drivers -> Python (3.12 or later)** and copy the URI.",
          "Step 5 — Paste & Clean the URI in `backend/.env`: Replace `<db_password>` (INCLUDING the `<` and `>` angle brackets!) with your password from Step 2. Example: `MONGODB_URI=mongodb+srv://expert_app:ExpertApp2026@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority`.",
          "Step 6 — Run the 10-second connection test command below before running the full app!",
        ],
        commands: [
          {
            label: "10-Second MongoDB Connection Test (Run inside backend/ with .venv active)",
            windowsPowershell:
              'python -c "import asyncio; from app.db.mongo import connect_to_mongo, mongo; asyncio.run(connect_to_mongo()); print(\'SUCCESS\' if mongo.last_error is None else mongo.last_error)"',
            macLinux:
              'python -c "import asyncio; from app.db.mongo import connect_to_mongo, mongo; asyncio.run(connect_to_mongo()); print(\'SUCCESS\' if mongo.last_error is None else mongo.last_error)"',
            explanation:
              "Tests your exact `backend/.env` and `app/db/mongo.py` directly. If it prints `SUCCESS`, your database connection is 100% ready!",
            expectedOutput: "[OK] Connected to MongoDB Atlas!\nSUCCESS",
          },
        ],
        troubleshooting: [
          {
            symptom: "bad auth : authentication failed",
            cause: "You left `<` `>` around `<db_password>`, used your MongoDB website login password instead of your Database User password, or used special characters like `@`.",
            fix: "Go to Atlas -> Database Access -> Edit `expert_app` -> Reset password to letters+numbers only (e.g. `ExpertApp2026`), update `backend/.env` with no `< >` brackets, and re-run the test.",
          },
          {
            symptom: "ServerSelectionTimeoutError / timed out",
            cause: "IP `0.0.0.0/0` is not Active in Atlas Network Access, OR college Wi-Fi blocks MongoDB port `27017`.",
            fix: "1) Verify `0.0.0.0/0` is Active under Atlas -> Network Access. 2) If on campus Wi-Fi and it still times out, switch to your phone's mobile hotspot!",
          },
        ],
        callout: {
          tone: "danger",
          title: "Authorization & Credential Rules",
          body: "1) Never put `MONGODB_URI` in `frontend/.env.local`. 2) Every user-owned document stores `owner_id` set from the server-verified cookie — never trust a user ID sent by the browser.",
        },
      },
      {
        id: "db-collections",
        title: "Proposed Collections & Document Schemas (8 Collections)",
        badge: "required",
        objective: "Understand what gets stored in MongoDB Atlas automatically when your API runs.",
        explanation: [
          "You do NOT need to manually create collections in MongoDB Atlas—MongoDB creates each collection automatically the very first time FastAPI inserts a document into it.",
        ],
        collections: [
          {
            name: "users",
            purpose: "Stores registered participant/user accounts (hashed password only).",
            ownerField: "_id (self)",
            sampleDocument: `{
  "_id": ObjectId("674c10a1..."),
  "full_name": "Aarav Sharma",
  "email": "aarav@vcet.edu.in",
  "password_hash": "$2b$12$...",
  "created_at": ISODate("2026-12-01T05:30:00Z")
}`,
            fieldNotes: [
              "Unique index on `email` prevents duplicate registrations.",
              "`password_hash` is NEVER returned in any API response.",
            ],
          },
          {
            name: "tasks",
            purpose: "Actionable to-dos with status, priority, and optional due date.",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c12b4..."),
  "title": "Test PyMongo Async health endpoint",
  "description": "Verify ping returns ok",
  "status": "todo",
  "priority": "high",
  "due_date": "2026-12-01",
  "category_id": null,
  "owner_id": "674c10a1...",
  "created_at": ISODate("2026-12-01T06:00:00Z"),
  "updated_at": ISODate("2026-12-01T06:00:00Z")
}`,
            fieldNotes: [
              "Status values: `todo`, `in_progress`, `done`.",
              "Priority values: `low`, `medium`, `high`.",
            ],
          },
          {
            name: "notes",
            purpose: "Rich study or project notes searchable by the user and Day 2 AI tools.",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c13c2..."),
  "title": "FastAPI CORS Notes",
  "content": "Always set explicit allow_origins when allow_credentials=True.",
  "tags": ["fastapi", "security"],
  "category_id": null,
  "owner_id": "674c10a1...",
  "created_at": ISODate("2026-12-01T06:10:00Z"),
  "updated_at": ISODate("2026-12-01T06:10:00Z")
}`,
            fieldNotes: ["Day 2 AI tools can query `notes` via `search_notes`."],
          },
          {
            name: "events",
            purpose: "Calendar deadlines, lab timings, and campus events.",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c14d9..."),
  "title": "Day 1 Checkpoint Demo",
  "description": "Demonstrate full-stack task persistence",
  "starts_at": "2026-12-01T13:30:00+05:30",
  "ends_at": "2026-12-01T14:00:00+05:30",
  "location": "VCET Seminar Hall",
  "owner_id": "674c10a1...",
  "created_at": ISODate("2026-12-01T06:15:00Z")
}`,
            fieldNotes: ["Use ISO-8601 strings with timezone offset (`+05:30`)."],
          },
          {
            name: "categories",
            purpose: "User-defined labels/colors for organizing tasks and notes.",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c15e0..."),
  "name": "Workshop Day 1",
  "color": "#1a73e8",
  "owner_id": "674c10a1...",
  "created_at": ISODate("2026-12-01T06:20:00Z")
}`,
            fieldNotes: ["Referenced optionally by `category_id` on tasks and notes."],
          },
          {
            name: "preferences",
            purpose: "Per-user workspace UI & notification settings (1 document per user).",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c16f1..."),
  "owner_id": "674c10a1...",
  "theme": "light",
  "compact_mode": false,
  "default_task_priority": "medium",
  "daily_digest_enabled": true,
  "updated_at": ISODate("2026-12-01T06:25:00Z")
}`,
            fieldNotes: ["Upserted automatically on `GET /api/preferences` if missing."],
          },
          {
            name: "conversations",
            purpose: "Stores AI Assistant chat threads & messages (prepared on Day 1, powered by LLM on Day 2).",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c17a5..."),
  "title": "Day 1 Workspace Help",
  "messages": [
    { "role": "user", "content": "Summarize my open tasks", "created_at": "..." }
  ],
  "owner_id": "674c10a1...",
  "created_at": ISODate("2026-12-01T06:30:00Z")
}`,
            fieldNotes: ["Used by Day 2 RAG and tool-calling agent history."],
          },
          {
            name: "documents",
            purpose: "Metadata for uploaded PDFs/TXT/Markdown files ready for Day 2 chunking & embeddings.",
            ownerField: "owner_id",
            sampleDocument: `{
  "_id": ObjectId("674c18b7..."),
  "filename": "syllabus.pdf",
  "content_type": "application/pdf",
  "size_bytes": 248120,
  "storage_provider": "local_disk",
  "storage_key": "uploads/674c10a1.../syllabus.pdf",
  "status": "uploaded",
  "owner_id": "674c10a1...",
  "created_at": ISODate("2026-12-01T06:35:00Z")
}`,
            fieldNotes: ["Day 2 AI pipeline transitions `status` from `uploaded` to `indexed`."],
          },
        ],
      },
    ],
    checklist: [
      { id: "s06-cluster", label: "Created MongoDB Atlas M0 cluster, alphanumeric DB user, and `0.0.0.0/0` Network Access" },
      { id: "s06-uri", label: "Saved clean `MONGODB_URI` (no `< >` brackets) in `backend/.env`" },
      { id: "s06-ping", label: "Connection test printed `SUCCESS` (`GET /api/health` -> `connected`)" },
    ],
  },

  // =========================================================================
  // SECTION 07 — API Development & Contract
  // =========================================================================
  {
    id: "section-07",
    slug: "api-development",
    navLabel: "07 · API Development",
    sectionNumber: "07",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "REST API Fundamentals & Shared Contract",
    shortExplanation:
      "Master HTTP methods, status codes, JSON payloads, parameters, and use the single canonical Expert Assistant API contract shared by Frontend and Backend.",
    estimatedMinutes: 20,
    difficulty: "Beginner",
    prerequisites: ["Section 05 & 06 reviewed"],
    implementationStatus: "required",
    sections: [
      {
        id: "rest-fundamentals",
        title: "HTTP & REST Fundamentals",
        badge: "required",
        explanation: [
          "REST APIs let your Next.js browser client ask FastAPI to read or mutate resources over standard HTTP using JSON bodies and predictable status codes.",
        ],
        bulletPoints: [
          "`GET`: Retrieve a resource or list (safe, no side effects). Example: `GET /api/tasks?status=todo`.",
          "`POST`: Create a new resource or trigger an action. Returns `201 Created` on creation.",
          "`PATCH`: Partially update specific fields (e.g., toggle `status: \"done\"` without resending `title`).",
          "`PUT`: Replace an entire resource representation with all required fields.",
          "`DELETE`: Remove a resource. Typically returns `204 No Content`.",
          "Path parameters (`/api/tasks/{id}`) identify a specific resource; Query parameters (`?priority=high`) filter/sort lists; Request bodies carry JSON payloads.",
          "Key Status Codes: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized` (not logged in), `403 Forbidden` (not allowed), `404 Not Found`, `422 Unprocessable Entity` (Pydantic validation failed), `500 Internal Server Error`.",
        ],
      },
      {
        id: "shared-api-contract",
        title: "Canonical Expert Assistant API Contract",
        badge: "required",
        objective: "Keep frontend `apiFetch` calls and backend FastAPI routers 100% synchronized.",
        explanation: [
          "The table below is our proposed workshop contract. Every path, method, and payload matches the frontend code in Section 04 and the FastAPI routers in Section 05.",
        ],
        apiEndpoints: [
          {
            method: "POST",
            path: "/api/auth/register",
            authRequired: false,
            summary: "Create a new user account and set HttpOnly session cookie",
            requestBody: '{"full_name":"...","email":"...","password":"..."}',
            responseExample: '{"id":"...","full_name":"...","email":"..."}',
            statusCodes: "201, 400, 409, 422",
          },
          {
            method: "POST",
            path: "/api/auth/login",
            authRequired: false,
            summary: "Verify email/password and set HttpOnly access_token cookie",
            requestBody: '{"email":"...","password":"..."}',
            responseExample: '{"id":"...","full_name":"...","email":"..."}',
            statusCodes: "200, 401, 422",
          },
          {
            method: "POST",
            path: "/api/auth/logout",
            authRequired: false,
            summary: "Clear the HttpOnly access_token cookie",
            responseExample: '{"success":true}',
            statusCodes: "200",
          },
          {
            method: "GET",
            path: "/api/auth/me",
            authRequired: true,
            summary: "Return the currently authenticated user profile",
            responseExample: '{"id":"...","full_name":"...","email":"..."}',
            statusCodes: "200, 401",
          },
          {
            method: "GET",
            path: "/api/tasks",
            authRequired: true,
            summary: "List all tasks owned by the signed-in user",
            responseExample: '[{"id":"...","title":"...","status":"todo","priority":"medium"}]',
            statusCodes: "200, 401",
          },
          {
            method: "POST",
            path: "/api/tasks",
            authRequired: true,
            summary: "Create a new task for the signed-in user",
            requestBody: '{"title":"...","priority":"medium","status":"todo"}',
            responseExample: '{"id":"...","title":"...","owner_id":"..."}',
            statusCodes: "201, 401, 422",
          },
          {
            method: "GET",
            path: "/api/tasks/{id}",
            authRequired: true,
            summary: "Fetch one task by ID (scoped to owner_id)",
            responseExample: '{"id":"...","title":"..."}',
            statusCodes: "200, 400, 401, 404",
          },
          {
            method: "PATCH",
            path: "/api/tasks/{id}",
            authRequired: true,
            summary: "Update task fields such as title, status, or priority",
            requestBody: '{"status":"done"}',
            responseExample: '{"id":"...","status":"done"}',
            statusCodes: "200, 400, 401, 404, 422",
          },
          {
            method: "DELETE",
            path: "/api/tasks/{id}",
            authRequired: true,
            summary: "Delete a task owned by the current user",
            responseExample: "(204 No Content)",
            statusCodes: "204, 400, 401, 404",
          },
          {
            method: "GET",
            path: "/api/notes",
            authRequired: true,
            summary: "List user notes",
            responseExample: '[{"id":"...","title":"...","content":"...","tags":[]}]',
            statusCodes: "200, 401",
          },
          {
            method: "POST",
            path: "/api/notes",
            authRequired: true,
            summary: "Create a new note",
            requestBody: '{"title":"...","content":"...","tags":["day1"]}',
            responseExample: '{"id":"...","title":"..."}',
            statusCodes: "201, 401, 422",
          },
          {
            method: "PATCH",
            path: "/api/notes/{id}",
            authRequired: true,
            summary: "Update a note",
            requestBody: '{"title":"...","content":"..."}',
            responseExample: '{"id":"...","title":"..."}',
            statusCodes: "200, 400, 401, 404",
          },
          {
            method: "DELETE",
            path: "/api/notes/{id}",
            authRequired: true,
            summary: "Delete a note",
            responseExample: "(204 No Content)",
            statusCodes: "204, 400, 401, 404",
          },
          {
            method: "GET",
            path: "/api/events",
            authRequired: true,
            summary: "List user calendar events sorted by starts_at",
            responseExample: '[{"id":"...","title":"...","starts_at":"..."}]',
            statusCodes: "200, 401",
          },
          {
            method: "POST",
            path: "/api/events",
            authRequired: true,
            summary: "Create a calendar event",
            requestBody: '{"title":"...","starts_at":"2026-12-01T14:00:00+05:30"}',
            responseExample: '{"id":"...","title":"..."}',
            statusCodes: "201, 401, 422",
          },
          {
            method: "PATCH",
            path: "/api/events/{id}",
            authRequired: true,
            summary: "Update a calendar event",
            requestBody: '{"location":"Lab 402"}',
            responseExample: '{"id":"...","location":"Lab 402"}',
            statusCodes: "200, 400, 401, 404",
          },
          {
            method: "DELETE",
            path: "/api/events/{id}",
            authRequired: true,
            summary: "Delete a calendar event",
            responseExample: "(204 No Content)",
            statusCodes: "204, 400, 401, 404",
          },
          {
            method: "GET",
            path: "/api/preferences",
            authRequired: true,
            summary: "Fetch user preferences (auto-returns defaults on first call)",
            responseExample: '{"theme":"light","compact_mode":false,"default_task_priority":"medium"}',
            statusCodes: "200, 401",
          },
          {
            method: "PATCH",
            path: "/api/preferences",
            authRequired: true,
            summary: "Update workspace preferences",
            requestBody: '{"theme":"dark"}',
            responseExample: '{"theme":"dark","compact_mode":false}',
            statusCodes: "200, 401, 422",
          },
          {
            method: "POST",
            path: "/api/documents/upload",
            authRequired: true,
            summary: "Validate and store an uploaded document (multipart/form-data)",
            requestBody: "FormData(file)",
            responseExample: '{"id":"...","filename":"notes.pdf","size_bytes":102400,"status":"uploaded"}',
            statusCodes: "201, 400, 401, 413",
          },
          {
            method: "GET",
            path: "/api/documents",
            authRequired: true,
            summary: "List uploaded document metadata for the signed-in user",
            responseExample: '[{"id":"...","filename":"notes.pdf","status":"uploaded"}]',
            statusCodes: "200, 401",
          },
        ],
        aiPrompt: createMentorPrompt(
          "prompt-07-api-routes",
          "Prompt 07 — Understanding & Auditing API Routes",
          "Use when checking whether a frontend fetch call matches your FastAPI router.",
          "Compare my frontend call in `frontend/lib/api.ts` and `frontend/app/tasks/page.tsx` against `backend/app/routers/tasks.py`. Verify HTTP methods, trailing slashes, status codes, and JSON field names match 1-to-1."
        ),
      },
    ],
    checklist: [
      { id: "s07-methods", label: "Understood GET, POST, PATCH, PUT, DELETE and status codes (200/201/401/404/422)" },
      { id: "s07-contract", label: "Verified all backend routers match the shared API contract" },
    ],
  },

  // =========================================================================
  // SECTION 08 — Frontend and Backend Integration (Mandatory Practical Module)
  // =========================================================================
  {
    id: "section-08",
    slug: "integration",
    navLabel: "08 · Frontend & Backend Integration",
    sectionNumber: "08",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Frontend & Backend Integration (Simple 4-Check Checklist)",
    shortExplanation:
      "Connect Next.js to FastAPI cleanly in 4 simple checks—no guessing why `fetch` failed, no CORS surprises, and instant verification.",
    estimatedMinutes: 30,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Section 04, 05, 06, and 09 configured"],
    implementationStatus: "required",
    sections: [
      {
        id: "integration-flow",
        title: "4 Rules That Make Frontend ↔ Backend Always Work",
        badge: "required",
        objective: "Avoid the 4 exact mistakes that break Frontend-to-Backend connections.",
        explanation: [
          "Your Frontend (`localhost:3000`) and Backend (`localhost:8000`) are two separate programs running in two separate terminals. For them to talk cleanly:",
        ],
        bulletPoints: [
          "Rule 1 — Both Terminals Must Stay Running: Terminal 1 runs `uvicorn app.main:app --reload --port 8000` (inside `backend/` with `(.venv)` active). Terminal 2 runs `npm run dev` (inside `frontend/`).",
          "Rule 2 — Check `frontend/.env.local`: Must contain `NEXT_PUBLIC_API_URL=http://localhost:8000` (NO trailing `/`, NO quotes). Whenever you edit `.env.local`, press `Ctrl+C` and restart `npm run dev`!",
          "Rule 3 — Always Use `localhost`, Never `127.0.0.1`: Open `http://localhost:3000` in Chrome/Edge (NOT `http://127.0.0.1:3000`). If your browser is on `127.0.0.1` while cookies/CORS are set for `localhost`, the browser blocks cookies!",
          "Rule 4 — Sign In First at `/auth`: Every `/api/tasks`, `/api/notes`, `/api/events`, and `/api/preferences` call requires you to register/login at `http://localhost:3000/auth` first so your browser holds the `access_token` cookie.",
        ],
        diagram: {
          caption: "Live Integration Pipeline — Task Creation",
          flowAscii: `User clicks "Add" in Next.js (http://localhost:3000/tasks)
      |
      v
Next.js frontend (lib/api.ts -> POST http://localhost:8000/api/tasks, credentials: "include")
      |
      v
FastAPI CORSMiddleware validates Origin (http://localhost:3000 or 3001)
      |
      v
FastAPI Dependency (get_current_user) verifies HttpOnly access_token cookie
      |
      v
Pydantic v2 validates JSON body -> TaskCreate
      |
      v
PyMongo Async inserts document into MongoDB Atlas (tasks collection with owner_id)
      |
      v
FastAPI returns 201 Created JSON -> Next.js updates list immediately`,
        },
        commands: [
          {
            label: "Terminal 1 — Run FastAPI Backend (port 8000)",
            windowsPowershell:
              "cd expert-assistant\\backend\n.\\.venv\\Scripts\\Activate.ps1\nuvicorn app.main:app --reload --port 8000",
            macLinux:
              "cd expert-assistant/backend && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000",
            explanation: "Keep Terminal 1 running. Verify http://localhost:8000/api/health shows `\"database\": \"connected\"`.",
            expectedOutput: "Uvicorn running on http://127.0.0.1:8000\n[OK] Connected to MongoDB Atlas!",
          },
          {
            label: "Terminal 2 — Run Next.js Frontend (port 3000)",
            command: "cd expert-assistant/frontend\nnpm run dev",
            explanation: "Keep Terminal 2 running in a second split terminal. Note the Local URL printed (usually http://localhost:3000).",
            expectedOutput: "▲ Next.js 16.x — Local: http://localhost:3000",
          },
        ],
      },
      {
        id: "connection-smoke-test",
        title: "30-Second Connection Smoke Test (Before Testing Forms)",
        badge: "required",
        objective: "Confirm the browser on `localhost:3000` can reach FastAPI on `localhost:8000` without CORS errors.",
        explanation: [
          "Before clicking around forms, test the connection directly in your browser's DevTools Console (`F12 -> Console` tab) on `http://localhost:3000`:",
        ],
        commands: [
          {
            label: "Paste into Chrome DevTools Console on http://localhost:3000",
            command:
              'fetch("http://localhost:8000/api/health", { credentials: "include" }).then(r => r.json()).then(console.log).catch(console.error)',
            explanation:
              "If this prints `{status: 'ok', database: 'connected'}`, your Frontend, CORS, Backend, and MongoDB Atlas are ALL connected!",
            expectedOutput: "{status: 'ok', database: 'connected'}",
          },
        ],
        troubleshooting: [
          {
            symptom: "Console prints `Failed to fetch` or `CORS policy` error",
            cause: "Either FastAPI isn't running on port 8000, OR your Next.js URL (e.g. port 3002) isn't listed in `FRONTEND_ORIGINS` inside `backend/.env`.",
            fix: "Check Terminal 1 is running on port 8000, and make sure the exact browser URL (e.g. `http://localhost:3000`) is inside `FRONTEND_ORIGINS` in `backend/.env`.",
          },
          {
            symptom: "Console works, `/tasks` says `Please sign in at /auth`",
            cause: "You haven't registered/logged in yet, or `COOKIE_SECURE=true` is set in `backend/.env`.",
            fix: "Set `COOKIE_SECURE=false` in `backend/.env`, restart Uvicorn, then go to `http://localhost:3000/auth` and register an account.",
          },
        ],
      },
      {
        id: "e2e-task-exercise",
        title: "Practical Exercise: End-to-End Task Creation & Persistence",
        badge: "required",
        objective: "Prove that a task created in Next.js survives a hard browser refresh via MongoDB Atlas.",
        explanation: [
          "Follow these steps with Chrome/Edge DevTools (`F12 -> Network` tab) open:",
        ],
        testingSteps: [
          "1. Confirm Terminal 1 (`localhost:8000/api/health` -> connected) and Terminal 2 (`localhost:3000`) are both running.",
          "2. Open `http://localhost:3000/auth` and register a new user account (e.g. `student@vcet.edu.in`). You will be redirected to `/`.",
          "3. Click **Tasks** in the sidebar (`http://localhost:3000/tasks`). Observe `GET /api/tasks` returning `200 OK` in DevTools Network.",
          "4. Type `Verify Day 1 MongoDB persistence`, pick `High` priority, and click **Add**.",
          "5. Inspect `POST /api/tasks` in DevTools Network: Status `201 Created`, Response JSON includes `id` and `owner_id`.",
          "6. Press `Ctrl + R` (or `Cmd + R`) to hard-refresh the page.",
          "7. Confirm your task reappears from MongoDB Atlas!",
          "8. Repeat quickly on **Notes** (`/notes`), **Calendar** (`/events`), and **Settings** (`/settings`) to verify all 4 screens work end-to-end.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-12-13-connect-cors",
          "Prompt 12 & 13 — Connecting Frontend & Backend + Debugging CORS",
          "Use if `fetch` from `localhost:3000` to `localhost:8000` throws a CORS, 401, or Network Error.",
          "My Next.js frontend on `http://localhost:3000` is failing to call FastAPI on `http://localhost:8000` with `credentials: 'include'`. Here is the exact error from Chrome DevTools Console/Network: [PASTE ERROR]. Inspect `frontend/lib/api.ts`, `frontend/.env.local`, `backend/.env`, and `backend/app/main.py` CORS middleware, explain what caused it, and guide me to fix it."
        ),
      },
    ],
    checklist: [
      { id: "s08-both-running", label: "Frontend (3000) and Backend (8000) running in separate terminals" },
      { id: "s08-smoke", label: "DevTools Console `fetch('http://localhost:8000/api/health')` returned `{status: 'ok', database: 'connected'}`" },
      { id: "s08-persist", label: "Signed in at `/auth`, created task in `/tasks`, refreshed page, and verified persistence from MongoDB" },
    ],
  },
];
