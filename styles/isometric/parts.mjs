// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// What the icons are put together from: bodies, outlines and marks that more than one of them needs.
import { project, f, plane, at, add, shift, bez, tan, poly, rrect, arc, circle, cloud, curve, profile, move, flip, clockwise, cut, soften } from './geometry.mjs';

export const top = (x, y, z) => plane('top', [x, y, z]);
export const left = (x, y, z) => plane('left', [x, y, z]);
export const right = (x, y, z) => plane('right', [x, y, z]);
export const INK = '#14161D';
// A round hole over a slot, as one contour around its centre.
export const keyhole = (u, v, r, w, l) => {
  const a = Math.asin(w / r), from = -Math.PI / 2 + a, step = (Math.PI * 2 - a * 2) / 4, k = 4 / 3 * Math.tan(step / 4) * r, P = (t, h = 0) => [u + r * Math.cos(t) - h * Math.sin(t), v + r * Math.sin(t) + h * Math.cos(t)];
  const arcs = [0, 1, 2, 3].map((i) => [P(from + step * i, k), P(from + step * (i + 1), -k), P(from + step * (i + 1))]), y = v - l, c = w * .55;
  return curve(P(from), ...arcs, [[u - w, y + w]], [[u - w, y + w - c], [u - c, y], [u, y]], [[u + c, y], [u + w, y + w - c], [u + w, y + w]], [P(from)]);
};
export const HIGH = 5;
export const LOW = 3;
// The way a part slides on screen: up, or out of a wall that faces left.
export const UP = [0, -1];
export const OUT = [-.866, .5];
// A board that stands on a white face: its front at y, w wide, h high, d thick. name: lets it move. draw
// adds what sits on its front. Returns the front.
export const board = (s, t, [x, y, w, h, d], r, mat, { name, reach = HIGH, z = 9, hatch = mat === 'main' ? 'right' : [], draw } = {}) => s.rest(t, [top(x, y - d, z), rrect(r * .5, 0, w - r, d, Math.min(3, d / 2)), reach, mat === 'black' ? 'plain' : 'white', () => {
  const all = s.form(left(x, y, z), rrect(0, 0, w, h, r), d, mat, { hatch }); draw?.(left(x, y, z), all[0]); return all;
}, name])[0][0];
// A box that stands on a white face, at (x, y), w by d and h high, as a body for `rest`. Boxes that stand
// near one another go into one `rest`, so that no light edge falls on a neighbour.
export const cube = (s, [x, y, w, d, h], r, mat, { name, reach = HIGH, z = 9, hatch = mat === 'main' ? 'right' : [], draw } = {}) => [top(x, y, z), rrect(0, 0, w, d, r), reach, mat === 'black' ? 'plain' : 'white', () => {
  const all = s.block(x, y, z, w, d, h, r, mat, { hatch }); draw?.(top(x, y, z + h), all[0]); return all;
}, name];
// One box on a white face. Returns its top.
export const box = (s, t, ...of) => s.rest(t, cube(s, ...of))[0][0];
// The outline of a thick line through points, with round ends. A third value of a point is the radius of its bend.
export const ribbon = (pts, w) => {
  const n = pts.length, dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, h = w / 2, ahead = [], back = [];
  pts.forEach((p, i) => {
    const a = i ? dir(pts[i - 1], p) : dir(p, pts[1]), b = i < n - 1 ? dir(p, pts[i + 1]) : a, q = 1 + a[0] * b[0] + a[1] * b[1], m = [-(a[1] + b[1]) / q * h, (a[0] + b[0]) / q * h], end = i === 0 ? -h : i === n - 1 ? h : 0, r = p[2] ?? 0, turn = Math.sign(a[0] * b[1] - a[1] * b[0]) * h, k = (side) => end ? h * .98 : r ? Math.max(.6, r - side * turn) : .6;
    ahead.push([p[0] + m[0] + a[0] * end, p[1] + m[1] + a[1] * end, k(1)]); back.unshift([p[0] - m[0] + a[0] * end, p[1] - m[1] + a[1] * end, k(-1)]);
  });
  return poly([...ahead, ...back]);
};
// Binding rings. Each leaves a hole in the near face, goes over an edge and down behind it. Draw them after the
// body. at: planes square to the edge, with their origin on the near end of the edge.
// standing: the edge is the top of an upright sheet, deep thick. lying: that of a flat one; side: 1 or -1, where the sheet is.
export const standing = (s, at, deep, { w = 2.6, d = 3 } = {}) => at.forEach((pl) => s.form(pl, ribbon([[-.6, -8], [-3.6, -7, 1.2], [-3.6, 4.2, 4], [deep + 3, 4.2, 4], [deep + 3, -1.4]], w), d, 'black'));
export const lying = (s, at, side = 1, { w = 2.6, d = 3 } = {}) => at.forEach((pl) => s.form(pl, ribbon([[6 * side, .8], [6 * side, 5, 3.4], [-3.4 * side, 5, 3.8], [-3.4 * side, -1.6]], w), d, 'black'));
// Points turned about a centre, by an angle in degrees.
/** A contour turned about its origin by an angle in degrees. */
export const spinning = (c, angle) => { const a = angle * Math.PI / 180; return c.map((g) => ({ ...g, p: g.p.map(([u, v]) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]) })); };
export const spin = (pts, [cu, cv], angle) => { const t = angle * Math.PI / 180, c = Math.cos(t), n = Math.sin(t); return pts.map(([u, v, r]) => [cu + u * c - v * n, cv + u * n + v * c, r]); };
// A slice of a round plate, between two angles in degrees.
export const slice = (cu, cv, r, from, to) => { const a = from * Math.PI / 180, b = to * Math.PI / 180, P = (t) => [cu + r * Math.cos(t), cv + r * Math.sin(t)]; return [{ line: true, p: [[cu, cv], P(a)] }, ...arc(cu, cv, r, a, b), { line: true, p: [P(b), [cu, cv]] }]; };
// A raised tick, plus or other sign on a face, with its shadow.
export const raise = (s, face, pl, contour, mat, on, h = 2.2) => { s.cast(face, pl, contour, [h, -h], on); return s.form(shift(pl, h), contour, h, mat); };
// A person, k times the size of a 52 wide one, as a body for `rest`: shoulders that face the front, and a head.
export const person = (s, [x, y], k, mat, head, name) => [top(x - 24 * k, y - 9 * k, 9), rrect(0, 0, 48 * k, 20 * k, 6 * k), LOW, mat === 'black' ? 'plain' : 'white', () => {
  const all = s.form(left(x - 26 * k, y + 11 * k, 9), soften(curve([0, 0], [[0, 15 * k], [9 * k, 25 * k], [26 * k, 25 * k]], [[43 * k, 25 * k], [52 * k, 15 * k], [52 * k, 0]], [[0, 0]]), 5 * k), 22 * k, mat, { hatch: mat === 'main' ? 'right' : [] });
  const q = (...p) => p.map(([r, h]) => [r * k, h * k]); s.turn(top(x, y, 9 + 23 * k), profile([0, 0], q([6.6, 0], [12, 5.4], [12, 12]), q([12, 18.6], [6.6, 24], [0, 24])), head); return all;
}, name];
// A head and shoulders, flat on a face, within a box of side q.
export const bust = (u, v, q) => [circle(u + q / 2, v + q * .68, q * .24), curve([u + q * .08, v], [[u + q * .08, v + q * .26], [u + q * .26, v + q * .38], [u + q / 2, v + q * .38]], [[u + q * .74, v + q * .38], [u + q * .92, v + q * .26], [u + q * .92, v]], [[u + q * .08, v]])];
// A page with a folded corner, standing on a white face.
export const page = (s, t, draw) => {
  const f = left(0, 25, 9), edge = poly([[0, 0, 8], [0, 70, 8], [34, 70, 3], [52, 52, 3], [52, 0, 8]]);
  s.rest(t, [top(0, 17, 9), rrect(4, 0, 44, 8, 3), HIGH, 'white', () => { const all = s.form(f, edge, 8, 'main', { hatch: 'right' }); s.form(shift(f, 1.4), poly([[34, 69, 1], [34, 52, 4], [51, 52, 1]]), 1.4, 'white'); draw(f, all[0]); return all; }]);
};
// Headphones: a band across x with a cup at each end. cup: its radius.
export function phones(s, [x, y, z], w, cup, thick) {
  const disc = (at, r, d, m, o) => s.form(right(at, y, z), circle(0, 0, r), d, m, o);
  disc(x + 3, cup, 7, 'main');
  const P = (r) => [[x + w / 2 - r, z + 2], r], ring = (r) => [...arc(x + w / 2, z + 12, r, 0, Math.PI)], out = ring(w / 2 + 1), inn = flip(ring(w / 2 + 1 - thick)), o = (c) => c.at(-1).p.at(-1), k = (a, b) => ({ line: true, p: [a, b] }), q = x + w / 2, R = w / 2 + 1;
  s.form(left(0, y + 5, 0), [...out, k([q - R, z + 12], [q - R, z]), k([q - R, z], [q - R + thick, z]), k([q - R + thick, z], [q - R + thick, z + 12]), ...inn, k([q + R - thick, z + 12], [q + R - thick, z]), k([q + R - thick, z], [q + R, z]), k([q + R, z], [q + R, z + 12])], 10, 'black');
  disc(x + 7.4, cup - 2.4, 4.4, 'black'); s.decal(right(x + 7.5, y, z), circle(0, 0, cup * .5), s.M.C);
  disc(x + w - 3.4, cup - 2.4, 4.4, 'black'); disc(x + w + 4, cup, 7.4, 'main', { hatch: [] });
}
// A body with its gable on the right: an outline in y and z, drawn out along x from x0 by w.
export const gable = (s, [x0, w], edge, mat, o) => s.form(right(x0 + w, 0, 0), poly(edge.map(([y, z, r]) => [-y, z, r])), w, mat, o);
// Wheels on the side that faces left.
export const wheel = (s, x, y, r, z = 9) => { const f = left(0, y, z); s.form(f, circle(x, r, r), 5, 'black'); s.form(shift(f, .6), circle(x, r, r * .45), .6, 'white'); };
// An arc for `stroke`, between two angles in degrees.
export const sweep = (cu, cv, r, from, to) => { const a = from * Math.PI / 180, b = to * Math.PI / 180, P = (t) => [cu + r * Math.cos(t), cv + r * Math.sin(t)]; return { from: P(a), segs: arc(cu, cv, r, a, b) }; };
export const sweepPath = (o) => `M${o.from.map((v) => v.toFixed(2)).join(' ')}${o.segs.map((g) => `C${g.p.slice(1).map((p) => p.map((v) => v.toFixed(2)).join(' ')).join(' ')}`).join('')}`;
// A heart and a cross around a centre, k or r in size.
export const heart = (k) => { const P = (x, y) => [x * k, y * k]; return curve(P(0, -23), [P(8, -15), P(25, -5), P(25, 8)], [P(25, 21), P(7, 25), P(0, 13)], [P(-7, 25), P(-25, 21), P(-25, 8)], [P(-25, -5), P(-8, -15), P(0, -23)]); };
/** An outline that stands, laid on a top face with its head to the back right, or to the back left. */
export const ahead = (c) => flip(c.map((g) => ({ ...g, p: g.p.map(([u, v]) => [u, -v]) })));
export const aback = (c) => c.map((g) => ({ ...g, p: g.p.map(([u, v]) => [-v, u]) }));
// Lays an upright contour on a top face so that it faces the viewer: what is symmetric stays symmetric
// on screen, where a face on the left or right would slant it. Its centre goes to the origin of the plane.
export const facing = (c, [cu, cv] = [0, 0]) => flip(c.map((s) => ({ ...s, p: s.p.map(([u, v]) => { const a = (u - cu) * 1.155, b = (v - cv) * 1.155; return [(a - b) / 2, (-a - b) / 2]; }) })));
export const plus = (u, v, r, w, k = 1.6) => poly([[u - w, v - r, k], [u + w, v - r, k], [u + w, v - w, .6], [u + r, v - w, k], [u + r, v + w, k], [u + w, v + w, .6], [u + w, v + r, k], [u - w, v + r, k], [u - w, v + w, .6], [u - r, v + w, k], [u - r, v - w, k], [u - w, v - w, .6]]);

