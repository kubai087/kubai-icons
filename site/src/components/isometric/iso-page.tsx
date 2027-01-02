import { Container } from "@/components/kit/layout";
import { msg, pick, type Locale } from "@/lib/i18n";
import { isoCount, isometric } from "@/lib/isometric-list";
import { isoBoot, isoFirstCss } from "@/lib/isometric-prefs";
import { IsoBrowser } from "./iso-browser";

export const ISO_TITLE = msg("Isometric icons");
export const ISO_TITLE_ZH = "2.5D 图标";
const ISO_LEAD = msg("{count} objects drawn in isometric view, for feature sections, empty states and slides. Each comes in five styles and any color, and moves on hover.");
const ISO_LEAD_ZH = "{count} 个立体图标，适合功能介绍、空状态和演示文稿。每个都有五种风格，可以任意换色，悬停时会动。";
export const isoLead = (locale: Locale) => pick(locale, ISO_LEAD, ISO_LEAD_ZH, { count: isoCount() });

/** The page of the isometric icons, in any language. */
export function IsoPage({ locale }: { locale: Locale }) {
  const { styles, worker, icons, categories } = isometric(locale);
  return (
    <Container className="pt-page">
      <style dangerouslySetInnerHTML={{ __html: isoFirstCss(styles) }} />
      <script dangerouslySetInnerHTML={{ __html: isoBoot(styles) }} />
      <h1 className="sr-only">{pick(locale, ISO_TITLE, ISO_TITLE_ZH)}</h1>
      <IsoBrowser styles={styles} worker={worker} icons={icons} categories={categories} />
    </Container>
  );
}
