#!/usr/bin/env node
// The search words of every icon: icons/keywords.json (what its picture shows, and what the icon
// looks like, is, means and does), icons/keywords.zh.json (the same in Chinese) and
// icons/scenes.json (what people set out to do when they need it). docs/keywords.md says how to
// choose them.
//
//   node tools/keywords.mjs                      checks every icon's words and their translations
//   node tools/keywords.mjs <name> [word ...]    what one icon has, what it lacks, the scenes
//                                                that may suit it and the icons nearest to it;
//                                                the words describe an icon with no entry yet
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadIcons, root, releases, styleReleases } from './registry.mjs';

/** The groups of words each icon has in English and in Chinese. */
export const GROUPS = ['looks', 'shape', 'object', 'meaning', 'action'];
export const FACETS = [...GROUPS, 'zh'];
const HAN = /\p{Script=Han}/u;
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

export const loadKeywords = () => read('icons/keywords.json');
export const loadChinese = () => read('icons/keywords.zh.json');
export const loadScenes = () => read('icons/scenes.json');

/** name → { scene, lead }: the phrases of the scenes an icon is in, and of those it is the first choice for. */
export function scenesByIcon(scenes) {
  const out = new Map();
  for (const { en, zh, icons } of Object.values(scenes)) icons.forEach((name, i) => {
    const entry = out.get(name) ?? out.set(name, {}).get(name);
    (entry[i ? 'scene' : 'lead'] ??= []).push(...en, ...zh);
  });
  return out;
}

/** Every icon of every style: name → { base, released }. An icon that is its own base in one style counts as a base. */
export function everyIcon(layered) {
  const all = new Map();
  const add = (name, base, released) => {
    const had = all.get(name);
    all.set(name, { base: had && !had.base ? undefined : base, released: released || had?.released || false });
  };
  const listed = (from) => new Set(Object.values(from).flat());
  const shipped = listed(releases);
  for (const ic of layered) add(ic.name, ic.base, shipped.has(ic.base ?? ic.name));
  for (const style of ['line', 'duotone']) {
    const since = listed(styleReleases[style]), dir = `icons-${style}`;
    const names = new Set(fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)));
    for (const name of names) {
      // (a two-tone file does not name its base: it is the one the other styles give, or the name without its mark)
      const stem = name.slice(0, name.lastIndexOf('-'));
      const base = style === 'line' ? read(`${dir}/${name}.json`).base : all.has(name) ? all.get(name).base : names.has(stem) ? stem : undefined;
      add(name, base, since.has(name));
    }
  }
  return all;
}

/** What is wrong with the search words, as a list of messages. */
export function checkKeywords(layered, { keywords = loadKeywords(), chinese = loadChinese(), scenes = loadScenes() } = {}) {
  const out = [], all = everyIcon(layered), names = new Map(), phrases = new Map(), looks = new Map();
  for (const [name, words] of Object.entries(keywords)) {
    const bad = (msg) => out.push(`icons/keywords.json: "${name}" ${msg}`);
    if (!all.has(name)) bad('is not an icon');
    for (const facet of FACETS) if (!Array.isArray(words[facet]) || !words[facet].length || words[facet].some((w) => typeof w !== 'string' || !w.trim())) bad(`needs a non-empty "${facet}" list`);
    const label = words.zh?.[0]?.toLowerCase();
    if (label && names.has(label)) bad(`has the same first "zh" word as "${names.get(label)}"`);
    names.set(label, name);
  }
  for (const [name, words] of Object.entries(chinese)) {
    const bad = (msg) => out.push(`icons/keywords.zh.json: "${name}" ${msg}`);
    if (!keywords[name]) bad('has no entry in icons/keywords.json');
    for (const group of GROUPS) {
      const list = words[group];
      if (!Array.isArray(list) || !list.length) { bad(`needs a non-empty "${group}" list`); continue; }
      // (a name usually written in Latin letters stays so: USB, Wi-Fi, GitHub)
      const foreign = list.filter((w) => !HAN.test(w) && !/^[A-Z0-9]/.test(w));
      if (foreign.length) bad(`"${group}" has words that are not Chinese: ${foreign.join(', ')}`);
      if (new Set(list).size !== list.length) bad(`"${group}" has a word twice`);
    }
    const seen = [...(words.looks ?? [])].sort().join('|');
    if (looks.has(seen)) bad(`looks the same as "${looks.get(seen)}"; say what sets them apart`);
    looks.set(seen, name);
  }
  const placed = new Set();
  for (const [id, { en, zh, icons }] of Object.entries(scenes)) {
    const bad = (msg) => out.push(`icons/scenes.json: "${id}" ${msg}`);
    if (!en?.length || en.some((p) => HAN.test(p) || p !== p.toLowerCase())) bad('needs "en" phrases in lower case');
    if (!zh?.length || zh.some((p) => !HAN.test(p))) bad('needs "zh" phrases');
    if (!icons?.length) bad('needs "icons"');
    if (new Set(icons).size !== icons?.length) bad('lists an icon twice');
    for (const name of icons ?? []) { placed.add(name); if (!all.has(name)) bad(`lists "${name}", which is not an icon`); }
    for (const p of [...(en ?? []), ...(zh ?? [])]) {
      if (phrases.has(p)) bad(`repeats "${p}" from "${phrases.get(p)}"`);
      phrases.set(p, id);
    }
  }
  for (const [name, { base, released }] of all) {
    if (base) continue;
    if (!keywords[name]) out.push(`${name}: needs an entry in icons/keywords.json`);
    if (!chinese[name]) out.push(`${name}: needs an entry in icons/keywords.zh.json`);
    if (!released && !placed.has(name)) out.push(`${name}: a new icon needs at least one scene in icons/scenes.json`);
  }
  return out;
}

