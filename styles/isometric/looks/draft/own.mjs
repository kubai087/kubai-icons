// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Twelve icons drawn for the line-art material itself. x runs to the lower right, y to the lower left, z up.
import { plane, poly, rrect, circle, curve } from '../../geometry.mjs';
import { n2, smooth, bump, by, up, lift, blink } from '../../hover.mjs';

const top = (x, y, z) => plane('top', [x, y, z]), left = (x, y, z) => plane('left', [x, y, z]), right = (x, y, z) => plane('right', [x, y, z]);
const cubic = (a, b, c, d) => ({ p: [a, b, c, d] });
// A plane through a point with two axes of its own, for parts that lean.
const leaning = (o, u, v) => ({ side: 'left', o, u, v, n: [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map((c, _, a) => c / Math.hypot(...a)) });

export const ICONS = {
  gift: { label: '礼物', hover: lift('lid'), draw(s) {
    const W = 50, H = 31, L = W + 6, b = 20, w = 10, f = left(0, W, 0), r = right(W, W, 0);
    s.block(0, 0, 0, W, W, H, 0, 'soft', { art: () => { s.patch(f, rrect(b, 0, w, H), 'pop'); s.patch(r, rrect(b, 0, w, H), 'pop'); } });
    const t = top(-3, -3, H + 10), lf = left(-3, W + 3, H), lr = right(W + 3, W + 3, H), c = b + 3;
    s.part('lid', () => {
    s.block(-3, -3, H, L, L, 10, 0, 'soft', { art: () => {
      s.patch(t, rrect(0, c, L, w), 'pop'); s.patch(t, rrect(c, 0, w, L), 'pop'); s.patch(t, rrect(c + .3, c - .6, w - .6, w + 1.2), 'pop', { line: false });
      s.patch(lf, rrect(c, 0, w, 10), 'pop'); s.patch(lr, rrect(c, 0, w, 10), 'pop');
    } });
    // The bow lies along one of the ribbons: the far loop, the knot, then the near loop.
    const m = W / 2, across = (d) => left(m, m + d, H + 10), P = (d) => (u, v) => [d * (u * .94 + 2.2), v];
    const loop = (d, i = 0) => { const p = P(d); return curve(p(2 + i * 1.5, 2.4 + i * .5), [p(6 + i * .6, 10), p(13, 17 - i), p(19 - i * .3, 16 - i)], [p(26 - i, 15 - i), p(26 - i, 4 + i * .6), p(18, 2 + i)], [p(13, .8 + i), p(7, .6 + i * .9), p(2 + i * 1.5, 2.4 + i * .5)]); };
    const ribbon = (d) => s.form(across(5), loop(d), 10, 'pop', { cap: 1, art: () => s.patch(across(5), loop(d, 2), 'pop', { level: 3 }) });
    ribbon(-1); s.form(across(5.6), rrect(-4, 0, 8, 8.4, 2.4), 11.2, 'pop', { cap: 1 }); ribbon(1);
    });
  } },


  'shopping-bag': { label: '购物袋', hover: { hold: [0], draw: ([h]) => ({ near: up(1.8 * h), far: up(1.8 * h) }) }, draw(s) {
    const W = 48, D = 22, H = 54, e = 13, z = 46, arch = (v0, v1) => [cubic([e, v0], [e, v0 + (v1 - v0) * 1.2], [W - e, v0 + (v1 - v0) * 1.2], [W - e, v0])], f = left(0, D, 0), g = right(W, D, 0);
    s.patch(left(0, 0, 0), rrect(0, 28, W, H - 28), 'paper', { level: 1 }); s.patch(right(0, D, 0), rrect(0, 28, D, H - 28), 'paper', { level: 3 });
    s.part('far', () => s.cord(left(0, 0, 0), arch(z + 2, 70), 2, 'pop'));
    s.patch(f, rrect(0, 0, W, H), 'soft', { line: false }); s.patch(g, rrect(0, 0, D, H), 'soft', { line: false });
    s.trace(g, [[D / 2, H], [D / 2, 0]]); s.trace(f, [[W, 0], [W, H]]);
    s.trace(f, [[0, 0], [0, H], [W, H]], { w: s.outer }); s.trace(g, [[0, H], [D, H], [D, 0], [0, 0]], { w: s.outer }); s.trace(f, [[0, 0], [W, 0]], { w: s.outer });
    for (const u of [e, W - e]) s.patch(f, circle(u, z, 2.4), 'deep', { level: 2 });
    s.part('near', () => s.cord(f, arch(z, 69), 2, 'pop'));
  } },

  truck: { label: '货车', hover: { play: 620, draw: (_, t) => ({ body: up(2.2 * bump(t, 0, 320) + 1.2 * bump(t, 300, 300)) }) }, draw(s) {
    const Y = 31;
    // Most of a wheel is under the body: it is drawn before it, and the part that stands out again after it.
    const wheel = (u, depth) => s.form(left(0, Y + 1, 0), circle(u, 7.6, 7.6), depth, 'deep', { thin: true });
    for (const u of [13, 65]) wheel(u, 6);
    s.block(10, 2, 7, 44, 27, 4, 0, 'deep');
    s.part('body', () => {
    s.block(0, 0, 11, 51, Y, 35, 0, 'paper');
    const cab = left(54, Y, 7);
    s.form(cab, poly([[0, 0], [0, 30], [13, 30], [25, 13], [25, 0]]), Y, 'soft', { art: () => {
      s.patch(cab, poly([[4, 15, 1], [4, 26, 1.4], [11.6, 26, 1.6], [19.4, 15, 1]]), 'paper', { level: 0 });
      const l = Math.hypot(12, 17), g = { side: 'right', o: [54 + 13, Y, 37], u: [0, -1, 0], v: [12 / l, 0, -17 / l], n: [17 / l, 0, 12 / l] };
      s.patch(g, rrect(3.5, 2.8, Y - 7, l - 5.6, 1.6), 'paper', { level: 0 });
      const n = right(79, Y, 7); for (const u of [3, Y - 8]) s.patch(n, rrect(u, 4.4, 5.4, 4.2, 1.6), 'pop', { level: 1 });
    } });
    });
    for (const u of [13, 65]) { wheel(u, 1); s.patch(left(0, Y + 1, 0), circle(u, 7.6, 3.4), 'paper'); }
  } },


  'credit-card': { label: '银行卡', hover: lift('card'), draw(s) {
    const c = rrect(0, 0, 62, 40, 5), t = top(0, 0, 7);
    s.form(top(0, 6, 3.5), c, 3.5, 'paper', { cap: 1 });
    s.part('card', () => s.form(t, c, 3.5, 'soft', { art: () => { s.patch(t, rrect(7, 12, 11, 8.4, 2), 'pop', { level: 1 }); s.patch(t, rrect(7, 29, 22, 2.6, 1.3), 'deep', { level: 1, line: false }); s.patch(t, rrect(43, 29, 11, 2.6, 1.3), 'deep', { level: 1, line: false }); } }));
  } },

  camera: { label: '相机', hover: { play: 620, draw: (_, t) => ({ button: up(-2.2 * bump(t, 0, 320)), glint: { opacity: n2(1 - .9 * bump(t, 200, 420)) } }) }, draw(s) {
    const D = 19, f = left(0, D, 0), c = [41, 23], g = left(0, D + 13, 0);
    s.form(f, poly([[0, 0, 5], [0, 46, 5], [24, 46, 1], [29, 54, 3], [53, 54, 3], [58, 46, 1], [76, 46, 5], [76, 0, 5]]), D, 'paper', { art: () => { s.patch(f, rrect(0, 9, 76, 25), 'soft', { level: 1 }); s.patch(right(76, D, 0), rrect(0, 9, D, 25), 'soft'); } });
    s.part('button', () => s.disc(66, 9, 46, 4.6, 3.4, 'pop', { thin: true }));
    s.form(g, circle(...c, 17), 13, 'paper'); s.patch(g, circle(...c, 11.6), 'deep', { level: 2 }); s.part('glint', () => s.patch(g, circle(...c, 5.6), 'soft', { level: 0, line: false }));
  } },

  database: { label: '数据库', hover: { hold: [0, 60], draw: ([a, b]) => ({ tier2: up(4.4 * a), tier1: up(2 * b) }) }, draw(s) {
    const R = 30, h = 14;
    for (const i of [0, 1, 2]) {
      // The spindle on top of a disc reaches into the next one, so that the gap can open.
      const z = i * (h + 4); const tier = () => { s.disc(0, 0, z, R, h, i === 1 ? 'soft' : 'paper');
      const a = 76 * Math.PI / 180; s.patch(leaning([R * Math.cos(a), R * Math.sin(a), z + h / 2], [Math.sin(a), -Math.cos(a), 0], [0, 0, 1]), circle(0, 0, 2.5), 'pop', { level: 1 });
      if (i < 2) s.disc(0, 0, z + h, R - 5, 9, 'deep', { thin: true }); else s.patch(top(0, 0, 50), circle(0, 0, 20), 'soft', { level: 1 }); }; i ? s.part(`tier${i}`, tier) : tier();
    }
  } }
};
