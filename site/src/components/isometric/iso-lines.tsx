"use client";
import { NumberInput } from "@/components/kit/number-input";
import { UndoIcon } from "@/components/kit/ui-icons";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { IsoLine } from "@/lib/isometric";
import { LINES, SATURATION, type IsoLines } from "@/lib/isometric-prefs";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const DRAWN = 100;

/** The name of a setting. Where two stand side by side, the second keeps clear of the first. */
const name = "shrink-0 text-caption text-muted-foreground @lg:[:nth-child(even)>&]:ms-3.5 @4xl:[:nth-child(even)>&]:ms-0";

/** One setting, in percent of what is drawn. `reset`: what the way back is called. Once it is changed, its field holds the way back in the room beside the number. */
function Amount({ label, reset, value, range, onChange }: { label: string; reset: string; value: number; range: typeof LINES; onChange: (v: number) => void }) {
  return (
    <div className="contents @4xl:flex @4xl:min-w-0 @4xl:flex-1 @4xl:items-center @4xl:gap-2.5">
      <span className={name}>{label}</span>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[value]} {...range} onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      <div className="relative shrink-0">
        <NumberInput label={`${label} (%)`} value={value} {...range} onChange={onChange} className="w-18 pointer-coarse:w-20" />
        {value !== DRAWN && <button type="button" onClick={() => onChange(DRAWN)} aria-label={`${reset}: ${label}`} data-tip={reset} className="absolute inset-y-0 end-0 grid w-6 place-items-center rounded-control text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><UndoIcon className="size-3.5" /></button>}
      </div>
    </div>
  );
}

/** How strong the colours of a style are, how heavy its lines, and whether it has its shadow. They stand one below another, in two columns or in one row, as the room allows. `kinds`: the lines it has. `shadow`: left out where a style has none. */
export function IsoFineControls({ saturation = DRAWN, onSaturation, lines = {}, kinds, onChange, shadow, onShadow, className }: { saturation?: number; onSaturation: (v: number) => void; lines?: IsoLines; kinds: IsoLine[]; onChange: (lines: IsoLines) => void; shadow?: boolean; onShadow: (on: boolean) => void; className?: string }) {
  const tr = useTr();
  const labels: Record<IsoLine, string> = { inner: tr("Inner lines", "内描边"), edge: tr("Highlights", "高光"), outer: tr("Outline", "外描边") };
  // A weight that is back to what is drawn is not kept.
  const set = (kind: IsoLine, v: number) => { const { [kind]: _, ...rest } = lines; onChange(v === DRAWN ? rest : { ...rest, [kind]: v }); };
  return (
    <div className={cn("@container", className)}>
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5 gap-y-3 @lg:grid-cols-[auto_1fr_auto_auto_1fr_auto] @4xl:flex @4xl:gap-x-6">
      <Amount label={tr("Saturation", "纯度")} reset={tr("Reset saturation", "恢复默认纯度")} value={saturation} range={SATURATION} onChange={onSaturation} />
      {kinds.map((k) => <Amount key={k} label={labels[k]} reset={tr("Reset line weights", "恢复默认粗细")} range={LINES} value={lines[k] ?? DRAWN} onChange={(v) => set(k, v)} />)}
      {shadow !== undefined && (
        <label className="contents @4xl:flex @4xl:shrink-0 @4xl:items-center @4xl:gap-2.5">
          <span className={name}>{tr("Shadow", "投影")}</span>
          <Switch checked={shadow} onCheckedChange={onShadow} className="col-span-2 justify-self-end" />
        </label>
      )}
    </div>
    </div>
  );
}
