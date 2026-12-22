// @vitest-environment jsdom
// The site draws line icons in other shapes with the skill's engine. The packages must be able to
// show and animate what it draws, and the shape as designed must be exactly the packages' own.
import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createIcon, toSvg } from 'kubai-icons';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createKubaiIcon } from 'kubai-icons-react';
import { lineMarkup, lineStill } from '../packages/core/src/line.js';
import { drawShaped } from '../site/src/lib/line-engine.js';
import { isRound, LINE_SHAPES, ROUND } from '../site/src/lib/line.ts';
import { shapedSnippets } from '../site/src/lib/line-snippets.ts';
import { PRESETS } from '../styles/line/styles.mjs';

const dir = path.resolve(__dirname, '../icons-line');
const names = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const def = (name) => JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
const VARIANTS = ['outline', 'line-duo', 'fill', 'solid-tint'];
const SHARP = LINE_SHAPES.find((x) => x.value === 'sharp').shape;
const made = (m) => m.replace(/ data-made="[^"]*"/, '');

describe('line icon shapes', () => {
  it('names the shapes the engine was checked at', () => {
    expect(Object.fromEntries(LINE_SHAPES.map((x) => [x.value, x.shape]))).toEqual(PRESETS);
    expect(isRound(ROUND)).toBe(true);
  });

  it('draws the shape as designed exactly as the packages do, at any stroke', () => {
    const differ = [];
    // every icon once, going through the variants and strokes
    names.forEach((name, i) => {
      const variant = VARIANTS[i % 4], s = [0.5, 1.75, 2, 2.25, 3][i % 5], d = def(name);
      if (made(drawShaped({ name, variant, s, shape: ROUND })) !== lineMarkup(d, { s, variant })) differ.push(`${name} ${variant} ${s}`);
    });
    expect(differ).toEqual([]);
  }, 120000);

  it('draws the still file as the packages do', () => {
    for (const name of ['lock', 'folder-plus', 'mail', 'video-off']) for (const variant of VARIANTS) {
      const still = drawShaped({ name, variant, s: 2, shape: ROUND, still: { color: '#5A76F2', size: 32 } });
      const own = lineStill(def(name), { s: 2, variant, color: '#5A76F2', size: 32 });
      // what is drawn; the packages' file also keeps the masks of parts only shown on hover
      const paths = (svg) => [...svg.replace(/<defs>.*<\/defs>/, '').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
      expect(paths(still), `${name} ${variant}`).toEqual(paths(own));
      expect(still).not.toMatch(/data-l|pathLength|__K__|currentColor/);
    }
  });

  it('draws every icon at the ends of the stroke range without failing', () => {
    const bad = [];
    names.forEach((name, i) => {
      const variant = VARIANTS[i % 4], s = i % 2 ? 3 : 0.25;
      for (const shape of [SHARP, { corner: 0.43, smooth: 0.2, space: 0.7, cap: i % 3 ? 'round' : 'flat' }]) {
        try { if (/NaN|undefined|Infinity/.test(drawShaped({ name, variant, s, shape }))) bad.push(`${name} ${variant} ${s}`); } catch (e) { bad.push(`${name} ${variant} ${s}: ${e.message}`); }
      }
    });
    expect(bad).toEqual([]);
  }, 120000);

  it('is shown and animated by the packages as a finished icon', () => {
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', (fn) => frames.push(fn));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    try {
      const markup = drawShaped({ name: 'lock', variant: 'fill', s: 2, shape: SHARP });
      const icon = { name: 'lock', viewBox: '0 0 24 24', style: 'line', tap: false, line: { w: {}, fx: def('lock').fx }, markup };
      // the drawing is final: options for redrawing leave it alone
      expect(toSvg(icon, { id: 'x', strokeWidth: 1, variant: 'outline' })).toContain(markup.replaceAll('__K__', 'x'));
      const svg = createIcon(icon);
      expect(svg.getAttribute('data-variant')).toBe('fill');
      svg.kubai.hover(true);
      frames.shift()(performance.now() + 120);
      expect(svg.innerHTML).toMatch(/transform="translate/);
      expect(svg.innerHTML).not.toContain('NaN');
      expect(renderToString(createElement(createKubaiIcon('Lock', icon), { size: 32 }))).toContain('kubai-line');
    } finally { vi.unstubAllGlobals(); }
  });

  it('writes code that holds the drawing', () => {
    const markup = drawShaped({ name: 'lock', variant: 'outline', s: 2, shape: SHARP }), still = '<svg></svg>';
    const code = shapedSnippets({ name: 'lock', component: 'Lock', markup, still, fx: def('lock').fx, color: '#64748B' });
    for (const k of ['react', 'vue', 'svelte', 'solid', 'js']) expect(code[k], k).toContain(JSON.stringify(markup));
    expect(code.html).toBe(still);
  });
});
