// A colour in the search field: "orange cloud" looks for a cloud and shows the icons in orange, "#FF5A1F " shows them in that colour.
import words from "./color-words.json";
import { findColorValue, narrow } from "./color-value";
import type { Locale } from "./i18n";

/** A colour read from a search. `name`: as the visitor wrote it, or a value as #RRGGBB. `exact`: it was given as a value. */
export type NamedColor = { name: string; color: string; exact?: boolean };
/** `text`: what is left to search for. */
export type ColorQuery = { text: string; found?: NamedColor };

/** The most words a colour's name has. */
const LONGEST = 4;

const WORDS = words as Record<Locale, Record<string, string[]>>;
const names = new Map<Locale, Map<string, string>>();
/** The accent each colour name stands for: in the page's language, in English, and on the pages whose search takes Chinese, in that. */
function namesIn(locale: Locale) {
  let made = names.get(locale);
  if (!made) {
    const own: Locale[] = locale === "en" || locale === "zh" || locale === "zh-hant" ? ["en", "zh", "zh-hant"] : ["en", locale];
    made = new Map(own.flatMap((l) => Object.entries(WORDS[l]).flatMap(([hex, list]) => list.map((w) => [w.normalize("NFC"), hex] as const))).sort(([a], [b]) => b.length - a.length));
    names.set(locale, made);
  }
  return made;
}

/** What is left around a colour. A space at the end stays, so that the next word does not run on. */
const around = (before: string, after: string) => { const text = `${before} ${after}`.trim().replace(/\s+/g, " "); return text && !after.trim() ? `${text} ` : text; };

/**
 * Reads a colour out of a search, once a space follows it. Until then it is a word like any other, so "orange" finds the fruit.
 * A name stays where the search as a whole is, or begins, something icons are known by (`known`): "green transport".
 */
export function readColor(raw: string, locale: Locale, known: (query: string) => boolean = () => false): ColorQuery {
  const typed = raw.normalize("NFC").trimStart();
  const value = findColorValue(narrow(typed));
  if (value) return { text: around(typed.slice(0, value.from), typed.slice(value.to)), found: { name: value.hex, color: value.hex, exact: true } };

  // Every word with a space after it, and where it stands.
  const parts = [...typed.matchAll(/(\S+)(?=\s)/g)].map((m) => ({ low: m[1].toLowerCase(), from: m.index, to: m.index + m[1].length })), all = namesIn(locale);
  for (let count = Math.min(LONGEST, parts.length); count > 0; count--) {
    for (let at = 0; at + count <= parts.length; at++) {
      const color = all.get(parts.slice(at, at + count).map((p) => p.low).join(" "));
      if (!color) continue;
      const { from } = parts[at], { to } = parts[at + count - 1], text = around(typed.slice(0, from), typed.slice(to)), name = typed.slice(from, to);
      if (text && known(raw)) return { text: raw };
      return { text, found: { name, color } };
    }
  }
  return { text: raw };
}

/** The colour a page's address names. */
export const colorNamed = (name: string, locale: Locale): NamedColor | null => { const { text, found } = readColor(`${name} `, locale); return !text && found ? found : null; };
