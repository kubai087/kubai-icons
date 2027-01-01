// The state engine of the line style: an icon with two states that turns from one into the other
// (kubai-icons/line/toggles). Both states are in the markup, one of them hidden, so a server renders
// the right one and a change needs no new markup. How a toggle changes is set for each one in
// styles/line/states.mjs:
//   a mark or a tab   the same icon from lines to fill: it moves in a way of its own (MOVES) while
//                     the fill runs through it
//   move.whole        the icon gives way to another one
//   move.parts        some parts do, or turn or fold into their other form; the rest stays
//   move.badge        the same object gets a badge
//   move.poses        an object opens: its parts pass through drawings of the way there, which show
//                     the depth of a door, a lid or a cover
//   any other move    shapes turn into other shapes (line-morph.js), a slash is drawn or wiped off
// Hover plays the motion of the state that shows, and never the change: toggle() takes another
// motion for an icon whose own one shows what a click does.
// Nothing jumps when a click comes early: what is left of a hover motion dies away on top of the
// change (remains), and a change clicked again goes back the way it came.
import { lineIconMarkup, lineVariant, LINE_VIEWBOX } from './line.js';
import { attach, scalePath, settle, transform } from './line-motion.js';
import { arrow, grow as growAlong, movable, read, refit, through } from './line-path.js';
import { grow, isLine, morph, strandsOf } from './line-morph.js';

const clamp = (v) => Math.min(1, Math.max(0, v));
const easeOut = (u) => 1 - (1 - clamp(u)) ** 3;
const round = (v) => +v.toFixed(3);
const MARK = 900, TAU = 2 * Math.PI;
/** How long what is left of a hover motion takes to die away under a change, in ms. */
const FADE = 200;
/** When a spring that starts at `lead` ms has come to rest, as far as one can see. */
const calm = (hz, z, lead = 0) => lead + 4200 / (TAU * hz * z);
/** How long a toggle of the kind `done` stays on after a click, in ms. */
const BACK = 1600;
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/**
 * How a mark moves while it fills: it draws back by `pose`, about the point `o`, within `wind` ms;
 * then it springs (hz, z) past rest and settles, while the fill runs through it: up, down or right.
 * burst: short lines fly off around it.
 * hang: the object is fixed at its top, like a ribbon, and nothing but its lower half moves: it is
 * drawn up by that many units and hangs down again, its middle a little behind its edges.
 */
const MOVES = {
  beat: { pose: { s: -0.24 }, ink: 'up', hz: 2.7, z: 0.27, burst: true },
  spin: { pose: { s: -0.2, r: -36 }, ink: 'up', hz: 2.1, z: 0.34, wind: 140, burst: true },
  pop: { pose: { s: -0.14 }, ink: 'up', hz: 2.5, z: 0.34 },
  drop: { hang: 3.6, ink: 'down', hz: 2.1, z: 0.36, wind: 130 },
  lift: { pose: { r: 18, y: 1.2, s: -0.06 }, o: [5, 19], ink: 'up', hz: 2.3, z: 0.3 },
  sink: { pose: { r: -18, y: -1.2, s: -0.06 }, o: [5, 5], ink: 'down', hz: 2.3, z: 0.3 },
  press: { pose: { y: -3.2, s: 0.06 }, o: [12, 22], ink: 'down', hz: 2.8, z: 0.3 },
  'press-tilt': { pose: { x: 2.4, y: -2.4, s: 0.06 }, o: [3, 21], ink: 'down', hz: 2.8, z: 0.3 },
  wave: { pose: { r: -13 }, o: [4, 22], ink: 'right', hz: 2, z: 0.26 },
  tap: { pose: { s: -0.1 }, ink: 'up', hz: 2.2, z: 0.44 },
  swing: { pose: { r: 13 }, o: [12, 2.5], ink: 'down', hz: 2, z: 0.3 }
};
let clips = 0;

/**
 * The variant each state is drawn in. A mark is filled while it is on; a hollow toggle is filled
 * only while it is on, since a filled box or switch already reads as chosen.
 */
const fills = (kind) => kind === 'mark' || kind === 'select';
const variantsOf = ({ kind, hollow }, variant) => {
  const v = lineVariant(variant), open = v === 'fill' ? 'outline' : v;
  return [fills(kind) || hollow ? open : v, fills(kind) ? 'fill' : v];
};

/**
 * A toggle made from built line icons: { kind, off, on, hollow, move }. It has the shape of an
 * icon, so every component and createIcon() take it; a click turns it over. With move.turn, the on
 * state is the same icon turned by that many degrees. hover: [off, on], the hover motion of each
 * state where it is not the icon's own.
 */
export function toggle(name, { kind, off, on, hollow, move, hover }) {
  const render = ({ strokeWidth, variant, active } = {}) => {
    const drawn = variantsOf({ kind, hollow }, variant);
    const states = [off, on].map((ic, i) => {
      const shown = Boolean(active) === Boolean(i);
      // (each state has ids of its own; the dash keeps them apart from the next icons': ki1-a is not ki1a)
      const inner = lineIconMarkup(ic, { strokeWidth, variant: drawn[i] }).replace(/__K__/g, `__K__-${i ? 'b' : 'a'}`);
      const turned = i && move?.turn ? `<g transform="rotate(${move.turn} 12 12)">${inner}</g>` : inner;
      return `<g data-state="${i ? 'on' : 'off'}" data-variant="${drawn[i]}"${shown ? '' : ' visibility="hidden"'}>${turned}</g>`;
    }).join('');
    return `<g>${states}</g>`;
  };
  return { name: `${name}-toggle`, viewBox: LINE_VIEWBOX, style: 'line', kind, markup: render(), render, tap: true, ...(kind === 'done' ? { back: BACK } : {}), animate: (svg, options) => animateToggle(svg, { kind, off, on, move, hover }, options) };
}

/**
 * The parts of a state by name, without those that only show on hover. A part cut out of a fill
 * is drawn in a mask alone; any other copy in a mask follows the part it copies.
 */
function partsOf(view, but) {
  const drawn = new Map(), cut = new Map();
  for (const el of view.querySelectorAll('[data-l]')) {
    const key = el.getAttribute('data-l');
    if (key === 'all' || but?.has(key) || el.getAttribute('opacity') === '0') continue;
    const parts = el.closest('mask') ? cut : drawn, part = parts.get(key) ?? parts.set(key, { els: [], look: '', cut: parts === cut }).get(key);
    part.els.push(el);
    part.look += el.innerHTML.replace(/ (id|mask)="[^"]*"/g, '');
  }
  return new Map([...cut, ...drawn]);
}
const middle = (el) => {
  try { const b = el.getBBox(); if (b.width || b.height) return [b.x + b.width / 2, b.y + b.height / 2]; } catch { /* not laid out */ }
  return [12, 12];
};

