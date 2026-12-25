// Sketch search: the client-side matching engine, URL stroke encoding and the eraser.
// The indexes and strokes are prebuilt per style (tools/build.mjs) and loaded lazily the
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
import { simplifyPoints } from "./sketch-ink";
import { compareShapes, iconPoints, strokePoints, type ShapePoints } from "./sketch-shape";

type IconStrokes = Readonly<Record<string, readonly (readonly number[])[]>>;
/** One style's icons as drawings: the index that finds candidates and the strokes that rank them. */
export type SketchSet = { index: SketchIndex; strokes: IconStrokes; points: Map<string, ShapePoints> };

const files = new Map<IconStyle, Promise<SketchSet>>();
const sketchLoaded = new Map<IconStyle, SketchSet[]>();

export const sketchSet = (index: SketchIndex, strokes: IconStrokes): SketchSet => ({ index, strokes, points: new Map() });

/** The parsed sets for a style, once they have loaded. */
export const peekSketchIndex = (style: IconStyle): SketchSet[] | null => sketchLoaded.get(style) ?? null;

function loadFiles(style: IconStyle): Promise<SketchSet> {
  let promise = files.get(style);
  if (!promise) {
    promise = loadIndex()
      .then(({ hashes }) => {
        const hash = hashes[`sketch_${style}`];
        const get = (ext: string) => fetch(asset(`/data/sketch-${style}.${ext}${hash ? `?v=${hash}` : ""}`)).then((r) => {
          if (!r.ok) throw new Error(`sketch-${style}.${ext}: ${r.status}`);
          return r;
        });
        return Promise.all([get("bin").then((r) => r.arrayBuffer()), get("json").then((r) => r.json() as Promise<IconStrokes>)]);
      })
      .then(([buffer, strokes]) => {
        if (!isSketchIndexBuffer(buffer)) throw new Error(`sketch-${style}.bin: invalid index`);
        return sketchSet(deserializeIndex(buffer), strokes);
      })
      .catch((e) => {
        files.delete(style);
        throw e;
      });
    files.set(style, promise);
  }
  return promise;
}

/**
 * Loads what a style is searched with, fetching each file once. People draw in lines, so the
 * two-tone and layered styles are searched by their icons' line versions as well.
 */
export async function loadSketchIndex(style: IconStyle): Promise<SketchSet[]> {
  const sets = await Promise.all((style === "line" ? [style] : [style, "line" as const]).map(loadFiles));
  sketchLoaded.set(style, sets);
  return sets;
}

export type SketchMatchOptions = {
  filterIds?: ReadonlySet<string>;
  minScore?: number;
  limit?: number;
  mirror?: boolean;
};

/** How many of the index's best candidates are compared stroke by stroke. */
const COMPARED = 150;
/** How much that comparison counts against the index's own score. */
const SHAPE_SHARE = 0.6;

function pointsOf(set: SketchSet, id: string): ShapePoints | null {
  let points = set.points.get(id);
  if (!points && Object.hasOwn(set.strokes, id)) set.points.set(id, points = iconPoints(set.strokes[id]));
  return points ?? null;
}

/**
 * Matches freehand strokes, in [0, 1] canvas space, against a style's sets. The first set decides
 * which icons there are; an icon takes the better score of its versions.
 */
export function matchSketch(sets: readonly SketchSet[], strokes: readonly Stroke[], options: SketchMatchOptions = {}): { matches: SketchMatch[]; elapsedMs: number } {
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  const t0 = now();
  const query = prepareQuery(strokes, { algorithm: sets[0].index.algorithm, mirror: options.mirror ?? false });
  if (!query) return { matches: [], elapsedMs: 0 };
  const limit = options.limit ?? 120;
  const best = new Map<string, number>();
  for (const { index } of sets) {
    const found = match(index, query, { limit: Math.max(limit, COMPARED), minScore: options.minScore ?? 0.3, filterIds: options.filterIds });
    for (const m of found) if (Object.hasOwn(sets[0].strokes, m.id) && m.score > (best.get(m.id) ?? 0)) best.set(m.id, m.score);
  }
  const ranked = Array.from(best, ([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
  const drawn = strokePoints(strokes);
  const compared = ranked.slice(0, COMPARED).map(({ id, score }) => {
    const shape = Math.max(...sets.map((set) => { const points = pointsOf(set, id); return points ? compareShapes(drawn, points) : 0; }));
    return { id, score: score * (1 - SHAPE_SHARE) + shape * SHAPE_SHARE };
  }).sort((a, b) => b.score - a.score);
  // The rest follow in the index's order, none above those that were compared.
  const floor = compared.length ? compared[compared.length - 1].score : 1;
  const rest = ranked.slice(COMPARED).map(({ id, score }) => ({ id, score: Math.min(score, floor) }));
  return { matches: [...compared, ...rest].slice(0, limit), elapsedMs: now() - t0 };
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
    // A closed stroke cut open stays in one piece where it began, rather than getting two ends there.
    const start = points[0];
    const end = points[points.length - 1];
    if (fragments.length > 1 && start.x === end.x && start.y === end.y && fragments[0].points[0] === start) {
      const tail = fragments[fragments.length - 1].points;
      if (tail[tail.length - 1] === end) {
        fragments.pop();
        fragments[0] = { ...stroke, points: [...tail, ...fragments[0].points.slice(1)] };
      }
    }
    changed = true;
    return fragments;
  });
  return changed ? remaining : strokes;
}

// ---------- URL encoding ----------
const VERSION_PREFIX = "v1.";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const DECODE_MAP = new Map<string, number>(Array.from(ALPHABET, (ch, idx) => [ch, idx]));
// Fine enough that rounding to it does not show as a wobble in a restored curve.
const GRID = 511;
const CENTER = 256;
const DEFAULT_EPSILON = 0.002;
const FALLBACK_EPSILONS = [0.005, 0.01, 0.015, 0.025, 0.04, 0.06, 0.09];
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
