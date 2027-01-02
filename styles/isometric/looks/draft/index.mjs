// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Draft: fine lines on pale greys, a stronger outline, a texture on the shaded side, and one pale accent.
import { ICONS as SHARED, REDRAW } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import { ICONS as OWN } from './own.mjs';
import { ACCENTS, DEFAULTS } from './kit.mjs';
import { measure, render as draw, redrawn } from './material.mjs';
import { animate, lights as lit } from './lit.mjs';
import { ACCENT, BASE, ROOM } from './tuning.mjs';
import { accent, saturate } from '../color.mjs';
import { slim } from '../slim.mjs';

export const label = '线稿';
export const color = '#B5E62E';
const TEXTURES = ['hatch', 'dots', 'dither'], NAMES = Object.keys(SHARED), made = new Map(), sets = new Map();
// Parts that turn are drawn anew for every frame, which a hatch does fastest.
const icon = (name) => { if (!made.has(name)) made.set(name, { ...SHARED[name], ...OWN[name], own: Boolean(OWN[name]), accent: ACCENT[name], room: ROOM[name], base: BASE.has(name) || undefined, texture: REDRAW[name] ? 'hatch' : TEXTURES[NAMES.indexOf(name) % 3] }); return made.get(name); };
const set = (name) => { if (!sets.has(name)) sets.set(name, measure(icon(name))); return sets.get(name); };
const weights = (inner = 1, outer = 1) => ({ line: DEFAULTS.line * inner, hair: DEFAULTS.hair * inner, rim: DEFAULTS.rim * outer });
const toned = (primary) => { if (!primary) return 'green'; ACCENTS[primary] ??= accent(primary); return primary; };
/** The same for the light of the parts that fade, which is added to the finished icon. */
const glow = (primary, saturation = 1) => { const key = toned(primary), own = `${key} ${saturation}`; if (saturation === 1) return key; ACCENTS[own] ??= { ...ACCENTS[key], lit: saturate(ACCENTS[key].lit, saturation) }; return own; };
/** The lines whose weight can be set. */
export const lines = ['inner', 'outer'];
export const motion = (name) => OWN[name]?.hover ?? MOTIONS[name];
/** Whether there is an icon of this name. */
export const has = (name) => Object.hasOwn(SHARED, name);
/** An icon as SVG text. moving: keep the names that motion needs. saturation: how strong the colours are, 1 as drawn. inner, outer: how heavy the lines within and the outline are, 1 as drawn. */
export const render = (name, { id = name, size = 128, primary, saturation, inner, outer, moving = false } = {}) => slim(saturate(draw(icon(name), { id, size, moving, ...weights(inner, outer), accent: toned(primary), set: set(name) }), saturation));
/** The parts that turn in depth: a part is drawn twice, in the drawing and in the outline under it, from one pass. */
export const turns = (name, { id, size, primary, saturation, inner, outer }) => { const last = {}; return Object.fromEntries(Object.entries(OWN[name] ? {} : REDRAW[name] ?? {}).map(([part, draw]) => [part, (angle, el) => { if (last[part]?.angle !== angle) last[part] = { angle, ...redrawn(icon(name), draw, angle, { size, ...weights(inner, outer), accent: toned(primary), id: `${id}-${part}`, set: set(name) }) }; return saturate(el.dataset.rim === undefined ? last[part].art : last[part].rim, saturation); }])); };
/** Parts that only fade light up in this look. */
export const mount = (svg, motion, o) => animate(svg, motion, { redraw: o.redraw, accent: glow(o.primary, o.saturation) });
/** The same for embed.mjs. */
export const lights = (motion, at, { primary, saturation }) => lit(motion, at, glow(primary, saturation));
