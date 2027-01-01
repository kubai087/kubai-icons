// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Soft: black, white and one main colour in the light of a large soft lamp, with fine hatching, recesses and a little acrylic.
import { ICONS, REDRAW } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import { Scene, materials, render as draw } from '../../kit.mjs';

export const label = '柔光';
export const color = '#2F6BFF';
export const motion = (name) => MOTIONS[name];
/** An icon as SVG text. moving: keep the names that motion needs. dark: for dark pages. */
export const render = (name, { id = name, size = 128, primary = 'blue', dark = false, moving = false } = {}) => draw(ICONS[name], { id, size, primary, dark, moving });
/** The parts that turn in depth, as functions that give their artwork at an angle. */
export const turns = (name, { id, size, primary = 'blue', dark }) => { const parts = Object.entries(REDRAW[name] ?? {}), M = parts.length ? materials(primary, dark) : null; return Object.fromEntries(parts.map(([part, f]) => [part, (angle) => { const s = new Scene(`${id}-${part}`, M, size), art = s.group(() => f(s, angle)); return `<defs>${s.defs.join('')}</defs>${art}`; }])); };
