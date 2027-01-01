// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Facet: sharp edges, one clean gradient a face, hairlines and flat shadows.
import { ICONS as SHARED, REDRAW } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import { Blue, C, finish, render as draw, tint } from './kit.mjs';
import { ICONS as OWN, HOVER } from './own.mjs';

export const label = '棱面';
export const color = C.blue;
// Boxes with a bare top in the main colour carry nested bands on it, as the icons of this look do.
const BARE = new Set('speaker oven microwave washing-machine dishwasher ethernet-port coffee-machine locker filing-cabinet elevator vending-machine parcel-locker phone-booth wardrobe'.split(' '));
const banded = (icon) => ({ ...icon, draw(s) { s.banded = true; icon.draw(s); } });
const icon = (name) => OWN[name] ?? (BARE.has(name) ? banded(SHARED[name]) : SHARED[name]);
export const motion = (name) => (OWN[name] && HOVER[name]) ?? MOTIONS[name];
/** An icon as SVG text. moving: keep the names that motion needs. */
export const render = (name, { id = name, size = 128, primary, moving = false } = {}) => draw(icon(name), { id, size, moving, color: primary });
/** The parts that turn in depth, as functions that give their artwork at an angle. svg: the icon on the page. */
export const turns = (name, { id, primary }, svg) => Object.fromEntries(Object.entries((OWN[name] ? OWN[name].redraw : REDRAW[name]) ?? {}).map(([part, draw]) => [part, (angle) => {
  const s = new Blue(`${id}-${part}`), art = s.group(() => draw(s, angle)); return tint(finish(`<defs>${s.defs.join('')}</defs>${art}`, Number(svg.dataset.k)), primary);
}]));
