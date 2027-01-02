// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Soft: black, white and one main colour in the light of a large soft lamp, with fine hatching, recesses and a little acrylic.
import { ICONS, REDRAW } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import { Scene, materials, render as draw } from '../../kit.mjs';
import { saturate } from '../color.mjs';
import { slim } from '../slim.mjs';

export const label = '柔光';
export const color = '#2F6BFF';
/** The lines whose weight can be set. */
export const lines = ['inner', 'edge'];
export const motion = (name) => MOTIONS[name];
/** Whether there is an icon of this name. */
export const has = (name) => Object.hasOwn(ICONS, name);
/** An icon as SVG text. moving: keep the names that motion needs. dark: for dark pages. saturation: how strong the colours are, 1 as drawn. inner, edge: how heavy the fine lines and the bright edges are, 1 as drawn. */
export const render = (name, { id = name, size = 128, primary = 'blue', saturation, dark = false, inner, edge, moving = false } = {}) => slim(saturate(draw(ICONS[name], { id, size, primary, dark, inner, edge, moving }), saturation));
/** The parts that turn in depth, as functions that give their artwork at an angle. */
export const turns = (name, { id, size, primary = 'blue', saturation, dark, inner, edge }) => { const parts = Object.entries(REDRAW[name] ?? {}), M = parts.length ? materials(primary, dark) : null; return Object.fromEntries(parts.map(([part, f]) => [part, (angle) => { const s = new Scene(`${id}-${part}`, M, size, inner, edge), art = s.group(() => f(s, angle)); return slim(saturate(`<defs>${s.defs.join('')}</defs>${art}`, saturation)); }])); };