// ---- a short form for the same bodies, with the origin at the middle of the stand
const lines = (mat) => mat === 'main' ? 'right' : [];
/** A round or a square stand around the origin. Returns its top face, which is 9 up. */
export const round = (s, r = 30) => s.plinth(0, 0, r);
export const slab = (s, w, d, r = Math.min(19, d / 2, w / 2)) => s.stand(-w / 2, -d / 2, w, d, r, { h: 5 });
/** Sets bodies on a stand, each [[x, y, foot], draw, name, reach]. foot: a radius, or [w, d]. draw returns what it drew, nested as it likes. */
export const sit = (s, t, ...bodies) => s.rest(t, ...bodies.map(([[x, y, foot], draw, name, reach = HIGH, tone = 'white']) => [top(x, y, 9), Array.isArray(foot) ? rrect(-foot[0] / 2, -foot[1] / 2, foot[0], foot[1], Math.min(4, foot[1] / 2, foot[0] / 2)) : circle(0, 0, foot), reach, tone, () => [draw()].flat(Infinity).filter((d) => typeof d === 'string'), name]));
/** Lines on a floor that run under the bodies of the next `sit`, above their halos. */
export const wires = (s, color, w, ...lines) => { s.between = `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${s.trace(top(0, 0, 9), ...lines)}</g>`; };
/** A plane on the slope of an extruded outline, from (x0, z0) up to (x1, z1), with u toward -y from y. */
export const slant = ([x0, z0], [x1, z1], y = 0) => { const l = Math.hypot(x1 - x0, z1 - z0); return { ...right(x0, y, z0), v: [(x1 - x0) / l, 0, (z1 - z0) / l], n: [(z1 - z0) / l, 0, (x0 - x1) / l] }; };
/** A cylinder and a box, by the middle of the foot. */
export const rod = (s, [x, y, z], r, h, mat, o = {}) => s.disc(x, y, z, r, h, mat, { hatch: mat === 'main', ...o });
export const brick = (s, [x, y, z], [w, d, h], r, mat, o = {}) => s.block(x - w / 2, y - d / 2, z, w, d, h, r, mat, { hatch: lines(mat), ...o });
/** An outline of a turned body from corners [radius, height, rounding]. */
export const turned = (corners) => {
  const n = corners.length, out = []; let p = corners[0].slice(0, 2);
  const to = (q) => { if (Math.hypot(q[0] - p[0], q[1] - p[1]) > .02) out.push([q]); p = q; };
  for (let i = 1; i < n; i++) {
    const [r, h, k] = corners[i], a = corners[i - 1], b = corners[i + 1];
    if (!k || !b) { to([r, h]); continue; }
    const la = Math.hypot(a[0] - r, a[1] - h), lb = Math.hypot(b[0] - r, b[1] - h), t = Math.min(k, la * (a[2] && i > 1 ? .5 : .98), lb * (b[2] && i < n - 2 ? .5 : .98)), A = [(a[0] - r) / la, (a[1] - h) / la], Z = [(b[0] - r) / lb, (b[1] - h) / lb];
    to([r + A[0] * t, h + A[1] * t]); p = [r + Z[0] * t, h + Z[1] * t]; out.push([[r + A[0] * t * .45, h + A[1] * t * .45], [r + Z[0] * t * .45, h + Z[1] * t * .45], p]);
  }
  return profile(corners[0].slice(0, 2), ...out);
};
export const lathe = (s, at, corners, mat, o = {}) => s.turn(top(...at), turned(corners), mat, { hatch: mat === 'main', ...o });
/** A ball that stands at a point. */
export const ball = (s, [x, y, z], r, mat, o = {}) => { const c = .5523 * r; return s.turn(top(x, y, z), profile([0, 0], [[c, 0], [r, r - c], [r, r]], [[r, r + c], [c, 2 * r], [0, 2 * r]]), mat, { hatch: mat === 'main' && r > 9, ...o }); };
/** A body whose outline faces left. [x, y, z]: where u and v are 0, on its near face. */
export const front = (s, [x, y, z], contour, d, mat, o = {}) => s.form(left(x, y, z), contour, d, mat, { hatch: lines(mat), ...o });
/** The same, facing right: u runs to the back. */
export const aside = (s, [x, y, z], contour, d, mat, o = {}) => s.form(right(x, y, z), contour, d, mat, { hatch: lines(mat), ...o });
/** A body that lies flat and whose outline faces the viewer, so that it stays symmetric. z: its foot. */
export const lie = (s, [x, y, z], contour, h, mat, o = {}) => s.form(top(x, y, z + h), facing(contour), h, mat, { hatch: lines(mat), ...o, holes: (o.holes ?? []).map((c) => facing(c)) });
/** A sign that stands off the middle of a face by h, and moved so that it looks centred at [u, v]. */
export const emblem = (s, face, pl, [u, v], contour, mat = 'white', on = 'main', h = 2.6) => raise(s, face, pl, move(contour, u + h / 2, v + h / 2), mat, on, h);
/** A flat shape that faces the viewer, at a point of the scene: on the side of a round body, say. */
export const flat = (s, at, contour, fill) => s.raw(`<path d="${traced(at, contour)}" fill="${fill}" fill-rule="evenodd"/>`);
const traced = (at, contour) => { const [x, y] = project(at), P = ([u, v]) => `${(x + u).toFixed(2)} ${(y - v).toFixed(2)}`, cs = Array.isArray(contour[0]) ? contour : [contour]; return cs.map((c) => `M${P(c[0].p[0])}${c.map((g) => (g.line ? 'L' : 'C') + g.p.slice(1).map(P).join(' ')).join('')}Z`).join(''); };
/** What `draw` adds, cut to a flat shape that faces the viewer. */
export const within = (s, at, contour, draw) => { const art = s.group(draw); s.raw(`<g clip-path="${s.clip(traced(at, contour))}">${art}</g>`); };
/** What `draw` adds, turned on screen about a point of the scene: for a round body that leans. Name its reach with `see`. */
export const tilted = (s, at, angle, draw) => { const [x, y] = project(at), { box } = s; s.box = [...box]; const art = s.group(draw); s.box = box; s.raw(`<g transform="rotate(${angle} ${x.toFixed(2)} ${y.toFixed(2)})">${art}</g>`); };
/** A line that faces the viewer, as path data around a point of the scene, with y down. */
export const wire = (s, at, d, color, w, more = '') => { const [x, y] = project(at); return s.raw(`<path d="${d}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`); };

