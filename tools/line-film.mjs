// The changes of the icons with two states (styles/line/states.mjs) as films, for the packages that do not
// run the web's state engine (packages/core/src/line-state.js): Swift, Flutter, Rust and Go. Each change is
// played here by that engine, and what it draws is kept as tracks that a small player reads at any time.
//
// A film:
//   { l: how long it runs, c: when it looks finished (ms), o: 1 when the new state then plays its hover motion,
//     v: what is drawn, back to front: { s: 0 the off state, 1 the on state, 2 lines that fly off (they run on
//        the time since the change began and never backwards), m: matrix, a: opacity, c: clip path, i: items } }
//   An item is a path in a layer: { k: the layer's name, d: path, m: matrix, a: opacity, w: share of the stroke
//     that is drawn, f: fill ink, s: stroke ink, b: [a, b] the stroke width a·s + b at stroke width s, x: what the
//     width is multiplied by, e: 1 for even-odd, u: 1 for a butt cap, j: 1 for a mitred join, q: masks, outermost first }
//   A mask is white over the icon's box, and its items are drawn on it in black or white ('k', 'w').
//   Inks: 'd' the lines, 'l' the light tone, 'a' the area tone, 'b' + one of them the badge's colour, or that
//   ink where none is set; [from, to, track] is a mix of two.
// d, m, a, w, c and x are places in the tables of the toggle (d and c in `d`, the others in `t`), which its
// films share:
//   t: [ms, value, ms, value, …], straight between two keys; the last of two keys at one time counts from there
//      on. A matrix has six values a key.
//   d: [[ms, commands, from, to, track], …]: from `ms` on the path with these commands (M L C Z, absolute) has
//      the numbers `from`, moved toward `to` by the track's value; `to` and the track are left out of a still one.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { line, lineIconMarkup, LINE_VARIANTS } from '../packages/core/src/line.js';
import { read } from '../packages/core/src/line-path.js';
import { toggle } from '../packages/core/src/line-state.js';
import { matrix, multiply } from '../packages/react-native/src/path.js';
import { parse } from '../packages/react-native/src/node.js';
import { hoverOf, STATES } from '../styles/line/states.mjs';

export const FILM_STROKES = [1.5, 2, 2.5];
const STEP = 8, SAME = [1, 0, 0, 1, 0, 0];
const fine = (v, n = 3) => { const r = +v.toFixed(n); return r === 0 ? 0 : r; };

// ---------- The engine, run by hand ----------

/** Runs `play` with a clock of its own in place of the page's. */
function withClock(play) {
  const kept = ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'matchMedia'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  let now = 0, due = null;
  const put = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  put('performance', { now: () => now });
  put('requestAnimationFrame', (f) => { due = f; return 1; });
  put('cancelAnimationFrame', () => { due = null; });
  put('matchMedia', () => ({ matches: false }));
  try {
    return play({ start() { now = 0; due = null; }, step(ms) { now += ms; const f = due; due = null; f?.(now); return Boolean(due); } });
  } finally {
    for (const [k, was] of kept) if (was) Object.defineProperty(globalThis, k, was); else delete globalThis[k];
  }
}

// ---------- What a frame draws ----------

