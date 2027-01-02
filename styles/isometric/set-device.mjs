// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Computers, gadgets and connected devices.
import { shift, poly, rrect, circle, profile, move } from './geometry.mjs';
import { top, left, right, INK, HIGH, LOW, ribbon, plus, round, slab, sit, wires, rod, brick, lathe, ball, front, sign, cabinet, bolt, hoop, house, desk, strut, signal, girdle, wrap, spin, cord, swing, inside, lit } from './parts.mjs';
import { n2, smooth, bump, by, lift, float, nudge, blink, rock, tap, turnTo, again } from './hover.mjs';

// The signal arcs of a wireless mark, upright around (0, 0). Draw them with `stroke`.
const waves = (s, pl, [u, v], color, k = 1) => { const at = (x, y) => `${(u + x * k).toFixed(1)} ${(v + y * k).toFixed(1)}`; s.stroke(pl, `M${at(-11, 4)}C${at(-5, 11)} ${at(5, 11)} ${at(11, 4)}M${at(-6, -2)}C${at(-3, 2)} ${at(3, 2)} ${at(6, -2)}`, color, 3 * k); s.decal(pl, circle(u, v - 7 * k, 2 * k), color); };
// The cell of `battery-*`: a tube with a level. n: how many of four segments are full.
const cell = (s, n, mat = 'main', part = 'level') => {
  const t = s.plinth(0, 0, 28); s.rest(t, [top(0, 0, 9), circle(0, 0, 19), HIGH, 'white', () => s.disc(0, 0, 9, 20, 8, 'black')]);
  s.acrylic(() => { s.disc(0, 0, 17, 13, 1, 'black'); for (let i = 0; i < 4; i++) { const draw = () => s.disc(0, 0, 18.5 + i * 9.8, 14.5, 8, mat); if (part && i === n - 1) s.part(part, draw); else if (i < n) draw(); } }, () => s.turn(top(0, 0, 17), profile([18.6, 0], [[18.6, 41]]), 'acrylic'), { clear: .6, frost: .3 });
  s.disc(0, 0, 58, 20, 8, 'main', { hatch: true }); s.disc(0, 0, 66, 8, 5, 'white');
};
// The mark of `smart-knob`, turned by an angle in degrees.
function pointing(s, angle = 0) { s.decal(top(0, 0, 30.8), ribbon(spin([[5, 0], [12, 0]], [0, 0], -62 + angle), 3.2), INK); }
// A lattice tower: half as wide as `a` at its foot, h high.
const lattice = (s, [x, y, z], a, h) => {
  const P = (i, t) => { const k = a * (1 - t * .86), [u, v] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4]; return [x + u * k, y + v * k, z + h * t]; }, tiers = [0, .32, .58, .8, 1];
  for (const i of [0, 3, 1, 2]) { const face = (k, w) => tiers.slice(1, -1).forEach((t, n) => { strut(s, [P(k, t), P(k + 1, t)], INK, w); strut(s, [P(k, tiers[n]), P(k + 1, t)], INK, w); strut(s, [P(k + 1, tiers[n]), P(k, t)], INK, w); }); if (i === 1 || i === 2) face(i, 1.5); strut(s, [P(i, 0), P(i, 1)], INK, 2.8); }
};
// A phone that stands: w by h, its front at y. Returns the plane of its screen and the screen.
const slate = (s, [x, y, z], w, h, r, { mat = 'main', screen, d = 6 } = {}) => { front(s, [x - w / 2, y, z], rrect(0, 0, w, h, r), d, mat); const f = left(x - w / 2, y, z), e = 3.4, hole = s.recess(f, rrect(e, e, w - e * 2, h - e * 2, r - e * .8), 1.2, mat, screen ?? s.M.white.L, { shade: screen ? 'plain' : 'white' }); return { f: shift(f, -1.2), hole }; };


