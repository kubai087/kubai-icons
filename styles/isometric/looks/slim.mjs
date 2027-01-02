// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Takes out of an icon what nobody can see, so that it is smaller to send and quicker to put on a page: stops of a gradient that lie on
// the way between their neighbours, lines without length, and the second copy of an outline that is filled and then stroked.

/** How far a colour may be from where it was, in steps of 255, and an opacity. */
const COLOR = 1.2, CLEAR = .004, TINY = .015;
const STOP = /^<stop offset="([\d.]+)" stop-color="#([0-9a-f]{6})"(?: stop-opacity="([\d.]+)")?\/>$/i;

/** The stops of one gradient. Those written in any other way stay as they are. */
function stops(run) {
  const list = run.match(/<stop\b[^>]*>/g), at = []; if (list.length < 2) return run;
  for (const text of list) { const m = STOP.exec(text); if (!m) return run; const c = parseInt(m[2], 16); at.push([+m[1], c >> 16, c >> 8 & 255, c & 255, m[3] === undefined ? 1 : +m[3]]); }
  const same = (a, b) => a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4];
  // Before its first stop and after its last one, a gradient keeps their colours.
  let from = 0, to = at.length - 1; while (from < to && same(at[from], at[from + 1])) from++; while (to > from && same(at[to], at[to - 1])) to--;
  const between = (a, b) => { const span = at[b][0] - at[a][0]; for (let i = a + 1; i < b; i++) { const t = span > 0 ? (at[i][0] - at[a][0]) / span : 0; for (let k = 1; k < 5; k++) if (Math.abs(at[a][k] + (at[b][k] - at[a][k]) * t - at[i][k]) > (k < 4 ? COLOR : CLEAR)) return false; } return true; };
  let out = list[from], last = from;
  while (last < to) { let next = last + 1; while (next < to && between(last, next + 1)) next++; out += list[next]; last = next; }
  return out;
}

/** An outline without lines that go nowhere. One that is nothing else is a dot, and stays. */
function outline(d) {
  const steps = d.match(/[a-z][^a-z]*/gi) ?? []; if (/[^MLCQZ\d\s.,-]/.test(d)) return d;
  let x = 0, y = 0, out = '';
  steps.forEach((step, i) => {
    const kind = step[0], v = step.slice(1).match(/-?[\d.]+/g)?.map(Number) ?? [], [u, w] = v.slice(-2);
    if (kind === 'L' && v.length === 2 && Math.abs(u - x) <= TINY && Math.abs(w - y) <= TINY && !(steps[i - 1][0] === 'M' && /^[MZ]?$/.test(steps[i + 1]?.[0] ?? ''))) return;
    if (v.length) [x, y] = [u, w]; out += step;
  });
  return out.replace(/ -/g, '-').replace(/(^|[^\d.])0\./g, '$1.');
}

/** art: an icon, or a part of one, as SVG text. */
export const slim = (art) => art
  .replace(/ data-(?:c|all)="[^"]*"/g, '')
  .replace(/(?:<stop\b[^>]*>)+/g, stops)
  .replace(/( d=")([^"]*)"/g, (_, lead, d) => `${lead}${outline(d)}"`)
  .replace(/<path d="([^"]*)" fill="([^"]*)"( fill-rule="evenodd")?\/><path d="\1" (stroke="[^"]*"(?: stroke-[a-z]+="[^"]*")*)\/>/g, '<path d="$1" fill="$2"$3 $4/>');