/** Marks on a ball that `ball` drew with the same place and size: draw them around its middle, and what reaches past its edge is cut. */
export const onBall = (s, [x, y, z], r, draw) => { const at = [x, y, z + r], [cx, cy] = project(at), R = r * 1.2247, d = `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`; s.raw(`<g clip-path="${s.clip(d)}">${s.group(() => draw(at))}</g>`); };

// ---- bodies that several icons share
/** The peg that a sign slides on, so that it stays held when it rises. Draw it after the foot and before the sign. */
export const peg = (s, x, y, z, mat = 'black') => brick(s, [x, y, z], [6, 4, 8], 1, mat);
/** A thick sign on a foot and a round stand: outline around (0, 0), its lowest point at -r. Returns its face and plane. */
export const sign = (s, contour, { r = 31, d = 9, mat = 'main', foot = 24, name, holes } = {}) => {
  const t = s.plinth(0, 0, 27), f = left(0, 4.5, 9 + r + 5); let face;
  sit(s, t, [[0, 0, [foot, 11]], () => brick(s, [0, 0, 9], [foot, 11, 6 + (r > 31 ? 0 : 31 - r)], 4, mat === 'black' ? 'white' : 'black'), undefined, LOW, 'plain']); if (name) peg(s, 0, 0, 15 + (r > 31 ? 0 : 31 - r), mat === 'black' ? 'white' : 'black');
  const draw = () => { face = s.form(f, contour, d, mat, { hatch: lines(mat), holes, open: !!holes })[0]; }; name ? s.part(name, draw) : draw();
  return { face, f };
};
/** The cloud of `cloud-upload`. Returns its face and plane; a sign looks centred at (29.5, 19.5). */
export const cloudy = (s, name = 'cloud') => { const t = s.stand(0, 0, 66, 40, 15, { h: 6 }), f = left(2, 31, 10), c = cloud([[14, 14, 14], [32, 25, 20], [51, 13, 13]]); s.rest(t, [top(2, 12, 10), rrect(8, 0, 48, 19, 9), HIGH, 'white', () => s.form(f, c, 19, 'main', { hatch: 'right' }), name]); return { f, face: s.path(f, [c]) }; };
/** An open folder front of `folder-*`. Returns its face and plane; the middle is at (31, 18). */
export const foldered = (s, { paper = 'white' } = {}) => {
  const t = s.stand(-5, -4, 72, 38, 19, { h: 5 }), f = left(0, 28, 9), c = rrect(0, 0, 62, 37, 8);
  const [all] = s.rest(t, [top(0, 2, 9), rrect(0, 0, 62, 26, 4), HIGH, 'white', () => [...s.form(left(0, 10, 9), poly([[0, 0, 5], [62, 0, 5], [62, 46, 7], [34, 46, 4], [28, 54, 4], [0, 54, 7]]), 8, 'main', { hatch: 'right' }), ...s.form(left(5, 18, 9), rrect(0, 0, 52, 45, 5), 6, paper), ...s.form(f, c, 8, 'main', { hatch: 'right' })]]);
  return { f, face: s.path(f, [c]), all };
};
/** The shield of `shield-*`. Returns its face and plane; the middle is at (26, 31). */
export const shielded = (s, mat = 'main') => {
  const t = s.plinth(31, 23, 27), f = left(5, 28, 11), c = soften(curve([26, 1], [[14, 8], [1, 18], [1, 34]], [[1, 50]], [[10, 51], [19, 53], [26, 58]], [[33, 53], [42, 51], [51, 50]], [[51, 34]], [[51, 18], [38, 8], [26, 1]]), 2.4);
  s.rest(t, [top(18, 18, 9), rrect(0, 0, 26, 11, 4), LOW, 'plain', () => s.block(18, 18, 9, 26, 11, 6, 4, 'black')]);
  return { f, face: s.form(f, c, 9, mat, { hatch: lines(mat) })[0] };
};
/** The sheet of `calendar-*`, with its rings. Returns the white face and its plane; its middle is at (34, 23.5). */
export const dated = (s, { dots = [] } = {}) => {
  const t = s.stand(-6, 6.5, 80, 31, 15.5, { h: 5 }), f = left(0, 26, 9); let hole;
  board(s, t, [0, 26, 68, 60, 8], 12, 'main', { draw: (p) => { hole = s.recess(p, rrect(4, 4, 60, 39, 8), 1.6, 'main', s.M.white.L, { shade: 'white' }); if (dots.length) s.decal(shift(p, -1.6), dots.map((i) => rrect(9.5 + (i % 4) * 13.4, 31.5 - Math.floor(i / 4) * 11.4, 8.6, 7.4, 2)), s.M.white.right[1]); } });
  s.decal(f, [14, 34, 54].map((u) => circle(u, 52, 2.7)), INK); standing(s, [14, 34, 54].map((u) => right(u + 1.5, 26, 69)), 8);
  return { f: shift(f, -1.6), face: hole };
};
/** The round plate of `user-*` and its person. Returns its face and plane; the middle is at (0, 0). */
export const portrait = (s, { u = 0, mat = 'main' } = {}) => {
  const o = sign(s, circle(0, 0, 31), { mat }), h = 2.6, P = (a, b) => [u + h / 2 + a, h / 2 + b], on = mat === 'main' ? 'main' : 'black';
  raise(s, o.face, o.f, soften(curve(P(-16, -16), [P(-16, -7.5), P(-9, -3), P(0, -3)], [P(9, -3), P(16, -7.5), P(16, -16)], [P(-16, -16)]), 3.4), 'white', on, h);
  raise(s, o.face, o.f, circle(...P(0, 9), 8.6), 'white', on, h);
  return o;
};

