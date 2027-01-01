// Path data read as straight and cubic segments, for the state engine (line-state.js): to move its
// points, or to draw a path on the way from one drawing to another.
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const mix = (a, b, u) => a + (b - a) * u;
const fine = (v) => +v.toFixed(2);

/** An elliptical arc as cubic segments of a quarter turn or less (SVG 1.1, F.6.5). */
function arc([x1, y1], rx, ry, tilt, large, sweep, [x2, y2]) {
  const f = (tilt * Math.PI) / 180, c = Math.cos(f), s = Math.sin(f), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const px = c * dx + s * dy, py = c * dy - s * dx, over = Math.sqrt(Math.max(1, (px / rx) ** 2 + (py / ry) ** 2));
  rx *= over; ry *= over;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * ry) ** 2 / ((rx * py) ** 2 + (ry * px) ** 2) - 1));
  const qx = (k * rx * py) / ry, qy = (-k * ry * px) / rx, cx = c * qx - s * qy + (x1 + x2) / 2, cy = s * qx + c * qy + (y1 + y2) / 2;
  const a = Math.atan2((py - qy) / ry, (px - qx) / rx);
  let turn = Math.atan2((-py - qy) / ry, (-px - qx) / rx) - a;
  if (sweep && turn < 0) turn += 2 * Math.PI;
  if (!sweep && turn > 0) turn -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(turn) / (Math.PI / 2) - 1e-3)), step = turn / n, h = (4 / 3) * Math.tan(step / 4);
  const at = (x, y) => [c * rx * x - s * ry * y + cx, s * rx * x + c * ry * y + cy];
  return Array.from({ length: n }, (_, i) => {
    const t = a + step * i, e = t + step;
    return [at(Math.cos(t) - h * Math.sin(t), Math.sin(t) + h * Math.cos(t)), at(Math.cos(e) + h * Math.sin(e), Math.sin(e) - h * Math.cos(e)), i === n - 1 ? [x2, y2] : at(Math.cos(e), Math.sin(e))];
  });
}

/** Path data (absolute commands) as subpaths: { start, segs, closed }, a segment being [end] or [c1, c2, end]. */
export function read(d) {
  const tok = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [], out = [];
  let sub = null, at = [0, 0], start = at, cmd = '', bend = null, i = 0;
  while (i < tok.length) {
    if (/[a-z]/i.test(tok[i])) cmd = tok[i++];
    if (cmd === 'Z') { if (sub) sub.closed = true; sub = null; at = start; continue; }
    const a = tok.slice(i, i + ARGS[cmd]).map(Number), was = bend;
    i += ARGS[cmd];
    bend = null;
    if (cmd === 'M') { at = start = a; out.push(sub = { start: at, segs: [], closed: false }); cmd = 'L'; continue; }
    if (!sub) out.push(sub = { start: at, segs: [], closed: false });
    const mirror = was ? [2 * at[0] - was[0], 2 * at[1] - was[1]] : at;
    let to = a.slice(-2);
    if (cmd === 'H') to = [a[0], at[1]];
    if (cmd === 'V') to = [at[0], a[0]];
    if (cmd === 'A') sub.segs.push(...arc(at, Math.abs(a[0]), Math.abs(a[1]), a[2], a[3], a[4], to));
    else if (cmd === 'C' || cmd === 'S') { const [p, q] = cmd === 'C' ? [a.slice(0, 2), a.slice(2, 4)] : [mirror, a.slice(0, 2)]; sub.segs.push([p, q, to]); bend = q; }
    else if (cmd === 'Q' || cmd === 'T') { const q = cmd === 'Q' ? a.slice(0, 2) : mirror, third = (p) => [mix(p[0], q[0], 2 / 3), mix(p[1], q[1], 2 / 3)]; sub.segs.push([third(at), third(to), to]); bend = q; }
    else sub.segs.push([to]);
    at = to;
  }
  return out;
}

const pen = (subs, fn) => {
  const p = (q) => { const [x, y] = fn(q); return `${fine(x)} ${fine(y)}`; };
  return subs.map(({ start, segs, closed }) => `M${p(start)}${segs.map((s) => `${s.length > 1 ? 'C' : 'L'}${s.map(p).join(' ')}`).join('')}${closed ? 'Z' : ''}`).join('');
};
/** Path data whose points can be moved: (fn) => d, fn taking a point to a point. */
export function movable(d) { const subs = read(d); return (fn) => pen(subs, fn); }

/**
 * A drawing of an object made for another stroke width, in the size `own` draws that object: `fit` takes
 * its points there roughly, and those that come to lie by a point of `own` go onto it, with the curves
 * between them.
 */
