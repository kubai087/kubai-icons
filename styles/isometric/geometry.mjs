// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Geometry and colour arithmetic for the isometric style (2.5D). x runs to the lower right, y to
// the lower left, z up. A contour lies on a plane; kit.mjs sweeps it along the plane's normal
// into a body. Reuse this file as it is.
const COS = Math.cos(Math.PI / 6), SIN = 0.5;
export const project = ([x, y, z]) => [(x - y) * COS, (x + y) * SIN - z];
/** A number with two decimals, as toFixed rounds it. */
export const f = (n) => { const h = n * 100, r = Math.floor(h); return Math.abs(h - r - .5) < 1e-6 || !(Math.abs(h) < 1e9) ? String(+n.toFixed(2)) : String((h - r > .5 ? r + 1 : r) / 100); };
export const pt = (p) => `${f(p[0])} ${f(p[1])}`;
export const add = (a, b, k = 1) => a.length === 3 ? [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k] : [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a, b, t) => a + (b - a) * t;

// ---- planes: origin, two axes, outward normal (towards the viewer)
const PLANES = {
  top: { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] },
  left: { u: [1, 0, 0], v: [0, 0, 1], n: [0, 1, 0] },
  right: { u: [0, -1, 0], v: [0, 0, 1], n: [1, 0, 0] }
};
export const plane = (side, o = [0, 0, 0]) => ({ side, o, ...PLANES[side] });
export const at = ({ o, u: a, v: b }, [u, v]) => [o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v, o[2] + a[2] * u + b[2] * v];
export const shift = (pl, d) => ({ ...pl, o: add(pl.o, pl.n, d) });

// ---- contours: closed lists of cubics (lines are cubics flagged `line`)
const line = (a, b) => ({ line: true, p: [a, b] });
const cubic = (a, b, c, d) => ({ p: [a, b, c, d] });
/** A polygon with rounded corners, from [u, v, radius] points. */
export function poly(points) {
  const n = points.length, out = [], corners = points.map((c, i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n], r = c[2] || 0;
    const la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const da = [(a[0] - c[0]) / la, (a[1] - c[1]) / la], db = [(b[0] - c[0]) / lb, (b[1] - c[1]) / lb];
    if (!r) return { in: c, out: c };
    const ang = Math.acos(Math.max(-1, Math.min(1, da[0] * db[0] + da[1] * db[1])));
    const t = Math.min(r / Math.tan(ang / 2), la / 2, lb / 2), rr = t * Math.tan(ang / 2);
    const k = (4 / 3) * Math.tan((Math.PI - ang) / 4) * rr;
    const p = [c[0] + da[0] * t, c[1] + da[1] * t], q = [c[0] + db[0] * t, c[1] + db[1] * t];
    return { in: p, out: q, seg: cubic(p, [p[0] - da[0] * k, p[1] - da[1] * k], [q[0] - db[0] * k, q[1] - db[1] * k], q) };
  });
  corners.forEach((c, i) => {
    if (c.seg) out.push(c.seg);
    const d = corners[(i + 1) % n].in;
    if (Math.hypot(d[0] - c.out[0], d[1] - c.out[1]) > 0.01) out.push(line(c.out, d));
  });
  return ccw(out);
}
/** A rounded rectangle. r: one radius, or one a corner, from (u, v) round by way of (u + w, v). */
export const rrect = (u, v, w, h, r = 0) => {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  return poly([[u, v, a], [u + w, v, b], [u + w, v + h, c], [u, v + h, d]]);
};
/** An arc as cubics, between two angles in radians. */
export function arc(cx, cy, r, a0, a1) {
  const n = Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2) - 1e-6), da = (a1 - a0) / n, k = (4 / 3) * Math.tan(da / 4) * r, out = [];
  for (let i = 0; i < n; i++) {
    const s = a0 + da * i, e = s + da, p = [cx + r * Math.cos(s), cy + r * Math.sin(s)], q = [cx + r * Math.cos(e), cy + r * Math.sin(e)];
    out.push(cubic(p, [p[0] - k * Math.sin(s), p[1] + k * Math.cos(s)], [q[0] + k * Math.sin(e), q[1] - k * Math.cos(e)], q));
  }
  return out;
}
export const circle = (cx, cy, r) => arc(cx, cy, r, 0, Math.PI * 2);
/** A cloud: overlapping [u, v, r] circles from left to right, on a flat base line. */
export function cloud(circles) {
  const out = [], n = circles.length, cross = circles.slice(1).map((b, i) => {
    const a = circles[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), m = (a[2] ** 2 - b[2] ** 2 + d * d) / (2 * d), h = Math.sqrt(a[2] ** 2 - m * m);
    return [a[0] + (dx * m - dy * h) / d, a[1] + (dy * m + dx * h) / d];
  });
  for (let i = n - 1; i >= 0; i--) {
    const [x, y, r] = circles[i], ang = (p) => Math.atan2(p[1] - y, p[0] - x);
    let s = i === n - 1 ? -Math.PI / 2 : ang(cross[i]), e = i === 0 ? Math.PI * 1.5 : ang(cross[i - 1]);
    while (e < s) e += Math.PI * 2;
    out.push(...arc(x, y, r, s, e));
  }
  out.push(line(out.at(-1).p.at(-1), out[0].p[0]));
  return ccw(out);
}
/** A closed path: a start point, then a segment each, [point] for a line or [c1, c2, point] for a cubic. */
export const curve = (start, ...segs) => { let p = start; return ccw(segs.map((s) => { const g = s.length === 1 ? line(p, s[0]) : cubic(p, ...s); p = s.at(-1); return g; })); };
/** The outline of a turned body, from its foot up, as [radius, height] points: open, with segments as in `curve`. */
export const profile = (start, ...segs) => { let p = start; return segs.map((s) => { const g = s.length === 1 ? line(p, s[0]) : cubic(p, ...s); p = s.at(-1); return g; }); };
export const move = (c, du, dv) => c.map((s) => ({ ...s, p: s.p.map(([u, v]) => [u + du, v + dv]) }));
export const flip = (c) => c.slice().reverse().map((s) => ({ ...s, p: s.p.slice().reverse() }));
/** A closed path of M, L and C in absolute coordinates, turned round if it runs the other way. Shapes that overlap in a clip have to run
 *  the same way, or some renderers cut them out of each other. */
