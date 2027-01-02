// The list of the isometric icons, read while the pages are built.
import fs from "node:fs";
import path from "node:path";
import { allCategories, localNameOf } from "./catalog";
import type { Locale } from "./i18n";
import type { Category } from "./icons";
import type { IsoIcon, IsoModule, IsoStyle } from "./isometric";
import { iconLabel } from "./seo";

type Listed = { name: string; zh: string; category: string; base?: string; badge?: string; tags?: string[]; zhTags?: string[] };
const read = <T,>(file: string): T => JSON.parse(fs.readFileSync(path.join(process.cwd(), file), "utf8"));
/** `sample`: a picture of one icon in every style, side by side. */
type List = { styles: IsoModule[]; worker: string; sample: string; icons: Listed[] };
let cached: List | null = null;
// (read afresh in development, where the files it names change while the server runs)
const listed = () => (process.env.NODE_ENV === "production" && cached) || (cached = read<List>("src/generated/isometric.json"));

export const isoCount = () => listed().icons.length;
/** What the home page shows: the picture of the styles, and the module of each. */
export const isoHome = () => { const { sample, styles } = listed(); return { sample, files: Object.fromEntries(styles.map((s) => [s.id, s.file])) as Record<IsoStyle, string> }; };

/** What the page needs in a language: the styles, the icons with their names in it, and the categories they fall into. */
export function isometric(locale: Locale): { styles: IsoModule[]; worker: string; icons: IsoIcon[]; categories: Category[] } {
  const { styles, worker, icons } = listed();
  const names: Record<string, string> = locale === "en" || locale === "zh" ? {} : read(`src/i18n/${locale}/isometric.json`);
  const used = new Set(icons.map((i) => i.category));
  return {
    styles,
    worker,
    categories: allCategories().filter((c) => used.has(c.id)),
    icons: icons.map(({ name, zh, category, base, badge, tags, zhTags }) => {
      const meta = { name, category, tags: tags ?? [], ...(base ? { base, badge } : {}) };
      const label = locale === "zh" ? zh : locale === "en" ? iconLabel(name) : names[name] ?? localNameOf(meta, locale) ?? iconLabel(name);
      // The English and the Chinese page search in both languages, as the library does.
      const local = locale === "en" || locale === "zh" ? [zh, ...(zhTags ?? [])] : [label];
      return { ...meta, label, tags: [...meta.tags, ...local], ...(tags ? { own: true } : {}) };
    }),
  };
}
