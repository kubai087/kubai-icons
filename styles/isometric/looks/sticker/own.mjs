// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
import { bez, poly, rrect, circle, cloud, curve, shift, move, soften } from '../../geometry.mjs';
import { top, left, right, keyhole, slice, tick, arrow } from '../../parts.mjs';
import { n2, bump, by, up, out, blink } from '../../hover.mjs';

// A turned outline from [radius, height] cubics, as points.
const outline = (start, ...segs) => { let p = start; return [start, ...segs.flatMap((c) => { const q = [p, ...c]; p = c[2]; return Array.from({ length: 48 }, (_, i) => bez({ p: q }, (i + 1) / 48)); })]; };
const ball = (r, h = r * 2) => outline([0, 0], [[r * .55, 0], [r, h * .225], [r, h * .5]], [[r, h * .775], [r * .55, h], [0, h]]);
const teeth = (r, n, turn = 0, deep = .24) => poly(Array.from({ length: n }, (_, i) => [[-.3, 1 - deep, 2], [-.2, 1, 3.4], [.2, 1, 3.4], [.3, 1 - deep, 2]].map(([a, q, k]) => { const t = (i + a) * 2 * Math.PI / n + Math.PI / 4 + turn * Math.PI / 180; return [q * r * Math.cos(t), q * r * Math.sin(t), k]; })).flat());
const pill = (u, v, w, h = 4) => rrect(u, v, w, h, h / 2);

