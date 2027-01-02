// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Tools, and what lies on a desk or hangs in an office.
import { shift, poly, rrect, circle, curve, profile, move } from './geometry.mjs';
import { top, left, right, INK, LOW, UP, strut, ribbon, lying, slice, bust, round, slab, sit, rod, brick, turned, lathe, ball, front, tilted, sign, cabinet, star, annular, desk, girdle, pipe, ribs, scribe, swing, wrap, inside, behind } from './parts.mjs';
import { smooth, by, up, along, lift, float, nudge, blink, tap, turnTo, n2, stamp, turning } from './hover.mjs';

// A body that lies along x, from corners [radius, distance, rounding] as `lathe` takes them.
const rolled = (s, [x, y, z], corners, mat, o = {}) => s.turn(right(x, y, z), turned(corners), mat, { hatch: mat === 'main', ...o });
// A sheet that stands on a stand, w by h. Returns the plane of its face, from the lower left corner.
const sheet = (s, w, h, { mat = 'white', r = 6, d = 5, foot = 'black' } = {}) => { const t = slab(s, w + 20, 34, 17); sit(s, t, [[0, 1, [w * .6, 9]], () => brick(s, [0, 0, 9], [w * .62, 15, 5], 4, foot), undefined, LOW, 'plain']); front(s, [-w / 2, 4, 13], rrect(0, 0, w, h, r), d, mat); return left(-w / 2, 4, 13); };
// The front of `film`, turned by an angle in degrees.
function reel(s, angle = 0) { s.form(left(0, 11, 43), circle(0, 0, 33), 4, 'main', { hatch: 'right' }); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 + Math.PI / 2 - angle * Math.PI / 180; s.recess(left(0, 11, 43), circle(18.6 * Math.cos(a), 18.6 * Math.sin(a), 7.4), 3, 'main', INK, { shade: 'plain' }); } s.form(left(0, 12.6, 43), circle(0, 0, 5), 1.6, 'white'); }
const bars = (s, f, rows, color, h = 3) => s.decal(f, rows.map(([u, v, w]) => rrect(u, v, w, h, h / 2)), color);
// A board on three legs. Returns the plane of its face, from the lower left corner.
const easel = (s, w = 66, h = 44) => { const t = round(s, 33); strut(s, [[0, -3, 84], [0, -10, 10.4]], INK, 4.2); for (const d of [-1, 1]) front(s, [0, 1, 0], ribbon([[d * 3, 86], [d * 23, 9]], 4.6), 4, 'black'); brick(s, [0, -1, 83], [11, 7, 6], 2, 'black'); front(s, [-w / 2, 5, 32], rrect(0, 0, w, h, 7), 4, 'main'); s.recess(left(-w / 2, 5, 32), rrect(4, 4, w - 8, h - 8, 4.4), 1, 'main', s.M.white.L, { shade: 'white' }); return shift(left(-w / 2, 5, 32), -1); };


// A board on a frame with wheels. Returns the plane of its face, from the lower left corner.
const mobile = (s, w, h) => { const t = slab(s, w + 26, 52, 20), x = w / 2 - 1; for (const d of [-1, 1]) { for (const y of [-15, 15]) sit(s, t, [[d * x, y, 4], () => s.form(left(d * x, y + 2, 12.4), circle(0, 0, 3.4), 4, 'black'), undefined, LOW, 'plain']); brick(s, [d * x, 0, 14.6], [5, 40, 4], 1.6, 'black'); brick(s, [d * x, -2, 18], [4, 4, 58], 1, 'black'); } front(s, [-w / 2, 5, 30], rrect(0, 0, w, h, 6), 5, 'main'); s.recess(left(-w / 2, 5, 30), rrect(4, 4, w - 8, h - 8, 3.6), 1, 'main', s.M.white.L, { shade: 'white' }); return shift(left(-w / 2, 5, 30), -1); };

