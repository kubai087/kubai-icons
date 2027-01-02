import type { Metadata } from "next";
import { ISO_TITLE_ZH, IsoPage, isoLead } from "@/components/isometric/iso-page";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: ISO_TITLE_ZH, path: "/zh/icons/isometric/", description: isoLead("zh") });

export default function IsometricPage() {
  return <IsoPage locale="zh" />;
}
