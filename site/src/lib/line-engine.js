// Draws a line icon in any shape with the kubai-line skill's engine, as markup the package runtime
// can show and animate. Bundled into the worker (line-shape.worker.js); the tests import it too.
import { render } from "../../../styles/line/kit.mjs";
import { ICONS } from "../../../styles/line/icons.mjs";
import { styleAt } from "../../../styles/line/styles.mjs";
import { LINE_INKS, lineGeo } from "../../../packages/core/src/line.js";

// One style object per shape: the engine keeps what it has worked out by the object it is given.
let last = { key: "", style: null };
const styleOf = (shape) => {
  const key = JSON.stringify(shape);
  if (key !== last.key) last = { key, style: styleAt(shape) };
  return last.style;
};

/**
 * One icon at stroke s in a variant and shape. Without `still`, the inner markup of an icon module
 * (ids as __K__, parts tagged for the motion, colours from CSS; data-made names its variant). With still: { color, size, badge },
 * a standalone SVG file in fixed colours.
 */
export function drawShaped({ name, variant, s, shape, still }) {
  const o = { s, geo: lineGeo(s), variant, style: styleOf(shape) };
  if (still) return render(ICONS[name], { ...o, id: name, size: still.size, color: still.color, tones: still.badge ? { badge: () => still.badge } : {} });
  return render(ICONS[name], { ...o, id: "__K__", motion: true, color: LINE_INKS.dark, tones: LINE_INKS })
    .replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace('<g data-l="all"', variant === "outline" ? "$&" : `$& data-made="${variant}"`);
}
