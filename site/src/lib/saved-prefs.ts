// What the browser remembers of the icon pages: the names it is stored under and the defaults, for the page's own
// script (first-look.ts) as well as React.
import type { IconStyle } from "./icons";

export type Badge = "mono" | "semantic";
/**
 * `picked`: the colour was chosen by the visitor; until then each style shows its own default.
 * `exact`: it was typed or mixed for line icons on a dark page, so it is drawn as it is there, even where an
 * accent of the same value would be lightened.
 */
export type Prefs = { color: string; picked: boolean; exact?: boolean; variant: "color" | "soft"; badge: Badge; size: number; style: IconStyle };
/** The `color` preference that gives each icon in the grid its own colour. */
export const MIXED = "mixed";
export const DEFAULT_PREFS: Prefs = { color: MIXED, picked: false, variant: "color", badge: "mono", size: 32, style: "layered" };
/** The line style's default colour: one slate ink, which suits strokes better than the mixed colours. */
export const LINE_COLOR = "#64748B";
export const PREFS_KEY = "kubai-icons:preferences";
export const LINE_KEY = "kubai-icons:line";
