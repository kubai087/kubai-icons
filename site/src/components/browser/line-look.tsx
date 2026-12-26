"use client";
// The line icons' variant and stroke width, wherever a page lets visitors set them: the icon browser, the
// line icon set pages, the home page and the docs. All read and change the same shared settings, so a
// choice carries across pages.
import type { ReactNode } from "react";
import { LineIcon, useLineIcon } from "@/components/kit/line-icon";
import { LineVariantSample } from "@/components/kit/line-variant-sample";
import { Segmented } from "@/components/kit/segmented";
import { SizeField } from "@/components/kit/size-control";
import { StrokeWidthIcon } from "@/components/kit/ui-icons";
import { LINE_STROKE, LINE_STROKES, LINE_VARIANTS } from "@/lib/line";
import { setLineSettings, useLineSetting } from "@/lib/line-settings";
import { asset } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { useLineInk } from "@/lib/use-dark";
import { LineShapeControls } from "./line-shape-controls";
import { LINE_COLOR } from "./prefs";

/** The variant switch, with each variant drawn as a small camera; their names show on hover. */
export function LineVariantSwitch() {
  const tr = useTr();
  const variant = useLineSetting("variant");
  return (
    <Segmented
      fill
      dense
      value={variant}
      onChange={(v) => setLineSettings({ variant: v })}
      label={tr("Variant", "变体")}
      options={LINE_VARIANTS.map((o) => ({ value: o.value, title: tr(o.en, o.zh), label: <span className="pointer-events-none"><LineVariantSample variant={o.value} /><span className="sr-only">{tr(o.en, o.zh)}</span></span> }))}
    />
  );
}

/** The stroke width field. */
export function LineStrokeField({ className }: { className?: string }) {
  const tr = useTr();
  const s = useLineSetting("s");
  return (
    <SizeField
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

/**
 * The panel of controls above a page of line icons, laid out as the icon browser's: `children`, such as the
 * style switch, then the variant and the stroke width, and the style engine in a row of its own.
 */
export function LineToolbar({ children }: { children?: ReactNode }) {
  return (
    <div className="rounded-card border p-3 lg:rounded-panel lg:p-4">
      <div className="flex flex-wrap items-center gap-3 max-sm:flex-col max-sm:items-stretch">
        {children}
        <LineVariantSwitch />
        <LineStrokeField className="sm:ms-auto" />
      </div>
      <LineShapeControls className="mt-3 border-t pt-3" />
    </div>
  );
}

/**
 * A line icon drawn live at the shared variant and stroke width. Until the line icons have loaded
 * (and without scripts) it shows the still image at the site's defaults.
 */
export function LinePreview({ name, size, src, alt = "" }: { name: string; size: number; src: string; alt?: string }) {
  const icon = useLineIcon(name), lineInk = useLineInk();
  // eslint-disable-next-line @next/next/no-img-element
  if (!icon) return <img src={asset(src)} alt={alt} className="dark:brightness-150 dark:saturate-75" width={size} height={size} loading="lazy" decoding="async" />;
  return (
    <>
      <LineIcon name={name} size={size} color={lineInk(LINE_COLOR)} />
      {alt && <span className="sr-only">{alt}</span>}
    </>
  );
}
