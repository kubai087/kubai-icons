// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Lists the numbers of the bodies (b) and the marks (f) of icons, for recipes.mjs:
//   node looks/accent/list.mjs name,name
import { ICONS } from '../../icons.mjs';
import { choose } from './choose.mjs';
import { look } from './kit.mjs';
import { RECIPES } from './recipes.mjs';

for (const n of (process.argv[2] ?? '').split(',').filter(Boolean)) {
  if (!ICONS[n]) throw new Error(`No icon named ${n}.`);
  const recipe = RECIPES[n] ?? choose(ICONS[n], {}, n);
  console.log(`${n} ${JSON.stringify(recipe)}`);
  for (const e of look({ ...ICONS[n], recipe }).log) console.log(`  ${e.id} ${e.from} ${e.id[0] === 'b' ? '→' : 'on'} ${e.to ?? 'nothing'}${e.name ? ` (${e.name})` : ''}`);
}
