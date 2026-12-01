import { NextResponse } from "next/server";
import { getAdminRoleFromRequest } from "@/lib/auth";
import { logAuditEventAsync } from "@/lib/db";
import {
  evaluateEventWindow,
  getParticipantPortalConfigAsync,
  getParticipantPortalEnvOverrides,
  normalizeIstTimestamp,
  updateParticipantPortalConfigAsync,
} from "@/lib/participant-portal-config";
import { getClientIp } from "@/lib/rate-limit";
import type { ParticipantPortalConfig, ParticipantPortalEventStatus } from "@/types";

const VALID_STATUSES: ParticipantPortalEventStatus[] = [
  "scheduled",
  "live",
  "paused",
  "ended",
];

export async function GET(request: Request) {
  const role = await getAdminRoleFromRequest(request);
  if (!role) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Admin authorization required." },
      { status: 401 }
    );
  }
  if (role !== "admin") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Restricted to Master Admin." },
      { status: 403 }
    );
  }

  const config = await getParticipantPortalConfigAsync();
  const evaluation = evaluateEventWindow(config);
  const envOverrides = getParticipantPortalEnvOverrides();

  return NextResponse.json({
    success: true,
    config,
    evaluation,
    envOverrides,
  });
}

export async function PATCH(request: Request) {
  const role = await getAdminRoleFromRequest(request);
  if (!role) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Admin authorization required." },
      { status: 401 }
    );
  }
  if (role !== "admin") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "Restricted to Master Admin." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as Partial<ParticipantPortalConfig> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "INVALID_REQUEST", message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const updates: Partial<ParticipantPortalConfig> = {};

  if (typeof body.opensAt === "string") {
    const normalized = normalizeIstTimestamp(body.opensAt);
    if (!normalized) {
      return NextResponse.json(
        { error: "INVALID_INPUT", message: "Invalid opening date/time." },
        { status: 400 }
      );
    }
    updates.opensAt = normalized;
  }

  if (typeof body.closesAt === "string") {
    const normalized = normalizeIstTimestamp(body.closesAt);
    if (!normalized) {
      return NextResponse.json(
        { error: "INVALID_INPUT", message: "Invalid closing date/time." },
        { status: 400 }
      );
    }
    updates.closesAt = normalized;
  }

  if (updates.opensAt && updates.closesAt) {
    if (new Date(updates.closesAt).getTime() <= new Date(updates.opensAt).getTime()) {
      return NextResponse.json(
        {
          error: "INVALID_WINDOW",
          message: "Closing date/time must be after opening date/time.",
        },
        { status: 400 }
      );
    }
  }

  if (body.eventStatus !== undefined) {
    if (!VALID_STATUSES.includes(body.eventStatus)) {
      return NextResponse.json(
        { error: "INVALID_INPUT", message: "Invalid event status." },
        { status: 400 }
      );
    }
    updates.eventStatus = body.eventStatus;
  }

  if (body.docsVisible !== undefined) {
    updates.docsVisible = Boolean(body.docsVisible);
  }

  if (body.activeDay !== undefined) {
    const day = Number(body.activeDay);
    if (day !== 1 && day !== 2 && day !== 3 && day !== 4) {
      return NextResponse.json(
        { error: "INVALID_INPUT", message: "Active day must be 1, 2, 3, or 4." },
        { status: 400 }
      );
    }
    updates.activeDay = day;
  }

  if (typeof body.accessCode === "string" && body.accessCode.trim().length > 0) {
    if (body.accessCode.trim().length < 6) {
      return NextResponse.json(
        {
          error: "INVALID_INPUT",
          message: "Access code must be at least 6 characters long.",
        },
        { status: 400 }
      );
    }
    updates.accessCode = body.accessCode.trim();
  }

  if (typeof body.announcementBanner === "string") {
    updates.announcementBanner = body.announcementBanner.trim();
  }

  const saved = await updateParticipantPortalConfigAsync(updates);
  const evaluation = evaluateEventWindow(saved);
  const envOverrides = getParticipantPortalEnvOverrides();

  try {
    await logAuditEventAsync({
      action: "PARTICIPANT_PORTAL_UPDATED",
      actorRole: role,
      actorIdentifier: "Master Admin",
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent") || undefined,
      eventSlug: "dev-to-cloud",
      details: {
        opensAt: saved.opensAt,
        closesAt: saved.closesAt,
        eventStatus: saved.eventStatus,
        docsVisible: saved.docsVisible,
        activeDay: saved.activeDay,
        accessCodeRotated: Boolean(updates.accessCode),
      },
    });
  } catch {
    // Non-blocking if legacy local gdg.db audit table differs
  }

  return NextResponse.json({
    success: true,
    message: "Zero to Hero participant portal settings updated.",
    config: saved,
    evaluation,
    envOverrides,
  });
}
