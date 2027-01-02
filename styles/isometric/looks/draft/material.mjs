// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Draws the icons of the shared shapes in the line-art material: it takes the drawing calls of the isometric kit
// and turns every colour into a grey, except one role per icon, which carries the accent.
import { Scene, DEFAULTS } from './kit.mjs';
import { project, shift, bez, tan, arc, circle, rrect, plane, flip, clockwise, f, pt, add, at } from '../../geometry.mjs';

// Icons ask for a colour by role and tone. Each is a marker here, which becomes a grey or the accent when it is drawn.
const SMALL = .6, INNER = .42, ROLES = ['main', 'lite', 'white', 'black', 'acrylic', 'mark', 'beam'], mark = (role, tone) => `#E${ROLES.indexOf(role)}C0D${tone}`;
const tones = (role) => ({ T: mark(role, 0), L: mark(role, 1), R: mark(role, 2), line: mark(role, 2), right: [mark(role, 2), mark(role, 2)], left: [mark(role, 1), mark(role, 1)], top: [mark(role, 0), mark(role, 0)], spread: [mark(role, 2), .5] });
const M = { ...Object.fromEntries(ROLES.slice(0, 5).map((r) => [r, tones(r)])), C: mark('mark', 1) };
const TOKEN = /#E\dC0D\d|#fff(?=")|#14161D|#3A4152|#000(?=")/;
const read = (c) => { const m = /^#E(\d)C0D(\d)$/.exec(c); return m ? [ROLES[m[1]], +m[2]] : /^#fff$/i.test(c) ? ['white', 0] : ['black', 1]; };
const FAMILY = { main: 'soft', lite: 'stone', white: 'paper', black: 'deep', acrylic: 'glass', mark: 'stone', beam: 'glass' };
const size = (v) => Math.hypot(...v), away = (a, b) => size([a[0] - b[0], a[1] - b[1]]), many = (c) => (Array.isArray(c[0]) ? c : [c]);
const ringArea = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, ringLength = (r) => r.reduce((a, p, i) => a + away(p, r[(i + 1) % r.length]), 0);
// The rings of path data that only holds absolute M, L, C, A and Z, close enough to measure them.
const ringsOf = (d) => d.split(/(?=M)/).filter(Boolean).map((p) => { const out = []; for (const [, c, n] of p.matchAll(/([MLCQAHVa])([^A-Za-z]*)/g)) { const v = (n.match(/-?\d*\.?\d+/g) ?? []).map(Number); if (c === 'H') out.push([v[0], out.at(-1)[1]]); else if (c === 'V') out.push([out.at(-1)[0], v[0]]); else if (c === 'A') out.push(v.slice(-2)); else if (c === 'a') out.push([out.at(-1)[0] + v.at(-2), out.at(-1)[1] + v.at(-1)], ...(v[0] ? [[out.at(-1)[0], out.at(-1)[1] - v[1]], [out.at(-1)[0], out.at(-1)[1] + v[1]]] : [])); else for (let i = 0; i + 1 < v.length; i += 2) out.push([v[i], v[i + 1]]); } return out; });

const within = (r, [x, y]) => r.reduce((is, [ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length]; return ay > y !== by > y && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !is : is; }, false);
/** The rings of a mark as groups of a shape and its holes, if some of the shapes overlap. */
function merged(rings) {
  if (rings.length < 2) return null;
  const box = rings.map((r) => r.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [1e9, 1e9, -1e9, -1e9])), holds = (j, p) => p[0] >= box[j][0] && p[0] <= box[j][2] && p[1] >= box[j][1] && p[1] <= box[j][3] && within(rings[j], p);
  const inside = rings.map((r, i) => rings.findIndex((_, j) => j !== i && r.every((p) => holds(j, p)))), outer = rings.map((_, i) => i).filter((i) => inside[i] < 0);
  if (!outer.some((i) => outer.some((j) => j !== i && rings[i].some((p) => holds(j, p))))) return null;
  return outer.map((i) => [i, ...rings.map((_, j) => j).filter((j) => inside[j] === i)]);
}

