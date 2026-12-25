// Sketch search: the client-side matching engine, URL stroke encoding and the eraser.
// The indexes are prebuilt per style at build time (tools/build.mjs) and loaded lazily the
// first time the sketch pad opens or a URL carries a sketch.
import {
  deserializeIndex,
  isSketchIndexBuffer,
  match,
  prepareQuery,
  type SketchIndex,
  type SketchMatch,
  type Stroke,
  type StrokePoint,
} from "sketch-svg-match";
import { loadIndex, type IconStyle } from "./icons";
import { asset } from "./site";

const sketchPromises = new Map<IconStyle, Promise<SketchIndex>>();
const sketchLoaded = new Map<IconStyle, SketchIndex>();

/** The parsed index for a style, once it has loaded. */
export const peekSketchIndex = (style: IconStyle): SketchIndex | null => sketchLoaded.get(style) ?? null;

/** Loads one style's prebuilt SKM1 index, fetching it once and keeping it in memory. */
export function loadSketchIndex(style: IconStyle): Promise<SketchIndex> {
  let promise = sketchPromises.get(style);
  if (!promise) {
    promise = loadIndex()
      .then(({ hashes }) => {
        const hash = hashes[`sketch_${style}`];
        const url = asset(`/data/sketch-${style}.bin${hash ? `?v=${hash}` : ""}`);
        return fetch(url).then((r) => {
          if (!r.ok) throw new Error(`sketch-${style}.bin: ${r.status}`);
          return r.arrayBuffer();
        });
      })
      .then((buffer) => {
        if (!isSketchIndexBuffer(buffer)) throw new Error(`sketch-${style}.bin: invalid index`);
        const index = deserializeIndex(buffer);
        sketchLoaded.set(style, index);
        return index;
      })
      .catch((e) => {
        sketchPromises.delete(style);
        throw e;
      });
    sketchPromises.set(style, promise);
  }
  return promise;
}

export type SketchMatchOptions = {
  filterIds?: ReadonlySet<string>;
  minScore?: number;
  limit?: number;
  mirror?: boolean;
};

/** Matches freehand strokes against one style's index. Strokes are in [0, 1] canvas space. */
export function matchSketch(index: SketchIndex, strokes: readonly Stroke[], options: SketchMatchOptions = {}): { matches: SketchMatch[]; elapsedMs: number } {
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  const t0 = now();
  const query = prepareQuery(strokes, { algorithm: index.algorithm, mirror: options.mirror ?? false });
  if (!query) return { matches: [], elapsedMs: 0 };
  const matches = match(index, query, {
    limit: options.limit ?? 120,
    minScore: options.minScore ?? 0.3,
    filterIds: options.filterIds,
  });
  return { matches, elapsedMs: now() - t0 };
}

// ---------- Drawing ----------
/** How far from a point its corner may start to round, in [0, 1] canvas space. */
const CORNER = 0.02;

/**
 * Traces a stroke of two or more points onto a canvas path, `size` pixels wide. Each point is
 * rounded only close by: a drawing restored from the address keeps just its corners, and a
 * curve reaching halfway along such long segments would turn a square into a blob.
 */
export function traceStroke(ctx: Pick<CanvasPath, "moveTo" | "lineTo" | "quadraticCurveTo">, points: readonly StrokePoint[], size: number) {
  const toward = (from: StrokePoint, to: StrokePoint) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    return interpolate(from, to, length ? Math.min(0.5, CORNER / length) : 0);
  };
  ctx.moveTo(points[0].x * size, points[0].y * size);
  for (let i = 1; i < points.length - 1; i++) {
    const start = toward(points[i], points[i - 1]);
    const end = toward(points[i], points[i + 1]);
    ctx.lineTo(start.x * size, start.y * size);
    ctx.quadraticCurveTo(points[i].x * size, points[i].y * size, end.x * size, end.y * size);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x * size, last.y * size);
}

// ---------- Eraser ----------
type Interval = [start: number, end: number];

function axisInterval(start: number, delta: number, min: number, max: number): Interval | null {
  if (delta === 0) return start > min && start < max ? [0, 1] : null;
  const enter = (min - start) / delta;
  const exit = (max - start) / delta;
  return [Math.max(0, Math.min(enter, exit)), Math.min(1, Math.max(enter, exit))];
}

function circleInterval(x: number, y: number, dx: number, dy: number, radius: number): Interval | null {
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return x * x + y * y < radius * radius ? [0, 1] : null;
  const projection = -(x * dx + y * dy) / lengthSquared;
  const cross = x * dy - y * dx;
  const halfSpanSquared = (radius * radius - (cross * cross) / lengthSquared) / lengthSquared;
  if (halfSpanSquared <= 0) return null;
  const halfSpan = Math.sqrt(halfSpanSquared);
  return [Math.max(0, projection - halfSpan), Math.min(1, projection + halfSpan)];
}

