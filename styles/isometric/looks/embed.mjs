// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// An icon with its hover motion as one piece of SVG: the motion is CSS inside it, so it runs on any page without a script.
// Paste it into the page; in an <img> it stands still. It also moves while the link or button around it is pointed at.

const FRAME = 40, TURN = 5, FEW = 4, MANY = 9, ROUND = 16, NEAR = .04;
const n2 = (v) => +v.toFixed(2), num = (s) => String(s).match(/-?[\d.]+(?:e-?\d+)?/g)?.map(Number) ?? [];
/** The groups of an icon that carry a name, in the order of the file. */
function groups(svg) {
  const open = [], found = [];
  for (const m of svg.matchAll(/<g\b([^>]*?)(\/?)>|<\/g>/g)) {
    if (m[0] === '</g>') { const g = open.pop(); if (g.n) Object.assign(g, { close: m.index }); continue; }
    const get = (key) => m[1].match(new RegExp(`\\bdata-${key}="([^"]*)"`))?.[1], g = { n: get('n'), at: get('at'), rim: get('rim'), from: m.index + m[0].length };
    if (g.n) { found.push(g); g.close = g.from; } if (!m[2]) open.push(g);
  }
  return found;
}
/** An SVG transform as CSS. */
const css = (v) => v.replace(/(\w+)\(([^)]*)\)/g, (_, kind, args) => {
  const [a, b = 0, c = 0, ...more] = num(args);
  return kind === 'translate' ? `translate(${n2(a)}px,${n2(b)}px)` : kind === 'rotate' ? `${b || c ? `translate(${n2(b)}px,${n2(c)}px) ` : ''}rotate(${n2(a)}deg)${b || c ? ` translate(${n2(-b)}px,${n2(-c)}px)` : ''}` : `${kind}(${num(args).map((v) => +v.toFixed(4)).join(',')})`;
});
const same = (a, b, by = .004) => { const p = num(a), q = num(b); return p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) <= by); };
/** Leaves out the points that lie on the way between their neighbours. points: [time, value]. */
function thin(points) {
  const keep = [points[0]];
  for (let i = 1, last = 0; i < points.length; i++) {
    const next = points[i + 1]; if (!next) { keep.push(points[i]); break; }
    const [t0, a] = points[last], [t1, b] = next, p = num(a), q = num(b);
    const straight = points.slice(last + 1, i + 1).every(([t, v]) => num(v).every((x, j) => Math.abs(p[j] + (q[j] - p[j]) * (t - t0) / (t1 - t0) - x) < NEAR * (Math.abs(x) <= 1 && num(v).length < 2 ? .5 : 1)));
    if (!straight) { keep.push(points[i]); last = i; }
  }
  return keep;
}
/** The spring of motion.mjs as a CSS easing. */
const EASE = (() => { const at = [0]; let x = 0, v = 0; for (let i = 1; i <= 120; i++) { v += (300 * (1 - x) - 24 * v) / 240; x += v / 240; if (i % 8 === 0) at.push(n2(x)); } at[at.length - 1] = 1; return `linear(${at.join(',')})`; })();
/** Gives what a frame defines names of its own. */
const own = (pieces, tail) => { const ids = new Set(pieces.join('').matchAll(/ id="([^"]+)"/g).map((m) => m[1])); return pieces.map((p) => p.replace(/( id="|url\(#|href="#)([^")]+)/g, (all, lead, id) => ids.has(id) ? `${lead}${id}${tail}` : all)); };

/** L: the module of the look. o: as for its render. Returns SVG text. */
export function embed(L, name, { id = name, ...o } = {}) {
  const look = { ...o, id }, motion = L.motion(name), { hold = [], play = 0, loop = 0 } = motion;
  let svg = L.render(name, { ...look, moving: true }), all = groups(svg);
  const at = Object.fromEntries(all.filter((g) => g.at).map((g) => [g.n, num(g.at)])), glow = L.lights?.(motion, at, look);
  const draw = (h, t) => { const parts = motion.draw(h, t, at); return glow ? glow.draw(parts) : parts; };
  const none = hold.map(() => 0), full = hold.map(() => 1), home = play || 0, span = loop || play, steady = loop > 0 && !play;
  const times = Array.from({ length: Math.ceil((play || loop) / FRAME) + 1 }, (_, i) => Math.min(play || loop, i * FRAME)), seen = times.map((t) => draw(none, t)), end = draw(full, home), rest = draw(none, home);
  if (glow) { for (const g of all.filter((g) => glow.names.has(g.n) && g.rim === undefined).reverse()) svg = svg.slice(0, g.close) + glow.copy(g.n, svg.slice(g.from, g.close)) + svg.slice(g.close); all = groups(svg); }

  const names = [...new Set(all.map((g) => g.n))].filter((n) => rest[n]), rules = [], moves = [], films = {}, on = `:is(#${id}:hover,:is(a,button,[data-hover]):hover #${id})`;
  const redraw = names.some((n) => rest[n].angle !== undefined) ? (L.frames ?? ((...a) => { const f = L.turns(...a); return Object.fromEntries(Object.entries(f).map(([n, at]) => [n, (angle, els) => els.map((g) => at(angle, { dataset: g.rim === undefined ? {} : { rim: g.rim } }))])); }))(name, look, { dataset: { k: svg.match(/\bdata-k="([^"]*)"/)?.[1] } }) : {};
  names.forEach((n, k) => {
    const part = `#${id} .m${k}`, key = `${id}-m${k}`, still = [], held = [], run = [];
    const wait = hold.findIndex((_, i) => { const only = draw(none.map((_, j) => Number(i === j)), home)[n]; return Object.keys(only).some((a) => !same(only[a], rest[n][a])); });
    const film = (prop, points) => { const kept = thin(points); run.push([prop, kept.map(([t, v]) => `${n2(100 * t / span)}%{${prop}:${v}}`).join('') + (span > play && play ? `100%{${prop}:${kept.at(-1)[1]}}` : '')]); };
    if (rest[n].angle !== undefined) {
      // The part drawn at a few angles, one on the other; --f says which of them shows. Only they take it over, so that a step leaves all that is in them alone.
      const turns = [...seen.map((p) => p[n].angle), end[n].angle, rest[n].angle], low = Math.min(...turns), high = Math.max(...turns), round = steady && rest[n].angle === low && turns.slice(0, times.length).every((v, i, a) => !i || v >= a[i - 1]);
      const count = round ? ROUND : Math.max(FEW, Math.min(MANY, Math.ceil((high - low) / TURN))) , step = (high - low) / (round ? count : count - 1) || 1, frame = (angle) => n2((angle - low) / step), els = all.filter((g) => g.n === n);
      films[n] = Array.from({ length: count }, (_, i) => own(redraw[n](+(low + step * i).toFixed(3), els), `_${i}`));
      const first = frame(rest[n].angle); still.push(`--f:${first}`); films[n].forEach((_, i) => rules.push(`${part}>.f${i}{--f:inherit;opacity:calc(99*(.5 - max(var(--f) - ${i},${i} - var(--f))))}`));
      if (wait >= 0) held.push(['--f', frame(end[n].angle)]);
      if (round) run.push(['--f', `0%{--f:0}100%{--f:${count}}`, `steps(${count})`]); else if (seen.some((p) => p[n].angle !== rest[n].angle)) film('--f', times.map((t, i) => [t, frame(seen[i][n].angle)]));
    } else for (const prop of ['transform', 'opacity']) {
      const value = (p) => (prop === 'transform' ? css(p[n].transform) : n2(p[n].opacity)); if (rest[n][prop] === undefined) continue;
      const calm = value(rest), goal = value(end), moved = !same(calm, goal); if (num(calm).some((v) => v !== (prop === 'opacity' ? 1 : 0))) still.push(`${prop}:${calm}`);
      if (moved) held.push([prop, goal]);
      if (seen.some((p) => !same(value(p), calm))) film(prop, times.map((t, i) => [t, value(seen[i])]));
    }
    if (held.length) { still.push(`transition:${held.map(([p]) => `${p} .5s ${hold[wait] ?? 0}ms`).join()}`, `transition-timing-function:${EASE}`); moves.push(`${on} .m${k}{${held.map(([p, v]) => `${p}:${v}`).join(';')}}`); }
    if (run.length) {
      const list = run.map(([, , ease = 'linear'], i) => `${key}${i || ''} ${span}ms ${ease}${loop ? ' infinite' : ''}`);
      // What turns by itself stops where it is; a gesture that comes on top of a pose adds to it.
      if (steady) { still.push(`animation:${list.map((v) => `${v} paused`).join()}`); moves.push(`${on} .m${k}{animation-play-state:running}`); } else moves.push(`${on} .m${k}{animation:${list.join()}${held.length ? ';animation-composition:add' : ''}}`);
      run.forEach(([, frames], i) => moves.push(`@keyframes ${key}${i || ''}{${frames}}`));
    }
    if (still.length) rules.push(`${part}{${still.join(';')}}`);
  });
  for (const g of all.filter((g) => films[g.n]).reverse()) { const i = all.filter((x) => x.n === g.n).indexOf(g); svg = svg.slice(0, g.from) + films[g.n].map((pieces, f) => `<g class="f${f}">${pieces[i] ?? ''}</g>`).join('') + svg.slice(g.close); }
  svg = svg.replace(/<g\b[^>]*\bdata-n="[^>]*>/g, (tag) => { const k = names.indexOf(tag.match(/data-n="([^"]*)"/)[1]), bare = tag.replace(/ data-(?:n|at|rim)="[^"]*"/g, ''); return k < 0 ? bare : bare.includes(' class="') ? bare.replace(' class="', ` class="m${k} `) : bare.replace('<g', `<g class="m${k}"`); });
  const style = `<style>${Object.keys(films).length ? '@property --f{syntax:"\\3c number>";inherits:false;initial-value:0}' : ''}${rules.join('')}@media (prefers-reduced-motion:no-preference){${moves.join('')}}</style>`;
  return svg.replace(/^<svg([^>]*)>/, (_, attrs) => `<svg id="${id}"${attrs.replace(/ id="[^"]*"/, '')}>${style}`);
}