/** A box that stands on a slab, such as an oven: w by d by h. Returns the plane of its front, from the lower left corner. */
export const cabinet = (s, [w, d, h], r, mat = 'main', base = 16) => { const t = slab(s, w + base, d + base); sit(s, t, [[0, 0, [w, d]], () => brick(s, [0, 0, 9], [w, d, h], r, mat)]); return left(-w / 2, d / 2, 9); };

/** A wall at the back of a stand, which carries something. Returns the plane of its face, with u from the middle. */
export const wallOf = (s, w, h, { mat = 'white', r = 10, y = -4, d = 7 } = {}) => { const t = slab(s, w + 14, 34, 17); sit(s, t, [[0, y - d / 2, [w - 8, d]], () => front(s, [-w / 2, y, 9], rrect(0, 0, w, h, r), d, mat)]); return { t, f: left(0, y, 9), face: s.path(left(0, y, 9), [rrect(-w / 2, 0, w, h, r)]) }; };

// ---- outlines around (0, 0), upright; r: their reach
export const tick = (r = 12, w = r * .48) => ribbon([[-r * .86, -.02 * r], [-r * .24, -r * .64], [r * .9, r * .66]], w);
export const times = (r = 10, w = r * .5) => { const k = Math.SQRT1_2, a = r * k, b = w / 2 * k, P = (x, y, q) => [x, y, q], out = []; for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2, c = Math.round(Math.cos(t)), n = Math.round(Math.sin(t)); for (const [x, y, q] of [[a + b, a - b, w * .3], [a - b, a + b, w * .3], [0, b * 2, w * .15]]) out.push(P(x * c - y * n, x * n + y * c, q)); } return poly(out); };
export const arrow = (r = 13, angle = 0, w = r * .52) => poly(spin([[-w / 2, -r, w * .28], [-w / 2, r * .1, .5], [-r * .8, r * .1, w * .28], [0, r, w * .34], [r * .8, r * .1, w * .28], [w / 2, r * .1, .5], [w / 2, -r, w * .28]], [0, 0], angle));
export const star = (r = 12, k = .5, n = 5, round = r * .1) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * k : r; return [d * Math.cos(a), d * Math.sin(a), i % 2 ? round * .5 : round]; }));
export const bolt = (r = 12) => poly([[r * .18, r, r * .08], [-r * .62, -r * .16, r * .1], [-r * .06, -r * .16, r * .04], [-r * .2, -r, r * .08], [r * .62, r * .2, r * .1], [r * .06, r * .2, r * .04]]);
export const drop = (r = 12) => soften(curve([0, r], [[-r * .2, r * .5], [-r * .72, r * .05], [-r * .72, -r * .34]], [[-r * .72, -r * .74], [-r * .4, -r], [0, -r]], [[r * .4, -r], [r * .72, -r * .74], [r * .72, -r * .34]], [[r * .72, r * .05], [r * .2, r * .5], [0, r]]), r * .12);
export const flame = (r = 12) => soften(curve([-r * .1, r], [[r * .1, r * .5], [r * .72, r * .2], [r * .72, -r * .34]], [[r * .72, -r * .76], [r * .4, -r], [0, -r]], [[-r * .4, -r], [-r * .72, -r * .76], [-r * .72, -r * .34]], [[-r * .72, 0], [-r * .5, r * .14], [-r * .4, r * .36]], [[-r * .2, r * .2], [-r * .1, r * .6], [-r * .1, r]]), r * .1);
export const leaf = (r = 12) => soften(curve([0, -r], [[-r * .9, -r * .5], [-r * .8, r * .5], [0, r]], [[r * .8, r * .5], [r * .9, -r * .5], [0, -r]]), r * .1);
export const cog = (r = 12, n = 8) => poly(Array.from({ length: n }, (_, i) => [[-.38, .76, .08], [-.25, 1, .1], [.25, 1, .1], [.38, .76, .08]].map(([a, q, k]) => { const t = (i + .5) / n * Math.PI * 2 + a * 6.6 / n; return [q * r * Math.cos(t), q * r * Math.sin(t), k * r]; })).flat());
/** A slice of a ring, r wide and w thick, between two angles in degrees. */
export const annular = (r, w, from, to) => { const k = Math.PI / 180, a = from * k, b = to * k, P = (q, t) => [q * Math.cos(t), q * Math.sin(t)]; return [...arc(0, 0, r, a, b), { line: true, p: [P(r, b), P(r - w, b)] }, ...flip(arc(0, 0, r - w, a, b)), { line: true, p: [P(r - w, a), P(r, a)] }]; };
/** A ring with a gap, as an outline: between two angles in degrees. */
export const hoop = (r, w, from, to) => { const k = Math.PI / 180, [a, b] = [from * k, to * k], h = w / 2, P = (t) => [r * Math.cos(t), r * Math.sin(t)]; return [...arc(0, 0, r + h, a, b), ...arc(...P(b), h, b, b + Math.PI), ...flip(arc(0, 0, r - h, a, b)), ...arc(...P(a), h, a + Math.PI, a + Math.PI * 2)]; };
/** A house, as a mark. */
export const house = (r = 10) => poly([[-r * .72, -r * .7, r * .16], [-r * .72, r * .06, .4], [-r, r * .06, r * .14], [0, r * .92, r * .16], [r, r * .06, r * .14], [r * .72, r * .06, .4], [r * .72, -r * .7, r * .16]]);
export const bellish = (k = 1, u = 0, v = 0) => move(soften(curve([-7 * k, -5 * k], [[-5 * k, -3 * k], [-5 * k, 0], [-5 * k, 2 * k]], [[-5 * k, 5.6 * k], [-2.8 * k, 7.6 * k], [0, 7.6 * k]], [[2.8 * k, 7.6 * k], [5 * k, 5.6 * k], [5 * k, 2 * k]], [[5 * k, 0], [5 * k, -3 * k], [7 * k, -5 * k]], [[-7 * k, -5 * k]]), 1 * k), u, v);
/** A padlock in two outlines, the body and the bow, k times 12 high. */
export const padlock = (k = 1, open = 0) => [rrect(-7 * k, -8 * k, 14 * k, 11 * k, 2.6 * k), ribbon([[-4.2 * k, 2 * k], [-4.2 * k, (9.4 + open) * k, 4.2 * k], [4.2 * k, (9.4 + open) * k, 4.2 * k], [4.2 * k, (open ? 4.4 + open : 2) * k]], 2.4 * k)];