const element = (tag, attrs, parent) => {
  const made = parent.ownerDocument.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) made.setAttribute(k, attrs[k]);
  parent.append(made);
  return made;
};
/** Attributes and visibility changed for a while: set() and veil() keep what was there, back() restores it. */
function keeper() {
  const was = new Map(), of = (el) => was.get(el) ?? was.set(el, { visibility: el.style.visibility }).get(el);
  return {
    set(el, k, v) { const old = of(el); if (!(k in old)) old[k] = el.getAttribute(k); if (el.getAttribute(k) !== String(v)) el.setAttribute(k, v); },
    veil(el, v) { of(el); if (el.style.visibility !== v) el.style.visibility = v; },
    back() {
      for (const [el, old] of was) for (const k in old) {
        if (k === 'visibility') el.style.visibility = old[k];
        else if (old[k] === null) el.removeAttribute(k); else el.setAttribute(k, old[k]);
      }
    }
  };
}
/** Short lines flying off around the icon: (t) paints them, t ms after they start. */
function rays(parent) {
  const all = Array.from({ length: 8 }, (_, i) => {
    const a = (i + 0.5) * Math.PI / 4;
    return [element('path', { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0 }, parent), Math.cos(a), Math.sin(a)];
  });
  return (t) => {
    for (const [ray, x, y] of all) {
      const v = t / 440, head = 11.5 + 4.3 * easeOut(v * 1.15), tail = 11.5 + 4.3 * easeOut((v - 0.3) / 0.7);
      ray.setAttribute('d', `M${round(12 + x * tail)} ${round(12 + y * tail)}L${round(12 + x * head)} ${round(12 + y * head)}`);
      ray.setAttribute('opacity', v > 0 && head - tail > 0.06 ? 1 : 0);
    }
  };
}
/** Shows two views on either side of a line across the icon: (u) => moves it, `front` taking over as u goes from 0 to 1. */
function sweep(front, behind, way, { set }, extra) {
  const id = `kubai-ink-${++clips}`, [inside, outside] = ['in', 'out'].map((k) => element('path', {}, element('clipPath', { id: `${id}-${k}` }, extra)));
  set(front, 'clip-path', `url(#${id}-in)`);
  set(behind, 'clip-path', `url(#${id}-out)`);
  const box = (a, b) => (way === 'right' ? `M${round(a)}-24H${round(b)}V48H${round(a)}Z` : `M-24 ${round(a)}H48V${round(b)}H-24Z`);
  return (u) => {
    const at = way === 'up' ? 25.5 - 27 * u : -1.5 + 27 * u, lap = 0.12, [near, far] = way === 'up' ? [48, -24] : [-24, 48];
    inside.setAttribute('d', box(near, at));
    outside.setAttribute('d', box(at + (way === 'up' ? lap : -lap), far));
  };
}
/** A colour on the way from one to another. */
const tint = (from, to, u) => `color-mix(in srgb, ${to} ${Math.round(100 * clamp(u))}%, ${from})`;
const inked = (view) => [...view.querySelectorAll('path')].filter((el) => !el.closest('[opacity="0"]'));

const smooth = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
/** Whether an element is one open stroke, such as a check, which is drawn as it would be written. */
const written = (el) => { const d = el.getAttribute('d'); if (!painted(el, 'stroke') || painted(el, 'fill') || !isLine(d)) return false; const subs = read(d); return subs.length === 1 && subs[0].segs.length === 2; };
/** Shows the first `w` of a stroke. */
const dash = (set, el, w) => { if (!el.hasAttribute('pathLength')) set(el, 'pathLength', 1); set(el, 'stroke-dasharray', `${round(w)} 2`); set(el, 'stroke-opacity', w < 0.03 ? 0 : 1); };

/** A mark filling or emptying: paint(t) and clear(), as changeOf() gives them. */
function markChange(from, to, into, move) {
  const { pose, hang, o = [12, 12], ink, hz, z, wind = 120, burst } = MOVES[move] ?? MOVES.pop;
  const keep = keeper(), { set, veil } = keep, extra = element('g', {}, to.ownerSVGElement ?? to.parentNode), spark = into && burst ? rays(extra) : null;
  const reveal = sweep(into ? to : from, into ? from : to, ink, keep, extra);
  veil(from, 'visible'); veil(to, 'visible');
  // Coming off is the same move, smaller and the other way in time: it empties first.
  const much = into ? 1 : 0.6;
  const drawn = (t) => (t <= 0 ? 0 : t < wind ? (1 - Math.cos((Math.PI * t) / wind)) / 2 : settle((t - wind) / 1000, hz, z) * clamp((MARK - t) / 200)) * much;
  const cloth = hang ? [from, to].flatMap(inked).map((el) => [el, movable(el.getAttribute('d'))]) : [];
  return {
    length: MARK, calm: calm(hz, z, wind),
    paint(t, age) {
      for (const [el, d] of cloth) set(el, 'd', d(([x, y]) => [x, y > 12 ? y - hang * drawn(t - 36 * clamp(1 - Math.abs(x - 12) / 7)) : y]));
      if (pose) {
        const back = drawn(t), p = { o };
        for (const k in pose) p[k] = (k[0] === 's' ? 1 : 0) + pose[k] * back;
        for (const view of [from, to]) set(view, 'transform', transform(p));
      }
      const u = clamp((t - wind * 0.5) / 280), even = u * u * (3 - 2 * u);
      reveal(into ? even : 1 - even);
      spark?.(age - wind - 40);
    },
    clear() { keep.back(); extra.remove(); }
  };
}

