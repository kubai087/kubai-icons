// The isometric icons in the browser. Each style is a pre-bundled module (tools/isometric.mjs) that
// draws an icon as SVG at a size and in a colour. The grid shows pictures of them: a style as it is drawn by default
// comes from sheets made with the site, and what a visitor changes is drawn by a worker. An icon is put on the page as
// live SVG only while it moves.
import type { IconMeta } from "./icons";
import { asset, SITE_URL } from "./site";

export type IsoStyle = "draft" | "accent" | "soft" | "facet" | "sticker";
/** An icon as the page lists it: `label` is its name in the page's language. `own`: its words are in its tags, not those of a library icon of the same name. */
export type IsoIcon = IconMeta & { label: string; own?: boolean };
/** A style's module, the modules it needs, its own main colour, the lines whose weight can be set, and its icons as sheets, the first two those of the first screen, `night` the sheets for dark pages. */
export type IsoModule = { id: IsoStyle; color: string; lines: IsoLine[]; file: string; needs: string[]; sheets: string[]; night?: string[] };
/** The lines within an icon, its bright edges (accent, soft) and its outline (draft, sticker). */
export type IsoLine = "inner" | "edge" | "outer";
export const ISO_LINES: IsoLine[] = ["inner", "edge", "outer"];
/** `inner`, `edge`, `outer`: how heavy those lines are, 1 as drawn. `primary`: the main colour, if not the style's own. `dark`: for a dark page (soft). `shadow`: on the ground (accent). `saturation`: how strong the colours are, 1 as drawn and 0 none. */
export type IsoOptions = { id: string; size: number; primary?: string; saturation?: number; dark?: boolean; shadow?: boolean } & Partial<Record<IsoLine, number>>;
export type IsoMotion = { hover: (on: boolean) => void };
/** `embed`: the icon with its hover motion inside, as one piece of SVG. */
export type IsoLook = { render: (name: string, o: IsoOptions) => string; embed: (name: string, o: IsoOptions) => string; show: (box: HTMLElement, name: string, o: IsoOptions) => IsoMotion };

export const ISO_STYLES = [
  { value: "draft", en: "Draft", zh: "线稿" },
  { value: "accent", en: "Accent", zh: "点缀" },
  { value: "soft", en: "Soft", zh: "柔光" },
  { value: "facet", en: "Facet", zh: "棱面" },
  { value: "sticker", en: "Sticker", zh: "贴纸" },
] as const satisfies readonly { value: IsoStyle; en: string; zh: string }[];
export const isIsoStyle = (v: unknown): v is IsoStyle => ISO_STYLES.some((s) => s.value === v);

/** The sheets of a style: how many icons the first two hold, how many the others, how many to a row, and how wide each is (tools/isometric.mjs). */
const SHEETS = { first: [16, 24], more: 48, cols: 8, cell: 192 };
/** How many icons the sheets of the first screen hold. */
export const FIRST = SHEETS.first[0] + SHEETS.first[1];
/** Where the icon at a place in the list stands: on which sheet, and the CSS that shows it. */
export function sheetAt(place: number, total: number) {
  const [a] = SHEETS.first, n = place < a ? 0 : place < FIRST ? 1 : 2 + Math.floor((place - FIRST) / SHEETS.more);
  const from = n === 0 ? 0 : n === 1 ? a : FIRST + (n - 2) * SHEETS.more, count = Math.min(SHEETS.first[n] ?? SHEETS.more, total - from), rows = Math.ceil(count / SHEETS.cols), at = place - from;
  return { n, count, style: { backgroundPosition: `${(at % SHEETS.cols) / (SHEETS.cols - 1) * 100}% ${Math.floor(at / SHEETS.cols) / Math.max(1, rows - 1) * 100}%`, backgroundSize: `${SHEETS.cols * 100}% ${rows * 100}%` } };
}
/** The largest size a sheet is sharp enough for, on a screen with that many pixels to one. Beyond two they are hard to see. */
export const sheetSize = (ratio: number) => Math.round(SHEETS.cell * 1.1 / Math.min(2, ratio));
/** Whether the computer and its connection have room for work that may not be needed. */
export const roomy = () => {
  const { hardwareConcurrency: cores = 2, deviceMemory: memory = 8, connection: net } = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  return cores > 4 && memory > 4 && !net?.saveData && (net?.effectiveType ?? "4g") === "4g";
};
/** The window a second picture is for, which a phone is too small to show. */
export const WIDE = "(min-width: 40rem)";

