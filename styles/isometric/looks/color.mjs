// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Colours by lightness, chroma and hue (OKLCH), to carry one main colour over to every material.
const linear = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gamma = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
export function toLch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [l, m, s] = [[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]].map((k) => Math.cbrt(k[0] * r + k[1] * g + k[2] * b));
  const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, e = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(a, e), Math.atan2(e, a)];
}
const toRgb = ([L, c, h]) => {
  const a = c * Math.cos(h), e = c * Math.sin(h), [l, m, s] = [L + .3963377774 * a + .2158037573 * e, L - .1055613458 * a - .0638541728 * e, L - .0894841775 * a - 1.291485548 * e].map((v) => v ** 3);
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
};
/** The colour with the chroma asked for, or the most a screen can show at this lightness and hue. */
export function toHex([L, c, h]) {
  const fits = (k) => shown([L, k, h]); let k = c;
  if (!fits(c)) { let a = 0, b = c; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; fits(m) ? a = m : b = m; } k = a; }
  return '#' + toRgb([L, k, h]).map((v) => Math.round(Math.max(0, Math.min(1, gamma(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const held = (hex, low, high) => { const [L, c, h] = toLch(hex); return [Math.max(low, Math.min(high, L)), c, h]; };
// How far a hue moves, in degrees, where a colour gets paler and where it gets deeper, so that neither turns grey or brown.
const DRIFT = [[20, -6, 8], [47, 16, -12], [90, 6, -25], [145, -12, 10], [165, -10, 12], [205, -6, 14], [262, -12, 4], [290, -14, 4], [350, -4, 8], [380, -6, 8]];
/** The hue for a shade. by: 1 for the palest, -1 for the deepest. */
export function drift(h, by) {
  let d = (h * 180 / Math.PI + 360) % 360; if (d < 20) d += 360; const i = Math.max(1, DRIFT.findIndex((e) => e[0] >= d)), [a, b] = [DRIFT[i - 1], DRIFT[i]], t = (d - a[0]) / (b[0] - a[0]), k = by > 0 ? 1 : 2;
  return h + (a[k] + (b[k] - a[k]) * t) * Math.abs(by) * Math.PI / 180;
}
const INK = '#484A51';
/** The sticker look in a colour: its outline, and the five stops of its gradient from the far corner to white. */
export function sweep(hex = INK) {
  const [L, c, h] = held(hex, .5, .72);
  if (c < .04) { const [l, k, a] = toLch(hex === INK ? INK : toHex(held(hex, .41, .5))); return { ink: toHex([l, k, a]), stops: [.06, .24, .52, .83, 1].map((t) => toHex([l + (1 - l) * t, k * (1 - t), a])) }; }
  const up = (k, share, by) => toHex([L + (1 - L) * k, c * share, drift(h, by)]);
  return { ink: toHex([L * .82, c, drift(h, -1)]), stops: [toHex([L * .96, c, drift(h, -.4)]), toHex([L, c, h]), up(.42, .74, .5), up(.78, .32, 1), '#FFFFFF'] };
}
/** The pale tones of an accent, in the form the line material takes. */
export const accent = (hex) => { const [, c, h] = toLch(hex), at = (L, k) => toHex([L, Math.min(c, k), h]); return { tones: [at(.99, .012), at(.97, .032), at(.97, .032), at(.94, .06)], mark: at(.81, .1), block: at(.89, .085), lit: at(.86, .14) }; };
/** How red a colour is, from 0 to 1. */
export const redness = (hex) => { const [, c, h] = toLch(hex), d = ((h * 180 / Math.PI + 540 - 27) % 360) - 180; return Math.max(0, 1 - Math.abs(d) / 24) * Math.min(1, c / .15); };
const levels = new Map(), cusps = new Map();
const shown = (lch) => toRgb(lch).every((x) => x > -.0005 && x < 1.0005);
/** The most colour a lightness and a hue can have on a screen. */
const most = (L, h) => { let lo = 0, hi = .4; for (let i = 0; i < 14; i++) { const c = (lo + hi) / 2; if (shown([L, c, h])) lo = c; else hi = c; } return lo; };
/** The lightness at which a hue has the most colour. */
const cusp = (h) => { const key = Math.round(h * 100); if (!cusps.has(key)) { let best = [0, 0]; for (let L = .4; L < .98; L += .02) { const c = most(L, h); if (c > best[1]) best = [L, c]; } cusps.set(key, best[0]); } return cusps.get(key); };
/** A colour `up` stronger, 0 to .5. Most colours already have about all a screen can show at their lightness, so each also moves to where its hue has more: a pale one gives up some of its white, and a deep one gets a little lighter, not so much that it glares. */
const stronger = ([L, c, h], up) => {
  const share = Math.max(0, Math.min(1, (c - .02) / .05)), off = L - cusp(h), at = L - 2 * up * share * (off > 0 ? Math.min(.11, .8 * off) : Math.max(-.03, .3 * off));
  return [at, Math.max(c, Math.min(c * (1 + up * share), .97 * most(at, h))), h];
};
/** Artwork with its colours stronger or weaker. by: 1 as drawn, 0 without any colour, 1.5 the strongest. Greys that only lean to a colour stay as they are, so that they stay clean. */
export function saturate(art, by = 1) {
  if (by === 1) return art;
  if (!levels.has(by)) levels.set(by, new Map()); const map = levels.get(by);
  return art.replace(/#[\dA-F]{6}(?![\dA-F\w-])/gi, (hex) => {
    const key = hex.toUpperCase();
    if (!map.has(key)) { const [L, c, h] = toLch(key); map.set(key, toHex(by < 1 ? [L, c * by, h] : stronger([L, c, h], by - 1))); }
    return map.get(key);
  });
}
/** A function that moves the shades of one blue over to another main colour and leaves every other colour. */
export function mover(from, span) {
  const F = toLch(from), deg = (h) => ((h * 180 / Math.PI) + 360) % 360, maps = new Map();
  return (art, color) => {
    if (!maps.has(color)) maps.set(color, new Map()); const map = maps.get(color), T = held(color, .42, .74);
    // A red turns pink where it gets pale or leans to blue, so its light shades stay nearer to it, and all keep its hue.
    const red = redness(color), deep = 1 + 1.3 * red;
    return art.replace(/#[\dA-F]{6}(?=")/gi, (hex) => {
      const key = hex.toUpperCase();
      if (!map.has(key)) { const [L, c, h] = toLch(key), own = c > .012 && deg(h) > span[0] && deg(h) < span[1]; map.set(key, own ? toHex([L < F[0] ? L * (T[0] / F[0]) : T[0] + ((L - F[0]) / (1 - F[0])) ** deep * (1 - T[0]), c * T[1] / F[1] * (L > F[0] ? 1 + .5 * (deep - 1) : 1), T[2] + (h - F[2]) * (1 - red)]) : key); }
      return map.get(key);
    });
  };
}
