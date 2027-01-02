// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Sticker: one sweep from dark to white across the whole icon, a dark outline around it, and volume told by a few white lines.
import { ICONS as SHARED, REDRAW } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import * as solid from './solid.mjs';
import * as kit from './kit.mjs';
import { ICONS as OWN, HOVER } from './own.mjs';
import { TUNE } from './tune.mjs';
import { flat } from './flat.mjs';
import { saturate } from '../color.mjs';
import { slim } from '../slim.mjs';

export const label = '贴纸';
export const color = '#484A51';
/** The lines whose weight can be set. */
export const lines = ['inner', 'outer'];
export const motion = (name) => (OWN[name] && HOVER[name]) ?? MOTIONS[name];
const own = (name, id, o) => kit.render(OWN[name], id, o).replace('<svg class="pz"', '<svg class="px"');
// The parts that only change how strong they are, and not where: lamps, signals. A beam of light goes out altogether.
const fades = (name) => {
  const { hold = [], play = 0, loop = 0, draw } = motion(name) ?? {}, seen = {};
  if (draw) for (const h of [0, 1]) for (let i = 0; i <= 10; i++) for (const [part, v] of Object.entries(draw(hold.map(() => h), (play || loop) * i / 10, {}))) seen[part] = (seen[part] ?? true) && Object.keys(v).join() === 'opacity';
  return Object.keys(seen).filter((part) => seen[part] && part !== 'beam');
};
// What moves stays in the icon, however few details it may keep.
const MOST = 6, tuned = new Map();
const tune = (name) => {
  if (!tuned.has(name)) { const m = motion(name), parts = !m ? [] : Object.keys(m.draw((m.hold ?? []).map(() => 1), m.play ? m.play / 2 : (m.loop ?? 0) / 2, {})).filter((n) => !/-(pool|held)$/.test(n)), t = TUNE[name] ?? {}; tuned.set(name, parts.length > MOST ? t : { ...t, on: [...(t.on ?? []), ...parts] }); }
  return tuned.get(name);
};
/** What the groups of a part hold. */
function named(svg, part) {
  const open = [], found = [];
  for (const m of svg.matchAll(/<g\b([^>]*?)(\/?)>|<\/g>/g)) {
    if (m[0] === '</g>') { const g = open.pop(); if (g.at !== undefined) found[g.at] = svg.slice(g.from, m.index); } else if (!m[2]) { const mine = m[1].includes(`data-n="${part}"`); open.push({ from: m.index + m[0].length, at: mine ? found.push('') - 1 : undefined }); }
  }
  return found;
}
/** Whether there is an icon of this name. */
export const has = (name) => Object.hasOwn(SHARED, name);
/** An icon as SVG text. moving: keep the names that motion needs. saturation: how strong the colours are, 1 as drawn. inner, outer: how heavy the lines within and the outline are, 1 as drawn. */
export const render = (name, { id = name, size = 128, primary, saturation, inner, outer, moving = false } = {}) => slim(saturate(flat(OWN[name] ? own(name, id, { moving }) : solid.render(SHARED[name], { id, moving, tune: tune(name), fades: moving ? fades(name) : undefined }), { size, color: primary, inner, outer }).replace(/ role="img" aria-label="[^"]*"/, '').replace('<svg ', `<svg width="${size}" height="${size}" `), saturation));
/** What an icon has for details, and which of them stay: see tune.mjs. An icon drawn for this style alone has none to choose from. */
export const details = (name) => OWN[name] ? [] : solid.details(SHARED[name], { tune: tune(name) });
/** The parts that turn in depth, as functions that give the whole icon with the part at an angle. */
const whole = (name, id) => OWN[name] ? (OWN[name].turns ? { [OWN[name].turns]: (angle) => own(name, `${id}-t`, { moving: true, angle }) } : {}) : Object.fromEntries(Object.entries(REDRAW[name] ?? {}).map(([part, draw]) => [part, solid.turner(SHARED[name], part, draw, { id, tune: tune(name), fades: fades(name) })]));
/** A part lies in the outline and in the artwork: each gets its own half of the icon drawn at the angle. svg: the icon on the page. */
export function turns(name, { id, size, primary, saturation, inner, outer }, svg) {
  const made = whole(name, id), redraw = {};
  for (const part of Object.keys(made)) {
    const all = [...svg.querySelectorAll(`[data-n="${part}"]`)], hold = document.createElement('div'); let at, pieces;
    redraw[part] = (angle, el) => {
      if (at !== angle) { at = angle; hold.innerHTML = saturate(flat(made[part](angle), { size, color: primary, inner, outer }), saturation); pieces = [...hold.querySelectorAll(`[data-n="${part}"]`)].map((e) => e.innerHTML); }
      const i = all.indexOf(el); return (i === all.length - 1 ? hold.querySelector('defs').outerHTML : '') + (pieces[i] ?? '');
    };
  }
  return redraw;
}
/** The same as text, for embed.mjs: a part at an angle, once for each of its groups in the file. */
export const frames = (name, { id, size, primary, saturation, inner, outer }) => Object.fromEntries(Object.entries(whole(name, id)).map(([part, made]) => [part, (angle, els) => {
  const art = saturate(flat(made(angle), { size, color: primary, inner, outer }), saturation), all = named(art, part), defs = art.match(/<defs>[\s\S]*?<\/defs>/)?.[0] ?? '';
  return els.map((_, i) => (i === els.length - 1 ? defs : '') + (all[i] ?? ''));
}]));
