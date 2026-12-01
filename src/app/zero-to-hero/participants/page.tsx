import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  evaluateEventWindow,
  getParticipantPortalConfigAsync,
} from "@/lib/participant-portal-config";
import { isParticipantSessionValidFromCookies } from "@/lib/participant-portal-auth";
import { getHandbookPayload } from "@/content/zero-to-hero";
import { ParticipantAccessGate } from "@/components/zero-to-hero/participant-access-gate";
import { ParticipantPortalApp } from "@/components/zero-to-hero/participant-portal-app";

export const metadata: Metadata = {
  title: "Zero to Hero Participant Handbook",
  description: "Private participant documentation portal for Dev to Cloud: Zero to Hero.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

async function ParticipantPortalGatekeeper() {
  await connection();

  const config = await getParticipantPortalConfigAsync();
  const evaluation = evaluateEventWindow(config);

  if (!evaluation.isAccessible) {
    return <ParticipantAccessGate evaluation={evaluation} />;
  }

  const sessionValid = await isParticipantSessionValidFromCookies(config);
  if (!sessionValid) {
    return <ParticipantAccessGate evaluation={evaluation} />;
  }

  const handbook = getHandbookPayload();
  return <ParticipantPortalApp handbook={handbook} evaluation={evaluation} />;
}

export default function ZeroToHeroParticipantsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-sm text-[#5f6368]">
          Verifying Zero to Hero participant access…
        </div>
      }
    >
      <ParticipantPortalGatekeeper />
    </Suspense>
  );
}
