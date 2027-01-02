"use client";
import { useLayoutEffect, useState } from "react";
import { ISO_LINES, ISO_STYLES, isIsoStyle } from "@/lib/isometric";
import { DEFAULTS, KEY, LINES, OWN, SIZES, type IsoLines, type IsoPrefs } from "@/lib/isometric-prefs";

const weight = (v: unknown) => (typeof v === "number" && v >= LINES.min && v <= LINES.max && v !== 100 ? v : undefined);
/** The line weights that differ from what is drawn, by style. */
const linesIn = (saved: IsoPrefs["lines"] | undefined): IsoPrefs["lines"] => Object.fromEntries(ISO_STYLES.flatMap(({ value }) => {
  const own: IsoLines = Object.fromEntries(ISO_LINES.flatMap((k) => { const v = weight(saved?.[value]?.[k]); return v ? [[k, v]] : []; }));
  return Object.keys(own).length ? [[value, own]] : [];
}));

/** The visitor's choices on the isometric page, kept in this browser. A style in the address comes first. */
export function useIsoPrefs() {
  const [prefs, setPrefs] = useState(DEFAULTS);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    let saved: Partial<IsoPrefs> = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") ?? {}; } catch { /* the defaults are fine */ }
    const asked = new URLSearchParams(window.location.search).get("style");
    setPrefs({
      style: isIsoStyle(asked) ? asked : isIsoStyle(saved.style) ? saved.style : DEFAULTS.style,
      color: typeof saved.color === "string" && /^#[0-9a-f]{6}$/i.test(saved.color) ? saved.color : OWN,
      size: typeof saved.size === "number" ? Math.min(SIZES.max, Math.max(SIZES.min, saved.size)) : DEFAULTS.size,
      lines: linesIn(saved.lines),
      shadow: saved.shadow !== false,
    });
    setReady(true);
    // From here on the grid follows React rather than what isoBoot() left for it.
    const html = document.documentElement;
    delete html.dataset.iso;
    html.style.removeProperty("--iso-boot");
  }, []);
  const update = (next: Partial<IsoPrefs>) => setPrefs((p) => {
    const all = { ...p, ...next, lines: linesIn(next.lines ?? p.lines) };
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage may be blocked */ }
    return all;
  });
  return { prefs, update, ready };
}
