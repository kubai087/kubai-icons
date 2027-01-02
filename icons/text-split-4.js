import { defineIcon } from '../packages/core/src/kit.js';
import { lineCard, drawLines } from './_text-lines.js';

// Each line's row and length.
const LINES = [[6.5, 5.6], [10.5, 4], [14.5, 6.4], [18.5, 4.8]];

export default defineIcon({
  name: 'text-split-4',
  zh: '拆成四行',
  category: 'text',
  tags: ['split', 'four lines', 'phrases', 'chunks', 'line break', 'subtitles', '短语', '意群'],
  // Four short lines of text on a card; on hover they nudge to the right and back, one after another.
  svg: lineCard,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { drawLines(p.o, E, LINES); }
});
