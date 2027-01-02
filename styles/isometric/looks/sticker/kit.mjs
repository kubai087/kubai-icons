// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// A study of one material: a body in a single sweep from dark to white, white lines of one weight
// along its bends, and a dark outline that grows outwards around the whole.
import { project, at, shift, move, bez, tan, cut, flip, circle } from '../../geometry.mjs';

const EYE = [1, 1, 1], n2 = (v) => String(+v.toFixed(2)), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), pair = (p) => `${n2(p[0])} ${n2(p[1])}`, sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]);
const H = Math.sqrt(3) / 2;
// A path that runs the same way round as every other. Shapes that overlap in a clip and run opposite ways would cut each other out.
function oneWay(d) {
  const rings = d.split(/(?=M)/).map((r) => { const at = []; r.replace(/([MLC])([^MLCZ]*)/g, (_, c, v) => { const n = v.match(/-?[\d.]+/g).map(Number), p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); if (c === 'L') p.forEach((q) => at.push(['L', [q]])); else for (let i = 0; i < p.length; i += c === 'C' ? 3 : 1) at.push([c, p.slice(i, i + (c === 'C' ? 3 : 1))]); }); return at; });
  const all = rings[0].flatMap(([, p]) => p), area = all.reduce((s, [x, y], i) => { const [u, v] = all[(i + 1) % all.length]; return s + x * v - u * y; }, 0); if (area >= 0) return d;
  return rings.map((at) => { let out = `M${pair(at.at(-1)[1].at(-1))}`; for (let i = at.length - 1; i > 0; i--) { const [c, p] = at[i], to = at[i - 1][1].at(-1); out += c === 'C' ? `C${[p[1], p[0], to].map(pair).join(' ')}` : `L${pair(to)}`; } return `${out}Z`; }).join('');
}
// The one sweep: how much white is mixed into the ink, from its dark end to its light one.
const SWEEP = [[0, .06], [.28, .24], [.52, .52], [.75, .83], [.93, 1]];
// How long a line takes to fade where its edge turns out of sight, and the widest rounded corner that still gets a line.
const FADE = 16, CORNER = 19;

