// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Twelve sample icons in the palette of kit.mjs, on the bodies and stands of the isometric set.
import { M, BLUE, RED, NAVY, INK } from './kit.mjs';
import { poly, rrect, circle, cloud, curve, profile, shift, move } from '../../geometry.mjs';
import { top, left, right, ribbon, spin, keyhole, raise, box, slab, sit, brick, front, wire, turned, HIGH, LOW } from '../../parts.mjs';
import { n2, clamp, smooth, bump, by, up, out, along } from '../../hover.mjs';

const SEG = { a: 'M.6 7H3.4', b: 'M4 6.4V4.1', c: 'M4 2.9V.6', d: 'M.6 0H3.4', e: 'M0 2.9V.6', f: 'M0 6.4V4.1', g: 'M.6 3.5H3.4' }, FIGURE = { 1: 'bc', 2: 'abged', 8: 'abcdefg' };
/** Seven-segment figures lying on a top face, 7 high, from the lower left corner. */
const figures = (s, [x, y, z], text, color) => [...text].forEach((n, i) => s.stroke({ ...top(x + i * 6.6, y, z), v: [0, -1, 0] }, [...FIGURE[n]].map((k) => SEG[k]).join(''), color, 1.1));
/** The plane that touches a standing cylinder around the origin, at an angle from the left face in degrees. */
const around = (r, deg, z) => { const a = deg * Math.PI / 180, n = [Math.sin(a), Math.cos(a), 0]; return { side: 'left', o: [n[0] * r, n[1] * r, z], u: [n[1], -n[0], 0], v: [0, 0, 1], n }; };
/** Diagonal lines over a flat shape. */
const ruled = (s, pl, c, fill, line, op) => { const d = s.path(pl, [c]); s.decal(pl, c, fill); s.raw(s.hatch([d], line, op) + s.margin(d, fill)); };

const minute = (s, angle) => { const a = angle * Math.PI / 180, d = [33.4, 33.4]; s.form(shift(left(0, 26, 9), 5.2), ribbon([d, [d[0] + 13.4 * Math.sin(a), d[1] + 13.4 * Math.cos(a)]], 2.4), 1, 'red'); };
const gear = (s, angle) => {
  const n = 8, teeth = poly(Array.from({ length: n }, (_, i) => [[-13.5, 27.5, 2.5], [-9, 36, 3.5], [9, 36, 3.5], [13.5, 27.5, 2.5]].map(([d, q, k]) => { const a = ((i + .5) / n * 360 + d + angle) * Math.PI / 180; return [q * Math.cos(a), q * Math.sin(a), k]; })).flat());
  s.form(top(0, 0, 26), teeth, 15, 'navy', { holes: [circle(0, 0, 17)], hatch: 'right' });
};
/** Parts that are drawn anew as they turn: draw(s, angle). */
export const REDRAW = { clock: { minute }, settings: { gear } };

