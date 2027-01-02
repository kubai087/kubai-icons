// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Finds bodies that were drawn in the wrong order: one that stands in front, by the room it takes along x, y and z,
// but was drawn first, so that the one behind it covers it. Bodies that reach into each other are left out, since
// neither is in front, and so are those cut to an opening, of which a part is hidden on purpose.
// It looks at the icon at rest (misplaced) and all the way through its hover motion (crossed).
import { Scene, materials } from './kit.mjs';
import { project, at, shift, bez } from './geometry.mjs';

const TOUCH = .04, STEP = .4, LEAST = 7;
const span = (pts, k) => { let a = Infinity, b = -Infinity; for (const p of pts) { if (p[k] < a) a = p[k]; if (p[k] > b) b = p[k]; } return [a, b]; };
const walk = (pl, contour) => contour.flatMap((s) => (s.line ? [at(pl, s.p[0])] : [0, .2, .4, .6, .8].map((t) => at(pl, bez(s, t)))));
const hull = (list) => {
  const pts = [...list].sort((a, b) => a[0] - b[0] || a[1] - b[1]), out = [];
  for (const way of [pts, [...pts].reverse()]) {
    const from = out.length;
    for (const p of way) { while (out.length >= from + 2) { const a = out.at(-2), b = out.at(-1); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; out.pop(); } out.push(p); }
    out.pop();
  }
  return out;
};
const within = (poly, x, y) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) hit = !hit; } return hit; };
const covers = (body, x, y) => body.faces.some((f) => within(f, x, y));

/** A scene that notes the room of every body it draws. */
class Noted extends Scene {
  bodies = []; quiet = 0; named = false; within = [];
  note(mat, pts, faces) { if (!this.quiet) this.bodies.push({ mat, parts: [...this.within], room: [0, 1, 2].map((k) => span(pts, k)), faces, seen: [0, 1].map((k) => span(faces.flat(), k)) }); }
  hush(fn) { this.quiet++; try { return fn(); } finally { this.quiet--; } }
  dry(fn) { return this.hush(() => super.dry(fn)); }
  slide(...a) { return this.hush(() => super.slide(...a)); }
  part(name, fn) { this.named = true; this.within.push(name); try { return super.part(name, fn); } finally { this.within.pop(); } }
  group(fn) { const { named } = this; this.named = false; return named || this.quiet ? super.group(fn) : this.hush(() => super.group(fn)); }
  form(pl, contour, depth, mat, o) {
    const near = walk(pl, contour), far = walk(shift(pl, -depth), contour), a = near.map(project), b = far.map(project);
    this.note(mat, [...near, ...far], [a, b, ...a.map((p, i) => [p, a[(i + 1) % a.length], b[(i + 1) % b.length], b[i]])]);
    return this.hush(() => super.form(pl, contour, depth, mat, o));
  }
  turn(pl, outline, mat, o) {
    const rings = outline.flatMap((s) => (s.line ? [0, 1] : [0, .25, .5, .75, 1]).map((t) => bez(s, t))).map(([r, h]) => Array.from({ length: 24 }, (_, i) => at(shift(pl, h), [r * Math.cos(i * Math.PI / 12), r * Math.sin(i * Math.PI / 12)]))), flat = rings.map((r) => r.map(project));
    this.note(mat, rings.flat(), flat.slice(1).map((r, i) => hull([...r, ...flat[i]])));
    return this.hush(() => super.turn(pl, outline, mat, o));
  }
}

const seen = (icon) => { const s = new Noted('order', materials()); icon.draw(s); return s.bodies; };
/** How much of `a`, which was drawn first though it stands in front, `b` covers, and along which axes it stands in front. */
function hidden(a, b) {
  const ahead = [0, 1, 2].filter((k) => a.room[k][0] >= b.room[k][1] - TOUCH); if (!ahead.length || [0, 1, 2].some((k) => b.room[k][0] >= a.room[k][1] - TOUCH)) return null;
  const [x0, y0] = [0, 1].map((k) => Math.max(a.seen[k][0], b.seen[k][0])), [x1, y1] = [0, 1].map((k) => Math.min(a.seen[k][1], b.seen[k][1]));
  let area = 0; for (let x = x0 + STEP / 2; x < x1; x += STEP) for (let y = y0 + STEP / 2; y < y1; y += STEP) if (covers(a, x, y) && covers(b, x, y)) area += STEP * STEP;
  return area > LEAST ? { area, front: a, back: b, axis: ahead.map((k) => 'xyz'[k]).join('') } : null;
}

/** The pairs in the wrong order, the worst first: { area, front, back, axis }, where front and back are { mat, room }. */
export function misplaced(icon) {
  const bodies = seen(icon);
  return bodies.flatMap((a, i) => bodies.slice(i + 1).map((b) => hidden(a, b)).filter(Boolean)).sort((p, q) => q.area - p.area);
}

// A movement on screen as one in space: up, or along x or y. Any other is taken to lie on the floor.
const inSpace = ([x, y]) => (Math.abs(x) < .02 ? [0, 0, -y] : [y + x * Math.tan(Math.PI / 6), y - x * Math.tan(Math.PI / 6), 0]);
const moved = (body, by) => { const [X, Y] = project(by); return { ...body, room: body.room.map(([a, b], k) => [a + by[k], b + by[k]]), faces: body.faces.map((f) => f.map(([x, y]) => [x + X, y + Y])), seen: [[body.seen[0][0] + X, body.seen[0][1] + X], [body.seen[1][0] + Y, body.seen[1][1] + Y]] }; };
/** The pairs that come into the wrong order while the icon moves, each at its worst: { area, front, back, axis, at }, `at` from 0 to 1 through the motion. Parts that turn are not followed. */
export function crossed(icon, { hold = [], play = 0, loop = 0, draw } = {}, steps = 24) {
  if (!draw) return [];
  const bodies = seen(icon), rest = new Set(), worst = new Map(), key = (i, j) => i * bodies.length + j;
  bodies.forEach((a, i) => bodies.forEach((b, j) => { if (j > i && hidden(a, b)) rest.add(key(i, j)); }));
  for (let n = 0; n <= steps; n++) {
    const k = n / steps, now = draw(hold.map(() => (play || loop ? 1 : k)), (play || loop) * Math.min(k, .999), {}), shift = {};
    for (const [part, v] of Object.entries(now)) { const d = v.transform?.match(/^translate\(([-\d.]+) ([-\d.]+)\)$/)?.slice(1).map(Number); shift[part] = { by: d && Math.hypot(...d) > .05 ? inSpace(d) : null, gone: (v.opacity ?? 1) < .1 }; }
    const posed = bodies.map((b) => { const own = b.parts.map((p) => shift[p]).filter(Boolean), by = own.reduce((s, o) => (o.by ? s.map((v, q) => v + o.by[q]) : s), [0, 0, 0]), goes = by.some(Boolean); return { ...(goes ? moved(b, by) : b), goes, gone: own.some((o) => o.gone) }; });
    posed.forEach((a, i) => { for (let j = i + 1; j < posed.length; j++) { const b = posed[j]; if (!(a.goes || b.goes) || a.gone || b.gone || rest.has(key(i, j))) continue; const hit = hidden(a, b); if (hit && !(worst.get(key(i, j))?.area >= hit.area)) worst.set(key(i, j), { ...hit, at: k }); } });
  }
  return [...worst.values()].sort((p, q) => q.area - p.area);
}
