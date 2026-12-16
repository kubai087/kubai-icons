import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { goName } from '../site/src/lib/icons';

// The site shows Go code for each layered icon, so its names must be the generated functions.
const entries = [...fs.readFileSync(path.resolve('packages/mygo/all/all_gen.go'), 'utf8').matchAll(/^\t\{"([^"]+)", .*kubai\.(\w+)\},$/gm)];

describe('Go names', () => {
  it('lists the icons', () => expect(entries.length).toBeGreaterThan(3000));
  it('match the generated functions', () => {
    expect(entries.filter(([, name, fn]) => goName(name) !== fn).map(([, name, fn]) => `${name}: ${goName(name)} ≠ ${fn}`)).toEqual([]);
  });
});
