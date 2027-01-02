// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Turns the classes the sticker look draws with into plain attributes, for a size, a colour and the weight of its lines, so that the SVG stands alone
// and opens anywhere.
import { sweep } from '../color.mjs';

const LINE = 2.25, EDGE = 1.3, SOFT = .5, n = (v) => +v.toFixed(3);
/** The weight of the lines on an icon shown at a size, against 128: heavier when small, finer when large. The outline changes less than the fine lines. */
const weights = (size) => { const r = 128 / Math.max(24, Math.min(512, size)); return { out: r ** .25, thin: r ** .6 }; };
const number = (style, name, or) => { const m = new RegExp(`${name}:\\s*([\\d.]+)`).exec(style ?? ''); return m ? +m[1] : or; };

export function flat(art, { size = 128, color, inner = 1, outer = 1 } = {}) {
  const { ink, stops } = sweep(color), by = weights(size), out = by.out * outer, thin = by.thin * inner, own = / class="px"/.test(art); let k = 1, rim = 0, depth = 0, at = 0;
  return art.replace(/<(\/?)([a-zA-Z]+)((?:\s[^<>]*?)?)(\/?)>/g, (all, end, tag, attrs, shut) => {
    if (end) { if (rim && --depth < rim) rim = 0; return all; }
    const c = / class="([^"]*)"/.exec(attrs)?.[1].split(' ') ?? [], style = / style="([^"]*)"/.exec(attrs)?.[1]; let rest = attrs.replace(/ (?:class|style)="[^"]*"/g, '');
    if (tag === 'svg') { k = number(style, '--k', 1); depth = 0; return `<svg${rest} stroke-linejoin="round" overflow="visible">`; }
    if (tag === 'stop') return /--pz-\d/.test(style ?? '') ? `<stop${rest} stop-color="${stops[+/--pz-(\d)/.exec(style)[1]]}"/>` : all;
    const set = {}, has = (v) => c.includes(v), fill = /--f:\s*([^;"]+)/.exec(style ?? '')?.[1];
    if (own) {
      if (has('pz-o') || has('pz-s')) { set.fill = set.stroke = ink; set['stroke-width'] = n(has('pz-o') ? LINE * out * 2 : number(style, '--w', 0) * 2 + .4); }
      if (has('pz-b')) set['stroke-width'] = .4;
      if (has('pz-l')) Object.assign(set, { fill: 'none', stroke: '#fff', 'stroke-width': n(EDGE * thin), 'stroke-linecap': 'round' });
    } else {
      if (has('i')) set.fill = ink; if (has('n')) set.fill = '#fff'; if (has('h')) set.opacity = .35;
      if (has('b')) { set.fill = set.stroke = fill; set['stroke-width'] = .4; }
      if (has('r')) Object.assign(set, { stroke: ink, 'stroke-width': n(1.8 * thin / k), 'paint-order': 'stroke' });
      if (has('q')) set.opacity = .85; if (has('g')) set.opacity = .45;
      if (has('l')) { set.fill = 'none'; if (has('i')) set.stroke = ink; if (has('n')) set.stroke = '#fff'; }
      if (has('pz-s')) { set.fill = set.stroke = ink; set['stroke-width'] = n(2.4 * thin / k); }
      if (has('pz-l')) Object.assign(set, { fill: 'none', stroke: '#fff', 'stroke-width': n(EDGE * thin / k), 'stroke-linecap': 'round' });
      if (rim && tag !== 'g') { set.fill = has('o') ? 'none' : ink; set.stroke = ink; set['stroke-width'] = n((has('o') ? number(style, '--w', 0) : 0) + LINE * out * 2 / k); }
    }
    if (has('pz-w')) set.opacity = SOFT;
    if (!shut) { depth++; if (has('pz-o') && !own) rim = depth; }
    for (const v of (style ?? '').split(';')) { const [name, ...value] = v.split(':'); if (name.trim() && !name.trim().startsWith('--')) set[name.trim()] = value.join(':').trim(); }
    const taken = Object.keys(set).filter((a) => set[a] !== undefined); for (const a of taken) rest = rest.replace(new RegExp(` ${a}="[^"]*"`), '');
    return `<${tag}${rest}${taken.map((a) => ` ${a}="${set[a]}"`).join('')}${shut}>`;
  }).replaceAll('var(--pz-ink)', ink);
}
