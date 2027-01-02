"use client";
import { useLayoutEffect, useRef, type ComponentProps } from "react";

const TIMING = { duration: 200, easing: "ease-out" } as const, ID = "open-row";

const playing = (el: HTMLElement, under: string | null) => el.getAnimations({ subtree: Boolean(under) }).filter((a) => a.id === ID && (a.effect as KeyframeEffect).pseudoElement === under);
/** Moves an element to where it now is, from `by` pixels further down, or from where it is in the middle of such a move. */
function slide(el: HTMLElement, by: number) {
  const before = playing(el, null), now = before.length ? new DOMMatrix(getComputedStyle(el).transform).m42 : 0;
  before.forEach((a) => a.cancel());
  el.animate({ transform: [`translateY(${now + by}px)`, "none"] }, { ...TIMING, id: ID });
}
/** The same for the lower edge of the ground the controls stand on. Its upper edge keeps its place, clear of what is above. */
function stretch(el: HTMLElement, by: number) {
  const bottom = () => parseFloat(getComputedStyle(el, "::before").bottom), before = playing(el, "::before"), at = bottom();
  before.forEach((a) => a.cancel());
  const rest = bottom();
  if (Number.isNaN(rest)) return;
  el.animate({ bottom: [`${at - by}px`, `${rest}px`] }, { ...TIMING, id: ID, pseudoElement: "::before" });
}

/**
 * A row that opens below other controls. On the icon pages it takes its height at once, and what stands below it
 * ([data-slides]) moves there as finished layers: laying out and painting hundreds of icons for every frame would stutter.
 * Elsewhere its height moves.
 */
export function OpenRow({ open, children, ...props }: { open: boolean } & ComponentProps<"div">) {
  const box = useRef<HTMLDivElement>(null), was = useRef(open);
  useLayoutEffect(() => {
    if (was.current === open) return;
    was.current = open;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const row = box.current!, inside = row.firstElementChild as HTMLElement, height = inside.offsetHeight;
    const slides = document.querySelectorAll<HTMLElement>("[data-slides]");
    if (!slides.length) { row.animate({ height: open ? ["0px", `${height}px`] : [`${height}px`, "0px"], overflowY: ["clip", "clip"] }, TIMING); return; }
    slides.forEach((el) => slide(el, open ? -height : height));
    const controls = row.closest<HTMLElement>("[data-controls]");
    if (controls) stretch(controls, open ? -height : height);
    if (open) inside.animate({ opacity: [0, 1] }, TIMING);
    else {
      row.animate({ overflowY: ["visible", "visible"] }, TIMING);
      inside.animate({ opacity: [1, 0, 0] }, TIMING);
    }
  }, [open]);
  return (
    // Only the height is clipped: a slider's knob stands at the very edge, and its shadow reaches past the sides.
    <div ref={box} aria-hidden={!open} inert={!open} className={open ? undefined : "h-0 overflow-y-clip"} {...props}>
      <div>{children}</div>
    </div>
  );
}
