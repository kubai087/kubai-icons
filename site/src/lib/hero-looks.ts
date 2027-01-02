"use client";
// What the icon wall of the home page and its headline show: a style, and for the line and the isometric icons one of their
// looks, which take turns. The isometric icons are drawn here, in the browser, before their look is due.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useWallStyle, type WallStyle } from "@/components/browser/prefs";
import { colors as COLORS, isometric as NAMES } from "./hero-wall.json";
import { ISO_STYLES, loadLook, type IsoMotion, type IsoStyle } from "./isometric";
import { LINE_VARIANTS, type LineVariant } from "./line";
import { useDark } from "./use-dark";

/** The module of each isometric style. */
export type IsoFiles = Record<IsoStyle, string>;
/** A style, and where it has more than one, its look: a variant of the line icons, or an isometric style, with "night" where it has icons of its own for dark pages. */
export type Look = { style: "layered" | "duotone" } | { style: "line"; variant: LineVariant } | { style: "isometric"; iso: IsoStyle; night: boolean };

/** How many looks a style has. */
export const looksOf = (style: WallStyle) => (style === "line" ? LINE_VARIANTS.length : style === "isometric" ? ISO_STYLES.length : 1);
/** The look at a step, which the page shows once it can. */
export const lookAt = (style: WallStyle, step: number, dark: boolean): Look => {
  if (style === "line") return { style, variant: LINE_VARIANTS[step].value };
  if (style !== "isometric") return { style };
  const iso = ISO_STYLES[step].value;
  return { style, iso, night: iso === "soft" && dark };
};
export const keyOf = (look: Look) => (look.style === "line" ? `line ${look.variant}` : look.style === "isometric" ? `isometric ${look.iso}${look.night ? " night" : ""}` : look.style);

// The step, shared by the wall and the headline.
let stepNow = 0;
const stepListeners = new Set<() => void>();
const onStep = (fn: () => void) => { stepListeners.add(fn); return () => { stepListeners.delete(fn); }; };
export const setStep = (next: number) => { stepNow = next; stepListeners.forEach((fn) => fn()); };
export const useStep = () => useSyncExternalStore(onStep, () => stepNow, () => 0);

/** The places an isometric icon stands in: each tile of the wall, and each line of the headline, by its tile. */
type Place = `wall-${number}` | `title-${number}`;
type Art = { svg: Element; motion: IsoMotion };
const arts = new Map<string, Art>(), built = new Set<string>(), asked = new Set<string>(), builtListeners = new Set<() => void>();
const onBuilt = (fn: () => void) => { builtListeners.add(fn); return () => { builtListeners.delete(fn); }; };

/** How long icons are drawn before the page gets a frame, in milliseconds. */
const BUDGET = 6;
const frame = () => new Promise<void>((done) => { requestAnimationFrame(() => setTimeout(done)); });

/** Draws the icons of an isometric look once, a few a frame. One that fails can be tried again. */
export async function prepare(look: Look, files: IsoFiles, story: number[]) {
  if (look.style !== "isometric" || asked.has(keyOf(look))) return;
  const key = keyOf(look), places: [Place, number][] = [...NAMES.map((_, i): [Place, number] => [`wall-${i}`, i]), ...story.map((i): [Place, number] => [`title-${i}`, i])];
  asked.add(key);
  try {
    const { show } = await loadLook({ file: files[look.iso] });
    let since = performance.now();
    for (const [place, i] of places) {
      const box = document.createElement("span");
      const motion = show(box, NAMES[i], { id: `${place}-${look.iso}${look.night ? "-night" : ""}`, size: 64, primary: COLORS[i % COLORS.length], ...(look.night ? { dark: true } : {}) });
      arts.set(`${key} ${place}`, { svg: box.firstElementChild!, motion });
      if (performance.now() - since > BUDGET) { await frame(); since = performance.now(); }
    }
    built.add(key);
    builtListeners.forEach((fn) => fn());
  } catch { asked.delete(key); }
}

/** Whether the icons of a look are there. */
export function useBuilt(look: Look) {
  return useSyncExternalStore(onBuilt, () => look.style !== "isometric" || built.has(keyOf(look)), () => look.style !== "isometric");
}

/** The look to show: the one that is due, or the last one while its icons are on their way. */
export function useLook(files: IsoFiles, story: number[]): Look {
  const [style] = useWallStyle(), step = useStep(), dark = useDark();
  const due = lookAt(style, Math.min(step, looksOf(style) - 1), dark), here = useBuilt(due), [last, setLast] = useState(due);
  const look = here && keyOf(due) !== keyOf(last) ? due : last;
  if (look !== last) setLast(look);
  useEffect(() => { if (!here) prepare(due, files, story); });
  return look;
}

/** An isometric icon that `prepare` has drawn, in its place. */
export function useIsoArt(look: string, place: Place, hover: boolean) {
  const ref = useRef<HTMLSpanElement>(null), id = `${look} ${place}`;
  useLayoutEffect(() => {
    const art = arts.get(id);
    if (!art) return;
    ref.current!.append(art.svg);
    return () => { art.motion.hover(false); art.svg.remove(); };
  }, [id]);
  useEffect(() => { arts.get(id)?.motion.hover(hover); }, [id, hover]);
  return ref;
}