export function clockwise(d) {
  return d.split(/(?=M)/).map((part) => {
    const segs = [...part.matchAll(/([MLC])([^MLCZ]*)/g)].map(([, k, s]) => [k, s.match(/-?[\d.]+/g).map(Number)]), ends = segs.map(([, n]) => n.slice(-2));
    let pts = [], area = 0; segs.forEach(([, n]) => { for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]); });
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    if (area >= 0) return part;
    let out = `M${ends.at(-1).join(' ')}`;
    for (let i = segs.length - 1; i > 0; i--) { const [k, n] = segs[i], to = ends[i - 1].join(' '); out += k === 'C' ? `C${n[2]} ${n[3]} ${n[0]} ${n[1]} ${to}` : `L${to}`; }
    return out + 'Z';
  }).join('');
}
function ccw(c) {
  let a = 0;
  for (const s of c) { const ps = s.line ? s.p : [0, .25, .5, .75, 1].map((t) => bez(s, t)); for (let i = 1; i < ps.length; i++) a += ps[i - 1][0] * ps[i][1] - ps[i][0] * ps[i - 1][1]; }
  return a < 0 ? flip(c) : c;
}
export const bez = ({ p, line: l }, t) => l ? [lerp(p[0][0], p[1][0], t), lerp(p[0][1], p[1][1], t)]
  : [0, 1].map((i) => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]);
export const tan = ({ p, line: l }, t) => l ? [p[1][0] - p[0][0], p[1][1] - p[0][1]]
  : [0, 1].map((i) => 3 * (1 - t) ** 2 * (p[1][i] - p[0][i]) + 6 * (1 - t) * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]));
export function cut(s, t) {
  const m = (a, b) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], [a, b, c, d] = s.p, ab = m(a, b), bc = m(b, c), cd = m(c, d), x = m(ab, bc), y = m(bc, cd), z = m(x, y);
  return [cubic(a, ab, x, z), cubic(z, y, cd, d)];
}