/** The larger side of the box round some path data. */
const span = (d) => { const pts = strandsOf(d).flatMap((s) => s.pts), side = (k) => Math.max(...pts.map((p) => p[k])) - Math.min(...pts.map((p) => p[k])); return Math.max(side(0), side(1)); };
/** The middle of some path data. */
function heart(list) {
  const pts = list.flatMap(read).flatMap(({ start, segs }) => [start, ...segs.map((s) => s[s.length - 1])]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return pts.length ? [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] : [12, 12];
}

/**
 * One icon giving way to another: the old one shrinks and fades as the new one comes up in its
 * place. A check is drawn instead, as it would be written.
 *   x, y, r  where the old one goes, and how far it turns; the new one comes from the other side
 *   s        how small each gets
 */
function wholeChange(from, to, into, { x = 0, y = 0, r = 0, s = 0.6, hz = 2.1, z = 0.56 }) {
  const keep = keeper(), { set, veil } = keep, way = into ? 1 : -1, start = 110;
  const stroke = (view) => { const all = inked(view); return all.length === 1 && isLine(all[0].getAttribute('d')) && read(all[0].getAttribute('d')).length === 1 && all[0]; };
  const written = stroke(to), wiped = stroke(from), dash = (el, w) => { set(el, 'stroke-dasharray', `${round(w)} 2`); set(el, 'stroke-opacity', w < 0.03 ? 0 : 1); };
  veil(from, 'visible'); veil(to, 'visible');
  return {
    length: 900, calm: calm(hz, z, start), clear: keep.back,
    paint(t) {
      const out = clamp(t / 160) ** 1.4, back = settle((t - start) / 1000, hz, z), come = clamp((t - start) / 130);
      if (wiped) dash(wiped, 1 - easeOut(t / 170));
      else { set(from, 'transform', transform({ x: x * way * out, y: y * way * out, r: r * way * out, s: 1 - (1 - s) * out })); set(from, 'opacity', round(1 - out)); }
      if (written) dash(written, easeOut((t - start - 20) / 320));
      else { set(to, 'transform', transform({ x: -x * way * back, y: -y * way * back, r: -r * way * back, s: 1 - (1 - s) * back })); set(to, 'opacity', round(come)); }
    }
  };
}

/**
 * The same object with a badge on it, for which its outline is cut open: one drawing fades into the
 * other, while the badge (parts of the on state, by name) comes up or goes. The two are added up, so
 * what both of them draw stays solid; where drawings cannot be added up, the new one comes in over the
 * old one before that goes. Drawn in lines, the outline opens and closes along its length.
 */
function badgeChange(from, to, into, names) {
  const keep = keeper(), { set, veil } = keep, on = into ? to : from, parts = names.split(' '), group = from.parentNode;
  const badge = inked(on).filter((el) => parts.includes(el.closest('[data-l]').getAttribute('data-l'))).map((el) => [el, heart([placed(el)]), el.getAttribute('transform') ?? '']);
  const off = into ? from : to, named = (el) => el.closest('[data-l]').getAttribute('data-l'), line = (el) => painted(el, 'stroke') && !painted(el, 'fill');
  // (a part in a mask hides what runs behind it: it stays shut, so that nothing shows through its gap)
  const [all, copies] = [false, true].map((masked) => [off, on].map((view) => inked(view).filter((el) => Boolean(el.closest('mask')) === masked)));
  const old = all[0].filter(line), outline = all[1].filter((el) => line(el) && !parts.includes(named(el)));
  const lines = outline.map((el) => { const was = old.find((e) => named(e) === named(el)), a = was?.getAttribute('d'), b = el.getAttribute('d'); return { el, was, d: was && (a === b ? () => b : growAlong(a, b)) }; });
  const shape = new Set(lines.map((l) => named(l.el))), grows = lines.length > 0 && lines.every((l) => l.d) && copies[1].every((el) => shape.has(named(el))), met = new Set(lines.map((l) => l.was)), toned = all[1].filter((el) => !line(el) && !parts.includes(named(el)));
  const hides = copies[1].flatMap((el) => { const l = lines.find((l) => named(l.el) === named(el)); return l?.was && el.getAttribute('d') === l.el.getAttribute('d') ? [[el, l.was.getAttribute('d')]] : []; });
  if (grows) {
    veil(from, 'visible'); veil(to, 'visible');
    return {
      length: 900, calm: calm(2.2, 0.5, 130), clear: keep.back,
      paint(t) {
        const u = clamp(into ? 1 - settle(t / 1000, 1.7, 0.75) : settle(t / 1000, 1.7, 0.75)), k = into ? 1 - settle((t - 130) / 1000, 2.2, 0.5) : 1 - easeOut(t / 190);
        for (const { el, was, d } of lines) { veil(was, 'hidden'); set(el, 'd', d(u)); const ink = [was, el].map((e) => e.getAttribute('stroke')); if (ink[0] !== ink[1]) set(el, 'stroke', tint(...ink, u)); }
        for (const [el, d] of hides) set(el, 'd', d);
        for (const el of all[0]) if (!met.has(el)) set(el, 'opacity', round(1 - clamp(u * 1.6)));
        for (const el of toned) set(el, 'opacity', round(u));
        for (const [el, o, was] of badge) {
          if (written(el) || (line(el) && named(el) !== 'badge')) dash(set, el, into ? easeOut((t - 130) / 300) : 1 - easeOut(t / 170));
          else { veil(el, k > 0.02 ? 'visible' : 'hidden'); set(el, 'transform', `${transform({ o, s: Math.max(k, 0.02) })} ${was}`.trim()); }
        }
      }
    };
  }
  const adds = 'mixBlendMode' in from.style;
  const add = (on) => { if (!adds) return; group.style.isolation = on ? 'isolate' : ''; for (const view of [from, to]) view.style.mixBlendMode = on ? 'plus-lighter' : ''; };
  add(true);
  veil(from, 'visible'); veil(to, 'visible');
  return {
    length: into ? 900 : 420, calm: calm(2.2, 0.5, 130),
    clear() { add(false); keep.back(); },
    paint(t) {
      const k = into ? 1 - settle((t - 130) / 1000, 2.2, 0.5) : 1 - easeOut(t / 190), v = into ? clamp(t / 200) : clamp((t - 120) / 180);
      set(from, 'opacity', round(adds ? 1 - v : clamp(2 - 2 * v))); set(to, 'opacity', round(adds ? v : clamp(2 * v)));
      for (const [el, o, was] of badge) { veil(el, k > 0.02 ? 'visible' : 'hidden'); set(el, 'transform', `${transform({ o, s: Math.max(k, 0.02) })} ${was}`.trim()); }
    }
  };
}

/** The path data of an element where it stands in the picture, its own shift and scale applied. */
function placed(el) {
  const d = el.getAttribute('d'), moves = [...(el.getAttribute('transform') ?? '').matchAll(/(translate|scale)\(([^)]*)\)/g)].map(([, kind, v]) => [kind, v.split(/[ ,]+/).map(Number)]).reverse();
  return moves.length ? movable(d)((p) => moves.reduce(([x, y], [kind, [a, b]]) => (kind === 'scale' ? [x * a, y * (b ?? a)] : [x + a, y + (b ?? 0)]), p)) : d;
}

/**
 * Parts giving way to others while the rest stays. What the two states draw differently there, such
 * as an outline a badge bites into, changes along with them. Each of `parts` is
 * [off parts, on parts, how], by name, or null for all of them:
 *   {}            the old ones shrink to their middle and the new ones come up from it; a check is
 *                 drawn as it would be written
 *   { go: [x, y], r } the old ones move that far and turn by r as they shrink
 *   { arrow: true } an arrow goes where it points, and the other one grows out of the place it got to
 *   { spin: deg } the same shape in another direction or place: it turns in the plane and moves there
 *   { draw: true } the old ones are wiped off along their length and the new ones drawn
 * delay: ms from one to the next.
 */