export class Scene {
  constructor(k, by, id) { Object.assign(this, { k, by, id, parts: [], box: [1e9, 1e9, -1e9, -1e9], defs: [], n: 0 }); }
  put(p) { const q = project(p); return [q[0] * this.k + this.by[0], q[1] * this.k + this.by[1]]; }
  on(pl, p) { return this.put(at(pl, p)); }
  /** An object of its own. seam: the width of the dark line around it where it covers another. within: a clip that stays where it is when the object moves. */
  part(draw, { seam = 0, name, within } = {}) { this.now = { seam, name, within, id: `${this.id}g${this.parts.length}`, pts: [], rim: [], art: [] }; this.parts.push(this.now); draw(); }
  grow(p) { this.now.pts.push(p); const b = this.box; b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }
  trace(pl, c, first = 'M') { return first + pair(this.on(pl, c[0].p[0])) + c.map((s) => (s.line ? 'L' : 'C') + s.p.slice(1).map((p) => pair(this.on(pl, p))).join(' ')).join(''); }
  points(pl, c) { return c.flatMap((s) => Array.from({ length: 9 }, (_, i) => this.on(pl, bez(s, i / 8)))); }
  /** How far the icon reaches along the sweep. */
  reach() { const v = this.parts.flatMap((g) => g.pts.map(([x, y]) => x - y)); return [Math.max(...v) / 2, Math.min(...v) / 2]; }
  /** The one sweep, over the whole icon: every part shares it, and it stays where it is when a part turns. */
  sweep() {
    const [hi, lo] = this.span ?? this.reach();
    return `<linearGradient id="${this.id}s" gradientUnits="userSpaceOnUse" x1="${n2(hi)}" y1="${n2(-hi)}" x2="${n2(lo)}" y2="${n2(-lo)}">${SWEEP.map(([o, w], i) => `<stop offset="${o}" style="stop-color:var(--pz-${i},color-mix(in oklab,var(--pz-ink),#fff ${n2(w * 100)}%))"/>`).join('')}</linearGradient>`;
  }
  /** A white line through screen points, from end to end. a, b: whether it fades out at its first and last point. */
  stroke(pts, a = false, b = false) {
    const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + len(sub(pts[i], pts[i - 1]))); const L = d.at(-1); if (L < 3) return;
    let paint = ''; const out = `M${pts.map(pair).join('L')}`;
    if (a || b) {
      const p = pts[0], q = pts.at(-1), v = sub(q, p), M = dot(v, v), to = (x) => { const i = Math.max(1, d.findIndex((y) => y >= x)), t = (x - d[i - 1]) / (d[i] - d[i - 1] || 1); return dot(sub([0, 1].map((n) => pts[i - 1][n] + (pts[i][n] - pts[i - 1][n]) * t), p), v) / M; }, f = Math.min(FADE, L * .3), id = `${this.id}l${this.n++}`;
      this.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n2(p[0])}" y1="${n2(p[1])}" x2="${n2(q[0])}" y2="${n2(q[1])}">${a ? `<stop stop-color="#fff" stop-opacity="0"/><stop offset="${n2(to(f))}" stop-color="#fff"/>` : ''}${b ? `<stop offset="${n2(to(L - f))}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>` : ''}</linearGradient>`); paint = ` style="stroke:url(#${id})"`;
    }
    this.now.art.push(`<path class="pz-l" d="${out}"${paint}/>`); this.now.lined = true;
  }
  /** A white line on a face, through points of that face. */
  line(pl, pts, a = false, b = false) { this.stroke(pts.map((p) => this.on(pl, p)), a, b); }
  // The points of a run on screen, dense enough to read as a curve.
  path(pl, run) { return run.flatMap((s, i) => (s.line ? [0, 1] : Array.from({ length: 25 }, (_, n) => n / 24)).slice(i ? 1 : 0).map((t) => this.on(pl, bez(s, t)))); }
  add(d, fill, { rule, clip, rim = true } = {}) { const r = rule ? ` fill-rule="${rule}"` : '', c = clip ? ` clip-path="url(#${clip})"` : ''; if (rim && !clip) this.now.rim.push(`<path d="${d}"${r}/>`); this.now.art.push(`<path d="${d}" fill="${fill}"${fill.startsWith('url') ? ` stroke="${fill}"` : ''}${r}${c}/>`); }
  clip(d) { const id = `${this.id}c${this.n++}`; this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return id; }
  /** The sides of a swept contour that face the viewer, as runs of cubics. */
  runs(pl, c) {
    const face = (s, t) => { const d = tan(s, t); return dot([0, 1, 2].map((i) => pl.u[i] * d[1] - pl.v[i] * d[0]), EYE); }, N = 43, w = .996 / N;
    const all = c.flatMap((s) => {
      if (s.line) return [{ s, see: face(s, .5) > 1e-6 }]; const cuts = []; let p = face(s, .002);
      for (let i = 1; i <= N; i++) { const t = .002 + w * i, q = face(s, t); if (p * q < 0) { let a = t - w, b = t; for (let j = 0; j < 24; j++) { const m = (a + b) / 2; face(s, a) * face(s, m) <= 0 ? b = m : a = m; } cuts.push((a + b) / 2); } p = q; }
      const out = []; let rest = s, done = 0; for (const t of cuts) { const [x, y] = cut(rest, (t - done) / (1 - done)); out.push(x); rest = y; done = t; } out.push(rest); return out.map((x) => ({ s: x, see: face(x, .5) > 1e-6 }));
    });
    if (all.every((x) => x.see)) return [all.map((x) => x.s)]; const i0 = all.findIndex((x, i) => !x.see && all[(i + 1) % all.length].see), out = []; if (i0 < 0) return [];
    for (let i = 1; i <= all.length; i++) { const x = all[(i0 + i) % all.length]; if (!x.see) { out.push(null); continue; } if (!out.at(-1)) out.push([]); out.at(-1).push(x.s); }
    return out.filter(Boolean);
  }
  /** The stretches of a contour that have a side of the body behind them, as points of its plane. */
  edges(c, depth) {
    const pts = c.flatMap((s) => { const n = s.line ? Math.max(2, Math.ceil(len(sub(s.p[0], s.p.at(-1))) / .5)) : 32; return Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, p = bez(s, t), d = tan(s, t), l = len(d) || 1; return { p, q: [p[0] + d[1] / l * .5, p[1] - d[0] / l * .5], s, i, n }; }); });
    // The sides of the outline, sorted into rows by height, so that a point is only held against those of its row.
    const ys = pts.map((o) => o.p[1]), low = Math.min(...ys), high = Math.max(...ys), tall = (high - low) / 64 || 1, row = (y) => Math.min(63, Math.floor((y - low) / tall)), rows = Array.from({ length: 64 }, () => []);
    pts.forEach((o, i) => { const a = o.p, b = pts.at(i - 1).p, side = [a[0], a[1], b[0], b[1]]; for (let k = row(Math.min(a[1], b[1])); k <= row(Math.max(a[1], b[1])); k++) rows[k].push(side); });
    const inside = ([x, y]) => { let odd = false; if (y >= low && y <= high) for (const [a, b, e, f] of rows[row(y)]) if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) odd = !odd; return odd; };
    for (const o of pts) { o.in = false; for (let t = .5; t <= depth && !o.in; t += Math.min(1, depth / 8)) o.in = inside([o.q[0] - t, o.q[1] - t]); }
    if (pts.every((o) => o.in)) return [[...pts, pts[0]].map((o) => o.p)]; const at0 = pts.findIndex((o, i) => o.in && !pts.at(i - 1).in), out = []; if (at0 < 0) return [];
    for (let i = 0; i < pts.length; i++) { const o = pts[(at0 + i) % pts.length]; if (!o.in) { out.push(null); continue; } if (!out.at(-1)) out.push([]); if (!o.i) out.at(-1).push(o.s.p[0]); if (!o.s.line || o.i === 0 || o.i === o.n - 1 || !pts.at((at0 + i + 1) % pts.length).in || !pts.at((at0 + i - 1) % pts.length).in) out.at(-1).push(o.p); }
    return out.filter(Boolean);
  }
  /** Where a run of sides bends: at its sharp joints, and halfway round its small corners. */
  bends(pl, run) {
    const ang = (s, t) => { const d = tan(s, t); return Math.atan2(d[1], d[0]); }, diff = (a, b) => Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))), out = [];
    run.forEach((s, i) => { if (i && diff(ang(run[i - 1], .999), ang(s, .001)) > .35) out.push(bez(s, 0)); const a = bez(s, 0), b = bez(s, 1); if (!s.line && i && i < run.length - 1 && diff(ang(s, .001), ang(s, .999)) > .5 && len(sub(a, b)) < (run[i - 1].line && run[i + 1].line ? CORNER : 7)) out.push(bez(s, .5)); });
    return out;
  }
  /** A contour on a plane, drawn back by a depth. fill, sides: paint in place of the sweep; edges, bends: how many lines to draw
   *  at most, the longest stretches of its contour and its corners from the right. */
  form(pl, c, depth, { holes = [], fill, sides, edges = fill ? 0 : 9, bends = 9 } = {}) {
    const back = shift(pl, -depth), wall = (run) => `${this.trace(pl, run)}${this.trace(back, flip(run), 'L')}Z`, sweep = `url(#${this.id}s)`, near = (run) => run.reduce((n, s) => n + dot(at(pl, bez(s, .5)), EYE), 0) / run.length;
    [...this.points(pl, c), ...this.points(back, c)].forEach((p) => this.grow(p));
    const runs = this.runs(pl, c).sort((a, b) => near(a) - near(b));
    for (const r of runs) { this.add(wall(r), sides ?? sweep); if (edges && bends) for (const p of this.bends(pl, r).slice(0, bends)) this.stroke([this.on(pl, p), this.on(back, p)]); }
    if (holes.length) { const d = holes.map((h) => this.trace(pl, h) + 'Z').join(''), m = this.clip(d); this.add(d, 'var(--pz-ink)', { rim: false }); for (const h of holes) for (const r of this.runs(pl, flip(h))) this.add(wall(r), sweep, { clip: m }); }
    this.add([c, ...holes].map((x) => this.trace(pl, x) + 'Z').join(''), fill ?? sweep, { rule: 'evenodd' });
    if (edges) {
      const all = this.edges(c, depth).map((e) => e.map((p) => this.on(pl, p))), long = (e) => e.reduce((n, p, i) => n + (i ? len(sub(p, e[i - 1])) : 0), 0);
      // An edge that leaves along the way the body is drawn back has turned out of sight: it fades there.
      const o = this.on(pl, [0, 0]), z = sub(this.on(back, [0, 0]), o), glides = (p, q) => { const v = sub(q, p); return Math.abs(dot(v, z)) / (len(v) * len(z) || 1) > .62; }, reach = (p, q) => { const v = sub(p, q), l = len(v) || 1; return [p[0] + v[0] / l * 1.6, p[1] + v[1] / l * 1.6]; };
      // Crumbs beside a longer line are left out.
      for (const e of all.sort((a, b) => long(b) - long(a)).slice(0, edges)) if (all.length === 1 || long(e) > 24) { const a = glides(e[0], e[1]), b = glides(e.at(-1), e.at(-2)); this.stroke([...(a ? [] : [reach(e[0], e[1])]), ...e, ...(b ? [] : [reach(e.at(-1), e.at(-2))])], a, b); }
      for (const h of holes) this.stroke(this.path(pl, h));
    }
  }
  /** A plate of its own on a face, in the same sweep. */
  plate(pl, c) { this.add(this.trace(pl, c) + 'Z', `url(#${this.id}s)`, { rim: false }); }
  ink(pl, ...cs) { this.add(cs.map((c) => this.trace(pl, c) + 'Z').join(''), 'var(--pz-ink)', { rule: 'evenodd', rim: false }); }
  white(pl, ...cs) { this.add(cs.map((c) => this.trace(pl, c) + 'Z').join(''), '#fff', { rule: 'evenodd', rim: false }); }
  /** A white sign that stands off a face, centred on the place it is given. */
  sign(pl, c, h = 2.6, name) { this.part(() => this.form(shift(pl, h), move(c, h / 2, h / 2), h, { fill: '#fff', sides: 'var(--pz-ink)' }), { seam: 1, name }); }
  /** A body turned about an upright axis, from [radius, height] samples, foot first. */
  turn([x, y, z], prof) {
    const a = 1.2247, b = .7071, R = [], L = [], foot = prof[0], head = prof.at(-1), C = (h) => this.put([x, y, z + h]), k = this.k;
    prof.forEach(([r, h], i) => { const p = prof[Math.max(0, i - 1)], q = prof[Math.min(prof.length - 1, i + 1)], dh = q[1] - p[1], g = dh ? b * (q[0] - p[0]) / dh : 2; if (Math.abs(g) > 1) return; const c = Math.sqrt(1 - g * g), o = C(h); R.push([o[0] + a * r * c * k, o[1] + b * r * g * k]); L.push([o[0] - a * r * c * k, o[1] + b * r * g * k]); });
    const arcTo = ([r, h], from, to) => { const o = C(h), P = (p) => Math.atan2((p[1] - o[1]) / b, (p[0] - o[0]) / a); let s = P(from), e = P(to); while (e > s) e -= Math.PI * 2; return Array.from({ length: 23 }, (_, i) => { const t = s + (e - s) * (i + 1) / 24; return [o[0] + a * r * k * Math.cos(t), o[1] + b * r * k * Math.sin(t)]; }); };
    const ring = [...R, ...(head[0] > .5 ? arcTo(head, R.at(-1), L.at(-1)) : []), ...L.reverse(), ...(foot[0] > .5 ? arcTo(foot, L.at(-1), R[0]) : [])]; ring.forEach((p) => this.grow(p)); this.add(smooth(ring), `url(#${this.id}s)`);
  }
  disc(x, y, z, r, h, o) { this.form({ side: 'top', o: [x, y, z + h], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, circle(0, 0, r), h, o); }
  out() {
    const tag = (g, art) => (g.name ? `<g data-n="${g.name}">${art}</g>` : art), cut = (g) => (g.lined ? `<clipPath id="${g.id}k">${g.rim.map((r) => r.replace(/ d="([^"]*)"/, (_, d) => ` d="${oneWay(d)}"`)).join('')}</clipPath>` : ''); return `<defs>${this.sweep()}${this.parts.map(cut).join('')}${this.defs.join('')}</defs><g class="pz-o">${this.parts.map((g) => tag(g, g.rim.join(''))).join('')}</g>${this.parts.map((g) => tag(g, `${g.seam ? `<g class="pz-s" style="--w:${g.seam}">${g.rim.join('')}</g>` : ''}<g class="pz-b"${g.lined ? ` clip-path="url(#${g.id}k)"` : ''}>${veil(g.art)}</g>`)).map((a, i) => (this.parts[i].within ? `<g clip-path="url(#${this.parts[i].within})">${a}</g>` : a)).join('')}`;
  }
}
// A closed smooth path through points; sharp bends stay sharp.
const smooth = (p) => { const n = p.length, q = (i) => p[(i + n) % n], turn = (i) => { const a = sub(q(i), q(i - 1)), b = sub(q(i + 1), q(i)); return Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) > .7; }, tang = (i) => turn(i) ? [0, 0] : [(q(i + 1)[0] - q(i - 1)[0]) / 6, (q(i + 1)[1] - q(i - 1)[1]) / 6]; return `M${pair(p[0])}${p.map((a, i) => { const b = q(i + 1), s = tang(i), e = tang(i + 1); return `C${pair([a[0] + s[0], a[1] + s[1]])} ${pair([b[0] - e[0], b[1] - e[1]])} ${pair(b)}`; }).join('')}Z`; };

