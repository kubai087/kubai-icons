// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Blueprint material for the isometric icons: hard edges, one clean gradient a face, hairlines and
// flat translucent shadows. It takes the drawing calls of styles/isometric/kit.mjs, so every icon
// drawn for that kit can be rendered in this material.
import { drift } from '../color.mjs';
import { Scene } from '../../kit.mjs';
import { project, plane, at, shift, add, bez, tan, flip, cut, mix, f, pt, poly, rrect, circle, arc } from '../../geometry.mjs';
export { project, plane, at, shift, add, poly, rrect, circle, arc, flip, cut };
export { cloud, curve } from '../../geometry.mjs';
export { top, left, right } from '../../parts.mjs';

export const HAIR = .5;
/** How much wider hairlines are for the size an icon is shown at, in pixels: 1 at 128, more below it and less above. */
export const weight = (size = 128) => (128 / Math.max(24, Math.min(512, size))) ** 1.15;
export const C = { blue: '#0F62FE', deep: '#002D9C', royal: '#0043CE', b50: '#4589FF', b40: '#78A9FF', b30: '#A6C8FF', b20: '#D0E2FF', b10: '#EDF5FF', ink: '#23282C', line: '#4A5056', rim: '#3F7FE8', edge: '#DCE9FF', grey3: '#C1C7CD', grey2: '#DDE1E6' };
// Fills for nested bands, from the widest to the palest at the corner.
export const BANDS = [[[0, '#5C97FF'], [1, '#3A7FFF']], [[0, '#9CC2FF'], [1, '#74A7FF']], [[0, '#E4EFFF'], [1, '#B5D1FF']]];
const INKS = { '#14161D': C.ink, '#3A4152': '#3A4148', '#000': '#15191C' };

// Each material: gradient stops from the left to the right of a face, for faces turned to the top, the
// left and the right. line: hairline on inner edges; rim: hairline round every face; alpha: see-through.
const two = (a, b) => [[0, a], [1, b]];
export const MATS = {
  blue: { paint: { T: two('#6FA3FF', C.blue), L: two(C.blue, C.blue), R: two(C.deep, '#0045D2') }, line: '#9CC2FF' },
  pale: { paint: { T: two('#E3EEFF', '#C3DAFF'), L: two('#A9CAFF', '#9CC2FF'), R: two('#6C9EF8', '#8DB7FF') }, line: '#F2F7FF' },
  sheet: { paint: { T: two('#FFFFFF', '#E2EEFF'), L: two('#FFFFFF', '#EDF5FF'), R: two('#C9DEFF', '#DCE9FF') }, rim: C.rim },
  dark: { paint: { T: two('#5A636B', '#343A40'), L: two('#2C3135', C.ink), R: two('#0B1230', '#1B2E6E') }, line: '#8D97A3', glow: true },
  cased: { paint: { T: two('#6FA3FF', C.blue), L: two('#2C3135', C.ink), R: two(C.deep, '#0045D2') }, line: '#9CC2FF', glow: true },
  glass: { paint: { T: two('#F4F9FF', '#DCEAFF'), L: two('#D6E6FF', '#BFD8FF'), R: two('#8FB8FF', '#B4D0FF') }, rim: C.rim, alpha: .5 },
  plate: { paint: { T: two('#FFFFFF', '#FFFFFF'), L: two(C.blue, C.blue), R: two(C.royal, '#0A4FDD') } }
};
for (const m of Object.values(MATS)) for (const k of 'TLR') m[k] = mix(m.paint[k][0][1], m.paint[k][1][1], .5);
// The names the icons use, with the flat tints they ask for.
const flat = (m, more) => ({ ...MATS[m], ...more });
const M = {
  ...MATS, C: C.blue,
  main: flat('blue', { T: C.b50, R: C.royal, right: [C.royal, C.deep], spread: [C.deep, .5] }), lite: flat('pale', { right: [C.b40, '#5E93F5'], T: C.b20, L: C.b30, R: C.b40 }),
  white: flat('sheet', { T: '#FFFFFF', L: '#F4F8FF', R: C.b20, right: [C.b20, C.b30], line: C.b40, rim: C.rim }),
  black: flat('dark', { right: ['#1B2E6E', '#0B1230'], L: C.ink, T: '#4A5259', R: '#10152B' }), acrylic: flat('glass', {})
};
M.white.line = C.b40;

