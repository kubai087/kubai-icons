#!/usr/bin/env node
// Renders images of the README, each for light and dark pages:
//   assets/readme/duotone-{light,dark}.png     a choice of two-tone icons
//   assets/readme/line-{light,dark}.png        line icons, one row for each variant
//   assets/readme/isometric-{light,dark}.webp  isometric icons playing their hover motion, one row for each style
//   assets/readme/sponsor-<name>.svg           the sponsor cards, and the card of an open place, each for both
//
//   node tools/readme-images.mjs [--only duotone,line,isometric,sponsors] [--theme light]
//
// Needs Chrome (CHROME overrides the path), and a connection for the Wix Madefor Text font. The isometric
// icons also need ffmpeg and webpmux (from libwebp).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { screenshot } from '../styles/line/chrome.mjs';
import { ALL } from '../styles/line/icons.mjs';
import { render as line } from '../styles/line/kit.mjs';
import { ICONS } from '../styles/duotone/icons.mjs';
import { render as duotone } from '../styles/duotone/kit.mjs';
import { LOOKS } from '../styles/isometric/looks/index.mjs';
import { cell, start } from '../styles/isometric/preview.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'assets/readme');
const at = process.argv.indexOf('--only');
const only = at >= 0 ? process.argv[at + 1].split(',') : ['duotone', 'line', 'isometric', 'sponsors'];
const themeAt = process.argv.indexOf('--theme');

/** The sponsors with a card, by the name of their icon in site/public/sponsors. */
const SPONSORS = { airfoil: 'Airfoil', lody: 'Lody' };
const OPEN = 'Your product here';
const CARD = 199;

// A picture's dark source follows the system, not the theme chosen on GitHub, so every image has a
// solid fill of its own and reads on both. The fills are those of the tiles in scripts/media.mjs.
const THEMES = {
  light: { fill: '#F2F4F5', ink: '#5A76F2', line: '#5A76F2', body: '#BDC8FA', text: '#1F2328', muted: '#59636E', dash: '#A9B1BC' },
  dark: { fill: '#1E242C', ink: '#B9C6FF', line: '#8FA3FF', body: '#5468C8', text: '#F0F3F6', muted: '#9198A1', dash: '#4A525D' },
};
// The panels are as wide as the tiles in scripts/media.mjs, with the same clear margin and corners.
const WIDE = 1012, MARGIN = 16, ROUND = 22, PANEL = WIDE - 2 * MARGIN;

const DUOTONE = `folder calendar camera lock bell gift message-square image wallet headphones mic mail home search settings heart
map-pin shopping-cart shield-user key lightbulb globe calculator database wifi store archive clock bookmark credit-card trophy crown
rocket puzzle plane cloud-moon umbrella backpack gamepad bot fingerprint flask telescope cactus mushroom cherry muffin planet
folder-plus calendar-check clipboard-check user-check bell-off eye-off search-sparkle image-sparkle chart-bar chart-pie trending-up layers cube git-merge terminal code`.split(/\s+/);
const LINE = 'home search settings bell calendar camera folder mail lock chart-pie map-pin store gift lightbulb cloud-sun rocket'.split(' ');

const ISOMETRIC = 'cloud-upload shield database laptop credit-card camera server-rack conveyor'.split(' ');

const COLS = 16, CELL = 58, ICON = 36, PAD = 24;
const grid = (icons, fill) => `<div style="box-sizing:border-box;width:${PANEL}px;margin:${MARGIN}px;padding:${PAD}px 0;border-radius:${ROUND}px;background:${fill};display:grid;justify-content:center;grid-template-columns:repeat(${COLS},${CELL}px);grid-auto-rows:${CELL}px;place-items:center">${icons.join('')}</div>`;
let id = 0;
const sheet = (icons, fill, file) => shot(grid(icons, fill), file, WIDE, Math.ceil(icons.length / COLS) * CELL + 2 * (PAD + MARGIN));

