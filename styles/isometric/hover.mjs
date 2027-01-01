// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The small movements of hover motion, and ready ones for an icon to name in `hover`.
export const C = Math.cos(Math.PI / 6);
export const n2 = (v) => +v.toFixed(3);
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v) => v * v * (3 - 2 * v);
/** There and back once: a quick rise and a softer return. */
export const bump = (t, from, span) => { const k = clamp((t - from) / span); return k < .4 ? smooth(k / .4) : 1 - smooth((k - .4) / .6); };
export const by = (x, y) => ({ transform: `translate(${n2(x)} ${n2(y)})` });
export const up = (z) => by(0, -z);
export const out = (d) => by(-C * d, d / 2);
export const along = (d) => by(C * d, d / 2);
/** A body that rises lets its shadow drift away from the light and thin out. */
export const drift = (h) => ({ ...by(1.6 * h, 1.4 * h), opacity: n2(1 - .25 * h) });

const each = (names, f) => Object.fromEntries(names.flatMap((n, i) => Object.entries(f(n, i))));
/** Parts rise while the pointer stays, one after another. */
export const lift = (...names) => ({ hold: names.map((_, i) => i * 80), draw: (h) => each(names, (n, i) => ({ [n]: up(3.6 * h[i]) })) });
/** The same for bodies set on the stand, whose shadows follow. */
export const float = (...names) => ({ hold: names.map((_, i) => i * 80), draw: (h) => each(names, (n, i) => ({ [n]: up(3.4 * h[i]), [`${n}-pool`]: drift(h[i] * .8) })) });
/** A part moves by [x, y] on screen and stays. */
export const nudge = (name, x, y) => ({ hold: [0], draw: ([h]) => ({ [name]: by(x * h, y * h) }) });
/** Parts hop, one after another. */
export const hop = (...names) => ({ play: 420 + (names.length - 1) * 90, draw: (_, t) => each(names, (n, i) => ({ [n]: up(3.4 * bump(t, i * 90, 420)) })) });
/** A mark comes off the face it is on, to the left, and is pressed back. */
export const stamp = (name, d = 2.6, ms = 520) => ({ play: ms, draw: (_, t) => ({ [name]: out(d * bump(t, 0, ms)) }) });
/** Parts dim and light up again, one after another. */
export const blink = (...names) => ({ play: 420 + (names.length - 1) * 90, draw: (_, t) => each(names, (n, i) => ({ [n]: { opacity: n2(1 - .75 * bump(t, i * 90, 420)) } })) });
/** A part swings about a point on screen and settles. */
export const rock = (name, angle, x = 0, y = 0) => ({ play: 780, draw: (_, t) => ({ [name]: { transform: `rotate(${n2(t >= 780 ? 0 : angle * Math.sin(t / 780 * Math.PI * 4) * (1 - t / 780))} ${x} ${y})` } }) });
// What lies on a face, turned in it: the circle it turns on stays the one of that face.
const within = (P, angle, x, y) => { const t = angle * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), d = P[0][0] * P[1][1] - P[0][1] * P[1][0], Q = [[P[1][1] / d, -P[0][1] / d], [-P[1][0] / d, P[0][0] / d]], R = [[c, -s], [s, c]], of = (A, B) => A.map((r) => [0, 1].map((j) => r[0] * B[0][j] + r[1] * B[1][j])), [[a, b], [e, g]] = of(of(P, R), Q); return { transform: `matrix(${[a, e, b, g, x - a * x - b * y, y - e * x - g * y].map(n2).join(' ')})` }; };
/** A transform that turns what lies on a face to the left by an angle, about a point on screen. */
export const inWall = (angle, x = 0, y = 0) => within([[.866, 0], [.5, -1]], angle, x, y);
/** The same for what lies on a level face. */
export const onFloor = (angle, x = 0, y = 0) => within([[.866, -.866], [.5, .5]], angle, x, y);
/** The same as a motion that holds while the pointer is there. */
export const roll = (name, angle, x = 0, y = 0) => ({ hold: [0], draw: ([h]) => ({ [name]: inWall(angle * h, x, y) }) });
/** A part turns by an angle about a point on screen and stays. */
export const tilt = (name, angle, x = 0, y = 0) => ({ hold: [0], draw: ([h]) => ({ [name]: { transform: `rotate(${n2(angle * h)} ${x} ${y})` } }) });
/** A part goes by [x, y] on screen and comes back. */
export const tap = (name, x, y, ms = 620) => ({ play: ms, draw: (_, t) => { const k = bump(t, 0, ms); return { [name]: by(x * k, y * k) }; } });
/** Turns a part in space while the pointer is on the icon; its `redraw` draws it at the angle. */
export const turnTo = (name, angle) => ({ hold: [0], draw: ([h]) => ({ [name]: { angle: n2(angle * h) } }) });
/** Swings a part in space about its pivot and lets it come to rest. */
export const sway = (name, angle) => ({ play: 780, draw: (_, t) => ({ [name]: { angle: n2(t >= 780 ? 0 : angle * Math.sin(t / 780 * Math.PI * 4) * (1 - t / 780)) } }) });
/** Several motions of one icon as one. */
export const both = (...of) => ({ hold: of.find((m) => m.hold)?.hold, play: Math.max(...of.map((m) => m.play ?? 0)), draw: (h, t) => Object.assign({}, ...of.map((m) => m.draw(h, t))) });
/** Parts go out where they are, and come down again from above, one after another. */
export const fall = (...names) => ({ play: 620 + (names.length - 1) * 90, draw: (_, t) => each(names, (n, i) => { const k = clamp((t - i * 90) / 620), v = clamp((k - .3) / .7); return { [n]: k < .3 ? { ...by(0, 0), opacity: n2(1 - k / .3) } : { ...by(0, -5 * (1 - v * v)), opacity: n2(clamp(v * 3)) } }; }) });
/** Bubbles rise and go out, and new ones come where they were. */
export const rise = (...names) => ({ play: 620 + (names.length - 1) * 90, draw: (_, t) => each(names, (n, i) => { const k = clamp((t - i * 90) / 620); return { [n]: k < .65 ? { ...up(5 * k / .65), opacity: n2(1 - clamp(k / .65 * 2 - 1)) } : { ...up(0), opacity: n2((k - .65) / .35) } }; }) });
/** Swings a part in space and back once. */
export const press = (name, angle, ms = 520) => ({ play: ms, draw: (_, t) => ({ [name]: { angle: n2(angle * bump(t, 0, ms)) } }) });
/** The same gesture over and over while the pointer stays, with a rest in between, for what goes on by itself: a lamp, a signal, smoke. */
export const again = (motion, rest = 400) => ({ ...motion, loop: motion.play + rest });
/** A part that keeps turning while the pointer stays; its `redraw` draws it at the angle. ms: how long a sweep takes. sweep: the angle after which the part looks the same. */
export const turning = (name, ms, sweep = 360) => ({ loop: ms, draw: (_, t) => ({ [name]: { angle: n2(sweep * t / ms) } }) });
/** Air or steam: parts drift by [x, y] on screen and go out, and new ones come where they were. */
export const flow = (names, x, y) => ({ play: 1000 + (names.length - 1) * 140, draw: (_, t) => each(names, (n, i) => { const k = clamp((t - i * 140) / 1000), v = k / .7; return { [n]: k < .7 ? { ...by(x * v, y * v), opacity: n2(1 - clamp(v * 2 - 1)) } : { ...by(0, 0), opacity: n2((k - .7) / .3) } }; }) });
