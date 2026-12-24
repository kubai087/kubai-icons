import { defineIcon, f, rr, rp, WHITES } from '../packages/core/src/kit.js';
import { rig, pose } from './_tools-dev.js';

const BODY = rp(
  [[3, 6.2], [28, 6.2], [28, 9.8], [6, 9.8], [6, 20], [4.2, 20], [3, 12.8]],
  [1.5, 1.2, 1.2, 0.8, 0.4, 1.3, 1]
);
const SLIDER = rp(
  [[18.2, 4.9], [24, 4.9], [24, 11.1], [21.2, 11.1], [21.2, 12.8], [20, 20], [18.2, 20]],
  [1.4, 1.4, 1.4, 0.8, 1, 1.3, 0.4]
);
const WINDOW = rr(19.7, 6.8, 2.8, 2.4, 1.2);
const TICKS = [9, 12.1, 15.2].map((x) => `M${x} 5.8V8.6`).join('');

export default defineIcon({
  name: 'vernier-caliper',
  zh: '游标卡尺',
  category: 'tools',
  tags: ['caliper', 'vernier', 'measure', 'precision', 'gauge', 'length', 'scale', '游标', '卡尺', '测量', '精密'],
  by: 'xiaokunshi5-lang',
  // A vernier caliper with a fixed left jaw and three ruler ticks; on hover the sliding
  // vernier block and movable jaw close left across the scale while keeping a clear gap.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${BODY}" fill="${u.loS}"/></g></g>`
    + `<path d="${BODY}" class="ol" data-t="stroke:#5393FF"/>`
    + `<clipPath id="${u.id('r')}"><path d="${BODY}"/></clipPath>`
    + `<path d="${TICKS}" clip-path="url(#${u.id('r')})" fill="none" stroke-width="1.6" stroke-linecap="butt" ${WHITES}/>`
    + rig(u, 's', [
      { d: SLIDER, fill: u.upS },
      `<path d="${WINDOW}" fill="#fff"/>`
    ]),
  target: (h) => ({ x: h ? -6 : 0 }),
  draw(p, E) { pose(E, 's', 2, `translate(${f(p.x)} 0)`); }
});
