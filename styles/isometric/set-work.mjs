// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The states of a cloud, a file, a folder and other things of software, and more charts.
import { shift, poly, rrect, circle, curve, profile, move, soften } from './geometry.mjs';
import { top, left, right, INK, keyhole, LOW, board, ribbon, raise, bust, page, plus, round, slab, sit, wires, rod, brick, ball, front, emblem, sign, cloudy, foldered, shielded, dated, portrait, tick, times, arrow, star, cog, annular, hoop, padlock, signal, swing, spinning } from './parts.mjs';
import { n2, bump, by, up, along, drift, float, hop, turnTo, tap, stamp, again, turning } from './hover.mjs';

// ---- marks around (0, 0): a list of outlines each
const ALERT = [rrect(-2.7, -3.4, 5.4, 14.4, 2.7), circle(0, -8.4, 3)];
const CHEVRONS = [ribbon([[-5, 8], [-12.6, 0], [-5, -8]], 4.4), ribbon([[5, 8], [12.6, 0], [5, -8]], 4.4)];
const loupe = (r) => [circle(-r * .18, r * .18, r * .62), circle(-r * .18, r * .18, r * .36), ribbon([[r * .32, -r * .32], [r * .74, -r * .74]], r * .28)];
const around = (r, w) => [20, 200].flatMap((a) => { const k = Math.PI / 180, e = (a + 118) * k, c = [r * Math.cos(e), r * Math.sin(e)], t = [-Math.sin(e), Math.cos(e)]; return [hoop(r, w, a, a + 118), poly([[c[0] * 1.42, c[1] * 1.42, .6], [c[0] * .58, c[1] * .58, .6], [c[0] + t[0] * r * .62, c[1] + t[1] * r * .62, .8]])]; });

const scaled = (c, k) => c.map((g) => ({ ...g, p: g.p.map(([u, v]) => [u * k, v * k]) }));

// Puts a mark on a face: `raised` raises each outline by itself, `chip` prints it on a raised disc.
const raised = (marks, mat, on, h) => (s, face, f, c) => marks.forEach((m) => emblem(s, face, f, c, m, mat, on, h));
// Outlines that overlap are given in lists of their own, so that they add up.
const chip = (marks, r = 13, mat = 'white', on = 'main', ink) => (s, face, f, [u, v]) => { emblem(s, face, f, [u, v], circle(0, 0, r), mat, on); for (const list of Array.isArray(marks[0][0]) ? marks : [marks]) s.decal(shift(f, 2.6), list.map((m) => move(m, u + 1.3, v + 1.3)), ink ?? (mat === 'white' ? s.M.C : '#fff')); };

