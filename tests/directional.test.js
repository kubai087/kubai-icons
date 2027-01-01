// The icons mirrored in right-to-left pages (icons/directional.json) and the stylesheet that
// mirrors them.
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { checkDirectional, loadDirectional, mirrored, rtlCss } from '../tools/directional.mjs';
import { loadIcons } from '../tools/registry.mjs';

let icons;
beforeAll(async () => { ({ icons } = await loadIcons()); });

describe('directional icons', () => {
  it('are decided for every icon whose name says a direction', () => expect(checkDirectional(icons)).toEqual([]));

  it('asks about one that neither list has, and about a repeated one', () => {
    const { mirror, keep } = loadDirectional();
    const without = mirror.map((g) => ({ ...g, icons: g.icons.filter((n) => n !== 'reply') }));
    expect(checkDirectional(icons, { mirror: without, keep }).join()).toContain('reply: decide whether it is mirrored');
    expect(checkDirectional(icons, { mirror, keep: [...keep, { why: 'again', icons: ['reply'] }] }).join()).toContain('"reply" is listed twice');
  });

  it('leave out badges that cannot be mirrored', () => {
    const names = mirrored(icons);
    expect(names).toEqual(expect.arrayContaining(['send', 'send-x', 'panel-left-toggle']));
    for (const n of ['send-check', 'send-clock', 'play', 'fast-forward', 'list-check', 'play-toggle']) expect(names).not.toContain(n);
  });

  it('are mirrored by the stylesheet every web package ships', () => {
    const css = rtlCss(mirrored(icons));
    for (const pkg of ['core', 'react', 'vue', 'svelte', 'solid']) expect(fs.readFileSync(`packages/${pkg}/dist/rtl.css`, 'utf8')).toBe(css);
    expect(css).toMatch(/\.kubai-icon-arrow-left[,)].*:dir\(rtl\)\{transform:scaleX\(-1\)\}/s);
  });
});