function partsChange(from, to, into, { parts, delay = 0, hz = 1.5, z = 0.7 }) {
  const keep = keeper(), { set, veil } = keep, way = into ? 1 : -1, steps = [], taken = new Set();
  const owner = (el) => el.closest('[data-l]:not([data-l="all"])')?.getAttribute('data-l'), share = (t, i = 0) => 1 - settle((t - i * delay) / 1000, hz, z);
  const box = (els) => { const seen = els.filter((el) => !el.closest('mask')); return els.length ? heart((seen.length ? seen : els).map(placed)) : null; };
  const views = [from, to].map(inked), shown = (el, yes) => veil(el, yes ? 'visible' : 'hidden');
  const own = new Map(views.flat().map((el) => [el, el.getAttribute('transform') ?? ''])), move = (el, p) => set(el, 'transform', `${transform(p)} ${own.get(el)}`.trim());
  const shrink = (el, side, o, i, { go = [0, 0], r = 0 } = {}) => {
    if (written(el)) {
      steps.push((t) => { const w = side ? easeOut((t - i * delay - 130) / 300) : 1 - easeOut((t - i * delay) / 170); shown(el, w > 0.03); dash(set, el, w); });
      return;
    }
    const gone = side === (into ? 0 : 1);
    steps.push((t) => { const k = (share(t, i) - 0.5) * (side ? 2 : -2); shown(el, k > 0.02); if (k > 0.02) { const v = gone ? 1 - Math.min(1, k) : 0; move(el, { o, s: k > 1 ? 1 + (k - 1) / 2 : k, x: go[0] * v, y: go[1] * v, r: r * v }); } });
  };
  const mids = parts.map(([off, on, how = {}], i) => {
    const sides = [into ? off : on, into ? on : off].map((names, side) => views[side].filter((el) => names === null || names.split(' ').includes(owner(el)))), [a, b] = sides.map(box), at = [a ?? b, b ?? a];
    // A hole both states cut alike stays open while what stands in it changes.
    const cut = (el) => (el.closest('mask') ? `${el.getAttribute('d')}${el.getAttribute('stroke-width')}` : ''), holes = sides.map((els) => new Set(els.map(cut)));
    sides.forEach((els, side) => {
      for (const el of els) {
        taken.add(el);
        const o = at[side], away = [0, 1].map((j) => at[1 - side][j] - o[j]);
        if (cut(el) && holes[1 - side].has(cut(el))) steps.push((t) => shown(el, side ? share(t, i) >= 0.5 : share(t, i) < 0.5));
        else if (how.spin !== undefined) { shown(el, side); if (side) steps.push((t) => { const v = 1 - share(t, i); move(el, { o, x: away[0] * v, y: away[1] * v, r: -how.spin * way * v }); }); }
        else if (how.draw) steps.push((t) => {
          const k = clamp((share(t, i) - 0.5) * (side ? 2 : -2));
          shown(el, k > 0.04);
          if (painted(el, 'stroke') && isLine(el.getAttribute('d'))) set(el, 'stroke-dasharray', `${round(k)} 2`); else set(el, 'opacity', round(k));
        });
        else if (how.arrow) {
          // (both states draw the same arrow all the way, and the second takes over as its head turns)
          const same = (e) => owner(e) === owner(el) && Boolean(e.closest('mask')) === Boolean(el.closest('mask')), nth = els.filter(same).indexOf(el), other = sides[1 - side].filter((e) => Boolean(e.closest('mask')) === Boolean(el.closest('mask')))[nth];
          const pair = [el, other].map((e) => e?.getAttribute('d')), draw = other && arrow(...(side ? pair.reverse() : pair));
          if (!draw) { shrink(el, side, o, i); continue; }
          steps.push((t) => {
            const at = t - i * delay, flip = smooth((at - 110) / 170);
            shown(el, side ? share(t) >= 0.5 : share(t) < 0.5);
            set(el, 'd', draw({ gather: smooth(at / 160), push: 1.4 * smooth(at / 150) * (1 - flip), flip, go: at > 190 ? 1 - settle((at - 190) / 1000, 2, 0.6) : 0 }));
          });
        } else shrink(el, side, o, i, how);
      }
    });
    return at[0];
  });
  const rest = views.map((els) => els.filter((el) => !taken.has(el))), like = (el) => `${owner(el)} ${Boolean(el.closest('mask'))}`, both = rest.map((els) => new Set(els.map(like)));
  rest.forEach((els, side) => { for (const el of els) if (both[1 - side].has(like(el))) steps.push((t) => shown(el, side ? share(t) >= 0.5 : share(t) < 0.5)); else shrink(el, side, heart([placed(el)]), 0); });
  // Each state changes into the other's outline, so they meet where they change places.
  for (const k of new Set(rest[0].map(owner))) {
    const one = inkOf(from, [k]), two = inkOf(to, [k]);
    for (const [sig, g] of one) {
      const h = two.get(sig);
      if (!h || g.els.some((el) => taken.has(el))) continue;
      const ink = [g, h].map(({ els }) => els[0].getAttribute('stroke'));
      if (ink[0] !== ink[1] && ink.every(Boolean)) steps.push((t) => { for (const el of [...g.els, ...h.els]) set(el, 'stroke', tint(...ink, share(t))); });
      if (g.d.join() === h.d.join()) continue;
      const along = g.look === 's' && g.d.length === h.d.length ? g.d.map((d, i) => growAlong(d, h.d[i]) ?? blend(d, h.d[i], mids[0])) : null;
      const there = along ?? blends(g.d, h.d, mids[0]), here = along?.map((f) => (u) => f(1 - u)) ?? blends(h.d, g.d, mids[0]);
      steps.push((t) => { const u = clamp(share(t)); g.els.forEach((el, i) => set(el, 'd', there[i](u))); h.els.forEach((el, i) => set(el, 'd', here[i](1 - u))); });
    }
  }
  veil(from, 'visible'); veil(to, 'visible');
  from.parentNode.append(to);
  return { length: 900 + delay * (parts.length - 1), calm: calm(hz, z, delay * (parts.length - 1)), clear() { keep.back(); from.parentNode.append(into ? to : from); }, paint(t) { for (const step of steps) step(t); } };
}

const boxOf = (d) => { const pts = strandsOf(d).flatMap((s) => s.pts); return [0, 1].map((k) => [Math.min(...pts.map((p) => p[k])), Math.max(...pts.map((p) => p[k]))]); };
/** Whether two outlines share a corner of the box round them: one of them is then the other, cut. */
function cornered(a, b) { const [p, q] = [a, b].map(boxOf); return [0, 1].every((k) => p[k].some((v, i) => Math.abs(v - q[k][i]) < 0.3)); }
/** What takes a drawing made for the regular stroke width to the size the same object has in `own`, or null when that is another object. */
function resize(d, own) {
  const [a, b] = [d, own].map(boxOf);
  if ([0, 1].some((k) => a[k].some((v, i) => Math.abs(v - b[k][i]) > 0.9))) return null;
  return (p) => p.map((v, k) => { const [from, to] = [a[k], b[k]], size = from[1] - from[0]; return size < 0.1 ? v + to[0] - from[0] : to[0] + ((v - from[0]) * (to[1] - to[0])) / size; });
}

/**
 * An object opening or shutting. The on state draws all of it, its parts passing through drawings
 * of the way there.
 *   poses  { part: [off, half, on] } drawings of a part with the same segments in the same order.
 *          Without the first it is the off state's own, without the second none lies between, and
 *          without the last the on state's own. Half way is where a leaf stands edge-on.
 *          'name V6' is a layer of that state with V6 added to its path
 *   wipe   parts of the off state that are wiped off as it opens and drawn as it has shut
 *   sweep  the on state takes over from the off state across the icon, which a fill needs
 *   seam   a part drawn in halves, which meet along a line of its own: where that is a light one,
 *          the dark halves leave it open
 */