export const SIZE = 128, FIT = 88;
/** Lines that meet fade as one, so that no brighter dot shows where they join. */
const veil = (art) => art.join('').replace(/(?:<path class="pz-l"[^>]*>)+/g, (run) => `<g class="pz-w">${run}</g>`);

/** The material, as rules. --pz-soft: how strong the white lines are. --pz-ink: the dark end. --pz-line: how far the outline grows outwards. */
export const CSS = `.pz{--pz-ink:#484A51;--pz-line:2.25;--pz-edge:1.3;--pz-soft:.5;--pz-out:1;--pz-thin:1;overflow:visible}.pz-o,.pz-s{fill:var(--pz-ink);stroke:var(--pz-ink);stroke-linejoin:round}.pz-b{stroke-width:.4;stroke-linejoin:round}.pz-w{opacity:var(--pz-soft)}.pz-l{fill:none;stroke:#fff;stroke-width:calc(var(--pz-edge)*var(--pz-thin)*1px);stroke-linecap:round;stroke-linejoin:round}.pz-o{stroke-width:calc(var(--pz-line)*var(--pz-out)*2px)}.pz-s{stroke-width:calc(var(--w)*2px + .4px)}`;
const extents = new WeakMap();
/** angle: for an icon with a part that turns in depth. */
export function render(icon, id, { moving = false, angle = 0 } = {}) {
  if (!extents.has(icon)) { const probe = new Scene(1, [0, 0], id); icon.draw(probe, 0); extents.set(icon, { box: probe.box, span: probe.reach() }); } const { box: [a, b, c, d], span } = extents.get(icon), k = FIT / Math.max(c - a, d - b), s = new Scene(k, [SIZE / 2 - (a + c) / 2 * k, SIZE / 2 - (b + d) / 2 * k], id); s.span = span.map((v) => v * k + (s.by[0] - s.by[1]) / 2); icon.draw(s, angle);
  const out = `<svg class="pz" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="${icon.label}">${s.out()}</svg>`; return moving ? out : out.replace(/ data-n="[^"]*"/g, '');
}
