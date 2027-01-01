// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Icons drawn for this look itself; they take the place of the shared ones of the same name. x runs to the lower right, y to the lower left, z up; farther parts are drawn first.
import { top, left, right, shift, at, project, poly, rrect, circle, cloud, curve, cut, C, BANDS, MATS as MAT } from './kit.mjs';
import { n2, bump, by, up, along, drift } from '../../hover.mjs';

const WHITE = '#FFFFFF', UP = [0, -1];
const seg = (s, pl, l) => 'M' + l.map((p) => project(at(pl, p)).map((v) => +v.toFixed(2)).join(' ')).join('L');
const GLASS = [[0, '#FFFFFF', .42], [1, '#FFFFFF', .66]];

// The gear of `settings` and its shadow, turned by an angle in degrees.
function wheel(s, angle = 0) {
  const z = 3.4, n = 8, h = 15, lid = top(0, 0, z + h), hole = circle(0, 0, 16);
  const g = poly(Array.from({ length: n }, (_, i) => [[-13, 27], [-8.5, 36], [8.5, 36], [13, 27]].map(([d, q]) => { const k = ((i + .5) / n * 360 + d + angle) * Math.PI / 180; return [q * Math.cos(k), q * Math.sin(k)]; })).flat());
  s.shadow(top(0, 0, z), g, [7, 0], { on: s.path(top(0, 0, z), circle(0, 0, 42)) });
  s.solid(lid, g, h, 'blue', { holes: [hole] });
  s.decal(lid, [circle(0, 0, 23), hole], BANDS[0], { stroke: '#DCE9FF', w: .35 });
}

