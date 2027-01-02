"use client";
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  Folder, Mail, Calendar, Lock, Settings, Trash, Bell, Camera, Bookmark, AlarmClock, Notebook, Compass,
  Download, CloudUpload, Gift, Package, Heart, Star, Key, Smartphone,
} from "kubai-icons-react";
import * as Duo from "kubai-icons-react/duotone";
import * as Line from "kubai-icons-react/line";
import { Segmented } from "@/components/kit/segmented";
import { tile } from "@/components/kit/styles";
import { STYLE_OPTIONS, useWallStyle, type WallStyle } from "@/components/browser/prefs";
import { IsoArt } from "@/components/iso-art";
import { keyOf, lookAt, looksOf, prepare, setStep, useBuilt, useLook, useStep, type IsoFiles, type Look } from "@/lib/hero-looks";
import { roomy } from "@/lib/isometric";
import { WallPause } from "@/components/kit/wall-pause";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";
import { useDark } from "@/lib/use-dark";
import { useOnScreen, useReducedMotion, useWallLoop } from "@/lib/wall-motion";
import { LINE_SITE_STROKE } from "@/lib/line";
import { lineTone } from "@/lib/palette";
import { colors as COLORS } from "@/lib/hero-wall.json";

const WALL = [Folder, Mail, Calendar, Lock, Settings, Trash, Bell, Camera, Bookmark, AlarmClock, Notebook, Compass, Download, CloudUpload, Gift, Package, Heart, Star, Key, Smartphone];
/**
 * The two-tone tile in each slot: the same object where the two-tone style has it, otherwise a
 * close one (a clock for the alarm clock, an open book for the notebook, a map pin for the
 * compass, an upload for the cloud upload, a light bulb for the star, a phone for the smartphone).
 */
const DUO_WALL = [
  Duo.Folder, Duo.Mail, Duo.Calendar, Duo.Lock, Duo.Settings, Duo.Trash, Duo.Bell, Duo.Camera, Duo.Bookmark, Duo.Clock,
  Duo.BookOpen, Duo.MapPin, Duo.Download, Duo.Upload, Duo.Gift, Duo.Package, Duo.Heart, Duo.Lightbulb, Duo.Key, Duo.Phone,
];
/** The line tile in each slot: the line style has every object of the wall. */
const LINE_WALL = [
  Line.Folder, Line.Mail, Line.Calendar, Line.Lock, Line.Settings, Line.Trash, Line.Bell, Line.Camera, Line.Bookmark, Line.AlarmClock,
  Line.Notebook, Line.Compass, Line.Download, Line.CloudUpload, Line.Gift, Line.Package, Line.Heart, Line.Star, Line.Key, Line.Smartphone,
];
/** The styles of the wall, in the order it shows them. */
const STYLES: { value: WallStyle; en: string; zh: string }[] = [...STYLE_OPTIONS, { value: "isometric", en: "Isometric", zh: "2.5D" }];

/** The tiles the headline talks about, in the order of its lines, in every style. `at`: their places on the wall. */
export const STORY = [Folder, Bell, Lock].map((Icon) => ({ Icon, at: WALL.indexOf(Icon), Duo: DUO_WALL[WALL.indexOf(Icon)], Line: LINE_WALL[WALL.indexOf(Icon)], color: COLORS[WALL.indexOf(Icon) % COLORS.length] }));

/** Their places. */
export const STORY_AT = STORY.map((s) => s.at);

/** How long each line of the headline plays, in milliseconds. */
const BEAT = 1800;
/** How long each look of a style stays, in milliseconds. */
const LOOK = 2400;
/** The headline and the tiles arrive first. */
const STORY_START = 1100;

/**
 * Which line of the headline is playing, or null when none is. It is read from the page
 * clock, so the headline and the wall agree without being connected.
 */
