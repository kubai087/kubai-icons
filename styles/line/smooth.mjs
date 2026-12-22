// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Corner geometry shared with the two-tone style (styles/duotone/kit.mjs), copied here so this
// skill stands on its own: smoothed rounded corners, polygons, rounded rectangles, circles.

import { STYLES } from './styles.mjs';

const n = (v) => +v.toFixed(3);

// Corner smoothing, the way Hugeicons draws it: two cubics per corner. The curve starts 1.8 x the
// tangent length before the corner and passes through the point a circle of that radius would
// pass at its middle, so it reads as that radius but meets the straight edges without a kink.
// Works for any corner angle (90° boxes, the 45° slopes of a roof or an arrow, a gear's teeth).
// If an edge is too short the run shortens and the radius stays; if even the radius doesn't fit
// (capsule ends), the corner becomes the largest circular arc that fits.
export const CORNER = { RUN: 1.8, C1: 1.057 };

// The style the outlines are drawn in (styles.mjs). null draws the set as designed; a style maps
// every corner radius and sets how far the smoothing runs. Set it with withStyle. LINE_STYLE, in
// the environment (or on globalThis in a bundled page), names the style a whole run draws in:
// check.mjs --style sets it for itself and the scripts it starts.
const named = globalThis.LINE_STYLE ?? globalThis.process?.env?.LINE_STYLE;
if (named && !(named in STYLES)) throw new Error(`No style named ${named} in styles.mjs.`);
let active = named ? STYLES[named] : null;
let tap = null;
export const activeStyle = () => active;

/** Runs fn with style as the active style, and restores the one before. */
export function withStyle(style, fn) {
  const before = active;
  active = style ?? null;
  try { return fn(); } finally { active = before; }
}

/**
 * Runs fn and returns, with its result, every rounded corner it drew: the designed radius, the
 * radius drawn, whether the style kept it, and half the corner's angle.
 */
export function tapCorners(fn) {
  const before = tap, list = [];
  tap = list;
  try { return { result: fn(), corners: list }; } finally { tap = before; }
}

const EDGE = 0.01;

// A designed radius in the active style: scaled and held under max; drawn toward the nearest of
// levels by uniform (0: not at all, 1: onto it); never taken below min unless it was smaller to
// begin with (a sharp tip keeps its own small radius); rounded to step.
function mapRadius(c, { scale = 1, max = Infinity, min = 0, step = 0, levels, uniform = 0 } = {}) {
  if (!(c > 0)) return c;
  let r = Math.min(c * scale, max);
  if (levels?.length && uniform) {
    const near = levels.reduce((p, q) => (Math.abs(q - r) < Math.abs(p - r) ? q : p));
    r += (near - r) * uniform;
  }
  r = Math.max(r, Math.min(c, min));
  if (step) r = Math.round(r / step) * step;
  return Math.max(r, 0);
}

// The corners of a closed outline: at each point the directions to its neighbours, half the
// corner angle and the tangent length of its radius; share(i, j) is the part of edge i-j that
// corner i may use.
function cornersOf(pts) {
  const N = pts.length;
  const len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const geo = pts.map((P, i) => {
    const A = pts[(i - 1 + N) % N], B = pts[(i + 1) % N];
    const la = len(A, P), lb = len(P, B);
    const back = { x: (A.x - P.x) / la, y: (A.y - P.y) / la }, fwd = { x: (B.x - P.x) / lb, y: (B.y - P.y) / lb };
    const half = Math.acos(Math.max(-1, Math.min(1, back.x * fwd.x + back.y * fwd.y))) / 2; // half the corner angle
    return { back, fwd, half, tan: P.c > 0 ? P.c / Math.tan(half) : 0 }; // tan: tangent length of radius c
  });
  // Each edge is shared between its two corners in proportion to their tangent lengths.
  const share = (i, j) => { const t = geo[i].tan + geo[j].tan; return t ? (len(pts[i], pts[j]) * geo[i].tan) / t : 0; };
  return { N, geo, share, len };
}

// Which corners keep their designed radius in every style: those with no room for more than a
// circular arc of it (a capsule's end); those whose curve takes more than shape of the shorter
// edge beside it, which make the form itself (a leaf, a glove) rather than round a corner; and
// tips sharper than tip degrees (a star's points), which square would push far past where the
// designed curve turns.
function keptCorners(pts, shape = Infinity, tip = 0, { N, geo, share, len } = cornersOf(pts)) {
  return geo.map(({ tan, half }, i) => {
    if (!(tan > 0)) return false;
    if (2 * half < (tip * Math.PI) / 180) return true;
    const A = (i - 1 + N) % N, B = (i + 1) % N;
    return Math.min(share(i, A), share(i, B)) <= tan + 1e-6 || tan / Math.min(len(pts[A], pts[i]), len(pts[i], pts[B])) > shape;
  });
}

/**
 * Closed outline through pts = [{ x, y, c }], clockwise, each corner rounded with radius c.
 * Each edge is shared between its two corners in proportion to their radii.
 */