export function refit(d, own, fit) {
  const marks = read(own).flatMap(({ start, segs }) => [start, ...segs.map((s) => s[s.length - 1])]);
  const onto = (p) => { const q = fit(p), by = marks.reduce((best, m) => (apart(m, q) < apart(best, q) ? m : best), marks[0]); return apart(by, q) < 0.4 ? by : q; };
  return pen(read(d).map(({ start, segs, closed }) => {
    let at = start, to = onto(start);
    return { start: to, closed, segs: segs.map((s) => {
      const end = s[s.length - 1], goal = onto(end), from = at, was = to;
      const move = (p) => p.map((v, k) => {
        const size = (goal[k] - was[k]) / (end[k] - from[k]);
        return size > 0.5 && size < 2 ? was[k] + (v - from[k]) * size : v + (goal[k] - end[k] + was[k] - from[k]) / 2;
      });
      at = end; to = goal;
      return [...s.slice(0, -1).map(move), goal];
    }) };
  }), (p) => p);
}

/** Cubic points with as many segments as `n`: the longest is halved until there are. */
function fill(pts, n) {
  const mid = (a, b) => [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)];
  while ((pts.length - 1) / 3 < n) {
    let at = 0, far = -1;
    for (let i = 0; i < pts.length - 1; i += 3) { const l = Math.hypot(pts[i + 3][0] - pts[i][0], pts[i + 3][1] - pts[i][1]); if (l > far + 1e-6) { far = l; at = i; } }
    const [a, b, c, d] = pts.slice(at, at + 4), ab = mid(a, b), bc = mid(b, c), cd = mid(c, d), p = mid(ab, bc), q = mid(bc, cd);
    pts = [...pts.slice(0, at), a, ab, p, mid(p, q), q, cd, d, ...pts.slice(at + 4)];
  }
  return pts;
}

/** Drawings with the same segments in the same order as (i, v) => d, v of the way from drawing i to the next; null when their subpaths differ. */
export function through(list) {
  const all = list.map(read), cubic = (subs) => subs.map(({ start, segs, closed }) => {
    let at = start;
    return { closed, pts: [start, ...segs.flatMap((s) => { const from = at, to = s[s.length - 1]; at = to; return s.length > 1 ? s : [[mix(from[0], to[0], 1 / 3), mix(from[1], to[1], 1 / 3)], [mix(from[0], to[0], 2 / 3), mix(from[1], to[1], 2 / 3)], to]; })] };
  });
  let keys = all.map(cubic);
  if (keys.some((k) => k.length !== keys[0].length)) return null;
  keys = keys.map((k) => k.map((s, n) => ({ ...s, pts: fill(s.pts, Math.max(...keys.map((o) => (o[n].pts.length - 1) / 3))) })));
  return (i, v) => keys[i].map(({ pts, closed }, n) => {
    const to = keys[i + 1][n].pts, p = pts.map((a, j) => `${fine(mix(a[0], to[j][0], v))} ${fine(mix(a[1], to[j][1], v))}`);
    let out = `M${p[0]}`;
    for (let j = 1; j < p.length; j += 3) out += `C${p[j]} ${p[j + 1]} ${p[j + 2]}`;
    return out + (closed ? 'Z' : '');
  }).join('');
}

