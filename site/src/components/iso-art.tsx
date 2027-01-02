"use client";
import { useIsoArt } from "@/lib/hero-looks";

/** An isometric icon of the home page. `look`: the key of its look. `hover`: whether it plays its motion. */
export function IsoArt({ look, place, hover, className }: { look: string; place: `wall-${number}` | `title-${number}`; hover: boolean; className?: string }) {
  return <span ref={useIsoArt(look, place, hover)} aria-hidden className={className} />;
}
