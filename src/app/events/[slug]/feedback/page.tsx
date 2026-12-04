import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { events } from "@/content/events";
import { speakersData } from "@/content/speakers/data";
import { getCachedEventBySlug } from "@/lib/db/cached";
import { EventSubNav } from "@/components/event-sub-nav";
import { EventFeedbackView } from "@/components/workshop/event-feedback-view";

export function generateStaticParams() {
  return events
    .filter((e) => Boolean(e.workshop))
    .map((event) => ({ slug: event.slug }));
}

async function findEvent(slug: string) {
  await connection();
  try {
    const dbEvent = await getCachedEventBySlug(slug);
    if (dbEvent) return dbEvent;
  } catch {
    // fallback
  }
  return events.find((e) => e.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await findEvent(slug);
  if (event) {
    return {
      title: `Feedback · ${event.title}`,
      description: `Submit verified workshop feedback for ${event.title}.`,
    };
  }
  return { title: "Workshop Feedback" };
}

async function EventFeedbackContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await findEvent(slug);
  if (!event) notFound();

  const speakerNames = speakersData.map((s) => s.name);

  return (
    <div className="w-full flex flex-col">
      <EventSubNav event={event} />
      <EventFeedbackView event={event} speakerNames={speakerNames} />
    </div>
  );
}

export default function EventFeedbackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-sm text-foreground-muted">
          Loading workshop feedback form…
        </div>
      }
    >
      <EventFeedbackContent params={params} />
    </Suspense>
  );
}
