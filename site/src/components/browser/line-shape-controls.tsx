"use client";
// The line icons' shape: four named shapes, three sliders between them and the line ends. Like the
// variant and stroke width, the choice is shared by every page that shows live line icons.
import { useState } from "react";
import { Segmented } from "@/components/kit/segmented";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { LINE_SHAPES, sameShape, type LineShape } from "@/lib/line";
import { setLineSettings, useLineSettings } from "@/lib/line-settings";
import { retryShapes, useEngineState, warmShapes } from "@/lib/line-shape";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const STEP = 1;

/** One value of the shape from 0 to 100: its name, a slider and a number to type. */
function Axis({ label, title, value, onChange }: { label: string; title: string; value: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = Math.round(value * 100);
  const set = (n: number) => { setDraft(null); onChange(Math.min(100, Math.max(0, Math.round(n))) / 100); };
  return (
    <div className="flex min-w-0 items-center gap-2.5" title={title}>
      <span className="shrink-0 text-caption text-muted-foreground max-sm:min-w-12">{label}</span>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[shown]} min={0} max={100} step={STEP} onValueChange={(v) => set(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      <Input
        value={draft ?? String(shown)}
        onChange={(e) => {
          const text = e.target.value.replace(/\D/g, "").slice(0, 3);
          setDraft(text);
          if (text && Number(text) <= 100) onChange(Number(text) / 100);
        }}
        onBlur={() => { if (draft) set(Number(draft)); else setDraft(null); }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); set(shown + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1)); }
        }}
        onFocus={(e) => e.target.select()}
        inputMode="numeric"
        aria-label={label}
        className="h-7 w-11 shrink-0 px-1 text-center text-caption tabular-nums pointer-coarse:h-9 pointer-coarse:w-12 pointer-coarse:text-field"
      />
    </div>
  );
}

/** A line end drawn large: the round or the flat one. */
const End = ({ cap }: { cap: "round" | "flat" }) => (
  <svg viewBox="0 0 24 16" className="h-4 w-6" fill="none" stroke="currentColor" strokeWidth={8} strokeLinecap={cap === "round" ? "round" : "butt"} aria-hidden>
    <path d={cap === "round" ? "M-6 8H14" : "M-6 8H18"} />
  </svg>
);

/** Two columns, like the size and stroke width above them: the named shapes and the corners, then the curves and the spacing. */
export function LineShapeControls({ className }: { className?: string }) {
  const tr = useTr();
  const { shape } = useLineSettings();
  const engine = useEngineState();
  const set = (next: Partial<LineShape>) => setLineSettings({ shape: { ...shape, ...next } });
  const warm = () => { warmShapes().catch(() => { /* shown below */ }); };
  const named = LINE_SHAPES.find((x) => sameShape(x.shape, shape));
  return (
    <div className={cn("grid items-center gap-x-8 gap-y-3 sm:grid-cols-2", className)} onPointerEnter={warm} onFocus={warm}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <Segmented
          fill
          value={named?.value ?? ""}
          onChange={(value) => setLineSettings({ shape: LINE_SHAPES.find((x) => x.value === value)!.shape })}
          label={tr("Shape", "外形")}
          options={LINE_SHAPES.map((x) => ({ value: x.value, label: tr(x.en, x.zh) }))}
        />
        <Segmented
          dense
          value={shape.cap}
          onChange={(cap) => set({ cap })}
          label={tr("Line ends", "线头")}
          options={[
            { value: "round", title: tr("Round ends", "圆头"), label: <><End cap="round" /><span className="sr-only">{tr("Round ends", "圆头")}</span></> },
            { value: "flat", title: tr("Flat ends", "平头"), label: <><End cap="flat" /><span className="sr-only">{tr("Flat ends", "平头")}</span></> },
          ]}
        />
        {engine === "failed" && (
          <p role="status" className="text-caption text-muted-foreground">
            {tr("Shapes could not be loaded.", "外形加载失败")} <button type="button" onClick={retryShapes} className="text-foreground underline underline-offset-4">{tr("Try again", "重试")}</button>
          </p>
        )}
      </div>
      <Axis label={tr("Corners", "圆角")} title={tr("How round the corners are", "拐角的圆润程度")} value={shape.corner} onChange={(corner) => set({ corner })} />
      <Axis label={tr("Curves", "曲线")} title={tr("How smoothly corners run into the lines", "拐角与直线衔接的平滑程度")} value={shape.smooth} onChange={(smooth) => set({ smooth })} />
      <Axis label={tr("Spacing", "间距")} title={tr("The clear space between parts", "部件之间的留白")} value={shape.space} onChange={(space) => set({ space })} />
    </div>
  );
}
