// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The five looks behind one set of calls. Every look draws the same shapes and plays the same motions.
import { ICONS, REDRAW } from '../icons.mjs';
import { MOTIONS } from '../motions.mjs';
import * as play from './play.mjs';
import { embed as sew } from './embed.mjs';
import * as draft from './draft/index.mjs';
import * as accent from './accent/index.mjs';
import * as soft from './soft/index.mjs';
import * as facet from './facet/index.mjs';
import * as sticker from './sticker/index.mjs';

export const LOOKS = { draft, accent, soft, facet, sticker };
/** Adds icons of a file of its own to the set, with the motion and the turning parts they name. */
export function add(icons) {
  for (const [name, icon] of Object.entries(icons)) { ICONS[name] = icon; if (icon.hover) MOTIONS[name] = icon.hover; if (icon.redraw) REDRAW[name] = icon.redraw; }
}
/** An icon as SVG text. o: { id, size, primary, saturation, inner, moving }, and { outer } for draft and sticker, { edge } for accent and soft, { dark } for soft, { shadow } for accent. */
export const render = (look, name, o) => LOOKS[look].render(name, o);
/** Draws an icon into an element and mounts its motion. Returns what mount() of motion.mjs returns. */
export const show = (box, look, name, o) => play.show(box, LOOKS[look], name, o);
/** Mounts the motion on an icon that is already on the page, rendered with `moving` and the same o. */
export const start = (svg, look, name, o) => play.start(svg, LOOKS[look], name, o);
/** An icon with its hover motion as one piece of SVG, which needs no script: see embed.mjs. Every icon on a page needs an id of its own. */
export const embed = (look, name, o) => sew(LOOKS[look], name, o);