export function useHeroBeat(active: boolean) {
  const [beat, setBeat] = useState<number | null>(null);
  useEffect(() => {
    if (!active) return;
    let timer = 0;
    const tick = () => {
      const now = performance.now();
      if (now < STORY_START) { timer = window.setTimeout(tick, STORY_START - now); return; }
      setBeat(Math.floor(now / BEAT) % STORY.length);
      timer = window.setTimeout(tick, BEAT - (now % BEAT) + 1);
    };
    tick();
    return () => { window.clearTimeout(timer); setBeat(null); };
  }, [active]);
  return beat;
}

/** Length of one tile's loop, in milliseconds. */
const PERIOD = 7200;
/** Part of the loop a tile spends in its hover pose, including the move there. */
const HOLD = 1400;
/**
 * When a tile's turn comes within the loop. Stepping by 9 through 20 slots on a five-column
 * grid keeps touching tiles at least a fifth of a loop apart, so the motion never reads as
 * a wave across rows or columns.
 */
const offsetOf = (i: number) => (((i * 9) % WALL.length) / WALL.length) * PERIOD;

/** How long a new look takes from one tile to the next, in milliseconds. */
const WAVE = 90;
/** A tile as the wave passes. */
const RIPPLE = [{ scale: 1 }, { scale: 0.9, offset: 0.25 }, { scale: 1.04, offset: 0.6 }, { scale: 1 }];
/** The tiles the waves start from, one after another. */
const ORIGINS = [12, 0, 9, 16, 4, 7, 15, 2, 19];

type TileProps = { Icon: (typeof WALL)[number]; DuoIcon: (typeof DUO_WALL)[number]; LineIcon: (typeof LINE_WALL)[number]; look: Look; from: number; color: string; offset: number; running: boolean; index: number; told: boolean; playing: boolean };

const WallTile = memo(function WallTile({ Icon, DuoIcon, LineIcon, look: next, from, color, offset, running, index, told, playing }: TileProps) {
  const [turn, setTurn] = useState(false);
  const [held, setHeld] = useState(false);
  const [saved, setSaved] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [look, setLook] = useState(next);
  const { style } = look;

  // A new look spreads over the wall from one of its tiles, and reaches this one in its turn, or once the pointer has left it.
  useEffect(() => {
    if (next === look || held) return;
    const el = ref.current!, start = el.parentElement!.children[from] as HTMLElement;
    const far = Math.hypot(el.offsetLeft - start.offsetLeft, el.offsetTop - start.offsetTop) / el.offsetWidth;
    const timer = window.setTimeout(() => {
      setLook(next);
      if (!reduced) el.animate(RIPPLE, { duration: 520, easing: "ease-out" });
    }, reduced ? 0 : far * WAVE);
    return () => window.clearTimeout(timer);
  }, [next, look, from, reduced, held]);

  useEffect(() => {
    if (!running || !onScreen || held || told) return;
    // Every turn is read from the page clock, so throttled timers cannot bring tiles into step.
    const phase = () => (performance.now() + PERIOD - offset) % PERIOD;
    let timer = 0;
    const play = () => { setTurn(true); timer = window.setTimeout(rest, Math.max(0, HOLD - phase())); };
    const rest = () => { setTurn(false); timer = window.setTimeout(play, PERIOD - phase() + 1); };
    timer = window.setTimeout(play, PERIOD - phase() + 1);
    return () => { window.clearTimeout(timer); setTurn(false); };
  }, [running, onScreen, held, offset, told]);

  const toggles = Icon === Bookmark && style === "layered";
  const hover = turn || held || playing;
  return (
    <div
      ref={ref}
      // Its own layer, so one icon's repaints while moving leave its neighbours' filters alone.
      className={cn(tile(), "@container rise-in aspect-square will-change-transform", playing && "bg-surface-hover")}
      // Tiles arrive along the diagonals, after the headline.
      style={{ "--i": 2 + (index % 5) + Math.floor(index / 5) } as CSSProperties}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHeld(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHeld(false); }}
      onClick={toggles ? () => setSaved((v) => !v) : undefined}
    >
      <span key={keyOf(look)} className={cn("swap-pop grid place-items-center", style === "isometric" ? "[&>span>svg]:size-[clamp(2.25rem,60cqw,4.25rem)]" : "[&_svg]:size-[clamp(1.375rem,34cqw,2.25rem)]")}>
        {style === "isometric" ? <IsoArt look={keyOf(look)} place={`wall-${index}`} hover={hover} /> : style === "duotone" ? <DuoIcon size={36} color={color} trigger="none" hover={hover} /> : style === "line" ? <LineIcon size={36} color={lineTone(color)} strokeWidth={LINE_SITE_STROKE} variant={look.variant} trigger="none" hover={hover} /> : <Icon size={36} color={color} trigger="none" hover={hover} active={toggles ? saved : undefined} />}
      </span>
    </div>
  );
});

