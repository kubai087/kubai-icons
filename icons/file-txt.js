import { defineIcon, f, WHITES, at, clamp01 } from '../packages/core/src/kit.js';
import { taggedPage, liftTag, TAG_FIT } from './_file-tags.js';

export default defineIcon({
  name: 'file-txt',
  zh: 'TXT 文本',
  category: 'files',
  tags: ['txt', 'plain text', 'log', 'readme', 'notes', 'file', '纯文本'],
  fit: TAG_FIT,
  // A page with a text cursor and a TXT tag; on hover a line is typed as the cursor moves along and the tag lifts.
  svg: (u) => taggedPage(u, 'TXT', `<path data-n="l" class="ln" ${WHITES}/><path data-n="c" class="ln" ${WHITES}/>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), x = 10 + 6.2 * o, w = Math.max(0, x - 3 - 9.6);
    at(E.c, { d: `M${f(x)} 3.9V7.9` });
    at(E.l, { d: `M9.6 5.9H${f(9.6 + w)}`, opacity: w > 0 ? 1 : 0 });
    liftTag(o, E);
  }
});
