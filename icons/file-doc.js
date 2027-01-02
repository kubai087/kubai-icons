import { defineIcon, f, WHITES, at, clamp01 } from '../packages/core/src/kit.js';
import { taggedPage, liftTag, TAG_FIT } from './_file-tags.js';

export default defineIcon({
  name: 'file-doc',
  zh: 'DOC 文档',
  category: 'files',
  tags: ['doc', 'docx', 'word', 'wps', 'document', 'file', '文档'],
  fit: TAG_FIT,
  // A page with a short title over a line of text and a DOC tag; on hover the title writes out to full width and the tag lifts with a pop.
  svg: (u) => taggedPage(u, 'DOC', `<path data-n="l1" class="ln" ${WHITES}/><path d="M9.6 7.8H16" class="ln" ${WHITES}/>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.l1, { d: `M9.6 4.8H${f(12.2 + 3.8 * o)}` });
    liftTag(o, E);
  }
});
