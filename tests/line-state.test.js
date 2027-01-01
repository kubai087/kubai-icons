// @vitest-environment jsdom
// Icons with two states (styles/line/states.mjs, packages/core/src/line-state.js): the registry is
// sound, every toggle draws the state it is in, and a click, a prop or the controller turns it over.
import { act, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, ref } from 'vue';
import { ALL } from '../styles/line/icons.mjs';
import { checkStates, hoverOf, KINDS, MOVES, SINGLE, STATES } from '../styles/line/states.mjs';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Frames run when a test asks for them, at the time it gives.
let frames = [], now = 0;
globalThis.requestAnimationFrame = (fn) => frames.push(fn);
globalThis.cancelAnimationFrame = (id) => { frames[id - 1] = null; };
const run = (to) => { while (now < to) { now += 20; const due = frames; frames = []; for (const fn of due) fn?.(now); } };
const query = { matches: false };

let core, toggles, react, vue;
beforeAll(async () => {
  window.matchMedia = globalThis.matchMedia = () => query;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  core = await import('kubai-icons');
  toggles = await import('kubai-icons/line/toggles');
  react = await import('kubai-icons-react/line/toggles');
  vue = await import('kubai-icons-vue/line/toggles');
});
beforeEach(() => { frames = []; now = 0; query.matches = false; document.body.innerHTML = ''; });

/** The states that show, and the pose of every part. */
const shown = (svg) => [...svg.querySelectorAll('[data-state]')].filter((g) => g.getAttribute('visibility') !== 'hidden').map((g) => g.dataset.state).join();
const rest = (svg) => [...svg.querySelectorAll('[data-state], [data-state] *')].map((el) => {
  const turned = el.getAttribute('transform');
  return [/rotate\(0\) scale\(1 1\)/.test(turned) ? '' : turned || '', el.getAttribute('opacity') ?? '', el.getAttribute('stroke-dasharray') ?? '', el.style.visibility].join();
}).join('|');
const all = () => Object.values(toggles).filter((t) => t?.render);

describe('the registry of states', () => {
  it('names existing icons, each either in a toggle or turned down with a reason', () => {
    expect(checkStates(ALL)).toEqual([]);
    for (const { kind, move } of Object.values(STATES)) {
      expect(KINDS).toHaveProperty(kind);
      if (kind === 'mark') expect(MOVES).toHaveProperty(move);
    }
    for (const { why } of SINGLE) expect(why.length).toBeGreaterThan(5);
  });

  it('asks about a new icon, and about one whose name says it has another state', () => {
    expect(checkStates(ALL, { fresh: ['anvil'] }).join()).toContain('anvil: decide whether it has two states');
    expect(checkStates({ ...ALL, 'gate-open': {} }).join()).toContain('gate-open: decide');
    expect(checkStates(ALL, { fresh: ['mic', 'car'] })).toEqual([]);
  });
});

