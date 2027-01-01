// Path data read and moved by the state engine (packages/core/src/line-path.js).
import { describe, expect, it } from 'vitest';
import { arrow, grow, movable, read, through } from '../packages/core/src/line-path.js';

describe('path data', () => {
  it('is read as straight and cubic segments, subpath by subpath', () => {
    const [line, box] = read('M2 3H10V8M0 0L4 0L4 4Z');
    expect(line).toEqual({ start: [2, 3], segs: [[[10, 3]], [[10, 8]]], closed: false });
    expect(box.closed).toBe(true);
  });

  it('turns arcs into curves that end where the arc does', () => {
    const [{ segs }] = read('M4 12A8 8 0 0 1 20 12');
    expect(segs.every((s) => s.length === 3)).toBe(true);
    const [x, y] = segs.at(-1).at(-1);
    expect(x).toBeCloseTo(20);
    expect(y).toBeCloseTo(12);
  });

  it('moves every point of a path', () => {
    const [moved] = read(movable('M1 1L3 1')(([x, y]) => [x + 2, y * 4]));
    expect(moved.start).toEqual([3, 4]);
    expect(moved.segs.at(-1).at(-1)).toEqual([5, 4]);
  });

  it('grows a line along itself, from either side and into a closed outline', () => {
    const ends = (d) => { const [s] = read(d); return [s.start, s.segs.at(-1).at(-1)]; };
    expect(ends(grow('M0 0L4 0', 'M0 0L8 0')(0.5))).toEqual([[0, 0], [6, 0]]);
    expect(ends(grow('M4 0L0 0', 'M0 0L8 0')(1))).toEqual([[0, 0], [8, 0]]);
    const box = 'M0 0L8 0L8 8L0 8Z', open = 'M8 4L8 0L0 0L0 8L4 8', shut = ends(grow(open, box)(1));
    expect(Math.hypot(shut[0][0] - shut[1][0], shut[0][1] - shut[1][1])).toBeLessThan(0.05);
    expect(grow('M0 0L4 0', 'M0 3L8 9')).toBeNull();
  });

  it('runs an arrow up to its tip and grows the other one out of there', () => {
    const go = arrow('M12 2L12 20M5 13L12 20L19 13', 'M12 22L12 4M5 11L12 4L19 11'), tip = (p) => read(go({ gather: 0, push: 0, flip: 0, go: 0, ...p }))[1].segs[0][0];
    expect(tip({})).toEqual([12, 20]);
    expect(tip({ gather: 1, push: 1 })).toEqual([12, 21]);
    expect(tip({ gather: 1, flip: 1, go: 1 })).toEqual([12, 4]);
    expect(arrow('M0 0L8 0', 'M0 0L8 0')).toBeNull();
  });

  it('draws a path on the way from one drawing to the next, whatever their number of segments', () => {
    const way = through(['M0 0L8 0', 'M0 4L4 4L8 4']), ends = (d) => { const [s] = read(d); return [s.start, s.segs.at(-1).at(-1)]; };
    expect(ends(way(0, 0))).toEqual([[0, 0], [8, 0]]);
    expect(ends(way(0, 0.5))).toEqual([[0, 2], [8, 2]]);
    expect(ends(way(0, 1))).toEqual([[0, 4], [8, 4]]);
    expect(through(['M0 0L1 1', 'M0 0L1 1M2 2L3 3'])).toBeNull();
  });
});
