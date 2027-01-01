// Shapes turning into other shapes, for the state engine (line-state.js). A path is read as
// strands, one for each of its subpaths, and every strand as the same number of points, so any
// strand can turn into any other. Only coordinates change: a stroke keeps its width throughout.
import { read } from './line-path.js';

const N = 64;
const mix = (a, b, u) => a + (b - a) * u;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const middle = (pts) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};

/** N points evenly spaced along a line, its corners kept. */
function spread(line, closed) {
  const pts = closed && dist(line[0], line[line.length - 1]) > 1e-3 ? [...line, line[0]] : line, far = [0];
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + dist(pts[i - 1], pts[i]));
  const total = far[far.length - 1], steps = closed ? N : N - 1, out = [];
  if (!total) return Array.from({ length: N }, () => [...pts[0]]);
  for (let i = 0, k = 0; i < N; i++) {
    const at = (total * i) / steps;
    while (k < pts.length - 2 && far[k + 1] < at) k++;
    const u = far[k + 1] > far[k] ? (at - far[k]) / (far[k + 1] - far[k]) : 0;
    out.push([mix(pts[k][0], pts[k + 1][0], u), mix(pts[k][1], pts[k + 1][1], u)]);
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), b = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
    if (Math.cos(b - a) < 0.8) out[Math.round((far[i] / total) * steps) % N] = [...pts[i]];
  }
  return out;
}

/** Path data (absolute commands) as strands: { pts, closed }. */
export const strandsOf = (d) => read(d).filter((sub) => sub.segs.length).map(({ start, segs, closed }) => {
  const line = [start];
  for (const seg of segs) {
    const p = line[line.length - 1];
    if (seg.length === 1) { line.push(seg[0]); continue; }
    const [a, b, c] = seg;
    for (let k = 1; k <= 16; k++) { const t = k / 16, v = 1 - t; line.push([0, 1].map((j) => v ** 3 * p[j] + 3 * v * v * t * a[j] + 3 * v * t * t * b[j] + t ** 3 * c[j])); }
  }
  return { pts: spread(line, closed), closed };
});

const write = ({ pts, closed }) => `M${pts.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join('L')}${closed ? 'Z' : ''}`;
/** An open strand drawn there and back, which a closed one can grow out of. */
const doubled = ({ pts }) => ({ pts: Array.from({ length: N }, (_, i) => pts[Math.round((N - 1) * (1 - Math.abs(1 - (2 * i) / N)))]), closed: true });
/** A strand cut in two at its sharpest corner, as a check is its short arm and its long one. */
function cut({ pts }) {
  let at = N >> 1, best = 2;
  for (let i = 3; i < N - 3; i++) {
    const a = [pts[i][0] - pts[i - 3][0], pts[i][1] - pts[i - 3][1]], b = [pts[i + 3][0] - pts[i][0], pts[i + 3][1] - pts[i][1]];
    const c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1);
    if (c < best) { best = c; at = i; }
  }
  return [pts.slice(0, at + 1), pts.slice(at)].map((line) => ({ pts: spread(line, false), closed: false }));
}
const round = (pts, [x, y], deg) => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return pts.map((p) => [x + (p[0] - x) * c - (p[1] - y) * s, y + (p[0] - x) * s + (p[1] - y) * c]);
};
const gap = (a, b) => a.reduce((sum, p, i) => sum + dist(p, b[i]) ** 2, 0);

/** The ends of a strand that is a straight line, or null. */
const rod = ({ pts, closed }) => {
  const a = pts[0], b = pts[N - 1], len = dist(a, b);
  return !closed && len > 0.5 && pts.every((p) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 0.05 * len) ? [a, b] : null;
};
/** One straight line into another, turned stiffly the short way round. */
function swing([a, b], [c, d]) {
  const angle = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), from = angle(a, b), by = Math.atan(Math.tan(angle(c, d) - from));
  const m = middle([a, b]), n = middle([c, d]), half = dist(a, b) / 2, goal = dist(c, d) / 2;
  return (u) => {
    const r = from + by * u, l = mix(half, goal, u), x = mix(m[0], n[0], u), y = mix(m[1], n[1], u), dx = l * Math.cos(r), dy = l * Math.sin(r);
    return { closed: false, pts: [[x - dx, y - dy], [x + dx, y + dy]] };
  };
}

