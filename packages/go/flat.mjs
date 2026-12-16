// Line and duotone use the web markup, with a slot on each moving group.
// The effect definitions stay as data, so interrupted motion starts at the
// current pose and no animation frames need to be shipped.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { arcPoints } from './masks.mjs';

// Match getBBox for badge pivots, including cubic extrema. Sample arcs finely
// enough for the thousandth-unit precision used by the web renderer.
function centre(d) {
  const tokens = d.match(/[A-Za-z]|-?[\d.]+/g);
  const xs = [],
    ys = [];
  let x = 0,
    y = 0,
    i = 0;
  const next = () => +tokens[i++];
  function cubic(a, b, c, end, values) {
    const A = -a + 3 * b - 3 * c + end,
      B = 2 * (a - 2 * b + c),
      C = b - a;
    const det = Math.sqrt(B * B - 4 * A * C);
    for (const t of A ? [(-B + det) / (2 * A), (-B - det) / (2 * A)] : [-C / B]) {
      if (t > 0 && t < 1) values.push(((A * t + 1.5 * B) * t + 3 * C) * t + a);
    }
  }
  while (i < tokens.length) {
    const cmd = tokens[i++];
    switch (cmd) {
      case 'C': {
        const a = next(),
          b = next(),
          c = next(),
          e = next();
        cubic(x, a, c, (x = next()), xs);
        cubic(y, b, e, (y = next()), ys);
        break;
      }
      case 'A': {
        const args = Array.from({ length: 7 }, next);
        for (const [px, py] of arcPoints(x, y, ...args, 1024)) {
          xs.push(px);
          ys.push(py);
        }
        [x, y] = args.slice(-2);
        break;
      }
      case 'M':
      case 'L':
        x = next();
        y = next();
        break;
      case 'H':
        x = next();
        break;
      case 'V':
        y = next();
        break;
      case 'Z':
        continue;
      default:
        throw Error('Unsupported badge path command ' + cmd);
    }
    xs.push(x);
    ys.push(y);
  }
  return [xs, ys].map((a) => +((Math.min(...a) + Math.max(...a)) / 2).toFixed(3));
}

// NSGo ignores SVG masks. Paint their black cutouts in the caller's
// solid background immediately after the masked group, retaining moving
// layer tags. This keeps filled symbols and stroke gaps legible.
function paintCuts(tree) {
  const cuts = new Map();
  function collect(el) {
    if (typeof el === 'string') return;
    if (el.tag === 'mask') {
      const [cover, ...parts] = el.children;
      if (cover?.tag !== 'rect' || cover.getAttribute('fill') !== '#fff') throw Error('Unexpected mask');
      cuts.set('url(#' + el.getAttribute('id') + ')', parts);
    }
    el.children.forEach(collect);
  }
  collect(tree);
  function expand(el) {
    if (typeof el === 'string') return [el];
    if (el.tag === 'mask') return [];
    el.children = el.children.flatMap(expand);
    const mask = el.getAttribute?.('mask');
    if (!mask) return [el];
    el.removeAttribute('mask');
    const parts = cuts.get(mask);
    function paint(node) {
      if (typeof node === 'string') return;
      for (const key of ['fill', 'stroke']) {
        const ink = node.getAttribute(key);
        if (ink === '#fff') node.setAttribute(key, '@ink');
        else if (ink === '#000') node.setAttribute(key, '@paper');
        else if (ink && ink !== 'none' && ink !== '@paper' && ink !== '@ink') throw Error('Unexpected mask ink ' + ink);
      }
      node.children.forEach(paint);
    }
    parts.forEach(paint);
    return [el, ...parts];
  }
  expand(tree);
}

