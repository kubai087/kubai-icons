// The line style (线性): kubai-icons/line. Its icons load as one chunk, like the two-tone ones,
// and are drawn by the package runtime at the stroke width and variant chosen in the browser.
export type LineVariant = "outline" | "line-duo" | "fill" | "solid-tint";

export const LINE_VARIANTS: { value: LineVariant; en: string; zh: string }[] = [
  { value: "outline", en: "Line", zh: "线性" },
  { value: "line-duo", en: "Line two-tone", zh: "线性双色" },
  { value: "fill", en: "Solid", zh: "面性" },
  { value: "solid-tint", en: "Solid tint", zh: "面性填充" },
];
/** The stroke range the browser offers, and the common widths marked on it. */
export const LINE_STROKE = { min: 0.25, max: 3, step: 0.25, regular: 2 };
export const LINE_STROKES = [1.5, 1.75, 2, 2.5];
/** The stroke the site draws line icons at until a visitor picks one. */
export const LINE_SITE_STROKE = 1.75;

/**
 * A line icon's shape. corner: how round the corners are, 1 as drawn to 0 for points; smooth: how
 * softly a corner runs into its sides, 1 for a continuous curve to 0 for a plain arc; space: the
 * clear space between parts, 1 as drawn to 0 for the tightest; cap: round or flat line ends, whose
 * corners are drawn to match. These are the values of the engine's own axis (styles/line/styles.mjs).
 */
export type LineShape = { corner: number; smooth: number; space: number; cap: "round" | "flat" };
export const ROUND: LineShape = { corner: 1, smooth: 1, space: 1, cap: "round" };
/** The named shapes: the points of the engine's axis that were checked icon by icon (PRESETS there). */
export const LINE_SHAPES: { value: string; en: string; zh: string; shape: LineShape }[] = [
  { value: "round", en: "Round", zh: "圆润", shape: ROUND },
  { value: "neutral", en: "Neutral", zh: "中性", shape: { corner: 0.8, smooth: 0.5, space: 1, cap: "round" } },
  { value: "crisp", en: "Crisp", zh: "利落", shape: { corner: 0.6, smooth: 0, space: 0, cap: "round" } },
  { value: "sharp", en: "Sharp", zh: "锐利", shape: { corner: 0, smooth: 0, space: 0, cap: "flat" } },
];
export const sameShape = (a: LineShape, b: LineShape) => a.corner === b.corner && a.smooth === b.smooth && a.space === b.space && a.cap === b.cap;
/** The icons as the packages ship them; any other shape is drawn by the engine (line-shape.ts). */
export const isRound = (shape: LineShape) => sameShape(shape, ROUND);
