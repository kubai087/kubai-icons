"use client";
import type { ReactNode } from "react";
import { Play } from "kubai-icons-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDownIcon } from "@/components/kit/ui-icons";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** A menu of a style's variants: the button shows the chosen one, and each has its picture and its name.
 *  The button is as wide as the longest name needs, so a choice moves nothing beside it. On phones it takes the full row. */
export function VariantSelect<V extends string>({ value, options, onChange, label }: {
  value: V;
  options: { value: V; name: string; icon: ReactNode }[];
  onChange: (v: V) => void;
  label: string;
}) {
  const chosen = options.find((o) => o.value === value) ?? options[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${chosen.name}`}
        render={<Button variant="ghost" className="gap-2 border-input-edge bg-input-fill ps-2.5 pe-2 font-normal shadow-(--control-field-shadow) max-sm:w-full pointer-coarse:h-10" />}
      >
        <span className="pointer-events-none grid shrink-0">
          {options.map((o) => <span key={o.value} data-option={o.value} aria-hidden className={cn("[grid-area:1/1]", o !== chosen && "invisible")}>{o.icon}</span>)}
        </span>
        <span className="grid text-start max-sm:flex-1">
          {options.map((o) => <span key={o.value} data-option={o.value} aria-hidden={o !== chosen} className={cn("[grid-area:1/1]", o !== chosen && "invisible")}>{o.name}</span>)}
        </span>
        <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-auto min-w-(--anchor-width)">
        <DropdownMenuRadioGroup aria-label={label} value={value} onValueChange={(v) => onChange(v as V)}>
          {options.map((o) => (
            <DropdownMenuRadioItem key={o.value} value={o.value} closeOnClick className="gap-2 whitespace-nowrap pointer-coarse:py-2">
              <span className="pointer-events-none shrink-0">{o.icon}</span>{o.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const TONES = [{ value: "color", en: "Color", zh: "彩色" }, { value: "soft", en: "Soft", zh: "柔和" }] as const;

/** The variants of the layered style, each drawn on an icon with a mark on its body: white in one, deep in the other. */
export function LayeredVariantSelect({ value, onChange }: { value: "color" | "soft"; onChange: (v: "color" | "soft") => void }) {
  const tr = useTr();
  return <VariantSelect value={value} onChange={onChange} label={tr("Variant", "样式")} options={TONES.map((o) => ({ value: o.value, name: tr(o.en, o.zh), icon: <Play size={18} color="#5393FF" variant={o.value} /> }))} />;
}