const colourAt = (stops, t) => { const i = Math.max(1, stops.findIndex((s) => s[0] >= t)), [a, b] = [stops[i - 1], stops[i]]; return mix(a[1], b[1], Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)))); };
const nums = (d) => { const n = d.match(/-?\d*\.?\d+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const size = ([x, y]) => Math.hypot(x, y), away = (a, b) => size([a[0] - b[0], a[1] - b[1]]);
// The colour of a wall by the way it faces: n its normal, t how far across the body it lies.
function shade(M, n, t, straight) {
  const q = n.map((v) => Math.max(0, v) ** 2), sum = q[0] + q[1] + q[2] || 1, side = q[0] + q[1];
  const R = colourAt(M.paint.R, straight ? t : Math.max(0, t * 2 - 1)), L = colourAt(M.paint.L, t), T = colourAt(M.paint.T, q[0] > q[2] * .02 ? .55 + t * .45 : t);
  return mix(side > 0 ? mix(L, R, q[0] / side) : T, T, q[2] / sum);
}
/** A contour with its rounded corners made sharp. Round ends and bends that are shapes of their own stay. */
export function harden(contour) {
  const n = contour.length; if (n < 4) return contour;
  const long = contour.map((s) => away(s.p[0], s.p.at(-1))), sharp = new Map();
  contour.forEach((s, i) => {
    const a = contour[(i + n - 1) % n], b = contour[(i + 1) % n]; if (s.line || !a.line || !b.line) return;
    const u = tan(a, 0), v = tan(b, 0), turn = u[0] * v[1] - u[1] * v[0]; if (Math.abs(turn) < 1e-6) return;
    const p = s.p[0], q = s.p[3], k = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / turn, x = [p[0] + u[0] * k, p[1] + u[1] * k], reach = away(p, x), along = (w, z) => (w[0] * z[0] + w[1] * z[1]) / (size(w) * size(z));
    // Only a curve that runs on from both sides is a rounded corner. One that would reach far out when sharp stays round.
    if (along(u, tan(s, .001)) < .97 || along(v, tan(s, .999)) < .97 || away(bez(s, .5), x) > 7) return;
    // A side that is mostly corner belongs to a round end.
    if (k < 0 || reach > 24 || [[i + n - 1, i + n - 2], [i + 1, i + 2]].some(([l, c]) => !contour[c % n].line && long[l % n] < reach * .7)) return;
    sharp.set(i, x);
  });
  return contour.flatMap((s, i) => {
    if (sharp.has(i)) return [];
    if (!s.line) return [s];
    return [{ line: true, p: [sharp.get((i + n - 1) % n) ?? s.p[0], sharp.get((i + 1) % n) ?? s.p[1]] }];
  });
}
const many = (c) => (Array.isArray(c[0]) ? c : [c]);

export class Blue extends Scene {
  constructor(id) { super(id, M); }
  see(d, pad = 0) { if (Array.isArray(d)) return super.see(d); const b = nums(d); super.see([b[0] - pad, b[1] - pad]); super.see([b[2] + pad, b[3] + pad]); }
  // A hairline is set in page units: svg() fits it to the scale of the icon and to the size it is shown at.
  hair(w = HAIR) { return `~${w}~`; }
  blend([a, b], [c, d], list) {
    if (list.every((s) => s[1] === list[0][1] && s[2] === undefined)) return list[0][1];
    return this.grad([a, b], [c, d], list);
  }
  radial([x, y], r, list, wide = 1) { return `url(#${this.def('radialGradient', `gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${wide > 1 ? ` gradientTransform="matrix(${f(wide)} 0 0 1 ${f(x * (1 - wide))} 0)"` : ''}`, list.map(([o, c, a]) => `<stop offset="${f(o)}" stop-color="${c}" stop-opacity="${f(a)}"/>`).join(''))})`; }
  /** A gradient from the left to the right of a path. */
  across(d, list) { const b = nums(d); return this.blend([b[0], 0], [b[2], 0], list); }
  inside(d) { return `clip-path="${this.clip(d)}"`; }
  path(pl, c) { return super.path(pl, many(c)); }
  sharp(pl, c) { return this.path(pl, many(c).map(harden)); }

  /** A flat polygon between points in space. */
  sheet3(points, { fill = 'none', stroke, w = HAIR, op } = {}) {
    const d = 'M' + points.map((p) => pt(project(p))).join('L') + 'Z'; this.see(d);
    return this.raw(`<path d="${d}" fill="${Array.isArray(fill) ? this.across(d, fill) : fill}"${stroke ? ` stroke="${stroke}" stroke-width="${this.hair(w)}" stroke-linejoin="round"` : ''}${op === undefined ? '' : ` opacity="${op}"`}/>`);
  }
  /** Flat artwork on a plane. fill: a colour, or stops from left to right. */
  decal(pl, c, fill, { stroke, w = HAIR, op } = {}) {
    const d = this.sharp(pl, c);
    this.raw(`<path d="${d}" fill="${Array.isArray(fill) ? this.across(d, fill) : fill}" fill-rule="evenodd"${stroke ? ` stroke="${stroke}" stroke-width="${this.hair(w)}" stroke-linejoin="round"` : ''}${op === undefined ? '' : ` opacity="${op}"`}/>`);
    return d;
  }
  stroke(pl, d, color, w) { return this.raw(`<path d="${d}" transform="${this.matrix(pl)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="${w > 1.6 ? 'square' : 'round'}" stroke-linejoin="miter"/>`); }
  /** A hairline through points in space. */
  line(points, color = C.line, { w = HAIR, op } = {}) {
    const d = 'M' + points.map((p) => pt(project(p))).join('L'); this.see(d);
    return this.raw(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${this.hair(w)}" stroke-linejoin="round"${op === undefined ? '' : ` opacity="${op}"`}/>`);
  }
  dots(points, { r = 1.25, color = C.blue, fade } = {}) {
    points.forEach((p, i) => { const [x, y] = project(p); this.see([x - r, y - r]); this.see([x + r, y + r]); this.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"${fade ? ` opacity="${f(1 - (i / points.length) * fade)}"` : ''}/>`); });
    return this;
  }

  // Visible stretches of a contour's wall, split at every sharp corner.
  walls(pl, contour) {
    const normal = ([a, b]) => { const n = add(pl.u.map((v) => v * b), pl.v, -a), l = Math.hypot(...n) || 1; return n.map((x) => x / l); }, facing = (t) => { const n = normal(t); return n[0] + n[1] + n[2]; };
    const pieces = [];
    for (const s of contour) {
      if (s.line) { pieces.push({ s, on: facing(tan(s, 0)) > 1e-6 }); continue; }
      const g = (t) => facing(tan(s, Math.min(.9999, Math.max(.0001, t)))), cuts = [];
      // An odd count, so that no step lands on the turning point of a quarter circle.
      for (let i = 0; i < 23; i++) { let a = i / 23, b = (i + 1) / 23; if (g(a) * g(b) < 0) { for (let k = 0; k < 30; k++) { const m = (a + b) / 2; g(a) * g(m) <= 0 ? b = m : a = m; } cuts.push((a + b) / 2); } }
      let rest = s, done = 0; for (const t of cuts) { const [l, r] = cut(rest, (t - done) / (1 - done)); pieces.push({ s: l }); rest = r; done = t; } pieces.push({ s: rest });
    }
    for (const p of pieces) p.on ??= facing(tan(p.s, .5)) > 0;
    const n = pieces.length, turn = (a, b) => { const u = tan(a, a.line ? 1 : .999), v = tan(b, b.line ? 0 : .001); return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])); };
    const smooth = (i) => turn(pieces[(i + n - 1) % n].s, pieces[i % n].s) <= .2, breaks = pieces.map((p, i) => !pieces[(i + n - 1) % n].on || !smooth(i)), first = Math.max(0, pieces.findIndex((p, i) => p.on && breaks[i])), out = [];
    for (let i = 0; i < n; i++) { const k = (first + i) % n, p = pieces[k]; if (!p.on) continue; if (breaks[k] || !out.length) out.push({ run: [], crease: pieces[(k + n - 1) % n].on, from: !pieces[(k + n - 1) % n].on && smooth(k) }); const now = out.at(-1); now.run.push(p.s); now.to = !pieces[(k + 1) % n].on && smooth(k + 1); }
    return { runs: out, normal };
  }
  strip(pl, back, run) {
    const A = (p) => pt(project(at(pl, p))), B = (p) => pt(project(add(at(pl, p), back)));
    return `M${A(run[0].p[0])}${run.map((s) => (s.line ? 'L' : 'C') + s.p.slice(1).map(A).join(' ')).join('')}L${B(run.at(-1).p.at(-1))}${run.slice().reverse().map((s) => (s.line ? 'L' : 'C') + s.p.slice(0, -1).reverse().map(B).join(' ')).join('')}Z`;
  }
  sides(pl, contour, depth, M) {
    const back = pl.n.map((v) => -v * depth), e = project(back), l = Math.hypot(...e) || 1, px = [-e[1] / l, e[0] / l], dot = (p) => p[0] * px[0] + p[1] * px[1], { runs, normal } = this.walls(pl, contour);
    return runs.map(({ run, crease, from, to }) => {
      const d = this.strip(pl, back, run), straight = run.every((s) => s.line), w = normal(tan(run[0], run[0].line ? 0 : .5)), axis = straight ? [0, 1, 2].find((i) => w[i] > .999) : undefined;
      const key = Math.max(...run.map((s) => at(pl, s.p[0]).reduce((x, y) => x + y)));
      let fill;
      if (axis !== undefined) fill = this.across(d, M.paint['RLT'[axis]]);
      else {
        const marks = run.flatMap((s) => (s.line ? [0, 1] : [0, .125, .25, .375, .5, .625, .75, .875, 1]).map((t) => ({ k: dot(project(at(pl, bez(s, t)))), n: normal(tan(s, Math.min(.999, Math.max(.001, t)))) })));
        const a = Math.min(...marks.map((m) => m.k)), b = Math.max(...marks.map((m) => m.k)), fit = (k) => (k - a) / (b - a || 1);
        const list = marks.map(({ k, n }) => [fit(k), shade(M, n, fit(k), straight)]).sort((x, y) => x[0] - y[0]);
        const o = project(at(pl, run[0].p[0])), m = dot(o), P = (k) => [o[0] + px[0] * (k - m), o[1] + px[1] * (k - m)]; fill = this.blend(P(a), P(b), list);
      }
      return { d, key, run, crease, fill, from, to };
    }).sort((x, y) => x.key - y.key);
  }
  /** A body: contour is its near face, and it runs `depth` back. face: another fill for the near face.
   *  Returns { face, outline, list }: the near face and every visible face, as path data. */
  solid(pl, contour, depth, mat, { holes = [], face, open = false } = {}) {
    const M = typeof mat === 'string' ? this.M[mat] : mat, walls = this.sides(pl, contour, depth, M), cap = this.path(pl, contour), cuts = holes.map((h) => this.path(pl, h)), back = pl.n.map((v) => -v * depth), edge = M.rim, all = cap + cuts.join('');
    const paint = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${edge || fill}" stroke-width="${edge ? this.hair() : .2}" stroke-linejoin="round" fill-rule="evenodd"/>`, art = [];
    holes.forEach((h, i) => {
      const inner = this.sides(pl, flip(h), depth, M).map((w) => paint(w.d, w.fill)).join(''), far = this.path(shift(pl, -depth), h);
      // An open hole shows what is behind the body, so only its wall is drawn.
      art.push(`<g ${this.inside(cuts[i])}>${open ? `<g clip-path="url(#${this.def('clipPath', '', `<path d="${cuts[i]}${far}" clip-rule="evenodd"/>`)})">${inner}</g>` : inner}</g>`);
    });
    for (const w of walls) { art.push(paint(w.d, w.fill)); this.see(w.d); }
    this.see(cap);
    let fill = face ?? M.paint[{ top: 'T', left: 'L', right: 'R' }[pl.side]]; if (Array.isArray(fill)) fill = this.across(cap, fill);
    art.push(paint(all, fill));
    const b = nums(cap), area = (b[2] - b[0]) * (b[3] - b[1]);
    if (M.glow && !face && pl.side !== 'right' && area > (pl.side === 'top' ? 340 : 420)) { const g = this.glow(cap, pl.side); art.push(`<path d="${all}" fill-rule="evenodd" fill="${g}" stroke="${g}" stroke-width=".2"/>`); }
    if (M.alpha) { this.raw(`<g opacity="${M.alpha}">${art.join('')}</g>`); this.raw(`<path d="${all}${walls.map((w) => w.d).join('')}" fill="none" stroke="${edge}" stroke-width="${this.hair()}" stroke-linejoin="round"/>`); } else this.raw(art.join(''));
    // Inner edges only: where the near face meets a wall, and where two walls meet.
    if (M.line && !edge) {
      const P = (p) => project(at(pl, p)); let d = '';
      for (const { run, crease, from, to } of walls) {
        const line = `M${pt(P(run[0].p[0]))}${run.map((s) => (s.line ? 'L' : 'C') + s.p.slice(1).map((p) => pt(P(p))).join(' ')).join('')}`;
        if (from || to) this.fading(line, P(run[0].p[0]), P(run.at(-1).p.at(-1)), project(back), M.line, from, to); else d += line;
        if (crease) d += `M${pt(P(run[0].p[0]))}L${pt(project(add(at(pl, run[0].p[0]), back)))}`;
      }
      if (d || cuts.length) this.raw(`<path d="${d}${cuts.join('')}" fill="none" stroke="${M.line}" stroke-width="${this.hair(.4)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`);
    }
    if (this.banded && mat === 'main' && pl.side === 'top') this.adorn(pl, contour);
    return { face: all, outline: [cap, ...walls.map((w) => w.d)].join(''), list: [cap, cap, ...walls.map((w) => w.d)] };
  }
  /** A light edge that runs out where its wall turns out of sight, in place of ending in the open.
   *  a, b: its ends; deep: the way the wall runs, on screen. */
  fading(d, a, b, deep, color, from = true, to = true) {
    const l = Math.hypot(...deep) || 1, px = [-deep[1] / l, deep[0] / l], far = (b[0] - a[0]) * px[0] + (b[1] - a[1]) * px[1], k = Math.min(.4, 9 / (Math.abs(far) || 1));
    const stroke = this.grad(a, [a[0] + px[0] * far, a[1] + px[1] * far], [[0, color, from ? 0 : .85], ...(from ? [[k, color, .85]] : []), ...(to ? [[1 - k, color, .85]] : []), [1, color, to ? 0 : .85]]);
    this.raw(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${this.hair(.4)}" stroke-linejoin="round"/>`);
  }
  /** Nested bands on a bare top: from the near left corner of a box, around the middle of a disc. */
  adorn(pl, contour) {
    const p = contour.flatMap((s) => [0, .5].map((t) => bez(s, t))), us = p.map((q) => q[0]), vs = p.map((q) => q[1]), [u, v, U, V] = [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)], k = Math.min(U - u, V - v);
    if (k < 24) return;
    if (contour.every((s) => s.line) && contour.length === 4) this.bands(pl, [u, V], [1, -1], [.74, .5, .26].map((q) => q * k), BANDS);
    else if (contour.every((s) => !s.line)) [.36, .22, .085].forEach((q, i) => this.decal(pl, circle((u + U) / 2, (v + V) / 2, q * k), BANDS[i], { stroke: C.edge, w: .35 }));
  }
  /** The blue that rises from the near lower corner of a dark face. */
  glow(d, side) {
    const [x, y, X, Y] = nums(d), c = side === 'left' ? [X, Y - (X - x) * .02] : [(x + X) / 2, Y], r = Math.hypot(X - x, Y - y) * (side === 'left' ? .74 : .5);
    return this.radial(c, r, [[0, '#1F66FF', 1], [.18, '#1D5CF0', .92], [.5, '#1B419F', .5], [.8, '#22304F', .14], [1, C.ink, 0]]);
  }
  form(pl, contour, depth, mat, { holes = [], open } = {}) { return this.solid(pl, harden(contour), depth, mat, { holes: holes.map(harden), open }).list; }
  /** A box without rounding: [x, y, z] its corner, then its width, depth and height. */
  cuboid(x, y, z, w, d, h, mat, o) { return this.solid(plane('top', [x, y, z + h]), rrect(0, 0, w, d, 0), h, mat, o); }

  /** A body turned about an axis, after Scene.turn, in this material. */
  turn(pl, outline, mat) {
    const M = this.M[mat], [fu, fv, fn] = [pl.u, pl.v, pl.n].map((d) => d[0] + d[1] + d[2]), R2 = Math.hypot(fu, fv) / Math.max(.01, fn), front = Math.atan2(fv, fu), out = [], own = { top: 'T', left: 'L', right: 'R' }[pl.side], art = [], rims = [], edge = M.rim;
    const P = (r, h, a) => project(at(shift(pl, h), [r * Math.cos(front + a), r * Math.sin(front + a)]));
    const ring = (r, h, from, to) => arc(0, 0, r, front + from, front + to).map((s) => 'C' + s.p.slice(1).map((p) => pt(project(at(shift(pl, h), p)))).join(' ')).join('');
    const through = (ms, way) => ms.slice(1).map((m, i) => {
      const l = ms[i], a = P(l.r, l.h, way * l.a), b = P(m.r, m.h, way * m.a), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const along = (n) => { const o = P(0, 0, 0), q = P(1, 0, way * n.a + Math.PI / 2), x = q[0] - o[0], y = q[1] - o[1], k = (x * dx + y * dy < 0 ? -1 : 1) * len / 3 / (Math.hypot(x, y) || 1); return [x * k, y * k]; }, u = along(l), v = along(m);
      return len < .01 ? '' : `C${pt([a[0] + u[0], a[1] + u[1]])} ${pt([b[0] - v[0], b[1] - v[1]])} ${pt(b)}`;
    }).join('');
    const limit = Math.atan(R2), runs = [], turnAt = (m) => Math.acos(Math.max(-1, Math.min(1, Math.tan(Math.max(-1.5, Math.min(1.5, m.lean))) / R2))), mark = (s, t) => { const [r, h] = bez(s, t), [dr, dh] = tan(s, Math.min(.999, Math.max(.001, t))); return { r, h, lean: Math.atan2(dr, dh) }; };
    const marks = outline.flatMap((s) => {
      const ts = s.line ? [0, 1] : Array.from({ length: 11 }, (_, i) => i / 10), past = (t) => Math.abs(mark(s, t).lean) >= limit;
      if (!s.line) for (let i = 10; i > 0; i--) if (past(ts[i]) !== past(ts[i - 1])) { let [a, b] = [ts[i - 1], ts[i]]; for (let n = 0; n < 24; n++) { const m = (a + b) / 2; past(m) === past(a) ? a = m : b = m; } ts.splice(i, 0, a, b); }
      if (!s.line) for (let i = 1; i < ts.length; i++) while (ts[i] - ts[i - 1] > 1e-6 && !past(ts[i]) && !past(ts[i - 1]) && Math.abs(turnAt(mark(s, ts[i])) - turnAt(mark(s, ts[i - 1]))) > .3) ts.splice(i, 0, (ts[i] + ts[i - 1]) / 2);
      return ts.map((t) => mark(s, t));
    });
    marks.forEach((m, i) => {
      const last = marks[i - 1], kind = Math.abs(m.lean) < limit ? 'side' : m.lean < 0 ? 'flat' : 'under', crease = !last || Math.abs(m.lean - last.lean) > .3, run = runs.at(-1);
      if (run && !crease && run.kind === kind) run.of.push(m);
      else { if (run && !crease && run.kind === 'side') run.of.push(m); runs.push({ kind, of: !crease && kind === 'side' ? [last, m] : [m], crease }); }
    });
    const colour = (a) => { const c = Math.cos(front + a), d = Math.sin(front + a); return shade(M, pl.u.map((v, i) => v * c + pl.v[i] * d), (Math.sin(a) + 1) / 2, false); };
    const paint = (d, fill) => { art.push(`<path d="${d}" fill="${fill}" stroke="${edge && !M.alpha ? edge : fill}" stroke-width="${edge && !M.alpha ? this.hair() : .2}" stroke-linejoin="round"/>`); rims.push(d); };
    const cap = (r, h) => { const p = shift(pl, h), d = this.path(p, circle(0, 0, r)); this.bound(p, circle(0, 0, r)); paint(d, this.across(d, M.paint[own])); if (M.glow && pl.side !== 'right' && r > 9) { const g = this.glow(d, pl.side); art.push(`<path d="${d}" fill="${g}"/>`); } if (M.line && !edge) { const a = P(r, h, -Math.PI / 2), b = P(r, h, Math.PI / 2); art.push(this.group(() => this.fading(`M${pt(a)}${ring(r, h, -Math.PI / 2, Math.PI / 2)}`, a, b, [b[1] - a[1], a[0] - b[0]], M.line))); } out.push(d); };
    for (const { kind, of, crease } of runs) {
      if (kind === 'flat' && crease && of[0].r > .01) cap(of[0].r, of[0].h);
      if (kind !== 'side' || of.length < 2) continue;
      const pts = of.map((m) => ({ ...m, a: turnAt(m) })), A = pts[0], Z = pts.at(-1), wide = Math.max(...pts.map((m) => m.r));
      const d = `M${pt(P(A.r, A.h, -A.a))}${A.r > .01 ? ring(A.r, A.h, -A.a, A.a) : ''}${through(pts, 1)}${Z.r > .01 && Z.a < 3.1 ? ring(Z.r, Z.h, Z.a, Math.PI * 2 - Z.a) : ''}${through([...pts].reverse(), -1)}Z`;
      for (const m of [A, Z, pts.find((m) => m.r === wide)]) this.bound(shift(pl, m.h), circle(0, 0, m.r));
      const turns = [-90, -45, -20, 0, 20, 45, 90].map((v) => v * Math.PI / 180), ends = [P(wide, A.h, -Math.PI / 2), P(wide, A.h, Math.PI / 2)];
      paint(d, this.blend(...ends, turns.map((a) => [(Math.sin(a) + 1) / 2, colour(a)])));
      // The crown takes the light of a top face. It is laid by the near side of the body, where the slope shows.
      const down = [...pts].reverse(), lit = down.map((m) => Math.max(0, -Math.sin(m.lean)) ** 2);
      if (Math.max(...lit) > .02) {
        const o = P(0, Z.h, 0), e = P(0, A.h, 0), l = away(o, e) || 1, way = [(e[0] - o[0]) / l, (e[1] - o[1]) / l]; let far = -Infinity;
        const spots = down.map((m) => { const p = P(m.r, m.h, 0); far = Math.max(far, (p[0] - o[0]) * way[0] + (p[1] - o[1]) * way[1]); return far; }), from = spots[0], span = spots.at(-1) - from || 1;
        // Seen from above, a ring bends down in the middle: the light does too.
        const more = wide * .7, c = [o[0] + way[0] * (from - more), o[1] + way[1] * (from - more)], tone = colourAt(M.paint[own], .45), low = pl.side === 'top' ? 1 + .7 * Math.max(0, Math.min(1, 2.1 - span / (.707 * wide))) : 1;
        art.push(`<path d="${d}" fill="${this.radial(c, more + span, [[0, tone, .9 * lit[0]], ...down.map((m, i) => [(more + spots[i] - from) / (more + span), tone, .9 * lit[i]])], low)}"/>`);
      }
      out.push(d);
    }
    const end = marks.at(-1); if (end.r > .01) cap(end.r, end.h);
    this.last = out.join('');
    if (M.alpha) this.raw(`<g opacity="${M.alpha}">${art.join('')}</g><path d="${rims.join('')}" fill="none" stroke="${edge}" stroke-width="${this.hair()}" stroke-linejoin="round"/>`); else this.raw(art.join(''));
    return out;
  }

  // ---- shadows: flat, hard and see-through
  /** The shadow of a body on a face: its foot, drawn out along [du, dv]. */
  shadow(pl, contour, [du, dv], { on, op = .3, color = '#8A94A3' } = {}) {
    const points = contour.flatMap((s) => (s.line ? [0] : [0, .1, .2, .3, .4, .5, .6, .7, .8, .9]).map((t) => bez(s, t))), P = (p, k) => project(at(pl, [p[0] + du * k, p[1] + dv * k]));
    const ring = (pts) => { const a = pts.reduce((v, p, i) => { const q = pts[(i + 1) % pts.length]; return v + p[0] * q[1] - q[0] * p[1]; }, 0); return 'M' + (a < 0 ? pts.slice().reverse() : pts).map(pt).join('L') + 'Z'; };
    let d = ring(points.map((p) => P(p, 0))) + ring(points.map((p) => P(p, 1)));
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]; d += ring([P(p, 0), P(q, 0), P(q, 1), P(p, 1)]); });
    const a = P([0, 0], 0), b = P([0, 0], 1), c = points.map((p) => P(p, 0)), mid = [c.reduce((v, p) => v + p[0], 0) / c.length, c.reduce((v, p) => v + p[1], 0) / c.length], way = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...way) || 1, reach = Math.max(...c.map((p) => ((p[0] - mid[0]) * way[0] + (p[1] - mid[1]) * way[1]) / len)) + len;
    const art = `<path d="${d}" fill="${this.grad(mid, [mid[0] + way[0] / len * reach, mid[1] + way[1] / len * reach], [[0, color, op], [.35, color, op], [1, color, +(op * .45).toFixed(3)]])}"/>`;
    return this.raw(on ? `<g ${this.inside(on)}>${art}</g>` : art);
  }
  rest(face, ...bodies) {
    const { between = '' } = this; this.between = '';
    const drawn = bodies.map(([, , , , draw]) => { let all; const art = this.group(() => { all = draw(); }); return { all, art }; }), named = (name, art) => name ? `<g data-n="${name}">${art}</g>` : art;
    const pools = bodies.map(([pl, c, reach, , , name]) => named(name && `${name}-pool`, this.group(() => this.shadow(pl, harden(c), pl.side === 'top' ? [reach * 1.5, 0] : [reach * .9, -reach * .9], pl.side === 'top' ? {} : { color: C.b40, op: .5 }))));
    this.raw(`<g ${this.inside(face)}>${pools.join('')}</g>${between}${drawn.map((d, i) => named(bodies[i][5], d.art)).join('')}`);
    return drawn.map((d) => d.all);
  }
  cast(face, pl, contour, [du, dv], mat) {
    const h = Math.hypot(du, dv) * Math.SQRT1_2, tone = { white: { color: '#7FA3DD', op: .4 }, black: { color: '#070A10', op: .6 }, acrylic: { color: C.royal, op: .25 }, dyed: { color: C.deep, op: .3 }, lite: { color: C.royal, op: .4 } }[mat] ?? { color: C.deep, op: .5 };
    return this.shadow(pl, harden(contour), pl.side === 'top' ? [h * 1.5, 0] : [h, -h], { on: face, ...tone });
  }
  /** A hollow: its far walls, a floor and the hard shade of the near lip. Returns the opening. */
  recess(pl, contour, depth, mat, floor) {
    const c = harden(contour), M = this.M[mat], hole = this.path(pl, c), down = shift(pl, -depth), base = this.path(down, c), dark = [C.ink, '#14161D', '#000'].includes(floor), pale = ['#fff', '#FFFFFF', this.M.white.L].includes(floor);
    const walls = this.sides(pl, flip(c), depth, M).map((w) => `<path d="${w.d}" fill="${w.fill}"/><path d="${w.d}" fill="${mat === 'white' ? C.b40 : '#000F3D'}" opacity="${mat === 'white' ? .35 : .22}"/>`).join('');
    const b = nums(base), area = (b[2] - b[0]) * (b[3] - b[1]), fill = pale ? this.across(base, MATS.sheet.paint.T) : floor;
    const lip = `M-300-300H300V300H-300Z${this.path(down, c.map((s) => ({ ...s, p: s.p.map(([u, v]) => [u + depth * .8, v - depth * .8]) })))}`;
    const glow = dark && pl.side !== 'right' && area > 420 ? `<path d="${base}" fill="${this.glow(base, pl.side)}"/>` : '';
    this.raw(`<g ${this.inside(hole)}><path d="${hole}" fill="${M.R}"/>${walls}<g ${this.inside(base)}><path d="${base}" fill="${fill}"/>${glow}<path d="${lip}" fill="${pale ? C.b40 : dark ? '#05070A' : C.deep}" fill-rule="evenodd" opacity="${pale ? .4 : dark ? .5 : .35}"/></g></g>`);
    this.raw(`<path d="${hole}" fill="none" stroke="${M.rim || M.line || C.edge}" stroke-width="${this.hair(M.rim ? .5 : .4)}" stroke-linejoin="round" opacity="${M.rim ? 1 : .85}"/>`);
    return hole;
  }
  /** A see-through body over the artwork that `behind` draws, which shows crisp through it. */
  acrylic(behind, pl, contour, depth, o) {
    const turned = typeof pl === 'function', { name } = (turned ? contour : o) ?? {}; let body;
    behind(); const lid = () => { body = turned ? pl() : this.form(pl, contour, depth, 'acrylic'); }; if (name) this.part(name, lid); else lid();
    return body;
  }

  // ---- stands
  /** The white base with a thick blue edge: its top lies at z. Returns the top as path data. */
  base(pl, contour, thick) {
    const foot = shift(pl, -thick - .9); this.raw(`<path d="${this.path({ ...foot, o: add(foot.o, [3.4, 1.2, 0]) }, contour)}" fill="#6F7985" opacity=".2"/>`);
    return this.solid(pl, contour, thick, 'plate').face;
  }
  deck(x, y, w, d, h = 3.4) { return this.base(plane('top', [x, y, h]), rrect(0, 0, w, d, 0), h); }
  drum(x, y, r, h = 3.4) { return this.base(plane('top', [x, y, h]), circle(0, 0, r), h); }
  stand(x, y, w, d, r, { h = 8 } = {}) { const c = rrect(0, 0, w, d, 0), pl = plane('top', [x, y, h + 4]); return h < 9 ? this.base(pl, c, 3.4) : this.form(pl, c, h, 'white')[0]; }
  plinth(x, y, r, { h = 5 } = {}) { const pl = plane('top', [x, y, h + 4]); return h < 9 ? this.base(pl, circle(0, 0, r), 3.4) : this.form(pl, circle(0, 0, r), h, 'white')[0]; }
  /** Nested bands that grow from a corner of a face, pale to blue. */
  bands(pl, [u, v], [su, sv], sizes, tones) { sizes.forEach((k, i) => this.decal(pl, rrect(Math.min(u, u + su * k), Math.min(v, v + sv * k), k, k, 0), tones[i], { stroke: C.edge, w: .35 })); }

  svg({ size = 128, inner = 1 } = {}) {
    const b = this.box, w = b[2] - b[0], h = b[3] - b[1], k = Math.min(1.25, Math.min(111, 101 + 30 * (1 - Math.min(w, h) / Math.max(w, h))) / Math.max(w, h)), x = 64 - (b[0] + b[2]) / 2 * k, y = 64 - (b[1] + b[3]) / 2 * k;
    this.fit = k / (weight(size) * inner);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128" fill="none" data-k="${this.fit.toFixed(3)}"><defs>${finish(this.defs.join(''), this.fit)}</defs><g transform="translate(${f(x)} ${f(y)}) scale(${+k.toFixed(3)})">${finish(this.body.join(''), this.fit)}</g></svg>`;
  }
}
/** Sets the width of hairlines for a scale, and the inks of this material. */
export const finish = (art, k) => art.replace(/~([\d.]+)~/g, (_, w) => f(w / k)).replace(/#14161D|#3A4152|#000(?=")/g, (c) => INKS[c]);

// ---- another main colour
const linear = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gamma = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
function toLch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [l, m, s] = [[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]].map((k) => Math.cbrt(k[0] * r + k[1] * g + k[2] * b));
  const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, e = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(a, e), Math.atan2(e, a)];
}
function toRgb([L, c, h]) {
  const a = c * Math.cos(h), e = c * Math.sin(h), [l, m, s] = [L + .3963377774 * a + .2158037573 * e, L - .1055613458 * a - .0638541728 * e, L - .0894841775 * a - 1.291485548 * e].map((v) => v ** 3);
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
// The most vivid colour of this lightness and hue that a screen can show, up to the chroma asked for.
function toHex([L, c, h]) {
  const fits = (v) => v.every((x) => x > -.0005 && x < 1.0005); let rgb = toRgb([L, c, h]);
  if (!fits(rgb)) { let a = 0, b = c; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; fits(toRgb([L, m, h])) ? a = m : b = m; } rgb = toRgb([L, a, h]); }
  return '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(1, gamma(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
// What the light on black parts becomes in any other colour.
const GLOW = { '#1F66FF': '#5F6972', '#1D5CF0': '#566069', '#1B419F': '#3C444B', '#22304F': '#2B3136' };
const FROM = toLch(C.blue), tints = new Map();
/** The main colour as it is used: white marks have to show on it, and it has to stand out from the ink. */
export function usable(color) { const [L, c, h] = toLch(color); return L >= .45 && L <= .74 ? color.toUpperCase() : toHex([Math.max(.45, Math.min(.74, L)), c, h]); }
/** Artwork in another main colour. Every shade keeps its place between black, the main colour and white. */
export function tint(art, color = C.blue) {
  const main = usable(color); if (main === C.blue) return art;
  if (!tints.has(main)) { if (tints.size > 40) tints.clear(); tints.set(main, new Map()); }
  const map = tints.get(main), to = toLch(main);
  return art.replace(/#[\dA-Fa-f]{6}(?=")/g, (hex) => {
    const key = hex.toUpperCase(); if (key === C.blue) return main;
    // Black parts stay a clean black: a colour laid thinly over black turns brown. Deep shades keep their strength and move in hue.
    if (!map.has(key)) { const [L, c] = toLch(key), up = (L - FROM[0]) / (1 - FROM[0]), down = (FROM[0] - L) / FROM[0]; map.set(key, c < (L < .75 ? .035 : .012) ? key : GLOW[key] ?? (L < .36 && c < .125 ? toHex([L, .012, FROM[2]]) : toHex(L < FROM[0] ? [to[0] - (FROM[0] - L) * .62, to[1], drift(to[2], -Math.min(1, down * 2.4))] : [to[0] + up * (1 - to[0]), c * to[1] / FROM[1], drift(to[2], Math.min(1, up * 1.4))]))); }
    return map.get(key);
  });
}
export function render(icon, { id = 'icon', size, moving = false, color, inner } = {}) {
  const s = new Blue(id); icon.draw(s); const out = tint(s.svg({ size, inner }), color);
  return moving ? out : out.replace(/ data-(?:n|at|k)="[^"]*"/g, '');
}