// ---- marks in true perspective: on a floor, around a turned body, on a ball
const ends = (pts) => pts.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L');
const area = (s, lists, fill) => { const all = lists.filter((l) => l.length > 2); if (!all.length) return s; for (const l of all) for (const p of l) s.see(p); return s.raw(`<path d="${all.map((l) => `M${ends(l)}Z`).join('')}" fill="${fill}" fill-rule="evenodd"/>`); };
const dense = (c, n = 10) => c.flatMap((g) => Array.from({ length: n }, (_, i) => bez(g, i / n)));
const all = (c) => Array.isArray(c[0]) ? c : [c];
/** A plane that lies flat with its u to the right of the screen and its v away from the viewer, so that a sign on it reads upright. */
export const desk = (x, y, z) => ({ side: 'top', o: [x, y, z], u: [.88, 0, 0], v: [0, -.88, 0], n: [0, 0, 1] });
/** Path data with y down, drawn on a plane. */
export const scribe = (s, pl, d, color, w) => s.stroke({ ...pl, v: pl.v.map((v) => -v) }, d, color, w);
/** A thick line between points in space. */
export const strut = (s, pts, color, w) => { const q = pts.map((p) => project(s.swung ? s.swung(p) : p)); for (const [x, y] of q) { s.see([x - w / 2, y - w / 2]); s.see([x + w / 2, y + w / 2]); } return s.raw(`<path d="M${ends(q)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`); };
/** An upright plane turned to the viewer: u runs to the right of the screen, v up. */
export const abreast = (x, y, z) => { const q = Math.SQRT1_2; return { side: 'left', o: [x, y, z], u: [q, -q, 0], v: [0, 0, 1], n: [q, q, 0] }; };
/** A round bar that follows an open line on a plane. */
export const pipe = (s, pl, line, color, w) => strut(s, [...dense(line, 12), bez(line.at(-1), 1)].map((p) => at(pl, p)), color, w);
/** A cord through space: its ends and the handles between them, as in a path of cubic curves. */
export const cord = (s, pts, color, w) => { const out = [pts[0]]; for (let i = 0; i + 3 < pts.length; i += 3) for (let k = 1; k <= 12; k++) { const t = k / 12, q = 1 - t; out.push([0, 1, 2].map((j) => q ** 3 * pts[i][j] + 3 * q * q * t * pts[i + 1][j] + 3 * q * t * t * pts[i + 2][j] + t ** 3 * pts[i + 3][j])); } return strut(s, out, color, w); };
/** A puff of smoke or mist, 20k wide. */
export const puff = (s, [x, y, z], k, mat = 'lite') => { const q = Math.SQRT1_2; for (const [u, v, r] of [[-6, 0, 4.2], [6.4, .4, 3.6], [0, 1, 5.8]]) ball(s, [x + u * k * q, y - u * k * q, z + v * k], r * k, mat); };
/** Two pairs of arcs around a point, as a signal. side: the plane they lie in. */
export const signal = (s, pl, radii, colors, { w = 3.2, half = 32, ways = [0, 180] } = {}) => radii.forEach((r, i) => { for (const a of ways) for (const d of [-half, 0, half]) { const k = (a + d) * Math.PI / 180, q = r + w / 2; s.see(project(at(pl, [q * Math.cos(k), q * Math.sin(k)]))); } s.decal(pl, ways.map((a) => hoop(r, w, a - half, a + half)), colors[i] ?? colors[0]); });