function poseChange(from, to, into, { poses, wipe = [], sweep: across, seam, hz = 1.5, z = 0.66 }) {
  const keep = keeper(), { set, veil } = keep, [off, on] = into ? [from, to] : [to, from], steps = [];
  const pick = (view, k) => inked(view).filter((el) => el.closest('[data-l]')?.getAttribute('data-l') === k), cut = (el) => Boolean(el.closest('mask'));
  const along = (el, keys) => {
    if (seam && on.dataset.variant === 'line-duo') keys = keys.map((d) => d?.replace(/Z/g, ''));
    const way = through(keys.filter(Boolean)) ?? through([keys[0], keys[keys.length - 1]]);
    if (!way) return;
    const two = keys.filter(Boolean).length > 2;
    // The ends of a turn are slow and its middle fast; past the end it comes back.
    steps.push((u) => set(el, 'd', !two ? way(0, (1 - Math.cos(Math.PI * u)) / 2) : u < 0.5 ? way(0, 1 - Math.cos(Math.PI * u)) : way(1, Math.sin(Math.PI * (u - 0.5)))));
  };
  // The drawings are made for one stroke width; at another the object is a little larger or smaller. A part
  // that one state does not draw by itself follows the largest one that it does.
  const sizes = [off, on].map((view, i) => Object.entries(poses).flatMap(([k, list]) => {
    const d = list[i * 2], of = (els) => { const seen = els.filter((el) => !cut(el)); return (seen.length ? seen : els).map((el) => el.getAttribute('d')); };
    if (!d?.startsWith('M')) return [];
    const named = of(pick(view, k));
    for (const own of named.length ? named : of(inked(view))) { const fit = resize(d, own); if (fit) return { k, size: span(d), fit, d: refit(d, own, fit) }; }
    return [];
  }).sort((a, b) => b.size - a.size));
  const sized = (d, k, i) => {
    // (a part of that state as it is drawn there, and what goes on from it)
    if (d && !d.startsWith('M')) { const [name, ...more] = d.split(' '); return pick([off, on][i], name)[0].getAttribute('d') + more.join(' '); }
    const own = sizes[i].find((x) => x.k === k), fit = d && sizes[i][0]?.fit;
    return own?.d ?? (fit ? movable(d)(fit) : d);
  };
  for (const [k, [shut, half, open]] of Object.entries(poses)) {
    const before = pick(off, k);
    for (const el of pick(on, k)) {
      const own = before.find((e) => cut(e) === cut(el)) ?? before[0];
      along(el, [sized(shut, k, 0) ?? own?.getAttribute('d') ?? el.getAttribute('d'), half, sized(open, k, 1) ?? el.getAttribute('d')]);
      const ink = [own, el].map((e) => e?.getAttribute('stroke'));
      if (!cut(el) && own && ink[0] !== ink[1] && painted(el, 'stroke') && painted(own, 'stroke')) steps.push((u) => set(el, 'stroke', tint(...ink, u)));
      // A light part only the open object shows is an edge of the shut one, which is dark.
      else if (!cut(el) && !own && ink[1]?.startsWith('var(--kl-light')) steps.push((u) => set(el, 'stroke', tint('currentColor', ink[1], u)));
      if (cut(el) && !before.some(cut) && !across) { const w = +(el.getAttribute('stroke-width') ?? 0); steps.push((u) => set(el, 'stroke-width', round(w * clamp(u * 4 - 0.25)))); }
    }
    if (across) { const last = pick(on, k)[0]; for (const el of before) along(el, [el.getAttribute('d'), null, last.getAttribute('d')]); }
  }
  const extra = element('g', {}, to.ownerSVGElement ?? to.parentNode), reveal = across ? sweep(on, off, across, keep, extra) : null;
  // (light lines lie under the dark ones)
  off.parentNode.append(off.dataset.variant === 'line-duo' && !across ? on : off);
  // A line cut out of the off state is cut out of the one that draws the object meanwhile.
  const hole = inked(on).map((el) => el.closest('[mask]')?.getAttribute('mask')).find(Boolean), mask = hole && [...on.querySelectorAll('mask')].find((m) => hole.includes(`#${m.id})`));
  const lent = [], left = new Set(wipe.flatMap((k) => pick(off, k)).map((el) => { if (!cut(el) || !mask) return el; const copy = mask.appendChild(el.cloneNode()); lent.push(copy); return copy; }));
  if (!across) for (const el of inked(off)) if (!left.has(el)) veil(el, 'hidden');
  veil(from, 'visible'); veil(to, 'visible');
  return {
    length: 900, calm: calm(hz, z),
    paint(t) {
      const far = 1 - settle(t / 1000, hz, z), u = into ? far : 1 - far;
      for (const step of steps) step(u);
      reveal?.(clamp(u));
      const w = into ? 1 - easeOut(t / 170) : easeOut((t - 260) / 260);
      for (const el of left) { set(el, 'stroke-dasharray', `${round(w)} 2`); set(el, 'stroke-opacity', w < 0.02 ? 0 : 1); }
    },
    clear() { keep.back(); extra.remove(); for (const el of lent) el.remove(); from.parentNode.append(into ? to : from); }
  };
}

const painted = (el, k) => (el.getAttribute(k) ?? 'none') !== 'none';
const pathsIn = (els) => els.flatMap((el) => (el.tagName === 'path' ? [el] : [...el.querySelectorAll('path')]));

/**
 * The paths of some parts, grouped by where they are drawn (the picture or one of its masks) and
 * how (filled, toned, stroked): { where, look, els, d } each, d being the data of every path.
 */
function inkOf(view, keys) {
  const masks = [...view.querySelectorAll('mask')], out = new Map();
  for (const key of keys) for (const el of pathsIn([...view.querySelectorAll(`[data-l="${key}"]`)].filter((e) => e.getAttribute('opacity') !== '0'))) {
    const where = masks.indexOf(el.closest('mask')), look = `${painted(el, 'fill') ? (/--kl-/.test(el.getAttribute('fill')) ? 't' : 'f') : ''}${painted(el, 'stroke') ? 's' : ''}`, sig = `${where} ${look}`;
    const group = out.get(sig) ?? out.set(sig, { where, look, els: [], d: [] }).get(sig);
    group.els.push(el);
    group.d.push(el.getAttribute('d'));
  }
  return out;
}

/** How one path turns into another: point by point when they are built alike, else by shape. */
function blend(a, b, away) {
  const [one, two] = [a, b].map(read), alike = one.length === two.length && one.every((sub, i) => sub.closed === two[i].closed && sub.segs.length === two[i].segs.length);
  const way = alike ? through([a, b]) : null;
  return way ? (u) => way(0, u) : morph([a], [b], { away })[0];
}
const blends = (a, b, away) => (a.length === b.length ? a.map((d, i) => blend(d, b[i], away)) : morph(a, b, { away }));

/** What a part shown on one side of the slash only is clipped to: that side, and all that lies past the slash's tip. */
function beyond(d, off) {
  const line = inked(off).find((el) => el.closest('[data-l="slash"]') && !el.closest('mask')), [{ start, segs }] = read(line.getAttribute('d'));
  const end = segs.at(-1).at(-1), size = Math.hypot(end[0] - start[0], end[1] - start[1]), [x, y] = [(end[0] - start[0]) / size, (end[1] - start[1]) / size], far = 60;
  const mid = heart([d]), side = Math.sign((mid[0] - start[0]) * -y + (mid[1] - start[1]) * x) || 1, n = [-y * side * far, x * side * far], a = [start[0] - x * far, start[1] - y * far];
  return (w) => {
    if (w > 0.99) return d;
    const tip = [start[0] + x * size * w, start[1] + y * size * w], last = [tip[0] + x * far, tip[1] + y * far];
    const pts = [[a[0] + n[0], a[1] + n[1]], a, tip, [tip[0] - n[0], tip[1] - n[1]], [last[0] - n[0], last[1] - n[1]], [last[0] + n[0], last[1] + n[1]]];
    return `M${pts.map((p) => p.map(round).join(' ')).join('L')}Z`;
  };
}

