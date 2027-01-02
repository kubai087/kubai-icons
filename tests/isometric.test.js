// Checks what the site's isometric page is built from: the words and names of the icons the library
// has no icon for, and that every style can draw every icon.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICONS } from '../styles/isometric/icons.mjs';
import { saturate, toLch } from '../styles/isometric/looks/color.mjs';
import { MOTIONS } from '../styles/isometric/motions.mjs';
import { crossed, misplaced } from '../styles/isometric/order.mjs';
import { LOOKS, embed, render } from '../styles/isometric/looks/index.mjs';

const read = (file) => JSON.parse(fs.readFileSync(path.resolve('site/src', file), 'utf8'));
const words = read('lib/isometric-words.json');
const languages = fs.readdirSync(path.resolve('site/src/i18n'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

describe('isometric icons', () => {
  it('give search words only to icons that exist', () => {
    expect(Object.keys(words).filter((name) => !ICONS[name])).toEqual([]);
    for (const [name, { category, tags, zh }] of Object.entries(words)) expect(category && tags.length && zh.length, name).toBeTruthy();
  });
  it.each(languages)('have a name for each of them in %s', (language) => {
    const names = read(`i18n/${language}/isometric.json`);
    expect(Object.keys(names).sort()).toEqual(Object.keys(words).sort());
    expect(Object.values(names).every((name) => name.trim())).toBe(true);
  });
  it('draw what is in front last, at rest and all through their motion', () => {
    expect(Object.keys(ICONS).filter((name) => misplaced(ICONS[name]).length)).toEqual([]);
    expect(Object.keys(ICONS).filter((name) => crossed(ICONS[name], MOTIONS[name]).length)).toEqual([]);
  });
  it.each(Object.keys(LOOKS))('are all drawn in the %s style', (style) => {
    const broken = Object.keys(ICONS).filter((name) => {
      const svg = render(style, name, { id: 'x', size: 96 });
      return !svg.startsWith('<svg') || !svg.endsWith('</svg>') || /NaN|undefined|Infinity/.test(svg);
    });
    expect(broken).toEqual([]);
  });
  it.each(Object.keys(LOOKS))('carry their motion in one piece of SVG in the %s style', (style) => {
    const broken = Object.keys(ICONS).filter((name) => {
      const svg = embed(style, name, { id: 'x', size: 96 }), ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), known = new Set(ids);
      const lost = [...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].some((m) => !known.has(m[1] ?? m[2]));
      // Inside SVG on a page, a "<" in the style would start an element.
      return lost || known.size !== ids.length || /NaN|undefined|Infinity/.test(svg) || !/^<svg id="x"[^>]*><style>[^<]*(?:transition|@keyframes)[^<]*<\/style>/.test(svg);
    });
    expect(broken).toEqual([]);
  }, 60000);

  it('makes colors stronger step by step, keeps their hue, and leaves greys alone', () => {
    const turn = (a, b) => Math.abs(((a - b) * 180 / Math.PI + 540) % 360 - 180), distance = (a, b) => Math.hypot(a[0] - b[0], a[1] * Math.cos(a[2]) - b[1] * Math.cos(b[2]), a[1] * Math.sin(a[2]) - b[1] * Math.sin(b[2]));
    for (const hex of ['#FDBA8C', '#5393FF', '#F9A8D4', '#22C55E']) {
      const steps = [1, 1.1, 1.25, 1.5].map((by) => toLch(saturate(hex, by))), far = steps.map((c) => distance(c, steps[0]));
      for (let i = 1; i < far.length; i++) expect(far[i], `${hex} ${i}`).toBeGreaterThan(far[i - 1] + .004);
      expect(Math.max(...steps.map((c) => turn(c[2], steps[0][2])))).toBeLessThan(2);
    }
    for (const hex of ['#FFFFFF', '#F4F5F7', '#484A51']) expect(distance(toLch(saturate(hex, 1.5)), toLch(hex))).toBeLessThan(.004);
  });
});
