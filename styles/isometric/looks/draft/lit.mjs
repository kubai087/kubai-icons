// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Parts that only fade in the shared motions light up in this material: on fills this pale a fade does not show.
import { ACCENTS } from './kit.mjs';
import { mount } from '../../motion.mjs';

const DARK = /fill="#(?:7B848B|57616A|3D464E|3F484F)"/i, LIT = '-lit';
/** The parts that change nothing but their opacity and are fully there at rest. */
function fading({ hold = [], play = 0, loop = 0, draw }, at) {
  const seen = {}, rest = draw(hold.map(() => 0), play, at);
  for (const h of [0, 1]) for (let i = 0; i <= 10; i++) for (const [part, v] of Object.entries(draw(hold.map(() => h), (play || loop) * i / 10, at))) seen[part] = (seen[part] ?? true) && Object.keys(v).join() === 'opacity';
  return Object.keys(seen).filter((p) => seen[p] && rest[p]?.opacity === 1);
}
/** A copy of a part in one colour. */
function copy(el, color) {
  const g = el.cloneNode(true); g.querySelectorAll('defs').forEach((d) => d.remove()); g.removeAttribute('id');
  for (const e of g.querySelectorAll('*')) {
    const fill = e.getAttribute('fill'), stroke = e.getAttribute('stroke'), line = fill === 'none' || (!fill && e.closest('[fill]')?.getAttribute('fill') === 'none');
    if (stroke && stroke !== 'none') e.setAttribute('stroke', line ? color : 'none');
    if (fill && fill !== 'none') { e.setAttribute('fill', color); e.removeAttribute('fill-opacity'); }
    e.removeAttribute('data-n');
  }
  return g;
}
/** Mounts a motion as mount() does, with a light for the parts that fade. */
export function animate(svg, motion, { redraw, accent } = {}) {
  const at = {}, all = [...svg.querySelectorAll('[data-n]')]; for (const el of all) if (el.dataset.at) at[el.dataset.n] = el.dataset.at.split(' ').map(Number);
  const names = new Set(fading(motion, at).filter((n) => all.some((el) => el.dataset.n === n)));
  for (const el of all) {
    if (!names.has(el.dataset.n) || el.dataset.rim !== undefined) continue;
    const g = copy(el, ACCENTS[accent]?.lit ?? '#B4BCC2'); g.dataset.n = el.dataset.n + LIT; g.setAttribute('opacity', 0); g.style.mixBlendMode = DARK.test(el.innerHTML) ? 'normal' : 'multiply'; el.append(g);
  }
  const draw = (...a) => Object.fromEntries(Object.entries(motion.draw(...a)).map(([n, v]) => names.has(n) ? [n + LIT, { opacity: +(1 - v.opacity).toFixed(2) }] : [n, v]));
  return mount(svg, { ...motion, draw }, { redraw });
}
