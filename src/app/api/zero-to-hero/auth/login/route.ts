import { NextResponse } from "next/server";
import {
  evaluateEventWindow,
  getParticipantPortalConfigAsync,
} from "@/lib/participant-portal-config";
import {
  createParticipantSessionToken,
  getParticipantCookieOptions,
  verifyParticipantAccessCode,
} from "@/lib/participant-portal-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`z2h-participant-login:${ip}`, {
    limit: 10,
    windowMs: 5 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "RATE_LIMITED",
        message: `Too many access-code attempts. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      }
    );
  }

  const config = await getParticipantPortalConfigAsync();
  const evaluation = evaluateEventWindow(config);

  if (!evaluation.isAccessible) {
    const statusMessages: Record<string, string> = {
      not_started: `The Zero to Hero participant portal opens on ${evaluation.opensAtIstFormatted}.`,
      ended: `The Zero to Hero participant portal closed on ${evaluation.closesAtIstFormatted}.`,
      paused: "Participant portal access is temporarily paused by the event organisers.",
      hidden: "Participant documentation visibility is currently disabled by the event organisers.",
    };

    return NextResponse.json(
      {
        error: "EVENT_WINDOW_CLOSED",
        state: evaluation.state,
        message: statusMessages[evaluation.state] || "Portal access is currently unavailable.",
        evaluation,
      },
      {
        status: 403,
        headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
      }
    );
  }

  const body = (await request.json().catch(() => null)) as { accessCode?: string } | null;
  const accessCode = body?.accessCode?.trim() ?? "";

  if (!accessCode) {
    return NextResponse.json(
      {
        error: "MISSING_ACCESS_CODE",
        message: "Please enter the workshop access code shared by the GDG VCET organisers.",
      },
      {
        status: 400,
        headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
      }
    );
  }

  if (!verifyParticipantAccessCode(accessCode, config)) {
    return NextResponse.json(
      {
        error: "INVALID_ACCESS_CODE",
        message: `Invalid access code. (${rate.remaining} attempts remaining in this window.)`,
      },
      {
        status: 401,
        headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
      }
    );
  }

  const token = await createParticipantSessionToken(config);
  const closeMs = new Date(config.closesAt).getTime();
  const remainingSeconds = Number.isFinite(closeMs)
    ? Math.max(60, Math.floor((closeMs - Date.now()) / 1000))
    : undefined;
  const cookieOpts = getParticipantCookieOptions(
    remainingSeconds ? Math.min(12 * 60 * 60, remainingSeconds) : undefined
  );

  const response = NextResponse.json(
    {
      success: true,
      evaluation,
    },
    {
      headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
    }
  );

  response.cookies.set(cookieOpts.name, token, {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
    maxAge: cookieOpts.maxAge,
  });

  return response;
}
