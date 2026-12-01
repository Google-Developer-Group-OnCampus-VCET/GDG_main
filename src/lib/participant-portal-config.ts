import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getAdminDb } from "@/lib/firebase/admin";
import { getCached, invalidateCache, setCached } from "@/lib/db/cache";
import type {
  ParticipantPortalConfig,
  ParticipantPortalEventStatus,
  ParticipantWindowEvaluation,
} from "@/types";

export const IST_TIMEZONE = "Asia/Kolkata";
const DEFAULT_DEV_ACCESS_CODE = "Z2H-VCET-2026";
const CACHE_KEY = "participant-portal:config";

export const DEFAULT_PARTICIPANT_PORTAL_CONFIG: ParticipantPortalConfig = {
  opensAt: "2026-12-01T00:00:00+05:30",
  closesAt: "2026-12-04T23:59:59+05:30",
  accessCode: DEFAULT_DEV_ACCESS_CODE,
  eventStatus: "live",
  docsVisible: true,
  activeDay: 1,
  announcementBanner:
    "Day 1 — BUILD (Expert Assistant) is active. Follow Sections 01–13 in sequence and verify every checkpoint before moving ahead.",
};

function resolvePortalDbPath(): string {
  const isReadOnlyServerless =
    process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);

  if (!isReadOnlyServerless) {
    const localDir = path.join(process.cwd(), "data");
    try {
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      fs.accessSync(localDir, fs.constants.W_OK);
      return path.join(localDir, "participant-portal.db");
    } catch {
      // Fall through to tmpdir
    }
  }

  const tmpDir = path.join(os.tmpdir(), "gdg-data");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  return path.join(tmpDir, "participant-portal.db");
}

let _portalDb: DatabaseSync | null = null;

function getPortalDb(): DatabaseSync {
  if (_portalDb) return _portalDb;
  _portalDb = new DatabaseSync(resolvePortalDbPath());
  _portalDb.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS portal_config (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  return _portalDb;
}

/**
 * Formats an ISO timestamp or Date in Asia/Kolkata (IST) for server-rendered screens.
 */
export function formatIstDateTime(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return String(input);
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: IST_TIMEZONE,
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " IST"
  );
}

/**
 * Converts a stored ISO timestamp into a `YYYY-MM-DDTHH:mm` value in Asia/Kolkata
 * for `<input type="datetime-local">` in the Admin Console.
 */
export function toIstDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "2026-12-01T09:30";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }
  const hour = map.hour === "24" ? "00" : map.hour;
  return `${map.year}-${map.month}-${map.day}T${hour}:${map.minute}`;
}

/**
 * Normalizes a date/time string into an ISO-8601 timestamp anchored to Asia/Kolkata (+05:30)
 * when no explicit offset is provided.
 */
export function normalizeIstTimestamp(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // If no timezone offset (e.g. "2026-12-01T09:30" or "2026-12-01T09:30:00"), append +05:30
  const hasOffset = /([zZ]|[+-]\d{2}:\d{2})$/.test(trimmed);
  const candidate = hasOffset
    ? trimmed
    : trimmed.length === 16
      ? `${trimmed}:00+05:30`
      : `${trimmed}+05:30`;

  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) return null;
  return candidate;
}

function normalizeStatus(raw: unknown): ParticipantPortalEventStatus {
  if (raw === "scheduled" || raw === "live" || raw === "paused" || raw === "ended") {
    return raw;
  }
  return DEFAULT_PARTICIPANT_PORTAL_CONFIG.eventStatus;
}

function normalizeActiveDay(raw: unknown): 1 | 2 | 3 | 4 {
  const num = Number(raw);
  if (num === 1 || num === 2 || num === 3 || num === 4) return num;
  return 1;
}