const cubics = ({ start, segs }) => { let at = start; return segs.map((s) => { const a = at, b = s[s.length - 1]; at = b; return s.length > 1 ? [a, ...s] : [a, [mix(a[0], b[0], 1 / 3), mix(a[1], b[1], 1 / 3)], [mix(a[0], b[0], 2 / 3), mix(a[1], b[1], 2 / 3)], b]; }); };
const on = ([a, b, c, d], t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]);
const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const STEPS = 24;
/** A run of cubic segments, measured along its length. */
function measured(segs) {
  const sizes = segs.map((s) => { let l = 0, p = s[0]; for (let i = 1; i <= STEPS; i++) { const q = on(s, i / STEPS); l += apart(p, q); p = q; } return l; });
  const starts = sizes.map((_, i) => sizes.slice(0, i).reduce((a, b) => a + b, 0)), length = sizes.reduce((a, b) => a + b, 0);
  return {
    segs, length,
    /** How far along a point lies, or null when it is not on the run. */
    find(p) {
      let best = [Infinity, 0];
      segs.forEach((s, i) => {
        let t = 0, far = Infinity;
        for (let j = 0; j <= STEPS; j++) { const l = apart(p, on(s, j / STEPS)); if (l < far) { far = l; t = j / STEPS; } }
        for (let step = 1 / STEPS / 2; step > 1e-4; step /= 2) for (const v of [t - step, t + step]) if (v >= 0 && v <= 1) { const l = apart(p, on(s, v)); if (l < far) { far = l; t = v; } }
        if (far < best[0] - 1e-6) best = [far, starts[i] + sizes[i] * t];
      });
      return best[0] < 0.2 ? best[1] : null;
    },
    /** The segments from one length to another. */
    cut(from, to) {
      return segs.flatMap((s, i) => {
        if (!sizes[i]) return [];
        const a = Math.max(0, (from - starts[i]) / sizes[i]), b = Math.min(1, (to - starts[i]) / sizes[i]);
        if (b - a < 1e-6) return [];
        const mid = (p, q, v) => [mix(p[0], q[0], v), mix(p[1], q[1], v)];
        const split = ([p, q, r, e], v) => { const pq = mid(p, q, v), qr = mid(q, r, v), re = mid(r, e, v), x = mid(pq, qr, v), y = mid(qr, re, v), m = mid(x, y, v); return [[p, pq, x, m], [m, y, re, e]]; };
        return [split(split(s, b)[0], b ? a / b : 0)[1]];
      });
    }
  };
}

/** A subpath drawn the other way round. */
const reversed = (sub) => { const all = cubics(sub).reverse(); return { ...sub, start: all[0][3], segs: all.map(([a, b, c]) => [c, b, a]) }; };

/** One subpath growing into another that runs along the same line: (u) => d, or null when they do not share one. */
function grown(a, b) {
  if (a.closed && b.closed) return null;
  if (a.closed) { const back = grown(b, a); return back && ((u) => back(1 - u)); }
  const one = measured(cubics(a)), inner = (run, whole) => [0.25, 0.5, 0.75].every((v) => whole.find(run.cut(0, run.length * v).at(-1)[3]) !== null);
  let host, from, to;
  if (b.closed) {
    // The gap in an outline closes from both sides at once.
    const loop = cubics(b), last = loop.at(-1)[3];
    if (apart(last, b.start) > 1e-3) loop.push([last, last, b.start, b.start]);
    const ring = measured(loop), s = ring.find(a.start), e = ring.find(one.segs.at(-1)[3]);
    if (s === null || e === null || !inner(one, ring)) return null;
    const half = (((s - e + ring.length) % ring.length) / 2), at = (e + half) % ring.length, turned = measured([...ring.cut(at, ring.length), ...ring.cut(0, at)]);
    host = turned; from = [half, turned.length - half]; to = [0, turned.length];
    if (Math.abs(one.length - (from[1] - from[0])) > 1) return null;
  } else {
    const two = measured(cubics(b)), ends = (run) => [run.segs[0][0], run.segs.at(-1)[3]], [s, e] = ends(one).map(two.find), [p, q] = ends(two).map(one.find);
    if (s !== null && e !== null && s < e && inner(one, two)) { host = two; from = [s, e]; to = [0, two.length]; }
    else if (p !== null && q !== null && p < q && inner(two, one)) { host = one; from = [0, one.length]; to = [p, q]; }
    else if (s !== null && q !== null && s < two.length) { host = measured([...two.cut(0, s), ...one.segs]); from = [s, host.length]; to = [0, s + q]; }
    else if (p !== null && e !== null && p < one.length) { host = measured([...one.cut(0, p), ...two.segs]); from = [0, p + e]; to = [p, host.length]; }
    else return null;
  }
  const pt = (v) => `${fine(v[0])} ${fine(v[1])}`;
  return (u) => {
    const run = host.cut(mix(from[0], to[0], u), mix(from[1], to[1], u));
    return run.length ? `M${pt(run[0][0])}${run.map((s) => `C${pt(s[1])} ${pt(s[2])} ${pt(s[3])}`).join('')}` : '';
  };
}
/** The strands a closed outline was cut into, growing until they meet: (u) => d, or null when they are not parts of it. */
function joined(strands, ring) {
  if (!ring.closed || strands.some((s) => s.closed || !s.segs.length)) return null;
  const loop = cubics(ring), last = loop.at(-1)[3];
  if (apart(last, ring.start) > 1e-3) loop.push([last, last, ring.start, ring.start]);
  const whole = measured(loop), twice = measured([...loop, ...loop]), size = whole.length;
  const runs = strands.map((strand) => {
    for (const s of [strand, reversed(strand)]) {
      const run = measured(cubics(s)), [from, to, ...mids] = [s.start, run.segs.at(-1)[3], ...[0.25, 0.5, 0.75].map((v) => run.cut(0, run.length * v).at(-1)[3])].map(whole.find);
      if ([from, to, ...mids].includes(null)) return null;
      if (Math.abs(((to - from + size) % size) - run.length) < 1) return [from, from + run.length];
    }
    return null;
  });
  if (runs.includes(null)) return null;
  runs.sort((a, b) => a[0] - b[0]);
  const gaps = runs.map(([, to], i) => (i + 1 < runs.length ? runs[i + 1][0] : runs[0][0] + size) - to);
  if (gaps.some((g) => g < 0)) return null;
  return (u) => runs.map(([from, to], i) => {
    const before = (gaps[(i || runs.length) - 1] / 2) * u, a = from - before, turn = a < 0 ? size : 0;
    return `M${twice.cut(a + turn, to + (gaps[i] / 2) * u + turn).map((s, j) => `${j ? '' : s[0].map(fine).join(' ')}C${s.slice(1).map((p) => p.map(fine).join(' ')).join(' ')}`).join('')}`;
  }).join('');
}
/** Path data growing or shrinking along its own line into other data, (u) => d; null when the two do not run along one line. */
export function grow(a, b) {
  const [one, two] = [a, b].map(read);
  if (one.length > 1 && two.length === 1) return joined(one, two[0]);
  if (one.length !== two.length) return null;
  const all = one.map((s, i) => { const same = pen([s], (p) => p); return same === pen([two[i]], (p) => p) ? () => same : s.segs.length && two[i].segs.length ? grown(s, two[i]) ?? grown(reversed(s), two[i]) : null; });
  return all.every(Boolean) ? (u) => all.map((f) => f(u)).join('') : null;
}

