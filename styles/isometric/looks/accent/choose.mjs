// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Fills in a recipe: which body takes the hatching, and, where a red mark is asked for, which one part is red.
import { look } from './kit.mjs';

// A sign that says yes, or adds something, is never red.
const CALM = /check|plus|verified|tick|upload|download|save|sync|backup/;
/** icon: from icons.mjs. plan: { scheme, set, red, hatch }, with what is settled already; red: true lets it find the part. Returns the recipe. */
export function choose(icon, plan = {}, name = '') {
  const r = { scheme: 'navy', set: {}, ...structuredClone(plan) }, s = look({ ...icon, recipe: { ...r, red: [] } }), whole = (s.box[2] - s.box[0]) * (s.box[3] - s.box[1]), part = (e) => e.area / whole;
  if (r.red === true) {
    const fit = s.log.filter((e) => { const k = part(e); return !r.set[e.id] && ((e.to !== 'acrylic' && e.to !== 'glass') || e.id[0] === 'f') && (e.id[0] === 'b' ? k > .002 && k < .04 : k > .0008 && k < .02) && !(CALM.test(name) && /arrow|tick|plus|mark/.test(e.name ?? '')); }).map((e) => {
      const k = part(e), best = e.id[0] === 'b' ? .03 : .01; let n = -Math.abs(Math.log(k / best)) * .5;
      if (e.name) n += .8; if (e.id[0] === 'b') n += .7; if (e.from === 'C') n += .9; if (e.from === 'main' || e.from === 'black') n += .3; if (e.from === '#14161D') n -= .5; if (e.from === 'white' && e.id[0] === 'f') n -= 1; if (e.from === 'hole') n -= .2;
      return { ...e, n };
    }).sort((a, b) => b.n - a.n);
    r.red = fit.length ? [fit[0].id] : [];
  }
  r.red ??= [];
  if (!r.hatch) { const lined = s.log.some((e) => e.id[0] === 'b' && e.lined && e.to !== 'glass' && e.to !== 'acrylic'), big = s.log.filter((e) => e.id[0] === 'b' && !['glass', 'acrylic', 'lite', 'red'].includes(e.to) && !r.red.includes(e.id) && part(e) > .06).sort((a, b) => b.area - a.area)[0]; if (!lined && big) r.hatch = [big.id]; }
  if (!r.red.length) delete r.red; if (!Object.keys(r.set).length) delete r.set;
  return r;
}