function mergeConfig(partial?: Partial<ParticipantPortalConfig> | null): ParticipantPortalConfig {
  return {
    opensAt:
      (partial?.opensAt && normalizeIstTimestamp(partial.opensAt)) ||
      DEFAULT_PARTICIPANT_PORTAL_CONFIG.opensAt,
    closesAt:
      (partial?.closesAt && normalizeIstTimestamp(partial.closesAt)) ||
      DEFAULT_PARTICIPANT_PORTAL_CONFIG.closesAt,
    accessCode:
      typeof partial?.accessCode === "string" && partial.accessCode.trim().length > 0
        ? partial.accessCode.trim()
        : DEFAULT_PARTICIPANT_PORTAL_CONFIG.accessCode,
    eventStatus: normalizeStatus(partial?.eventStatus),
    docsVisible:
      typeof partial?.docsVisible === "boolean"
        ? partial.docsVisible
        : DEFAULT_PARTICIPANT_PORTAL_CONFIG.docsVisible,
    activeDay: normalizeActiveDay(partial?.activeDay),
    announcementBanner:
      typeof partial?.announcementBanner === "string"
        ? partial.announcementBanner
        : DEFAULT_PARTICIPANT_PORTAL_CONFIG.announcementBanner,
    updatedAt: partial?.updatedAt,
  };
}

function applyEnvironmentOverrides(base: ParticipantPortalConfig): ParticipantPortalConfig {
  const envOpen = process.env.ZERO_TO_HERO_OPEN_AT
    ? normalizeIstTimestamp(process.env.ZERO_TO_HERO_OPEN_AT)
    : null;
  const envClose = process.env.ZERO_TO_HERO_CLOSE_AT
    ? normalizeIstTimestamp(process.env.ZERO_TO_HERO_CLOSE_AT)
    : null;
  const envCode = process.env.ZERO_TO_HERO_ACCESS_CODE?.trim();
  const envStatus = process.env.ZERO_TO_HERO_STATUS?.trim();
  const envVisible = process.env.ZERO_TO_HERO_DOCS_VISIBLE?.trim().toLowerCase();
  const envDay = process.env.ZERO_TO_HERO_ACTIVE_DAY?.trim();

  return {
    ...base,
    opensAt: envOpen ?? base.opensAt,
    closesAt: envClose ?? base.closesAt,
    accessCode: envCode && envCode.length > 0 ? envCode : base.accessCode,
    eventStatus: envStatus ? normalizeStatus(envStatus) : base.eventStatus,
    docsVisible:
      envVisible === "true"
        ? true
        : envVisible === "false"
          ? false
          : base.docsVisible,
    activeDay: envDay ? normalizeActiveDay(envDay) : base.activeDay,
  };
}

export function getParticipantPortalEnvOverrides(): Record<
  "opensAt" | "closesAt" | "accessCode" | "eventStatus" | "docsVisible" | "activeDay",
  boolean
> {
  return {
    opensAt: Boolean(process.env.ZERO_TO_HERO_OPEN_AT?.trim()),
    closesAt: Boolean(process.env.ZERO_TO_HERO_CLOSE_AT?.trim()),
    accessCode: Boolean(process.env.ZERO_TO_HERO_ACCESS_CODE?.trim()),
    eventStatus: Boolean(process.env.ZERO_TO_HERO_STATUS?.trim()),
    docsVisible: Boolean(process.env.ZERO_TO_HERO_DOCS_VISIBLE?.trim()),
    activeDay: Boolean(process.env.ZERO_TO_HERO_ACTIVE_DAY?.trim()),
  };
}

export function getLocalParticipantPortalConfig(): ParticipantPortalConfig {
  try {
    const db = getPortalDb();
    const row = db
      .prepare("SELECT payload FROM portal_config WHERE id = 'zero-to-hero'")
      .get() as { payload?: string } | undefined;
    if (!row?.payload) return DEFAULT_PARTICIPANT_PORTAL_CONFIG;
    return mergeConfig(JSON.parse(row.payload) as Partial<ParticipantPortalConfig>);
  } catch {
    return DEFAULT_PARTICIPANT_PORTAL_CONFIG;
  }
}