/** The address of a style's file. Its name changes with its content. */
export const isoFile = (file: string) => asset(`/data/isometric/${file}`);

/** The address of an icon as an image: see functions/api/isometric. */
export function isoAddress(style: IsoStyle, name: string, { size, primary, saturation = 1, dark, shadow = true, ...lines }: Omit<IsoOptions, "id">): string {
  const query = new URLSearchParams({ size: String(size), ...(primary && { color: primary.replace("#", "") }), ...(saturation !== 1 && { saturation: String(Math.round(saturation * 100)) }), ...Object.fromEntries(ISO_LINES.flatMap((k) => ((lines[k] ?? 1) === 1 ? [] : [[k, String(Math.round(lines[k]! * 100))]]))), ...(dark && { dark: "1" }), ...(!shadow && { shadow: "0" }) });
  return `${SITE_URL}/api/isometric/${style}/${name}.svg?${query}`;
}

/** The same look as options of the skill's export.mjs. */
export const isoExportOptions = (style: IsoStyle, { size, primary, saturation = 1, dark, shadow = true, ...lines }: Omit<IsoOptions, "id">) => [
  `--style ${style}`, `--size ${size}`, ...(primary ? [`--primary "${primary}"`] : []), ...(saturation !== 1 ? [`--saturation ${saturation}`] : []),
  ...ISO_LINES.flatMap((k) => ((lines[k] ?? 1) === 1 ? [] : [`--${k} ${lines[k]}`])), ...(dark ? ["--dark"] : []), ...(shadow ? [] : ["--no-shadow"]),
].join(" ");

const looks = new Map<string, Promise<IsoLook>>();
export function loadLook({ file }: Pick<IsoModule, "file">): Promise<IsoLook> {
  let look = looks.get(file);
  if (!look) {
    look = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ isoFile(file)) as Promise<IsoLook>;
    look.catch(() => { looks.delete(file); });
    looks.set(file, look);
  }
  return look;
}

/** What every icon of a grid is drawn with. */
export type IsoPaint = { style: IsoStyle } & Omit<IsoOptions, "id">;
type Item = [key: string, style: IsoStyle, name: string, options: Omit<IsoPaint, "style">];

/** How many pictures are kept for a switch back. */
const KEPT = 1200;

/** An SVG as a bitmap, as sharp as the screen can show it at a size, or null where that can't be done. */
async function bitmapOf(url: string, size: number): Promise<ImageBitmap | null> {
  try {
    const img = new Image(size, size), px = Math.ceil(size * (window.devicePixelRatio || 1)), canvas = new OffscreenCanvas(px, px);
    img.src = url;
    await img.decode();
    canvas.getContext("2d")!.drawImage(img, 0, 0, px, px);
    return canvas.transferToImageBitmap();
  } catch { return null; }
}

/** How long the page paints pictures before it lets a frame through, in milliseconds. */
const BUDGET = 8;
const frame = () => new Promise<void>((done) => { const late = setTimeout(done, 50); requestAnimationFrame(() => { clearTimeout(late); setTimeout(done); }); });