function shot(body, file, width, height) {
  screenshot(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Wix+Madefor+Text:wght@500;600&display=block">
<style>body{margin:0}svg{display:block}</style>${body}`, path.join(out, file), { width, height, scale: 2, budget: 5000, args: ['--default-background-color=00000000'] });
  console.log(file);
}

/** A sponsor card: the icon and the name, or a dashed card with a plus while the place is open. */
function card(name, icon, t) {
  const mark = icon
    ? `<img src="data:image/webp;base64,${fs.readFileSync(path.join(root, 'site/public/sponsors', `${icon}.webp`), 'base64')}" style="width:32px;height:32px;border-radius:8px">`
    : `<svg width="16" height="16" viewBox="0 0 16 16" stroke="${t.muted}" stroke-width="1.5" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>`;
  return `<div style="box-sizing:border-box;width:${CARD}px;height:60px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:${icon ? 10 : 8}px;
font:${icon ? '600 16px' : '500 14px'}/1 'Wix Madefor Text',sans-serif;color:${icon ? t.text : t.muted};background:${t.fill}${icon ? '' : `;border:1px dashed ${t.dash}`}">${mark}<span>${name}</span></div>`;
}

/** Writes a sponsor card as one SVG that holds the card for light and for dark pages. GitHub takes the image out of a
 *  link around a picture element, which would leave the card without its link, so the SVG picks the theme itself. */
function sponsor(name, icon, file) {
  const images = Object.entries(THEMES).map(([theme, t]) => {
    const png = `sponsor-${file}-${theme}.png`;
    shot(card(name, icon, t), png, CARD, 60);
    const data = fs.readFileSync(path.join(out, png), 'base64'); fs.rmSync(path.join(out, png));
    return `<image class="${theme}" width="${CARD}" height="60" href="data:image/png;base64,${data}"/>`;
  });
  fs.writeFileSync(path.join(out, `sponsor-${file}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD}" height="60" viewBox="0 0 ${CARD} 60"><style>.dark{display:none}@media (prefers-color-scheme:dark){.light{display:none}.dark{display:inline}}</style>${images.join('')}</svg>\n`);
}

/** Joins frames into a looping WebP. After the first, a frame shows only the blocks that changed, so that what stands
 *  still is not compressed again. The blocks around them keep their colours, unseen, or the edges would take on another. */
async function join(files, ms, file, background) {
  const BLOCK = 8, NEAR = 6, plain = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16));
  const frames = await Promise.all(files.map((f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
  const { width, height } = frames[0].info, across = Math.ceil(width / BLOCK), shown = Buffer.from(frames[0].data);
  const block = (i) => Math.floor(i / width / BLOCK) * across + Math.floor((i % width) / BLOCK);
  const beside = (changed, b) => [-across - 1, -across, 1 - across, -1, 1, across - 1, across, across + 1].some((d) => changed[b + d]);
  const parts = frames.map(({ data }, k) => {
    const part = Buffer.from(data), changed = new Uint8Array(across * Math.ceil(height / BLOCK));
    if (k) {
      for (let i = 0, j = 0; j < data.length; i++, j += 4) if ([0, 1, 2].some((c) => Math.abs(data[j + c] - shown[j + c]) > NEAR)) changed[block(i)] = 1;
      for (let i = 0, j = 0; j < data.length; i++, j += 4) {
        const b = block(i); if (changed[b]) { data.copy(shown, j, j, j + 4); continue; }
        part[j + 3] = 0; if (!beside(changed, b)) plain.forEach((v, c) => { part[j + c] = v; });
      }
    }
    return sharp(part, { raw: { width, height, channels: 4 } }).webp({ quality: 72, effort: 5, exact: true, smartSubsample: true }).toFile(`${files[k]}.webp`);
  });
  await Promise.all(parts);
  execFileSync('webpmux', [...files.flatMap((f) => ['-frame', `${f}.webp`, `+${ms}+0+0+0+b`]), '-loop', '0', '-o', file], { stdio: 'ignore' });
}

/** The isometric icons in every style, in the style's own colour. A wave runs over them from the top left: each plays its
 *  hover motion, then goes back to rest, where the loop ends. */
async function isometric(theme, t) {
  const size = 112, pad = 16, scale = 1.5, ms = 40, gap = 80, hold = 1000, rest = 600, styles = Object.keys(LOOKS), cols = ISOMETRIC.length;
  const width = WIDE, height = styles.length * size + 2 * (pad + MARGIN), last = (cols + styles.length - 2) * gap;
  const count = Math.ceil((last + hold + 2400 + rest) / ms), per = Math.floor(14000 / (height * scale));
  const cells = styles.flatMap((style) => ISOMETRIC.map((n) => cell(style, n, { id: `${style}-${n}`, size: 92, ...(style === 'soft' && theme === 'dark' && { dark: true }) })));
  const css = `body{margin:0}svg{display:block}.f{position:relative;z-index:0;box-sizing:border-box;width:${width}px;height:${height}px;padding:${pad + MARGIN}px;display:grid;grid-template-columns:repeat(${cols},1fr);grid-auto-rows:${size}px;place-items:center}
.f::before{content:"";position:absolute;z-index:-1;inset:${MARGIN}px;border-radius:${ROUND}px;background:${t.fill}}`;
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-readme-')), files = [];
  try {
    for (let from = 0; from < count; from += per) {
      // Every frame is a copy of the icons as they stand at its time, with ids of its own.
      const n = Math.min(per, count - from), sheet = path.join(work, `${from}.png`);
      screenshot(`<!doctype html><meta charset="utf-8"><style>${css}</style><div class="f" id="live">${cells.join('')}</div><script>${start()}
const live = document.getElementById('live'), frames = [];
for (let k = 0; k < ${from + n}; k++) {
  icons.forEach((icon, i) => { const t = k * ${ms} - (i % ${cols} + Math.floor(i / ${cols})) * ${gap}; icon.set(t >= 0 && t < ${hold}); if (k) icon.step(${ms}); });
  if (k >= ${from}) frames.push('<div class="f">' + icons.map((icon) => '<div>' + icon.svg.outerHTML.replaceAll(icon.style + '-' + icon.name, icon.style + '-' + icon.name + '-' + k) + '</div>').join('') + '</div>');
}
live.remove(); document.body.insertAdjacentHTML('beforeend', frames.join(''));</script>`, sheet, { width, height: height * n, scale, budget: 5000, args: ['--default-background-color=00000000'] });
      execFileSync('ffmpeg', ['-v', 'error', '-i', sheet, '-vf', `untile=1x${n}`, '-pix_fmt', 'rgba', path.join(work, `${from}-%04d.png`)]);
      for (let i = 1; i <= n; i++) files.push(path.join(work, `${from}-${String(i).padStart(4, '0')}.png`));
    }
    await join(files, ms, path.join(out, `isometric-${theme}.webp`), t.fill);
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
  console.log(`isometric-${theme}.webp`);
}

fs.mkdirSync(out, { recursive: true });
for (const [theme, t] of Object.entries(THEMES)) {
  if (themeAt >= 0 && process.argv[themeAt + 1] !== theme) continue;
  if (only.includes('duotone')) sheet(DUOTONE.map((n) => duotone(ICONS[n], { id: `i${id++}`, size: ICON, a: t.ink, b: t.body })), t.fill, `duotone-${theme}.png`);
  if (only.includes('line')) sheet(['outline', 'line-duo', 'fill', 'solid-tint'].flatMap((variant) => LINE.map((n) => line(ALL[n], { id: `i${id++}`, size: ICON, variant, color: t.line, bg: t.fill }))), t.fill, `line-${theme}.png`);
  if (only.includes('isometric')) await isometric(theme, t);
}
if (only.includes('sponsors')) {
  for (const [icon, name] of Object.entries(SPONSORS)) sponsor(name, icon, icon);
  sponsor(OPEN, null, 'open');
}
