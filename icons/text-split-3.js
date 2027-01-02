import { defineIcon } from '../packages/core/src/kit.js';
import { FULL, lineCard, drawLines } from './_text-lines.js';

// Each line's row and length.
const LINES = [[7.6, FULL], [12.5, 4.4], [17.4, 8.8]];

export default defineIcon({
  name: 'text-split-3',
  zh: '拆成三行',
  category: 'text',
  tags: ['split', 'three lines', 'pauses', 'line break', 'subtitles', '按停顿拆分', '断行'],
  // A long, a short and a medium line of text on a card; on hover they nudge to the right and back, one after another.
  svg: lineCard,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { drawLines(p.o, E, LINES); }
});
