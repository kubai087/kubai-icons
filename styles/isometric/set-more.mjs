// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Icons of machines, city fixtures and equipment. Each entry has a label, a hover motion and draw(s).
// The origin is the middle of the stand, whose top lies at z = 9. Farther bodies are drawn first.
import { shift, poly, rrect, circle } from './geometry.mjs';
import { top, left, right, INK, LOW, round, slab, sit, rod, brick, turned, lathe, ball, front, aside, cabinet, board, ribbon, spin, strut, scribe, girdle, wrap, desk, hoop, annular, bolt, drop, flame, house, arrow, star, tick, slant, swing, inside, emerging, lit } from './parts.mjs';
import { n2, bump, smooth, by, up, along, lift, nudge, hop, blink, rock, tap, onFloor, inWall, turnTo, again, turning, clamp } from './hover.mjs';

// A box, and art on its left, right and top faces. Each plane starts at the corner that is low and to the left on it.
export const box = (s, [x, y, z], [w, d, h], mat, { l, r, t, k = 2.4 } = {}) => { const all = brick(s, [x, y, z], [w, d, h], k, mat); l?.(left(x - w / 2, y + d / 2, z)); r?.(right(x + w / 2, y + d / 2, z)); t?.(top(x - w / 2, y - d / 2, z + h)); return all; };
// A turned body that lies along x, from [x, y, z] on.
export const rolled = (s, [x, y, z], corners, mat) => s.turn(right(x, y, z), turned(corners), mat, { hatch: mat === 'main' });
export const row = (n, gap, f) => Array.from({ length: n }, (_, i) => f(i * gap, i));
export const bar = (u, v, w, h, r = .8) => rrect(u, v, w, h, r);
// Draws into a shape on screen.
// A square lattice mast: half as wide as a, from z up by h in n fields.
const mast = (s, [x, y, z], a, h, n, color, w = 1.8) => {
  const P = (i, t) => { const [u, v] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4]; return [x + u * a, y + v * a, z + h * t]; };
  for (const i of [0, 3, 1, 2]) { if (i === 1 || i === 2) for (let k = 0; k < n; k++) { strut(s, [P(i, (k + k % 2) / n), P(i + 1, (k + 1 - k % 2) / n)], color, w * .7); strut(s, [P(i, (k + 1) / n), P(i + 1, (k + 1) / n)], color, w * .7); } strut(s, [P(i, 0), P(i, 1)], color, w); }
};

// ---- parts that turn in depth
function fan(s, angle = 0) { const f = top(0, 0, 47); s.decal(f, row(5, 72, (a) => annular(15.6, 11, a + angle, a + angle + 40)), s.M.C); s.decal(f, circle(0, 0, 4.4), '#fff'); }
function scoop(s, angle = 0) {
  const A = [12, 37], turn = (pts) => spin(pts.map(([u, v, r]) => [u - A[0], v - A[1], r]), A, -angle);
  const boom = turn([[7.6, 36, 2], [15, 68, 5], [22, 73, 4], [46, 62, 3], [44, 56, 2.4], [23, 64, 4], [16.4, 37, 2], [12, 32.6, 3]]), stick = turn([[41, 64, 2], [47.6, 63, 2], [50, 31, 2], [45, 30, 2]]), cup = turn([[44, 34, 2], [52, 33, 3], [54, 20, 7], [44, 11.6, 4], [34, 13, 1], [35, 17, 1]]);
  front(s, [0, 2, 0], poly(boom), 5, 'main'); front(s, [0, 3.4, 0], poly(stick), 7.6, 'lite'); for (const y of [-5, 0, 5]) front(s, [0, y + 1.4, 0], poly(turn([[36, 12.4, .4], [29.6, 13.6, .8], [35.4, 17, .4]])), 2.4, 'white'); front(s, [0, 7, 0], poly(cup), 14, 'black');
}
function groove(s, angle = 0) { const f = top(-9, 0, 26); for (const r of [18.6, 14.8]) s.decal(f, [0, 180].map((a) => hoop(r, 1, a + angle - 26, a + angle + 26)), s.M.lite.L); }

