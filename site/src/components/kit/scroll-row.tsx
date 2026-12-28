"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon } from "@/components/kit/ui-icons";
import { raised } from "@/components/kit/styles";
import { cn } from "@/lib/utils";

/** The size of the strip at an edge that holds the arrow, where the content is fully faded, and of the fade before it. */
const ARROW = 36;
const FADE = 20;

/** The classes of a row that scrolls sideways when it is wider than its place. */
export const scrollRow = "overflow-x-auto overflow-y-hidden overscroll-x-none [scrollbar-width:none]";

type Scroller<T> = { ref: React.RefObject<T | null>; style: CSSProperties | undefined; arrows: ReactNode };

/** The mask that fades out the ends of a row with more of it past them. */
const fadeRow = (to: string, before: boolean, after: boolean) =>
  `linear-gradient(to ${to}, ${before ? `transparent ${ARROW}px, #000 ${ARROW + FADE}px` : "#000"}, ${after ? `#000 calc(100% - ${ARROW + FADE}px), transparent calc(100% - ${ARROW}px)` : "#000"})`;

/**
 * The same for the top and bottom of a column. A narrow clear strip at the edge and a long ramp
 * that eases in, passing behind the arrow, so a line of text near the edge dims as a whole
 * instead of being cut in half.
 */
const fadeColumn = (before: boolean, after: boolean) => {
  const ramp = (at: (depth: string) => string, clear: number, full: number) => [`transparent ${at(`${clear}px`)}`, `rgb(0 0 0 / 0.3) ${at(`${(clear + full) / 2}px`)}`, `#000 ${at(`${full}px`)}`];
  return `linear-gradient(to bottom, ${[
    ...(before ? ramp((d) => d, 8, 40) : ["#000"]),
    ...(after ? ramp((d) => `calc(100% - ${d})`, 12, 56).reverse() : ["#000"]),
  ].join(", ")})`;
};

/** Follows which edges of a scrolling element have more content past them, and scrolls it by most of its size. */
function useScrollEdges<T extends HTMLElement>(vertical: boolean) {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState({ before: false, after: false, rtl: false });
  useEffect(() => {
    const el = ref.current!;
    const update = () => {
      const past = vertical ? el.scrollTop : Math.abs(el.scrollLeft); // negative on right-to-left pages
      const range = vertical ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
      const next = { before: past > 1, after: past < range - 1, rtl: getComputedStyle(el).direction === "rtl" };
      setEdges((e) => (e.before === next.before && e.after === next.after && e.rtl === next.rtl ? e : next));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    // The items are watched too: they change size when a font loads, the language changes or a list opens.
    const resize = new ResizeObserver(update);
    const watch = () => { resize.disconnect(); resize.observe(el); for (const item of el.children) resize.observe(item); };
    watch();
    const items = new MutationObserver(watch);
    items.observe(el, { childList: true });
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
      items.disconnect();
    };
  }, [vertical]);
  const scroll = (towardsEnd: boolean) => {
    const el = ref.current!;
    const step = (towardsEnd ? 1 : -1) * 0.6;
    // Aim within the element's own range: some browsers overshoot a smooth scroll past its end and leave it blank.
    const aim = (past: number, view: number, size: number) => Math.min(Math.max(past + step * view, 0), size - view);
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (vertical) el.scrollTo({ top: aim(el.scrollTop, el.clientHeight, el.scrollHeight), behavior });
    else {
      const to = aim(Math.abs(el.scrollLeft), el.clientWidth, el.scrollWidth);
      el.scrollTo({ left: edges.rtl ? -to : to, behavior });
    }
  };
  return { ref, edges, scroll };
}

/** The round button at a faded edge. */
function EdgeArrow({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      className={cn("tap pointer-events-auto relative grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground", raised)}
    >
      {children}
    </button>
  );
}

/**
 * A row that scrolls sideways when it doesn't fit. Where more of it lies past an edge, that edge
 * fades out and an arrow scrolls it in. Give `ref` and `style` to the scrolling element, and place
 * `arrows` beside it in a `relative` parent. The arrows are for the pointer only: the keyboard
 * reaches the items themselves, which scroll into view.
 */
export function useScrollRow<T extends HTMLElement>(arrowClassName?: string): Scroller<T> {
  const { ref, edges: { before, after, rtl }, scroll } = useScrollEdges<T>(false);
  const arrow = (towardsEnd: boolean) => (
    <div className={cn("pointer-events-none absolute inset-y-0 z-10 flex w-9 items-center justify-center", towardsEnd ? "end-0" : "start-0", arrowClassName)}>
      <EdgeArrow onClick={() => scroll(towardsEnd)}>
        <ChevronRightIcon className={cn("size-3.5", towardsEnd ? "rtl:rotate-180" : "rotate-180 rtl:rotate-0")} />
      </EdgeArrow>
    </div>
  );
  return {
    ref,
    // The padding keeps a chosen or focused item clear of the faded edges.
    style: before || after ? { maskImage: fadeRow(rtl ? "left" : "right", before, after), scrollPaddingInline: ARROW + FADE } : undefined,
    arrows: <>{before && arrow(false)}{after && arrow(true)}</>,
  };
}

/** The same for a box taller than its place, with an arrow up at its top and one down at its bottom. <ScrollArea> puts it together. */
export function useScrollColumn<T extends HTMLElement>(): Scroller<T> {
  const { ref, edges: { before, after }, scroll } = useScrollEdges<T>(true);
  const arrow = (towardsEnd: boolean, shown: boolean) => (
    <div className={cn("pointer-events-none absolute inset-x-0 z-10 flex h-9 items-center justify-center transition-opacity duration-150 motion-reduce:transition-none", towardsEnd ? "bottom-0" : "top-0", !shown && "opacity-0 *:pointer-events-none")}>
      <EdgeArrow onClick={() => scroll(towardsEnd)}>
        {towardsEnd ? <ChevronDownIcon className="size-3.5" /> : <ChevronUpIcon className="size-3.5" />}
      </EdgeArrow>
    </div>
  );
  return {
    ref,
    style: before || after ? { maskImage: fadeColumn(before, after), scrollPaddingBlock: "40px 56px" } : undefined,
    arrows: <>{arrow(false, before)}{arrow(true, after)}</>,
  };
}