/** A contour with its small rounded corners made sharp. */
export function harden(contour, most) {
  const n = contour.length; if (n < 4) return contour;
  const long = contour.map((s) => away(s.p[0], s.p.at(-1))), sharp = new Map();
  contour.forEach((s, i) => {
    const a = contour[(i + n - 1) % n], b = contour[(i + 1) % n]; if (s.line || !a.line || !b.line) return;
    const u = tan(a, 0), v = tan(b, 0), turn = u[0] * v[1] - u[1] * v[0]; if (Math.abs(turn) < 1e-6) return;
    const p = s.p[0], q = s.p[3], k = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / turn, x = [p[0] + u[0] * k, p[1] + u[1] * k], reach = away(p, x), along = (w, z) => (w[0] * z[0] + w[1] * z[1]) / (size(w) * size(z));
    if (along(u, tan(s, .001)) < .97 || along(v, tan(s, .999)) < .97 || k < 0 || reach > most) return;
    // A side that is mostly corner belongs to a round end.
    if ([[i + n - 1, i + n - 2], [i + 1, i + 2]].some(([l, c]) => !contour[c % n].line && long[l % n] < reach * .7)) return;
    sharp.set(i, x);
  });
  return contour.flatMap((s, i) => sharp.has(i) ? [] : !s.line ? [s] : [{ line: true, p: [sharp.get((i + n - 1) % n) ?? s.p[0], sharp.get((i + 1) % n) ?? s.p[1]] }]);
}

export class Line extends Scene {
  /** set: what the first pass found out: k, the scale; accent, the role that carries the accent; pale, whether dark parts turn grey; base, whether the stand shows. */
  constructor(id, o, set = {}) { super(id, o, set.k ?? 1); this.set = set; this.M = M; this.use = {}; this.floor = null; this.grounded = false; this.most = 4.5; this.floors = new Map(); }

  // ---- what the shapes need beside the calls of the kit
  def(tag, attrs, inner) { const id = `${this.id}-${++this.n}`; this.defs.push(`<${tag} id="${id}" ${attrs}>${inner}</${tag}>`); return id; }
  clip(d) { const floor = this.floors.get(d); return `url(#${this.def('clipPath', floor ? `clip-path="url(#${this.def('clipPath', '', `<path d="${floor}"/>`)})"` : '', `<path d="${d}" clip-rule="evenodd"/>`)})`; }
  clipTo(ds) { return `clip-path="url(#${this.def('clipPath', '', ds.map((d) => `<path d="${d}"/>`).join(''))})"`; }
  grad() { return mark('beam', 0); }
  path(pl, c) { return many(c).map((k) => this.piece(pl, k) + 'Z').join(''); }
  bound(pl, c) { for (const s of c) for (const t of [0, .25, .5, .75, 1]) this.see(project(at(pl, bez(s, t)))); }
  matrix(pl) { const o = project(pl.o), u = project(pl.u), v = project(pl.v); return `matrix(${[...u, ...v, ...o].map((n) => String(+n.toFixed(4))).join(' ')})`; }
  trace(pl, ...lines) { return `<path d="${lines.map((l) => 'M' + l.map((p) => pt(project(at(pl, p)))).join('L')).join('')}"/>`; }
  dry(fn) { const n = this.defs.length, { use } = this; this.use = {}; let out; this.group(() => { out = fn(); }); this.defs.length = n; this.use = use; return out; }
  cast() { return this; }

