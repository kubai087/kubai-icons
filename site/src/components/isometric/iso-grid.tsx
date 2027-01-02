"use client";
import { createContext, memo, useContext, useEffect, useRef, useState, type CSSProperties } from "react";
import { tile } from "@/components/kit/styles";
import { TileName } from "@/components/kit/tile-name";
import { FIRST, IsoBoard, sheetAt, type IsoCell, type IsoIcon, type IsoLook, type IsoModule, type IsoPaint, type IsoStyle } from "@/lib/isometric";
import { linesOf, SHADED, type IsoPrefs } from "@/lib/isometric-prefs";
import { cn } from "@/lib/utils";

const Board = createContext<IsoBoard | null>(null);

/** `place`: the icon's place in the whole list, which has `total`. */
const IsoTile = memo(function IsoTile({ icon, place, total, opened, onOpen }: { icon: IsoIcon; place: number; total: number; opened: boolean; onOpen: (icon: IsoIcon) => void }) {
  const board = useContext(Board);
  const box = useRef<HTMLSpanElement>(null), img = useRef<HTMLImageElement>(null), cell = useRef<IsoCell>(null);
  useEffect(() => {
    if (!board) return;
    const own = board.add(box.current!, img.current!, icon.name, place);
    cell.current = own;
    return () => board.remove(own);
  }, [board, icon.name, place]);
  const hover = (on: boolean) => { if (cell.current) board?.hover(cell.current, on); };
  const first = place < FIRST ? sheetAt(place, total) : undefined;
  return (
    <button
      type="button"
      data-tip={icon.label}
      onClick={() => onOpen(icon)}
      onPointerEnter={() => hover(true)}
      onPointerLeave={() => hover(false)}
      onFocus={() => hover(true)}
      onBlur={() => hover(false)}
      className={cn(tile({ active: opened, named: true }), "iso-tile")}
    >
      {/* From the back: the placeholder, the icon on a sheet of the first screen, and its own picture. IsoBoard adds the icon on another sheet, and while it moves, the live SVG. */}
      <span ref={box} aria-hidden className="iso-art" data-first={first && (first.n ? "rest" : "first")}>
        <span className="iso-wait" />
        {first && <span className="iso-first" style={first.style} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={img} alt="" draggable={false} />
      </span>
      <TileName shown={opened}>{icon.label}</TileName>
    </button>
  );
});

/** How long the size, the colour and the lines have to rest before the icons are drawn for them, in milliseconds. Until then they scale. */
const REST = 140;

/**
 * Every icon as a tile. The tiles are in the page's HTML with their names and the icons of the first
 * screen, and the others follow as they come near the window.
 */
export function IsoGrid({ icons, place, styles, worker, look, style, others, size, primary, lines, shadow, dark, active, onOpen }: {
  icons: IsoIcon[];
  /** The place of each icon in the whole list. */
  place: Map<string, number>;
  styles: IsoModule[];
  worker: string;
  /** The module of the style on show, once it is here. */
  look: { style: IsoStyle; look: IsoLook } | null;
  style: IsoStyle;
  /** The styles to draw ahead for the icons in view, when a visitor is about to switch. */
  others: IsoStyle[];
  size: number;
  primary?: string;
  lines: IsoPrefs["lines"];
  /** Whether the style that has a shadow on the ground shows it. */
  shadow: boolean;
  dark: boolean;
  active?: string;
  onOpen: (icon: IsoIcon) => void;
}) {
  const [board, setBoard] = useState<IsoBoard | null>(null), [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const own = new IsoBoard(worker, styles, place.size, () => setDrawn(true));
    setBoard(own);
    return () => own.stop();
  }, [worker, styles, place.size]);
  // A picture that has loaded takes the place of what stood in for it. The light over the placeholders goes with the first.
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = grid.current!, loaded = (e: Event) => { (e.target as HTMLElement).parentElement!.dataset.drawn = ""; setDrawn(true); };
    el.addEventListener("load", loaded, true);
    return () => el.removeEventListener("load", loaded, true);
  }, []);
  const last = useRef<string>(null);
  useEffect(() => {
    if (!board) return;
    const paint = (s: IsoStyle): IsoPaint => ({ style: s, size, ...linesOf(lines[s]), ...(primary ? { primary } : {}), ...(s === "soft" && dark ? { dark } : {}), ...(s === SHADED && !shadow ? { shadow } : {}) });
    const draw = () => board.paint(paint(style), others.map(paint));
    // A change of style, theme or shadow shows at once, one of size, colour or lines when it has come to rest.
    const now = `${style} ${dark} ${shadow}`, wait = last.current === now;
    last.current = now;
    if (!wait) { draw(); return; }
    const id = setTimeout(draw, REST);
    return () => clearTimeout(id);
  }, [board, style, others, size, primary, lines, shadow, dark]);
  useEffect(() => { if (look) board?.arm(look.style, look.look); }, [board, look]);
  return (
    <Board.Provider value={board}>
      <div ref={grid} className={cn("iso-grid", !drawn && "skeleton")} data-iso={primary || lines[style] || (style === SHADED && !shadow) ? "none" : style} data-lift={style === "sticker" ? "" : undefined} style={{ "--iso-set": `${size}px` } as CSSProperties}>
        {icons.map((icon) => <IsoTile key={icon.name} icon={icon} place={place.get(icon.name)!} total={place.size} opened={active === icon.name} onOpen={onOpen} />)}
      </div>
    </Board.Provider>
  );
}
