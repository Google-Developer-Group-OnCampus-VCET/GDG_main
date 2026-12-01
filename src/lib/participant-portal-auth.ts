import { getSessionSigningSecret } from "@/lib/auth";
import type { ParticipantPortalConfig } from "@/types";

export const PARTICIPANT_COOKIE_NAME = "gdg_z2h_participant_session";
const MAX_SESSION_DURATION_MS = 12 * 60 * 60 * 1000; // 12 hours
const DEFAULT_DEV_PARTICIPANT_SECRET = "gdg-vcet-z2h-participant-portal-secret-2026";

function getParticipantSigningSecret(): string {
  if (process.env.PARTICIPANT_SESSION_SECRET?.trim()) {
    return process.env.PARTICIPANT_SESSION_SECRET.trim();
  }
  const adminSecret = getSessionSigningSecret();
  if (adminSecret) return adminSecret;
  return process.env.NODE_ENV === "production" ? "" : DEFAULT_DEV_PARTICIPANT_SECRET;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function toBase64(obj: unknown): string {
  const jsonStr = JSON.stringify(obj);
  if (typeof btoa === "function") {
    return btoa(jsonStr);
  }
  return Buffer.from(jsonStr).toString("base64");
}

function fromBase64<T>(str: string): T | null {
  try {
    const jsonStr =
      typeof atob === "function"
        ? atob(str)
        : Buffer.from(str, "base64").toString("utf-8");
    return JSON.parse(jsonStr) as T;
  } catch {
    return null;
  }
}

export interface ParticipantSessionPayload {
  scope: "zero-to-hero-participants";
  codeVersion: string;
  issuedAt: number;
  expiresAt: number;
}

/**
 * Computes a short fingerprint of the active access code so rotating the access code
 * automatically invalidates previously issued participant cookies.
 */
async function computeCodeVersion(accessCode: string): Promise<string> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(accessCode));
  return Array.from(new Uint8Array(digest))
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function verifyParticipantAccessCode(
  inputCode: string,
  config: ParticipantPortalConfig
): boolean {
  const cleanInput = inputCode.trim();
  const expected = config.accessCode.trim();
  if (!cleanInput || !expected) return false;
  return constantTimeEqual(cleanInput, expected);
}

export async function createParticipantSessionToken(
  config: ParticipantPortalConfig,
  nowMs: number = Date.now()
): Promise<string> {
  const secret = getParticipantSigningSecret();
  if (!secret) {
    throw new Error(
      "PARTICIPANT_SESSION_SECRET (or ADMIN_SESSION_SECRET) must be configured in production."
    );
  }

  const closeMs = new Date(config.closesAt).getTime();
  const maxSessionEnd = nowMs + MAX_SESSION_DURATION_MS;
  const expiresAt =
    Number.isFinite(closeMs) && closeMs > nowMs
      ? Math.min(maxSessionEnd, closeMs)
      : maxSessionEnd;

  const payload: ParticipantSessionPayload = {
    scope: "zero-to-hero-participants",
    codeVersion: await computeCodeVersion(config.accessCode),
    issuedAt: nowMs,
    expiresAt,
  };

  const encoded = toBase64(payload);
  const signature = await hmacSign(encoded, secret);
  return `${encoded}.${signature}`;
}

export async function verifyParticipantSessionToken(
  token: string | undefined | null,
  config: ParticipantPortalConfig,
  nowMs: number = Date.now()
): Promise<ParticipantSessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const secret = getParticipantSigningSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = await hmacSign(encoded, secret);
  if (!constantTimeEqual(signature, expectedSig)) return null;

  const payload = fromBase64<ParticipantSessionPayload>(encoded);
  if (!payload || payload.scope !== "zero-to-hero-participants") return null;
  if (typeof payload.expiresAt !== "number" || nowMs > payload.expiresAt) {
    return null;
  }

  const currentCodeVersion = await computeCodeVersion(config.accessCode);
  if (!constantTimeEqual(payload.codeVersion || "", currentCodeVersion)) {
    return null;
  }

  return payload;
}

export async function isParticipantSessionValidFromCookies(
  config: ParticipantPortalConfig
): Promise<boolean> {
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const token = cookieStore.get(PARTICIPANT_COOKIE_NAME)?.value;
    const verified = await verifyParticipantSessionToken(token, config);
    return Boolean(verified);
  } catch {
    return false;
  }
}

export function getParticipantCookieOptions(maxAgeSeconds?: number): {
  name: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
} {
  return {
    name: PARTICIPANT_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds ?? Math.floor(MAX_SESSION_DURATION_MS / 1000),
  };
}