export function poly(pts) {
  const style = active, corner = style?.corner;
  if (corner || tap) {
    const cg = cornersOf(pts), kept = keptCorners(pts, corner?.shape, corner?.tip, cg);
    pts = pts.map((P, i) => {
      if (!(P.c > 0)) return P;
      const c = corner && !kept[i] ? mapRadius(P.c, corner) : P.c;
      if (tap) tap.push({ designed: P.c, c, kept: kept[i], half: cg.geo[i].half });
      // A corner the style makes square keeps its two curves, of no length (square below).
      return c === P.c ? P : c > 0 ? { ...P, c } : { ...P, c: 0, square: true };
    });
  }
  const run0 = style?.smooth?.run ?? CORNER.RUN, c10 = style?.smooth?.c1 ?? CORNER.C1;
  const { N, geo, share } = cornersOf(pts);
  const at = (P, u, k) => `${n(P.x + u.x * k)} ${n(P.y + u.y * k)}`;
  let d = '';
  pts.forEach((P, i) => {
    const { back, fwd, half, tan } = geo[i];
    const max = tan ? Math.min(share(i, (i - 1 + N) % N), share(i, (i + 1) % N)) : 0;
    if (!tan) {
      // A designed corner a style made square keeps the two curves a rounded corner has, so the
      // outline reads the same (openBox and backTri count them): two straight pieces EDGE long
      // along its edges, meeting at the point, where a miter join meets them square. Each piece
      // has a direction, so a join at the start of a closed outline is drawn right too; a curve
      // that turns, however small, would stroke round instead.
      if (P.square) {
        const a = at(P, back, EDGE), p = at(P, back, 0), b = at(P, fwd, EDGE);
        d += `${i ? 'L' : 'M'}${a}C${a} ${p} ${p}C${p} ${b} ${b}`;
      } else d += `${i ? 'L' : 'M'}${at(P, back, 0)}`;
      return;
    }
    if (max <= tan) { // too tight: the largest circular arc that fits
      const radius = max * Math.tan(half), h = (4 / 3) * Math.tan((Math.PI - 2 * half) / 4) * radius;
      d += `${i ? 'L' : 'M'}${at(P, back, max)}C${at(P, back, max - h)} ${at(P, fwd, max - h)} ${at(P, fwd, max)}`;
      return;
    }
    if (run0 <= 1) { // no smoothing: the circular arc of radius c, as two curves split at its middle
      const c = P.c, h = (4 / 3) * Math.tan((Math.PI - 2 * half) / 8) * c, k = (c / Math.sin(half) - c) / (2 * Math.cos(half));
      const mx = P.x + (back.x + fwd.x) * k, my = P.y + (back.y + fwd.y) * k;
      const tl = Math.hypot(fwd.x - back.x, fwd.y - back.y), tx = ((fwd.x - back.x) / tl) * h, ty = ((fwd.y - back.y) / tl) * h;
      d += `${i ? 'L' : 'M'}${at(P, back, tan)}C${at(P, back, tan - h)} ${n(mx - tx)} ${n(my - ty)} ${n(mx)} ${n(my)}C${n(mx + tx)} ${n(my + ty)} ${at(P, fwd, tan - h)} ${at(P, fwd, tan)}`;
      return;
    }
    const c = P.c, dm = c / Math.sin(half) - c; // corner to the arc's middle, along the bisector
    const c2 = dm / Math.cos(half), c1 = Math.max(Math.min(c10 * tan, run0 * tan, max), c2);
    const run = Math.min(run0 * tan, max), k = dm / (2 * Math.cos(half));
    const mid = `${n(P.x + (back.x + fwd.x) * k)} ${n(P.y + (back.y + fwd.y) * k)}`;
    d += `${i ? 'L' : 'M'}${at(P, back, run)}C${at(P, back, Math.min(c1, run))} ${at(P, back, c2)} ${mid}C${at(P, fwd, c2)} ${at(P, fwd, Math.min(c1, run))} ${at(P, fwd, run)}`;
  });
  return d + 'Z';
}

/** Polygon through [[x, y], ...] (clockwise); c is one radius or one per point. */
export const polygon = (points, c = 0) => poly(points.map(([x, y], i) => ({ x, y, c: Array.isArray(c) ? c[i] : c })));

/** Rounded rectangle w x h centred on (cx, cy), turned by deg (a gear tooth, a magnifier handle). */
export function rot(cx, cy, w, h, deg, c = 0) {
  const a = (deg * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  return polygon([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
    .map(([x, y]) => [cx + x * cos - y * sin, cy + x * sin + y * cos]), c);
}

/** Rounded rectangle; c is one radius or [top-left, top-right, bottom-right, bottom-left]. */
export function rr(x, y, w, h, c = 0) {
  const [a, b, e, f] = Array.isArray(c) ? c : [c, c, c, c];
  return poly([{ x, y, c: a }, { x: x + w, y, c: b }, { x: x + w, y: y + h, c: e }, { x, y: y + h, c: f }]);
}

/** Capsule: a rectangle whose short ends are half circles (lines, slots, bars, a brim). */
export const pill = (x, y, w, h) => rr(x, y, w, h, Math.min(w, h) / 2);

/** Circle. */
export const circ = (cx, cy, c) => `M${n(cx - c)} ${n(cy)}A${c} ${c} 0 1 1 ${n(cx + c)} ${n(cy)}A${c} ${c} 0 1 1 ${n(cx - c)} ${n(cy)}Z`;
