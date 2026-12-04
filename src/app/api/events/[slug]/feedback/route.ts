import { NextResponse } from "next/server";
import { getAdminRoleFromRequest } from "@/lib/auth";
import {
  computeFeedbackStats,
  getEventBySlugAsync,
  getEventFeedbackAsync,
  submitVerifiedFeedbackAsync,
} from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { FeedbackRecord } from "@/types";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (safe.includes(",") || safe.includes('"') || safe.includes("\n") || safe.includes("\r")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function feedbackToCsv(records: FeedbackRecord[]): string {
  const headers = [
    "Attendee Name",
    "Email",
    "Pass Reference ID",
    "Checked-In Days",
    "Overall Rating",
    "Favorite Day / Topic",
    "Favorite Speaker",
    "Would Recommend",
    "Key Takeaway",
    "Improvement Suggestion",
    "Submitted At",
  ];
  const rows = records.map((r) => [
    r.attendeeName,
    r.attendeeEmail,
    r.registrationId,
    r.checkedInDaysCount,
    r.overallRating,
    r.favoriteDayOrTopic,
    r.favoriteSpeaker || "",
    r.wouldRecommend ? "Yes" : "No",
    r.highlightTakeaway,
    r.improvementSuggestion || "",
    r.createdAt,
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(","));
  return `\uFEFF${lines.join("\r\n")}`;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const role = await getAdminRoleFromRequest(request);
  if (!role) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Admin authorization required." },
      { status: 401 }
    );
  }

  const { slug } = await params;
  const records = await getEventFeedbackAsync(slug);
  const url = new URL(request.url);
  const dateStr = new Date().toISOString().split("T")[0];

  if (url.searchParams.get("format") === "csv") {
    const csv = feedbackToCsv(records);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="gdg_vcet_${slug}_feedback_${dateStr}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (url.searchParams.get("backup") === "true") {
    return new NextResponse(JSON.stringify(records, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="gdg_vcet_${slug}_feedback_${dateStr}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const stats = computeFeedbackStats(records);
  return NextResponse.json(
    {
      success: true,
      feedback: records,
      stats,
    },
    {
      headers: {
        "Cache-Control": "private, max-age=5, stale-while-revalidate=15",
      },
    }
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`feedback:ip:${slug}:${ip}`, {
    limit: 250,
    windowMs: 5 * 60_000,
  });
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: "RATE_LIMITED",
        message: `Too many requests from this network. Please retry in ${ipLimit.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  const event = await getEventBySlugAsync(slug);
  if (!event) {
    return NextResponse.json(
      { error: "NOT_FOUND", message: "Workshop or event not found." },
      { status: 404 }
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "INVALID_REQUEST", message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
  const overallRating = Number(body.overallRating);
  const favoriteDayOrTopic =
    typeof body.favoriteDayOrTopic === "string" ? body.favoriteDayOrTopic.trim() : "";
  const favoriteSpeaker =
    typeof body.favoriteSpeaker === "string" ? body.favoriteSpeaker.trim().slice(0, 120) : "";
  const highlightTakeaway =
    typeof body.highlightTakeaway === "string" ? body.highlightTakeaway.trim() : "";
  const improvementSuggestion =
    typeof body.improvementSuggestion === "string"
      ? body.improvementSuggestion.trim().slice(0, 1500)
      : "";
  const wouldRecommend = body.wouldRecommend !== false;

  if (!identifier || identifier.length < 3 || identifier.length > 160) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message: "Please enter your registered Email or Pass Reference ID.",
      },
      { status: 400 }
    );
  }

  const idLimit = checkRateLimit(
    `feedback:id:${slug}:${identifier.toLowerCase()}`,
    { limit: 8, windowMs: 5 * 60_000 }
  );
  if (!idLimit.allowed) {
    return NextResponse.json(
      {
        error: "RATE_LIMITED",
        message: `Too many attempts for this pass/email. Try again in ${idLimit.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  if (!Number.isInteger(overallRating) || overallRating < 1 || overallRating > 5) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message: "Please select a star rating from 1 to 5.",
      },
      { status: 400 }
    );
  }

  if (!favoriteDayOrTopic || favoriteDayOrTopic.length > 120) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message: "Please choose your favorite session or track.",
      },
      { status: 400 }
    );
  }

  if (highlightTakeaway.length < 3 || highlightTakeaway.length > 1500) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message: "Please share a short key takeaway (at least 3 characters).",
      },
      { status: 400 }
    );
  }

  const result = await submitVerifiedFeedbackAsync(slug, {
    identifier,
    overallRating,
    favoriteDayOrTopic,
    favoriteSpeaker: favoriteSpeaker || undefined,
    highlightTakeaway,
    improvementSuggestion: improvementSuggestion || undefined,
    wouldRecommend,
  });

  if (!result.success) {
    const status = result.code === "ALREADY_SUBMITTED" ? 409 : 404;
    return NextResponse.json(
      {
        error: result.code || "FEEDBACK_REJECTED",
        message: result.message,
        verifiedAttendee: result.verifiedAttendee,
      },
      { status }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: result.message,
      feedback: result.feedback,
      verifiedAttendee: result.verifiedAttendee,
    },
    { status: 201 }
  );
}
