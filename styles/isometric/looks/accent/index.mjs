// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Accent: cool pale greys and slate with one main colour, parts in acrylic, and a small red mark where something asks for attention.
import { ICONS as SHARED, REDRAW as TURNS } from '../../icons.mjs';
import { MOTIONS } from '../../motions.mjs';
import { n2, by } from '../../hover.mjs';
import { look, BLUE } from './kit.mjs';
import { ICONS as OWN, HOVER, REDRAW } from './own.mjs';
import { RECIPES } from './recipes.mjs';
import { choose } from './choose.mjs';
import { mover, redness, saturate } from '../color.mjs';
import { slim } from '../slim.mjs';

export const label = '点缀';
export const color = '#F97316';
// The artwork is mixed in a violet blue with red accents; the main colour takes the place of the blue.
const dyed = mover(BLUE, [262, 300]), made = new Map(), still = new Map();
const icon = (name) => { if (!made.has(name)) made.set(name, OWN[name] ?? { ...SHARED[name], recipe: RECIPES[name] ?? choose(SHARED[name]) }); return made.get(name); };
const red = (primary = color) => redness(primary), drawn = (name, { id, size, primary, inner, edge }) => look(icon(name), { id, size, inner, edge, onRed: red(primary) > .3 });
// Acrylic in red lets less through, as on a light ground it would look pink.
const dye = (art, primary = color) => (primary.toUpperCase() === BLUE ? art : dyed(art, primary)).replaceAll('<g opacity=".68">', `<g opacity="${n2(.68 + .24 * red(primary))}">`);
const num = (s) => s.split(/[ ,]+/).filter(Boolean).map(Number);
const undo = (text) => [...text.matchAll(/(\w+)\(([^)]*)\)/g)].reverse().map(([, kind, args]) => {
  const v = num(args);
  if (kind === 'matrix') { const [a, b, c, d, e, f] = v, k = a * d - b * c; return `matrix(${[d / k, -b / k, -c / k, a / k, (c * f - d * e) / k, (b * e - a * f) / k].map(n2).join(' ')})`; }
  return kind === 'translate' ? by(-v[0], -(v[1] ?? 0)).transform : kind === 'rotate' ? `rotate(${[-v[0], ...v.slice(1)].join(' ')})` : `scale(${v.map((k) => n2(1 / (k || .001))).join(' ')})`;
}).join(' ');
// What shows through an acrylic part stays in its place while the part moves.
const held = (motion) => motion && ({ ...motion, draw: (...a) => { const parts = motion.draw(...a); for (const n of Object.keys(parts)) if (parts[n].transform !== undefined) parts[`${n}-held`] ??= { transform: undo(parts[n].transform) }; return parts; } });
/** The lines whose weight can be set. */
export const lines = ['inner', 'edge'];
export const motion = (name) => { if (!still.has(name)) still.set(name, held((OWN[name] && HOVER[name]) ?? MOTIONS[name])); return still.get(name); };
/** Whether there is an icon of this name. */
export const has = (name) => Object.hasOwn(SHARED, name);
/** An icon as SVG text. moving: keep the names that motion needs. shadow: the flat shadow on the ground. saturation: how strong the colours are, 1 as drawn. inner, edge: how heavy the fine lines and the bright edges are, 1 as drawn. */
export const render = (name, { id = name, size = 128, primary, saturation, inner, edge, moving = false, shadow = true } = {}) => {
  let out = dye(drawn(name, { id, size, primary, inner, edge }).art, primary); if (!moving) out = out.replace(/ data-(?:n|at)="[^"]*"/g, '');
  return slim(saturate(shadow ? out : out.replace(/<g class="ap-shadow"[\s\S]*?<\/g>/g, ''), saturation));
};
/** The parts that turn in depth, as functions that give their artwork at an angle. */
export const turns = (name, { id, size, primary, saturation, inner, edge }) => { const parts = (OWN[name] ? REDRAW[name] : TURNS[name]) ?? {}, s = Object.keys(parts).length ? drawn(name, { id, size, primary, inner, edge }) : null; return Object.fromEntries(Object.entries(parts).map(([part, draw]) => [part, (angle) => slim(saturate(dye(s.again(part, () => draw(s, angle)), primary), saturation))])); };
