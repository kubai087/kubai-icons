// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Rooms, furniture and what runs a household.
import { shift, poly, rrect, circle, curve, profile, move, soften } from './geometry.mjs';
import { top, left, right, INK, LOW, ribbon, spin, slice, raise, round, slab, sit, rod, brick, turned, lathe, ball, front, wire, sign, cabinet, wallOf, drop, flame, bellish, scribe, girdle, wrap, hoop, pipe, swing, inside, spinning, UP } from './parts.mjs';
import { n2, bump, by, up, along, lift, float, nudge, hop, blink, tap, turnTo, rise, press, again, turning, flow } from './hover.mjs';

// Four blades around a hub, on a plane.
const blades = (r, n = 4) => Array.from({ length: n }, (_, i) => soften(curve([0, 0], [[r * .1, r * .5], [r * .05, r * .9], [r * .35, r * .95]], [[r * .75, r * .85], [r * .6, r * .2], [0, 0]]), .6).map((g) => ({ ...g, p: g.p.map(([u, v]) => { const a = i * 2 * Math.PI / n; return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]; }) })));
// The blades of `fan` and of `ceiling-fan`, turned by an angle in degrees.
function fanned(s, angle = 0) { for (const b of blades(22)) s.form(left(0, 7.4, 52), spinning(b, -angle), 1.4, 'main', { hatch: [] }); }

