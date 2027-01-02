// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The isometric style in another palette: cool pale grey, slate navy, violet blue and a little red.
// Look draws the icons of this folder, and, with a recipe, any icon of styles/isometric: the recipe says
// what each of its bodies is made of, and marks take a colour that reads on the body they lie on.
import { Scene, materials } from './base.mjs';
import { plane, project, at, rrect, circle } from '../../geometry.mjs';

export const BLUE = '#5B68D0', RED = '#FF0000', NAVY = '#324350', INK = '#1C2B38';
const base = materials(BLUE), PALE = '#AEB8F4', ASH = '#C6D0D9';
export const M = {
  ...base,
  blue: base.main,
  red: { ...materials(RED).main, edge: ['#FF9C96', '#FF4A42'], T: '#FF4038', L: '#FF0000', R: '#CC0008', top: ['#FF5A52', '#FF1A14'], left: ['#FF1410', '#FF0000', '#F60000'], right: ['#DE0006', '#BE0008'], open: 0 },
  navy: { open: .22, edge: ['#9AABB8', '#526674'], T: '#5A6E7C', L: '#374B59', R: '#22323F', top: ['#627684', '#425664'], left: ['#40545F', '#2F404D'], right: ['#283946', '#1D2C38'], foot: [INK, 0], line: '#C3CFD8', lineOp: .5, spread: ['#14202A', .4], contact: ['#0C161E', .45] },
  white: { ...base.white, T: '#E9EDF1', L: '#EBEFF2', R: '#D6DDE4', top: ['#DFE5EA', '#F5F7F9'], left: ['#F4F6F8', '#E3E8ED'], right: ['#DDE3E9', '#CDD5DD'], foot: ['#7C8790', .1], line: '#7C8790', lineOp: .6, pool: '#DCE2EA', spread: ['#B9C4CF', .5], contact: ['#8C9AA7', .5] },
  black: { ...base.black, edge: ['#5F7280', '#2A3B48'], T: '#435562', L: '#223240', R: '#131F29', top: ['#4A5D6A', '#283946'], left: ['#2D3E4B', '#1C2B38'], right: ['#1A2733', '#111C25'], foot: [INK, 0] },
  plain: { ...base.plain, pool: '#DCE2E8' }
};
// A sign on a part in the main colour: red, and, where the main colour is red as well, white and written on in red.
M.sign = M.white;
/** What the four materials of the isometric set become. */
export const SCHEMES = {
  navy: { main: 'navy', lite: 'lite', white: 'white', black: 'blue' },
  blue: { main: 'blue', lite: 'lite', white: 'white', black: 'navy' },
  glass: { main: 'glass', lite: 'lite', white: 'white', black: 'navy' },
  white: { main: 'white', lite: 'lite', white: 'blue', black: 'navy' },
  red: { main: 'red', lite: 'lite', white: 'white', black: 'navy' }
};
const INKS = { white: '#FFFFFF', navy: NAVY, blue: BLUE, lite: '#AEB8F4', red: RED, black: INK };
// How light a material is, for what is marked on it.
const TONE = { white: 'pale', navy: 'dark', black: 'dark', blue: 'blue', glass: 'blue', acrylic: 'blue', red: 'red', sign: 'sign', lite: 'lite' };

// The colours an icon asks for are names in the form of a colour, so that they can be told apart in what it draws.
const KINDS = ['main', 'lite', 'white', 'black'], PROPS = ['T', 'L', 'R', 'line', 'top.0', 'top.1', 'left.0', 'left.1', 'right.0', 'right.1', 'edge.0', 'edge.1', 'spread.0'];
const name = (k, p) => `#C0DE${k}${p.toString(16).toUpperCase()}`, MARK = /#C0DE([0-4])([0-9A-F])/g, ANY = /#C0DE[0-4][0-9A-F]|#14161D\b|#3A4152\b|(?<==")#fff(?=")/;
const TOKENS = { C: name(4, 0), ...Object.fromEntries(KINDS.map((m, k) => { const o = { ...base[m] }; PROPS.forEach((p, i) => { const [a, b] = p.split('.'); if (b === undefined) o[a] = name(k, i); else { o[a] = [...(o[a] ?? [])]; if (o[a].length > b) o[a][b] = name(k, i); } }); return [m, o]; })) };
const real = (mat, p) => { const [a, b] = PROPS[p].split('.'), v = M[mat === 'glass' ? 'acrylic' : mat][a]; return b === undefined ? v : v.at(b === '1' ? -1 : 0); };

