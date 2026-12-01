import { createMentorPrompt } from "./prompts-helper";
import type { HandbookModule } from "./types";

export const day1Part3Modules: HandbookModule[] = [
  // =========================================================================
  // SECTION 09 — Authentication
  // =========================================================================
  {
    id: "section-09",
    slug: "authentication",
    navLabel: "09 · Authentication",
    sectionNumber: "09",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Authentication & HttpOnly Cookie Sessions",
    shortExplanation:
      "Implement secure user registration, login, bcrypt password hashing, JWT signing inside HttpOnly cookies, and per-user data isolation.",
    estimatedMinutes: 35,
    difficulty: "Intermediate",
    prerequisites: ["Section 05 & 06 completed"],
    implementationStatus: "required",
    sections: [
      {
        id: "auth-strategy",
        title: "Security Architecture: Why HttpOnly Cookies + bcrypt?",
        badge: "required",
        objective: "Protect user passwords and session tokens against leaks and XSS attacks.",
        explanation: [
          "Never store plaintext passwords. We hash every password with `bcrypt` (automatic random salt + slow key-derivation) before saving to the `users` collection.",
          "After login or registration, FastAPI signs a short-lived JWT (`sub = user_id`) and sets it inside an `HttpOnly` cookie (`access_token`). Because `HttpOnly` cookies cannot be read by JavaScript (`document.cookie`), XSS scripts cannot steal session tokens the way they can from `localStorage`.",
        ],
        bulletPoints: [
          "Registration (`POST /api/auth/register`): Normalize email to lowercase, check duplicate, hash password with `bcrypt`, insert user, set `access_token` cookie, return safe public profile (`id`, `full_name`, `email`).",
          "Login (`POST /api/auth/login`): Verify password with `bcrypt.checkpw`, return generic `401 Invalid email or password` on failure (don't reveal whether the email exists), set `access_token` cookie.",
          "Protected Endpoints (`Depends(get_current_user)`): Read `access_token` cookie, verify JWT signature & expiry, load user from MongoDB, inject into route.",
          "Current User (`GET /api/auth/me`) & Logout (`POST /api/auth/logout`): Return current profile or clear cookie with `response.delete_cookie(...)`.",
        ],
      },
      {
        id: "auth-code",
        title: "Backend Auth Service, Dependency & Router",
        badge: "required",
        explanation: [
          "Create these three files in sequence (`auth_service.py`, `dependencies.py`, and `routers/auth.py`), then include `auth.router` in `backend/app/main.py`.",
        ],
        codeBlocks: [
          {
            filename: "backend/app/services/auth_service.py",
            language: "python",
            badge: "required",
            description: "Password hashing (`bcrypt`) and JWT creation/verification (`pyjwt`).",
            code: `from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from app.core.config import settings


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),
        password_hash.encode("utf-8"),
    )


def create_access_token(user_id: str) -> str:
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": user_id,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> str | None:
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        return payload.get("sub")
    except jwt.PyJWTError:
        return None`,
          },
          {
            filename: "backend/app/dependencies.py",
            language: "python",
            badge: "required",
            description:
              "FastAPI dependency that resolves `current_user` from the HttpOnly cookie — never from a client-supplied user ID.",
            code: `from bson import ObjectId
from fastapi import Cookie, HTTPException, status
from app.db.mongo import get_db
from app.services.auth_service import decode_access_token


async def get_current_user(access_token: str | None = Cookie(default=None)) -> dict:
    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    user_id = decode_access_token(access_token)
    if not user_id or not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session.",
        )

    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )

    return {
        "id": str(user["_id"]),
        "full_name": user["full_name"],
        "email": user["email"],
        "created_at": user["created_at"],
    }`,
          },
          {
            filename: "backend/app/routers/auth.py",
            language: "python",
            badge: "required",
            description: "Auth endpoints setting HttpOnly cookie (`samesite='lax'`, `httponly=True`).",
            code: `from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, EmailStr, Field
from app.core.config import settings
from app.db.mongo import get_db
from app.dependencies import get_current_user
from app.services.auth_service import (
    create_access_token,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
COOKIE_NAME = "access_token"


class RegisterInput(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class LoginInput(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


def set_auth_cookie(response: Response, user_id: str) -> None:
    token = create_access_token(user_id)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterInput, response: Response):
    db = get_db()
    email = payload.email.strip().lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="Email is already registered.")

    now = datetime.now(timezone.utc)
    doc = {
        "full_name": payload.full_name.strip(),
        "email": email,
        "password_hash": hash_password(payload.password),
        "created_at": now,
    }
    res = await db.users.insert_one(doc)
    user_id = str(res.inserted_id)
    set_auth_cookie(response, user_id)
    return {"id": user_id, "full_name": doc["full_name"], "email": email, "created_at": now}


@router.post("/login")
async def login(payload: LoginInput, response: Response):
    db = get_db()
    email = payload.email.strip().lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user_id = str(user["_id"])
    set_auth_cookie(response, user_id)
    return {
        "id": user_id,
        "full_name": user["full_name"],
        "email": user["email"],
        "created_at": user["created_at"],
    }


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"success": True}


@router.get("/me")
async def me(current_user: dict = Depends(get_current_user)):
    return current_user`,
          },
          {
            filename: "frontend/app/auth/page.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Sign In & Create Account UI wired to `POST /api/auth/login` and `POST /api/auth/register`.",
            code: `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import type { User } from "@/types/workspace";

export default function AuthPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch<User>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch<User>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ full_name: fullName, email, password }),
      });
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Expert Assistant Account</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            {error ? (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
                {error}
              </p>
            ) : null}

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-3">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                />
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-3">
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  required
                />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 8 characters)"
                  minLength={8}
                  required
                />
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}`,
          },
        ],
        testingSteps: [
          "Build `frontend/app/auth/page.tsx` with Register & Login tabs calling `POST /api/auth/register` and `POST /api/auth/login` via `apiFetch`.",
          "Register User A, create a task, sign out (`POST /api/auth/logout`), register User B, and verify User B sees 0 tasks (proving user-specific isolation!).",
        ],
        aiPrompt: createMentorPrompt(
          "prompt-11-authentication",
          "Prompt 11 — Implementing Authentication Securely",
          "Use when wiring `frontend/app/auth/page.tsx` or auditing your FastAPI cookie/JWT flow.",
          "Inspect `backend/app/routers/auth.py` and `backend/app/dependencies.py`. Guide me to build `frontend/app/auth/page.tsx` with Register and Login forms using `apiFetch`, redirect to `/` on success, and verify in Chrome DevTools -> Application -> Cookies that `access_token` is marked `HttpOnly`."
        ),
      },
    ],
    checklist: [
      { id: "s09-hash", label: "Passwords hashed with `bcrypt` and `password_hash` excluded from responses" },
      { id: "s09-cookie", label: "JWT stored in `HttpOnly` cookie and verified via `get_current_user`" },
      { id: "s09-isolation", label: "Verified two different user accounts cannot see each other's tasks" },
    ],
  },

  // =========================================================================
  // SECTION 10 — File Upload
  // =========================================================================
  {
    id: "section-10",
    slug: "file-upload",
    navLabel: "10 · File Upload",
    sectionNumber: "10",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Document Upload & Persistent Storage Adapter",
    shortExplanation:
      "Handle multipart file uploads from Next.js FormData to FastAPI UploadFile, validate file types and sizes, save files cleanly, and record document metadata in MongoDB.",
    estimatedMinutes: 25,
    difficulty: "Intermediate",
    prerequisites: ["Section 05 & 09 completed", "`python-multipart` installed"],
    implementationStatus: "required",
    sections: [
      {
        id: "upload-pipeline",
        title: "Validated File Upload (Frontend FormData -> FastAPI UploadFile)",
        badge: "required",
        objective: "Upload `.pdf`, `.txt`, and `.md` study documents up to 5 MB safely.",
        explanation: [
          "Notice two important engineering truths about file uploads:",
          "1. When sending `FormData` from Next.js, you must NOT manually set `Content-Type: application/json` (our `apiFetch` helper already checks `options.body instanceof FormData` so the browser sets the multipart boundary automatically!).",
          "2. Never pretend an in-memory `await file.read()` is persisted! In Day 1 local development, we write validated bytes to a user-scoped folder on disk (`backend/uploads/<owner_id>/<uuid>_<safe_name>`) behind a clean storage helper so the Web/Cloud Team can swap in Google Cloud Storage (GCS) on Day 3 without changing the router contract.",
        ],
        codeBlocks: [
          {
            filename: "backend/app/routers/documents.py",
            language: "python",
            badge: "required",
            description:
              "Validates extension, MIME type, and max size (5 MB), writes file to local dev storage (`UPLOAD_DIR`), and saves metadata in MongoDB `documents`.",
            code: `from datetime import datetime, timezone
from pathlib import Path
import re
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from app.core.config import settings
from app.db.mongo import get_db
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/documents", tags=["Documents"])

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md"}
ALLOWED_CONTENT_TYPES = {"application/pdf", "text/plain", "text/markdown"}
MAX_FILE_BYTES = 5 * 1024 * 1024  # 5 MB


def sanitize_filename(raw_name: str) -> str:
    base = Path(raw_name).name
    return re.sub(r"[^A-Za-z0-9._-]", "_", base)[:100] or "document"


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    safe_name = sanitize_filename(file.filename or "upload.txt")
    ext = Path(safe_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS or file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Allowed: PDF, TXT, and Markdown (.md).",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(raw_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 5 MB size limit.")

    # Day 1 local disk persistence adapter (swapped for GCS/S3 by Web/Cloud Team on Day 3)
    owner_dir = Path(settings.UPLOAD_DIR) / current_user["id"]
    owner_dir.mkdir(parents=True, exist_ok=True)
    storage_key = f"{uuid.uuid4().hex}_{safe_name}"
    target_path = owner_dir / storage_key
    target_path.write_bytes(raw_bytes)

    db = get_db()
    now = datetime.now(timezone.utc)
    doc = {
        "filename": safe_name,
        "content_type": file.content_type,
        "size_bytes": len(raw_bytes),
        "storage_provider": "local_disk",
        "storage_key": str(target_path),
        "status": "uploaded",
        "owner_id": current_user["id"],
        "created_at": now,
    }
    res = await db.documents.insert_one(doc)
    return {
        "id": str(res.inserted_id),
        "filename": doc["filename"],
        "content_type": doc["content_type"],
        "size_bytes": doc["size_bytes"],
        "status": doc["status"],
        "owner_id": doc["owner_id"],
        "created_at": doc["created_at"],
    }


@router.get("")
async def list_documents(current_user: dict = Depends(get_current_user)):
    db = get_db()
    cursor = db.documents.find({"owner_id": current_user["id"]}).sort("created_at", -1)
    docs = await cursor.to_list(length=100)
    return [
        {
            "id": str(d["_id"]),
            "filename": d["filename"],
            "content_type": d["content_type"],
            "size_bytes": d["size_bytes"],
            "status": d["status"],
            "owner_id": d["owner_id"],
            "created_at": d["created_at"],
        }
        for d in docs
    ]`,
          },
        ],
        callout: {
          tone: "warning",
          title: "Cloud Deployment Note (Day 3)",
          body: "Local disk (`backend/uploads/`) works great on your laptop for Day 1. When deploying containers to Google Cloud Run on Day 3, container filesystems are ephemeral—the Web/Cloud Team configures a persistent object bucket (Google Cloud Storage) via the same storage adapter.",
        },
      },
    ],
    checklist: [
      { id: "s10-upload", label: "Uploaded a `.pdf` or `.txt` file via `/api/documents/upload`" },
      { id: "s10-validate", label: "Confirmed oversized or `.exe` files are rejected with 400/413" },
      { id: "s10-meta", label: "Verified metadata appears in `GET /api/documents` with `owner_id`" },
    ],
  },

  // =========================================================================
  // SECTION 11 — AI Workspace Preparation
  // =========================================================================
  {
    id: "section-11",
    slug: "ai-workspace",
    navLabel: "11 · AI Workspace Preparation",
    sectionNumber: "11",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "AI Workspace Preparation (Chat UI & Day 2 Handoff)",
    shortExplanation:
      "Build the interactive AI Assistant chat layout, message bubbles, file attachment drawer, loading/error states, and conversation list ready for Day 2 intelligence.",
    estimatedMinutes: 25,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Section 04 & 10 completed"],
    implementationStatus: "required",
    sections: [
      {
        id: "chat-ui-prep",
        title: "Build the Day 1 Chat Interface (`frontend/app/chat/page.tsx`)",
        badge: "required",
        objective: "Prepare the visual chat experience, file attachment picker, loading indicator, and error banner.",
        explanation: [
          "On Day 1, our responsibility as the Web Team is to deliver a polished, accessible chat workspace and document upload integration point. We do NOT fake an LLM response—instead, the Day 1 UI clearly displays a 'Day 2 AI Integration Ready' response preview while validating input, loading state, error recovery, and real document uploads.",
        ],
        codeBlocks: [
          {
            filename: "frontend/app/chat/page.tsx",
            language: "tsx",
            badge: "required",
            description:
              "Complete Chat UI with conversation sidebar, message list, loading state, error state, and real `/api/documents/upload` integration.",
            code: `"use client";

import { useEffect, useState } from "react";
import { Paperclip, Send, Bot, User as UserIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { UploadedDocument } from "@/types/workspace";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Workspace ready! Upload your study PDFs or notes on the left. Tomorrow (Day 2), the AI Team will connect Gemini, RAG embeddings, and tool calling directly to this chat interface.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [docs, setDocs] = useState<UploadedDocument[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    apiFetch<UploadedDocument[]>("/api/documents")
      .then(setDocs)
      .catch(() => {});
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploaded = await apiFetch<UploadedDocument>("/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      setDocs((prev) => [uploaded, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setError(null);
    setSending(true);
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content: text }]);

    // Day 1 integration placeholder — replaced by POST /api/chat (RAG + Agent) on Day 2
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: \`ai-\${Date.now()}\`,
          role: "assistant",
          content: \`[Day 1 UI Ready] Received your prompt ("\${text}"). Day 2 will ground this answer across your \${docs.length} uploaded document(s) and workspace tasks.\`,
        },
      ]);
      setSending(false);
    }, 350);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[calc(100vh-9rem)]">
      <Card className="p-4 flex flex-col gap-3 overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">Knowledge Files</h2>
          <label className="cursor-pointer text-xs font-medium text-blue-600 hover:underline flex items-center gap-1">
            <Paperclip className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Attach"}
            <input type="file" accept=".pdf,.txt,.md" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
        {docs.length === 0 ? (
          <p className="text-xs text-slate-500">No documents uploaded yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {docs.map((d) => (
              <li key={d.id} className="p-2 rounded border bg-slate-50 truncate" title={d.filename}>
                {d.filename}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="lg:col-span-3 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={\`flex gap-3 \${m.role === "user" ? "justify-end" : ""}\`}>
              <div className={\`flex gap-2.5 max-w-[80%] rounded-xl px-4 py-2.5 text-sm \${
                m.role === "user" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"
              }\`}>
                {m.role === "assistant" ? <Bot className="h-4 w-4 mt-0.5 shrink-0" /> : <UserIcon className="h-4 w-4 mt-0.5 shrink-0" />}
                <span>{m.content}</span>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Waiting for response...
            </div>
          )}
        </div>
        {error && <p className="px-4 py-2 text-xs text-red-600 bg-red-50 border-t">{error}</p>}
        <form onSubmit={handleSend} className="p-3 border-t flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Expert Assistant anything..."
          />
          <Button type="submit" disabled={sending || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}`,
          },
        ],
      },
      {
        id: "day2-handoff-scope",
        title: "What the AI Team Connects on Day 2",
        badge: "future-day-2",
        explanation: [
          "Day 1 stops cleanly at the UI + uploaded document storage boundary. On Day 2 (INTELLIGENCE), the AI Team extends your backend with:",
        ],
        bulletPoints: [
          "LLM Integration (Gemini API)",
          "Document Processing & Text Chunking",
          "Dense Embeddings & Vector Search",
          "Retrieval-Augmented Generation (RAG) with Source Citations",
          "Tool Calling (`search_notes`, `create_task`, `list_events`) & Agent Workflows",
        ],
      },
    ],
    checklist: [
      { id: "s11-chat", label: "Built `frontend/app/chat/page.tsx` with messages, loading, and error states" },
      { id: "s11-attach", label: "Tested uploading a document directly from the Chat Knowledge Files panel" },
    ],
  },

  // =========================================================================
  // SECTION 12 — Git and GitHub
  // =========================================================================
  {
    id: "section-12",
    slug: "git-github",
    navLabel: "12 · Git & GitHub",
    sectionNumber: "12",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Git & GitHub Checkpoint Workflow",
    shortExplanation:
      "Save your Day 1 progress safely to GitHub using clean branches and commits—without ever leaking `.env` secrets.",
    estimatedMinutes: 15,
    difficulty: "Beginner",
    prerequisites: ["Section 03 Git remote configured"],
    implementationStatus: "required",
    sections: [
      {
        id: "git-workflow",
        title: "Essential Git Commands Explained",
        badge: "required",
        explanation: [
          "Always inspect `git status` BEFORE running `git add` so you immediately catch any accidental `.env`, `node_modules/`, or `.venv/` files.",
        ],
        commands: [
          {
            label: "1. Check tracked & untracked files (verify NO .env appears!)",
            command: "cd expert-assistant\ngit status",
            explanation:
              "If `.env` or `.env.local` appears in red under Untracked files, STOP and check your `.gitignore` before staging.",
            expectedOutput: "On branch main — Untracked files: .gitignore, frontend/, backend/",
          },
          {
            label: "2. Stage, commit, and create your Day 1 milestone branch",
            command:
              'git add .\ngit commit -m "feat(day1): complete Expert Assistant frontend, FastAPI backend, and MongoDB integration"\ngit branch -M main\ngit push -u origin main',
            explanation:
              "`git add .` stages safe project files, `git commit` records a snapshot locally, and `git push -u origin main` uploads it to GitHub.",
            expectedOutput: "Branch 'main' set up to track 'origin/main'.",
          },
          {
            label: "3. Pull updates safely when collaborating",
            command: "git pull origin main --rebase",
            explanation: "Fetches remote changes and replays your local commits cleanly on top.",
          },
        ],
        aiPrompt: createMentorPrompt(
          "prompt-15-git-errors",
          "Prompt 15 — Understanding & Fixing Git Errors",
          "Use if `git push` is rejected or you accidentally staged `.env`.",
          "I got a Git error while trying to commit/push my `expert-assistant` repo. Here is the exact terminal output: [PASTE ERROR]. Explain what caused it and give me the exact safe recovery commands without losing my code."
        ),
      },
    ],
    checklist: [
      { id: "s12-status", label: "Verified `git status` does NOT include `.env` or `.env.local`" },
      { id: "s12-pushed", label: "Committed and pushed Day 1 code to GitHub `main`" },
    ],
  },

  // =========================================================================
  // SECTION 13 — Final Day 1 Challenge
  // =========================================================================
  {
    id: "section-13",
    slug: "final-challenge",
    navLabel: "13 · Final Day 1 Challenge",
    sectionNumber: "13",
    group: "day-1",
    dayTag: "Day 1 · BUILD",
    title: "Final Day 1 Verification Challenge",
    shortExplanation:
      "Demonstrate your complete full-stack Expert Assistant pipeline running locally from browser UI to FastAPI to MongoDB Atlas.",
    estimatedMinutes: 20,
    difficulty: "Beginner–Intermediate",
    prerequisites: ["Sections 01–12 completed"],
    implementationStatus: "required",
    sections: [
      {
        id: "day1-challenge-steps",
        title: "9-Step Live Mentor Checkpoint",
        badge: "required",
        objective: "Complete and verify every step below before raising your hand for a Day 1 mentor sign-off.",
        explanation: [
          "During the final 30 minutes of Day 1, Web Team mentors (led by Suraj Phirke and Dhruv Jain) will check your live application against these 9 criteria:",
        ],
        testingSteps: [
          "1. Run the Next.js application on http://localhost:3000 with zero console/build errors.",
          "2. Run the FastAPI backend on http://localhost:8000 and show Swagger UI at /docs.",
          "3. Confirm MongoDB Atlas connectivity via GET /api/health returning `{\"status\":\"ok\",\"database\":\"connected\"}`.",
          "4. Sign in with your registered account and confirm `access_token` is stored as an HttpOnly cookie.",
          "5. Create a new task through the Expert Assistant `/tasks` UI.",
          "6. Verify the task document is stored in MongoDB Atlas with your `owner_id`.",
          "7. Retrieve and display saved tasks from `GET /api/tasks`.",
          "8. Hard-refresh the browser (`Ctrl + R`) and prove the task persists from the database.",
          "9. Explain in your own words: User click -> Next.js `apiFetch` -> CORS check -> FastAPI dependency -> Pydantic validation -> PyMongo Async -> MongoDB Atlas -> JSON response -> UI re-render.",
        ],
        // aiPrompt: createMentorPrompt(
        //   "prompt-17-final-challenge",
        //   "Prompt 17 — Preparing for the Final Day 1 Challenge",
        //   "Use to run a self-check interview before your mentor demo.",
        //   "Quiz me on the 9 steps of the Final Day 1 Challenge for Expert Assistant. Ask me to explain the request flow from Next.js to FastAPI and MongoDB Atlas, check my code for missing `owner_id` filters or exposed secrets, and tell me if anything is incomplete."
        // ),
      },
    ],
    checklist: [
      { id: "s13-1", label: "Next.js app running cleanly at http://localhost:3000" },
      { id: "s13-2", label: "FastAPI backend running cleanly at http://localhost:8000" },
      { id: "s13-3", label: "MongoDB Atlas connected (`GET /api/health` -> connected)" },
      { id: "s13-4", label: "Task created via UI, saved in MongoDB, and verified after browser refresh" },
      { id: "s13-5", label: "Code committed and pushed to GitHub (without `.env`)" },
    ],
  },
];