// ---- colour
const toLin = (c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, toS = (c) => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
export function lab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => toLin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
export function hex([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(255 * Math.max(0, Math.min(1, toS(Math.max(0, c))))).toString(16).padStart(2, '0')).join('');
}
/** Mixed through OKLab, so a colour stays clean on its way. */
export const mix = (a, b, t) => { const x = lab(a), y = lab(b); return hex(x.map((v, i) => lerp(v, y[i], t))); };
/** A closed contour drawn in by a distance, as the near face of a body whose edge is chamfered. A bend
 *  tighter than the distance closes to a point. */
export function inset(contour, by) {
  const area = contour.reduce((a, s) => { const ps = s.line ? s.p : [0, .25, .5, .75, 1].map((t) => bez(s, t)); return a + ps.slice(1).reduce((b, q, i) => b + ps[i][0] * q[1] - q[0] * ps[i][1], 0); }, 0), e = area > 0 ? by : -by;
  const size = ([x, y]) => Math.hypot(x, y), parts = contour.filter((s) => size([s.p.at(-1)[0] - s.p[0][0], s.p.at(-1)[1] - s.p[0][1]]) > 1e-4).map((s) => {
    const way = (t) => { const d = tan(s, t), l = size(d) || 1; return [d[0] / l, d[1] / l]; }, a = way(s.line ? 0 : .001), b = way(s.line ? 1 : .999), on = (p, d) => [p[0] - d[1] * e, p[1] + d[0] * e];
    const p0 = s.p[0], p1 = s.p.at(-1), q0 = on(p0, a), q1 = on(p1, b), chord = [p1[0] - p0[0], p1[1] - p0[1]], now = [q1[0] - q0[0], q1[1] - q0[1]], k = (now[0] * chord[0] + now[1] * chord[1]) / (size(chord) ** 2);
    return { a, b, q0, q1, k, line: s.line, c: s.line ? [] : [[q0[0] + (s.p[1][0] - p0[0]) * k, q0[1] + (s.p[1][1] - p0[1]) * k], [q1[0] + (s.p[2][0] - p1[0]) * k, q1[1] + (s.p[2][1] - p1[1]) * k]] };
  });
  const kept = parts.filter((s) => s.k > .02), out = [];
  kept.forEach((s, i) => {
    const n = kept[(i + 1) % kept.length], gap = [n.q0[0] - s.q1[0], n.q0[1] - s.q1[1]], turn = s.b[0] * n.a[1] - s.b[1] * n.a[0];
    // Where two sides now cross or part, they meet on their own lines.
    if (size(gap) > 1e-3 && Math.abs(turn) > .05) { const t = (gap[0] * n.a[1] - gap[1] * n.a[0]) / turn, m = [s.q1[0] + s.b[0] * t, s.q1[1] + s.b[1] * t]; if (Math.abs(t) < by * 3) { s.q1 = m; n.q0 = m; } }
  });
  kept.forEach((s, i) => { out.push(s.line ? { line: true, p: [s.q0, s.q1] } : { p: [s.q0, ...s.c, s.q1] }); const n = kept[(i + 1) % kept.length]; if (size([n.q0[0] - s.q1[0], n.q0[1] - s.q1[1]]) > 1e-3) out.push({ line: true, p: [s.q1, n.q0] }); });
  return out;
}
/** A closed contour with its corners rounded; bends stay as they are. */
export function soften(contour, radius) {
  const size = ([x, y]) => Math.hypot(x, y), dist = (a, b) => size([a[0] - b[0], a[1] - b[1]]), n = contour.length;
  const sharp = contour.map((s, i) => { const a = tan(s, s.line ? 1 : .999), q = contour[(i + 1) % n], b = tan(q, q.line ? 0 : .001); return Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) > .2; });
  const reach = (s, from) => { let a = 0, b = .5; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; dist(bez(s, from ? 1 - m : m), s.p.at(from ? -1 : 0)) < radius ? a = m : b = m; } return b; };
  const split = (s, t) => s.line ? [line(s.p[0], bez(s, t)), line(bez(s, t), s.p[1])] : cut(s, t);
  const parts = contour.map((s, i) => { let out = s; if (sharp[i]) out = split(out, 1 - reach(s, 1))[0]; if (sharp[(i + n - 1) % n]) out = split(out, reach(out, 0))[1]; return out; });
  return parts.flatMap((s, i) => { if (!sharp[i]) return [s]; const a = s.p.at(-1), b = parts[(i + 1) % n].p[0], c = contour[i].p.at(-1), to = (p) => [p[0] + (c[0] - p[0]) * .6, p[1] + (c[1] - p[1]) * .6]; return [s, cubic(a, to(a), to(b), b)]; });
}
/** A painted line around a ball, as path data: the strip that shows, which narrows to nothing where the
 *  ball turns away. axis: what the line runs around; lat: its angle from the middle, in radians. */
export function band([x, y, z], radius, axis, lat, width) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
  const N = unit(axis), U = unit(cross(N, Math.abs(N[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), V = cross(N, U), eye = unit([1, 1, 1]);
  const edge = (l) => {
    const c = Math.cos(l), s = Math.sin(l), A = c * dot(U, eye), B = c * dot(V, eye), C = s * dot(N, eye), h = Math.hypot(A, B), mid = Math.atan2(B, A), half = C >= h ? Math.PI : C <= -h ? 0 : Math.acos(-C / h);
    const P = (t) => project([0, 1, 2].map((i) => [x, y, z][i] + radius * (s * N[i] + c * (Math.cos(t) * U[i] + Math.sin(t) * V[i])))), D = (t) => project([0, 1, 2].map((i) => radius * c * (Math.cos(t) * V[i] - Math.sin(t) * U[i])));
    return { half, run: (way) => { const k = 10, step = way * half * 2 / k, t = (i) => mid - way * half + step * i; return { from: pt(P(t(0))), d: Array.from({ length: k }, (_, i) => { const a = P(t(i)), b = P(t(i + 1)), u = D(t(i)), v = D(t(i + 1)); return `C${pt([a[0] + u[0] * step / 3, a[1] + u[1] * step / 3])} ${pt([b[0] - v[0] * step / 3, b[1] - v[1] * step / 3])} ${pt(b)}`; }).join('') }; } };
  };
  const a = edge(lat + width / radius / 2), b = edge(lat - width / radius / 2); if (!a.half && !b.half) return '';
  const p = a.run(1), q = b.run(-1); return a.half === Math.PI && b.half === Math.PI ? `M${p.from}${p.d}ZM${q.from}${q.d}Z` : `M${p.from}${p.d}L${q.from}${q.d}Z`;
}
