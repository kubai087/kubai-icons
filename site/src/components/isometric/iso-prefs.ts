"use client";
import { useLayoutEffect, useState } from "react";
import { ISO_LINES, ISO_STYLES, isIsoStyle } from "@/lib/isometric";
import { DEFAULTS, KEY, LINES, SATURATION, SIZES, type IsoLines, type IsoPrefs } from "@/lib/isometric-prefs";

const weight = (v: unknown) => (typeof v === "number" && v >= LINES.min && v <= LINES.max && v !== 100 ? v : undefined);
/** The line weights that differ from what is drawn, by style. */
const linesIn = (saved: IsoPrefs["lines"] | undefined): IsoPrefs["lines"] => Object.fromEntries(ISO_STYLES.flatMap(({ value }) => {
  const own: IsoLines = Object.fromEntries(ISO_LINES.flatMap((k) => { const v = weight(saved?.[value]?.[k]); return v ? [[k, v]] : []; }));
  return Object.keys(own).length ? [[value, own]] : [];
}));

const styled = <T,>(saved: Partial<Record<string, unknown>> | undefined, read: (v: unknown) => T | undefined) => Object.fromEntries(ISO_STYLES.flatMap(({ value }) => { const own = read(saved?.[value]); return own === undefined ? [] : [[value, own]]; }));
/** The main colours picked, and the saturation where it differs from what is drawn, by style. */
const colorsIn = (saved: IsoPrefs["colors"] | undefined): IsoPrefs["colors"] => styled(saved, (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined));
const saturationIn = (saved: IsoPrefs["saturation"] | undefined): IsoPrefs["saturation"] => styled(saved, (v) => (typeof v === "number" && v >= SATURATION.min && v <= SATURATION.max && v !== 100 ? v : undefined));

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
      colors: colorsIn(saved.colors),
      saturation: saturationIn(saved.saturation),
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
    const all = { ...p, ...next, colors: colorsIn(next.colors ?? p.colors), saturation: saturationIn(next.saturation ?? p.saturation), lines: linesIn(next.lines ?? p.lines) };
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage may be blocked */ }
    return all;
  });
  return { prefs, update, ready };
}