describe('toggles', () => {
  it('are built for every entry of the registry', () => {
    expect(all().map((t) => t.name).sort()).toEqual(Object.keys(STATES).map((n) => `${n}-toggle`).sort());
  });

  it('draw the state they are given, with ids of their own', () => {
    for (const ic of all()) for (const active of [false, true]) {
      const host = document.createElement('div');
      host.innerHTML = core.toSvg(ic, { active });
      expect(shown(host), ic.name).toBe(active ? 'on' : 'off');
      const ids = [...host.querySelectorAll('[id]')].map((el) => el.id);
      expect(new Set(ids).size, ic.name).toBe(ids.length);
    }
  });

  it('end every change in the same pose as an icon that started there', () => {
    for (const ic of all()) for (const variant of ['outline', 'fill']) for (const to of [true, false]) {
      const svg = core.createIcon(ic, { variant, active: !to });
      document.body.append(svg);
      svg.kubai.state({ active: to });
      run(now + 3000);
      expect(shown(svg), ic.name).toBe(to ? 'on' : 'off');
      expect(rest(svg), `${ic.name} ${variant}`).toBe(rest(core.createIcon(ic, { variant, active: to })));
    }
  });

  it('fill a mark through its lines while it moves, and leave nothing behind', () => {
    for (const ic of [toggles.HeartToggle, toggles.BookmarkToggle]) {
      const svg = core.createIcon(ic);
      document.body.append(svg);
      const still = svg.querySelectorAll('*').length;
      svg.kubai.state({ active: true });
      run(now + 60);
      const clips = [...svg.querySelectorAll('[data-state]')].map((g) => g.getAttribute('clip-path'));
      expect(new Set(clips).size).toBe(2);
      for (const clip of clips) expect(svg.querySelector(clip.slice(4, -1))).not.toBeNull();
      expect(svg.querySelector('[data-state=on]').getAttribute('transform')).toBe(svg.querySelector('[data-state=off]').getAttribute('transform'));
      run(now + 3000);
      expect(svg.querySelectorAll('*').length).toBe(still);
      expect(svg.querySelector('[clip-path]')).toBeNull();
    }
  });

  it('start from the drawing of the state that showed', () => {
    for (const [ic, active] of [[toggles.CopyToggle, true], [toggles.CheckboxToggle, true], [toggles.PlayToggle, true], [toggles.PlayToggle, false]]) {
      const svg = core.createIcon(ic, { active: !active });
      document.body.append(svg);
      svg.kubai.state({ active });
      const [old, next] = active ? ['off', 'on'] : ['on', 'off'], opacity = (state) => svg.querySelector(`[data-state=${state}]`).getAttribute('opacity');
      expect(opacity(old), ic.name).toBe('1');
      if (ic !== toggles.CopyToggle) expect(opacity(next), ic.name).toBe('0');
    }
  });

  it('move the lines of a menu into a cross', () => {
    const svg = core.createIcon(toggles.MenuToggle), paths = () => [...svg.querySelectorAll('path')].map((p) => p.getAttribute('d')).join();
    const start = paths();
    document.body.append(svg);
    svg.kubai.state({ active: true });
    run(now + 120);
    expect(paths()).not.toBe(start);
    run(now + 3000);
    expect(paths()).toBe(start);
  });

  it('open a door through drawings of the way there, and leave a star flat', () => {
    const leaf = (svg) => svg.querySelector('[data-state=on] [data-l=leaf] path').getAttribute('d');
    const door = core.createIcon(toggles.DoorToggle), open = leaf(door);
    document.body.append(door);
    door.kubai.state({ active: true });
    run(now + 100);
    expect(leaf(door)).not.toBe(open);
    run(now + 3000);
    expect(leaf(door)).toBe(open);
    const star = core.createIcon(toggles.StarToggle), drawn = () => [...star.querySelectorAll('[data-state] path')].map((p) => p.getAttribute('d')).join();
    const flat = drawn();
    document.body.append(star);
    star.kubai.state({ active: true });
    run(now + 100);
    expect(drawn()).toBe(flat);
  });

  it('hang a bookmark from its top: only its lower half moves', () => {
    const svg = core.createIcon(toggles.BookmarkToggle), ends = () => { const ys = svg.querySelector('[data-state=off] path').getAttribute('d').match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2); return [Math.min(...ys), Math.max(...ys)]; };
    const [top, foot] = ends();
    document.body.append(svg);
    svg.kubai.state({ active: true });
    run(now + 120);
    expect(ends()[0]).toBeCloseTo(top);
    expect(ends()[1]).toBeLessThan(foot - 2);
    expect(svg.querySelector('[data-state=off]').getAttribute('transform')).toBeNull();
  });

  it('keep the top of a bookmark as it is on hover too', () => {
    const svg = core.createIcon(toggles.BookmarkToggle), path = svg.querySelector('[data-state=off] path'), rest = path.getAttribute('d');
    document.body.append(svg);
    svg.kubai.hover(true);
    run(now + 180);
    expect(path.getAttribute('d')).not.toBe(rest);
    expect(path.getAttribute('d')).toContain('L14.05 2');
    expect(svg.querySelector('[data-state=off] [data-l=all]').getAttribute('transform')).toContain('scale(1 1)');
  });

  it('go on from where a hover motion stands when a click cuts it short', () => {
    const pose = (svg, state) => svg.querySelector(`[data-state=${state}] [data-l=all]`).getAttribute('transform');
    const svg = core.createIcon(toggles.HeartToggle);
    document.body.append(svg);
    svg.kubai.hover(true);
    run(now + 100);
    const before = pose(svg, 'off');
    expect(before).not.toContain('scale(1 1)');
    svg.kubai.state({ active: true });
    expect([pose(svg, 'off'), pose(svg, 'on')]).toEqual([before, before]);
    run(now + 3000);
    expect(shown(svg)).toBe('on');
    expect(rest(svg)).toBe(rest(core.createIcon(toggles.HeartToggle, { active: true })));
  });

  it('go back from where the change stands when it is clicked again, and on again', () => {
    for (const ic of all()) {
      const svg = core.createIcon(ic), inner = (el) => el.innerHTML.replace(/kubai-ink-\d+| visibility="hidden"/g, '');
      document.body.append(svg);
      svg.kubai.state({ active: true });
      run(now + 140);
      const before = inner(svg);
      svg.kubai.state({ active: false });
      expect(inner(svg), ic.name).toBe(before);
      run(now + 60);
      svg.kubai.state({ active: true });
      run(now + 60);
      svg.kubai.state({ active: false });
      run(now + 3000);
      expect(shown(svg), ic.name).toBe('off');
      expect(rest(svg), ic.name).toBe(rest(core.createIcon(ic)));
      svg.remove();
    }
  });

  it('draw the gap beside a slash along with the slash', () => {
    const svg = core.createIcon(toggles.BellToggle, { variant: 'fill', active: true });
    document.body.append(svg);
    svg.kubai.state({ active: false });
    run(now + 80);
    const slashes = [...svg.querySelectorAll('[data-state=off] [data-l=slash] path')], lengths = slashes.map((p) => p.getAttribute('stroke-dasharray'));
    expect(slashes.some((p) => p.closest('mask')) && slashes.some((p) => !p.closest('mask'))).toBe(true);
    expect(new Set(lengths).size).toBe(1);
    expect(parseFloat(lengths[0])).toBeGreaterThan(0);
    expect(parseFloat(lengths[0])).toBeLessThan(1);
  });

  it('keep the other state for the click: hover redraws no slash and takes no check away', () => {
    for (const [name, { kind, off, on }] of Object.entries(STATES)) {
      const own = [off, on].map((n) => ALL[n].fx), fx = hoverOf(name, own) ?? [];
      own.forEach((given, i) => {
        for (const e of [].concat(fx[i] ?? given ?? [])) {
          if (e.t === 'draw') expect(e.on, name).not.toContain('slash');
          if (i && ['switch', 'add', 'done'].includes(kind)) expect(e.t, name).not.toBe('draw');
          for (const v of e.r ?? []) expect(Math.abs(v), name).toBeLessThan(45);
        }
      });
    }
    const svg = core.createIcon(toggles.MicToggle, { active: true });
    document.body.append(svg);
    svg.kubai.hover(true);
    run(now + 200);
    expect(svg.querySelector('[data-state=off]').getAttribute('visibility')).toBe('hidden');
  });

  it('name parts that are drawn', () => {
    for (const [name, { move }] of Object.entries(STATES)) {
      if (typeof move !== 'object') continue;
      const ic = all().find((t) => t.name === `${name}-toggle`), names = [new Set(), new Set()];
      for (const variant of ['outline', 'fill', 'line-duo', 'solid-tint']) {
        const host = document.createElement('div');
        host.innerHTML = core.toSvg(ic, { variant });
        ['off', 'on'].forEach((state, i) => host.querySelectorAll(`[data-state=${state}] [data-l]`).forEach((el) => names[i].add(el.dataset.l)));
      }
      const named = [...(move.parts ?? []), ...(move.pairs ?? []), ...(move.badge ? [['', move.badge]] : []), ...Object.keys(move.poses ?? {}).map((k) => ['', k])];
      for (const sides of named) [0, 1].forEach((i) => { for (const k of (sides[i] ?? '').split(' ').filter(Boolean)) expect([...names[i]], `${name} ${k}`).toContain(k); });
    }
  });

  it('leave nothing behind after any change, in any variant', () => {
    for (const ic of all()) for (const variant of ['line-duo', 'solid-tint']) {
      const svg = core.createIcon(ic, { variant }), still = svg.querySelectorAll('*').length, d = (el) => [...el.querySelectorAll('path')].map((p) => [p.getAttribute('d'), p.getAttribute('fill'), p.getAttribute('fill-opacity'), p.getAttribute('stroke'), p.getAttribute('stroke-width')].join()).join('|');
      const drawn = d(svg);
      document.body.append(svg);
      for (const active of [true, false]) { svg.kubai.state({ active }); run(now + 3000); }
      expect(svg.querySelectorAll('*').length, `${ic.name} ${variant}`).toBe(still);
      expect(d(svg), `${ic.name} ${variant}`).toBe(drawn);
    }
  });

  it('turn a device on its side and keep it there', () => {
    const turned = (svg) => svg.querySelector('[data-state=on] > g').getAttribute('transform');
    const svg = core.createIcon(toggles.PhoneOrientationToggle);
    document.body.append(svg);
    svg.kubai.state({ active: true });
    run(now + 3000);
    expect(shown(svg)).toBe('on');
    expect(turned(svg)).toBe('rotate(90 12 12)');
  });

  it('go back by themselves when they report something done', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const svg = core.createIcon(toggles.CopyToggle), click = () => svg.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      document.body.append(svg);
      click();
      vi.advanceTimersByTime(1000);
      click(); // copied again: the wait starts over
      vi.advanceTimersByTime(1000);
      expect(svg.kubai.active).toBe(true);
      vi.advanceTimersByTime(1000);
      expect(svg.kubai.active).toBe(false);
    } finally { vi.useRealTimers(); }
  });

  it('have ids no other icon on the page has', () => {
    const made = [toggles.MicToggle, ...Array.from({ length: 90 }, () => core.Ambulance), toggles.BellToggle].map((ic) => core.createIcon(ic));
    const ids = made.flatMap((svg) => [...svg.querySelectorAll('[id]')].map((el) => el.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('answer a click on the button around them, and report only a change', async () => {
    const heard = vi.fn(), button = document.body.appendChild(document.createElement('button'));
    button.append(core.createIcon(toggles.ChevronToggle, { trigger: 'auto', onActiveChange: heard }));
    await Promise.resolve(); // it looks for the button once it is in the page
    button.click();
    expect(heard.mock.calls).toEqual([[true]]);
    heard.mockClear();
    const tab = core.createIcon(toggles.HomeTabToggle, { onActiveChange: heard });
    document.body.append(tab);
    for (let i = 0; i < 3; i++) tab.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(heard.mock.calls).toEqual([[true]]);
  });

  it('can be turned back half way', () => {
    const svg = core.createIcon(toggles.MicToggle);
    document.body.append(svg);
    svg.kubai.state({ active: true });
    run(120);
    svg.kubai.state({ active: false });
    run(3000);
    expect(shown(svg)).toBe('off');
    expect(rest(svg)).toBe(rest(core.createIcon(toggles.MicToggle)));
  });

  it('turn over on a click', () => {
    const svg = core.createIcon(toggles.HeartToggle);
    document.body.append(svg);
    svg.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(svg.kubai.active).toBe(true);
    expect(shown(svg)).toBe('on');
  });

  it('change at once with reduced motion', () => {
    query.matches = true;
    const svg = core.createIcon(toggles.LockToggle);
    document.body.append(svg);
    svg.kubai.state({ active: true });
    expect(frames.filter(Boolean)).toEqual([]);
    expect(rest(svg)).toBe(rest(core.createIcon(toggles.LockToggle, { active: true })));
  });

  it('draw a mark filled only while it is on, and a hollow toggle in lines while it is off', () => {
    const variants = (ic, variant) => [...ic.render({ variant }).matchAll(/data-state="\w+" data-variant="([\w-]+)"/g)].map((m) => m[1]);
    expect(variants(toggles.StarToggle, 'outline')).toEqual(['outline', 'fill']);
    expect(variants(toggles.StarToggle, 'fill')).toEqual(['outline', 'fill']);
    expect(variants(toggles.CheckboxToggle, 'fill')).toEqual(['outline', 'fill']);
    expect(variants(toggles.MicToggle, 'fill')).toEqual(['fill', 'fill']);
  });
});

describe('toggle components', () => {
  it('render the given state on the server', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString(createElement(react.BellToggle, { active: true }));
    expect(shown(host)).toBe('on');
  });

  it('follow the active prop, and report a click without turning by themselves', async () => {
    const host = document.body.appendChild(document.createElement('div')), root = createRoot(host), heard = vi.fn();
    const show = (active, props) => act(async () => root.render(createElement(react.BellToggle, { active, onActiveChange: heard, ...props })));
    await show(false);
    await act(async () => host.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(heard).toHaveBeenCalledWith(true);
    expect(shown(host)).toBe('off');
    await show(true);
    expect(shown(host)).toBe('on');
    // another variant redraws the icon, which stays in its state
    await show(true, { variant: 'fill' });
    expect(shown(host)).toBe('on');
    await act(async () => root.unmount());
  });

  it('keep the state of an uncontrolled icon when it is redrawn', async () => {
    const host = document.body.appendChild(document.createElement('div')), root = createRoot(host);
    await act(async () => root.render(createElement(react.MicToggle)));
    await act(async () => host.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await act(async () => root.render(createElement(react.MicToggle, { strokeWidth: 1.5 })));
    expect(shown(host)).toBe('on');
    await act(async () => root.unmount());
  });

  const click = (host) => host.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const inReact = async (props) => {
    const host = document.body.appendChild(document.createElement('div')), root = createRoot(host);
    const Copy = () => { const [done, setDone] = useState(false); return createElement(react.CopyToggle, { ...props(done), onActiveChange: setDone }); };
    await act(async () => root.render(createElement(Copy)));
    return { host, step: (fn) => act(async () => fn()), end: () => act(async () => root.unmount()) };
  };
  const inVue = async (props) => {
    const host = document.body.appendChild(document.createElement('div')), done = ref(false);
    const app = createApp({ render: () => h(vue.CopyToggle, { ...props(done.value), 'onUpdate:active': (on) => { done.value = on; } }) });
    app.mount(host);
    return { host, step: async (fn) => { fn(); await nextTick(); await nextTick(); }, end: () => app.unmount() };
  };
  it.each([['React', inReact], ['Vue', inVue]])('go back on time in %s when a new name or drawing comes with the change', async (_, mount) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const pass = (ms) => { vi.advanceTimersByTime(ms); run(now + ms); };
    try {
      for (const props of [(done) => ({ title: done ? 'Copied' : 'Copy' }), (done) => ({ strokeWidth: done ? 2.5 : 2 })]) {
        const { host, step, end } = await mount(props), part = host.querySelector('[data-state]');
        await step(() => click(host));
        expect(shown(host)).toBe('on');
        if (props(true).title) {
          expect(host.querySelector('title').textContent).toBe('Copied');
          expect(host.querySelector('[data-state]')).toBe(part);
        }
        await step(() => pass(1500));
        expect(shown(host)).toBe('on');
        await step(() => pass(200));
        await step(() => pass(3000));
        expect(shown(host)).toBe('off');
        await end();
      }
    } finally { vi.useRealTimers(); }
  });
});
