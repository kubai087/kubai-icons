// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Icons of square build: data, interfaces, abstract blocks and boxy things. Each entry has a label, a hover motion and draw(s).
// The origin is the middle of the stand, whose top lies at z = 9. Farther bodies are drawn first.
import { shift, poly, rrect, circle } from './geometry.mjs';
import { top, left, INK, LOW, HIGH, OUT, UP, slab, sit, brick, front, aside, board, ribbon, hoop, strut, scribe, wires, desk, star, arrow, inside, rooted } from './parts.mjs';
import { box, bar, row } from './set-more.mjs';
import { by, up, out, along, lift, float, hop, blink, stamp, tap, again } from './hover.mjs';

const BARS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export const digits = (text, u, v, w, h, k, gap = k) => [...text].flatMap((c, i) => { const x = u + i * (w + gap), m = h / 2, q = k * .24, e = .3, at = { a: [q, h - k, w - 2 * q, k], d: [q, 0, w - 2 * q, k], g: [k + e, m - k / 2, w - 2 * k - 2 * e, k], f: [0, m + e, k, m - k - 2 * e], b: [w - k, m + e, k, m - k - 2 * e], e: [0, k + e, k, m - k - 2 * e], c: [w - k, k + e, k, m - k - 2 * e] }; return [...BARS[c]].map((n) => { const [a, b, d, l] = at[n]; return rrect(x + a, v + b, d, l, k * .22); }); });

