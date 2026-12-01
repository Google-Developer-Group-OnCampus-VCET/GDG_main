import { NextResponse } from "next/server";
import { getParticipantCookieOptions } from "@/lib/participant-portal-auth";

export async function POST() {
  const cookieOpts = getParticipantCookieOptions(0);
  const response = NextResponse.json(
    { success: true },
    {
      headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
    }
  );

  response.cookies.set(cookieOpts.name, "", {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
    maxAge: 0,
  });

  return response;
}
