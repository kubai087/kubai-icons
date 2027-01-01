// The films of the icons with two states (tools/line-film.mjs), which the Swift, Flutter, Rust and Go packages
// play, against the state engine of the web they were recorded from.
import { describe, expect, it } from 'vitest';
import * as toggles from 'kubai-icons/line/toggles';
import { LINE_VARIANTS } from '../packages/core/src/line.js';
import { read } from '../packages/core/src/line-path.js';
import { FILM_STROKES, filmAt, films, shotAt } from '../tools/line-film.mjs';

const all = Object.values(toggles).filter((ic) => ic?.render);
const spell = ({ c, n }) => { let k = 0; return [...c].map((x) => x + n.slice(k, (k += x === 'C' ? 6 : x === 'Z' ? 0 : 2)).join(' ')).join(''); };
/** Points along a path where it stands. */
const dots = (d, [a, b, c, e, x, y]) => read(d).flatMap(({ start, segs, closed }) => {
  const out = [], put = ([p, q]) => out.push([a * p + c * q + x, b * p + e * q + y]);
  let at = start;
  const steps = segs.length > 30 ? 2 : 10;
  for (const s of closed ? [...segs, [start]] : segs) {
    const end = s.at(-1), from = at;
    for (let i = 0; i <= steps; i++) { const t = i / steps, v = 1 - t; put([0, 1].map((k) => (s.length > 1 ? v ** 3 * from[k] + 3 * v * v * t * s[0][k] + 3 * v * t * t * s[1][k] + t ** 3 * end[k] : from[k] * v + end[k] * t))); }
    at = end;
  }
  return out;
});
/** How far the points of one path lie from the line through those of another, at most. */
const apart = (one, two) => one.reduce((most, [x, y]) => {
  let near = Infinity;
  for (let i = 1; i < two.length; i++) {
    const [p, q] = two[i - 1], dx = two[i][0] - p, dy = two[i][1] - q, size = dx * dx + dy * dy, u = size ? Math.min(1, Math.max(0, ((x - p) * dx + (y - q) * dy) / size)) : 0;
    near = Math.min(near, Math.hypot(p + dx * u - x, q + dy * u - y));
  }
  return Math.max(most, near);
}, 0);
const seen = (i) => i.a > 0.03 && i.d !== '' && (i.w > 0.03 || Boolean(i.f));

describe('films of the icons with two states', () => {
  it('show what the web draws all the way', () => {
    const wrong = [];
    all.forEach((ic, n) => {
      const strokeOf = (v) => (n + v) % FILM_STROKES.length, tables = films(ic, (variant, s) => FILM_STROKES[strokeOf(LINE_VARIANTS.indexOf(variant))] === s);
      LINE_VARIANTS.forEach((variant, v) => [false, true].forEach((active, back) => {
        // Every 8 ms is a time the film was sampled at. Between two of them what changes at once may come a little later.
        const strokeWidth = FILM_STROKES[strokeOf(v)], film = tables.f[v][strokeOf(v)][back], times = [0, 37, 96, 148, 224, 352, 608].filter((t) => t < film.l - 10), shots = shotAt(ic, { variant, strokeWidth, active }, times);
        times.forEach((t, k) => {
          const between = t % 8 !== 0, say = (what) => wrong.push(`${ic.name} ${variant} ${active ? 'off' : 'on'} ${t}: ${what}`);
          const [want, have] = [shots[k], filmAt(tables, film, t)].map((list) => list.filter((s) => s.a > 0.03 && s.i.some(seen)));
          if (want.length !== have.length) { if (!between) say(`${have.length} of ${want.length} states`); return; }
          const same = (a, b, where) => {
            const [x, y] = [a, b].map((list) => list.filter(seen));
            if (x.length !== y.length) { if (!between) say(`${y.length} of ${x.length} paths ${where}`); return; }
            x.forEach((i, m) => {
              const o = y[m], [p, q] = [dots(i.d, i.m), dots(spell(o.d), o.m)], off = Math.max(apart(p, q), apart(q, p));
              if (i.k !== o.k) { if (!between) say(`${o.k} for ${i.k}`); return; }
              if (off > (between ? 0.35 : 0.12)) say(`${i.k} is ${off.toFixed(2)} off ${where}`);
              if (Math.abs(i.a - o.a) > 0.08 || Math.abs(i.w - o.w) > 0.06) say(`${i.k} ${o.a} ${i.a} ${o.w} ${i.w} ${where}`);
              if (i.s && Math.abs(i.width - (o.b[0] * strokeWidth + o.b[1]) * o.x) > 0.06) say(`${i.k} is ${i.width} wide`);
              if (where) return;
              const [r, u] = [i.q, o.q ?? []].map((list) => list.filter((items) => items.some(seen)));
              if (r.length !== u.length) { if (!between) say(`${i.k} has ${u.length} of ${r.length} masks`); } else r.forEach((z, e) => same(z, u[e], `in a mask of ${i.k}`));
            });
          };
          want.forEach((w, j) => {
            if (Math.abs(w.a - have[j].a) > 0.08) say(`opacity ${have[j].a} ${w.a}`);
            same(w.i, have[j].i, '');
          });
        });
      }));
    });
    expect(wrong).toEqual([]);
  }, 120000);
});
