import { defineIcon, f, rr, at, clamp01 } from '../packages/core/src/kit.js';
import { taggedPage, liftTag, TAG_FIT } from './_file-tags.js';

// Two rows of two cells, 1 apart, between the left and right edges of the table.
const X0 = 8.9, X1 = 17.5, ROWS = [3.1, 6.7], H = 2.4, GAP = 1;
const cells = (w) => ROWS.map((y) => rr(X0, y, f(w), H, 0.6) + rr(f(X0 + w + GAP), y, f(X1 - X0 - w - GAP), H, 0.6)).join('');

export default defineIcon({
  name: 'file-xls',
  zh: 'XLS 表格',
  category: 'files',
  tags: ['xls', 'xlsx', 'excel', 'et', 'spreadsheet', 'workbook', 'file', '表格'],
  fit: TAG_FIT,
  // A page with four white cells and an XLS tag; on hover the first column widens and the tag lifts.
  svg: (u) => taggedPage(u, 'XLS', '<path data-n="c" fill="#fff"/>'),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.c, { d: cells(3.8 + 1.4 * o) });
    liftTag(o, E);
  }
});
