"use client";
import { NumberInput } from "@/components/kit/number-input";
import { UndoIcon } from "@/components/kit/ui-icons";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { IsoLine } from "@/lib/isometric";
import { LINES, type IsoLines } from "@/lib/isometric-prefs";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const DRAWN = 100;

/** One weight, in percent of what is drawn. Once it is changed, its field holds the way back in the room beside the number. */
function Weight({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const tr = useTr(), reset = tr("Reset line weights", "恢复默认粗细");
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5 max-sm:contents">
      <span className="shrink-0 text-caption text-muted-foreground">{label}</span>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[value]} {...LINES} onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      <div className="relative shrink-0">
        <NumberInput label={`${label} (%)`} value={value} {...LINES} onChange={onChange} className="w-18 pointer-coarse:w-20" />
        {value !== DRAWN && <button type="button" onClick={() => onChange(DRAWN)} aria-label={`${reset}: ${label}`} data-tip={reset} className="absolute inset-y-0 end-0 grid w-6 place-items-center rounded-control text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><UndoIcon className="size-3.5" /></button>}
      </div>
    </div>
  );
}

/** How heavy the lines of a style are, and whether it has its shadow. `kinds`: the lines it has. `shadow`: left out where a style has none. */
export function IsoLineControls({ lines = {}, kinds, onChange, shadow, onShadow, className }: { lines?: IsoLines; kinds: IsoLine[]; onChange: (lines: IsoLines) => void; shadow?: boolean; onShadow: (on: boolean) => void; className?: string }) {
  const tr = useTr();
  const labels: Record<IsoLine, string> = { inner: tr("Inner lines", "内描边"), edge: tr("Highlights", "高光"), outer: tr("Outline", "外描边") };
  // A weight that is back to what is drawn is not kept.
  const set = (kind: IsoLine, v: number) => { const { [kind]: _, ...rest } = lines; onChange(v === DRAWN ? rest : { ...rest, [kind]: v }); };
  return (
    <div className={cn("flex items-center gap-x-6 gap-y-3 max-sm:grid max-sm:grid-cols-[auto_1fr_auto] max-sm:gap-x-2.5", className)}>
      {kinds.map((k) => <Weight key={k} label={labels[k]} value={lines[k] ?? DRAWN} onChange={(v) => set(k, v)} />)}
      {shadow !== undefined && (
        <label className="flex shrink-0 items-center gap-2.5 text-caption text-muted-foreground max-sm:contents">
          {tr("Shadow", "投影")}
          <Switch checked={shadow} onCheckedChange={onShadow} className="max-sm:col-span-2 max-sm:justify-self-end" />
        </label>
      )}
    </div>
  );
}