const parcelDoor = swing([-18, 14, 0], (s) => { const f = left(-42, 14, 9); s.form(shift(f, .6), rrect(24, 32, 17, 21, 1), .6, 'white'); s.decal(shift(f, .6), bar(37, 40, 1.4, 5, .5), s.M.C); }, 'z');
const planDoor = swing([-23, 31, 0], (s) => s.form(left(-39, 31.8, 11), rrect(16, 0, 10, 7.4, .4), .8, 'main', { hatch: [] }), 'z');
// Loads on a belt: each goes on, fades before it reaches the end, and comes back at the start. at: where the middle of each one is drawn; half: half the way round.
// A load that comes back is behind the others, though it may be drawn after them, so the loads have to stand far enough apart never to overlap on screen.
const carried = (at, half, ms) => ({ loop: ms, draw: (_, t) => Object.fromEntries(Object.entries(at).map(([n, x]) => { const c = (x + half + 2 * half * t / ms) % (2 * half) - half; return [n, { ...along(c - x), opacity: n2(clamp((half - 9 - Math.abs(c)) / 9)) }]; })) });
export const MORE = {
  // ---- computing
  'data-center': { label: '数据中心', hover: again(blink('lamp0', 'lamp1', 'lamp2'), 500), draw(s) {
    const t = slab(s, 94, 52); sit(s, t, ...[-27, 0, 27].map((x, i) => [[x, 0, [22, 34]], () => [box(s, [x, 0, 9], [22, 34, 54], ['white', 'main', 'black'][i], { l: (f) => { for (let k = 0; k < 5; k++) { s.decal(f, bar(3, 5 + k * 9.6, 16, 6.4, 1), i === 1 ? s.M.main.R : s.M.C); } s.part(`lamp${i}`, () => s.decal(f, [0, 1, 2, 3, 4].flatMap((k) => [circle(6, 8.2 + k * 9.6, 1.1), bar(10, 7.6 + k * 9.6, 6.4, 1.2, .5)]), '#fff')); } })]]));
  } },
  'network-switch': { label: '交换机', hover: again(blink('lamp0', 'lamp1', 'lamp2'), 300), draw(s) {
    const t = slab(s, 96, 72); sit(s, t, [[0, -8, [80, 42]], () => [brick(s, [0, -8, 9], [74, 36, 3], 2, 'black'), box(s, [0, -8, 12], [80, 42, 17], 'main', { l: (f) => {
      s.decal(f, row(6, 10, (u) => bar(8 + u, 3.4, 7.4, 6, .8)), INK); for (const i of [0, 1, 2]) s.part(`lamp${i}`, () => s.decal(f, [0, 1].map((k) => circle(11.7 + i * 20 + k * 10, 12.6, 1.2)), '#fff')); s.decal(f, bar(69, 3.4, 7, 10, .8), s.M.lite.L);
    }, t: (f) => s.decal(f, row(7, 7, (u) => bar(18 + u, 11, 2.6, 20, 1.3)), s.M.main.R) })]]);
    for (const [i, c, m] of [[0, INK, 'white'], [2, s.M.C, 'white'], [4, INK, 'white']]) { const x = -28.3 + i * 10; strut(s, [[x, 20, 18.2], [x, 23, 17.4], [x, 26, 10.4], [x, 35.4, 10]], c, 2.8); brick(s, [x, 16.6, 15.6], [6.2, 7.6, 5.2], .8, m); }
  } },
  wafer: { label: '晶圆', hover: lift('die'), draw(s) {
    const t = round(s, 42), z = 20; sit(s, t, [[0, 0, 30], () => [rod(s, [0, 0, 9], 28, 7, 'black'), rod(s, [0, 0, 16], 36, 4, 'main')]]); const f = top(0, 0, z), pale = [], deep = []; s.decal(f, circle(0, 0, 33), s.M.lite.T);
    for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) { const u = i * 8, v = j * 8; if ([[u, v], [u + 8, v], [u, v + 8], [u + 8, v + 8]].every(([a, b]) => Math.hypot(a, b) < 32.6) && !(i === 0 && j === 0)) ((i * 3 + j * 5 + 40) % 7 < 2 ? deep : pale).push(rrect(u + .7, v + .7, 6.6, 6.6, .6)); }
    s.decal(f, pale, s.M.lite.L); s.decal(f, deep, s.M.C); s.decal(f, rrect(.7, .7, 6.6, 6.6, .6), INK); s.part('die', () => box(s, [4, 4, z + 9], [11, 11, 4], 'main', { t: (q) => s.decal(q, rrect(3, 3, 5, 5, .6), '#fff') }));
  } },
  'heat-sink': { label: '散热器', hover: lift('sink'), draw(s) {
    const t = slab(s, 80, 74, 20); sit(s, t, [[0, 0, [62, 56]], () => [brick(s, [0, 0, 9], [56, 50, 5], 2, 'black')]]); s.part('sink', () => { brick(s, [0, 0, 14], [62, 56, 7], 2, 'main'); for (let i = 0; i < 7; i++) { brick(s, [-27 + i * 9, 0, 21], [3.6, 52, 30], 1, i % 2 ? 'white' : 'main'); } });
  } },
  'power-supply': { label: '电源模块', redraw: { fan }, hover: turning('fan', 1700), draw(s) {
    const t = slab(s, 86, 72, 20); sit(s, t, [[0, 0, [68, 54]], () => box(s, [0, 0, 9], [68, 54, 40], 'main', { l: (f) => { s.recess(f, rrect(7, 9, 20, 22, 2), 2, 'main', INK, { shade: 'black' }); s.decal(shift(f, -2), [bar(12, 18, 2.4, 6), bar(19.6, 18, 2.4, 6), bar(15.8, 13, 2.4, 5)], '#fff'); s.decal(f, rrect(34, 12, 9, 16, 1.4), '#fff'); s.decal(f, rrect(34, 12, 9, 8, 1.4), s.M.lite.L); s.decal(f, [0, 1, 2].map((k) => bar(50, 11 + k * 7, 11, 3)), INK); } })]);
    s.recess(top(0, 0, 49), circle(0, 0, 21), 2, 'main', INK, { shade: 'black' }); s.part('fan', () => fan(s)); const f = top(0, 0, 49); s.decal(f, [circle(0, 0, 14.6), circle(0, 0, 13.4)], s.M.lite.T); s.decal(f, [45, 135, 225, 315].map((a) => ribbon(spin([[5, 0], [20, 0]], [0, 0], a), 1.2)), s.M.lite.T);
  } },
  blockchain: { label: '区块链', hover: again(blink('data0', 'data1', 'data2'), 400), draw(s) {
    const t = slab(s, 112, 50); const link = (x) => strut(s, [[x - 11, 0, 33], [x - 11, 0, 40], [x + 11, 0, 40], [x + 11, 0, 33]], INK, 3);
    sit(s, t, ...[-34, 0, 34].map((x, i) => [[x, 0, [24, 24]], () => { const all = box(s, [x, 0, 9], [24, 24, 24], i === 1 ? 'white' : 'main', { l: (f) => { s.part(`data${i}`, () => s.decal(f, [bar(4.4, 15.4, 15, 3), bar(4.4, 10, 11, 3), bar(4.4, 4.6, 7, 3)], i === 1 ? s.M.C : '#fff')); }, t: (f) => s.decal(f, rrect(2.4, 2.4, 19.2, 19.2, 1), i === 1 ? s.M.lite.T : s.M.lite.L) }); if (i) link(x - 17); return all; }]));
  } },
  kanban: { label: '看板', hover: lift('card'), draw(s) {
    const t = slab(s, 96, 38), y = 8; board(s, t, [-42, y, 84, 60, 7], 3, 'main', { draw: (f) => { s.decal(f, [6, 31, 56].map((u) => rrect(u, 5, 22, 42, 1.6)), s.M.white.L); s.decal(f, [6, 31, 56].map((u) => bar(u, 51, 12, 3.6, 1)), '#fff'); const card = (u, v, h, m) => s.form(shift(f, 2), rrect(u, v, 17, h, 1.6), 2, m); card(8.5, 33, 11, 'black'); card(8.5, 8, 9, 'lite'); card(33.5, 33, 11, 'lite'); card(58.5, 33, 11, 'main'); card(58.5, 20, 10, 'main'); s.part('card', () => card(33.5, 20, 10, 'main')); } });
  } },
  browser: { label: '浏览器', hover: { hold: [0], draw: ([h]) => ({ hero: by(-3 * h, 1.7 * h) }) }, draw(s) {
    const t = slab(s, 98, 38), y = 8; board(s, t, [-42, y, 84, 62, 7], 3, 'main', { draw: (f) => {
      s.decal(f, [7, 13, 19].map((u) => circle(u, 55, 2)), ['#fff'][0]); s.decal(f, rrect(27, 52, 50, 6, 1), s.M.main.R); s.decal(f, rrect(4, 4, 76, 44, 1.6), s.M.white.L); s.decal(f, [bar(48, 38, 26, 4), bar(48, 30, 20, 3), bar(48, 24, 23, 3)], s.M.lite.L); s.decal(f, rrect(48, 12, 15, 6, 1), s.M.C); s.decal(f, [bar(9, 8, 11, 3), bar(23, 8, 11, 3)], s.M.lite.L);
      s.part('hero', () => { const g = shift(f, 4); s.form(g, rrect(9, 20, 32, 22, 1.6), 3, 'black'); s.decal(g, poly([[12, 23], [21, 34], [26, 29], [30, 32], [38, 23]]), s.M.C); s.decal(g, circle(33.4, 37, 2.2), '#fff'); });
    } });
  } },
  'app-grid': { label: '应用宫格', hover: hop('a', 'b', 'c'), draw(s) {
    const t = slab(s, 84, 84, 20), M = ['white', 'main', 'lite', 'main', 'black', 'white', 'lite', 'white', 'main'], order = [0, 1, 3, 2, 4, 6, 5, 7, 8], name = { 0: 'a', 4: 'b', 8: 'c' };
    sit(s, t, [[0, 0, [66, 66]], () => order.map((k) => { const x = -24 + (k % 3) * 24, y = -24 + Math.floor(k / 3) * 24, h = k === 4 ? 16 : 9, key = () => { const all = brick(s, [x, y, 9], [19, 19, h], 5, M[k], { hatch: [] }), f = desk(x, y, 9 + h), c = M[k] === 'white' ? s.M.C : M[k] === 'lite' ? s.M.main.R : '#fff'; s.decal(f, [house(6), circle(0, 0, 4.6), bolt(7), star(6.4), tick(6), drop(6.4), circle(0, 0, 4.6), arrow(6.4), plusOf(5)][k], c); return all; }; let all; if (name[k]) s.part(name[k], () => { all = key(); }); else all = key(); return all; })]);
  } },
  'qr-code': { label: '二维码', hover: again({ play: 800, draw: (_, t) => ({ scan: along(5 * (t >= 800 ? 0 : Math.sin(t / 800 * Math.PI))) }) }, 300), draw(s) {
    const t = slab(s, 86, 86, 20); sit(s, t, [[0, 0, [70, 70]], () => [brick(s, [0, 0, 9], [70, 70, 9], 4, 'main')]]); const f = top(-29, -29, 18); s.decal(f, rrect(0, 0, 58, 58, 3), '#fff');
    const k = 58 / 15, eye = (i, j) => [rrect(i * k, j * k, k * 5, k * 5, 1), rrect((i + .9) * k, (j + .9) * k, k * 3.2, k * 3.2, .6), rrect((i + 1.7) * k, (j + 1.7) * k, k * 1.6, k * 1.6, .4)], dots = '7.1 7.3 8.2 7.5 6.6 8.6 1.7 3.7 5.7 2.8 7.8 9.7 10.8 12.7 13.7 11.9 13.9 9.9 6.9 8.10 10.11 12.11 9.12 13.12 7.12 11.13 8.13 13.13 10.9 12.10';
    s.decal(f, [eye(1, 1), eye(9, 1), eye(1, 9)].flat(), INK); s.decal(f, dots.split(' ').map((p) => p.split('.').map(Number)).map(([i, j]) => rrect(i * k, j * k, k * .94, k * .94, .3)), s.M.C); s.part('scan', () => s.form(top(-26, -33, 22), rrect(0, 0, 3.4, 66, 1), 2, 'lite'));
  } },
  'barcode-scanner': { label: '扫码枪', hover: again(blink('beam'), 400), draw(s) {
    const t = slab(s, 104, 54); s.decal(top(14, -15, 9), rrect(0, 0, 32, 30, 1.6), s.M.lite.T); s.decal(top(14, -15, 9), [[4, 2], [8, 4], [14, 1.6], [18, 3], [23, 1.6]].map(([v, h]) => bar(4, v, 24, h, .2)), INK);
    sit(s, t, [[-28, 0, [30, 24]], () => [brick(s, [-28, 0, 9], [32, 26, 4], 3, 'black'), front(s, [0, 6, 0], poly([[-36, 13, 3], [-22, 13, 3], [-14, 46, 2], [-30, 46, 2]]), 12, 'black'), front(s, [0, 9, 0], poly([[-40, 48, 5], [-36, 64, 6], [4, 64, 4], [10, 58, 3], [2, 42, 3], [-34, 42, 4]]), 18, 'main')]]);
    s.decal(slant([2, 42], [10, 58], 9), rrect(3, 3, 12, 12, 1), INK); s.part('beam', () => s.raw(`<g opacity=".8">${s.group(() => s.decal(slant([6, 50], [30, 9]), poly([[-5, 0], [5, 0], [12, 47.5], [-12, 47.5]]), s.M.lite.L))}</g>`)); s.decal(left(0, 9, 0), rrect(-28, 50, 18, 6, 1.6), '#fff');
  } },
  blueprint: { label: '工程图纸', hover: nudge('rule', 3, 1.7), draw(s) {
    const t = slab(s, 104, 84, 20); sit(s, t, [[0, 2, [84, 58]], () => box(s, [0, 2, 9], [84, 58, 2], 'main', { k: 1 })], [[0, -28, [84, 10]], () => [rolled(s, [-42, -28, 16], [[7, 0], [7, 84]], 'main')]]);
    const e = right(42, -28, 16); s.decal(e, [circle(0, 0, 5.6), circle(0, 0, 4.2), circle(0, 0, 2.6)], '#fff'); const f = top(-42, -27, 11); for (const u of [14, 28, 42, 56, 70]) s.decal(f, bar(u, 10, .5, 44, 0), s.M.lite.R); for (const v of [20, 32, 44]) s.decal(f, bar(4, v, 76, .5, 0), s.M.lite.R);
    s.decal(f, [rrect(12, 14, 48, 34, 0), rrect(14, 16, 24, 30, 0), rrect(40, 16, 18, 14, 0), rrect(40, 32, 18, 14, 0)], '#fff'); s.decal(f, rrect(24, 46, 9, 2, 0), s.M.C); s.part('rule', () => { s.form(top(24, -14, 14), rrect(0, 0, 9, 40, 1), 2, 'black'); s.decal(top(24, -14, 14), row(8, 4.6, (v, i) => bar(0, 2.6 + v, i % 2 ? 3 : 4.6, .9, 0)), '#fff'); });
  } },
  // ---- energy and industry
  'power-strip': { label: '插线板', hover: blink('lamp'), draw(s) {
    const t = slab(s, 116, 58); sit(s, t, [[-8, -6, [84, 30]], () => [brick(s, [-8, -6, 9], [84, 30, 13], 5, 'white')]]); brick(s, [37, -6, 12], [7, 5, 5], 1.6, 'black'); strut(s, [[41, -6, 14.4], [46, -6, 13], [49, -5, 10.6], [49, 8, 10.6]], INK, 3); brick(s, [49, 13, 9], [9, 10, 7], 2.4, 'black'); for (const d of [-2, 2]) s.form(left(49 + d, 22.6, 12.4), circle(0, 0, 1.2), 4.6, 'white');
    for (const x of [-20, 2, 24]) { s.recess(top(x, -6, 22), circle(0, 0, 9.4), 3, 'white', s.M.C, { shade: 'main' }); s.decal(top(x, -6, 19), [circle(0, -3.6, 1.5), circle(0, 3.6, 1.5)], INK); } s.form(top(-40, -6, 25), rrect(-5, -8, 10, 16, 2), 3, 'main'); s.part('lamp', () => s.decal(top(-40, -6, 25), bar(-1, -4, 2, 8, 1), '#fff'));
  } },
  generator: { label: '发电机', hover: { loop: 160, draw: (_, t) => { const k = Math.sin(t / 160 * Math.PI * 2); return { engine: by(.45 * k, .3 * k) }; } }, draw(s) {
    const t = slab(s, 92, 66, 20), x = 34, y = 22, z = 52, P = (a, b, c) => [a * x, b * y, c]; for (const p of [[P(-1, -1, 11), P(-1, -1, z), P(1, -1, z), P(1, -1, 11)], [P(-1, -1, z), P(-1, 1, z)]]) strut(s, p, s.M.C, 3);
    s.part('engine', () => sit(s, t, [[0, 0, [58, 34]], () => [brick(s, [0, 0, 9], [60, 36, 5], 2, 'black'), box(s, [-13, 0, 14], [30, 32, 24], 'white', { l: (f) => { s.decal(f, rrect(4, 4, 22, 16, 1.4), INK); s.decal(f, [circle(10, 12, 3.4), circle(20, 12, 3.4)], '#fff'); } }), rolled(s, [2, 0, 26], [[11, 0], [11, 22, 3], [8, 25]], 'black'), box(s, [0, 0, 39], [50, 28, 11], 'main', { k: 4, t: (f) => s.decal(f, circle(12, 14, 4), '#fff') })]]));
    s.decal(right(27, 0, 26), [circle(0, 0, 5.6), circle(0, 0, 3.6)], s.M.C); for (const p of [[P(1, -1, 11), P(1, -1, z), P(1, 1, z), P(1, 1, 11), P(1, -1, 11)], [P(-1, 1, 11), P(-1, 1, z), P(1, 1, z)], [P(-1, 1, 11), P(1, 1, 11)]]) strut(s, p, s.M.C, 3);
  } },
  'transmission-tower': { label: '输电塔', hover: again(blink('load0', 'load1'), 400), draw(s) {
    const t = round(s, 34); sit(s, t, [[0, 0, 15], () => brick(s, [0, 0, 9], [30, 30, 4], 2, 'main')]); const P = (u, v, q) => { const a = 12 * (1 - q * .86); return [u * a, v * a, 13 + 76 * q]; }, steps = [0, .24, .45, .62, .78, 1], C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const i of [0, 3, 1, 2]) { const a = C4[i], b = C4[(i + 1) % 4]; if (i === 1 || i === 2) steps.slice(1).forEach((q, n) => { const p = steps[n]; strut(s, [P(...a, p), P(...b, q)], INK, 1.3); strut(s, [P(...b, p), P(...a, q)], INK, 1.3); strut(s, [P(...a, q), P(...b, q)], INK, 1.3); }); strut(s, [P(...a, 0), P(...a, 1)], INK, 2.6); }
    [[.62, 30], [.84, 22]].forEach(([q, w], i) => { const z = 13 + 76 * q; for (const d of [-1, 1]) { strut(s, [[d * 4, 0, z + 7], [d * w, 0, z], [d * 4, 0, z - 2]], INK, 2.2); } for (const d of [-1, 1]) strut(s, [[d * w, 0, z], [d * w, 0, z - 6]], s.M.C, 3); lit(s, `load${i}`, (m) => { for (const d of [-1, 1]) ball(s, [d * w, 0, z - 10], 2.4, m); }, 'main'); });
  } },
  'energy-storage': { label: '储能柜', hover: again(blink('cell0', 'cell1', 'cell2', 'cell3'), 400), draw(s) {
    const t = slab(s, 106, 52); sit(s, t, [[0, 0, [88, 34]], () => [brick(s, [0, 0, 9], [84, 30, 4], 2, 'black'), box(s, [0, 0, 13], [88, 34, 44], 'white', { l: (f) => { s.form(shift(f, 1.6), rrect(5, 5, 24, 34, 2), 1.6, 'main'); s.decal(shift(f, 1.6), bolt(10).map((g) => ({ ...g, p: g.p.map(([u, v]) => [u + 17, v + 22]) })), '#fff'); s.decal(f, rrect(34, 9, 48, 26, 2), INK); for (let i = 0; i < 4; i++) s.part(`cell${i}`, () => s.decal(f, rrect(38 + i * 10.4, 13, 8, 18, 1), i < 3 ? s.M.C : '#fff')); }, r: (f) => s.decal(f, row(5, 6, (v) => bar(6, 9 + v, 22, 2.6, 1)), s.M.lite.R) })]]);
  } },
  'oil-drum': { label: '油桶', hover: rock('drum', 3, 0, -12), draw(s) {
    const t = round(s, 36), B = [[24, 0], [24, 54]], q = top(0, 0, 9); s.part('drum', () => { sit(s, t, [[0, 0, 24], () => lathe(s, [0, 0, 9], [[25, 0], [25, 3], [24, 3.4], [24, 16], [25.4, 17.4], [25.4, 19], [24, 20.4], [24, 33], [25.4, 34.4], [25.4, 36], [24, 37.4], [24, 50], [25, 50.6], [25, 54]], 'main')]); girdle(s, q, B, 21, 32.6, '#fff'); wrap(s, [0, 0, 35.8], 24, drop(6.6), s.M.C, { low: true }); s.recess(top(0, 0, 63), circle(0, 0, 22.4), 2, 'main', s.M.main.R, { shade: 'main' }); rod(s, [-9, 9, 61], 4, 3, 'white'); rod(s, [12, -6, 61], 2.6, 2, 'black'); });
  } },
  'gas-cylinder': { label: '气瓶', hover: { play: 760, draw: (_, t) => ({ valve: onFloor(t >= 760 ? 0 : 90 * smooth(t / 760), 0, -85.4) }) }, draw(s) {
    const t = round(s, 31), B = [[16, 0], [18, 3, 3], [18, 44, 16], [6, 58, 4], [5, 60]]; sit(s, t, [[0, 0, 18], () => [rod(s, [0, 0, 9], 18, 4, 'black'), lathe(s, [0, 0, 13], B, 'main')]]); girdle(s, top(0, 0, 13), B, 34, 39, '#fff'); wrap(s, [0, 0, 32], 18, flame(10), '#fff', { low: true }); rod(s, [0, 0, 72], 4.4, 6, 'white'); rod(s, [0, 0, 79], 2, 4, 'black'); rod(s, [0, 0, 82], 9, 3.4, 'black'); s.part('valve', () => s.decal(top(0, 0, 85.4), [0, 90, 180, 270].map((a) => annular(7, 3.4, a + 14, a + 76)), '#fff')); s.form(left(0, 9, 75), circle(0, 0, 2.6), 6, 'white');
  } },
  conveyor: { label: '传送带', hover: carried({ far: -24, near: 18 }, 42, 4800), draw(s) {
    const t = slab(s, 112, 50); sit(s, t, ...[-30, 30].map((x) => [[x, 0, [8, 30]], () => brick(s, [x, 0, 9], [7, 28, 16], 1, 'main'), undefined, LOW])); front(s, [-48, 17, 23], rrect(0, 0, 96, 15, 7.5), 32, 'black'); s.decal(left(-48, 17, 23), row(5, 20, (u) => circle(8 + u, 7.5, 5.4)), s.M.lite.L); s.decal(left(-48, 17, 23), row(5, 20, (u) => circle(8 + u, 7.5, 1.6)), INK);
    const parcel = (x, w, h, m) => box(s, [x, 0, 38], [w, 20, h], m, { t: (f) => s.decal(f, rrect(w / 2 - 2.4, 0, 4.8, 20, 0), m === 'main' ? '#fff' : s.M.C), l: (f) => s.decal(f, rrect(w / 2 - 2.4, h - 6, 4.8, 6, 0), m === 'main' ? '#fff' : s.M.C) });
    s.part('far', () => parcel(-24, 24, 20, 'main')); s.part('near', () => parcel(18, 20, 14, 'white'));
  } },
  pallet: { label: '托盘', hover: lift('load'), draw(s) {
    const t = slab(s, 88, 80, 20); sit(s, t, [[0, 0, [70, 62]], () => [[-28, 0, 28].map((y) => brick(s, [0, y, 9], [70, 5, 7], 1, 'main', { hatch: [] })), row(5, 15, (u) => brick(s, [-30 + u, 0, 16], [11, 64, 3.4], 1, 'lite', { hatch: [] }))]]);
    s.part('load', () => { box(s, [-3, -3, 19.4], [44, 40, 26], 'main', { t: (f) => s.decal(f, rrect(18, 0, 7, 40, 0), INK), l: (f) => { s.decal(f, rrect(18, 0, 7, 26, 0), INK); s.decal(f, rrect(30, 4, 10, 7, 1), '#fff'); } }); });
  } },
  crane: { label: '塔吊', hover: { hold: [0], draw: ([h]) => ({ load: along(-5 * h) }) }, draw(s) {
    const t = slab(s, 108, 48), x = -18; sit(s, t, [[x, 0, [26, 26]], () => brick(s, [x, 0, 9], [26, 26, 6], 2, 'black')]); mast(s, [x, 0, 15], 5, 56, 6, s.M.C, 2.4);
    brick(s, [-41, 0, 62], [12, 12, 13], 2, 'black'); brick(s, [x, 0, 71], [13, 13, 4], 1, 'black'); brick(s, [-36, 0, 75], [30, 5, 4], 1, 'main'); brick(s, [x + 1, 0, 75], [10, 10, 10], 2, 'white'); s.decal(left(x - 4, 5, 75), rrect(2, 3, 8, 5, .6), INK);
    s.part('load', () => { brick(s, [40, 0, 72], [8, 7, 3], 1, 'black'); strut(s, [[40, 0, 71], [40, 0, 48]], INK, 1.4); strut(s, [[33, 0, 39], [40, 0, 48], [47, 0, 39]], INK, 1.2); brick(s, [40, 0, 28], [18, 18, 11], 1, 'white'); }); brick(s, [22.5, 0, 75], [69, 5, 4], 1, 'main'); strut(s, [[-44, 0, 79], [x, 0, 90], [28, 0, 79]], INK, 1.4); strut(s, [[x, 0, 85], [x, 0, 90]], INK, 1.4);
  } },
  excavator: { label: '挖掘机', redraw: { arm: scoop }, hover: { hold: [0], draw: ([h]) => ({ arm: { angle: n2(9 * h) } }) }, draw(s) {
    const t = slab(s, 112, 60, 20), track = (y) => { front(s, [-44, y, 9], rrect(0, 0, 60, 15, 7.5), 11, 'black'); s.decal(left(-44, y, 9), row(4, 13.6, (u) => circle(9.6 + u, 7.5, 3.4)), s.M.lite.L); }, lug = (y) => front(s, [0, y, 29], poly([[5, 0, .6], [8, 11, 3.4], [16, 11, 3.4], [19, 0, .6]]), 2.4, 'black');
    sit(s, t, [[-14, 0, [58, 42]], () => [track(-11), brick(s, [-14, 0, 18], [24, 20, 6], 2, 'black'), track(22), brick(s, [-11, 0, 24], [62, 36, 5], 2, 'white'), brick(s, [-31, 0, 29], [20, 34, 18], 3, 'main')]]); lug(-5); s.part('arm', () => scoop(s)); lug(6.4); s.form(left(12, 7.6, 37), circle(0, 0, 2.2), 1.2, 'white');
    front(s, [-20, 18, 29], poly([[0, 0, 2], [0, 32, 3], [15, 32, 3], [21, 14, 2], [21, 0, 2]]), 14, 'white'); s.decal(left(-20, 18, 29), poly([[3, 12, 1], [3, 28, 1.4], [12.8, 28, 1.4], [17.6, 13, 1]]), INK); s.decal(right(1, 18, 29), rrect(2.4, 4, 9, 8, 1.2), INK); s.decal(left(-41, 17, 29), row(3, 5, (v) => bar(3, 4 + v, 14, 2, 1)), '#fff');
  } },
  crate: { label: '木箱', hover: lift('lid'), draw(s) {
    const t = slab(s, 74, 74, 20), a = 50, h = 37; sit(s, t, [[0, 0, [a, a]], () => [[-17, 17].map((y) => brick(s, [0, y, 9], [a, 8, 5], 1, 'black')), brick(s, [0, 0, 14], [a, a, h], 1, 'lite')]]);
    for (const [f, l] of [[left(-a / 2, a / 2, 14), 1], [right(a / 2, a / 2, 14), 0]]) { s.decal(f, [14, 28].map((v) => bar(0, v - .4, a, .8, 0)), s.M.main.R); const g = shift(f, 2.4); s.form(g, poly([[7, 6], [12, 6], [a - 7, h - 11], [a - 7, h - 6], [a - 12, h - 6], [7, 11]].map(([u, v]) => l ? [u, h - v] : [u, v])), 2.4, 'main'); s.form(g, rrect(l ? 0 : -2.4, 0, a + 2.4, h, 0), 2.4, 'main', { open: true, holes: [rrect(7, 6, a - 14, h - 12, 0)] }); }
    s.part('lid', () => { brick(s, [0, 0, 14 + h], [a + 7, a + 7, 4], 1, 'main'); s.decal(top(-a / 2 - 3.5, -a / 2 - 3.5, 18 + h), [19, 38].map((v) => bar(0, v - .4, a + 7, .8, 0)), s.M.main.R); });
  } },
  shelf: { label: '货架', hover: tap('item1', -3, 1.73), draw(s) {
    const t = slab(s, 92, 46), post = (x, y) => brick(s, [x, y, 9], [4, 4, 66], .6, 'black'), at = (x, z, w, h, m, n) => { const go = () => brick(s, [x, 0, z], [w, 18, h], 1.6, m); n ? s.part(n, go) : go(); };
    post(-36, -13); post(36, -13); [14, 35, 56].forEach((z, i) => { brick(s, [0, 0, z], [72, 26, 3], .6, 'main'); [() => { at(-20, z + 3, 20, 13, 'white'); at(8, z + 3, 24, 11, 'black'); }, () => { at(-22, z + 3, 16, 10, 'lite'); at(0, z + 3, 18, 14, 'main', 'item1'); at(23, z + 3, 14, 9, 'white'); }, () => { at(-14, z + 3, 26, 13, 'white'); at(18, z + 3, 18, 10, 'lite'); }][i](); }); post(-36, 13); post(36, 13);
  } },
  'water-tank': { label: '水塔', hover: { hold: [0], draw: ([h]) => ({ level: up(3.6 * h) }) }, draw(s) {
    const t = round(s, 35), B = [[6, 0], [21, 7, 6], [21, 34]]; const L = (x, y) => strut(s, [[x * 17, y * 17, 9], [x * 12, y * 12, 47]], INK, 3); L(-1, -1); L(1, -1); L(-1, 1); sit(s, t, [[0, 0, 4], () => rod(s, [0, 0, 9], 4, 32, 'white'), undefined, LOW]); strut(s, [[-14.6, 14.6, 27], [14.6, 14.6, 27], [14.6, -14.6, 27]], INK, 1.8); L(1, 1);
    lathe(s, [0, 0, 40], B, 'main'); girdle(s, top(0, 0, 40), B, 25, 29, '#fff'); rod(s, [0, 0, 74], 23, 2.6, 'black'); lathe(s, [0, 0, 76.6], [[22, 0], [0, 25]], 'white'); ball(s, [0, 0, 100], 2.2, 'main'); wrap(s, [0, 0, 55], 21, rrect(-3, -7, 6, 14, 3), '#fff', { low: true }); s.part('level', () => wrap(s, [0, 0, 55], 21, rrect(-1.2, -5.4, 2.4, 7, 1.2), INK, { low: true }));
  } },
  // ---- around town
  'fire-extinguisher': { label: '灭火器', hover: tap('grip', 0, 1.6), draw(s) {
    const t = round(s, 32), B = [[16, 0], [17, 3, 3], [17, 42, 12], [5, 53, 3], [4, 55]]; sit(s, t, [[0, 0, 17], () => [rod(s, [0, 0, 9], 17.4, 4, 'black'), lathe(s, [0, 0, 13], B, 'main')]]); girdle(s, top(0, 0, 13), B, 14, 32, '#fff'); wrap(s, [0, 0, 36], 17, flame(8), s.M.C, { low: true }); rod(s, [0, 0, 67], 4, 5, 'white');
    scribe(s, left(0, 0, 73), 'M-3 0C-20 -6 -33 12 -31 36', INK, 3); s.see([-29, -58]); front(s, [-27.5, 5.5, 28], poly([[-3, 0], [3, 0], [1.6, 13], [-1.6, 13]]), 4, 'black'); front(s, [0, 2.4, 71], poly([[-4, 0, 1], [-4, 5, 1], [18, 8, 1], [18, 5, 1], [4, 0, 1]]), 5, 'black'); s.part('grip', () => front(s, [0, 2.4, 75.8], poly([[-4, 0, 1], [-4, 3.4, 1], [18, 9, 1], [19, 6, 1]]), 5, 'main'));
  } },
  'fire-hydrant': { label: '消防栓', hover: { play: 760, draw: (_, t) => ({ nut: inWall(t >= 760 ? 0 : 90 * smooth(t / 760), -19.92, -28.5) }) }, draw(s) {
    const t = round(s, 34), q = (pl, turns) => { s.form(shift(pl, 5), circle(0, 0, 9), 8, 'black'); s.form(shift(pl, 9), circle(0, 0, 6.6), 4, 'white'); const nut = () => s.decal(shift(pl, 9), rrect(-2.8, -2.8, 5.6, 5.6, .6), s.M.C); turns ? s.part('nut', nut) : nut(); };
    s.form(left(0, -15, 45), circle(0, 0, 8), 6, 'black'); sit(s, t, [[0, 0, 20], () => [rod(s, [0, 0, 9], 21, 5, 'black'), lathe(s, [0, 0, 14], [[15, 0], [14, 40], [18, 41], [18, 46]], 'main')]]); girdle(s, top(0, 0, 14), 14.9, 5, 8, '#fff'); q(left(0, 14, 40), true); q(right(14, 0, 40)); lathe(s, [0, 0, 60], [[16, 0], [15, 10, 10], [5, 16, 3], [4, 17]], 'white'); rod(s, [0, 0, 76], 4, 5, 'black');
  } },
  'parcel-locker': { label: '快递柜', redraw: { door: parcelDoor }, hover: turnTo('door', 30), draw(s) {
    const f = cabinet(s, [84, 28, 58], 3), cell = (u, v, w, h, c) => { s.decal(f, rrect(u, v, w, h, 1), c); s.decal(f, bar(u + w - 4, v + h / 2 - 2, 1.4, 4, .5), c === INK ? '#fff' : s.M.C); };
    for (const u of [5, 62]) { cell(u, 5, 17, 14, '#fff'); cell(u, 21, 17, 9, s.M.lite.T); cell(u, 32, 17, 9, '#fff'); cell(u, 43, 17, 10, s.M.lite.T); } cell(24, 5, 17, 14, s.M.lite.T); cell(24, 21, 17, 9, '#fff'); s.decal(f, rrect(43, 5, 17, 48, 1), INK); s.decal(f, rrect(45.4, 33, 12.2, 16, 1), s.M.C); s.decal(f, [bar(48, 28, 7, 1.6), bar(48, 24, 7, 1.6)], '#fff'); s.recess(f, rrect(24, 32, 17, 21, 1), 3, 'main', INK, { shade: 'black' }); s.part('door', () => parcelDoor(s));
  } },
  'vending-machine': { label: '自动售货机', hover: blink('row0', 'row1', 'row2'), draw(s) {
    const f = cabinet(s, [48, 38, 72], 3); const g = shift(f, -3); inside(s, s.recess(f, rrect(4, 20, 28, 47, 1.4), 3, 'main', INK, { shade: 'black' }), () => [0, 1, 2].forEach((k) => { s.decal(g, bar(5, 23.4 + k * 14.6, 25.4, 1.4, 0), s.M.lite.R); s.part(`row${k}`, () => [0, 1, 2].forEach((i) => s.decal(g, rrect(7 + i * 8, 24.8 + k * 14.6, 5.6, 9, 1.2), ['#fff', s.M.C, s.M.lite.L][(i + k) % 3]))); }));
    s.recess(f, rrect(5, 6, 26, 8, 1.4), 3, 'main', INK, { shade: 'black' }); s.decal(f, rrect(36, 48, 8, 12, 1), '#fff'); s.decal(f, row(3, 4, (v) => [0, 1].map((i) => circle(38.2 + i * 3.8, 34 + v, 1.2))).flat(), '#fff'); s.decal(f, bar(37, 27, 6, 1.8, .6), INK);
  } },
  atm: { label: '取款机', hover: nudge('note', -4, 2.3), draw(s) {
    const t = slab(s, 64, 70, 20); sit(s, t, [[0, 0, [46, 50]], () => aside(s, [23, 0, 9], poly([[-25, 0, 2], [-25, 30, 2], [-8, 36, 2], [-4, 62, 2], [-8, 72, 2], [25, 72, 2], [25, 0, 2]]), 46, 'main')]);
    const scr = { ...left(-23, 7.6, 46), v: [0, -4 / 26.3, 26 / 26.3], n: [0, 26 / 26.3, 4 / 26.3] }, pad = { ...top(-23, 25, 39), v: [0, -17 / 18, 6 / 18], n: [0, 6 / 18, 17 / 18] }; s.decal(scr, rrect(5, 2, 36, 21, 1.4), INK); s.decal(scr, rrect(8, 5, 18, 15, 1), s.M.C); s.decal(scr, [bar(29, 16, 9, 2), bar(29, 11, 9, 2), bar(29, 6, 9, 2)], '#fff');
    s.decal(pad, rrect(6, 3, 17, 12, 1), '#fff'); s.decal(pad, row(3, 4.6, (u) => [0, 1, 2].map((k) => bar(8.4 + u, 4.6 + k * 3.2, 3, 1.8, .4))).flat(), s.M.C); s.decal(pad, bar(28, 8, 12, 2, .6), INK); const f = left(-23, 25, 9); s.recess(f, rrect(8, 15, 30, 5, 1), 2, 'main', INK, { shade: 'black' }); s.part('note', () => { s.form(top(-12, 25, 26), rrect(0, 0, 24, 11, .6), 1, 'white'); s.decal(top(-12, 25, 26), [circle(12, 5.5, 2.6)], s.M.C); }); s.see([0, -76]);
  } },
  kiosk: { label: '自助终端', hover: { hold: [0, 80], draw: (h) => ({ tile0: up(1.1 * h[0]), tile1: up(1.1 * h[1]) }) }, draw(s) {
    const t = slab(s, 62, 52, 20); sit(s, t, [[0, 2, [34, 24]], () => [brick(s, [0, 2, 9], [36, 26, 4], 2, 'black'), box(s, [0, 2, 13], [30, 12, 20], 'white')]]); front(s, [-22, 9, 31], rrect(0, 0, 44, 60, 3), 9, 'main'); const f = left(-22, 9, 31), h = s.recess(f, rrect(4, 9, 36, 47, 1.4), 1.6, 'main', s.M.white.L, { shade: 'white' }), g = shift(f, -1.6); inside(s, h, () => { s.decal(g, rrect(3, 44, 38, 13, 0), INK); s.decal(g, bar(8, 48, 17, 3, 1), '#fff'); });
    const tile = (u, v, c) => s.decal(g, rrect(u, v, 14, 13, 1), c); tile(7, 13, s.M.lite.L); s.part('tile0', () => tile(7, 28, s.M.C)); tile(23.4, 28, s.M.lite.L); s.part('tile1', () => tile(23.4, 13, s.M.C)); s.decal(f, bar(15, 3.4, 14, 2, .8), '#fff');
  } },
  turnstile: { label: '闸机', hover: blink('lamp'), draw(s) {
    const t = slab(s, 92, 74, 20), gate = (x, n) => [[x, 0, [14, 56]], () => { const all = [box(s, [x, 0, 9], [14, 56, 36], 'white', { l: (f) => s.part('lamp', () => s.decal(f, arrow(4.4).map((g) => ({ ...g, p: g.p.map(([u, v]) => [u + 7, v + 24]) })), s.M.C)) }), brick(s, [x, 0, 45], [16, 58, 4], 2, 'main')]; s.decal(top(x, 18, 49), rrect(-4, -6, 8, 12, 1), INK); return all; }];
    sit(s, t, gate(-32)); const leafOf = (x, m) => front(s, [x, 13, 15], poly([[0, 0, 2], [0, 28, 2], [20, 28, 2], [20, 0, 2]]), 3, m); leafOf(-25, 'main'); leafOf(-4, 'main'); sit(s, t, gate(23));
  } },
  elevator: { label: '电梯', hover: { hold: [0], draw: ([h]) => ({ doorL: along(-5 * h), doorR: along(5 * h) }) }, draw(s) {
    const f = cabinet(s, [58, 32, 74], 3, 'main'), h = s.recess(f, rrect(10, 0, 38, 56, 1), 3, 'main', s.M.white.L, { shade: 'white' }), g = shift(f, -3); inside(s, h, () => { const k = shift(f, -2); s.decal(k, [circle(29, 30, 5), rrect(22, 0, 14, 23, 4)], s.M.C); const door = (u) => { s.form(k, rrect(u, -2, 19, 60, 0), 1, 'lite'); s.decal(k, rrect(u + 4, 8, 11, 40, 1), s.M.lite.T); }; s.part('doorL', () => door(10)); s.part('doorR', () => door(29)); });
    s.decal(f, rrect(19, 60, 20, 8, 1), INK); s.decal(f, [poly([[23, 62.4], [29, 62.4], [26, 66]]), poly([[30, 65.6], [36, 65.6], [33, 62]])], '#fff'); s.decal(f, [circle(53, 30, 1.7), circle(53, 25, 1.7)], '#fff');
  } },
  stairs: { label: '楼梯', hover: blink('step4', 'step3', 'step2', 'step1', 'step0'), draw(s) {
    const t = slab(s, 90, 58, 20), P = (i) => [-28 + i * 14, 9 + (5 - i) * 10]; s.see([-8, -92]);
    sit(s, t, [[0, 0, [70, 42]], () => row(5, 1, (_, i) => { const [x, z] = P(i); const all = brick(s, [x, 0, 9], [14, 42, z - 12], .6, 'main'); brick(s, [x + .8, 0, z - 3], [15.6, 42, 3], .6, 'lite'); s.part(`step${i}`, () => { const { T, L, R } = s.M.white; s.decal(top(x + .8, 0, z), rrect(-7.8, -21, 15.6, 42, .6), T); s.decal(left(x + .8, 21, z - 3), rrect(-7.8, 0, 15.6, 3, .4), L); s.decal(right(x + 8.6, 0, z - 3), rrect(-21, 0, 42, 3, .4), R); }); return [all]; })]);
    for (let i = 0; i < 5; i += 2) { const [x, z] = P(i); strut(s, [[x, -19, z], [x, -19, z + 24]], INK, 2); } strut(s, [[-28, -19, P(0)[1] + 24], [28, -19, P(4)[1] + 24]], INK, 3);
  } },
  'bus-stop': { label: '公交站', hover: blink('sign'), draw(s) {
    const t = slab(s, 102, 50), x = 34; sit(s, t, [[0, -12, [72, 6]], () => [brick(s, [-x, -13, 9], [4, 4, 52], .6, 'black'), front(s, [-32, -12, 20], rrect(0, 0, 64, 36, 1), 2, 'lite'), brick(s, [x, -13, 9], [4, 4, 52], .6, 'black')], undefined, LOW], [[-4, 1, [44, 10]], () => [brick(s, [-18, 1, 9], [3, 9, 9], .6, 'black'), brick(s, [10, 1, 9], [3, 9, 9], .6, 'black'), brick(s, [-4, 1, 18], [44, 12, 3], 1, 'white')], undefined, LOW]);
    const f = left(-32, -12, 20); s.decal(f, rrect(5, 8, 15, 24, 1), '#fff'); s.decal(f, [bar(7.4, 26, 10, 2.6), bar(7.4, 21, 7, 2)], s.M.C); brick(s, [0, -2, 61], [76, 30, 4], 1, 'main'); rod(s, [43, 18, 9], 1.6, 32, 'black'); front(s, [43, 20, 38], rrect(-8, 0, 16, 16, 3), 3, 'main'); s.part('sign', () => { s.decal(left(43, 20, 38), [rrect(-5, 4, 10, 8.6, 1.4), rrect(-3.6, 7.6, 7.2, 3.4, .5)], '#fff'); s.decal(left(43, 20, 38), [circle(-3, 3.4, 1.2), circle(3, 3.4, 1.2)], '#fff'); });
  } },
  'phone-booth': { label: '电话亭', hover: blink('pane0', 'pane1', 'pane2'), draw(s) {
    const t = slab(s, 60, 60, 20), a = 38; sit(s, t, [[0, 0, [a, a]], () => [brick(s, [0, 0, 9], [a + 2, a + 2, 4], 1, 'black'), brick(s, [0, 0, 13], [a, a, 62], 1, 'main')]]); const L = left(-a / 2, a / 2, 13), R = right(a / 2, a / 2, 13);
    for (let k = 0; k < 3; k++) s.part(`pane${k}`, () => { s.decal(L, [rrect(5, 8 + k * 14, 13, 12, .6), rrect(20, 8 + k * 14, 13, 12, .6)], '#fff'); s.decal(R, [rrect(5, 8 + k * 14, 13, 12, .6), rrect(20, 8 + k * 14, 13, 12, .6)], s.M.lite.L); }); for (const f of [L, R]) s.decal(f, rrect(4, 52.4, 30, 6, .8), f === L ? INK : s.M.main.R); s.decal(L, bar(11, 54.6, 16, 1.6, .4), '#fff'); brick(s, [0, 0, 75], [a + 3, a + 3, 3], 1, 'black'); brick(s, [0, 0, 78], [a - 4, a - 4, 4], 2, 'main');
  } },
  greenhouse: { label: '温室', hover: { play: 780, draw: (_, t) => Object.fromEntries([-22, 0, 22].map((x, i) => [`bed${i}`, { transform: `rotate(${n2(t >= 780 ? 0 : 6 * Math.sin(t / 780 * Math.PI * 4) * (1 - t / 780))} ${n2((x - 14) * .866)} ${n2((x + 14) / 2 - 19)})` }])) }, draw(s) {
    const t = slab(s, 94, 70, 20), edge = poly([[-27, 0], [-27, 30], [0, 48], [27, 30], [27, 0]]), sprig = (x, y, h) => { strut(s, [[x, y, 19], [x, y, 19 + h]], s.M.C, 2); ball(s, [x, y, 17 + h], 5.4, 'main'); };
    sit(s, t, [[0, 0, [78, 54]], () => brick(s, [0, 0, 9], [78, 54, 3], 1, 'black')]); s.acrylic(() => { [-14, 14].forEach((y, j) => { brick(s, [0, y, 12], [66, 14, 7], 1, 'white', { hatch: [] }); (j ? [-22, 0, 22] : [-11, 11]).forEach((x, i) => { const go = () => sprig(x, y, 7 + ((i + j) % 2) * 6); j ? s.part(`bed${i}`, go) : go(); }); }); }, right(39, 0, 12), edge, 78, { clear: .7 });
    for (const x of [-39, 0, 39]) { strut(s, [[x, 27, 12], [x, 27, 42], [x, 0, 60]], s.M.C, 1.4); } strut(s, [[-39, 0, 60], [39, 0, 60]], s.M.C, 2); strut(s, [[-39, 27, 42], [39, 27, 42]], s.M.C, 1.4); strut(s, [[39, 0, 60], [39, -27, 42], [39, -27, 12]], s.M.C, 1.4); s.decal(right(39, 0, 12), [rrect(-8, 0, 16, 26, .6), rrect(-6.4, 1.6, 12.8, 22.8, .4)], s.M.C);
  } },
  // ---- lab, body and leisure
  microscope: { label: '显微镜', hover: tap('tube', 0, 3), draw(s) {
    const t = slab(s, 78, 56, 20); sit(s, t, [[0, 0, [58, 36]], () => [brick(s, [0, 0, 9], [58, 36, 7], 4, 'white'), front(s, [0, 6, 16], poly([[-26, 0, 2], [-26, 40, 14], [-8, 60, 6], [10, 60, 2], [10, 47, 2], [-4, 47, 4], [-13, 36, 8], [-13, 0, 2]]), 12, 'main')]]); s.form(left(-19, 10, 27), circle(0, 0, 5), 4, 'white'); s.decal(left(-19, 10, 27), circle(0, 0, 2), s.M.C); rod(s, [10, 0, 16], 7, 12, 'black'); brick(s, [6, 0, 28], [38, 30, 3.4], 1, 'black'); s.decal(top(10, 0, 31.4), rrect(-9, -4, 18, 8, .6), s.M.lite.L); s.decal(top(10, 0, 31.4), circle(0, 0, 2.6), s.M.C);
    s.part('tube', () => { lathe(s, [10, 0, 37], [[2.4, 0], [4, 7], [4, 12]], 'black'); rod(s, [10, 0, 49], 8, 6, 'white'); rod(s, [10, 0, 55], 7, 27, 'main'); rod(s, [10, 0, 82], 5, 7, 'black'); });
  } },
  'ct-scanner': { label: 'CT 机', hover: again(blink('ring'), 500), draw(s) {
    const t = slab(s, 86, 100, 20), y = -10, z = 43, pl = left(0, y, z), hole = circle(0, 0, 16), bed = () => { brick(s, [0, 8, z - 13], [17, 84, 4], 1, 'black'); brick(s, [0, 8, z - 9], [15, 82, 3], 1, 'main', { hatch: [] }); };
    sit(s, t, [[0, y - 12, [60, 24]], () => { bed(); return [brick(s, [0, y - 12, 9], [60, 26, 6], 2, 'black', { hatch: [] }), front(s, [0, y, z], rrect(-34, -29, 68, 64, 24), 24, 'white', { open: true, holes: [hole] })]; }], [[0, 26, [14, 26]], () => brick(s, [0, 26, 9], [14, 26, z - 22], 2, 'main')]);
    s.part('ring', () => s.decal(pl, [circle(0, 0, 21), circle(0, 0, 18.4)], s.M.C)); emerging(s, pl, hole, [[-8.5, z - 6], [8.5, z - 6], [8.5, z - 13], [-8.5, z - 13]], 60, bed);
    s.decal(pl, rrect(-15, 26.4, 11, 4, 1), INK); s.decal(pl, [circle(8, 28.4, 1.6), circle(14, 28.4, 1.6)], s.M.C);
  } },
  treadmill: { label: '跑步机', hover: { loop: 1100, draw: (_, t) => ({ belt: along(13 * t / 1100) }) }, draw(s) {
    const t = slab(s, 112, 58, 20); sit(s, t, [[0, 0, [94, 38]], () => [brick(s, [0, 0, 9], [94, 38, 8], 3, 'main'), brick(s, [6, 0, 17], [76, 28, 2], 1, 'black')]]); s.part('belt', () => s.decal(top(0, 0, 19), row(5, 13, (u) => bar(-26 + u, -10, 2, 20, 0)), s.M.C));
    const post = (y) => front(s, [-44, y, 17], poly([[0, 0, 1], [3.4, 39], [9.4, 39], [8, 0, 1]]), 4, 'white'); post(-13); post(17); for (const y of [-15, 15]) strut(s, [[-36, y, 54], [-14, y, 50]], INK, 3.4); aside(s, [-31, 0, 56], poly([[-19, 0, 2], [-19, 16, 2], [19, 16, 2], [19, 0, 2]]), 10, 'main'); s.decal(right(-31, 0, 56), rrect(-14, 4, 28, 9, 1), INK); s.decal(right(-31, 0, 56), ribbon([[-10, 7], [-4, 7], [-1, 10.6], [2, 6], [5, 8], [10, 8]], 1.2), '#fff');
  } },
  piano: { label: '钢琴', hover: tap('key', 0, 1.6, 420), draw(s) {
    const t = slab(s, 96, 62, 20); sit(s, t, [[0, -6, [78, 24]], () => [box(s, [0, -8, 9], [78, 22, 58], 'main', { l: (f) => { s.decal(f, rrect(5, 5, 68, 14, 1), s.M.main.R); } }), brick(s, [0, -8, 67], [82, 25, 3], 1, 'black')]], [[0, 16, [78, 8]], () => [[-34, 34].map((x) => brick(s, [x, 15, 9], [6, 6, 22], 1, 'black')), brick(s, [0, 12, 31], [78, 20, 5], 1, 'black')], undefined, LOW]);
    s.form(top(-36, 7, 38), rrect(0, 0, 72, 14, 0), 2, 'white'); s.decal(top(-36, 7, 38), row(11, 6, (u) => rrect(u + 5.8, 0, .5, 14, 0)), s.M.lite.R); s.part('key', () => s.decal(top(-36, 7, 38), rrect(24.3, 6, 5.5, 8, 0), s.M.C)); for (const k of [1, 2, 4, 5, 6, 8, 9, 11]) brick(s, [-36 + k * 6, 11, 38], [3, 8, 2], .3, 'black'); front(s, [0, 5, 42], rrect(-15, 0, 30, 19, 1), 1.6, 'white'); s.decal(left(0, 5, 42), [bar(-11, 13, 22, 1.4, 0), bar(-11, 9, 22, 1.4, 0), bar(-11, 5, 15, 1.4, 0)], s.M.lite.L);
  } },
  drum: { label: '鼓', hover: { play: 520, draw: (_, t) => ({ stick0: up(-3 * bump(t, 0, 260)), stick1: up(-3 * bump(t, 240, 280)) }) }, draw(s) {
    const t = round(s, 40); sit(s, t, [[0, 0, 32], () => [rod(s, [0, 0, 9], 33, 5, 'black'), rod(s, [0, 0, 14], 31, 24, 'main')]]); for (const a of [-60, -20, 20, 60]) wrap(s, [0, 0, 26], 31, rrect(-1.8, -14, 3.6, 28, 1), '#fff', { turn: a, low: true }); rod(s, [0, 0, 38], 33, 5, 'black'); s.recess(top(0, 0, 43), circle(0, 0, 30), 1.4, 'black', s.M.white.L, { shade: 'white' });
    const stick = (a, b) => { strut(s, [a, b], s.M.C, 3.6); ball(s, [b[0], b[1], b[2] - 3], 3.2, 'main'); }; s.part('stick0', () => stick([12, 46, 66], [-9, 5, 50])); s.part('stick1', () => stick([46, 12, 66], [5, -9, 50]));
  } },
  turntable: { label: '唱机', redraw: { disc: groove }, hover: turning('disc', 2000, 180), draw(s) {
    const t = slab(s, 96, 72, 20); sit(s, t, [[0, 0, [78, 56]], () => [[[-32, -20], [32, -20], [-32, 20], [32, 20]].map(([x, y]) => rod(s, [x, y, 9], 4, 3, 'black')), brick(s, [0, 0, 12], [78, 56, 10], 3, 'main')]]); rod(s, [-9, 0, 22], 24, 1.6, 'white'); rod(s, [-9, 0, 23.6], 22.4, 2.4, 'black'); s.part('disc', () => groove(s)); s.decal(top(-9, 0, 26), circle(0, 0, 8), s.M.C); s.decal(top(-9, 0, 26), circle(0, 0, 1.8), '#fff');
    rod(s, [28, -18, 22], 6, 5, 'white'); strut(s, [[28, -18, 29], [27, 6, 29], [9, 12, 28]], INK, 2.4); ball(s, [28, -18, 26], 3, 'black'); brick(s, [7, 12.4, 26], [7, 4, 2.4], .6, 'white'); rod(s, [28, 19, 22], 4, 3, 'white'); s.decal(top(14, 23, 22), bar(-4, -1, 8, 2, 1), '#fff');
  } },
  'office-desk': { label: '办公桌', hover: blink('screen'), draw(s) {
    const t = slab(s, 104, 58, 20); sit(s, t, [[0, 0, [88, 40]], () => [brick(s, [-40, -16, 9], [4, 4, 32], .6, 'black'), brick(s, [-40, 16, 9], [4, 4, 32], .6, 'black'), box(s, [25, 0, 9], [26, 34, 32], 'white', { l: (f) => { s.decal(f, [10.6, 21.2].map((v) => bar(0, v - .3, 26, .7, 0)), s.M.C); s.decal(f, [4.6, 15.2, 25.8].map((v) => bar(9, v, 8, 1.8, .6)), s.M.C); } }), brick(s, [40, -16, 9], [4, 4, 32], .6, 'black'), brick(s, [40, 16, 9], [4, 4, 32], .6, 'black'), brick(s, [0, 0, 41], [90, 42, 4], 1, 'main')]]);
    brick(s, [-8, -8, 45], [18, 10, 2], 1, 'black'); brick(s, [-8, -9, 47], [5, 3, 8], .6, 'black'); front(s, [-29, -6, 52], rrect(0, 0, 42, 27, 1.6), 3, 'black'); s.part('screen', () => s.decal(left(-29, -6, 52), rrect(2.4, 2.4, 37.2, 22.2, .8), s.M.C)); s.decal(left(-29, -6, 52), [bar(7, 17, 16, 2.4, .6), bar(7, 12, 23, 2, .6), bar(7, 8, 12, 2, .6)], '#fff'); brick(s, [-8, 11, 45], [28, 9, 1.6], .6, 'white'); rod(s, [30, -2, 45], 4, 8, 'white'); s.decal(top(30, -2, 53), circle(0, 0, 2.8), INK);
  } },
  stadium: { label: '体育场', hover: blink('light'), draw(s) {
    const t = slab(s, 108, 82, 20), ring = (w, d) => rrect(-w / 2, -d / 2, w, d, d / 2 - .4), lamp = (x, y) => { const all = rod(s, [x, y, 9], 1.5, 46, 'black'); front(s, [x, y + 1, 53], rrect(-7, 0, 14, 8, 1), 2, 'black'); s.part('light', () => s.decal(left(x, y + 1, 53), [0, 1, 2].map((i) => circle(-4.4 + i * 4.4, 4, 1.5)), '#fff')); return all; };
    sit(s, t, [[-40, -32, 2], () => lamp(-40, -32), undefined, LOW], [[40, -32, 2], () => lamp(40, -32), undefined, LOW], [[0, 0, [92, 62]], () => s.form(top(0, 0, 31), ring(94, 64), 22, 'main')]); const a = s.recess(top(0, 0, 31), ring(84, 54), 7, 'main', s.M.lite.L, { shade: 'main' }); inside(s, a, () => { const b = s.recess(top(0, 0, 24), ring(70, 42), 7, 'white', s.M.C, { shade: 'main' }); inside(s, b, () => { const q = top(0, 0, 17); s.decal(q, rrect(-23, -11, 46, 22, 0), s.M.lite.T); s.decal(q, [bar(-.5, -11, 1, 22, 0), circle(0, 0, 5), circle(0, 0, 4)], s.M.C); }); });
  } },
  'floor-plan': { label: '户型图', redraw: { door: planDoor }, hover: turnTo('door', 34), draw(s) {
    const t = slab(s, 100, 84, 20), z = 11; sit(s, t, [[0, 0, [82, 66]], () => brick(s, [0, 0, 9], [82, 66, 2], 1, 'black')]); const f = top(-39, -31, z); s.decal(f, rrect(0, 0, 78, 62, 0), s.M.lite.T); s.decal(f, rrect(46, 0, 32, 30, 0), '#fff');
    brick(s, [-26, -17, z], [18, 20, 5], 1, 'main'); brick(s, [-26, -24, z + 5], [14, 5, 1.6], 1, 'white'); brick(s, [27, -23, z], [20, 7, 7], 1, 'main'); brick(s, [26, 16, z], [14, 12, 6], 1, 'black'); brick(s, [-16, 14, z], [24, 9, 5], 1, 'main');
    s.form(top(-39, -31, z + 9), rrect(0, 0, 78, 62, 0), 9, 'white', { open: true, holes: [rrect(3, 3, 40, 27, 0), rrect(46, 3, 29, 27, 0), poly([[3, 33], [46, 33], [46, 59], [3, 59]]), rrect(49, 33, 26, 26, 0)] }); s.decal(left(-39, 31, z), rrect(16, 0, 10, 7.4, 0), INK); s.part('door', () => planDoor(s)); s.decal(right(39, 31, z), rrect(8, 3, 14, 4, 0), s.M.C);
  } }
};
function plusOf(r) { return poly([[-1.5, -r], [1.5, -r], [1.5, -1.5], [r, -1.5], [r, 1.5], [1.5, 1.5], [1.5, r], [-1.5, r], [-1.5, 1.5], [-r, 1.5], [-r, -1.5], [-1.5, -1.5]]); }
// A clip that covers several shapes at once.
