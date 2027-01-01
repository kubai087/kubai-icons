// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The five looks behind one set of calls. Every look draws the same shapes and plays the same motions.
import { mount } from '../motion.mjs';
import * as soft from './soft/index.mjs';
import * as sticker from './sticker/index.mjs';
import * as facet from './facet/index.mjs';
import * as draft from './draft/index.mjs';
import * as accent from './accent/index.mjs';

export const LOOKS = { soft, sticker, facet, draft, accent };
/** An icon as SVG text. o: { id, size, primary, moving }, and { dark } for soft, { shadow } for accent. */
export const render = (look, name, o) => LOOKS[look].render(name, o);
/** Draws an icon into an element and mounts its motion. Returns what mount() of motion.mjs returns. */
export function show(box, look, name, o) {
  const L = LOOKS[look]; box.innerHTML = L.render(name, { ...o, moving: true });
  return start(box.firstElementChild, look, name, o);
}
/** Mounts the motion on an icon that is already on the page, rendered with `moving` and the same o. */
export const start = (svg, look, name, o) => { const L = LOOKS[look], redraw = L.turns(name, o, svg); return (L.mount ?? mount)(svg, L.motion(name), { redraw, primary: o.primary }); };
