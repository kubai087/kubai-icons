// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The example icons of the isometric style. Each has a label and draw(s), which builds it from the
// helpers of kit.mjs; add new ones in the same form. Parts with a name move in motions.mjs.
import { project, shift, poly, rrect, circle, arc, cloud, curve, profile, move, soften, band } from './geometry.mjs';
import { top, left, right, INK, keyhole, HIGH, LOW, UP, OUT, board, cube, box, ribbon, standing, lying, spin, slice, raise, person, bust, page, phones, gable, wheel, sweep, sweepPath, heart, plus, round, sit, sign, brick, star, girdle, jewel, wrap, swing, annular, puff, inside, peg, lit, onFloor, desk, scribe } from './parts.mjs';
import { NATURE } from './set-nature.mjs';
import { FOOD } from './set-food.mjs';
import { HOME } from './set-home.mjs';
import { DEVICE } from './set-device.mjs';
import { TRAVEL } from './set-travel.mjs';
import { TOOLS } from './set-tools.mjs';
import { PLAY } from './set-play.mjs';
import { WORK } from './set-work.mjs';
import { MORE } from './set-more.mjs';
import { FORM } from './set-form.mjs';
import { BLOCK } from './set-block.mjs';

const HOLE = circle(0, 0, 17);
// The gear of `settings`, turned by an angle in degrees.
function gear(s, angle = 0) {
  const n = 8, teeth = poly(Array.from({ length: n }, (_, i) => [[-13.5, 27.5, 2.5], [-9, 36, 3.5], [9, 36, 3.5], [13.5, 27.5, 2.5]].map(([d, q, k]) => { const t = ((i + .5) / n * 360 + d + angle) * Math.PI / 180; return [q * Math.cos(t), q * Math.sin(t), k]; })).flat());
  s.form(top(0, 0, 26), teeth, 15, 'main', { holes: [HOLE] });
}
// The two fans of `graphics-card`, turned by an angle in degrees.
function fans(s, angle = 0) {
  const blade = (cu, cv, k) => { const a = (k * 360 / 7 + angle) * Math.PI / 180, P = (q, t) => [cu + q * Math.cos(a + t), cv + q * Math.sin(a + t), .6]; return poly([P(3, -.35), P(11, -.02), P(11.2, .42), P(3, .5)]); };
  for (const u of [19, 53]) {
    s.decal(left(0, 27, 15), Array.from({ length: 7 }, (_, k) => blade(u, 17.5, k)), s.M.lite.L);
    s.form(left(0, 28.4, 15), circle(u, 17.5, 4.2), 1.6, 'white');
  }
}
// The ball of `globe`, and its meridians at an angle in degrees: they meet the same lines again every 60.
const BALL = [[0, 0, 51], 23];
function meridians(s, angle = 0) { s.raw(`<path d="${[0, 60, 120].map((q) => { const t = (q + 17 + angle) * Math.PI / 180; return band(...BALL, [-Math.sin(t), Math.cos(t), 0], 0, 1.3); }).join('')}" fill="#fff"/>`); }
// The needle of `gauge` and the wheel of `vault`, turned by an angle in degrees.
function needle(s, angle = 0) { s.form(left(0, 27.5, 13), poly(spin([[-5, -2.4, 2.2], [22, -.8, .7], [22, .8, .7], [-5, 2.4, 2.2]], [34, 6], 128 + angle)), 2, 'black'); s.form(left(0, 28.5, 13), circle(34, 6, 3), 1.6, 'white'); }
function dial(s, angle = 0) {
  for (const k of [0, 60, 120]) s.form(left(0, 47.4, 13), ribbon(spin([[-12.4, 0], [12.4, 0]], [26.6, 27.6], k + angle), 3), 2, 'black');
  s.form(left(0, 48.8, 13), circle(27, 28, 5.5), 3.4, 'white');
}
// The minute hand of `clock`, the needle of `compass`, the ring of `watch` and of `thermostat`, turned by an angle in degrees.
function minute(s, angle = 0) { s.form(shift(left(0, 26, 9), -.4), ribbon(spin([[0, -5], [0, 20]], [32, 32], -angle), 3.2), .8, 'main'); }
function pointer(s, angle = 0) {
  const c = [0, 0], q = top(0, 0, 24.6), at = (pts) => poly(spin(pts, c, 20 + angle)); s.form(q, at([[-5.4, 0, .6], [0, -23, .8], [5.4, 0, .6]]), 1.8, 'black'); s.form(q, at([[5.4, 0, .6], [0, 23, .8], [-5.4, 0, .6]]), 1.8, 'main'); s.disc(0, 0, 24.6, 3, 1.6, 'white');
}
function activity(s, angle = 0) { const p = shift(left(0, 28, 17), -1.6); s.stroke(p, sweepPath(sweep(21, 23, 11, 90 - angle, -150 - angle)), s.M.C, 4); }
function dialRing(s, angle = 0) { const f = shift(left(0, 20, 9), 3); s.stroke(f, sweepPath(sweep(32, 34, 19.4, 225 - angle, 20 - angle)), s.M.C, 4.4); }