  // ---- colours
  /** The fills of a role. kind: 'body', or 'mark' for what lies flat on a body. */
  family(role, kind, area = 0) { return this.picked(role, kind, area) ? 'pop' : role === 'black' && this.set.pale ? 'stone' : FAMILY[role]; }
  // An accent that ends in * is for the bodies that are clearly smaller than the largest one of that role.
  picked(role, kind, area = 0) { const key = `${kind}:${role}`, { accent } = this.set; return key === accent || `${key}*` === accent && area < this.set.most * SMALL; }
  count(role, kind, rings) { const a = Math.abs(rings.reduce((v, r) => v + ringArea(r), 0)); if (this.sizing) (this.use[`${kind}:${role}`] ??= []).push(a); return a; }
  // The colour of a fine line or a small mark.
  fine(role, kind = 'mark') { return this.picked(role, kind) ? this.P.popMark ?? this.P.hatch : role === 'black' ? this.P.ink : '#8C969C'; }
  /** The attributes of a flat shape: a pale fill with a fine outline, or one tone if it is too small for an outline. */
  flat(role, tone, rings) {
    const a = this.count(role, 'mark', rings), l = rings.reduce((v, r) => v + ringLength(r), 0), thick = 2 * a / (l || 1) * this.k, thin = Math.max(1, this.m), fam = this.family(role, 'mark', a);
    // A beam of light has no outline.
    if (role === 'beam' && fam === 'glass') return `data-o="thin" fill="${this.P.glass[2]}" fill-opacity=".7"`;
    if (thick < 1.15 * thin) return `data-o="thin" fill="${this.fine(role)}"`;
    return `data-o="0" fill="${this.P[fam][fam === 'deep' ? 2 : fam === 'pop' ? 1 : tone]}" stroke="${this.P.ink}" stroke-width="${f(thick < 1.7 * thin ? this.inner * .8 : this.inner)}" stroke-linejoin="round"${fam === 'glass' ? ' fill-opacity=".6"' : ''}`;
  }
  /** A line with a width of its own: a cord with an outline, or a single stroke if it is thin. paths: the elements without their colours. */
  wire(paths, role, w, scale = 1, round = false, bar = false) {
    const W = w * this.k, join = 'stroke-linecap="round" stroke-linejoin="round"', g = (color, width, own) => `<g fill="none" stroke="${color}" stroke-width="${f(width)}" ${join}>${own === undefined ? paths : paths.replace(/<path/g, `<path data-o="${own === 'thin' ? own : f(own)}"`)}</g>`;
    if (this.sizing) for (const [, d] of paths.matchAll(/ d="([^"]+)"/g)) (this.use[`mark:${role}`] ??= []).push(ringsOf(d).reduce((a, r) => a + ringLength(r) / 2, 0) * w * scale);
    // A thin bar between points in space is a structure line; a thin mark on a face takes the tone of a mark.
    if (W < 1.9 * Math.max(1, this.m)) return g(bar ? this.P.ink : this.fine(role), (bar ? this.outer : Math.min(w * scale, Math.max(this.inner, Math.min(this.outer * 1.5, w * scale * .7)))) / scale, 'thin');
    const fam = round && role === 'black' ? 'stone' : this.family(role, 'mark'); return g(this.P.ink, w + this.inner * 2 / scale, w) + g(this.P[fam][fam === 'deep' ? 2 : 1], w);
  }
  // Raw artwork of an icon, which comes with its own fills and strokes.
  raw(s) {
    if (!TOKEN.test(s)) return super.raw(s);
    const get = (tag, name) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
    s = s.replace(/<ellipse[^>]*>/g, (tag) => { const [cx, cy, rx, ry] = ['cx', 'cy', 'rx', 'ry'].map((n) => +get(tag, n)); return `<path d="M${f(cx - rx)} ${f(cy)}A${rx} ${ry} 0 0 1 ${f(cx + rx)} ${f(cy)}A${rx} ${ry} 0 0 1 ${f(cx - rx)} ${f(cy)}Z"${tag.slice(8).replace(/ (?:cx|cy|rx|ry)="[^"]*"/g, '')}`; });
    s = s.replace(/<g fill="none" stroke="([^"]+)" stroke-width="([\d.]+)"[^>]*>(.*?)<\/g>/gs, (all, c, w, inner) => TOKEN.test(c + '"') ? this.wire(inner, read(c)[0], +w, 1, true) : all);
    s = s.replace(/<g stroke="([^"]+)" stroke-width="([\d.]+)"[^>]*>(.*?)<\/g>/gs, (all, c, w, inner) => TOKEN.test(c + '"') ? this.wire(inner, read(c)[0], +w, 1, true) : all);
    s = s.replace(/<path\b[^>]*>/g, (tag) => {
      const fill = get(tag, 'fill') ?? 'none', line = get(tag, 'stroke') ?? 'none', w = +(get(tag, 'stroke-width') ?? 1), d = get(tag, 'd'), bare = tag.replace(/ (?:fill|stroke|stroke-width|stroke-linejoin|stroke-linecap)="[^"]*"/g, '');
      if (!TOKEN.test(fill + '"') && !TOKEN.test(line + '"')) return tag;
      if (fill !== 'none') { const [role, tone] = read(fill); return bare.replace('<path', `<path ${this.flat(role, tone, ringsOf(d))}`); }
      const scale = +(get(tag, 'transform')?.match(/scale\(([\d.]+)/)?.[1] ?? 1); return this.wire(bare, read(line)[0], w, scale, true, !get(tag, 'transform') && !/[CQA]/i.test(d));
    });
    return super.raw(s);
  }
  decal(pl, c, fill) {
    const cs = many(c), rings = this.rings(pl, cs), [role, tone] = read(fill), d = this.path(pl, cs); this.sole(pl, c);
    // Flat artwork on a shaded wall is a tone darker than on a lit one.
    const look = this.flat(role, role === 'black' ? tone : Math.min(2, tone + (pl.side === 'right' ? 1 : 0)), rings), shapes = merged(rings);
    if (!shapes) return super.raw(`<path d="${d}" fill-rule="evenodd" ${look}/>`);
    // Shapes that overlap read as one: their lines lie under all the fills.
    const own = shapes.map((g) => `<path d="${g.map((i) => this.path(pl, cs[i])).join('')}" fill-rule="evenodd" ${look}/>`), line = / stroke-width="([\d.]+)"/;
    return super.raw(own.map((t) => t.replace(line, (_, w) => ` stroke-width="${f(w * 2)}"`)).join('') + (line.test(look) ? own.map((t) => t.replace(/ (?:stroke[a-z-]*|data-o)="[^"]*"/g, '')).join('') : ''));
  }
  stroke(pl, d, color, w) { const u = size(project(pl.u)); return super.raw(this.wire(`<path d="${d}" transform="${this.matrix(pl)}"/>`, read(color)[0], w, u)); }
  // Notes that something is drawn flat on the stand, which then has to show.
  sole(pl) { if (this.floor !== null && pl.side === 'top' && Math.abs(pl.o[2] - this.floor) < .3) this.grounded = true; }
  // Small faces stay plain.
  texture(A, o) {
    if (this.sizing) return this;
    const a = Math.abs(A.reduce((v, r) => v + ringArea(r), 0)) * this.k ** 2, l = A.reduce((v, r) => v + ringLength(r), 0) * this.k;
    return a < 42 || 2 * a / l < 2.2 ? this : super.texture(A, o);
  }

  // ---- bodies
  form(pl, contour, depth, mat, { holes = [] } = {}) {
    const c = harden(contour, this.most), hs = holes.map((h) => harden(h, this.most)), cs = [c, ...hs], area = this.plain ? 0 : this.count(mat, 'body', this.rings(pl, [c]));
    const fam = this.plain ? 'paper' : this.family(mat, 'body', area), glass = fam === 'glass'; if (glass) { this.clear = true; this.sheer = .55; }
    this.strips = []; super.form(pl, c, depth, fam, { holes: hs, thin: this.small(pl, c, depth) }); this.sheer = 0;
    return [this.path(pl, cs), this.path(pl, cs), ...this.strips];
  }
  // The outline of a small part is as fine as an inner line.
  small(pl, c, depth) { const r = this.rings(pl, [c])[0], xs = r.map((p) => p[0]), ys = r.map((p) => p[1]); return Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * this.k < 16 || depth * this.k < 3; }
  turn(pl, outline, mat) {
    const [fu, fv, fn] = [pl.u, pl.v, pl.n].map((d) => d[0] + d[1] + d[2]), R2 = Math.hypot(fu, fv) / Math.max(.01, fn), front = Math.atan2(fv, fu), out = [], wide0 = Math.max(...outline.flatMap((s) => s.p.map((p) => p[0]))), fam = this.family(mat, 'body', wide0 * wide0 * 2.7), P0 = this.P[fam], glass = fam === 'glass', deep = fam === 'deep';
    if (glass) { this.clear = true; this.sheer = .55; }
    const line = wide0 * 2.4 * this.k < 16 ? this.inner : this.outer;
    const P = (r, h, a) => project(at(shift(pl, h), [r * Math.cos(front + a), r * Math.sin(front + a)]));
    const ring = (r, h, from, to) => arc(0, 0, r, front + from, front + to).map((s) => 'C' + s.p.slice(1).map((p) => pt(project(at(shift(pl, h), p)))).join(' ')).join('');
    const through = (ms, way) => ms.slice(1).map((m, i) => {
      const l = ms[i], a = P(l.r, l.h, way * l.a), b = P(m.r, m.h, way * m.a), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const along = (n) => { const o = P(0, 0, 0), q = P(1, 0, way * n.a + Math.PI / 2), x = q[0] - o[0], y = q[1] - o[1], k = (x * dx + y * dy < 0 ? -1 : 1) * len / 3 / (Math.hypot(x, y) || 1); return [x * k, y * k]; }, u = along(l), v = along(m);
      return len < .01 ? '' : `C${pt([a[0] + u[0], a[1] + u[1]])} ${pt([b[0] - v[0], b[1] - v[1]])} ${pt(b)}`;
    }).join('');
    const limit = Math.atan(R2), runs = [], turnAt = (m) => Math.acos(Math.max(-1, Math.min(1, Math.tan(Math.max(-1.5, Math.min(1.5, m.lean))) / R2))), note = (s, t) => { const [r, h] = bez(s, t), [dr, dh] = tan(s, Math.min(.999, Math.max(.001, t))); return { r, h, lean: Math.atan2(dr, dh) }; };
    const marks = outline.flatMap((s) => {
      const ts = s.line ? [0, 1] : Array.from({ length: 11 }, (_, i) => i / 10), past = (t) => Math.abs(note(s, t).lean) >= limit;
      if (!s.line) for (let i = 10; i > 0; i--) if (past(ts[i]) !== past(ts[i - 1])) { let [a, b] = [ts[i - 1], ts[i]]; for (let n = 0; n < 24; n++) { const m = (a + b) / 2; past(m) === past(a) ? a = m : b = m; } ts.splice(i, 0, a, b); }
      if (!s.line) for (let i = 1; i < ts.length; i++) while (ts[i] - ts[i - 1] > 1e-6 && !past(ts[i]) && !past(ts[i - 1]) && Math.abs(turnAt(note(s, ts[i])) - turnAt(note(s, ts[i - 1]))) > .3) ts.splice(i, 0, (ts[i] + ts[i - 1]) / 2);
      return ts.map((t) => note(s, t));
    });
    marks.forEach((m, i) => {
      const last = marks[i - 1], kind = Math.abs(m.lean) < limit ? 'side' : m.lean < 0 ? 'flat' : 'under', crease = !last || Math.abs(m.lean - last.lean) > .3, run = runs.at(-1);
      if (run && !crease && run.kind === kind) run.of.push(m);
      else { if (run && !crease && run.kind === 'side') run.of.push(m); runs.push({ kind, of: !crease && kind === 'side' ? [last, m] : [m], crease }); }
    });
    const level = { top: 0, left: deep ? 1 : fam === 'paper' ? 0 : 1, right: 2 }[pl.side];
    const cap = (r, h) => { const p = shift(pl, h), c = [circle(0, 0, r)], d = this.region(p, c); this.count(mat, 'body', this.rings(p, c)); this.fill(d, P0[level]); if (!glass) this.shaded(p, c, level, fam); this.ink(d, this.inner); out.push(d); };
    for (const { kind, of, crease } of runs) {
      if (kind === 'flat' && crease && of[0].r > .01) cap(of[0].r, of[0].h);
      if (kind !== 'side' || of.length < 2) continue;
      const pts = of.map((m) => ({ ...m, a: turnAt(m) })), A = pts[0], Z = pts.at(-1), wide = Math.max(...pts.map((m) => m.r));
      const d = `M${pt(P(A.r, A.h, -A.a))}${A.r > .01 ? ring(A.r, A.h, -A.a, A.a) : ''}${through(pts, 1)}${Z.r > .01 && Z.a < 3.1 ? ring(Z.r, Z.h, Z.a, Math.PI * 2 - Z.a) : ''}${through([...pts].reverse(), -1)}Z`;
      for (const m of [A, Z, pts.find((m) => m.r === wide)]) for (const s of circle(0, 0, m.r)) for (const t of [0, .25, .5, .75]) this.see(project(at(shift(pl, m.h), bez(s, t))));
      this.count(mat, 'body', ringsOf(d)); this.fill(d, P0[deep ? 1 : pl.side === 'right' && fam !== 'paper' ? 1 : 0]);
      // The shaded side: a strip along the silhouette whose inner edge runs at a set share of the way from the middle to it.
      // It lies on the front of a ring as long as the ring shows from the side, and closes on the crown of a body that has one.
      const way = pl.side === 'right' ? 1 : -1, near = pts.filter((m) => m.r > .01), lean = (m) => Math.asin(INNER * Math.sin(m.a)), close = near.map((m) => { const q = Math.max(0, Math.min(1, (m.a - 1.57) / 1.2)); return q * q * (3 - 2 * q); });
      const edge = near.map((m, i) => { const a = P(m.r, m.h, way * m.a), o = P(m.r, m.h, -way * m.a), F = P(m.r, m.h, way * lean(m)), q = Math.min(...close.slice(i)); return [a, [0, 1].map((k) => F[k] + ((a[k] + o[k]) / 2 + (a[k] - o[k]) / 2 * INNER - F[k]) * q)]; });
      const fills = (m) => Array.from({ length: 7 }, (_, i) => P(m.r, m.h, way * (m.a + (lean(m) - m.a) * i / 6)));
      const lune = [...edge.map((e) => e[0]), ...(Z.a < 1.75 && Z.r > .01 ? fills(Z) : []), ...edge.map((e) => e[1]).reverse(), ...(A.r > .01 && A.a < 3 ? fills(A).reverse() : [])];
      if (lune.length > 3 && !glass) { super.raw(`<path d="M${lune.map(pt).join('L')}Z" fill="${P0[deep ? 2 : 2]}"${this.sheer ? ` fill-opacity="${this.sheer}"` : ''}/>`); if (!deep) this.texture([lune], { mat: fam }); }
      this.ink(d, line); out.push(d);
    }
    const end = marks.at(-1); if (end.r > .01) cap(end.r, end.h);
    this.sheer = 0; return out;
  }
  recess(pl, contour, depth, mat, floor) {
    this.sole(pl); const c = harden(contour, this.most), fam = this.family(mat, 'body') === 'deep' ? 'deep' : 'soft', [role, tone] = read(floor); this.count(role, 'floor', this.rings(pl, [c]));
    const own = this.picked(role, 'floor') || this.set.accent === 'mark:mark' && role === 'mark' ? 'pop' : role === 'black' && this.set.pale ? 'stone' : FAMILY[role], level = own === 'deep' ? 2 : own === 'stone' && role === 'black' ? 2 : own === 'pop' ? 1 : tone;
    super.recess(pl, c, depth, fam, { floor: own, level }); const d = this.path(pl, [c]); if (pl.side !== 'top') this.floors.set(d, this.path(shift(pl, -depth), [c])); return d;
  }
  acrylic(behind, pl, contour, depth, o) {
    const turned = typeof pl === 'function', { name } = (turned ? contour : o) ?? {}; let body;
    behind(); const lid = () => { body = turned ? pl() : this.form(pl, contour, depth, 'acrylic'); }; if (name) this.part(name, lid); else lid();
    return body;
  }
  rest(face, ...bodies) {
    const { between = '' } = this; this.between = ''; if (between) { this.grounded = true; this.raw(between); }
    return bodies.map(([, , , , draw, name]) => name ? this.part(name, draw) : draw());
  }
  /** A part that slides out of what holds it by up to `far`. draw(more) draws it with `more` length on its hidden end, which a clip keeps out of sight. */
  slide(name, [x, y], far, draw) {
    const seen = this.dry(() => draw(0)), box = [...this.box], shapes = [...new Set(seen)].map((d) => this.def('path', `d="${clockwise(d)}"`, ''));
    const cut = (r, off = 0) => this.def('clipPath', '', Array.from({ length: Math.ceil(far + r) + 1 }, (_, i) => [1, -1].map((m) => [x * (i + off) - y * r * m, y * (i + off) + x * r * m])).flat().flatMap(([a, b]) => shapes.map((id) => `<use href="#${id}" transform="translate(${f(a)} ${f(b)})"/>`)).join(''));
    // The part at rest lies under it, for the line where the part goes in. The part that moves starts clear of that line, or it would cover half its width.
    draw(0); const art = this.group(() => this.part(name, () => draw(far))); super.raw(`<g clip-path="url(#${cut(this.outer / 2, this.outer * 1.6)})" data-c="${cut(this.rim + .1)}">${art}</g>`);
    this.box = box; return seen;
  }
  // ---- stands: a thin plate, which shows only under what needs one. A tall one is a housing and always shows.
  base(pl, contour, thick, h) {
    this.floor = pl.o[2]; if (h >= 9) return this.form(pl, contour, h, 'white')[0];
    if (this.set.base) { this.plain = true; const { most } = this; this.most = 0; this.form(pl, contour, thick, 'white'); this.plain = false; this.most = most; }
    return this.path(pl, [contour]);
  }
  stand(x, y, w, d, r, { h = 8 } = {}) { return this.base(plane('top', [x, y, h + 4]), rrect(0, 0, w, d, Math.min(r, 9)), 3, h); }
  plinth(x, y, r, { h = 5 } = {}) { return this.base(plane('top', [x, y, h + 4]), circle(0, 0, r), 3, h); }
}

// The room a drawing takes, by the shapes in its outline. What slides is counted where it rests, and what is cut to one side of a line in full.
const TURN = (t) => { const v = (t.match(/-?\d*\.?\d+/g) ?? []).map(Number); if (t.startsWith('matrix')) return v; if (t.startsWith('rotate')) { const [a, x = 0, y = 0] = v, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; } const [, x, y, sx, sy] = t.match(/translate\(([-\d.]+) ([-\d.]+)\)(?: scale\(([\d.]+)(?: ([\d.]+))?\))?/); return [+(sx ?? 1), 0, 0, +(sy ?? sx ?? 1), +x, +y]; };
function boxOf(root) {
  const b = [1e9, 1e9, -1e9, -1e9], go = (node, ways) => {
    if (node.cut && !node.all) return; const on = node.turn ? [...ways, TURN(node.turn)] : ways;
    for (const [key, ds] of Object.entries(node.sets)) { const [width, at] = key.split('|'), own = +width || 0, ms = at ? [...on, TURN(at)] : on, r = own / 2 * (ms.length ? Math.hypot(...ms.at(-1).slice(0, 2)) : 1); for (const d of ds) for (const ring of curves(d)) for (let p of ring) { for (const [a, c, e, g, x, y] of [...ms].reverse()) p = [a * p[0] + e * p[1] + x, c * p[0] + g * p[1] + y]; b[0] = Math.min(b[0], p[0] - r); b[1] = Math.min(b[1], p[1] - r); b[2] = Math.max(b[2], p[0] + r); b[3] = Math.max(b[3], p[1] + r); } }
    node.kids.forEach((n) => go(n, on));
  }; go(root, []); return b;
}
// The points of path data, with its curves followed.
const curves = (d) => d.includes('C') ? d.split(/(?=M)/).filter(Boolean).map((p) => { const out = []; for (const [, c, n] of p.matchAll(/([MLC])([^A-Za-z]*)/g)) { const v = (n.match(/-?\d*\.?\d+/g) ?? []).map(Number); if (c !== 'C') for (let i = 0; i + 1 < v.length; i += 2) out.push([v[i], v[i + 1]]); else for (let i = 0; i + 5 < v.length; i += 6) { const a = out.at(-1), s = { p: [a, [v[i], v[i + 1]], [v[i + 2], v[i + 3]], [v[i + 4], v[i + 5]]] }; for (let t = 1; t <= 8; t++) out.push(bez(s, t / 8)); } } return out; }) : ringsOf(d);

// Which role carries the accent: the first that takes a fair share of the icon.
const ORDER = ['mark:mark', 'body:lite', 'mark:lite', 'body:white', 'mark:white', 'body:main*', 'body:lite*', 'body:white*', 'body:black', 'mark:black', 'mark:mark*', 'floor:lite', 'body:acrylic'];
const total = (list = []) => list.reduce((a, b) => a + b, 0), small = (list = []) => list.filter((a) => a < Math.max(...list) * SMALL);
function accentOf(use) {
  const all = total(Object.entries(use).filter(([k]) => k.startsWith('body')).flatMap(([, l]) => l)) || 1, share = (k) => total(k.endsWith('*') ? small(use[k.slice(0, -1)]) : use[k]) / all;
  for (const [a, b] of [[.03, .2], [.012, .3], [.004, .45]]) { const k = ORDER.find((k) => share(k) > a && share(k) < b); if (k) return k; }
  return 'body:main';
}
/** Measures an icon: its scale, its accent and whether it needs its stand. */
export function measure(icon, o) {
  const opts = { ...DEFAULTS, ...o, size: 128 };
  if (icon.own) { const s = new Scene('m', opts); s.sizing = true; icon.draw(s); return { k: s.fit() * (icon.room ?? 1) }; }
  const run = (set) => { const s = new Line('m', opts, set); s.sizing = true; icon.draw(s); s.box = boxOf(s.outline(s.body.join(''))); return s; };
  let s = run({ base: icon.base ?? false }); const base = icon.base ?? s.grounded; if (base && !icon.base) s = run({ base });
  const { use } = s, body = total(Object.entries(use).filter(([k]) => k.startsWith('body')).flatMap(([, l]) => l)) || 1, dark = total(['body:black', 'floor:black', 'mark:black'].flatMap((k) => use[k] ?? [])) / body, accent = icon.accent ?? accentOf(use);
  return { k: s.fit() * (icon.room ?? 1), box: s.box, base, accent, most: Math.max(0, ...(use[accent.replace('*', '')] ?? [])), pale: icon.pale ?? dark > .1, dark, use };
}
const textured = (icon, o) => { const opts = { ...DEFAULTS, ...o }; if (opts.texture === 'mix') opts.texture = icon.texture ?? 'hatch'; return opts; };
/** An icon as SVG text. moving: keep the names that motion needs. set: from measure(). */
export function render(icon, { id = 'icon', size: px, moving = false, set, ...o } = {}) {
  const opts = textured(icon, { ...o, size: px }), own = set ?? measure(icon, opts), s = icon.own ? new Scene(id, opts, own.k) : new Line(id, opts, own); icon.draw(s); if (own.box) s.box = own.box;
  const out = s.svg({ size: px }); return moving ? out : out.replace(/ data-(?:n|at|rim)="[^"]*"/g, '');
}
/** One part drawn anew at an angle: its art and its share of the outline. */
export function redrawn(icon, draw, angle, { id, set, ...o }) {
  const s = new Line(id, textured(icon, o), set), art = s.group(() => draw(s, angle)), defs = s.defs.length ? `<defs>${s.defs.join('')}</defs>` : '';
  return { art: defs + art.replace(/ data-[oc]="[^"]*"/g, ''), rim: s.edge(art) };
}
