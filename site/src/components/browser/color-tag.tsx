"use client";
import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import { XIcon } from "@/components/kit/ui-icons";
import type { NamedColor } from "@/lib/color-query";
import { useTr } from "@/lib/use-locale";

/** The room between the tag and the text, in px. */
const GAP = 8;

/** The colour in the search field (`box`), before the text, which makes room for it (--tag). Only its cross removes it; a click beside
 *  that goes to the field. */
export function ColorTagButton({ tag, onRemove, box }: { tag: NamedColor | null; onRemove: () => void; box: RefObject<HTMLDivElement | null> }) {
  const tr = useTr(), ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { box.current?.style.setProperty("--tag", ref.current ? `${ref.current.offsetWidth + GAP}px` : "0px"); }, [tag, box]);
  if (!tag) return null;
  return (
    <span
      ref={ref}
      className="color-tag pointer-events-none absolute top-1/2 start-11 flex h-6 max-w-[45%] -translate-y-1/2 items-center gap-1.5 rounded-sm ps-2 pe-1 text-caption"
      style={{ "--c": tag.color } as CSSProperties}
    >
      <span aria-hidden className="size-2 shrink-0 rounded-pill bg-(--c)" />
      <span className="truncate">{tag.name}</span>
      <button
        type="button"
        aria-label={tr("Remove {name}", "移除 {name}", { name: tag.name })}
        // The caret stays in the field.
        onPointerDown={(e) => e.preventDefault()}
        onClick={(e) => { const focused = document.activeElement === e.currentTarget; onRemove(); if (focused) box.current?.querySelector("input")?.focus(); }}
        className="color-tag-remove pointer-events-auto relative -ms-0.5 grid size-4 shrink-0 cursor-pointer place-items-center rounded-[4px] pointer-coarse:before:absolute pointer-coarse:before:-inset-3"
      >
        <XIcon className="size-3" />
      </button>
    </span>
  );
}