const robotArmArm = swing([18, 5, 30], (s) => { const y = 5, j = [[18, 30], [10, 62], [-22, 56]]; front(s, [0, y, 0], ribbon([j[0], j[1]], 11), 9, 'main'); s.form(left(0, y + 1.6, 0), circle(...j[0], 4), 1.6, 'white'); front(s, [0, y + 5, 0], ribbon([j[1], j[2]], 8), 7, 'white'); s.form(left(0, y + 7, 0), circle(...j[1], 6), 4, 'black'); front(s, [0, y + 3, 0], ribbon([j[2], [-22, 46]], 5), 5, 'black'); front(s, [0, y + 3, 0], ribbon([[-29, 36], [-29, 44], [-15, 44], [-15, 36]], 3.4), 5, 'black'); });
const metronomeArm = swing([0, 14, 23], (s) => { const f = left(0, 14, 14); s.form(shift(f, 1), ribbon([[0, 9], [2.6, 54]], 2.2), 1.6, 'black'); s.form(shift(f, 2), poly([[-2.6, 31.2, 1.4], [5.8, 30.8, 1.4], [5.2, 38.6, 1.4], [-1, 39, 1.4]]), 3, 'black'); });
export const DEVICE = {
  laptop: { label: '笔记本电脑', hover: blink('mark'), draw(s) {
    const t = slab(s, 90, 72, 20); sit(s, t, [[0, 4, [74, 50]], () => brick(s, [0, 4, 9], [76, 52, 5], 7, 'white')]); s.recess(top(0, 0, 14), rrect(-31, -8, 62, 21, 3), .8, 'white', INK, { shade: 'plain' }); s.recess(top(0, 0, 14), rrect(-11, 17, 22, 9, 2.4), .8, 'white', s.M.white.right[1]); for (let i = 0; i < 3; i++) s.decal(top(0, 0, 13.2), Array.from({ length: 10 }, (_, k) => rrect(-29.4 + k * 5.9, -6.2 + i * 6.2, 4.6, 4.8, 1)), s.M.white.L);
    front(s, [-37, -18, 14], rrect(0, 0, 74, 50, 7), 4.6, 'black'); const f = left(-37, -18, 14); s.recess(f, rrect(3.4, 3.4, 67.2, 43.2, 4.6), 1, 'black', s.M.C, { shade: 'main' }); s.part('mark', () => { s.decal(shift(f, -1), rrect(22, 15, 30, 20, 4), '#fff'); s.decal(shift(f, -1), [rrect(26, 27, 14, 2.6, 1.3), rrect(26, 21, 21, 2.6, 1.3)], s.M.C); });
  } },
  desktop: { label: '台式电脑', hover: blink('lamp'), draw(s) {
    const t = slab(s, 96, 54, 22); sit(s, t, [[-19, 2, 12], () => [rod(s, [-19, 2, 9], 12, 3, 'black'), brick(s, [-19, 0, 12], [7, 5, 14], 2, 'black')]], [[30, -4, [22, 34]], () => brick(s, [30, -4, 9], [22, 34, 56], 6, 'main')]); const g = left(19, 13, 9); s.recess(g, circle(11, 15, 6.4), 1.6, 'main', INK, { shade: 'plain' }); s.decal(g, [rrect(5, 45, 12, 2.6, 1.3), rrect(5, 39, 12, 2.6, 1.3)], '#fff'); s.part('lamp', () => s.decal(g, circle(11, 29, 2), s.M.lite.T));
    front(s, [-50, 6, 24], rrect(0, 0, 58, 42, 7), 6, 'black'); const f = left(-50, 6, 24); s.recess(f, rrect(3, 3, 52, 36, 4.6), 1, 'black', s.M.lite.L, { shade: 'main' }); s.decal(shift(f, -1), rrect(8, 9, 24, 24, 4), '#fff'); s.decal(shift(f, -1), [rrect(36, 27, 14, 3, 1.5), rrect(36, 20, 10, 3, 1.5)], s.M.C);
  } },
  tablet: { label: '平板', hover: lift('card'), draw(s) {
    const t = slab(s, 78, 36, 18); sit(s, t, [[0, 2, [56, 10]], () => brick(s, [0, 0, 9], [40, 18, 5], 5, 'black')]); const { f } = slate(s, [0, 5, 13], 62, 66, 10, { mat: 'main' }); s.decal(f, [rrect(8, 50, 20, 3.4, 1.7), rrect(8, 43, 30, 3.4, 1.7)], INK); s.decal(f, rrect(8, 9, 21, 28, 5), s.M.lite.L); s.part('card', () => { s.form(shift(f, 3), rrect(33, 9, 21, 28, 5), 3, 'main'); s.decal(shift(f, 3), circle(43.5, 23, 5), '#fff'); }); 
  } },
  'smartphone-charging': { label: '手机充电', hover: again(blink('bolt'), 500), draw(s) {
    const t = round(s, 31); sit(s, t, [[0, 2, 17], () => rod(s, [0, 2, 9], 18, 6, 'black'), undefined, LOW, 'plain']); s.decal(top(0, 2, 15), [circle(0, 0, 14.6), circle(0, 0, 13)], s.M.C); const { f } = slate(s, [0, 5, 15], 36, 66, 9, { mat: 'main' }); s.recess(f, rrect(8, 18, 20, 34, 6), 1, 'white', s.M.lite.L, { shade: 'main' }); s.part('bolt', () => s.decal(shift(f, -1), move(bolt(13), 18, 35), INK)); s.decal(f, rrect(13, 58, 10, 2, 1), INK);
  } },
  keyboard: { label: '键盘', hover: { play: 640, draw: (_, t) => Object.fromEntries([0, 1, 2].map((i) => [`key${i}`, by(0, 1.8 * bump(t, i * 130, 300))])) }, draw(s) {
    const t = slab(s, 96, 56, 19); sit(s, t, [[0, 0, [82, 42]], () => brick(s, [0, 0, 9], [82, 42, 8], 8, 'main')]); s.recess(top(0, 0, 17), rrect(-37, -17, 74, 34, 5), 1.4, 'main', INK, { shade: 'plain' }); const hot = { '0,1': 'key0', '1,4': 'key1', '2,6': 'key2' };
    const at = (r, k) => rrect(-35 + k * 10.1, -15.4 + r * 10.4, 8.6, 8.8, 2.2), rest = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) if (!hot[`${r},${k}`]) rest.push(at(r, k)); for (let z = 0; z < 4; z++) s.decal(top(0, 0, 15.6 + z), rest, s.M.white.right[1]); s.decal(top(0, 0, 19.6), rest, s.M.white.L); for (const [key, name] of Object.entries(hot)) { const [r, k] = key.split(',').map(Number); s.part(name, () => s.form(top(0, 0, 19.6), at(r, k), 4, 'main', { hatch: [] })); }
  } },
  mouse: { label: '鼠标', hover: { play: 620, draw: (_, t) => { const k = t >= 620 ? 0 : 6.8 * smooth(t / 620) % 3.4; return { wheel: by(-.866 * k, .5 * k) }; } }, draw(s) {
    const t = slab(s, 64, 84, 24); sit(s, t, [[0, 0, [34, 52]], () => { const c = rrect(-20, -30, 40, 60, 20); return [s.form(top(0, 0, 13), c, 4, 'black'), s.form(top(0, 0, 25), c, 12, 'main', { hatch: 'right' })]; }]); s.form(top(0, 0, 28), rrect(-17, -27, 34, 54, 17), 3, 'main', { hatch: [] }); const q = top(0, 0, 28); s.decal(q, [rrect(-17, 3, 34, 1.6, 0), rrect(-.8, 4, 1.6, 22, 0)], s.M.main.R); s.form(shift(q, 3), rrect(-3.4, 8, 6.8, 13, 3.4), 3, 'white'); s.raw(`<g clip-path="${s.clip(s.path(shift(q, 3), [rrect(-3.4, 8, 6.8, 13, 3.4)]))}">${s.group(() => s.part('wheel', () => s.decal(shift(q, 3), [5.6, 9, 12.4, 15.8, 19.2].map((v) => rrect(-3.4, v, 6.8, 1.2, 0)), INK)))}</g>`); s.decal(q, rrect(-5, -16, 10, 3, 1.5), '#fff');
  } },
  mic: { label: '麦克风', hover: again(blink('line0', 'line1', 'line2'), 300), draw(s) {
    const t = round(s, 27), pin = (x) => s.form(right(x, 0, 56), circle(0, 0, 3.6), 8, 'black'); sit(s, t, [[0, 0, 14], () => [rod(s, [0, 0, 9], 15, 4, 'lite'), rod(s, [0, 0, 13], 2.6, 13, 'black')], undefined, LOW, 'plain']); pin(-10); front(s, [0, 3, 0], ribbon([[-17.4, 60], [-17.4, 27, 13], [17.4, 27, 13], [17.4, 60]], 4.6), 6, 'black');
    lathe(s, [0, 0, 32], [[0, 0], [11.6, 2, 9], [11.6, 25]], 'main'); rod(s, [0, 0, 56], 12.2, 3, 'black'); lathe(s, [0, 0, 59], [[11.6, 0], [11.6, 22, 11], [0, 24]], 'white'); [4, 8.5, 13].forEach((h, i) => s.part(`line${i}`, () => girdle(s, top(0, 0, 59), [[11.6, 0], [11.6, 22, 11], [0, 24]], h, h + 1.8, s.M.lite.L))); front(s, [0, 3, 0], rrect(15.1, 40, 4.6, 20, [0, 0, 1, 1]), 6, 'black'); pin(22); s.see([0, -85]);
  } },
  earbuds: { label: '无线耳机', hover: lift('bud0', 'bud1'), draw(s) {
    const t = slab(s, 76, 58, 23), lid = { ...left(0, -14, 27), v: [0, -.2, .98], n: [0, .98, .2] }; s.form(lid, rrect(-30, 0, 60, 30, 13), 7, 'main', { hatch: [] }); s.recess(lid, rrect(-26, 4, 52, 22, 9.4), 1.6, 'main', INK, { shade: 'plain' }); sit(s, t, [[0, 2, [56, 28]], () => s.form(top(0, 2, 29), rrect(-30, -17, 60, 34, 14), 20, 'main', { hatch: 'right' })]); s.recess(top(0, 2, 29), rrect(-26, -13, 52, 26, 11), 3, 'main', INK, { shade: 'plain' }); [[-12, 0], [12, 1]].forEach(([x, i]) => s.part(`bud${i}`, () => { rod(s, [x, 3, 27], 4, 13, 'white'); ball(s, [x, 3, 36], 8, 'white'); s.form(left(x - 1, 10, 44), circle(0, 0, 3.6), 3, 'black'); })); s.decal(left(0, 19, 9), circle(0, 10, 1.9), '#fff');
  } },
  'vr-headset': { label: 'VR 眼镜', hover: float('set'), draw(s) {
    const t = slab(s, 86, 56, 24); sit(s, t, [[0, 4, [56, 20]], () => [s.form(top(0, 0, 33), ribbon([[-27, -8], [-27, -38, 22], [27, -38, 22], [27, -8]], 4), 9, 'black'), s.form(left(-32, 14, 9), rrect(0, 0, 64, 36, [9, 9, 13, 13]), 28, 'main', { hatch: 'right' }), s.form(left(-26, 17, 13), rrect(0, 0, 52, 28, 10), 3, 'black')], 'set']); s.part('set', () => { s.decal(left(-26, 17, 13), rrect(6, 16, 15, 4, 2), s.M.lite.L); s.decal(left(-26, 17, 13), rrect(6, 10, 8, 3, 1.5), s.M.C); s.form(right(34, 2, 9), rrect(-7, 11, 14, 13, 5), 2, 'white'); });
  } },
  joystick: { label: '摇杆', hover: rock('stick', 9, 0, -26), draw(s) {
    const t = slab(s, 70, 70); sit(s, t, [[0, 0, [52, 52]], () => brick(s, [0, 0, 9], [54, 54, 16], 13, 'main')]); const q = top(0, 0, 25); s.recess(q, circle(-3, -3, 13), 2, 'main', INK, { shade: 'plain' }); s.part('stick', () => { rod(s, [-3, -3, 24], 3.4, 26, 'white'); ball(s, [-3, -3, 46], 10.6, 'black'); }); for (const [x, y, m] of [[17, 2, 'white'], [17, 16, 'lite'], [3, 18, 'white']]) rod(s, [x, y, 25], 4.4, 3, m);
  } },
  'game-console': { label: '游戏机', hover: blink('screen'), draw(s) {
    const t = slab(s, 96, 62, 24); sit(s, t, [[0, 0, [78, 40]], () => s.form(top(0, 0, 21), rrect(-41, -22, 82, 44, 17), 12, 'main', { hatch: 'right' })]); const q = top(0, 0, 21); s.recess(q, rrect(-21, -16, 42, 32, 4), 1.4, 'main', INK, { shade: 'plain' }); s.part('screen', () => { s.decal(shift(q, -1.4), rrect(-17, -12, 34, 24, 2.4), s.M.lite.L); s.decal(shift(q, -1.4), [rrect(-10, 3, 20, 4, 1.4), rrect(-3, -6, 6, 6, 1.4)], '#fff'); }); s.form(shift(q, 2.4), plus(-31, 1, 7, 2.5), 2.4, 'black'); for (const [x, y, m] of [[31, -5, 'white'], [31, 7, 'black']]) rod(s, [x, y, 21], 4, 2.4, m);
  } },
  'e-reader': { label: '电子书阅读器', hover: blink('text'), draw(s) {
    const t = slab(s, 66, 36, 18); sit(s, t, [[0, 2, [40, 10]], () => brick(s, [0, 0, 9], [34, 18, 5], 5, 'white')]); front(s, [-26, 5, 13], rrect(0, 0, 52, 70, 9), 6, 'main'); const f = left(-26, 5, 13); s.recess(f, rrect(5, 13, 42, 51, 4), 1.2, 'main', s.M.white.L, { shade: 'white' }); s.decal(shift(f, -1.2), rrect(9, 44, 34, 15, 3), INK); s.part('text', () => s.decal(shift(f, -1.2), [0, 1, 2, 3].map((i) => rrect(9, 37 - i * 5.6, i === 3 ? 20 : 34, 2.6, 1.3)), s.M.lite.L)); s.form(shift(f, 1), circle(26, 7, 3), 1, 'white');
  } },
  usb: { label: 'U 盘', hover: float('stick'), draw(s) {
    const t = slab(s, 92, 50, 22); sit(s, t, [[0, 0, [74, 24]], () => [s.form(top(0, 0, 19.6), rrect(12, -11, 27, 22, 1.4), 7.4, 'white'), s.form(top(0, 0, 23), rrect(-38, -15, 52, 30, 10), 14, 'main', { hatch: 'right' })], 'stick']); s.part('stick', () => { s.decal(top(0, 0, 19.6), [rrect(25, -7, 7, 5, 1), rrect(25, 2, 7, 5, 1)], INK); s.recess(top(0, 0, 23), circle(-26, 0, 5), 3, 'main', INK, { shade: 'plain' }); s.decal(top(0, 0, 23), rrect(-14, -2, 20, 4, 2), '#fff'); });
  } },
  'sd-card': { label: '存储卡', hover: float('card'), draw(s) {
    const t = slab(s, 70, 32, 16); sit(s, t, [[0, 0, [44, 8]], () => front(s, [-25, 4, 9], poly([[0, 0, 7], [0, 64, 7], [34, 64, 5], [50, 48, 5], [50, 0, 7]]), 8, 'main'), 'card']); const f = left(-25, 4, 9); s.part('card', () => { for (let i = 0; i < 4; i++) s.recess(f, rrect(7 + i * 8, 46, 4.6, 12, 1.6), 1, 'main', i % 2 ? '#fff' : s.M.lite.T, { shade: 'white' }); s.form(shift(f, 1.4), rrect(7, 9, 36, 27, 5), 1.4, 'white'); s.decal(shift(f, 1.4), [rrect(12, 26, 20, 3.4, 1.7), rrect(12, 19, 26, 3.4, 1.7)], INK); });
  } },
  'sim-card': { label: 'SIM 卡', hover: float('card'), draw(s) {
    const t = slab(s, 70, 32, 16); sit(s, t, [[0, 0, [44, 8]], () => front(s, [-25, 4, 9], poly([[0, 0, 7], [0, 64, 7], [34, 64, 5], [50, 48, 5], [50, 0, 7]]), 8, 'main'), 'card']); const f = left(-25, 4, 9); s.part('card', () => { s.form(shift(f, 1.6), rrect(10, 11, 30, 32, 7), 1.6, 'white'); s.stroke(shift(f, 1.6), 'M12 21H19V33H12M38 21H31V33H38M25 41V33M25 13V21M19 27H31', INK, 2); s.decal(f, rrect(8, 53, 16, 3, 1.5), '#fff'); });
  } },
  charger: { label: '充电器', hover: again(blink('bolt'), 500), draw(s) {
    const t = round(s, 33); sit(s, t, [[-3, -3, [34, 34]], () => brick(s, [-3, -3, 9], [36, 36, 40], 11, 'main')]); for (const y of [-9, 3]) brick(s, [-3, y, 49], [9, 2.6, 11], 1, 'white'); const f = left(-21, 15, 9); s.part('bolt', () => s.decal(f, move(bolt(10), 18, 22), '#fff')); s.recess(right(15, -3, 9), rrect(-6, 8, 12, 5, 2.5), 1.4, 'main', INK, { shade: 'plain' }); s.form(right(20, -3, 9), rrect(-4.4, 8.4, 8.8, 4.2, 2.1), 6, 'white'); cord(s, [[20, -3, 19.5], [30, -3, 19.5], [32, -3, 10.8], [28, 3, 10.8], [25, 9, 10.8], [23, 15, 10.8], [20, 23, 10.8]], INK, 3.6);
  } },
  'wireless-charger': { label: '无线充电器', hover: lift('phone'), draw(s) {
    const t = round(s, 37); sit(s, t, [[0, 0, 28], () => [rod(s, [0, 0, 9], 27, 3, 'black'), rod(s, [0, 0, 12], 29, 6, 'main')]]); s.decal(top(0, 0, 18), [circle(0, 0, 25), circle(0, 0, 23)], '#fff'); s.part('phone', () => { brick(s, [0, 0, 18], [26, 46, 4], 7, 'white'); s.recess(top(0, 0, 22), rrect(-11, -21, 22, 42, 5), .8, 'white', INK, { shade: 'plain' }); s.decal(desk(0, 0, 21.2), bolt(12), s.M.lite.L); });
  } },
  'battery-low': { label: '电量低', hover: blink('level'), draw(s) { cell(s, 1); } },
  'battery-medium': { label: '电量中', hover: blink('level'), draw(s) { cell(s, 2); } },
  'battery-charging': { label: '电池', hover: again(blink('bolt'), 500), draw(s) { cell(s, 3, 'lite', null); s.part('bolt', () => { wrap(s, [0, 0, 29], 18.6, bolt(19), '#fff'); wrap(s, [0, 0, 29], 18.6, bolt(15), INK); }); } },
  modem: { label: '调制解调器', hover: again(blink('lamp0', 'lamp1', 'lamp2'), 300), draw(s) {
    const t = slab(s, 78, 40, 20); sit(s, t, [[0, 0, [54, 20]], () => [brick(s, [0, 0, 9], [46, 24, 4], 5, 'black'), brick(s, [0, 0, 13], [60, 20, 54], 10, 'main')]]); const f = left(-30, 10, 13); s.recess(f, rrect(8, 10, 44, 9, 3), 1.4, 'main', INK, { shade: 'plain' }); [0, 1, 2].forEach((i) => s.part(`lamp${i}`, () => s.decal(shift(f, -1.4), circle(15 + i * 9, 14.5, 2), i === 1 ? '#fff' : s.M.lite.L))); waves(s, f, [30, 36], '#fff', 1); 
  } },
  antenna: { label: '天线', hover: again(blink('wave'), 500), draw(s) {
    const t = round(s, 30); sit(s, t, [[0, 0, 15], () => [lathe(s, [0, 0, 9], [[17, 0], [15, 8, 4], [6, 12]], 'main'), lathe(s, [0, 0, 20], [[4, 0], [1.8, 42]], 'black')]]); ball(s, [0, 0, 60], 6, 'main'); s.part('wave', () => { signal(s, left(0, 0, 66), [15, 24], [s.M.C, s.M.lite.L]); }); 
  } },
  'radio-tower': { label: '信号塔', hover: again(blink('wave'), 500), draw(s) {
    const t = round(s, 29); sit(s, t, [[0, 0, 15], () => rod(s, [0, 0, 9], 17, 5, 'main'), undefined, LOW]); lattice(s, [0, 0, 14], 9, 54); ball(s, [0, 0, 66], 5, 'main'); s.part('wave', () => { signal(s, left(0, 0, 71), [14, 23], [s.M.C, s.M.lite.L]); }); 
  } },
  'smoke-detector': { label: '烟雾报警器', hover: again(blink('lamp'), 600), draw(s) {
    const t = round(s, 36); sit(s, t, [[0, 0, 27], () => [rod(s, [0, 0, 9], 26, 4, 'black'), lathe(s, [0, 0, 13], [[28, 0], [28, 8, 4], [20, 17, 6], [18, 18]], 'main')]]); for (let i = -3; i <= 3; i++) wrap(s, [0, 0, 21], [13, [[28, 0], [28, 8, 4], [20, 17, 6], [18, 18]]], rrect(-1.7, -6, 3.4, 9, 1.7), INK, { turn: i * 20, low: true }); rod(s, [0, 0, 31], 13, 3, 'white'); lit(s, 'lamp', (m) => lathe(s, [0, 0, 34], [[5, 0], [4, 3, 2], [0, 4]], m), 'main', 'black');
  } },
  'door-sensor': { label: '门窗传感器', hover: nudge('magnet', 2.6, 1.5), draw(s) {
    const t = slab(s, 86, 38, 20), leaf = (x, w) => () => brick(s, [x + w / 2, -4, 9], [w, 7, 68], 1.4, 'white'); sit(s, t, [[-19, -4, [32, 7]], leaf(-37, 36)], [[20, -4, [28, 7]], leaf(5, 32), 'magnet']); const f = left(0, -.5, 9); s.form(shift(f, 7), rrect(-27, 20, 24, 40, 7), 7, 'main', { hatch: 'right' }); s.decal(shift(f, 7), circle(-15, 51, 2.2), '#fff'); s.decal(shift(f, 7), rrect(-20.5, 27, 11, 3, 1.5), s.M.lite.T); s.part('magnet', () => { s.form(shift(f, 7), rrect(8, 20, 12, 40, 5), 7, 'black'); s.decal(shift(f, 7), rrect(12.7, 35, 2.6, 10, 1.3), s.M.lite.L); });
  } },
  'security-key': { label: '安全密钥', hover: blink('touch'), draw(s) {
    const t = slab(s, 88, 50, 22); sit(s, t, [[0, 0, [70, 26]], () => [s.form(top(0, 0, 18), rrect(12, -9, 28, 18, 2), 6, 'white'), s.form(top(0, 0, 21), rrect(-38, -16, 54, 32, 12), 12, 'main', { hatch: 'right', open: true, holes: [circle(-28, 0, 4.4)] })]]); s.decal(top(0, 0, 18), [0, 1, 2].map((i) => rrect(24, -6.1 + i * 4.8, 12, 2.6, .8)), INK); s.form(top(0, 0, 23), circle(-5, 0, 10), 2, 'black'); s.part('touch', () => s.decal(top(0, 0, 23), [circle(-5, 0, 6.4), circle(-5, 0, 4.4)], s.M.lite.L));
  } },
  'smart-lock': { label: '智能门锁', hover: blink('pad'), draw(s) {
    const t = slab(s, 60, 34, 17); sit(s, t, [[0, 0, [32, 12]], () => front(s, [-20, 6, 9], rrect(0, 0, 40, 74, 13), 12, 'main')]); const f = left(-20, 6, 9); s.recess(f, rrect(6, 36, 28, 32, 8), 1.4, 'main', INK, { shade: 'plain' }); s.part('pad', () => s.decal(shift(f, -1.4), Array.from({ length: 9 }, (_, i) => circle(12.4 + (i % 3) * 7.6, 44 + Math.floor(i / 3) * 7.6, 2)), '#fff')); s.form(shift(f, 1.8), circle(15, 20, 7), 1.8, 'black'); s.form(shift(f, 4.4), rrect(12, 16.6, 24, 6.8, 3.4), 2.6, 'white');
  } },
  'smart-hub': { label: '智能网关', hover: again(blink('ring'), 500), draw(s) {
    const t = round(s, 35); sit(s, t, [[0, 0, 25], () => [rod(s, [0, 0, 9], 24, 4, 'black'), lathe(s, [0, 0, 13], [[27, 0], [27, 16, 6], [22, 21, 4], [20, 21.4]], 'main')]]); s.decal(desk(0, 0, 34.4), house(11), '#fff'); s.decal(desk(0, 0, 34.4), rrect(-2.3, -7.8, 4.6, 7, 1), s.M.C); s.part('ring', () => s.decal(top(0, 0, 34.4), [circle(0, 0, 19), circle(0, 0, 16)], '#fff'));
  } },
  'smart-knob': { label: '旋钮开关', redraw: { mark: pointing }, hover: { hold: [0], draw: ([h]) => ({ mark: { angle: n2(50 * h) } }) }, draw(s) {
    const t = round(s, 36); sit(s, t, [[0, 0, 28], () => rod(s, [0, 0, 9], 29, 5, 'black')]); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; s.decal(top(0, 0, 14), circle(25.4 * Math.cos(a), 25.4 * Math.sin(a), 1.1), i % 24 < 15 ? s.M.lite.L : '#fff'); } lathe(s, [0, 0, 14], [[21, 0], [21, 16, 3], [19, 18]], 'main'); s.recess(top(0, 0, 32), circle(0, 0, 15), 1.2, 'main', s.M.white.L, { shade: 'white' }); s.part('mark', () => pointing(s));
  } },
  'electricity-meter': { label: '智能电表', hover: blink('bolt'), draw(s) {
    const t = slab(s, 72, 40, 20); sit(s, t, [[0, 0, [50, 14]], () => front(s, [-28, 7, 9], rrect(0, 0, 56, 72, 12), 14, 'main')]); const f = left(-28, 7, 9); s.recess(f, rrect(7, 43, 42, 20, 5), 1.6, 'main', s.M.white.L, { shade: 'white' }); for (let i = 0; i < 4; i++) s.decal(shift(f, -1.6), rrect(10.6 + i * 9, 47, 7.4, 12, 1.6), i === 3 ? s.M.C : INK); for (let i = 0; i < 4; i++) s.decal(shift(f, -1.6), rrect(13.4 + i * 9, 50, 1.8, 6, .9), '#fff'); s.form(shift(f, 2), circle(28, 23, 13), 2, 'white'); s.part('bolt', () => s.decal(shift(f, 2), move(bolt(9), 28, 23), s.M.C));
  } },
  'robot-arm': { label: '机械臂', redraw: { arm: robotArmArm }, hover: turnTo('arm', -5), draw(s) {
    const t = slab(s, 84, 54, 24); sit(s, t, [[18, 0, 15], () => [rod(s, [18, 0, 9], 16, 7, 'black'), rod(s, [18, 0, 16], 11, 9, 'main')]], [[-22, 4, [14, 14]], () => brick(s, [-22, 4, 9], [15, 15, 15], 4, 'lite')]); s.part('arm', () => robotArmArm(s));
  } },
  'circuit-board': { label: '电路板', hover: blink('chip'), draw(s) {
    const t = slab(s, 78, 78); sit(s, t, [[0, 0, [60, 60]], () => brick(s, [0, 0, 9], [62, 62, 6], 8, 'main')]); const q = top(0, 0, 15); s.raw(`<g fill="none" stroke="${s.M.lite.T}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${s.trace(q, [[-10, -4], [-22, -4], [-22, -22]], [[-10, 4], [-24, 4], [-24, 20]], [[-4, 10], [-4, 24]], [[4, 10], [4, 20], [22, 20]], [[10, 4], [24, 4]], [[10, -4], [20, -4], [20, -14]], [[-4, -10], [-4, -24]])}</g>`); for (const [u, v] of [[-22, -22], [-24, 20], [-4, 24], [22, 20], [24, 4]]) s.decal(q, circle(u, v, 2.8), '#fff'); s.block(-11, -11, 15, 22, 22, 6, 4, 'black'); s.part('chip', () => s.decal(top(0, 0, 21), [rrect(-5, -5, 10, 10, 2.4)], s.M.lite.L)); rod(s, [5, -23, 15], 4, 9, 'white'); brick(s, [20, -20, 15], [12, 12, 8], 3, 'white');
  } },
  'ethernet-port': { label: '网口', hover: blink('lamp0', 'lamp1'), draw(s) {
    const f = cabinet(s, [56, 38, 48], 10); s.recess(f, poly([[11, 9, 3], [11, 30, 2], [18, 30, 1.4], [18, 37, 2], [38, 37, 2], [38, 30, 1.4], [45, 30, 2], [45, 9, 3]]), 5, 'main', INK, { shade: 'plain' }); s.decal(shift(f, -5), Array.from({ length: 6 }, (_, i) => rrect(13 + i * 4.5, 8, 2.4, 9, .8)), s.M.lite.T); [14.4, 42.6].forEach((u, i) => s.part(`lamp${i}`, () => s.decal(f, rrect(u - 3.4, 39, 6.8, 3.4, 1.7), i ? s.M.lite.T : '#fff')));
  } },
  nfc: { label: 'NFC 感应', hover: again(blink('wave'), 500), draw(s) {
    const t = round(s, 36); sit(s, t, [[0, 0, 27], () => [rod(s, [0, 0, 9], 27, 4, 'black'), rod(s, [0, 0, 13], 28, 8, 'main')]]); s.part('wave', () => { s.decal(desk(-11, 0, 21), [10, 19, 28].map((r) => hoop(r, 4, -42, 42)), '#fff'); }); s.decal(desk(-11, 0, 21), circle(0, 0, 3.6), '#fff');
  } },
  bluetooth: { label: '蓝牙', hover: again(blink('mark'), 600), draw(s) { const { f } = sign(s, rrect(-22, -31, 44, 62, 21), { r: 31 }); s.part('mark', () => s.stroke(f, 'M-10 10L10 -9L0 -19V19L10 9L-10 -10', '#fff', 4.4)); } },
  scanner: { label: '扫描仪', hover: again({ play: 1100, draw: (_, t) => { const k = Math.sin(Math.min(1, t / 1100) * Math.PI); return { light: by(4 * k, 2.3 * k) }; } }, 200), draw(s) {
    const t = slab(s, 86, 70, 22); sit(s, t, [[0, 2, [70, 50]], () => brick(s, [0, 2, 9], [72, 52, 12], 9, 'main')]); inside(s, s.recess(top(0, 2, 21), rrect(-31, -20, 62, 38, 4), 1.4, 'main', INK, { shade: 'plain' }), () => { s.decal(top(0, 2, 19.6), rrect(-20, -16, 34, 30, 2.4), '#fff'); s.decal(top(0, 2, 19.6), [rrect(-15, -10, 22, 2.4, 1.2), rrect(-15, -4, 16, 2.4, 1.2)], s.M.lite.R); s.part('light', () => s.decal(top(0, 2, 19.6), rrect(-26, -22, 4, 42, 0), s.M.lite.L)); }); s.form(left(-36, -18, 24), rrect(0, 0, 72, 44, 9), 5, 'white'); s.decal(left(-36, 28, 9), circle(64, 6, 1.9), '#fff');
  } },
  'walkie-talkie': { label: '对讲机', hover: again(blink('lamp'), 500), draw(s) {
    const t = slab(s, 54, 42, 20); sit(s, t, [[0, 0, [32, 20]], () => brick(s, [0, 0, 9], [36, 22, 54], 8, 'main')]); rod(s, [-9, -3, 63], 3.4, 20, 'black'); rod(s, [9, 0, 63], 4.4, 6, 'white'); const f = left(-18, 11, 9); s.recess(f, rrect(6, 33, 24, 14, 3.4), 1.4, 'main', s.M.white.L, { shade: 'white' }); s.decal(shift(f, -1.4), rrect(9.4, 38.6, 12, 3, 1.5), INK); s.part('lamp', () => s.decal(shift(f, -1.4), circle(26, 40, 1.9), s.M.C)); s.decal(f, [0, 1, 2, 3].map((i) => rrect(8, 9 + i * 5, 20, 2.4, 1.2)), INK); s.form(right(19.6, 0, 9), rrect(-4, 28, 8, 15, 3), 1.6, 'black');
  } },
  'projector-screen': { label: '投影幕布', hover: tap('pull', 0, 3), draw(s) {
    const t = slab(s, 84, 44, 20); sit(s, t, [[0, -3, 13], () => [rod(s, [0, -3, 9], 14, 4, 'black'), rod(s, [0, -3, 13], 2.8, 62, 'black')], undefined, LOW, 'plain']); front(s, [-32, 3, 22], rrect(0, 0, 64, 50, 3), 2, 'white'); const f = left(-32, 3, 22); s.decal(f, rrect(6, 8, 52, 36, 4), s.M.lite.T); s.decal(f, [[14, 14], [25, 20], [36, 11], [47, 25]].map(([u, h]) => rrect(u, 12, 7, h, 2)), s.M.C); s.form(right(35, 0, 22), circle(0, 52, 5.8), 70, 'main', { hatch: [] }); s.form(right(36.6, 0, 22), circle(0, 52, 3), 1.6, 'black'); s.part('pull', () => s.form(left(0, 4, 14), rrect(-4, 0, 8, 8, 2), 2, 'main', { hatch: [] })); front(s, [-33, 5, 20], rrect(0, 0, 66, 4, 2), 5, 'black');
  } },
  remote: { label: '遥控器', hover: tap('key', 0, 1.8, 420), draw(s) {
    const t = slab(s, 56, 92, 23); sit(s, t, [[0, 0, [30, 68]], () => [s.form(top(0, 0, 12), rrect(-15, -36, 30, 72, 12), 3, 'black'), s.form(top(0, 0, 22), rrect(-16, -37, 32, 74, 13), 10, 'main', { hatch: 'right' })]]); s.part('key', () => rod(s, [0, -25, 22], 5, 2.4, 'black')); s.form(top(0, 0, 24), circle(0, -5, 11), 2, 'white'); s.recess(top(0, 0, 24), circle(0, -5, 4.4), 1, 'white', s.M.C, { shade: 'main' }); for (let i = 0; i < 6; i++) rod(s, [i % 2 ? 6 : -6, 13 + Math.floor(i / 2) * 7.6, 22], 2.6, 1.8, i === 5 ? 'lite' : 'white');
  } },
  'music-player': { label: '音乐播放器', hover: blink('play'), draw(s) {
    const t = slab(s, 62, 36, 18); sit(s, t, [[0, 0, [38, 12]], () => front(s, [-23, 6, 9], rrect(0, 0, 46, 74, 11), 12, 'main')]); const f = left(-23, 6, 9); s.recess(f, rrect(6, 41, 34, 26, 5), 1.4, 'main', INK, { shade: 'plain' }); s.decal(shift(f, -1.4), [[11, 7], [17, 13], [23, 9], [29, 15], [34, 6]].map(([u, h]) => rrect(u, 54 - h / 2, 2.6, h, 1.3)), s.M.lite.L); s.form(shift(f, 1.6), circle(23, 22, 13), 1.6, 'white'); s.recess(shift(f, 1.6), circle(23, 22, 5.4), 1.4, 'white', s.M.C, { shade: 'main' }); s.part('play', () => s.decal(shift(f, .2), poly([[21.4, 19.4, .4], [21.4, 24.6, .4], [26, 22, .4]]), '#fff'));
  } },
  metronome: { label: '节拍器', redraw: { arm: metronomeArm }, hover: { loop: 1500, draw: (_, t) => ({ arm: { angle: n2(7 * Math.sin(t / 1500 * Math.PI * 2)) } }) }, draw(s) {
    const t = round(s, 31); sit(s, t, [[0, 0, [44, 34]], () => [brick(s, [0, 0, 9], [46, 34, 5], 4, 'black'), front(s, [0, 14, 14], poly([[-20, 0, 2], [-10, 58, 5], [10, 58, 5], [20, 0, 2]]), 26, 'main')]]); const f = left(0, 14, 14); s.recess(f, poly([[-12, 10, 2], [-5.4, 50, 2], [5.4, 50, 2], [12, 10, 2]]), 2, 'main', s.M.white.L, { shade: 'white' }); s.decal(shift(f, -2), [18, 26, 34, 42].map((v) => rrect(-2.4, v, 4.8, 1.6, .8)), s.M.lite.L); s.part('arm', () => metronomeArm(s));
  } },
  'paper-shredder': { label: '碎纸机', hover: nudge('paper', 0, 3.4), draw(s) {
    const t = slab(s, 70, 54); s.part('paper', () => { s.form(left(-16, 2, 60), rrect(0, 0, 32, 26, 2), 2, 'white'); s.decal(left(-16, 2, 60), [rrect(5, 17, 15, 2.6, 1.3), rrect(5, 11.6, 21, 2.6, 1.3)], s.M.C); }); sit(s, t, [[0, 0, [50, 32]], () => [brick(s, [0, 0, 9], [50, 32, 40], 7, 'main')]]); brick(s, [0, 0, 49], [56, 38, 12], 7, 'white'); s.recess(top(0, 0, 61), rrect(-20, -3, 40, 6, 3), 2, 'white', INK, { shade: 'plain' }); s.part('paper', () => { s.form(left(-16, 1.4, 60), rrect(0, 0, 32, 20, 1), 2, 'white'); s.decal(left(-16, 1.4, 60), [rrect(5, 13, 15, 2.6, 1.3), rrect(5, 7.6, 21, 2.6, 1.3)], s.M.C); }); const f = left(-25, 16, 9); s.recess(f, rrect(8, 7, 34, 24, 4), 2, 'main', INK, { shade: 'plain' }); for (let i = 0; i < 6; i++) s.decal(shift(f, -1.6), rrect(10.6 + i * 5, 7, 2.4, [14, 18, 12, 19, 15, 11][i], 1), '#fff');
  } },
  'mesh-network': { label: 'Mesh 组网', hover: float('node0', 'node1', 'node2'), draw(s) {
    const t = slab(s, 84, 80, 24), P = [[-22, -18], [24, -14], [0, 24]]; wires(s, s.M.C, 3.4, [P[0], P[1], P[2], P[0]]); sit(s, t, ...P.map(([x, y], i) => [[x, y, 12], () => [rod(s, [x, y, 9], 11, 3, i === 1 ? 'white' : 'black'), lathe(s, [x, y, 12], [[12, 0], [12, 14, 4], [9, 16]], ['main', 'black', 'white'][i])], `node${i}`])); P.forEach(([x, y], i) => s.part(`node${i}`, () => wrap(s, [x, y, 11.5], [12, [[12, 0], [12, 14, 4], [9, 16]]], hoop(7, 2.4, 48, 132), i === 2 ? s.M.C : '#fff')));
  } },
  iot: { label: '物联网', hover: float('node0', 'node1', 'node2', 'node3'), draw(s) {
    const t = round(s, 41), P = [[-22, -12], [14, -24], [22, 12], [-14, 24]]; wires(s, s.M.C, 3, ...P.map((p) => [[0, 0], p])); const n = ([x, y], i) => [[x, y, 7], () => i % 2 ? brick(s, [x, y, 9], [14, 14, 11], 4, i === 1 ? 'black' : 'white') : rod(s, [x, y, 9], 8, 11, i ? 'black' : 'lite'), `node${i}`, LOW]; sit(s, t, n(P[1], 1), n(P[0], 0), [[0, 0, 13], () => [lathe(s, [0, 0, 9], [[14, 0], [14, 20, 6], [9, 24]], 'main')]], n(P[2], 2), n(P[3], 3)); wrap(s, [0, 0, 11], [9, [[14, 0], [14, 20, 6], [9, 24]]], [hoop(13, 2.6, 52, 128), hoop(7, 2.6, 48, 132), circle(0, 1, 1.9)], '#fff');
  } }
};
