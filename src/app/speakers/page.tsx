import type { Metadata } from "next";
import { speakersPageMeta } from "@/content/speakers/data";
import { SpeakersShowcaseClient } from "@/components/speakers/speakers-showcase-client";
import { getSpeakersWithQr } from "@/lib/speakers";

export const metadata: Metadata = {
  title: "Speakers",
  description:
    "Meet the 7 speakers of GDG on Campus VCET and scan each speaker's QR code to connect with their profile.",
};

export default async function SpeakersPage() {
  const speakersWithQr = await getSpeakersWithQr();

  return <SpeakersShowcaseClient meta={speakersPageMeta} speakers={speakersWithQr} />;
}
