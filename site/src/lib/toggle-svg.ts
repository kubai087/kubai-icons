// One state of a two-state line icon as a file of its own.
import { lineStill, type KubaiIconData, type KubaiLineVariant } from "kubai-icons";
import type { LineToggle } from "./icons";

/** The variant a state is drawn in, as the toggle itself does (variantsOf in packages/core/src/line-state.js). */
export function stateVariant({ kind, hollow }: LineToggle, on: boolean, variant: KubaiLineVariant): KubaiLineVariant {
  const fills = kind === "mark" || kind === "select";
  if (on) return fills ? "fill" : variant;
  return (fills || hollow) && variant === "fill" ? "outline" : variant;
}

/** `line`: the layers of the icon that the state shows. */
export function stateSvg(line: NonNullable<KubaiIconData["line"]>, toggle: LineToggle, on: boolean, { s, variant, color }: { s: number; variant: KubaiLineVariant; color: string }) {
  const svg = lineStill(line, { s, variant: stateVariant(toggle, on, variant), color, size: 32 });
  return on && toggle.turn ? svg.replace(/^(<svg[^>]*>)([\s\S]*)<\/svg>$/, `$1<g transform="rotate(${toggle.turn} 12 12)">$2</g></svg>`) : svg;
}
