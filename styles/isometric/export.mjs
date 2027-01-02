#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Exports isometric icons as self-contained SVG files, one <name>.svg per icon.
//
//   node export.mjs [--style soft] [--only name,name] [--size 128] [--primary #hex] [--dark]
//                   [--saturation 1] [--inner 1] [--edge 1] [--outer 1]
//                   [--no-shadow] [--hover] [--moving] [--icons file] [--out dir]
//
// --style is draft, accent, soft, facet or sticker; several, or all, go to a folder each. --primary
// takes a hex colour or a preset (blue, orange, violet, green, red), and every other colour follows
// from it; without it each style has its own. --saturation is how strong the
// colours are, from 0 (none) to 1.5. --dark is for dark pages and the soft style: the black
// parts turn slate. --inner, --edge and --outer set how heavy the lines within, the
// bright edges (accent, soft) and the outline (draft, sticker) are, from 0.25 to 2. --no-shadow leaves out the shadow on the ground of the accent style.
// --hover puts the hover motion into the file as CSS: pasted into a page it moves without a script, in
// an <img> it stands still. --moving keeps the names of the parts, which motion.mjs needs. --icons adds
// the ICONS of another file, and exports those alone unless --only says otherwise. Files go to export/
// next to this script unless --out says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICONS } from './icons.mjs';
import { PRESETS } from './kit.mjs';
import { LOOKS, embed } from './looks/index.mjs';
import { take } from './preview.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; }, list = (text) => (text || '').split(',').map((s) => s.trim()).filter(Boolean);
let names = opt('--icons') ? await take(opt('--icons')) : Object.keys(ICONS);
const styles = opt('--style', 'soft') === 'all' ? Object.keys(LOOKS) : list(opt('--style', 'soft')), only = list(opt('--only')); if (only.length) names = only;
for (const n of names) if (!ICONS[n]) throw new Error(`No icon named ${n}.`);
for (const s of styles) if (!LOOKS[s]) throw new Error(`No style named ${s}; there are ${Object.keys(LOOKS).join(', ')}.`);
const given = opt('--primary'), out = path.resolve(opt('--out', path.join(here, 'export'))), o = { primary: PRESETS[given] ?? given, size: Number(opt('--size', 128)), dark: args.includes('--dark'), shadow: !args.includes('--no-shadow'), moving: args.includes('--moving'), inner: Number(opt('--inner', 1)), edge: Number(opt('--edge', 1)), outer: Number(opt('--outer', 1)), saturation: Number(opt('--saturation', 1)) };
for (const k of ['inner', 'edge', 'outer']) if (!(o[k] >= .25 && o[k] <= 2)) throw new Error(`--${k} takes a number from 0.25 to 2.`);
if (!(o.saturation >= 0 && o.saturation <= 1.5)) throw new Error('--saturation takes a number from 0 to 1.5.');
const hover = args.includes('--hover'), still = new Set();
if (hover && o.moving) throw new Error('--hover and --moving exclude each other: one needs no script, the other is for motion.mjs.');

for (const style of styles) {
  const dir = styles.length > 1 ? path.join(out, style) : out; fs.mkdirSync(dir, { recursive: true });
  for (const name of names) {
    // In several styles an icon may end up on one page more than once, where every id has to be its own.
    const moves = hover && LOOKS[style].motion(name), look = { ...o, id: styles.length > 1 && !o.moving ? `${name}-${style}` : name };
    if (hover && !moves) still.add(name);
    fs.writeFileSync(path.join(dir, `${name}.svg`), `${moves ? embed(style, name, look) : LOOKS[style].render(name, look)}\n`);
  }
}
if (still.size) console.log(`Without a hover motion, exported still: ${[...still].join(', ')}.`);
console.log(`${names.length} icon(s) in ${styles.join(', ')}${given ? `, ${given}` : ''}${o.dark ? ', dark' : ''} → ${path.relative(process.cwd(), out) || '.'}`);
