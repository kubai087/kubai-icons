import { defineIcon, f, WHITE, circ, at, clamp01, bump, scaleAt } from '../packages/core/src/kit.js';
import { taggedPage, liftTag, TAG_FIT } from './_file-tags.js';

// The seal, and the middle of it.
const X = 12, Y = 6.1;

export default defineIcon({
  name: 'file-ofd',
  zh: 'OFD 版式文档',
  category: 'files',
  tags: ['ofd', 'fixed layout', 'e-invoice', 'seal', 'document', 'file', '版式文档', '电子发票'],
  fit: TAG_FIT,
  // A page with a round seal and an OFD tag; on hover the seal lifts and stamps the page a little further on and the tag lifts.
  svg: (u) => taggedPage(u, 'OFD', `<g data-n="s"><path d="${circ(X, Y, 2.8)}" ${WHITE}/><path d="${circ(X, Y, 1.25)}" fill="${u.pure('#2F6FE0')}"/></g>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.s, { transform: `translate(${f(2.2 * o)} 0) ${scaleAt(1 + 0.25 * bump(o), X, Y)}` });
    liftTag(o, E);
  }
});
