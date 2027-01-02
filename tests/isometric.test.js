// Checks what the site's isometric page is built from: the words and names of the icons the library
// has no icon for, and that every style can draw every icon.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICONS } from '../styles/isometric/icons.mjs';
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
});
