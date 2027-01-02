import { useEffect, useRef, useState } from "react";

const PANEL = "[data-slot=popover-content],[data-slot=dropdown-menu-content]";
/** How long the page may take to settle after a setting in the panel has changed its height, in ms. */
const SETTLE = 400;
const ACTS = ["pointerdown", "pointermove", "click", "keydown"] as const;

type Actions = { close: () => void; unmount: () => void };
type Root<D> = { open?: boolean; onOpenChange?: (open: boolean, details: D) => void };

/** The props that have a popover or a menu close once what its button stands in scrolls, where it would cover what passes under it. */
export function useCloseOnScroll<D>({ open, onOpenChange }: Root<D>) {
  const actionsRef = useRef<Actions | null>(null);
  const [own, setOwn] = useState(false);
  const shown = open ?? own;
  useEffect(() => {
    if (!shown) return;
    let acted = -SETTLE;
    const act = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(PANEL) && (e.type !== "pointermove" || (e as PointerEvent).buttons)) acted = e.timeStamp;
    };
    const scrolled = ({ target, timeStamp }: Event) => {
      // A scroll inside the panel, or in a part of the page without the button, leaves it open.
      if (target instanceof Element && (target.closest(PANEL) || !target.querySelector("[data-popup-open]"))) return;
      // So does one that comes from a setting in the panel, as a new size moves the page.
      if (timeStamp - acted < SETTLE) return;
      // And the one a touch keyboard makes to bring the panel's field into view.
      const field = document.activeElement;
      if (field instanceof HTMLInputElement && field.closest("[data-slot=popover-content]") && matchMedia("(pointer: coarse)").matches) return;
      actionsRef.current?.close();
    };
    ACTS.forEach((type) => window.addEventListener(type, act, { passive: true, capture: true }));
    window.addEventListener("scroll", scrolled, { passive: true, capture: true });
    return () => {
      ACTS.forEach((type) => window.removeEventListener(type, act, { capture: true }));
      window.removeEventListener("scroll", scrolled, { capture: true });
    };
  }, [shown]);
  return { actionsRef, onOpenChange: (next: boolean, details: D) => { setOwn(next); onOpenChange?.(next, details); } };
}