// The cloud floats, and its mark goes with it while it makes a move of its own: x and y on screen, dim: how far it goes out.
const afloat = (x, y) => ({ hold: [0], play: 560, draw: ([h], t) => { const k = bump(t, 0, 560); return { cloud: up(2 * h), 'cloud-pool': drift(h * .7), mark: by(x * k, y * k - 2 * h) }; } });
const onCloud = (label, mark, hover = afloat(-2.1, 1.2), redraw) => ({ label, hover, redraw, draw(s) { const { f, face } = cloudy(s, redraw ? null : undefined), put = () => mark(s, face, f, [29.5, 19.5]); if (redraw) put(); else s.part('mark', put); } });
// A sign on a disc on the cloud that turns within the disc.
const turnedMark = (marks) => (s, angle = 0) => marks.forEach((m) => s.decal(left(2, 33.6, 10), move(spinning(m, -angle), 30.8, 20.8), s.M.C));
const gyre = (marks) => (s, face, f, c) => { emblem(s, face, f, c, circle(0, 0, 14), 'white', 'main'); s.part('sign', () => turnedMark(marks)(s)); };
const onFile = (label, mark, hover = stamp('mark'), head = true) => ({ label, hover, draw(s) { page(s, s.stand(-6, 5.5, 64, 31, 15.5, { h: 5 }), (f, face) => { if (head) { s.decal(f, rrect(9, 55.4, 17, 3.6, 1.8), INK); s.decal(f, rrect(9, 48.6, 11, 3.6, 1.8), s.M.lite.T); }; s.part('mark', () => mark(s, face, f, [26, 25])); }); } });
const onFolder = (label, mark) => ({ label, hover: stamp('mark'), draw(s) { const { f, face } = foldered(s); s.decal(f, rrect(7, 29.4, 13, 3.4, 1.7), INK); s.part('mark', () => mark(s, face, f, [31, 18])); } });
const onShield = (label, mark, hover = stamp('mark')) => ({ label, hover, draw(s) { const { f, face } = shielded(s); s.part('mark', () => mark(s, face, f, [26, 31])); } });
const onUser = (label, mark) => ({ label, hover: stamp('mark'), draw(s) { const { f, face } = portrait(s, { u: -3 }); s.part('mark', () => { raise(s, face, f, circle(21, -17, 11), 'black', 'main', 3.4); s.decal(shift(f, 3.4), move(mark, 21, -17), '#fff'); }); } });
const onDay = (label, mark) => ({ label, hover: stamp('mark'), draw(s) { const { f, face } = dated(s); s.part('mark', () => mark(s, face, f, [34, 23.5])); } });
// The envelope of `mail-*`, with a disc at its corner.
const onMail = (label, mark) => ({ label, hover: stamp('mark'), draw(s) {
  const t = s.stand(-6, 5.5, 86, 31, 15.5, { h: 5 }), f = left(0, 25, 9), b = board(s, t, [0, 25, 74, 50, 8], 9, 'main', { draw: (p, face) => s.raw(`<g clip-path="${s.clip(face)}">${s.group(() => s.decal(p, [ribbon([[-3, -2.4], [29, 26]], 1.1), ribbon([[77, -2.4], [45, 26]], 1.1)], s.M.lite.T))}</g>`) });
  raise(s, b, f, poly([[3, 47.5, 2.5], [37, 17, 6], [71, 47.5, 2.5]]), 'white', 'main', 2.6); s.part('mark', () => { s.form(shift(f, 7), circle(65, 16, 13), 4.4, 'black'); s.decal(shift(f, 7), move(mark, 65, 16), '#fff'); });
} });
const bellBody = (s) => { s.turn(top(0, 0, 14), profile([24, 0], [[24, 3]], [[23.6, 4.4]], [[20.4, 9], [19, 14], [19, 24]], [[19, 38], [11.5, 46], [0, 46]]), 'main', { hatch: true }); rod(s, [0, 0, 58], 4.4, 7, 'white'); };
const bellFoot = (s, t) => s.rest(t, [top(0, 0, 9), circle(0, 0, 21), LOW, 'plain', () => s.disc(0, 0, 9, 21, 5, 'black')]);
// The body of a padlock under a bow. Returns the plane of its face and the face; the middle is at (26, 20).
const padlocked = (s, bow) => { const t = s.stand(-6, 2, 64, 36, 18), f = left(0, 30, 12); let face; sit(s, t, [[26, 19, [40, 20]], () => { const all = s.form(f, rrect(0, 0, 52, 40, 10), 22, 'main', { hatch: 'right' }); face = all[0]; bow(); return all; }]); return { f, face }; };
const BOW = curve([0, 0], [[0, 9]], [[0, 18.4], [7.6, 26], [17, 26]], [[26.4, 26], [34, 18.4], [34, 9]], [[34, 0]], [[25, 0]], [[25, 9]], [[25, 13.5], [21.5, 17], [17, 17]], [[12.5, 17], [9, 13.5], [9, 9]], [[9, 0]], [[0, 0]]);
const node = (s, [x, y], h, m, name) => [[x, y, 9], () => { const all = s.disc(x, y, 9, 9.5, h, m, { hatch: m === 'main' }); s.recess(top(x, y, 9 + h), circle(0, 0, 4.2), 1.6, m, m === 'white' ? s.M.C : '#fff', { shade: m === 'white' ? 'main' : m === 'black' ? 'plain' : 'white' }); return all; }, name, LOW, m === 'black' ? 'plain' : 'white'];

