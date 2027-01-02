#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Builds hover.html, one file with every icon playing its motion under the pointer.
//
//   node preview.mjs [--style soft] [--only name,name] [--primary #hex] [--dark] [--icons file] [--out dir]
//
// With several styles, or all, an icon shows in each of them side by side. --icons adds the ICONS of
// another file, and shows those alone unless --only says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LOOKS, add } from './looks/index.mjs';
import { ICONS } from './icons.mjs';
import { PRESETS } from './kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), inHere = (file) => path.relative(here, file).split(path.sep).join('/');

let extra;
/** Adds the ICONS of another file to the set, also on the pages built here. Returns their names. */
export async function take(file) {
  const full = path.resolve(file), { ICONS: own } = await import(pathToFileURL(full).href);
  if (!own) throw new Error(`${file} has no export named ICONS.`);
  add(own); extra = inHere(full); return Object.keys(own);
}

/** The given modules of this folder and what they need, as one plain script, so that a page opened from disk
 *  can run them. It reads the import and export forms used here and no others. */
export function bundle(...entries) {
  const done = new Set(), out = [], pairs = (list) => list.replace(/ as /g, ': ');
  const add = (file) => {
    if (done.has(file)) return;
    done.add(file);
    const names = [], from = (to) => { const key = inHere(path.resolve(here, path.dirname(file), to)); add(key); return `modules['${key}']`; };
    const code = fs.readFileSync(path.join(here, file), 'utf8')
      .replace(/^import \{([^}]*)\} from '([./][^']+)';/gm, (_, list, to) => `const {${pairs(list)}} = ${from(to)};`)
      .replace(/^import \* as (\w+) from '([./][^']+)';/gm, (_, name, to) => `const ${name} = ${from(to)};`)
      .replace(/^export \{([^}]*)\} from '([./][^']+)';/gm, (_, list, to) => { const all = list.split(',').map((s) => s.trim().split(' as ')).filter(([a]) => a); names.push(...all.map(([a, b = a]) => b)); return `const {${all.map((p) => p.join(': ')).join(', ')}} = ${from(to)};`; })
      .replace(/^export \{([^}]*)\};/gm, (_, list) => { names.push(...list.split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.split(' as ').reverse().join(': '))); return ''; })
      .replace(/^export (const|let|function|class) (\w+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}`; });
    if (/^(import|export) /m.test(code)) throw new Error(`${file}: a form of import or export that bundle() does not read.`);
    out.push(`modules['${file}'] = (() => {\n${code}\nreturn { ${names.join(', ')} };\n})();`);
  };
  entries.forEach(add);
  return `const modules = {};\n${out.join('\n')}`.replaceAll('</script', '<\\/script');
}

/** One icon as a cell of a page that start() sets in motion. o: what the style's render() takes, with an id of its own. */
export const cell = (style, name, o, more = '', attrs = '') => `<div data-icon="${name}" data-style="${style}" data-o="${JSON.stringify(o).replaceAll('"', '&quot;')}"${attrs}>${LOOKS[style].render(name, { ...o, moving: true })}${more}</div>`;
/** The script that starts the motion of every cell. */
export const start = () => `(() => {
${bundle('looks/index.mjs', ...(extra ? [extra] : []))}
const { start } = modules['looks/index.mjs'];${extra ? `\nmodules['looks/index.mjs'].add(modules['${extra}'].ICONS);` : ''}
window.icons = [...document.querySelectorAll('[data-icon]')].map((cell) => {
  const { icon: name, style, o } = cell.dataset, svg = cell.querySelector('svg'), icon = start(svg, style, name, JSON.parse(o));
  cell.addEventListener('pointerenter', () => icon.hover(true)); cell.addEventListener('pointerleave', () => icon.hover(false));
  return Object.assign(icon, { name, style, cell, svg });
});
})();`;
/** The styles and icons that arguments ask for. */
export async function asked(args) {
  const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; }, list = (name, fallback) => (opt(name, fallback) || '').split(',').map((s) => s.trim()).filter(Boolean);
  const own = opt('--icons') ? await take(opt('--icons')) : null, only = list('--only'), names = only.length ? only : own ?? Object.keys(ICONS), styles = opt('--style') === 'all' ? Object.keys(LOOKS) : list('--style', 'soft'), given = opt('--primary');
  for (const n of [...names, ...list('--with')]) if (!ICONS[n]) throw new Error(`No icon named ${n}.`);
  for (const s of styles) if (!LOOKS[s]) throw new Error(`No style named ${s}; there are ${Object.keys(LOOKS).join(', ')}.`);
  return { opt, list, names, styles, primary: PRESETS[given] ?? given, out: path.resolve(opt('--out', path.join(here, 'check-out'))) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), { names, styles, primary, out } = await asked(args), dark = args.includes('--dark');
  // A large set gets smaller cells and no second row; what is off screen is not rendered.
  const count = names.length * styles.length, many = count > 64, each = styles.length;
  const cells = (size, tag) => names.map((n) => styles.map((s, i) => cell(s, n, { id: `${n}-${s}${tag}`, size, primary, dark }, tag ? '' : `<span>${i ? LOOKS[s].label : ICONS[n].label}</span>`)).join('')).join('');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'hover.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>2.5D 悬停动效</title>
<style>*{box-sizing:border-box}body{margin:0;background:${dark ? '#151A28' : '#fff'};color:${dark ? '#DDE2EC' : '#3A3F4A'};font:500 15px "PingFang SC",system-ui,sans-serif}main{max-width:${many ? 1360 : 1120}px;margin:auto;padding:28px 24px 48px}
[data-icon]{content-visibility:auto;contain-intrinsic-size:auto ${many ? 170 : 240}px}
svg{display:block;overflow:visible;max-width:100%;height:auto;will-change:transform}header{display:flex;justify-content:flex-end;margin-bottom:8px}button{font:inherit;color:#3A3F4A;background:#F1F3F8;border:0;border-radius:10px;padding:9px 16px;cursor:pointer}button:hover{background:#E6EAF2}
.big{display:grid;grid-template-columns:repeat(${each > 1 ? `${each},1fr` : many ? 'auto-fill,minmax(148px,1fr)' : '4,1fr'});gap:${many ? 12 : 20}px 0}.small{display:flex;flex-wrap:wrap;margin-top:36px;gap:12px}[data-icon]{min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px}</style>
<main><header><button type="button">全部播放一次</button></header><div class="big">${cells(many ? 128 : 200, '')}</div>${many ? '' : `<div class="small">${cells(64, '-s')}</div>`}</main>
<script>${start()}
document.querySelector('button').addEventListener('click', () => icons.filter((m) => { const r = m.svg.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).forEach((m, i) => setTimeout(() => { m.hover(true); setTimeout(() => m.hover(false), 1300); }, i % ${count} * 90)));</script></html>`);
  console.log(`${names.length} icon(s) in ${styles.join(', ')} → ${path.relative(process.cwd(), path.join(out, 'hover.html'))}`);
}
