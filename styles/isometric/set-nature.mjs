// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// The thermometer.
import { shift, rrect, circle, arc, soften } from './geometry.mjs';
import { left, INK, LOW, round, sit, brick, front } from './parts.mjs';
import { up } from './hover.mjs';

export const NATURE = {
  thermometer: { label: '温度计', hover: { hold: [0], draw: ([h]) => ({ level: up(4 * h) }) }, draw(s) {
    const t = round(s, 27); sit(s, t, [[0, 0, [22, 11]], () => brick(s, [0, 0, 9], [22, 11, 7], 4, 'black'), undefined, LOW, 'plain']);
    const c = soften([...arc(0, 14, 14, Math.PI * .68, Math.PI * 2.32), { line: true, p: [[8.1, 25.4], [8.1, 64]] }, ...arc(0, 64, 8.1, 0, Math.PI), { line: true, p: [[-8.1, 64], [-8.1, 25.4]] }], 2);
    const face = front(s, [0, 4.5, 12], c, 9, 'main')[0], f = left(0, 4.5, 12); s.recess(f, rrect(-3.6, 18, 7.2, 49, 3.6), 1.6, 'main', s.M.white.L, { shade: 'white' }); s.recess(f, circle(0, 14, 9), 1.6, 'main', s.M.white.L, { shade: 'white' });
    s.part('level', () => s.decal(shift(f, -1.6), rrect(-1.8, 14, 3.6, 32, 1.8), INK)); s.form(shift(f, .4), circle(0, 14, 6), 1.6, 'black'); s.decal(f, [0, 1, 2, 3].map((i) => rrect(5, 34 + i * 7.6, i % 2 ? 2 : 2, 1.4, .7)), '#fff');
  } },
};
