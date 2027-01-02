"use client";
import { useEffect, useRef, type ComponentProps, type ReactNode, type Ref } from "react";
import { SearchIcon } from "@/components/kit/ui-icons";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import type { NamedColor } from "@/lib/color-query";
import { cn } from "@/lib/utils";
import { ColorTagButton } from "./color-tag";
import { SearchHint, type Demo } from "./search-demo";

/** The page under the search field. Its height is --find, which what sticks below the field starts from. */
export const findPage = "[--find:3.75rem] lg:[--find:4.5rem]";

/** The search field of both icon pages, in the middle of the page and in view while it scrolls. The / key goes to it.
 *  `hint`: what it says while it is empty, `shortHint` on phones. `demo`: acts out the ways to search there. `tag`: the colour read from the search, before the text. `children`: what stands at its end, in the room `className` leaves for it. */
export function IconSearch({ ref, className, hint, shortHint, demo, tag = null, onUntag, children, ...props }: Omit<ComponentProps<typeof Input>, "ref" | "placeholder"> & { ref?: Ref<HTMLInputElement>; hint: string; shortHint: string; demo?: Demo; tag?: NamedColor | null; onUntag?: () => void; children?: ReactNode }) {
  const band = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // ⌘K opens the site's search, on these pages too.
      if (e.key !== "/" || e.metaKey || e.ctrlKey || (e.target as Element | null)?.closest?.("input, textarea, [contenteditable], [role=dialog]")) return;
      e.preventDefault();
      band.current?.querySelector("input")?.focus();
      // The shortcut puts the caret in the field as a click would, so the field's edge stays plain too.
      document.documentElement.setAttribute("data-pointer", "");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    // Its ground reaches a pixel under the header, and that of the controls one under it, so no line of the icons shows between them.
    <div ref={band} data-find className="sticky top-header z-35 -mx-gutter flex h-(--find) items-center bg-background px-gutter shadow-[0_-1px_0_var(--background)]">
      <div ref={box} className="relative mx-auto w-full max-w-xl">
        <SearchIcon className="pointer-events-none absolute top-1/2 start-4 size-4.5 -translate-y-1/2 text-muted-foreground" />
        <Input ref={ref} data-own-search placeholder=" " className={cn("peer h-11 rounded-card ps-[calc(2.75rem+var(--tag,0px))] pe-12 text-control shadow-(--search-shadow) md:text-control pointer-coarse:text-body lg:h-12", className)} {...props} />
        {/* The page's width picks the words, so they are the right ones before its script runs. */}
        <span aria-hidden data-hint className={cn("pointer-events-none absolute inset-y-0 start-0 hidden max-w-full items-center border border-transparent ps-[calc(2.75rem+var(--tag,0px))] pe-12 text-control text-placeholder pointer-coarse:text-body peer-placeholder-shown:flex", className)}>
          <SearchHint hint={hint} shortHint={shortHint} demo={demo} />
        </span>
        <ColorTagButton tag={tag} onRemove={onUntag ?? (() => {})} box={box} />
        <span aria-hidden data-asked className={cn("pointer-events-none absolute inset-y-0 start-0 flex max-w-full items-center border border-transparent ps-[calc(2.75rem+var(--tag,0px))] pe-12 text-control pointer-coarse:text-body empty:after:truncate", className)} />
        <Kbd className={cn("absolute top-1/2 -translate-y-1/2 max-sm:hidden pointer-coarse:hidden", children ? "end-12" : "end-3.5")}>/</Kbd>
        {children}
      </div>
    </div>
  );
}

/** How far the page is scrolled when the list `column` holds starts right below what sticks. */
export function listTop(column: HTMLElement | null) {
  const over = (["header", "[data-find]", "[data-controls]"] as const).reduce((h, s) => { const el = document.querySelector<HTMLElement>(s); return h + (el && getComputedStyle(el).position === "sticky" ? el.offsetHeight : 0); }, 0);
  return column ? Math.ceil(column.getBoundingClientRect().top + window.scrollY - over) : Infinity;
}
