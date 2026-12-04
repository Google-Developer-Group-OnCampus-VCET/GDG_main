import QRCode from "qrcode";
import { speakersData } from "@/content/speakers/data";
import type { SpeakerWithQr } from "@/components/speakers/speakers-showcase-client";

/**
 * Generates SVG QR codes for all chapter/workshop speakers on the server.
 */
export async function getSpeakersWithQr(): Promise<SpeakerWithQr[]> {
  return Promise.all(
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
}
