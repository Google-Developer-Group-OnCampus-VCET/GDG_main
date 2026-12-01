"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GdgLogo } from "@/components/gdg-logo";
import type { ParticipantWindowEvaluation } from "@/types";

interface ParticipantAccessGateProps {
  evaluation: ParticipantWindowEvaluation;
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return "0m";
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  if (days === 0) parts.push(`${seconds}s`);
  return parts.join(" ");
}

export function ParticipantAccessGate({ evaluation }: ParticipantAccessGateProps) {
  const router = useRouter();
  const [accessCode, setAccessCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>("");

  // Client countdown anchored to serverNowIso clock offset (window decision stays server-side)
  useEffect(() => {
    if (evaluation.state !== "not_started") return;
    const serverOffsetMs = new Date(evaluation.serverNowIso).getTime() - Date.now();
    const targetMs = new Date(evaluation.opensAtIso).getTime();

    const update = () => {
      const estimatedServerNow = Date.now() + serverOffsetMs;
      setCountdown(formatRemaining(targetMs - estimatedServerNow));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [evaluation.opensAtIso, evaluation.serverNowIso, evaluation.state]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!accessCode.trim() || submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/zero-to-hero/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessCode: accessCode.trim() }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorMessage(
          data.message || "Unable to verify access code. Please check with a GDG VCET mentor."
        );
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage("Network error while verifying access code. Please try again.");
      setSubmitting(false);
    }
  }

  const dayNames: Record<number, string> = {
    1: "Day 1 — Web Development (BUILD)",
    2: "Day 2 — Artificial Intelligence (INTELLIGENCE)",
    3: "Day 3 — Cloud Computing (DEPLOY)",
    4: "Day 4 — Integration & Showcase (SCALE)",
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#202124] flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="max-w-lg w-full mx-auto my-auto">
        <div className="bg-white rounded-2xl border border-[#dadce0] shadow-sm overflow-hidden">
          {/* Google 4-color top accent strip */}
          <div className="h-1.5 grid grid-cols-4">
            <div className="bg-[#4285F4]" />
            <div className="bg-[#EA4335]" />
            <div className="bg-[#FBBC05]" />
            <div className="bg-[#34A853]" />
          </div>

          <div className="p-6 sm:p-8 flex flex-col gap-6">
            {/* Brand Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <GdgLogo className="h-5" />
                <span className="text-xs font-semibold text-[#5f6368]">on Campus · VCET</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e8f0fe] text-[#174ea6] text-[11px] font-semibold">
                Private Handbook
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1a73e8]">
                Dev to Cloud: Zero to Hero
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#202124]">
                Participant Workshop Portal
              </h1>
              <p className="text-sm text-[#5f6368]">
                {dayNames[evaluation.activeDay] || "Expert Assistant Guided Build"} · Organised by GDG on Campus VCET
              </p>
            </div>

            {/* State-Specific Content */}
            {evaluation.state === "open" ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="rounded-xl bg-[#f8f9fa] border border-[#e0e2e6] p-3.5 text-xs text-[#3c4043] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#137333]">● Access Window Active</span>
                    <span className="font-mono text-[11px] text-[#5f6368]">Asia/Kolkata</span>
                  </div>
                  <p>
                    Open until <span className="font-semibold">{evaluation.closesAtIstFormatted}</span>
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="z2h-access-code"
                    className="text-xs font-semibold text-[#202124]"
                  >
                    Event Access Code
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="z2h-access-code"
                      type={showCode ? "text" : "password"}
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="Enter the code announced at the venue"
                      autoComplete="off"
                      required
                      className="h-11 flex-1 rounded-xl border border-[#dadce0] bg-white px-3.5 text-sm font-mono focus:border-[#1a73e8] focus:outline-none focus:ring-2 focus:ring-[#1a73e8]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      className="h-11 px-3 rounded-xl border border-[#dadce0] text-xs font-medium text-[#5f6368] hover:bg-[#f1f3f4] cursor-pointer"
                    >
                      {showCode ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {errorMessage ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#f5c2c7] bg-[#fce8e6] px-3.5 py-2.5 text-xs font-medium text-[#b3261e]"
                  >
                    {errorMessage}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting || !accessCode.trim()}
                  className="h-11 rounded-xl bg-[#1a73e8] text-white text-sm font-semibold hover:bg-[#1558b0] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Verifying Access…" : "Unlock Participant Handbook"}
                </button>

                <p className="text-[11px] text-[#5f6368] leading-relaxed">
                  Verified sessions use secure, HttpOnly cookies and automatically expire when the workshop window closes. Repeated invalid attempts are rate-limited.
                </p>
              </form>
            ) : null}

            {evaluation.state === "not_started" ? (
              <div className="rounded-xl border border-[#fbbc04]/50 bg-[#fef7e0] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#b06000]">
                    Event Not Yet Open
                  </span>
                  {countdown ? (
                    <span className="font-mono text-xs font-semibold text-[#b06000]">
                      Opens in {countdown}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-[#3c4043] leading-relaxed">
                  The Zero to Hero Participant Handbook is locked until the scheduled workshop start time.
                </p>
                <div className="text-xs text-[#3c4043] space-y-1 pt-1 border-t border-[#fbbc04]/30">
                  <p>
                    <strong>Opens:</strong> {evaluation.opensAtIstFormatted}
                  </p>
                  <p>
                    <strong>Closes:</strong> {evaluation.closesAtIstFormatted}
                  </p>
                  <p>
                    <strong>Server Time:</strong> {evaluation.serverNowIstFormatted}
                  </p>
                </div>
              </div>
            ) : null}

            {evaluation.state === "ended" ? (
              <div className="rounded-xl border border-[#dadce0] bg-[#f8f9fa] p-4 space-y-3">
                <span className="inline-block text-xs font-bold uppercase tracking-wide text-[#b3261e]">
                  Event Access Ended
                </span>
                <p className="text-sm text-[#3c4043] leading-relaxed">
                  The configured participant access window for Dev to Cloud: Zero to Hero has closed.
                </p>
                <div className="text-xs text-[#5f6368] space-y-1 pt-1 border-t border-[#e0e2e6]">
                  <p>
                    <strong>Closed at:</strong> {evaluation.closesAtIstFormatted}
                  </p>
                  <p>
                    <strong>Server Time:</strong> {evaluation.serverNowIstFormatted}
                  </p>
                </div>
              </div>
            ) : null}

            {(evaluation.state === "paused" || evaluation.state === "hidden") ? (
              <div className="rounded-xl border border-[#dadce0] bg-[#f8f9fa] p-4 space-y-2">
                <span className="inline-block text-xs font-bold uppercase tracking-wide text-[#5f6368]">
                  {evaluation.state === "paused"
                    ? "Portal Temporarily Paused"
                    : "Documentation Currently Unavailable"}
                </span>
                <p className="text-sm text-[#3c4043] leading-relaxed">
                  Organisers have temporarily disabled participant documentation access. Please check announcements from the GDG on Campus VCET team.
                </p>
              </div>
            ) : null}

            <div className="pt-2 border-t border-[#e8eaed] flex items-center justify-between text-xs text-[#5f6368]">
              <Link href="/events/dev-to-cloud" className="text-[#1a73e8] font-medium hover:underline">
                ← Public Event Overview
              </Link>
              <span>GDG on Campus VCET</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