/** One strand into another: at(u) is the strand u of the way, past 1 where a spring overshoots. */
function between(a, b, turn) {
  const one = rod(a), two = rod(b);
  if (one && two && !turn) return swing(one, two);
  if (a.closed !== b.closed) { a = a.closed ? a : doubled(a); b = b.closed ? b : doubled(b); }
  const from = middle(a.pts), to = middle(b.pts);
  // The target is turned back and laid over the start, so what is left to change is shape alone.
  const laid = round(b.pts, to, -turn).map((p) => [p[0] - to[0] + from[0], p[1] - to[1] + from[1]]);
  // (a turned strand keeps its points; any other takes the order that moves them least)
  const near = turn ? laid : b.pts, ways = [];
  for (const back of [false, true]) for (let k = 0; k < (a.closed ? N : 1); k += 1) ways.push((i) => (back ? 2 * N - 1 - i + k : i + k) % N);
  let best = ways[0], least = Infinity;
  for (const way of ways) { const g = gap(a.pts, a.pts.map((_, i) => near[way(i)])); if (g < least - 1e-6) { least = g; best = way; } }
  const goal = a.pts.map((_, i) => laid[best(i)]);
  return (u) => {
    const pts = a.pts.map((p, i) => [mix(p[0], goal[i][0], u), mix(p[1], goal[i][1], u)]);
    const dx = (to[0] - from[0]) * u, dy = (to[1] - from[1]) * u;
    return { pts: round(pts, from, turn * u).map((p) => [p[0] + dx, p[1] + dy]), closed: a.closed };
  };
}

/**
 * The data of several paths turning into that of others: for each path of `a`, (u) => d. Strands
 * pair up in order across the paths. Two strands facing one with a corner have it cut there;
 * strands left over join the one they end nearest to or, given a point `away`, are drawn from the
 * end farthest from it. turn: degrees turned on the way.
 */
export function morph(a, b, { turn = 0, away } = {}) {
  let from = a.flatMap((d, home) => strandsOf(d).map((s) => ({ ...s, home }))), to = b.flatMap(strandsOf);
  const open = (list) => list.every((s) => !s.closed);
  if (from.length === 2 && to.length === 1 && open(from) && open(to) && !rod(to[0])) to = cut(to[0]);
  else if (to.length === 2 && from.length === 1 && open(from) && open(to) && !rod(from[0])) from = cut(from[0]).map((s) => ({ ...s, home: from[0].home }));
  const near = (one, many) => many.reduce((best, s) => (dist(middle(s.pts), middle(one.pts)) < dist(middle(best.pts), middle(one.pts)) ? s : best));
  if (away) {
    // Each strand keeps the one it lies nearest to; what has none grows, or shrinks, along itself.
    const few = from.length < to.length, [less, more] = few ? [from, to] : [to, from], left = new Set(more);
    const twins = less.map((s) => { const t = left.size ? near(s, [...left]) : null; left.delete(t); return [s, t]; }), home = from[0]?.home ?? 0;
    const steps = twins.map(([s, t]) => (few ? { home: s.home, at: between(s, t, 0) } : { home: t.home, at: between(t, s, 0) }));
    for (const s of left) {
      const pts = dist(s.pts[0], away) > dist(s.pts[N - 1], away) ? s.pts : [...s.pts].reverse();
      steps.push({ home: s.home ?? home, at: (u) => { const w = Math.min(1, Math.max(0, few ? u : 1 - u)), n = Math.floor(w * (N - 1)); return { closed: s.closed && w === 1, pts: w < 0.05 ? [] : pts.slice(0, n + 1) }; } });
    }
    return a.map((_, home) => { const own = steps.filter((s) => s.home === home); return (u) => own.map((s) => s.at(u)).filter((s) => s.pts.length).map(write).join(''); });
  }
  const steps = Array.from({ length: Math.max(from.length, to.length) }, (_, i) => {
    const one = from[i] ?? near(to[i], from);
    return { home: one.home, at: between(one, to[i] ?? near(from[i], to), turn) };
  });
  return a.map((_, home) => { const own = steps.filter((s) => s.home === home); return (u) => own.map((s) => write(s.at(u))).join(''); });
}

/** Path data growing out of one point: (u) => d. */
export function grow(d, [x, y]) {
  const own = strandsOf(d);
  return (u) => own.map(({ pts, closed }) => write({ closed, pts: pts.map((p) => [mix(x, p[0], u), mix(y, p[1], u)]) })).join('');
}
/** Whether every strand of the path is open: a line, which can be drawn along its length. */
export const isLine = (d) => !/Z/.test(d);
