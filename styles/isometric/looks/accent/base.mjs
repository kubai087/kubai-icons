// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Materials and drawing for the isometric style (2.5D). The rules are in GUIDE.md; this file
// implements them. Reuse it as it is: new icons only call these helpers.
import { plane, rrect, circle, arc, inset, project, shift, move, bez, tan, flip, cut, mix, lab, hex, f, pt, add, at } from '../../geometry.mjs';

export const PRESETS = { blue: '#2F6BFF', orange: '#FF7A1A', violet: '#7C4DFF', green: '#0FBF8C', red: '#FF4060' };

// How a pigment behaves in light. More passes (t > 0) absorb more: deeper and purer, never grey.
// A thinner coat (t < 0) absorbs less: lighter, with its hue kept.
export function absorb(hex, t) {
  const on = (c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, off = (c) => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
  return '#' + [1, 3, 5].map((i) => Math.round(255 * off(Math.max(.004, on(parseInt(hex.slice(i, i + 2), 16) / 255)) ** (1 + t))).toString(16).padStart(2, '0')).join('');
}
// A material: colours for a wall facing the top, the left and the right; a gradient for each
// possible near face; what an upright wall picks up at its foot; the hatch; the shadow it takes,
// as a soft spread and a tight contact.
export function materials(primary = PRESETS.blue, dark = false) {
  const C = PRESETS[primary] || primary;
  if (!/^#[\da-f]{6}$/i.test(C)) throw new Error(`Not a colour: ${C}. Use #rrggbb or one of ${Object.keys(PRESETS).join(', ')}.`);
  const A = (t) => absorb(C, t), lit = (t, w) => mix(A(t), '#FFFFFF', w), tint = (hex, t) => mix(hex, C, t), own = lab(C), hue = Math.atan2(own[2], own[1]), turn = Math.atan2(...lab(A(1)).slice(1).reverse());
  // A shadow is set by the colour it should end up as, so its hue stays that of the body however thin it lies.
  const near = (L, c, h = hue) => hex([L, c * Math.cos(h), c * Math.sin(h)]), ch = (s, i) => parseInt(s.slice(i, i + 2), 16);
  const stain = (base, want, op) => ['#' + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, ch(base, i) + (ch(want, i) - ch(base, i)) / op))).toString(16).padStart(2, '0')).join(''), op];
  const dusk = (base, dl, c, op) => stain(base, near(lab(base)[0] - dl, c, hue + Math.atan2(Math.sin(turn - hue), Math.cos(turn - hue)) * .5), op), chroma = Math.hypot(own[1], own[2]);
  // Light that came through the body: its own colour thinned with white to a set lightness, so it stays clear.
  const cast = (L) => mix('#FFFFFF', C, (1 - L) / (1 - own[0]));
  const black = dark ? { edge: [tint('#B4BAC8', .08), tint('#6C7387', .08)], T: tint('#8E95A6', .08), L: tint('#565D70', .08), R: tint('#363C4B', .08), top: [tint('#A0A7B6', .08), tint('#666E80', .08)], left: [tint('#6C7488', .08), tint('#474E60', .08)], right: [tint('#3E4555', .08), tint('#2A2F3C', .08)] }
    : { edge: [tint('#4C5262', .05), tint('#262A34', .06)], T: tint('#3B404E', .08), L: tint('#1A1D26', .06), R: '#08090D', top: [tint('#4A5060', .08), tint('#1E212B', .06)], left: [tint('#262A36', .07), tint('#101218', .05)], right: ['#0E1016', '#050609'] };
  return {
    C,
    main: { open: .28, edge: [lit(-.58, .24), lit(-.3, .04)], T: lit(-.3, .08), L: C, R: A(.34), top: [lit(-.42, .2), A(-.16)], left: [C, C, lit(-.22, .06)], right: [A(.22), A(.5)], foot: [C, 0], line: mix(A(1.8), '#0B0D16', .25), lineOp: .5, spread: dusk(C, .055, chroma * 1.06, .5), contact: dusk(C, .12, chroma * 1.02, .55) },
    lite: { edge: [lit(-.85, .68), lit(-.68, .3)], T: lit(-.66, .3), L: lit(-.56, .12), R: A(-.4), top: [lit(-.72, .5), lit(-.6, .16)], left: [lit(-.62, .26), A(-.5)], right: [A(-.42), A(-.28)], foot: [A(-.2), .3], line: C, lineOp: .6, spread: dusk(A(-.5), .07, chroma * .9, .5), contact: dusk(A(-.5), .15, chroma * .95, .55) },
    white: { edge: ['#FFFFFF', '#FFFFFF'], T: tint('#F8FAFD', .012), L: tint('#F2F5FA', .02), R: tint('#E0E5EF', .035), top: [tint('#EEF1F8', .025), '#FCFDFE'], left: [tint('#F8F9FD', .01), tint('#EBEFF7', .03)], right: [tint('#E4E9F2', .035), tint('#D6DDEA', .05)], foot: [A(-.3), .08], line: tint('#7D8AA8', .3), lineOp: .5, pool: cast(.915), spread: stain('#F8F9FC', near(.87, .056), .5), contact: stain('#F8F9FC', near(.72, .105), .55) },
    black: { ...black, line: '#FFFFFF', lineOp: .25, foot: [C, 0], spread: ['#000000', .4], contact: ['#000000', .4] },
    // Coloured acrylic: painted over what it covers, so its tones are purer than the lite ones.
    acrylic: { edge: [lit(-.9, .7), lit(-.6, .3)], T: lit(-.5, .1), L: A(-.3), R: A(.12), top: [lit(-.66, .34), lit(-.42, .04)], left: [A(-.42), A(-.16)], right: [A(0), A(.3)], foot: [A(.3), .3], line: C, lineOp: 0, spread: [C, .3], contact: [C, .5] },
    // What acrylic throws: light still passes, so its shadow is dyed rather than dark.
    dyed: { spread: dusk(C, .03, chroma, .5), contact: dusk(C, .1, chroma * .98, .6) },
    // What a black body throws on a white one: nothing to reflect, so no colour.
    plain: { pool: near(.91, .01), spread: stain('#F8F9FC', near(.87, .014), .5), contact: stain('#F8F9FC', near(.66, .016), .55) }
  };
}
// The hatch: one angle, one gap and one weight for the whole set.
const GAP = 2, WEIGHT = .5, SLOPE = Math.tan(Math.PI / 6);
// The chamfer every edge has, at its widest.
const EDGE = .7;
// Each face fades square to its long edge.
const AXIS = { left: [-.35, .94], right: [.35, .94], top: [.5, .87] };
// Mixed through OKLab, so a colour stays clean on its way to white or black.
const ramp = (cs) => cs.slice(1).flatMap((c, i) => [0, .25, .5, .75].map((t) => [(i + t) / (cs.length - 1), mix(cs[i], c, t)])).concat([[1, cs.at(-1)]]);

