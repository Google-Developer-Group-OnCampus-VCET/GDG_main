import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Zero to Hero",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ZeroToHeroIndexPage() {
  redirect("/zero-to-hero/participants");
}
