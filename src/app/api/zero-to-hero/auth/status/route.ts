import { NextResponse } from "next/server";
import {
  evaluateEventWindow,
  getParticipantPortalConfigAsync,
} from "@/lib/participant-portal-config";
import {
  PARTICIPANT_COOKIE_NAME,
  verifyParticipantSessionToken,
} from "@/lib/participant-portal-auth";

export async function GET(request: Request) {
  const config = await getParticipantPortalConfigAsync();
  const evaluation = evaluateEventWindow(config);

  const cookieHeader = request.headers.get("cookie") || "";
  const prefix = `${PARTICIPANT_COOKIE_NAME}=`;
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(prefix));
  const token = match ? decodeURIComponent(match.slice(prefix.length)) : undefined;

  const sessionPayload = await verifyParticipantSessionToken(token, config);
  const authenticated = Boolean(sessionPayload) && evaluation.isAccessible;

  return NextResponse.json(
    {
      authenticated,
      evaluation,
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    }
  );
}
