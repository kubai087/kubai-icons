// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Line-art material for the isometric icons: fine outlines, flat pale greys, and a texture that
// marks the shaded side: a hatch, a grid of dots or a dither of small blocks, one of them per icon.
// Hatch lines end exactly on the outline of a surface, and dots keep clear of it.
import { plane, rrect, circle, project, shift, bez, tan, cut, flip, f, pt, add, at } from '../../geometry.mjs';

// The accent: its tones on a top, a left and a right wall and inside, the colour of its hatch, and a lamp that is on.
export const ACCENTS = {
  yellow: { label: '黄色', tones: ['#FFFDF3', '#FFF8DC', '#FFF8DC', '#FFF0C0'], mark: '#E6CF85', block: '#F5E3A4', lit: '#FFDE6B' },
  green: { label: '荧光绿', tones: ['#FAFFF0', '#F1FDDA', '#F1FDDA', '#E4F8BC'], mark: '#BBD98A', block: '#D3EAA6', lit: '#CDF25E' }
};
/** How much wider lines and textures are for the size an icon is shown at, in pixels: 1 at 128, more below it and less above. */
export const weight = (size = 128) => (128 / Math.max(24, Math.min(512, size))) ** .85;
export const TEXTURES = { hatch: '斜线', dots: '点阵', dither: 'Dither' };
export const DEFAULTS = { gap: 1.6, hair: .4, line: .6, rim: 1.6, tint: true, accent: 'green', texture: 'mix' };

// The fills of a surface by tone: lit, middle, shaded, deepest.
const GREYS = { paper: ['#FFFFFF', '#F6F7F8', '#F6F7F8', '#E3E6E8'], soft: ['#F8F9FA', '#EFF1F3', '#EBEEF0', '#D3D7DB'], stone: ['#E9ECEE', '#DADEE1', '#D5D9DD', '#C0C6CB'], glass: ['#FFFFFF', '#F1F3F5', '#E6E9EC', '#DDE1E4'], deep: ['#7B848B', '#57616A', '#3D464E', '#3D464E'] };
export const palette = (o = DEFAULTS) => ({ ...GREYS, ink: '#3F484F', hatch: '#A0A8AE', block: '#C3C9CD', pop: ACCENTS[o.accent]?.tones ?? GREYS.soft, popMark: ACCENTS[o.accent]?.mark, popBlock: ACCENTS[o.accent]?.block });

// The material that is laid flat, without hatching.
const solid = (mat) => mat === 'deep';
const size = (v) => Math.hypot(...v);
const samples = (s, n = 12) => s.line ? [0, 1] : Array.from({ length: n + 1 }, (_, i) => i / n);
// How much a surface turns from the light, by its normal: 0 for a top, about .2 for a left wall, 1
// for a right wall, and more where it faces down.
const away = ([x, y, z]) => { const h = Math.hypot(x, y), a = Math.atan2(y, x); return h * (a <= 0 ? 1 : 1 - .8 * Math.min(1, a / (Math.PI / 2))) - z * .6; };
const LIFT = { paper: 0, soft: .3, pop: .3, stone: .3, glass: .3, deep: 0 }, STEPS = [.42, .7];
const levelOf = (S, mat) => solid(mat) ? (S < .1 ? 0 : S < .6 ? 1 : 2) : S >= STEPS[1] ? 2 : S + LIFT[mat] >= STEPS[0] ? 1 : 0;
// A wall is hatched only where it turns to the right; a white one has no tone between lit and shaded.
const toneOf = (n, mat) => { const l = levelOf(away(n), mat); return solid(mat) ? l : l === 2 && n[0] < .45 ? 1 : l === 1 && mat === 'paper' ? 0 : l; };
// The one direction of the hatch on screen: the diagonal of a right wall.
const WAY = [.5, -.866];
// The axes of the dots and blocks on screen are those of a right wall, so a block is a square lying on it.
const SLOPE = 1 / Math.sqrt(3), RUN = Math.sqrt(3) / 2;
const toWall = ([x, y]) => [x / RUN, y + x * SLOPE], toScreen = ([i, j]) => [i * RUN, j - i / 2];
// The order in which the blocks of a 4 by 4 tile fill up as a tone gets darker.
const ORDER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// How far a point lies inside a region of rings, negative outside, as a function. Distances beyond `far` may come out as
// `far`: the sides are sorted into rows by height, and a point is only held against those within reach of its row.
const depthIn = (A, far) => {
  const sides = A.flatMap((g) => g.map(([ax, ay], j) => { const [bx, by] = g[(j + 1) % g.length], dx = bx - ax, dy = by - ay; return { ax, ay, by, dx, dy, l: dx * dx + dy * dy, x0: Math.min(ax, bx) - far, x1: Math.max(ax, bx) + far, y0: Math.min(ay, by) - far, y1: Math.max(ay, by) + far }; }));
  const low = Math.min(...sides.map((s) => s.y0)), tall = (Math.max(...sides.map((s) => s.y1)) - low) / 48 || 1, row = (y) => Math.max(0, Math.min(47, Math.floor((y - low) / tall))), rows = Array.from({ length: 48 }, () => []);
  for (const s of sides) for (let k = row(s.y0); k <= row(s.y1); k++) rows[k].push(s);
  return ([x, y]) => {
    let inside = false, near = far;
    for (const { ax, ay, by, dx, dy, l, x0, x1, y0, y1 } of rows[row(y)]) {
      if (ay > y !== by > y && x < ax + dx * (y - ay) / dy) inside = !inside;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; near = Math.min(near, Math.hypot(ax + dx * t - x, ay + dy * t - y));
    }
    return inside ? near : -near;
  };
};