const FRONT = { top: Math.PI / 4, left: Math.PI / 4, right: Math.PI * .75 };
const spotOn = (pl, r, h, a) => project(at(shift(pl, h), [r * Math.cos(FRONT[pl.side] + a), r * Math.sin(FRONT[pl.side] + a)]));
// The rings of a turned body, each with the angle at which it goes out of sight. body: its radius, its corners or its profile.
const rings = (body) => (body[0].p ? body : turned(body)).flatMap((g) => Array.from({ length: 15 }, (_, i) => { const t = i / 14, [r, h] = bez(g, t), [dr, dh] = tan(g, Math.min(.999, Math.max(.001, t))), c = dh > 1e-6 ? dr / (Math.SQRT2 * dh) : dr < 0 ? -2 : 2; return { r, h, lim: Math.acos(Math.max(-1, Math.min(1, c))) }; }));
const ringAt = (list, h) => { const i = Math.max(1, list.findIndex((m) => m.h >= h)), a = list[i - 1], b = list[i], t = Math.max(0, Math.min(1, (h - a.h) / (b.h - a.h || 1))); return { r: a.r + (b.r - a.r) * t, h, lim: a.lim + (b.lim - a.lim) * t }; };
/** The part of a turned body between two edges that run along it. span(r, h): their angles, 0 toward the viewer. */
export const gore = (s, pl, body, span, fill) => {
  const runs = [[]]; for (const m of rings(body)) { const [a, b] = span(m.r, m.h), p = Math.max(a, -m.lim), q = Math.min(b, m.lim); if (q - p > 1e-4) runs.at(-1).push([spotOn(pl, m.r, m.h, p), spotOn(pl, m.r, m.h, q)]); else if (runs.at(-1).length) runs.push([]); }
  return area(s, runs.map((l) => [...l.map((p) => p[0]), ...l.map((p) => p[1]).reverse()]), fill);
};
/** Alternate panels of a canopy: n of them around the body. */
export const panels = (s, pl, body, n, fill, turn = 0) => { const w = Math.PI / n; for (let i = 0; i < n; i++) { const a = ((i * 2 * w + turn + Math.PI) % (Math.PI * 2)) - Math.PI, b = a + w; gore(s, pl, body, () => [a, Math.min(b, Math.PI)], fill); if (b > Math.PI) gore(s, pl, body, () => [-Math.PI, b - Math.PI * 2], fill); } };
/** Seams from the rim of a body to its top, w wide. */
export const ribs = (s, pl, body, n, w, fill, turn = 0) => { for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n + turn - Math.PI; gore(s, pl, body, (r) => { const k = Math.min(Math.PI / n, w / 2 / Math.max(r, .01)); return [a - k, a + k]; }, fill); } };
/** A stripe that runs over the top of a body, d beside its middle and 2w wide. */
export const stripe = (s, pl, body, d, w, fill) => {
  const list = rings(body), edge = (v) => {
    const k = Math.abs(v), out = list.filter((m) => m.r > k), i = list.findIndex((m, n) => n && m.r <= k && list[n - 1].r > k), a = list[i - 1], b = list[i], q = a ? (a.r - k) / (a.r - b.r || 1) : 0;
    const front = out.map((m) => spotOn(pl, m.r, m.h, Math.asin(v / m.r))), back = []; if (a) front.push(spotOn(pl, k, a.h + (b.h - a.h) * q, Math.sign(v) * Math.PI / 2));
    for (const m of [...out].reverse()) { if (Math.PI - Math.asin(k / m.r) > m.lim) break; back.push(spotOn(pl, m.r, m.h, Math.PI - Math.asin(v / m.r))); }
    return [...front, ...back];
  };
  return area(s, [[...edge(d - w), ...edge(d + w).reverse()]], fill);
};
/** A ring around a body between two heights. */
export const girdle = (s, pl, body, h1, h2, fill) => {
  const l = typeof body === 'number' ? [{ r: body, h: -999, lim: Math.PI / 2 }, { r: body, h: 999, lim: Math.PI / 2 }] : rings(body), A = ringAt(l, h1), Z = ringAt(l, h2), go = (m, k) => Array.from({ length: 41 }, (_, i) => spotOn(pl, m.r, m.h, k * m.lim * (i / 20 - 1))), mid = [.25, .5, .75].map((t) => ringAt(l, h1 + (h2 - h1) * t));
  return area(s, [[...go(A, 1), ...mid.map((m) => spotOn(pl, m.r, m.h, m.lim)), ...go(Z, -1), ...mid.reverse().map((m) => spotOn(pl, m.r, m.h, -m.lim))]], fill);
};
/** The ring of a body that lies d along its side from height h. */
const along = (list, h, d) => {
  const way = Math.sign(d); let m = ringAt(list, h), left = Math.abs(d);
  for (const n of way < 0 ? [...list].reverse() : list) { if ((n.h - m.h) * way <= 1e-6) continue; const l = Math.hypot(n.r - m.r, n.h - m.h); if (l >= left) { const t = left / l; return { r: m.r + (n.r - m.r) * t, h: m.h + (n.h - m.h) * t }; } left -= l; m = n; }
  return { r: m.r, h: m.h + way * left };
};
/** A flat sign laid around an upright body that turns about (x, y), without stretching where the body narrows. It is as large as `flat` would
 *  draw it at [x, y, z], and in the same place on screen. body: a radius, or [foot, corners]. turn: degrees to the right. low: z is a height on the body itself. */
