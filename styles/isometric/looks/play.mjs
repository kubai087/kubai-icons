// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Puts an icon of one look on the page and plays its motion. L: the module of the look.
import { mount } from '../motion.mjs';

/** Mounts the motion on an icon that is already on the page, rendered with `moving` and the same o. */
export const start = (svg, L, name, o) => { const redraw = L.turns(name, o, svg); return (L.mount ?? mount)(svg, L.motion(name), { redraw, primary: o.primary, saturation: o.saturation }); };
/** Draws an icon into an element and mounts its motion. Returns what mount() of motion.mjs returns. */
export function show(box, L, name, o) { box.innerHTML = L.render(name, { ...o, moving: true }); return start(box.firstElementChild, L, name, o); }