const ink = (v) => {
  if (v === undefined || v === 'none') return 0;
  if (v === 'currentColor') return 'd';
  if (v === '#000') return 'k';
  if (v === '#fff') return 'w';
  if (v.startsWith('var(--ki-b, ')) return `b${ink(v.slice(12, -1))}`;
  if (v.startsWith('var(--kl-light')) return 'l';
  if (v.startsWith('var(--kl-fill')) return 'a';
  if (v.startsWith('color-mix(in srgb, ')) {
    // (a comma outside brackets parts the two)
    const all = v.slice(19, -1);
    let depth = 0, at = 0;
    for (; at < all.length && (depth || all[at] !== ','); at++) depth += all[at] === '(' ? 1 : all[at] === ')' ? -1 : 0;
    const [, to, share] = /^(.*) (\d+)%$/.exec(all.slice(0, at));
    return [ink(all.slice(at + 2)), ink(to), share / 100];
  }
  throw new Error(`line-film: unknown paint ${v}`);
};
const hidden = (n, above) => { const own = n.style.visibility; return own ? own === 'hidden' : n.attrs.visibility ? n.attrs.visibility === 'hidden' : above; };
const url = (v) => /^url\(#(.*)\)$/.exec(v ?? '')?.[1];

/** One path of a layer, as it is drawn now. base: the matrix of the groups between the state and the path. */
function item(path, layer, base, a, off) {
  const { attrs } = path, dash = attrs['stroke-dasharray'];
  const still = attrs['stroke-opacity'] !== undefined && Number(attrs['stroke-opacity']) === 0;
  return {
    id: path.key, k: layer, d: attrs.d, m: attrs.transform ? multiply(base, matrix(attrs.transform)) : base,
    a: hidden(path, off) ? 0 : a * Number(attrs.opacity ?? 1), w: still ? 0 : dash ? Math.min(1, parseFloat(dash)) : 1,
    f: ink(attrs.fill), s: ink(attrs.stroke), width: Number(attrs['stroke-width'] ?? 1), e: attrs['fill-rule'] === 'evenodd' ? 1 : 0, u: attrs['stroke-linecap'] === 'butt' ? 1 : 0, r: attrs['stroke-linecap'] === 'round' ? 1 : 0, j: attrs['stroke-linejoin'] === 'round' ? 0 : 1
  };
}
/** All that is drawn now: the states and what the change adds, back to front. */
function frame(tree) {
  const out = [], clips = Object.fromEntries(tree.querySelectorAll('clipPath').map((c) => [c.attrs.id, c.children[0].attrs.d]));
  const masks = new Map();
  const maskOf = (id) => {
    if (masks.has(id)) return masks.get(id);
    const node = tree.querySelectorAll('mask').find((n) => n.attrs.id === id), items = [];
    const walk = (n, layer, base, a) => {
      const m = n.attrs.transform ? multiply(base, matrix(n.attrs.transform)) : base;
      for (const c of n.children) if (c.tagName === 'path') items.push(item(c, layer, m, a, false)); else if (c.tagName === 'g') walk(c, c.attrs['data-l'] ?? layer, m, a * Number(c.attrs.opacity ?? 1));
    };
    walk(node, '', SAME, 1);
    masks.set(id, items);
    return items;
  };
  const view = (g, s) => {
    const v = { s, m: g.attrs.transform ? matrix(g.attrs.transform) : SAME, a: Number(g.attrs.opacity ?? 1), c: clips[url(g.attrs['clip-path'])] ?? null, i: [] };
    const walk = (n, layer, base, a, off, q) => {
      for (const c of n.children) {
        if (c.tagName === 'defs') continue;
        const gone = hidden(c, off);
        if (c.tagName === 'path') { v.i.push({ ...item(c, layer, base, a, off), q }); continue; }
        const name = c.attrs['data-l'], t = c.attrs.transform;
        // (a state drawn on its side: the turn belongs to all of it)
        if (!layer && !name && t) v.m = multiply(v.m, matrix(t));
        walk(c, name ?? layer, layer && t ? multiply(base, matrix(t)) : base, a * Number(c.attrs.opacity ?? 1), gone, c.attrs.mask ? [...q, maskOf(url(c.attrs.mask))] : q);
      }
    };
    walk(g, '', SAME, 1, hidden(g, false), []);
    out.push(v);
  };
  for (const g of tree.children) {
    const states = g.children.filter((c) => c.attrs['data-state']);
    if (states.length) for (const c of states) view(c, c.attrs['data-state'] === 'on' ? 1 : 0);
    else if (g.children.some((c) => c.tagName === 'path')) view(g, 2);
  }
  return out;
}

// ---------- Tracks ----------

/** Keys of a track that stay within `near` of every sample, jumps kept sharp unless it is `smooth`. */
function keys(times, rows, near, smooth = false) {
  const out = [], put = (i, row = rows[i], t = times[i]) => out.push(t, ...row.map((v) => fine(v, 4)));
  // A jump is far larger than the steps on both sides of it: a part moving fast is no jump.
  const step = (i, k) => (i > 0 && i < rows.length ? Math.abs(rows[i][k] - rows[i - 1][k]) : 0);
  const jump = (i) => !smooth && near.some((n, k) => step(i, k) > Math.max(40 * n, 0.45, 4 * step(i - 1, k), 4 * step(i + 1, k)));
  let from = 0;
  put(0);
  if (rows.every((r) => r.every((v, k) => Math.abs(v - rows[0][k]) <= near[k] / 4))) return out;
  while (from < rows.length - 1) {
    if (jump(from + 1)) { put(from, rows[from], times[from + 1]); put(from + 1); from++; continue; }
    let to = from + 1;
    for (let next = to + 1; next < rows.length && !jump(next); next++) {
      const fits = (i) => { const u = (times[i] - times[from]) / (times[next] - times[from]); return rows[i].every((v, k) => Math.abs(rows[from][k] + (rows[next][k] - rows[from][k]) * u - v) <= near[k]); };
      let ok = true;
      for (let i = from + 1; i < next && ok; i++) ok = fits(i);
      if (!ok) break;
      to = next;
    }
    put(to);
    from = to;
  }
  // (a track that has come to rest needs no more keys)
  const size = rows[0].length + 1, equal = (a, b) => a.slice(1).every((v, k) => v === b[k + 1]);
  while (out.length > size && equal(out.slice(-size), out.slice(-2 * size, -size))) out.splice(-size);
  return out;
}

const numbers = new Map();
/** Path data as its commands and their numbers, curves and lines only. */
function spell(d) {
  if (numbers.has(d)) return numbers.get(d);
  let c = '';
  const n = [];
  for (const { start, segs, closed } of read(d || '')) {
    c += 'M'; n.push(...start);
    for (const s of segs) { c += s.length > 1 ? 'C' : 'L'; n.push(...s.flat()); }
    if (closed) c += 'Z';
  }
  const out = { c, n: n.map((v) => fine(v)) };
  numbers.set(d, out);
  return out;
}

/** Shapes of the same commands without the points that lie on a straight line between their neighbours in all of them. */
function fewer(list) {
  const { c } = list[0];
  if (!/L{6}/.test(c)) return list;
  const at = [];
  for (let i = 0, k = 0; i < c.length; i++) { at.push(k); k += c[i] === 'C' ? 6 : c[i] === 'Z' ? 0 : 2; }
  const some = list.filter((_, i) => i % 4 === 0 || i === list.length - 1), kept = [0];
  const near = (a, b, k) => some.every(({ n }) => {
    const [x, y] = [n[at[b]] - n[at[a]], n[at[b] + 1] - n[at[a] + 1]], [p, q] = [n[at[k]] - n[at[a]], n[at[k] + 1] - n[at[a] + 1]], size = x * x + y * y, u = size ? Math.min(1, Math.max(0, (p * x + q * y) / size)) : 0;
    return Math.hypot(p - x * u, q - y * u) < 0.008;
  });
  for (let i = 1; i < c.length; i++) {
    const from = kept.at(-1);
    let to = i;
    if (c[i] === 'L' && 'ML'.includes(c[from])) while (c[to + 1] === 'L' && Array.from({ length: to + 1 - from - 1 }, (_, j) => from + 1 + j).every((k) => near(from, to + 1, k))) to++;
    kept.push(to);
    i = to;
  }
  const cut = kept.map((i) => c[i]).join('');
  return list.map(({ n }) => ({ c: cut, n: kept.flatMap((i) => n.slice(at[i], at[i] + (c[i] === 'C' ? 6 : c[i] === 'Z' ? 0 : 2))) }));
}

/** The tables the films of one toggle share. */
function tables() {
  const t = [], d = [], seen = new Map();
  const place = (list, kind, entry) => { const key = kind + JSON.stringify(entry); if (!seen.has(key)) { seen.set(key, list.length); list.push(entry); } return seen.get(key); };
  const track = (times, rows, near, smooth) => place(t, 't', keys(times, rows, near, smooth));
  return {
    t, d, track,
    path(times, data) {
      const all = data.map(spell), out = [];
      let i = 0;
      while (i < all.length) {
        let end = i + 1;
        while (end < all.length && all[end].c === all[i].c) end++;
        all.splice(i, end - i, ...fewer(all.slice(i, end)));
        // As much of the way as one straight move from a shape to another gives.
        while (i < end) {
          const a = all[i].n, far = (n) => n.reduce((m, v, k) => Math.max(m, Math.abs(v - a[k])), 0);
          const fit = (to, near = 0.016) => {
            let best = i, most = 0;
            for (let j = i + 1; j < to; j++) { const l = far(all[j].n); if (l > most) { most = l; best = j; } }
            if (most < 0.004) return { u: null, most: 0 };
            const way = all[best].n.map((v, k) => v - a[k]), size = way.reduce((m, v) => m + v * v, 0), u = [];
            for (let j = i; j < to; j++) {
              const w = all[j].n.reduce((m, v, k) => m + (v - a[k]) * way[k], 0) / size;
              if (all[j].n.some((v, k) => Math.abs(a[k] + way[k] * w - v) > near)) return null;
              u.push([w]);
            }
            return { u, most, to: all[best].n };
          };
          // (two shapes always lie on one line, and each stretch starts where the one before it ends)
          let last = Math.min(i + 2, end), made = fit(last);
          const whole = fit(end);
          if (whole) { last = end; made = whole; }
          else {
            let low = last, high = end;
            while (high - low > 1) { const mid = (low + high) >> 1, f = fit(mid, 0.03); if (f) { low = mid; made = f; } else high = mid; }
            last = low;
          }
          out.push(made.u ? [times[i], all[i].c, a, made.to, track(times.slice(i, last), made.u, [0.01 / made.most], true)] : [times[i], all[i].c, a]);
          i = last === end ? end : last - 1;
        }
      }
      return place(d, 'd', out);
    }
  };
}

// ---------- Films ----------

/** What is drawn in every frame of a change, { t, v } each, and the change's own settings. */
function shoot(ic, { variant, strokeWidth, active }) {
  return withClock((clock) => {
    clock.start();
    const tree = parse(lineIconMarkup(ic, { variant, strokeWidth, active }).replaceAll('__K__', 'k')), ctl = ic.animate(tree, { variant, state: { active } });
    let set = null;
    ctl.state({ active: !active });
    set = ctl.change;
    const frames = [{ t: 0, v: frame(tree) }], last = Math.max(set.length, 700);
    for (let t = STEP; t < set.length; t += STEP) { clock.step(STEP); frames.push({ t, v: frame(tree) }); }
    ctl.destroy();
    return { frames, set, last };
  });
}

function film(ic, options, table) {
  const { frames, set } = shoot(ic, options), wide = shoot(ic, { ...options, strokeWidth: options.strokeWidth + 0.2 }).frames, times = frames.map((f) => f.t);
  const one = (get, near) => table.track(times, frames.map((f) => [get(f)]), [near]), NEAR = [0.0015, 0.0015, 0.0015, 0.0015, 0.015, 0.015];
  const still = (rows) => rows.every((r) => r.every((v, k) => Math.abs(v - SAME[k]) < 1e-4));
  const items = (list, more) => list(frames[0]).map((first, n) => {
    const own = frames.map((f) => list(f)[n]), other = wide.map((f) => list(f)[n]);
    if (own.some((o, i) => o.k !== first.k || o.id - first.id !== own[0].id - first.id || !other[i])) throw new Error(`line-film: ${ic.name} changes what it is made of`);
    const shows = (o) => o.a > 0 && (o.w > 0 || Boolean(o.f));
    if (!own.some(shows)) return null;
    // What is hidden is put back at rest, so its tracks stay where it was last seen.
    for (let i = own.findIndex(shows), last = own[i], k = 0; k < own.length; k++) { if (shows(own[k])) last = own[k]; else own[k] = { ...own[k], m: last.m, d: last.d, width: last.width, f: last.f, s: last.s }; }
    const most = own.reduce((m, o, i) => (o.width > own[m].width ? i : m), 0), a = fine((other[most].width - own[most].width) / 0.2, 2), b = fine(own[most].width - a * options.strokeWidth);
    const rows = own.map((o) => o.m), at = (k, near) => table.track(times, own.map((o) => [o[k]]), [near]);
    const tone = (k) => {
      const mixed = own.find((o) => Array.isArray(o[k]))?.[k];
      if (!mixed) return own.every((o) => o[k] === first[k]) ? first[k] : undefined;
      return [mixed[0], mixed[1], table.track(times, own.map((o) => [Array.isArray(o[k]) ? o[k][2] : o[k] === mixed[1] ? 1 : 0]), [0.01])];
    };
    const made = { k: first.k, d: table.path(times, own.map((o) => o.d)) };
    if (!still(rows)) made.m = table.track(times, rows, NEAR);
    if (own.some((o) => o.a < 1)) made.a = at('a', 0.012);
    if (own.some((o) => o.w < 1)) made.w = at('w', 0.006);
    const f = tone('f'), s = tone('s');
    if (f === undefined || s === undefined) throw new Error(`line-film: ${ic.name} changes its paint`);
    if (f) made.f = f;
    if (s) { made.s = s; made.b = [a, b]; if (own.some((o) => o.width < own[most].width - 1e-3)) made.x = table.track(times, own.map((o) => [o.width / own[most].width]), [0.01]); }
    if (first.e) made.e = 1;
    if (first.u || (s && !first.r && !f)) made.u = 1;
    if (s && first.j) made.j = 1;
    return more ? { ...made, ...more(n) } : made;
  }).filter(Boolean);
  return {
    l: set.length, c: fine(Math.min(set.calm ?? set.length, set.length), 0), ...(set.own ? { o: 1 } : {}),
    v: frames[0].v.map((first, n) => {
      const own = frames.map((f) => f.v[n]), rows = own.map((v) => v.m);
      if (own.every((v) => v.a === 0)) return null;
      return {
        s: first.s, ...(still(rows) ? {} : { m: table.track(times, rows, NEAR) }), ...(own.some((v) => v.a < 1) ? { a: one((f) => f.v[n].a, 0.012) } : {}),
        ...(first.c ? { c: table.path(times, own.map((v) => v.c)) } : {}),
        i: items((f) => f.v[n].i, (i) => {
          const q = first.i[i].q.map((_, j) => items((f) => f.v[n].i[i].q[j])).filter((m) => m.length);
          return q.length ? { q } : {};
        })
      };
    }).filter((v) => v?.i.length)
  };
}

/** The films of a toggle (an icon of kubai-icons/line/toggles): { t, d, f }, f[variant][stroke] being the change to the on state and the one back. `wanted` leaves out the looks it says no to. */
export function films(ic, wanted = () => true) {
  const table = tables();
  const f = LINE_VARIANTS.map((variant) => FILM_STROKES.map((strokeWidth) => (wanted(variant, strokeWidth) ? [false, true].map((active) => film(ic, { variant, strokeWidth, active }, table)) : null)));
  return { t: table.t, d: table.d, f };
}

const made = new Map();
/**
 * A toggle as the native packages take it: entry is one of STATES with its name and hover motions, defOf gives
 * the definition of a line icon. Beside t, d and f of films():
 *   off, on   the line icons the two states show at rest; v: how each is drawn where that is not the variant
 *             asked for: 'line' draws the outline in place of the fill, 'fill' always fills
 *   turn      degrees the on state is turned by; hover: [off, on], hover motions in place of the icons' own
 *   back      ms after which a tap on it is taken back
 */
export function filmToggle({ name, kind, off, on, hollow, move, hover }, defOf) {
  if (made.has(name)) return made.get(name);
  const ic = toggle(name, { kind, off: line(off, defOf(off)), on: line(on, defOf(on)), hollow, move, hover: hover ?? undefined }), fills = kind === 'mark' || kind === 'select';
  const out = {
    name, kind, off, on, ...(fills || hollow ? { v: ['line', fills ? 'fill' : ''] } : {}), ...(move?.turn ? { turn: move.turn } : {}),
    ...(hover ? { hover: [0, 1].map((i) => (hover[i] ? [].concat(hover[i]) : null)) } : {}), ...(ic.back ? { back: ic.back } : {}), ...films(ic)
  };
  made.set(name, out);
  return out;
}

/** Every toggle of styles/line/states.mjs as filmToggle() gives it, for the generators that do not run in tools/build.mjs. */
export function allFilms() {
  const dir = fileURLToPath(new URL('../icons-line/', import.meta.url)), defs = new Map();
  const defOf = (name) => { if (!defs.has(name)) defs.set(name, JSON.parse(fs.readFileSync(`${dir}${name}.json`, 'utf8'))); return defs.get(name); };
  return Object.entries(STATES).map(([name, state]) => filmToggle({ name, ...state, hover: hoverOf(name, [state.off, state.on].map((n) => defOf(n).fx)) }, defOf));
}

// ---------- Reading a film ----------

/** The value of a track of `size` values at `ms`. */
export function trackAt(track, ms, size = 1) {
  const step = size + 1, n = track.length / step;
  let i = 0;
  while (i < n - 1 && track[(i + 1) * step] <= ms) i++;
  const from = track.slice(i * step, (i + 1) * step);
  if (i === n - 1 || ms <= from[0]) return from.slice(1);
  const to = track.slice((i + 1) * step, (i + 2) * step), u = (ms - from[0]) / (to[0] - from[0]);
  return from.slice(1).map((v, k) => v + (to[k + 1] - v) * u);
}
/** The path of an entry of `d` at `ms`: { c: commands, n: numbers }. */
export function pathAt({ t, d }, place, ms) {
  const all = d[place];
  let i = 0;
  while (i < all.length - 1 && all[i + 1][0] <= ms) i++;
  const [, c, from, to, track] = all[i];
  if (!to) return { c, n: from };
  const [u] = trackAt(t[track], ms);
  return { c, n: from.map((v, k) => v + (to[k] - v) * u) };
}
/** What a film draws `ms` into the change, with every track read; `age` is the time since the change began. */
export function filmAt(tables, film, ms, age = ms) {
  const scalar = (k, at) => (k === undefined ? 1 : trackAt(tables.t[k], at)[0]), six = (k, at) => (k === undefined ? SAME : trackAt(tables.t[k], at, 6));
  return film.v.map((view) => {
    const at = view.s === 2 ? age : ms, tone = (v) => (Array.isArray(v) ? [v[0], v[1], scalar(v[2], at)] : v);
    const items = (list) => list.map((i) => ({ ...i, d: pathAt(tables, i.d, at), m: six(i.m, at), a: scalar(i.a, at), w: scalar(i.w, at), x: scalar(i.x, at), f: tone(i.f), s: tone(i.s), ...(i.q ? { q: i.q.map(items) } : {}) }));
    return { s: view.s, m: six(view.m, at), a: scalar(view.a, at), c: view.c === undefined ? null : pathAt(tables, view.c, at), i: items(view.i) };
  });
}
/** What the web's state engine draws at some times of the same change, as frame() sees it. */
export function shotAt(ic, options, times) {
  return withClock((clock) => {
    clock.start();
    const tree = parse(lineIconMarkup(ic, options).replaceAll('__K__', 'k')), ctl = ic.animate(tree, { variant: options.variant, state: { active: options.active } });
    ctl.state({ active: !options.active });
    let now = 0;
    return times.map((t) => { clock.step(t - now); now = t; return frame(tree); });
  });
}

/** Numbers the tests of the native packages compare: what a film draws at some times, [stroke, from, ms, …numbers] for every variant in turn. */
export function filmNumbers(data) {
  const rows = [];
  LINE_VARIANTS.forEach((variant, v) => FILM_STROKES.forEach((_, g) => [0, 1].forEach((from) => {
    if ((v + g + from) % 2) return;
    const film = data.f[v][g][from];
    for (const ms of [0, 50, 133, 240, film.l - 1]) {
      const n = [], item = (i) => { n.push(...i.m, i.a, i.w, i.x, i.d.n.length, i.d.n.reduce((sum, value, k) => sum + value * ((k % 7) + 1), 0)); for (const mask of i.q ?? []) mask.forEach(item); };
      for (const view of filmAt(data, film, ms, ms + 20)) { n.push(view.s, ...view.m, view.a); view.i.forEach(item); }
      rows.push([v, g, from, ms, ...n.map((x) => fine(x, 4))]);
    }
  })));
  return rows;
}