export const wrap = (s, [x, y, z], body, contour, fill, { turn = 0, low = false } = {}) => {
  const K = Math.sqrt(2 / 3), number = typeof body === 'number', foot = number ? 0 : body[0], l = number ? 0 : rings(body[1]), R = (h) => number ? body : ringAt(l, h).r, pl = top(x, y, foot);
  let h = z - foot; if (!low) for (let i = 0; i < 12; i++) h = z - foot + Math.SQRT1_2 * R(h);
  const r0 = R(h), on = (v) => number ? { r: body, h: h + v * K } : along(l, h, v * K); return area(s, all(contour).map((c) => dense(c).map(([u, v]) => { const m = on(v); return spotOn(pl, m.r, m.h, -turn * Math.PI / 180 - u * K / Math.max(1, Math.sqrt(m.r * r0))); })), fill);
};

const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const EYE = unit([1, 1, 1]), SIDE = unit([1, -1, 0]), RISE = unit([-1, -1, 2]);
/** A direction by where it shows on a ball: right and up from the middle, as shares of its radius. */
export const toward = (u, v, back = 1) => add(add(SIDE.map((x) => x * u), RISE, v), EYE, back * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
const limb = (v) => { const d = dot3(v, EYE); return d >= 0 ? v : unit(add(v, EYE, -d)); };
const around = (axis, angle, n) => { const a = unit(axis), p = unit(cross3(a, Math.abs(a[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), q = cross3(a, p), c = Math.cos(angle), k = Math.sin(angle); return Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return a.map((v, j) => v * c + (p[j] * Math.cos(t) + q[j] * Math.sin(t)) * k); }); };
/** A patch on a ball around [x, y, z]: its corners as directions, joined by great circles. */
export const patch = (s, c, r, dirs, fill) => { const pts = dirs.flatMap((a, i) => { const b = dirs[(i + 1) % dirs.length]; return Array.from({ length: 8 }, (_, k) => unit(a.map((v, j) => v + (b[j] - v) * k / 8))); }); return pts.every((p) => dot3(p, EYE) < 0) ? s : area(s, [pts.map((p) => project(add(c, limb(p), r)))], fill); };
/** A round spot on a ball. angle: its radius in degrees. */
export const spot = (s, c, r, axis, angle, fill) => patch(s, c, r, around(axis, angle * Math.PI / 180, 24), fill);
/** A line around a ball, at an angle from an axis, w wide; 90 degrees is a great circle. */
export const seam = (s, c, r, axis, angle, w, fill) => {
  const n = 144, k = w / 2 / r, a = angle * Math.PI / 180, mid = around(axis, a, n), A = around(axis, a - k, n), Z = around(axis, a + k, n), on = mid.map((p) => dot3(p, EYE) > 0), P = (p) => project(add(c, limb(p), r));
  if (on.every(Boolean)) return area(s, [A.map(P), Z.map(P)], fill);
  const first = on.findIndex((v, i) => v && !on[(i + n - 1) % n]); if (first < 0) return s;
  const run = []; for (let i = -1; i <= n; i++) { const j = (first + i + n) % n; run.push(j); if (i >= 0 && !on[j]) break; }
  return area(s, [[...run.map((j) => P(A[j])), ...run.reverse().map((j) => P(Z[j]))]], fill);
};
/** A body with flat faces: corners in space, and faces as lists of corners in turn. fill(normal, index): the colour of a face. */
export const facets = (s, corners, faces, fill, edge, w = .8) => {
  const mid = corners.reduce((a, p) => add(a, p, 1 / corners.length), [0, 0, 0]);
  faces.forEach((g, i) => { const p = g.map((k) => corners[k]); let n = unit(cross3(add(p[1], p[0], -1), add(p[2], p[0], -1))); if (dot3(n, add(p[0], mid, -1)) < 0) n = n.map((v) => -v); if (dot3(n, EYE) <= .001) return; const q = p.map(project); q.forEach((v) => s.see(v)); s.raw(`<path d="M${ends(q)}Z" fill="${fill(n, i)}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`); });
};
/** A star with a ridge along every arm, upright and turned to the viewer. k: the middle of its dents, as a share of r; tall: how much higher than wide. tones: its faces in the light, in between and in the shade. */
export const jewel = (s, [x, y, z], r, tones, { n = 5, k = .44, deep = r * .36, tall = 1, edge = 'none', w = .01 } = {}) => {
  const q = Math.SQRT1_2, P = (u, v, d) => [x + (u + d) * q, y + (d - u) * q, z + v], rim = Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * k : r; return P(d * Math.cos(a), d * Math.sin(a) * tall, 0); }), m = n * 2;
  facets(s, [...rim, P(0, 0, deep), P(0, 0, -deep)], [m + 1, m].flatMap((c) => rim.map((_, i) => [i, (i + 1) % m, c])), (v) => tones[v[2] > .42 ? 0 : v[0] > v[1] ? 2 : 1], edge, w);
};