/** An arrow read from its path: where its tip and its tail are (the tail is null without a shaft), and its two arms from the tip. */
function arrowOf(d) {
  const subs = read(d), head = subs.find((s) => s.segs.length === 2), shaft = subs.find((s) => s.segs.length === 1);
  if (!head || subs.length > 2 || subs.some((s) => s.closed || s.segs.some((g) => g.length > 1)) || (subs.length === 2 && !shaft)) return null;
  const tip = head.segs[0][0], arms = [head.start, head.segs[1][0]].map((p) => [p[0] - tip[0], p[1] - tip[1]]), ends = shaft && [shaft.start, shaft.segs[0][0]];
  const x = -(arms[0][0] + arms[1][0]), y = -(arms[0][1] + arms[1][1]), size = Math.hypot(x, y);
  return size ? { tip, arms, tail: ends ? ends.sort((p, q) => apart(q, tip) - apart(p, tip))[0] : null, way: [x / size, y / size] } : null;
}
/**
 * An arrow that goes where it points and comes back as another: ({ gather, push, flip, go }) => d.
 * gather runs its tail up to its tip, push moves the tip on by that many units, flip turns the head
 * over, and go grows the rest of the other arrow out of the same place. Null when either is not an arrow.
 */
export function arrow(a, b) {
  const [one, two] = [a, b].map(arrowOf);
  if (!one || !two || !one.tail !== !two.tail) return null;
  // (arms on the same side of the line the arrow runs along belong together, so the head folds flat on its way)
  const side = ([x, y]) => x * -one.way[1] + y * one.way[0], to = side(one.arms[0]) * side(two.arms[0]) > 0 ? two.arms : [...two.arms].reverse();
  const at = (p, q, v) => [mix(p[0], q[0], v), mix(p[1], q[1], v)], pt = (p) => `${fine(p[0])} ${fine(p[1])}`;
  // How much of the way the head's own depth is: that much goes by as it turns over, so its arms stay where they were.
  const deep = Math.min(1, two.arms.reduce((sum, p) => sum - p[0] * two.way[0] - p[1] * two.way[1], 0) / 2 / (apart(one.tip, two.tip) || 1));
  return ({ gather, push, flip, go: rest }) => {
    const go = deep * flip + (1 - deep) * rest;
    const tip = at(one.tip, two.tip, go).map((v, k) => v + one.way[k] * push), arms = one.arms.map((p, i) => at(p, to[i], flip)).map((p) => [p[0] + tip[0], p[1] + tip[1]]);
    const tail = one.tail && at(at(one.tail, tip, gather), two.tail, flip);
    return `${tail ? `M${pt(tail)}L${pt(tip)}` : ''}M${pt(arms[0])}L${pt(tip)}L${pt(arms[1])}`;
  };
}