/** Draws pictures of icons off the page's thread, which only paints them once. Where workers can't run, `ready` is never called with a picture. */
class Painter {
  private workers: Worker[] = [];
  private pictures = new Map<string, string>();
  /** The page paints pictures one after another, as many a frame as its time allows, so that it can scroll meanwhile. */
  private turn = Promise.resolve();
  private since = 0;
  constructor(private file: string, private ready: (key: string, url: string | null) => void) {}
  /** The workers start with the first icon to draw, which many visits never come to. */
  private start() {
    const count = (navigator.hardwareConcurrency || 2) > 3 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const worker = new Worker(isoFile(this.file), { type: "module" });
      worker.onmessage = async ({ data: [key, url, paint] }: MessageEvent<[string, string | null, boolean?]>) => {
        if (paint) { this.turn = this.turn.then(async () => { const painted = await bitmapOf(url!, Number(key.split(" ")[2])); worker.postMessage({ key, painted }, painted ? [painted] : []); if (performance.now() - this.since > BUDGET) { await frame(); this.since = performance.now(); } }); return; }
        if (url) this.keep(key, url);
        this.ready(key, url);
      };
      this.workers.push(worker);
    }
  }
  private keep(key: string, url: string) {
    this.pictures.set(key, url);
    if (this.pictures.size <= KEPT) return;
    const [oldest, old] = this.pictures.entries().next().value!;
    this.pictures.delete(oldest);
    URL.revokeObjectURL(old);
  }
  get(key: string) {
    const url = this.pictures.get(key);
    if (url) { this.pictures.delete(key); this.pictures.set(key, url); }
    return url;
  }
  ask(queue: "now" | "later", items: Item[]) {
    if (!this.workers.length) { if (!items.length) return; this.start(); }
    this.workers.forEach((worker, n) => worker.postMessage({ [queue]: items.filter((_, i) => i % this.workers.length === n) }));
  }
  stop() { for (const worker of this.workers) worker.terminate(); }
}

/** How long a switch waits for the icons in view, to change them all at once, in milliseconds. */
const TOGETHER = 220;
/** How many icons stay on the page as live SVG. */
const LIVE = 8;

/** An icon's picture: the address of its own, or the sheet it is on. */
type Picture = string | { sheet: string };
export type IsoCell = { box: HTMLElement; img: HTMLImageElement; name: string; place: number; sheet?: HTMLElement; near: boolean; over: boolean; key?: string; motion?: IsoMotion; live?: HTMLElement };

/** The icons of a grid: pictures of those near the window, and live SVG of those the pointer is on. */
export class IsoBoard {
  private cells = new Map<Element, IsoCell>();
  private live: IsoCell[] = [];
  private painter: Painter;
  private near: IntersectionObserver;
  private paintNow: IsoPaint | null = null;
  private others: IsoPaint[] = [];
  private look: { style: IsoStyle; look: IsoLook } | null = null;
  private waiting = new Map<string, IsoCell>();
  /** The pictures of a switch that wait for the rest of the view. */
  private held: Map<IsoCell, Picture> | null = null;
  /** The sheets that are here, asked for, or could not be had. */
  private sheets = new Map<string, HTMLImageElement | "asked" | "failed">();
  private timers: { [name: string]: ReturnType<typeof setTimeout> } = {};
  private count = 0;

  /** `total`: how many icons there are. `onDrawn`: an icon on show has its picture from a sheet. */
  constructor(worker: string, private styles: IsoModule[], private total: number, private onDrawn: () => void) {
    this.painter = new Painter(worker, this.arrived);
    this.near = new IntersectionObserver((entries) => {
      for (const e of entries) { const cell = this.cells.get(e.target); if (cell) cell.near = e.isIntersecting; }
      this.soon("fill", this.fill, 0);
    }, { rootMargin: "600px 0px" });
    // A page zoomed or moved to another screen needs pictures of another sharpness.
    window.addEventListener("resize", this.resized);
  }
  private soon(name: string, run: () => void, ms: number) { clearTimeout(this.timers[name]); this.timers[name] = setTimeout(run, ms); }

