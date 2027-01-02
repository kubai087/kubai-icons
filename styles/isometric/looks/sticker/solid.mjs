// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The prism material for every icon drawn for styles/isometric: it takes the drawing calls of that kit, paints each
// body in the one sweep, turns its marks white or dark by what they lie on, and lines only the longest edges.
import { Scene as Base } from '../../kit.mjs';
import { project, at, shift, bez, tan, flip, circle, arc, cloud, f, pt, lab } from '../../geometry.mjs';

const SWEEP = [[0, .06], [.28, .24], [.52, .52], [.75, .83], [.93, 1]], SIZE = 128, FIT = 88, TURN = Math.PI / 4;
// How much an icon may carry. lines: white lines. marks, bodies: groups of details drawn on it, and of small bodies; many: the most one group may hold; fine: the
// least a detail may measure across, and bulk: the size under which a body is a detail, both as they show on the canvas.
const LIMIT = { lines: 4, marks: 2, bodies: 2, many: 9, fine: 3.2, bulk: 15, long: 15, deep: 7, sign: 3.3, signSize: 42, panel: 15, fade: 16 };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), many = (c) => (Array.isArray(c[0]) ? c : [c]);

// Every colour an icon can ask for stands for a role. The values only have to differ from one another.
const ROLE = new Map(), role = (name, n) => { const c = `#${(0xA10000 + ROLE.size + n).toString(16)}`.toUpperCase(); ROLE.set(c, name); return c; };
const tones = (name) => { const t = () => role(name, 1); return { T: t(), L: t(), R: t(), top: [t(), t(), t()], left: [t(), t(), t()], right: [t(), t(), t()], edge: [t(), t()], foot: [t(), 0], line: t(), lineOp: 0, spread: [t(), 0], contact: [t(), 0], pool: t() }; };
const M = { main: tones('main'), lite: tones('lite'), white: tones('white'), black: tones('black'), acrylic: tones('lite'), dyed: tones('none'), plain: tones('none') };
M.C = M.main.L;
const roleOf = (c) => { const u = c.toUpperCase(); if (ROLE.has(u)) return ROLE.get(u); if (!u.startsWith('#')) return 'main'; const h = u.length === 4 ? '#' + [...u.slice(1)].map((x) => x + x).join('') : u, L = lab(h)[0]; return L > .85 ? 'white' : L < .4 ? 'black' : 'main'; };

const boxOf = (p) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of p) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
const inside = (pts, [x, y]) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) odd = !odd; } return odd; };
// The points a path runs through, with the ends of its curves and one in the middle of each.
function walk(d) {
  const out = [[]], tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []; let i = 0, cmd = '', p = [0, 0]; const num = () => Number(tok[i++]);
  const size = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, S: 4, T: 2, Z: 0 };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) { cmd = tok[i++]; if (/z/i.test(cmd)) { if (i < tok.length) out.push([]); continue; } } const C = cmd.toUpperCase(), rel = cmd !== C; if (!size[C]) { i++; continue; }
    const v = Array.from({ length: size[C] }, num), o = rel ? p : [0, 0]; let q;
    if (C === 'H') q = [v[0] + o[0], p[1]]; else if (C === 'V') q = [p[0], v[0] + o[1]]; else q = [v.at(-2) + o[0], v.at(-1) + o[1]];
    if (C === 'M' && out.at(-1).length) out.push([]);
    if (C === 'C') { const a = [v[0] + o[0], v[1] + o[1]], b = [v[2] + o[0], v[3] + o[1]]; for (const t of [.25, .5, .75]) out.at(-1).push([0, 1].map((n) => (1 - t) ** 3 * p[n] + 3 * (1 - t) ** 2 * t * a[n] + 3 * (1 - t) * t * t * b[n] + t ** 3 * q[n])); }
    if (C === 'Q') { const a = [v[0] + o[0], v[1] + o[1]]; out.at(-1).push([0, 1].map((n) => .25 * p[n] + .5 * a[n] + .25 * q[n])); }
    if (C === 'A') { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], h = sub(q, p), k = Math.sqrt(Math.max(0, v[0] ** 2 - (len(h) / 2) ** 2)), s = (v[3] !== v[4] ? 1 : -1), l = len(h) || 1, c = [m[0] - s * h[1] / l * k, m[1] + s * h[0] / l * k], w = Math.atan2(p[1] - c[1], p[0] - c[0]); let e = Math.atan2(q[1] - c[1], q[0] - c[0]); while (v[4] && e < w) e += Math.PI * 2; while (!v[4] && e > w) e -= Math.PI * 2; for (let n = 1; n < 8; n++) { const t = w + (e - w) * n / 8; out.at(-1).push([c[0] + v[0] * Math.cos(t), c[1] + v[1] * Math.sin(t)]); } }
    out.at(-1).push(q); p = q; if (C === 'M') cmd = rel ? 'l' : 'L';
  }
  return out.filter((s) => s.length);
}

export class Solid extends Base {
  /** stand: whether the plate under the icon is drawn. tune: limits of its own. turned: drawings that take the place of parts;
   *  still: the same icon before they do, whose place on the canvas, choice of details and sweep are kept. */
  constructor(id, { stand = false, tune = {}, still, turned, fades } = {}) { super(id, M); Object.assign(this, { tune, still, turned, fades }); this.stands = stand; this.ground = []; this.marks = []; this.bits = []; this.floor = null; }