export function saveLocalParticipantPortalConfig(
  config: ParticipantPortalConfig
): ParticipantPortalConfig {
  const normalized: ParticipantPortalConfig = {
    ...mergeConfig(config),
    updatedAt: new Date().toISOString(),
  };
  const db = getPortalDb();
  db.prepare(`
    INSERT OR REPLACE INTO portal_config (id, payload, updated_at)
    VALUES ('zero-to-hero', ?, ?)
  `).run(JSON.stringify(normalized), normalized.updatedAt!);
  return normalized;
}

export async function getParticipantPortalConfigAsync(): Promise<ParticipantPortalConfig> {
  const cached = getCached<ParticipantPortalConfig>(CACHE_KEY);
  if (cached) {
    return applyEnvironmentOverrides(cached);
  }

  try {
    const fsDb = getAdminDb();
    if (fsDb) {
      const doc = await fsDb.collection("site_content").doc("participant_portal").get();
      if (doc.exists) {
        const merged = mergeConfig(doc.data() as Partial<ParticipantPortalConfig>);
        setCached(CACHE_KEY, merged, 60 * 1000);
        return applyEnvironmentOverrides(merged);
      }
    }
  } catch (err) {
    console.warn("Firestore getParticipantPortalConfig failed, using local store:", (err as Error).message);
  }

  const local = getLocalParticipantPortalConfig();
  setCached(CACHE_KEY, local, 60 * 1000);
  return applyEnvironmentOverrides(local);
}

export async function updateParticipantPortalConfigAsync(
  nextConfig: Partial<ParticipantPortalConfig>
): Promise<ParticipantPortalConfig> {
  const existing = await getParticipantPortalConfigAsync();
  const merged = mergeConfig({
    ...existing,
    ...nextConfig,
    accessCode:
      typeof nextConfig.accessCode === "string" && nextConfig.accessCode.trim().length > 0
        ? nextConfig.accessCode.trim()
        : existing.accessCode,
  });

  const savedLocal = saveLocalParticipantPortalConfig(merged);

  try {
    const fsDb = getAdminDb();
    if (fsDb) {
      await fsDb
        .collection("site_content")
        .doc("participant_portal")
        .set(savedLocal, { merge: true });
    }
  } catch (err) {
    console.warn("Firestore updateParticipantPortalConfig failed, saved locally:", (err as Error).message);
  }

  invalidateCache(CACHE_KEY);
  return applyEnvironmentOverrides(savedLocal);
}

/**
 * Evaluates whether the participant documentation portal is currently accessible
 * using server-side wall clock time and Asia/Kolkata window boundaries.
 */
export function evaluateEventWindow(
  config: ParticipantPortalConfig,
  now: Date = new Date()
): ParticipantWindowEvaluation {
  const nowMs = now.getTime();
  const openMs = new Date(config.opensAt).getTime();
  const closeMs = new Date(config.closesAt).getTime();

  let state: ParticipantWindowEvaluation["state"] = "open";

  if (!config.docsVisible) {
    state = "hidden";
  } else if (config.eventStatus === "ended") {
    state = "ended";
  } else if (config.eventStatus === "paused") {
    state = "paused";
  } else if (Number.isFinite(openMs) && nowMs < openMs) {
    state = "not_started";
  } else if (Number.isFinite(closeMs) && nowMs > closeMs) {
    state = "ended";
  } else {
    state = "open";
  }

  return {
    state,
    isAccessible: state === "open",
    serverNowIso: now.toISOString(),
    serverNowIstFormatted: formatIstDateTime(now),
    opensAtIso: config.opensAt,
    opensAtIstFormatted: formatIstDateTime(config.opensAt),
    closesAtIso: config.closesAt,
    closesAtIstFormatted: formatIstDateTime(config.closesAt),
    eventStatus: config.eventStatus,
    docsVisible: config.docsVisible,
    activeDay: config.activeDay,
    announcementBanner: config.announcementBanner,
  };
}