  add(box: HTMLElement, img: HTMLImageElement, name: string, place: number) {
    const cell: IsoCell = { box, img, name, place, near: false, over: false };
    this.cells.set(box, cell);
    this.near.observe(box);
    return cell;
  }
  remove(cell: IsoCell) {
    this.near.unobserve(cell.box);
    this.still(cell);
    cell.sheet?.remove();
    this.cells.delete(cell.box);
  }
  /** What every icon is drawn with from now on, and what may come next, which is drawn ahead for the icons in view. */
  paint(now: IsoPaint, others: IsoPaint[]) {
    const first = !this.paintNow;
    this.paintNow = now;
    this.others = others;
    this.held = first ? null : new Map();
    for (const cell of [...this.live]) this.still(cell);
    this.fill();
    if (this.held) this.soon("held", this.release, TOGETHER);
  }
  /** The style's module, for what moves. */
  arm(style: IsoStyle, look: IsoLook) {
    this.look = { style, look };
    for (const cell of this.cells.values()) if (cell.over) this.hover(cell, true);
  }
  hover(cell: IsoCell, on: boolean) {
    cell.over = on;
    const { paintNow: now, look } = this;
    if (on && !cell.motion && now && look?.style === now.style && cell.key === this.keyOf(now, cell.name)) {
      const { style: _, ...options } = now;
      cell.live = document.createElement("span");
      cell.box.append(cell.live);
      cell.motion = look.look.show(cell.live, cell.name, { ...options, id: `iso${this.count++}` });
      cell.box.dataset.live = "";
      this.live.push(cell);
      if (this.live.length > LIVE) this.still(this.live.find((c) => !c.over) ?? this.live[0]);
    }
    cell.motion?.hover(on);
  }
  private resized = () => this.soon("fill", this.fill, 200);
  stop() {
    window.removeEventListener("resize", this.resized);
    for (const t of Object.values(this.timers)) clearTimeout(t);
    this.near.disconnect();
    this.painter.stop();
  }

