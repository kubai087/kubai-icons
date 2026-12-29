// Colours. The icons' markup says its colours in CSS (currentColor, var() and color-mix()), which
// react-native-svg does not read, so they are worked out here from the component's props.
import { processColor } from 'react-native';

/** A colour React Native can read as { r, g, b, a }; null for one only the system knows, such as PlatformColor. */
export function channels(color) {
  const v = processColor(color);
  if (typeof v !== 'number') return null;
  return { r: (v >>> 16) & 255, g: (v >>> 8) & 255, b: v & 255, a: (v >>> 24) / 255 };
}
export const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// Splits at commas outside brackets.
function split(s) {
  const out = [''];
  let depth = 0;
  for (const c of s) {
    if (c === ',' && !depth) { out.push(''); continue; }
    if (c === '(') depth++;
    if (c === ')') depth--;
    out[out.length - 1] += c;
  }
  return out.map((v) => v.trim());
}

/**
 * Works out a paint from the markup. `vars` holds the CSS variables that are set, and currentColor.
 * Returns { color, opacity }: a system colour cannot be mixed, so its light tones are the colour
 * itself, let through by as much.
 */
export function paint(value, vars) {
  const v = value.trim();
  if (v === 'none') return { color: 'none', opacity: 1 };
  if (v === 'currentColor') return { color: vars.currentColor, opacity: 1 };
  if (v.startsWith('var(')) {
    const [name, ...rest] = split(v.slice(4, -1));
    return vars[name] == null ? paint(rest.join(','), vars) : { color: vars[name], opacity: 1 };
  }
  if (v.startsWith('color-mix(')) {
    const [, first, second] = split(v.slice(10, -1)), cut = first.lastIndexOf(' ');
    const share = parseFloat(first.slice(cut + 1)) / 100, top = paint(first.slice(0, cut), vars), under = paint(second, vars);
    const a = channels(top.color), b = channels(under.color);
    if (!a || !b) return { color: top.color, opacity: share };
    return { color: hex({ r: a.r * share + b.r * (1 - share), g: a.g * share + b.g * (1 - share), b: a.b * share + b.b * (1 - share) }), opacity: 1 };
  }
  return { color: v, opacity: 1 };
}