// Parts that turn in space.
const driveArm = swing([60, 36, 0], (s) => { const z = 17.6; s.form(top(0, 0, z), poly([[62, 30.5, 3], [41, 18.5, 1.2], [39, 21.5, 1.2], [56, 41.5, 3], [66, 41.5, 3]]), 2, 'lite'); s.disc(60, 36, z, 4.4, 2, 'black'); }, 'z');
const FLAP = poly([[3, 47.5, 2.5], [37, 17, 6], [71, 47.5, 2.5]]), mailFlap = swing([0, 27.6, 56.5], (s) => { s.form(left(0, 27.6, 9), FLAP, 2.6, 'white'); s.form(left(0, 29.4, 9), circle(37, 28, 4.6), 1.8, 'black'); }, 'x');
const bookCover = swing([0, 52, 25], (s) => { s.block(0, 0, 25, 68, 52, 4, 5, 'main'); s.decal(top(0, 0, 29), [rrect(14, 15, 30, 4, 2), rrect(14, 24, 20, 4, 2)], '#fff'); }, 'x');
const RINGS = Array.from({ length: 6 }, (_, k) => 9 + k * 9.6), notebookCover = swing([0, 0, 20], (s) => { s.block(0, 0, 20, 54, 66, 4, 5, 'main'); s.block(19, 14, 24, 26, 18, 1.6, 3, 'white'); s.decal(top(0, 0, 25.6), [rrect(24, 20, 16, 2, 1), rrect(24, 25, 10, 2, 1)], INK); s.decal(top(0, 0, 24), RINGS.map((y) => circle(6, y, 2.5)), INK); });
const storeAwning = swing([0, 42, 54.6], (s) => { for (let i = 0; i < 6; i++) s.form(right(12 + i * 12, 42, 9), poly([[-11, 34, 1.2], [-11, 38.5, 1.2], [0, 45.6, .6], [0, 34, .6]]), 12, i % 2 ? 'white' : 'main'); }, 'x');
const homeDoor = swing([21.4, 47.2, 0], (s) => { const f = left(3, 48, 9); s.form(f, rrect(18.4, .2, 15.2, 22.4, 2.6), 1.4, 'lite'); s.decal(f, circle(30.4, 11, 1.5), INK); }, 'z');
const aidLid = swing([0, 12, 39], (s) => { s.form(left(0, 38, 9), poly([[0, 30, 1.6], [0, 42, 12], [74, 42, 12], [74, 30, 1.6]]), 26, 'main', { hatch: 'right' }); s.form(left(0, 28, 50.6), soften(curve([24, 0], [[24, 11]], [[50, 11]], [[50, 0]], [[45, 0]], [[45, 6]], [[29, 6]], [[29, 0]], [[24, 0]]), 2.4), 6, 'black'); s.form(left(0, 39.6, 40), rrect(54, -5, 8, 10, 2), 1.6, 'black'); s.form(left(0, 39.6, 40), rrect(12, -5, 8, 10, 2), 1.6, 'black'); }, 'x');
export const ICONS = {
  'server-rack': { label: '服务器机柜', draw(s) {
    const t = s.stand(-6, 2, 52, 42, 19, { h: 5 }), f = left(0, 38, 9);
    s.rest(t, [top(0, 8, 9), rrect(0, 0, 40, 30, 4), HIGH, 'white', () => s.form(f, rrect(0, 0, 40, 74, 7), 30, 'main', { hatch: 'right' })]);
    const bay = s.recess(f, rrect(4, 4, 32, 66, 3.6), 3, 'main', INK, { shade: 'black' });
    inside(s, bay, () => [['white', 'main'], ['white', 'main'], ['lite', 'white'], ['white', 'main']].forEach(([m, lamp], i) => {
      const p = shift(f, -1), v = 6 + i * 15.8;
      s.form(p, rrect(5, v, 29, 14, 1.8), 2, m);
      s.decal(p, [7, 11].map((k) => rrect(9, v + k - 3, 12, 1.3, .65)), m === 'white' ? INK : '#fff');
      s.part(`lamp${i}`, () => s.decal(p, circle(29, v + 7, 2.1), lamp === 'main' ? s.M.C : '#fff'));
    }));
  } },
  container: { label: '容器', draw(s) {
    const t = s.stand(-7, -7, 84, 42, 12, { h: 5 }), box = (z, m) => {
      const f = left(0, 28, z), e = right(70, 28, z), M = s.M[m], main = m === 'main', all = s.block(0, 0, z, 70, 28, 29, .8, m), ribs = (d) => Array.from({ length: 13 }, (_, k) => rrect(5.2 + k * 4.7 + d, 3.6, d ? .7 : 2.2, 21.4, .3));
      // Each rib of the steel has a shaded flank and a lit one.
      s.decal(f, ribs(0), main ? M.R : M.right[0]); s.decal(f, ribs(2.2), main ? M.T : '#fff');
      s.decal(e, rrect(13.7, 2.4, .6, 23.6, 0), main ? M.right[1] : M.line);
      s.decal(e, [5, 9.6, 17.6, 22.2].map((u) => rrect(u, 2.8, .8, 22.8, .4)), main ? '#fff' : INK);
      s.decal(e, [9.6, 17.6].map((u) => rrect(u - .9, 11, 2.6, 1.5, .5)), main ? '#fff' : INK);
      for (const v of [0, 26.2]) { s.decal(f, [rrect(0, v, 3.2, 2.2, .5), rrect(66.8, v, 3.2, 2.2, .5)], INK); s.decal(e, [rrect(0, v, 3.2, 2.2, .5), rrect(24.8, v, 3.2, 2.2, .5)], INK); }
      return all;
    };
    const [base] = s.rest(t, [top(0, 0, 9), rrect(0, 0, 70, 28, 1.6), LOW, 'white', () => box(9, 'white')])[0];
    s.part('lid-pool', () => s.cast(base, top(0, 0, 38), rrect(1, 1, 68, 26, 1), [2, -2], 'white'));
    s.part('upper', () => box(38, 'main'));
  } },
  'cloud-upload': { label: '上传', draw(s) {
    // The arrow is raised by h, which moves it down and to the left on screen; its contour makes up for that, so it sits on the centre of mass of the cloud, which is lower than the middle of its box. Its side shows on the right, which counts as part of it: the face goes that much to the left.
    const t = s.stand(0, 0, 66, 40, 15, { h: 6 }), g = left(2, 31, 10), c = cloud([[14, 14, 14], [32, 25, 20], [51, 13, 13]]), h = 2.6, P = (u, v, r) => [29 + h + u, 19.5 + h + v, r];
    const arrow = poly([P(-3.5, -13.5, 2), P(-3.5, 1.5, .5), P(-10.5, 1.5, 2), P(0, 13.5, 2.4), P(10.5, 1.5, 2), P(3.5, 1.5, .5), P(3.5, -13.5, 2)]);
    s.rest(t, [top(2, 12, 10), rrect(8, 0, 48, 19, 9), HIGH, 'white', () => s.form(g, c, 19, 'main', { hatch: 'right' }), 'cloud']);
    s.part('arrow', () => raise(s, s.path(g, [c]), g, arrow, 'white', 'main', h));
  } },
  cube: { label: '立方体', draw(s) {
    const t = s.stand(-8, -8, 68, 68, 19, { h: 5 }), a = 25, g = 2, at = (i) => i * (a + g), tone = { '1,1,0': 'main', '0,1,0': 'white', '1,0,0': 'main', '0,0,1': 'main', '1,0,1': 'white', '0,1,1': 'main', '0,0,0': 'main' };
    s.rest(t, [top(0, 0, 9), rrect(0, 0, 52, 52, 5), HIGH, 'white', () => {
      const all = [];
      for (const k of [0, 1]) for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) if (i + j + k < 3) all.push(...s.block(at(i), at(j), 9 + at(k), a, a, a, 6, tone[[i, j, k]], { hatch: tone[[i, j, k]] === 'main' ? 'right' : [] }));
      return all;
    }]);
    s.cast(s.path(top(at(1), at(1), 9 + a), [rrect(0, 0, a, a, 4)]), top(at(1), at(1), 9 + a), rrect(1, 1, a - 2, a - 2, 3), [3, -3], 'main');
    s.part('corner', () => s.block(at(1), at(1), 9 + at(1) + 3, a, a, a, 6, 'black'));
  } },
  network: { label: '网络', draw(s) {
    const t = s.stand(0, 0, 78, 78, 23, { h: 5 }), d = top(0, 0, 9), ends = [[16, 64, 'white'], [64, 16, 'black'], [62, 62, 'lite']];
    s.rest(t, [top(21, 21, 9), circle(0, 0, 15.5), HIGH, 'white', () => {
      const all = s.disc(21, 21, 9, 15.5, 32, 'main', { hatch: true });
      s.recess(top(6, 6, 41), circle(15, 15, 7.5), 2.4, 'main', '#fff', { shade: 'white' });
      return all;
    }, 'hub']);
    s.raw(`<g fill="none" stroke="${s.M.C}" stroke-width="3" stroke-linecap="round">${s.trace(d, [[16, 37.5], [16, 60]], [[37.5, 16], [60, 16]], [[32, 32], [60, 60]])}</g>`);
    s.rest(t, ...ends.map(([x, y, m], i) => [top(x, y, 9), circle(0, 0, 8.5), 2, m === 'black' ? 'plain' : 'white', () => { const all = s.disc(x, y, 9, 8.5, 11, m); s.decal(top(x, y, 20), circle(0, 0, 3.4), m === 'white' ? s.M.C : '#fff'); return all; }, `node${i}`]));
  } },
  'api-gateway': { label: 'API 网关', draw(s) {
    const t = s.stand(0, 0, 62, 78, 19, { h: 5 }), d = top(0, 0, 9), f = left(4, 44, 9), lane = s.recess(d, rrect(21, 16, 20, 57, 4), 1.6, 'white', s.M.C, { shade: 'main' });
    s.rest(t, [top(4, 28, 9), rrect(0, 0, 13, 16, 3), LOW, 'white', () => s.form(f, poly([[0, 0, 2], [0, 58, 26.9], [54, 58, 26.9], [54, 0, 2], [41, 0, 2], [41, 36, 13.9], [13, 36, 13.9], [13, 0, 2]]), 16, 'main', { hatch: 'right' })],
      [top(45, 28, 9), rrect(0, 0, 13, 16, 3), LOW, 'white', () => s.dry(() => s.block(45, 28, 9, 13, 16, 20, 3, 'main'))]);
    s.recess(f, rrect(13, 42, 28, 7.4, 3.7), 1.8, 'main', INK, { shade: 'black' });
    [19, 27, 35].forEach((u, i) => s.part(`lamp${i}`, () => s.decal(shift(f, -1.8), circle(u, 45.7, 2), '#fff')));
    s.part('packet', () => { s.block(24, 50, 7.4, 14, 14, 13, 3.5, 'white'); s.decal(left(24, 64, 7.4), rrect(4, 5.2, 6, 2.6, 1.3), INK); });
  } },
  blocks: { label: '积木', draw(s) {
    const t = s.stand(-7, -7, 82, 46, 13, { h: 5 }), brick = (x, y, z, m) => {
      const all = s.block(x, y, z, 33, 32, 20, 2.6, m, { hatch: m === 'main' ? 'right' : [] });
      for (const [a, b] of [[9, 8.5], [24, 8.5], [9, 23.5], [24, 23.5]]) all.push(...s.disc(x + a, y + b, z + 20, 5, 3.6, m));
      return all;
    };
    s.rest(t, [top(0, 0, 9), rrect(0, 0, 68, 32, 3), HIGH, 'white', () => [...brick(0, 0, 9, 'black'), ...brick(35, 0, 9, 'main')]]);
    s.part('brick', () => brick(17.5, 0, 29, 'white'));
  } },
  'hard-drive': { label: '硬盘', redraw: { arm: driveArm }, draw(s) {
    s.block(-2, -2, 0, 78, 56, 4, 7, 'black');
    s.block(0, 0, 4, 74, 52, 12, 6, 'main', { hatch: 'right' });
    const z = 12.6, well = s.recess(top(0, 0, 16), rrect(4, 4, 66, 44, 5), 3.4, 'main', s.M.black.L, { shade: 'black' }), c = [27, 26], q = [60, 36];
    s.raw(`<g clip-path="${s.clip(well)}">${s.group(() => {
      const disk = s.disc(...c, z, 20, 1.8, 'white');
      s.raw(`<g fill="none" stroke="${s.M.white.R}" stroke-width=".8"><path d="${s.path(top(...c, z + 1.8), [circle(0, 0, 16)])}"/><path d="${s.path(top(...c, z + 1.8), [circle(0, 0, 11.5)])}"/></g>`);
      s.part('disk', () => s.decal(top(...c, z + 1.8), [[-24, 14], [156, 194]].map(([a, b]) => annular(18.4, 9, a, b)), s.M.lite.T));
      s.disc(...c, z + 1.8, 6.4, 1.6, 'main'); s.decal(top(...c, z + 3.4), circle(0, 0, 2.4), '#fff');
      s.cast(disk[0], top(0, 0, z + 1.8), poly([[60, 31, 2], [40, 20, 1.5], [38.5, 23, 1.5], [57, 40, 2]]), [2, -2], 'white');
      s.part('arm', () => driveArm(s));
    })}</g>`);
  } },
  'memory-stick': { label: '内存条', draw(s) {
    const t = s.stand(-7, -5, 92, 46, 12, { h: 5 }), slot = (y) => [top(0, y, 9), rrect(0, 0, 78, 11, 3), LOW, 'plain', () => { const all = s.block(0, y, 9, 78, 11, 7, 3, 'black'); s.decal(top(0, y, 16), rrect(5, 4, 68, 3, 1.5), '#000'); return all; }];
    const clip = (x, y) => s.block(x, y + 1, 16, 5, 9, 9, 1.6, 'white');
    s.rest(t, slot(3), slot(22)); clip(0, 3); clip(73, 3); clip(0, 22);
    s.slide('stick', UP, 5, (more) => {
      const f = left(5, 29.5, 15 - more), all = s.form(f, poly([[0, 0, .5], [0, 38 + more, 3], [68, 38 + more, 3], [68, 0, .5]]), 4, 'main', { hatch: 'right' });
      s.decal(f, Array.from({ length: 13 }, (_, k) => rrect(3.5 + k * 4.8 + (k > 6 ? 1.5 : 0), more + 2.6, 2.8, 5, .6)), '#fff');
      for (let k = 0; k < 4; k++) s.form(shift(f, 2), rrect(5 + k * 15.3, 14 + more, 12, 17, 1.8), 2, k % 2 ? 'white' : 'black');
      return all;
    });
    clip(73, 22);
  } },
  'graphics-card': { label: '显卡', draw(s) {
    const t = s.stand(-9, 0, 92, 42, 19, { h: 5 }), f = left(0, 28, 15);
    s.rest(t, [top(-3, 11, 9), rrect(0, 0, 77, 21, 3), LOW, 'white', () => {
      const plate = s.form(left(-3.5, 28, 9), rrect(0, 0, 3.5, 47, 1), 18, 'white');
      s.block(10, 11, 9, 56, 21, 6, 2.5, 'black');
      return [...plate, ...s.form(f, rrect(0, 0, 74, 35, 5), 16, 'main', { hatch: 'right' })];
    }]);
    for (const u of [19, 53]) s.recess(f, circle(u, 17.5, 14.5), 2.6, 'main', INK, { shade: 'black' });
    s.part('fans', () => fans(s));
  } },
  globe: { label: '地球', draw(s) {
    const t = s.plinth(0, 0, 27), [[, , z], R] = BALL;
    s.rest(t, [top(0, 0, 9), circle(0, 0, 14), LOW, 'plain', () => { const all = s.disc(0, 0, 9, 14, 4, 'black'); return [...all, ...s.disc(0, 0, 13, 5, 20, 'black')]; }]);
    s.turn(top(0, 0, z - R), profile([0, 0], [[R * .5523, 0], [R, R * .4477], [R, R]], [[R, R * 1.5523], [R * .5523, R * 2], [0, R * 2]]), 'main');
    s.raw(`<path d="${[-.5, 0, .5].map((l) => band(...BALL, [0, 0, 1], l, 1.3)).join('')}" fill="#fff"/>`);
    s.part('meridians', () => meridians(s));
  } },
  lightbulb: { label: '灯泡', draw(s) {
    const t = s.plinth(0, 0, 23), z = 9;
    s.rest(t, [top(0, 0, z), circle(0, 0, 10), LOW, 'plain', () => {
      const all = s.disc(0, 0, z, 7.5, 3, 'black');
      for (const k of [0, 1, 2]) { all.push(...s.disc(0, 0, z + 2.6 + k * 4.5, 10, 3.2, 'white')); s.disc(0, 0, z + 5.8 + k * 4.5, 8.6, 1.3, 'black'); }
      return all;
    }]);
    const glass = () => s.turn(top(0, 0, z + 16), profile([9.5, 0], [[10, 9], [20, 13], [20, 26]], [[20, 37], [11, 46], [0, 46]]), 'acrylic');
    s.acrylic(() => s.turn(top(0, 0, z + 16), profile([5, 0], [[3, 14]]), 'white'), glass, { clear: .5, frost: .6 });
    s.part('glow', () => s.stroke(left(0, 0, z + 16), 'M-2.6 13L-8.4 30L-4.2 25.6L0 30L4.2 25.6L8.4 30L2.6 13', '#fff', 2));
  } },
  megaphone: { label: '喇叭', draw(s) {
    const t = s.stand(-20, -6, 44, 74, 19, { h: 5 }), a = (y) => left(2, y, 38);
    s.rest(t, [top(-4, 14, 9), rrect(0, 0, 12, 12, 4), LOW, 'plain', () => s.form(left(-3, 26, 9), poly([[0, 0, 2.5], [-1, 26, 1], [11, 26, 1], [10, 0, 2.5]]), 11, 'black')]);
    s.part('horn', () => {
      s.turn(a(0), profile([11, 0], [[11, 12]]), 'black');
      s.turn(a(12), profile([11, 0], [[12.4, 15], [15.5, 29], [25, 38]]), 'main', { hatch: true });
      s.turn(a(50), profile([25, 0], [[25, 3.2]], [[24.2, 4]]), 'white');
      s.recess(a(54), circle(0, 0, 21), 4, 'white', s.M.C, { shade: 'main' });
      s.turn(a(50), profile([8, 0], [[8, 3.3], [4.4, 6], [0, 6]]), 'white');
    });
  } },
  'user-round': { label: '头像', draw(s) {
    const t = s.plinth(32, 14, 27), f = left(0, 19, 9), c = [32, 36], h = 2.6;
    s.rest(t, [top(20, 9, 9), rrect(0, 0, 24, 11, 4), LOW, 'plain', () => s.block(20, 9, 9, 24, 11, 6, 4, 'black')]);
    const face = s.form(f, circle(...c, 31), 9, 'main', { hatch: 'right' })[0], P = (u, v) => [32 + h / 2 + u, 36 + h / 2 + v];
    raise(s, face, f, soften(curve(P(-16, -16), [P(-16, -7.5), P(-9, -3), P(0, -3)], [P(9, -3), P(16, -7.5), P(16, -16)], [P(-16, -16)]), 3.4), 'white', 'main', h);
    s.part('head', () => raise(s, face, f, circle(...P(0, 9), 8.6), 'white', 'main', h));
  } },
  flask: { label: '烧瓶', draw(s) {
    const t = s.stand(-28, -28, 56, 56, 23, { h: 5 }), q = top(0, 0, 9);
    s.acrylic(() => {
      s.rest(t, [q, circle(0, 0, 21), LOW, 'white', () => s.turn(q, profile([18, 1.5], [[21, 1.5], [21, 5], [19.6, 8]], [[13.5, 21]]), 'main', { hatch: true })]);
      s.decal(top(0, 0, 30), circle(0, 0, 13.5), s.M.lite.T);
    }, () => s.turn(q, profile([18, 0], [[24, 0], [24, 5], [21.5, 9]], [[8.6, 36]], [[8, 37.5], [8, 38.5], [8, 40]], [[8, 50]]), 'acrylic'), { clear: .62, frost: .4 });
    s.disc(0, 0, 59, 10, 4, 'white'); s.part('cork', () => s.turn(top(0, 0, 63), profile([7, 0], [[7.9, 6.3]], [[7.2, 7]]), 'black'));
  } },
  truck: { label: '货车', draw(s) {
    const t = s.stand(-7, -7, 92, 46, 14, { h: 5 }), z = 9, wheel = (x) => { s.form(left(0, 33, z), circle(x, 8, 8), 5, 'black'); s.decal(left(0, 33, z), circle(x, 8, 3.6), s.M.white.L); };
    s.rest(t, [top(0, 2, z), rrect(2, 0, 74, 30, 4), LOW, 'plain', () => s.block(10, 4, z + 5, 64, 26, 5, 2, 'black')]);
    s.part('cargo', () => { s.block(0, 1, z + 10, 51, 31, 36, 3, 'main', { hatch: 'right' }); s.decal(left(0, 32, z + 10), rrect(7, 14.4, 16, 2.4, 1.2), '#fff'); s.decal(left(0, 32, z + 10), rrect(7, 20, 27, 2.4, 1.2), '#fff'); });
    s.form(left(53, 32, z + 5), poly([[0, 0, 2], [0, 31, 4], [14, 31, 5], [24, 15, 4], [24, 0, 3]]), 31, 'white');
    s.decal(left(53, 32, z + 5), poly([[4, 15, 1.5], [4, 26.5, 2], [12.6, 26.5, 2], [19, 15, 1.5]]), INK);
    s.decal({ ...right(0, 0, 0), o: [68.2, 32, 42.3], v: [.53, 0, -.848] }, rrect(4, 0, 23, 13, 2), INK);
    s.decal(right(77, 32, z + 5), [rrect(3, 5, 5, 3.4, 1.4), rrect(23, 5, 5, 3.4, 1.4)], s.M.C);
    wheel(14); wheel(62);
  } },
  shield: { label: '防护', draw(s) {
    const t = s.plinth(31, 23, 27), f = left(5, 28, 11), edge = (k) => { const P = (u, v) => [26 + (u - 26) * k, 31 + (v - 31) * k]; return soften(curve(P(26, 1), [P(14, 8), P(1, 18), P(1, 34)], [P(1, 50)], [P(10, 51), P(19, 53), P(26, 58)], [P(33, 53), P(42, 51), P(51, 50)], [P(51, 34)], [P(51, 18), P(38, 8), P(26, 1)]), 2.4); };
    s.rest(t, [top(18, 18, 9), rrect(0, 0, 26, 11, 4), LOW, 'plain', () => s.block(18, 18, 9, 26, 11, 6, 4, 'black')]); peg(s, 31, 23.5, 15);
    s.part('shield', () => {
      const [b] = s.form(f, edge(1), 9, 'main', { hatch: 'right' }), p = shift(f, 2.4);
      s.cast(b, f, edge(.72), [2.4, -2.4], 'main'); s.form(p, edge(.72), 2.4, 'white');
      s.part('tick', () => s.stroke(p, 'M17.5 32L24 25.5L35 37.5', s.M.C, 5));
    });
  } },
  cpu: { label: '处理器', draw(s) {
    const t = s.stand(0, 0, 60, 60, 12, { h: 12, hatch: 'right' }), c = rrect(0, 0, 32, 32, 7), well = s.recess(top(0, 0, 16), rrect(9.5, 9.5, 41, 41, 9), 3, 'white', s.M.white.L);
    for (const k of [11, 26, 41]) { s.block(k, 60, 6, 9, 4, 4, 1.2, 'black'); s.block(60, k, 6, 4, 9, 4, 1.2, 'black'); }
    s.rest(well, [top(14, 14, 13), c, 2, 'white', () => {
      const all = s.block(14, 14, 13, 32, 32, 14, 7, 'main');
      s.recess(top(14, 14, 27), rrect(9.5, 9.5, 13, 13, 3.5), 2.6, 'main', '#fff', { shade: 'white' });
      return all;
    }, 'chip']);
  } },
  server: { label: '服务器', draw(s) {
    s.block(-2, 6, 1, 58, 38, 3, 12, 'black');
    s.block(0, 8, 4, 54, 34, 56, 10, 'white', { hatch: 'right' });
    const f = left(0, 42, 4), face = s.path(f, [rrect(0, 0, 47, 56, 0)]);
    s.rest(face, ...[[39, 'main'], [23.5, 'lite'], [8, 'black']].map(([v, m], i) => {
      const p = shift(f, 2.5), c = rrect(9, v, 36, 10.5, 4), tone = m === 'black' ? 'plain' : 'white';
      return [f, c, LOW, tone, () => s.slide(`drawer${i}`, OUT, 4, (more) => { const all = s.form(p, c, 2.5 + more, m); s.recess(p, rrect(14, v + 3.2, 13, 4.1, 2), 1.6, m, '#fff', { shade: tone }); return all; })];
    }));
  } },
  database: { label: '数据库', draw(s) {
    s.acrylic(() => {
      s.disc(0, 0, 0, 30, 6, 'black');
      const w = s.disc(0, 0, 6, 27, 14, 'white', { hatch: true });
      s.rest(w[0], [top(0, 0, 20), circle(0, 0, 24.5), LOW, 'white', () => {
        const m = s.disc(0, 0, 23, 27, 14, 'main');
        s.part('lid-pool', () => s.cast(m[0], top(0, 0, 37), circle(0, 0, 24.5), [3, 3], 'dyed'));
        return m;
      }, 'disc']);
    }, top(0, 0, 54), circle(0, 0, 27), 14, { clear: .3, frost: .7, name: 'lid' });
  } },
  lock: { label: '锁', draw(s) {
    const t = s.stand(-6, 2, 64, 36, 18), f = left(0, 30, 12), c = circle(26, 20, 12.5);
    const [b] = s.rest(t, [top(0, 0, 12), rrect(6, 9, 40, 20, 5), HIGH, 'white', () => s.form(f, rrect(0, 0, 52, 40, 10), 22, 'main', { hatch: 'right' })]), roof = b.slice(2).join('');
    for (const x of [9, 34]) s.cast(roof, top(x, 14, 52), rrect(0, 0, 9, 10, 0), [4, -4], 'main');
    s.slide('shackle', UP, 5, (more) => s.form(left(9, 24, 52), curve([0, -more], [[0, 9]], [[0, 18.4], [7.6, 26], [17, 26]], [[26.4, 26], [34, 18.4], [34, 9]], [[34, -more]], [[25, -more]], [[25, 9]], [[25, 13.5], [21.5, 17], [17, 17]], [[12.5, 17], [9, 13.5], [9, 9]], [[9, -more]], [[0, -more]]), 10, 'black'));
    s.cast(b[0], f, c, [4, -4], 'main');
    const p = shift(f, 3); s.form(p, c, 3, 'white');
    s.recess(p, keyhole(26, 22.6, 5, 2.5, 11.4), 1.8, 'white', INK, { shade: 'black' });
  } },
  cloud: { label: '云', draw(s) {
    const t = s.stand(0, 0, 62, 46, 10, { h: 11 }), f = left(0, 46, 4);
    const lamp = s.recess(f, rrect(11, 3, 20, 5.4, 2.7), 1.4, 'white', s.M.C, { shade: 'main' });
    s.raw(`<g clip-path="${s.clip(lamp)}"><path data-n="lamp" d="${s.path(shift(f, -1.4), [rrect(11, 3, 20, 5.4, 2.7)])}" fill="#fff" opacity="0"/></g>`);
    s.recess(f, circle(38.5, 5.7, 2.7), 1.4, 'white', INK, { shade: 'black' });
    s.rest(t, [top(1, 14, 15), rrect(8, -1, 46, 22, 9), HIGH, 'white', () => s.form(left(1, 33, 15), cloud([[13, 13, 13], [30, 22, 18], [48, 12, 12]]), 19, 'main', { hatch: 'right' }), 'cloud']);
  } },
  sparkles: { label: '智能生成', draw(s) {
    s.acrylic(() => {
      s.stand(-11, -11, 72, 72, 19, { h: 8 });
      s.recess(top(0, 0, 12), rrect(-6, -6, 62, 62, 13), 3, 'black', s.M.black.L);
      // The part of the well behind the cube is dyed by it, so no black shows through.
      let cube; s.group(() => { cube = s.block(0, 0, 9, 50, 50, 52, 10, 'main'); });
      s.raw(`<g ${s.clipTo(cube)}><path d="${s.path(top(0, 0, 12), [rrect(-7, -7, 64, 64, 14)])}" fill="${s.M.C}"/></g>`);
      s.decal(top(0, 0, 9), rrect(0, 0, 50, 50, 10), s.M.main.R);
    }, top(0, 0, 61), rrect(0, 0, 50, 50, 10), 52, { clear: .28 });
    s.disc(25, 25, 9, 9, 2.4, 'white'); s.disc(25, 25, 11.4, 1.6, 9, 'white');
    s.part('star', () => jewel(s, [25, 25, 38], 19, ['#fff', s.M.white.L, s.M.lite.L], { n: 4, k: .3, tall: 1.25, deep: 6 }));
    // The near edge of the glass passes in front of what stands in it.
    s.stroke(top(0, 0, 61), 'M14 50H40C46 50 50 46 50 40V14', s.M.lite.T, 1);
  } },
  'message-square': { label: '留言', draw(s) {
    const t = s.plinth(28, 24, 34, { h: 8 }), f = left(-3, 31, 12);
    s.rest(t, [top(-3, 18, 12), rrect(1, 0, 17, 12, 3), HIGH, 'white', () => {
      const all = s.form(f, poly([[0, 0, 2.4], [0, 50, 15], [62, 50, 15], [62, 10, 15], [18, 10, 3]]), 13, 'main', { hatch: 'right' });
      [16, 31, 46].forEach((u, i) => s.part(`dot${i}`, () => s.recess(f, circle(u, 30, 5.4), 1.7, 'main', '#fff', { shade: 'white' })));
      return all;
    }, 'bubble']);
  } },
  'chart-bar': { label: '图表', draw(s) {
    const t = s.stand(0, 0, 34, 80, 17, { h: 5 }), c = rrect(0, 0, 20, 20, 6);
    s.rest(t, ...[[6, 58, 'main'], [30, 37, 'lite'], [54, 18, 'black']].map(([y, h, m], i) => [top(7, y, 9), c, LOW, m === 'black' ? 'plain' : 'white', () => s.slide(`bar${i}`, UP, 6, (more) => s.block(7, y, 9 - more, 20, 20, h + more, 6, m, { hatch: m === 'main' ? 'right' : [] }))]));
  } },
  folder: { label: '文件夹', draw(s) {
    const g = left(0, 31, 9), c = rrect(9, 11, 22, 9, 3);
    const k = s.acrylic(() => {
      const t = s.stand(-5, -5, 72, 42, 19, { h: 5 });
      s.rest(t, [top(0, 0, 9), rrect(0, 0, 62, 31, 4), LOW, 'white', () => {
        const back = s.form(left(0, 9, 9), poly([[0, 0, 5], [62, 0, 5], [62, 46, 7], [34, 46, 4], [28, 54, 4], [0, 54, 7]]), 9, 'main');
        s.slide('paper', UP, 6, (more) => s.form(left(6, 20, 9 - more), rrect(0, 0, 50, 44 + more, [2, 2, 6, 6]), 10, 'white'));
        let front; s.group(() => { front = s.form(g, rrect(0, 0, 62, 33, [5, 5, 7, 7]), 8, 'main'); });
        return [...back, ...front];
      }]);
    }, g, rrect(0, 0, 62, 33, [5, 5, 7, 7]), 8, { clear: .4, frost: .9 });
    s.cast(k[0], g, c, [2, -2], 'acrylic'); s.form(shift(g, 2), c, 2, 'black');
  } },
  'credit-card': { label: '银行卡', draw(s) {
    s.stand(0, 0, 76, 56, 15, { h: 6 });
    const well = s.recess(top(0, 0, 10), rrect(4, 4, 68, 48, 11), 2.4, 'white', s.M.white.L);
    s.rest(well, [top(9, 13, 7.6), rrect(0, 0, 56, 35, 6), LOW, 'plain', () => s.block(9, 13, 7.6, 56, 35, 4, 6, 'black')]);
    s.part('card', () => {
      s.block(9, 7, 11.6, 58, 37, 5, 7, 'main'); const q = top(9, 7, 16.6);
      s.form(shift(q, 1.2), rrect(7, 18.5, 10, 8, 2.2), 1.2, 'white');
      s.decal(q, [rrect(7, 30, 22, 2.4, 1.2), rrect(41, 30, 10, 2.4, 1.2)], '#fff'); s.decal(q, [circle(46, 9, 4.4), circle(51, 9, 4.4)], s.M.lite.T);
    });
  } },
  code: { label: '代码', draw(s) {
    const t = s.stand(0, 0, 74, 48, 9, { h: 5 }), d = top(0, 0, 9), key = (j, i) => j === 2 && i === 3 ? rrect(7.4 + i * 6, 14 + j * 6.4, 22.4, 4.4, 1) : j === 2 && i > 3 && i < 7 ? null : rrect(7.4 + i * 6, 14 + j * 6.4, 4.4, 4.4, 1);
    s.recess(d, rrect(5.4, 12, 63.2, 21.6, 2.6), 1.2, 'white', s.M.white.L, { shade: 'plain', op: .7 });
    s.decal(shift(d, -1.2), [0, 1, 2].flatMap((j) => Array.from({ length: 10 }, (_, i) => key(j, i))).filter(Boolean), INK);
    s.recess(d, rrect(27, 36, 20, 8.5, 2), 1.2, 'white', s.M.white.L, { shade: 'plain', op: .7 });
    const g = left(3, 8, 9);
    s.rest(t, [top(3, 1, 9), rrect(0, 0, 68, 7, 0), LOW, 'plain', () => s.form(g, rrect(0, 0, 68, 50, [3, 3, 9, 9]), 7, 'black')]);
    s.decal(g, rrect(5, 5, 58, 40, 5), s.M.C);
    for (const [n, d] of [['open', 'M22 34L12 25L22 16'], ['close', 'M46 34L56 25L46 16']]) s.part(n, () => s.stroke(g, d, '#fff', 4.6));
    s.stroke(g, 'M38 36L30 14', '#fff', 4.6);
  } },
  settings: { label: '设置', draw(s) {
    const t = top(0, 0, 26);
    s.disc(0, 0, 0, 32, 4, 'black'); s.disc(0, 0, 4, 32, 7, 'white', { hatch: true });
    s.part('gear', () => gear(s));
    s.raw(`<g clip-path="url(#${s.def('clipPath', '', `<path d="${s.path(t, [HOLE])}"/><path d="M-15-80H15V-26H-15Z"/>`)})">${s.group(() => s.disc(0, 0, 11, 11, 23, 'white'))}</g>`);
  } },
  terminal: { label: '终端', draw(s) {
    const t = s.stand(-6, 5.5, 82, 31, 15.5, { h: 5 });
    board(s, t, [0, 25, 70, 54, 8], 11, 'main', { draw: (f) => {
      s.decal(f, [0, 1, 2].map((i) => circle(7.5 + i * 5.6, 48, 1.7)), '#fff');
      s.recess(f, rrect(6, 6, 58, 34.5, 6), 2, 'main', INK, { shade: 'black' });
      const p = shift(f, -2); s.stroke(p, 'M12.5 32L20 25.5L12.5 19', '#fff', 3.2); s.part('cursor', () => s.decal(p, rrect(25, 17.4, 13, 3.2, 1.6), s.M.lite.L));
    } });
  } },
  layers: { label: '图层', draw(s) {
    const t = s.stand(-6, -6, 64, 64, 19, { h: 5 });
    s.acrylic(() => box(s, t, [0, 0, 52, 52, 10], 16, 'main'), top(0, 0, 33), rrect(0, 0, 52, 52, 16), 6, { clear: .42, frost: .8, name: 'mid' });
    s.part('lid', () => { s.block(0, 0, 45, 52, 52, 5, 16, 'white'); s.recess(top(0, 0, 50), rrect(17, 17, 18, 18, 7), 1.6, 'white', INK, { shade: 'plain' }); });
  } },
  workflow: { label: '工作流', draw(s) {
    const t = s.stand(0, 0, 86, 78, 23, { h: 5 }), d = top(0, 0, 9);
    s.raw(`<g fill="none" stroke="${s.M.C}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${s.trace(d, [[20, 39], [41, 39], [41, 17], [66, 17]], [[41, 39], [41, 61], [66, 61]])}</g>`);
    const step = (x, y, h, m, name) => cube(s, [x, y, 20, 20, h], 6, m, { name, reach: LOW, draw: (p) => s.decal(p, circle(10, 10, 3.6), m === 'white' ? s.M.C : '#fff') });
    s.rest(t, step(59, 7, 10, 'white', 'step1'), step(7, 29, 15, 'main', 'step0'), step(59, 51, 10, 'black', 'step2'));
  } },
  'git-branch': { label: '分支', draw(s) {
    const t = s.stand(0, 0, 64, 78, 23, { h: 5 }), d = top(0, 0, 9);
    s.stroke(d, 'M17 64V14M17 47C17 34 47 40 47 24V16', s.M.C, 4.4);
    const node = (x, y, h, m, name) => [top(x, y, 9), circle(0, 0, 9), LOW, m === 'black' ? 'plain' : 'white', () => { const all = s.disc(x, y, 9, 9.5, h, m, { hatch: m === 'main' }); s.recess(top(x, y, 9 + h), circle(0, 0, 4.2), 1.6, m, m === 'white' ? s.M.C : '#fff', { shade: m === 'white' ? 'main' : m === 'black' ? 'plain' : 'white' }); return all; }, name];
    s.rest(t, node(17, 14, 22, 'main', 'node0'), node(47, 16, 13, 'white', 'node1'), node(17, 64, 13, 'black', 'node2'));
  } },
  component: { label: '组件', draw(s) {
    const t = s.stand(-7, -7, 72, 72, 23, { h: 5 }), tile = (x, y, h, m, name) => cube(s, [x, y, 27, 27, h], 9, m, { name, reach: LOW });
    s.rest(t, tile(0, 0, 14, 'main'), tile(31, 0, 14, 'white', 'east'), tile(0, 31, 14, 'main'), [top(44.5, 44.5, 9), circle(0, 0, 14), LOW, 'plain', () => s.disc(44.5, 44.5, 9, 14, 14, 'black'), 'south']);
  } },
  puzzle: { label: '拼图', draw(s) {
    const t = s.stand(-7, -6, 90, 56, 16, { h: 5 }), knob = (x, y, k) => [[[x, y - 2], [x + 3, y - 3], [x + 4, y - 5]], [[x + 6, y - 9 - k], [x + 13 + k, y - 7], [x + 13 + k, y]], [[x + 13 + k, y + 7], [x + 6, y + 9 + k], [x + 4, y + 5]], [[x + 3, y + 3], [x, y + 2], [x, y + 5]]];
    const a = soften(curve([0, 0], [[28, 0]], [[28, 17]], ...knob(28, 22, 0), [[28, 44]], [[0, 44]], [[0, 0]]), 4), b = soften(curve([44, 0], [[44, 17]], ...knob(44, 22, 1), [[44, 44]], [[76, 44]], [[76, 0]], [[44, 0]]), 4);
    s.rest(t, [top(0, 0, 9), rrect(0, 0, 28, 44, 4), HIGH, 'white', () => s.form(top(0, 0, 23), a, 14, 'main', { hatch: 'right' }), 'piece']);
    s.rest(t, [top(0, 0, 9), rrect(44, 0, 32, 44, 4), HIGH, 'white', () => s.form(top(0, 0, 23), b, 14, 'white')]);
  } },
  'chart-pie': { label: '饼图', draw(s) {
    const t = s.plinth(0, 0, 37), piece = (c, h, m, name) => [top(0, 0, 9), c, LOW, m === 'black' ? 'plain' : 'white', () => s.form(top(0, 0, 9 + h), soften(c, 1.6), h, m, { hatch: m === 'main' ? 'right' : [] }), name];
    s.rest(t, piece(slice(-.6, 0, 30, 92, 266), 18, 'main'), piece(slice(.6, -.6, 30, 268, 358), 11, 'black'), piece(slice(3, 3, 30, 2, 88), 24, 'white', 'piece'));
  } },
  'chart-line': { label: '折线图', draw(s) {
    const t = s.stand(-6, 6.5, 84, 31, 15.5, { h: 5 }), f = left(0, 27, 9), pts = [[10, 11], [25, 25], [43, 16], [62, 40]];
    const rise = [[[13, 18], [13, 36], [22, 36]], [[32, 36], [32, 27], [42, 27]], [[57, 27], [55, 56], [72, 56]]];
    s.rest(t, [top(0, 17, 9), rrect(2, 0, 68, 10, 4), HIGH, 'white', () => s.form(f, soften(curve([0, 18], ...rise, [[72, 0]], [[0, 0]], [[0, 18]]), 5), 10, 'main', { hatch: 'right' })]);
    s.stroke(f, 'M10 11C18 12 17 25 25 25C33 25 34 16 43 16C53 16 53 40 62 40', '#fff', 2.8);
    pts.forEach(([u, v], i) => s.part(`dot${i}`, () => s.form(shift(f, 1.6), circle(u + .8, v + .8, 3.8), 1.6, i === 3 ? 'black' : 'white')));
  } },
  'chart-funnel': { label: '漏斗图', draw(s) {
    const t = round(s, 33), of = [[30, 17, 15, 18, 'black'], [52, 32, 33, 18, 'lite'], [74, 54, 51, 18, 'main']], f = left(0, 9, 0);
    sit(s, t, [[0, 0, [24, 16]], () => brick(s, [0, 0, 9], [20, 16, 7], 3, 'black'), undefined, LOW, 'plain']);
    of.forEach(([a, b, v, h, m], i) => s.part(`tier${2 - i}`, () => { s.form(f, poly([[-b / 2, v, 2.4], [b / 2, v, 2.4], [a / 2, v + h, 2.4], [-a / 2, v + h, 2.4]]), 18, m, { hatch: m === 'main' ? 'right' : [] }); s.decal(f, rrect(-4 - 2.6 * i, v + h / 2 - 1.9, 8 + 5.2 * i, 3.8, 1.9), m === 'lite' ? s.M.C : '#fff'); }));
  } },
  gauge: { label: '仪表', draw(s) {
    const t = s.stand(-5, 5.5, 78, 31, 15.5, { h: 5 }), f = left(0, 26, 13), c = [34, 6], ring = (r) => soften([...arc(...c, r, 0, Math.PI), { line: true, p: [[c[0] - r, c[1]], [c[0] - r, 0]] }, { line: true, p: [[c[0] - r, 0], [c[0] + r, 0]] }, { line: true, p: [[c[0] + r, 0], [c[0] + r, c[1]]] }], 4);
    const arch = (r, q, a, b) => { const A = a * Math.PI / 180, B = b * Math.PI / 180, P = (k, x) => [c[0] + k * Math.cos(x), c[1] + k * Math.sin(x)]; return [...arc(...c, r, A, B), { line: true, p: [P(r, B), P(q, B)] }, ...arc(...c, q, A, B).reverse().map((g) => ({ ...g, p: g.p.slice().reverse() })), { line: true, p: [P(q, A), P(r, A)] }]; };
    s.rest(t, [top(4, 14, 9), rrect(0, 0, 60, 13, 4), LOW, 'plain', () => s.block(4, 14, 9, 60, 13, 4, 4, 'black')]);
    s.form(f, ring(34), 9, 'main', { hatch: 'right' });
    s.recess(f, soften([...arc(...c, 29, 0, Math.PI), { line: true, p: [[c[0] - 29, c[1]], [c[0] + 29, c[1]]] }], 2), 1.6, 'main', s.M.white.L, { shade: 'white' });
    const p = shift(f, -1.6); s.decal(p, arch(25.5, 19.5, 122, 176), s.M.lite.L); s.decal(p, arch(25.5, 19.5, 64, 118), s.M.C); s.decal(p, arch(25.5, 19.5, 4, 60), INK);
    s.part('needle', () => needle(s));
  } },
  'data-screen': { label: '数据大屏', draw(s) {
    const t = s.stand(-6, 4.5, 92, 31, 15.5, { h: 5 });
    for (const x of [14, 58]) s.rest(t, [top(x, 15, 9), rrect(0, 0, 8, 10, 3), LOW, 'plain', () => s.block(x, 15, 9, 8, 10, 12, 2.5, 'black')]);
    const f = left(0, 24, 18); s.form(f, rrect(0, 0, 80, 50, 11), 8, 'main', { hatch: 'right' });
    s.recess(f, rrect(4.2, 4.2, 71.6, 41.6, 6.8), 1.8, 'main', INK, { shade: 'black' }); const p = shift(f, -1.8);
    [13, 21, 16, 29].forEach((h, i) => s.slide(`bar${i}`, UP, 4, (more) => s.form(shift(p, 2), rrect(9 + i * 8, 9 - more, 5, h + more, 1.2), 2, i === 3 ? 'main' : i === 1 ? 'white' : 'lite')));
    s.form(shift(p, 1.8), circle(57.5, 30.5, 9.5), 1.8, 'main', { holes: [circle(57.5, 30.5, 5)] }); s.decal(p, [rrect(47, 14, 22, 2, 1), rrect(47, 9, 14, 2, 1)], '#fff');
  } },
  sliders: { label: '调节', draw(s) {
    const t = s.stand(-6, -6, 76, 70, 19, { h: 5 });
    const b = box(s, t, [0, 0, 64, 58, 11], 15, 'main'), q = top(0, 0, 20);
    [[12, 30, 'white'], [32, 11, 'black'], [52, 24, 'white']].forEach(([x, y, m], i) => {
      s.decal(q, rrect(x - 1.7, 8, 3.4, 42, 1.7), INK);
      s.part(`knob${i}`, () => { s.cast(b, q, rrect(x - 7, y, 14, 11, 3), [3, 3], 'main'); s.block(x - 7, y, 20, 14, 11, 8, 3.2, m); s.decal(top(x - 7, y, 28), rrect(3, 4.8, 8, 1.4, .7), m === 'white' ? s.M.C : '#fff'); });
    });
  } },
  toggle: { label: '切换开关', draw(s) {
    const t = s.stand(-7, -7, 90, 56, 19, { h: 5 }), b = box(s, t, [0, 0, 76, 42, 13], 20.9, 'main');
    const w = s.recess(top(0, 0, 22), rrect(5, 5, 66, 32, 15.9), 3, 'main', s.M.main.R, { shade: 'main' });
    s.part('knob', () => { s.cast(w, top(54, 21, 19), circle(0, 0, 13.5), [4, 4], 'main'); s.disc(54, 21, 19, 13.5, 11, 'white'); s.recess(top(54, 21, 30), circle(0, 0, 5), 1.5, 'white', s.M.C, { shade: 'main' }); });
    s.decal(top(0, 0, 19), circle(19, 21, 3.4), '#fff');
  } },
  key: { label: '钥匙', draw(s) {
    const t = s.stand(-7, -6, 88, 56, 19, { h: 5 }), c = [18, 22], a = .2527, k = (v) => ({ line: true, p: v }), pts = [[35.4, 17.5], [70, 17.5], [74, 22], [70, 26.5], [67, 26.5], [67, 36], [61, 36], [61, 30], [56, 30], [56, 34], [50, 34], [50, 26.5], [35.4, 26.5]];
    const body = soften([...arc(...c, 18, a, Math.PI * 2 - a), ...pts.slice(1).map((p, i) => k([pts[i], p]))], 1.3);
    s.rest(t, [top(0, 0, 9), body, LOW, 'white', () => { const all = s.form(top(0, 0, 15), body, 6, 'main', { holes: [circle(12.6, 22, 6.6)], open: true, hatch: 'right' }); return all; }, 'key']);
  } },
  vault: { label: '金库', draw(s) {
    const t = s.stand(-6, 6, 64, 46, 19, { h: 5 });
    for (const [x, y] of [[5, 14], [38, 14], [5, 36], [38, 36]]) s.block(x, y, 9, 9, 9, 4, 3, 'black');
    const f = left(0, 46, 13); s.rest(t, [top(0, 13, 9), rrect(3, 0, 46, 32, 4), HIGH, 'white', () => s.form(f, rrect(0, 0, 52, 54, 13), 34, 'main', { hatch: 'right' })]);
    const w = s.recess(f, circle(26, 27, 22.5), 2.4, 'main', INK, { shade: 'black' });
    inside(s, w, () => s.form(shift(f, -.6), circle(26, 27, 20.5), 1.6, 'white'));
    s.decal(shift(f, -.6), Array.from({ length: 8 }, (_, i) => circle(26 + 16.8 * Math.cos(i * Math.PI / 4 + .39), 27 + 16.8 * Math.sin(i * Math.PI / 4 + .39), 1.3)), INK);
    s.part('dial', () => dial(s));
  } },
  fingerprint: { label: '指纹', draw(s) {
    const t = s.plinth(27, 30, 37); s.rest(t, [top(27, 30, 9), circle(0, 0, 31), HIGH, 'white', () => s.disc(27, 30, 9, 31, 13, 'main', { hatch: true })]);
    const w = s.recess(top(0, 0, 22), circle(27, 30, 25), 2, 'main', INK, { shade: 'black' }), q = desk(27, 30, 20), ridge = (r, a, b) => `M${-r} ${a}V0A${r} ${r} 0 0 1 ${r} 0V${b}`;
    inside(s, w, () => { scribe(s, q, `M0 -1V15${ridge(5.6, 13, 10)}${ridge(11.2, 10, 13)}${ridge(16.8, 5, 7)}`, '#fff', 3); s.part('scan', () => scribe(s, q, 'M-16 18H16', s.M.lite.L, 2.8)); });
  } },
  cctv: { label: '监控摄像头', draw(s) {
    const t = s.plinth(14, 20, 24), f = left(0, 50, 46);
    s.rest(t, [top(14, 18, 9), circle(0, 0, 9), LOW, 'plain', () => [...s.disc(14, 18, 9, 9, 4, 'black'), ...s.disc(14, 18, 13, 4, 34, 'black')]]);
    s.form(f, rrect(2, 0, 24, 20, 6), 54, 'white');
    s.form(shift(f, 6), curve([-1, 13], [[-1, 17]], [[-1, 21], [2, 24], [6, 24]], [[22, 24]], [[26, 24], [29, 21], [29, 17]], [[29, 13]], [[26, 13]], [[26, 17]], [[26, 19.5], [24.5, 21], [22, 21]], [[6, 21]], [[3.5, 21], [2, 19.5], [2, 17]], [[2, 13]], [[-1, 13]]), 62, 'main', { hatch: 'right' });
    s.form(shift(f, 2.4), circle(12.5, 10, 7.6), 2.4, 'black'); s.form(shift(f, 3.4), circle(12.5, 10, 4.4), 1, 'main'); s.decal(shift(f, 3.4), circle(11.4, 11.4, 1.4), '#fff');
    s.part('lamp', () => s.decal(f, circle(21, 3.6, 1.7), s.M.C));
  } },
  'brick-wall': { label: '防火墙', draw(s) {
    const t = s.stand(-6, -1, 82, 31, 15.5, { h: 5 }), W = 27.7, H = 12, tone = { '0,1': 'black', '1,2': 'white', '2,0': 'white', '3,1': 'black' };
    s.rest(t, [top(0, 9, 9), rrect(0, 0, 70, 11, 2), HIGH, 'white', () => {
      const all = [];
      for (let r = 0; r < 4; r++) { let x = 0; (r % 2 ? [W / 2, W, W] : [W, W, W / 2]).forEach((w, i) => { const at = x, draw = () => s.form(left(at, 20, 9 + r * (H + .6)), rrect(0, 0, w, H, 2.6), 11, tone[[r, i]] ?? 'main'); x += w + .6; all.push(...(r === 2 && i === 1 ? s.part('brick', draw) : draw())); }); }
      return all;
    }]);
  } },
  'scan-face': { label: '人脸识别', draw(s) {
    const t = s.stand(-6, 3.5, 60, 31, 15.5, { h: 5 });
    board(s, t, [0, 23, 48, 74, 8], 13, 'main', { draw: (f) => {
      s.recess(f, rrect(4, 4, 40, 66, 9), 1.6, 'main', s.M.white.L, { shade: 'white' }); const p = shift(f, -1.6);
      s.decal(p, rrect(18, 64, 12, 2.4, 1.2), INK);
      [[10, 23, 1, 1], [38, 23, -1, 1], [10, 51, 1, -1], [38, 51, -1, -1]].forEach(([u, v, a, b], i) => s.part(`corner${i}`, () => s.stroke(p, `M${u} ${v + 7 * b}V${v + 3 * b}Q${u} ${v} ${u + 3 * a} ${v}H${u + 7 * a}`, INK, 2.2)));
      s.stroke(p, 'M19 42V39M29 42V39M17.5 32Q24 26 30.5 32', s.M.C, 2.8); s.decal(p, rrect(14, 11, 20, 4, 2), s.M.lite.L);
    } });
  } },
  siren: { label: '警报', draw(s) {
    const t = s.plinth(0, 0, 31), z = 9;
    s.rest(t, [top(0, 0, z), circle(0, 0, 23), HIGH, 'plain', () => s.disc(0, 0, z, 23, 9, 'black')]);
    s.acrylic(() => { s.disc(0, 0, z + 9, 13, 5, 'black'); s.turn(top(0, 0, z + 14), profile([10.4, 0], [[10.4, 11]], [[10.4, 16], [6, 20], [0, 20]]), 'main'); }, () => s.turn(top(0, 0, z + 9), profile([18, 0], [[18, 18]], [[18, 29], [10, 36], [0, 36]]), 'acrylic'), { clear: .6, frost: .5 });
    s.part('lamp', () => girdle(s, top(0, 0, z + 14), 10.4, 4, 8, '#fff'));
  } },
  password: { label: '密码', draw(s) {
    const t = s.stand(-6, 4, 96, 31, 15.5, { h: 5 });
    board(s, t, [0, 25, 84, 34, 11], 17, 'main', { draw: (f) => {
      for (let i = 0; i < 4; i++) {
        const w = s.recess(f, rrect(6 + i * 18.6, 8, 16.2, 18, 4), 2, 'main', s.M.white.L, { shade: 'white' }), p = shift(f, -2);
        s.part(`dot${i}`, () => i < 3 ? s.decal(p, circle(14.1 + i * 18.6, 17, 3.8), INK) : s.decal(p, rrect(6 + i * 18.6 + 7, 12, 2.2, 10, 1.1), s.M.C));
      }
    } });
  } },
  'key-card': { label: '门禁卡', draw(s) {
    const t = s.stand(-7, 0, 72, 50, 19, { h: 5 });
    s.rest(t, [top(14, 14, 9), rrect(7, 0, 26, 8, 3), HIGH, 'white', () => { const f = left(10, 22, 9), all = s.form(f, rrect(0, 0, 40, 68, 12), 10, 'main', { hatch: 'right' }); s.recess(f, rrect(5, 35, 30, 28, 8), 1.8, 'main', INK, { shade: 'black' }); const p = shift(f, -1.8); s.part('wave', () => s.stroke(p, 'M15 44.5Q19.5 49 15 53.5M20 41.5Q27 49 20 56.5', '#fff', 2.4)); s.decal(p, circle(10.5, 49, 1.8), '#fff'); return all; }],
      [top(6, 22, 9), rrect(0, 0, 48, 3, 1.5), LOW, 'white', () => { const g = left(6, 25, 9), all = s.form(g, rrect(0, 0, 48, 30, 5), 3, 'white'); s.decal(g, rrect(5, 17, 10, 8, 2), s.M.C); s.decal(g, [rrect(5, 9.6, 22, 2, 1), rrect(5, 5, 14, 2, 1)], INK); return all; }, 'card']);
  } },
  'badge-verified': { label: '认证徽章', draw(s) {
    const t = s.plinth(33, 22, 27), n = 12, c = [33, 41], f = left(0, 27, 9);
    s.rest(t, [top(22, 17, 9), rrect(0, 0, 22, 11, 4), LOW, 'plain', () => s.block(22, 17, 9, 22, 11, 7, 4, 'black')]); peg(s, 33, 22.5, 16);
    s.part('badge', () => {
      const edge = poly(Array.from({ length: n * 2 }, (_, i) => { const a = (i + .5) * Math.PI / n, r = i % 2 ? 32 : 28.4; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), i % 2 ? 4.2 : 3.4]; })), [b] = s.form(f, edge, 9, 'main', { hatch: 'right' });
      raise(s, b, f, ribbon([[21, 41], [30, 32], [46, 50]], 6.4), 'white', 'main', 2.6);
    });
  } },
  'messages-square': { label: '对话', draw(s) {
    const t = s.stand(-6, -1, 88, 52, 19, { h: 5 });
    s.rest(t, [top(0, 10, 9), rrect(1, 0, 14, 8, 2), HIGH, 'white', () => { const g = left(0, 18, 9), all = s.form(g, poly([[0, 0, 2], [0, 52, 12], [52, 52, 12], [52, 9, 12], [15, 9, 2.5]]), 9, 'main', { hatch: 'right' }); s.decal(g, [rrect(9, 40, 30, 3.4, 1.7), rrect(9, 32, 20, 3.4, 1.7)], '#fff'); return all; }, 'first'],
      [top(32, 34, 9), rrect(29, 0, 14, 8, 2), HIGH, 'white', () => { const g = left(32, 42, 9), all = s.form(g, poly([[0, 8, 11], [0, 34, 11], [44, 34, 11], [44, 0, 2], [30, 8, 2.5]]), 9, 'white'); [11.6, 22, 32.4].forEach((u) => s.decal(g, circle(u, 21, 3), INK)); return all; }, 'second']);
  } },
  mail: { label: '邮件', redraw: { flap: mailFlap }, draw(s) {
    const t = s.stand(-6, 5.5, 86, 31, 15.5, { h: 5 }), f = left(0, 25, 9);
    const b = board(s, t, [0, 25, 74, 50, 8], 9, 'main', { draw: (p) => s.decal(p, [ribbon([[3.4, 3.4], [27, 24]], 1.1), ribbon([[70.6, 3.4], [47, 24]], 1.1)], s.M.lite.T) });
    s.cast(b, f, FLAP, [2.6, -2.6], 'main'); s.part('flap', () => mailFlap(s));
  } },
  inbox: { label: '收件箱', draw(s) {
    const t = s.stand(-7, -7, 80, 68, 19, { h: 5 }); box(s, t, [0, 0, 66, 54, 18], 15, 'main');
    s.recess(top(0, 0, 27), rrect(5, 5, 56, 44, 10), 4, 'main', INK, { shade: 'black' }); s.recess(left(0, 54, 9), rrect(21, 5.5, 24, 7, 3.5), 1.8, 'main', '#fff', { shade: 'white' });
    s.block(12, 8, 23, 42, 32, 4, 3, 'lite'); s.part('letter', () => { s.block(11, 9, 27, 44, 32, 5, 3, 'white'); const p = top(11, 9, 32); s.stroke(p, 'M2 2L19 17.4Q22 20 25 17.4L42 2M2 30L15.4 16M42 30L28.6 16', s.M.C, 2); });
  } },
  bell: { label: '通知', draw(s) {
    const t = s.plinth(0, 0, 31); s.rest(t, [top(0, 0, 9), circle(0, 0, 21), LOW, 'plain', () => s.disc(0, 0, 9, 21, 5, 'black')]);
    s.part('bell', () => { s.turn(top(0, 0, 14), profile([24, 0], [[24, 3]], [[23.6, 4.4]], [[20.4, 9], [19, 14], [19, 24]], [[19, 38], [11.5, 46], [0, 46]]), 'main', { hatch: true }); s.turn(top(0, 0, 58), profile([0, 0], [[3, 0], [5.5, 2.5], [5.5, 5.5]], [[5.5, 8.5], [3, 11], [0, 11]]), 'white'); });
  } },
  headset: { label: '客服耳麦', draw(s) {
    const t = s.plinth(27, 20, 27);
    s.rest(t, [top(27, 18, 9), circle(0, 0, 9), LOW, 'white', () => [...s.disc(27, 18, 9, 9, 4, 'lite'), ...s.disc(27, 18, 13, 4, 68.6, 'lite')]]);
    s.part('set', () => { phones(s, [0, 18, 46], 54, 13, 3.4); s.stroke(right(58.2, 18, 0), 'M-9 39C-13 30 -18 27 -27 27', INK, 2.8); s.form(left(0, 48, 0), rrect(44, 23.4, 15, 7.6, 3.8), 5, 'black'); });
  } },
  phone: { label: '电话', draw(s) {
    const t = s.stand(-7, -7, 80, 74, 19, { h: 5 }), b = box(s, t, [0, 0, 66, 60, 13], 16, 'main'), q = top(0, 0, 22);
    for (let i = 0; i < 9; i++) s.block(10 + (i % 3) * 11, 27 + Math.floor(i / 3) * 9.6, 22, 8, 7, 2, 2, i === 8 ? 'black' : 'white');
    s.recess(q, rrect(44, 27, 15, 26, 3.5), 1.5, 'main', INK, { shade: 'black' });
    s.part('handset-pool', () => s.cast(b, top(4, 5, 22), rrect(0, 0, 58, 15, 5), [4, 4], 'main'));
    s.part('handset', () => s.form(left(2, 20, 22), poly([[0, 0, 3], [0, 14, 7], [62, 14, 7], [62, 0, 3], [46, 0, 3], [43, 5.4, 3], [19, 5.4, 3], [16, 0, 3]]), 15, 'black'));
  } },
  'video-call': { label: '视频通话', draw(s) {
    const t = s.stand(-6, 5.5, 90, 31, 15.5, { h: 5 }), f = left(0, 25, 9);
    board(s, t, [0, 25, 78, 56, 8], 13, 'main', { draw: (p) => { const w = s.recess(p, rrect(4, 4, 70, 48, 9), 2, 'main', s.M.white.L, { shade: 'white' }), g = shift(p, -2); onFloor(s, w, g, rrect(4, 4, 70, 48, 9), () => s.decal(g, bust(13, .6, 40), s.M.C)); s.decal(g, circle(67, 45, 2), INK); } });
    s.part('pip', () => { const g = shift(f, .6); s.form(g, rrect(48.6, 8, 22, 20, 4), 2.4, 'black'); s.decal(g, bust(52.1, 10.4, 15), '#fff'); });
  } },
  users: { label: '多人', draw(s) {
    const t = s.stand(-38, -36, 76, 76, 23, { h: 5 });
    s.rest(t, person(s, [14, -21], .62, 'black', 'white', 'user1'), person(s, [-19, 16], .62, 'lite', 'white', 'user2'), person(s, [15, 14], .78, 'main', 'white', 'user0'));
  } },
  'id-badge': { label: '工牌', draw(s) {
    const t = s.stand(-6, 3.5, 62, 31, 15.5, { h: 5 }), f = left(0, 23, 9);
    s.part('badge', () => {
      s.rest(t, [top(0, 15, 9), rrect(6, 0, 38, 8, 3), LOW, 'white', () => s.form(f, rrect(0, 0, 50, 64, 12), 8, 'main', { hatch: 'right' })]);
      s.recess(f, rrect(4, 4, 42, 50, 8), 1.6, 'main', s.M.white.L, { shade: 'white' }); const p = shift(f, -1.6); s.decal(p, rrect(13, 25, 24, 24, 5), s.M.lite.T); s.decal(p, bust(15.5, 25, 19), s.M.C); s.decal(p, [rrect(11, 16.6, 28, 2.6, 1.3), rrect(16, 10.6, 18, 2.6, 1.3)], INK);
      standing(s, [right(32, 23, 73)], 8, { w: 3, d: 14 });
    });
  } },
  'file-text': { label: '文本文档', draw(s) {
    const t = s.stand(-6, 5.5, 64, 31, 15.5, { h: 5 });
    page(s, t, (f) => [[10, 43, 24], [10, 34, 32], [10, 25, 32], [10, 16, 22]].forEach(([u, v, w], i) => s.part(`line${i}`, () => s.decal(f, rrect(u, v, w, 3.2, 1.6), i ? '#fff' : INK))));
  } },
  'file-chart': { label: '报表文件', draw(s) {
    const t = s.stand(-6, 5.5, 64, 31, 15.5, { h: 5 });
    page(s, t, (f) => { s.decal(f, [rrect(9, 57, 16, 3, 1.5), rrect(9, 50, 10, 3, 1.5)], '#fff'); s.recess(f, rrect(7, 7, 38, 36, 4), 1.8, 'main', INK, { shade: 'black' }); const p = shift(f, -1.8); [[13, 11, 'lite'], [22.5, 24, 'white'], [32, 17, 'main']].forEach(([u, h, m], i) => s.slide(`bar${i}`, UP, 4, (more) => s.form(shift(p, 2), rrect(u, 11 - more, 6, h + more, 1.4), 2, m))); });
  } },
  'file-image': { label: '图片文件', draw(s) {
    const t = s.stand(-6, 5.5, 64, 31, 15.5, { h: 5 });
    page(s, t, (f, b) => { s.decal(f, [rrect(9, 57, 16, 3, 1.5), rrect(9, 50, 10, 3, 1.5)], '#fff'); s.part('pic', () => { const g = shift(f, 3); s.cast(b, f, rrect(6, 7, 40, 36, 5), [3, -3], 'main'); s.form(g, rrect(6, 7, 40, 36, 5), 3, 'white'); s.decal(g, circle(17, 33, 4), INK); s.decal(g, soften(curve([10, 11], [[22, 26]], [[28, 19]], [[33, 24]], [[42, 11]], [[10, 11]]), 1.6), s.M.C); }); });
  } },
  'clipboard-check': { label: '剪贴板', draw(s) {
    const t = s.stand(-6, 4.5, 68, 31, 15.5, { h: 5 }), f = left(0, 24, 9);
    board(s, t, [0, 24, 56, 72, 8], 11, 'main', { draw: (p, b) => raise(s, b, p, rrect(6, 6, 44, 56, 6), 'white', 'main', 1.8) }); const g = shift(f, 1.8);
    s.form(right(38, 24, 81), ribbon([[-3, -11], [-3, 2.4, 2.4], [13, 2.4, 2.4], [13, -1.4]], 2.4), 20, 'black');
    [46, 32, 18].forEach((v, i) => { s.decal(g, rrect(25, v - 1, 19, 2.8, 1.4), i === 2 ? s.M.white.right[1] : INK); s.part(`tick${i}`, () => s.stroke(g, `M12 ${v + .6}L15 ${v - 2.6}L20 ${v + 3.6}`, i === 2 ? s.M.lite.L : s.M.C, 3)); });
  } },
  calendar: { label: '日历', draw(s) {
    const t = s.stand(-6, 6.5, 80, 31, 15.5, { h: 5 }), f = left(0, 26, 9);
    board(s, t, [0, 26, 68, 60, 8], 12, 'main', { draw: (p) => { s.recess(p, rrect(4, 4, 60, 39, 8), 1.6, 'main', s.M.white.L, { shade: 'white' }); s.decal(shift(p, -1.6), Array.from({ length: 12 }, (_, i) => i).filter((i) => i !== 6).map((i) => rrect(9.5 + (i % 4) * 13.4, 31.5 - Math.floor(i / 4) * 11.4, 8.6, 7.4, 2)), s.M.white.right[1]); } });
    s.decal(f, [14, 34, 54].map((u) => circle(u, 52, 2.7)), INK); standing(s, [14, 34, 54].map((u) => right(u + 1.5, 26, 69)), 8);
    s.part('day', () => s.form(shift(f, .8), rrect(36.3, 20.3, 11, 9.6, 2.6), 2.4, 'main'));
  } },
  notebook: { label: '笔记本', redraw: { cover: notebookCover }, draw(s) {
    const t = s.stand(-9, -7, 70, 80, 19, { h: 5 });
    box(s, t, [0, 0, 54, 66, 3], 5, 'main', { hatch: [] }); s.block(2, 2, 12, 50, 62, 8, 4, 'white');
    s.part('cover', () => notebookCover(s)); lying(s, RINGS.map((y) => left(0, y + 1.5, 24)));
  } },
  book: { label: '书本', redraw: { cover: bookCover }, draw(s) {
    const t = s.stand(-7, -7, 82, 66, 15, { h: 5 });
    box(s, t, [0, 0, 68, 52, 4], 5, 'main', { hatch: [] }); s.block(3, 3, 13, 62, 49, 12, 3, 'white');
    s.decal(right(65, 52, 13), [3, 6, 9].map((v) => rrect(3, v - .3, 43, .6, .3)), s.M.white.line);
    s.form(left(0, 52, 9), rrect(0, 0, 68, 20, 4), 4, 'main', { hatch: [] }); s.decal(left(0, 52, 9), [rrect(8, 4, 2, 12, 1), rrect(58, 4, 2, 12, 1)], '#fff');
    s.part('cover', () => bookCover(s));
    s.form(right(68.6, 20, 9), poly([[0, 2, .6], [0, 17, 1], [7, 17, 1], [7, 2, .6], [3.5, 6, .6]]), 1.6, 'black');
  } },
  archive: { label: '归档', draw(s) {
    const t = s.stand(-7, -7, 82, 66, 17, { h: 5 }), f = left(2, 50, 9);
    box(s, t, [2, 2, 64, 48, 34], 8, 'main'); s.recess(f, rrect(20, 17, 24, 8, 4), 2, 'main', INK, { shade: 'black' });
    s.part('lid', () => { s.block(-1, -1, 43, 70, 54, 11, 9, 'white'); s.decal(left(-1, 53, 43), rrect(25, 4, 20, 3, 1.5), s.M.C); });
  } },
  briefcase: { label: '公文包', draw(s) {
    const t = s.stand(-6, 4, 86, 34, 17, { h: 5 }), f = left(0, 30, 9);
    s.rest(t, [top(0, 12, 9), rrect(4, 0, 66, 18, 5), HIGH, 'white', () => s.form(f, rrect(0, 0, 74, 48, 12), 18, 'main', { hatch: 'right' })]);
    s.slide('handle', UP, 4, (more) => s.form(left(0, 24, 57), soften(curve([24, -more], [[24, 12]], [[50, 12]], [[50, -more]], [[45, -more]], [[45, 7]], [[29, 7]], [[29, -more]], [[24, -more]]), 2.4), 6, 'black'));
    s.decal(f, rrect(.8, 21, 72.4, 2.4, 0), s.M.main.R); s.form(shift(f, 2), rrect(31, 15, 12, 13, 3), 2, 'white'); s.decal(shift(f, 2), rrect(35.4, 18.4, 3.2, 6, 1.6), INK);
  } },
  calculator: { label: '计算器', draw(s) {
    const t = s.stand(-7, -7, 68, 86, 19, { h: 5 }); box(s, t, [0, 0, 54, 72, 12], 14, 'main');
    s.recess(top(0, 0, 21), rrect(6, 6, 42, 15, 4), 2, 'main', INK, { shade: 'black' }); s.decal(top(0, 0, 19), [rrect(33, 11, 2.6, 6, 1), rrect(38, 11, 2.6, 6, 1), rrect(43, 11, 2.6, 6, 1)], '#fff');
    for (let i = 0; i < 9; i++) { const a = i % 3, b = Math.floor(i / 3); s.part(`key${i}`, () => s.block(6.5 + a * 14.4, 27 + b * 13.4, 21, 12, 11, 4, 3, i === 8 ? 'black' : a === 2 ? 'lite' : 'white')); }
  } },
  printer: { label: '打印', draw(s) {
    const t = s.stand(-7, -7, 84, 78, 19, { h: 5 }), f = left(0, 46, 9);
    box(s, t, [0, 0, 70, 46, 30], 12, 'main'); const q = top(0, 0, 39);
    s.decal(q, rrect(12, 13, 46, 4, 2), INK); s.form(left(15, 16, 38), rrect(0, 0, 40, 23, 3), 1.6, 'white'); s.decal(left(15, 16, 38), [rrect(6, 15, 20, 2, 1), rrect(6, 10, 28, 2, 1)], s.M.white.right[1]);
    s.decal(q, rrect(50, 32, 11, 3.4, 1.7), '#fff'); s.recess(f, rrect(9, 6, 52, 9, 3), 2.4, 'main', INK, { shade: 'black' });
    s.slide('sheet', OUT, 5, (more) => { const all = s.block(14, 44 - more, 17, 42, 19 + more, 1.6, 2, 'white'); s.decal(top(14, 44, 18.6), [rrect(7, 7, 20, 2.2, 1.1), rrect(7, 12, 28, 2.2, 1.1)], s.M.C); return all; });
  } },
  wallet: { label: '钱包', draw(s) {
    const t = s.stand(-6, 2, 84, 36, 18, { h: 5 });
    s.rest(t, [top(0, 4, 9), rrect(0, 0, 72, 26, 5), HIGH, 'white', () => [...s.form(left(0, 10, 9), rrect(0, 0, 72, 46, [8, 8, 8, 8]), 6, 'main', { hatch: [] }), ...s.form(left(0, 30, 9), rrect(0, 0, 72, 41, [8, 8, 3, 3]), 24, 'main', { hatch: [] })]]);
    s.recess(top(0, 0, 50), rrect(4, 11, 64, 15, 1), 3, 'main', INK, { shade: 'plain' }); s.slide('card0', UP, 5, (more) => s.form(left(8, 15, 47 - more), rrect(0, 0, 52, 18 + more, [4, 4, 0, 0]), 2, 'black')); s.slide('card1', UP, 4, (more) => { const c = s.form(left(12, 21, 47 - more), rrect(0, 0, 52, 12 + more, [4, 4, 0, 0]), 2, 'white'); s.decal(left(12, 21, 20), rrect(6, 32, 12, 3, 1.5), s.M.C); return c; });
    s.form(left(0, 30, 9), rrect(0, 0, 72, 41, [8, 8, 3, 3]), 4, 'main', { hatch: 'right' }); s.block(71, 6, 22, 2.6, 26.4, 14, .6, 'white'); s.form(left(0, 32.6, 9), poly([[50, 13, 6], [50, 27, 6], [73.6, 27, .6], [73.6, 13, .6]]), 2.6, 'white'); s.decal(left(0, 32.6, 9), circle(58, 20, 2.8), s.M.C);
  } },
  coins: { label: '硬币堆', draw(s) {
    const t = s.stand(-20, -20, 74, 74, 23, { h: 5 }), H = 4.4;
    const pile = (x, y, n, name, a, b) => [top(x, y, 9), circle(0, 0, 14), LOW, 'white', () => { const all = []; const coin = (i) => all.push(...s.disc(x, y, 9 + i * H, 14.4, H, (n - i) % 2 ? a : b)); for (let i = 0; i < n - 1; i++) coin(i); s.part(name, () => { coin(n - 1); const z = 9 + n * H, q = top(x, y, z); s.recess(q, circle(0, 0, 11.6), .9, a, s.M[a].T, { shade: a === 'white' ? 'white' : 'plain' }); s.decal(top(x, y, z - .9), [circle(0, 0, 6), circle(0, 0, 3.4)], a === 'white' ? s.M.C : '#fff'); }); return all; }];
    s.rest(t, pile(0, 0, 7, 'pile0', 'main', 'lite'), pile(33, 3, 3, 'pile1', 'black', 'white'), pile(3, 33, 4, 'pile2', 'white', 'lite'));
  } },
  banknote: { label: '纸币', draw(s) {
    const t = s.stand(-7, -7, 92, 64, 19, { h: 5 }); box(s, t, [0, 0, 78, 50, 14], 3, 'white', { name: 'bill' });
    s.part('bill', () => {
      s.decal(left(0, 50, 9), [3.5, 7, 10.5].map((v) => rrect(7, v - .3, 64, .6, .3)), s.M.white.line); s.decal(right(78, 50, 9), [3.5, 7, 10.5].map((v) => rrect(7, v - .3, 36, .6, .3)), s.M.white.line);
      s.block(0, 0, 23, 78, 50, 3, 3, 'main'); const q = top(0, 0, 26); s.decal(q, [rrect(5, 5, 68, 40, 2.4), rrect(7, 7, 64, 36, 1.4)], '#fff'); s.decal(q, [circle(8 + 31, 25, 11.6), circle(39, 25, 9.4)], '#fff'); s.decal(q, circle(39, 25, 4.6), '#fff'); s.decal(q, [circle(14, 25, 2.6), circle(64, 25, 2.6)], '#fff');
      s.decal(q, rrect(19, .6, 6, 48.8, 0), INK); s.decal(left(0, 50.1, 9), rrect(19, .6, 6, 16.4, 0), INK);
    });
  } },
  'shopping-cart': { label: '购物车', draw(s) {
    const t = s.stand(-9, -6, 90, 60, 19, { h: 5 }), f = left(0, 42, 9), wheel = (x, y) => { s.form(left(0, y, 9), circle(x, 6, 6), 4, 'black'); s.decal(left(0, y, 9), circle(x, 6, 2.4), '#fff'); };
    s.rest(t, [top(6, 2, 9), rrect(0, 0, 56, 42, 5), LOW, 'plain', () => s.dry(() => s.block(6, 2, 9, 56, 42, 8, 3, 'black'))]);
    wheel(16, 12); wheel(56, 12); s.block(8, 4, 19, 52, 34, 4, 2, 'black'); wheel(16, 43); wheel(56, 43);
    const arm = (y) => s.form(left(0, y, 53), ribbon([[5, -3], [-6, 3]], 3), 3, 'black'); arm(8); s.form(left(0, 42, 53), circle(-7, 3.6, 3), 40, 'black'); arm(40);
    const edge = poly([[9, 14, 4], [2, 44, 4], [72, 44, 4], [62, 14, 4]]), all = s.form(f, edge, 40, 'main', { hatch: 'right' }), q = top(0, 0, 53);
    s.recess(q, rrect(5, 5, 64, 34, 3), 12, 'main', INK, { shade: 'black' });
    s.decal(f, [18, 28, 38, 48].map((u) => rrect(u, 20, 3, 17, 1.5)), '#fff');
    s.part('goods0', () => s.block(12, 8, 46, 20, 18, 24, 3, 'white')); s.part('goods1', () => s.disc(47, 17, 46, 9.5, 17, 'lite'));
  } },
  'shopping-bag': { label: '购物袋', draw(s) {
    const t = s.stand(-6, 4, 64, 42, 19, { h: 5 }), f = left(0, 38, 9), arch = (y, z) => s.form(left(0, y, z), soften(curve([14, 0], [[14, 25]], [[38, 25]], [[38, 0]], [[34.6, 0]], [[34.6, 21.6]], [[17.4, 21.6]], [[17.4, 0]], [[14, 0]]), 6), 1.8, 'black');
    s.rest(t, [top(0, 12, 9), rrect(0, 0, 52, 26, 4), HIGH, 'white', () => s.form(f, poly([[3, 0, 7], [0, 54, 2], [52, 54, 2], [49, 0, 7]]), 26, 'main', { hatch: 'right' })]);
    s.recess(top(0, 0, 63), rrect(2, 14, 48, 22, 1), 12, 'main', s.M.main.R, { shade: 'main' });
    s.part('handles', () => { arch(16, 55); arch(39.8, 54); }); s.stroke(f, 'M15 27Q26 15 37 27', '#fff', 3.6);
  } },
  gift: { label: '礼物', draw(s) {
    const t = s.stand(-9, -9, 70, 70, 19, { h: 5 }); box(s, t, [0, 0, 52, 52, 32], 8, 'main');
    s.decal(left(0, 52, 9), rrect(21, 0, 10, 32, 0), '#fff'); s.decal(right(52, 52, 9), rrect(21, 0, 10, 32, 0), s.M.white.R);
    s.part('lid', () => {
      s.block(-3, -3, 41, 58, 58, 11, 9, 'main'); const q = top(-3, -3, 52); s.decal(q, rrect(24, .8, 10, 56.4, 0), '#fff'); s.decal(q, rrect(.8, 24, 56.4, 10, 0), '#fff'); s.decal(left(-3, 55, 41), rrect(24, 0, 10, 10.6, 0), '#fff'); s.decal(right(55, 55, 41), rrect(24, 0, 10, 10.6, 0), s.M.white.R);
      const loop = (d) => s.form(left(26, 30, 52), poly([[d * 1, 1, .6], [d * 12, 19, 7], [d * 26, 15, 7], [d * 20, 0, 3]]), 8, 'black', { open: true, holes: [poly([[d * 8, 4, 1], [d * 14, 14, 4], [d * 21, 11.6, 4], [d * 17.4, 4, 1.4]])] });
      loop(-1); loop(1); s.block(21, 21, 52, 10, 10, 9, 3, 'black');
    });
  } },
  package: { label: '包裹', draw(s) {
    const t = s.stand(-8, -8, 74, 70, 19, { h: 5 });
    box(s, t, [0, 0, 58, 54, 46], 7, 'main', { name: 'box', draw: (q) => {
      s.decal(q, rrect(23, .9, 12, 52.2, 0), '#fff'); const f = left(0, 54, 9); s.decal(f, poly([[23, 45, .3], [23, 31, .3], [26, 33, .3], [29, 31, .3], [32, 33, .3], [35, 31, .3], [35, 45, .3]]), '#fff');
      s.decal(f, rrect(7.5, 5, 20, 15, 3), INK); s.decal(f, [rrect(10.5, 14, 10, 2, 1), rrect(10.5, 9, 14, 2, 1)], '#fff'); s.stroke(f, 'M45 8V17M41.6 13.6L45 17L48.4 13.6', '#fff', 2);
    } });
  } },
  store: { label: '商店', redraw: { awning: storeAwning }, draw(s) {
    const t = s.stand(-7, -7, 86, 68, 15, { h: 5 }), f = left(0, 42, 9);
    box(s, t, [0, 0, 72, 42, 46], 3, 'white'); s.recess(f, rrect(8, 0, 18, 29, 2), 2, 'white', INK, { shade: 'plain' }); s.decal(shift(f, -2), circle(22, 14, 1.4), '#fff'); s.recess(f, rrect(33, 9, 31, 20, 3), 2, 'white', s.M.lite.L, { shade: 'main' });
    s.part('awning', () => storeAwning(s));
    s.block(-2, -2, 55, 76, 46, 5, 4, 'main');
  } },
  receipt: { label: '小票', draw(s) {
    const t = s.stand(-7, -6, 76, 56, 19, { h: 5 }); box(s, t, [0, 0, 62, 42, 18], 15, 'main'); const q = top(0, 0, 27); s.recess(q, rrect(7, 15, 48, 9, 4), 2, 'main', INK, { shade: 'black' });
    s.slide('slip', UP, 5, (more) => { const f = left(11, 21, 25 - more), n = 6, w = 40, h = 56 + more, zig = Array.from({ length: n * 2 + 1 }, (_, i) => [w - i * w / n / 2, i % 2 ? h - 4 : h, .5]), all = s.form(f, poly([[0, 0, .5], ...zig.reverse(), [w, 0, .5]]), 2, 'white'); s.decal(f, [[7, 42, 18], [7, 34, 26], [7, 27, 26]].map(([u, v, k]) => rrect(u, v + more, k, 2.6, 1.3)), INK); s.decal(f, rrect(7, 15 + more, 14, 5, 2.5), s.M.C); return all; });
    s.decal(left(0, 42, 9), [rrect(16, 7.6, 12, 3, 1.5)], '#fff'); s.decal(left(0, 42, 9), circle(44, 9, 2.2), INK);
  } },
  tag: { label: '标签', draw(s) {
    const t = s.plinth(27, 21, 26), f = left(0, 25, 9), c = circle(27, 56.6, 6);
    s.rest(t, [top(13, 15, 9), rrect(0, 0, 28, 11, 4), LOW, 'plain', () => s.block(13, 15, 9, 28, 11, 7, 4, 'black')]); peg(s, 27, 21, 16);
    s.part('tag', () => { s.form(f, poly([[2, 4, 11], [2, 50, 10], [20, 71, 9], [34, 71, 9], [52, 50, 10], [52, 4, 11]]), 6.5, 'main', { holes: [c], open: true, hatch: 'right' }); s.stroke(f, 'M18 17L36 37', '#fff', 3.8); s.decal(f, [circle(18, 35, 4.6), circle(18, 35, 1.9)], '#fff'); s.decal(f, [circle(36, 19, 4.6), circle(36, 19, 1.9)], '#fff'); });
  } },
  'pos-terminal': { label: '刷卡机', draw(s) {
    const t = s.stand(-6, 6, 62, 36, 18, { h: 5 }), f = left(0, 32, 9);
    board(s, t, [0, 32, 50, 66, 16], 11, 'main', { draw: (p) => { s.recess(p, rrect(6, 36, 38, 24, 5.5), 1.8, 'main', INK, { shade: 'black' }); const g = shift(p, -1.8); s.stroke(g, 'M17 48L23 42.5L33 53', '#fff', 3); } });
    for (let i = 0; i < 9; i++) s.form(shift(f, 1.6), rrect(7 + (i % 3) * 12.6, 24 - Math.floor(i / 3) * 9, 10.6, 6.6, 2), 1.6, i === 8 ? 'black' : i === 6 ? 'lite' : 'white');
    s.decal(top(0, 8, 75), rrect(7, 13, 36, 5, 2.5), INK);
    s.slide('card', UP, 5, (more) => { const g = left(8, 25, 74 - more), all = s.form(g, rrect(0, 0, 34, 20 + more, 3), 2, 'white'); s.decal(g, rrect(0, 11 + more, 34, 4, 0), s.M.C); return all; });
  } },
  'cash-register': { label: '收银台', draw(s) {
    const t = s.stand(-7, -7, 84, 78, 19, { h: 5 }), f = left(0, 56, 9);
    box(s, t, [0, 0, 70, 56, 18], 5, 'main'); s.recess(f, rrect(5, 3.5, 60, 11, 2.5), 2, 'main', INK, { shade: 'black' });
    s.slide('drawer', OUT, 5, (more) => { const all = s.form(left(6.5, 58, 13.5), rrect(0, 0, 57, 8.6, 2), 4 + more, 'white'); s.decal(left(6.5, 58, 13.5), rrect(22, 3, 13, 2.6, 1.3), INK); return all; });
    s.block(5, 5, 27, 60, 42, 10, 5, 'main'); const g = left(8, 15, 37); s.block(30, 8, 37, 10, 6, 8, 2, 'black'); s.form(left(12, 16, 43), rrect(0, 0, 46, 24, 5), 7, 'white'); s.recess(left(12, 16, 43), rrect(4, 4, 38, 16, 2.5), 1.2, 'white', INK, { shade: 'black' }); s.decal(left(12, 14.8, 43), [rrect(25, 9, 3, 6, 1), rrect(30, 9, 3, 6, 1), rrect(35, 9, 3, 6, 1)], '#fff');
    for (let i = 0; i < 6; i++) s.block(10 + (i % 3) * 17.4, 24 + Math.floor(i / 3) * 10.4, 37, 14, 7.6, 2.4, 2, i === 5 ? 'black' : i === 2 ? 'lite' : 'white');
  } },
  ticket: { label: '票', draw(s) {
    const t = s.stand(-6, 4.5, 90, 31, 15.5, { h: 5 }), f = left(0, 24, 9), H = 44, notch = (x, d) => [[[x, H / 2 - 6]], [[x + d * 3.3, H / 2 - 6], [x + d * 6, H / 2 - 3.3], [x + d * 6, H / 2]], [[x + d * 6, H / 2 + 3.3], [x + d * 3.3, H / 2 + 6], [x, H / 2 + 6]]];
    const big = soften(curve([0, 0], ...notch(0, 1), [[0, H]], [[52, H]], [[52, 0]], [[0, 0]]), 6), small = soften(curve([54, 0], [[54, H]], [[78, H]], [[78, H / 2 + 6]], [[78 - 3.3, H / 2 + 6], [72, H / 2 + 3.3], [72, H / 2]], [[72, H / 2 - 3.3], [78 - 3.3, H / 2 - 6], [78, H / 2 - 6]], [[78, 0]], [[54, 0]]), 6);
    const star = poly(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.6 : 12; return [28 + r * Math.cos(a), 22 + r * Math.sin(a), .8]; }));
    s.rest(t, [top(0, 16, 9), rrect(0, 0, 52, 8, 3), HIGH, 'white', () => { const all = s.form(f, big, 8, 'main'); s.decal(f, star, '#fff'); return all; }],
      [top(54, 16, 9), rrect(0, 0, 24, 8, 3), HIGH, 'white', () => { const all = s.form(f, small, 8, 'white'); s.decal(f, [33, 29].map((v, i) => rrect(60, v + 1, 11 - i * 4, 2.2, 1.1)), INK); s.decal(f, rrect(60, 9, 8, 5, 2.5), s.M.C); return all; }, 'stub']);
  } },
  monitor: { label: '显示器', draw(s) {
    const t = s.plinth(39, 20, 27), f = left(0, 24, 25);
    s.rest(t, [top(39, 20, 9), circle(0, 0, 14), LOW, 'plain', () => [...s.disc(39, 20, 9, 14, 3.4, 'black'), ...s.block(34, 15, 12, 10, 6, 20, 2.6, 'black')]]);
    const [b] = s.form(f, rrect(0, 0, 78, 52, 10), 7, 'main', { hatch: 'right' }); s.recess(f, rrect(4, 4, 70, 44, 6), 1.6, 'main', INK, { shade: 'black' });
    s.part('window', () => { const g = shift(f, 2.6); s.form(g, rrect(14, 11, 44, 29, 4), 3, 'white'); s.decal(g, [0, 1, 2].map((i) => circle(19 + i * 4, 35.4, 1.2)), INK); s.decal(g, rrect(18, 15, 15, 16, 2.5), s.M.C); s.decal(g, [rrect(37, 27, 16, 2.4, 1.2), rrect(37, 21.6, 16, 2.4, 1.2), rrect(37, 16.2, 9, 2.4, 1.2)], s.M.white.right[1]); });
  } },
  smartphone: { label: '手机', draw(s) {
    const t = s.stand(-6, 3.5, 58, 31, 15.5, { h: 5 }), f = left(0, 23, 9);
    board(s, t, [0, 23, 46, 80, 8], 12, 'main', { draw: (p) => { s.recess(p, rrect(3.6, 3.6, 38.8, 72.8, 8.6), 1.6, 'main', s.M.white.L, { shade: 'white' }); const q = shift(p, -1.6); s.decal(q, rrect(17, 70.4, 12, 2.6, 1.3), INK); s.decal(q, [0, 1, 2].map((i) => rrect(8 + i * 10.6, 9, 8.6, 8.6, 2.6)), s.M.white.right[1]); } });
    s.part('card0', () => { const g = shift(f, .6); s.form(g, rrect(8.6, 43.4, 30, 22, 4), 2, 'main'); s.decal(g, circle(15, 59, 2.8), '#fff'); s.decal(g, [rrect(12.4, 50.6, 18, 2.2, 1.1), rrect(12.4, 46.4, 11, 2.2, 1.1)], '#fff'); });
    s.part('card1', () => { const g = shift(f, .6); s.form(g, rrect(8.6, 23, 30, 16, 4), 2, 'black'); s.decal(g, [rrect(12.4, 31.8, 16, 2.2, 1.1), rrect(12.4, 27.4, 9, 2.2, 1.1)], '#fff'); });
  } },
  watch: { label: '智能手表', draw(s) {
    const t = s.stand(-7, -29, 58, 64, 24, { h: 5 }), f = left(0, 28, 17);
    s.rest(t, [top(11.5, -12, 9), rrect(0, 0, 19, 26, 4), LOW, 'plain', () => s.form(right(30.5, 0, 9), rrect(-24, 0, 48, 62, 22), 19, 'black', { holes: [rrect(-20, 4, 40, 54, 18)], open: true })]);
    s.form(f, rrect(0, 0, 42, 46, 12), 13, 'main', { hatch: 'right' }); s.form(right(44.4, 21.5, 17), rrect(-3.2, 20, 6.4, 9, 3), 2.4, 'white');
    s.recess(f, rrect(4, 4, 34, 38, 9), 1.6, 'main', s.M.white.L, { shade: 'white' }); const p = shift(f, -1.6); s.stroke(p, 'M21 12A11 11 0 1 1 20.99 12Z', s.M.white.right[1], 4); s.part('activity', () => activity(s)); s.stroke(p, 'M21 29V23H25.4', INK, 2.4);
  } },
  camera: { label: '相机', draw(s) {
    const t = s.stand(-6, 2, 88, 40, 19, { h: 5 }), f = left(0, 30, 9);
    s.rest(t, [top(0, 12, 9), rrect(4, 0, 68, 18, 5), HIGH, 'white', () => { const all = s.form(f, poly([[0, 0, 12], [0, 44, 12], [24, 44, 3], [29, 53, 4], [51, 53, 4], [56, 44, 3], [76, 44, 12], [76, 0, 12]]), 18, 'main', { hatch: 'right' }); return all; }]);
    s.form(shift(f, 2), rrect(4, 9, 9, 26, 4.5), 2, 'black'); s.decal(f, rrect(33, 46.6, 14, 3.4, 1.7), '#fff'); s.disc(62, 21, 53, 4.4, 3.2, 'black');
    s.part('lens', () => { const c = [42, 22]; s.form(shift(f, 9), circle(...c, 18), 9, 'black'); s.form(shift(f, 11), circle(...c, 14.6), 2, 'white'); s.recess(shift(f, 11), circle(...c, 11.4), 2, 'white', INK, { shade: 'black' }); s.decal(shift(f, 9), circle(...c, 6.4), s.M.C); s.decal(shift(f, 9), circle(39, 26, 2.2), '#fff'); });
  } },
  headphones: { label: '耳机', draw(s) {
    const t = s.plinth(30, 18, 27);
    s.rest(t, [top(30, 18, 9), circle(0, 0, 10), LOW, 'white', () => [...s.disc(30, 18, 9, 10, 4, 'lite'), ...s.disc(30, 18, 13, 4.4, 66, 'lite')]]);
    s.part('set', () => { phones(s, [0, 18, 42], 60, 17, 5); s.form(right(65.2, 18, 42), circle(0, 0, 8), 1.2, 'white'); });
  } },
  'smart-speaker': { label: '智能音箱', draw(s) {
    const t = s.plinth(0, 0, 33);
    s.rest(t, [top(0, 0, 9), circle(0, 0, 24), HIGH, 'white', () => [...s.turn(top(0, 0, 9), profile([23, 0], [[25, 1.4], [25, 3], [25, 6]], [[25, 46]], [[25, 50], [24.4, 52], [23, 53]]), 'main', { hatch: true })]]);
    s.disc(0, 0, 61, 21.6, 2.4, 'black'); const q = top(0, 0, 63.4); s.decal(q, [circle(0, 0, 18.4), circle(0, 0, 15.4)], '#3A4152');
    s.part('glow', () => s.decal(q, [circle(0, 0, 18.4), circle(0, 0, 15.4)], s.M.lite.L)); s.decal(q, circle(0, 0, 2.6), '#fff');
  } },
  gamepad: { label: '游戏手柄', draw(s) {
    const t = s.stand(-7, -7, 96, 72, 19, { h: 5 }), edge = curve([18, 2], [[64, 2]], [[75, 2], [80, 12], [82, 30]], [[84, 48], [82, 57], [73, 57]], [[65, 57], [63, 42], [54, 42]], [[28, 42]], [[19, 42], [17, 57], [9, 57]], [[0, 57], [-2, 48], [0, 30]], [[2, 12], [7, 2], [18, 2]]);
    let b; s.rest(t, [top(0, 0, 9), edge, HIGH, 'white', () => { const all = s.form(top(0, 0, 26), edge, 17, 'main', { hatch: 'right' }); b = all[0]; return all; }]);
    const q = top(0, 0, 26), cross = poly([[17, 13, 1.4], [23, 13, 1.4], [23, 19, .6], [29, 19, 1.4], [29, 25, 1.4], [23, 25, .6], [23, 31, 1.4], [17, 31, 1.4], [17, 25, .6], [11, 25, 1.4], [11, 19, 1.4], [17, 19, .6]]);
    s.part('pad', () => s.form(shift(q, 3.4), cross, 3.4, 'black'));
    [[62, 13.6], [54.4, 22], [69.6, 22], [62, 30.4]].forEach(([x, y], i) => s.part(`key${i}`, () => s.disc(x, y, 26, 3.9, 3.4, i === 3 ? 'black' : 'white'))); s.decal(q, [rrect(36, 20.6, 4.4, 2.6, 1.3), rrect(43, 20.6, 4.4, 2.6, 1.3)], '#fff');
  } },
  projector: { label: '投影仪', draw(s) {
    const t = s.stand(-7, -6, 84, 62, 19, { h: 5 }), f = left(0, 38, 14);
    for (const [x, y] of [[5, 28], [56, 28], [56, 9]]) s.block(x, y, 9, 8, 6, 6, 2.5, 'black');
    s.rest(t, [top(0, 6, 9), rrect(4, 0, 62, 32, 8), HIGH, 'white', () => s.form(f, rrect(0, 0, 70, 28, 12), 32, 'main', { hatch: 'right' })]);
    s.decal(f, [0, 1, 2, 3].map((i) => rrect(44 + i * 5, 7, 2.2, 14, 1.1)), INK); s.form(shift(f, 7), circle(23, 14, 11), 7, 'black'); s.recess(shift(f, 7), circle(23, 14, 8), 2, 'black', '#fff', { shade: 'white' }); s.part('beam', () => s.decal(shift(f, 5), circle(23, 14, 5.6), s.M.C));
    s.decal(top(0, 0, 42), [rrect(14, 13, 14, 4, 2)], '#fff'); s.decal(top(0, 0, 42), circle(34, 15, 2), '#fff');
  } },
  router: { label: '路由器', draw(s) {
    const t = s.stand(-7, -7, 90, 66, 19, { h: 5 }), f = left(0, 52, 9);
    for (const x of [18, 48]) { s.form(left(0, 7, 9), rrect(x, 0, 10, 24, 3), 7, 'black'); s.form(left(0, 6, 9), rrect(x + 1.6, 22, 6.8, 48, 3.4), 5, 'black'); }
    box(s, t, [0, 6, 76, 46, 15], 20, 'main'); [0, 1, 2, 3].forEach((i) => { s.decal(f, circle(24 + i * 8, 7.5, 2), s.M.main.R); s.part(`lamp${i}`, () => s.decal(f, circle(24 + i * 8, 7.5, 2), '#fff')); });
    const q = top(0, 6, 24); s.stroke(q, 'M26 20Q38 9 50 20M31 26Q38 19.6 45 26', '#fff', 3); s.decal(q, circle(38, 32.4, 2.6), '#fff');
  } },
  'battery-full': { label: '电量满', draw(s) {
    const t = s.plinth(0, 0, 28);
    s.rest(t, [top(0, 0, 9), circle(0, 0, 19), HIGH, 'white', () => s.disc(0, 0, 9, 20, 9, 'main', { hatch: true })]);
    s.acrylic(() => { s.disc(0, 0, 18, 13, 1, 'black'); [0, 1, 2, 3].forEach((i) => s.part(`cell${i}`, () => s.disc(0, 0, 19.5 + i * 9.6, 14.5, 8, i === 3 ? 'white' : 'main'))); }, () => s.turn(top(0, 0, 18), profile([18.6, 0], [[18.6, 41]]), 'acrylic'), { clear: .6, frost: .3 });
    s.disc(0, 0, 59, 20, 8, 'main', { hatch: true }); s.disc(0, 0, 67, 8, 5, 'black');
  } },
  bot: { label: '机器人', draw(s) {
    const t = s.plinth(31, 27, 34);
    s.rest(t, [top(31, 27, 9), circle(0, 0, 17), HIGH, 'white', () => s.disc(31, 27, 9, 18, 16, 'white')]); s.disc(31, 27, 25, 9, 9, 'black');
    s.part('head', () => {
      s.form(right(-.6, 27, 38), rrect(-9, 0, 18, 17, 4.5), 4, 'white'); const f = left(0, 41, 29); s.form(f, rrect(0, 0, 62, 36, 15), 28, 'main', { hatch: 'right' });
      s.recess(f, rrect(6, 7, 50, 23, 10), 2, 'main', INK, { shade: 'black' }); s.decal(shift(f, -2), [rrect(17, 13, 6.4, 11, 3.2), rrect(38.6, 13, 6.4, 11, 3.2)], '#fff'); s.form(right(66, 27, 38), rrect(-9, 0, 18, 17, 4.5), 4, 'white');
      s.disc(31, 27, 65, 2, 9, 'black'); s.turn(top(31, 27, 72), profile([0, 0], [[2.6, 0], [4.8, 2.1], [4.8, 4.8]], [[4.8, 7.5], [2.6, 9.6], [0, 9.6]]), 'black');
    });
  } },
  'printer-3d': { label: '3D 打印机', draw(s) {
    const t = s.stand(-7, -7, 76, 72, 19, { h: 5 }), post = (x, y) => s.block(x, y, 20, 7, 7, 46, 2, 'main');
    box(s, t, [0, 0, 62, 58, 11], 6, 'main'); s.decal(left(0, 58, 9), rrect(7, 4, 14, 3, 1.5), '#fff'); s.decal(left(0, 58, 9), circle(53, 5.5, 2), '#fff'); post(1, 10);
    s.block(12, 3, 20, 38, 36, 3.6, 4, 'black'); s.block(21, 11, 23.6, 20, 20, 7, 2, 'lite'); s.block(23, 13, 30.6, 16, 16, 6.4, 2, 'white');
    s.form(left(8, 17, 51), rrect(0, 0, 46, 5, 0), 5, 'black');
    s.part('nozzle', () => { s.turn(top(31, 20, 40), profile([1.4, 0], [[4.6, 6]], [[4.6, 7]]), 'white'); s.form(left(22, 26, 46), rrect(0, 0, 18, 14, 3), 12, 'white'); s.decal(left(22, 26, 46), circle(9, 7, 3), s.M.C); }); post(54, 10);
    s.block(0, 9, 66, 62, 9, 7, 3, 'main');
  } },
  thermostat: { label: '温控器', draw(s) {
    const t = s.plinth(32, 14, 27), f = left(0, 20, 9), c = [32, 34];
    s.rest(t, [top(20, 9, 9), rrect(0, 0, 24, 11, 4), LOW, 'plain', () => s.block(20, 9, 9, 24, 11, 6, 4, 'black')]); s.form(left(0, 18, 9), circle(...c, 31), 9, 'main', { hatch: 'right' }); s.form(shift(f, 3), circle(...c, 24), 6, 'white'); const g = shift(f, 3); s.stroke(g, sweepPath(sweep(...c, 19.4, 225, -45)), s.M.white.right[1], 4.4); s.part('ring', () => dialRing(s));
    s.form(shift(f, 5), circle(...c, 14.4), 2, 'black'); const p = shift(f, 5); s.stroke(p, 'M24.8 36.8C25.6 40.4 31 39.8 30.4 36.2C30 33.8 26.6 31.8 24.8 28.6H30.8', '#fff', 2.3); s.stroke(p, 'M39.4 39.4L35 31.8H42M39.6 34.4V28.6', '#fff', 2.3);
  } },
  'smart-home': { label: '智能家居', draw(s) {
    const t = s.stand(-7, -7, 68, 62, 19, { h: 5 }), f = left(3, 44, 9);
    box(s, t, [3, 4, 48, 40, 24], 3, 'white'); s.recess(f, rrect(8, 0, 13, 18, 2), 1.6, 'white', INK, { shade: 'plain' }); s.recess(f, rrect(28, 7, 12, 11, 2.5), 1.6, 'white', s.M.lite.L, { shade: 'main' });
    gable(s, [-1, 56], [[50, 31, 2.4], [24, 54, 4], [-2, 31, 2.4]], 'main', { hatch: [] });
    const g = left(0, 24, 54); s.bound(g, rrect(11, 3, 32, 25, 0)); s.decal(g, circle(27, 4, 3.6), INK); s.part('wave0', () => s.stroke(g, 'M19.4 12Q27 19 34.6 12', s.M.C, 3.6)); s.part('wave1', () => s.stroke(g, 'M13.4 19Q27 31.6 40.6 19', s.M.C, 3.6));
  } },
  'iot-module': { label: '物联网模组', draw(s) {
    const t = s.stand(-7, -7, 78, 78, 19, { h: 5 }); box(s, t, [0, 0, 64, 64, 7], 5, 'main'); const q = top(0, 0, 16);
    for (let i = 0; i < 6; i++) { s.form(shift(left(0, 64, 9), .5), rrect(6 + i * 9.4, 0, 5, 5, 1), .5, 'white'); s.form(shift(right(64, 64, 9), .5), rrect(6 + i * 9.4, 0, 5, 5, 1), .5, 'white'); }
    s.raw(`<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${s.trace(q, [[8, 11], [8, 5], [16, 5], [16, 11], [24, 11], [24, 5], [32, 5], [32, 11], [40, 11], [40, 5], [56, 5]])}</g>`);
    s.recess(q, rrect(13, 27, 38, 30, 3), 1.6, 'main', INK, { shade: 'black' }); s.part('shield', () => { s.block(11, 25, 18, 42, 34, 9, 4, 'white'); const p = top(11, 25, 27); s.stroke(p, 'M13 15Q21 7.4 29 15M17 20.4Q21 16.6 25 20.4', s.M.C, 2.8); s.decal(p, circle(21, 25, 2.2), s.M.C); });
  } },
  'solar-panel': { label: '太阳能板', draw(s) {
    const t = s.stand(-7, -5, 90, 62, 19, { h: 5 });
    s.rest(t, ...[14, 72].map((x) => [top(x - 4, 2, 9), rrect(0, 0, 4, 46, 2), LOW, 'plain', () => s.form(right(x, 48, 9), ribbon([[0, 2], [44, 2], [44, 23]], 4), 4, 'black')]));
    const o = [0, 53, 15], up3 = [0, -54, 29], at = (u, v, n = 0) => project([o[0] + u, o[1] + up3[1] * v + .473 * n, o[2] + up3[2] * v + .881 * n]), quad = (u0, v0, u1, v1, n = 0) => `M${[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => at(u, v, n).map((k) => k.toFixed(2)).join(' ')).join('L')}Z`;
    for (const [u, v] of [[-2, -.05], [78, -.05], [-2, 1.05], [78, 1.05]]) for (const n of [0, -7]) s.see(at(u, v, n));
    const M = s.M, L = (d, c, w = 2) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`, side = `M${[at(76, 0), at(76, 1), at(76, 1, -7), at(76, 0, -7)].map((p) => p.map((k) => k.toFixed(2)).join(' ')).join('L')}Z`;
    s.raw(L(quad(0, 0, 76, 1, -7), M.main.R, 4)); s.raw(L(side, M.main.R, 4)); s.raw(L(`M${[at(0, 0), at(76, 0), at(76, 0, -7), at(0, 0, -7)].map((p) => p.map((k) => k.toFixed(2)).join(' ')).join('L')}Z`, M.main.R, 4)); s.raw(L(quad(0, 0, 76, 1), M.C, 4)); s.raw(L(quad(4, .055, 72, .945), INK, 2));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const d = quad(6 + i * 16.6, .09 + j * .285, 20.4 + i * 16.6, .34 + j * .285); const light = (i + j) % 4 === 3; s.raw(L(d, light ? '#fff' : M.lite.T, .5)); s.part(`cell${i}${j}`, () => s.raw(L(d, light ? M.lite.T : M.main.L, .6))); }
  } },
  ship: { label: '轮船', draw(s) {
    const t = s.stand(-6, -5, 110, 50, 19, { h: 5 }), plan = (x, i) => soften(curve([x, 5 + i], [[52, 5 + i]], [[72, 5 + i], [86, 12 + i * .6], [96 - i * 2, 20]], [[86, 28 - i * .6], [72, 35 - i], [52, 35 - i]], [[x, 35 - i]], [[x, 5 + i]]), 3);
    s.rest(t, [top(0, 0, 9), plan(2, 0), HIGH, 'white', () => [...s.form(top(0, 0, 14), plan(2, 0), 5, 'white'), ...s.form(top(0, 0, 29), plan(2, 0), 15, 'main', { hatch: 'right' })]]);
    s.block(5, 9, 29, 15, 22, 24, 3, 'white'); s.decal(left(5, 31, 29), rrect(2.4, 15, 10, 4.4, 1.4), INK); s.decal(right(20, 31, 29), rrect(3, 15, 16, 4.4, 1.4), INK); s.disc(12, 18, 53, 4, 8, 'black');
    const load = (i, x, y, z, m) => s.part(`load${i}`, () => { s.block(x, y, z, 18, 12, 11, 1.4, m); s.decal(left(x, y + 12, z), [3, 6.6, 10.2, 13.8].map((u) => rrect(u, 2, 1.1, 7, .4)), m === 'white' ? s.M.white.right[1] : m === 'black' ? '#3A4152' : s.M.main.R); });
    load(0, 26, 7.4, 29, 'white'); load(1, 46, 7.4, 29, 'main'); load(2, 26, 20.4, 29, 'main'); load(3, 46, 20.4, 29, 'black'); load(4, 26, 20.4, 40.4, 'white'); s.disc(84, 20, 29, 2.4, 6, 'black');
  } },
  forklift: { label: '叉车', draw(s) {
    const t = s.stand(-7, -5, 108, 52, 19, { h: 5 });
    s.rest(t, [top(3, 4, 9), rrect(0, 0, 44, 32, 5), LOW, 'plain', () => s.dry(() => s.block(3, 4, 9, 44, 32, 6, 3, 'black'))]);
    s.form(left(0, 34, 14), poly([[0, 0, 4], [0, 24, 6], [17, 24, 3], [22, 13, 2], [48, 13, 3], [48, 0, 3]]), 28, 'main', { hatch: 'right' }); wheel(s, 10, 36, 7); wheel(s, 40, 36, 7);
    s.block(22, 12, 27, 10, 14, 4, 2, 'black'); const post = (x, y) => s.block(x, y, x < 20 ? 38 : 27, 3.4, 3.4, x < 20 ? 32 : 43, 1, 'black'); post(38, 8); post(4, 29); post(38, 29); s.block(1, 5, 70, 44, 30, 4, 4, 'main');
    for (const z of [11, 62]) s.block(50, 10, z, 3.4, 20, 4, .8, 'black'); for (const y of [7, 28]) s.block(50, y, 9, 4, 4.4, 60, 1, 'black');
    s.part('load', () => { s.block(54, 7, 13, 2.4, 25, 32, .8, 'white'); for (const y of [10, 24]) s.block(56, y, 13, 37, 5, 2.4, .6, 'black'); s.block(58, 6, 15.4, 27, 27, 24, 2, 'white'); s.decal(top(58, 6, 39.4), rrect(10.4, .8, 6, 25.4, 0), s.M.C); s.decal(left(58, 33, 15.4), rrect(10.4, 13, 6, 10.2, .4), s.M.C); });
  } },
  'ev-charger': { label: '充电桩', draw(s) {
    const t = s.stand(-6, 2, 70, 38, 19, { h: 5 }), f = left(4, 28, 9);
    s.block(1, 7, 9, 46, 24, 4, 8, 'black');
    s.form(left(4, 28, 13), rrect(0, 0, 40, 70, 14), 18, 'main', { hatch: 'right' }); const g = left(4, 28, 13);
    s.recess(g, rrect(5, 34, 30, 30, 9), 1.8, 'main', INK, { shade: 'black' }); [0, 1, 2].forEach((i) => s.slide(`cell${i}`, UP, 3, (more) => s.form(shift(g, .4), rrect(10.6 + i * 6.9, 41 - more, 5.2, 6 + i * 5 + more, 1.4), 2, i === 2 ? 'lite' : 'white')));
    s.decal(g, poly([[21, 29, .6], [12.6, 18, .6], [18.6, 18, .6], [16.6, 8, .6], [26.4, 20, .6], [20, 20, .6]]), '#fff');
    s.form(right(46, 19, 0), rrect(-7.4, 35, 6.4, 6, 1.6), 2, 'black'); s.stroke(right(46.4, 19, 0), 'M-4.2 37V25C-4.2 17.6 4.6 17.6 4.6 25V40', INK, 2.8); s.form(right(48, 19, 0), rrect(.4, 38, 8.4, 20, 3), 4, 'black'); s.decal(right(48, 19, 0), rrect(2.8, 44, 3.6, 8, 1.8), '#fff');
  } },
  rocket: { label: '火箭', draw(s) {
    const t = s.plinth(0, 0, 30), q = top(0, 0, 9);
    s.rest(t, [q, circle(0, 0, 18), LOW, 'plain', () => s.disc(0, 0, 9, 18, 5, 'black')]); s.recess(top(0, 0, 14), circle(0, 0, 11.5), 2, 'black', s.M.C, { shade: 'plain' });
    s.part('rocket', () => {
      const fin = (pl, m, o) => s.form(pl, poly([[9, 0, 1.4], [11, 17, 2], [21, 5, 2], [21, -6, 1.4]]), 3, m, o), back = (pl) => s.form(pl, poly([[-21, -6, 1.4], [-21, 5, 2], [-11, 17, 2], [-9, 0, 1.4]]), 3, 'black');
      back(left(0, 1.5, 24)); s.form(right(1.5, 0, 24), poly([[9, 0, 1.4], [11, 17, 2], [21, 5, 2], [21, -6, 1.4]]), 3, 'black');
      s.turn(top(0, 0, 17), profile([8, 0], [[6, 5]], [[6, 6]]), 'black'); s.turn(top(0, 0, 22), profile([10, 0], [[14, 13], [14.6, 26], [13, 40]], [[12.8, 41]]), 'white');
      s.turn(top(0, 0, 62), profile([12.9, 0], [[11, 10], [6, 19], [0, 24]]), 'main', { hatch: true });
      fin(left(0, 1.5, 24), 'black'); s.form(right(1.5, 0, 24), poly([[-21, -6, 1.4], [-21, 5, 2], [-11, 17, 2], [-9, 0, 1.4]]), 3, 'black');
      const body = [22, profile([10, 0], [[14, 13], [14.6, 26], [13, 40]], [[12.8, 41]])]; for (const [r, c] of [[7.6, INK], [5.2, s.M.C]]) wrap(s, [0, 0, 42], body, circle(0, 0, r), c);
    });
  } },
  warehouse: { label: '仓库', draw(s) {
    const t = s.stand(-7, -7, 88, 74, 19, { h: 5 }), f = left(0, 52, 9), H = 30;
    s.rest(t, [top(0, 0, 9), rrect(0, 0, 74, 52, 2), HIGH, 'white', () => s.form(f, poly([[0, 0, 2], [0, H, 1], [37, H + 17, 1], [74, H, 1], [74, 0, 2]]), 52, 'white')]);
    const w = s.recess(f, rrect(14, 0, 46, 27, 2), 2.4, 'white', INK, { shade: 'plain' });
    s.raw(`<g clip-path="${s.clip(w)}">${s.group(() => s.part('door', () => { const g = shift(f, -2); s.decal(g, rrect(14, 15, 46, 22, 0), s.M.C); s.decal(g, [19, 23].map((v) => rrect(14, v, 46, .9, 0)), s.M.main.R); s.decal(g, rrect(14, 15, 46, 1.6, 0), s.M.lite.L); }))}</g>`);
    s.form(left(0, 55, 9), poly([[-4, H - 3, 1.4], [-4, H + 2, 1.4], [37, H + 22, 2], [78, H + 2, 1.4], [78, H - 3, 1.4], [37, H + 16.4, 1.4]]), 58, 'main', { hatch: [] });
    s.decal(f, rrect(31, 32, 12, 3.4, 1.7), INK); s.block(50, 52.6, 9, 11, 11, 10, 1.8, 'black'); s.decal(top(50, 52.6, 19), rrect(4, .6, 3, 9.8, 0), '#fff');
  } },
  factory: { label: '工厂', draw(s) {
    const t = s.stand(-7, -7, 90, 62, 19, { h: 5 }), f = left(0, 46, 9);
    // The chimneys stand on the ground behind the hall.
    const chimney = (x, h, smoke) => [top(x, 3, 9), circle(0, 0, 6), LOW, 'plain', () => { const all = s.disc(x, 3, 9, 6, h + 11, 'black'); s.disc(x, 3, 20 + h, 6, 5, 'white'); s.disc(x, 3, 25 + h, 6, 5, 'black'); if (smoke) s.part('smoke', () => puff(s, [x, 3, 36 + h], .9)); return all; }];
    s.rest(t, chimney(12, 46, true), chimney(34, 40), [top(0, 12, 9), rrect(0, 0, 76, 34, 2), HIGH, 'white', () => s.form(f, poly([[0, 0, 2], [0, 42, 1], [25, 27, .8], [25, 42, 1], [50, 27, .8], [50, 42, 1], [76, 26, 1], [76, 0, 2]]), 34, 'main', { hatch: 'right' })]);
    s.decal(f, [8, 27, 46].map((u) => rrect(u, 14, 13, 8, 2)), '#fff'); s.recess(f, rrect(62, 0, 9, 14, 1.4), 1.4, 'main', INK, { shade: 'black' });
  } },
  building: { label: '楼房', draw(s) {
    const t = s.stand(-7, -7, 80, 60, 19, { h: 5 });
    s.rest(t, cube(s, [0, 4, 34, 34, 80], 3, 'main'), cube(s, [38, 8, 28, 36, 44], 3, 'white'));
    const f = left(0, 38, 9), g = left(38, 44, 9);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (!(r === 2 && c === 1)) s.decal(f, rrect(5 + c * 9, 17 + r * 12, 6, 7.4, 1.2), (r + c) % 4 === 2 ? INK : '#fff');
    s.part('lamp0', () => s.decal(f, rrect(14, 41, 6, 7.4, 1.2), s.M.lite.T)); s.recess(f, rrect(11, 0, 12, 12, 1.4), 1.6, 'main', INK, { shade: 'black' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const draw = () => s.decal(g, rrect(5 + c * 10.4, 8 + r * 11.6, 7.4, 7, 1.2), (r + c) % 2 ? s.M.C : INK); r + c === 1 ? s.part(`lamp${c + 1}`, draw) : draw(); }
    s.block(8, 10, 89, 12, 12, 5, 2, 'black'); s.block(46, 16, 53, 10, 10, 4, 2, 'black');
  } },
  home: { label: '主页', redraw: { door: homeDoor }, draw(s) {
    const t = s.stand(-7, -7, 72, 66, 19, { h: 5 }), f = left(3, 48, 9);
    s.rest(t, [top(3, 4, 9), rrect(0, 0, 52, 44, 2), HIGH, 'white', () => s.form(f, poly([[0, 0, 2], [0, 27, .8], [26, 49, .8], [52, 27, .8], [52, 0, 2]]), 44, 'white')]);
    s.recess(f, rrect(18, 0, 16, 23, 3), 2, 'white', INK, { shade: 'plain' }); s.part('door', () => homeDoor(s));
    s.form(left(0, 51, 9), poly([[-2, 23, 2.4], [-2, 29, 2], [29, 55, 4], [60, 29, 2], [60, 23, 2.4], [29, 48.4, 2.4]]), 50, 'main', { hatch: [] }); s.form(left(0, 21, 9), poly([[36, 49.1], [44.6, 41.9], [44.6, 64, 1], [36, 64, 1]]), 9, 'black');
  } },
  hospital: { label: '医院', draw(s) {
    const t = s.stand(-7, -7, 92, 60, 19, { h: 5 });
    s.rest(t, cube(s, [0, 6, 30, 34, 34], 4, 'white'), cube(s, [20, 4, 38, 42, 58], 5, 'main'), cube(s, [58.6, 6, 20, 34, 34], 4, 'white')); const f = left(20, 46, 9), g = left(0, 40, 9);
    s.recess(f, rrect(12, 0, 14, 16, 2), 2, 'main', INK, { shade: 'black' }); for (const u of [3, 11, 62, 70]) for (const v of [6, 20]) s.decal(g, rrect(u, v, 5.4, 8, 1.4), v === 6 ? INK : s.M.C);
    lit(s, 'cross', (m) => s.form(shift(f, 3.4), plus(20, 38, 11, 3.8), 3.4, m));
  } },
  landmark: { label: '银行', draw(s) {
    const t = s.stand(-7, -5, 92, 58, 13, { h: 5 }); box(s, t, [0, 2, 78, 42, 5], 3, 'black', { reach: LOW }); s.block(4, 6, 14, 70, 34, 4, 2, 'white');
    s.block(11, 10, 18, 56, 16, 30, 1, 'main', { hatch: [] }); s.decal(left(11, 26, 18), rrect(21, 0, 14, 20, 1.4), INK);
    [0, 1, 2, 3].forEach((i) => { s.disc(12.6 + i * 17.6, 34, 18, 4.9, 2.4, 'white'); s.disc(12.6 + i * 17.6, 34, 20.4, 3.9, 25, 'white'); s.disc(12.6 + i * 17.6, 34, 45.4, 4.9, 2.6, 'white'); });
    s.block(2, 4, 48, 74, 38, 5, 2, 'main'); const f = left(0, 42, 53); s.form(f, poly([[2, 0, .2], [39, 22, 2.4], [76, 0, .2]]), 38, 'main', { hatch: [] }); s.part('seal', () => s.decal(f, circle(39, 8.4, 4.6), '#fff'));
  } },
  'map-pin': { label: '定位', draw(s) {
    const t = s.stand(-7, -7, 78, 70, 19, { h: 5 }); box(s, t, [0, 0, 64, 56, 7], 6, 'white', { reach: LOW }); const q = top(0, 0, 16);
    s.decal(q, rrect(40, 34, 18, 16, 3), s.M.white.right[1]); s.decal(q, rrect(5, 5, 15, 13, 3), s.M.white.right[1]); s.raw(`<g fill="none" stroke="${s.M.C}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${s.trace(q, [[4, 31], [18, 42], [31, 42], [31, 52]], [[31, 42], [44, 26], [60, 26]])}</g>`);
    s.decal(q, circle(31, 27, 6.4), INK);
    s.part('pin', () => s.form(left(31, 32.5, 16), soften(curve([0, 0], [[-3, 7], [-21, 23], [-21, 41]], [[-21, 53], [-12, 62], [0, 62]], [[12, 62], [21, 53], [21, 41]], [[21, 23], [3, 7], [0, 0]]), 1.4), 11, 'main', { hatch: 'right', open: true, holes: [circle(0, 41, 9)] }));
  } },
  map: { label: '地图', draw(s) {
    const t = s.stand(-7, -7, 88, 70, 19, { h: 5 }), M = s.M, X = [0, 24.6, 49.2, 74], Z = [16.6, 11.4, 16.6, 11.4], D = 56, on = (x, y, lift = 0) => { const i = x < X[1] ? 0 : x < X[2] ? 1 : 2, k = (x - X[i]) / (X[i + 1] - X[i]); return project([x, y, Z[i] + (Z[i + 1] - Z[i]) * k + lift]); };
    const at = (...p) => p.map((q) => q.map((v) => v.toFixed(2)).join(' ')).join('L'), face = (d, fill) => s.raw(`<path d="M${d}Z" fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round"/>`);
    s.rest(t, [top(0, 0, 9), rrect(0, 0, 74, D, 3), LOW, 'white', () => [0, 1, 2].map((i) => {
      const [a, b] = [X[i] + .01, X[i + 1] - .01], white = i === 1, sheet = at(on(a, 0), on(b, 0), on(b, D), on(a, D)); [[a, 0], [b, 0], [b, D], [a, D]].forEach((p) => s.see(on(...p)));
      face(at(on(a, D, -2), on(b, D, -2), on(b, D), on(a, D)), white ? M.white.R : M.main.R); if (i === 2) face(at(on(b, 0, -2), on(b, D, -2), on(b, D), on(b, 0)), M.main.R);
      face(sheet, white ? '#fff' : i ? M.C : M.main.T); return `M${sheet}Z`;
    })]);
    const line = (c, w, dash, ...p) => s.raw(`<path d="M${at(...p.map((q) => on(...q)))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`);
    line(M.lite.T, 2.2, '', [5, 12], [24.5, 20]); line(M.white.right[1], 2.2, '', [24.7, 20], [36, 12], [49.1, 15]); line(M.lite.T, 2.2, '', [49.3, 15], [69, 8]);
    const dash = '3.6 4.4'; s.part('leg0', () => line('#fff', 2.8, dash, [16.6, 41], [23, 37])); s.part('leg1', () => line(M.C, 2.8, dash, [27.4, 36.4], [46.6, 36.4])); s.part('leg2', () => line('#fff', 2.8, dash, [51.4, 34.6], [58.4, 28]));
    const [u, v] = on(11, 44.5); s.raw(`<ellipse cx="${u.toFixed(2)}" cy="${v.toFixed(2)}" rx="5" ry="2.9" fill="#fff"/><ellipse cx="${u.toFixed(2)}" cy="${v.toFixed(2)}" rx="2.4" ry="1.4" fill="${INK}"/>`);
    const [gx, gy] = on(61, 25); s.raw(`<ellipse cx="${gx.toFixed(2)}" cy="${gy.toFixed(2)}" rx="3.6" ry="2.1" fill="${M.main.R}"/>`);
    s.part('goal', () => { const z = 13.9; s.disc(61, 25, z, 1.1, 14, 'white'); s.turn(top(61, 25, z + 11), profile([0, 0], [[4, 0], [7.2, 3.2], [7.2, 7.2]], [[7.2, 11.2], [4, 14.4], [0, 14.4]]), 'black'); });
  } },
  'traffic-light': { label: '红绿灯', draw(s) {
    const t = s.plinth(18, 26, 24), f = left(3, 32, 26);
    s.rest(t, [top(18, 26, 9), circle(0, 0, 10), LOW, 'plain', () => [...s.disc(18, 26, 9, 10, 4, 'black'), ...s.disc(18, 26, 13, 4, 20, 'black')]]);
    s.form(f, rrect(0, 0, 30, 76, 14.9), 12, 'main', { hatch: 'right' });
    [[13, 'white'], [38, 'lite'], [63, 'main']].forEach(([v, m], i) => { s.form(shift(f, .8), circle(15, v, 9.8), .8, 'black'); s.decal(shift(f, 1.5), circle(15, v, 7.4), [s.M.lite.L, s.M.C, s.M.main.R][i]); s.part(`lamp${i}`, () => s.form(shift(f, 1.6), circle(15, v, 7.4), 1.2, m)); s.form(shift(f, 4.6), soften(curve([4.6, v + 3], [[4.6, v + 16], [25.4, v + 16], [25.4, v + 3]], [[23.8, v + 3]], [[23.8, v + 13.6], [6.2, v + 13.6], [6.2, v + 3]], [[4.6, v + 3]]), .5), 4.6, 'black'); });
  } },
  search: { label: '搜索', draw(s) {
    const t = s.stand(-2, 6.5, 82, 31, 15.5, { h: 5 }), f = left(0, 26, 9), c = [28, 50];
    s.rest(t, [top(52, 15, 9), rrect(0, 0, 20, 13, 4), LOW, 'plain', () => s.block(52, 15, 9, 20, 13, 7, 4, 'black')]);
    s.part('glass', () => {
      s.form(f, poly(spin([[22, -5, 2], [53, -5.8, 5], [53, 5.8, 5], [22, 5, 2]], c, -45)), 8, 'black');
      s.form(f, circle(...c, 27), 8, 'main', { holes: [circle(...c, 19.5)], hatch: 'right' });
      s.acrylic(() => {}, shift(f, -2), circle(...c, 19.6), 3, { clear: .5, frost: .5 });
    });
  } },
  clock: { label: '时钟', draw(s) {
    const t = s.stand(-4, 6, 72, 31, 15.5, { h: 5 }), f = left(0, 26, 9), c = [32, 32];
    for (const u of [14, 42]) s.rest(t, [top(u, 17, 9), rrect(0, 0, 8, 8, 3), LOW, 'plain', () => s.block(u, 17, 9, 8, 8, 9, 3, 'black')]);
    s.form(f, circle(...c, 32), 9, 'main', { hatch: 'right' }); s.recess(f, circle(...c, 26), 2, 'main', s.M.white.L, { shade: 'white' }); const p = shift(f, -2);
    s.decal(p, [0, 90, 180, 270].map((a) => poly(spin([[-1.1, 18, .9], [1.1, 18, .9], [1.1, 22.4, .9], [-1.1, 22.4, .9]], c, a))), s.M.white.line);
    s.form(shift(f, -1.2), ribbon([[32, 32], [44, 25]], 3.6), .8, 'black'); s.part('minute', () => minute(s)); s.form(shift(f, .2), circle(...c, 3.2), .8, 'black');
  } },
  hourglass: { label: '沙漏', draw(s) {
    const t = s.plinth(0, 0, 30), glass = profile([17, 0], [[18, 1]], [[18, 15], [4, 18], [4, 25]], [[4, 32], [18, 35], [18, 49]], [[17, 50]]);
    s.rest(t, [top(0, 0, 9), circle(0, 0, 23), LOW, 'plain', () => s.disc(0, 0, 9, 23, 6, 'black')]); for (const [x, y] of [[-18, 4], [4, -18]]) s.disc(x, y, 15, 1.9, 50, 'black');
    s.acrylic(() => { s.part('heap', () => s.turn(top(0, 0, 17), profile([14, 0], [[13, 7], [5, 13], [0, 14]]), 'main', { hatch: true })); s.part('sand', () => s.turn(top(0, 0, 43), profile([3, 0], [[4, 5], [13, 8], [14.6, 15]]), 'main', { hatch: true })); }, () => s.turn(top(0, 0, 15), glass, 'acrylic'), { clear: .55, frost: .4 });
    for (const [x, y] of [[18, -4], [-4, 18]]) s.disc(x, y, 15, 1.9, 50, 'black'); s.disc(0, 0, 65, 23, 6, 'main');
  } },
  target: { label: '靶心', draw(s) {
    const t = s.stand(-4, 4, 72, 31, 15.5, { h: 5 }), f = left(0, 24, 9), c = [32, 33];
    for (const u of [13, 43]) s.rest(t, [top(u, 15, 9), rrect(0, 0, 8, 8, 3), LOW, 'plain', () => s.block(u, 15, 9, 8, 8, 10, 3, 'black')]);
    s.form(f, circle(...c, 32), 9, 'main', { hatch: 'right' }); s.decal(f, circle(...c, 24.6), '#fff'); s.decal(f, circle(...c, 16.6), s.M.C); s.decal(f, circle(...c, 8.6), '#fff');
    // The dart sits square in the middle: its shaft comes straight out of the board, with one pair of fins level and one upright.
    s.part('arrow', () => { const fins = poly([[-25, 0, .8], [-31, 8.6, 1.2], [-43, 8.6, 1.2], [-38, 0, .8], [-43, -8.6, 1.2], [-31, -8.6, 1.2]]); s.form(top(32, 24, 43), fins.map((g) => ({ ...g, p: g.p.map(([u, v]) => [v, -u]) })), 2, 'black'); s.form(right(33, 24, 42), fins, 2, 'black'); s.form(right(33.8, 24, 42), ribbon([[-30, 0], [1, 0]], 3.6), 3.6, 'black'); });
  } },
  trophy: { label: '奖杯', draw(s) {
    const t = s.stand(-29, -29, 58, 58, 19, { h: 5 }), cup = profile([3.6, 0], [[16, 4], [19, 18], [20, 42]]);
    s.rest(t, [top(-17, -17, 9), rrect(0, 0, 34, 34, 5), HIGH, 'plain', () => s.block(-17, -17, 9, 34, 34, 15, 5, 'black'), 'cup']);
    s.part('cup', () => {
      s.decal(left(-17, 17, 9), rrect(10, 5, 14, 5.4, 1.6), '#fff'); const handle = (d) => s.form(left(0, 2.4, 40), ribbon([[d * 15, 36], [d * 32, 36, 9], [d * 30, 12, 12], [d * 15, 10]], 5), 5, 'lite'); handle(-1);
      s.turn(top(0, 0, 24), profile([11, 0], [[11, 3]], [[5, 5], [3.6, 9], [3.6, 17]]), 'main'); s.turn(top(0, 0, 40), cup, 'main', { hatch: true }); handle(1);
      s.recess(top(0, 0, 82), circle(0, 0, 17), 3, 'main', s.M.main.R, { shade: 'main' }); wrap(s, [0, 0, 51], [40, cup], star(11), '#fff', { turn: -30 });
    });
  } },
  'graduation-cap': { label: '学士帽', draw(s) {
    const t = s.stand(-36, -36, 72, 72, 19, { h: 5 });
    s.rest(t, [top(0, 0, 9), circle(0, 0, 21), HIGH, 'white', () => s.turn(top(0, 0, 9), profile([21, 0], [[20, 10], [20, 16], [21, 24]]), 'black')]);
    s.part('cap', () => { s.block(-31, -31, 37, 62, 62, 5, 4, 'main'); const q = top(0, 0, 42); s.stroke(q, 'M0 0H31', '#fff', 2.2); s.stroke(right(31.4, 0, 0), 'M0 42V24', '#fff', 2.2); s.form(right(33, 0, 0), poly([[-2.4, 24, 1.4], [2.4, 24, 1.4], [4, 11, 1], [-4, 11, 1]]), 3, 'black'); s.disc(0, 0, 42, 4, 2.6, 'white'); });
  } },
  'first-aid': { label: '急救箱', redraw: { lid: aidLid }, draw(s) {
    const t = s.stand(-6, 4, 86, 42, 19, { h: 5 }), f = left(0, 38, 9);
    s.rest(t, [top(0, 12, 9), rrect(4, 0, 66, 26, 6), HIGH, 'white', () => s.form(f, poly([[0, 0, 12], [0, 30, 1.6], [74, 30, 1.6], [74, 0, 12]]), 26, 'main', { hatch: 'right' })]);
    s.recess(top(0, 12, 39), rrect(3, 2.4, 68, 21, 4), 3, 'main', INK, { shade: 'black' }); s.part('lid', () => aidLid(s));
    s.form(left(0, 40, 9), circle(37, 15.4, 11.6), 2, 'white'); s.decal(left(0, 40, 9), plus(37, 15.4, 7.2, 2.5, 1), s.M.C);
  } },
  image: { label: '图片', draw(s) {
    const t = s.stand(-6, 5.5, 86, 31, 15.5, { h: 5 });
    board(s, t, [0, 25, 74, 60, 8], 13, 'main', { draw: (f) => {
      const w = s.recess(f, rrect(5, 5, 64, 50, 8), 2.4, 'main', s.M.white.L, { shade: 'white' }), p = shift(f, -2.4);
      onFloor(s, w, p, rrect(5, 5, 64, 50, 8), () => { s.part('sun', () => s.decal(p, circle(50, 38, 6.6), INK)); s.decal(p, soften(curve([24.4, -4], [[52, 27]], [[81.7, -4]], [[24.4, -4]]), 4), s.M.lite.L); s.decal(p, soften(curve([-11.8, -4], [[24, 34]], [[59.8, -4]], [[-11.8, -4]]), 5), s.M.C); });
    } });
  } },
  video: { label: '视频', draw(s) {
    const t = s.stand(-6, 5.5, 90, 31, 15.5, { h: 5 }), f = left(0, 25, 9);
    board(s, t, [0, 25, 78, 56, 8], 13, 'main', { draw: (p) => { s.recess(p, rrect(4.6, 15, 68.8, 36.4, [6, 6, 8.6, 8.6]), 1.8, 'main', INK, { shade: 'black' }); s.decal(p, rrect(6, 7, 66, 2.8, 1.4), s.M.lite.T); s.decal(p, rrect(6, 7, 30, 2.8, 1.4), '#fff'); s.decal(p, circle(36, 8.4, 3.2), '#fff'); } });
    s.part('play', () => { const g = shift(f, 2.4); s.form(g, circle(39, 33.4, 12.4), 3.6, 'white'); s.decal(g, poly([[35.4, 27, 1.6], [35.4, 39.8, 1.6], [46.2, 33.4, 1.6]]), s.M.C); });
  } },
  compass: { label: '指南针', draw(s) {
    const t = s.plinth(0, 0, 39); s.rest(t, [top(0, 0, 9), circle(0, 0, 32), HIGH, 'white', () => s.disc(0, 0, 9, 32, 16, 'main', { hatch: true })]);
    s.recess(top(0, 0, 25), circle(0, 0, 27), 2.4, 'main', s.M.white.L, { shade: 'white' }); s.decal(top(0, 0, 22.6), [0, 90, 180, 270].map((a) => poly(spin([[-1, 19.4, .8], [1, 19.4, .8], [1, 24, .8], [-1, 24, .8]], [0, 0], a))), INK);
    s.part('pointer', () => pointer(s));
  } },
  heart: { label: '喜欢', draw(s) {
    const { f, face } = sign(s, soften(heart(1.34), 2.4), { r: 31, d: 15, foot: 20, name: 'heart' }), c = soften(heart(.74), 1.4);
    s.part('heart', () => raise(s, face, f, move(c, 1, 2), 'white', 'main', 2.4));
  } },
  toolbox: { label: '工具箱', draw(s) {
    const t = s.stand(-7, -7, 90, 62, 19, { h: 5 }), f = left(0, 46, 9);
    box(s, t, [0, 0, 76, 46, 26], 9, 'main'); s.recess(top(0, 0, 35), rrect(4, 4, 68, 38, 3), 3, 'main', INK, { shade: 'black' });
    s.form(shift(f, 1.8), rrect(14, 13, 8, 10, 2), 1.8, 'white'); s.form(shift(f, 1.8), rrect(54, 13, 8, 10, 2), 1.8, 'white');
    s.part('tray', () => {
      s.block(6, 6, 33, 64, 34, 12, 3, 'white'); s.recess(top(0, 0, 45), rrect(9.4, 9.4, 57, 11, 2), 2, 'white', s.M.C, { shade: 'main' }); s.recess(top(0, 0, 45), rrect(9.4, 25.6, 57, 11, 2), 2, 'white', s.M.C, { shade: 'main' });
      s.form(left(0, 25.4, 45), soften(curve([12, 0], [[12, 20]], [[64, 20]], [[64, 0]], [[58.6, 0]], [[58.6, 14.6]], [[17.4, 14.6]], [[17.4, 0]], [[12, 0]]), 3), 5, 'black');
    });
  } },
  ...NATURE,
  ...FOOD,
  ...HOME,
  ...DEVICE,
  ...TRAVEL,
  ...TOOLS,
  ...PLAY,
  ...WORK, ...MORE, ...FORM, ...BLOCK
};

/** Parts whose walls change as they turn, so motion has them drawn anew: icon, part, draw(s, angle). */
export const REDRAW = { settings: { gear }, 'graphics-card': { fans }, globe: { meridians }, gauge: { needle }, vault: { dial }, watch: { activity }, thermostat: { ring: dialRing }, clock: { minute }, compass: { pointer },
  ...Object.fromEntries(Object.entries(ICONS).filter(([, icon]) => icon.redraw).map(([name, icon]) => [name, icon.redraw])) };