export class Scene {
  constructor(id, o, k = 1) {
    this.id = id; this.o = o; this.k = k; this.P = palette(o); this.defs = []; this.body = []; this.n = 0; this.span = this.last = null; this.box = [1e9, 1e9, -1e9, -1e9];
    const m = this.m = weight(o.size); this.gap = o.gap * m / k; this.hair = o.hair * m / k; this.outer = o.line * m / k; this.inner = o.line * .68 * m / k; this.rim = o.rim * m / k;
  }
  raw(s) { this.body.push(s); return this; }
  /** Runs fn and returns what it drew, in place of adding it to the icon. */
  group(fn) { const keep = this.body; this.body = []; fn(); const s = this.body.join(''); this.body = keep; return s; }
  see([x, y]) { const b = this.box; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
  cutTo(d) { const id = `${this.id}-${++this.n}`; this.defs.push(`<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath>`); return `clip-path="url(#${id})"`; }

  // ---- paths
  piece(pl, segs, { back, join } = {}) {
    const Q = (p) => pt(project(back ? add(at(pl, p), back) : at(pl, p)));
    return `${join ? 'L' : 'M'}${Q(segs[0].p[0])}` + segs.map((s) => (s.line ? 'L' : 'C') + s.p.slice(1).map(Q).join(' ')).join('');
  }
  region(pl, contours) { return contours.map((c) => { for (const s of c) for (const t of samples(s, 6)) this.see(project(at(pl, bez(s, t)))); return this.piece(pl, c) + 'Z'; }).join(''); }
  path(pl, contours) { return this.region(pl, contours); }
  // A shape marked with data-o also goes into the outline around the whole icon; its value is the width of its own line, or 'thin' for
  // a mark that is too fine for an outline.
  fill(d, color, own = 0) { return this.raw(`<path data-o="${f(own)}" d="${d}" fill="${color}"${this.sheer ? ` fill-opacity="${this.sheer}"` : ''} fill-rule="evenodd"/>`); }
  /** Groups what fn draws under a name, so that motion can move it, and its share of the outline with it. */
  part(name, fn) { const keep = this.body; this.body = []; const out = fn(); const s = this.body.join(''); this.body = keep; this.raw(`<g data-n="${name}">${s}</g>`); return out; }

  // ---- lines
  /** A line of the drawing. */
  ink(d, w, { color = this.P.ink } = {}) { return this.raw(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`); }
  /** A line on a plane through [u, v] points. */
  trace(pl, pts, { w = this.inner, color } = {}) { const q = pts.map((p) => project(at(pl, p))); q.forEach((p) => this.see(p)); return this.ink('M' + q.map(pt).join('L'), w, { color }); }
  /** An open or closed run of curves on a plane, as a line. */
  draw(pl, segs, { w = this.inner, color, closed } = {}) { return this.ink(this.piece(pl, segs) + (closed ? 'Z' : ''), w, { color }); }
  /** A cord: a thin round body along curves on a plane. */
  cord(pl, segs, w = 2.2, mat = 'paper') { const d = this.piece(pl, segs); for (const s of segs) for (const t of samples(s, 6)) this.see(project(at(pl, bez(s, t)))); const a = w + this.inner * 2; return this.raw(`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path data-o="${f(w)}" d="${d}" stroke="${this.P.ink}" stroke-width="${f(a)}"/><path d="${d}" stroke="${this.P[mat][mat === 'pop' ? 1 : 0]}" stroke-width="${f(w)}"/></g>`); }

  // ---- hatching
  strokes(lines, color) { color ??= this.P.hatch; if (!lines.length) return this; return this.raw(`<path d="${lines.map((l) => 'M' + l.map(pt).join('L')).join('')}" fill="none" stroke="${color}" stroke-width="${f(this.hair)}" stroke-linecap="round" stroke-linejoin="round"/>`); }
  /** Hatches a region given by rings of screen points. All lines lie on one grid, so neighbouring regions join up. */
  lines(A, { color, least = 2.3 } = {}) {
    const d = WAY, n = [-d[1], d[0]], on = (p) => p[0] * n[0] + p[1] * n[1], along = (p) => p[0] * d[0] + p[1] * d[1], all = A.flat().map(on), out = [];
    for (let i = Math.ceil(Math.min(...all) / this.gap - .5); (i + .5) * this.gap < Math.max(...all); i++) {
      const c = (i + .5) * this.gap + 1e-5, h = [];
      for (const g of A) for (let j = 0; j < g.length; j++) { const p = g[j], q = g[(j + 1) % g.length], x = on(p) - c, y = on(q) - c; if (x < 0 !== y < 0) h.push(along(p) + (along(q) - along(p)) * x / (x - y)); }
      h.sort((a, b) => a - b);
      for (let j = 0; j + 1 < h.length; j += 2) if (h[j + 1] - h[j] > least / this.k) out.push([h[j], h[j + 1]].map((x) => [d[0] * x + n[0] * c, d[1] * x + n[1] * c]));
    }
    return this.strokes(out, color);
  }
  /** A grid of dots on a region. The grid is shifted to where the most dots fit, and none touches the edge. */
  dots(A, { color = this.P.hatch } = {}) {
    const p = this.gap * 1.4, r = this.hair * 1.1, room = r + this.inner, W = A.flat().map(toWall), lo = [0, 1].map((c) => Math.min(...W.map((w) => w[c]))), hi = [0, 1].map((c) => Math.max(...W.map((w) => w[c])));
    const depth = depthIn(A, Math.max(room, p / 2) + .01), at = (a, b) => { const out = []; let score = 0; for (let i = lo[0] + a * p; i < hi[0]; i += p) for (let j = lo[1] + b * p; j < hi[1]; j += p) { const q = toScreen([i, j]), d = depth(q); if (d > room) { out.push(q); score += Math.min(d, p / 2); } } return { out, score }; };
    let best = { score: -1 }, a = .5, b = .5;
    for (let n = 0; n < 8; n++) { const c = at(a, n / 8); if (c.score > best.score) { best = c; b = n / 8; } }
    for (let n = 0; n < 8; n++) { const c = at(n / 8, b); if (c.score > best.score) best = c; }
    return best.out.length ? this.raw(`<path d="${best.out.map((q) => `M${pt(q)}h0`).join('')}" stroke="${color}" stroke-width="${f(r * 2)}" stroke-linecap="round"/>`) : this;
  }
  /** A dither on a region: square blocks that get denser from its top to its foot. What lies on a wall goes by the span of that wall. */
  dither(A, { color = this.P.block } = {}) {
    const p = this.gap * .9, W = A.flat().map(toWall), own = [Math.min, Math.max].map((m) => [0, 1].map((c) => m(...W.map((w) => w[c])))), [lo, hi] = this.span ?? own, rows = Math.ceil((hi[1] - lo[1]) / p), cols = Math.ceil((hi[0] - lo[0]) / p);
    this.last = [lo, hi]; let d = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const tone = .62 - .48 * (j + .5) / rows; if (ORDER[j % 4][i % 4] + .5 > tone * 16) continue;
      const [x, y] = toScreen([lo[0] + i * p, hi[1] - (j + 1) * p]), w = f(p * RUN), h = f(p / 2);
      d += `M${f(x)} ${f(y)}l${w} -${h}v${f(p)}l-${w} ${h}z`;
    }
    return d ? this.raw(`<g ${this.cutTo(A.map((g) => 'M' + g.map(pt).join('L') + 'Z').join(''))}><path d="${d}" fill="${color}"/></g>`) : this;
  }
  /** The texture of the icon on a region given by rings of screen points. */
  texture(A, { mat } = {}) { if (this.sizing) return this; const color = mat === 'pop' ? this.P[this.o.texture === 'dither' ? 'popBlock' : 'popMark'] : undefined; return this.o.texture === 'dots' ? this.dots(A, { color }) : this.o.texture === 'dither' ? this.dither(A, { color }) : this.lines(A, { color }); }
  rings(pl, contours) { return contours.map((c) => c.flatMap((s) => samples(s, 24).slice(0, -1).map((t) => project(at(pl, bez(s, t)))))); }
  /** Textures a flat region on a plane, which only the shaded tone of a right wall takes. */
  shaded(pl, contours, level, mat) { return level === 2 && !solid(mat) && pl.side === 'right' ? this.texture(this.rings(pl, contours), { mat }) : this; }

  // ---- bodies
  /** The stretches of a contour whose wall shows, each split where its tone or its direction changes. */
  walls(pl, contour, mat) {
    const normal = ([tu, tv]) => { const n = add(pl.u.map((a) => a * tv), pl.v, -tu), l = size(n) || 1; return n.map((x) => x / l); };
    const N = (s, t) => normal(tan(s, Math.min(.999, Math.max(.001, t)))), faces = (s, t) => N(s, t).reduce((a, b) => a + b), tone = (s, t) => away(N(s, t));
    const tests = [faces, ...(solid(mat) ? [] : [STEPS[0] - LIFT[mat], STEPS[1]].map((k) => (s, t) => tone(s, t) - k))], pieces = [];
    for (const s of contour) {
      const cuts = [];
      if (!s.line) for (const g of tests) for (let i = 0; i < 23; i++) { let a = i / 23, b = (i + 1) / 23; if (g(s, a) * g(s, b) < 0) { for (let k = 0; k < 30; k++) { const m = (a + b) / 2; g(s, a) * g(s, m) <= 0 ? b = m : a = m; } cuts.push((a + b) / 2); } }
      let rest = s, done = 0;
      for (const t of cuts.sort((a, b) => a - b)) { if (t - done < 1e-3 || t > .999) continue; const [l, r] = cut(rest, (t - done) / (1 - done)); pieces.push(l); rest = r; done = t; }
      pieces.push(rest);
    }
    const all = pieces.map((s) => ({ s, on: faces(s, .5) > 1e-6, level: toneOf(N(s, .5), mat), a: N(s, 0), b: N(s, 1), n: N(s, .5) })), L = all.length, prev = (i) => all[(i + L - 1) % L];
    all.forEach((p, i) => { const q = prev(i); p.crease = q.a && size(q.b.map((v, j) => v - p.a[j])) > .32; });
    const from = all.findIndex((p, i) => p.on !== prev(i).on), runs = [], hidden = [];
    if (from < 0) return { runs: [], hidden: [all.map((p) => p.s)] };
    for (let i = 0, last = null; i < L; i++) { const p = all[(from + i) % L]; if (p.on !== last) { (p.on ? runs : hidden).push([]); last = p.on; } (p.on ? runs : hidden).at(-1).push(p.on ? p : p.s); }
    return { runs, hidden };
  }
  // Fills and hatches one run of walls.
  shade(pl, run, back, mat, lift = 0) {
    const panels = [], e = project(back);
    for (const p of run) { if (!panels.length || p.crease) panels.push([]); panels.at(-1).push(p); }
    const strip = (segs) => this.piece(pl, segs) + this.piece(pl, flip(segs), { back, join: true }) + 'Z', tone = (l) => Math.max(0, Math.min(3, l + lift)), flat = solid(mat);
    for (const panel of panels) {
      // A bend goes from lit to shaded in one step; the middle tone is for walls that have no shaded part.
      const bends = panel.some((p) => p.level === 2), parts = [];
      for (const p of panel) { const l = tone(bends && p.level === 1 && !solid(mat) ? 0 : p.level); if (parts.at(-1)?.l !== l) parts.push({ l, segs: [] }); parts.at(-1).segs.push(p.s); }
      const whole = strip(panel.map((p) => p.s)); this.strips?.push(whole); this.fill(whole, this.P[mat][0]);
      if (this.o.tint || flat || mat === 'pop') for (const { l, segs } of parts) if (l) this.fill(strip(segs), this.P[mat][l]);
      if (!flat && !this.sheer) for (const { l, segs } of parts) if (l === 2) { const near = segs.flatMap((s) => samples(s, 24).map((t) => project(at(pl, bez(s, t))))); this.texture([[...near, ...near.map(([x, y]) => [x + e[0], y + e[1]]).reverse()]], { mat }); }
    }
    return panels;
  }
  /** A body: `contour` is its near face and it runs `depth` back. mat: paper, soft, pop or deep. cap: the tone
   *  of the near face, otherwise set by the way it faces. holes go right through. art: draws on its faces, under
   *  its lines. thin: a small part, whose outline is as fine as an inner line. */
  form(pl, contour, depth, mat = 'paper', { holes = [], cap, art, thin, lift = 0 } = {}) {
    this.last = null; const back = pl.n.map((v) => -v * depth), { runs, hidden } = this.walls(pl, contour, mat), out = thin ? this.inner : this.outer, join = (run) => run.map((p) => p.s), l = cap ?? levelOf(away(pl.n), mat), E = project(back);
    const near = (run) => Math.max(...run.flatMap((p) => p.s.p).map((p) => at(pl, p).reduce((a, b) => a + b)));
    runs.sort((a, b) => near(a) - near(b));
    for (const h of holes) this.hollow(pl, h, depth, mat);
    // Each stretch of wall with its far edge, from back to front, since one can hide part of another.
    for (const run of runs) {
      const panels = this.shade(pl, run, back, mat, lift), s = join(run), a = project(at(pl, s[0].p[0])), b = s.at(-1).p.at(-1);
      panels.slice(1).forEach((p) => { const q = project(at(pl, p[0].s.p[0])); this.ink(`M${pt(q)}l${f(E[0])} ${f(E[1])}`, this.inner); });
      this.ink(`M${pt(a)}${this.piece(pl, s, { back, join: true })}L${pt(project(at(pl, b)))}`, out);
    }
    this.fill(this.region(pl, [contour, ...holes]), this.P[mat][this.o.tint || mat !== 'soft' && mat !== 'paper' ? l : 0]); this.region({ ...pl, o: add(pl.o, back) }, [contour]);
    this.shaded(pl, [contour, ...holes], l, mat);
    if (art) { this.span = this.last; art(); this.span = null; }
    for (const run of runs) this.ink(this.piece(pl, join(run)), this.inner);
    for (const h of holes) this.ink(this.piece(pl, h) + 'Z', this.inner);
    for (const h of hidden) this.ink(this.piece(pl, h) + (runs.length ? '' : 'Z'), out);
    return this;
  }
  // The far walls of a hole, cut to its opening, over what was drawn before.
  hollow(pl, h, depth, mat, { lift = 3, floor } = {}) {
    const d = this.region(pl, [h]), back = pl.n.map((v) => -v * depth), inside = flip(h), { runs } = this.walls(pl, inside, mat);
    this.raw(`<g ${this.cutTo(d)}>${this.group(() => { floor?.(shift(pl, -depth)); for (const run of runs) { this.shade(pl, run, back, mat, lift); this.ink(this.piece(pl, run.map((p) => p.s), { back }), this.inner); } })}</g>`);
  }
  /** A hollow with a floor. level: the tone of the floor; draw(plane): what lies on it. */
  recess(pl, contour, depth, mat, { floor = 'paper', level = 2, draw } = {}) {
    this.hollow(pl, contour, depth, mat, { floor: (q) => { const c = [contour.slice()]; this.fill(this.region(q, c), this.P[floor][level]); draw?.(q); } });
    return this.ink(this.piece(pl, contour) + 'Z', this.inner);
  }
  /** A flat shape on a face, in a material and tone of its own. */
  patch(pl, c, mat = 'soft', { level, line = true, w = this.inner } = {}) {
    const cs = Array.isArray(c[0]) ? c : [c], l = level ?? levelOf(away(pl.n), mat), d = this.region(pl, cs);
    this.fill(d, this.P[mat][this.o.tint || mat !== 'soft' && mat !== 'paper' ? l : 0]); this.shaded(pl, cs, l, mat);
    return line ? this.ink(d, w) : this;
  }
  /** A round body, by its silhouette on screen: a closed ring of points. `turn` is the angle of its shaded side. */
  round(ring, [cx, cy], mat = 'paper', { turn = 0, reach = .3, line = true, shade = true } = {}) {
    const c = Math.cos(turn), s = Math.sin(turn), to = ([x, y]) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s], back = ([a, b]) => [cx + a * c - b * s, cy + a * s + b * c];
    const d = 'M' + ring.map(pt).join('L') + 'Z', i = ring.map(to), from = i.findIndex((p, j) => p[0] >= 0 && i[(j + i.length - 1) % i.length][0] < 0), side = [];
    ring.forEach((p) => this.see(p)); for (let j = 0; j < i.length; j++) { const p = i[(from + j) % i.length]; if (p[0] < 0) break; side.push(p); }
    const lune = [...side, ...side.map(([a, b]) => [a * reach, b]).reverse()].map(back);
    this.fill(d, this.P[mat][0], line ? 0 : this.outer); if (!shade) return line ? this.ink(d, this.inner) : this;
    if (this.o.tint || mat === 'pop') this.raw(`<path d="M${lune.map(pt).join('L')}Z" fill="${this.P[mat][2]}"/>`);
    this.texture([lune], { mat }); return line ? this.ink(d, this.inner) : this;
  }
  /** A ball cut flat by the ground, with its centre `h` above it. */
  dome(x, y, h, r, mat, o) {
    const R = r * Math.sqrt(1.5), c = project([x, y, h]), g = project([x, y, 0]), b = Math.sqrt(r * r - h * h), rx = b * Math.sqrt(1.5), ry = b * Math.SQRT1_2, ring = [];
    // The silhouette of the ball runs down to the ground, and from there on the cut shows.
    const a = Math.asin(Math.min(1, h / r * Math.sqrt(1.5))), p = [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)], e = Math.atan2((p[1] - g[1]) / ry, (p[0] - g[0]) / rx);
    for (let i = 0; i <= 90; i++) { const q = Math.PI - a + (Math.PI + 2 * a) * i / 90; ring.push([c[0] + R * Math.cos(q), c[1] + R * Math.sin(q)]); }
    for (let i = 1; i < 40; i++) { const q = e + (Math.PI - 2 * e) * i / 40; ring.push([g[0] + rx * Math.cos(q), g[1] + ry * Math.sin(q)]); }
    return this.round(ring, c, mat, { turn: .5, ...o });
  }
  /** A drop standing on its tip: a ball on a cone. */
  drop(x, y, z, h, r, mat, o) {
    const R = r * Math.sqrt(1.5), c = project([x, y, z + h]), [tx, ty] = project([x, y, z]), a = Math.asin(R / (ty - c[1])), ring = [];
    for (let i = 0; i <= 120; i++) { const q = Math.PI - a + (Math.PI + 2 * a) * i / 120; ring.push([c[0] + R * Math.cos(q), c[1] + R * Math.sin(q)]); }
    for (let i = 1; i < 30; i++) ring.push([0, 1].map((n) => ring[120][n] + ([tx, ty][n] - ring[120][n]) * i / 30));
    return this.round([...ring, [tx, ty]], c, mat, o);
  }
  block(x, y, z, w, d, h, r, mat, o) { return this.form(plane('top', [x, y, z + h]), rrect(0, 0, w, d, r), h, mat, o); }
  disc(x, y, z, r, h, mat, o) { return this.form(plane('top', [x, y, z + h]), circle(0, 0, r), h, mat, o); }

  /** The named groups of a drawing and the shapes in them that belong to the outline around the whole icon. What is cut to
   *  an opening has no share in it. */
  outline(art) {
    const root = { open: '', kids: [], sets: {} }, stack = [root];
    for (const [tag] of art.matchAll(/<\/g>|<(?:g|path)\b[^>]*>/g)) {
      const at = stack.at(-1), get = (name) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
      if (tag === '</g>') { stack.pop(); continue; }
      if (tag.startsWith('<g')) {
        const name = get('data-n'), turn = get('transform'), cut = get('data-c'), node = { open: `<g${name ? ` data-n="${name}" data-rim=""` : ''}${turn ? ` transform="${turn}"` : ''}${cut ? ` clip-path="url(#${cut})"` : ''}>`, kids: [], sets: {}, plain: !name && !turn && !cut, turn, cut, all: get('data-all') !== undefined };
        if (!at || get('clip-path') && !cut) stack.push(null); else { at.kids.push(node); stack.push(node); } continue;
      }
      const own = get('data-o'); if (!at || own === undefined) continue;
      const key = `${own}|${get('transform') ?? ''}|${get('data-n') ?? ''}`; (at.sets[key] ??= new Set()).add(get('d'));
    }
    return root;
  }
  /** The outline around the whole icon, which lies under `art`. Only the half outside the shapes shows. It keeps the
   *  named groups of the drawing, so that it moves with them. */
  edge(art) {
    const w = this.rim * 2, root = this.outline(art); if (!w) return '';
    const write = (node, each) => { const s = Object.entries(node.sets).filter(([key]) => !key.startsWith('thin')).map(([key, ds]) => each([...ds].join(''), ...key.split('|'))).join('') + node.kids.map((n) => write(n, each)).join(''); return !s || !node.open || node.plain ? s : `${node.open}${s}</g>`; };
    const more = (at, name) => `${at && ` transform="${at}"`}${name && ` data-n="${name}" data-rim=""`}`;
    return `<g fill="none" stroke="${this.P.ink}" stroke-linecap="round" stroke-linejoin="round">${write(root, (d, own, at, name) => `<path d="${d}" stroke-width="${f(+own + w)}"${more(at, name)}/>`)}</g>`
      // Under a see-through body the inner half would show.
      + (this.clear ? `<g fill="#fff">${write(root, (d, own, at, name) => own === '0' ? `<path d="${d}"${more(at, name)}/>` : '')}</g>` : '');
  }
  fit() { const b = this.box, w = b[2] - b[0], h = b[3] - b[1], room = Math.min(99, 88 + 26 * (1 - Math.min(w, h) / Math.max(w, h))); return Math.min(1.3, room / Math.max(w, h)); }
  svg({ size: px = 128 } = {}) {
    const art = this.body.join(''), b = this.box, k = this.k, x = 64 - (b[0] + b[2]) / 2 * k, y = 64 - (b[1] + b[3]) / 2 * k;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 128 128" fill="none">${this.defs.length ? `<defs>${this.defs.join('')}</defs>` : ''}<g transform="translate(${f(x)} ${f(y)}) scale(${+k.toFixed(4)})">${this.edge(art)}${art.replace(/ data-[oc]="[^"]*"/g, '')}</g></svg>`;
  }
}

/** An icon as SVG text. It is drawn twice: once for its size, then with every line and gap divided
 *  by the scale it ends up with, so that all icons share the same weights. */
export function render(icon, { id = 'icon', size, ...o } = {}) {
  const opts = { ...DEFAULTS, ...o, size }; if (opts.texture === 'mix') opts.texture = icon.texture ?? 'hatch';
  const first = new Scene(id, opts); first.sizing = true; icon.draw(first);
  const s = new Scene(id, opts, first.fit()); icon.draw(s); return s.svg({ size });
}
