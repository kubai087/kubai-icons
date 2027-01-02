"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { heading, strip } from "@/components/kit/styles";
import { buttonVariants } from "@/components/ui/button";
import { isoFile, loadLook, type IsoMotion, type IsoStyle } from "@/lib/isometric";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** The icon on the picture, and the size it is drawn at there (tools/isometric.mjs). */
const SAMPLE = { name: "cube", size: 96 };

/** One style's part of the picture, the `at`th of `count`. Under the mouse, the icon takes its place as live SVG and moves. */
function Sample({ picture, style, file, at, count }: { picture: string; style: IsoStyle; file: string; at: number; count: number }) {
  const still = useRef<HTMLSpanElement>(null), live = useRef<HTMLSpanElement>(null), motion = useRef<IsoMotion>(null), over = useRef(false);
  const hover = async (on: boolean) => {
    over.current = on;
    if (on && !motion.current) {
      const look = await loadLook({ file }).catch(() => null);
      if (!look || !live.current || !over.current) return;
      motion.current ??= look.show(live.current, SAMPLE.name, { id: `iso-strip-${style}`, size: SAMPLE.size });
      still.current!.style.visibility = "hidden";
    }
    motion.current?.hover(on);
  };
  useEffect(() => () => { over.current = false; motion.current?.hover(false); }, []);
  return (
    <span className="group/sample relative aspect-square flex-1" onPointerEnter={(e) => { if (e.pointerType === "mouse") void hover(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") void hover(false); }}>
      {/* At this size the icon's own motion is small, so the whole icon rises with it. */}
      <span className="absolute inset-0 transition-transform duration-300 ease-out motion-safe:group-hover/sample:-translate-y-1.5">
        <span ref={still} className="absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={isoFile(picture)} alt="" width={SAMPLE.size * count} height={SAMPLE.size} loading="lazy" draggable={false} className="absolute top-0 h-full max-w-none" style={{ width: `${count * 100}%`, left: `${at * -100}%` }} />
        </span>
        <span ref={live} className="iso-art absolute inset-0" />
      </span>
    </span>
  );
}

/** Points the home page's readers to the isometric icons. `sample`: a picture of one icon in the five styles, in the order of `files`, the module of each. */
export function IsoStrip({ sample, files, className }: { sample: string; files: Record<IsoStyle, string>; className?: string }) {
  const tr = useTr(), loc = useLocalize(), styles = Object.entries(files) as [IsoStyle, string][];
  // The modules are fetched once the mouse is on the card, so that an icon moves as soon as it is reached.
  const warm = () => { for (const [, file] of styles) loadLook({ file }).catch(() => { /* the picture stays */ }); };
  return (
    <aside className={cn(strip, className)} onPointerEnter={(e) => { if (e.pointerType === "mouse") warm(); }}>
      <div className="min-w-0 sm:flex-1 sm:basis-64">
        <p className={heading}>{tr("Isometric icons are here", "新增 2.5D 图标")}</p>
        <p className="mt-0.5 text-control text-muted-foreground">{tr("Five styles in any color, animated on hover. Made for feature sections and slides.", "五种风格，可任意换色，悬停时有动效，适合功能介绍和演示文稿")}</p>
      </div>
      <div aria-hidden dir="ltr" className="flex w-60 max-w-full">
        {styles.map(([style, file], at) => <Sample key={style} picture={sample} style={style} file={file} at={at} count={styles.length} />)}
      </div>
      <Link href={loc("/icons/isometric/")} className={cn(buttonVariants({ variant: "outline", size: "sm", className: "w-full max-sm:h-11 max-sm:gap-2 max-sm:px-5 sm:w-auto" }))}>{tr("Browse isometric icons", "浏览 2.5D 图标")}</Link>
    </aside>
  );
}