export const FORM = {
  // ---- data and computing
  'ai-chip': { label: 'AI 芯片', hover: again(blink('mark'), 500), draw(s) {
    const t = slab(s, 86, 86, 20); sit(s, t, [[0, 0, [66, 66]], () => [brick(s, [0, 0, 9], [66, 66, 5], 6, 'black')]]); const pins = (f) => row(5, 9.6, (u) => f(-19.2 + u));
    const ends = row(5, 9.6, (u) => u - 21.4); s.decal(top(0, 0, 17), ends.flatMap((v) => [rrect(v, -30, 4.4, 8, .8), rrect(-30, v, 8, 4.4, .8)]), '#fff'); brick(s, [0, 0, 14], [48, 48, 13], 7, 'main'); pins((v) => brick(s, [26.5, v, 14], [7, 4.4, 3], 1, 'white')); pins((v) => brick(s, [v, 26.5, 14], [4.4, 7, 3], 1, 'white'));
    s.recess(top(0, 0, 27), rrect(-17, -17, 34, 34, 4), 1.4, 'main', s.M.main.R, { shade: 'main' }); const q = desk(0, 0, 25.6); s.part('mark', () => s.decal(q, [star(13, .32, 4, 1), star(5, .32, 4, .6).map((g) => ({ ...g, p: g.p.map(([u, v]) => [u + 11.4, v + 9]) }))], '#fff'));
  } },
  'neural-network': { label: '神经网络', hover: again(blink('in', 'mid', 'out'), 400), draw(s) {
    const t = slab(s, 100, 84, 20), L = [[-34, [-22, 0, 22]], [0, [-12, 12]], [34, [0]]], M = ['white', 'main', 'black'], H = [11, 18, 11]; wires(s, s.M.C, 1.8, ...[0, 1].flatMap((i) => L[i][1].flatMap((a) => L[i + 1][1].map((b) => [[L[i][0], a], [L[i + 1][0], b]]))));
    sit(s, t, ...L.flatMap(([x, ys], i) => ys.map((y) => [[x, y, [13, 13]], () => brick(s, [x, y, 9], [13, 13, H[i]], 3, M[i], { hatch: [] }), undefined, LOW]))); L.forEach(([x, ys], i) => s.part(['in', 'mid', 'out'][i], () => s.decal(top(x, 0, 9 + H[i]), ys.map((y) => rrect(-3, y - 3, 6, 6, 1.6)), i ? '#fff' : s.M.C)));
  } },
  'model-3d': { label: '3D 模型', hover: lift('core'), draw(s) {
    const t = slab(s, 82, 82, 20), a = 27, z = 11, h = 54, P = (i, j, k) => [i * a, j * a, z + k * h], line = (p, q, c = s.M.C) => strut(s, [p, q], c, 2.6); line(P(-1, -1, 0), P(-1, -1, 1), s.M.lite.L); line(P(-1, -1, 0), P(1, -1, 0), s.M.lite.L); line(P(-1, -1, 0), P(-1, 1, 0), s.M.lite.L);
    sit(s, t, [[0, 0, [28, 28]], () => [brick(s, [0, 0, 9], [20, 20, 9], 2, 'black')], undefined, LOW]); s.part('core', () => box(s, [0, 0, 18], [30, 30, 26], 'main', { k: 3, t: (f) => s.decal(f, rrect(8, 8, 14, 14, 2), '#fff') }));
    for (const [p, q] of [[[-1, -1, 1], [1, -1, 1]], [[-1, -1, 1], [-1, 1, 1]], [[1, -1, 0], [1, -1, 1]], [[-1, 1, 0], [-1, 1, 1]], [[1, -1, 0], [1, 1, 0]], [[-1, 1, 0], [1, 1, 0]], [[1, -1, 1], [1, 1, 1]], [[-1, 1, 1], [1, 1, 1]], [[1, 1, 0], [1, 1, 1]]]) line(P(...p), P(...q)); for (const p of [[-1, -1, 1], [1, -1, 0], [-1, 1, 0], [1, -1, 1], [-1, 1, 1], [1, 1, 0], [1, 1, 1]]) brick(s, [p[0] * a, p[1] * a, z + p[2] * h - 3], [6, 6, 6], 1.4, 'black');
  } },
  prompt: { label: '提示词', hover: again(blink('caret'), 400), draw(s) {
    const t = slab(s, 100, 38); board(s, t, [-43, 8, 86, 50, 8], 9, 'main', { draw: (f) => {
      s.recess(f, rrect(5, 17, 76, 28, 5), 1.6, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, -1.6); s.decal(g, [bar(12, 35.4, 40, 3.2, 1.6), bar(12, 27.4, 24, 3.2, 1.6)], s.M.lite.L); s.part('caret', () => s.decal(g, bar(40, 25, 2.6, 8.6, 1.3), INK));
      s.decal(f, [rrect(7, 6, 15, 6, 3), rrect(25, 6, 15, 6, 3)], s.M.main.R); s.form(shift(f, 2.2), rrect(63, 3.4, 15, 11, 3.4), 2.2, 'black'); s.decal(shift(f, 2.2), arrow(4, 0).map((g2) => ({ ...g2, p: g2.p.map(([u, v]) => [u + 70.5, v + 8.9]) })), '#fff');
    } });
  } },
  tokens: { label: '词元', hover: hop('a', 'b', 'c'), draw(s) {
    const t = slab(s, 98, 68, 18); let i = 0; const put = (x, y, w, m, name) => [[x, y, [w, 20]], () => { const all = box(s, [x, y, 9], [w, 20, 10], m, { k: 4.4, t: (f) => s.decal(f, bar(5, 8.6, w - 10, 2.8, 1.4), m === 'white' ? s.M.C : m === 'lite' ? s.M.main.R : '#fff') }); return all; }, name, LOW];
    sit(s, t, put(-27, -13, 24, 'main', 'a'), put(3, -13, 30, 'white'), put(30, -13, 18, 'black', 'b'), put(-31, 13, 16, 'lite'), put(-3, 13, 34, 'main', 'c'), put(29, 13, 22, 'white'));
  } },
  heatmap: { label: '热力图', hover: { hold: [0, 70], draw: ([a, b]) => ({ peak: up(4 * a), near: up(2.6 * b) }) }, draw(s) {
    const t = slab(s, 86, 86, 18), H = [[30, 22, 13, 7], [23, 16, 9, 5], [13, 9, 6, 4], [7, 5, 4, 3]], tone = (h) => h > 28 ? 'black' : h > 14 ? 'main' : h > 6 ? 'lite' : 'white'; sit(s, t, [[0, 0, [68, 68]], () => H.flatMap((r, j) => r.map((h, i) => { const go = () => brick(s, [-25.5 + i * 17, -25.5 + j * 17, 9], [15, 15, h], 2, tone(h), { hatch: [] }); const all = h === 30 ? s.part('peak', go) : h === 22 ? s.part('near', go) : go(); return all && []; })).concat(s.path(top(0, 0, 9), [rrect(-33, -33, 66, 66, 3)]))]);
  } },
  treemap: { label: '矩形树图', hover: lift('big', 'mid'), draw(s) {
    const t = slab(s, 94, 82, 18), tile = ([x, y, w, d], h, m, name, mark) => [[x + w / 2, y + d / 2, [w, d]], () => box(s, [x + w / 2, y + d / 2, 9], [w, d, h], m, { k: 3, t: (f) => mark && s.decal(f, [bar(6, 6, mark, 3, 1.5), bar(6, 12, mark * .6, 3, 1.5)], m === 'white' ? s.M.C : '#fff') }), name, LOW];
    flock(s, t, [78, 66], [tile([-39, -33, 42, 38], 13, 'main', 'big', 20), tile([6, -33, 33, 22], 8, 'white', undefined, 14), tile([-39, 8, 24, 25], 8, 'lite'), tile([-12, 8, 15, 25], 8, 'white'), tile([6, -8, 15, 41], 8, 'black'), tile([24, -8, 15, 24], 11, 'main', 'mid'), tile([24, 19, 15, 14], 8, 'lite')]);
  } },
  'load-balancer': { label: '负载均衡', hover: again(blink('l0', 'l1', 'l2'), 400), draw(s) {
    const t = slab(s, 102, 88, 20); wires(s, s.M.C, 3, [[-26, 0], [2, 0]], [[2, 0], [2, -27], [30, -27]], [[2, 0], [30, 0]], [[2, 0], [2, 27], [30, 27]]);
    sit(s, t, [[-28, 0, [26, 34]], () => box(s, [-28, 0, 9], [26, 34, 24], 'main', { k: 5, t: (f) => s.decal(f, rrect(7, 11, 12, 12, 3), '#fff') })], ...[-27, 0, 27].map((y, i) => [[30, y, [20, 18]], () => box(s, [30, y, 9], [20, 18, 15], i === 1 ? 'black' : 'white', { k: 3.4 }), undefined, LOW])); [-27, 0, 27].forEach((y, i) => s.part(`l${i}`, () => s.decal(top(30, y, 24), rrect(-3, -3, 6, 6, 1.6), i === 1 ? '#fff' : s.M.C)));
  } },
  'message-queue': { label: '消息队列', hover: { hold: [0], draw: ([h]) => ({ items: along(5 * h) }) }, draw(s) {
    const t = slab(s, 110, 50, 18); sit(s, t, [[0, 0, [94, 30]], () => [brick(s, [0, 0, 9], [94, 30, 8], 5, 'black')]]); const f = top(0, 0, 17); s.recess(f, rrect(-42, -10, 84, 20, 3), 3, 'black', s.M.lite.T, { shade: 'plain' });
    s.part('items', () => [-29, -8, 13].forEach((x, i) => box(s, [x, 0, 14], [16, 15, 15], ['white', 'lite', 'main'][i], { k: 3, l: (g) => s.decal(g, [bar(4, 9, 8, 2, 1), bar(4, 5, 5, 2, 1)], i < 2 ? s.M.C : '#fff') }))); aside(s, [39, 15, 17], rrect(0, 0, 30, 25, 4), 7, 'main', { open: true, hatch: [], holes: [rrect(4, 0, 22, 20, 2)] });
  } },
  sandbox: { label: '沙箱', hover: lift('cube'), draw(s) {
    const t = slab(s, 84, 84, 20), a = 64; sit(s, t, [[0, 0, [a, a]], () => [brick(s, [0, 0, 9], [a, a, 20], 5, 'white')]]); const h = s.recess(top(0, 0, 29), rrect(-27, -27, 54, 54, 2), 10, 'white', s.M.lite.T, { shade: 'white' });
    const c = ([x, y], w, k, m) => box(s, [x, y, 19], [w, w, k], m, { k: 2.4 }); c([-12, -12], 18, 24, 'main'); c([10, -13], 14, 14, 'black'); c([-13, 10], 14, 10, 'lite'); s.part('cube', () => box(s, [7, 7, 19], [18, 18, 18], 'main', { k: 2.4, t: (f) => s.decal(f, rrect(5, 5, 8, 8, 1.6), '#fff') }));
  } },
  cluster: { label: '集群', hover: again(blink('r0', 'r1', 'r2'), 400), draw(s) {
    const t = slab(s, 100, 76, 18), X = [-29, 0, 29], Y = [-15, 15]; sit(s, t, ...Y.flatMap((y, j) => X.map((x, i) => [[x, y, [22, 22]], () => box(s, [x, y, 9], [22, 22, j ? 20 : 34], [['main', 'white', 'main'], ['white', 'black', 'lite']][j][i], { k: 4 }), undefined, LOW])));
    X.forEach((x, i) => s.part(`r${i}`, () => s.decal(left(x, 26, 9), [bar(-7, 12.4, 14, 2.4, 1.2), bar(-7, 7.4, 8, 2.4, 1.2)], i === 1 ? '#fff' : s.M.C)));
  } },
  module: { label: '插件模块', hover: { hold: [0], draw: ([h]) => ({ card: up(4.4 * h) }) }, draw(s) {
    const t = slab(s, 88, 50, 20); sit(s, t, [[0, 0, [72, 32]], () => [brick(s, [0, 0, 9], [72, 32, 13], 7, 'black')]]); s.recess(top(0, 0, 22), rrect(-29, -7, 58, 14, 2), 3, 'black', INK, { shade: 'plain' });
    s.slide('card', UP, 6, (more) => { const all = front(s, [-26, 4.4, 20 - more], rrect(0, 0, 52, 46 + more, [0, 0, 6, 6]), 8.4, 'main'), f = left(-26, 4.4, 20); s.recess(f, rrect(7, 18, 38, 20, 3), 1.4, 'main', s.M.white.L, { shade: 'white' }); s.decal(shift(f, -1.4), [bar(12, 30, 22, 3, 1.5), bar(12, 24, 14, 3, 1.5)], s.M.C); s.decal(f, row(5, 8, (u) => bar(8.4 + u, 5, 4, 8, 1)), '#fff'); return all; });
  } },
  'ar-view': { label: 'AR 视图', hover: { hold: [0], draw: ([h]) => ({ c0: by(0, -2.6 * h), c1: by(2.9 * h, 0), c2: by(0, 2.6 * h), c3: by(-2.9 * h, 0) }) }, draw(s) {
    const t = slab(s, 90, 90, 20), a = 34, c = (i, [x, y]) => s.part(`c${i}`, () => s.form(top(x * a, y * a, 13), ribbon([[-x * 17, 0], [0, 0, 5], [0, -y * 17]], 5), 4, 'black')); c(0, [-1, -1]); c(1, [1, -1]); c(3, [-1, 1]);
    sit(s, t, [[0, 0, [34, 34]], () => box(s, [0, 0, 9], [34, 34, 32], 'main', { k: 5, t: (f) => s.decal(f, rrect(9, 9, 16, 16, 3), '#fff'), l: (f) => s.decal(f, [bar(7, 20, 16, 3, 1.5), bar(7, 13, 10, 3, 1.5)], '#fff') })]); c(2, [1, 1]);
  } },
  nas: { label: '网络存储', hover: { hold: [0], draw: ([h]) => ({ bay: out(4.4 * h) }) }, draw(s) {
    const f = cabinet0(s, [64, 42, 48], 7); s.recess(f, rrect(6, 7, 52, 35, 3), 2, 'main', INK, { shade: 'black' }); const g = shift(f, 1), bay = (i, more = 0) => { const c = rrect(8.6 + i * 12, 9.6, 10, 28, 1.6), m = i === 1 ? 'lite' : 'white'; const all = s.form(g, c, 2.4 + more, m); s.decal(g, bar(11.4 + i * 12, 27, 4.4, 7, 1), s.M.main.R); s.decal(g, circle(13.6 + i * 12, 14, 1.3), s.M.C); return all; };
    for (const i of [0, 2, 3]) bay(i); s.slide('bay', OUT, 5, (more) => bay(1, more));
  } },
  'data-partition': { label: '数据分区', hover: { hold: [0], draw: ([h]) => ({ a: along(-3.4 * h), c: along(3.4 * h) }) }, draw(s) {
    const t = slab(s, 96, 66, 20); sit(s, t, [[-26, 0, [22, 46]], () => box(s, [-26, 0, 9], [22, 46, 42], 'black', { k: 3.4, l: (f) => s.decal(f, [bar(5, 30, 12, 3, 1.5), bar(5, 23, 8, 3, 1.5)], '#fff') }), 'a', LOW], [[0, 0, [22, 46]], () => box(s, [0, 0, 9], [22, 46, 42], 'white', { k: 3.4, l: (f) => s.decal(f, [bar(5, 30, 12, 3, 1.5), bar(5, 23, 8, 3, 1.5)], s.M.C) }), undefined, LOW], [[26, 0, [22, 46]], () => box(s, [26, 0, 9], [22, 46, 42], 'main', { k: 3.4, l: (f) => s.decal(f, [bar(5, 30, 12, 3, 1.5), bar(5, 23, 8, 3, 1.5)], '#fff') }), 'c', LOW]);
  } },
  timeline: { label: '时间线', hover: stamp('now'), draw(s) {
    const t = slab(s, 104, 38); board(s, t, [-45, 8, 90, 56, 8], 9, 'white', { draw: (f) => {
      s.decal(f, bar(7, 26.6, 76, 2.8, 1.4), s.M.lite.L); s.decal(f, [[15, 29, 7], [66, 29, 7], [41, 20, 7]].map(([u, v, l]) => bar(u, v, 1.4, l, .5)), s.M.C); const card = (u, v, m) => { s.form(shift(f, 2), rrect(u, v, 22, 13, 2.6), 2, m); s.decal(shift(f, 2), [bar(u + 4, v + 7.4, 13, 2, 1), bar(u + 4, v + 3.6, 8, 2, 1)], m === 'lite' ? s.M.main.R : '#fff'); };
      card(6, 37, 'lite'); card(58, 37, 'black'); s.part('now', () => { card(32, 6, 'main'); }); for (const [u, m] of [[13, 'main'], [39, 'black'], [64, 'main']]) s.form(shift(f, 2.4), rrect(u, 25, 6, 6, 1.6), 2.4, m);
    } });
  } },
  // ---- interfaces
  layout: { label: '布局', hover: stamp('hero'), draw(s) {
    const t = slab(s, 100, 38); board(s, t, [-43, 8, 86, 60, 8], 9, 'white', { draw: (f) => { const g = shift(f, 2), b = (c, m) => s.form(g, c, 2, m, { hatch: [] }); b(rrect(8, 46, 73, 8, 2.4), 'black'); b(rrect(8, 6, 17, 37, 2.4), 'lite'); s.part('hero', () => b(rrect(28, 22, 53, 21, 2.4), 'main')); b(rrect(28, 6, 25, 13, 2.4), 'lite'); b(rrect(56, 6, 25, 13, 2.4), 'lite'); } });
  } },
  carousel: { label: '轮播图', hover: { hold: [0], draw: ([h]) => ({ near: out(4 * h) }) }, draw(s) {
    const t = slab(s, 112, 50, 20); sit(s, t, [[-32, -6, [34, 6]], () => front(s, [-49, -4, 9], rrect(0, 0, 34, 40, 5), 6, 'lite')], [[32, -6, [34, 6]], () => front(s, [15, -4, 9], rrect(0, 0, 34, 40, 5), 6, 'black')], [[0, 11, [46, 7]], () => { let all; s.part('near', () => { all = front(s, [-23, 15, 9], rrect(0, 0, 46, 52, 6), 7, 'main'); const f = left(-23, 15, 9); s.decal(f, rrect(6, 21, 34, 25, 3), '#fff'); s.decal(f, [bar(6, 12, 24, 3, 1.5), bar(6, 6, 15, 3, 1.5)], '#fff'); }); return all; }]);
  } },
  modal: { label: '弹窗', hover: { hold: [0], draw: ([h]) => ({ pop: out(3.4 * h) }) }, draw(s) {
    const t = slab(s, 102, 40); board(s, t, [-44, 8, 88, 60, 7], 7, 'white', { draw: (f) => {
      s.decal(f, [10, 16, 22].map((u) => circle(u, 53, 1.9)), s.M.C); s.decal(f, rrect(6, 6, 76, 41, 3.4), s.M.lite.T); const c = rrect(23, 12, 46, 31, 4); s.cast(s.path(f, [rrect(0, 0, 88, 60, 7)]), f, c, [4, -4], 'white'); s.part('pop', () => { const g = shift(f, 5); s.form(g, c, 4, 'main'); s.decal(g, [bar(29, 34, 22, 3, 1.5), bar(29, 27, 32, 2.4, 1.2)], '#fff'); s.decal(g, rrect(46, 16, 17, 7, 2), INK); s.decal(g, rrect(29, 16, 14, 7, 2), s.M.main.R); });
    } });
  } },
  form: { label: '表单', hover: tap('button', 1.1, -.6, 420), draw(s) {
    const t = slab(s, 76, 40); board(s, t, [-30, 8, 60, 76, 8], 9, 'main', { draw: (f) => { for (const v of [52, 31]) { s.decal(f, bar(8, v + 13.4, 16, 2.4, 1.2), '#fff'); s.recess(f, rrect(8, v, 44, 10.4, 3), 1.4, 'main', s.M.white.L, { shade: 'white' }); } s.decal(shift(f, -1.4), [bar(14, 56, 22, 2.4, 1.2), bar(14, 35, 13, 2.4, 1.2)], s.M.C); s.part('button', () => { s.form(shift(f, 2.4), rrect(9, 8, 42, 12, 3.4), 2.4, 'black'); s.decal(shift(f, 2.4), bar(23, 12.8, 14, 2.4, 1.2), '#fff'); }); } });
  } },
  dropdown: { label: '下拉菜单', hover: blink('pick'), draw(s) {
    const t = slab(s, 78, 42); board(s, t, [-31, 8, 62, 76, 6], 6, 'white', { draw: (f) => { s.part('pick', () => s.decal(f, rrect(5, 33.4, 52, 11, 2.6), s.M.lite.L)); s.decal(f, bar(11, 37.6, 26, 2.8, 1.4), s.M.C); s.decal(f, [bar(11, 24.6, 32, 2.8, 1.4), bar(11, 11.6, 20, 2.8, 1.4)], INK); const g = shift(f, 5); s.form(g, rrect(0, 55, 62, 20, 5), 5, 'main'); s.decal(g, bar(9, 63.6, 24, 3, 1.5), '#fff'); s.decal(g, poly([[45, 67.4, .8], [54, 67.4, .8], [49.5, 61.4, .8]]), '#fff'); } });
  } },
  tabs: { label: '标签页', hover: { hold: [0], draw: ([h]) => ({ mid: up(4.4 * h) }) }, draw(s) {
    const t = slab(s, 94, 60, 19), tab = (y, u, m) => { const all = front(s, [-36, y, 9], poly([[0, 0, 3], [72, 0, 3], [72, 44, 4], [u + 22, 44, 1.6], [u + 20, 54, 4], [u + 2, 54, 4], [u, 44, 1.6], ...(u > 1 ? [[0, 44, 4]] : [])]), 5, m); s.decal(left(-36, y, 9), bar(u + 6, 47.4, 10, 2.4, 1.2), m === 'white' ? s.M.C : '#fff'); return all; };
    sit(s, t, [[0, -18, [68, 5]], () => tab(-15, 47, 'black'), undefined, LOW], [[0, 0, [68, 5]], () => tab(2, 24, 'white'), 'mid', LOW], [[0, 17, [68, 5]], () => { const all = tab(19, 1, 'main'), f = left(-36, 19, 9); s.decal(f, [bar(9, 32, 38, 3, 1.5), bar(9, 24, 52, 3, 1.5), bar(9, 16, 28, 3, 1.5)], '#fff'); return all; }, undefined, LOW]);
  } },
  windows: { label: '多窗口', hover: float('near'), draw(s) {
    const t = slab(s, 104, 58, 20), win = (x, y, w, h, m) => { const all = front(s, [x, y, 9], rrect(0, 0, w, h, 6), 6, m), f = left(x, y, 9); s.decal(f, [8, 13.4, 18.8].map((u) => circle(u, h - 6, 1.7)), m === 'white' ? s.M.C : '#fff'); return [all, f]; };
    sit(s, t, [[9, -13, [62, 6]], () => { const [all, f] = win(-22, -10, 66, 54, 'black'); s.decal(f, rrect(5, 5, 56, 36, 3), s.M.main.R); return all; }], [[-10, 13, [58, 6]], () => { const [all, f] = win(-42, 16, 64, 46, 'main'); s.decal(f, rrect(5, 5, 54, 29, 3), '#fff'); s.decal(f, rrect(10, 10, 17, 19, 2), s.M.lite.L); s.decal(f, [bar(32, 24, 20, 3, 1.5), bar(32, 17, 14, 3, 1.5)], s.M.C); return all; }, 'near']);
  } },
  'split-view': { label: '分屏', hover: { hold: [0], draw: ([h]) => ({ bar: along(5 * h) }) }, draw(s) {
    const t = slab(s, 102, 38); board(s, t, [-44, 8, 88, 58, 8], 9, 'black', { draw: (f) => { const h = s.recess(f, rrect(5, 5, 78, 48, 5), 1.6, 'black', s.M.white.L, { shade: 'plain' }), g = shift(f, -1.6); inside(s, h, () => { s.part('bar', () => { s.decal(g, rrect(-30, 0, 68, 60, 0), s.M.C); }); s.decal(g, [bar(11, 41, 18, 3, 1.5), bar(11, 34, 12, 3, 1.5)], '#fff'); s.decal(g, [bar(52, 41, 24, 3, 1.5), bar(52, 34, 18, 3, 1.5), bar(52, 27, 22, 3, 1.5)], s.M.C); }); s.part('bar', () => s.form(shift(f, 1.4), rrect(36.4, 18, 5, 22, 2.4), 3, 'white')); } });
  } },
  keycap: { label: '快捷键', hover: tap('cap', 0, 3, 420), draw(s) {
    const t = slab(s, 86, 86, 21); sit(s, t, [[0, 0, [66, 66]], () => brick(s, [0, 0, 9], [66, 66, 11], 9, 'black')]); const f = top(0, 0, 20), c = rrect(-27, -27, 54, 54, 8); s.recess(f, c, 3, 'black', INK, { shade: 'plain' });
    rooted(s, [0, 0, 20], [54, 54], 8, () => s.part('cap', () => { brick(s, [0, 0, 12], [50, 50, 24], 8, 'main'); s.recess(top(0, 0, 36), rrect(-20, -20, 40, 40, 6), 1.2, 'main', s.M.main.L, { shade: 'main' }); const q = desk(0, 0, 34.8), a = 4.4, d = 5; scribe(s, q, `M${-a} ${-a}H${a}V${a}H${-a}Z${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => `M${x * a} ${y * a}V${y * (a + d)}A${d} ${d} 0 1 ${x * y > 0 ? 0 : 1} ${x * (a + d)} ${y * a}H${x * a}`).join('')}`, '#fff', 2.8); }));
  } },
  segmented: { label: '分段控件', hover: { hold: [0], draw: ([h]) => ({ thumb: along(5 * h) }) }, draw(s) {
    const t = slab(s, 110, 54, 22); sit(s, t, [[0, 0, [94, 36]], () => brick(s, [0, 0, 9], [94, 36, 11], 12, 'main')]); const f = top(0, 0, 20); s.recess(f, rrect(-42, -13, 84, 26, 8), 2.4, 'main', s.M.white.L, { shade: 'white' }); s.decal(top(0, 0, 17.6), [bar(-4, -1.6, 14, 3.2, 1.6), bar(21, -1.6, 14, 3.2, 1.6)], s.M.C); s.part('thumb', () => { brick(s, [-25, 0, 17.6], [29, 21, 8], 6, 'black', { hatch: [] }); s.decal(top(-25, 0, 25.6), bar(-7, -1.6, 14, 3.2, 1.6), '#fff'); });
  } },
  'progress-bar': { label: '进度', hover: { hold: [0, 80, 160], draw: (h) => Object.fromEntries(h.map((v, i) => [`fill${i}`, along([5, 3.6, 4.6][i] * v)])) }, draw(s) {
    const t = slab(s, 102, 38); board(s, t, [-44, 8, 88, 58, 8], 9, 'white', { draw: (f) => [41, 25, 9].forEach((v, i) => { const h = s.recess(f, rrect(9, v, 70, 9, 4.5), 1.6, 'white', s.M.lite.T, { shade: 'white' }), g = shift(f, -1.6); inside(s, h, () => s.part(`fill${i}`, () => s.decal(g, rrect(2, v - 2, [55, 37, 23][i], 13, 5), i === 1 ? INK : s.M.C))); }) });
  } },
  subtitle: { label: '字幕', hover: again(blink('line0', 'line1'), 500), draw(s) {
    const t = slab(s, 102, 38); board(s, t, [-44, 8, 88, 60, 8], 10, 'main', { draw: (f) => { s.recess(f, rrect(5, 5, 78, 50, 6), 1.8, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, 1.4); s.decal(shift(f, -1.8), [rrect(30, 32, 28, 15, 3)], s.M.lite.L); s.form(g, rrect(14, 9, 60, 17, 4), 3, 'black'); s.part('line0', () => s.decal(g, [bar(20, 18.6, 22, 2.8, 1.4), bar(45, 18.6, 23, 2.8, 1.4)], '#fff')); s.part('line1', () => s.decal(g, bar(20, 13, 34, 2.8, 1.4), s.M.lite.L)); } });
  } },
  typography: { label: '字体', hover: float('letter'), draw(s) {
    const t = slab(s, 92, 46, 20); sit(s, t, [[0, 0, [22, 14]], () => front(s, [-32, 8, 9], poly([[22, 0, 2.4], [42, 0, 2.4], [42, 46, .8], [57, 46, .8], [57, 39, 2], [64, 39, 2], [64, 62, 3], [0, 62, 3], [0, 39, 2], [7, 39, 2], [7, 46, .8], [22, 46, .8]]), 16, 'main'), 'letter']); s.form(left(0, 21, 12), rrect(-34, -3, 68, 4, 1.4), 3, 'black');
  } },
  crop: { label: '裁剪', hover: { hold: [0], draw: ([h]) => ({ a: by(0, 3 * h), b: by(0, -3 * h) }) }, draw(s) {
    const t = slab(s, 90, 90, 20); sit(s, t, [[0, 0, [42, 42]], () => box(s, [0, 0, 9], [42, 42, 7], 'main', { k: 3, t: (f) => { s.decal(f, poly([[5, 37], [5, 27, 1], [15, 15, 2], [26, 37]]), '#fff'); s.decal(f, rrect(27, 8, 8, 8, 2), '#fff'); } })]);
    const arm = (n, k, m) => s.part(n, () => s.form(top(0, 0, k > 0 ? 17 : 13), ribbon([[k * 29, -k * 35], [k * 29, k * 29], [-k * 35, k * 29]], 6), 4, m)); arm('a', -1, 'black'); arm('b', 1, 'black');
  } },
  align: { label: '对齐', hover: { hold: [0], draw: ([h]) => ({ mid: along(-5 * h), 'mid-pool': along(-5 * h) }) }, draw(s) {
    const t = slab(s, 100, 88, 20); sit(s, t, [[-38, 0, [5, 70]], () => brick(s, [-38, 0, 9], [5, 72, 15], 2, 'black'), undefined, LOW], ...[[-24, 56, 'main'], [0, 34, 'white'], [24, 66, 'main']].map(([y, w, m], i) => [[-34 + w / 2 + (i === 1 ? 5 : 0), y, [w, 15]], () => brick(s, [-34.6 + w / 2 + (i === 1 ? 5 : 0), y, 9], [w, 16, 10], 4, m, { hatch: i === 2 ? 'right' : [] }), i === 1 ? 'mid' : undefined, LOW]));
  } },
  'color-swatches': { label: '色卡', hover: float('near'), draw(s) {
    const t = slab(s, 86, 56, 20), card = (x, y, tones) => { const all = front(s, [x, y, 9], rrect(0, 0, 44, 66, 5), 5, 'white'), f = left(x, y, 9); tones.forEach((c, i) => s.decal(f, rrect(5, 47 - i * 15, 34, 13, 2), c)); s.decal(f, tones.length > 3 ? [] : bar(5, 7, 18, 3, 1.5), s.M.C); return all; };
    sit(s, t, [[11, -11, [40, 5]], () => card(-11, -8, [INK, s.M.main.R, s.M.C])], [[-9, 10, [40, 5]], () => card(-31, 13, [s.M.C, s.M.lite.L, INK]), 'near']);
  } },
  transform: { label: '变换', hover: { hold: [0], draw: ([h]) => ({ grip: along(5 * h) }) }, draw(s) {
    const t = slab(s, 94, 94, 20), a = 32, rail = (...ends) => { for (const [p, q] of ends) brick(s, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 9], [Math.max(3, q[0] - p[0]), Math.max(3, q[1] - p[1]), 3], 1, 'lite', { hatch: [] }); }, grip = (...at) => { for (const [x, y] of at) brick(s, [x, y, 9], [10, 10, 9], 2.4, 'black'); };
    sit(s, t, [[0, 0, [48, 48]], () => { rail([[-a, -a], [a, -a]], [[-a, -a], [-a, a]]); grip([-a, -a], [0, -a], [-a, 0], [a, -a], [-a, a]); return box(s, [0, 0, 9], [46, 46, 14], 'main', { k: 5 }); }]); rail([[a, -a], [a, a]], [[-a, a], [a, a]]); grip([a, -a], [-a, a]); s.part('grip', () => brick(s, [a, 0, 9], [10, 10, 9], 2.4, 'white')); grip([0, a], [a, a]);
  } },
  hash: { label: '话题', hover: lift('sign'), draw(s) {
    const t = slab(s, 84, 46, 20), w = 9, A = 17, B = 39, E = 60, q = 2.4, P = (u, v, r) => [u, v, r]; sit(s, t, [[0, 0, [56, 22]], () => brick(s, [0, 1, 9], [58, 24, 5], 5, 'black')]); s.part('sign', () => front(s, [-30, 8, 14], poly([P(A, 0, q), P(A + w, 0, q), P(A + w, A, .6), P(B - w + 4, A, .6), P(B - w + 4, 0, q), P(B + 4, 0, q), P(B + 4, A, .6), P(E, A, q), P(E, A + w, q), P(B + 4, A + w, .6), P(B + 4, B - w + 4, .6), P(E, B - w + 4, q), P(E, B + 4, q), P(B + 4, B + 4, .6), P(B + 4, E, q), P(B - w + 4, E, q), P(B - w + 4, B + 4, .6), P(A + w, B + 4, .6), P(A + w, E, q), P(A, E, q), P(A, B + 4, .6), P(0, B + 4, q), P(0, B - w + 4, q), P(A, B - w + 4, .6), P(A, A + w, .6), P(0, A + w, q), P(0, A, q), P(A, A, .6)]), 14, 'main', { open: true, holes: [rrect(A + w, A + w, B - w + 4 - A - w, B - w + 4 - A - w, .6)] }));
  } },
  // ---- structures
  cache: { label: '缓存', hover: { hold: [0], draw: ([h]) => ({ hit: up(4.4 * h) }) }, draw(s) {
    const t = slab(s, 86, 72, 20); sit(s, t, [[0, 0, [66, 52]], () => brick(s, [0, 0, 9], [66, 52, 12], 7, 'black'), undefined, HIGH, 'plain']); const f = top(0, 0, 21), card = (y, m, more = 0) => { const all = front(s, [-22, y + 2.6, 19 - more], rrect(0, 0, 44, 26 + more, [0, 0, 4, 4]), 5, m, { hatch: [] }); s.decal(left(-22, y + 2.6, 19), [bar(6, 17, 20, 2.6, 1.3), bar(6, 11, 12, 2.6, 1.3)], m === 'white' ? s.M.C : '#fff'); return all; };
    [-16, -5, 6, 17].forEach((y, i) => { s.recess(f, rrect(-25, y - 4, 50, 8, 2), 2, 'black', INK, { shade: 'plain' }); i === 2 ? s.slide('hit', UP, 5, (more) => card(y, 'main', more)) : card(y, i === 1 ? 'lite' : 'white'); });
  } },
  pipeline: { label: '流水线', hover: again(hop('s0', 's1', 's2'), 400), draw(s) {
    const t = slab(s, 108, 52, 20), B = [[-34, 14, 'black'], [0, 24, 'white'], [34, 36, 'main']]; wires(s, s.M.C, 4, [[-34, 0], [34, 0]]); sit(s, t, ...B.map(([x, h, m], i) => on(s, [x, 0], [22, 26, h], m, { t: (f) => s.decal(f, moved(arrow(7, -90), 11, 13), m === 'white' ? s.M.C : '#fff') }, `s${i}`)));
  } },
  'data-warehouse': { label: '数据仓库', hover: { hold: [0], draw: ([h]) => ({ box: out(4.4 * h) }) }, draw(s) {
    const f = cabinet0(s, [70, 36, 62], 5), cell = (i, j, m, more = 0) => { const g = shift(f, 1.6), c = rrect(6 + i * 20, 6 + j * 17.4, 18, 15, 2), all = s.form(g, c, 2 + more, m, { hatch: [] }); s.decal(g, bar(11 + i * 20, 15.4 + j * 17.4, 8, 2.2, 1.1), m === 'white' ? s.M.C : '#fff'); return all; }, M = ['white', 'lite', 'white', 'white', 'black', 'white', 'lite', 'white', 'white'];
    s.decal(f, rrect(4, 4, 62, 54, 3), s.M.main.R); M.forEach((m, k) => { if (k !== 4) cell(k % 3, Math.floor(k / 3), m); }); s.slide('box', OUT, 5, (more) => cell(1, 1, 'black', more));
  } },
  backup: { label: '备份', hover: lift('copy'), draw(s) {
    const t = slab(s, 86, 70, 20), disk = (z, m, o) => box(s, [0, 0, z], [68, 50, 14], m, { k: 7, l: (f) => { s.decal(f, bar(9, 5.4, 22, 3.2, 1.6), m === 'white' ? s.M.C : '#fff'); s.decal(f, [circle(50, 7, 1.7), circle(56, 7, 1.7)], m === 'white' ? INK : '#fff'); }, ...o }), plate = (z) => brick(s, [0, 0, z], [56, 38, 2], 3, 'black'); sit(s, t, [[0, 0, [68, 50]], () => [disk(9, 'black'), plate(23), disk(25, 'lite'), plate(39)], undefined, HIGH]);
    s.part('copy', () => { disk(41, 'main'); const q = desk(0, 0, 55); s.decal(q, hoop(9, 3.2, 20, 300), '#fff'); s.decal(q, poly([[3, 3.6, .6], [15, 3.6, .6], [9, -4, .6]]), '#fff'); });
  } },
  'virtual-machine': { label: '虚拟机', hover: { hold: [0], draw: ([h]) => ({ guest: out(4 * h) }) }, draw(s) {
    const t = slab(s, 102, 46); board(s, t, [-43, 2, 86, 62, 10], 8, 'main', { draw: (f) => { const c = rrect(5, 5, 76, 52, 5), d = rrect(21, 13, 42, 34, 4); s.recess(f, c, 3, 'main', s.M.white.L, { shade: 'white' }); s.slide('guest', OUT, 5, (more) => { const g = shift(f, 9), all = s.form(g, d, 12 + more, 'black'); s.recess(g, rrect(25, 17, 34, 26, 2.4), 1.2, 'black', s.M.C, { shade: 'plain' }); s.decal(shift(g, -1.2), [bar(31, 34, 15, 2.8, 1.4), bar(31, 27, 9, 2.8, 1.4)], '#fff'); return all; }); } });
  } },
  serverless: { label: '函数计算', hover: lift('fn'), draw(s) {
    const t = slab(s, 84, 84, 20); sit(s, t, [[0, 0, [66, 66]], () => brick(s, [0, 0, 9], [66, 66, 9], 8, 'black')]); s.recess(top(0, 0, 18), rrect(-26, -26, 52, 52, 5), 2, 'black', s.M.lite.L, { shade: 'plain' }); s.part('fn', () => { brick(s, [0, 0, 16], [46, 46, 24], 6, 'main'); const q = desk(0, 0, 40); s.decal(q, ribbon([[-8, 11], [-3.6, 11, 2], [5.6, -11, 2], [9, -11]], 4.2), '#fff'); s.decal(q, ribbon([[-.4, 2], [-8, -11]], 4.2), '#fff'); });
  } },
  binary: { label: '二进制', hover: hop('b0', 'b1', 'b2'), draw(s) {
    const t = slab(s, 94, 76, 18), V = [[1, 0, 1, 1], [0, 1, 1, 0]], hot = { '0,1': ['b0', 'black'], '1,0': ['b1', 'main'], '1,3': ['b2', 'main'] }; flock(s, t, [78, 58], V.flatMap((r, j) => r.map((v, i) => { const [name, m] = hot[`${j},${i}`] ?? [undefined, (i + j) % 2 ? 'white' : 'lite'], c = m === 'white' ? s.M.C : m === 'lite' ? s.M.main.R : '#fff'; return on(s, [-30 + i * 20, -15 + j * 30], [17, 27, name ? 12 : 8], m, { t: (f) => s.decal(f, v ? bar(6.9, 6, 3.2, 15, 1.6) : [rrect(3.8, 6, 9.4, 15, 4.7), rrect(6.9, 9.1, 3.2, 8.8, 1.6)], c) }, name); })));
  } },
  matrix: { label: '矩阵', hover: hop('d0', 'd1', 'd2'), draw(s) {
    const t = slab(s, 100, 82, 20), brace = (k) => s.form(top(k * 41, 0, 15), ribbon([[-k * 8, -29], [0, -29], [0, 29], [-k * 8, 29]], 4.6), 6, 'black'); brace(-1); flock(s, t, [56, 56], [0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => on(s, [-20 + i * 20, -20 + j * 20], [16, 16, i === j ? 13 : 8], i === j ? 'main' : 'white', { l: undefined }, i === j ? `d${i}` : undefined)))); brace(1);
  } },
  schema: { label: '数据模型', hover: float('a', 'b'), draw(s) {
    const t = slab(s, 104, 82, 20), table = (m) => (f) => { s.decal(f, rrect(4, 15, 30, 27, 2), m === 'white' ? s.M.lite.T : '#fff'); s.decal(f, rrect(2.6, 2.6, 32.8, 9.6, 2), m === 'white' ? INK : s.M.main.R); s.decal(f, bar(6, 5.8, 16, 3, 1.5), '#fff'); s.decal(f, [19, 27, 35].map((v) => bar(8, v, v === 27 ? 15 : 21, 2.6, 1.3)), s.M.C); };
    wires(s, s.M.C, 3.2, [[-26, 2], [0, 2], [0, 12], [26, 12]]); sit(s, t, on(s, [-27, -8], [38, 46, 9], 'main', { t: table('main') }, 'a'), on(s, [27, 8], [38, 46, 9], 'white', { t: table('white') }, 'b'));
  } },
  'org-chart': { label: '组织架构', hover: stamp('head'), draw(s) {
    const t = slab(s, 104, 38); board(s, t, [-45, 8, 90, 64, 8], 9, 'white', { draw: (f) => { s.decal(f, [bar(44, 27, 2.6, 14, .6), bar(17, 31, 56.6, 2.6, .6), bar(17, 24, 2.6, 9, .6), bar(71, 24, 2.6, 9, .6)], s.M.lite.L); const g = shift(f, 2.2), b = (c, m) => s.form(g, c, 2.2, m, { hatch: [] }); [[8, 'lite'], [35, 'black'], [62, 'lite']].forEach(([u, m]) => { b(rrect(u, 8, 21, 17, 3.4), m); s.decal(g, [bar(u + 4.5, 17.4, 12, 2.4, 1.2), bar(u + 4.5, 12.6, 7, 2.4, 1.2)], m === 'lite' ? s.M.main.R : '#fff'); }); s.part('head', () => { b(rrect(28, 39, 35, 18, 3.6), 'main'); s.decal(g, rrect(32, 43, 10, 10, 2.4), '#fff'); s.decal(g, [bar(46, 49, 13, 2.4, 1.2), bar(46, 44, 8, 2.4, 1.2)], '#fff'); }); } });
  } },
  log: { label: '日志', hover: blink('r0', 'r1', 'r2', 'r3'), draw(s) {
    const t = slab(s, 90, 38); board(s, t, [-37, 8, 74, 72, 8], 9, 'main', { draw: (f) => { s.recess(f, rrect(5, 5, 64, 62, 5), 1.8, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, -1.8); [54, 41.6, 29.2, 16.8].forEach((v, i) => { s.decal(g, rrect(11, v, 6.6, 6.6, 1.6), [s.M.C, INK, s.M.C, INK][i]); s.part(`r${i}`, () => s.decal(g, bar(22, v + 1.8, [38, 24, 32, 18][i], 3, 1.5), i % 2 ? INK : s.M.C)); }); } });
  } },
  monitoring: { label: '运行监控', hover: again(blink('pulse'), 400), draw(s) {
    const t = slab(s, 106, 38); board(s, t, [-46, 8, 92, 62, 8], 10, 'main', { draw: (f) => { s.recess(f, rrect(5, 24, 82, 33, 4), 1.6, 'main', INK, { shade: 'black' }); const g = shift(f, -1.6); s.part('pulse', () => s.stroke(g, 'M11 39H30L36 50L44 30L51 43L55 39H81', '#fff', 3)); [[5, 'white'], [33.5, 'lite'], [62, 'white']].forEach(([u, m]) => { s.form(shift(f, 1.6), rrect(u, 6, 25, 14, 3), 1.6, m, { hatch: [] }); s.decal(shift(f, 1.6), bar(u + 5, 11.8, 12, 2.6, 1.3), m === 'lite' ? s.M.main.R : s.M.C); }); } });
  } },
  brackets: { label: '代码片段', hover: { hold: [0], draw: ([h]) => ({ l: along(-3.4 * h), 'l-pool': along(-3.4 * h), r: along(3.4 * h), 'r-pool': along(3.4 * h) }) }, draw(s) {
    const t = slab(s, 102, 46, 20), half = (k) => () => front(s, [0, 7, 9], ribbon([[k * 21, 4], [k * 32, 4, 1], [k * 32, 52, 1], [k * 21, 52]], 8), 13, 'main'); sit(s, t, [[-29, 0, [12, 13]], half(-1), 'l', LOW], on(s, [-10, 0], [15, 15, 22], 'white'), on(s, [10, 0], [15, 15, 22], 'black'), [[29, 0, [12, 13]], half(1), 'r', LOW]);
  } },
  'rack-unit': { label: '机架单元', hover: { hold: [0], draw: ([h]) => ({ bay: out(4.2 * h) }) }, draw(s) {
    const t = slab(s, 112, 64, 18); sit(s, t, [[0, -2, [90, 44]], () => [brick(s, [0, -2, 9], [90, 44, 22], 3, 'main'), front(s, [-49, 23, 9], rrect(0, 0, 98, 22, 2.4), 3, 'black')]]); const f = left(-49, 23, 9); s.decal(f, [[3.6, 5], [3.6, 17], [94.4, 5], [94.4, 17]].map(([u, v]) => circle(u, v, 1.3)), '#fff');
    const bay = (i, m, more = 0) => { const g = shift(f, 1.6), u = 10 + i * 17, all = s.form(g, rrect(u, 4, 15, 14, 2), 1.6 + more, m, { hatch: [] }); s.decal(g, bar(u + 3, 11.4, 9, 2.4, 1.2), m === 'white' ? s.M.C : '#fff'); return all; }; [0, 1, 3].forEach((i) => bay(i, 'white')); s.slide('bay', OUT, 5, (more) => bay(2, 'main', more)); s.decal(f, [circle(83, 14.4, 1.7), circle(83, 8, 1.7)], s.M.lite.L);
  } },
  // ---- charts
  'chart-stacked': { label: '堆叠图', hover: { hold: [0, 70, 140], draw: (h) => Object.fromEntries(h.map((v, i) => [`t${i}`, up(3.6 * v)])) }, draw(s) {
    const t = slab(s, 98, 46, 20), C = [[-28, 15, 12, 10], [0, 10, 20, 16], [28, 20, 16, 8]]; sit(s, t, ...C.map(([x, a, b, c], i) => [[x, 0, [20, 20]], () => [brick(s, [x, 0, 9], [20, 20, a], 3, 'black'), brick(s, [x, 0, 9 + a], [20, 20, b], 3, 'white'), s.part(`t${i}`, () => brick(s, [x, 0, 9 + a + b], [20, 20, c], 3, 'main'))], undefined, LOW]));
  } },
  'chart-waterfall': { label: '瀑布图', hover: { hold: [0, 60, 120, 180], draw: (h) => Object.fromEntries(h.map((v, i) => [`w${i}`, up(3.2 * v)])) }, draw(s) {
    const t = slab(s, 104, 44, 19); sit(s, t, ...[[0, 22, 'black'], [20, 16, 'main'], [34, 12, 'main'], [24, 22, 'lite']].map(([a, h, m], i) => { const x = -34 + i * 22.6; return [[x, 0, [17, 20]], () => [a ? brick(s, [x, 0, 9], [13, 16, a], 2, 'white') : [], s.part(`w${i}`, () => brick(s, [x, 0, 9 + a], [18, 21, h], 3, m))], undefined, LOW]; }));
  } },
  'chart-histogram': { label: '直方图', hover: { hold: [0, 70], draw: (h) => Object.fromEntries(h.map((v, i) => [`h${i + 2}`, up([4.4, 3.6][i] * v)])) }, draw(s) {
    const t = slab(s, 104, 44, 19); sit(s, t, ...[12, 26, 44, 38, 22, 10].map((h, i) => { const x = -36 + i * 14.4; return [[x, 0, [13, 20]], () => { const go = (more = 0) => brick(s, [x, 0, 9 - more], [13.4, 22, h + more], 2, ['white', 'lite', 'main', 'black', 'lite', 'white'][i], { hatch: [] }); return i === 2 || i === 3 ? s.slide(`h${i}`, UP, 5, go) : go(); }, undefined, LOW]; }));
  } },
  kpi: { label: '指标卡', hover: { hold: [0], draw: ([h]) => ({ up: up(3 * h) }) }, draw(s) {
    const t = slab(s, 98, 38); board(s, t, [-42, 8, 84, 64, 8], 9, 'main', { draw: (f) => { s.recess(f, rrect(5, 5, 74, 54, 5), 1.6, 'main', s.M.white.L, { shade: 'white' }); const g = shift(f, -1.6); s.decal(g, bar(12, 49, 24, 3, 1.5), s.M.lite.L); s.decal(g, digits('86', 12, 20, 15, 23, 4), INK); s.decal(g, bar(12, 11.6, 32, 3, 1.5), s.M.lite.L); const k = shift(f, 1.8); s.form(k, rrect(52, 14, 22, 32, 4), 3.4, 'main', { hatch: [] }); s.part('up', () => s.decal(k, moved(arrow(9), 63, 29), '#fff')); } });
  } },
  'ab-test': { label: 'A/B 测试', hover: float('a', 'b'), draw(s) {
    const t = slab(s, 104, 46, 20), card = (x, y, m, draw) => () => { const all = front(s, [x, y, 9], rrect(0, 0, 40, 52, 7), 9, m), f = left(x, y, 9); draw(f, m === 'white' ? s.M.C : '#fff'); s.decal(f, bar(10, 8, 20, 3, 1.5), m === 'white' ? s.M.lite.L : '#fff'); return all; };
    sit(s, t, [[-22, 0, [36, 9]], card(-43, 5, 'main', (f, c) => { s.decal(f, ribbon([[10.6, 18], [20, 43, 1], [29.4, 18]], 4.6), c); s.decal(f, rrect(14, 24, 12, 4, .6), c); }), 'a'], [[24, 0, [36, 9]], card(4, 5, 'black', (f, c) => s.decal(f, [rrect(11, 17, 18, 27, [1.4, 8, 7, 1.4]), rrect(15.6, 21.4, 8.6, 6.6, [.8, 3.3, 3.3, .8]), rrect(15.6, 32.4, 7.8, 7.2, [.8, 3.3, 3.3, .8])], c)), 'b']);
  } },
  equalizer: { label: '均衡器', hover: again(blink('q0', 'q1', 'q2', 'q3', 'q4'), 250), draw(s) {
    const t = slab(s, 104, 38); board(s, t, [-45, 8, 90, 62, 8], 10, 'main', { draw: (f) => [3, 5, 4, 2, 3].forEach((n, i) => { for (let k = 0; k < 5; k++) { const c = rrect(9 + i * 15, 8 + k * 9.6, 12, 7.4, 1.8); s.decal(f, c, k < n - 1 ? '#fff' : s.M.main.R); if (k === n - 1) s.part(`q${i}`, () => s.decal(f, c, INK)); } }) });
  } },
  'chart-area': { label: '面积图', hover: { hold: [0], draw: ([h]) => ({ area: up(4 * h) }) }, draw(s) {
    const t = slab(s, 102, 38); board(s, t, [-44, 8, 88, 62, 8], 9, 'main', { draw: (f) => { const h = s.recess(f, rrect(5, 5, 78, 52, 5), 1.6, 'main', s.M.white.L, { shade: 'white' }), g = shift(f, -1.6); s.decal(g, [18, 30, 42].map((v) => bar(11, v, 66, 1.2, .6)), s.M.lite.T); inside(s, h, () => { s.part('area', () => s.decal(g, poly([[5, -2], [5, 24], [22, 36, 2], [38, 27, 2], [60, 46, 2], [83, 36], [83, -2]]), s.M.lite.L)); s.decal(g, poly([[5, 0], [5, 14], [24, 22, 2], [42, 14, 2], [62, 26, 2], [83, 18], [83, 0]]), s.M.C); }); s.form(shift(f, 1), rrect(56, 41.6, 9, 9, 2.4), 2.6, 'black'); } });
  } },
  'chart-candlestick': { label: 'K 线图', hover: { hold: [0, 60, 120, 180], draw: (h) => Object.fromEntries(h.map((v, i) => [`k${i}`, up(3.4 * v)])) }, draw(s) {
    const t = slab(s, 104, 44, 19); sit(s, t, ...[[-34, 12, 24, 'black', 46], [-11, 22, 26, 'main', 58], [12, 10, 18, 'white', 38], [35, 20, 32, 'main', 62]].map(([x, z, h, m, l], i) => [[x, 0, [5, 5]], () => [strut(s, [[x, 0, 10], [x, 0, 9 + z + 2]], INK, 3.6) && [], s.part(`k${i}`, () => { strut(s, [[x, 0, 7 + z + h], [x, 0, 7 + l]], INK, 3.6); return brick(s, [x, 0, 9 + z], [16, 16, h], 3, m); })], undefined, LOW]));
  } },
  'trending-up': { label: '上涨', hover: stamp('arrow'), draw(s) {
    const t = slab(s, 102, 38); board(s, t, [-44, 8, 88, 64, 8], 9, 'white', { draw: (f) => { s.decal(f, [[10, 14], [26, 22], [42, 18], [58, 32]].map(([u, h]) => rrect(u, 8, 11, h, 2)), s.M.lite.L); s.part('arrow', () => s.form(shift(f, 3), poly([[9, 27, 1.4], [30, 41, 1.6], [44, 33, 1.6], [62, 47, .6], [57, 52, 1.4], [78, 56, 1.8], [74, 35, 1.4], [68, 40.4, .6], [45, 24, 1.6], [30.6, 32.4, 1.6], [13, 21, 1.4]]), 3, 'main', { hatch: [] })); s.form(shift(f, 1.6), rrect(74, 8, 7, 7, 1.8), 1.6, 'black'); } });
  } },
  wifi: { label: '无线网络', hover: again(blink('near', 'far'), 500), draw(s) {
    const t = slab(s, 86, 38); board(s, t, [-34, 8, 68, 68, 14], 12, 'main', { draw: (f) => { const g = { ...f, o: shift(f, 0).o.map((v, i) => i === 0 ? v + 34 : i === 2 ? v + 18 : v) }; s.form(shift(g, 2), rrect(-4.4, -4.4, 8.8, 8.8, 3), 2, 'black'); s.decal(g, [hoop(17, 5.4, 45, 135), hoop(30, 5.4, 45, 135)], s.M.main.R); s.part('near', () => s.decal(g, hoop(17, 5.4, 45, 135), '#fff')); s.part('far', () => s.decal(g, hoop(30, 5.4, 45, 135), '#fff')); } });
  } },
  'edge-computing': { label: '边缘计算', hover: again(blink('e0', 'e1', 'e2', 'e3'), 400), draw(s) {
    const t = slab(s, 98, 98, 20), E = [[-31, -31, 'white'], [31, -31, 'black'], [-31, 31, 'black'], [31, 31, 'white']]; wires(s, s.M.C, 3, [[-31, -31], [31, -31], [31, 31], [-31, 31], [-31, -31]]); const node = ([x, y, m]) => on(s, [x, y], [17, 17, 13], m); sit(s, t, node(E[0]), node(E[1]), node(E[2]), [[0, 0, [34, 34]], () => box(s, [0, 0, 9], [34, 34, 22], 'main', { k: 5, t: (f) => s.decal(f, rrect(9, 9, 16, 16, 3), '#fff') })], node(E[3])); E.forEach(([x, y, m], i) => s.part(`e${i}`, () => s.decal(top(x, y, 22), rrect(-3.4, -3.4, 6.8, 6.8, 1.8), m === 'white' ? s.M.C : '#fff')));
  } },
  notification: { label: '消息卡片', hover: float('card'), draw(s) {
    const t = slab(s, 98, 62, 20), card = (x, y, w, m, name) => [[x + w / 2, y - 3, [w - 6, 6]], () => { const all = front(s, [x, y, 9], rrect(0, 0, w, 36, 7), 7, m), f = left(x, y, 9), c = m === 'white' ? s.M.C : '#fff'; s.decal(f, rrect(7, 12, 13, 13, 3.6), c); s.decal(f, [bar(26, 20.6, w - 38, 3, 1.5), bar(26, 13.4, w - 50, 3, 1.5)], c); return all; }, name, LOW]; sit(s, t, card(-22, -12, 62, 'black'), card(-32, 5, 64, 'white'), card(-42, 22, 66, 'main', 'card'));
  } },
  // ---- editing
  'list-view': { label: '列表视图', hover: { hold: [0], draw: ([h]) => ({ row: along(5 * h), 'row-pool': along(5 * h) }) }, draw(s) {
    const t = slab(s, 100, 86, 20), line = (m) => (f) => { const c = m === 'white' ? s.M.C : '#fff'; s.decal(f, rrect(4.6, 4.6, 10.8, 10.8, 2.6), c); s.decal(f, [bar(22, 5.6, 34, 3, 1.5), bar(22, 11.4, 20, 3, 1.5)], c); }; sit(s, t, ...[[-25, 'white'], [0, 'main'], [25, 'black']].map(([y, m], i) => on(s, [0, y], [76, 20, 8], m, { k: 5, t: line(m) }, i === 1 ? 'row' : undefined)));
  } },
  toolbar: { label: '工具栏', hover: tap('pick', 0, 2.2, 420), draw(s) {
    const t = slab(s, 114, 48, 20); sit(s, t, [[0, 0, [98, 30]], () => brick(s, [0, 0, 9], [98, 30, 10], 8, 'main')]); const x = (i) => -37 + i * 18.6, mark = [[poly([[-4.4, 4.8, .8], [5, 0, .8], [-4.4, -4.8, .8]])], [rrect(-4, -4, 8, 8, 1.4)], [circle(0, 0, 4.4)], [rrect(-4.6, -5, 9.2, 2.8, .8), rrect(-1.4, -2.2, 2.8, 7.2, .8)], [rrect(-5, -1.4, 10, 2.8, 1.4), rrect(-1.4, -5, 2.8, 3.6, .8), rrect(-1.4, 1.4, 2.8, 3.6, .8)]];
    [0, 1, 2, 3, 4].forEach((i) => { const go = () => { const m = i === 1 ? 'black' : 'white', h = i === 1 ? 7 : 4; brick(s, [x(i), 0, 19], [15.4, 17, h], 3.6, m, { hatch: [] }); s.decal(top(x(i), 0, 19 + h), mark[i], m === 'black' ? '#fff' : s.M.C); }; i === 1 ? s.part('pick', go) : go(); });
  } },
  boolean: { label: '布尔运算', hover: lift('core'), draw(s) {
    const t = slab(s, 98, 80, 20), body = (c, m) => s.form(top(0, 0, 27), poly(c), 18, m, { hatch: m === 'main' ? 'right' : [] }); sit(s, t, [[0, 0, [66, 44]], () => [...body([[-35, -10, 3], [-35, 26, 3], [5, 26, 3], [5, 10, .4], [-5, 10, .4], [-5, -10, 3]], 'main'), ...body([[-5, -26, 3], [35, -26, 3], [35, 10, 3], [5, 10, .4], [5, -10, .4], [-5, -10, .4]], 'white')]]); s.decal(top(0, 0, 27), rrect(-5, -10, 10, 20, 0), INK); s.part('core', () => brick(s, [0, 0, 27], [10, 20, 10], 1, 'black'));
  } },
  flip: { label: '镜像', hover: { hold: [0], draw: ([h]) => ({ a: along(-3.4 * h), 'a-pool': along(-3.4 * h), b: along(3.4 * h), 'b-pool': along(3.4 * h) }) }, draw(s) {
    const t = slab(s, 106, 74, 20), ell = (k, m) => () => s.form(top(k * 9, 0, 21), poly([[0, -23, 2], [k * 15, -23, 2], [k * 15, 8, .6], [k * 32, 8, 2], [k * 32, 23, 2], [0, 23, 2]]), 12, m, { hatch: m === 'main' ? 'right' : [] }); sit(s, t, [[-25, 0, [32, 46]], ell(-1, 'main'), 'a'], [[0, 0, [4, 58]], () => [-25, -12.5, 0, 12.5, 25].map((y) => brick(s, [0, y, 9], [4, 8, 5], 1.4, 'black')), undefined, LOW, 'plain'], [[25, 0, [32, 46]], ell(1, 'white'), 'b']);
  } },
  extrude: { label: '挤出', hover: { hold: [0], draw: ([h]) => ({ body: up(5 * h) }) }, draw(s) {
    const t = slab(s, 86, 86, 20); sit(s, t, [[0, 0, [68, 68]], () => brick(s, [0, 0, 9], [68, 68, 7], 4, 'white')]); s.decal(top(0, 0, 16), [rrect(-27, -27, 54, 54, 2), rrect(-25.4, -25.4, 50.8, 50.8, 1)], s.M.lite.L); const pin = (x, y) => brick(s, [x * 26, y * 26, 16], [8, 8, 5], 2, 'black'); pin(-1, -1); pin(1, -1); pin(-1, 1); s.slide('body', UP, 6, (more) => { const all = brick(s, [0, 0, 16 - more], [40, 40, 36 + more], 3, 'main', { hatch: [] }); s.decal(left(-20, 20, 16), moved(arrow(10), 20, 18), '#fff'); s.decal(top(0, 0, 52), rrect(-14, -14, 28, 28, 2), s.M.lite.T); return all; }); pin(1, 1);
  } },
  'box-model': { label: '盒模型', hover: lift('core'), draw(s) {
    const t = slab(s, 92, 92, 20); sit(s, t, [[0, 0, [76, 76]], () => [brick(s, [0, 0, 9], [76, 76, 7], 4, 'lite'), brick(s, [0, 0, 16], [58, 58, 7], 4, 'white'), brick(s, [0, 0, 23], [42, 42, 7], 4, 'black')]]); s.part('core', () => brick(s, [0, 0, 30], [26, 26, 14], 4, 'main'));
  } },
  barcode: { label: '条形码', hover: again({ play: 760, draw: (_, t) => ({ scan: up(5 * Math.sin(Math.min(1, t / 760) * Math.PI * 2)) }) }, 300), draw(s) {
    const t = slab(s, 102, 38); board(s, t, [-43, 8, 86, 58, 8], 9, 'main', { draw: (f0) => { s.recess(f0, rrect(4, 4, 78, 50, 5), 1.2, 'main', s.M.white.L, { shade: 'white' }); const f = shift(f0, -1.2); let u = 10; [3, 1.6, 5, 2, 3, 1.6, 4.4, 2, 3, 5, 1.6, 3].forEach((w) => { s.decal(f, rrect(u, 18, w, 31, .4), INK); u += w + 2.8; }); s.decal(f, [0, 1, 2, 3, 4, 5].map((i) => bar(11 + i * 11, 9, 7, 3, 1.5)), s.M.lite.L); s.part('scan', () => s.form(shift(f, 3.2), rrect(8, 31, 74, 3.4, 1.6), 2, 'main', { hatch: [] })); } });
  } }
};
/** Bodies that stand close together share one halo, which costs less than one each. */
export function flock(s, t, size, bodies) { sit(s, t, [[0, 0, size], () => bodies.map(([, draw, name]) => name ? s.part(name, draw) : draw()), undefined, LOW]); }
// A body on the stand, by the middle of its foot, for `sit`.
export function on(s, [x, y], [w, d, h], m, o = {}, name, reach = LOW) { return [[x, y, [w, d]], () => box(s, [x, y, 9], [w, d, h], m, { k: 3.4, ...o }), name, reach, m === 'black' ? 'plain' : 'white']; }
export function moved(c, u, v) { return c.map((g) => ({ ...g, p: g.p.map(([a, b]) => [a + u, b + v]) })); }
export function cabinet0(s, [w, d, h], r, mat = 'main') { const t = slab(s, w + 16, d + 16); sit(s, t, [[0, 0, [w, d]], () => brick(s, [0, 0, 9], [w, d, h], r, mat)]); return left(-w / 2, d / 2, 9); }
