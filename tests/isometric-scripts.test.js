// Runs the scripts of the isometric skill on icons kept in a file of their own, as someone who draws new ones does.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LOOKS } from '../styles/isometric/looks/index.mjs';

const dir = path.resolve(__dirname, '../styles/isometric');
let tmp, file;
beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-isometric-'));
  file = path.join(tmp, 'set-mine.mjs');
  const from = (name) => JSON.stringify(path.relative(fs.realpathSync(tmp), path.join(fs.realpathSync(dir), name)).split(path.sep).join('/')).replaceAll('"', "'");
  fs.writeFileSync(file, `import { top, slab, sit, brick, swing } from ${from('parts.mjs')};
import { rrect } from ${from('geometry.mjs')};
import { turning } from ${from('hover.mjs')};
const box = (s) => { const t = slab(s, 70, 70, 20); sit(s, t, [[0, 0, [44, 44]], () => brick(s, [0, 0, 9], [44, 44, 30], 5, 'main')]); };
const arm = swing([0, 0, 39], (s) => s.form(top(0, 0, 42), rrect(-4, -4, 24, 8, 3), 3, 'black'), 'z', -90);
export const ICONS = {
  'test-still': { label: 'Still', draw: box },
  'test-turning': { label: 'Turning', redraw: { arm }, hover: turning('arm', 1200), draw(s) { box(s); s.part('arm', () => arm(s)); } }
};
`);
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (script, ...args) => { const r = spawnSync(process.execPath, [path.join(dir, script), ...args], { encoding: 'utf8', env: { ...process.env, CHROME: path.join(tmp, 'no-browser') } }); return { ...r, all: r.stdout + r.stderr }; };

describe('the isometric scripts with icons from another file', () => {
  it('exports them with their motion inside, and still where there is none', () => {
    const out = path.join(tmp, 'hover'), r = run('export.mjs', '--icons', file, '--style', 'all', '--hover', '--out', out);
    expect(r.status, r.all).toBe(0);
    expect(r.stdout).toContain('Without a hover motion, exported still: test-still.');
    const ids = Object.keys(LOOKS).flatMap((style) => {
      const [still, moving] = ['test-still', 'test-turning'].map((name) => fs.readFileSync(path.join(out, style, `${name}.svg`), 'utf8'));
      expect(still, style).not.toContain('<style>');
      expect(moving, style).toMatch(/^<svg id="test-turning-\w+"[^>]*><style>[\s\S]*@keyframes/);
      expect(still + moving, style).not.toMatch(/NaN|undefined|Infinity/);
      return [...moving.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    });
    expect(new Set(ids).size).toBe(ids.length);
  }, 60000);

  it('shows them on the preview page', () => {
    const out = path.join(tmp, 'preview'), r = run('preview.mjs', '--icons', file, '--style', 'all', '--out', out);
    expect(r.status, r.all).toBe(0);
    const page = fs.readFileSync(path.join(out, 'hover.html'), 'utf8');
    expect(page).toContain('data-icon="test-turning"');
    expect(page).not.toContain('data-icon="lock"');
    expect(() => new Function(page.match(/<script>([\s\S]*)<\/script>/)[1])).not.toThrow();
  }, 60000);

  it('takes them for the self-check, and says what is wrong with a file', () => {
    expect(run('check.mjs', '--icons', file).status).toBe(3);
    const empty = path.join(tmp, 'empty.mjs'); fs.writeFileSync(empty, 'export const MINE = {};\n');
    expect(run('check.mjs', '--icons', empty).stderr).toContain('has no export named ICONS');
    expect(run('export.mjs', '--hover', '--moving').stderr).toContain('exclude each other');
  }, 60000);
});

describe('the details of the sticker style', () => {
  it('are numbered, and say which of them are left out', () => {
    const all = LOOKS.sticker.details('container');
    expect(all.map((d) => d.i)).toEqual(all.map((_, i) => i));
    expect(new Set(all.map((d) => d.kept))).toEqual(new Set([true, false]));
    for (const d of all) expect(d.at.every((v) => v > -16 && v < 144), `${d.i} at ${d.at}`).toBe(true);
  });
});
