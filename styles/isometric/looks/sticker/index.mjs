// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Sticker: one sweep from dark to white across the whole icon, a thick outline around it, and volume told by a few white lines.
import { ICONS as SHARED, REDRAW } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import * as solid from './solid.mjs';
import * as kit from './kit.mjs';
import { ICONS as OWN, HOVER } from './own.mjs';
import { TUNE } from './tune.mjs';
import { flat } from './flat.mjs';

export const label = '贴纸';
export const color = '#303134';
export const motion = (name) => (OWN[name] && HOVER[name]) ?? MOTIONS[name];
const own = (name, id, o) => kit.render(OWN[name], id, o).replace('<svg class="pz"', '<svg class="px"');
// The parts that only change how strong they are, and not where: lamps, signals. A beam of light goes out altogether.
const fades = (name) => {
  const { hold = [], play = 0, loop = 0, draw } = motion(name), seen = {};
  for (const h of [0, 1]) for (let i = 0; i <= 10; i++) for (const [part, v] of Object.entries(draw(hold.map(() => h), (play || loop) * i / 10, {}))) seen[part] = (seen[part] ?? true) && Object.keys(v).join() === 'opacity';
  return Object.keys(seen).filter((part) => seen[part] && part !== 'beam');
};
// What moves stays in the icon, however few details it may keep.
const MOST = 6, tuned = new Map();
const tune = (name) => {
  if (!tuned.has(name)) { const m = motion(name), parts = Object.keys(m.draw((m.hold ?? []).map(() => 1), m.play ? m.play / 2 : (m.loop ?? 0) / 2, {})).filter((n) => !/-(pool|held)$/.test(n)), t = TUNE[name] ?? {}; tuned.set(name, parts.length > MOST ? t : { ...t, on: [...(t.on ?? []), ...parts] }); }
  return tuned.get(name);
};
/** An icon as SVG text. moving: keep the names that motion needs. */
export const render = (name, { id = name, size = 128, primary, moving = false } = {}) => flat(OWN[name] ? own(name, id, { moving }) : solid.render(SHARED[name], { id, moving, tune: tune(name), fades: moving ? fades(name) : undefined }), { size, color: primary });
/** The parts that turn in depth, as functions that give the whole icon with the part at an angle. */
const whole = (name, id) => OWN[name] ? (OWN[name].turns ? { [OWN[name].turns]: (angle) => own(name, `${id}-t`, { moving: true, angle }) } : {}) : Object.fromEntries(Object.entries(REDRAW[name] ?? {}).map(([part, draw]) => [part, solid.turner(SHARED[name], part, draw, { id, tune: tune(name), fades: fades(name) })]));
/** A part lies in the outline and in the artwork: each gets its own half of the icon drawn at the angle. svg: the icon on the page. */
export function turns(name, { id, size, primary }, svg) {
  const made = whole(name, id), redraw = {};
  for (const part of Object.keys(made)) {
    const all = [...svg.querySelectorAll(`[data-n="${part}"]`)], hold = document.createElement('div'); let at, pieces;
    redraw[part] = (angle, el) => {
      if (at !== angle) { at = angle; hold.innerHTML = flat(made[part](angle), { size, color: primary }); pieces = [...hold.querySelectorAll(`[data-n="${part}"]`)].map((e) => e.innerHTML); }
      const i = all.indexOf(el); return (i === all.length - 1 ? hold.querySelector('defs').outerHTML : '') + (pieces[i] ?? '');
    };
  }
  return redraw;
}
