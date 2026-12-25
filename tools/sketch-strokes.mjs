// An icon's strokes as someone would draw them, for sketch search: the middle of each line or the
// outline of each shape, without the parts that stand hidden behind another. The site compares a drawing with them
// point by point (site/src/lib/sketch-shape.ts).
import { flatten } from '../styles/line/ends.mjs';

/** Units per side of the 24 grid, so a coordinate fits in a byte or so of JSON. */
export const STROKE_GRID = 240;
const STEP = 0.25;
const TOLERANCE = 0.12;

const multiply = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function matrixOf(tf) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, args] of (tf || '').matchAll(/([a-z]+)\(([^)]*)\)/gi)) {
    const a = args.trim().split(/[\s,]+/).map(Number);
    if (name === 'matrix') m = multiply(m, a);
    else if (name === 'translate') m = multiply(m, [1, 0, 0, 1, a[0], a[1] || 0]);
    else if (name === 'scale') m = multiply(m, [a[0], 0, 0, a[1] ?? a[0], 0, 0]);
    else if (name === 'skewX') m = multiply(m, [1, 0, Math.tan((a[0] * Math.PI) / 180), 1, 0, 0]);
    else if (name === 'skewY') m = multiply(m, [1, Math.tan((a[0] * Math.PI) / 180), 0, 1, 0, 0]);
    else if (name === 'rotate') {
      const r = (a[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), x = a[1] || 0, y = a[2] || 0;
      m = multiply(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]);
    } else throw new Error(`sketch strokes: unknown transform "${name}"`);
  }
  return m;
}
const polylines = (path, [a, b, c, d, e, f]) => {
  return flatten(path).map((p) => p.map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]));
};
const inside = (polys, x, y) => {
  let odd = false;
  for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
};
/** Points close enough together that a stroke can be cut where another part covers it. */
const dense = (p) => p.flatMap(([x, y], i) => {
  if (!i) return [[x, y]];
  const [px, py] = p[i - 1], n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / STEP));
  return Array.from({ length: n }, (_, k) => [px + ((x - px) * (k + 1)) / n, py + ((y - py) * (k + 1)) / n]);
});
function simplify(p, tolerance) {
  if (p.length < 3) return p;
  const [ax, ay] = p[0], [bx, by] = p[p.length - 1], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const t = l ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / l)) : 0;
    const d = Math.hypot(p[i][0] - ax - t * dx, p[i][1] - ay - t * dy);
    if (d > far) { far = d; at = i; }
  }
  return far <= tolerance ? [p[0], p[p.length - 1]] : [...simplify(p.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(p.slice(at), tolerance)];
}

const nearEdge = (polys, x, y) => polys.some((p) => p.some(([ax, ay], i) => {
  if (!i) return false;
  const [bx, by] = p[i - 1], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy) < 0.3;
}));

/**
 * The visible part of each layer's lines as flat lists of x, y, x, y … on STROKE_GRID. A layer that
 * `hides` covers what lies inside it of the layers before; one with `within` shows only inside those.
 */
function visible(layers, side) {
  const out = [];
  layers.forEach((layer, i) => {
    const covers = layers.slice(i + 1).filter((l) => l.hides);
    const seen = ([x, y]) => !covers.some((l) => inside(l.polys, x, y)) && layer.within.every((polys) => inside(polys, x, y) || nearEdge(polys, x, y));
    for (const poly of layer.polys) {
      let run = [];
      const push = () => { if (run.length > 1) out.push(run); run = []; };
      for (const p of dense(poly)) { if (seen(p)) run.push(p); else push(); }
      push();
    }
  });
  const scale = STROKE_GRID / side;
  return out.map((run) => simplify(run, (TOLERANCE * side) / 24).flatMap(([x, y]) => [Math.round(x * scale), Math.round(y * scale)]));
}

/** The strokes of a line icon. */
export function lineStrokes(def) {
  const layers = def.w['2'].o.filter((l) => !l.ghost && l.d).map((l) => ({ ...l, polys: polylines(l.d, matrixOf(l.tf)), hides: l.occ }));
  const byKey = new Map(layers.map((l) => [l.key, l.polys]));
  for (const l of layers) l.within = (Array.isArray(l.clip) ? l.clip : []).filter(([key, how]) => how === 'in' && byKey.has(key)).map(([key]) => byKey.get(key));
  return visible(layers, 24);
}

const UNSEEN = new Set(['defs', 'mask', 'clipPath', 'filter', 'linearGradient', 'radialGradient']);
const attributes = (text) => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
function outlineOf(tag, a) {
  const n = (k) => Number(a[k] || 0);
  if (tag === 'path') return a.d;
  if (tag === 'circle') return oval(n('cx'), n('cy'), n('r'), n('r'));
  if (tag === 'ellipse') return oval(n('cx'), n('cy'), n('rx'), n('ry'));
  if (tag === 'rect') return `M${n('x')} ${n('y')}h${n('width')}v${n('height')}h${-n('width')}Z`;
  return null;
}

/** The outlines of an icon made of filled shapes, from its still markup drawn on a grid of `side`. */
export function shapeStrokes(markup, side) {
  const layers = [], seen = new Set(), stack = [];
  let matrix = [1, 0, 0, 1, 0, 0], faint = false, skip = 0;
  for (const [, close, tag, text, single] of markup.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (UNSEEN.has(tag)) { if (close) skip--; else if (!single) skip++; continue; }
    if (skip) continue;
    if (tag === 'g') {
      if (close) ({ matrix, faint } = stack.pop());
      else if (!single) {
        const a = attributes(text);
        stack.push({ matrix, faint });
        matrix = multiply(matrix, matrixOf(a.transform));
        faint ||= Number(a.opacity ?? 1) < 0.5;
      }
      continue;
    }
    const a = attributes(text), d = close ? null : outlineOf(tag, a);
    if (!d || faint || Number(a.opacity ?? 1) < 0.5) continue;
    const at = multiply(matrix, matrixOf(a.transform)), key = d + at;
    if (seen.has(key)) continue;  // a shape and its rim are one outline
    seen.add(key);
    layers.push({ polys: polylines(d, at), hides: a.fill !== 'none', within: [] });
  }
  return visible(layers, side);
}

/** The strokes as a drawing, which the matcher's index is made from. */
export const strokesSVG = (strokes) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STROKE_GRID} ${STROKE_GRID}" width="24" height="24" fill="none"><path d="${strokes.map((s) => s.reduce((d, v, i) => d + (i % 2 ? ' ' : i ? 'L' : 'M') + v, '')).join('')}" fill="none" stroke="#000" stroke-width="${STROKE_GRID / 12}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