const interpolate = (a: StrokePoint, b: StrokePoint, t: number): StrokePoint => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** Split strokes wherever they intersect the round eraser swept from `from` to `to`. */
export function eraseSketchStrokes(strokes: Stroke[], from: StrokePoint, to: StrokePoint, radius: number): Stroke[] {
  const travelX = to.x - from.x;
  const travelY = to.y - from.y;
  const length = Math.hypot(travelX, travelY);
  const cos = length ? travelX / length : 1;
  const sin = length ? travelY / length : 0;

  function erasedInterval(a: StrokePoint, b: StrokePoint): Interval | null {
    // In the eraser's coordinate space, its swept area is a rectangle with round caps.
    const offsetX = a.x - from.x;
    const offsetY = a.y - from.y;
    const x = offsetX * cos + offsetY * sin;
    const y = offsetY * cos - offsetX * sin;
    const dx = (b.x - a.x) * cos + (b.y - a.y) * sin;
    const dy = (b.y - a.y) * cos - (b.x - a.x) * sin;

    const startCap = circleInterval(x, y, dx, dy, radius);
    if (!length) return startCap && startCap[0] < startCap[1] ? startCap : null;

    const along = axisInterval(x, dx, 0, length);
    const across = axisInterval(y, dy, -radius, radius);
    const middle: Interval | null = along && across ? [Math.max(along[0], across[0]), Math.min(along[1], across[1])] : null;
    const endCap = circleInterval(x - length, y, dx, dy, radius);
    let start = 1;
    let end = 0;
    for (const interval of [startCap, middle, endCap]) {
      if (interval && interval[0] < interval[1]) {
        start = Math.min(start, interval[0]);
        end = Math.max(end, interval[1]);
      }
    }
    return start < end ? [start, end] : null;
  }

  let changed = false;
  const remaining = strokes.flatMap((stroke): Stroke[] => {
    const { points } = stroke;
    if (points.length <= 1) {
      if (points.length && erasedInterval(points[0], points[0])) {
        changed = true;
        return [];
      }
      return [stroke];
    }

    let clipped = false;
    let fragment = [points[0]];
    const fragments: Stroke[] = [];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const interval = erasedInterval(a, b);
      if (!interval) {
        if (!fragment.length) fragment.push(a);
        fragment.push(b);
        continue;
      }
      clipped = true;
      const [start, end] = interval;
      if (start > 0) {
        if (!fragment.length) fragment.push(a);
        fragment.push(interpolate(a, b, start));
      }
      if (fragment.length > 1) fragments.push({ ...stroke, points: fragment });
      fragment = end < 1 ? [interpolate(a, b, end), b] : [];
    }
    if (!clipped) return [stroke];
    if (fragment.length > 1) fragments.push({ ...stroke, points: fragment });
    changed = true;
    return fragments;
  });
  return changed ? remaining : strokes;
}

// ---------- URL encoding ----------
const VERSION_PREFIX = "v1.";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const DECODE_MAP = new Map<string, number>(Array.from(ALPHABET, (ch, idx) => [ch, idx]));
const GRID = 127;
const CENTER = 64;
const DEFAULT_EPSILON = 0.005;
const FALLBACK_EPSILONS = [0.01, 0.015, 0.025, 0.04, 0.06, 0.09];
export const MAX_ENCODED_SKETCH_LENGTH = 1800;
const MAX_DECODE_LENGTH = 4096;
const MAX_DECODE_STROKES = Math.floor(MAX_ENCODED_SKETCH_LENGTH / 3);
const MAX_DECODE_POINTS = 2048;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const encodeZigZag = (n: number) => (n >= 0 ? n * 2 : (-n) * 2 - 1);
const decodeZigZag = (u: number) => (u & 1 ? -((u + 1) >>> 1) : u >>> 1);

function encodeVlq(n: number): string {
  let v = encodeZigZag(n);
  let out = "";
  do {
    let digit = v & 31;
    v >>>= 5;
    if (v > 0) digit |= 32;
    out += ALPHABET[digit];
  } while (v > 0);
  return out;
}

function decodeVlq(str: string, pos: number): { value: number; nextPos: number } | null {
  let result = 0;
  let shift = 0;
  while (pos < str.length) {
    const idx = DECODE_MAP.get(str[pos++]);
    if (idx === undefined) return null;
    result |= (idx & 31) << shift;
    if ((idx & 32) === 0) return { value: decodeZigZag(result), nextPos: pos };
    shift += 5;
    if (shift > 20) return null;
  }
  return null;
}

function pointToSegmentDistSq(p: StrokePoint, a: StrokePoint, b: StrokePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-12) return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return (p.x - px) ** 2 + (p.y - py) ** 2;
}