export const ICONS = {
  calculator: { label: '计算器', draw(s) {
    const t = s.stand(-7, -7, 68, 86, 19, { h: 5 }); box(s, t, [0, 0, 54, 72, 12], 14, 'navy', { hatch: 'right' });
    const c = rrect(8.5, 8.5, 37, 14, 4);
    s.acrylic(() => { s.decal(top(0, 0, 21), c, M.white.L); figures(s, [23.4, 19, 21], '128', INK); }, top(0, 0, 23.6), c, 2.6, { clear: .5, frost: .01 });
    for (let i = 0; i < 9; i++) { const a = i % 3, b = Math.floor(i / 3); const key = () => s.block(6.5 + a * 14.4, 28 + b * 13.4, 21, 12, 11, 4, 4, i === 8 ? 'blue' : 'white'); i % 4 ? key() : s.part(`key${i}`, key); }
  } },

  clock: { label: '时钟', draw(s) {
    const t = s.stand(-4, 6, 72, 31, 15.5, { h: 5 }), f = left(0, 26, 9), c = [32, 32];
    s.acrylic(() => {
      for (const u of [14, 42]) s.rest(t, [top(u, 17, 9), rrect(0, 0, 8, 8, 3), LOW, 'plain', () => s.block(u, 17, 9, 8, 8, 9, 3, 'black')]);
    }, f, circle(...c, 32), 10, { clear: .3, frost: .8 });
    const d = [33.4, 33.4], p = shift(f, 3); s.cast(s.path(f, [circle(...c, 32)]), f, circle(...d, 23.6), [3, -3], 'acrylic'); s.form(p, circle(...d, 23.6), 3, 'white');
    s.decal(p, [0, 90, 180, 270].map((a) => poly(spin([[-1.1, 15.6, .9], [1.1, 15.6, .9], [1.1, 20, .9], [-1.1, 20, .9]], d, a))), '#A3ADB5');
    s.form(shift(p, 1.2), ribbon([d, [d[0] + 8.4, d[1] - 4.8]], 3.6), 1.2, 'black'); s.part('minute', () => minute(s, 0)); s.form(shift(p, 3.4), circle(...d, 3.2), 1.4, 'black');
  } },

  radio: { label: '收音机', draw(s) {
    const t = slab(s, 84, 42); wire(s, [26, -8, 48], 'M0 0L14 -32', NAVY, 2); wire(s, [26, -8, 48], 'M14 -32h.01', NAVY, 5); s.see([46, -88]);
    sit(s, t, [[0, 0, [68, 26]], () => brick(s, [0, 0, 9], [68, 26, 42], 7, 'navy', { hatch: 'right' })]); const f = left(-34, 13, 9);
    s.recess(f, circle(22.4, 21, 12.8), 2, 'navy', INK, { shade: 'black' }); s.form(shift(f, -.6), circle(22.4, 21, 8.2), 1.4, 'white'); s.form(shift(f, .6), circle(23, 21.6, 3.2), 1.2, 'black');
    s.recess(f, rrect(39.6, 24, 21, 10.6, 3), 1.4, 'navy', M.white.L, { shade: 'white' }); s.part('dial', () => s.decal(shift(f, -1.4), rrect(49.5, 25.4, 1.8, 8, .8), RED));
    for (const [u, m] of [[44.4, 'white'], [56, 'blue']]) s.form(shift(f, 2), circle(u, 13.4, 4), 2, m);
  } },

  store: { label: '商店', draw(s) {
    const t = s.stand(-7, -7, 86, 68, 15, { h: 5 }), f = left(0, 42, 9), A = right(72, 42, 9);
    s.acrylic(() => {
      box(s, t, [0, 0, 72, 42, 46], 3, 'white', { hatch: 'right' });
      s.recess(f, rrect(8, 0, 18, 29, 2), 2, 'white', NAVY, { shade: 'black' }); s.decal(shift(f, -2), circle(22, 14, 1.5), '#fff');
      s.recess(f, rrect(33, 9, 31, 20, 3), 2, 'white', M.lite.L, { shade: 'main' }); s.decal(shift(f, -2), rrect(40, 9, 9, 7.6, 1.4), NAVY); s.stroke(shift(f, -2), 'M42.4 16.4v1a2.1 2.1 0 0 0 4.2 0v-1', NAVY, 1);
      s.part('awning', () => s.block(-2, -2, 55, 76, 46, 5, 4, 'navy', { hatch: 'right' }));
    }, A, poly([[-12, 34, 1.2], [-12, 38.5, 1.2], [0, 45.6, .6], [0, 34, .6]]), 72, { clear: .34, frost: .5 });
    // White stripes on the slope and on the edge that hangs from it.
    s.part('awning', () => { for (const u of [12, 36, 60]) { s.raw(`<path d="${quad([[u, 44, 54.3], [u + 12, 44, 54.3], [u + 12, 54, 47.6], [u, 54, 47.6]])}" fill="#FFFFFF"/>`); s.raw(`<path d="${quad([[u, 54, 47.65], [u + 12, 54, 47.65], [u + 12, 54, 43], [u, 54, 43]])}" fill="#E3E8ED"/>`); } });
  } },

  camera: { label: '相机', draw(s) {
    const t = s.stand(-6, 2, 88, 40, 19, { h: 5 }), f = left(0, 30, 9);
    s.rest(t, [top(0, 12, 9), rrect(4, 0, 68, 18, 5), HIGH, 'white', () => s.form(f, poly([[0, 0, 12], [0, 44, 12], [24, 44, 3], [29, 53, 4], [51, 53, 4], [56, 44, 3], [76, 44, 12], [76, 0, 12]]), 18, 'white')]);
    ruled(s, f, rrect(0, 12.8, 76, 18.6, 0), NAVY, '#C3CFD8', .42); ruled(s, right(76, 30, 9), rrect(0, 12.8, 18, 18.6, 0), '#22323F', '#C3CFD8', .42);
    s.decal(f, rrect(33, 46.2, 14, 3.6, 1.8), BLUE); s.disc(62, 21, 53, 4.6, 3.2, 'blue');
    s.part('lens', () => { const c = [43, 23.4]; s.form(shift(f, 9), circle(...c, 18), 9, 'white', { hatch: 'right' }); s.form(shift(f, 11), circle(...c, 14.6), 2, 'black'); s.recess(shift(f, 11), circle(...c, 11.4), 2, 'black', INK, { shade: 'black' });
    s.decal(shift(f, 9), circle(44.6, 25, 7.4), BLUE); s.decal(shift(f, 9), circle(41.6, 28.2, 2.2), '#fff'); });
  } },

  lock: { label: '锁', draw(s) {
    const t = s.stand(-6, 2, 64, 36, 18, { h: 5 }), f = left(0, 30, 9), c = circle(27.2, 20.4, 12), Z = 49;
    const bow = (low) => s.form(left(9, 24, Z), curve([0, -low], [[0, 9]], [[0, 18.4], [7.6, 26], [17, 26]], [[26.4, 26], [34, 18.4], [34, 9]], [[34, -low]], [[25, -low]], [[25, 9]], [[25, 13.5], [21.5, 17], [17, 17]], [[12.5, 17], [9, 13.5], [9, 9]], [[9, -low]], [[0, -low]]), 10, 'navy', { hatch: 'right' });
    // The body is clear, so the legs of the shackle and the latch between them show inside it.
    s.acrylic(() => { s.rest(t, [top(0, 8, 9), rrect(6, 2, 40, 18, 5), HIGH, 'white', () => [s.path(f, [rrect(0, 0, 52, 40, 10)])]]); s.part('shackle', () => bow(25)); }, f, rrect(0, 0, 52, 40, 10), 22, { clear: .34, frost: .55 });
    s.part('shackle', () => bow(0));
    s.cast(s.path(f, [rrect(0, 0, 52, 40, 10)]), f, c, [3, -3], 'acrylic'); const p = shift(f, 3); s.form(p, c, 3, 'white'); s.recess(p, keyhole(27.2, 23, 4.8, 2.4, 11), 1.8, 'white', NAVY, { shade: 'black' });
  } },

  database: { label: '数据库', draw(s) {
    s.ground(circle(0, 0, 27));
    s.acrylic(() => {
      s.disc(0, 0, 0, 30, 6, 'black'); const w = s.disc(0, 0, 6, 27, 14, 'white', { hatch: true });
      s.decal(around(27, 8, 13), [circle(0, 0, 2)], RED); s.decal(around(27, -12, 13), rrect(-4.6, -1.1, 9.2, 2.2, 1.1), NAVY);
      s.rest(w[0], [top(0, 0, 20), circle(0, 0, 24.5), LOW, 'white', () => s.disc(0, 0, 23, 27, 14, 'navy', { hatch: true })]);
      s.disc(0, 0, 37, 17, 8, 'white');
    }, top(0, 0, 57), circle(0, 0, 27), 17, { clear: .34, frost: .6, name: 'lid' });
  } },

  mail: { label: '邮件', draw(s) {
    const t = s.stand(-6, 1, 86, 38, 19, { h: 5 }), f = left(0, 30, 9), c = rrect(0, 0, 74, 46, 8);
    s.acrylic(() => {
      s.rest(t, [top(0, 8, 9), rrect(4, 0, 66, 22, 5), HIGH, 'white', () => {
        let all; s.part('letter', () => { all = s.form(left(0, 13, 9), poly([[0, 0, 6], [0, 47, 5], [37, 75, 7], [74, 47, 5], [74, 0, 6]]), 5, 'navy', { hatch: ['left', 'right'] }); const q = left(6, 20, 9);
        s.form(q, rrect(0, 0, 62, 61, 4), 4, 'white'); s.decal(q, [rrect(7, 51.5, 24, 2.6, 1.3), rrect(7, 45, 34, 2.6, 1.3), rrect(7, 38.5, 40, 2.6, 1.3)], '#A3ADB5'); s.decal(q, rrect(47, 46.6, 9, 9, 2), BLUE); });
        return [...all, s.path(f, [c])];
      }]);
    }, f, c, 9, { clear: .32, frost: .5 });
    s.stroke(f, 'M5 41L33.4 20.6Q37 18 40.6 20.6L69 41', '#fff', 1.6 * s.w);
  } },

  'cloud-upload': { label: '上传', draw(s) {
    const t = s.stand(0, 0, 66, 40, 15, { h: 6 }), f = left(2, 31, 10), c = cloud([[14, 14, 14], [32, 25, 20], [51, 13, 13]]), h = 2.6, P = (u, v, r) => [32 + h + u, 22.5 + h + v, r];
    s.acrylic(() => s.rest(t, [top(2, 12, 10), rrect(8, 0, 48, 19, 9), HIGH, 'white', () => s.form(shift(f, -9), c, 10, 'white', { hatch: 'right' })]), f, c, 9, { clear: .24, frost: .6 });
    s.part('arrow', () => raise(s, s.path(f, [c]), f, poly([P(-3.5, -13.5, 2), P(-3.5, 1.5, .5), P(-10.5, 1.5, 2), P(0, 13.5, 2.4), P(10.5, 1.5, 2), P(3.5, 1.5, .5), P(3.5, -13.5, 2)]), 'white', 'acrylic', h));
  } },

  'smart-speaker': { label: '音箱', draw(s) {
    const t = s.plinth(0, 0, 33);
    s.acrylic(() => { s.rest(t, [top(0, 0, 9), circle(0, 0, 24), HIGH, 'white', () => s.disc(0, 0, 9, 25, 36, 'navy', { hatch: true })]); s.disc(0, 0, 45, 19, 9, 'white'); }, top(0, 0, 54), circle(0, 0, 25), 9, { clear: .36, frost: .5 });
    s.disc(0, 0, 54, 25, 7, 'white'); const q = top(0, 0, 61); s.recess(q, circle(0, 0, 18), 1.6, 'white', NAVY, { shade: 'black' }); s.part('button', () => s.disc(0, 0, 59.4, 6, 2.6, 'blue'));
  } },

  'chart-bar': { label: '图表', draw(s) {
    const t = s.stand(0, 0, 34, 80, 17, { h: 5 }), c = rrect(0, 0, 20, 20, 6), bar = (i, y, h, draw) => [top(7, y, 9), c, LOW, 'white', draw ?? (() => s.block(7, y, 9, 20, 20, h, 6, h > 40 ? 'navy' : 'white', { hatch: h > 40 ? 'right' : [] })), `bar${i}`];
    s.acrylic(() => s.rest(t, bar(0, 6, 58), bar(1, 30, 37, () => s.block(11, 34, 9, 12, 12, 22, 3, 'blue')), bar(2, 54, 18)), top(7, 30, 46), c, 37, { clear: .34, frost: .5 });
    s.part('bar2', () => s.block(7, 54, 9, 20, 20, 18, 6, 'white'));
  } },

  settings: { label: '设置', draw(s) {
    s.ground(circle(0, 0, 32)); const t = top(0, 0, 26), hole = circle(0, 0, 17);
    s.disc(0, 0, 0, 32, 4, 'black'); s.disc(0, 0, 4, 32, 7, 'white', { hatch: true }); s.part('gear', () => gear(s, 0));
    s.raw(`<g clip-path="url(#${s.def('clipPath', '', `<path d="${s.path(t, [hole])}"/><path d="M-15-80H15V-26H-15Z"/>`)})">${s.group(() => s.acrylic(() => s.disc(0, 0, 11, 6, 19, 'white'), top(0, 0, 36), circle(0, 0, 11), 25, { clear: .36, frost: .4 }))}</g>`);
    s.decal(top(0, 0, 36), circle(0, 0, 3), '#FFFFFF');
  } }
};
const quad = (ps) => 'M' + ps.map(([x, y, z]) => `${((x - y) * .8660254).toFixed(2)} ${((x + y) * .5 - z).toFixed(2)}`).join('L') + 'Z';
/** The motions of those that move in a way of their own. */
export const HOVER = {
  calculator: { play: 760, draw: (_, t) => Object.fromEntries([0, 4, 8].map((i, k) => [`key${i}`, up(-2.4 * bump(t, k * 160, 420))])) },
  radio: { hold: [0], draw: ([h]) => ({ dial: along(-5 * h) }) },
  store: { hold: [0], draw: ([h]) => ({ awning: up(2.8 * h) }) },
  camera: { hold: [0], draw: ([h]) => ({ lens: out(4 * h) }) },
  lock: { play: 560, draw: (_, t) => ({ shackle: up(t < 420 ? 3.8 * smooth(clamp(t / 240)) * (1 - clamp((t - 320) / 100) ** 2) : .5 * Math.sin(Math.PI * clamp((t - 420) / 140))) }) },
  database: { hold: [0], draw: ([h]) => ({ lid: up(4 * h) }) },
  mail: { hold: [0], draw: ([h]) => ({ letter: up(4 * h) }) },
  'cloud-upload': { play: 620, draw: (_, t) => ({ arrow: up(3 * bump(t, 0, 620)) }) },
  'smart-speaker': { play: 520, draw: (_, t) => ({ button: up(-1.5 * bump(t, 0, 520)) }) },
  'chart-bar': { hold: [120, 60, 0], draw: (h) => Object.fromEntries(h.map((v, i) => [`bar${i}`, up([3.8, 5, 2.6][i] * v)])) }
};
