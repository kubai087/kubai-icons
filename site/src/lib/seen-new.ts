// Which new icons the visitor has already opened, and which sets of them the New category
// showed, and which new features of the page they have tried, so the "New" marks go once they
// have been seen. Opening the New category retires them all. Kept in this browser only.
import { useSyncExternalStore } from "react";

const KEY = "kubai-seen-new";
/** `sets`: the sets shown lately, one or more per icon style; `category`: the last of them. */
type Seen = { category: string; sets?: string[]; icons: string[]; features?: string[] };
/** Enough for every style's current set. */
const KEEP_SETS = 6;
const sawSet = (seen: Seen, set: string) => seen.category === set || Boolean(seen.sets?.includes(set));
const EMPTY: Seen = { category: "", icons: [] };

let cache: Seen | null = null;
const listeners = new Set<() => void>();

function read(): Seen {
  if (cache) return cache;
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "null");
    cache = value && typeof value.category === "string" && Array.isArray(value.icons) ? value : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Seen) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* the marks still go for this visit */ }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab may mark something seen.
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; listener(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

/** Retires every mark at once: those of these new icons, of the New category's set in each style, and of these features. */
export function markAllSeen({ icons, sets, features }: { icons: string[]; sets: string[]; features: string[] }) {
  const seen = read(), had = seen.features ?? [];
  if (icons.every((name) => seen.icons.includes(name)) && sets.every((set) => sawSet(seen, set)) && features.every((name) => had.includes(name))) return;
  const join = (old: string[], more: string[]) => [...new Set([...old, ...more])];
  write({ category: sets.at(-1) ?? seen.category, sets: join(seen.sets ?? [seen.category], sets).filter(Boolean).slice(-KEEP_SETS), icons: join(seen.icons, icons), features: join(had, features) });
}

/** True once the visitor has opened this icon. */
export const useIconSeen = (name: string) => useSyncExternalStore(subscribe, () => read().icons.includes(name), () => false);

export function markIconSeen(name: string) {
  const seen = read();
  if (!seen.icons.includes(name)) write({ ...seen, icons: [...seen.icons, name] });
}

/**
 * True once the visitor has opened the New category while it held this set of icons, given
 * as their names joined. A later release brings a new set, and the mark back with it.
 */
export const useNewSetSeen = (set: string) => useSyncExternalStore(subscribe, () => sawSet(read(), set), () => false);

/** True once the visitor has used this feature, and until the browser's record is read, so its mark never flashes. */
export const useFeatureSeen = (name: string) => useSyncExternalStore(subscribe, () => Boolean(read().features?.includes(name)), () => true);

export function markFeatureSeen(name: string) {
  const seen = read();
  if (!seen.features?.includes(name)) write({ ...seen, features: [...(seen.features ?? []), name] });
}
