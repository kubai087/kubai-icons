// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Food, drink and the kitchen.
import { shift, poly, rrect, circle, curve, soften } from './geometry.mjs';
import { top, left, right, INK, round, slab, sit, rod, brick, lathe, front, aside, cabinet, drop, scribe, swing, through } from './parts.mjs';
import { up, lift, float, nudge, blink, turnTo, again, flow } from './hover.mjs';

const cookerLid = swing([0, -26, 33], (s) => { lathe(s, [0, 0, 33], [[28, 0], [28, 4, 2], [20, 14, 10], [0, 16]], 'main'); brick(s, [0, 0, 48], [22, 8, 5], 4, 'black'); }, 'x');
export const FOOD = {
  milk: { label: '牛奶', hover: float('milk'), draw(s) {
    const t = round(s, 30); sit(s, t, [[0, 0, [30, 30]], () => { const a = brick(s, [0, 0, 9], [30, 30, 40], 3, 'main'); front(s, [0, 15, 9], rrect(-15, 10, 30, 20, 0), .4, 'white'); aside(s, [15, 0, 9], rrect(-15, 10, 30, 20, 0), .4, 'white'); return [a, aside(s, [15, 0, 49], poly([[-15, 0, 1], [15, 0, 1], [2, 17, 1], [-2, 17, 1]]), 30, 'white'), aside(s, [15.4, 0, 64], rrect(-2.4, 0, 4.8, 8, 1), 30.8, 'black')]; }, 'milk']); s.part('milk', () => s.decal(left(0, 15.4, 29), drop(7), s.M.C));
  } },
  'coffee-machine': { label: '咖啡机', hover: lift('cup'), draw(s) {
    const t = slab(s, 62, 64); sit(s, t, [[0, 0, [44, 48]], () => [brick(s, [0, 0, 9], [44, 48, 8], 6, 'black'), brick(s, [0, -14, 17], [44, 20, 30], 5, 'main'), brick(s, [0, 0, 45], [44, 48, 18], 8, 'main')]]); const f = left(-22, 24, 45); s.recess(f, rrect(6, 5, 20, 8, 2.5), 1.4, 'main', INK, { shade: 'plain' }); for (const u of [32, 38.4]) s.form(shift(f, 1), circle(u, 9, 2.4), 1, 'white'); rod(s, [0, 10, 39], 6, 6, 'black');
    s.recess(top(-18, 0, 17), rrect(0, 0, 36, 20, 4), 1.4, 'black', s.M.lite.L, { shade: 'main' }); s.part('cup', () => { lathe(s, [0, 10, 17], [[7, 0], [9, 13]], 'white'); s.recess(top(0, 10, 30), circle(0, 0, 7.4), 1.4, 'white', s.M.C, { shade: 'main' }); });
  } },
  toaster: { label: '烤面包机', hover: { hold: [0, 80], draw: ([a, b]) => ({ toast0: up(4 * a), toast1: up(4 * b) }) }, draw(s) {
    const t = slab(s, 78, 54); sit(s, t, [[0, 0, [62, 36]], () => [brick(s, [0, 0, 9], [58, 32, 4], 8, 'black'), brick(s, [0, 0, 13], [62, 36, 32], 12, 'main')]]);
    const bread = (y, i) => { s.recess(top(-25, y - 4.4, 45), rrect(0, 0, 50, 8.8, 4), 3, 'main', INK, { shade: 'plain' }); s.slide(`toast${i}`, [0, -1], 5, (more) => front(s, [-20, y + 2.6, 43 - more], soften(curve([0, 0], [[0, 12 + more]], [[-4, 20 + more], [4, 24 + more], [10, 24 + more]], [[30, 24 + more]], [[36, 24 + more], [44, 20 + more], [40, 12 + more]], [[40, 0]], [[0, 0]]), 2), 5.4, i ? 'white' : 'lite')); }; bread(-8, 0); bread(8, 1);
    s.form(right(33, 0, 13), rrect(-5, 15, 10, 5, 2), 2, 'black'); s.decal(left(-31, 18, 13), rrect(12, 8, 24, 3.4, 1.7), '#fff');
  } },
  microwave: { label: '微波炉', hover: blink('glow'), draw(s) {
    const f = cabinet(s, [74, 36, 44], 7); s.recess(f, rrect(5, 6, 46, 32, 6), 2, 'main', INK, { shade: 'plain' }); s.part('glow', () => s.decal(shift(f, -2), rrect(11, 12, 34, 20, 4), s.M.main.R)); s.decal(shift(f, -2), rrect(17, 13.4, 22, 3.4, 1.7), '#fff'); s.form(shift(f, 2), rrect(53, 9, 3.6, 26, 1.8), 2, 'white'); s.form(shift(f, 1.6), circle(65, 30, 4.6), 1.6, 'white'); s.decal(f, [0, 1, 2].map((i) => rrect(61, 9 + i * 5, 8, 2.4, 1.2)), '#fff');
  } },
  fridge: { label: '冰箱', hover: blink('light'), draw(s) {
    const f = cabinet(s, [40, 38, 78], 8, 'main', 18); s.decal(f, rrect(4, 48, 32, 1.8, .9), s.M.main.R); s.form(shift(f, 1.6), rrect(10.6, 54, 3.4, 14, 1.7), 1.6, 'white'); s.form(shift(f, 1.6), rrect(10.6, 24, 3.4, 18, 1.7), 1.6, 'white'); s.recess(f, rrect(19, 21, 14, 17, 3), 1.6, 'main', INK, { shade: 'plain' }); s.part('light', () => s.decal(shift(f, -1.6), rrect(22, 31, 8, 3, 1.5), s.M.lite.L)); s.decal(f, rrect(22, 58, 11, 2.6, 1.3), '#fff');
  } },
  oven: { label: '烤箱', hover: blink('glow'), draw(s) {
    const f = cabinet(s, [62, 42, 58], 8); s.recess(f, rrect(8, 6, 46, 30, 6), 2, 'main', INK, { shade: 'plain' }); s.part('glow', () => s.decal(shift(f, -2), rrect(14, 11, 34, 3, 1.5), s.M.C)); s.decal(shift(f, -2), rrect(14, 24, 34, 1.6, .8), s.M.lite.L); s.form(shift(f, 2.2), rrect(12.6, 39.4, 41, 3.6, 1.8), 2.2, 'white'); for (const u of [14, 25.4, 49]) s.form(shift(f, 1.8), circle(u, 50, 3.6), 1.8, 'white'); s.decal(f, rrect(32, 47.6, 11, 5, 1.6), INK);
  } },
  'air-fryer': { label: '空气炸锅', hover: nudge('drawer', -3, 1.7), draw(s) {
    const t = round(s, 34); sit(s, t, [[0, 0, 24], () => [rod(s, [0, 0, 9], 23, 3, 'black'), lathe(s, [0, 0, 12], [[24, 0], [25, 26, 10], [21, 46, 8], [14, 48]], 'main')]]); s.recess(top(0, 0, 60), circle(0, 0, 12), 1.6, 'main', INK, { shade: 'plain' }); s.decal(top(0, 0, 58.4), circle(0, 0, 4), s.M.lite.L);
    s.part('drawer', () => { front(s, [-15, 22, 15], rrect(0, 0, 30, 24, 7), 8, 'white'); front(s, [-4, 31, 23], rrect(0, 0, 8, 9, 3.4), 9, 'black'); });
  } },
  'rice-cooker': { label: '电饭煲', redraw: { lid: cookerLid }, hover: turnTo('lid', 6), draw(s) {
    const t = round(s, 34); sit(s, t, [[0, 0, 26], () => lathe(s, [0, 0, 9], [[22, 0], [27, 4, 5], [27, 24]], 'white')]); front(s, [-10, 27, 14], rrect(0, 0, 20, 14, 5), 5, 'black'); s.decal(left(-10, 27, 14), rrect(5, 7, 10, 2.4, 1.2), s.M.lite.L); s.decal(left(-10, 27, 14), circle(10, 3.6, 1.5), '#fff');
    s.recess(top(0, 0, 33), circle(0, 0, 23), 3, 'white', INK, { shade: 'plain' }); s.part('lid', () => cookerLid(s));
  } },
  'range-hood': { label: '油烟机', hover: again(flow(['air'], 0, -5), 100), draw(s) {
    const t = slab(s, 74, 58); brick(s, [0, -25, 9], [58, 4, 74], 2, 'white'); sit(s, t, [[0, 0, [52, 36]], () => brick(s, [0, 0, 9], [52, 36, 6], 6, 'black')]); for (const x of [-13, 13]) s.recess(top(x, 0, 15), circle(0, 0, 8), 1.4, 'black', s.M.C, { shade: 'main' });
    s.part('air', () => { for (const x of [-13, 13]) scribe(s, left(x, 7, 16), 'M0 0C-4 -4 4 -8 0 -12', s.M.lite.L, 3); }); const z = 44; brick(s, [0, 0, z], [58, 40, 6], 4, 'white'); s.form(left(0, 15, z + 6), poly([[-27, 0, 2], [-11, 14, 3], [11, 14, 3], [27, 0, 2]]), 30, 'main', { hatch: 'right' }); brick(s, [0, 0, z + 20], [20, 20, 18], 3, 'main'); s.decal(left(-29, 20, z), [circle(24, 3, 1.3), circle(29, 3, 1.3), circle(34, 3, 1.3)], INK);
  } },
  dishwasher: { label: '洗碗机', hover: nudge('rack', -3.4, 2), draw(s) {
    const f = cabinet(s, [56, 42, 62], 8); s.recess(f, rrect(8, 6, 40, 42, 5), 4, 'main', INK, { shade: 'plain' }); through(s, f, rrect(8, 6, 40, 42, 5), 5, () => s.part('rack', () => { for (const [u, r] of [[18, 7.6], [28, 7.6], [38, 7.6]]) s.form(shift(f, -1), circle(u, 22, r), 2, 'white'); s.form(shift(f, -.6), rrect(10, 11, 36, 5, 2), 2.4, 'lite'); })); s.decal(f, rrect(10, 53, 16, 3, 1.5), '#fff'); for (const u of [40, 47]) s.form(shift(f, 1.2), circle(u, 54.4, 2.4), 1.2, 'white');
  } }
};