  // ---- paint
  /** Every body shares the one background, laid across the whole icon. */
  sweepOf() { return `url(#${this.still?.id ?? this.id}-s)`; }
  lay(pts, tone, { mat, bit } = {}) { this.ground.push({ pts, box: boxOf(pts), tone, mat, bit }); }
  /** Keeps a detail back until the whole icon is known. Returns its place in the artwork. */
  detail(art, pts, { w = 0, kind = 'mark', sign = false }) { if (!art) return ''; const b = boxOf(pts), x = b[2] - b[0] + w, y = b[3] - b[1] + w; this.bits.push({ art, x, y, area: w ? w * Math.max(x, y) : x * y, fine: w || Math.min(x, y), at: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], kind, sign, free: !this.where && kind === 'line' ? pts : null, on: this.where?.bit, host: this.where, name: this.names?.at(-1) }); return `\u0005${this.bits.length - 1}\u0006`; }
  /** What most of some points lie on. */
  under(points) {
    // A part that turns keeps the colours it has where it stands still, whatever it passes over.
    const name = this.names?.at(-1); if (name === undefined) return this.below(points);
    const all = (this.told ??= {})[name] ??= [], known = this.turned?.[name] && this.still?.told?.[name]?.[all.length];
    if (known) { this.where = known.where; all.push(known); return known.tone; }
    const tone = this.below(points); all.push({ tone, where: this.where }); return tone;
  }
  below(points) {
    const count = new Map(); let best = null;
    for (const p of points) { let g = null; for (let i = this.ground.length - 1; i >= 0 && !g; i--) { const o = this.ground[i], b = o.box; if (p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3] && inside(o.pts, p)) g = o; } const n = (count.get(g) ?? 0) + 1; count.set(g, n); if (!best || n > best[1]) best = [g, n]; }
    this.where = best?.[0] ?? null; return this.where?.tone ?? null;
  }
  /** The rim is what the outline around the icon grows from; it is taken out of the artwork at the end. */
  rim(d, more = '') { return `\u0001<path d="${d}"${more}/>\u0002`; }
  seam(d) { return `<path class="pz-s" d="${d}"/>`; }

  /** A flat shape on what is below it. d: its path; rings: its outlines as points; kind: its role. */
  mark(d, rings, kind, more = '', { loose = false, shade = false, clipped = false } = {}) {
    if (kind === 'none') return ''; kind = this.tune?.as?.[this.names?.at(-1)] ?? kind;
    const pts = rings.flat(), b = boxOf(pts), wide = Math.min(b[2] - b[0], b[3] - b[1]), r0 = rings[0], c = rings.map((r) => [r.reduce((n, p) => n + p[0], 0) / r.length, r.reduce((n, p) => n + p[1], 0) / r.length]), probes = [...c, ...r0.filter((_, i) => i % Math.ceil(r0.length / 5) === 0).map((p) => [p[0] + (c[0][0] - p[0]) * .25, p[1] + (c[0][1] - p[1]) * .25])];
    let on = this.under(probes); const host = this.where, next = this.bits.length, big = wide > LIMIT.panel && rings.length < 3, at0 = `d="${d}" fill-rule="evenodd"${more}`;
    if (on === 'stand' && !this.stands) { if (!loose || wide < 12) return ''; on = null; }
    // A shape that mostly hangs out over the edge of what is behind it stands for itself.
    else if (on && loose && !shade && kind !== 'black' && wide > 12 && r0.filter((p) => this.ground.some((o) => o.tone !== 'stand' && inside(o.pts, p))).length < r0.length * .5) on = null;
    const panel = (tone, mat) => { if (wide > 5) for (const r of rings.slice(0, 1)) this.lay(r, tone, { mat, bit: on === null ? undefined : next }); }, put = (art) => { this.where = host; return this.detail(art, pts, {}); };
    if (on === null) {
      if (clipped) return '';
      const art = this.rim(d, ' fill-rule="evenodd"') + this.seam(d); for (const p of [[b[0], b[1]], [b[2], b[3]]]) this.see(p);
      if (kind === 'white') { panel('white'); return `${art}<path class="n" ${at0}/>`; } if (kind === 'black') { panel('ink'); return `${art}<path class="i" ${at0}/>`; }
      panel('sweep', kind); return `${art}<path style="fill:${this.sweepOf(pts)}" ${at0}/>`;
    }
    if (kind === 'main' || kind === 'lite') {
      // The shading of a body has nothing to add where both share the sweep.
      if (on === 'sweep' && (shade || (big && host.mat === kind))) return '';
      if (big) { panel('sweep', kind); return put(`${on === 'ink' ? '' : this.seam(d)}<path style="fill:${this.sweepOf(pts)}" ${at0}/>`); }
      if (on === 'sweep') { if (kind === 'main' && host.mat === 'main') return ''; if (kind === 'main') { panel('ink'); return put(`<path class="i" ${at0}/>`); } if (host.mat === 'lite') return ''; panel('white'); return put(`<path class="n${wide > 2.4 ? ' r' : ' q'}" ${at0}/>`); }
      if (on === 'ink') { panel('white'); return put(`<path class="n" ${at0}/>`); }
      if (kind === 'lite') { panel('white'); return put(`<path class="i h" ${at0}/>`); }
      panel('ink'); return put(`<path class="i" ${at0}/>`);
    }
    if (kind === 'black') { if (on === 'ink') return ''; panel('ink'); return put(`<path class="i" ${at0}/>`); }
    if (on === 'white') return ''; panel('white'); return put(`<path class="n${on === 'sweep' ? wide > 2.4 ? ' r' : ' q' : ''}" ${at0}/>`);
  }
  /** A line on what is below it. points: some it runs through. */
  pen(tag, points, kind, w, more = '') {
    if (kind === 'none') return '';
    const bar = this.tune?.frame && more === '' && len(sub(points[0], points.at(-1))) > 9; if (bar) { if (w < this.tune.frame) return ''; w = Math.max(w, 3.6); }
    let on = bar ? null : this.under(points); if (on === 'stand' && !this.stands) { if (w < 5) return ''; on = null; } const host = this.where, put = (art) => { this.where = host; return this.detail(art, points, { w, kind: 'line' }); };
    const draw = (cls, width, style = '') => tag(`class="${cls}" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round"${style}${more}`);
    if (on === null) {
      const b = boxOf(points); this.see([b[0] - w / 2, b[1] - w / 2]); this.see([b[2] + w / 2, b[3] + w / 2]);
      if (w < 4 && !bar) return put(draw('l i', Math.max(w, 2.8)));
      return `\u0001${tag(`class="l o" style="--w:${f(w)}" stroke-linecap="round" stroke-linejoin="round"${more}`)}\u0002${draw('l i', w + 2)}${draw('l', w, ` style="stroke:${this.sweepOf()}"`)}`;
    }
    if (on === 'white' || on === 'stand') return kind === 'white' ? '' : put(draw(kind === 'lite' ? 'l i h' : 'l i', w));
    if (on === 'ink') return kind === 'black' ? '' : put(draw('l n', w));
    if (kind === 'black' || (kind === 'main' && host.mat !== 'main')) return put(draw('l i', w)); if (kind === 'main') return '';
    return put(w > 2.2 ? draw('l i', w + 1.6) + draw('l n', w) : draw('l n q', w));
  }
  // ---- bodies turned about an axis. What is decided about a drawing (its details, what lies on what) is decided where it
  // stands still; only the shapes that are drawn are turned.
  /** A plane where the turn puts it. away: whether it then faces the back. */
  put(pl) { const { spin } = this; if (!spin) return pl; const n = spin.turn(pl.n); return { side: 'any', o: spin.move(pl.o), u: spin.turn(pl.u), v: spin.turn(pl.v), n, away: n[0] + n[1] + n[2] < 1e-3 }; }
  group(fn) {
    const keep = this.body; this.body = []; fn(); let all = this.body; this.body = keep;
    // Seen from behind, the bodies of a stack come in the opposite order, and those of a heap go by their depth. Flat marks stay with the body they are on.
    if (!this.spin) return all.join('');
    const sets = []; for (const a of all) { const d = a.match(/\u0007([-\d.]+)\u0008/); if (d || !sets.length) sets.push({ depth: d ? Number(d[1]) : -1e9, of: [a] }); else sets.at(-1).of.push(a); }
    const deep = sets.filter((o) => o.depth > -1e9), mean = deep.length ? `\u0007${f(deep.reduce((n, o) => n + o.depth, 0) / deep.length)}\u0008` : ''; all = (this.spin.heap ? (this.spin.angle ? sets.sort((a, b) => a.depth - b.depth) : sets) : this.spin.away ? sets.reverse() : sets).flatMap((o) => o.of);
    return mean + all.join('').replace(/\u0007[-\d.]+\u0008/g, '');
  }
  decal(pl, c, fill) { const cs = many(c); for (const s of cs.flat()) for (const p of s.p) this.reach(at(pl, p)); const q = this.put(pl); this.body.push(this.mark(q.away ? 'M0 0' : this.path(q, cs), cs.map((x) => this.points(pl, x)), roleOf(fill))); return this; }
  stroke(pl, d, color, w) { const pts = walk(d).flat().map((p) => project(at(pl, p))); const q = this.put(pl); this.body.push(this.pen((a) => (q.away ? '' : `<path d="${d}" transform="${this.matrix(q)}" ${a}/>`), pts, roleOf(color), w)); return this; }
  /** Artwork from outside this kit, whose colours are given their roles here. */
  raw(s) {
    if (/data-n="[^"]*-pool"/.test(s)) s = s.replace(/<path data-n="[^"]*-pool"[^>]*\/>/g, '').replace(/<g data-n="[^"]*-pool"[^>]*>.*?<\/g>/g, '');
    const attr = (t, n) => t.match(new RegExp(` ${n}="([^"]*)"`))?.[1], move = (t, p) => { const m = attr(t, 'transform'), v = m?.match(/^translate\(([-\d.]+)[ ,]([-\d.]+)\)/); return v ? [p[0] + Number(v[1]), p[1] + Number(v[2])] : p; };
    const rest = (t) => ['data-n', 'data-at', 'transform', 'opacity', 'stroke-dasharray'].map((n) => { const v = attr(t, n); return v === undefined ? '' : ` ${n}="${v}"`; }).join('');
    const clipped = /^<g [^>]*clip-path/.test(s), nested = s.replace(/<g ([^>]*stroke="(#[^"]+)"[^>]*)>((?:<path d="[^"]*"\/>)+)<\/g>/g, (t, a, color, inner) => { const w = Number(attr(` ${a}`, 'stroke-width') ?? 1), d = [...inner.matchAll(/ d="([^"]*)"/g)].map((m) => m[1]).join(''); return this.pen((x) => `<path d="${d}" ${x}/>`, walk(d).flat(), roleOf(color), w); });
    this.body.push(nested.replace(/<(path|circle|ellipse)( [^>]*?)\/>/g, (t, tag, a) => {
      if (/ class="| style="/.test(a)) return t; const fill = attr(a, 'fill'), line = attr(a, 'stroke'), w = Number(attr(a, 'stroke-width') ?? 1); if (!fill && !line) return t; let d = attr(a, 'd');
      if (tag !== 'path') { const [x, y, rx, ry] = ['cx', 'cy', 'rx', 'ry'].map((n) => Number(attr(a, n) ?? attr(a, 'r') ?? 0)); d = `M${f(x - rx)} ${f(y)}A${rx} ${ry} 0 1 1 ${f(x + rx)} ${f(y)}A${rx} ${ry} 0 1 1 ${f(x - rx)} ${f(y)}Z`; }
      const rings = walk(d).map((r) => r.map((p) => move(a, p)));
      if (fill && fill !== 'none') return this.mark(d, rings, fill.startsWith('url') ? 'lite' : roleOf(fill), rest(a), { loose: true, shade: fill.startsWith('url'), clipped });
      return line && line !== 'none' ? this.pen((x) => `<path d="${d}" ${x}/>`, rings.flat(), roleOf(line), w, rest(a)) : t;
    }));
    return this;
  }
  points(pl, c) { return c.flatMap((s) => (s.line ? [0] : [0, .25, .5, .75]).map((t) => project(at(pl, bez(s, t))))); }

  // ---- bodies
  /** Keeps a line back until the whole icon is known, when the longest ones are drawn. */
  hold(d, ends, long, { from = false, to = false, must = false } = {}) {
    if (this.quiet || long < (must ? 8 : LIMIT.long)) return ''; let paint = '';
    if (from || to) { const [a, b] = ends, k = f(Math.min(.3, LIMIT.fade / long)); paint = ` style="stroke:url(#${this.def('linearGradient', `gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"`, `${from ? `<stop stop-color="#fff" stop-opacity="0"/><stop offset="${k}" stop-color="#fff"/>` : ''}${to ? `<stop offset="${f(1 - k)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>` : ''}`)})"`; }
    this.marks.push({ art: `<path class="pz-l" d="${d}"${paint}/>`, long: must ? long * 1.5 : long }); return `\u0003${this.marks.length - 1}\u0004`;
  }
  // The lines of a swept body: the edges of its near face that have a wall behind them, and its corner furthest to the right.
  lines(pl, runs, depth, must) {
    const back = project(pl.n.map((v) => -v * depth)), P = (p) => project(at(pl, p)), glides = (v) => Math.abs(v[0] * back[0] + v[1] * back[1]) / ((len(v) * len(back)) || 1) > .62; let art = '', bend = null;
    for (const run of runs) {
      const pts = run.flatMap((s, i) => (s.line ? [0, 1] : [0, .2, .4, .6, .8, 1]).slice(i ? 1 : 0).map((t) => P(bez(s, t)))), long = pts.reduce((n, p, i) => n + (i ? len(sub(p, pts[i - 1])) : 0), 0);
      const d = `M${pt(pts[0])}${run.map((s) => (s.line ? 'L' : 'C') + s.p.slice(1).map((p) => pt(P(p))).join(' ')).join('')}`, end = (s, t) => { const v = tan(s, t), o = P([0, 0]); return sub(P(v), o); }, a = glides(end(run[0], run[0].line ? 0 : .001)), b = glides(end(run.at(-1), run.at(-1).line ? 1 : .999));
      art += this.hold(d, [pts[0], pts.at(-1)], long, { from: a, to: b, must });
      if (long < LIMIT.long || depth < LIMIT.deep) continue;
      const ang = (s, t) => { const v = tan(s, t); return Math.atan2(v[1], v[0]); }, off = (x, y) => Math.abs(Math.atan2(Math.sin(y - x), Math.cos(y - x)));
      run.forEach((s, i) => { const spot = (p) => { const q = P(p); if (!bend || q[0] > bend[0]) bend = q; }; if (i && off(ang(run[i - 1], .999), ang(s, .001)) > .35) spot(s.p[0]); if (!s.line && i && i < run.length - 1 && run[i - 1].line && run[i + 1].line && off(ang(s, .001), ang(s, .999)) > .5 && len(sub(s.p[0], s.p[3])) < 19) spot(bez(s, .5)); });
    }
    if (bend) art += this.hold(`M${pt(bend)}L${pt([bend[0] + back[0], bend[1] + back[1]])}`, [], depth * 1.3);
    return art;
  }
  /** The number of a body in the order they are drawn, and how the icon asks for it to be painted: 'white', 'ink', or 'none' for not at all. */
  next(pts) { const no = (this.count = (this.count ?? -1) + 1), b = boxOf(pts); (this.found ??= []).push([no, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2]); return this.tune.paint?.[no]; }
  form(pl, contour, depth, mat, { holes = [], open = false } = {}) {
    if (this.tune.cloud && depth > 12 && !this.puffed && boxOf(contour.flatMap((s) => s.p)).reduce((n, v, i) => n + (i === 0 ? -v : i === 2 ? v : 0), 0) > 36) { contour = puff(contour); this.puffed = true; }
    if (this.tune.white?.includes(this.names?.at(-1))) mat = 'white';
    const cap = this.path(pl, [contour]), cuts = holes.map((h) => this.path(pl, [h])), back = pl.n.map((v) => -v * depth), { runs } = this.runs(pl, contour);
    const walls = runs.map((run) => ({ run, d: this.sweep(pl, back, run), key: Math.max(...run.map((s) => at(pl, s.p[0]).reduce((x, y) => x + y))) })).sort((x, y) => x.key - y.key), near = this.points(pl, contour), far = this.points(shift(pl, -depth), contour), all = [...near, ...far];
    this.bound(pl, contour); const b = boxOf(near), size = Math.max(b[2] - b[0], b[3] - b[1]), face = cap + (open ? cuts.join('') : ''), list = [cap, cap, ...walls.map((w) => w.d)], mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    const on = this.under([mid, ...near.filter((_, i) => i % 4 === 0).map((p) => [(p[0] + mid[0]) / 2, (p[1] + mid[1]) / 2])]), sign = this.tune.sign !== false && depth <= LIMIT.sign && size < LIMIT.signSize && on && on !== 'stand' && mat !== 'acrylic';
    const rim = this.rim(face + walls.map((w) => w.d).join(''), holes.length && open ? ' fill-rule="nonzero"' : ''), wall = (cls) => g.walls.map((w) => `<path ${cls} d="${w.d}"/>`).join('');
    let art;
    if (!this.chief || size > this.chief.size) this.chief = { size, n: pl.n };
    for (const s of contour) for (const p0 of s.p) for (const k of [0, -depth]) this.reach(at(shift(pl, k), p0));
    const host = this.where, n = boxOf(all), bulk = Math.max(n[2] - n[0], n[3] - n[1]), coat = this.next(near), bit = !coat && (sign || bulk < LIMIT.bulk) ? this.bits.length : undefined, put = (a) => { if (bit === undefined) return a; this.where = on === 'stand' ? null : host; return this.detail(a, all, { kind: 'body', sign: sign && mat === 'white' }); };
    if (coat !== 'none') for (const w of walls) this.lay(walk(w.d)[0], sign ? 'ink' : 'sweep', { mat, bit });
    if (coat === 'none') return list;
    const g = this.spin ? this.shape(pl, contour, depth, holes, open) : { pl, face, walls, cuts, holes, cap, rim, away: false };
    if (coat) {
      const white = coat === 'white' && !g.away; art = `${g.rim}${this.seam(g.face + g.walls.map((w) => w.d).join(''))}${wall(white ? `class="b" style="--f:${this.sweepOf(all)}"` : 'class="i"')}<path class="${white ? 'n r' : 'i'}" d="${g.face}" fill-rule="evenodd"/>`; this.lay(near, white ? 'white' : 'ink', { mat });
    } else if (sign) {
      const white = this.tune.white ? mat === 'white' : mat === 'black' ? on === 'ink' : on !== 'white';
      art = `${g.rim}${this.seam(g.face)}${wall('class="i"')}<path ${g.away ? `class="b" style="--f:${this.sweepOf()}"` : `class="${white ? 'n' : 'i'}"`} d="${g.cap}${g.cuts.join('')}" fill-rule="evenodd"/>`; this.lay(near, white ? 'white' : 'ink', { mat, bit });
    } else {
      const ink = mat === 'black' && bulk < LIMIT.bulk, fill = ink ? 'class="i"' : `class="b" style="--f:${this.sweepOf(all)}"`; this.lay(near, ink ? 'ink' : 'sweep', { mat, bit });
      const hole = g.cuts.length ? `<path class="i" d="${open ? g.cuts.map((c, i) => c + this.path(shift(g.pl, -depth), [g.holes[i]])).join('') : g.cuts.join('')}" fill-rule="evenodd"${open ? ` clip-path="${this.clip(g.cuts.join(''))}"` : ''}/>` : '';
      const through = open && this.tune.clear && g.cuts.length; art = `${g.rim}${through ? this.seam(g.walls.map((w) => w.d).join('')) + this.seam(g.face).replace('/>', ' fill-rule="evenodd"/>') : this.seam(g.face + g.walls.map((w) => w.d).join(''))}${wall(fill)}<path ${fill} d="${g.face}" fill-rule="evenodd"/>${hole}${bit === undefined ? this.lines(g.pl, g.walls.map((w) => w.run), depth, ink) : ''}`;
    }
    this.body.push((this.spin ? `\u0007${f(this.depth(pl, contour, depth))}\u0008` : '') + put(art)); return list;
  }
  /** Where the turn puts a swept body: seen from behind, its far face is the near one. */
  shape(pl, contour, depth, holes, open) {
    let q = this.put(pl); const mirror = (c) => flip(c.map((s) => ({ ...s, p: s.p.map(([u, v]) => [-u, v]) }))), { away } = q; if (away) { q = { ...shift(q, -depth), u: q.u.map((v) => -v), n: q.n.map((v) => -v) }; contour = mirror(contour); holes = holes.map(mirror); }
    const cap = this.path(q, [contour]), cuts = holes.map((h) => this.path(q, [h])), back = q.n.map((v) => -v * depth), walls = this.runs(q, contour).runs.map((run) => ({ run, d: this.sweep(q, back, run), key: Math.max(...run.map((s) => at(q, s.p[0]).reduce((x, y) => x + y))) })).sort((x, y) => x.key - y.key), face = cap + (open ? cuts.join('') : '');
    return { pl: q, cap, cuts, holes, walls, face, away, rim: this.rim(face + walls.map((w) => w.d).join(''), holes.length && open ? ' fill-rule="nonzero"' : '') };
  }
  /** How near the middle of a turned body is. */
  depth(pl, contour, depth) { const p = contour.flatMap((s) => s.p), n = p.length, c = at(shift(pl, -depth / 2), [0, 1].map((k) => p.reduce((m, q) => m + q[k], 0) / n)); return this.spin.move(c).reduce((a, b) => a + b); }
  /** How far the bodies of each part reach in depth, which sets the middle it turns about. */
  reach(p) { for (const name of ['all', ...(this.names ?? [])]) { const b = (this.room ??= {})[name] ??= [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]; p.forEach((v, i) => { b[0][i] = Math.min(b[0][i], v); b[1][i] = Math.max(b[1][i], v); }); } }
  turn(pl, outline, mat) {
    // The kit knows the silhouette of a turned body; its paths are drawn again here in the one sweep.
    const keep = this.body, n = this.defs.length, { box } = this; this.body = []; this.plain = true; const list = super.turn(pl, outline, mat, {}); this.plain = false; this.body = keep; this.defs.length = n; this.box = box;
    const rings = list.map((d) => walk(d)[0]), pts = rings.flat(), b = boxOf(pts), mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], on = this.under([mid]), host = this.where, bulk = Math.max(b[2] - b[0], b[3] - b[1]), small = bulk < LIMIT.bulk, ink = mat === 'black' && small, fill = this.tune.paint?.[(this.count ?? -1) + 1] ? `class="${this.tune.paint[(this.count ?? -1) + 1] === 'white' ? 'n' : 'i'}"` : ink ? 'class="i"' : 'class="b" style="--f:' + this.sweepOf() + '"', d = list.join(''), front = pl.side === 'right' ? Math.PI * .75 : Math.PI / 4, coat = this.next(pts), bit = small && !coat ? this.bits.length : undefined;
    let art = `${this.rim(d)}${this.seam(d)}${list.map((x) => `<path ${fill} d="${x}"/>`).join('')}`; for (const r of rings) this.lay(r, coat ? (coat === 'white' ? 'white' : 'ink') : ink ? 'ink' : 'sweep', { mat, bit });
    // A ring where the outline bends, from one side of the body round its front to the other.
    const bends = outline.slice(1).map((s, i) => { const u = tan(outline[i], outline[i].line ? 1 : .999), v = tan(s, s.line ? 0 : .001); return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > .5 ? s.p[0] : null; }).filter(Boolean), end = outline.at(-1).p.at(-1);
    if (!small) for (const [r, h] of [...bends, end].filter(([r, h], i, all) => r > 6 && h > 2.4 && all.findIndex((q) => Math.abs(q[1] - h) < 2.4) === i)) {
      const P = (a) => project(at(shift(pl, h), [r * Math.cos(front + a), r * Math.sin(front + a)])), q = Math.PI / 2, c = arc(0, 0, r, front - q, front + q).map((s) => 'C' + s.p.slice(1).map((p) => pt(project(at(shift(pl, h), p)))).join(' ')).join('');
      art += this.hold(`M${pt(P(-q))}${c}`, [P(-q), P(q)], r * 3, { from: true, to: true, must: ink });
    }
    for (const p of [[b[0], b[1]], [b[2], b[3]]]) this.see(p); if (small && !coat) { this.where = on === 'stand' ? null : host; art = this.detail(art, pts, { kind: 'body' }); } this.body.push(art); return list;
  }
  hatch() { return ''; }
  recess(pl, contour, depth, mat, floor) {
    const hole = this.path(pl, [contour]), down = shift(pl, -depth), base = this.path(down, [contour]), pts = this.points(pl, contour), kind = roleOf(floor), b = boxOf(pts), small = Math.min(b[2] - b[0], b[3] - b[1]) < 9, tone = kind === 'white' ? 'white' : kind === 'black' ? 'ink' : small ? 'ink' : 'sweep'; if (!this.stands && this.under([[(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]]) === 'stand') return hole; this.lay(pts, tone, { mat: kind });
    // The floor fills the whole opening and the wall lies on it, so that no dark line shows along the edge they share.
    const sunk = (edge, floor, paint) => (tone === 'ink' ? `<path class="i" d="${edge}"/>` : `<path ${paint} d="${edge}"/><g clip-path="${this.clip(edge)}"><path class="i" fill-rule="evenodd" d="M${f(b[0] - 40)} ${f(b[1] - 40)}H${f(b[2] + 40)}V${f(b[3] + 40)}H${f(b[0] - 40)}Z${floor}"/></g>`);
    if (this.spin) { const q = this.put(pl); if (q.away) return hole; const h = this.path(q, [contour]); this.body.push(sunk(h, this.path(shift(q, -depth), [contour]), tone === 'white' ? 'class="n"' : `style="fill:${this.sweepOf(pts)}"`)); return hole; }
    const on = tone === 'white' ? 'class="n"' : tone === 'ink' ? 'class="i"' : `style="fill:${this.sweepOf(pts)}"`;
    this.body.push(sunk(hole, base, on)); return hole;
  }
  /** A clear body: what it covers shows through a second, thinner coat of the sweep. */
  acrylic(behind, pl, contour, depth, o) {
    const turned = typeof pl === 'function', { name } = (turned ? contour : o) ?? {}; let body; const named = (art) => (name ? `<g data-n="${name}">${art}</g>` : art), from = this.ground.length;
    const skin = this.group(() => { body = turned ? pl() : this.form(pl, contour, depth, 'acrylic'); }), mine = this.ground.splice(from), held = this.group(behind); this.ground.push(...mine); this.panes++;
    this.body.push(named(skin.replace(/\u0003\d+\u0004/g, '')) + held + named(`<g class="g">${skin.replace(/\u0001.*?\u0002/g, '').replace(/<path class="pz-s"[^>]*\/>/g, '')}</g>`)); return body;
  }
  rest(face, ...bodies) { const { between = '' } = this; this.between = ''; if (between) this.raw(between); return bodies.map(([, , , , draw, name]) => { let all; const art = this.group(() => { all = draw(); }); this.body.push(name ? `<g data-n="${name}">${art}</g>` : art); return all; }); }
  cast() { return this; }
  part(name, fn) { if (this.spins?.[name]) { const draw = fn, was = this.spin; fn = () => { this.spin = this.spins[name]; const out = draw(); this.spin = was; return out; }; } if (this.turned?.[name]) fn = this.turned[name]; let out; (this.names ??= []).push(name); const art = this.group(() => { out = fn(); }); this.names.pop(); this.body.push(`<g data-n="${name}">${art}</g>`); return out; }
  dry(fn) { const { panes } = this, n = this.defs.length, g = this.ground.length, m = this.marks.length, q = this.bits.length; let out; this.group(() => { out = fn(); }); this.defs.length = n; this.ground.length = g; this.marks.length = m; this.bits.length = q; this.panes = panes; return out; }
  /** A part that comes out of another body. The outline takes its shape at rest, once where it stands and once where it moves, and not the length that is hidden.
   *  The line round it at rest lies under it, since the clip would cut that line where the part goes in. */
  slide(name, dir, far, draw) {
    const { body, count } = this, found = [...(this.found ?? [])], RIM = /\u0001.*?\u0002/gs, from = this.bits.length; let rims = [], fixed = '';
    this.dry(() => { const art = this.group(() => draw(0)), whole = (t) => t.replace(/\u0005(\d+)\u0006/g, (_, i) => whole(this.bits[i].art)); rims = whole(art).match(RIM) ?? []; fixed = (art.match(RIM) ?? []).join(''); });
    this.count = count; this.found = found; this.body = []; const seen = super.slide(name, dir, far, draw); let art = this.body.join(''), n = 0;
    const swap = (t) => t.replace(/\u0001.*?\u0002|\u0005(\d+)\u0006/gs, (m, i) => { if (i === undefined) return rims[n++] ?? m; if (i >= from) this.bits[i].art = swap(this.bits[i].art); return m; });
    art = fixed + this.seam([...new Set(seen)].join('')) + swap(art); this.body = body; this.body.push(art); return seen;
  }
  /** Without the plate there is no foot under a sign, nor the peg (parts.mjs) that holds the sign on it. */
  block(x, y, z, w, d, h, r, mat, o) { if (!this.stands && ((z === 9 && d === 11 && r === 4 && h < 9) || (w === 6 && d === 4 && h === 8 && r === 1))) return []; return super.block(x, y, z, w, d, h, r, mat, o); }

  // ---- the plate under an icon
  base(draw, pl, contour) {
    const keep = [...this.box], top = this.path(pl, [contour]), pts = this.points(pl, contour);
    if (!this.stands) { this.floor = pts; this.lay(pts, 'stand'); return top; }
    draw(); this.lay(pts, 'stand'); return top;
  }
  stand(x, y, w, d, r, { h = 8 } = {}) { const pl = { side: 'top', o: [x, y, h + 4], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, c = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]; return this.base(() => this.board(super.block(x, y, h + 4 - (h < 9 ? 4 : h), w, d, h < 9 ? 4 : h, r, 'white')), pl, this.round4(w, d, r)); }
  plinth(x, y, r, { h = 5 } = {}) { const pl = { side: 'top', o: [x, y, h + 4], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }; return this.base(() => this.board(this.disc(x, y, h + 4 - (h < 9 ? 4 : h), r, h < 9 ? 4 : h, 'white')), pl, circle(0, 0, r)); }
  round4(w, d, r) { return rounded(w, d, r); }
  board() {}

  /** Which details stay: the groups of like ones that show most, and nothing that is too fine to read. */
  choose(k) {
    const sets = [], keep = new Set();
    this.bits.forEach((b, i) => { const body = b.kind === 'body' && !b.sign, s = sets.findLast((o) => o.body === body && o.host === b.host && i - o.last < 6 && Math.max(o.area, b.area) < Math.min(o.area, b.area) * (body ? 3.2 : 9)); if (s) { s.of.push(i); s.last = i; } else sets.push({ body, host: b.host, on: b.on, area: b.area, last: i, of: [i] }); });
    const shown = (s) => s.of.reduce((n, i) => n + this.bits[i].area * (this.bits[i].sign ? 4 : 1), 0) * (s.of.length > LIMIT.many ? .2 : 1), plain = (s) => s.of.every((i) => this.bits[i].fine * k < LIMIT.fine * (this.bits[i].kind === 'line' ? .45 : 1));
    const { off = [], on = [], dense } = this.tune, out = (i) => off.includes(i) || off.includes(this.bits[i].name);
    const left = { marks: this.tune.marks ?? LIMIT.marks, bodies: this.tune.bodies ?? LIMIT.bodies };
    for (const s of sets.sort((p, q) => shown(q) - shown(p))) { const way = s.body ? 'bodies' : 'marks'; s.of = s.of.filter((i) => !out(i)); if (!s.of.length || !left[way] || plain(s) || (s.on !== undefined && !keep.has(s.on)) || (s.of.length > LIMIT.many && !dense)) continue; s.of.forEach((i) => keep.add(i)); left[way]--; }
    const stay = (i) => { if (i === undefined || keep.has(i)) return; keep.add(i); stay(this.bits[i]?.on); }; on.forEach((i) => (typeof i === 'string' ? this.bits.forEach((b, j) => { if (b.name === i) stay(j); }) : keep.add(i))); this.sets = sets.map((s) => ({ ...s, kept: s.of.some((i) => keep.has(i)) })); return keep;
  }
  /** The artwork with its details and lines in place. */
  finish(art, k) {
    const bits = this.kept = this.still && this.still.bits.length === this.bits.length ? this.still.kept : this.choose(k); for (let was = ''; was !== art;) { was = art; art = art.replace(/\u0005(\d+)\u0006/g, (_, i) => (bits.has(Number(i)) ? this.bits[i].art : '')); }
    return art.replace(/\u0007[-\d.]+\u0008/g, '');
  }
  svg({ size } = {}) {
    const fit = (p) => { const b = boxOf(p); return [b, Math.min(3, FIT / Math.max(b[2] - b[0], b[3] - b[1]))]; }, rough = this.body.join('').replace(/\u0005(\d+)\u0006/g, (_, i) => (this.bits[i].kind === 'body' ? this.bits[i].art : ''));
    if (this.still) this.fitted = this.still.fitted;
    const all = dimmed(this.finish(this.body.join(''), this.fitted?.k ?? fit(extent(outline(rough)))[1]), this.fades), rims = outline(all), pts = [...extent(rims), ...this.bits.flatMap((b, i) => (b.free && this.kept.has(i) ? b.free : []))], [b, size1] = fit(pts), { k, x, y } = this.fitted ??= { k: size1, x: SIZE / 2 - (b[0] + b[2]) / 2 * size1, y: SIZE / 2 - (b[1] + b[3]) / 2 * size1 };
    // A part that turns keeps the lines and the sweep the icon has at rest.
    const kept = this.lined = this.still?.marks.length === this.marks.length ? this.still.lined : new Set(this.marks.map((m, i) => [m.long, i]).sort((p, q) => q[0] - p[0]).slice(0, this.tune.lines ?? LIMIT.lines).map((m) => m[1])), reach = this.reach = this.still?.reach ?? pts;
    const art = all.replace(/\u0001.*?\u0002/g, '').replace(/\u0003(\d+)\u0004/g, (_, i) => (kept.has(Number(i)) ? this.marks[i].art : '')).replace(/(?:<path class="pz-l"[^>]*>)+/g, (run) => `<g class="pz-w">${run}</g>`);
    return `<svg class="pz" xmlns="http://www.w3.org/2000/svg"${size ? ` width="${size}" height="${size}"` : ''} viewBox="0 0 ${SIZE} ${SIZE}" style="--k:${+k.toFixed(3)}"><defs>${STOPS(this.id, reach)}${this.defs.join('')}</defs><g transform="translate(${f(x)} ${f(y)}) scale(${+k.toFixed(3)})"><g class="pz-o">${rims}</g>${art}${this.tune.numbers ? (this.found ?? []).map(([n, a, c]) => `<text x="${a}" y="${c}" style="font:700 ${9 / k}px sans-serif;fill:#e0002a;stroke:#fff;stroke-width:${2 / k}px;paint-order:stroke;text-anchor:middle">${n}</text>`).join('') : ''}</g></svg>`;
  }
}
// A cloud with deeper dents between its bumps, in the place of another one.
const puff = (c) => { const b = boxOf(c.flatMap((s) => s.p)), own = cloud([[11, 11, 11], [30, 26, 17], [53, 14, 14]]), o = boxOf(own.flatMap((s) => s.p)), k = [(b[2] - b[0]) / (o[2] - o[0]), (b[3] - b[1]) / (o[3] - o[1])]; return own.map((s) => ({ ...s, p: s.p.map(([x, y]) => [b[0] + (x - o[0]) * k[0], b[1] + (y - o[1]) * k[1]]) })); };
const rounded = (w, d, r) => { const q = Math.min(r, w / 2, d / 2), P = Math.PI / 2, L = (a, b) => ({ line: true, p: [a, b] }); return [...arc(w - q, q, q, -P, 0), L([w, q], [w, d - q]), ...arc(w - q, d - q, q, 0, P), L([w - q, d], [q, d]), ...arc(q, d - q, q, P, P * 2), L([0, d - q], [0, q]), ...arc(q, q, q, P * 2, P * 3), L([q, 0], [w - q, 0])]; };
/** The rims alone, in the groups they belong to, so that a part takes its outline along when it moves. */
const outline = (art) => { let out = art.replace(/\u0001(.*?)\u0002|<(\/?)g([^>]*)>|[^<\u0001]+|</gs, (t, rim, close, a) => { if (rim !== undefined) return rim; if (close) return '</g>'; if (a !== undefined) return `<g${['data-n', 'transform'].map((n) => a.match(new RegExp(` ${n}="[^"]*"`))?.[0] ?? '').join('')}>`; return ''; }); for (let was = ''; was !== out;) { was = out; out = out.replace(/<g[^>]*><\/g>/g, ''); } return out; };
/** A part that goes dark leaves its outline and a dark shape where it is, so that it dims and the page does not show through. */
function dimmed(art, fades) {
  for (const name of fades ?? []) for (let at = 0; (at = art.indexOf(`<g data-n="${name}"`, at)) >= 0;) {
    const tags = /<(\/?)g\b[^>]*>/g; tags.lastIndex = at; let deep = 0, end; for (let t; (t = tags.exec(art));) { deep += t[1] ? -1 : 1; if (!deep) { end = tags.lastIndex; break; } }
    const own = art.slice(at, end), rims = own.match(/\u0001.*?\u0002/gs); if (!rims) { at = end; continue; }
    const dark = rims.join('').replace(/[\u0001\u0002]/g, '').replace(/class="l o" style="--w:([\d.]+)"/g, (_, w) => `class="l i" stroke-width="${+w + 2}"`).replace(/<path d=/g, '<path class="i" d='), now = `${rims.join('')}${dark}${own.replace(/\u0001.*?\u0002/gs, '')}`;
    art = art.slice(0, at) + now + art.slice(end); at += now.length;
  }
  return art;
}
/** The points of an outline layer, where its groups and shapes put them, and how far its thick lines reach. */
function extent(layer) {
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const read = (v) => { let m = [1, 0, 0, 1, 0, 0]; for (const [, n, a] of (v ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) { const q = a.trim().split(/[\s,]+/).map(Number), r = (q[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), [x = 0, y = 0] = q.slice(1); m = mul(m, n === 'matrix' ? q : n === 'translate' ? [1, 0, 0, 1, q[0], q[1] ?? 0] : n === 'scale' ? [q[0], 0, 0, q[1] ?? q[0], 0, 0] : [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]); } return m; };
  const stack = [[1, 0, 0, 1, 0, 0]], out = [];
  for (const [, close, tag, a] of layer.matchAll(/<(\/?)(g|path)([^>]*)>/g)) {
    if (close) { stack.pop(); continue; } const m = mul(stack.at(-1), read(a.match(/ transform="([^"]*)"/)?.[1])); if (tag === 'g') { stack.push(m); continue; }
    const w = Number(a.match(/--w:([\d.]+)/)?.[1] ?? 0) / 2; for (const [x, y] of walk(a.match(/ d="([^"]*)"/)[1]).flat()) { const q = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; out.push(q); if (w) out.push([q[0] - w, q[1] - w], [q[0] + w, q[1] + w]); }
  }
  return out;
}
const STOPS = (id, pts) => { const c = Math.cos(TURN), s = Math.sin(TURN); let lo = 1e9, hi = -1e9; for (const [x, y] of pts) { const v = x * c - y * s; lo = Math.min(lo, v); hi = Math.max(hi, v); } return `<linearGradient id="${id}-s" gradientUnits="userSpaceOnUse" x1="${f(c * hi)}" y1="${f(-s * hi)}" x2="${f(c * lo)}" y2="${f(-s * lo)}">${SWEEP.map(([o, w], i) => `<stop offset="${o}" style="stop-color:var(--pz-${i},color-mix(in oklab,var(--pz-ink),#fff ${f(w * 100)}%))"/>`).join('')}</linearGradient>`; };

// Whether everything in an icon hangs together without the plate under it.
function whole(s) {
  const g = s.ground.filter((o) => o.tone !== 'stand' && !o.part), root = g.map((_, i) => i), find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
  const near = (a, b) => { const gap = 7; if (a.box[0] > b.box[2] + gap || b.box[0] > a.box[2] + gap || a.box[1] > b.box[3] + gap || b.box[1] > a.box[3] + gap) return false; return a.pts.some((p) => inside(b.pts, p)) || b.pts.some((p) => inside(a.pts, p)) || a.pts.some((p) => b.pts.some((q) => len(sub(p, q)) < gap)); };
  for (let i = 0; i < g.length; i++) for (let j = 0; j < i; j++) if (find(i) !== find(j) && near(g[i], g[j])) root[find(i)] = find(j);
  return new Set(g.map((_, i) => find(i))).size < 2;
}

/** The material, as rules. --pz-ink: the dark end. --pz-line: how far the outline grows outwards. --pz-edge, --pz-soft: the white lines. */
/** The weight of the lines on an icon shown at a size, against 128: heavier when small, finer when large. The outline changes less than the fine lines. */
export const weights = (size) => { const r = 128 / Math.max(24, Math.min(512, size)); return { '--pz-out': +(r ** .25).toFixed(3), '--pz-thin': +(r ** .6).toFixed(3) }; };
export const CSS = `.pz{--pz-ink:#484A51;--pz-line:2.25;--pz-edge:1.3;--pz-soft:.5;--k:1;--pz-out:1;--pz-thin:1;overflow:visible}.pz path{stroke-linejoin:round}.pz .i{fill:var(--pz-ink)}.pz .n{fill:#fff}.pz .h{opacity:.35}.pz .b{fill:var(--f);stroke:var(--f);stroke-width:.4}.pz .r{stroke:var(--pz-ink);stroke-width:calc(1.8px*var(--pz-thin)/var(--k));paint-order:stroke}.pz .q{opacity:.85}.pz .g{opacity:.45}.pz .l{fill:none}.pz .l.i{stroke:var(--pz-ink)}.pz .l.n{stroke:#fff}.pz-s{fill:var(--pz-ink);stroke:var(--pz-ink);stroke-width:calc(2.4px*var(--pz-thin)/var(--k))}.pz-w{opacity:var(--pz-soft)}.pz-l{fill:none;stroke:#fff;stroke-width:calc(var(--pz-edge)*var(--pz-thin)*1px/var(--k));stroke-linecap:round}.pz-o *{fill:var(--pz-ink);stroke:var(--pz-ink);stroke-linejoin:round;stroke-width:calc(var(--pz-line)*var(--pz-out)*2px/var(--k))}.pz-o .o{fill:none;stroke-width:calc(var(--w)*1px + var(--pz-line)*var(--pz-out)*2px/var(--k))}`;
const text = (s, icon, size) => s.svg({ size }).replace('<svg class="pz"', `<svg class="pz" role="img" aria-label="${icon.label}"`);
const scene = (icon, id, tune, fades) => { const { stand } = tune; let s = new Solid(id, { stand: stand ?? false, tune, fades }); icon.draw(s); if (stand === undefined && s.floor && !whole(s)) { s = new Solid(id, { stand: true, tune, fades }); icon.draw(s); } return s; };
/** An icon as SVG text. moving: keep the names that motion needs. */
export function render(icon, { id = 'icon', size, moving = false, tune = {}, fades } = {}) { const out = text(scene(icon, id, tune, fades), icon, size); return moving ? out : out.replace(/ data-(?:n|at)="[^"]*"/g, ''); }
/** The details of an icon: the number of each, its kind, where it is on the canvas, and whether it stays. */
export function details(icon, { tune = {} } = {}) { const s = scene(icon, 'icon', tune); s.svg(); const { k, x, y } = s.fitted; return s.bits.map((b, i) => ({ i, kind: b.kind, at: [b.at[0] * k + x, b.at[1] * k + y], kept: s.kept.has(i) })); }
/** For a part that turns in depth: a function that gives the whole icon with that part drawn at an angle. */
export function turner(icon, part, draw, { id, tune = {}, fades }) { const still = scene(icon, id, tune, fades); still.svg(); return (angle) => { const s = new Solid(`${id}-${part}`, { stand: still.stands, tune, still, fades, turned: { [part]: () => draw(s, angle) } }); icon.draw(s); return text(s, icon); }; }
const AXES = { x: [1, 2], y: [2, 0], z: [0, 1] };
/** For a part, or for the whole icon as 'all', that turns about an axis through its middle: a function that gives the icon with it at an angle in degrees.
 *  heap: its bodies stand side by side, and are not one stack. */
export function spinner(icon, part, axis, { id, tune = {}, at: middle, heap = false }) {
  const still = scene(icon, id, tune); still.svg(); const room = still.room[part], c = middle ?? room[0].map((v, i) => (v + room[1][i]) / 2), [i, j] = AXES[axis];
  return (angle) => {
    const t = angle * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t), turn = (v) => { const o = [...v]; o[i] = v[i] * cos - v[j] * sin; o[j] = v[i] * sin + v[j] * cos; return o; }, n = turn(still.chief.n), spin = { angle: angle % 360, heap, away: n[0] + n[1] + n[2] < 1e-3, turn, move: (p) => turn(p.map((v, k) => v - c[k])).map((v, k) => v + c[k]) };
    const s = new Solid(`${id}-${part}`, { stand: still.stands, tune, still }); if (part === 'all') { s.spin = spin; s.body.push(s.group(() => icon.draw(s))); } else { s.spins = { [part]: spin }; icon.draw(s); } return text(s, icon);
  };
}