export function flatFiles(
  { dir, module, clipMasks },
  { upstream, lineMarkup, duoMarkup, parse, serialize, goName, goBlob, header, shared }
) {
  const files = new Map();

  let registry =
    header +
    '\npackage flat_test\n\nimport (\n' +
    ['duotone', 'internal/flat', 'line'].map((pkg) => '\t"' + module + '/' + pkg + '"').join('\n') +
    '\n)\n';
  files.set(
    path.join(dir, 'internal/flat/reference_gen_test.go'),
    header + '\n' + fs.readFileSync(path.join(shared, '../reference_test.go.in'), 'utf8').replaceAll('MODULE', module)
  );
  for (const f of fs.readdirSync(shared).filter((f) => f.endsWith('.go'))) {
    files.set(path.join(dir, 'internal/flat', f), header + '\n' + fs.readFileSync(path.join(shared, f), 'utf8'));
  }
  for (const style of ['line', 'duotone']) {
    const line = style === 'line',
      root = path.join(upstream, 'icons-' + style);
    const chunks = [],
      names = new Map();
    const head = header + '\npackage ' + style + '\n\n';
    for (const file of fs
      .readdirSync(root)
      .filter((f) => f.endsWith('.json'))
      .sort()) {
      const def = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
      const name = goName(def.name);
      if (names.has(name)) throw Error('Duplicate Go name ' + name);
      names.set(name, def.name);
      const variants = (line ? ['outline', 'fill'] : ['duotone']).map((variant) => {
        const markup = line
          ? lineMarkup(def, { variant, colors: { dark: '@ink' } })
          : duoMarkup(def)
              .replace(/(fill|stroke)="#000" style="\1:var\(--kd-b,[^"]+"/g, '$1="@light"')
              .replaceAll('var(--ki-b, currentColor)', '@ink')
              .replaceAll('currentColor', '@ink');
        const tree = parse(markup);
        const fx = [].concat(def.fx || []).map((p) => (variant === 'fill' ? { ...p, ...p.fill } : { ...p }));
        for (const p of fx) {
          delete p.fill;
          if (p.oBadge) {
            const tag = 'data-l="' + [p.on].flat(2)[0] + '"';
            const shape = markup.split(tag).at(-1).split('</g>')[0];
            p.o = centre(shape.match(/ d="([^"]+)"/)[1]);
          }
        }
        const ghost = [...markup.matchAll(/<g data-l="([^"]+)" opacity="0"/g)].map((m) => m[1]);
        if (clipMasks) paintCuts(tree);
        // Carry the nearest bending layer down to each path. Scale the
        // path coordinates rather than scaling the stroke with the group.
        const bend = new Set(
          fx
            .filter((p) => p.gx != null || p.gy != null || ['turn', 'leaf'].includes(p.t))
            .flatMap((p) => [p.on || 'all'].flat(2))
        );
        function mark(el, key) {
          if (typeof el === 'string') return;
          const layer = el.getAttribute('data-l');
          if (bend.has(layer)) key = layer;
          if (key && el.tag === 'path') el.setAttribute('d', '@[' + key + ']' + el.getAttribute('d'));
          for (const child of el.children) mark(child, key);
        }
        if (bend.size) for (const el of tree.children) mark(el);
        const svg = tree.children
          .map(serialize)
          .join('')
          .replaceAll('__K__', 'ki-' + def.name)
          .replace(/<g data-l="([^"]+)"([^>]*)>/g, (tag, key, attrs) => {
            if (!line && !def.moves?.[key]) return tag;
            return (
              '<g data-l="' +
              key +
              '"' +
              attrs.replace(/ (?:transform|opacity|stroke-dasharray|stroke-opacity)="[^"]*"/g, '') +
              '@{' +
              key +
              '}>'
            );
          });
        return line ? { svg, fx, ghost } : { svg, moves: def.moves, ms: def.ms };
      });
      const blob = zlib.deflateRawSync(Buffer.from(JSON.stringify(variants)), { level: 9 });
      chunks.push(`// ${name} returns the ${def.name} icon.
func ${name}() *Icon {
	return flat.Load(&icon${name}, "${def.name}", ${goBlob(blob)})
}

var icon${name} Icon
`);
    }
    files.set(
      path.join(dir, style, 'icons_gen.go'),
      head +
        'import "' +
        module +
        '/internal/flat"\n\n// Count is the number of icons in this style.\nconst Count = ' +
        names.size +
        '\n\n' +
        chunks.join('\n')
    );
    registry +=
      '\nvar ' +
      style +
      'Icons = []func() *flat.Icon{\n' +
      [...names.keys()].map((n) => '\t' + style + '.' + n + ',').join('\n') +
      '\n}\n';
    files.set(
      path.join(dir, style, 'catalog_gen_test.go'),
      head + 'var catalog = []func() *Icon{\n' + [...names.keys()].map((n) => '\t' + n + ',').join('\n') + '\n}\n'
    );
  }
  files.set(path.join(dir, 'internal/flat/catalog_gen_test.go'), registry);
  return files;
}
