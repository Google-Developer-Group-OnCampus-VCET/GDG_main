"use client";

import { useMemo, useState } from "react";
import type { FeedbackRecord } from "@/types";
import type { FeedbackStats } from "@/lib/db";

interface FeedbackDashboardProps {
  initialFeedback: FeedbackRecord[];
  initialStats: FeedbackStats;
  eventSlug: string;
  feedbackUrl: string;
  qrSvg: string;
}

export function FeedbackDashboard({
  initialFeedback,
  initialStats,
  eventSlug,
  feedbackUrl,
  qrSvg,
}: FeedbackDashboardProps) {
  const [records, setRecords] = useState<FeedbackRecord[]>(initialFeedback);
  const [stats, setStats] = useState<FeedbackStats>(initialStats);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/events/${eventSlug}/feedback`);
      if (res.ok) {
        const data = (await res.json()) as {
          feedback?: FeedbackRecord[];
          stats?: FeedbackStats;
        };
        if (Array.isArray(data.feedback)) setRecords(data.feedback);
        if (data.stats) setStats(data.stats);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(feedbackUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  }

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (ratingFilter === "5" && r.overallRating !== 5) return false;
      if (ratingFilter === "4" && r.overallRating !== 4) return false;
      if (ratingFilter === "low" && r.overallRating > 3) return false;

      if (!q) return true;
      return (
        r.attendeeName.toLowerCase().includes(q) ||
        r.attendeeEmail.toLowerCase().includes(q) ||
        r.registrationId.toLowerCase().includes(q) ||
        r.favoriteDayOrTopic.toLowerCase().includes(q) ||
        (r.favoriteSpeaker || "").toLowerCase().includes(q) ||
        r.highlightTakeaway.toLowerCase().includes(q) ||
        (r.improvementSuggestion || "").toLowerCase().includes(q)
      );
    });
  }, [records, search, ratingFilter]);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
            Verified Responses
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {stats.totalResponses}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
            Avg Rating
          </p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {stats.averageRating > 0 ? `${stats.averageRating} / 5.0` : "—"}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
            Would Recommend
          </p>
          <p className="mt-1 text-2xl font-bold text-[#137333]">
            {stats.totalResponses > 0 ? `${stats.recommendPercent}%` : "—"}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="text-xs font-semibold text-foreground-muted uppercase tracking-wider">
            Certificate Ready
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {stats.certificateReadyCount}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, pass ID, takeaway, speaker..."
            className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          />
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            aria-label="Filter by rating"
            className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 ★ Only</option>
            <option value="4">4 ★ Only</option>
            <option value="low">3 ★ &amp; Below</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
            <span>Projector QR</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>

          <a
            href={`/api/events/${eventSlug}/feedback?format=csv`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export CSV</span>
          </a>

          <a
            href={`/api/events/${eventSlug}/feedback?backup=true`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">data_object</span>
            <span>Backup JSON</span>
          </a>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-base font-semibold text-foreground">
              {records.length === 0
                ? "No feedback submitted yet"
                : "No feedback matches your filter"}
            </p>
            <p className="text-sm text-foreground-muted">
              Click <strong>Projector QR</strong> above to display the verified feedback QR code
              on screen.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface border-b border-border text-xs uppercase tracking-wider text-foreground-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Attendee</th>
                  <th className="px-4 py-3 font-semibold">Attendance</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Highlight / Speaker</th>
                  <th className="px-4 py-3 font-semibold">Takeaway &amp; Suggestions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map((item) => (
                  <tr key={item.id} className="align-top hover:bg-surface/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-foreground">{item.attendeeName}</p>
                      <p className="text-xs text-foreground-muted">{item.attendeeEmail}</p>
                      <p className="mt-0.5 font-mono text-xs text-primary">
                        {item.registrationId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          item.checkedInDaysCount > 0
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {item.checkedInDaysCount} / 4 days
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-bold text-foreground">
                        {item.overallRating} ★
                      </span>
                      <p className="text-xs text-foreground-muted">
                        {item.wouldRecommend ? "Recommends" : "Neutral/No"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-foreground">
                        {item.favoriteDayOrTopic}
                      </p>
                      {item.favoriteSpeaker ? (
                        <p className="mt-0.5 text-xs text-primary">
                          Speaker: {item.favoriteSpeaker}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 max-w-md space-y-1">
                      <p className="text-xs text-foreground leading-relaxed">
                        {item.highlightTakeaway}
                      </p>
                      {item.improvementSuggestion ? (
                        <p className="text-xs text-foreground-muted italic">
                          Improve: {item.improvementSuggestion}
                        </p>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Projector QR Modal */}
      {showQrModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Feedback Projector QR"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-8 flex flex-col items-center text-center gap-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                GDG on Campus VCET
              </p>
              <h2 className="mt-1 text-2xl font-bold text-foreground">
                Scan for Workshop Feedback
              </h2>
              <p className="mt-1 text-xs text-foreground-muted">
                Required with Email or Pass ID for Certificate Eligibility
              </p>
            </div>

            <div
              className="w-64 h-64 rounded-2xl border border-border bg-white p-4 shadow-xs [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />

            <div className="w-full space-y-2">
              <p className="text-xs font-mono bg-surface border border-border rounded-xl px-3 py-2 break-all text-foreground">
                {feedbackUrl}
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover"
                >
                  {copiedUrl ? "Copied Link!" : "Copy Feedback Link"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowQrModal(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-surface-muted"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
