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
      "Build a production-structured Python FastAPI backend using virtual environments, Pydantic v2 validation, PyMongo's native AsyncMongoClient (no Motor), and interactive Swagger UI.",
    estimatedMinutes: 75,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Section 03 completed", "Python 3.11+ installed"],
    implementationStatus: "required",
    sections: [
      {
        id: "be-steps-1-to-4",
        title: "Steps 1–4: Backend Folder, Virtual Environment & Dependencies",
        badge: "required",
        objective: "Isolate Python packages inside `backend/.venv` and install FastAPI + PyMongo Async.",
        explanation: [
          "A Python virtual environment (`.venv`) keeps your project's packages separate from system Python so versions never clash across projects.",
          "Notice: We use PyMongo 4.9+ (`pymongo.AsyncMongoClient`) directly. Do NOT install `motor` — PyMongo now provides first-class native asyncio support.",
        ],
        commands: [
          {
            label: "Steps 1–2: Create backend/ directory and Python virtual environment",
            windowsPowershell:
              "cd expert-assistant\nmkdir backend\ncd backend\npython -m venv .venv",
            windowsCmd:
              "cd expert-assistant && mkdir backend && cd backend && python -m venv .venv",
            macLinux:
              "cd expert-assistant && mkdir -p backend && cd backend && python3 -m venv .venv",
            explanation: "Creates an isolated `.venv` folder inside `backend/`.",
            expectedOutput: "(returns silently; `backend/.venv` directory now exists)",
          },
          {
            label: "Step 3: Activate the Virtual Environment",
            windowsPowershell: ".\\.venv\\Scripts\\Activate.ps1",
            windowsCmd: ".venv\\Scripts\\activate.bat",
            macLinux: "source .venv/bin/activate",
            explanation:
              "Once activated, your terminal prompt shows `(.venv)` at the beginning. Always verify `(.venv)` is active before running `pip install` or `uvicorn`.",
            expectedOutput: "(.venv) PS D:\\expert-assistant\\backend>",
          },
          {
            label: "Step 4: Install FastAPI, PyMongo Async, Auth & Upload packages",
            command:
              'pip install "fastapi[standard]" "pymongo>=4.9" pydantic-settings bcrypt pyjwt python-multipart\npip freeze > requirements.txt',
            explanation:
              "`fastapi[standard]` includes Uvicorn and Pydantic v2. `pymongo>=4.9` provides `AsyncMongoClient`. `bcrypt` hashes passwords, `pyjwt` signs session JWTs, and `python-multipart` enables `UploadFile`.",
            expectedOutput: "Successfully installed fastapi pymongo pydantic-settings bcrypt pyjwt python-multipart ...",
          },
        ],
        troubleshooting: [
          {
            symptom: "PowerShell blocks Activate.ps1 with `running scripts is disabled on this system`",
            cause: "Windows PowerShell default execution policy is Restricted.",
            fix: "Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once in PowerShell, then retry `.\\.venv\\Scripts\\Activate.ps1`.",
            verifyCommand: "Get-ExecutionPolicy -Scope CurrentUser",
          },
        ],
        aiPrompt: createMentorPrompt(
          "prompt-06-fastapi-project",
          "Prompt 06 — Creating & Structuring the FastAPI Project",
          "Use when setting up `backend/` or verifying your `.venv` and `requirements.txt`.",
          "Guide me through setting up a clean `backend/` FastAPI project using Python 3.11+, `pymongo.AsyncMongoClient` (not Motor), and `pydantic-settings`. Explain why each folder (`app/core`, `app/db`, `app/schemas`, `app/models`, `app/services`, `app/routers`, `app/dependencies`) exists before writing code."
        ),
      },
      {
        id: "be-step-5-6",
        title: "Steps 5–6: Clean Backend Architecture & Configuration",
        badge: "required",
        objective: "Understand how `main.py`, core config, database, schemas, models, services, dependencies, and routers work together.",
        explanation: [
          "Splitting code by responsibility prevents a 1,000-line `main.py` file and makes Day 2 AI tools and Day 4 security audits effortless:",
        ],
        bulletPoints: [
          "`app/core/config.py`: Loads `.env` safely via `pydantic_settings.BaseSettings`.",
          "`app/db/mongo.py`: Manages the shared `AsyncMongoClient` lifecycle and database handle.",
          "`app/schemas/*.py`: Pydantic v2 request/response validation schemas (what enters and leaves the API).",
          "`app/models/*.py`: Document serialization helpers converting MongoDB `_id` (`ObjectId`) into string `id`.",
          "`app/services/*.py`: Business logic and MongoDB queries (e.g. `task_service.py`, `auth_service.py`).",
          "`app/dependencies.py`: FastAPI `Depends()` functions like `get_current_user` reading the HttpOnly cookie.",
          "`app/routers/*.py`: HTTP route handlers grouped by resource (`/api/auth`, `/api/tasks`, `/api/notes`, `/api/events`, `/api/documents`).",
          "`app/main.py`: Creates the `FastAPI` instance, attaches CORS middleware, lifespan hook, and mounts all routers.",
        ],
        codeBlocks: [
          {
            filename: "backend/app/core/config.py",
            language: "python",
            badge: "required",
            description: "Typed environment configuration using `pydantic-settings`.",
            code: `from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Expert Assistant API"
    MONGODB_URI: str
    MONGODB_DB_NAME: str = "expert_assistant"
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    FRONTEND_ORIGIN: str = "http://localhost:3000"
    UPLOAD_DIR: str = "uploads"
    COOKIE_SECURE: bool = False  # Set True in HTTPS production (Day 3)

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()`,
          },
          {
            filename: "backend/.env.example",
            language: "dotenv",
            badge: "required",
            description: "Copy this to `backend/.env` and fill in your real MongoDB Atlas URI and random secret.",
            code: `MONGODB_URI=mongodb+srv://<db_user>:<db_password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=expert_assistant
JWT_SECRET_KEY=replace-with-32-byte-random-hex-string
FRONTEND_ORIGIN=http://localhost:3000
COOKIE_SECURE=false`,
          },
        ],
      },
      {
        id: "be-step-7-to-9",
        title: "Steps 7–9: PyMongo Async Connection & Health-Check Endpoint",
        badge: "required",
        objective: "Connect FastAPI to MongoDB Atlas using `AsyncMongoClient` and verify `/api/health`.",
        explanation: [
          "We initialize one shared `AsyncMongoClient` inside FastAPI's `lifespan` context manager and verify connectivity with `await client.admin.command('ping')`.",
        ],
        codeBlocks: [
          {
            filename: "backend/app/db/mongo.py",
            language: "python",
            badge: "required",
            description: "Async MongoDB connection manager using native `pymongo.AsyncMongoClient` (NOT Motor).",
            code: `from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from app.core.config import settings


class MongoManager:
    client: AsyncMongoClient | None = None
    db: AsyncDatabase | None = None


mongo = MongoManager()


async def connect_to_mongo() -> None:
    mongo.client = AsyncMongoClient(settings.MONGODB_URI)
    mongo.db = mongo.client[settings.MONGODB_DB_NAME]
    await mongo.client.admin.command("ping")


async def close_mongo_connection() -> None:
    if mongo.client is not None:
        await mongo.client.close()
        mongo.client = None
        mongo.db = None


def get_db() -> AsyncDatabase:
    if mongo.db is None:
        raise RuntimeError("Database connection is not initialized.")
    return mongo.db`,
          },
          {
            filename: "backend/app/main.py",
            language: "python",
            badge: "required",
            description: "FastAPI entry point with lifespan hook, explicit CORS origin, and `/api/health`.",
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
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/api/health", tags=["Health"])
async def health_check():
    await mongo.client.admin.command("ping")
    return {"status": "ok", "database": "connected"}`,
          },
        ],
        commands: [
          {
            label: "Start the FastAPI development server",
            command: "uvicorn app.main:app --reload --port 8000",
            explanation:
              "`--reload` restarts automatically whenever you edit a Python file. Open http://localhost:8000/docs for interactive Swagger UI.",
            expectedOutput:
              "INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)\nINFO:     Application startup complete.",
          },
        ],
        testingSteps: [
          "Open http://localhost:8000/api/health in your browser — expected JSON: `{\"status\":\"ok\",\"database\":\"connected\"}`.",
          "Open http://localhost:8000/docs to verify Swagger UI loads.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-09-pymongo-async",
          "Prompt 09 — Connecting MongoDB Using PyMongo Async",
          "Use if MongoDB connection fails or you need help creating indexes with `AsyncMongoClient`.",
          "Inspect `backend/app/db/mongo.py` and `backend/app/main.py`. Explain how `pymongo.AsyncMongoClient` differs from the legacy `motor` library, and guide me to add a unique index on `users.email` during startup."
        ),
      },
      {
        id: "be-step-10-to-16",
        title: "Steps 10–16: Schemas, CRUD Routers, Auth, Validation & Uploads",
        badge: "required",
        objective: "Implement Pydantic schemas and protected endpoints for Tasks, Notes, Events, Categories, Preferences, Auth, and File Uploads.",
        explanation: [
          "Every user-owned route (`tasks`, `notes`, `events`, `categories`, `preferences`, `documents`) uses `current_user: dict = Depends(get_current_user)` so only authenticated users can access data, and every MongoDB query filters by `owner_id: current_user['id']`.",
          "Invalid ObjectIds or missing records raise explicit `HTTPException(status_code=400)` or `HTTPException(status_code=404)` instead of crashing with a 500 error.",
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
            filename: "backend/app/main.py (updated with all routers)",
            language: "python",
            badge: "required",
            description: "Mount every router inside `backend/app/main.py` once created.",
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
    allow_origins=[settings.FRONTEND_ORIGIN],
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
    await mongo.client.admin.command("ping")
    return {"status": "ok", "database": "connected"}`,
          },
        ],
        testingSteps: [
          "Mount `tasks.router`, `auth.router`, `notes.router`, `events.router`, `categories.router`, `preferences.router`, and `documents.router` in `backend/app/main.py` using `app.include_router(...)`.",
          "Open Swagger UI at http://localhost:8000/docs.",
          "Call `POST /api/auth/register` or `POST /api/auth/login` in Swagger UI first — the browser automatically stores the HttpOnly `access_token` cookie for subsequent `GET /api/tasks` and `POST /api/tasks` calls.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-10-crud-endpoints",
          "Prompt 10 — Creating CRUD Endpoints for Notes & Events",
          "Use after completing `tasks.py` to build `notes.py`, `events.py`, and `categories.py` consistently.",
          "Inspect `backend/app/routers/tasks.py` and `backend/app/schemas/task.py`. Guide me step by step to create matching Pydantic schemas and FastAPI CRUD routers for `notes` (`/api/notes`) and `events` (`/api/events`) using `pymongo.AsyncMongoClient` and `owner_id` filtering."
        ),
      },
    ],
    checklist: [
      { id: "s05-venv", label: "Created and activated `backend/.venv` and installed dependencies without Motor" },
      { id: "s05-health", label: "`GET /api/health` returns `{\"status\":\"ok\",\"database\":\"connected\"}`" },
      { id: "s05-crud", label: "Implemented Pydantic schemas and CRUD routers for Tasks, Notes, Events, Categories, Preferences" },
      { id: "s05-swagger", label: "Tested endpoints via Swagger UI at http://localhost:8000/docs" },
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
    title: "Database Setup (MongoDB Atlas)",
    shortExplanation:
      "Learn MongoDB fundamentals from scratch, provision a free MongoDB Atlas M0 cluster, configure network & user access, and design all 8 Expert Assistant collections safely.",
    estimatedMinutes: 25,
    difficulty: "Beginner",
    prerequisites: ["MongoDB Atlas account", "Section 05 backend config ready"],
    implementationStatus: "required",
    sections: [
      {
        id: "db-fundamentals",
        title: "MongoDB Fundamentals & Atlas Setup",
        badge: "required",
        objective: "Understand databases, collections, documents, and secure Atlas connection strings.",
        explanation: [
          "A **database** (`expert_assistant`) is the top-level container for your application's data. Inside it are **collections** (similar to SQL tables, e.g., `tasks`, `notes`, `users`), and each collection holds **documents** (JSON-like BSON objects with flexible fields and a unique `_id`).",
          "**MongoDB Atlas** hosts your MongoDB cluster in the cloud with automated TLS encryption, backups, and a visual Data Explorer.",
        ],
        bulletPoints: [
          "1. Log in to https://cloud.mongodb.com -> Create a free **M0** cluster (region: Mumbai `ap-south-1` for lowest latency).",
          "2. Under **Database Access**, create a dedicated app user (e.g. `expert_app`) with a strong alphanumeric password (avoid `@`, `:`, `/` in passwords or URL-encode them).",
          "3. Under **Network Access**, add your current IP (or `0.0.0.0/0` temporarily during campus lab Wi-Fi switching, and restrict it in production).",
          "4. Click **Connect -> Drivers -> Python 3.11+** and copy the `mongodb+srv://...` connection string into `backend/.env` as `MONGODB_URI`.",
        ],
        callout: {
          tone: "danger",
          title: "Authorization & Credential Rules",
          body: "1) Never expose `MONGODB_URI` in `frontend/.env.local` or browser code. 2) Every user-owned document MUST store `owner_id` set from the server-verified user session — NEVER trust an `owner_id` or `user_id` sent in the request JSON from the browser.",
        },
      },
      {
        id: "db-collections",
        title: "Proposed Collections & Document Schemas (8 Collections)",
        badge: "required",
        objective: "Review the exact field contracts for all 8 Expert Assistant collections.",
        explanation: [
          "MongoDB creates collections automatically on first insert, but agreeing on exact field names across the Web Team and AI Team prevents integration bugs on Day 2.",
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
      { id: "s06-cluster", label: "Provisioned MongoDB Atlas M0 cluster & database user" },
      { id: "s06-uri", label: "Saved `MONGODB_URI` inside `backend/.env` (excluded from Git)" },
      { id: "s06-schemas", label: "Reviewed all 8 collections and verified `owner_id` isolation rule" },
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
          "The table below is our proposed workshop contract. Every path, method, and payload must match your FastAPI implementation in `backend/app/routers/`.",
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
            summary: "List user notes (supports optional ?q= search)",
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
            path: "/api/categories",
            authRequired: true,
            summary: "List user categories",
            responseExample: '[{"id":"...","name":"Study","color":"#1a73e8"}]',
            statusCodes: "200, 401",
          },
          {
            method: "POST",
            path: "/api/categories",
            authRequired: true,
            summary: "Create a category",
            requestBody: '{"name":"Study","color":"#1a73e8"}',
            responseExample: '{"id":"...","name":"Study"}',
            statusCodes: "201, 401, 422",
          },
          {
            method: "PATCH",
            path: "/api/categories/{id}",
            authRequired: true,
            summary: "Update a category",
            requestBody: '{"name":"Labs"}',
            responseExample: '{"id":"...","name":"Labs"}',
            statusCodes: "200, 400, 401, 404",
          },
          {
            method: "DELETE",
            path: "/api/categories/{id}",
            authRequired: true,
            summary: "Delete a category",
            responseExample: "(204 No Content)",
            statusCodes: "204, 400, 401, 404",
          },
          {
            method: "GET",
            path: "/api/preferences",
            authRequired: true,
            summary: "Fetch user preferences (auto-creates defaults on first call)",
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
    title: "Frontend & Backend Integration",
    shortExplanation:
      "Run Next.js and FastAPI side by side, configure CORS correctly for HttpOnly cookies, and complete an end-to-end task creation exercise persisted in MongoDB Atlas.",
    estimatedMinutes: 30,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Section 04, 05, 06, and 09 (or basic auth cookie) configured"],
    implementationStatus: "required",
    sections: [
      {
        id: "integration-flow",
        title: "End-to-End Request Flow & Dual-Server Setup",
        badge: "required",
        objective: "Connect Next.js (port 3000) to FastAPI (port 8000) and MongoDB Atlas.",
        explanation: [
          "Because your Next.js app runs on `http://localhost:3000` and FastAPI runs on `http://localhost:8000`, browsers treat them as two different origins (different port numbers!).",
          "To allow authenticated browser requests across origins, TWO things must match: 1) Next.js `fetch` sends `credentials: 'include'`, and 2) FastAPI `CORSMiddleware` sets `allow_origins=['http://localhost:3000']` (never `'*'`) AND `allow_credentials=True`.",
        ],
        diagram: {
          caption: "Live Integration Pipeline — Task Creation",
          flowAscii: `User clicks "Add Task" in Next.js (/tasks)
      |
      v
Next.js frontend (lib/api.ts -> POST http://localhost:8000/api/tasks, credentials: "include")
      |
      v
FastAPI CORSMiddleware validates Origin: http://localhost:3000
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
FastAPI returns 201 Created JSON (TaskOut)
      |
      v
Next.js updates React state & renders new Task card immediately`,
        },
        commands: [
          {
            label: "Terminal 1 — Run FastAPI Backend (port 8000)",
            windowsPowershell:
              "cd expert-assistant\\backend\n.\\.venv\\Scripts\\Activate.ps1\nuvicorn app.main:app --reload --port 8000",
            macLinux:
              "cd expert-assistant/backend && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000",
            explanation: "Keep Terminal 1 running throughout your development session.",
            expectedOutput: "Uvicorn running on http://127.0.0.1:8000",
          },
          {
            label: "Terminal 2 — Run Next.js Frontend (port 3000)",
            command: "cd expert-assistant/frontend\nnpm run dev",
            explanation: "Keep Terminal 2 running in a second VS Code split terminal.",
            expectedOutput: "▲ Next.js 16.x — Local: http://localhost:3000",
          },
        ],
      },
      {
        id: "e2e-task-exercise",
        title: "Practical Exercise: End-to-End Task Creation & Persistence",
        badge: "required",
        objective: "Prove that a task created in Next.js survives a hard browser refresh via MongoDB Atlas.",
        explanation: [
          "Follow these 10 steps carefully with Chrome/Edge DevTools (`F12 -> Network` tab) open:",
        ],
        testingSteps: [
          "1. Confirm Terminal 1 (`localhost:8000/api/health`) and Terminal 2 (`localhost:3000`) are both running.",
          "2. Confirm `frontend/.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:8000` (restart `npm run dev` if you edited `.env.local`).",
          "3. Open `http://localhost:3000/auth` and register or sign in so the browser holds the HttpOnly `access_token` cookie.",
          "4. Navigate to `http://localhost:3000/tasks`. Observe the `GET /api/tasks` call in DevTools Network returning `200 OK`.",
          "5. Type a task title (e.g. `Verify Day 1 MongoDB persistence`), choose `High` priority, and click **Add Task**.",
          "6. Inspect the `POST /api/tasks` request in DevTools Network: Status `201 Created`, Response JSON includes `id` and `owner_id`.",
          "7. Confirm the task appears in the UI list.",
          "8. Press `Ctrl + R` (or `Cmd + R`) to hard-refresh the browser page.",
          "9. Confirm the task reappears from `GET /api/tasks` — proving it was fetched from MongoDB Atlas, not just React memory!",
          "10. (Bonus) Open MongoDB Atlas -> Browse Collections -> `expert_assistant.tasks` to see your document in the cloud.",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-12-13-connect-cors",
          "Prompt 12 & 13 — Connecting Frontend & Backend + Debugging CORS",
          "Use if `fetch` from `localhost:3000` to `localhost:8000` throws a CORS or Network Error.",
          "My Next.js frontend on `http://localhost:3000` is failing to call FastAPI on `http://localhost:8000` with `credentials: 'include'`. Inspect `frontend/lib/api.ts`, `frontend/.env.local`, and `backend/app/main.py` CORS middleware, explain why browsers block wildcard `*` origins when cookies are enabled, and guide me to fix it."
        ),
      },
    ],
    checklist: [
      { id: "s08-both-running", label: "Frontend (3000) and Backend (8000) running concurrently" },
      { id: "s08-cors", label: "CORS configured with explicit origin and `allow_credentials=True`" },
      { id: "s08-persist", label: "Created task in UI, refreshed page, and verified persistence from MongoDB" },
    ],
  },
];
