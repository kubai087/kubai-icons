"use client";
// Icons with two states, one row per kind of change; a press turns an icon over.
import { useState } from "react";
import type { KubaiIconComponent } from "kubai-icons-react";
import { AddShoppingCartToggle, AddUserToggle, BellToggle, BookmarkToggle, CopyToggle, DownloadToggle, FolderToggle, HeartToggle, HomeTabToggle, LockToggle, MenuToggle, MicToggle, OrientationToggle, PlayToggle, SettingsTabToggle } from "kubai-icons-react/line/toggles";

const ICONS = { heart: HeartToggle, bookmark: BookmarkToggle, home: HomeTabToggle, settings: SettingsTabToggle, mic: MicToggle, bell: BellToggle, lock: LockToggle, folder: FolderToggle, play: PlayToggle, menu: MenuToggle, orientation: OrientationToggle, user: AddUserToggle, cart: AddShoppingCartToggle, copy: CopyToggle, download: DownloadToggle } satisfies Record<string, KubaiIconComponent>;
export type StateRow = { kind: string; icons: { icon: keyof typeof ICONS; name: string; on?: string }[] };

/** `on` renames a button that turns into its opposite; the others keep their name and report being pressed. */
function StateButton({ icon, name, on }: StateRow["icons"][number]) {
  // (a feature is on until it is switched off)
  const [active, setActive] = useState(icon === "mic" || icon === "bell");
  const Icon = ICONS[icon], done = icon === "copy" || icon === "download";
  return (
    <button type="button" onClick={done ? undefined : () => setActive((v) => !v)} aria-label={active && on ? on : name} aria-pressed={on ? undefined : active} className="grid size-11 cursor-pointer place-items-center rounded-control text-foreground transition-colors hover:bg-muted">
      <Icon size={24} trigger="parent" active={active} onActiveChange={done ? setActive : undefined} />
    </button>
  );
}

export function StateDemo({ rows }: { rows: StateRow[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {rows.map((row) => (
        <div key={row.kind} className="space-y-2 rounded-lg border p-3 text-center">
          <div className="flex justify-center">{row.icons.map((i) => <StateButton key={i.icon} {...i} />)}</div>
          <p className="text-caption text-muted-foreground">{row.kind}</p>
        </div>
      ))}
    </div>
  );
}
