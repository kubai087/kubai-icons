#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Checks isometric icons against the rules of GUIDE.md that can be measured, and draws the sheets
// for the rest.
//
//   node check.mjs [--style soft] [--only name,name] [--with name,name] [--primary #hex] [--no-sheets]
//                  [--icons file] [--out dir]
//
// --style is draft, accent, soft, facet or sticker, several of them, or all. --with adds icons to
// compare with; they show on the sheets and are not measured. --icons adds the ICONS of another file,
// and checks those alone unless --only says otherwise. --no-sheets writes findings.md alone,
// which is quicker for a large set; split one over several runs. Writes to check-out/: findings.md,
// sheet.png, variants.png (other colours, a dark page for soft, 64 and 48 px), frames.png (the motion,
// moment by moment) and hover.html. Exit status: 1 with findings, 3 when there is no browser and
// nothing was measured.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { needChrome, screenshot, evaluate } from './chrome.mjs';
import { Scene, materials, PRESETS } from './kit.mjs';
import { LOOKS } from './looks/index.mjs';
import { lab } from './geometry.mjs';
import { ICONS } from './icons.mjs';
import { MOTIONS } from './motions.mjs';
import { misplaced, crossed } from './order.mjs';
import { asked, cell, start } from './preview.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), { opt, list, names, styles, primary, out } = await asked(process.argv.slice(2)), shown = [...new Set([...names, ...list('--with')])];
needChrome();
fs.mkdirSync(out, { recursive: true });
const findings = [], many = styles.length > 1, report = (icon, rule, text, style) => findings.push({ icon, rule, text, style });

// ---- limits, in units of the 128 canvas and milliseconds
const LIMIT = { blurs: 12, bytes: { soft: 90000, sticker: 72000, facet: 72000, draft: 110000, accent: 110000 }, panes: 1, paneShare: 1 / 3, travel: 5, play: 800, flow: 1400, main: .1, white: .08, black: .01, blackMost: .3, grey: .05, back: .002 };

// ---- the colour
const soft = styles.includes('soft'), [L, a, b] = lab(primary ?? PRESETS.blue), chroma = Math.hypot(a, b);
if (soft && (L < .5 || L > .76)) report('-', 'primary', `Lightness ${L.toFixed(2)}; between 0.50 and 0.76 its light and dark tones both stay clear.`);
if (soft && chroma < .12) report('-', 'primary', `Chroma ${chroma.toFixed(2)}; under 0.12 the body looks grey.`);