export const ICONS = {
  package: { label: '包裹', draw(s) {
    const f = left(0, 46, 0), t = top(0, 0, 44); s.part(() => { s.form(f, poly([[0, 0], [0, 44], [46, 44], [46, 0]]), 46); s.ink(t, rrect(17, -.6, 12, 46.6)); s.ink(f, poly([[17, 44], [29, 44], [29, 28], [25, 31], [21, 28], [17, 31]])); }, { name: 'box' });
  } },
  // One piece, whose knob and socket show against the ground.
  puzzle: { label: '拼图', draw(s) {
    const knob = (x, y, d) => (i) => { const a = (i / 15 * 1.56 - .78) * Math.PI; return [x + d * (6.4 + 8.4 * Math.cos(a)), y + 8.4 * Math.sin(a)]; }, turned = (f) => (i) => { const [u, v] = f(i); return [v, u]; };
    const run = (f, back) => Array.from({ length: 16 }, (_, i) => f(back ? 15 - i : i));
    s.part(() => s.form(top(0, 0, 18), poly([[0, 0, 5], [46, 0, 5], ...run(knob(46, 23, 1)), [46, 46, 5], ...run(turned(knob(46, 23, -1)), true), [0, 46, 5]]), 18), { name: 'piece' });
  } },
  sparkles: { label: '智能生成', draw(s) {
    const spark = (r, k = .38) => poly(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, d = i % 2 ? r * k : r; return [d * Math.cos(a), d * Math.sin(a), i % 2 ? r * .16 : r * .08]; }));
    const f = left(0, 40, 0); s.part(() => s.form(f, rrect(0, 0, 62, 62, 13), 40, { edges: 1 }));
    s.sign(f, move(spark(25), 27, 28), 4, 'star'); s.sign(f, move(spark(9), 50, 49), 3, 'spark');
  } },
  'cloud-upload': { label: '上传', draw(s) {
    const f = left(0, 22, 0); s.part(() => s.form(f, cloud([[14, 14, 14], [35, 28, 20], [58, 14, 14]]), 22)); s.sign(f, move(arrow(13.5), 33, 20.2), 3, 'arrow');
  } },
  lock: { label: '锁', draw(s) {
    const f = left(0, 26, 0); s.part(() => s.form(f, rrect(0, 0, 54, 42, 9), 26));
    // The bow reaches down into the body, and shows only above the two holes it stands in.
    const over = (x0, x1, z) => { const P = (x, y, h) => s.put([x, y, h]).map((v) => v.toFixed(2)).join(' '); return `M${P(x0, 16, z)}L${P(x1, 16, z)}L${P(x1, 10, z)}L${P(x1, 10, 99)}L${P(x0, 10, 99)}L${P(x0, 16, 99)}Z`; };
    const within = s.clip([[6, 14, 42], [40, 48, 42], [6, 48, 56]].map((a) => over(...a)).join(''));
    s.part(() => s.form(left(27, 16, 42), poly([[-20, -6], [-20, 38, 20], [20, 38, 20], [20, -6], [14, -6], [14, 32, 14], [-14, 32, 14], [-14, -6]]), 5, { edges: 1, bends: 0 }), { seam: 1, name: 'shackle', within });
    s.sign(f, circle(27, 21, 12), 2.4); s.ink(shift(f, 2.4), keyhole(28.2, 24.6, 3.6, 1.7, 9));
  } },
  'message-square': { label: '留言', draw(s) {
    const f = left(0, 20, 0); s.part(() => s.form(f, poly([[0, 10, 12], [0, 54, 12], [66, 54, 12], [66, 10, 12], [28, 10, 2], [14, -4, 2], [13, 10, 2]]), 20));
    [17, 33, 49].forEach((u, i) => s.sign(f, circle(u, 32, 5.2), 2.4, `dot${i}`));
  } },
  database: { label: '数据库', draw(s) {
    for (const i of [0, 1, 2]) { s.part(() => s.disc(0, 0, i * 17, 28, 17), { seam: i ? 1.1 : 0, name: i ? `disc${i}` : undefined }); for (const a of [18]) { const t = a * Math.PI / 180, c = Math.cos(t), n = Math.sin(t); s.white({ side: 'right', o: [28 * c, 28 * n, i * 17 + 8], u: [n, -c, 0], v: [0, 0, 1], n: [c, n, 0] }, circle(0, 0, 3)); } }
  } },
  settings: { label: '设置', turns: 'gear', draw(s, angle) {
    s.part(() => s.disc(0, 0, 10, 35, 12));
    s.part(() => s.form(top(0, 0, 18), teeth(29, 8, angle), 8, { bends: 0, fill: '#fff', sides: 'var(--pz-ink)', holes: [circle(0, 0, 10)] }), { seam: 1, name: 'gear' });
  } },
  shield: { label: '防护', draw(s) {
    const f = left(0, 16, 0);
    const edge = soften(curve([30, 0], [[46, 8], [60, 20], [60, 42]], [[60, 62]], [[48, 62], [38, 66], [30, 72]], [[22, 66], [12, 62], [0, 62]], [[0, 42]], [[0, 20], [14, 8], [30, 0]]), 2.4);
    s.part(() => { s.form(f, edge, 16, { bends: 1 }); }); s.sign(f, move(tick(16, 7.4), 30, 38), 2.6, 'tick');
  } },
  mail: { label: '邮件', draw(s) {
    const f = left(0, 16, 0), within = rrect(0, 0, 70, 48, 5); s.part(() => { s.form(f, within, 16); s.line(f, [[1, 47], [35, 20], [69, 47]]); });
    s.sign(f, circle(35, 22, 6), 2, 'seal');
  } },
  folder: { label: '文件夹', draw(s) {
    s.part(() => s.form(left(0, 7, 0), poly([[0, 0, 4], [0, 56, 5], [24, 56, 5], [31, 48, 4], [64, 48, 5], [64, 0, 4]]), 7, { bends: 0 }));
    s.part(() => { const p = left(8, 14, 3); s.form(p, rrect(0, 0, 50, 46, 3), 3, { fill: '#fff' }); }, { seam: 1, name: 'paper' });
    s.part(() => s.form(left(0, 27, 0), rrect(0, 0, 64, 36, 5), 9, { bends: 0 }), { seam: 1 });
  } },
  'chart-pie': { label: '饼图', draw(s) {
    const h = 20, d = 8; s.part(() => s.form(top(0, 0, h), slice(0, 0, 36, 90, 360), h)); s.part(() => s.form(top(d, d, h), slice(0, 0, 36, 0, 90), h, { bends: 0 }), { seam: 1, name: 'piece' });
  } },
  bell: { label: '通知', draw(s) {
    s.part(() => s.turn([0, 0, -32], ball(9, 18)), { name: 'clapper' });
    s.part(() => s.form(top(0, 0, 4), circle(0, 0, 29.4), 7), { seam: 1, name: 'bell' }); s.part(() => s.turn([0, 0, 0], outline([26, 4], [[22, 9], [20.6, 15], [20, 23]], [[19, 43], [13, 54], [0, 54]])), { seam: 1, name: 'bell' });
    s.part(() => s.turn([0, 0, 50], ball(5.4)), { seam: 1, name: 'bell' });
  } },
  camera: { label: '相机', draw(s) {
    const f = left(0, 26, 0), g = shift(f, 11); s.part(() => s.form(f, poly([[0, 0, 7], [0, 46, 7], [18, 46, 2], [24, 54, 3], [46, 54, 3], [52, 46, 2], [70, 46, 7], [70, 0, 7]]), 26, { bends: 1 }));
    s.part(() => { s.form(g, circle(36, 27, 18), 11); s.ink(g, circle(36, 27, 11.6)); s.white(g, circle(32.6, 30.6, 3)); }, { seam: 1, name: 'lens' });
  } },
};
/** The motions of those that move in a way of their own. */
export const HOVER = {
  puzzle: { hold: [0], draw: ([h]) => ({ piece: up(3.6 * h) }) },
  sparkles: { play: 620, draw: (_, t) => ({ star: up(3 * bump(t, 0, 420)), spark: up(4 * bump(t, 140, 480)) }) },
  package: { hold: [0], draw: ([h]) => ({ box: up(3.6 * h) }) },
  'cloud-upload': { play: 620, draw: (_, t) => ({ arrow: up(5 * bump(t, 0, 620)) }) },
  'message-square': { play: 700, draw: (_, t) => Object.fromEntries([0, 1, 2].map((i) => [`dot${i}`, up(4 * bump(t, i * 110, 420))])) },
  database: { hold: [0, 60], draw: ([a, b]) => ({ disc2: up(5 * a), disc1: up(2.4 * b) }) },
  shield: blink('tick'),
  mail: { play: 560, draw: (_, t) => ({ seal: out(-1.6 * bump(t, 0, 560)) }) },
  folder: { hold: [0], draw: ([h]) => ({ paper: up(5 * h) }) },
  'chart-pie': { hold: [0], draw: ([h]) => ({ piece: by(0, 4 * h) }) },
  bell: { play: 800, draw: (_, t) => { const a = t >= 800 ? 0 : Math.sin(t / 800 * Math.PI * 4) * (1 - t / 800); return { bell: { transform: `rotate(${n2(5 * a)} 64 18)` }, clapper: by(-5 * a, 0) }; } },
  camera: { hold: [0], draw: ([h]) => ({ lens: out(4 * h) }) }
};
