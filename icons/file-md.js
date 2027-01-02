import { defineIcon, f, WHITES, at, clamp01, bump, scaleAt } from '../packages/core/src/kit.js';
import { taggedPage, liftTag, TAG_FIT } from './_file-tags.js';

// The number sign that starts a heading.
const HASH = 'M10.5 3.5V8.7M13.9 3.5V8.7M9.2 4.5H15.2M9.2 7.7H15.2';

export default defineIcon({
  name: 'file-md',
  zh: 'Markdown 文档',
  category: 'files',
  tags: ['md', 'markdown', 'mdx', 'readme', 'notes', 'file', '文档'],
  fit: TAG_FIT,
  // A page with the number sign of a heading and an MD tag; on hover the sign pops as it steps in from the margin and the tag lifts.
  svg: (u) => taggedPage(u, 'MD', `<g data-n="h"><path d="${HASH}" fill="none" stroke-width="1.2" stroke-linecap="round" ${WHITES}/></g>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.h, { transform: `translate(${f(1.8 * o)} 0) ${scaleAt(1 + 0.14 * bump(o), 12.2, 6.1)}` });
    liftTag(o, E);
  }
});
