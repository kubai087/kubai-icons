#!/usr/bin/env node
// Icons that are mirrored in a right-to-left page (icons/directional.json), and the stylesheet
// that mirrors them: kubai-icons/rtl.css. An icon is listed under "mirror" when it points along
// the line of reading, and under "keep" when its name says a direction but it stays as it is,
// each with the reason.
//
//   node tools/directional.mjs       checks the lists and prints the icons that are mirrored
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadIcons, root } from './registry.mjs';
import { everyIcon } from './keywords.mjs';
import { STATES } from '../styles/line/states.mjs';

/** Words in a name that say the icon may have a direction. */
const SUSPECT = /(^|-)(left|right|back|backspace|forward|forwarded|forwarding|backup|prev|previous|next|reply|undo|redo|send|log-in|log-out|import|export|external|share|indent|outdent|list|sidebar|volume|speaker|trending|skip|step|rewind|rollback)(-|$)/;
/** Badges that read the same mirrored, so a layered icon that carries one is mirrored with its base. */
const EVEN = new Set(['alert', 'cog', 'down', 'heart', 'info', 'lock', 'minus', 'plus', 'sparkle', 'star', 'up', 'x', 'off']);

export const loadDirectional = () => JSON.parse(fs.readFileSync(path.join(root, 'icons/directional.json'), 'utf8'));
const namesIn = (groups) => groups.flatMap((g) => g.icons);

/** What is wrong with the lists, and the icons whose names say a direction that neither list decides. */
export function checkDirectional(layered, lists = loadDirectional()) {
  const out = [], all = everyIcon(layered), seen = new Set();
  for (const [list, groups] of Object.entries(lists)) for (const { why, icons } of groups) {
    if (!why) out.push(`icons/directional.json: a group of "${list}" needs its reason in "why"`);
    for (const n of icons) {
      if (!all.has(n)) out.push(`icons/directional.json: "${n}" is not an icon`);
      if (seen.has(n)) out.push(`icons/directional.json: "${n}" is listed twice`);
      seen.add(n);
    }
  }
  for (const [name, { base }] of all) if (!base && !seen.has(name) && SUSPECT.test(name)) out.push(`${name}: decide whether it is mirrored in right-to-left pages: add it to "mirror" or "keep" in icons/directional.json`);
  return out;
}

/** Every mirrored name: the listed icons, the layered ones with an even badge, and toggles whose two states are both mirrored. */
export function mirrored(layered, { mirror } = loadDirectional()) {
  const names = new Set(namesIn(mirror));
  for (const ic of layered) if (ic.base && names.has(ic.base) && EVEN.has(ic.badge)) names.add(ic.name);
  for (const [name, { off, on }] of Object.entries(STATES)) if (names.has(off) && names.has(on)) names.add(`${name}-toggle`);
  return [...names].sort();
}

/**
 * kubai-icons/rtl.css. The motion is drawn inside the icon, so it is mirrored with it. The rule
 * weighs as little as one pseudo-class, so a page's own transform on an icon wins.
 */
export const rtlCss = (names) => `/* Mirrors the icons that point along the line of reading, where the text runs right to left.
   The class kubai-keep leaves an icon as it is; kubai-mirror mirrors any other one. */
:where(.kubai-mirror,${names.map((n) => `.kubai-icon-${n}`).join(',')}):where(:not(.kubai-keep)):dir(rtl){transform:scaleX(-1)}
`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { icons } = await loadIcons(), problems = checkDirectional(icons);
  if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
  console.log(mirrored(icons).join(' '));
}
