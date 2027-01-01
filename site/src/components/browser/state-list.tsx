"use client";
// The line icons with two states, by the kind of change.
import { useState, type ComponentProps } from "react";
import type { KubaiIconComponent } from "kubai-icons-react";
import * as toggles from "kubai-icons-react/line/toggles";
import { MaximizeIcon } from "@/components/kit/ui-icons";
import { heading, tile as tileStyle } from "@/components/kit/styles";
import { TileName } from "@/components/kit/tile-name";
import { pascal, type IconMeta, type LineToggle } from "@/lib/icons";
import { useLineSettings } from "@/lib/line-settings";
import { iconLabel } from "@/lib/seo";
import { swapsName } from "@/lib/toggle-code";
import { useLineInk } from "@/lib/use-dark";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { PanelDialog } from "./icon-dialog";
import { useLocalName } from "./icon-tile";
import { MIXED, mixedColor } from "./prefs";
import { StateDetail, type StateActions, type StateIcon } from "./state-detail";

const COMPONENTS = toggles as Record<string, KubaiIconComponent>;

// (the tile keeps its size while it is pressed: shrinking it would shrink the icon in the middle of its own change)
/** The icon changes its state on a click; the tile around it, and the mark in its corner, open the details. */
function StateTile({ toggle: { kind }, Icon, off, on, size, color, opened, onOpen }: StateIcon & { size: number; color: string; opened: boolean; onOpen: () => void }) {
  const tr = useTr(), { variant, s } = useLineSettings();
  // (a feature is on until it is switched off)
  const [active, setActive] = useState(kind === "switch");
  // A control that turns into its opposite is named after what it does now; the others keep one name and report being pressed.
  const swaps = swapsName(kind), done = kind === "done", name = swaps && !active ? off : on;
  const details = tr("Open usage and code in a dialog", "打开弹窗，查看用法和代码");
  return (
    <div className="group/tile group/named relative isolate">
      <button type="button" onClick={onOpen} aria-haspopup="dialog" data-tip={name} className={cn(tileStyle({ interactive: false, active: opened, named: true }), "aspect-square w-full group-hover/tile:bg-surface-hover [&>[data-name]]:z-10")}>
        <TileName shown={opened}>{name}</TileName>
      </button>
      <button
        type="button"
        onClick={done ? undefined : () => setActive((v) => !v)}
        aria-label={name}
        aria-pressed={swaps ? undefined : active}
        className="absolute inset-0 m-auto grid cursor-pointer place-items-center rounded-control"
        style={{ width: size + 20, height: size + 20 }}
      >
        <Icon size={size} strokeWidth={s} variant={variant} color={color} trigger="parent" active={active} onActiveChange={done ? setActive : undefined} />
      </button>
      {/* The tile itself is the keyboard's way in, so this stays out of the tab order. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={onOpen}
        data-tip={details}
        className="absolute top-1 end-1 grid size-6 place-items-center rounded-control text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover/tile:opacity-100 pointer-coarse:opacity-100"
      >
        <MaximizeIcon className="size-3.5" />
      </button>
    </div>
  );
}

type Source = { toggle: LineToggle; icons: StateIcon["icons"]; color: string };

/** A toggle with its names in the page's language, which load after the page, and the color it is drawn in. */
function useStateIcon({ toggle, icons, color }: Source): StateIcon & { color: string } {
  const lineInk = useLineInk(), component = `${pascal(toggle.name)}Toggle`;
  const off = useLocalName(icons[0]) ?? iconLabel(toggle.off), on = useLocalName(icons[1]) ?? iconLabel(toggle.on);
  return { toggle, component, Icon: COMPONENTS[component], off, on, icons, color: color === MIXED ? lineInk(mixedColor(toggle.on)) : color };
}

function NamedTile({ toggle, icons, color, ...rest }: Source & { size: number; opened: boolean; onOpen: () => void }) {
  return <StateTile {...useStateIcon({ toggle, icons, color })} {...rest} />;
}

function NamedDetail({ toggle, icons, color, ...rest }: Source & StateActions & Pick<ComponentProps<typeof StateDetail>, "kindLabel" | "title" | "description">) {
  return <StateDetail {...useStateIcon({ toggle, icons, color })} {...rest} />;
}

/** `toggles`: those the search finds; `icons`: every line icon; `shown`: the icons on show, which a drawing can narrow further, by the one each toggle shows while on. */
export function StateList({ toggles: all, icons, shown, tile, size, color, ...actions }: { toggles: LineToggle[]; icons: IconMeta[]; shown: IconMeta[]; tile: number; size: number; color: string } & StateActions) {
  const tr = useTr();
  // The last icon stays in the dialog while it closes.
  const [open, setOpen] = useState(false), [chosen, setChosen] = useState<LineToggle | null>(null);
  const byName = new Map(icons.map((i) => [i.name, i])), listed = new Set(shown.map((i) => i.name));
  const iconsOf = (t: LineToggle): StateIcon["icons"] => [byName.get(t.off)!, byName.get(t.on)!];
  const kinds = [
    { kind: "mark", label: tr("Marks", "标记") },
    { kind: "select", label: tr("Selected in navigation", "导航选中") },
    { kind: "switch", label: tr("On and off", "开关") },
    { kind: "open", label: tr("Open and closed", "开合") },
    { kind: "mode", label: tr("Opposite actions", "互换") },
    { kind: "add", label: tr("Add and added", "添加") },
    { kind: "done", label: tr("Action completed", "完成反馈") },
  ];
  return (
    <div className="space-y-6">
      {kinds.map(({ kind, label }) => {
        const own = all.filter((t) => t.kind === kind && listed.has(t.on));
        return own.length > 0 && (
          <section key={kind} className="space-y-3">
            <h2 className={heading}>{label} <span className="font-normal text-muted-foreground tabular-nums">{own.length}</span></h2>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${tile}px, (100% - 31px) / 4), 1fr))` }}>
              {own.map((t) => <NamedTile key={t.name} toggle={t} icons={iconsOf(t)} size={size} color={color} opened={open && chosen === t} onOpen={() => { setChosen(t); setOpen(true); }} />)}
            </div>
          </section>
        );
      })}
      <PanelDialog open={open} onClose={() => setOpen(false)}>
        {(parts) => chosen && <NamedDetail key={chosen.name} toggle={chosen} icons={iconsOf(chosen)} color={color} kindLabel={kinds.find((k) => k.kind === chosen.kind)!.label} {...actions} {...parts} />}
      </PanelDialog>
    </div>
  );
}