/** Every English phrase of the icons and scenes: phrase → the icons and scenes that have it. */
export function phrasesOf({ keywords = loadKeywords(), scenes = loadScenes() } = {}) {
  const out = new Map();
  const add = (list, where) => list.forEach((p) => (out.get(p) ?? out.set(p, new Set()).get(p)).add(where));
  for (const [name, words] of Object.entries(keywords)) for (const group of GROUPS) add(words[group], name);
  // (an icon has the phrases of its scenes too, so those can be translated for it alone)
  for (const [id, { en, icons }] of Object.entries(scenes)) for (const where of [`scene ${id}`, ...icons]) add(en, where);
  return out;
}

/** What is wrong with a language's site/src/i18n/<lang>/keywords.json, as a list of messages. */
export function checkTranslation(language, words, phrases = phrasesOf()) {
  const out = [], bad = (msg) => out.push(`site/src/i18n/${language}/keywords.json: ${msg}`);
  for (const [phrase, where] of phrases) if (typeof words[phrase] !== 'string' || !words[phrase].trim()) bad(`"${phrase}" (${[...where][0]}) needs a translation`);
  for (const key of Object.keys(words)) {
    if (phrases.has(key)) continue;
    const at = key.indexOf('/');
    if (!phrases.get(key.slice(at + 1))?.has(key.slice(0, at))) bad(`"${key}" is not in use`);
  }
  return out;
}
export const TRANSLATED = fs.readdirSync(path.join(root, 'site/src/i18n'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
export const loadTranslation = (language) => read(`site/src/i18n/${language}/keywords.json`);

const split = (list) => list.flatMap((w) => w.toLowerCase().split(/[\s-]+/)).filter((w) => w.length > 1);

/** The scenes and icons whose words are nearest to the given ones, best first. */
export function nearest(words, { keywords, scenes, skip }) {
  const asked = new Set(split(words));
  const shared = (list) => { const said = new Set(split(list)); return [...asked].filter((w) => said.has(w) || (HAN.test(w) && [...said].some((s) => s.includes(w) || w.includes(s)))); };
  const rank = (entries) => entries.map(([id, list]) => [id, shared(list)]).filter(([, hit]) => hit.length).sort((a, b) => b[1].length - a[1].length).slice(0, 8);
  return {
    scenes: rank(Object.entries(scenes).map(([id, s]) => [id, [...s.en, ...s.zh]])),
    icons: rank(Object.entries(keywords).filter(([name]) => name !== skip).map(([name, k]) => [name, [name, ...k.object, ...k.meaning, ...k.action, ...k.zh]])),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { icons } = await loadIcons();
  const [name, ...words] = process.argv.slice(2), keywords = loadKeywords(), chinese = loadChinese(), scenes = loadScenes();
  if (!name) {
    const phrases = phrasesOf({ keywords, scenes });
    const problems = [...checkKeywords(icons, { keywords, chinese, scenes }), ...TRANSLATED.flatMap((l) => checkTranslation(l, loadTranslation(l), phrases))];
    if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
    console.log(`${Object.keys(keywords).length} icons have search words; ${Object.keys(scenes).length} scenes.`);
  } else {
    const own = keywords[name], ownZh = chinese[name], lines = [`${name}${own ? '' : ' (no entry yet)'}`];
    for (const facet of FACETS) lines.push(`  ${facet.padEnd(8)}${own?.[facet]?.join(', ') || '-- missing'}`);
    for (const group of GROUPS) lines.push(`  ${`${group} zh`.padEnd(11)}${ownZh?.[group]?.join('，') || '-- missing'}`);
    const has = Object.entries(scenes).filter(([, s]) => s.icons.includes(name));
    lines.push(`  ${'scene'.padEnd(8)}${has.map(([id, s]) => (s.icons[0] === name ? `${id} (first)` : id)).join(', ') || '-- missing'}`);
    const near = nearest([...name.split('-'), ...words, ...(own ? [...own.object, ...own.meaning, ...own.action, ...own.zh] : [])], { keywords, scenes, skip: name });
    lines.push('', 'Scenes that may suit it:', ...near.scenes.filter(([id]) => !has.some(([h]) => h === id)).map(([id, hit]) => `  ${id} (${hit.join(', ')})`));
    lines.push('', 'Nearest icons. If one already says the same thing, draw something else or add the words there:', ...near.icons.map(([id, hit]) => `  ${id} (${hit.join(', ')})`));
    console.log(lines.join('\n'));
  }
}