/** A part that turns in space about a pivot: a function for `redraw` that draws it at an angle, clockwise as seen in its plane.
 *  around: 'y' for what stands along the left side, 'z' for a door or what lies on a floor, 'x' for a lid or a flap. rest: the angle it stands at. */
export const swing = (pivot, draw, around = 'y', rest = 0) => (s, turned = 0) => {
  const angle = rest + turned; if (!angle) return draw(s);
  const a = angle * Math.PI / 180, c = Math.cos(a), k = Math.sin(a), turn = { x: ([x, y, z]) => [x, y * c - z * k, y * k + z * c], y: ([x, y, z]) => [x * c + z * k, y, z * c - x * k], z: ([x, y, z]) => [x * c - y * k, x * k + y * c, z] }[around];
  const move3 = (p) => add(pivot, turn(add(p, pivot, -1))), put = (pl) => pl.swung ? pl : { ...pl, o: move3(pl.o), u: turn(pl.u), v: turn(pl.v), n: turn(pl.n), swung: true }, own = ['form', 'solid', 'turn', 'decal', 'stroke', 'recess', 'path', 'matrix'];
  for (const name of own) { const f = s[name]; if (f) s[name] = (pl, ...rest) => f.call(s, put(pl), ...rest); }
  s.swung = move3; try { return draw(s); } finally { for (const name of own) delete s[name]; delete s.swung; }
};
/** A lamp: its body, unlit, and over it the lit one as a part that may go out. draw(mat) draws the body. */
export const lit = (s, name, draw, on = 'white', off = 'lite') => { draw(off); s.part(name, () => draw(on)); };
/** What lies inside an opening: its rim covers what reaches behind it. hole: what `recess` returns. */
export const inside = (s, hole, draw) => s.raw(`<g clip-path="${s.clip(hole)}">${s.group(draw)}</g>`);
/** What `draw` adds to the floor of a recess: cut to the opening and to the floor, so that the walls stay clear. pl: the plane of the floor. */
export const onFloor = (s, hole, pl, contour, draw) => inside(s, hole, () => inside(s, s.path(pl, [contour]), draw));
// Cut to one side of a line across the scene. The line art keeps the outline of what is left: data-c names the same cut for it.
const cutOff = (s, points, draw) => { const cut = s.clip(`M${points.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')}Z`); return s.raw(`<g clip-path="${cut}" data-c="${cut.slice(5, -1)}" data-all="">${s.group(draw)}</g>`); };
/** What comes up from behind the far left rim of a round top and stays in front of the rest of it. */
export const behind = (s, [x, y, z], r, draw) => {
  const rim = Array.from({ length: 13 }, (_, i) => { const t = (135 + 90 * i / 12) * Math.PI / 180; return project([x + r * Math.cos(t), y + r * Math.sin(t), z]); }), [p, q] = [rim[0], rim.at(-1)];
  return cutOff(s, [[p[0] - 99, p[1] - 299], [p[0] - 99, p[1]], ...rim, [q[0], q[1] + 199], [q[0] + 199, q[1] + 199], [q[0] + 199, p[1] - 299]], draw);
};
/** What stands in an opening of a level top, cut along the near edge of the opening: give `draw` a body that reaches below it. at: the middle, [w, d]: the size, r: the corners. */
export const rooted = (s, [x, y, z], [w, d], r, draw) => {
  const a = w / 2 - r, b = d / 2 - r, turn = (cx, cy, from, to) => Array.from({ length: 7 }, (_, i) => { const t = (from + (to - from) * i / 6) * Math.PI / 180; return project([cx + r * Math.cos(t), cy + r * Math.sin(t), z]); });
  const edge = [...turn(x - a, y + b, 135, 90), ...turn(x + a, y + b, 90, 0), ...turn(x + a, y - b, 0, -45)], [p, q] = [edge[0], edge.at(-1)];
  return cutOff(s, [[p[0] - 99, p[1] - 299], [p[0] - 99, p[1]], ...edge, [q[0] + 99, q[1]], [q[0] + 99, p[1] - 299]], draw);
};
/** A body that runs through a round opening in a wall and out to the front, in one piece. pl: the face of the wall, hole: its opening, ends: the corners [x, z] of what comes through, clockwise from the upper left, far: how far it reaches. */
export const emerging = (s, pl, hole, ends, far, draw) => {
  const swept = (grow) => { const [a, b, c, d] = ends.map(([x, z], i) => [x + (i % 3 ? grow : -grow), pl.o[1], z + (i < 2 ? grow : -grow)]), out = ([x, y, z]) => [x, y + far, z]; return `M${[a, b, c, out(c), out(d), out(a)].map((p) => project(p).map((n) => n.toFixed(2)).join(' ')).join('L')}Z`; };
  const cut = (...ds) => s.def('clipPath', '', ds.map((d) => `<path d="${clockwise(d)}"/>`).join(''));
  return s.raw(`<g clip-path="url(#${cut(s.path(pl, [hole]), swept(.3))})" data-c="${cut(swept(2))}" data-all="">${s.group(draw)}</g>`);
};
/** The same for what slides out of the opening, by up to `far`: in front of the face nothing covers it. */
export const through = (s, pl, contour, far, draw) => { const id = s.def('clipPath', '', Array.from({ length: far * 2 + 1 }, (_, i) => `<path d="${s.path(shift(pl, i / 2), [contour])}"/>`).join('')); return s.raw(`<g clip-path="url(#${id})">${s.group(draw)}</g>`); };
