// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Plays a hover motion on an icon that is already on the page. No dependencies.
// Give every icon a layer of its own (will-change: transform), from the start: on a shared layer,
// one that moves has all the others drawn again with it.
const STIFF = 300, DAMP = 24, STEP = 1 / 240, SPIN_UP = .35, COAST = 300, HOME = 2400;

/** svg: an icon rendered with `moving`. motion: its entry in MOTIONS. redraw: for a part that turns in
 *  depth, which no transform can do, a function that gives its artwork at an angle, for the element it goes into.
 *  A motion with `loop` goes on while the pointer stays: a gesture (`play`) again every `loop` ms, and without
 *  `play` a steady movement whose end, after `loop` ms, meets its start.
 *  Returns hover(on) for pointer events, and set(on) and step(ms) to drive it by hand. */
export function mount(svg, { hold = [], play = 0, loop = 0, draw = () => ({}) } = {}, { redraw = {} } = {}) {
  const parts = {}, at = {};
  for (const el of svg.querySelectorAll('[data-n]')) { (parts[el.dataset.n] ??= []).push(el); if (el.dataset.at) at[el.dataset.n] = el.dataset.at.split(' ').map(Number); }
  const shown = new Map(), springs = hold.map(() => ({ x: 0, v: 0 })), still = matchMedia('(prefers-reduced-motion: reduce)');
  let on = false, since = 0, t = play, frame = 0, last = 0, left = 0, speed = 0, home = null;
  // What turns by itself gathers speed. Left alone, it eases into the place where it began, and does not take long over it.
  const turn = () => {
    if (on) { home = null; speed = Math.min(1, speed + STEP / SPIN_UP); t = (t + speed * STEP * 1000) % loop; return; }
    if (!speed) return;
    if (!home) { let way = loop - t; while (way < speed * COAST) way += loop; home = { t, way, v: speed, ms: Math.min(HOME, 2 * way / speed), past: 0 }; }
    const { way, v, ms } = home, u = Math.min(1, (home.past += STEP * 1000) / ms), was = t;
    if (u === 1) { t = speed = 0; home = null; return; }
    t = (home.t + way * (3 - 2 * u) * u * u + v * ms * u * (1 - u) ** 2) % loop; speed = Math.max(.02, ((t - was + loop) % loop) / (STEP * 1000));
  };
  const paint = () => {
    for (const [part, { angle, ...attrs }] of Object.entries(draw(springs.map((s) => s.x), play ? Math.min(t, play) : t, at))) {
      // A part that stands still is left alone.
      const key = angle ?? Object.values(attrs).join(); if (shown.get(part) === key) continue; shown.set(part, key);
      for (const el of parts[part] ?? []) { if (angle !== undefined) el.innerHTML = redraw[part](angle, el); for (const a in attrs) el.setAttribute(a, attrs[a]); }
    }
  };
  /** Moves on by some milliseconds. Returns whether anything still moves. */
  const step = (ms) => {
    for (left += ms / 1000; left >= STEP; left -= STEP) {
      since += STEP * 1000;
      if (loop && !play) turn(); else { t = loop && on && t + STEP * 1000 >= loop ? 0 : Math.min(loop && on ? loop : play, t + STEP * 1000); }
      springs.forEach((s, i) => { const to = on && since >= hold[i] ? 1 : 0; s.v += (STIFF * (to - s.x) - DAMP * s.v) * STEP; s.x += s.v * STEP; });
    }
    const busy = (loop && (on || speed > 0)) || t < play || springs.some((s, i) => Math.abs(s.x - (on ? 1 : 0)) > .002 || Math.abs(s.v) > .02);
    if (!busy) springs.forEach((s) => { s.x = on ? 1 : 0; s.v = 0; });
    paint();
    return busy;
  };
  const tick = (now) => { const ms = Math.min(40, now - last); last = now; frame = step(ms) ? requestAnimationFrame(tick) : 0; };
  const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const set = (next) => { if (next === on) return false; on = next; since = 0; if (on && t >= play && !(loop && !play)) t = 0; return true; };
  return { step, set, hover(next) { if (!still.matches && set(next)) run(); } };
}
