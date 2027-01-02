// Shared geometry for the file icons that name their format: a page with a mark for the kind of
// content, and a tag with the format's letters sticking out past the page's right edge.
import { f, OL, DEEPS, rr, at, bump } from '../packages/core/src/kit.js';
import { typedPage } from './_files-text.js';

const TAG = { x: 10.7, y: 11.6, w: 16.3, h: 8.6 };
const TAG_PATH = rr(TAG.x, TAG.y, TAG.w, TAG.h, 2.2);
const CX = TAG.x + TAG.w / 2, CY = TAG.y + TAG.h / 2;
// The letters are 4.2 tall, in 1.2 wide strokes with a gap of 1.3 between letters.
const T = TAG.y + 2.2, M = T + 2.1, B = T + 4.2, GAP = 2.5;
/** The tag's near-white fill, which keeps its letters clear against the page. */
export const TAG_FILL = 'data-t="fill:#F3F7FF"';
const GLYPH = 'fill="none" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"';

// Each letter: its width between stroke centres, and its path from the left edge x.
const LETTERS = {
  C: [2.1, (x) => `M${f(x + 2.1)} ${f(T)}H${f(x + 1.6)}A1.6 2.1 0 0 0 ${f(x + 1.6)} ${f(B)}H${f(x + 2.1)}`],
  D: [2.3, (x) => `M${f(x)} ${f(B)}V${f(T)}H${f(x + 0.5)}A1.8 2.1 0 0 1 ${f(x + 0.5)} ${f(B)}Z`],
  F: [1.8, (x) => `M${f(x + 1.8)} ${f(T)}H${f(x)}V${f(B)}M${f(x)} ${f(M)}H${f(x + 1.5)}`],
  L: [1.8, (x) => `M${f(x)} ${f(T)}V${f(B)}H${f(x + 1.8)}`],
  M: [3.4, (x) => `M${f(x)} ${f(B)}V${f(T)}L${f(x + 1.7)} ${f(T + 2.4)}L${f(x + 3.4)} ${f(T)}V${f(B)}`],
  O: [2.7, (x) => `M${f(x)} ${f(M)}A1.35 2.1 0 1 1 ${f(x + 2.7)} ${f(M)}A1.35 2.1 0 1 1 ${f(x)} ${f(M)}Z`],
  P: [1.95, (x) => `M${f(x)} ${f(B)}V${f(T)}H${f(x + 0.9)}A1.05 1.05 0 0 1 ${f(x + 0.9)} ${f(M)}H${f(x)}`],
  S: [2.1, (x) => `M${f(x + 2)} ${f(T)}H${f(x + 1.05)}A1.05 1.05 0 0 0 ${f(x + 1.05)} ${f(M)}A1.05 1.05 0 0 1 ${f(x + 1.05)} ${f(B)}H${f(x + 0.1)}`],
  T: [2.4, (x) => `M${f(x)} ${f(T)}H${f(x + 2.4)}M${f(x + 1.2)} ${f(T)}V${f(B)}`],
  X: [2.4, (x) => `M${f(x)} ${f(T)}L${f(x + 2.4)} ${f(B)}M${f(x + 2.4)} ${f(T)}L${f(x)} ${f(B)}`]
};
function word(text) {
  const all = [...text].map((c) => LETTERS[c]);
  let x = CX - (all.reduce((sum, [w]) => sum + w, 0) + GAP * (all.length - 1)) / 2;
  return all.map(([w, draw]) => { const d = draw(x); x += w + GAP; return d; }).join('');
}

/** The page with `inner` above the tag that reads `text`. */
export const taggedPage = (u, text, inner) => typedPage(u, `${inner}
    <g data-n="tag"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${TAG_PATH}" ${TAG_FILL}/></g></g><path d="${TAG_PATH}" ${OL}/>
      <path d="${word(text)}" ${GLYPH} ${DEEPS}/></g>`);

/** The tag lifts with a pop. */
export const liftTag = (o, E) => {
  const s = 1 + 0.08 * bump(o);
  at(E.tag, { transform: `translate(0 ${f(-0.8 * o)}) translate(${f(CX)} ${f(CY)}) scale(${f(s)}) translate(${f(-CX)} ${f(-CY)})` });
};
/** Centres the page together with its tag. */
export const TAG_FIT = [1, -0.8];