/**
 * A slash drawn on or wiped off along its length. The slashed state draws the icon all the while,
 * so the cut beside the slash opens and closes with it. Where the two differ, its parts take the
 * shape of the other state's as the slash goes; lines only that one has are drawn meanwhile.
 */
function slashChange(from, to, into, draws) {
  const keep = keeper(), { set, veil } = keep, [off, on] = into ? [from, to] : [to, from], length = into ? 340 : 420;
  const name = (el) => el.closest('[data-l]').getAttribute('data-l'), has = new Set(inked(off).map(name));
  const slash = [], shapes = [], extra = [];
  const lines = inked(on).filter((el) => !has.has(name(el)) && !el.closest('mask') && isLine(el.getAttribute('d')));
  // (in a mask black cuts out and white puts back, so the two never stand for each other)
  const like = (el) => `${name(el)} ${el.closest('mask') ? `${el.getAttribute('fill')}/${el.getAttribute('stroke')}` : `${painted(el, 'fill')} ${painted(el, 'stroke')}`}`, goals = new Map(inked(on).map((el) => [like(el), el]));
  const kept = new Set(inked(on).map(name));
  for (const el of inked(off)) {
    const a = el.getAttribute('d'), goal = goals.get(like(el)), b = goal?.getAttribute('d');
    if (name(el) === 'slash') { slash.push([el, isLine(a) ? null : beyond(a, off)]); continue; }
    if (!kept.has(name(el))) { const shape = grow(a, name(el) === 'erase' ? [3, 3] : heart([a])); slash.push([el, isLine(a) ? null : shape]); continue; }
    if (!goal) continue;
    const ink = [el, goal].map((e) => e.getAttribute('stroke'));
    if (!el.closest('mask') && painted(el, 'stroke') && ink[0] !== ink[1]) shapes.push([el, 'stroke', (u) => tint(...ink, u)]);
    if (a === b) continue;
    const [one, two] = [a, b].map(read);
    if (one.length === two.length && one.every((sub, i) => sub.closed === two[i].closed)) shapes.push([el, 'd', blend(a, b)]);
    else if (two.length > one.length && !painted(el, 'fill')) {
      // Strands the cut left out are drawn beside the ones it kept.
      const rest = b.match(/M[^M]*/g), mids = rest.map((d) => heart([d])), near = ([x, y]) => rest.reduce((best, d, i) => (d && (best < 0 || Math.hypot(mids[i][0] - x, mids[i][1] - y) < Math.hypot(mids[best][0] - x, mids[best][1] - y)) ? i : best), -1);
      const pairs = a.match(/M[^M]*/g).map((d) => { const i = near(heart([d])), to = rest[i]; rest[i] = null; return d.trim() === to.trim() ? () => d : blend(d, to); });
      shapes.push([el, 'd', (u) => pairs.map((p) => p(u)).join('')]);
      for (const d of rest) if (d) { const more = el.parentNode.insertBefore(el.cloneNode(), el); more.setAttribute('d', d); more.setAttribute('stroke', ink[1]); extra.push(more); lines.push(more); }
    } else {
      // An outline that stops at the cut closes along itself as the slash goes.
      const along = painted(el, 'fill') ? null : growAlong(a, b);
      if (along) { shapes.push([el, 'd', along]); continue; }
      // Where that cannot be, it is the whole one, which the cut hides, at its own size.
      const size = Math.min(1, span(a) / span(b)), from = heart([a]), at = heart([b]), whole = movable(b), small = size > 0.9 || cornered(a, b) ? 1 : size;
      shapes.push([el, 'd', (u) => { const k = small + (1 - small) * u, w = small === 1 ? 1 : u; return whole(([x, y]) => [from[0] + (at[0] - from[0]) * w + (x - at[0]) * k, from[1] + (at[1] - from[1]) * w + (y - at[1]) * k]); }]);
    }
  }
  // A closed part that only the whole object has room for grows where it is.
  const buds = inked(on).filter((el) => !has.has(name(el)) && !el.closest('mask') && !isLine(el.getAttribute('d'))).map((el) => [el, grow(el.getAttribute('d'), heart([el.getAttribute('d')]))]);
  for (const el of inked(on)) if (!lines.includes(el) && !buds.some(([bud]) => bud === el)) veil(el, 'hidden');
  veil(from, 'visible'); veil(to, 'visible');
  const dash = (el, w) => { set(el, 'stroke-dasharray', `${round(w)} 2`); set(el, 'stroke-opacity', w < 0.06 ? 0 : 1); };
  return {
    length, own: into && !draws,
    clear() { keep.back(); for (const el of extra) el.remove(); },
    paint(t) {
      const w = into ? 1 - easeOut((t / length) * 1.1) : easeOut(t / length);
      for (const [el, shape] of slash) { if (shape) set(el, 'd', shape(w)); else dash(el, w); }
      for (const [el, k, value] of shapes) set(el, k, value(1 - w));
      for (const el of lines) dash(el, clamp(1 - 2 * w));
      for (const [el, shape] of buds) { const k = clamp(1 - 2 * w); set(el, 'd', shape(k)); set(el, 'opacity', round(clamp(k * 6))); }
    }
  };
}

/**
 * One change from a state to the other: paint(t, age) draws the pose at t ms, clear() takes everything
 * back to rest. own says that the new state then plays its hover motion. From `calm` ms on it looks
 * finished. t runs backwards when the change is taken back; age, the time since it began, does not.
 *
 * Without a setting of its own, a part the two states draw alike stays. A part that is another shape
 * in the other state turns into it: parts of one name by themselves, others as move.pairs says
 * ([off, on, { turn }]); with { ghost: true } it fades out where it was and in where it will be.
 * What is left is drawn or wiped along its length when it is a line, and grows out of a point or
 * closes into it when it is not. move, from styles/line/states.mjs:
 *   whole, parts, badge, poses   see wholeChange, partsChange, badgeChange and poseChange
 *   turn   degrees the whole icon turns, when the other state is the same icon turned
 */
