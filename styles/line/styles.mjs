// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Styles of the line set: one set of drawings, told how round to be. A style is a set of values
// that kit.mjs and smooth.mjs read while an icon is drawn (render(icon, { style }) or
// layersOf(icon, s, variant, style)); any value left out keeps the designed one.
//
//   corner  how each designed corner radius (centre line) is mapped:
//             scale  multiplies it
//             max    the largest it may become (Lucide keeps rectangles at 2)
//             min    the least a corner is taken down to; a smaller designed one stays as it is
//             levels the radii a style keeps to (Lucide keeps to about two)
//             uniform how far each radius is drawn onto the nearest level: 0 not at all, 1 onto it
//             step   rounds the result (0: no rounding)
//             shape  a corner whose curve takes more than this share of the shorter edge beside
//                    it makes the form itself (a leaf, a glove) and keeps its radius
//             tip    a corner sharper than this many degrees (a star's point) keeps its radius:
//                    made square, it would reach far past where its curve turned
//           A corner whose radius already takes its whole edge (a capsule's end) stays round.
//   smooth  how the corner curve meets the straight edge:
//             run    1 is a plain circular arc; 1.8 starts the curve 1.8 x the tangent length
//                    before the corner, the way the set is designed
//             c1     the first control point, as a share of the tangent length
//   join    'miter': strokes, fills and the bands cut round parts meet at a point (bevelled past
//           60 degrees); otherwise round
//   space   the clear space round parts that cross or sit inside one another:
//             gap      [k, c]: the band cut round a crossing part is k x stroke + c
//             clear    [up to regular, heavier]: the least space between separate parts
//             counter  what a detail inside an outline keeps on top of clear
//             dot      a solid dot's radius as a share of the stroke
//
// Round arcs drawn by hand inside an icon (a cloud, a head, a heart) are shapes, not corners, and
// keep their curve in every style.

export const STYLES = {
  /** As designed: large, smoothed corners. */
  round: null,
  /** Between the two: smaller corners, shorter smoothing. */
  neutral: {
    corner: { scale: 0.8, max: 2.75, min: 0.5, step: 0.25, shape: 0.4, tip: 60 },
    smooth: { run: 1.4 }
  },
  /** Close to the common business sets: small circular corners, two sizes of them, tighter spacing. */
  crisp: {
    corner: { scale: 0.6, max: 2, min: 0.5, step: 0.25, shape: 0.4, tip: 60, levels: [0.5, 1, 2], uniform: 1 },
    smooth: { run: 1 },
    space: { gap: [0.5, 0.5] }
  },
  /**
   * Square corners and plain circular curves; strokes meet at a point. A corner keeps its radius
   * only where the form needs it: a capsule's end, a curve that makes the shape (a leaf, a glove).
   */
  sharp: {
    corner: { max: 0, shape: 0.4, tip: 60 },
    smooth: { run: 1 },
    join: 'miter',
    space: { gap: [0.5, 0.5] }
  }
};

/** A style by name, or a style object as given. */
export const styleOf = (s) => (typeof s === 'string' ? STYLES[s] : s) ?? null;
