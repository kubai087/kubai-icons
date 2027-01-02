"use client";
// The line icons' variant and stroke width, wherever a page lets visitors set them: the icon browser, the
// line icon set pages, the home page and the docs. All read and change the same shared settings, so a
// choice carries across pages.
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { LineIcon, useLineIcon } from "@/components/kit/line-icon";
import { LineVariantSample } from "@/components/kit/line-variant-sample";
import { controlsCard } from "@/components/kit/styles";
import { SizeField } from "@/components/kit/size-control";
import { StrokeWidthIcon } from "@/components/kit/ui-icons";
import { VariantSelect } from "@/components/kit/variant-select";
import { loadIcon } from "@/lib/icons";
import { LINE_STROKE, LINE_STROKES, LINE_VARIANTS } from "@/lib/line";
import { linesChanged, onLineSettings, setLineSettings, useLineSetting } from "@/lib/line-settings";
import { asset } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { StyleEngineHead, StyleEngineRow } from "./line-shape-controls";
import { LINE_COLOR } from "./prefs";
import { lineTone } from "@/lib/palette";

/** The menu of variants, with each drawn as a small camera beside its name. */
export function LineVariantSelect() {
  const tr = useTr();
  const variant = useLineSetting("variant");
  return <VariantSelect value={variant} onChange={(v) => setLineSettings({ variant: v })} label={tr("Variant", "变体")} options={LINE_VARIANTS.map((o) => ({ value: o.value, name: tr(o.en, o.zh), icon: <LineVariantSample variant={o.value} /> }))} />;
}

/** The stroke width field. */
export function LineStrokeField({ className }: { className?: string }) {
  const tr = useTr();
  const s = useLineSetting("s");
  return (
    <SizeField
      name="stroke"
      icon={StrokeWidthIcon}
      className={className}
      label={tr("Stroke width", "粗细")}
      commonLabel={tr("Common stroke widths", "常用粗细")}
      pixelsLabel={tr("Stroke width", "粗细")}
      value={s}
      min={LINE_STROKE.min}
      max={LINE_STROKE.max}
      step={LINE_STROKE.step}
      decimals
      presets={LINE_STROKES}
      onChange={(next) => setLineSettings({ s: next })}
    />
  );
}

// Whether the visitor has reached the controls, so a change is likely and the icons it redraws can load ahead.
let reached = false;
const waiting = new Set<() => void>();
const reach = () => { if (!reached) { reached = true; waiting.forEach((l) => l()); } };
const onReach = (l: () => void) => { waiting.add(l); return () => { waiting.delete(l); }; };

/**
 * The controls above a page of line icons, laid out as the icon browser's: `children`, such as the
 * style switch, then the variant, the style engine and the stroke width, and below them the engine's row when it is open.
 */
export function LineToolbar({ children }: { children?: ReactNode }) {
  const [engine, setEngine] = useState(false);
  return (
    <div onPointerEnter={reach} onFocus={reach} className={controlsCard}>
      <div className="flex flex-wrap items-center gap-2 max-sm:flex-col max-sm:items-stretch">
        {children}
        <LineVariantSelect />
        <StyleEngineHead open={engine} onOpen={setEngine} className="max-sm:order-last" />
        <LineStrokeField className="sm:ms-auto" />
      </div>
      <StyleEngineRow open={engine} />
    </div>
  );
}

/**
 * A line icon at the shared variant and stroke width. At the site's defaults (and without scripts) it
 * is a still image, and the icon's data loads when the pointer first reaches it, to play its motion.
 * With other settings it is drawn live.
 */
export function LinePreview({ name, size, src, alt = "" }: { name: string; size: number; src: string; alt?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const [over, setOver] = useState<boolean>();
  const changed = useSyncExternalStore(onLineSettings, linesChanged, () => false);
  const soon = useSyncExternalStore(onReach, () => reached, () => false);
  useEffect(() => { if (soon) loadIcon({ name, category: "", tags: [], style: "line" }).catch(() => { /* the image stays */ }); }, [soon, name]);
  const icon = useLineIcon(name, changed || over !== undefined);
  useEffect(() => {
    const trigger = box.current?.closest("[data-kubai-trigger]") ?? box.current;
    if (!trigger) return;
    const enter = () => setOver(true), leave = () => setOver(false);
    trigger.addEventListener("pointerenter", enter);
    trigger.addEventListener("pointerleave", leave);
    return () => {
      trigger.removeEventListener("pointerenter", enter);
      trigger.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <span ref={box} className="contents">
      {icon ? (
        <>
          <LineIcon name={name} size={size} color={lineTone(LINE_COLOR)} hover={over} />
          {alt && <span className="sr-only">{alt}</span>}
        </>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset(src)} alt={alt} className="dark:brightness-150 dark:saturate-75" width={size} height={size} loading="lazy" decoding="async" />
      )}
    </span>
  );
}