function changeOf(kind, from, to, into, move = {}, draws = false) {
  if (fills(kind)) return markChange(from, to, into, move);
  if (move.poses) return poseChange(from, to, into, move);
  if (move.whole) return wholeChange(from, to, into, move.whole);
  if (move.badge) return badgeChange(from, to, into, move.badge);
  if (move.parts) return partsChange(from, to, into, move);
  const slashed = (into ? from : to).querySelector('[data-l="slash"]') && !(into ? to : from).querySelector('[data-l="slash"]');
  if (slashed) return slashChange(from, to, into, draws);
  const keep = keeper(), { set, veil } = keep, extra = [], { hz = 2.1, z = 0.62 } = move;
  const clear = () => {
    keep.back();
    for (const el of extra) el.remove();
    from.parentNode.append(into ? to : from);
  };
  const steps = [];
  const spring = (t) => 1 - settle(t / 1000, hz, z);
  if (move.turn) {
    veil(from, 'visible'); veil(to, 'hidden');
    const turn = into ? move.turn : -move.turn;
    return { length: 900, calm: calm(hz, z), clear, paint(t) { set(from, 'transform', transform({ r: turn * spring(t) })); } };
  }
  const A = partsOf(from), B = partsOf(to), looks = (parts) => new Set([...parts.values()].map((p) => p.look)), inA = looks(A), inB = looks(B);
  const pairs = (move.pairs ?? []).map(([a, b, how = {}]) => (into ? [a.split(' '), b.split(' '), how] : [b.split(' '), a.split(' '), { ...how, turn: -(how.turn ?? 0) }]));
  // Parts already spoken for: `-name` in the old state, `+name` in the new one.
  const named = new Set(pairs.flatMap(([a, b]) => [...a.map((k) => `-${k}`), ...b.map((k) => `+${k}`)]));
  for (const k of A.keys()) {
    if (!B.has(k) || A.get(k).look === B.get(k).look || named.has(`-${k}`) || named.has(`+${k}`)) continue;
    pairs.push([[k], [k], {}]);
    named.add(`-${k}`).add(`+${k}`);
  }
  const gone = [...A.keys()].filter((k) => !named.has(`-${k}`) && !inB.has(A.get(k).look));
  const come = [...B.keys()].filter((k) => !named.has(`+${k}`) && !inA.has(B.get(k).look));
  // Shapes change in the old state's drawing, or in the new one's when only that cuts the parts
  // out of each other: the cuts then follow them all the way.
  const cutIn = (parts, list) => list.some((k) => parts.get(k)?.cut), masked = (view, k) => view.querySelector(`mask [data-l="${k}"]`);
  const inNew = (cutIn(B, come) && !cutIn(A, gone)) || (!cutIn(A, gone) && pairs.some(([a, b]) => b.some((k) => masked(to, k)) && !a.some((k) => masked(from, k))));
  // What stays shows in one state at a time: in the one whose shapes change, else in the new one
  // at once, or after a part cut out of the old one has closed. The other state lies on top, so
  // no tone covers what it still draws.
  const late = pairs.length ? (inNew ? 0 : Infinity) : cutIn(A, gone) ? 130 : 0;
  const share = (old) => {
    for (const [k, { els }] of A) if (!gone.includes(k) && !named.has(`-${k}`)) for (const el of els) veil(el, old ? '' : 'hidden');
    for (const [k, { els }] of B) if (!come.includes(k) && !named.has(`+${k}`)) for (const el of els) veil(el, old ? 'hidden' : '');
  };
  from.parentNode.append(pairs.length && !inNew ? to : from);
  veil(from, 'visible'); veil(to, 'visible');

  for (const [a, b, how] of pairs) {
    const [view, keys, other, others] = inNew ? [to, b, from, a] : [from, a, to, b];
    const one = inkOf(view, keys), two = inkOf(other, others), left = new Map(two);
    const turned = inNew ? { ...how, turn: -(how.turn ?? 0) } : how, way = (t) => (inNew ? 1 - spring(t) : spring(t)), far = how.ghost ? (t) => (way(t) < 0.5 ? 0 : 1) : way;
    if (how.ghost) for (const k of keys) for (const el of view.querySelectorAll(`[data-l="${k}"]`)) if (!el.closest('mask')) steps.push((t) => set(el, 'opacity', round(Math.abs(Math.cos(Math.PI * clamp(way(t)))))));
    for (const k of others) for (const el of (inNew ? A : B).get(k)?.els ?? []) if (!el.closest('mask')) veil(el, 'hidden');
    for (const sig of one.keys()) left.delete(sig);
    const picture = (groups) => { const all = [...groups.entries()].filter(([, g]) => g.where < 0); return all.find(([, g]) => !g.look.includes('t')) ?? all[0]; }, exact = [...one].some(([sig, g]) => g.where < 0 && two.has(sig));
    for (const [sig, group] of one) {
      let goal = two.get(sig), fades = false;
      if (!goal) {
        // A copy in a mask that the other state has no use for follows the part it copies; so does
        // a tone only this state has, as it fades.
        const match = picture(group.where < 0 && !exact ? left : two) ?? picture(two) ?? (group.where < 0 ? undefined : [...two.entries()][0]);
        goal = match?.[1];
        if (group.where < 0 && !exact && match) left.delete(match[0]);
        fades = group.where < 0 && (exact || !goal);
      }
      if (fades) for (const el of group.els) steps.push((t) => set(el, 'opacity', round(clamp(inNew ? (t - 120) / 200 : 1 - t / 200))));
      if (!goal) continue;
      for (const el of group.els) veil(el, group.where < 0 ? 'visible' : '');
      const shapes = morph(group.d, goal.d, turned);
      steps.push((t) => { const u = far(t); group.els.forEach((el, i) => set(el, 'd', shapes[i](u))); });
    }
    // What only the other state draws of the part comes in as the shape arrives, or goes as it leaves.
    // Its tone goes under the lines that are changing.
    const under = [...one.values()].find((g) => g.where < 0 && !g.look.includes('t'))?.els[0];
    for (const group of left.values()) if (group.where < 0) for (const own of group.els) {
      const el = group.look.includes('t') && under ? under.parentNode.insertBefore(own.cloneNode(), under) : own;
      if (el !== own) extra.push(el);
      veil(el, 'visible');
      steps.push((t) => set(el, 'opacity', round(clamp(inNew ? 1 - t / 160 : (t - 140) / 200))));
    }
  }
  const leave = (view, k, parts, sign) => {
    const order = sign > 0 ? come.indexOf(k) : 0, start = sign > 0 ? Math.max(late === Infinity ? 0 : late, 110) + order * 60 : 0;
    const there = (t) => (sign > 0 ? (t - start) / 1000 : 0), out = (t) => 1 - easeOut(t / 210);
    const { els } = parts.get(k);
    for (const el of pathsIn(els)) {
      const d = el.getAttribute('d');
      if (isLine(d) && painted(el, 'stroke')) steps.push((t) => { const w = sign > 0 ? easeOut(there(t) / 0.3) : out(t); set(el, 'stroke-dasharray', `${round(w)} 2`); set(el, 'stroke-opacity', w < 0.02 ? 0 : 1); });
      else { const shape = grow(d, middle(els[0])); steps.push((t) => { const w = sign > 0 ? 1 - settle(there(t), 2.4, 0.55) : out(t); set(el, 'd', shape(Math.max(0, w))); set(el, 'opacity', round(clamp(w * 6))); }); }
    }
  };
  for (const k of gone) leave(from, k, A, -1);
  for (const k of come) leave(to, k, B, 1);
  const paint = (t) => {
    share(t < late);
    for (const step of steps) step(t);
  };
  return { paint, clear, length: 900, calm: calm(hz, z, come.length ? 110 + come.length * 60 : 0) };
}