// Parts that turn in space.
const mailboxFlag = swing([4.5, 17, 42], (s) => { s.form(left(0, 17, 32), rrect(3, 10, 3, 25, 1.5), 2, 'black'); s.form(left(0, 17, 32), rrect(3, 25, 15, 10, 2), 2, 'white'); });
export const WORK = {
  'cloud-download': onCloud('下载', raised([arrow(13, 180)]), afloat(0, 3.4)),
  'cloud-check': onCloud('云端正常', raised([move(tick(12), -1, 0)])),
  'cloud-lock': onCloud('云端加密', raised(padlock(1.5).map((c) => move(c, 0, -1)).reverse())),
  'cloud-sync': onCloud('云同步', gyre(around(7.6, 3)), turning('sign', 1400, 180), { sign: turnedMark(around(7.6, 3)) }),
  'cloud-alert': onCloud('云端告警', raised(ALERT)),
  'cloud-backup': onCloud('云备份', chip([[hoop(7.6, 3, -60, 200)], [poly([[-12.4, -1, .8], [-2.4, -1, .8], [-7.4, -8, .8]])], [ribbon([[0, 4.2], [0, -.4], [3.2, -2.2]], 2.2)]], 14)),
  'cloud-cog': onCloud('云端设置', gyre([cog(10.4), circle(0, 0, 3.6)]), turning('sign', 1300, 45), { sign: turnedMark([cog(10.4), circle(0, 0, 3.6)]) }),
  'cloud-x': onCloud('云端断开', raised([times(11, 5.6)])),
  'file-check': onFile('文件通过', raised([tick(15)])),
  'file-plus': onFile('新建文件', raised([plus(0, 0, 12.4, 2.9)])),
  'file-search': onFile('搜索文件', chip(loupe(12), 15)),
  'file-lock': onFile('加密文件', raised(padlock(1.6).map((c) => move(c, 0, -1)).reverse())),
  'file-code': onFile('代码文件', raised(CHEVRONS)),
  'file-archive': { label: '压缩文件', hover: { hold: [0], draw: ([h]) => ({ zip: by(0, 3.4 * h) }) }, draw(s) { page(s, s.stand(-6, 5.5, 64, 31, 15.5, { h: 5 }), (f) => { s.decal(f, Array.from({ length: 9 }, (_, i) => rrect(i % 2 ? 21 : 15.6, 64 - i * 4.6, 5.4, 3.6, .8)), '#fff'); s.part('zip', () => { s.form(shift(f, 2.4), rrect(14.6, 11, 12.8, 17, 4), 2.4, 'white'); s.decal(shift(f, 2.4), rrect(18.6, 14, 4.8, 6, 2), INK); }); }); } },
  'file-audio': { label: '音频文件', hover: { play: 700, draw: (_, t) => Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`bar${i}`, up(2.6 * bump(t, i * 80, 340))])) }, draw(s) { page(s, s.stand(-6, 5.5, 64, 31, 15.5, { h: 5 }), (f, face) => [12, 24, 16, 30, 14].forEach((h, i) => s.part(`bar${i}`, () => emblem(s, face, f, [9.4 + i * 8.2, 26], rrect(-2.2, -h / 2, 4.4, h, 2.2), i === 3 ? 'black' : 'white', 'main', 1.8)))); } },
  'file-video': onFile('视频文件', chip([poly([[-4, -7.4, 1.6], [-4, 7.4, 1.6], [8, 0, 1.6]])], 15)),
  'file-warning': onFile('文件异常', (s, face, f, [u, v]) => { emblem(s, face, f, [u, v], poly([[0, 16, 4], [17, -13, 4], [-17, -13, 4]])); s.decal(shift(f, 2.6), [rrect(u, v - 3, 3.4, 10, 1.7), circle(u + 1.7, v - 7, 2)], INK); }, stamp('mark')),
  'file-down': onFile('导出文件', raised([arrow(13, 180)]), tap('mark', 0, 3.4, 560)),
  'file-spreadsheet': onFile('表格', (s, face, f, [u, v]) => { emblem(s, face, f, [u, v], rrect(-18, -15, 36, 30, 4)); const g = shift(f, 2.6), a = u - 16.7, b = v - 13.7; s.decal(g, rrect(a + 2.4, b + 20, 31.2, 7, 1.6), INK); s.decal(g, Array.from({ length: 6 }, (_, i) => rrect(a + 2.4 + (i % 3) * 10.6, b + 11 - Math.floor(i / 3) * 8.6, 9.8, 7, 1.4)), s.M.lite.L); s.decal(g, rrect(a + 13, b + 11, 9.8, 7, 1.4), s.M.C); }),
  files: { label: '多个文件', hover: { hold: [0], draw: ([h]) => ({ back: up(4 * h) }) }, draw(s) {
    const t = s.stand(-4, 0, 74, 46, 20, { h: 5 }), edge = poly([[0, 0, 7], [0, 62, 7], [30, 62, 3], [46, 46, 3], [46, 0, 7]]); s.part('back', () => { s.form(left(16, 14, 9), edge, 6, 'white'); s.form(shift(left(16, 14, 9), 1.2), poly([[30, 61, 1], [30, 46, 4], [45, 46, 1]]), 1.2, 'lite'); }); sit(s, t, [[24, 31, [42, 7]], () => s.form(left(1, 35, 9), edge, 8, 'main', { hatch: 'right' })]); const f = left(1, 35, 9); s.form(shift(f, 1.4), poly([[30, 61, 1], [30, 46, 4], [45, 46, 1]]), 1.4, 'white'); s.decal(f, rrect(9, 46, 15, 3.8, 1.9), INK); s.decal(f, [rrect(9, 32, 26, 3.4, 1.7), rrect(9, 23, 26, 3.4, 1.7), rrect(9, 14, 17, 3.4, 1.7)], '#fff');
  } },
  'folder-check': onFolder('归档完成', raised([tick(13)])),
  'folder-lock': onFolder('加密文件夹', raised(padlock(1.4).map((c) => move(c, 0, -1)).reverse())),
  'folder-plus': onFolder('新建文件夹', raised([plus(0, 0, 11, 2.7)])),
  'folder-search': onFolder('搜索文件夹', chip(loupe(11), 13.4)),
  'folder-open': { label: '打开的文件夹', hover: { hold: [0], draw: ([h]) => ({ sheets: up(4.4 * h) }) }, draw(s) {
    const t = s.stand(-6, -6, 78, 58, 20, { h: 5 }); sit(s, t, [[31, 16, [56, 26]], () => s.form(left(0, 10, 9), poly([[0, 0, 5], [62, 0, 5], [62, 46, 7], [34, 46, 4], [28, 54, 4], [0, 54, 7]]), 8, 'main', { hatch: 'right' })]); s.part('sheets', () => { s.form(left(8, 14, 12), rrect(0, 0, 44, 46, 5), 3, 'lite'); s.form(left(5, 19, 11), rrect(0, 0, 50, 42, 5), 3, 'white'); s.decal(left(5, 19, 11), [rrect(7, 32, 22, 3.4, 1.7)], INK); }); s.form({ ...left(0, 27, 9), n: [0, .966, -.26], v: [0, .26, .966] }, rrect(0, 0, 62, 37, 7), 5, 'main', { hatch: [] }); s.decal({ ...left(0, 27, 9), n: [0, .966, -.26], v: [0, .26, .966] }, rrect(8, 7, 20, 4, 2), '#fff');
  } },
  'shield-alert': onShield('安全告警', raised(ALERT.map((c) => scaled(c, 1.25))), stamp('mark')),
  'shield-user': onShield('账号安全', (s, face, f, [u, v]) => { emblem(s, face, f, [u, v], circle(0, 0, 17)); s.decal(shift(f, 2.6), bust(u - 9.7, v - 9.4, 22), s.M.C); }),
  'shield-plus': onShield('增强防护', raised([plus(0, 0, 14, 3.6)])),
  'user-check': onUser('用户已认证', tick(6.6)),
  'user-minus': onUser('移除用户', rrect(-5.6, -1.7, 11.2, 3.4, 1.7)),
  'calendar-check': onDay('日程完成', raised([tick(14)], 'main', 'white')),
  'calendar-plus': onDay('添加日程', raised([plus(0, 0, 12.4, 3)], 'main', 'white')),
  'calendar-x': onDay('取消日程', raised([times(11.4, 5.8)], 'black', 'white')),
  'calendar-clock': onDay('定时日程', chip([ribbon([[0, 8.6], [0, 0], [6, -3.6]], 3)], 15.6, 'main', 'white')),
  'mail-check': onMail('邮件已读', tick(7.6)),
  'mail-plus': onMail('写邮件', plus(0, 0, 7, 1.8)),
  mailbox: { label: '信箱', redraw: { flag: mailboxFlag }, hover: turnTo('flag', -14), draw(s) {
    const t = slab(s, 78, 58, 24); sit(s, t, [[0, 0, 7], () => rod(s, [0, 0, 9], 5, 24, 'black'), undefined, LOW, 'plain']); s.form(right(28, 0, 32), curve([-15, 0], [[-15, 15]], [[-15, 24], [-8, 30], [0, 30]], [[8, 30], [15, 24], [15, 15]], [[15, 0]], [[-15, 0]]), 56, 'main', { hatch: [] }); const g = right(28, 0, 32); s.recess(g, curve([-11.6, 3], [[-11.6, 15]], [[-11.6, 22], [-6, 26.6], [0, 26.6]], [[6, 26.6], [11.6, 22], [11.6, 15]], [[11.6, 3]], [[-11.6, 3]]), 4, 'main', INK, { shade: 'plain' }); s.form(shift(g, 2), rrect(-8, 4.4, 16, 11, 2), 3, 'white'); s.decal(shift(g, 2), ribbon([[-6, 13.6], [0, 9], [6, 13.6]], 1.6), s.M.C); s.part('flag', () => mailboxFlag(s)); s.decal(left(0, 15, 32), rrect(-22, 7, 17, 3.4, 1.7), s.M.lite.T);
  } },
  'bell-ring': { label: '响铃提醒', hover: again({ play: 800, draw: (_, t) => { const a = t >= 800 ? 0 : Math.sin(t / 800 * Math.PI * 4) * (1 - t / 800); return { bell: { transform: `rotate(${n2(3 * a)} 0 -12)` }, wave: { opacity: n2(1 - .6 * bump(t, 40, 420)) } }; } }, 500), draw(s) { const t = s.plinth(0, 0, 31); bellFoot(s, t); s.part('bell', () => bellBody(s)); s.part('wave', () => signal(s, left(0, 0, 45), [40, 49], [s.M.C, s.M.lite.L], { half: 13 }));  } },
  'lock-open': { label: '已解锁', hover: { hold: [0], draw: ([h]) => ({ bow: { transform: `translate(0 ${n2(-3 * h)})` } }) }, draw(s) { const { f, face } = padlocked(s, () => s.part('bow', () => s.form(left(9, 24, 60), curve([0, 1], [[0, 9]], [[0, 18.4], [7.6, 26], [17, 26]], [[26.4, 26], [34, 18.4], [34, 9]], [[34, -8]], [[25, -8]], [[25, 9]], [[25, 13.5], [21.5, 17], [17, 17]], [[12.5, 17], [9, 13.5], [9, 9]], [[9, 1]], [[0, 1]]), 10, 'black'))); emblem(s, face, f, [26, 20], circle(0, 0, 12.5), 'white', 'main', 3); s.recess(shift(f, 3), keyhole(27.5, 24, 5, 2.5, 11.4), 1.8, 'white', INK, { shade: 'plain' }); } },
  'combination-lock': { label: '密码锁', hover: { play: 640, draw: (_, t) => Object.fromEntries([0, 1, 2].map((i) => [`wheel${i}`, by(0, 2.2 * bump(t, i * 110, 360))])) }, draw(s) { const { f } = padlocked(s, () => s.form(left(9, 24, 52), BOW, 10, 'black')); s.recess(f, rrect(6, 9, 40, 22, 5), 2, 'main', INK, { shade: 'plain' }); [0, 1, 2].forEach((i) => s.part(`wheel${i}`, () => { s.form(shift(f, .6), rrect(8.6 + i * 12, 11, 10.6, 18, 3), 2, i === 1 ? 'lite' : 'white'); s.decal(shift(f, .6), rrect(12.6 + i * 12, 16, 2.6, 8, 1.3), i === 1 ? '#fff' : s.M.C); })); } },
  'git-merge': { label: '合并分支', hover: float('node0', 'node1', 'node2'), draw(s) { const t = slab(s, 64, 80, 23); wires(s, s.M.C, 4.4, [[-15, -25], [-15, 25]], [[-15, -14], [-12, -2], [-4, 6], [15, 8]]); sit(s, t, node(s, [-15, -25], 13, 'black', 'node0'), node(s, [16, 8], 13, 'main', 'node1'), node(s, [-15, 25], 13, 'white', 'node2')); } },
  'git-pull-request': { label: '合并请求', hover: float('node0', 'node1', 'node2'), draw(s) { const t = slab(s, 64, 80, 23); wires(s, s.M.C, 4.4, [[-15, -25], [-15, 25]], [[16, 25], [16, -14], [12, -22], [-1, -24]], [[6, -30], [-1, -24], [6, -18]]); sit(s, t, node(s, [-15, -25], 13, 'white', 'node0'), node(s, [-15, 25], 13, 'black', 'node1'), node(s, [16, 25], 22, 'main', 'node2')); } },
  'chart-donut': { label: '环形图', hover: float('piece'), draw(s) { const t = round(s, 39), q = (from, to, h, m, name) => [[0, 0, 1], () => s.form(top(0, 0, 9 + h), soften(annular(32, 15, from, to), 1.6), h, m, { hatch: m === 'main' ? 'right' : [] }), name, LOW, m === 'black' ? 'plain' : 'white']; sit(s, t, q(182, 268, 7, 'black'), q(-88, 2, 10, 'lite'), q(92, 178, 10, 'white'), q(6, 88, 14, 'main', 'piece')); } },
  'chart-gantt': { label: '甘特图', hover: { hold: [0, 60, 120], draw: (h) => Object.fromEntries(h.map((v, i) => [`bar${i}`, along(3 * v)])) }, draw(s) { const t = slab(s, 92, 36, 18); sit(s, t, [[0, 2, [64, 10]], () => front(s, [-38, 6, 9], rrect(0, 0, 76, 58, 9), 10, 'white')]); const f = left(-38, 6, 9); s.decal(f, [20, 38, 56].map((u) => rrect(u - .6, 7, 1.2, 44, .6)), s.M.white.right[1]); [[7, 41, 30, 'black'], [18, 26, 44, 'main'], [36, 11, 33, 'main']].forEach(([u, v, w, m], i) => s.part(`bar${i}`, () => s.form(shift(f, 2), rrect(u + 1, v + 1, w, 9, 4.5), 2, m))); } },
  'chart-scatter': { label: '散点图', hover: hop('dot0', 'dot1', 'dot2', 'dot3'), draw(s) { const t = slab(s, 84, 84, 20); s.decal(top(0, 0, 9), [-18, 0, 18].flatMap((v) => [rrect(-33, v - .6, 66, 1.2, .6), rrect(v - .6, -33, 1.2, 66, .6)]), s.M.white.right[1]); brick(s, [-34, 0, 9], [4, 70, 3], 1, 'black'); brick(s, [0, 34, 9], [70, 4, 3], 1, 'black'); [[18, -19, 10, 'main'], [-15, -12, 6, 'lite'], [4, 3, 8, 'black'], [-16, 17, 7, 'main'], [22, 14, 6, 'white']].forEach(([x, y, r, m], i) => s.part(`dot${Math.min(3, i)}`, () => ball(s, [x, y, 9], r, m))); } },
  bookmark: { label: '书签', hover: stamp('mark'), draw(s) { const t = slab(s, 64, 38, 19); sit(s, t, [[0, 0, [36, 11]], () => front(s, [0, 6, 9], poly([[-22, 0, 3], [-22, 68, 8], [22, 68, 8], [22, 0, 3], [0, 15, 4]]), 12, 'main')]); const f = left(0, 6, 9), face = s.path(f, [poly([[-22, 0, 3], [-22, 68, 8], [22, 68, 8], [22, 0, 3], [0, 15, 4]])]); s.part('mark', () => { emblem(s, face, f, [0, 42], circle(0, 0, 15.4)); s.decal(shift(f, 2.6), move(star(10), 1.3, 43.3), INK); }); } },
  info: { label: '信息', hover: stamp('mark'), draw(s) { const { f, face } = sign(s, circle(0, 0, 31)); s.part('mark', () => { emblem(s, face, f, [0, 15], circle(0, 0, 4.4)); emblem(s, face, f, [0, -5], rrect(-4, -12.6, 8, 25.2, 4)); }); } },
};
