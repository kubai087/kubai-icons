import { defineIcon } from '../packages/core/src/kit.js';
import { FULL, lineCard, drawLines } from './_text-lines.js';

// Each line's row and length.
const LINES = [[9.9, FULL], [15.1, FULL]];

export default defineIcon({
  name: 'text-split-2',
  zh: '拆成两行',
  category: 'text',
  tags: ['split', 'two lines', 'sentences', 'line break', 'subtitles', '按句拆分', '断句'],
  // Two long lines of text on a card; on hover they nudge to the right and back, one after the other.
  svg: lineCard,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { drawLines(p.o, E, LINES); }
});
