import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import {
  computeFeedbackStats,
  getEventBySlugAsync,
  getEventFeedbackAsync,
} from "@/lib/db";
import { getAdminRoleFromCookies } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/admin-header";
import { FeedbackDashboard } from "@/components/admin/feedback-dashboard";
import { AdminPageSkeleton } from "@/components/skeletons/admin-skeletons";

export function generateStaticParams() {
  return [{ slug: "dev-to-cloud" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: `Feedback Responses · ${slug}`,
  };
}

async function AdminFeedbackContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const event = await getEventBySlugAsync(slug);
  if (!event) notFound();

  const role = await getAdminRoleFromCookies();
  const feedback = await getEventFeedbackAsync(slug);
  const stats = computeFeedbackStats(feedback);

  const feedbackUrl = `https://gdg-vcet.vercel.app/events/${slug}/feedback`;
  const qrSvg = await QRCode.toString(feedbackUrl, {
    type: "svg",
    margin: 2,
    width: 300,
    errorCorrectionLevel: "M",
    color: { dark: "#202124", light: "#ffffff" },
  });

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col">
      <AdminHeader currentTab="feedback" eventSlug={slug} initialRole={role} />

      <main className="flex-1 max-w-(--container-max) w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-foreground-muted mb-1">
              <span>Events</span>
              <span>›</span>
              <span className="font-semibold text-foreground">{event.title}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Verified Workshop Feedback
            </h1>
          </div>
        </div>

        <FeedbackDashboard
          initialFeedback={feedback}
          initialStats={stats}
          eventSlug={slug}
          feedbackUrl={feedbackUrl}
          qrSvg={qrSvg}
        />
      </main>
    </div>
  );
}

export default function AdminFeedbackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading workshop feedback…" />}>
      <AdminFeedbackContent params={params} />
    </Suspense>
  );
}