export const ICONS = {
  server: { label: '服务器', draw(s) {
    const t = s.deck(0, 0, 60, 56), z = 3.4, [x, y, w, d, h] = [8, 8, 44, 40, 54];
    s.shadow(top(0, 0, z), rrect(x, y, w, d, 0), [8, 0], { on: t });
    s.decal(top(x, y, z), rrect(0, 0, w, d, 0), C.b30);
    s.decal(right(x, y + d, z), rrect(0, 0, d, h, 0), [[0, C.b40], [1, '#6DA1FF']]);
    s.decal(left(x, y, z), rrect(0, 0, w, h, 0), [[0, '#94BBFF'], [1, C.b40]]);
    for (let i = 0; i < 4; i++) s.part(`blade${i}`, () => s.cuboid(x + 2, y + 3, z + 5 + i * 12.4, w - 2, d - 6, 5, 'sheet'));
    s.solid(left(x, y + d, z), rrect(0, 0, w, h, 0), 2.2, 'dark');
    const p = left(x, y + d, z), at = (u, v) => [x + u, y + d, z + v];
    for (let i = 0; i < 4; i++) {
      const v = 7.5 + i * 12.4;
      s.dots([at(6, v), at(10.5, v)], { color: i % 2 ? C.b40 : WHITE });
      s.dots([0, 1, 2, 3, 4, 5].map((k) => at(20 + k * 3.6, v)), { r: .7, color: WHITE, fade: .5 });
      if (i) s.line([at(0, v - 6.2), at(w, v - 6.2)], WHITE, { w: .4, op: .45 });
    }
  } },
  database: { label: '数据库', draw(s) {
    const t = s.drum(0, 0, 41), z = 3.4, r = 32, h = 12, g = 6;
    s.shadow(top(0, 0, z), circle(0, 0, r), [9, 0], { on: t });
    // A spindle is longer than its gap, so that the disc above can rise.
    s.disc(0, 0, z, r, h, 'blue'); s.disc(0, 0, z + h, r - 3, g + 3, 'dark');
    s.part('mid', () => { s.disc(0, 0, z + h + g, r, h, 'sheet'); s.disc(0, 0, z + h * 2 + g, r - 3, g + 4, 'dark'); });
    const q = top(0, 0, z + h * 3 + g * 2);
    s.part('lid', () => { s.disc(0, 0, z + (h + g) * 2, r, h, 'blue'); [[23, [[0, '#8AB5FF'], [1, '#3D82FF']]], [14, [[0, '#B5D1FF'], [1, '#74A7FF']]], [5.4, [[0, '#FFFFFF'], [1, '#D0E2FF']]]].forEach(([k, c]) => s.decal(q, circle(0, 0, k), c, { stroke: '#DCE9FF', w: .35 })); });
  } },
  'cloud-upload': { label: '云上传', draw(s) {
    const t = s.deck(-6, 0, 74, 46), z = 3.4, c = cloud([[13, 13, 13], [31, 24, 19], [50, 12.5, 12.5]]), foot = (y, d) => s.shadow(top(0, y - d, z), rrect(12, 0, 38, d, 0), [14, 0], { on: t });
    foot(15, 4); foot(25, 4); foot(38, 7);
    s.solid(left(0, 15, z), c, 4, 'sheet'); s.solid(left(0, 25, z), c, 4, 'dark');
    const g = left(0, 38, z), { face } = s.solid(g, c, 7, 'blue'), h = 3, P = (u, v) => [31 + h / 2 + u, 21 + h / 2 + v], arrow = poly([P(-3.2, -12), P(-3.2, 1.5), P(-10, 1.5), P(0, 13), P(10, 1.5), P(3.2, 1.5), P(3.2, -12)]);
    s.part('arrow-pool', () => s.shadow(g, arrow, [3, -3], { on: face, color: C.deep, op: .55 }));
    s.part('arrow', () => s.solid(shift(g, h), arrow, h, 'sheet'));
  } },
  lock: { label: '锁', draw(s) {
    const t = s.deck(-8, -8, 66, 44), z = 3.4, h = 38, d = 28, f = left(0, d, z);
    s.shadow(top(0, 0, z), rrect(0, 0, 50, d, 0), [8, 0], { on: t });
    const { face } = s.solid(f, rrect(0, 0, 50, h, 0), d, 'cased'), g = top(0, 0, z + h), roof = s.path(g, rrect(0, 0, 50, d, 0));
    for (const x of [8, 34]) s.shadow(g, rrect(x, 10, 8, 8, 0), [7, 0], { on: roof, color: C.deep, op: .4 });
    s.slide('shackle', UP, 5, (more) => s.solid(left(8, 18, z + h), curve([0, -more], [[0, 9]], [[0, 18.4], [7.6, 26], [17, 26]], [[26.4, 26], [34, 18.4], [34, 9]], [[34, -more]], [[26, -more]], [[26, 9]], [[26, 14], [22, 18], [17, 18]], [[12, 18], [8, 14], [8, 9]], [[8, -more]], [[0, -more]]), 8, 'sheet').list);
    const k = 2.6, c = circle(25 + k / 2, 19 + k / 2, 11); s.shadow(f, c, [2.4, -2.4], { on: face, color: '#0A0E14', op: .6 }); s.solid(shift(f, k), c, k, 'sheet');
    s.decal(shift(f, k), circle(25 + k / 2, 21.8 + k / 2, 3.5), C.ink); s.decal(shift(f, k), poly([[25.1, 22], [27.5, 22], [29, 13.8], [23.6, 13.8]]), C.ink);
  } },
  layers: { label: '图层', draw(s) {
    const w = 58, g = 13, post = (x, y, a, b) => { s.line([[x, y, a], [x, y, b]], C.line, { w: .45 }); };
    for (let i = 0; i < 4; i++) {
      const last = i === 3, z = i * g, h = last ? 6 : 3.4;
      const draw = () => {
        s.cuboid(0, 0, z, w, w, h, last ? 'blue' : 'sheet');
        // A post runs on behind the sheet it carries, which can rise.
        if (!last) { for (const [x, y] of [[0, w], [w, 0], [w, w]]) post(x, y, z + h, z + g + 2.6); s.dots([[0, w], [w, 0], [w, w]].map(([x, y]) => [x, y, z + h + (g - h) / 2])); }
        else s.bands(top(0, 0, z + h), [0, w], [1, -1], [44, 30, 15], BANDS);
      };
      if (i > 1) s.part(`sheet${i}`, draw); else draw();
    }
  } },
  cpu: { label: '处理器', draw(s) {
    const t = s.deck(0, 0, 64, 64, 7), z = 7, pins = [15.5, 26.5, 37.5, 48.5], K = '#8A94A0';
    s.shadow(top(0, 0, z), rrect(9, 9, 42, 42, 0), [6, 0], { on: t });
    s.cuboid(9, 9, z, 42, 42, 8, 'dark');
    for (const k of pins) {
      const u = k - 2;
      s.line([[56, u, z], [60.5, u, z]], K); s.line([[u, 56, z], [u, 60.5, z]], K); s.dots([[60.5, u, z], [u, 60.5, z]], { r: 1.1 });
      s.cuboid(51, u - 2.2, z, 5, 4.4, 2.6, 'sheet'); s.cuboid(u - 2.2, 51, z, 4.4, 5, 2.6, 'sheet');
    }
    s.part('chip-pool', () => s.shadow(top(0, 0, z + 8), rrect(18, 18, 24, 24, 0), [5, 0], { color: '#0A0E14', op: .5 }));
    s.part('chip', () => { s.cuboid(18, 18, z + 8, 24, 24, 13, 'blue'); s.bands(top(0, 0, z + 21), [18, 42], [1, -1], [18, 12, 6], BANDS); });
  } },
  folder: { label: '文件夹', draw(s) {
    const t = s.deck(-7, -3, 76, 46), z = 3.4, foot = (x, y, w, d) => s.shadow(top(0, 0, z), rrect(x, y - d, w, d, 0), [7, 0], { on: t });
    foot(0, 11, 62, 6); foot(0, 34, 62, 6);
    s.solid(left(0, 11, z), poly([[0, 0], [62, 0], [62, 44], [34, 44], [28, 52], [0, 52]]), 6, 'cased');
    [[15, 44], [19.5, 40], [24, 36]].forEach(([y, h], i) => { s.slide(`paper${i}`, UP, 5, (more) => s.solid(left(5, y, z), rrect(0, -more, 52, h + more, 0), 1.6, 'sheet').list); });
    const f = left(0, 34, z), c = rrect(0, 0, 62, 30, 0), M = { ...MAT.blue, paint: { ...MAT.blue.paint, T: [[0, '#BBD5FF'], [1, '#8DB7FF']] } };
    s.solid(f, c, 6, M);
    s.bands(f, [0, 0], [1, 1], [25, 17, 9], BANDS.map((b) => b));
  } },
  'chart-bar': { label: '图表', draw(s) {
    const t = s.deck(0, 0, 66, 50), z = 3.4, H = 48, a = 4, Y = 46, X = 62;
    s.decal(right(a, Y, z), rrect(0, 0, Y - a, H, 0), [[0, C.grey3], [1, '#CDD2D8']], { op: .8 }); s.decal(left(a, a, z), rrect(0, 0, X - a, H, 0), [[0, '#E4E7EB'], [1, C.grey2]], { op: .8 });
    for (const v of [12, 24, 36]) s.line([[a, Y, z + v], [a, a, z + v], [X, a, z + v]], WHITE, { w: .45 });
    const y = 18, w = 13, d = 18, xs = [7, 26, 45];
    for (const x of xs) s.shadow(top(0, 0, z), rrect(x, y, w, d, 0), [5, 0], { on: t });
    s.slide('bar0', UP, 5, (more) => s.cuboid(xs[0], y, z - more, w, d, 15 + more, 'dark').list);
    s.slide('bar1', UP, 5, (more) => {
      const all = more ? s.cuboid(xs[1] + 1.2, y + 1.2, z - more, w - 2.4, d - 2.4, more, 'blue').list : [];
      for (let i = 0; i < 5; i++) { all.push(...s.cuboid(xs[1], y, z + i * 6, w, d, 4, 'sheet').list); if (i < 4) all.push(...s.cuboid(xs[1] + 1.2, y + 1.2, z + i * 6 + 4, w - 2.4, d - 2.4, 2, 'blue').list); }
      return all;
    });
    s.slide('bar2', UP, 5, (more) => s.cuboid(xs[2], y, z - more, w, d, 43 + more, 'blue').list);
  } },
  mail: { label: '邮件', draw(s) {
    const t = s.deck(-7, 2, 82, 36), z = 3.4, f = left(0, 26, z), W = 68, H = 46;
    s.raw(`<g ${s.inside(t)}>${s.group(() => s.part('mail-pool', () => s.shadow(top(0, 0, z), rrect(0, 17, W, 9, 0), [7, 0])))}</g>`);
    s.part('mail', () => {
    const b = s.solid(f, rrect(0, 0, W, H, 0), 9, 'sheet');
    s.raw(`<g fill="none" stroke="${C.rim}" stroke-width="${s.hair()}">${[[[0, 0], [27, 21]], [[W, 0], [W - 27, 21]]].map((l) => `<path d="${seg(s, f, l)}"/>`).join('')}</g>`);
    const mid = W / 2, drop = 31, flap = (k) => poly([[mid - mid * k, H], [mid, H - drop * k], [mid + mid * k, H]]);
    s.shadow(f, flap(1), [2.2, -2.2], { on: b.face, color: C.b40, op: .55 });
    s.decal(f, flap(1), C.blue, { stroke: C.rim });
    [.74, .5, .26].forEach((k, i) => s.decal(f, flap(k), BANDS[i], { stroke: '#DCE9FF', w: .35 }));
    const h = 2.2, seal = circle(mid + h / 2, H - drop + 4 + h / 2, 5.4);
    s.shadow(f, seal, [h, -h], { on: b.face, color: C.deep, op: .3 }); s.part('seal', () => s.solid(shift(f, h), seal, h, 'dark', { face: C.ink }));
    });
  } },
  settings: { label: '设置', redraw: { gear: wheel }, draw(s) {
    const z = 3.4, hole = circle(0, 0, 16), h = 15, lid = top(0, 0, z + h); s.drum(0, 0, 42);
    s.part('gear', () => wheel(s));
    // The near rim of the hole hides the foot of the axle.
    s.raw(`<g clip-path="url(#${s.def('clipPath', '', `<path d="${s.path(lid, hole)}"/><path d="M-16 -60H16V${-(z + h)}H-16Z"/>`)})">${s.group(() => { s.disc(0, 0, z, 9, h + 6, 'dark'); s.decal(top(0, 0, z + h + 6), circle(0, 0, 3.4), WHITE); })}</g>`);
  } },
  shield: { label: '防护', draw(s) {
    const t = s.drum(26, 20, 35), z = 3.4, F = 7, c = [26, 31];
    // The tip is cut off where the shield goes into its foot.
    const shape = (k, tip) => {
      const P = (u, v) => [c[0] + (u - c[0]) * k, c[1] + (v - c[1]) * k], a = { p: [P(26, 0), P(13, 7), P(1, 17), P(1, 34)] }, b = { p: [P(51, 34), P(51, 17), P(39, 7), P(26, 0)] };
      const l = tip ? cut(a, tip)[1].p : a.p, r = tip ? cut(b, 1 - tip)[0].p : b.p;
      return curve(l[0], l.slice(1), [P(1, 50)], [P(10, 51), P(19, 53), P(26, 58)], [P(33, 53), P(42, 51), P(51, 50)], [P(51, 34)], r.slice(1), ...(tip ? [[l[0]]] : []));
    };
    // With `more`, the tip goes on below the top of the foot.
    const lowest = (b) => Math.min(...b.flatMap((g) => g.p.map((p) => p[1]))), low = lowest(shape(1, .17)), f = left(0, 25, z + F - low);
    const body = (more) => { let a = .001, b = .17; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; lowest(shape(1, m)) < low - more ? a = m : b = m; } return shape(1, b); };
    s.shadow(top(0, 0, z), rrect(11, 12, 30, 16, 0), [8, 0], { on: t });
    const foot = s.cuboid(11, 12, z, 30, 16, F, 'dark');
    s.shadow(top(0, 0, z + F), rrect(20.6, 16, 10.8, 9, 0), [5, 0], { on: foot.face, color: '#0A0E14', op: .6 });
    s.slide('shield', UP, 2.6, (more) => {
    const { face, list } = s.solid(f, body(more), 9, 'blue');
    s.decal(f, shape(.8), BANDS[0], { stroke: '#DCE9FF', w: .35 }); s.decal(f, shape(.6), BANDS[1], { stroke: '#DCE9FF', w: .35 });
    const h = 2.6, P = (u, v) => [26 + (u - 26) * .84 + h / 2, 33 + (v - 32) * .84 + h / 2], tick = poly([P(11.6, 31.6), P(15.2, 35.2), P(22.6, 27.8), P(36.8, 44.4), P(40.6, 41), P(22.9, 20.3)]);
    s.shadow(f, tick, [h, -h], { on: face, color: C.deep, op: .5 }); s.part('tick', () => s.solid(shift(f, h), tick, h, 'sheet'));
    return list;
    });
  } }
};
/** The motions of those that move in a way of their own. */
export const HOVER = {
  server: { play: 790, draw: (_, t) => Object.fromEntries([3, 2, 1, 0].map((i, k) => [`blade${i}`, along(4.6 * bump(t, k * 90, 520))])) },
  database: { hold: [0, 60], draw: ([a, b]) => ({ lid: up(4.2 * a), mid: up(1.8 * b) }) },
  'cloud-upload': { play: 620, draw: (_, t) => { const k = bump(t, 0, 620); return { arrow: up(4 * k), 'arrow-pool': { ...by(.8 * k, -2.6 * k), opacity: n2(1 - .3 * k) } }; } },
  layers: { hold: [0, 70], draw: ([a, b]) => ({ sheet3: up(4.4 * a), sheet2: up(2 * b) }) },
  folder: { hold: [0, 60, 120], draw: (h) => Object.fromEntries(h.map((v, i) => [`paper${i}`, up([4.8, 4, 3.2][i] * v)])) },
  mail: { hold: [0], play: 520, draw: ([h], t) => ({ mail: up(3 * h), 'mail-pool': drift(h * .8), seal: { opacity: n2(1 - .6 * bump(t, 40, 420)) } }) }
};