// A closed path of M, L and C in absolute coordinates, turned round if it runs the other way.
function clockwise(d) {
  return d.split(/(?=M)/).map((part) => {
    const segs = [...part.matchAll(/([MLC])([^MLCZ]*)/g)].map(([, k, s]) => [k, s.match(/-?[\d.]+/g).map(Number)]), ends = segs.map(([, n]) => n.slice(-2));
    let pts = [], area = 0; segs.forEach(([, n]) => { for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]); });
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    if (area >= 0) return part;
    let out = `M${ends.at(-1).join(' ')}`;
    for (let i = segs.length - 1; i > 0; i--) { const [k, n] = segs[i], to = ends[i - 1].join(' '); out += k === 'C' ? `C${n[2]} ${n[3]} ${n[0]} ${n[1]} ${to}` : `L${to}`; }
    return out + 'Z';
  }).join('');
}

/** Draws one icon. Bodies go back to front: what is drawn later covers what was drawn before. */
export class Scene {
  constructor(id, M, w = 1) { this.w = w; this.id = id; this.X = M; this.M = M; this.defs = []; this.body = []; this.n = 0; this.box = [1e9, 1e9, -1e9, -1e9]; this.panes = 0; this.below = []; this.names = []; this.skin = false; }
  uid() { return `${this.id}-${++this.n}`; }
  def(tag, attrs, inner) { const id = this.uid(); this.defs.push(`<${tag} id="${id}" ${attrs}>${inner}</${tag}>`); return id; }
  grad(a, b, stops) { return `url(#${this.def('linearGradient', `gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"`, stops.map(([o, c, op]) => `<stop offset="${+o.toFixed(3)}" stop-color="${c}"${op === undefined ? '' : ` stop-opacity="${op}"`}/>`).join(''))})`; }
  clip(d) { return `url(#${this.def('clipPath', '', `<path d="${d}" clip-rule="evenodd"/>`)})`; }
  matrix(pl) { const o = project(pl.o), u = project(pl.u), v = project(pl.v); return `matrix(${[...u, ...v, ...o].map(f).join(' ')})`; }
  raw(s) { this.body.push(s); return this; }
  see(p) { const b = this.box; b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }
  path(pl, contours) {
    return contours.map((c) => { let d = ''; c.forEach((s, i) => { const q = s.p.map((p) => project(at(pl, p))); if (!i) d += `M${pt(q[0])}`; d += s.line ? `L${pt(q[1])}` : `C${q.slice(1).map(pt).join(' ')}`; }); return d + 'Z'; }).join('');
  }
  bounds(pl, c) { const b = [1e9, 1e9, -1e9, -1e9]; for (const s of c) for (const t of [0, .25, .5, .75, 1]) { const [x, y] = project(at(pl, bez(s, t))); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; }

  // Visible stretches of a contour's wall, each one an exact closed path.
  runs(pl, c) {
    const normal = ([tu, tv]) => { const n = add(pl.u.map((a) => a * tv), pl.v, -tu), l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
    const faces = (t) => { const n = normal(t); return n[0] + n[1] + n[2]; };
    const pieces = [];
    for (const s of c) {
      if (s.line) { pieces.push({ s, on: faces(tan(s, 0)) > 1e-6 }); continue; }
      const g = (t) => { const [a, b] = tan(s, t); return b * (pl.u[0] + pl.u[1] + pl.u[2]) - a * (pl.v[0] + pl.v[1] + pl.v[2]); };
      const cuts = []; for (let i = 0; i < 23; i++) { let a = i / 23, b = (i + 1) / 23; if (g(a) * g(b) < 0) { for (let k = 0; k < 30; k++) { const m = (a + b) / 2; g(a) * g(m) <= 0 ? b = m : a = m; } cuts.push((a + b) / 2); } }
      let rest = s, done = 0; for (const t of cuts) { const [l, r] = cut(rest, (t - done) / (1 - done)); pieces.push({ s: l }); rest = r; done = t; } pieces.push({ s: rest });
    }
    for (const p of pieces) p.on ??= faces(tan(p.s, .5)) > 0;
    const first = pieces.findIndex((p, i) => p.on && !pieces[(i + pieces.length - 1) % pieces.length].on), runs = [];
    if (first < 0) return { runs: [], normal };
    for (let i = 0, cur = null; i < pieces.length; i++) { const p = pieces[(first + i) % pieces.length]; if (p.on) { cur ??= (runs.push([]), runs.at(-1)); cur.push(p.s); } else cur = null; }
    return { runs, normal };
  }

  bound(pl, c) { const b = this.bounds(pl, c); this.see([b[0], b[1]]); this.see([b[2], b[3]]); }
  // Closed path of a wall: a stretch of the contour, swept back.
  sweep(pl, back, run) {
    const A = (p) => pt(project(at(pl, p))), B = (p) => pt(project(add(at(pl, p), back)));
    let d = `M${A(run[0].p[0])}`;
    for (const s of run) d += (s.line ? 'L' : 'C') + s.p.slice(1).map(A).join(' ');
    d += `L${B(run.at(-1).p.at(-1))}`;
    for (const s of run.slice().reverse()) d += (s.line ? 'L' : 'C') + s.p.slice(0, -1).reverse().map(B).join(' ');
    for (const s of run) for (const t of [0, .25, .5, .75, 1]) { const p = at(pl, bez(s, t)); this.see(project(p)); this.see(project(add(p, back))); }
    return d + 'Z';
  }
  /** Runs fn and returns what it drew, instead of adding it to the icon. */
  group(fn) { const keep = this.body; this.below.push(keep); this.body = []; fn(); const s = this.body.join(''); this.body = keep; this.below.pop(); return s; }
  // Artwork that lies flat on a plane.
  decal(pl, c, fill) { const cs = Array.isArray(c[0]) ? c : [c]; return this.raw(`<path d="${this.path(pl, cs)}" fill="${fill}" fill-rule="evenodd"/>`); }
  /** Straight lines on a plane, each a list of [u, v] points, as one <path> to give a stroke. */
  trace(pl, ...lines) { return `<path d="${lines.map((l) => 'M' + l.map((p) => pt(project(at(pl, p)))).join('L')).join('')}"/>`; }
  /** Lines on a plane, as path data in the plane's own axes: u right, v up on a wall. */
  stroke(pl, d, color, w) { return this.raw(`<path d="${d}" transform="${this.matrix(pl)}" fill="none" stroke="${color}" stroke-width="${f(w * this.w)}" stroke-linecap="round" stroke-linejoin="round"/>`); }

  /** A gradient fitted to a path along an axis. */
  along(d, [ax, ay], stops) {
    const n = d.match(/-?[\d.]+/g).map(Number), l = Math.hypot(ax, ay), x = ax / l, y = ay / l; let a = 1e9, b = -1e9, cx = 0, cy = 0;
    for (let i = 0; i < n.length; i += 2) { const k = n[i] * x + n[i + 1] * y; a = Math.min(a, k); b = Math.max(b, k); cx += n[i]; cy += n[i + 1]; }
    cx /= n.length / 2; cy /= n.length / 2; const m = cx * x + cy * y, P = (k) => [cx + x * (k - m), cy + y * (k - m)];
    return this.grad(P(a), P(b), stops);
  }
  /** A blur that works on no more than it has to: what shows of `art` inside `face`, and the reach of
   *  the blur around it. Each frame of a motion draws every blur again, so its area is what it costs. */
  soft(s, art, { face, more = 0 } = {}) {
    const box = (text) => { const n = text.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    const paths = (v) => [...v.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(' ') || v, a = box(paths(art)).map((v, i) => i < 2 ? v - more : v + more), b = face ? box(face) : a, m = s * 3 + .5;
    const [x, y, X, Y] = [Math.max(a[0], b[0]) - m, Math.max(a[1], b[1]) - m, Math.min(a[2], b[2]) + m, Math.min(a[3], b[3]) + m];
    return `url(#${this.def('filter', `filterUnits="userSpaceOnUse" x="${f(x)}" y="${f(y)}" width="${f(Math.max(1, X - x))}" height="${f(Math.max(1, Y - y))}"`, `<feGaussianBlur stdDeviation="${s}"/>`)})`;
  }
  // One path whose parts all turn the same way: browsers may lose a piece when they join several paths that nearly coincide.
  clipTo(ds) { return `clip-path="url(#${this.def('clipPath', '', `<path d="${ds.map(clockwise).join('')}"/>`)})"`; }
  hatch(ds, stroke, op) {
    if (!this.lines) {
      let d = ''; for (let x = -190; x < 100; x += GAP * this.w / Math.cos(Math.PI / 6)) d += `M${f(x)} 95L${f(x + 205 * SLOPE)} -110`;
      this.lines = this.def('path', `d="${d}"`, '');
    }
    return `<g ${this.clipTo(ds)}><use href="#${this.lines}" stroke="${stroke}" stroke-width="${f(WEIGHT * this.w)}" stroke-opacity="${op}"/></g>`;
  }
  /** Draws the rim of a hatched wall over in its own fills. */
  margin(d, ...fills) { return `<g ${this.clipTo([d])}>${fills.filter(Boolean).map((c) => `<path d="${d}" stroke="${c}" stroke-width="${f(1.8 * this.w)}" stroke-linejoin="round"/>`).join('')}</g>`; }
  /** The visible walls, coloured by the way they face, so a bend turns without an edge. */
  sides(pl, contour, depth, M, hatched) {
    const back = pl.n.map((v) => -v * depth), e = project(back), l = Math.hypot(...e), px = [-e[1] / l, e[0] / l], dot = (p) => p[0] * px[0] + p[1] * px[1];
    const { runs, normal } = this.runs(pl, contour);
    return runs.map((run) => {
      const d = this.sweep(pl, back, run), stops = [], lines = [];
      for (const s of run) for (const t of s.line ? [0, 1] : [0, .2, .4, .6, .8, 1]) {
        const raw = normal(tan(s, Math.min(.999, Math.max(.001, t)))), rim = Math.max(0, -raw[1]) * .7, n = raw.map((v) => Math.max(0, v) ** 2), q = n[0] + n[1] + n[2], [r, , up] = n.map((v) => v / q), k = dot(project(at(pl, bez(s, t))));
        stops.push([k, mix(up > .999 ? M.T : mix(M.L, M.R, r / (1 - up) * (1 - rim)), M.T, up)]); lines.push([k, M.line, r ** 1.5]);
      }
      if (stops[0][0] > stops.at(-1)[0]) { stops.reverse(); lines.reverse(); }
      const a = stops[0][0], b = stops.at(-1)[0], o = project(at(pl, run[0].p[0])), m = dot(o), P = (k) => [o[0] + px[0] * (k - m), o[1] + px[1] * (k - m)], fit = (list) => this.grad(P(a), P(b), list.map(([k, ...c]) => [(k - a) / (b - a || 1), ...c]));
      const fill = fit(stops); let art = `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width=".25" stroke-linejoin="round"/>`;
      // Away from the near face a wall opens up a little, as if light came from behind.
      if (pl.side !== 'top' && M.open) { const o2 = project(at(pl, run[0].p[0])), far = [o2[0] + e[0], o2[1] + e[1]]; art += `<path d="${d}" fill="${this.grad(o2, far, [[0, M.T, 0], [1, M.T, M.open]])}"/>`; }
      if (pl.side === 'top' && M.foot[1]) art += `<path d="${d}" fill="${this.along(d, [0, 1], [[0, M.foot[0], 0], [.25, M.foot[0], 0], [1, M.foot[0], M.foot[1]]])}"/>`;
      // The lines gather at the foot of a wall, or at its near edge, and thin out from there.
      if (hatched) art += this.hatch([d], fit(lines.map(([k, c, o]) => { const t = (k - a) / (b - a || 1); return [k, c, +(o * (pl.side === 'top' ? 1 - t * .8 : .15 + t * .85)).toFixed(3)]; })), M.lineOp);
      // A margin keeps the ends of the lines off the outline, which would look frayed.
      if (hatched) art += this.margin(d, fill);
      return { d, art, key: Math.max(...run.map((s) => at(pl, s.p[0]).reduce((x, y) => x + y))) };
    }).sort((x, y) => x.key - y.key);
  }
  /** A body: `contour` is its near face, and it runs `depth` back from there. mat: main, lite, white or
   *  black. hatch: the faces with diagonal lines, of right, left and top; the shaded right side as a
   *  rule. Returns the silhouette, a list of paths; the first is the near face. */
  form(pl, contour, depth, mat, { holes = [], hatch = [], open = false } = {}) {
    const M = this.X[mat], box = contour.flatMap((s) => s.p), span = (i) => Math.max(...box.map((p) => p[i])) - Math.min(...box.map((p) => p[i]));
    // The chamfer: the near face is drawn in, and the walls start as far behind it.
    const e = Math.min(EDGE * this.w, depth * .3, Math.min(span(0), span(1)) * .07), near = inset(contour, e), behind = shift(pl, -e);
    const cut = holes.map((h) => this.path(pl, [h])), cap = this.path(pl, [near]) + cut.join(''), rim = this.path(behind, [contour]), faces = [].concat(hatch), walls = this.sides(behind, contour, depth - e, M, faces.includes('right')), n = this.bounds(behind, contour);
    this.bound(behind, contour); this.bound(pl, near);
    holes.forEach((h, i) => {
      const art = `<path d="${cut[i]}" fill="${M.R}"/><g clip-path="${this.clip(cut[i])}">${this.sides(pl, flip(h), depth, M).map((w) => w.art).join('')}</g>`;
      // An open hole shows what is behind the body: only the wall between its near and its far edge is drawn.
      this.raw(open ? `<g clip-path="${this.clip(cut[i])}"><g clip-path="url(#${this.def('clipPath', '', `<path d="${cut[i]}${this.path(shift(pl, -depth), [h])}" clip-rule="evenodd"/>`)})">${art}</g></g>` : art);
    });
    this.raw(walls.map((w) => w.art).join(''));
    const shine = this.grad([n[0], n[1]], [n[2], n[1]], pl.side === 'top' ? [[0, M.T], [.42, M.edge[0]], [.6, M.edge[0]], [1, M.edge[1]]] : [[0, M.L], [.65, M.edge[0]], [.9, M.edge[0]], [1, M.edge[1]]]);
    this.raw(`<path d="${rim}${cut.join('')}" fill="${shine}" fill-rule="evenodd"/><path d="${rim}" stroke="${shine}" stroke-width=".25" stroke-linejoin="round"/>`);
    this.raw(`<path d="${cap}" fill="${this.along(cap, AXIS[pl.side], ramp(M[pl.side]))}" fill-rule="evenodd"/>`);
    if (faces.includes(pl.side)) this.raw(this.hatch([cap], M.line, M.lineOp));
    return [this.path(pl, [near]), rim, ...walls.map((w) => w.d)];
  }
  /** Groups what fn draws under a name, so that motion can move it. Returns what fn returns. */
  part(name, fn) { let out; this.names.push(name); this.marks(name); const art = this.group(() => { out = fn(); }); this.names.pop(); this.raw(`<g data-n="${name}">${art}</g>`); return out; }
  marks() {}
  /** Runs fn and throws the drawing away. */
  dry(fn) { const { lines, panes } = this, n = this.defs.length; let out; this.group(() => { out = fn(); }); this.defs.length = n; this.lines = lines; this.panes = panes; return out; }
  /** A part that slides out of what holds it, along a direction on screen, by up to `far`. draw(more)
   *  draws the body with `more` length on its hidden end; a clip, a hair wider than the body so as not to
   *  thin its edges, keeps that end out of sight. */
  slide(name, [x, y], far, draw) {
    const seen = this.dry(() => draw(0)), box = [...this.box], steps = Array.from({ length: Math.ceil(far) + 1 }, (_, i) => [[x * i - y * .5, y * i + x * .5], [x * i + y * .5, y * i - x * .5]]).flat();
    const shapes = seen.map((d) => this.def('path', `d="${d}"`, '')), clip = this.def('clipPath', '', steps.flatMap(([a, b]) => shapes.map((id) => `<use href="#${id}" transform="translate(${f(a)} ${f(b)})"/>`)).join(''));
    this.raw(`<g clip-path="url(#${clip})">${this.group(() => this.part(name, () => draw(far)))}</g>`);
    this.box = box;
    return seen;
  }
  /** A box standing at (x, y, z), w along x, d along y, h high. */
  block(x, y, z, w, d, h, r, mat, o) { return this.form(plane('top', [x, y, z + h]), rrect(0, 0, w, d, r), h, mat, o); }
  /** A cylinder standing at (x, y, z). hatch: true for lines on its shaded side. */
  disc(x, y, z, r, h, mat, { hatch, ...o } = {}) { return this.form(plane('top', [x, y, z + h]), circle(0, 0, r), h, mat, { ...o, hatch: hatch ? 'right' : [] }); }
  /** A body turned about an axis, such as a bottle, a cone or a ball. pl: the plane of its foot, whose
   *  origin is on the axis; the body grows along the normal. outline: from profile(). hatch: true for
   *  lines on its shaded side. Returns the silhouette. */
  turn(pl, outline, mat, { hatch } = {}) {
    const M = this.X[mat], [fu, fv, fn] = [pl.u, pl.v, pl.n].map((d) => d[0] + d[1] + d[2]), R2 = Math.hypot(fu, fv) / Math.max(.01, fn), front = Math.atan2(fv, fu), out = [], face = { top: 'T', left: 'L', right: 'R' }[pl.side];
    const P = (r, h, a) => project(at(shift(pl, h), [r * Math.cos(front + a), r * Math.sin(front + a)]));
    const ring = (r, h, from, to) => arc(0, 0, r, front + from, front + to).map((s) => 'C' + s.p.slice(1).map((p) => pt(project(at(shift(pl, h), p)))).join(' ')).join('');
    // The silhouette touches every ring, so a ring's own direction is the exact tangent there.
    const through = (ms, way) => ms.slice(1).map((m, i) => {
      const l = ms[i], a = P(l.r, l.h, way * l.a), b = P(m.r, m.h, way * m.a), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const along = (n) => { const o = P(0, 0, 0), q = P(1, 0, way * n.a + Math.PI / 2), x = q[0] - o[0], y = q[1] - o[1], k = (x * dx + y * dy < 0 ? -1 : 1) * len / 3 / (Math.hypot(x, y) || 1); return [x * k, y * k]; }, u = along(l), v = along(m);
      return len < .01 ? '' : `C${pt([a[0] + u[0], a[1] + u[1]])} ${pt([b[0] - v[0], b[1] - v[1]])} ${pt(b)}`;
    }).join('');
    // Where the outline leans by more than the view does, a ring shows whole or not at all.
    const limit = Math.atan(R2), runs = [], turnAt = (m) => Math.acos(Math.max(-1, Math.min(1, Math.tan(Math.max(-1.5, Math.min(1.5, m.lean))) / R2))), mark = (s, t) => { const [r, h] = bez(s, t), [dr, dh] = tan(s, Math.min(.999, Math.max(.001, t))); return { r, h, lean: Math.atan2(dr, dh) }; };
    const marks = outline.flatMap((s) => {
      const ts = s.line ? [0, 1] : Array.from({ length: 11 }, (_, i) => i / 10), past = (t) => Math.abs(mark(s, t).lean) >= limit;
      // The exact point where the sides close, then enough points for an even turn up to it.
      if (!s.line) for (let i = 10; i > 0; i--) if (past(ts[i]) !== past(ts[i - 1])) { let [a, b] = [ts[i - 1], ts[i]]; for (let n = 0; n < 24; n++) { const m = (a + b) / 2; past(m) === past(a) ? a = m : b = m; } ts.splice(i, 0, a, b); }
      if (!s.line) for (let i = 1; i < ts.length; i++) while (ts[i] - ts[i - 1] > 1e-6 && !past(ts[i]) && !past(ts[i - 1]) && Math.abs(turnAt(mark(s, ts[i])) - turnAt(mark(s, ts[i - 1]))) > .3) ts.splice(i, 0, (ts[i] + ts[i - 1]) / 2);
      return ts.map((t) => mark(s, t));
    });
    marks.forEach((m, i) => {
      const last = marks[i - 1], kind = Math.abs(m.lean) < limit ? 'side' : m.lean < 0 ? 'flat' : 'under', crease = !last || Math.abs(m.lean - last.lean) > .3;
      const run = runs.at(-1);
      if (run && !crease && run.kind === kind) run.of.push(m);
      else { if (run && !crease && run.kind === 'side') run.of.push(m); runs.push({ kind, of: !crease && kind === 'side' ? [last, m] : [m], crease }); }
    });
    const colour = (a) => { const c = Math.cos(front + a), d = Math.sin(front + a), n = pl.u.map((v, i) => Math.max(0, v * c + pl.v[i] * d) ** 2), q = n[0] + n[1] + n[2] || 1, up = n[2] / q; return [mix(up > .999 ? M.T : mix(M.L, M.R, n[0] / q / (1 - up)), M.T, up), (n[0] / q) ** 1.5]; };
    const cap = (r, h) => { const p = shift(pl, h), d = this.path(p, [circle(0, 0, r)]); this.bound(p, circle(0, 0, r)); this.raw(`<path d="${d}" fill="${this.along(d, AXIS[pl.side], ramp(M[pl.side]))}"/>`); out.push(d); };
    for (const { kind, of, crease } of runs) {
      if (kind === 'flat' && crease && of[0].r > .01) cap(of[0].r, of[0].h);
      if (kind !== 'side' || of.length < 2) continue;
      const pts = of.map((m) => ({ ...m, a: turnAt(m) })), A = pts[0], Z = pts.at(-1), wide = Math.max(...pts.map((m) => m.r));
      const d = `M${pt(P(A.r, A.h, -A.a))}${A.r > .01 ? ring(A.r, A.h, -A.a, A.a) : ''}${through(pts, 1)}${Z.r > .01 && Z.a < 3.1 ? ring(Z.r, Z.h, Z.a, Math.PI * 2 - Z.a) : ''}${through([...pts].reverse(), -1)}Z`;
      for (const m of [A, Z, pts.find((m) => m.r === wide)]) this.bound(shift(pl, m.h), circle(0, 0, m.r));
      const turns = [-90, -45, -20, 0, 20, 45, 90].map((v) => v * Math.PI / 180), ends = [P(wide, A.h, -Math.PI / 2), P(wide, A.h, Math.PI / 2)], fit = (list) => this.grad(...ends, list);
      const fill = fit(turns.map((a) => [(Math.sin(a) + 1) / 2, colour(a)[0]])), lit = pts.map((m) => Math.max(0, -Math.sin(m.lean)) ** 2);
      let light, art = `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width=".25" stroke-linejoin="round"/>`;
      if (Math.max(...lit) > .02) { const a = P(0, A.h, 0), z = P(0, Z.h, 0); light = this.grad(a, z, pts.map((m, i) => [(m.h - A.h) / (Z.h - A.h), M[face], +lit[i].toFixed(2)])); art += `<path d="${d}" fill="${light}" stroke="${light}" stroke-width=".25" stroke-linejoin="round"/>`; }
      if (hatch) art += this.hatch([d], fit(turns.map((a) => [(Math.sin(a) + 1) / 2, M.line, +colour(a)[1].toFixed(2)])), M.lineOp);
      if (hatch) art += this.margin(d, fill, light);
      this.raw(art); out.push(d);
    }
    const end = marks.at(-1); if (end.r > .01) cap(end.r, end.h);
    return out;
  }
  /** A hollow cut into a face: its far walls in the material around it, a floor, the shade of the
   *  near lip on that floor and a fine light on the edge across from it. Returns the opening. */
  recess(pl, contour, depth, mat, floor, { shade = mat, op = 1 } = {}) {
    const M = this.X[mat], S = this.X[shade], W = this.X[mat === 'white' ? 'plain' : mat].spread, hole = this.path(pl, [contour]), down = shift(pl, -depth), base = this.path(down, [contour]), b = this.bounds(pl, contour);
    const walls = this.sides(pl, flip(contour), depth, { ...M, foot: [M.foot[0], 0] }).map((w) => w.art + `<path d="${w.d}" fill="${W[0]}" opacity="${f(W[1] * .5 * op)}"/>`).join('');
    const lit = (n) => `M-200-200h400v400h-400z${this.path(down, [move(contour, depth * n, -depth * n)])}`, layer = (n, [color, o], blur) => `<path d="${lit(n)}" fill="${color}" fill-rule="evenodd" opacity="${f(o * op)}" filter="${this.soft(blur, base)}"/>`;
    this.raw(`<g clip-path="${this.clip(hole)}"><path d="${hole}" fill="${M.R}"/>${walls}<g clip-path="${this.clip(base)}"><path d="${base}" fill="${floor}"/>${layer(.5, S.spread, Math.max(.8, depth * .6))}${layer(.2, S.contact, Math.max(.4, depth * .2))}</g></g>`);
    const edge = this.grad([b[0], b[1]], [b[2], b[3]], [[.45, '#FFFFFF', 0], [1, '#FFFFFF', .5]]);
    this.raw(`<path d="${hole}" fill="none" stroke="${edge}" stroke-width="${f(.5 * this.w)}"/>`);
    return hole;
  }
  /** An acrylic body over the artwork that `behind` draws. What it covers shows through softened
   *  and dyed, never clear; a fine light runs along the edge of its near face. With a name it can
   *  move: shift `name` and, by the opposite amount, `name-held`, so what it covers stays put. The softened
   *  copy leaves out the blurs of the shadows in it, since a blur within a blur costs the most.
   *  For a turned body, give a function that draws it in 'acrylic' in place of the contour: acrylic(behind, draw, options). */
  acrylic(behind, pl, contour, depth, o) {
    const turned = typeof pl === 'function', { clear = .3, frost = 1.1, name } = (turned ? contour : o) ?? {};
    const art = this.group(behind); let body; this.panes++;
    this.skin = true; const skin = this.group(() => { body = turned ? pl() : this.form(pl, contour, depth, 'acrylic'); }); this.skin = false;
    const held = `<g filter="${this.soft(frost, body.join(' '), { more: name ? 4 : 0 })}">${art.replace(/ filter="[^"]*"/g, '')}</g>`, lid = () => this.raw(`<g ${this.clipTo(body)}>${body.map((d) => `<path d="${d}" fill="#FFFFFF"/>`).join('')}${name ? `<g data-n="${name}-held">${held}</g>` : held}<g opacity="${1 - clear}">${skin}</g></g>`);
    this.raw(art); if (name) this.part(name, lid); else lid();
    return body;
  }
  /** What a contour covers as it slides across its plane. */
  swept(pl, contour, x, y) {
    const P = (p, x, y) => pt(project(at(pl, [p[0] + x, p[1] + y])));
    // One quad a chord: a longer strip would cross itself where the contour turns back.
    const side = contour.map((s) => { const p = (s.line ? [0, 1] : [0, .25, .5, .75, 1]).map((t) => bez(s, t)); return p.slice(1).map((q, i) => `M${P(p[i], 0, 0)}L${P(q, 0, 0)}L${P(q, x, y)}L${P(p[i], x, y)}Z`); }).flat();
    return [this.path(pl, [contour]), this.path(pl, [move(contour, x, y)]), ...side].map((d) => `<path d="${d}"/>`).join('');
  }
  /** Bodies set on a white face, each [plane, foot contour, reach, tone, draw, name]. reach: how far its
   *  shadow goes. tone: 'white', or 'plain' under a black body. draw returns the silhouette. A name
   *  lets the body move, with its shadow as `name-pool`.
   *  The shadow is drawn for legibility, not for truth: one pale, wide pool in the hue of the body,
   *  which clears to white before it meets the outline, so the two never run together. It falls to the
   *  front and the right only; all round, it would read as a glow. Every shadow lies under every
   *  body. Returns the silhouettes. */
  rest(face, ...bodies) {
    const { between = '' } = this; this.between = '';
    const before = []; this.below.push(before); const drawn = bodies.map(([, , , , draw, name]) => { let all; const art = this.group(() => { if (name) this.names.push(name); all = draw(); if (name) this.names.pop(); }); before.push(art); return { all, art }; }); this.below.pop();
    const named = (name, art) => name ? `<g data-n="${name}">${art}</g>` : art;
    // Bodies that have no name and the same reach share one blur: to Safari each blur costs about the same, whatever its size.
    const sets = []; bodies.forEach(([, , n, , , name], i) => { const set = !name && sets.find((s) => !s.name && s.n === n); set ? set.of.push(i) : sets.push({ name, n, of: [i] }); });
    const pools = sets.map(({ name, n, of }) => {
      const art = of.map((i) => { const [pl, c, , tone] = bodies[i]; return `<g fill="${this.X[tone].pool}">${(pl.side === 'top' ? [[1.5, -1.1], [-.35, .6], [1, 1]] : [[1, -1.3], [.2, -1.3]]).map(([x, y]) => this.swept(pl, c, x * n, y * n)).join('')}</g>`; }).join('');
      return named(name && `${name}-pool`, `<g filter="${this.soft(Math.max(1, n * .42), art, { face, more: 2 })}">${art}</g>`);
    });
    const clear = sets.map(({ name, n, of }) => {
      const art = of.map((i) => drawn[i].all.map((d) => `<path d="${d}"/>`).join('')).join(''), w = Math.max(1.3, n * .44);
      return named(name, `<g filter="${this.soft(Math.max(.5, n * .2), art, { face, more: w / 2 + 4 })}" fill="#FAFBFE" stroke="#FAFBFE" stroke-width="${f(w)}" stroke-linejoin="round">${art}</g>`);
    });
    this.raw(`<g clip-path="${this.clip(face)}">${pools.join('')}${clear.join('')}</g>${between}${drawn.map((d, i) => named(bodies[i][5], d.art)).join('')}`);
    return drawn.map((d) => d.all);
  }
  /** The shadow of a black or white body on a coloured face, as in a studio: a large soft source up on
   *  the left, a fill on the right and one behind. Their shadows melt into a wide soft ring, leaning
   *  away from the main source, over a narrow dark contact. [du, dv]: how high the body stands off.
   *  mat: the material of the face, or 'dyed' under acrylic. */
  cast(face, pl, contour, [du, dv], mat) {
    const M = this.X[mat], size = Math.hypot(du, dv), swept = (x, y) => this.swept(pl, contour, x, y);
    const [[key, fill, back], [soft, so], [dark, co]] = [pl.side === 'top' ? [[1.05, -1.05], [-.7, .7], [.75, .75]] : [[.75, -1.1], [-.7, -.6], [0, -1.2]], M.spread, M.contact];
    const source = ([x, y], op) => `<g opacity="${f(op)}">${swept(x * size, y * size)}</g>`, art = source(key, so) + source(fill, so * .6) + source(back, so * .7), foot = this.path(pl, [contour]);
    return this.raw(`<g clip-path="${this.clip(face)}"><g filter="${this.soft(Math.max(1.2, size * .62), art, { face, more: size * .2 })}" fill="${soft}" stroke="${soft}" stroke-width="${f(size * .35)}" stroke-linejoin="round">${art}</g>`
      + `<g filter="${this.soft(Math.max(.5, size * .15), foot, { face })}" opacity="${co}" fill="${dark}"><path d="${foot}"/></g></g>`);
  }
  // A stand is a thin plate under its top face, which lies h + 4 up. One of 9 or more is a housing of its
  // own, with room for lamps and sockets, and keeps its full height.
  plate(h) { return h < 9 ? [h - 2.8, 3.4, 3.6] : [0, 4, h]; }
  /** The stand every object shares: a white plate on a thin black sole. Returns its top face. */
  stand(x, y, w, d, r, { h = 8, hatch } = {}) {
    const [z, sole, thick] = this.plate(h), e = 2.2;
    this.block(x + e, y + e, z, w - e * 2, d - e * 2, sole, Math.max(2, r - e), 'black');
    return this.block(x, y, h + 4 - thick, w, d, thick, r, 'white', { hatch })[0];
  }
  /** The same stand, round: for a body that is round itself. r: its radius. */
  plinth(x, y, r, { h = 5, hatch } = {}) {
    const [z, sole, thick] = this.plate(h);
    this.disc(x, y, z, r - 2.2, sole, 'black');
    return this.disc(x, y, h + 4 - thick, r, thick, 'white', { hatch })[0];
  }
  // A low or a narrow icon covers less of the canvas than a full one, so it may reach further out.
  svg({ size = 128 } = {}) {
    const b = this.box, w = b[2] - b[0], h = b[3] - b[1], fit = Math.min(111, 101 + 30 * (1 - Math.min(w, h) / Math.max(w, h))), k = Math.min(1.25, fit / Math.max(w, h)), x = 64 - (b[0] + b[2]) / 2 * k, y = 64 - (b[1] + b[3]) / 2 * k;
    this.scale = k; return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128" fill="none"><defs>${this.defs.join('')}</defs><g transform="translate(${f(x)} ${f(y)}) scale(${+k.toFixed(3)})">${this.body.join('')}</g></svg>`;
  }
}

/** An icon as SVG text. primary: a hex colour or the name of a preset. dark: for a dark page, where the
 *  black parts turn slate. id: keeps the ids of several icons on one page apart. moving: keep the names
 *  that motion needs. */
export function render(icon, { id = 'icon', size, primary, dark, moving = false } = {}) {
  const s = new Scene(id, materials(primary, dark));
  icon.draw(s);
  return moving ? s.svg({ size }) : s.svg({ size }).replace(/ data-(?:n|at)="[^"]*"/g, '');
}
