// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Sport, games, health and what one wears.
import { shift, poly, rrect, circle, curve, profile, move, soften } from './geometry.mjs';
import { top, left, right, INK, LOW, heart, plus, round, slab, sit, rod, brick, turned, lathe, front, flat, sign, tick, star, annular, hoop, wrap, swing } from './parts.mjs';
import { up, lift, float, hop, onFloor, rise, again } from './hover.mjs';

// Glass vessels of one size in a row, each [x, y, z, h, mat], filled up to h; and one by itself. corners: as `lathe`, from the foot; cut: the radius at h.
const tubes = (s, all, r, l, foot = [[0, 0], [r, 1, r * .9]]) => s.acrylic(() => { for (const [x, y, z, h, mat] of all) { lathe(s, [x, y, z + .8], [...foot.map(([a, b, c]) => c ? [a - 1.2, b, c] : [Math.max(0, a - 1.2), b]), [r - 1.2, h]], mat); s.decal(top(x, y, z + h + .8), circle(0, 0, r - 1.2), s.M.lite[mat === 'lite' ? 'L' : 'T']); } }, () => all.flatMap(([x, y, z]) => s.turn(top(x, y, z), turned([...foot, [r, l], [r + 1.6, l], [r + 1.6, l + 2.6]]), 'acrylic')), { clear: .62, frost: .35 });
const tube = (s, at, r, l, h, mat = 'main', foot) => tubes(s, [[...at, h, mat]], r, l, foot);


