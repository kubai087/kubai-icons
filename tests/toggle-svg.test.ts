import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as icons from 'kubai-icons/line';
import * as toggles from 'kubai-icons/line/toggles';
import type { KubaiLineVariant } from 'kubai-icons';
import { pascal, type LineToggle } from '../site/src/lib/icons';
import { stateSvg, stateVariant } from '../site/src/lib/toggle-svg';

const list: LineToggle[] = JSON.parse(fs.readFileSync('site/public/data/index.json', 'utf8')).toggles;
const from = (all: object, name: string) => (all as Record<string, any>)[name];

describe('the file of a state', () => {
  it.each(['outline', 'line-duo', 'fill', 'solid-tint'] as KubaiLineVariant[])('is drawn as the toggle draws it: %s', (variant) => {
    for (const t of list) {
      const markup: string = from(toggles, `${pascal(t.name)}Toggle`).render({ variant });
      for (const on of [false, true]) {
        const group = markup.slice(markup.indexOf(`data-state="${on ? 'on' : 'off'}"`));
        expect(stateVariant(t, on, variant), `${t.name} ${on}`).toBe(/data-variant="([^"]*)"/.exec(group)![1]);
        const svg = stateSvg(from(icons, pascal(on ? t.on : t.off)).line, t, on, { s: 2, variant, color: '#123456' });
        expect(svg).toMatch(/^<svg [^>]*>.+<\/svg>$/s);
        // (a state that is the same icon turned)
        expect(svg.includes(`<g transform="rotate(${t.turn} 12 12)">`), t.name).toBe(Boolean(on && t.turn));
      }
    }
  });
});
