// The isometric icons on the site: one module per style, which draws the icons in the browser, a
// worker that runs them for the grid, pictures of every style as it is drawn by default, and the list of the icons, which the page reads when it is built.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import sharp from 'sharp';
import { LOOKS } from '../styles/isometric/looks/index.mjs';
import { ICONS } from '../styles/isometric/icons.mjs';
import { MOTIONS } from '../styles/isometric/motions.mjs';

const NOTICE = '/*! Kubai Isometric Icons. Copyright (c) 2026 Kubai087. Not open source: https://github.com/kubai087/kubai-icons/blob/master/licenses/LICENSE-ISOMETRIC and https://github.com/kubai087/kubai-icons/blob/master/LICENSE */';

/**
 * The sheets: every icon of a style in its own colour, drawn ahead, COLS to a row, each CELL pixels wide. The first two hold the FIRST
 * icons, for the first screen, of which a phone needs one alone, and the others MORE each. site/src/lib/isometric.ts reads them by the same numbers.
 */
export const FIRST = [16, 24], MORE = 48, COLS = 8, CELL = 192;
/** The icon that shows the styles side by side. */
const SAMPLE = 'cube';

/**
 * The worker that draws the grid, so that the page stays free. `now`: what is on show, which replaces what was
 * asked before; `later`: what may be asked next. Each item is [key, style, name, options]; the answer is [key, address of the picture].
 * An SVG with soft shadows is slow to show over and over, so it becomes a bitmap. Only the page can paint one: it gets [key, address, true],
 * sends back { key, painted }, and the bitmap is packed here. Without one, the picture is the SVG.
 */
const WORKER = (styles) => `const looks = { ${styles.map((s) => `${s}: () => import('style:${s}')`).join(', ')} };
let now = [], later = [], busy = false;
// The icons on their way, by key, and what hands each its bitmap. A few at a time, so that the page paints one while the next is drawn.
const AT_ONCE = 4, going = new Map();
const { port1, port2 } = new MessageChannel(), next = () => port2.postMessage(0);
const draw = async ([key, style, name, o]) => {
  try {
    const svg = URL.createObjectURL(new Blob([(await looks[style]()).render(name, { ...o, id: 'i' })], { type: 'image/svg+xml' }));
    const bitmap = await new Promise((done) => { going.set(key, done); postMessage([key, svg, true]); });
    let url = svg;
    if (bitmap) {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      canvas.getContext('bitmaprenderer').transferFromImageBitmap(bitmap);
      url = URL.createObjectURL(await canvas.convertToBlob());
      URL.revokeObjectURL(svg);
    }
    postMessage([key, url]);
  } catch (e) { postMessage([key, null]); }
  going.delete(key);
  next();
};
port1.onmessage = () => {
  busy = false;
  while (going.size < AT_ONCE) {
    const item = now.shift() ?? later.shift();
    if (!item) return;
    if (going.has(item[0])) continue;
    going.set(item[0], null);
    draw(item);
    if (now.length || later.length) { busy = true; next(); }
    return;
  }
};
onmessage = ({ data }) => { if ('painted' in data) { going.get(data.key)?.(data.painted); return; } if (data.now) { now = data.now; later = []; } if (data.later) later = data.later; if (!busy) { busy = true; next(); } };
`;

/** The sheets are kept between builds, by what is drawn on them. */
async function sheet(cache, drawings) {
  const file = path.join(cache, `${createHash('sha256').update(JSON.stringify([COLS, CELL, 60, drawings])).digest('hex')}.avif`);
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const art = await sharp(await picture((i) => drawings[i], drawings.length)).avif({ quality: 60, effort: 5, chromaSubsampling: '4:4:4' }).toBuffer();
  fs.writeFileSync(file, art);
  return art;
}