// A path as points, near enough to tell what it covers.
const corners = (d) => d.split(/(?=M)/).filter(Boolean).slice(0, 1).flatMap((part) => { const out = []; for (const [, k, n] of part.matchAll(/([MLC])([^MLCZ]*)/g)) { const v = n.match(/-?[\d.]+/g)?.map(Number) ?? []; if (k === 'C') { const [x0, y0] = out.at(-1); for (let i = 0; i + 5 < v.length; i += 6) for (const t of [.33, .67, 1]) { const u = 1 - t, [a, b] = i ? out.at(-1) : [x0, y0]; out.push([u ** 3 * a + 3 * u * u * t * v[i] + 3 * u * t * t * v[i + 2] + t ** 3 * v[i + 4], u ** 3 * b + 3 * u * u * t * v[i + 1] + 3 * u * t * t * v[i + 3] + t ** 3 * v[i + 5]]); } } else for (let i = 0; i + 1 < v.length; i += 2) out.push([v[i], v[i + 1]]); } return out; });
const covers = (ps, [x, y]) => { let on = false; for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) { const [a, b] = ps[i], [c, d] = ps[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };
const extent = (ps) => { const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const middle = (ps) => { const [a, b, c, d] = extent(ps); return [(a + c) / 2, (b + d) / 2]; };
const size = (ps) => Math.abs(ps.reduce((sum, [x, y], i) => { const [a, b] = ps[(i + 1) % ps.length]; return sum + x * b - a * y; }, 0)) / 2;

// Which material a plain colour comes closest to.
const shade = (fill) => { if (fill === RED) return 'red'; if (/^#fff$/i.test(fill)) return 'white'; const [r, g, b] = [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16)), lum = r * .3 + g * .59 + b * .11; return lum > 190 ? 'white' : lum < 75 ? 'black' : 'blue'; };

// Whether a piece of artwork reaches into an area. What is moved by a transform always counts.
const meets = (art, [x0, y0, x1, y1], more) => /transform=/.test(art) || [...art.matchAll(/ d="([^"]+)"/g)].some(([, d]) => { const v = d.match(/-?[\d.]+/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i + 1 < v.length; i += 2) { a = Math.min(a, v[i]); c = Math.max(c, v[i]); b = Math.min(b, v[i + 1]); e = Math.max(e, v[i + 1]); } return a < x1 + more && c > x0 - more && b < y1 + more && e > y0 - more; });

export class Look extends Scene {
  /** recipe: { scheme, set, red, hatch }, for an icon of the isometric set. set: { b3: 'navy', f2: '#hex' or 'white' }, by the
   *  number of a body or a flat mark in the order they are drawn. */
  constructor(id, w, recipe) {
    super(id, M, w); this.recipe = recipe; this.covers = []; this.bodies = 0; this.flats = 0; this.log = []; this.at = {}; this.quiet = 0;
    if (recipe) { this.M = TOKENS; this.map = SCHEMES[recipe.scheme ?? 'blue']; }
  }
  /** What is under a point of the icon: the last body that covers it. */
  under(p, but = () => false) { for (let i = this.covers.length - 1; i >= 0; i--) if (!but(this.covers[i]) && this.covers[i].ps.some((ps) => covers(ps, p))) return this.covers[i]; return null; }
  cover(ds, mat, from) { this.covers.push({ mat, from, tone: TONE[mat], ps: ds.map(corners).filter((ps) => ps.length > 2) }); }
  marks(name) { this.at[name] ??= [this.bodies, this.flats, this.covers.length, [...this.below.flat(), ...this.body]]; }
  /** Draws a part anew, as it was numbered in the icon. */
  again(name, draw) {
    const [b, f, c, behind] = this.at[name] ?? [0, 0, 0, []], keep = [this.bodies, this.flats, this.covers, this.defs, this.lines, this.names, this.body, this.below]; let art;
    this.bodies = b; this.flats = f; this.covers = this.covers.slice(0, c); this.defs = []; this.lines = undefined; this.names = [name]; this.body = [...behind]; this.below = []; this.turned = (this.turned ?? 0) + 1;
    const id = this.id; this.id = `${id}-${name}`; this.n = 0;
    art = this.group(draw); art = this.plain(`<defs>${this.defs.join('')}</defs>${art}`); this.id = id; [this.bodies, this.flats, this.covers, this.defs, this.lines, this.names, this.body, this.below] = keep; return art;
  }

  // ---- bodies
  material(mat) { const i = this.bodies, r = this.recipe; return [r.set?.[`b${i}`] ?? (r.red?.includes(`b${i}`) ? 'red' : this.map[mat] ?? mat), i]; }
  body_(mat, o, draw, dry, holes) {
    if (!this.recipe || this.standing) { const all = draw(mat, o); if (this.recipe) this.cover(all, mat, mat); return all; }
    if (this.skin) { this.bodies++; const all = draw('acrylic', o); this.cover(all, 'glass', 'acrylic'); this.note('b', this.bodies - 1, mat, 'acrylic', all); return all; }
    let [to, i] = this.material(mat); this.bodies++;
    if (to === 'glass' && holes) to = 'blue';
    if (to === 'red' && this.onRed && !o.turn && this.under(middle(corners(this.dry(() => draw('red', o))[0])))?.tone === 'blue') to = 'sign';
    if (this.recipe.hatch?.includes(`b${i}`)) o = { ...o, hatch: o.turn ? true : o.both ? ['left', 'right'] : 'right' };
    if (this.recipe.smooth?.includes(`b${i}`)) o = { ...o, hatch: undefined };
    let all;
    if (to === 'glass') all = this.glass(() => draw('acrylic', { ...o, hatch: undefined })); else all = draw(to, o);
    this.cover(all, to, mat); this.note('b', i, mat, to, all, o.hatch && o.hatch.length !== 0); return all;
  }
  form(pl, contour, depth, mat, o = {}) { return this.body_(mat, o, (m, p) => super.form(pl, contour, depth, m, p), 0, o.holes?.length); }
  turn(pl, outline, mat, o = {}) { return this.body_(mat, { ...o, turn: true }, (m, p) => super.turn(pl, outline, m, p)); }
  /** A body of acrylic in the place of a solid one: all that lies under it shows through, softened. What moves
   *  along with the body is kept apart from what stays behind. Acrylic behind acrylic shows its own colour alone. */
  glass(draw) {
    let body; const name = this.names.at(-1), had = [...this.body], skin = this.group(() => { body = draw(); }), area = extent(body.flatMap(corners)), near = (list) => list.filter((art) => meets(art, area, name ? 8 : 3)).join(''), inner = near(had), outer = this.below.map(near).join('');
    const blur = this.soft(.5, body.join(' '), { more: name ? 4 : 0 }), bare = (art) => art.replace(/<g class="ap-shadow"[\s\S]*?<\/g>/g, '').replace(/ filter="[^"]*"/g, ''), held = (art) => art && `<g filter="${blur}">${bare(art).replace(/\u0011[^\u0012]*\u0012/g, '')}</g>`;
    this.raw(`<g ${this.clipTo(body)}>${body.map((d) => `<path d="${d}" fill="#FFFFFF"/>`).join('')}\u0011${name ? `<g data-n="${name}-held">${held(outer)}</g>` : held(outer)}${held(inner)}\u0012<g opacity=".68">${skin}</g></g>`);
    return body;
  }
  note(kind, i, from, to, ds, lined) { if (this.quiet) return; const ps = ds.map(corners).filter((p) => p.length > 1); if (!ps.length) return; this.log.push({ id: kind + i, from, to, lined, name: this.names.at(-1), area: kind === 'b' ? ps.slice(0, 1).concat(ps.slice(2)).reduce((n, p) => n + size(p), 0) : size(ps[0]), mid: middle(ps[0]), box: extent(ps.flat()) }); }
  dry(fn) { const keep = [this.bodies, this.flats, this.covers.length]; this.quiet++; const out = super.dry(fn); this.quiet--; this.bodies = keep[0]; this.flats = keep[1]; this.covers.length = keep[2]; return out; }

  // ---- marks
/** A line with a thickness of its own, such as a wire, which grows with the icon. */
  stroke(pl, d, color, w) { return this.raw(`<path d="${d}" transform="${this.matrix(pl)}" fill="none" stroke="${color}" stroke-width="${+w.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`); }
  /** The colour that a name stands for where it is used. */
  colour(c, on, floor) {
    const m = /^#C0DE([0-4])([0-9A-F])$/.exec(c), tone = on?.tone;
    if (!m) {
      if (/^#(14161D|3A4152)$/i.test(c)) return floor ? INK : tone === 'dark' && on.from !== 'black' ? ASH : INK;
      if (/^#fff$/i.test(c)) return tone === 'sign' ? RED : tone === 'pale' && on.from !== 'white' ? NAVY : floor ? '#FFFFFF' : '#FFFFFF';
      return c;
    }
    const kind = KINDS[m[1]], p = parseInt(m[2], 16);
    if (!kind) return { pale: BLUE, lite: BLUE, dark: PALE, blue: '#FFFFFF', red: '#FFFFFF', sign: RED }[tone] ?? BLUE;
    if (kind === 'main') { const own = on && on.from === 'main' ? on.mat : this.map.main === 'glass' ? 'blue' : this.map.main; return tone === 'pale' && own === 'white' ? real('blue', p) : real(own, p); }
    if (kind === 'lite') return tone === 'blue' ? real('lite', 0) : real('lite', p);
    if (kind === 'black') return real('black', p);
    return tone === 'pale' && on.from !== 'white' ? real('blue', p) : real('white', p);
  }
  flat_(text, ps, kind = 'f') {
    // Marks in the main colour that meet are one sign, such as the head and the bow of an arrow: neither is taken for what the other lies on.
    const from = ANY.exec(text)?.[0] ?? '', main = from === name(4, 0), i = this.flats++, on = this.under(middle(ps), (c) => main && c.mark && c.from === 'C'), r = this.recipe, over = r.set?.[`f${i}`] ?? (r.red?.includes(`f${i}`) ? RED : undefined), to = over === RED && this.onRed && on?.tone === 'blue' ? '#FFFFFF' : over && (INKS[over] ?? over);
    if (!this.quiet) this.log.push({ id: `f${i}`, from: from === name(4, 0) ? 'C' : from.startsWith('#C0DE') ? KINDS[from[5]] : from, to: on?.mat, name: this.names.at(-1), area: size(ps), mid: middle(ps), box: extent(ps) });
    const out = text.replace(new RegExp(ANY, 'g'), (c) => to ?? this.colour(c, on));
    // A filled shape is in turn what later marks lie on, such as the writing on a label.
    const fill = ps.length > 2 && !/opacity|url\(/.test(text) && text.split('<path').length === 2 && text.match(/[ "]d="([^"]*)"|$/)[1]?.split('M').length === 2 && / fill="(#[0-9A-F]{6}|#fff)"/i.exec(out)?.[1];
    if (fill) { const now = shade(fill); this.covers.push({ mark: true, mat: now, from: from === '#fff' ? 'white' : from === name(4, 0) ? 'C' : 'mark', tone: TONE[now], ps: [ps] }); }
    return out;
  }
  decal(pl, c, fill) { if (!this.recipe) return super.decal(pl, c, fill); const cs = Array.isArray(c[0]) ? c : [c], d = this.path(pl, cs); return super.raw(this.flat_(`<path d="${d}" fill="${fill}" fill-rule="evenodd"/>`, corners(d))); }
  raw(text) {
    if (!this.recipe || this.inside || !ANY.test(text)) return super.raw(text);
    const move = /transform="(matrix|translate)\(([^)]*)\)"/.exec(text), n = move?.[2].split(/[ ,]+/).map(Number) ?? [], to = !move ? (p) => p : move[1] === 'translate' ? ([x, y]) => [x + n[0], y + (n[1] ?? 0)] : ([x, y]) => [n[0] * x + n[2] * y + n[4], n[1] * x + n[3] * y + n[5]];
    const d = / d="([^"]+)"/.exec(text)?.[1] ?? 'M0 0', start = /M\s*(-?[\d.]+)[ ,]*(-?[\d.]+)/.exec(d), ps = /[a-zHVSQTA]/.test(d.replace(/Z/gi, '')) ? [start.slice(1).map(Number)] : corners(d);
    return super.raw(this.flat_(text, ps.map(to)));
  }
  recess(pl, contour, depth, mat, floor, o = {}) {
    if (!this.recipe) return super.recess(pl, contour, depth, mat, floor, o);
    const d = this.path(pl, [contour]), ps = corners(d), on = this.under(middle(ps)), i = this.flats++, r = this.recipe, over = r.set?.[`f${i}`] ?? (r.red?.includes(`f${i}`) ? 'red' : undefined);
    const fill = over ? INKS[over] ?? over : this.colour(floor, on, true), own = on?.mat === 'glass' ? 'acrylic' : on?.mat ?? this.map[mat] ?? mat, now = shade(fill);
    if (!this.quiet) this.log.push({ id: `f${i}`, from: 'hole', to: on?.mat, name: this.names.at(-1), area: size(ps), mid: middle(ps), box: extent(ps) });
    const out = super.recess(pl, contour, depth, own, fill, { ...o, shade: now }); this.cover([d], now, now === 'white' && floor !== name(4, 0) ? 'white' : 'hole'); return out;
  }
  cast(face, pl, contour, by, mat) { if (!this.recipe) return super.cast(face, pl, contour, by, mat); const on = this.under(middle(corners(this.path(pl, [contour])))); return super.cast(face, pl, contour, by, mat === 'dyed' ? mat : on ? (on.mat === 'glass' ? 'acrylic' : on.mat === 'lite' ? 'lite' : on.mat) : mat); }

  // ---- the ground
  /** A hard flat shadow on the ground, which a page can show or hide. */
  ground(contour) { this.raw(`<g class="ap-shadow" fill="#33424E" opacity=".13">${this.swept(plane('top'), contour, 13, 0)}</g>`); }
  stand(x, y, w, d, r, o) { this.ground(rrect(x + 3, y + 3, w - 6, d - 6, Math.max(2, r - 3))); this.standing = true; const t = super.stand(x, y, w, d, r, o); this.standing = false; return t; }
  plinth(x, y, r, o) { this.ground(circle(x, y, r - 3)); this.standing = true; const t = super.plinth(x, y, r, o); this.standing = false; return t; }
  // Names that were not met by a mark, such as those in a gradient, get their plain colour.
  plain(text) { text = text.replace(/[\u0011\u0012]/g, ''); return this.recipe ? text.replace(MARK, (c) => this.colour(c, null)).replaceAll('#14161D', INK) : text; }
  svg(o) { return this.plain(super.svg(o)); }
}
const CAP = 48;
/** How heavy rims and hatching are at a size in px, against 128: heavier when small, finer on screen too when large. */
export const weight = (size) => (128 / Math.max(CAP, Math.min(512, size))) ** 1.15;
/** The same for the bright edges, which a small icon shows in the same proportion: any heavier, they would read as outlines. */
export const glint = (size) => Math.min(1, weight(size));
/** Draws an icon for a size in px, which sets the weight of its fine lines. inner, edge: how heavy those and the bright edges are, 1 as drawn. onRed: for a main colour that is red. Returns the Look; its `art` is the SVG text. */
export function look(icon, { id = 'icon', size = 128, onRed = false, inner = 1, edge = 1 } = {}) {
  // Icons are scaled to fill the canvas, so a first pass finds the scale and the second evens out the lines.
  const first = new Look(id, 1, icon.recipe); icon.draw(first); first.svg();
  const s = new Look(id, weight(size) * 1.1 / first.scale, icon.recipe); s.line = s.w * inner; s.shine = glint(size) * 1.1 / first.scale; s.edge = edge; s.onRed = onRed; icon.draw(s);
  s.art = s.svg({ size }); return s;
}
/** An icon as SVG text. moving: keep the names of the parts, which motion needs. */
export function render(icon, { id, size, shadow = false, moving = false } = {}) {
  let out = look(icon, { id, size }).art;
  if (!moving) out = out.replace(/ data-(?:n|at)="[^"]*"/g, '');
  return shadow ? out : out.replace(/<g class="ap-shadow"[\s\S]*?<\/g>/g, '');
}