// ---- what the markup tells
// What takes the most room in a file that is too large.
const heavy = (svg) => {
  const [what, all] = Object.entries({ 'clip paths': 'clipPath', gradients: '(?:linear|radial)Gradient', filters: 'filter' }).map(([what, tag]) => [what, svg.match(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, 'g')) ?? []]).sort((p, q) => q[1].join('').length - p[1].join('').length)[0], size = all.join('').length;
  return size > svg.length / 5 ? ` ${(size / 1000).toFixed(0)} KB of it are ${what}, ${all.length} of them.` : '';
};
const still = new Set();
let paned = 0;
const room = ({ mat, room: r }) => `${mat} at ${r.map(([a, b], k) => `${'xyz'[k]} ${a.toFixed(0)}–${b.toFixed(0)}`).join(', ')}`;
for (const n of names) {
  for (const { axis, front, back } of misplaced(ICONS[n]).slice(0, 2)) report(n, 'order', `${room(front)} is in front along ${axis}, but drawn before ${room(back)}, which covers it.`);
  for (const { axis, front, back, at } of crossed(ICONS[n], MOTIONS[n]).slice(0, 2)) report(n, 'order', `While it moves, ${Math.round(at * 100)}% of the way, ${room(front)} is in front along ${axis}, but drawn before ${room(back)}, which covers it.`);
  if (soft) { const s = new Scene(n, materials(primary)); ICONS[n].draw(s); s.svg(); if (s.panes > LIMIT.panes) report(n, 'acrylic', `${s.panes} acrylic bodies; ${LIMIT.panes} at most.`, 'soft'); if (s.panes) paned++; }
  for (const style of styles) {
    const svg = LOOKS[style].render(n, { id: n, primary, moving: true }), ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), blurs = (svg.match(/ filter="/g) || []).length, say = (rule, text) => report(n, rule, text, style);
    if (/NaN|undefined|Infinity/.test(svg)) say('markup', 'NaN or undefined in the SVG.');
    if (/ class="(?!ap-shadow)|var\(--|<style/.test(svg)) say('markup', 'It needs a style sheet, and has to stand by itself.');
    if (new Set(ids).size < ids.length) say('markup', 'An id is used twice.');
    for (const [, id] of svg.matchAll(/(?:url\(|href=")#([^)"]+)/g)) if (!ids.includes(id)) say('markup', `Nothing has the id ${id}.`);
    if (style === 'soft' && blurs > LIMIT.blurs) say('cost', `${blurs} blurs; ${LIMIT.blurs} at most, since every frame of the motion draws them again.`);
    if (svg.length > LIMIT.bytes[style]) say('cost', `${(svg.length / 1000).toFixed(0)} KB; ${LIMIT.bytes[style] / 1000} at most.${heavy(svg)}`);

    const motion = LOOKS[style].motion(n), parts = new Set([...svg.matchAll(/data-n="([^"]+)"/g)].map((m) => m[1]));
    if (!motion) { still.add(n); continue; }
    const { hold = [], play = 0, loop = 0, draw } = motion, at = Object.fromEntries([...svg.matchAll(/data-n="([^"]+)" data-at="([^"]+)"/g)].map((m) => [m[1], m[2].split(' ').map(Number)]));
    if (play > (loop ? LIMIT.flow : LIMIT.play)) say('motion', `The gesture takes ${play} ms; ${loop ? LIMIT.flow : LIMIT.play} at most.`);
    if (loop && play && loop < play) say('motion', `It starts again after ${loop} ms, before the gesture of ${play} ms is over.`);
    const moved = {}, faded = {}, turned = new Set(), long = play || loop;
    for (let t = 0; t <= Math.max(long, 20); t += 20) for (const h of [0, 1]) for (const [part, v] of Object.entries(draw(hold.map(() => h), long ? t : 0, at))) {
      const [x, y] = (v.transform?.match(/^translate\(([^)]+)\)$/)?.[1] ?? '0 0').split(' ').map(Number);
      moved[part] = Math.max(moved[part] ?? 0, Math.hypot(x, y)); faded[part] = Math.min(faded[part] ?? 1, v.opacity ?? 1); if (v.angle !== undefined) turned.add(part);
      if (/NaN|undefined/.test(JSON.stringify(v)) || Object.values(v).some(Number.isNaN)) say('motion', `${part} gets NaN.`);
    }
    // A loop has to meet its own start, or it jumps every time round. What turns does so after a part of a turn that looks the same.
    if (loop && !play) { const [p, q] = [.01, loop - .01].map((t) => draw(hold.map(() => 1), t, at)); for (const part in p) for (const k of ['transform', 'opacity']) { const v = [p, q].map((o) => String(o[part][k] ?? '').match(/-?[\d.]+/g)?.map(Number) ?? []); if (!/rotate|matrix/.test(p[part][k] ?? '') && v[0].some((x, i) => Math.abs(x - v[1][i]) > .15) && Math.max(p[part].opacity ?? 1, q[part].opacity ?? 1) > .1 && !/flow|belt|tread|wave|drop|stripe/.test(part)) say('motion', `${part} jumps where the loop starts again.`); } }
    for (const part in moved) {
      if (!parts.has(part) && !(turned.has(part) && style !== 'soft') && !/-(held|pool)$/.test(part)) say('motion', `It moves ${part}, which the icon does not have.`);
      // A belt that runs on, and what goes along and fades on the way, such as air, may go farther.
      if (moved[part] > LIMIT.travel && !(loop && (!play || faded[part] < .1)) && !/-(held|pool)$/.test(part)) say('motion', `${part} travels ${moved[part].toFixed(1)}; ${LIMIT.travel} at most.`);
    }
    for (const part of parts) if (!(part in moved) && !/-(pool|held)$/.test(part)) say('motion', `${part} is named and never moves.`);
  }
}
if (soft && names.length >= 6 && paned / names.length > LIMIT.paneShare) report('-', 'acrylic', `${paned} of ${names.length} icons have acrylic; a third at most.`, 'soft');

// ---- what the picture tells, at rest and through the motion
const cells = (style, size, tag, o = {}, of = shown) => of.map((n) => cell(style, n, { id: `${n}-${style}${tag}`, size, primary, ...o })).join('');
const TIMES = [0, 80, 160, 260, 400, 600, 1200], BASE = '<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#fff;font:500 14px "PingFang SC",sans-serif;color:#3A3F4A}svg{display:block;overflow:visible}</style>';
const measured = evaluate(`${BASE}<div hidden>${styles.map((s) => cells(s, 128, '-m', { shadow: false }, names)).join('')}</div><pre id="out"></pre><script>${start()}
const size = 256, pad = 32, main = ${JSON.stringify([L, a, b])};
const lin = (c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const shot = (svg) => new Promise((done, fail) => { const copy = svg.cloneNode(true); copy.setAttribute('viewBox', '-16 -16 160 160'); copy.setAttribute('width', size + 2 * pad); copy.setAttribute('height', size + 2 * pad); const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size + 2 * pad; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); done(g.getImageData(0, 0, c.width, c.height)); }; img.onerror = () => fail(new Error('image')); img.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(copy)); });
const box = ({ data, width }) => { const b = [1e9, 1e9, -1e9, -1e9]; for (let i = 3; i < data.length; i += 4) if (data[i] > 24) { const x = (i >> 2) % width, y = Math.floor((i >> 2) / width); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x + 1); b[3] = Math.max(b[3], y + 1); } return b.map((v) => +(v / 2 - 16).toFixed(1)); };
const shares = ({ data }) => { const n = { all: 0, main: 0, white: 0, black: 0, grey: 0 }; for (let i = 0; i < data.length; i += 4) { if (data[i + 3] < 250) continue; const [r, g, b] = [0, 1, 2].map((k) => lin(data[i + k] / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s, C = Math.hypot(A, B); n.all++; if (L < .4 && C < .09) n.black++; else if (C > .07) n.main++; else if (L > .86) n.white++; else if (C < .012) n.grey++; } for (const k of ['main', 'white', 'black', 'grey']) n[k] = +(n[k] / n.all).toFixed(3); return n; };
const diff = (p, q) => { let n = 0; for (let i = 0; i < p.data.length; i += 4) if (Math.max(...[0, 1, 2, 3].map((k) => Math.abs(p.data[i + k] - q.data[i + k]))) > 40) n++; return +(n / (size * size)).toFixed(4); };
(async () => { const res = {}; try { for (const m of icons) { const rest = await shot(m.svg), r = { nested: [...m.svg.querySelectorAll('[data-n]')].filter((e) => e.parentNode.closest('[data-n="' + e.dataset.n + '"]')).map((e) => e.dataset.n), rest: box(rest), ...shares(rest), out: box(rest) }; m.set(true); let was = 0; for (const t of ${JSON.stringify(TIMES.slice(1))}) { m.step(t - was); was = t; const b = box(await shot(m.svg)); r.out = [Math.min(r.out[0], b[0]), Math.min(r.out[1], b[1]), Math.max(r.out[2], b[2]), Math.max(r.out[3], b[3])]; r.most = Math.max(r.most || 0, diff(rest, await shot(m.svg))); } m.set(false); for (let k = 0; k < 60 && m.step(100); k++); r.back = diff(rest, await shot(m.svg)); res[m.name + ' ' + m.style] = r; } } catch (e) { res.error = String(e.stack || e); } document.getElementById('out').textContent = JSON.stringify(res); })();</script>`);
if (measured.error) throw new Error(measured.error);
for (const style of styles) for (const n of names) {
  const m = measured[`${n} ${style}`], say = (rule, text) => report(n, rule, text, style);
  if (m.out[0] < 0 || m.out[1] < 0 || m.out[2] > 128 || m.out[3] > 128) say('canvas', `The motion leaves the canvas: ${m.out.join(', ')}.`);
  if (m.back > LIMIT.back) say('motion', `It does not come back to rest: ${(m.back * 100).toFixed(1)}% of the canvas differs.`);
  for (const part of new Set(m.nested)) say('motion', `${part} is named twice, one inside the other, so it moves twice as far.`);
  if (LOOKS[style].motion(n) && !m.most) say('motion', 'Nothing visible moves.');
  if (style !== 'soft') continue;
  if (m.main < LIMIT.main) say('share', `The primary covers ${(m.main * 100).toFixed(0)}%; at least ${LIMIT.main * 100}%.`);
  if (m.white < LIMIT.white) say('share', `White covers ${(m.white * 100).toFixed(0)}%; at least ${LIMIT.white * 100}%.`);
  if (m.black < LIMIT.black || m.black > LIMIT.blackMost) say('share', `Black covers ${(m.black * 100).toFixed(1)}%; between ${LIMIT.black * 100}% and ${LIMIT.blackMost * 100}%.`);
  if (m.grey > LIMIT.grey) say('grey', `${(m.grey * 100).toFixed(1)}% is a grey without hue; ${LIMIT.grey * 100}% at most.`);
}

// ---- the sheets
const row = (title, art, bg = '#fff', ink = '#3A3F4A') => `<section style="background:${bg};color:${ink};padding:14px 24px"><div style="opacity:.7;margin-bottom:6px">${title}</div><div style="display:flex;flex-wrap:wrap;gap:14px">${art}</div></section>`;
const W = 1240, lines = (n, size) => Math.ceil(n / Math.floor((W - 48 + 14) / (size + 14))), rowHeight = (n, size) => 28 + 26 + lines(n, size) * (size + 14);
const captioned = shown.flatMap((n) => styles.map((s) => `<div style="text-align:center">${LOOKS[s].render(n, { id: `${n}-${s}`, size: 276, primary })}<div>${n} ${ICONS[n].label}${many ? ` · ${LOOKS[s].label}` : ''}</div></div>`)).join('');
const all = shown.length * styles.length, wide = many ? styles.length * 290 + 34 : W, colours = Object.entries(PRESETS);
const jobs = {
  'sheet.png': [BASE + row('', captioned), { width: wide, height: 60 + Math.ceil(all / Math.floor((wide - 34) / 290)) * 312, scale: 2 }],
  'variants.png': [BASE + styles.map((s) => colours.map(([p, hex]) => row(`${LOOKS[s].label} · ${p}`, cells(s, 86, `-${p}`, { primary: hex }))).join('') + (s === 'soft' ? row('dark', cells(s, 86, '-d', { dark: true }), '#151A28', '#fff') : '') + row('64px', cells(s, 64, '-64')) + row('48px', cells(s, 48, '-48'))).join(''), { width: W, height: styles.length * (colours.length * rowHeight(shown.length, 86) + rowHeight(shown.length, 64) + rowHeight(shown.length, 48)) + (soft ? rowHeight(shown.length, 86) : 0), scale: 2 }],
  'frames.png': [`${BASE}<div style="display:grid;grid-template-columns:repeat(${TIMES.length + 1},1fr);padding:16px;gap:10px 0;font-size:12px">${[...TIMES.map((t) => `${t} ms`), 'left, 120 ms'].map((t) => `<div style="text-align:center">${t}</div>`).join('')}${names.map((n) => styles.map((s) => [...TIMES, -1].map((t) => cell(s, n, { id: `${n}-${s}-${t}`, size: 148, primary }, '', ` data-t="${t}"`)).join('')).join('')).join('')}</div><script>${start()}
for (const m of icons) { const t = Number(m.cell.dataset.t); if (!t) continue; m.set(true); m.step(t < 0 ? 1200 : t); if (t < 0) { m.set(false); m.step(120); } }</script>`, { width: W, height: 48 + names.length * styles.length * 158, scale: 1 }]
};
if (!process.argv.includes('--no-sheets')) for (const [file, [html, size]] of Object.entries(jobs)) screenshot(html, path.join(out, file), size);
if (!process.argv.includes('--no-sheets')) execFileSync(process.execPath, [path.join(here, 'preview.mjs'), '--only', shown.join(','), '--style', styles.join(','), ...(primary ? ['--primary', primary] : []), ...(opt('--icons') ? ['--icons', opt('--icons')] : []), '--out', out], { stdio: 'ignore' });

const line = (v) => `${v.icon}${v.style && (many || v.style !== 'soft') ? ` (${v.style})` : ''}`;
// The details that the sticker style leaves out, by their number in looks/sticker/tune.mjs; neighbours of a kind go together.
const gone = styles.includes('sticker') ? names.flatMap((n) => {
  const runs = [];
  for (const d of LOOKS.sticker.details(n).filter((d) => !d.kept)) { const last = runs.at(-1); if (last && last.kind === d.kind && last.of.at(-1).i === d.i - 1) last.of.push(d); else runs.push({ kind: d.kind, of: [d] }); }
  const mid = (of, k) => Math.round(of.reduce((sum, d) => sum + d.at[k], 0) / of.length);
  return runs.length ? [`- ${n}: ${runs.map(({ kind, of }) => `${of.length > 1 ? `${of[0].i}–${of.at(-1).i}` : of[0].i} (${kind} at ${mid(of, 0)}, ${mid(of, 1)})`).join('; ')}`] : [];
}) : [];
const table = soft ? names.map((n) => { const m = measured[`${n} soft`], p = (v) => `${(v * 100).toFixed(0)}%`; return `| ${n} | ${p(m.main)} | ${p(m.white)} | ${p(m.black)} | ${(m.grey * 100).toFixed(1)}% | ${m.out.join(', ')} |`; }) : [];
fs.writeFileSync(path.join(out, 'findings.md'), `# Findings\n\n${findings.length ? findings.map((v) => `- **${line(v)}** \`${v.rule}\` ${v.text}`).join('\n') : 'None.'}\n${table.length ? `\n## Measured, in the soft style\n\n| Icon | Primary | White | Black | Grey | Reach with motion |\n| --- | --- | --- | --- | --- | --- |\n${table.join('\n')}\n` : ''}${gone.length ? `\n## Left out in the sticker style\n\nLook whether an icon needs one of these to be recognised; \`on\` in looks/sticker/tune.mjs keeps it. The place is on the 128 canvas.\n\n${gone.join('\n')}\n` : ''}${still.size ? `\nWithout a hover motion: ${[...still].join(', ')}.\n` : ''}`);
for (const v of findings) console.log(`${line(v)}: ${v.rule}: ${v.text}`);
if (gone.length) console.log(`The sticker style leaves out details of ${gone.length} icon(s); findings.md lists them.`);
if (still.size) console.log(`Without a hover motion: ${[...still].join(', ')}.`);
console.log(`${names.length} icon(s) in ${styles.join(', ')}, ${findings.length} finding(s) → ${path.relative(process.cwd(), out) || '.'}`);
process.exitCode = findings.length ? 1 : 0;