const musicNote = swing([0, 4, 14], (s) => { const f = [0, 4, 9]; front(s, f, poly([[-17, 12, 1], [-17, 62, 3], [25, 71, 3], [25, 20, 1], [19, 20, 1], [19, 54, 1], [-11, 47.6, 1], [-11, 12, 1]]), 9, 'main'); front(s, [-20, 6, 20], circle(0, 0, 10.4), 11, 'black'); front(s, [16, 6, 27], circle(0, 0, 10.4), 11, 'black'); s.decal(left(0, 4, 9), poly([[-11, 51, 1], [-11, 55.6, 1], [19, 62, 1], [19, 57.4, 1]]), '#fff'); });
const medalBody = swing([0, 0, 15], (s) => { const f = left(0, 4.5, 36); s.form(shift(f, -5), poly([[8, 46, 1.4], [22, 46, 1.4], [5, 10, 1], [-9, 10, 1]]), 3, 'lite'); s.form(shift(f, -2), poly([[-22, 46, 1.4], [-8, 46, 1.4], [9, 10, 1], [-5, 10, 1]]), 3, 'black'); s.form(f, circle(0, 0, 23), 9, 'main', { hatch: 'right' }); s.decal(f, [circle(0, 0, 18.6), circle(0, 0, 16.4)], s.M.lite.T); s.decal(f, star(11), '#fff'); }, 'y');
export const PLAY = {
  dice: { label: '骰子', hover: hop('one', 'two'), draw(s) {
    const t = slab(s, 84, 76, 26), pips = (pl, h, n, c) => s.decal(pl, { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 0]] }[n].map(([u, v]) => circle(u * h, v * h, h * .4)), c), die = ([x, y], k, m, c, n) => { brick(s, [x, y, 9], [k, k, k], k * .2, m); pips(top(x, y, 9 + k), k * .24, n[0], c); pips(left(x, y + k / 2, 9 + k / 2), k * .24, n[1], c); pips(right(x + k / 2, y, 9 + k / 2), k * .24, n[2], c); }; s.part('one', () => die([-9, -9], 38, 'main', '#fff', [5, 3, 2])); s.part('two', () => die([20, 17], 24, 'white', INK, [3, 1, 4]));
  } },
  pill: { label: '胶囊', hover: float('pill'), draw(s) {
    const t = slab(s, 98, 52, 25); sit(s, t, [[0, 0, [62, 20]], () => [s.turn(right(-38, 0, 27), profile([0, 0], [[10, 0], [18, 8], [18, 18]], [[18, 39]]), 'main', { hatch: true }), s.turn(right(1, 0, 27), profile([18, 0], [[18, 21]], [[18, 31], [10, 39], [0, 39]]), 'white')], 'pill']);
  } },
  pills: { label: '药瓶', hover: hop('tablet', 'capsule'), draw(s) {
    const t = slab(s, 84, 66, 26); sit(s, t, [[-10, -10, 18], () => [rod(s, [-10, -10, 9], 18, 40, 'main'), rod(s, [-10, -10, 49], 15, 4, 'black'), rod(s, [-10, -10, 53], 19, 13, 'white')]]); wrap(s, [-10, -10, 18], 18, rrect(-17, -12, 34, 24, 3), '#fff'); wrap(s, [-10, -10, 18], 18, plus(0, 0, 8, 2.7), s.M.C); s.part('tablet', () => { rod(s, [26, 6, 9], 9, 5, 'white'); s.decal(top(26, 6, 14), rrect(-7, -.9, 14, 1.8, .9), s.M.C); }); s.part('capsule', () => { s.turn(right(-2, 23, 15), profile([0, 0], [[3.4, 0], [6, 2.6], [6, 6]], [[6, 12]]), 'black'); s.turn(right(10, 23, 15), profile([6, 0], [[6, 6]], [[6, 9.4], [3.4, 12], [0, 12]]), 'lite'); });
  } },
  'test-tube': { label: '试管', hover: again(rise('bubble0', 'bubble1'), 150), draw(s) {
    const t = round(s, 30); sit(s, t, [[0, 0, 17], () => lathe(s, [0, 0, 9], [[19, 0], [17, 6, 4], [12, 10]], 'black'), undefined, LOW, 'plain']); tube(s, [0, 0, 19], 11, 53, 29, 'main', [[11, 0]]); s.part('bubble0', () => flat(s, [0, 0, 36], circle(-4, 2, 3), '#fff')); s.part('bubble1', () => flat(s, [0, 0, 30], circle(4, -1, 2), s.M.lite.L));
  } },
  'test-tubes': { label: '试管架', hover: lift('tubes'), draw(s) {
    const t = slab(s, 92, 46, 22); sit(s, t, [[0, 0, [72, 20]], () => [brick(s, [0, 0, 9], [74, 24, 6], 2, 'black'), ...[-34, 34].map((x) => brick(s, [x, 0, 15], [5, 20, 28], .6, 'black'))]]); s.part('tubes', () => tubes(s, [[-20, 0, 16, 26, 'main'], [0, 0, 16, 16, 'lite'], [20, 0, 16, 32, 'main']], 7.4, 44)); front(s, [-37, 11, 36], rrect(0, 0, 74, 9, 3), 3, 'white'); 
  } },
  beaker: { label: '烧杯', hover: again(rise('bubble0', 'bubble1', 'bubble2'), 150), draw(s) {
    const t = round(s, 33); s.acrylic(() => { sit(s, t, [[0, 0, 21], () => lathe(s, [0, 0, 10], [[19.6, 0], [21.6, 2, 2], [21.6, 25]], 'main')]); s.decal(top(0, 0, 35), circle(0, 0, 21.6), s.M.lite.T); }, () => s.turn(top(0, 0, 9), turned([[21, 0], [23, 2, 2], [23, 46], [25, 46], [25, 49]]), 'acrylic'), { clear: .62, frost: .35 }); for (let i = 0; i < 5; i++) wrap(s, [0, 0, 18 + i * 8], 23, rrect(0, -1.2, i % 2 ? 7 : 11, 2.4, .6), i < 2 ? '#fff' : INK, { turn: 26, low: true }); [[-10, 24, 3.4], [-2, 16, 2.4], [-14, 14, 2]].forEach(([u, z, r], i) => s.part(`bubble${i}`, () => flat(s, [0, 0, z], circle(u, -10, r), i ? s.M.lite.L : '#fff')));
  } },
  bandage: { label: '创可贴', hover: float('strip'), draw(s) {
    const t = slab(s, 102, 54, 26); sit(s, t, [[0, 0, [84, 26]], () => s.form(top(0, 0, 16), rrect(-43, -15, 86, 30, 15), 7, 'main', { hatch: 'right' }), 'strip']); s.part('strip', () => { s.form(top(0, 0, 18), rrect(-14, -15, 28, 30, 1.4), 2, 'white'); s.decal(top(0, 0, 18), [-6, 0, 6].flatMap((u) => [-6, 0, 6].map((v) => circle(u, v, 1.5))), s.M.C); s.decal(top(0, 0, 16), [-33, -25, 25, 33].flatMap((u) => [-4, 4].map((v) => circle(u, v, 1.5))), '#fff'); });
  } },
  'hospital-bed': { label: '病床', hover: hop('pillow'), draw(s) {
    const t = slab(s, 98, 58, 23); for (const [x, y] of [[-32, -14], [32, -14], [-32, 14], [32, 14]]) { rod(s, [x, y, 13], 1.8, 10, 'black'); s.form(left(x, y + 2, 9), circle(0, 4, 4), 4, 'black'); } front(s, [-41, 17, 20], rrect(0, 0, 4, 34, 2), 34, 'black'); brick(s, [0, 0, 22], [78, 34, 6], 3, 'black'); brick(s, [0, 0, 28], [76, 32, 8], 5, 'white'); s.part('pillow', () => brick(s, [-28, 0, 36], [15, 22, 5], 4, 'lite')); brick(s, [13, 0, 28], [50, 34, 11], 5, 'main'); brick(s, [-10, 0, 37], [8, 34, 3.4], 1.6, 'white'); front(s, [37, 17, 20], rrect(0, 0, 4, 24, 2), 34, 'black'); s.decal(top(16, 0, 39), plus(0, 0, 9, 3), '#fff');
  } },
  'hospital-cross': { label: '医疗', hover: lift('cross'), draw(s) { const { f } = sign(s, plus(0, 0, 30, 11.4, 5), { r: 30, d: 10, name: 'cross' }); s.part('cross', () => s.decal(f, rrect(-15, -2.4, 30, 4.8, 2.4), '#fff')); s.part('cross', () => s.decal(f, rrect(-2.4, -15, 4.8, 30, 2.4), '#fff')); } },
  'weight-scale': { label: '体重秤', hover: { hold: [0], draw: ([h]) => ({ needle: onFloor(42 * h, 8.66, -25.6) }) }, draw(s) {
    const t = slab(s, 82, 82, 24); sit(s, t, [[0, 0, [60, 60]], () => [brick(s, [0, 0, 9], [56, 56, 4], 9, 'black'), brick(s, [0, 0, 13], [64, 64, 9], 14, 'main')]]); s.recess(top(0, 0, 22), circle(0, -16, 12), 1.4, 'main', s.M.white.L, { shade: 'white' }); s.stroke(top(0, 0, 20.6), 'M-8.6 -18L-6.4 -17.4M0 -25V-22.4M8.6 -18L6.4 -17.4', INK, 2); s.part('needle', () => s.stroke(top(0, 0, 20.6), 'M0 -10L-3.6 -19', s.M.C, 2.6)); for (const d of [-1, 1]) s.form(top(d * 12, 0, 23.4), rrect(-7, 1, 14, 25, 7), 1.4, 'white');
  } },
  backpack: { label: '书包', hover: lift('pack'), draw(s) {
    const t = slab(s, 72, 56, 24); s.part('pack', () => { front(s, [0, -2, 62], hoop(8, 4.4, 0, 180), 6, 'black'); front(s, [0, 13, 9], curve([-25, 7], [[-25, 38]], [[-25, 52], [-15, 60], [0, 60]], [[15, 60], [25, 52], [25, 38]], [[25, 7]], [[25, 2], [22, 0], [18, 0]], [[-18, 0]], [[-22, 0], [-25, 2], [-25, 7]]), 28, 'main'); const f = left(0, 13, 9); s.decal(f, rrect(-25, 36.5, 50, 3, 0), '#fff'); s.decal(right(25, 0, 9), rrect(-13, 36.5, 28, 3, 0), s.M.white.R); s.form(shift(f, 6), rrect(-18, 4, 36, 25, 8), 6, 'white'); s.decal(shift(f, 6), rrect(-12, 20, 24, 2.6, 1.3), INK); s.decal(shift(f, 6), rrect(5, 13, 3, 8, 1.5), s.M.C); s.form(shift(f, 1.6), rrect(9, 32, 4, 9, 2), 1.6, 'black'); s.form(right(28, 0, 9), rrect(-9, 5, 18, 22, 7), 4, 'black'); });
  } },
  vote: { label: '投票', hover: { hold: [0], draw: ([h]) => ({ ballot: up(-4 * h) }) }, draw(s) {
    const t = slab(s, 72, 56, 22), paper = (h) => { s.form(left(-15, 1, 46), rrect(0, h, 30, 34 - h, 3), 2, 'white'); s.decal(left(-15, 1, 46), move(tick(8.4), 15, 20), s.M.C); }; sit(s, t, [[0, 0, [50, 34]], () => brick(s, [0, 0, 9], [52, 36, 34], 6, 'main')]); brick(s, [0, 0, 43], [58, 42, 6], 7, 'black'); s.decal(top(0, 0, 49), rrect(-19, -2.4, 38, 4.8, 2.4), s.M.lite.R); s.part('ballot', () => paper(3)); const f = left(-26, 18, 9); s.decal(f, rrect(10, 15, 32, 4, 2), '#fff'); s.decal(f, rrect(10, 8, 20, 4, 2), s.M.lite.L);
  } },
  disc: { label: '光盘', hover: { loop: 1800, draw: (_, t) => ({ disc: onFloor(180 * t / 1800, 0, -19) }) }, draw(s) {
    const t = round(s, 39); sit(s, t, [[0, 0, 12], () => [rod(s, [0, 0, 9], 13, 5, 'black'), rod(s, [0, 0, 14], 4.6, 9, 'black')], undefined, LOW, 'plain']);
    s.form(top(0, 0, 19), circle(0, 0, 32), 3, 'main', { holes: [circle(0, 0, 5)], hatch: [] }); s.part('disc', () => { s.decal(top(0, 0, 19), [[-28, 8], [152, 188]].map(([a, b]) => annular(29.4, 15, a, b)), '#fff'); s.decal(top(0, 0, 19), [[16, 34], [196, 214]].map(([a, b]) => annular(29.4, 15, a, b)), s.M.lite.L); s.decal(top(0, 0, 19), [annular(12, 4.6, 0, 180), annular(12, 4.6, 180, 360)], '#fff'); });
    rod(s, [0, 0, 19], 4.4, 4, 'black');
  } },
  tickets: { label: '票券', hover: { hold: [0, 70], draw: ([a, b]) => ({ back: up(3 * a), front: up(1.6 * b) }) }, draw(s) {
    const t = slab(s, 90, 46, 22), c = soften(curve([0, 0], [[0, 12]], [[6, 12], [6, 22], [0, 22]], [[0, 34]], [[62, 34]], [[62, 22]], [[56, 22], [56, 12], [62, 12]], [[62, 0]], [[0, 0]]), 2.4); sit(s, t, [[0, 2, [56, 18]], () => brick(s, [0, 0, 9], [48, 22, 5], 6, 'black'), undefined, LOW, 'plain']); s.part('back', () => front(s, [-22, -4, 24], c, 5, 'white')); s.part('front', () => { front(s, [-36, 7, 13], c, 5, 'main'); const f = left(-36, 7, 13); s.decal(f, [6, 13, 20, 27].map((v) => rrect(42, v - 1.6, 2, 4.4, 1)), '#fff'); s.decal(f, move(star(9), 24, 17), '#fff'); });
  } },
  pyramid: { label: '金字塔', hover: lift('cap'), draw(s) {
    const t = slab(s, 86, 86, 22), P = (x, y, z) => { const [u, v] = [(x - y) * .866, (x + y) * .5 - z]; return [u, -v, .8]; }, tier = (a, b, z, h, [l, r]) => { const n = (k, w) => [P(-k, k, w), P(k, k, w), P(k, -k, w)], A = n(a, z), B = n(b, z + h); flat(s, [0, 0, 0], poly([A[0], A[1], B[1], B[0]]), l); flat(s, [0, 0, 0], poly([A[1], A[2], B[2], B[1]]), r); }; sit(s, t, [[0, 0, [58, 58]], () => brick(s, [0, 0, 9], [64, 64, 3], 3, 'black')]); const M = s.M; tier(31, 20.5, 12, 20, [M.main.L, M.main.R]); tier(20.5, 11, 32, 18, ['#fff', M.white.right[1]]); s.part('cap', () => tier(11, .4, 50, 20, [M.main.L, M.main.R])); s.see([0, -72]);
  } }
};
