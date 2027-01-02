"use client";
// What the two icon pages share under the search field: the switch between them, the controls across the page, and below them
// the sidebar, which starts level with the icons.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Swatch } from "@/components/kit/color-picker";
import { NewDot } from "@/components/kit/new-mark";
import { SegmentedLinks } from "@/components/kit/segmented";
import { controlsBand } from "@/components/kit/styles";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFeatureSeen } from "@/lib/seen-new";
import { useLocalize, useTr } from "@/lib/use-locale";

/** A kind of icons as a small picture: a square, or the same square turned into a cube. The cube turns when its link is hovered. */
const KindMark = ({ cube }: { cube?: boolean }) => (
  <span aria-hidden className={cube ? "kind-cube" : "kind-square"}>{cube && <><i /><i /><i /><i /></>}</span>
);

/** The line under the search field, as wide as the field: which kind of icons the page shows, and at its end their colors (`children`).
 *  On phones each takes a full row. What is searched for, and the color named with it, goes along to the other kind. */
export function IconKinds({ value, query = "", color, children }: { value: "flat" | "isometric"; query?: string; color?: string; children: ReactNode }) {
  const tr = useTr(), loc = useLocalize(), seen = useFeatureSeen("isometric"), params = new URLSearchParams({ ...(query.trim() && { q: query.trim() }), ...(color && { color }) }), asked = params.size ? `?${params}` : "";
  return (
    <div data-colors className="mx-auto flex max-w-xl items-center justify-between gap-x-4 gap-y-2 pb-2 max-sm:flex-col max-sm:items-stretch sm:pb-5 lg:pb-7">
      <SegmentedLinks
        fill
        value={value}
        label={tr("Kind of icons", "图标类型")}
        options={[
          { value: "flat", label: <><KindMark />{tr("Flat", "平面")}</>, href: loc("/icons/") + asked },
          { value: "isometric", label: <><KindMark cube />{tr("Isometric", "2.5D")}{!seen && value === "flat" && <NewDot className="absolute top-1 end-1" />}</>, href: loc("/icons/isometric/") + asked },
        ]}
      />
      {children}
    </div>
  );
}

/** The color on show as a button in the controls, with the swatches (`children`) in its panel. On wide screens it takes their place once
 *  their own row is scrolled past. */
export function StuckColor({ tone, label, children }: { tone: Pick<Swatch, "value" | "fill" | "dark">; label: string; children: ReactNode }) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const row = document.querySelector("[data-colors]"), find = document.querySelector("[data-find]");
    if (!row || !find) return;
    const top = Math.round(parseFloat(getComputedStyle(find).top) + find.clientHeight);
    const watch = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < top), { rootMargin: `-${top}px 0px 0px` });
    watch.observe(row);
    return () => watch.disconnect();
  }, []);
  return past && (
    <Popover>
      <PopoverTrigger
        aria-label={label}
        data-tip={label}
        render={<Button variant="ghost" size="icon" className="border-input-edge bg-input-fill shadow-(--control-field-shadow) animate-in fade-in-0 duration-200 motion-reduce:animate-none max-lg:hidden" />}
      >
        <span className="size-4 rounded-pill [background:var(--tone)] dark:[background:var(--tone-dark)]" style={{ "--tone": tone.fill ?? tone.value, "--tone-dark": tone.dark ?? tone.fill ?? tone.value } as CSSProperties} />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-2">{children}</PopoverContent>
    </Popover>
  );
}

/** Put into `show`, starts a second line where the controls don't fit on one: what is of class `nextLine` stands there, below the rest and `look`. */
export const ControlsBreak = () => <span aria-hidden data-break className="order-2 hidden basis-full split:block" />;
export const nextLine = "split:order-3";

/** The controls of an icon page, from edge to edge: what is shown at the start (`show`), how large at the end (`look`),
 *  and below that line what opens (`children`). They stay in view on wide screens. Where both don't fit on one line, `look` starts the next, or on wide
 *  screens, where it keeps its place, what is left of `show` does. */
export function IconControls({ show, look, children }: { show: ReactNode; look: ReactNode; children?: ReactNode }) {
  return (
    <div data-controls className={controlsBand}>
      <div className="lg:pointer-events-auto">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 split:gap-x-3 split:has-[[data-break]]:gap-y-1 lg:flex-nowrap lg:items-start">
          <div className="flex min-w-0 grow flex-wrap items-center gap-2 max-sm:w-full max-sm:flex-col max-sm:items-stretch split:contents lg:gap-x-3">{show}</div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 max-sm:w-full sm:gap-x-3 split:order-1 split:ms-auto">{look}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The categories beside the icons on wide screens. They stay in view below the controls, whose height depends on what is open. */
export function IconAside({ label, children }: { label?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controls = document.querySelector<HTMLElement>("[data-controls]");
    if (!controls) return;
    const measure = () => box.current?.style.setProperty("--controls", `${controls.offsetHeight}px`);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(controls);
    return () => watch.disconnect();
  }, []);
  return (
    <aside className="hidden lg:block">
      <div ref={box} data-slides className="sticky top-(--under) [--controls:3.25rem] [--under:calc(var(--header)+var(--find)+var(--controls))]">
        <ScrollArea bar={false} arrows="plain" className="max-h-[calc(100dvh-var(--under)-0.75rem)]" viewClassName="pb-10">
          <nav aria-label={label} className="relative isolate flex flex-col gap-0.5">{children}</nav>
        </ScrollArea>
      </div>
    </aside>
  );
}
