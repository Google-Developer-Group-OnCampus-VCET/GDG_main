"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  const [countdown, setCountdown] = useState<string>("");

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
          <div className="h-1.5 grid grid-cols-4">
            <div className="bg-[#4285F4]" />
            <div className="bg-[#EA4335]" />
            <div className="bg-[#FBBC05]" />
            <div className="bg-[#34A853]" />
          </div>

          <div className="p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <GdgLogo className="h-5" />
                <span className="text-xs font-semibold text-[#5f6368]">on Campus · VCET</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e8f0fe] text-[#174ea6] text-[11px] font-semibold">
                Workshop Handbook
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
                  The Zero to Hero Participant Handbook is scheduled to open at the start of the workshop.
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

            {evaluation.state === "paused" || evaluation.state === "hidden" ? (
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
