import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_PARTICIPANT_PORTAL_CONFIG,
  evaluateEventWindow,
  normalizeIstTimestamp,
} from "./participant-portal-config";
import {
  PARTICIPANT_COOKIE_NAME,
  createParticipantSessionToken,
  getParticipantCookieOptions,
  verifyParticipantAccessCode,
  verifyParticipantSessionToken,
} from "./participant-portal-auth";
import { resetRateLimits } from "./rate-limit";
import { POST as participantLoginPost } from "@/app/api/zero-to-hero/auth/login/route";
import {
  GET as adminPortalGet,
  PATCH as adminPortalPatch,
} from "@/app/api/admin/participant-portal/route";
import { ADMIN_COOKIE_NAME, createAdminSessionToken } from "./auth";
import { getHandbookPayload } from "@/content/zero-to-hero";
import { MENTOR_PROMPT_PREFIX } from "@/content/zero-to-hero/prompts-helper";

describe("Zero to Hero Participant Portal Security & Config", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("evaluates Asia/Kolkata event access windows accurately", () => {
    const config = {
      ...DEFAULT_PARTICIPANT_PORTAL_CONFIG,
      opensAt: "2026-12-01T09:30:00+05:30",
      closesAt: "2026-12-04T17:00:00+05:30",
      eventStatus: "live" as const,
      docsVisible: true,
    };

    const beforeOpen = evaluateEventWindow(config, new Date("2026-12-01T09:00:00+05:30"));
    expect(beforeOpen.state).toBe("not_started");
    expect(beforeOpen.isAccessible).toBe(false);

    const duringEvent = evaluateEventWindow(config, new Date("2026-12-01T10:30:00+05:30"));
    expect(duringEvent.state).toBe("open");
    expect(duringEvent.isAccessible).toBe(true);

    const afterClose = evaluateEventWindow(config, new Date("2026-12-04T17:05:00+05:30"));
    expect(afterClose.state).toBe("ended");
    expect(afterClose.isAccessible).toBe(false);

    const paused = evaluateEventWindow(
      { ...config, eventStatus: "paused" },
      new Date("2026-12-01T10:30:00+05:30")
    );
    expect(paused.state).toBe("paused");
    expect(paused.isAccessible).toBe(false);

    const hidden = evaluateEventWindow(
      { ...config, docsVisible: false },
      new Date("2026-12-01T10:30:00+05:30")
    );
    expect(hidden.state).toBe("hidden");
    expect(hidden.isAccessible).toBe(false);
  });

  it("normalizes naive datetime-local values to Asia/Kolkata (+05:30)", () => {
    expect(normalizeIstTimestamp("2026-12-01T09:30")).toBe("2026-12-01T09:30:00+05:30");
    expect(normalizeIstTimestamp("invalid-date")).toBeNull();
  });

  it("signs, verifies, and invalidates HttpOnly participant tokens on code rotation", async () => {
    const config = {
      ...DEFAULT_PARTICIPANT_PORTAL_CONFIG,
      accessCode: "Z2H-TEST-2026",
      closesAt: "2099-12-04T17:00:00+05:30",
    };

    expect(verifyParticipantAccessCode("Z2H-TEST-2026", config)).toBe(true);
    expect(verifyParticipantAccessCode("wrong-code", config)).toBe(false);

    const token = await createParticipantSessionToken(config);
    expect(await verifyParticipantSessionToken(token, config)).not.toBeNull();

    // Tampered signature rejected
    const [payload, sig] = token.split(".");
    const badSig = sig.startsWith("0") ? "1" + sig.slice(1) : "0" + sig.slice(1);
    expect(await verifyParticipantSessionToken(`${payload}.${badSig}`, config)).toBeNull();

    // Rotating the access code invalidates older tokens
    const rotatedConfig = { ...config, accessCode: "Z2H-ROTATED-99" };
    expect(await verifyParticipantSessionToken(token, rotatedConfig)).toBeNull();

    const cookieOpts = getParticipantCookieOptions();
    expect(cookieOpts.name).toBe(PARTICIPANT_COOKIE_NAME);
    expect(cookieOpts.httpOnly).toBe(true);
    expect(cookieOpts.sameSite).toBe("lax");
  });

  it("enforces rate limiting and access code checks on POST /api/zero-to-hero/auth/login", async () => {
    process.env.ZERO_TO_HERO_ACCESS_CODE = "Z2H-LIVE-TEST";
    process.env.ZERO_TO_HERO_OPEN_AT = "2020-01-01T00:00:00+05:30";
    process.env.ZERO_TO_HERO_CLOSE_AT = "2099-12-31T23:59:59+05:30";
    process.env.ZERO_TO_HERO_STATUS = "live";
    process.env.ZERO_TO_HERO_DOCS_VISIBLE = "true";

    // Valid login sets HttpOnly cookie
    const okReq = new Request("http://localhost/api/zero-to-hero/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
      body: JSON.stringify({ accessCode: "Z2H-LIVE-TEST" }),
    });
    const okRes = await participantLoginPost(okReq);
    expect(okRes.status).toBe(200);
    const setCookie = okRes.headers.get("set-cookie") || "";
    expect(setCookie).toContain(PARTICIPANT_COOKIE_NAME);
    expect(setCookie.toLowerCase()).toContain("httponly");

    // Exhaust rate limit (limit is 10 per 5 min)
    for (let i = 0; i < 9; i++) {
      const badReq = new Request("http://localhost/api/zero-to-hero/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
        body: JSON.stringify({ accessCode: "WRONG" }),
      });
      const res = await participantLoginPost(badReq);
      expect(res.status).toBe(401);
    }

    const limitedReq = new Request("http://localhost/api/zero-to-hero/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
      body: JSON.stringify({ accessCode: "Z2H-LIVE-TEST" }),
    });
    const limitedRes = await participantLoginPost(limitedReq);
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("retry-after")).toBeTruthy();

    // Closed window rejects login with 403
    process.env.ZERO_TO_HERO_STATUS = "ended";
    const closedReq = new Request("http://localhost/api/zero-to-hero/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.99" },
      body: JSON.stringify({ accessCode: "Z2H-LIVE-TEST" }),
    });
    const closedRes = await participantLoginPost(closedReq);
    expect(closedRes.status).toBe(403);

    delete process.env.ZERO_TO_HERO_ACCESS_CODE;
    delete process.env.ZERO_TO_HERO_OPEN_AT;
    delete process.env.ZERO_TO_HERO_CLOSE_AT;
    delete process.env.ZERO_TO_HERO_STATUS;
    delete process.env.ZERO_TO_HERO_DOCS_VISIBLE;
  });

  it("restricts /api/admin/participant-portal strictly to Master Admin", async () => {
    const unauthRes = await adminPortalGet(
      new Request("http://localhost/api/admin/participant-portal")
    );
    expect(unauthRes.status).toBe(401);

    const coreToken = await createAdminSessionToken("core");
    const coreRes = await adminPortalGet(
      new Request("http://localhost/api/admin/participant-portal", {
        headers: { cookie: `${ADMIN_COOKIE_NAME}=${coreToken}` },
      })
    );
    expect(coreRes.status).toBe(403);

    const adminToken = await createAdminSessionToken("admin");
    const invalidWindowRes = await adminPortalPatch(
      new Request("http://localhost/api/admin/participant-portal", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: `${ADMIN_COOKIE_NAME}=${adminToken}`,
        },
        body: JSON.stringify({
          opensAt: "2026-12-04T18:00:00+05:30",
          closesAt: "2026-12-01T09:00:00+05:30",
        }),
      })
    );
    expect(invalidWindowRes.status).toBe(400);
  });

  it("provides complete handbook modules, 17 mentor prompts, and 14 troubleshooting guides", () => {
    const handbook = getHandbookPayload();
    expect(handbook.modules.length).toBe(16); // 13 Day-1 sections + Day 2 + Day 3 + Day 4
    expect(handbook.promptsLibrary.length).toBe(17);
    for (const p of handbook.promptsLibrary) {
      expect(p.prompt).toContain(MENTOR_PROMPT_PREFIX);
    }
    expect(handbook.troubleshootingEntries.length).toBeGreaterThanOrEqual(14);
  });
});
