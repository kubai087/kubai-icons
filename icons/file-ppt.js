import { defineIcon, f, ACC, CR, rr, at, clamp01 } from '../packages/core/src/kit.js';
import { taggedPage, liftTag, TAG_FIT } from './_file-tags.js';

export default defineIcon({
  name: 'file-ppt',
  zh: 'PPT 演示文稿',
  category: 'files',
  tags: ['ppt', 'pptx', 'powerpoint', 'dps', 'slides', 'presentation', 'deck', 'file', '演示文稿'],
  fit: TAG_FIT,
  // A page with a white slide and a PPT tag; on hover the title moves across the slide and the tag lifts.
  svg: (u) => taggedPage(u, 'PPT', `<path d="${rr(8.8, 3.3, 8.4, 5.6, CR)}" fill="#fff"/><path data-n="l" ${ACC}/>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.l, { d: `M${f(11.2 + 2 * o)} 6.1H${f(12.8 + 2 * o)}` });
    liftTag(o, E);
  }
});