/**
 * The homepage icon grid: each icon loops its motion on its own beat while on screen, unless
 * the visitor pauses the walls or asks for reduced motion. A switch above it shows the
 * other styles; the line and the isometric icons go through their looks by themselves. `files`: the modules of the isometric styles.
 */
export function HeroWall({ files }: { files: IsoFiles }) {
  const ref = useRef<HTMLDivElement>(null);
  const running = useWallLoop(ref);
  const beat = useHeroBeat(running);
  const [style, setStyle] = useWallStyle();
  const step = useStep();
  const dark = useDark();
  const look = useLook(files, STORY_AT);
  const isoReady = useBuilt(lookAt("isometric", 0, dark));
  // Each look starts from another tile.
  const [wave, setWave] = useState({ look, count: 0 });
  if (wave.look !== look) setWave({ look, count: wave.count + 1 });
  const [auto, setAuto] = useState(true);
  const [hovered, setHovered] = useState(false);
  const tr = useTr();

  const ahead = (n: number) => { prepare(lookAt("isometric", n, dark), files, STORY_AT); };

  useLayoutEffect(() => {
    setStep(0);
    if (style !== "layered") setStyle("layered", false);
    // Reset to layered whenever the homepage mounts (including SPA navigation back from /icons/).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The looks of a style take turns, and after the last one comes the next style, until the visitor picks one.
  useEffect(() => {
    if (!running) return;
    const count = looksOf(style), last = step + 1 >= count;
    if (style === "isometric") ahead((step + 1) % count);
    else if (style === "line" && roomy()) ahead(0);
    const timer = window.setTimeout(() => {
      if (!last || !auto || hovered) { if (count > 1) setStep((step + 1) % count); return; }
      // The isometric icons are left out until they are here.
      const order = STYLES.map((o) => o.value).filter((s) => s !== "isometric" || isoReady || style === s);
      setStep(0);
      setStyle(order[(order.indexOf(style) + 1) % order.length], false);
    }, count > 1 ? LOOK : BEAT * STORY.length);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, auto, hovered, style, step, setStyle, isoReady, dark, files]);

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-3"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHovered(false); }}
    >
      {/* The style switch sits at the edge the wall lines up with: the start in one column, the end beside the text. */}
      <div className="rise-in flex items-center gap-2 lg:flex-row-reverse [--i:1]" onPointerEnter={() => ahead(0)} onFocus={() => ahead(0)}>
        <Segmented
          fill
          value={style}
          onChange={(next) => { setAuto(false); setStep(0); setStyle(next); }}
          label={tr("Style", "风格")}
          options={STYLES.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))}
        />
        <WallPause />
      </div>
      <div ref={ref} className="grid w-full grid-cols-4 gap-tiles min-[480px]:grid-cols-5 md:grid-cols-10 lg:grid-cols-5">
        {WALL.map((Icon, i) => {
          const line = STORY.findIndex((s) => s.Icon === Icon);
          return <WallTile key={i} Icon={Icon} DuoIcon={DUO_WALL[i]} LineIcon={LINE_WALL[i]} look={look} from={ORIGINS[wave.count % ORIGINS.length]} color={COLORS[i % COLORS.length]} offset={offsetOf(i)} running={running} index={i} told={line >= 0} playing={line >= 0 && line === beat} />;
        })}
      </div>
    </div>
  );
}
