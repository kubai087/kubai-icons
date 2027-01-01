// Draws an icon's tree (node.js) with react-native-svg.
import { createElement } from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Mask, Path, Rect, Stop, Text } from 'react-native-svg';
import { paint } from './paint.js';
import { Node, parse as read } from './node.js';
import { matrix, pathLength, shapePath } from './path.js';
import { light, relief, shadow } from './relief.js';

const COMPONENTS = { g: G, path: Path, defs: Defs, mask: Mask, clipPath: ClipPath, rect: Rect, circle: Circle, ellipse: Ellipse, text: Text, linearGradient: LinearGradient, stop: Stop };
const NAMES = {
  d: 'd', id: 'id', x: 'x', y: 'y', width: 'width', height: 'height', cx: 'cx', cy: 'cy', r: 'r', rx: 'rx', ry: 'ry', opacity: 'opacity',
  maskUnits: 'maskUnits', mask: 'mask', 'clip-path': 'clipPath', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule',
  x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', offset: 'offset', gradientUnits: 'gradientUnits',
  'text-anchor': 'textAnchor', 'font-size': 'fontSize', 'font-weight': 'fontWeight',
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'stroke-miterlimit': 'strokeMiterlimit'
};
const NUMBERS = new Set(['x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'opacity', 'stroke-width', 'stroke-miterlimit', 'font-size']);
// Set on a group and drawn by the paths in it.
const PASSED_DOWN = ['stroke-dasharray', 'stroke-opacity', 'visibility'];

/** A node that draws itself. */
class Drawn extends Node {
  drawn = null;

  // Only what changed, and the groups round it, is made anew: React passes over an element it
  // has seen before, so a frame of the motion touches just the parts that move.
  changed(name) {
    if (PASSED_DOWN.includes(name) || name === 'style') this.forget();
    let n = this;
    for (; n.parentNode; n = n.parentNode) n.drawn = null;
    n.drawn = null;
    n.onChange?.();
  }
  forget() {
    this.drawn = null;
    for (const c of this.children) c.forget();
  }

  /** This node as a react-native-svg element, in the colours of `vars`. */
  draw(vars, above) {
    if (this.drawn) return this.drawn;
    const { attrs, tagName, key } = this, props = { key };
    // The layered icons' two filters are drawn as paths below and above the element they are on.
    if (tagName === 'filter') return null;
    const passed = { ...above };
    for (const name of PASSED_DOWN) if (name in attrs) passed[name] = attrs[name];
    for (const name in NAMES) if (name in attrs) props[NAMES[name]] = NUMBERS.has(name) ? Number(attrs[name]) : attrs[name];
    if (attrs.transform) props.transform = matrix(attrs.transform);
    const style = Object.fromEntries((attrs.style || '').split(';').filter(Boolean).map((s) => [s.slice(0, s.indexOf(':')).trim(), s.slice(s.indexOf(':') + 1).trim()]));
    // A part of a hidden group can be shown on its own, so only what is drawn itself is left out.
    if (style.visibility) passed.visibility = style.visibility;
    if (tagName === 'path' && passed.visibility === 'hidden') return null;
    if (tagName === 'stop') {
      const { color, opacity } = paint(style['stop-color'] ?? attrs['stop-color'], vars);
      Object.assign(props, { stopColor: color, stopOpacity: opacity });
    }
    for (const name of ['fill', 'stroke']) {
      const value = style[name] ?? attrs[name];
      if (value === undefined) continue;
      const { color, opacity } = paint(value, vars);
      props[name] = color;
      const more = Number((name === 'stroke' ? passed['stroke-opacity'] : attrs['fill-opacity']) ?? 1);
      if (opacity * more !== 1) props[`${name}Opacity`] = opacity * more;
    }
    if (passed['stroke-dasharray']) {
      const [on, off = on] = passed['stroke-dasharray'].split(' ').map(Number), d = shapePath(tagName, attrs);
      // The draw effect counts a stroke as 1 long and writes "share 2"; other strokes say with
      // pathLength how long they count. react-native-svg knows neither, so the real length is used.
      const effect = off === 2 && on <= 1, counts = effect ? 1 : Number(attrs.pathLength ?? 0);
      const unit = effect && on === 1 ? 0 : counts ? pathLength(d) / counts : 1;
      if (d && unit) {
        props.strokeDasharray = [on * unit, off * unit];
        if (attrs['stroke-dashoffset']) props.strokeDashoffset = Number(attrs['stroke-dashoffset']) * unit;
      }
    }
    const children = this.text ? [this.text] : this.children.map((c) => c.draw(vars, passed));
    const kind = relief(this);
    if (!kind) this.drawn = createElement(COMPONENTS[tagName], props, ...children);
    else if (tagName === 'g') this.drawn = createElement(G, props, ...this.relief(kind, vars, children));
    else this.drawn = createElement(G, { key }, ...this.relief(kind, vars, [createElement(COMPONENTS[tagName], { ...props, key: 0 }, ...children)]));
    return this.drawn;
  }
  relief(kind, vars, children) {
    if (kind === 'sh') return [...shadow(this, vars).map((p, i) => createElement(Path, { key: `s${i}`, ...p })), ...children];
    let root = this;
    while (root.parentNode) root = root.parentNode;
    // Ids for the clips and masks made here; the filter's own id already differs from icon to icon.
    const name = `${/#([^)]+)/.exec(this.attrs.filter)[1]}-${this.at}`, defs = [], groups = new Map();
    light(this, root, vars).forEach(({ path, clip, mask, transform, opacity }, i) => {
      const id = `${name}-${i}`;
      if (mask) {
        defs.push(createElement(Mask, { key: id, id, maskUnits: 'userSpaceOnUse', x: -40, y: -40, width: 111, height: 109 }, ...mask.map((p, j) => createElement(Path, { key: j, ...p }))));
        groups.set(i, { props: { transform, ...(opacity === 1 ? {} : { opacity }) }, paths: [createElement(Path, { key: 0, ...path, mask: `url(#${id})` })] });
        return;
      }
      // The paths of one shape share their group.
      let group = groups.get(clip?.d ?? transform);
      if (!group) {
        group = { props: { transform }, paths: [] };
        if (typeof clip === 'string') group.props.clipPath = clip;
        else if (clip) {
          defs.push(createElement(ClipPath, { key: id, id }, createElement(Path, { d: clip.d, clipRule: clip.rule })));
          Object.assign(group.props, { clipPath: `url(#${id})`, clipRule: clip.rule });
        }
        groups.set(clip?.d ?? transform, group);
      }
      group.paths.push(createElement(Path, { key: group.paths.length, ...path }));
    });
    return [...children, ...(defs.length ? [createElement(Defs, { key: 'defs' }, ...defs)] : []), ...[...groups.values()].map(({ props, paths }, i) => createElement(G, { key: `l${i}`, ...props }, ...paths))];
  }
}

/** Reads an icon's markup as a tree that can be drawn. */
export const parse = (markup) => read(markup, Drawn);

/** Everything in the tree, for the children of an <Svg>. Hand in the same `vars` object while the colours are the same. */
export function drawTree(root, vars) {
  if (root.vars !== vars) { root.forget(); root.vars = vars; }
  return root.children.map((c) => c.draw(vars, {}));
}
