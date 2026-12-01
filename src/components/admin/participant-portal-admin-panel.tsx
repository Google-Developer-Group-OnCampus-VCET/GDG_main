"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  ParticipantPortalConfig,
  ParticipantPortalEventStatus,
  ParticipantWindowEvaluation,
} from "@/types";

interface ParticipantPortalAdminPanelProps {
  initialConfig: ParticipantPortalConfig;
  initialEvaluation: ParticipantWindowEvaluation;
  initialOpensAtLocal: string;
  initialClosesAtLocal: string;
  envOverrides: Record<
    "opensAt" | "closesAt" | "accessCode" | "eventStatus" | "docsVisible" | "activeDay",
    boolean
  >;
}

function toIstLocalInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "2026-12-01T09:30";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") map[part.type] = part.value;
  }
  const hour = map.hour === "24" ? "00" : map.hour;
  return `${map.year}-${map.month}-${map.day}T${hour}:${map.minute}`;
}

export function ParticipantPortalAdminPanel({
  initialConfig,
  initialEvaluation,
  initialOpensAtLocal,
  initialClosesAtLocal,
  envOverrides,
}: ParticipantPortalAdminPanelProps) {
  const [opensAtLocal, setOpensAtLocal] = useState(initialOpensAtLocal);
  const [closesAtLocal, setClosesAtLocal] = useState(initialClosesAtLocal);
  const [accessCode, setAccessCode] = useState(initialConfig.accessCode);
  const [showCode, setShowCode] = useState(false);
  const [eventStatus, setEventStatus] = useState<ParticipantPortalEventStatus>(
    initialConfig.eventStatus
  );
  const [docsVisible, setDocsVisible] = useState(initialConfig.docsVisible);
  const [activeDay, setActiveDay] = useState<1 | 2 | 3 | 4>(initialConfig.activeDay);
  const [announcementBanner, setAnnouncementBanner] = useState(
    initialConfig.announcementBanner || ""
  );
  const [evaluation, setEvaluation] = useState<ParticipantWindowEvaluation>(initialEvaluation);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const stateBadge: Record<
    ParticipantWindowEvaluation["state"],
    { label: string; classes: string }
  > = {
    open: {
      label: "LIVE & ACCESSIBLE",
      classes: "bg-emerald-50 border-emerald-200 text-emerald-800",
    },
    not_started: {
      label: "NOT YET OPEN",
      classes: "bg-amber-50 border-amber-200 text-amber-800",
    },
    ended: {
      label: "EVENT ENDED",
      classes: "bg-rose-50 border-rose-200 text-rose-800",
    },
    paused: {
      label: "PAUSED BY ADMIN",
      classes: "bg-amber-50 border-amber-200 text-amber-800",
    },
    hidden: {
      label: "DOCS HIDDEN",
      classes: "bg-slate-100 border-slate-300 text-slate-700",
    },
  };

  async function handleSave() {
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await fetch("/api/admin/participant-portal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opensAt: opensAtLocal,
          closesAt: closesAtLocal,
          accessCode,
          eventStatus,
          docsVisible,
          activeDay,
          announcementBanner,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        config?: ParticipantPortalConfig;
        evaluation?: ParticipantWindowEvaluation;
      };

      if (!res.ok || !data.success) {
        setErrorMessage(data.message || "Failed to update participant portal settings.");
        setSaving(false);
        return;
      }

      if (data.config) {
        setOpensAtLocal(toIstLocalInput(data.config.opensAt));
        setClosesAtLocal(toIstLocalInput(data.config.closesAt));
        setAccessCode(data.config.accessCode);
        setEventStatus(data.config.eventStatus);
        setDocsVisible(data.config.docsVisible);
        setActiveDay(data.config.activeDay);
        setAnnouncementBanner(data.config.announcementBanner || "");
      }
      if (data.evaluation) {
        setEvaluation(data.evaluation);
      }

      setSuccessMessage("Participant portal configuration saved. Server window updated.");
    } catch {
      setErrorMessage("Network error while updating participant portal settings.");
    } finally {
      setSaving(false);
    }
  }

  function generateCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    setAccessCode(`Z2H-${suffix}`);
    setShowCode(true);
  }

  const anyOverride = Object.values(envOverrides).some(Boolean);
  const currentBadge = stateBadge[evaluation.state];

  return (
    <div className="flex flex-col gap-5">
      {/* Status Summary Banner */}
      <div className="p-4 rounded-2xl border border-border bg-surface-container-low/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-foreground">
              Zero to Hero Private Handbook (/zero-to-hero/participants)
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${currentBadge.classes}`}
            >
              {currentBadge.label}
            </span>
          </div>
          <p className="text-xs text-foreground-muted">
            Server time: <span className="font-mono font-semibold">{evaluation.serverNowIstFormatted}</span> ·
            Window: {evaluation.opensAtIstFormatted} → {evaluation.closesAtIstFormatted}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/zero-to-hero/participants"
            target="_blank"
            className="px-3.5 py-2 rounded-xl border border-border bg-white text-xs font-semibold text-primary hover:bg-surface-muted transition-colors"
          >
            Preview Portal ↗
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving…" : "Save Portal Config"}
          </button>
        </div>
      </div>

      {anyOverride ? (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <strong>Environment Variable Override Active:</strong> One or more{" "}
          <span className="font-mono">ZERO_TO_HERO_*</span> environment variables are set on the server
          ({Object.entries(envOverrides)
            .filter(([, active]) => active)
            .map(([key]) => key)
            .join(", ")}
          ). Environment variables take precedence over saved console settings.
        </div>
      ) : null}

      {errorMessage ? (
        <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          {successMessage}
        </div>
      ) : null}

      {/* Window Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase text-slate-600">
            Event Opening Date &amp; Time (Asia/Kolkata IST)
          </label>
          <input
            type="datetime-local"
            value={opensAtLocal}
            onChange={(e) => setOpensAtLocal(e.target.value)}
            disabled={envOverrides.opensAt}
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-mono disabled:opacity-60"
          />
          <span className="text-[11px] text-foreground-muted">
            Participants receive an Event Not Yet Open screen before this IST timestamp.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase text-slate-600">
            Event Closing Date &amp; Time (Asia/Kolkata IST)
          </label>
          <input
            type="datetime-local"
            value={closesAtLocal}
            onChange={(e) => setClosesAtLocal(e.target.value)}
            disabled={envOverrides.closesAt}
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-mono disabled:opacity-60"
          />
          <span className="text-[11px] text-foreground-muted">
            Sessions expire and the Event Ended screen renders after this IST timestamp.
          </span>
        </div>
      </div>

      {/* Access Code & Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5 md:col-span-1">
          <label className="text-[11px] font-bold uppercase text-slate-600">
            Participant Access Code
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type={showCode ? "text" : "password"}
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              disabled={envOverrides.accessCode}
              placeholder="Min 6 characters"
              className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-mono flex-1 min-w-0 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              className="h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-foreground-muted hover:bg-surface-muted cursor-pointer"
            >
              {showCode ? "Hide" : "Show"}
            </button>
            <button
              type="button"
              onClick={generateCode}
              disabled={envOverrides.accessCode}
              className="h-10 px-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-primary hover:bg-surface-muted cursor-pointer disabled:opacity-50"
            >
              Rotate
            </button>
          </div>
          <span className="text-[11px] text-foreground-muted">
            Rotating the code invalidates older participant cookies.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase text-slate-600">
            Event Status
          </label>
          <select
            value={eventStatus}
            onChange={(e) => setEventStatus(e.target.value as ParticipantPortalEventStatus)}
            disabled={envOverrides.eventStatus}
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold disabled:opacity-60"
          >
            <option value="live">Live (Follows Open/Close Window)</option>
            <option value="scheduled">Scheduled (Follows Open/Close Window)</option>
            <option value="paused">Paused (Temporarily Unavailable)</option>
            <option value="ended">Ended (Force Closed)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase text-slate-600">
            Active Workshop Day Indicator
          </label>
          <select
            value={activeDay}
            onChange={(e) => setActiveDay(Number(e.target.value) as 1 | 2 | 3 | 4)}
            disabled={envOverrides.activeDay}
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold disabled:opacity-60"
          >
            <option value={1}>Day 1 — Web Development (BUILD)</option>
            <option value={2}>Day 2 — Artificial Intelligence (INTELLIGENCE)</option>
            <option value={3}>Day 3 — Cloud Computing (DEPLOY)</option>
            <option value={4}>Day 4 — Integration &amp; Showcase (SCALE)</option>
          </select>
        </div>
      </div>

      {/* Visibility Toggle & Banner */}
      <div className="p-4 rounded-2xl border border-border bg-white flex flex-col gap-4">
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-foreground">
              Participant Documentation Visibility
            </p>
            <p className="text-[11px] text-foreground-muted">
              When disabled, all requests to /zero-to-hero/participants receive an unavailable screen and no documentation payloads are sent.
            </p>
          </div>
          <input
            type="checkbox"
            checked={docsVisible}
            onChange={(e) => setDocsVisible(e.target.checked)}
            disabled={envOverrides.docsVisible}
            className="h-5 w-5 accent-primary cursor-pointer"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase text-slate-600">
            Top Portal Announcement Banner (Optional)
          </label>
          <input
            type="text"
            value={announcementBanner}
            onChange={(e) => setAnnouncementBanner(e.target.value)}
            placeholder="e.g. Day 1 — BUILD is live. Mentor help desk is at Lab 402."
            className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs"
          />
        </div>
      </div>
    </div>
  );
}
