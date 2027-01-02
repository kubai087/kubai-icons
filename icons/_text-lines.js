// The text card whose lines show how finely a text is split. The number of lines and their lengths
// carry the meaning, so the hover leaves both alone.
import { f, at, clamp01, wave } from '../packages/core/src/kit.js';
import { card } from './_files-text.js';
import { MARK } from './_interface.js';

const LEFT = 9.2;
/** The length of a line that runs from margin to margin, between its round ends. */
export const FULL = 12.6;
export const lineCard = (u) => card(u, `<path data-n="l" ${MARK}/>`);

// How far a line moves, and how long each one waits for the line above it, as a share of the motion.
const NUDGE = 1.6, LAG = 0.12;
/** Draws the lines, each [y, length]; on hover they nudge to the right and back, one after another. */
export const drawLines = (o, E, lines) => {
  const span = 1 - LAG * (lines.length - 1);
  at(E.l, {
    d: lines.map(([y, length], i) => {
      const x = LEFT + NUDGE * wave(clamp01(o), (t) => Math.sin(Math.PI * clamp01((t - LAG * i) / span)) ** 2);
      return `M${f(x)} ${f(y)}H${f(x + length)}`;
    }).join('')
  });
};
