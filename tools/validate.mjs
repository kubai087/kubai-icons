#!/usr/bin/env node
// Checks every icon's metadata and markup. Run directly or through the build.
//
//   node tools/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadIcons, categories, root, releases, styleReleases } from './registry.mjs';
import { checkDirectional } from './directional.mjs';
import { checkKeywords } from './keywords.mjs';
import { ALL as lineIcons } from '../styles/line/icons.mjs';
import { checkStates } from '../styles/line/states.mjs';
import { renderInner } from '../packages/core/src/render.js';

const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validate(icons, badges) {
  const out = [];
  const cats = new Set(categories.map((c) => c.id));
  const seen = new Map();
  for (const ic of icons) {
    const where = ic.base ? `${ic.name} (from ${ic.file})` : ic.file;
    const bad = (msg) => out.push(`${where}: ${msg}`);
    if (!NAME.test(ic.name)) bad('name must be kebab-case: a-z, 0-9 and single hyphens');
    if (seen.has(ic.name)) bad(`name "${ic.name}" is also used by ${seen.get(ic.name)}`);
    seen.set(ic.name, where);
    if (/^\d/.test(ic.name)) bad('name must start with a letter');
    if (typeof ic.zh !== 'string' || !/[㐀-鿿]/.test(ic.zh)) bad('zh must be a Simplified Chinese label');
    if (!cats.has(ic.category)) bad(`unknown category "${ic.category}"`);
    if (!Array.isArray(ic.tags) || !ic.tags.length || ic.tags.some((t) => typeof t !== 'string' || !t.trim())) bad('tags must be a non-empty list of strings');
    if (!ic.base) {
      if (typeof ic.svg !== 'function' || typeof ic.target !== 'function' || typeof ic.draw !== 'function') bad('needs svg(u), target(hover, state) and draw(p, E)');
      for (const v of ic.variants || []) if (!badges.has(v)) bad(`unknown badge "${v}"`);
      if (new Set(ic.variants || []).size !== (ic.variants || []).length) bad('variants repeat a badge');
      const rest = ic.target?.(false, {});
      if (rest && ('c' in rest || 'e' in rest)) bad('target() must not use the parameter names c or e');
    }
    try {
      const a = renderInner(ic, { k: 'v' }), b = renderInner(ic, { k: 'v' }), h = renderInner(ic, { k: 'v', hover: true });
      if (a !== b) bad('markup differs between two builds; remove Date, Math.random or other input');
      for (const m of [a, h]) if (/NaN|undefined|Infinity|\[object/.test(m)) { bad('markup contains NaN, undefined or Infinity'); break; }
    } catch (e) {
      bad(`fails to render: ${e.message}`);
    }
  }
  // The version files may only list existing icons (base icons, for the layered style), each once, under x.y.z versions.
  const namesIn = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
  const checkVersions = (file, from, names) => {
    const known = new Set(names), listed = new Set();
    for (const [version, list] of Object.entries(from)) {
      if (!/^\d+\.\d+\.\d+$/.test(version)) out.push(`${file}: "${version}" is not an x.y.z version`);
      for (const n of list) {
        if (!known.has(n)) out.push(`${file}: "${n}" (${version}) is not an icon`);
        if (listed.has(n)) out.push(`${file}: "${n}" is listed twice`);
        listed.add(n);
      }
    }
  };
  checkVersions('icons/versions.json', releases, icons.filter((ic) => !ic.base).map((ic) => ic.name));
  checkVersions('icons/versions-duotone.json', styleReleases.duotone, namesIn('icons-duotone'));
  checkVersions('icons/versions-line.json', styleReleases.line, namesIn('icons-line'));
  // An icon still being drawn may lack its search words, its place among the icons with two states
  // (styles/line/states.mjs) or those with a direction (icons/directional.json); a pull request
  // must have all three.
  const released = new Set(Object.values(styleReleases.line).flat()), fresh = Object.keys(lineIcons).filter((n) => !released.has(n));
  const words = [...checkKeywords(icons), ...checkStates(lineIcons, { fresh }), ...checkDirectional(icons)], broken = (w) => /^(icons\/|states\.mjs)/.test(w);
  const unfinished = words.filter((w) => !broken(w));
  out.push(...(process.env.CI ? words : words.filter(broken)));
  if (!process.env.CI && unfinished.length) console.warn(`${unfinished.join('\n')}\nCI will require these.`);
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { icons, badges } = await loadIcons();
  const problems = validate(icons, badges);
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log(`${icons.length} icons valid.`);
}
