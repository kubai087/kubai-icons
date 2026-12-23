"use client";
// The line icons' shape: one slider from round to sharp with four named shapes on it, its values one by
// one for those who want them, and the command that puts the shape into a project. Like the variant
// and stroke width, the choice is shared by every page that shows live line icons.
import { useEffect, useState } from "react";
import { CodeBlock } from "@/components/code-block";
import { Segmented } from "@/components/kit/segmented";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { isRound, LINE_SHAPES, pointOf, sameShape, shapeAt, shapeCommand, type LineShape } from "@/lib/line";
import { setLineSettings, useLineSettings } from "@/lib/line-settings";
import { retryShapes, useEngineState, warmShapes } from "@/lib/line-shape";
import { loadIndex } from "@/lib/icons";
import { track } from "@/lib/analytics";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const STEP = 1;

/** One value of the shape from 0 to 100: its name, a slider and a number to type. With no value the slider rests at `rest`. */
function Axis({ label, title, value, rest = 0, onChange }: { label: string; title: string; value: number | null; rest?: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = Math.round((value ?? rest) * 100);
  const set = (n: number) => { setDraft(null); onChange(Math.min(100, Math.max(0, Math.round(n))) / 100); };
  return (
    <div className="flex min-w-0 items-center gap-2.5" title={title}>
      <span className="shrink-0 text-caption text-muted-foreground max-sm:min-w-12">{label}</span>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[shown]} min={0} max={100} step={STEP} onValueChange={(v) => set(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      <Input
        value={draft ?? (value === null ? "–" : String(shown))}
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

/** The command came with this version of the packages; the site can be ahead of npm by a release. */
const COMMAND_SINCE = [0, 32];
function useCommandOut() {
  const [out, setOut] = useState(true);
  useEffect(() => {
    let live = true;
    loadIndex().then(({ version }) => {
      const [major, minor] = version.split(".").map(Number);
      if (live) setOut(major > COMMAND_SINCE[0] || (major === COMMAND_SINCE[0] && minor >= COMMAND_SINCE[1]));
    }).catch(() => { /* the command is shown without the note */ });
    return () => { live = false; };
  }, []);
  return out;
}

/** The command that puts the shape chosen here into a project that already uses the line icons. */
export function ShapeCommand({ via }: { via: string }) {
  const tr = useTr();
  const { shape } = useLineSettings();
  const out = useCommandOut();
  const code = shapeCommand(shape);
  return (
    <>
      <CodeBlock code={code} onCopy={() => track("shape_copy", { via, shape: code.split(" style ")[1] })} />
      {!out && <p className="text-caption text-foreground">{tr("This command comes with the next release and can’t be run yet.", "这条命令将在下个版本发布，暂时还不能运行")}</p>}
    </>
  );
}

function UseInProject() {
  const tr = useTr();
  const { shape } = useLineSettings();
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>{tr("Use in a project", "用到项目")}</PopoverTrigger>
      <PopoverContent align="start" className="w-96 max-w-[calc(100vw-2rem)] gap-3 p-4">
        <PopoverTitle>{tr("Use this style in a project", "把当前风格用到项目里")}</PopoverTitle>
        <PopoverDescription>
          {isRound(shape)
            ? tr("This is the default style. In a project that uses another, this command puts the default back.", "当前是默认风格。如果项目用了其他风格，运行这条命令可以恢复默认")
            : tr("Run this in a project that already uses the line icons. Your components and their props stay as they are.", "在已经使用线性图标的项目里运行，组件写法和属性都不用改")}
        </PopoverDescription>
        <ShapeCommand via="controls" />
        <p className="text-caption text-muted-foreground">
          {tr("For React, Vue, Svelte, Solid and plain JavaScript. Run it again after you import more line icons.", "支持 React、Vue、Svelte、Solid 和原生 JavaScript。之后导入了新的线性图标，再运行一次即可")}
        </p>
      </PopoverContent>
    </Popover>
  );
}

/**
 * One slider from round to sharp, with the named shapes as points on it. Its parts (corners, curves, spacing,
 * line ends) can be set one by one in a row that opens below.
 */
export function LineShapeControls({ className }: { className?: string }) {
  const tr = useTr();
  const { shape } = useLineSettings();
  const engine = useEngineState();
  const [apart, setApart] = useState(false);
  const set = (next: Partial<LineShape>) => setLineSettings({ shape: { ...shape, ...next } });
  const warm = () => { warmShapes().catch(() => { /* shown below */ }); };
  const named = LINE_SHAPES.find((x) => sameShape(x.shape, shape));
  const at = pointOf(shape);
  return (
    <div className={className} onPointerEnter={warm} onFocus={warm}>
      {/* Below xl half the width is too little for the buttons in one line, so they take what they need. */}
      <div className="grid items-center gap-x-8 gap-y-3 sm:grid-cols-[auto_minmax(10rem,1fr)] xl:grid-cols-2">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            fill
            value={named?.value ?? ""}
            onChange={(value) => setLineSettings({ shape: LINE_SHAPES.find((x) => x.value === value)!.shape })}
            label={tr("Style", "风格")}
            options={LINE_SHAPES.map((x) => ({ value: x.value, label: tr(x.en, x.zh) }))}
          />
          <Button variant="outline" size="sm" aria-expanded={apart} onClick={() => setApart((v) => !v)}>
            {tr("Adjust separately", "分开设置")}
            <ChevronRightIcon aria-hidden className={cn("size-4 transition-transform duration-200 motion-reduce:transition-none", apart ? "rotate-90" : "rtl:rotate-180")} />
          </Button>
          <UseInProject />
          {engine === "failed" && (
            <p role="status" className="text-caption text-muted-foreground">
              {tr("Shapes could not be loaded.", "外形加载失败")} <button type="button" onClick={retryShapes} className="text-foreground underline underline-offset-4">{tr("Try again", "重试")}</button>
            </p>
          )}
        </div>
        <Axis label={tr("Style", "风格")} title={tr("From round to sharp: corners, curves, spacing and line ends change together", "从圆润到锐利，圆角、曲线、间距和线头一起变化")} value={at === null ? null : at / 100} rest={1 - shape.corner} onChange={(v) => setLineSettings({ shape: shapeAt(Math.round(v * 100)) })} />
      </div>
      {/* The row opens by its height, so the icons below slide instead of jumping. */}
      <div aria-hidden={!apart} inert={!apart} className={cn("grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none", apart ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="min-h-0 overflow-hidden">
          <div className="grid items-center gap-x-8 gap-y-3 pt-3 sm:grid-cols-2">
            <Axis label={tr("Corners", "圆角")} title={tr("How round the corners are", "拐角的圆润程度")} value={shape.corner} onChange={(corner) => set({ corner })} />
            <Axis label={tr("Curves", "曲线")} title={tr("How smoothly corners run into the lines", "拐角与直线衔接的平滑程度")} value={shape.smooth} onChange={(smooth) => set({ smooth })} />
            <Axis label={tr("Spacing", "间距")} title={tr("The clear space between parts", "部件之间的留白")} value={shape.space} onChange={(space) => set({ space })} />
            <div className="flex items-center gap-2.5">
              <span className="shrink-0 text-caption text-muted-foreground max-sm:min-w-12">{tr("Line ends", "线头")}</span>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
