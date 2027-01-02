"use client";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Glide } from "@/components/kit/glide";
import { NumberInput } from "@/components/kit/number-input";
import { ChevronDownIcon } from "@/components/kit/ui-icons";
import { cn } from "@/lib/utils";

type SizeProps = {
  value: number;
  onChange: (size: number) => void;
  min: number;
  max: number;
  step?: number;
  decimals?: boolean;
  presets: number[];
  label: string;
  commonLabel: string;
  pixelsLabel: string;
};

/** The button's panel. */
function SizePanel({ value, onChange, min, max, step = 1, decimals, presets, label, commonLabel, pixelsLabel }: SizeProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div role="group" aria-label={commonLabel} className="relative isolate flex w-32 shrink-0 justify-between pointer-coarse:w-auto">
        <Glide selector="[aria-pressed=true]" className="rounded-control bg-muted" />
        {presets.map((size) => {
          const on = size === value;
          return (
            <button
              key={size}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(size)}
              className={cn(
                "h-7 min-w-7 rounded-control px-1 text-caption tabular-nums transition-colors pointer-coarse:h-9 pointer-coarse:min-w-9",
                on ? "bg-muted text-foreground in-[[data-glide]]:bg-transparent" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {size}
            </button>
          );
        })}
      </div>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      <NumberInput value={value} onChange={onChange} min={min} max={max} step={step} decimals={decimals} label={pixelsLabel} />
    </div>
  );
}

/**
 * A size as a button with its icon and value: the icon size in pixels, and the line style's stroke width. Its panel
 * has the common presets, a slider and the number to type, which all snap to `step`; `decimals` allows typing a
 * decimal point (stroke widths such as 2.25). The icon keeps the button equally narrow in every language, with the
 * name in its hint. `name`: what first-look.ts knows it by.
 */
export function SizeField({ icon: Icon, name, className, ...props }: SizeProps & { icon: React.ComponentType<{ className?: string }>; name?: string; className?: string }) {
  const { value, label } = props;
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${label}: ${value}`}
        data-tip={label}
        render={<Button variant="ghost" className={cn("gap-0 border-input-edge bg-input-fill ps-2.5 pe-2 font-normal shadow-(--control-field-shadow) pointer-coarse:h-10", className)} />}
      >
        <Icon className="size-4 text-muted-foreground" />
        <span data-number={name} className="relative ms-auto min-w-10 pe-1.5 text-end tabular-nums"><span>{value}</span></span>
        <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-88 max-w-[calc(100vw-2rem)] p-3">
        <SizePanel {...props} />
      </PopoverContent>
    </Popover>
  );
}
