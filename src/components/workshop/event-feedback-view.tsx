"use client";

import { useState } from "react";
import Link from "next/link";
import type { ChapterEvent } from "@/types";
import { GdgLogo } from "@/components/gdg-logo";

interface EventFeedbackViewProps {
  event: ChapterEvent;
  speakerNames: string[];
}

interface VerifiedConfirmation {
  fullName: string;
  registrationId: string;
  checkedInDaysCount: number;
  alreadySubmitted: boolean;
  message: string;
}

const TOPIC_OPTIONS = [
  "Day 1 · Web & Architecture",
  "Day 2 · AI & RAG",
  "Day 3 · Cloud Deployment",
  "Day 4 · Security & Skills",
  "Overall 4-Day Journey",
];

const RATING_LABELS: Record<number, string> = {
  1: "Needs major work",
  2: "Okay",
  3: "Good",
  4: "Great",
  5: "Awesome!",
};

export function EventFeedbackView({ event, speakerNames }: EventFeedbackViewProps) {
  const [identifier, setIdentifier] = useState("");
  const [overallRating, setOverallRating] = useState<number>(5);
  const [favoriteDayOrTopic, setFavoriteDayOrTopic] = useState<string>(TOPIC_OPTIONS[4]);
  const [favoriteSpeaker, setFavoriteSpeaker] = useState<string>("All Speakers & Mentors");
  const [highlightTakeaway, setHighlightTakeaway] = useState("");
  const [improvementSuggestion, setImprovementSuggestion] = useState("");
  const [wouldRecommend, setWouldRecommend] = useState<boolean>(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<VerifiedConfirmation | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/events/${event.slug}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          overallRating,
          favoriteDayOrTopic,
          favoriteSpeaker,
          highlightTakeaway: highlightTakeaway.trim(),
          improvementSuggestion: improvementSuggestion.trim(),
          wouldRecommend,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        message?: string;
        verifiedAttendee?: {
          fullName: string;
          registrationId: string;
          checkedInDaysCount: number;
        };
      };

      if (res.ok && data.verifiedAttendee) {
        setConfirmed({
          ...data.verifiedAttendee,
          alreadySubmitted: false,
          message:
            data.message ||
            "Your verified workshop feedback has been recorded for certificate eligibility.",
        });
        return;
      }

      if (res.status === 409 && data.verifiedAttendee) {
        setConfirmed({
          ...data.verifiedAttendee,
          alreadySubmitted: true,
          message:
            data.message ||
            "Feedback is already recorded for this attendee pass/email.",
        });
        return;
      }

      setErrorMsg(
        data.message || "Could not submit feedback. Please verify your Email or Pass ID."
      );
    } catch {
      setErrorMsg("Network error while submitting feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface pb-16">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="overflow-hidden rounded-(--radius-lg) border border-border bg-white shadow-sm">
          {/* Google 4-color accent bar */}
          <div className="grid h-1.5 grid-cols-4">
            <div className="bg-[#4285F4]" />
            <div className="bg-[#EA4335]" />
            <div className="bg-[#FBBC05]" />
            <div className="bg-[#34A853]" />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <GdgLogo className="h-4" />
                  <span className="text-xs font-semibold text-foreground-muted">
                    on Campus · VCET
                  </span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Workshop Feedback Form
                </h1>
                <p className="text-sm text-foreground-muted">
                  {event.title} · Verified submission linked to certificate eligibility
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34A853]/30 bg-[#e6f4ea] px-3 py-1 text-xs font-semibold text-[#137333]">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                Roster Verified
              </span>
            </div>

            {confirmed ? (
              <div className="space-y-5 py-2">
                <div className="rounded-(--radius-md) border border-[#34A853]/35 bg-[#e6f4ea] p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[#137333]">
                    <span className="material-symbols-outlined text-[24px]">
                      check_circle
                    </span>
                    <h2 className="text-lg font-bold">
                      {confirmed.alreadySubmitted
                        ? "Feedback Already Recorded"
                        : "Verified Feedback Submitted!"}
                    </h2>
                  </div>
                  <p className="text-sm text-[#1e4620] leading-relaxed">
                    {confirmed.message}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-(--radius-sm) border border-border bg-surface p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                      Participant
                    </p>
                    <p className="mt-1 text-sm font-bold text-foreground">
                      {confirmed.fullName}
                    </p>
                  </div>
                  <div className="rounded-(--radius-sm) border border-border bg-surface p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                      Pass Reference ID
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-primary">
                      {confirmed.registrationId}
                    </p>
                  </div>
                  <div className="rounded-(--radius-sm) border border-border bg-surface p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                      Logged Attendance
                    </p>
                    <p className="mt-1 text-sm font-bold text-foreground">
                      {confirmed.checkedInDaysCount} / 4 Days
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={`/events/${event.slug}`}
                    className="inline-flex h-10 items-center justify-center rounded-(--radius-sm) bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover"
                  >
                    Back to Workshop Overview
                  </Link>
                  <Link
                    href="/challenge"
                    className="inline-flex h-10 items-center justify-center rounded-(--radius-sm) border border-border bg-white px-5 text-sm font-semibold text-foreground hover:bg-surface-muted"
                  >
                    View Mini Hackathon →
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {errorMsg ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-(--radius-sm) border border-[#EA4335]/35 bg-[#fce8e6] p-3.5 text-sm text-[#b3261e]"
                  >
                    <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0">
                      error
                    </span>
                    <span>{errorMsg}</span>
                  </div>
                ) : null}

                {/* 1. Verification Identifier */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="fb-identifier"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Registered Email or Pass Reference ID{" "}
                    <span className="text-[#EA4335]">*</span>
                  </label>
                  <input
                    id="fb-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. yourname@vcet.edu.in or G-01 / L-12 / GDG-VCET-2026-0001"
                    className="w-full rounded-(--radius-sm) border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-xs text-foreground-muted">
                    Used to verify you on the workshop attendee roster and link feedback to
                    certificate eligibility.
                  </p>
                </div>

                {/* 2. Star Rating */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      Overall Experience Rating <span className="text-[#EA4335]">*</span>
                    </span>
                    <span className="text-xs font-semibold text-primary">
                      {overallRating}/5 · {RATING_LABELS[overallRating]}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((score) => {
                      const active = overallRating === score;
                      return (
                        <button
                          key={score}
                          type="button"
                          onClick={() => setOverallRating(score)}
                          className={`flex flex-col items-center justify-center gap-0.5 rounded-(--radius-sm) border py-2.5 text-sm font-bold transition-all ${
                            active
                              ? "border-primary bg-primary-fixed/40 text-primary shadow-xs"
                              : "border-border bg-surface text-foreground-muted hover:border-primary/40"
                          }`}
                        >
                          <span className="text-base">{score} ★</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Favorite Day / Topic */}
                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-foreground">
                    Which part of the workshop did you enjoy most?{" "}
                    <span className="text-[#EA4335]">*</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TOPIC_OPTIONS.map((topic) => {
                      const active = favoriteDayOrTopic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => setFavoriteDayOrTopic(topic)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                            active
                              ? "border-primary bg-primary text-on-primary"
                              : "border-border bg-surface text-foreground-muted hover:border-primary/40 hover:text-foreground"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Favorite Speaker / Mentor */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="fb-speaker"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Favorite Speaker / Mentor Session (Optional)
                  </label>
                  <select
                    id="fb-speaker"
                    value={favoriteSpeaker}
                    onChange={(e) => setFavoriteSpeaker(e.target.value)}
                    className="w-full rounded-(--radius-sm) border border-border bg-white px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="All Speakers & Mentors">All Speakers &amp; Mentors</option>
                    {speakerNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 5. Key Takeaway */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="fb-takeaway"
                    className="block text-sm font-semibold text-foreground"
                  >
                    What was your biggest takeaway or favorite moment?{" "}
                    <span className="text-[#EA4335]">*</span>
                  </label>
                  <textarea
                    id="fb-takeaway"
                    required
                    rows={3}
                    maxLength={1500}
                    value={highlightTakeaway}
                    onChange={(e) => setHighlightTakeaway(e.target.value)}
                    placeholder="e.g. Learning 3-tier FastAPI architecture, RAG embeddings, Cloud Run deployment, or security hardening..."
                    className="w-full rounded-(--radius-sm) border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* 6. Improvement Suggestion */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="fb-improve"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Anything we can improve for our next workshop? (Optional)
                  </label>
                  <textarea
                    id="fb-improve"
                    rows={2}
                    maxLength={1500}
                    value={improvementSuggestion}
                    onChange={(e) => setImprovementSuggestion(e.target.value)}
                    placeholder="Pace, Wi-Fi, setup guide, snacks, topics you want next..."
                    className="w-full rounded-(--radius-sm) border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* 7. Recommend */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-(--radius-sm) border border-border bg-surface p-3.5">
                  <span className="text-sm font-medium text-foreground">
                    Would you recommend GDG on Campus VCET workshops to a friend?
                  </span>
                  <div className="flex items-center gap-2">
                    {[
                      { label: "Yes, definitely", value: true },
                      { label: "Needs work", value: false },
                    ].map((opt) => (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => setWouldRecommend(opt.value)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                          wouldRecommend === opt.value
                            ? "border-[#34A853] bg-[#e6f4ea] text-[#137333]"
                            : "border-border bg-white text-foreground-muted"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-(--radius-sm) bg-primary px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  <span>{submitting ? "Verifying & Submitting..." : "Submit Verified Feedback"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
