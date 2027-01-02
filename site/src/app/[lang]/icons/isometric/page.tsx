import type { Metadata } from "next";
import { ISO_TITLE, IsoPage, isoLead } from "@/components/isometric/iso-page";
import { localize, translated } from "@/lib/i18n";
import { pageLanguage } from "@/lib/page-language";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLanguage(params);
  return pageMeta({ title: translated(locale, ISO_TITLE), path: localize("/icons/isometric/", locale), description: isoLead(locale) });
}

export default async function IsometricPage({ params }: Props) {
  return <IsoPage locale={await pageLanguage(params)} />;
}
