import type { Metadata } from "next";
import QRCode from "qrcode";
import { speakersData, speakersPageMeta } from "@/content/speakers/data";
import {
  SpeakersShowcaseClient,
  type SpeakerWithQr,
} from "@/components/speakers/speakers-showcase-client";

export const metadata: Metadata = {
  title: "Speakers",
  description:
    "Meet the 7 speakers of GDG on Campus VCET and scan each speaker's QR code to connect with their profile.",
};

export default async function SpeakersPage() {
  const speakersWithQr: SpeakerWithQr[] = await Promise.all(
    speakersData.map(async (speaker) => {
      const qrSvg = await QRCode.toString(speaker.profileUrl, {
        type: "svg",
        margin: 2,
        width: 220,
        errorCorrectionLevel: "M",
        color: {
          dark: "#202124",
          light: "#ffffff",
        },
      });
      return {
        ...speaker,
        qrSvg,
      };
    })
  );

  return <SpeakersShowcaseClient meta={speakersPageMeta} speakers={speakersWithQr} />;
}
