// An icon's markup as a small tree that stands in for the page's <svg>: the motion code of kubai-icons
// writes to it as it writes to the DOM. It has only the parts of the DOM that code uses.
import { matrix, pathBox } from './path.js';

/** One part of a selector: a tag, attributes, and attributes it must not have. */
const simple = (part) => {
  const tag = /^\w+/.exec(part)?.[0], tests = [...part.matchAll(/(:not\()?\[([\w-]+)(?:="([^"]*)")?\]\)?/g)];
  return (n) => (!tag || n.tagName === tag) && tests.every(([, not, name, value]) => (value === undefined ? n.hasAttribute(name) : n.getAttribute(name) === value) !== Boolean(not));
};
const matcher = (selector) => {
  // `mask [data-l="…"]`: the last part is the element's own, the others those of elements round it.
  const [own, ...round] = selector.match(/(?:[^\s"]|"[^"]*")+/g).map(simple).reverse();
  return (n) => {
    if (!own(n)) return false;
    let at = n.parentNode;
    for (const match of round) {
      while (at && !match(at)) at = at.parentNode;
      if (!at) return false;
      at = at.parentNode;
    }
    return true;
  };
};

/** The one style the motion sets, kept in the style attribute as on a page. */
class Style {
  constructor(node) { this.node = node; }
  get visibility() { return /(?:^|;)\s*visibility:\s*(\w+)/.exec(this.node.attrs.style ?? '')?.[1] ?? ''; }
  set visibility(value) {
    const rest = (this.node.attrs.style ?? '').split(';').map((v) => v.trim()).filter((v) => v && !v.startsWith('visibility:'));
    this.node.setAttribute('style', [...rest, ...(value ? [`visibility: ${value}`] : [])].map((v) => `${v};`).join(' '));
  }
}
let made = 0;

export class Node {
  constructor(tagName, attrs = {}) {
    this.tagName = tagName;
    this.attrs = attrs;
    this.children = [];
    this.parentNode = null;
    this.text = '';
    // (its place among the others can change)
    this.key = made++;
  }
  get id() { return this.attrs.id ?? ''; }
  get firstChild() { return this.children[0] ?? null; }
  get ownerDocument() { return { createElementNS: (_, name) => new this.constructor(name) }; }
  get ownerSVGElement() { let n = this; while (n.parentNode) n = n.parentNode; return n; }
  get style() { return new Style(this); }
  get dataset() { return { variant: this.attrs['data-variant'] }; }
  get innerHTML() { return this.children.map((c) => `<${c.tagName}${Object.entries(c.attrs).map(([k, v]) => ` ${k}="${v}"`).join('')}>${c.innerHTML}</${c.tagName}>`).join('') || this.text; }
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
    child.remove();
    child.parentNode = this;
    const at = before ? this.children.indexOf(before) : -1;
    this.children.splice(at < 0 ? this.children.length : at, 0, child);
    this.changed();
    return child;
  }
  appendChild(child) { return this.insertBefore(child, null); }
  append(child) { this.insertBefore(child, null); }
  remove() {
    const from = this.parentNode;
    if (!from) return;
    from.children.splice(from.children.indexOf(this), 1);
    this.parentNode = null;
    this.forget();
    from.changed();
  }
  contains(other) { let n = other; while (n && n !== this) n = n.parentNode; return Boolean(n); }
  cloneNode() { return new this.constructor(this.tagName, { ...this.attrs }); }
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

  /** Something here is new; a tree that is drawn draws it again. */
  changed() {}
  forget() {}
}

const ATTRIBUTE = /([\w-]+)="([^"]*)"/g;
/** Reads an icon's markup. The markup is our own: tags and attributes, and text only in <text>. */
export function parse(markup, Made = Node) {
  const root = new Made('svg');
  let at = root, count = 0;
  for (const [, close, name, attrs, single, text] of markup.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[\w-]+="[^"]*")*)\s*(\/?)>([^<]*)/g)) {
    if (close) { at = at.parentNode; continue; }
    const n = new Made(name, Object.fromEntries([...attrs.matchAll(ATTRIBUTE)].map((m) => [m[1], m[2]])));
    n.parentNode = at;
    n.at = count++;
    if (name === 'text') n.text = text;
    at.children.push(n);
    if (!single) at = n;
  }
  return root;
}
