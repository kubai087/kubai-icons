import { defineIcon, f, OL, DEEP, DEEPS, circ, at, clamp01 } from '../packages/core/src/kit.js';

const C = [15.5, 16];
const SHACKLE = 'M11.1 12V6.8A4.4 4.4 0 0 1 19.9 6.8V12';

export default defineIcon({
  name: 'combination-lock',
  zh: '密码锁',
  category: 'security',
  tags: ['combination padlock', 'dial lock', 'padlock', 'code', 'pin', 'locker', '转盘锁', '挂锁'],
  variants: ['check', 'x'],
  // A round padlock with a combination dial; on hover the shackle lifts free and swings open,
  // as lock's. The dial stays still.
  svg: (u) => {
    const body = circ(...C, 7.8), dial = circ(...C, 4.8);
    return `<g data-n="sk" filter="${u.sh}">
        <path d="${SHACKLE}" fill="none" stroke-width="3.2" stroke-linecap="round" data-t="stroke:#81B0FF"/>
        <path d="${SHACKLE}" fill="none" stroke-width="1" stroke-linecap="round" stroke="#fff" stroke-opacity=".45"/></g>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${body}" fill="${u.loS}"/></g></g><path d="${body}" ${OL}/>
      <g filter="${u.hi}"><path d="${dial}" fill="${u.upS}"/></g><path d="${dial}" ${OL}/>
      <clipPath id="${u.id('d')}"><path d="${dial}"/></clipPath>
      <g><path d="M${C[0]} ${C[1]}V${C[1] - 6}" clip-path="url(#${u.id('d')})" fill="none" stroke-width="1.6" ${DEEPS}/>
        <path d="${circ(...C, 1.6)}" ${DEEP}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const k = clamp01(p.o);
    at(E.sk, { transform: `translate(0 ${f(-2.4 * k)}) rotate(${f(20 * k)} 19.9 12)` });
  }
});