/** Drawings side by side as one picture. */
async function picture(draw, count) {
  const tiles = await Promise.all(Array.from({ length: count }, async (_, i) => ({ left: (i % COLS) * CELL, top: Math.floor(i / COLS) * CELL, input: await sharp(Buffer.from(draw(i)), { density: 72 * CELL / 96 }).resize(CELL, CELL).png().toBuffer() })));
  return sharp({ create: { width: Math.min(count, COLS) * CELL, height: Math.ceil(count / COLS) * CELL, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(tiles).png().toBuffer();
}

/**
 * library: the site's icons by name, from every style. An icon of the same name lends its category and,
 * through its name, its search words; the others have theirs in site/src/lib/isometric-words.json.
 */
export async function writeIsometric({ root, library }) {
  const own = JSON.parse(fs.readFileSync(path.join(root, 'site/src/lib/isometric-words.json'), 'utf8'));
  const names = Object.keys(ICONS), stray = Object.keys(own).filter((n) => !ICONS[n]), bare = names.filter((n) => !own[n] && !library.has(n));
  if (stray.length) throw new Error(`isometric-words.json: no isometric icon named ${stray.join(', ')}`);
  if (bare.length) throw new Error(`isometric-words.json: no category and words for ${bare.join(', ')}`);

  const out = path.join(root, 'site/public/data/isometric'), looks = path.join(root, 'styles/isometric/looks');
  fs.rmSync(out, { recursive: true, force: true });
  // Each style is a module of its own. What they share, above all the shapes of the icons, goes to chunks.
  const entry = (style) => `import * as L from ${JSON.stringify(path.join(looks, style, 'index.mjs'))};\nimport { show as put } from ${JSON.stringify(path.join(looks, 'play.mjs'))};\nimport { embed as sew } from ${JSON.stringify(path.join(looks, 'embed.mjs'))};\nexport const render = L.render, show = (box, name, o) => put(box, L, name, o), embed = (name, o) => sew(L, name, o);\n`;
  const made = await build({
    entryPoints: [...Object.keys(LOOKS).map((style) => ({ in: `style:${style}`, out: style })), { in: 'style:draw', out: 'draw' }],
    plugins: [{ name: 'styles', setup(b) {
      b.onResolve({ filter: /^style:/ }, ({ path: p }) => ({ path: p.slice(6), namespace: 'style' }));
      b.onLoad({ filter: /.*/, namespace: 'style' }, ({ path: p }) => ({ contents: p === 'draw' ? WORKER(Object.keys(LOOKS)) : entry(p), resolveDir: looks }));
    } }],
    outdir: out, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', legalComments: 'none', logLevel: 'warning', metafile: true,
    entryNames: '[name]-[hash]', chunkNames: 'shared-[hash]', banner: { js: NOTICE },
  });
  const files = Object.entries(made.metafile.outputs).map(([file, o]) => ({ file: path.basename(file), from: o.entryPoint, needs: o.imports.filter((i) => i.kind === 'import-statement').map((i) => path.basename(i.path)) }));
  const needs = (file, seen = new Set()) => { for (const f of files.find((x) => x.file === file).needs) if (!seen.has(f)) { seen.add(f); needs(f, seen); } return seen; };
  const styles = Object.keys(LOOKS).map((id) => { const { file } = files.find((f) => f.from === `style:${id}`); return { id, color: LOOKS[id].color, lines: LOOKS[id].lines, file, needs: [...needs(file)] }; });
  const worker = files.find((f) => f.from === 'style:draw').file;
  const save = (name, art, type) => { const file = `${name}-${createHash('sha256').update(art).digest('hex').slice(0, 8)}.${type}`; fs.writeFileSync(path.join(out, file), art); return file; };
  const cache = path.join(root, 'node_modules/.cache/kubai-isometric');
  fs.mkdirSync(cache, { recursive: true });
  const ends = [...FIRST.map((_, n) => FIRST.slice(0, n + 1).reduce((a, b) => a + b))];
  while (ends.at(-1) < names.length) ends.push(Math.min(names.length, ends.at(-1) + MORE));
  // The soft style has pictures of its own for dark pages.
  await Promise.all([...styles.map((s) => [s, 'sheets', {}]), [styles.find((s) => s.id === 'soft'), 'night', { dark: true }]].map(async ([s, key, o]) => {
    s[key] = await Promise.all(ends.map(async (end, n) => {
      const art = await sheet(cache, names.slice(ends[n - 1] ?? 0, end).map((name) => LOOKS[s.id].render(name, { ...o, id: 'i', size: 96 })));
      return save(`sheet-${s.id}${key === 'night' ? '-dark' : ''}-${n + 1}`, art, 'avif');
    }));
  }));
  // One icon in every style, for the card of the skill.
  const sample = save('styles', await sharp(await picture((i) => LOOKS[styles[i].id].render(SAMPLE, { id: 'i', size: 96 }), styles.length)).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toBuffer(), 'webp');

  // The home page draws its own.
  const shown = JSON.parse(fs.readFileSync(path.join(root, 'site/src/lib/hero-wall.json'), 'utf8')).isometric.filter((n) => !ICONS[n]);
  if (shown.length) throw new Error(`hero-wall.json: no isometric icon named ${shown.join(', ')}`);

  const icons = names.map((name) => {
    const words = own[name], like = library.get(name), loop = MOTIONS[name]?.loop ? { loop: true } : {};
    return words ? { name, zh: ICONS[name].label, category: words.category, tags: words.tags, zhTags: words.zh, ...loop }
      : { name, zh: ICONS[name].label, category: like.category, ...(like.base ? { base: like.base, badge: like.badge } : {}), ...loop };
  });
  const list = path.join(root, 'site/src/generated/isometric.json');
  fs.mkdirSync(path.dirname(list), { recursive: true });
  fs.writeFileSync(list, JSON.stringify({ styles, worker, sample, icons }));
  // The names, for those who ask for an icon by its address (functions/api/isometric).
  fs.writeFileSync(path.join(root, 'site/public/data/isometric.json'), JSON.stringify({ license: 'Kubai Isometric Icons License', styles: Object.keys(LOOKS), icons: names.map((name) => ({ name, zh: ICONS[name].label, category: (own[name] ?? library.get(name)).category })) }));
  return { icons: icons.length, styles: styles.length, bytes: files.reduce((n, f) => n + fs.statSync(path.join(out, f.file)).size, 0) };
}