/** Iterative Ramer-Douglas-Peucker simplification in normalized [0, 1] space. */
function simplifyPoints(points: readonly StrokePoint[], epsilon: number): StrokePoint[] {
  const n = points.length;
  if (n <= 2 || epsilon <= 0) return points.slice();
  const epsSq = epsilon * epsilon;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length) {
    const [start, end] = stack.pop()!;
    let maxDistSq = -1;
    let maxIdx = -1;
    const a = points[start];
    const b = points[end];
    for (let i = start + 1; i < end; i++) {
      const distSq = pointToSegmentDistSq(points[i], a, b);
      if (distSq > maxDistSq) {
        maxDistSq = distSq;
        maxIdx = i;
      }
    }
    if (maxIdx !== -1 && maxDistSq > epsSq) {
      keep[maxIdx] = 1;
      if (maxIdx - start > 1) stack.push([start, maxIdx]);
      if (end - maxIdx > 1) stack.push([maxIdx, end]);
    }
  }
  const out: StrokePoint[] = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(points[i]);
  return out;
}

function sanitizeStroke(stroke: Stroke): StrokePoint[] {
  const pts: StrokePoint[] = [];
  for (const pt of stroke.points) {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    pts.push({ x: clamp01(pt.x), y: clamp01(pt.y) });
  }
  return pts;
}

function encodeStrokeSegment(points: readonly StrokePoint[], epsilon: number): string {
  const simplified = simplifyPoints(points, epsilon);
  let prevX = CENTER;
  let prevY = CENTER;
  let lastQx = -1;
  let lastQy = -1;
  let seg = "";
  for (const pt of simplified) {
    const qx = Math.round(pt.x * GRID);
    const qy = Math.round(pt.y * GRID);
    if (qx === lastQx && qy === lastQy) continue;
    seg += encodeVlq(qx - prevX);
    seg += encodeVlq(qy - prevY);
    prevX = qx;
    prevY = qy;
    lastQx = qx;
    lastQy = qy;
  }
  return seg;
}

function encodeWithEpsilon(sanitized: readonly StrokePoint[][], epsilon: number): string {
  const segments: string[] = [];
  for (const pts of sanitized) {
    const seg = encodeStrokeSegment(pts, epsilon);
    if (seg) segments.push(seg);
  }
  if (!segments.length) return "";
  return `${VERSION_PREFIX}${segments.join(".")}`;
}

/** Encode normalized [0, 1] strokes into a compact, URL-safe query value. */
export function encodeSketchStrokes(strokes: readonly Stroke[]): string {
  const sanitized: StrokePoint[][] = [];
  for (const stroke of strokes) {
    const pts = sanitizeStroke(stroke);
    if (pts.length) sanitized.push(pts);
  }
  if (!sanitized.length) return "";

  let encoded = encodeWithEpsilon(sanitized, DEFAULT_EPSILON);
  if (encoded.length <= MAX_ENCODED_SKETCH_LENGTH) return encoded;
  for (const eps of FALLBACK_EPSILONS) {
    encoded = encodeWithEpsilon(sanitized, eps);
    if (encoded.length <= MAX_ENCODED_SKETCH_LENGTH) return encoded;
  }

  // Hard length budget fallback: keep as many complete strokes as fit cleanly.
  const eps = FALLBACK_EPSILONS[FALLBACK_EPSILONS.length - 1];
  const kept: string[] = [];
  let length = VERSION_PREFIX.length;
  for (const pts of sanitized) {
    let seg = encodeStrokeSegment(pts, eps);
    if (!seg) continue;
    const extra = kept.length > 0 ? 1 : 0;
    if (length + extra + seg.length > MAX_ENCODED_SKETCH_LENGTH) {
      const endpoints = pts.length > 1 ? [pts[0], pts[pts.length - 1]] : [pts[0]];
      seg = encodeStrokeSegment(endpoints, 0);
      if (!seg || length + extra + seg.length > MAX_ENCODED_SKETCH_LENGTH) break;
    }
    kept.push(seg);
    length += extra + seg.length;
  }
  return kept.length ? `${VERSION_PREFIX}${kept.join(".")}` : "";
}

/** Decode an encoded sketch query value back into normalized [0, 1] strokes. */
export function decodeSketchQuery(raw: unknown): Stroke[] {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return [];
  if (!value.startsWith(VERSION_PREFIX) || value.length > MAX_DECODE_LENGTH) return [];
  const payload = value.slice(VERSION_PREFIX.length);
  if (!payload) return [];
  const segments = payload.split(".");
  if (segments.length > MAX_DECODE_STROKES) return [];

  const strokes: Stroke[] = [];
  let totalPoints = 0;
  for (const seg of segments) {
    if (!seg) return [];
    const points: StrokePoint[] = [];
    let pos = 0;
    let x = CENTER;
    let y = CENTER;
    while (pos < seg.length) {
      const dx = decodeVlq(seg, pos);
      if (!dx) return [];
      const dy = decodeVlq(seg, dx.nextPos);
      if (!dy) return [];
      pos = dy.nextPos;
      x += dx.value;
      y += dy.value;
      if (++totalPoints > MAX_DECODE_POINTS) return [];
      points.push({ x: clamp01(x / GRID), y: clamp01(y / GRID) });
    }
    if (!points.length) return [];
    strokes.push({ points });
  }
  return strokes;
}

/** Whether a query parameter value is a valid encoded sketch drawing. */
export const isEncodedSketchQuery = (raw: unknown): boolean => decodeSketchQuery(raw).length > 0;
