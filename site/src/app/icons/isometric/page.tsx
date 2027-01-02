import type { Metadata } from "next";
import { ISO_TITLE, IsoPage, isoLead } from "@/components/isometric/iso-page";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: ISO_TITLE, path: "/icons/isometric/", description: isoLead("en") });

export default function IsometricPage() {
  return <IsoPage locale="en" />;
}
