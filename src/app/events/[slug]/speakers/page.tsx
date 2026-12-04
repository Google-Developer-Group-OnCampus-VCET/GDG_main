import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { events } from "@/content/events";
import { getCachedEventBySlug } from "@/lib/db/cached";
import { resolveWorkshopDetails } from "@/lib/workshop-fallback";
import { EventSubNav } from "@/components/event-sub-nav";
import { EventSpeakersView } from "@/components/workshop/event-speakers-view";
import { SpeakersShowcaseClient } from "@/components/speakers/speakers-showcase-client";
import { EventSpeakersSkeleton } from "@/components/skeletons/event-skeletons";
import { speakersPageMeta } from "@/content/speakers/data";
import { getSpeakersWithQr } from "@/lib/speakers";

export function generateStaticParams() {
  return events
    .filter((e) => Boolean(e.workshop))
    .map((event) => ({ slug: event.slug }));
}

async function findEvent(slug: string) {
  await connection();
  try {
    const dbEvent = await getCachedEventBySlug(slug);
    if (dbEvent?.workshop) return dbEvent;
  } catch {
    // fallback
  }

  const staticMatch = events.find((event) => event.slug === slug);
  return staticMatch ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await findEvent(slug);
  if (event?.workshop) {
    return {
      title: `Speakers & Mentors · ${event.title}`,
      description: `Meet the instructors, mentors, and leads for ${event.title}.`,
    };
  }
  return { title: "Speakers" };
}

async function EventSpeakersContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await findEvent(slug);
  if (!event || !event.workshop) notFound();

  const workshop = resolveWorkshopDetails(event);
  const useFeaturedSpeakersShowcase =
    event.slug === "dev-to-cloud" && workshop.speakers.length === 0;
  const featuredSpeakers = useFeaturedSpeakersShowcase ? await getSpeakersWithQr() : null;

  return (
    <div className="w-full flex flex-col">
      <EventSubNav event={event} />
      {featuredSpeakers ? (
        <SpeakersShowcaseClient meta={speakersPageMeta} speakers={featuredSpeakers} />
      ) : (
        <EventSpeakersView event={event} workshop={workshop} />
      )}
    </div>
  );
}

export default function EventSpeakersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<EventSpeakersSkeleton />}>
      <EventSpeakersContent params={params} />
    </Suspense>
  );
}