// Parts that turn in space.
const strip = (s, pl, d, dir) => { const c = rrect(0, 0, 66, 12, 2.4), q = s.form(pl, c, d, 'black')[0]; s.raw(`<g clip-path="${s.clip(q)}">${s.group(() => s.decal(pl, [0, 1, 2, 3].map((i) => poly([[i * 17 + 4, 0, 0], [i * 17 + 4 + dir, 12, 0], [i * 17 + 12 + dir, 12, 0], [i * 17 + 12, 0, 0]])), '#fff'))}</g>`); };
const clapperboardClap = swing([-27, 5, 63], (s) => strip(s, { ...left(-32.7, 5, 61.2), u: [.954, 0, .3], v: [-.3, 0, .954] }, 9, -6));
const HEX = (r, k = 1.6) => poly(Array.from({ length: 6 }, (_, i) => [r * Math.cos(i * Math.PI / 3 + .26), r * Math.sin(i * Math.PI / 3 + .26), k])), looseNut = swing([19, 15, 9], (s) => { const all = s.form(top(19, 15, 20), HEX(15), 11, 'black'); s.recess(top(19, 15, 20), circle(0, 0, 7.4), 5, 'black', '#fff', { shade: 'white' }); return all; }, 'z');
export const TOOLS = {
  ladder: { label: '梯子', hover: lift('ladder'), draw(s) {
    const t = slab(s, 62, 56, 22); s.part('ladder', () => { const rails = (y, m, o) => { const f = { ...left(-15, y, 9), v: [0, o, .97] }; s.form(f, rrect(0, 0, 30, 76, [1, 1, 5, 5]), 4, m, { open: true, hatch: [], holes: [0, 1, 2, 3, 4].map((i) => rrect(5, i * 14 + 3, 20, 9.6, 1.4)) }); }; rails(-16, 'black', .2); rails(16, 'main', -.2); brick(s, [0, 0, 81], [32, 12, 4], 3, 'white'); });
  } },
  nail: { label: '钉子', hover: { play: 560, draw: (_, t) => ({ nail: up(4 * (t < 300 ? smooth(t / 300) : 1 - smooth(Math.min(1, (t - 300) / 120)))) }) }, draw(s) {
    const t = round(s, 34); sit(s, t, [[0, -6, [44, 30]], () => brick(s, [0, -6, 9], [48, 32, 16], 4, 'main')]); bars(s, left(-24, 10, 9), [[6, 9, 18], [6, 4, 10]], s.M.lite.L, 1.8); s.decal(top(0, -6, 25), circle(0, 0, 4), INK);
    s.slide('nail', UP, 5, (more) => { const all = lathe(s, [0, -6, 25 - more], [[2.6, 0], [2.6, 34 + more]], 'white'); return [...all, ...rod(s, [0, -6, 59], 8.4, 3, 'black')]; });
  } },
  'nut-bolt': { label: '螺栓螺母', redraw: { nut: looseNut }, hover: { play: 800, draw: (_, t) => ({ nut: { angle: t >= 800 ? 0 : n2(120 * smooth(t / 800)) } }) }, draw(s) {
    const t = slab(s, 78, 66, 26); sit(s, t, [[-10, -10, 15], () => s.form(top(-10, -10, 22), HEX(18), 13, 'main', { hatch: 'right' })], [[19, 15, 12], () => s.part('nut', () => looseNut(s))]); rod(s, [-10, -10, 22], 8, 34, 'white'); for (let i = 0; i < 6; i++) girdle(s, top(-10, -10, 22), 8, 2.4 + i * 5, 4.2 + i * 5, s.M.lite.R); s.decal(top(-10, -10, 56), circle(0, 0, 5.6), s.M.white.right[1]);
  } },
  'paint-bucket': { label: '油漆桶', hover: tap('drip', 0, 2.4, 620), draw(s) {
    const t = round(s, 31); s.decal(top(0, 0, 9), circle(17.6, 17.6, 4.6), s.M.C); sit(s, t, [[0, 0, 21], () => [rod(s, [0, 0, 9], 21, 3, 'black'), rod(s, [0, 0, 12], 22, 36, 'white'), rod(s, [0, 0, 48], 24, 5, 'main')]]); s.part('drip', () => wrap(s, [0, 0, 48], 22, curve([-20, -9], [[-20, -18]], [[-20, -25], [-11, -25], [-11, -18]], [[-11, -21]], [[-11, -25], [-4, -25], [-4, -21]], [[-4, -33]], [[-4, -40], [6, -40], [6, -33]], [[6, -23]], [[6, -19], [13, -19], [13, -22]], [[13, 0]], [[-20, 0]], [[-20, -9]]), s.M.C, { low: true })); rod(s, [0, 0, 48], 24, 5, 'main'); s.recess(top(0, 0, 53), circle(0, 0, 20.4), 2, 'main', s.M.lite.L, { shade: 'main' }); behind(s, [0, 0, 53], 24, () => pipe(s, left(0, 0, 50), curve([-25.6, 0], [[-25.6, 8]], [[-25.6, 23], [-14, 33], [0, 33]], [[14, 33], [25.6, 23], [25.6, 8]], [[25.6, 1]]), INK, 3)); s.form(right(27, 0, 50.6), circle(0, 0, 3), 3, 'black');
  } },
  pen: { label: '钢笔', hover: { hold: [0], draw: ([h]) => ({ pen: by(2.6 * h, -1.6 * h) }) }, draw(s) {
    const t = round(s, 33); scribe(s, desk(0, 0, 9), 'M-29 8C-22 -10 -15 -8 -14 2S-5 13 0 2', s.M.C, 3.4); s.part('pen', () => tilted(s, [0, 0, 9], 24, () => { lathe(s, [0, 0, 11], [[0, 0], [5.4, 13, 3], [5.4, 15]], 'black'); rod(s, [0, 0, 26], 6.4, 4, 'white'); lathe(s, [0, 0, 30], [[6.6, 0], [7.4, 20, 8], [7, 26]], 'main'); rod(s, [0, 0, 56], 7.6, 3, 'white'); lathe(s, [0, 0, 59], [[7.4, 0], [6.6, 20, 5], [0, 22]], 'main'); })); s.see([46, -92]);
  } },
  pencil: { label: '编辑', hover: { hold: [0], draw: ([h]) => ({ pencil: along(3.4 * h) }) }, draw(s) {
    const t = slab(s, 102, 42, 21); scribe(s, top(-34, 14, 9), 'M0 0C6 -6 12 -6 16 0S28 6 32 0S46 -6 54 0', s.M.lite.L, 2.6); s.part('pencil', () => { rolled(s, [-46, -4, 20], [[7, 0], [9, 2, 2], [9, 8]], 'black'); rolled(s, [-38, -4, 20], [[9.2, 0], [9.2, 6]], 'white'); rolled(s, [-32, -4, 20], [[9, 0], [9, 53]], 'main'); rolled(s, [21, -4, 20], [[9, 0], [3.6, 13]], 'white'); rolled(s, [34, -4, 20], [[3.6, 0], [0, 7]], 'black'); ribs(s, right(-32, -4, 20), [[9, 0], [9, 53]], 6, 1.5, s.M.lite.L, .5); });
  } },
  highlighter: { label: '荧光笔', hover: nudge('pen', -3.4, -2), draw(s) {
    const t = slab(s, 96, 56, 23); s.decal(top(0, 0, 9), [rrect(-36, 10, 62, 8, 1.4)], s.M.lite.L); bars(s, top(0, 0, 9), [[-36, -18, 40], [-36, 21, 30]], INK, 2.6); s.part('pen', () => { rolled(s, [-42, -2, 20], [[9, 0], [10.4, 2, 2], [10.4, 19]], 'black'); rolled(s, [-24, -2, 20], [[10, 0], [10, 42, 2], [9, 43]], 'main'); rolled(s, [19, -2, 20], [[9, 0], [4.6, 9]], 'white'); rolled(s, [28, -2, 20], [[4, 0], [3.4, 6, 1], [0, 7]], 'main'); });
  } },
  eraser: { label: '橡皮擦', hover: { play: 640, draw: (_, t) => ({ eraser: along(2.6 * Math.sin(t / 640 * Math.PI * 4) * (1 - t / 640)) }) }, draw(s) {
    const t = slab(s, 96, 54, 24); s.part('eraser', () => { brick(s, [-12, -4, 9], [52, 29, 18], 3, 'main'); s.decal(right(14, -4, 9), rrect(-13, .6, 26, 16, 1), INK); brick(s, [25.6, -4, 9], [23, 25, 16], [1, 7, 7, 1], 'lite', { hatch: [] }); s.decal(top(-12, -4, 27), [rrect(-14, -3, 28, 6, 3)], '#fff'); s.decal(left(-38, 10.5, 9), rrect(4, 0, 9, 18, 0), INK); s.decal(top(-12, -4, 27), rrect(-22, -14.5, 9, 29, 0), INK); s.decal(left(-38, 10.5, 9), rrect(18, 7, 26, 4, 2), '#fff'); }); for (const [x, y, r] of [[38, 15, 2.6], [30, 19, 1.8], [20, 18, 2.2]]) ball(s, [x, y, 9], r, 'lite');
  } },
  ruler: { label: '直尺', hover: float('ruler'), draw(s) {
    const t = slab(s, 102, 46, 20); sit(s, t, [[0, 0, [86, 24]], () => brick(s, [0, 0, 9], [88, 26, 7], 5, 'main'), 'ruler']); s.part('ruler', () => { s.decal(top(0, 0, 16), Array.from({ length: 15 }, (_, i) => rrect(-40 + i * 5.6, 13 - (i % 5 ? 6 : 11), 1.5, i % 5 ? 6 : 11, .6)), '#fff'); s.decal(top(0, 0, 16), circle(36, -5, 3.4), s.M.main.R); bars(s, top(0, 0, 16), [[-36, -8, 20]], s.M.lite.T, 3); });
  } },
  'triangle-ruler': { label: '三角尺', hover: lift('ruler'), draw(s) {
    const { f } = sign(s, poly([[-31, -28, 2.4], [33, -28, 2.4], [-31, 34, 2.4]]), { r: 28, d: 6, foot: 30, name: 'ruler', holes: [poly([[-21, -17, 1.6], [10, -17, 1.6], [-21, 13, 1.6]])] });
    s.part('ruler', () => s.decal(f, Array.from({ length: 10 }, (_, i) => rrect(-25.8 + i * 5, -27, 1.6, i % 5 ? 4.4 : 7, .6)), '#fff'));
  } },
  'tape-measure': { label: '卷尺', hover: nudge('tape', 3.4, 2), draw(s) {
    const t = slab(s, 102, 48, 23); s.part('tape', () => { brick(s, [19, 2, 9], [48, 13, 2.4], .8, 'white'); s.decal(top(19, 2, 11.4), Array.from({ length: 8 }, (_, i) => rrect(-16 + i * 5, 6.5 - (i % 2 ? 4 : 7), 1.4, i % 2 ? 4 : 7, .4)), INK); }); sit(s, t, [[-20, 0, [42, 24]], () => front(s, [-44, 14, 9], curve([0, 8], [[0, 28]], [[0, 40], [10, 48], [23, 48]], [[38, 48], [47, 38], [47, 24]], [[47, 3]], [[47, 1], [46, 0], [44, 0]], [[8, 0]], [[3, 0], [0, 3], [0, 8]]), 28, 'main')]); const f = left(-44, 14, 9); s.form(shift(f, 1.6), circle(23, 24, 15), 1.6, 'white'); s.decal(shift(f, 1.6), circle(23, 24, 8), s.M.C); s.decal(shift(f, 1.6), circle(23, 24, 3), '#fff'); s.part('tape', () => { brick(s, [19, 2, 9], [36, 13, 2.4], .8, 'white'); s.decal(top(19, 2, 11.4), Array.from({ length: 7 }, (_, i) => rrect(-13 + i * 5, 6.5 - (i % 2 ? 7 : 4), 1.4, i % 2 ? 7 : 4, .4)), INK); brick(s, [43, 2, 9], [3, 15, 8], 1, 'black'); });
  } },
  notepad: { label: '记事本', hover: nudge('pencil', 2, -2), draw(s) {
    const t = slab(s, 76, 84, 20); sit(s, t, [[0, 2, [52, 62]], () => [brick(s, [0, 2, 9], [54, 64, 4], 6, 'main'), brick(s, [0, 2, 13], [52, 62, 6], 6, 'white')]]); bars(s, top(0, 2, 19), [[-19, -12, 30], [-19, -3, 38], [-19, 6, 24]], s.M.lite.L, 3); s.decal(top(0, 0, 19), [-18, -6, 6, 18].map((x) => circle(x, -23, 2.4)), INK); lying(s, [-18, -6, 6, 18].map((x) => right(x + 1.5, -29, 19)), -1); s.part('pencil', () => { const on = (y) => left(8, y, 23.2); s.turn(on(-12), turned([[4.2, 0], [4.2, 4]]), 'black'); s.turn(on(-8), turned([[4, 0], [4, 26]]), 'main'); s.turn(on(18), turned([[4, 0], [1.6, 6]]), 'lite'); s.turn(on(24), turned([[1.6, 0], [0, 3]]), 'black'); });
  } },
  'sticky-note': { label: '便签', hover: nudge('corner', 0, -1.8), draw(s) {
    const t = slab(s, 78, 78, 20); sit(s, t, [[0, 0, [54, 54]], () => [brick(s, [0, 0, 9], [56, 56, 5], 5, 'black'), s.form(top(0, 0, 19), poly([[-28, -28, 5], [28, -28, 5], [28, 8, 2], [8, 28, 2], [-28, 28, 5]]), 5, 'main', { hatch: 'right' })]]); bars(s, top(0, 0, 19), [[-19, -16, 34], [-19, -6, 28], [-19, 4, 18]], '#fff', 3.6); s.part('corner', () => { s.form(top(0, 0, 21), poly([[28, 8, 1], [8, 28, 1], [9, 9, 4]]), 2, 'lite'); });
  } },
  'contact-book': { label: '通讯录', hover: nudge('tab', 2, 1.2), draw(s) {
    const t = slab(s, 74, 44, 19); sit(s, t, [[0, 0, [44, 20]], () => [front(s, [-25, -7, 9], rrect(0, 0, 48, 68, [2, 8, 8, 2]), 4, 'main', { hatch: [] }), brick(s, [-23.6, -1, 9], [3, 18, 68], 1.2, 'main', { hatch: [] }), front(s, [-22, 5, 11], rrect(0, 0, 44, 64, 4), 12, 'white'), (s.part('tab', () => [0, 1, 2].map((i) => s.form(right(29, 0, 9), rrect(-4, 10 + i * 18, 6, 13, 2.6), 7, ['black', 'lite', 'black'][i]))), []), front(s, [-25, 9, 9], rrect(0, 0, 48, 68, [2, 8, 8, 2]), 4, 'main')]]); const f = left(-25, 9, 9); s.decal(f, rrect(6, 0, 2, 68, 0), s.M.main.R); s.decal(f, circle(28, 36, 15), '#fff'); s.decal(f, bust(18, 27, 20), s.M.C); bars(s, f, [[19, 11, 18]], s.M.lite.T, 3.4);
  } },
  newspaper: { label: '报纸', hover: stamp('photo', 2), draw(s) {
    const t = slab(s, 86, 42, 20); sit(s, t, [[0, 2, [60, 16]], () => [front(s, [-25, 1, 9], rrect(0, 0, 60, 58, 5), 5, 'main'), front(s, [-32, 9, 9], rrect(0, 0, 60, 66, 6), 7, 'white')]]); const f = left(-32, 9, 9); s.decal(f, rrect(6, 51, 48, 9, 2.4), INK); s.part('photo', () => { s.form(shift(f, 1.2), rrect(6, 23, 25, 23, 4), 1.2, 'main', { hatch: [] }); s.decal(shift(f, 1.2), [poly([[9, 27, 1], [17, 38, 1.6], [27, 27, 1]]), circle(25, 40, 2.6)], '#fff'); }); bars(s, f, [[36, 42, 18], [36, 34, 18], [36, 26, 12]], s.M.lite.R, 3); bars(s, f, [[6, 14, 48], [6, 7, 36]], s.M.white.right[1], 3);
  } },
  scroll: { label: '卷轴', hover: { hold: [0], draw: ([h]) => ({ roll: up(-2.4 * h) }) }, draw(s) {
    const t = slab(s, 82, 46, 22); sit(s, t, [[0, 0, [60, 14]], () => { front(s, [-27, 4, 18], rrect(0, 0, 54, 58, 1), 3, 'white'); return s.form(right(33, 3, 17), circle(0, 0, 8), 66, 'main', { hatch: [] }); }]); const f = left(-27, 4, 18); s.decal(f, rrect(8, 42, 22, 5, 2.5), INK); bars(s, f, [[8, 33, 38], [8, 25, 32], [8, 17, 24]], s.M.lite.L, 3); s.form(right(36, 3, 17), circle(0, 0, 4.4), 3, 'black'); s.part('roll', () => { s.form(right(33, 3, 76), circle(0, 0, 8), 66, 'main', { hatch: [] }); s.form(right(36, 3, 76), circle(0, 0, 4.4), 3, 'black'); });
  } },
  certificate: { label: '证书', hover: stamp('seal'), draw(s) {
    const f = sheet(s, 74, 54, { mat: 'white', r: 8 }); s.stroke(f, 'M9.2 4.8H64.8Q69.2 4.8 69.2 9.2V44.8Q69.2 49.2 64.8 49.2H9.2Q4.8 49.2 4.8 44.8V9.2Q4.8 4.8 9.2 4.8Z', s.M.C, 1.6); s.decal(f, rrect(13, 36, 34, 5, 2.5), INK); bars(s, f, [[13, 27, 26], [13, 19, 20]], s.M.lite.L, 3); s.part('seal', () => { s.form(shift(f, 1.4), poly([[48, 4, 1], [48, 20, 1], [62, 20, 1], [62, 4, 1], [55, 9, 1]]), 1.4, 'lite'); s.form(shift(f, 3), circle(55, 22, 9), 2, 'main'); s.decal(shift(f, 3), move(star(5), 55, 22), '#fff'); });
  } },
  contract: { label: '合同', hover: nudge('pen', 2, -2), draw(s) {
    const t = slab(s, 78, 84, 20); sit(s, t, [[0, 0, [54, 64]], () => [brick(s, [0, 0, 9], [56, 66, 5], 6, 'main'), brick(s, [0, 0, 14], [50, 60, 3], 4, 'white')]]); const q = top(0, 0, 17); s.decal(q, rrect(-19, -24, 14, 5, 2.5), INK); bars(s, q, [[-19, -14, 38], [-19, -6, 32], [-19, 2, 36]], s.M.white.right[1], 3); scribe(s, top(-10, 20, 17), 'M-8 3C-4 -5 -1 -3 -3 2S4 -2 6 1S12 3 14 0', s.M.C, 2.4); s.part('pen', () => { const on = (y) => left(7, y, 21); s.turn(on(-11), turned([[4, 0], [4, 28]]), 'black'); s.turn(on(17), turned([[3, 0], [.5, 8]]), 'main'); });
  } },
  invoice: { label: '发票', hover: lift('sheet'), draw(s) {
    const t = slab(s, 76, 42, 20); sit(s, t, [[0, 0, [56, 16]], () => brick(s, [0, 0, 9], [58, 20, 14], 8, 'main')]); s.decal(top(0, 0, 23), rrect(-24, -3, 48, 6, 3), INK); s.part('sheet', () => { front(s, [-21, 1, 23], [...poly([[0, 0, 0], [0, 56, 2], [5.25, 60, 1], [10.5, 56, 1], [15.75, 60, 1], [21, 56, 1], [26.25, 60, 1], [31.5, 56, 1], [36.75, 60, 1], [42, 56, 2], [42, 0, 0]])], 2.6, 'white'); const f = left(-21, 1, 23); s.form(shift(f, 1.2), circle(21, 39, 9.4), 1.2, 'main', { hatch: [] }); s.stroke(shift(f, 1.2), 'M17 44L21 39L25 44M21 39V33.4M17.4 38.6H24.6M17.4 35.6H24.6', '#fff', 2); bars(s, f, [[7, 21, 28], [7, 14, 20]], s.M.lite.L, 3); bars(s, f, [[7, 6, 28]], INK, 3); });
  } },
  clapperboard: { label: '场记板', redraw: { clap: clapperboardClap }, hover: turnTo('clap', -7), draw(s) {
    const t = slab(s, 90, 40, 20); sit(s, t, [[0, 0, [64, 9]], () => front(s, [-33, 5, 9], rrect(0, 0, 66, 42, [7, 7, 2, 2]), 9, 'main')]); const f = left(-33, 5, 9); bars(s, f, [[8, 27, 24], [8, 18, 34], [8, 9, 18]], '#fff', 3.6); s.decal(f, poly([[46, 10, 1.6], [46, 24, 1.6], [57, 17, 1.6]]), '#fff'); strip(s, left(-33, 5, 51), 9, 6); s.part('clap', () => clapperboardClap(s)); s.form(left(-26.4, 6.6, 62.6), circle(0, 0, 5), 1.6, 'white');
  } },
  film: { label: '胶片', redraw: { reel }, hover: turning('reel', 1000, 72), draw(s) {
    const t = s.stand(-38, -20, 100, 42, 20, { h: 5 }), tail = [...curve([-4, 17], [[12, 17], [14, 9.4], [28, 9.4]], [[56, 9.4]], [[56, 11]], [[28, 11]], [[14, 11], [12, 18.6], [-4, 18.6]], [[-4, 17]])];
    sit(s, t, [[0, 2, [30, 18]], () => { const all = s.form(left(0, -4, 43), circle(0, 0, 33), 3, 'main', { hatch: [] }); s.form(left(0, 7, 43), circle(0, 0, 27), 11, 'black'); return all; }, undefined, LOW, 'plain']); s.form(left(0, 6, 0), tail, 9, 'black'); s.decal(top(0, 1.5, 11), Array.from({ length: 5 }, (_, i) => [rrect(29 + i * 5.2, -3.4, 2.8, 1.8, .4), rrect(29 + i * 5.2, 1.6, 2.8, 1.8, .4)]).flat(), '#fff'); s.part('reel', () => reel(s));
  } },
  whiteboard: { label: '白板', hover: blink('line'), draw(s) { const f = mobile(s, 72, 46); s.part('line', () => s.stroke(f, 'M12 16C18 32 24 34 30 26S42 16 48 28S56 36 60 36', s.M.C, 3.6)); s.decal(f, circle(60, 36, 3.4), INK); brick(s, [0, 7.4, 28], [46, 6, 3.4], 1.4, 'black'); brick(s, [-9, 8, 31.4], [13, 3.6, 3.6], 1.4, 'lite'); } },
  presentation: { label: '演示', hover: lift('bar0', 'bar1', 'bar2'), draw(s) { const f = easel(s, 68, 46); [[10, 12], [20, 19], [30, 26]].forEach(([u, h], i) => s.slide(`bar${i}`, [0, -1], 4, (more) => { const c = rrect(u, 9 - more, 7, h + more, 2); s.decal(f, c, i === 1 ? INK : i ? s.M.C : s.M.lite.L); return [s.path(f, [c])]; })); s.decal(f, slice(50, 24, 9, 90, 360), s.M.lite.L); s.decal(f, slice(51.4, 25.4, 9, 0, 90), s.M.C); } },
  podium: { label: '领奖台', hover: lift('star'), draw(s) {
    const t = slab(s, 96, 50, 22); sit(s, t, [[0, 0, [76, 26]], () => [brick(s, [-26, 0, 9], [26, 28, 26], 3, 'white'), brick(s, [0, 0, 9], [28, 28, 40], 3, 'main'), brick(s, [26, 0, 9], [26, 28, 18], 3, 'black')]]); const f = left(0, 14, 9); s.stroke(f, 'M-3 30L0 32.6V19', '#fff', 4); s.stroke(f, 'M-30 18.6C-29 23 -22 23 -22.4 18.4C-22.6 15 -27 12 -30 9H-22', s.M.C, 3.2); s.stroke(f, 'M22.4 13.6C24 16 29 15.4 28.6 12C28.4 9.8 26 9.4 25 9.4C27 9.4 29.2 8.6 29 6C28.6 3 23.6 2.6 22 5', '#fff', 2.8); s.part('star', () => front(s, [0, 2.5, 59], star(12), 5, 'black')); s.see([0, -76]);
  } },
  'filing-cabinet': { label: '文件柜', hover: nudge('drawer', -3, 1.7), draw(s) {
    const t = slab(s, 64, 70); sit(s, t, [[0, -8, [44, 34]], () => brick(s, [0, -8, 9], [46, 36, 66], 5, 'main')]); const f = left(-23, 10, 9); for (const v of [4, 46]) { s.recess(f, rrect(4, v, 38, 17, 2), 1.2, 'main', s.M.main.R); s.form(shift(f, 1), rrect(16, v + 6, 14, 4.6, 2), 2, 'white'); } s.recess(f, rrect(4, 25, 38, 17, 2), 1.4, 'main', INK, { shade: 'plain' });
    s.part('drawer', () => { brick(s, [0, 20, 34], [36, 20, 2], .4, 'black'); brick(s, [-17, 20, 36], [2, 20, 10], .4, 'white'); for (let i = 0; i < 3; i++) front(s, [-15, 15 + i * 5, 36], poly([[0, 0], [0, 14, 1], [30, 14, 1], [30, 0]]), 1.4, i % 2 ? 'lite' : 'main', { hatch: [] }); brick(s, [17, 20, 36], [2, 20, 10], .4, 'white'); front(s, [-19, 32, 34], rrect(0, 0, 38, 17, 2), 2.4, 'white'); front(s, [-7, 34, 34], rrect(0, 6, 14, 4.6, 2), 2, 'black'); });
  } },
  locker: { label: '储物柜', hover: blink('lamp'), draw(s) {
    const f = cabinet(s, [56, 34, 64], 6); for (const u of [4, 29.6]) { s.recess(f, rrect(u, 4, 22.4, 56, 3), 1.2, 'main', u < 10 ? s.M.white.L : s.M.main.R, { shade: u < 10 ? 'white' : 'main' }); for (let i = 0; i < 3; i++) s.decal(shift(f, -1.2), rrect(u + 5, 52 - i * 4, 12.4, 2, 1), u < 10 ? INK : s.M.lite.T); } s.form(f, rrect(19.4, 25, 3.4, 11, 1.7), 2, 'black'); s.form(f, circle(34, 30, 3.6), 2, 'white'); s.part('lamp', () => s.decal(shift(f, -1.2), circle(15, 12, 2), s.M.C));
  } },
  'hard-hat': { label: '安全帽', hover: lift('hat'), draw(s) {
    const t = round(s, 37); sit(s, t, [[0, 2, [52, 58]], () => s.part('hat', () => {
      const all = s.form(top(0, 0, 14), curve([28, -2], [[28, -18], [15, -29], [0, -29]], [[-15, -29], [-28, -18], [-28, -2]], [[-28, 10], [-26, 18], [-22, 27]], [[-16, 38], [16, 38], [22, 27]], [[26, 18], [28, 10], [28, -2]]), 5, 'main', { hatch: 'right' });
      const ridge = (from) => s.form({ ...right(4, -1, 14), v: [0, 0, 1.083] }, annular(25.6, 2.4, from, 180), 8, 'white'); ridge(4); s.turn(top(0, -1, 14), profile([24, 0], [[24, 14.4], [13.3, 26], [0, 26]]), 'main', { hatch: true }); ridge(45); return all;
    })]);
  } },
  'spirit-level': { label: '水平仪', hover: { hold: [0], draw: ([h]) => ({ bubble: along(3.4 * h) }) }, draw(s) {
    const t = slab(s, 102, 42, 19); sit(s, t, [[0, 0, [86, 14]], () => [brick(s, [-41, 0, 9], [7, 17, 27], 3, 'black'), brick(s, [0, 0, 9], [80, 16, 26], 3, 'main')]]); const f = left(0, 8, 9); inside(s, s.recess(top(0, 0, 35), rrect(-15, -5, 30, 10, 5), 1.4, 'main', s.M.white.L, { shade: 'white' }), () => { s.part('bubble', () => s.decal(top(0, 0, 33.6), rrect(-4, -3, 8, 6, 3), s.M.lite.L)); s.decal(top(0, 0, 33.6), [rrect(-6.6, -5, 1.4, 10, 0), rrect(5.2, -5, 1.4, 10, 0)], INK); }); for (const u of [-24, 24]) { inside(s, s.recess(f, circle(u, 13, 7.6), 2, 'main', s.M.white.L, { shade: 'white' }), () => s.decal(shift(f, -2), rrect(u - 1.4, 4, 2.8, 18, 0), s.M.lite.L)); } bars(s, f, [[-10, 11.4, 20]], '#fff', 3.4); front(s, [-44.5, 8.6, 9], rrect(0, 0, 7, 27, 1.4), 1.6, 'black'); brick(s, [41, 0, 9], [7, 17, 27], 3, 'black');
  } },
  radiation: { label: '辐射', hover: blink('mark'), draw(s) { const { f } = sign(s, circle(0, 0, 31)); s.part('mark', () => { for (const a of [30, 150, 270]) s.decal(f, annular(20, 12.6, a - 30, a + 30), '#fff'); s.decal(f, circle(0, 0, 4), '#fff'); }); s.decal(f, [circle(0, 0, 26.4), circle(0, 0, 24.4)], '#fff'); } }
};