  private keyOf({ style, ...o }: IsoPaint, name: string) { return `${name} ${style} ${o.size} ${o.primary ?? ""} ${o.saturation ?? 1} ${ISO_LINES.map((k) => o[k] ?? 1).join(" ")} ${o.dark ? 1 : 0} ${o.shadow === false ? 0 : 1} ${window.devicePixelRatio}`; }
  /** Back to the picture. */
  private still(cell: IsoCell) {
    cell.live?.remove();
    cell.live = cell.motion = undefined;
    delete cell.box.dataset.live;
    this.live = this.live.filter((c) => c !== cell);
  }
  private put(cell: IsoCell, key: string, picture: Picture) {
    cell.key = key;
    if (typeof picture === "string") {
      const { sheet } = cell;
      cell.sheet = undefined;
      // The icon from the sheet stays until its own picture is there.
      if (sheet) cell.img.onload = () => sheet.remove();
      cell.img.src = picture;
    } else {
      if (!cell.sheet) {
        cell.sheet = document.createElement("span");
        cell.sheet.className = "iso-sheet";
        Object.assign(cell.sheet.style, sheetAt(cell.place, this.total).style);
        cell.box.append(cell.sheet);
      }
      cell.sheet.style.backgroundImage = `url(${isoFile(picture.sheet)})`;
      cell.img.removeAttribute("src");
      cell.box.dataset.drawn = "";
      this.onDrawn();
    }
    if (cell.over) this.hover(cell, true);
  }
  private inView = (cell: IsoCell) => { const { top, bottom } = cell.box.getBoundingClientRect(); return bottom > 0 && top < window.innerHeight; };
  /** Icons that stand in the picture of the first screen can wait, so they go last. */
  private bare(cells: IsoCell[]) {
    const wait = (c: IsoCell) => !c.key && c.box.dataset.first !== undefined && c.box.closest<HTMLElement>(".iso-grid")?.dataset.iso !== "none";
    return [...cells.filter((c) => !wait(c)), ...cells.filter(wait)];
  }
  /** The sheets that show what is asked for, if any do. */
  private sheetsOf({ style, size, primary, saturation = 1, dark, shadow = true, inner = 1, edge = 1, outer = 1 }: IsoPaint) {
    if (primary || saturation !== 1 || !shadow || inner !== 1 || edge !== 1 || outer !== 1 || size > sheetSize(window.devicePixelRatio || 1)) return null;
    const { sheets, night } = this.styles.find((s) => s.id === style)!;
    return (dark && night) || sheets;
  }
  /** Picks the sheets worth loading for the list on show: those most of whose icons are in it. The icons of the others are drawn. */
  private worth() {
    const counts = new Map<number, number>();
    for (const { place } of this.cells.values()) { const { n } = sheetAt(place, this.total); counts.set(n, (counts.get(n) ?? 0) + 1); }
    return (place: number) => { const { n, count } = sheetAt(place, this.total); return counts.get(n)! * 2 >= count; };
  }
  /** The sheet an icon is on: here (true), on its way (false), or not to be had (null). */
  private sheet(file: string, load: boolean) {
    const state = this.sheets.get(file);
    if (state === "failed") return null;
    if (state) return state !== "asked";
    if (!load) return null;
    this.sheets.set(file, "asked");
    const img = new Image();
    img.src = isoFile(file);
    img.decode().then(() => { this.sheets.set(file, img); this.brought(file); }, () => { this.sheets.set(file, "failed"); this.soon("fill", this.fill, 0); });
    return false;
  }
  private brought(file: string) {
    const now = this.paintNow, sheets = now && this.sheetsOf(now);
    if (!sheets) return;
    for (const [key, cell] of [...this.waiting]) if (sheets[sheetAt(cell.place, this.total).n] === file) this.arrived(key, { sheet: file });
  }
  private fill = () => {
    const now = this.paintNow;
    if (!now) return;
    const near = [...this.cells.values()].filter((c) => c.near), seen = this.bare(near.filter(this.inView)), rest = near.filter((c) => !seen.includes(c));
    const { style, ...options } = now, items: Item[] = [], sheets = this.sheetsOf(now), worth = this.worth();
    this.waiting.clear();
    for (const cell of [...seen, ...rest]) {
      const key = this.keyOf(now, cell.name);
      if (cell.key === key) continue;
      const file = sheets?.[sheetAt(cell.place, this.total).n], here = file ? this.sheet(file, worth(cell.place)) : null;
      const picture = here ? { sheet: file! } : this.painter.get(key);
      if (picture && this.held && seen.includes(cell)) this.held.set(cell, picture);
      else if (picture) this.put(cell, key, picture);
      else if (here === false) this.waiting.set(key, cell);
      else { this.waiting.set(key, cell); items.push([key, style, cell.name, options]); }
    }
    this.painter.ask("now", items);
    this.settle(seen);
    if (!this.waiting.size) this.ahead(seen);
  };
  private arrived = (key: string, picture: Picture | null) => {
    const cell = this.waiting.get(key);
    if (!cell) return;
    this.waiting.delete(key);
    if (picture && this.held && this.inView(cell)) this.held.set(cell, picture);
    else if (picture) this.put(cell, key, picture);
    const seen = [...this.cells.values()].filter((c) => c.near && this.inView(c));
    this.settle(seen);
    if (!this.waiting.size) this.ahead(seen);
  };
  /** Shows a switch once every icon in view has its picture. */
  private settle(seen: IsoCell[]) {
    if (this.held && seen.every((c) => this.held!.has(c) || c.key === this.keyOf(this.paintNow!, c.name))) this.release();
  }
  private release = () => {
    clearTimeout(this.timers.held);
    const held = this.held;
    this.held = null;
    if (held && this.paintNow) for (const [cell, picture] of held) this.put(cell, this.keyOf(this.paintNow, cell.name), picture);
  };
  private ahead(seen: IsoCell[]) {
    this.soon("ahead", () => {
      const items: Item[] = [], worth = this.worth();
      for (const paint of this.others) for (const { name, place } of seen) { const file = this.sheetsOf(paint)?.[sheetAt(place, this.total).n]; if (file && this.sheet(file, worth(place)) !== null) continue; const key = this.keyOf(paint, name), { style, ...options } = paint; if (!this.painter.get(key)) items.push([key, style, name, options]); }
      if (items.length) this.painter.ask("later", items);
    }, 80);
  }
}
