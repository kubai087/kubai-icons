"use client";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import type { IconStyle } from "@/lib/icons";
import type { Swatch } from "@/components/kit/color-picker";
import { DEFAULT_PREFS, LINE_COLOR, MIXED, PREFS_KEY as KEY, type Prefs } from "@/lib/saved-prefs";
import { LINE_DARK_MIXED_FILL, LINE_DARK_SWATCHES, MIXED_FILL, SWATCHES, accentOfInk, darkLineInk } from "@/lib/palette";

/** The colour a style shows: the visitor's choice, else the style's default. Line icons have lighter accents on a dark page. */
export const colorFor = (p: Pick<Prefs, "color" | "picked" | "exact">, style: IconStyle, dark: boolean) => {
  const color = p.picked || style !== "line" ? p.color : LINE_COLOR;
  return style === "line" && dark && !(p.picked && p.exact) ? darkLineInk(color) : color;
};
/** What to remember for a colour picked in a style. A dark page's line accent is kept as the accent it stands in for, which every style and theme can show. */
export const pickColor = (color: string, style: IconStyle, dark: boolean): Pick<Prefs, "color" | "picked" | "exact"> => {
  const accent = style === "line" && dark ? accentOfInk(color) : undefined;
  return { color: accent ?? color, picked: true, exact: style === "line" && dark && !accent && color !== MIXED };
};
/** The accents, which a dark page shows in the lighter tones of its line icons, while the colour picked stays the accent itself. */
const ACCENTS: Swatch[] = SWATCHES.map((s) => ({ ...s, dark: darkLineInk(s.value) }));
/** The accent colours a style offers. Those of line icons on a dark page are the lighter tones themselves. */
export const swatchesFor = (style: IconStyle, dark: boolean): Swatch[] => (style === "line" && dark ? LINE_DARK_SWATCHES : ACCENTS);
/** What the swatch for the mixed colours shows. */
export const MIXED_TONES = { fill: MIXED_FILL, dark: LINE_DARK_MIXED_FILL };
export { SWATCHES, mixedColor, mixedColors } from "@/lib/palette";
export { DEFAULT_PREFS, LINE_COLOR, MIXED, type Badge, type Prefs } from "@/lib/saved-prefs";

export const PREVIEW_SIZE = 160;

const styleIn = (saved: { style?: unknown } | null, otherwise: IconStyle): IconStyle => (saved?.style === "duotone" || saved?.style === "line" ? saved.style : otherwise);
/** The style the visitor last chose, for code outside a component. */
export function savedStyle(): IconStyle {
  try { return styleIn(JSON.parse(localStorage.getItem(KEY) || "null"), DEFAULT_PREFS.style); } catch { return DEFAULT_PREFS.style; }
}

/** Viewer preferences, remembered in this browser when storage is available. */
export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  // Read before the first paint of the grid, so it never shows the defaults first.
  useLayoutEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      // A colour saved before `picked` existed counts as chosen unless it is the mixed default.
      if (saved) setPrefs((p) => ({ ...p, color: saved.color ?? p.color, picked: saved.picked ?? (saved.color != null && saved.color !== MIXED), exact: saved.exact === true, variant: saved.variant ?? p.variant, badge: saved.badge ?? p.badge, size: saved.size ?? p.size, style: styleIn(saved, p.style) }));
    } catch {
      // Storage may be blocked; defaults are fine.
    }
  }, []);
  const update = (next: Partial<Prefs>) =>
    setPrefs((p) => {
      const v = { ...p, ...next };
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ignore */ }
      return v;
    });
  return [prefs, update] as const;
}

/** The icon styles, in the order of every style switch. */
export const STYLE_OPTIONS = [
  { value: "layered", en: "Layered", zh: "分层" },
  { value: "duotone", en: "Two-tone", zh: "双色" },
  { value: "line", en: "Line", zh: "线性" },
] as const;

// The icon style, shared live by the home page wall and its headline. Always opens on layered;
// manual picks still write to preferences so the icon browser opens in the chosen style.
const styleListeners = new Set<() => void>();
/** The styles of the wall: those of the library, and the isometric icons, which have a page of their own. */
export type WallStyle = IconStyle | "isometric";
let styleNow: WallStyle = "layered";
const onStyle = (listener: () => void) => { styleListeners.add(listener); return () => { styleListeners.delete(listener); }; };
const setWallStyle = (next: WallStyle, persist = true) => {
  styleNow = next;
  if (persist && next !== "isometric") {
    try { localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY) || "{}"), style: next })); } catch { /* the page still follows it */ }
  }
  styleListeners.forEach((l) => l());
};
/** The chosen style of the wall and a setter; always defaults to layered. */
export function useWallStyle() {
  const style = useSyncExternalStore(onStyle, () => styleNow, () => "layered" as WallStyle);
  return [style, setWallStyle] as const;
}

