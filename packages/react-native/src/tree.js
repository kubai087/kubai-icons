// An icon's markup as a small tree that stands in for the page's <svg>. The motion code of
// kubai-icons writes to it as it writes to the DOM, and the component draws it with
// react-native-svg. It has only the parts of the DOM that code uses.
import { createElement } from 'react';
import { Circle, ClipPath, Defs, G, Mask, Path, Rect } from 'react-native-svg';
import { paint } from './paint.js';
import { matrix, pathBox, pathLength } from './path.js';

const COMPONENTS = { g: G, path: Path, defs: Defs, mask: Mask, clipPath: ClipPath, rect: Rect, circle: Circle };
const NAMES = {
  d: 'd', id: 'id', x: 'x', y: 'y', width: 'width', height: 'height', cx: 'cx', cy: 'cy', r: 'r', opacity: 'opacity',
  maskUnits: 'maskUnits', mask: 'mask', 'clip-path': 'clipPath', 'fill-rule': 'fillRule',
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin'
};
const NUMBERS = new Set(['x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'opacity', 'stroke-width']);
// Set on a group and drawn by the paths in it.
const PASSED_DOWN = ['stroke-dasharray', 'stroke-opacity'];

const matcher = (selector) => {
  const [, name, value] = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(selector) || [];
  if (!name) return (n) => n.tagName === selector;
  return (n) => (value === undefined ? n.hasAttribute(name) : n.getAttribute(name) === value);
};

class Node {
  constructor(tagName, attrs = {}) {
    this.tagName = tagName;
    this.attrs = attrs;
    this.children = [];
    this.parentNode = null;
    this.drawn = null;
  }
  get firstChild() { return this.children[0] ?? null; }
  get ownerDocument() { return { createElementNS: (_, name) => new Node(name) }; }
  getAttribute(name) { return this.attrs[name] ?? null; }
  hasAttribute(name) { return name in this.attrs; }
  setAttribute(name, value) {
    const v = String(value);
    if (this.attrs[name] === v) return;
    this.attrs[name] = v;
    this.changed(name);
  }
  removeAttribute(name) {
    if (!(name in this.attrs)) return;
    delete this.attrs[name];
    this.changed(name);
  }
  insertBefore(child, before) {
    child.parentNode = this;
    const at = before ? this.children.indexOf(before) : -1;
    this.children.splice(at < 0 ? this.children.length : at, 0, child);
    this.changed();
  }
  appendChild(child) { this.insertBefore(child, null); }
  querySelectorAll(selector, match = matcher(selector), out = []) {
    for (const c of this.children) {
      if (match(c)) out.push(c);
      c.querySelectorAll(selector, match, out);
    }
    return out;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  closest(selector) {
    const match = matcher(selector);
    let n = this;
    while (n && !match(n)) n = n.parentNode;
    return n;
  }
  getBBox() {
    const box = this.box();
    return box ? { x: box[0], y: box[1], width: box[2] - box[0], height: box[3] - box[1] } : { x: 0, y: 0, width: 0, height: 0 };
  }
  // The box round what is in this node, before its own transform.
  box() {
    if (this.tagName === 'path') return pathBox(this.attrs.d || '');
    let out = null;
    for (const c of this.children) {
      let b = c.box();
      if (!b) continue;
      if (c.attrs.transform) {
        const m = matrix(c.attrs.transform), at = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
        const xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
        b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      }
      out = out ? [Math.min(out[0], b[0]), Math.min(out[1], b[1]), Math.max(out[2], b[2]), Math.max(out[3], b[3])] : b;
    }
    return out;
  }

  // Only what changed, and the groups round it, is made anew: React passes over an element it
  // has seen before, so a frame of the motion touches just the parts that move.
  changed(name) {
    if (PASSED_DOWN.includes(name)) this.forget();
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
  draw(vars, key, above) {
    if (this.drawn) return this.drawn;
    const { attrs, tagName } = this, props = { key };
    const passed = { ...above };
    for (const name of PASSED_DOWN) if (name in attrs) passed[name] = attrs[name];
    for (const name in NAMES) if (name in attrs) props[NAMES[name]] = NUMBERS.has(name) ? Number(attrs[name]) : attrs[name];
    if (attrs.transform) props.transform = matrix(attrs.transform);
    const style = Object.fromEntries((attrs.style || '').split(';').filter(Boolean).map((s) => [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 1)]));
    for (const name of ['fill', 'stroke']) {
      const value = style[name] ?? attrs[name];
      if (value === undefined) continue;
      const { color, opacity } = paint(value, vars);
      props[name] = color;
      const more = name === 'stroke' ? Number(passed['stroke-opacity'] ?? 1) : 1;
      if (opacity * more !== 1) props[`${name}Opacity`] = opacity * more;
    }
    if (tagName === 'path' && passed['stroke-dasharray']) {
      // The markup measures a stroke as 1 long (pathLength), which react-native-svg does not know.
      const [on, off] = passed['stroke-dasharray'].split(' ').map(Number);
      const length = on < 1 ? pathLength(attrs.d) : 0;
      if (length) props.strokeDasharray = [on * length, off * length];
    }
    this.drawn = createElement(COMPONENTS[tagName], props, ...this.children.map((c, i) => c.draw(vars, i, passed)));
    return this.drawn;
  }
}

const ATTRIBUTE = /([\w-]+)="([^"]*)"/g;
/** Reads an icon's markup. The markup is our own: tags and attributes, no text. */
export function parse(markup) {
  const root = new Node('svg');
  let at = root;
  for (const [, close, name, attrs, single] of markup.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[\w-]+="[^"]*")*)\s*(\/?)>/g)) {
    if (close) { at = at.parentNode; continue; }
    const n = new Node(name, Object.fromEntries([...attrs.matchAll(ATTRIBUTE)].map((m) => [m[1], m[2]])));
    n.parentNode = at;
    at.children.push(n);
    if (!single) at = n;
  }
  return root;
}

/** Everything in the tree, for the children of an <Svg>. Hand in the same `vars` object while the colours are the same. */
export function drawTree(root, vars) {
  if (root.vars !== vars) { root.forget(); root.vars = vars; }
  return root.children.map((c, i) => c.draw(vars, i, {}));
}
