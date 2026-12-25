// Compares a drawing with an icon stroke by stroke. The prebuilt index knows only roughly where an
// icon has ink and which way it runs, which finds the right neighbourhood; this puts it in order.
import type { Stroke } from "sketch-svg-match";

/** Points along the ink, evenly spaced: x, y and the direction there (cos 2a, sin 2a), four numbers each. */
export type ShapePoints = Float32Array;

/** The distance between two points, for a drawing one unit long on its longer side. */
const SPACING = 0.05;
/** How far apart two points may lie and still count as mostly the same. */
const REACH = 0.25;
const LIMIT = REACH * REACH * 4;
const STEPS = 256;
/**
 * People draw a thing wider or taller than its icon, so the shorter side is stretched part of the
 * way to the longer one, on both: this share of it as a power, and no further than the limit.
 */
const EVEN = 0.7;
const STRETCH = 1.5;
const NEAR = Float32Array.from({ length: STEPS + 1 }, (_, i) => Math.exp((-i / STEPS) * 4));

type Line = readonly (readonly [number, number])[];

/** Centres the lines and scales them to about one unit, then walks along each. */
export function shapePoints(lines: readonly Line[]): ShapePoints {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const line of lines) for (const [x, y] of line) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x1 < x0) return new Float32Array();
  const w = Math.max(x1 - x0, 1e-6), h = Math.max(y1 - y0, 1e-6), long = Math.max(w, h);
  const sx = Math.min(STRETCH, (long / w) ** EVEN) / long, sy = Math.min(STRETCH, (long / h) ** EVEN) / long;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const out: number[] = [];
  for (const raw of lines) {
    const line = raw.map(([x, y]) => [(x - cx) * sx, (y - cy) * sy] as const);
    if (line.length === 1) out.push(line[0][0], line[0][1], 0, 0);
    let total = 0;
    for (let i = 1; i < line.length; i++) total += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const count = Math.max(1, Math.round(total / SPACING)), gap = total / count;
    let next = gap / 2, walked = 0;
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, length = Math.hypot(dx, dy);
      if (!length) continue;
      const c = dx / length, s = dy / length;
      for (; next <= walked + length; next += gap) {
        const t = (next - walked) / length;
        out.push(ax + dx * t, ay + dy * t, c * c - s * s, 2 * c * s);
      }
      walked += length;
    }
  }
  return Float32Array.from(out);
}

export const strokePoints = (strokes: readonly Stroke[]): ShapePoints => shapePoints(strokes.map((s) => s.points.map((p) => [p.x, p.y] as const)));

/** An icon's strokes as the build writes them: a flat list of x, y, x, y … each. */
export const iconPoints = (strokes: readonly (readonly number[])[]): ShapePoints =>
  shapePoints(strokes.map((flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]] as const)));

/** How much of `a` has something of `b` near it that runs the same way, 0 to 1. */
function covered(a: ShapePoints, b: ShapePoints): number {
  let sum = 0;
  for (let i = 0; i < a.length; i += 4) {
    const x = a[i], y = a[i + 1], c = a[i + 2], s = a[i + 3];
    let best = 0;
    for (let j = 0; j < b.length; j += 4) {
      const dx = x - b[j], dy = y - b[j + 1], d = dx * dx + dy * dy;
      if (d >= LIMIT) continue;
      const near = NEAR[((d / LIMIT) * STEPS) | 0];
      if (near <= best) continue;
      const v = (near * (1 + c * b[j + 2] + s * b[j + 3])) / 2;
      if (v > best) best = v;
    }
    sum += best;
  }
  return sum / (a.length / 4);
}

/** 1 for the same shape, near 0 for two with nothing in common. Ink missing from either side counts against it. */
export function compareShapes(a: ShapePoints, b: ShapePoints): number {
  if (!a.length || !b.length) return 0;
  const there = covered(a, b), back = covered(b, a);
  return (2 * there * back) / (there + back || 1);
}