const washingMachineWater = swing([0, 21, 34], (s) => { const f = left(0, 21, 9); s.decal(shift(f, -.6), curve([-20, 6], [[-20, 26]], [[-12, 31], [-6, 20], [2, 25]], [[10, 30], [14, 26], [20, 24]], [[20, 6]], [[-20, 6]]), s.M.lite.L); });
const wardrobeDoor = swing([-19.6, 16, 0], (s) => { const f = left(-28, 16, 13); s.form(shift(f, 1.4), rrect(8.4, 5.4, 19.6, 57, 3), 1.4, 'white'); s.form(shift(f, 3), rrect(23, 28, 2.6, 12, 1.3), 1.6, 'black'); }, 'z');
const openLeaf = swing([-17, -5, 0], (s) => { const f = right(-13, -5, 10); s.form(f, rrect(-30, 0, 30, 67, 2.4), 4, 'main', { hatch: [] }); s.decal(f, rrect(-25, 36, 20, 24, 3), s.M.main.R); s.form(shift(f, 2.4), circle(-25, 30, 3), 2.4, 'black'); }, 'z');
const doorLever = swing([14.4, 1.6, 44], (s) => { const g = left(-26, 1.6, 9); s.form(shift(g, 3.4), ribbon([[40.4, 35], [31, 35]], 3.6), 1.8, 'black'); });
const switchKey = swing([0, 4.5, 39], (s) => { const f = left(0, 4.5, 39); s.form(shift(f, 2.2), rrect(-13, -17, 26, 34, 4.6), 4, 'white'); s.decal(shift(f, 2.2), rrect(-1.2, 5, 2.4, 7, 1.2), s.M.C); s.decal(shift(f, 2.2), [circle(0, -8, 3.6), circle(0, -8, 1.8)], INK); }, 'x');
function secondHand(s, angle = 0) { const a = angle * Math.PI / 180; s.stroke(left(0, 3.4, 41), `M0 0L${n2(15 * Math.sin(a))} ${n2(15 * Math.cos(a))}`, INK, 3); }
const timerKnob = swing([0, 0, 32], (s) => { brick(s, [0, 0, 32], [34, 9, 12], 4, 'black'); s.decal(top(0, 0, 44), rrect(-13, -1.4, 10, 2.8, 1.4), '#fff'); }, 'z');
export const HOME = {
  'air-conditioner': { label: '空调', hover: again(flow(['air0', 'air1', 'air2'], -2, 4.4), 100), draw(s) {
    const { f } = wallOf(s, 74, 66); const [k] = s.form(shift(f, 12), rrect(-32, 32, 64, 25, 7), 12, 'main', { hatch: 'right' }), g = shift(f, 12); s.recess(g, rrect(-27, 35.4, 54, 4.6, 2.3), 1.4, 'main', INK, { shade: 'plain' }); s.decal(g, rrect(16, 49, 10, 2.4, 1.2), '#fff'); s.decal(g, circle(-26, 50, 1.6), '#fff');
    [-20, 0, 20].forEach((u, i) => s.part(`air${i}`, () => s.stroke(shift(f, 8), `M${u} 27C${u - 4} 22 ${u + 4} 18 ${u} 12`, s.M.lite.R, 3.6)));
  } },
  'air-purifier': { label: '空气净化器', hover: again(flow(['air'], 0, -5), 100), draw(s) {
    const t = round(s, 29); sit(s, t, [[0, 0, 19], () => [rod(s, [0, 0, 9], 18, 3, 'black'), lathe(s, [0, 0, 12], [[20, 0], [20, 52, 4], [18, 54]], 'main')]]); for (let i = 0; i < 4; i++) girdle(s, top(0, 0, 12), 20, 8 + i * 6, 10 + i * 6, '#fff'); s.recess(top(0, 0, 66), circle(0, 0, 15), 2, 'main', INK, { shade: 'plain' }); s.part('air', () => { rod(s, [0, 0, 64], 8, 1.4, 'white'); scribe(s, left(0, 0, 70), 'M-7 0C-10 -4 -4 -7 -7 -11M7 0C4 -4 10 -7 7 -11', s.M.C, 3); }); s.see([0, -85]);
  } },
  fan: { label: '风扇', redraw: { blades: fanned }, hover: turning('blades', 1500), draw(s) {
    const t = round(s, 27); sit(s, t, [[0, 0, 14], () => [rod(s, [0, 0, 9], 15, 4, 'black'), rod(s, [0, 0, 13], 3, 18, 'black')], undefined, LOW, 'plain']); s.form(left(0, 3, 52), circle(0, 0, 9), 12, 'black'); s.form(left(0, 8, 52), circle(0, 0, 29), 7, 'main', { hatch: 'right' }); s.recess(left(0, 8, 52), circle(0, 0, 25.4), 2, 'main', s.M.white.L, { shade: 'white' }); s.part('blades', () => fanned(s)); s.form(left(0, 8.6, 52), circle(0, 0, 5), 3, 'white');
  } },
  'washing-machine': { label: '洗衣机', redraw: { water: washingMachineWater }, hover: { loop: 1800, draw: (_, t) => ({ water: { angle: n2(12 * Math.sin(t / 1800 * Math.PI * 2)) } }) }, draw(s) {
    const t = slab(s, 74, 60); sit(s, t, [[0, 0, [56, 42]], () => brick(s, [0, 0, 9], [56, 42, 62], 9, 'main')]); const f = left(0, 21, 9); s.form(shift(f, 2.4), circle(0, 25, 19), 2.4, 'white'); const d = s.recess(shift(f, 2.4), circle(0, 25, 14.4), 3, 'white', INK, { shade: 'plain' }); s.raw(`<g clip-path="${s.clip(d)}">${s.group(() => s.part('water', () => washingMachineWater(s)))}</g>`); s.decal(f, rrect(-18.4, 51, 15, 5, 2), '#fff'); s.form(shift(f, 1.8), circle(17, 53, 4), 1.8, 'white'); s.decal(f, circle(6, 53, 1.6), '#fff');
  } },
  'robot-vacuum': { label: '扫地机', hover: { hold: [0], draw: ([h]) => ({ robot: by(-3 * h, 1.73 * h), 'robot-pool': by(-3 * h, 1.73 * h) }) }, draw(s) {
    const t = round(s, 38); sit(s, t, [[0, 0, 28], () => [rod(s, [0, 0, 9], 27, 3, 'black'), rod(s, [0, 0, 12], 29, 10, 'main')], 'robot']); s.part('robot', () => { s.decal(top(0, 0, 22), [circle(0, 0, 25), circle(0, 0, 23.4)], s.M.lite.T); rod(s, [-4, -4, 22], 10, 5, 'white'); rod(s, [-4, -4, 27], 6, 1.4, 'black'); s.decal(top(0, 0, 22), circle(13, 13, 3), '#fff'); front(s, [-10, 27.6, 14], rrect(0, 0, 14, 4, 2), 2, 'black'); });
  } },
  heater: { label: '取暖器', hover: again(flow(['heat0', 'heat1', 'heat2'], 0, -5), 100), draw(s) {
    const t = slab(s, 84, 36, 18); [-20, 0, 20].forEach((u, i) => s.part(`heat${i}`, () => { scribe(s, left(u, 0, 62), 'M0 0C-4 -4 4 -8 0 -13', s.M.C, 3.4); })); s.see([-18, -90]); sit(s, t, [[0, 0, [64, 14]], () => [brick(s, [-22, 0, 9], [6, 16, 7], 2, 'black'), brick(s, [22, 0, 9], [6, 16, 7], 2, 'black'), ...[0, 1, 2, 3, 4, 5].map((i) => brick(s, [-26 + i * 10.4, 0, 14], [9, 14, 42], 4, i === 5 ? 'white' : 'main'))]]); s.form(left(0, 9, 14), circle(26, 8, 4), 3, 'black');
  } },
  'water-heater': { label: '热水器', hover: blink('lamp'), draw(s) {
    const { f } = wallOf(s, 56, 82, { r: 12 }); for (const u of [-9, 9]) rod(s, [u, 4, 9], 2.4, 30, u < 0 ? 'black' : 'lite'); s.form(shift(f, 15), rrect(-19, 22, 38, 52, 15), 15, 'main', { hatch: 'right' }); const g = shift(f, 15); s.recess(g, circle(0, 54, 9), 1.6, 'main', INK, { shade: 'plain' }); s.part('lamp', () => s.decal(shift(g, -1.6), flame(5).map((e) => ({ ...e, p: e.p.map(([u, v]) => [u, v + 54]) })), s.M.lite.L)); s.decal(g, rrect(-8, 33, 16, 2.6, 1.3), '#fff');
  } },
  'water-purifier': { label: '净水器', hover: lift('glass'), draw(s) {
    const t = slab(s, 60, 62), glass = () => s.part('glass', () => { lathe(s, [0, 9, 16], [[7, 0], [8.6, 16]], 'lite'); s.recess(top(0, 9, 32), circle(0, 0, 7), 1.6, 'lite', '#fff', { shade: 'white' }); }); sit(s, t, [[0, 0, [42, 46]], () => [brick(s, [0, 0, 9], [42, 46, 7], 7, 'black'), brick(s, [0, -13, 16], [42, 20, 48], 8, 'main'), glass(), rod(s, [0, 14, 40], 3.4, 12, 'white'), brick(s, [0, -1, 50], [42, 44, 16], 8, 'main')]]); s.decal(left(0, 21, 50), drop(5).map((e) => ({ ...e, p: e.p.map(([u, v]) => [u - 9, v + 8]) })), '#fff'); s.decal(left(0, 21, 50), [circle(4, 8, 1.8), circle(11, 8, 1.8)], s.M.lite.L);
  } },
  tv: { label: '电视', hover: blink('play'), draw(s) {
    const t = slab(s, 88, 36, 18); sit(s, t, [[-18, 2, [14, 12]], () => brick(s, [-18, 2, 9], [14, 12, 6], 3, 'black'), undefined, LOW, 'plain'], [[18, 2, [14, 12]], () => brick(s, [18, 2, 9], [14, 12, 6], 3, 'black'), undefined, LOW, 'plain']); const [k] = front(s, [-37, 6, 14], rrect(0, 0, 74, 48, 9), 8, 'black'), f = left(-37, 6, 14), h = s.recess(f, rrect(3.4, 3.4, 67.2, 41.2, 6.4), 1.4, 'black', s.M.C, { shade: 'main' }); s.raw(`<g clip-path="${s.clip(h)}">${s.group(() => s.decal(shift(f, -1.4), curve([0, 0], [[0, 14]], [[16, 26], [28, 6], [44, 16]], [[56, 24], [64, 20], [74, 14]], [[74, 0]], [[0, 0]]), s.M.lite.L))}</g>`); s.part('play', () => { s.decal(shift(f, -1.4), circle(37, 25, 9.6), '#fff'); s.decal(shift(f, -1.4), poly([[34, 20, 1], [34, 30, 1], [43, 25, 1]]), s.M.C); });
  } },
  radio: { label: '收音机', hover: { hold: [0], draw: ([h]) => ({ dial: along(-4.6 * h) }) }, draw(s) {
    const t = slab(s, 84, 42); wire(s, [26, -8, 48], 'M0 0L14 -32', INK, 2.6); s.see([44, -86]); sit(s, t, [[0, 0, [68, 26]], () => brick(s, [0, 0, 9], [68, 26, 42], 11, 'main')]); const f = left(-34, 13, 9); s.recess(f, circle(22.4, 20, 11.6), 2, 'main', INK, { shade: 'plain' }); s.form(shift(f, -.4), circle(22.4, 20, 5.4), 1.6, 'white'); s.recess(f, rrect(37, 24, 26, 10, 3), 1.4, 'main', s.M.white.L, { shade: 'white' }); s.part('dial', () => s.decal(shift(f, -1.4), rrect(52, 25, 1.8, 8, .9), INK)); for (const u of [42, 50, 58]) s.form(shift(f, 1.8), circle(u, 13, 3.2), 1.8, u === 58 ? 'black' : 'white'); front(s, [0, 2, 51], soften(curve([-20, 0], [[-20, 13]], [[20, 13]], [[20, 0]], [[15.6, 0]], [[15.6, 8.6]], [[-15.6, 8.6]], [[-15.6, 0]], [[-20, 0]]), 3), 4, 'black');
  } },
  speaker: { label: '音箱', hover: again({ play: 640, draw: (_, t) => ({ cone: by(-1.3 * (bump(t, 0, 300) + bump(t, 320, 300)), .75 * (bump(t, 0, 300) + bump(t, 320, 300))) }) }, 300), draw(s) {
    const f = cabinet(s, [42, 38, 74], 10, 'main', 18); s.recess(f, circle(21, 24, 12), 2.4, 'main', INK, { shade: 'plain' }); s.part('cone', () => s.turn({ ...shift(f, -1.6), o: [0, 17.4, 33] }, turned([[9, 0], [6.6, 2.4, 1], [0, 3]]), 'white')); s.recess(f, circle(21, 54, 8), 2, 'main', INK, { shade: 'plain' }); s.form(f, circle(21, 54, 4.2), 2, 'white'); s.decal(f, circle(30, 67, 1.6), '#fff');
  } },
  sofa: { label: '沙发', hover: hop('pillow0', 'pillow1'), draw(s) {
    const t = slab(s, 98, 60, 22); sit(s, t, [[0, 0, [82, 42]], () => [brick(s, [0, 0, 9], [70, 32, 4], 3, 'black'), brick(s, [0, -14, 13], [84, 14, 36], [6, 6, 0, 0], 'main'), brick(s, [-36.5, 7, 13], [11, 28, 24], [0, 0, 5, 5], 'main')]]); brick(s, [-15.5, 6.5, 13], [31, 27, 13], [0, 0, 3, 3], 'white'); brick(s, [15.5, 6.5, 13], [31, 27, 13], [0, 0, 3, 3], 'white'); for (const [x, m, i] of [[-16, 'black', 0], [16, 'lite', 1]]) s.part(`pillow${i}`, () => front(s, [x - 9, -1, 26], rrect(0, 0, 18, 15, 5), 6, m)); brick(s, [36.5, 7, 13], [11, 28, 24], [0, 0, 5, 5], 'main');
  } },
  armchair: { label: '扶手椅', hover: hop('pillow'), draw(s) {
    const t = slab(s, 72, 62, 22); sit(s, t, [[0, 0, [54, 44]], () => [brick(s, [0, 0, 9], [42, 34, 4], 3, 'black'), brick(s, [0, -15, 13], [54, 13, 42], [6, 6, 0, 0], 'main'), brick(s, [-21.5, 6.75, 13], [11, 30.5, 24], [0, 0, 5, 5], 'main')]]); brick(s, [0, 6, 13], [32, 29, 14], [0, 0, 3, 3], 'white'); s.part('pillow', () => front(s, [-9, -2.5, 27], rrect(0, 0, 18, 17, 5), 6, 'black')); brick(s, [21.5, 6.75, 13], [11, 30.5, 24], [0, 0, 5, 5], 'main');
  } },
  chair: { label: '椅子', hover: float('chair'), draw(s) {
    const t = slab(s, 60, 58, 22); sit(s, t, ...[[-15, -14], [15, -14], [-15, 14], [15, 14]].map(([x, y]) => [[x, y, 3], () => rod(s, [x, y, 9], 2.6, 24, 'black'), 'chair', LOW, 'plain']), [[0, 0, 1], () => [brick(s, [0, 0, 32], [40, 38, 7], [3, 3, 7, 7], 'main'), front(s, [-19, -12, 39], rrect(0, 0, 38, 36, [3, 3, 11, 11]), 6, 'main')], 'chair']); s.part('chair', () => { s.recess(left(-19, -12, 39), rrect(7, 15, 24, 9, 4.5), 2, 'main', s.M.white.L, { shade: 'white' }); brick(s, [0, 2, 39], [32, 27, 3], 5, 'white'); });
  } },
  bed: { label: '床', hover: hop('pillow0', 'pillow1'), draw(s) {
    const t = slab(s, 72, 88, 20); sit(s, t, [[0, 0, [56, 74]], () => [front(s, [-28, -33, 9], rrect(0, 0, 56, 36, 9), 5, 'black'), brick(s, [0, 2, 12], [54, 70, 9], 5, 'black'), brick(s, [0, 2, 21], [52, 68, 9], 7, 'white')]]); for (const [x, i] of [[-13, 0], [13, 1]]) s.part(`pillow${i}`, () => brick(s, [x, -22, 30], [20, 13, 6], 5, 'lite')); brick(s, [0, -5, 21], [54.6, 9, 13], [2, 2, 0, 0], 'white'); brick(s, [0, 17.75, 21], [54, 36.5, 12], [0, 0, 7, 7], 'main');
  } },
  table: { label: '表格', hover: lift('cell'), draw(s) {
    const t = slab(s, 92, 36, 18); sit(s, t, [[0, 2, [64, 10]], () => front(s, [-38, 6, 9], rrect(0, 0, 76, 62, 9), 9, 'main')]); const f = left(-38, 6, 9), cell = (c, r) => rrect(6 + c * 22, 6 + r * 13, 20, 11, 2.4);
    s.decal(f, rrect(6, 45, 64, 11, 2.4), INK); s.decal(f, [0, 1, 2].map((c) => rrect(10 + c * 22, 49.2, 9, 2.6, 1.3)), '#fff'); s.decal(f, [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => cell(c, r))), '#fff'); s.decal(f, [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => rrect(10 + c * 22, 10.3 + r * 13, c ? 7 : 11, 2.4, 1.2))), s.M.lite.L);
    s.part('cell', () => { s.form(shift(f, 2.2), rrect(28.6, 19.6, 21, 12, 2.8), 2.2, 'lite'); s.decal(shift(f, 2.2), rrect(33.2, 24.5, 11, 2.4, 1.2), '#fff'); });
  } },
  wardrobe: { label: '衣柜', redraw: { door: wardrobeDoor }, hover: turnTo('door', 30), draw(s) {
    const t = slab(s, 72, 50); sit(s, t, [[0, 0, [56, 32]], () => [brick(s, [0, 0, 9], [50, 26, 4], 2, 'black'), brick(s, [0, 0, 13], [56, 32, 66], 7, 'main')]]); const f = left(-28, 16, 13); inside(s, s.recess(f, rrect(7.4, 5, 43.6, 56, 4), 3, 'main', INK, { shade: 'plain' }), () => { s.decal(shift(f, -3), rrect(30, 52, 20, 2, 1), '#fff'); for (const [u, c] of [[33, s.M.lite.L], [39, '#fff'], [45, s.M.C]]) s.decal(shift(f, -2.6), rrect(u - 2, 22, 5, 28, 2), c); }); s.part('door', () => wardrobeDoor(s));
  } },
  lamp: { label: '台灯', hover: blink('glow'), draw(s) {
    const t = round(s, 30); s.part('glow', () => s.decal(top(0, 0, 9), circle(0, 0, 23), s.M.lite.T)); sit(s, t, [[0, 0, 12], () => [lathe(s, [0, 0, 9], [[13, 0], [12, 4, 3], [3, 6, 2], [2.6, 32]], 'black')], undefined, LOW, 'plain']); lathe(s, [0, 0, 40], [[25, 0], [14, 30]], 'main'); s.part('glow', () => rod(s, [0, 0, 40], 25.2, 3, 'white')); lathe(s, [0, 0, 43], [[24, 0], [14, 27]], 'main'); s.recess(top(0, 0, 70), circle(0, 0, 11), 2, 'main', '#fff', { shade: 'white' });
  } },
  'floor-lamp': { label: '落地灯', hover: blink('glow'), draw(s) {
    const t = round(s, 26); s.part('glow', () => s.decal(top(0, 0, 9), circle(0, 0, 21), s.M.lite.T)); sit(s, t, [[0, 0, 10], () => [rod(s, [0, 0, 9], 11, 3, 'black'), rod(s, [0, 0, 12], 1.7, 64, 'black')], undefined, LOW, 'plain']); s.part('glow', () => rod(s, [0, 0, 72], 15.2, 2.4, 'white')); lathe(s, [0, 0, 74.4], [[15, 0], [10.6, 19]], 'main'); s.recess(top(0, 0, 93.4), circle(0, 0, 8.4), 2, 'main', '#fff', { shade: 'white' });
  } },
  'smart-bulb': { label: '智能灯泡', hover: blink('wave'), draw(s) {
    const t = round(s, 27), glass = profile([9.5, 0], [[10, 9], [21, 13], [21, 26]], [[21, 38], [12, 47], [0, 47]]), on = (c) => wrap(s, [0, 0, 29], [22, glass], c, '#fff', { turn: -26 }); sit(s, t, [[0, 0, 11], () => [rod(s, [0, 0, 9], 11, 4, 'black'), rod(s, [0, 0, 13], 9.6, 4, 'white'), rod(s, [0, 0, 18], 9.6, 4, 'white')]]); s.turn(top(0, 0, 22), glass, 'main', { hatch: true }); s.part('wave', () => on([hoop(19, 3.6, 52, 128), hoop(10.6, 3.6, 50, 130)])); on(circle(0, 2, 2.8));
  } },
  'light-switch': { label: '墙壁开关', redraw: { key: switchKey }, hover: turnTo('key', 7), draw(s) {
    const { f, face } = sign(s, rrect(-25, -25, 50, 50, 11), { r: 25, mat: 'main' }); s.recess(f, rrect(-15, -19, 30, 38, 6), 2, 'main', s.M.main.R, { shade: 'main' }); s.part('key', () => switchKey(s));
  } },
  'smart-plug': { label: '智能插头', hover: blink('wave'), draw(s) {
    const { f } = wallOf(s, 62, 72), y = f.o[1]; s.form(shift(f, 1.4), circle(0, 34, 19), 1.4, 'white'); for (const u of [-7, 7]) { s.decal(shift(f, 1.4), circle(u, 34, 3), INK); s.form(shift(f, 14), circle(u, 34, 2.2), 14, 'black'); } const g = shift(f, 27); s.form(g, rrect(-19, 10, 38, 48, 11), 15, 'main', { hatch: 'right' }); const hole = s.recess(g, circle(0, 26, 12), 4, 'main', s.M.white.L, { shade: 'white' }); inside(s, hole, () => s.decal(shift(g, -4), [circle(-5, 26, 2.2), circle(5, 26, 2.2)], INK)); s.part('wave', () => s.decal(g, [move(hoop(9.6, 2.6, 48, 132), 0, 42), move(hoop(4.4, 2.6, 40, 140), 0, 42)], '#fff'));
  } },
  socket: { label: '插座', hover: blink('lamp'), draw(s) {
    const { f } = sign(s, rrect(-27, -27, 54, 54, 12), { r: 27, mat: 'main' }); s.recess(f, circle(0, 0, 20), 3.6, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, -3.6); for (const u of [-7.6, 7.6]) s.recess(g, circle(u, 0, 3.4), 2, 'white', INK, { shade: 'plain' }); s.decal(g, [rrect(-3, 13, 6, 3, 1), rrect(-3, -16, 6, 3, 1)], s.M.white.right[1]); s.part('lamp', () => s.decal(f, circle(20, 20, 2), '#fff'));
  } },
  door: { label: '门', redraw: { knob: doorLever }, hover: press('knob', -26), draw(s) {
    const t = slab(s, 64, 40, 19); sit(s, t, [[0, -2, [48, 11]], () => [front(s, [-26, 4, 9], rrect(0, 0, 52, 78, [2, 2, 6, 6]), 9, 'white')]]); const f = left(-26, 4, 9); s.recess(f, rrect(6, 0, 40, 71, [.6, .6, 3, 3]), 2.4, 'white', s.M.main.L, { shade: 'main' }); const g = shift(f, -2.4); s.recess(g, rrect(13, 39, 27, 24, 4), 1.4, 'main', s.M.main.R); s.recess(g, rrect(13, 9, 27, 21, 4), 1.4, 'main', s.M.main.R); s.form(shift(g, 1.8), circle(40.4, 35, 3.4), 1.8, 'black'); s.part('knob', () => doorLever(s)); brick(s, [0, 11, 9], [34, 12, 1.6], 3, 'black');
  } },
  'door-open': { label: '开门', redraw: { leaf: openLeaf }, hover: turnTo('leaf', -14), draw(s) {
    const t = slab(s, 72, 58, 22); sit(s, t, [[2, -10, [50, 9]], () => front(s, [-23, -6, 9], rrect(0, 0, 50, 76, [2, 2, 6, 6]), 9, 'white')]); const f = left(-23, -6, 9); s.recess(f, rrect(6, 1, 38, 68, [1, 1, 3, 3]), 5, 'white', INK, { shade: 'plain' }); s.part('leaf', () => openLeaf(s));
  } },
  doorbell: { label: '门铃', hover: tap('button', -1.6, .9), draw(s) {
    const { f, face } = sign(s, rrect(-17, -31, 34, 62, 15), { r: 31 }); s.recess(f, circle(0, 14, 9), 2, 'main', INK, { shade: 'plain' }); s.form(shift(f, -.6), circle(0, 14, 4.4), 1.4, 'lite'); s.decal(shift(f, -.6), circle(-1.4, 15.4, 1.2), '#fff'); s.part('button', () => { raise(s, face, f, circle(0, -13, 9), 'white', 'main', 2.6); s.decal(shift(f, 2.6), bellish(1, 1.3, -11.7), s.M.C); });
  } },
  mirror: { label: '镜子', hover: nudge('shine', 3, 1.8), draw(s) {
    const t = round(s, 27); sit(s, t, [[0, 0, 13], () => [rod(s, [0, 0, 9], 14, 4, 'black'), rod(s, [0, 0, 13], 3, 14, 'black')], undefined, LOW, 'plain']); const e = circle(0, 0, 28); front(s, [0, 5, 54], e, 8, 'main'); const h = s.recess(left(0, 5, 54), circle(0, 0, 23.4), 1.6, 'main', s.M.lite.T, { shade: 'main' }); const glass = left(0, 3.4, 54); s.raw(`<g clip-path="${s.clip(h)}"><g clip-path="${s.clip(s.path(glass, [circle(0, 0, 23.4)]))}">${s.group(() => s.part('shine', () => s.decal(glass, [poly([[-26, -8], [-26, 2], [6, 26], [16, 26]]), poly([[-18, -16], [-20, -12], [18, 20], [22, 18]])], '#fff')))}</g></g>`);
  } },
  bath: { label: '浴缸', hover: again(rise('bubble0', 'bubble1', 'bubble2'), 150), draw(s) {
    const t = slab(s, 92, 56, 22); sit(s, t, [[0, 0, [60, 28]], () => [s.form(top(0, 0, 14), rrect(-30, -14, 60, 28, 13), 5, 'black'), s.form(top(0, 0, 37), rrect(-38, -20, 76, 40, 20), 23, 'main', { hatch: 'right' })]]); s.form(top(0, 0, 39), rrect(-40, -22, 80, 44, 22), 4, 'white'); s.recess(top(0, 0, 39), rrect(-35, -17, 70, 34, 17), 3, 'white', s.M.lite.L, { shade: 'main' }); rod(s, [30.6, -14.8, 39], 2.5, 2, 'black'); pipe(s, left(30.6, -14.8, 41), curve([0, 0], [[0, 15]], [[0, 18.3], [-2.7, 21], [-6, 21]], [[-10, 21]], [[-13.3, 21], [-16, 18.3], [-16, 15]], [[-16, 12]]), INK, 4.4);
    [[-20, 2, 7], [-9, 7, 5], [-10, -5, 6]].forEach(([x, y, r], i) => s.part(`bubble${i}`, () => ball(s, [x, y, 34], r, 'white')));
  } },
  fireplace: { label: '壁炉', hover: again({ play: 780, draw: (_, t) => ({ fire: up(1.5 * bump(t, 0, 380) + 1.5 * bump(t, 400, 380)) }) }, 200), draw(s) {
    const t = slab(s, 84, 48, 20); sit(s, t, [[0, -2, [66, 24]], () => [brick(s, [0, -2, 9], [66, 24, 46], 4, 'main'), brick(s, [0, 0, 55], [74, 30, 6], 3, 'white')]]); const f = left(0, 10, 9); const h = s.recess(f, soften(curve([-20, 0], [[-20, 18]], [[-20, 32], [-10, 36], [0, 36]], [[10, 36], [20, 32], [20, 18]], [[20, 0]], [[-20, 0]]), 1), 5, 'main', INK, { shade: 'plain' }); s.part('fire', () => { s.decal(shift(f, -2), move(flame(13), 0, 15), s.M.C); s.decal(shift(f, -1.6), move(flame(6.6), 0, 10), '#fff'); }); front(s, [-15, 12, 9], rrect(0, 0, 30, 6, 3), 6, 'white'); rod(s, [-22, 0, 61], 5, 10, 'black'); ball(s, [22, 0, 61], 6, 'lite');
  } },
  trash: { label: '回收站', hover: lift('lid'), draw(s) {
    const t = round(s, 29); sit(s, t, [[0, 0, 18], () => lathe(s, [0, 0, 9], [[17, 0], [21, 46]], 'main')]); for (const u of [-64, -32, 0, 32, 64]) wrap(s, [0, 0, 31], [9, [[17, 0], [21, 46]]], rrect(-1.8, -17, 3.6, 34, 1.8), '#fff', { turn: u, low: true }); s.part('lid', () => { rod(s, [0, 0, 55], 24, 4, 'black'); lathe(s, [0, 0, 59], [[23, 0], [19, 4, 4], [0, 5]], 'white'); front(s, [0, 1.8, 62], ribbon([[-7, 0], [-7, 7.4, 2.4], [7, 7.4, 2.4], [7, 0]], 3.4), 3.6, 'black'); });
  } },
  basket: { label: '购物篮', hover: float('basket'), draw(s) {
    const t = slab(s, 78, 62, 22); sit(s, t, [[0, 0, [52, 36]], () => [brick(s, [0, 0, 9], [52, 36, 26], 9, 'main'), brick(s, [0, 0, 35], [60, 44, 6], 10, 'main')], 'basket']); s.part('basket', () => { s.recess(top(0, 0, 41), rrect(-26, -18, 52, 36, 7), 4, 'main', INK, { shade: 'plain' }); ball(s, [-10, 2, 32], 9, 'white'); ball(s, [8, -4, 32], 8, 'lite'); front(s, [0, 1.8, 41], poly([[2, 1], [-2, -1]].flatMap(([d, way]) => Array.from({ length: 31 }, (_, i) => { const a = Math.PI * i / 30; return [-way * (27.6 + d) * Math.cos(a), (27 + d) * Math.sin(a) ** .8]; }))), 3.6, 'black'); for (const u of [-17, -8.5, 0, 8.5, 17]) s.decal(left(0, 18, 9), rrect(u - 1.5, 6, 3, 15, 1.5), '#fff'); for (const v of [-9, 0, 9]) s.decal(right(26, 0, 9), rrect(v - 1.5, 6, 3, 15, 1.5), s.M.lite.L); });
  } },
  luggage: { label: '行李箱', hover: lift('handle'), draw(s) {
    const t = slab(s, 64, 44); sit(s, t, [[0, 0, [40, 22]], () => [...[[-17, 8], [17, 8], [17, -8]].map(([x, y]) => rod(s, [x, y, 9], 3.4, 6, 'black')), brick(s, [0, 0, 14], [48, 26, 54], 9, 'main')]]); s.slide('handle', UP, 4, (more) => front(s, [-12, 0, 68], poly([[0, -more], [0, 18, 4], [24, 18, 4], [24, -more], [19.6, -more], [19.6, 13.6, 1.6], [4.4, 13.6, 1.6], [4.4, -more]]), 4, 'black')); const f = left(-24, 13, 14); for (const u of [9.6, 17.4, 25.2]) s.recess(f, rrect(u, 7, 5, 40, 2.5), 1.4, 'main', s.M.main.R); s.form(shift(f, 1.4), rrect(34, 28, 5.6, 12, 2), 1.4, 'white');
  } },
  'alarm-clock': { label: '闹钟', hover: again({ play: 700, draw: (_, t) => ({ hammer: along(2.4 * Math.sin(t / 700 * Math.PI * 8) * (1 - t / 700)) }) }, 400), draw(s) {
    const t = round(s, 31), z = 39, f = left(0, 9, z), leg = (d) => () => front(s, [0, 5, z], poly([[d * 9, -20], [d * 16, -17], [d * 21.6, -30, 1.8], [d * 15, -30, 1.8]]), 9, 'black'); sit(s, t, [[-18, 0, [8, 10]], leg(-1), undefined, LOW, 'plain'], [[18, 0, [8, 10]], leg(1), undefined, LOW, 'plain']);
    s.form(f, circle(0, 0, 26), 16, 'main', { hatch: 'right' }); s.recess(f, circle(0, 0, 21), 1.8, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, -1.8); s.decal(g, [0, 90, 180, 270].map((a) => ribbon(spin([[0, 15], [0, 17]], [0, 0], a), 2)), s.M.white.right[1]); s.stroke(g, 'M0 11V0L8 -5', INK, 3); s.form(shift(g, 1), circle(0, 0, 2.6), 1, 'main');
    // The bells stand upright on top of the body, over the middle of its depth, with the hammer between them. Nothing of the body is in front of them.
    const bell = (d) => { rod(s, [d * 16, 1, z + 21], 1.8, 5, 'white'); lathe(s, [d * 16, 1, z + 25.4], [[9.4, 0], [9.4, 2, .8], [8, 7.4, 4.6], [0, 9.6]], 'black', { hatch: true }); ball(s, [d * 16, 1, z + 34.4], 1.6, 'white'); };
    bell(-1); s.part('hammer', () => { rod(s, [0, 1, z + 26], 1.3, 6, 'black'); brick(s, [0, 1, z + 31], [5.4, 6, 4.6], 1.6, 'lite'); }); bell(1);
  } },
  stopwatch: { label: '秒表', redraw: { hand: secondHand }, hover: turning('hand', 4000), draw(s) {
    const t = round(s, 28), f = left(0, 6, 42); sit(s, t, [[0, 0, [32, 16]], () => front(s, [0, 8, 9], poly([[-17, 0, 3], [-14, 14, 2.4], [14, 14, 2.4], [17, 0, 3]]), 16, 'black'), undefined, LOW, 'plain']);
    s.form(f, circle(0, 0, 28), 12, 'main', { hatch: 'right' }); s.recess(f, circle(0, 0, 22.4), 1.6, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, -1.6); s.decal(g, slice(0, 0, 18, 0, 90), s.M.lite.L); s.part('hand', () => secondHand(s)); s.form(shift(g, 1.2), circle(0, 0, 3), 1.2, 'black');
    rod(s, [0, 0, 69.6], 3.2, 6, 'white'); lathe(s, [0, 0, 75], [[6.4, 0], [6.4, 5.6, 1.6], [0, 5.6]], 'black'); const side = (c) => spinning(c, -45); front(s, [0, 2, 42], side(rrect(-2.6, 27.9, 5.2, 4, .4)), 4, 'white'); front(s, [0, 4, 42], side(rrect(-4.2, 31.4, 8.4, 4.6, 1.8)), 7, 'black');
  } },
  timer: { label: '计时器', redraw: { knob: timerKnob }, hover: turnTo('knob', 50), draw(s) {
    const t = round(s, 34); sit(s, t, [[0, 0, 26], () => [rod(s, [0, 0, 9], 25, 4, 'black'), lathe(s, [0, 0, 13], [[27, 0], [27, 12, 3], [25, 14]], 'white')]]); for (let i = 0; i < 9; i++) { wrap(s, [0, 0, 19], 27, rrect(-1, i % 2 ? -2 : -3.8, 2, i % 2 ? 4 : 7.6, .9), i % 2 ? s.M.lite.L : s.M.C, { turn: -76 + i * 19, low: true }); } lathe(s, [0, 0, 27], [[22, 0], [20, 5, 3], [0, 6]], 'main'); s.part('knob', () => timerKnob(s));
  } },
  curtains: { label: '窗帘', hover: { hold: [0], draw: ([h]) => ({ left: along(-3 * h), right: along(3 * h) }) }, draw(s) {
    const { f } = wallOf(s, 74, 74, { r: 8 }); inside(s, s.recess(f, rrect(-22, 14, 44, 46, 4), 2, 'white', s.M.lite.L, { shade: 'main' }), () => s.decal(shift(f, -2), [rrect(-1, 10, 2, 54, 0), rrect(-26, 36, 52, 2, 0)], '#fff')); const drape = (u, n, m) => { for (let i = 0; i < n; i++) s.form(shift(f, 6), rrect(u + i * 6.4, 8, 6.8, 54, 3), 5, i % 2 ? 'lite' : 'main'); }; s.part('left', () => drape(-33, 3)); s.part('right', () => drape(13, 3)); s.form(right(38, -1, 9), circle(0, 64, 2.6), 76, 'black'); ball(s, [40, -1, 69.6], 3.6, 'black');
  } }
};