/**
 * What is left of a hover motion that a change cuts short. It goes on over the change, in both
 * states, and dies away meanwhile. lay(t) bends what the change has just painted, and is false once
 * nothing is left; lift() takes that off again, which the change needs before it paints or ends.
 * views: the old state and the new one, at rest. What shows on hover only goes on in the old one alone,
 * lest it be drawn twice, or in both where it is a hole. A part with a drawing of its own for the
 * open object (shackle-open) hands over to the other (shackle).
 */
function remains(views, poseAt) {
  const strands = (path) => path.getAttribute('d').split('M').length - 1;
  const was = [], put = (el, k, v) => { was.push([el, k, el.getAttribute(k)]); el.setAttribute(k, v); };
  const nodes = new Map(), fitOf = (el) => { const v = (el.getAttribute('data-fit') ?? '').split(' ').map(Number); return v.length === 3 ? v : null; };
  const copies = (view, name) => [...view.querySelectorAll(`[data-l="${name}"]`)], other = (name) => (name.endsWith('-open') ? name.slice(0, -5) : `${name}-open`);
  const find = (name) => views.flatMap((view, i) => {
    const own = copies(view, name), all = own.length || !i ? own : copies(view, other(name));
    return all.map((el) => ({ el, fill: view.dataset.variant === 'fill', ghost: el.getAttribute('opacity') === '0', fit: fitOf(el), paths: pathsIn([el]).map((path) => [path, strands(path)]) })).filter(({ el, ghost }) => !ghost || !i || el.closest('mask'));
  });
  for (const name of Object.keys(poseAt(0))) nodes.set(name, find(name));
  return {
    lift() { while (was.length) { const [el, k, v] = was.pop(); if (v === null) el.removeAttribute(k); else el.setAttribute(k, v); } },
    lay(t) {
      const left = 1 - smooth(t / FADE);
      if (!left) return false;
      const near = (v, home) => home + ((v ?? home) - home) * left, bent = new Map();
      for (const [name, q] of Object.entries(poseAt(t))) for (const { el, fill, ghost, fit, paths } of nodes.get(name) ?? []) {
        const drawn = near(q.w, 1), p = { o: q.o, x: near(q.x, 0), y: near(q.y, 0), r: near(q.r, 0), s: near(q.s, 1) * (fill ? 0.7 + 0.3 * drawn : 1), sx: near(q.sx, 1), sy: near(q.sy, 1) };
        put(el, 'transform', transform(p, fit));
        const seen = ghost ? (q.a ?? 0) * left : +(el.getAttribute('opacity') ?? 1) * near(q.a, 1) * (fill ? drawn : 1);
        if (ghost || seen < 1) put(el, 'opacity', round(clamp(seen)));
        if (drawn < 1 && !fill) for (const [path, n] of paths) { const w = Math.min(drawn, parseFloat(path.getAttribute('stroke-dasharray') ?? 1)) * (n / strands(path)); put(path, 'stroke-dasharray', `${round(clamp(w))} 2`); if (w < 0.03) put(path, 'stroke-opacity', 0); }
        const gx = near(q.gx, 1), gy = near(q.gy, 1);
        if (gx === 1 && gy === 1) continue;
        for (const [path] of paths) {
          const own = bent.get(path), [k, dx, dy] = fit && !path.hasAttribute('transform') ? fit : [1, 0, 0], [x, y] = q.o ?? [12, 12];
          if (!own || own.el.contains(el)) bent.set(path, { el, by: [gx, gy, x * k + dx, y * k + dy] });
        }
      }
      for (const [path, { by }] of bent) put(path, 'd', scalePath(path.getAttribute('d'), ...by));
      return true;
    }
  };
}

/** Attaches a toggle's motion to its rendered <svg>; the same controller as animate(). */
export function animateToggle(svg, { kind, off, on, move, hover = [] }, { state = {} } = {}) {
  const views = [off, on].map((ic, i) => {
    const el = svg.querySelector(`[data-state="${i ? 'on' : 'off'}"]`);
    // (a motion that draws the icon from nothing would take away what has just come on)
    const fx = hover[i] ?? ic.line.fx;
    return { el, hover: attach(el, fx), draws: [].concat(fx ?? []).some((e) => e.t === 'draw') };
  });
  const raf = globalThis.requestAnimationFrame ?? ((fn) => setTimeout(() => fn(performance.now()), 16));
  const caf = globalThis.cancelAnimationFrame ?? clearTimeout;
  let active = Boolean(state.active), hovered = false, frame = 0, change = null, rest = null;
  // Where the change stands (at), which way it runs (1, or -1 once it is taken back) and how fast.
  let at = 0, way = 1, speed = 1, last = 0, born = 0;
  const show = () => views.forEach(({ el }, i) => (Boolean(i) === active ? el.removeAttribute('visibility') : el.setAttribute('visibility', 'hidden')));
  const end = () => {
    caf(frame);
    rest?.lift(); rest = null;
    change?.clear(); change = null;
  };
  const settleNow = () => { end(); for (const v of views) v.hover.rest(); };
  const draw = (now) => {
    rest?.lift();
    change.paint(at, now - born);
    if (rest && !rest.lay(now - born)) rest = null;
  };
  const tick = (now) => {
    const dt = Math.max(0, now - last);
    last = Math.max(last, now);
    // Taken back, it slows down, turns round and hurries past the part where little moves.
    if (way < 0 || speed !== 1) { const goal = way > 0 ? 1 : -Math.min(2.2, Math.max(1, at / 300)); speed = goal + (speed - goal) * Math.exp(-dt / 30); }
    at = Math.min(at + speed * dt, change.length);
    if (way > 0 ? at >= change.length : at <= 0) {
      const own = way > 0 && change.own;
      end(); show();
      if (own) views[Number(active)].hover.play();
      return;
    }
    at = Math.max(0, at);
    draw(now);
    frame = raf(tick);
  };
  const turn = (next, instant) => {
    if (next === active) return;
    const still = instant || reduced();
    if (change && !still && (way < 0 || at < (change.calm ?? change.length))) { active = next; way = -way; show(); return; }
    end();
    const from = views[Number(active)], to = views[Number(next)], left = still ? null : from.hover.leave();
    for (const v of views) v.hover.rest();
    active = next;
    show();
    if (still) return;
    if (left) rest = remains([from.el, to.el], left);
    change = changeOf(kind, from.el, to.el, active, move, to.draws);
    at = 0; way = 1; speed = 1; born = last = performance.now();
    change.paint(0, 0);
    rest?.lay(0);
    frame = raf(tick);
  };
  show();
  return {
    hover(next) {
      if (Boolean(next) === hovered) return;
      hovered = Boolean(next);
      // (a change under way finishes before the icon answers the pointer again)
      if (!hovered || !change) views[Number(active)].hover.hover(hovered);
    },
    state(next, instant) { if (next && 'active' in next) turn(Boolean(next.active), instant); },
    get hovered() { return hovered; },
    get active() { return active; },
    /** The change under way, or null: tools/line-film.mjs records it. */
    get change() { return change; },
    svg,
    destroy: settleNow
  };
}
