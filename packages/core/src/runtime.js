// Browser runtime: animates an icon whose markup is already on the page. The markup
// carries the rest pose; only target() and draw() run here, on hover or state changes.

import { EASE, DURATION, PHASE, interp } from './motion.js';
import { VARIANTS } from './color.js';
import { animateDuotone } from './duotone.js';
import { animateLine } from './line.js';

// The query is kept and its `matches` read on each motion, so a change to the setting takes
// effect at once, without a reload.
let motionQuery = null;
try { motionQuery = matchMedia('(prefers-reduced-motion: reduce)'); } catch { /* not a browser */ }
const reduced = () => Boolean(motionQuery && motionQuery.matches);

const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(() => fn(Date.now()), 16);
const caf = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * Attaches motion to a rendered <svg>.
 * `icon` needs target(hover, state) and draw(p, E).
 * Returns { hover(on), state(next), hovered, active, svg, destroy() }.
 */
export function animate(svg, icon, { state = {}, variant } = {}) {
  // An icon with two states brings its own engine (line-state.js), so only pages that use one load it.
  if (icon.animate) return icon.animate(svg, { state, variant });
  // Two-tone icons carry their motion as poses, played by their own runtime.
  if (icon.style === 'duotone') return animateDuotone(svg, icon);
  // Line icons play their spring motion; the variant decides how the draw effect shows.
  if (icon.style === 'line') return animateLine(svg, icon, { variant });
  const E = {};
  for (const el of svg.querySelectorAll('[data-n]')) E[el.getAttribute('data-n')] = el;
  // An outlined path is masked by a copy of its own shape; keep the copy in step. A mask
  // with a shape of its own is left to the icon's draw().
  const clips = [];
  for (const el of svg.querySelectorAll('[mask]')) {
    const id = (el.getAttribute('mask').match(/url\(#([^)]+)\)/) || [])[1];
    const shape = id && svg.querySelector(`mask[id="${id}"] path`);
    if (shape && shape.getAttribute('d') === el.getAttribute('d')) clips.push([el, shape]);
  }
  // Under each outlined fill sits a stroke of the same shape; it moves with the fill.
  const unders = [];
  for (const under of svg.querySelectorAll('[data-under]')) {
    const fill = svg.querySelector(`[data-over="${under.getAttribute('data-under')}"]`);
    if (fill) unders.push([fill, under]);
  }
  let on = false, s = { ...state }, frame = 0, stopped = false;
  let cur = icon.target(false, s);
  // The icon stays on the page's own layer, without will-change. Safari 26 draws an SVG with
  // filters a fraction of a pixel off on a layer of its own, so lifting the icon for the
  // motion and dropping the layer after it made its shadow and highlight jump twice.

  const paint = (phase) => {
    globalThis[PHASE] = phase;
    icon.draw(cur, E, {});
    globalThis[PHASE] = undefined;
    for (const [el, shape] of clips) {
      const d = el.getAttribute('d');
      if (d && shape.getAttribute('d') !== d) shape.setAttribute('d', d);
    }
    for (const [fill, under] of unders) {
      for (const attr of ['d', 'transform']) {
        const v = fill.getAttribute(attr);
        if (v === under.getAttribute(attr)) continue;
        if (v === null) under.removeAttribute(attr); else under.setAttribute(attr, v);
      }
    }
  };
  const go = (instant) => {
    const to = icon.target(on, s);
    caf(frame);
    if (instant || reduced()) { cur = to; paint(); return; }
    const from = cur, t0 = now();
    const tick = (t) => {
      if (stopped) return;
      // A frame's timestamp can be a little earlier than t0, which is read when hover changes.
      const k = Math.min(1, Math.max(0, ((typeof t === 'number' ? t : now()) - t0) / DURATION));
      const e = EASE(k);
      cur = interp(from, to, e);
      paint({ out: !on, e });
      if (k < 1) frame = raf(tick);
    };
    frame = raf(tick);
  };
  // A non-default starting state is applied at once.
  if (Object.keys(s).length) go(true);

  return {
    hover(next, instant) { if (Boolean(next) !== on) { on = Boolean(next); go(instant); } },
    state(next, instant) { s = { ...s, ...next }; go(instant); },
    get hovered() { return on; },
    get active() { return Boolean(s.active); },
    svg,
    destroy() { stopped = true; caf(frame); }
  };
}

const CARRIERS = [
  '[data-kubai-trigger]', 'button', 'a[href]', '[role="button"]', '[role="link"]', '[role="tab"]',
  '[role="menuitem"]', '[role="menuitemradio"]', '[role="menuitemcheckbox"]', '[role="switch"]',
  '[role="option"]'
].join(', ');
// Glyphs that show a state rather than an object: a selection mark, a disclosure arrow, a spinner.
const STATE_GLYPH = /^(check|circle|dot|chevrons?-[a-z-]+|loader(-[a-z-]+)?)$/;

/**
 * The element whose hover and focus play an icon's motion, or null for none.
 * 'hover': the icon itself. 'parent': the closest [data-kubai-trigger], else the parent element.
 * 'auto': the closest interactive element (button, link, tab, menu item, switch, listbox option
 * or [data-kubai-trigger]); null when there is none, inside [data-kubai-still], and for state
 * glyphs (check, circle, dot, chevron-*, chevrons-*, loader*) that no click turns. 'none': null.
 */
export function triggerHost(el, icon, trigger = 'hover') {
  if (trigger === 'none') return null;
  if (trigger === 'parent') return el.closest('[data-kubai-trigger]') || el.parentElement || el;
  if (trigger !== 'auto') return el;
  if ((!icon.tap && STATE_GLYPH.test(icon.name)) || el.closest('[data-kubai-still]')) return null;
  return el.closest(CARRIERS);
}

// When an icon that reports something done goes back, by its <svg>: a new stroke width or variant
// draws the icon again and binds it anew, and it still goes back on time.
const dueAt = new WeakMap();

const disabled = (el) => { try { return el.matches(':disabled, [aria-disabled="true"]'); } catch { return false; } };

/**
 * Wires hover, focus and touch on `target` (the icon itself, or a parent such as a button)
 * to a controller. Tap icons toggle `active` on click. A disabled parent does not play the
 * motion, and focus on the icon itself plays it only when the icon has a tabindex. Returns a
 * cleanup function.
 */
export function bindTrigger(target, ctl, icon, onToggle) {
  let count = 0;
  const enter = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (target !== ctl.svg && disabled(target)) return;
    count++; ctl.hover(true);
  };
  const leave = (e) => { if (!e.pointerType || e.pointerType === 'mouse') { count = Math.max(0, count - 1); if (!count) ctl.hover(false); } };
  // Keyboard focus plays the motion like hover; focus left behind by a mouse click does not.
  let focused = false;
  const focus = (e) => {
    let visible = true;
    try { visible = e.target.matches(':focus-visible'); } catch { /* older browsers */ }
    if (!visible || focused || (target !== ctl.svg && disabled(target))) return;
    focused = true; count++; ctl.hover(true);
  };
  const blur = () => { if (!focused) return; focused = false; count = Math.max(0, count - 1); if (!count) ctl.hover(false); };
  const turn = (active) => { if (onToggle) onToggle(active); else ctl.state({ active }); };
  const goBack = (wait) => { due = setTimeout(() => { dueAt.delete(ctl.svg); if (ctl.active) turn(false); }, wait); };
  const click = (e) => {
    if (target !== ctl.svg && disabled(target)) return;
    if (icon.tap) {
      // The entry of the current page stays chosen when it is clicked again.
      if (!icon.back) { if (icon.kind !== 'select' || !ctl.active) turn(!ctl.active); return; }
      // An icon that reports something done goes back by itself; a click meanwhile reports it again.
      clearTimeout(due);
      dueAt.set(ctl.svg, now() + icon.back);
      turn(true);
      goBack(icon.back);
      return;
    }
    // Touch has no hover: a tap plays the motion forward and back.
    if (e.pointerType && e.pointerType !== 'mouse') { ctl.hover(true); setTimeout(() => ctl.hover(false), DURATION + 240); }
  };
  const handlers = { pointerenter: enter, pointerleave: leave, click, focusin: focus, focusout: blur };
  const listen = (types, add) => { for (const type of types) target[add ? 'addEventListener' : 'removeEventListener'](type, run); };
  let watch, due;
  const off = () => { watch?.disconnect(); clearTimeout(due); listen(Object.keys(handlers), false); };
  // An icon taken off the page stops listening to the parent it was bound to.
  const run = (e) => { if (ctl.svg && !ctl.svg.isConnected) off(); else handlers[e.type](e); };
  // Chromium makes an <svg> with focus listeners focusable: a click draws a focus ring around it
  // and Tab stops at it. The icon itself listens for focus only while it has a tabindex.
  const own = target === ctl.svg;
  const listenFocus = () => {
    const add = !own || target.hasAttribute('tabindex');
    listen(['focusin', 'focusout'], add);
    if (!add) blur();
  };
  listen(['pointerenter', 'pointerleave', 'click'], true);
  listenFocus();
  if (own) {
    watch = new MutationObserver(listenFocus);
    watch.observe(target, { attributeFilter: ['tabindex'] });
  }
  if (icon.back && dueAt.has(ctl.svg)) goBack(Math.max(0, dueAt.get(ctl.svg) - now()));
  return off;
}
/** Names an icon on the page, or takes its name away, without drawing it again: its motion goes on. */
export function setTitle(svg, title) {
  let el = svg.firstElementChild;
  if (el?.localName !== 'title') {
    if (!title) return;
    el = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'title');
    svg.prepend(el);
  }
  if (!title) el.remove();
  else if (el.textContent !== String(title)) el.textContent = title;
}
export { badgeStyle, uid } from './icon.js';
export { lineIconMarkup, lineStill, LINE_VARIANTS, LINE_STROKE } from './line.js';
export { VARIANTS };

/** Sets the variant for every icon inside `root` that does not choose its own. */
export function setVariant(root, variant) {
  for (const [k, v] of Object.entries(VARIANTS[variant] || {})) root.style.setProperty(k, v);
}
