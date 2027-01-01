// The code the site gives for a control with a two-state icon (site/src/lib/toggle-code.ts): in every
// framework it compiles, one click turns the icon once, and the button says what it shows.
import fs from 'node:fs';
import { transformSync } from '@babel/core';
import solidPreset from 'babel-preset-solid';
import { build, type Plugin } from 'esbuild';
import { JSDOM } from 'jsdom';
import { compile as compileSvelte } from 'svelte/compiler';
import { compileScript, parse } from 'vue/compiler-sfc';
import { describe, expect, it } from 'vitest';
import { pascal } from '../site/src/lib/icons';
import { TOGGLE_LANGS, toggleCode } from '../site/src/lib/toggle-code';
import { STATES } from '../styles/line/states.mjs';

const off = `Don't "play" <it>`, on = `C'est "on" {1}`;
const SAMPLES = [
  { component: 'HeartToggle', kind: 'mark', id: 'heart' },
  { component: 'HomeTabToggle', kind: 'select', id: 'home-tab' },
  { component: 'MicToggle', kind: 'switch', id: 'mic' },
  { component: 'LockToggle', kind: 'open', id: 'lock' },
  { component: 'PlayToggle', kind: 'mode', id: 'play' },
  { component: 'AddUserToggle', kind: 'add', id: 'add-user' },
  { component: 'CopyToggle', kind: 'done', id: 'copy' },
] as const;
const look = { size: 20, color: '#64748B', strokeWidth: 1.75, variant: 'solid-tint' };

type WebLang = 'react' | 'vue' | 'svelte' | 'solid' | 'js';
const MOUNT: Record<WebLang, string> = {
  react: `import { createElement } from 'react'; import { createRoot } from 'react-dom/client'; const mount = (C, el) => createRoot(el).render(createElement(C, { current: true }));`,
  solid: `import { render } from 'solid-js/web'; const mount = (C, el) => render(() => C({ current: true }), el);`,
  vue: `import { createApp } from 'vue'; const mount = (C, el) => createApp(C, { current: true }).mount(el);`,
  svelte: `import { mount as start } from 'svelte'; const mount = (C, target) => start(C, { target, props: { current: true } });`,
  js: '',
};

/** Turns one sample's source into a module esbuild can bundle. */
function compiled(lang: WebLang, code: string, id: string): { contents: string; loader: 'tsx' | 'ts' | 'js' } {
  if (lang === 'react') return { contents: code, loader: 'tsx' };
  if (lang === 'solid') return { contents: transformSync(code, { filename: `${id}.tsx`, configFile: false, babelrc: false, parserOpts: { plugins: ['typescript', 'jsx'] }, presets: [[solidPreset, { generate: 'dom' }]] })!.code!, loader: 'ts' };
  if (lang === 'vue') {
    const { descriptor, errors } = parse(code, { filename: `${id}.vue` });
    expect(errors).toEqual([]);
    return { contents: compileScript(descriptor, { id, inlineTemplate: true }).content, loader: 'ts' };
  }
  if (lang === 'svelte') return { contents: compileSvelte(code, { filename: `${id}.svelte`, generate: 'client' }).js.code, loader: 'js' };
  return { contents: code, loader: 'js' };
}

async function page(lang: WebLang) {
  const samples: Plugin = {
    name: 'samples',
    setup(b) {
      b.onResolve({ filter: /^sample:/ }, ({ path }) => ({ path: path.slice(7), namespace: 'sample' }));
      b.onLoad({ filter: /\.svelte$/ }, ({ path }) => ({ contents: compileSvelte(fs.readFileSync(path, 'utf8'), { filename: path, generate: 'client' }).js.code, loader: 'js' }));
      b.onLoad({ filter: /.*/, namespace: 'sample' }, ({ path }) => {
        const s = SAMPLES.find(({ id }) => id === path)!;
        return { ...compiled(lang, toggleCode(lang, { component: s.component, kind: s.kind, off, on, look }), s.id), resolveDir: process.cwd() };
      });
    },
  };
  const component = lang === 'react' || lang === 'solid';
  const contents = MOUNT[lang] + SAMPLES.map(({ id }, i) => (lang === 'js' ? `import 'sample:${id}';` : `import ${component ? `* as m${i}` : `m${i}`} from 'sample:${id}'; mount(${component ? `Object.values(m${i})[0]` : `m${i}`}, document.getElementById('box-${id}'));`)).join('\n');
  const { outputFiles } = await build({ stdin: { contents, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic', conditions: ['browser'], define: { 'process.env.NODE_ENV': '"production"' }, plugins: [samples], logLevel: 'silent' });
  const body = SAMPLES.map(({ id, kind }) => `<div id="box-${id}">${lang === 'js' ? (kind === 'select' ? `<a id="${id}" href="/" aria-current="page"></a>` : `<button id="${id}"></button>`) : ''}</div>`).join('');
  const dom = new JSDOM(`<!doctype html><body>${body}</body>`, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.com/' });
  dom.window.document.addEventListener('click', (e) => e.preventDefault());
  dom.window.eval(outputFiles[0].text);
  return dom.window;
}
const wait = (ms = 40) => new Promise((done) => { setTimeout(done, ms); });

describe.each(Object.keys(MOUNT) as WebLang[])('code for two-state icons, %s', (lang) => {
  it('turns the icon once per click and names the button after it', async () => {
    const win = await page(lang);
    await wait();
    const shown = (host: Element) => [...host.querySelectorAll<SVGElement>('[data-state]')].filter((g) => g.getAttribute('visibility') !== 'hidden').map((g) => g.dataset.state).join();
    for (const { id, kind } of SAMPLES) {
      const host = win.document.querySelector(`#box-${id} :is(button, a)`)!, svg = host.querySelector('svg')!, seen = [shown(host)];
      expect([svg.getAttribute('width'), svg.style.color || svg.getAttribute('style')].join(), id).toMatch(/^20,/);
      const names = [host.getAttribute('aria-label')], pressed = [host.getAttribute('aria-pressed')];
      for (let i = 0; i < 2; i++) {
        host.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
        await wait();
        seen.push(shown(host)); names.push(host.getAttribute('aria-label')); pressed.push(host.getAttribute('aria-pressed'));
      }
      expect(seen, id).toEqual(kind === 'select' ? ['on', 'on', 'on'] : kind === 'done' ? ['off', 'on', 'on'] : kind === 'switch' ? ['on', 'off', 'on'] : ['off', 'on', 'off']);
      // (without a framework the page's own markup names the control at first)
      const from = lang === 'js' ? 1 : 0;
      if (kind === 'mode' || kind === 'add') expect(names.slice(from), id).toEqual([off, on, off].slice(from));
      if (['mark', 'switch', 'open'].includes(kind)) expect(pressed.slice(from), id).toEqual(seen.map((s) => String(s === 'on')).slice(from));
      if (kind === 'select' && lang !== 'js') expect([host.getAttribute('aria-current'), host.textContent!.trim()], id).toEqual(['page', on]);
    }
    win.close();
  }, 60_000);

  it('leaves out the settings an icon has anyway', () => {
    const code = toggleCode(lang, { component: 'MicToggle', kind: 'switch', off: 'Muted', on: 'Microphone', look: { size: 24, strokeWidth: 2, variant: 'outline' } });
    expect(code).not.toMatch(/size|stroke|variant|color/i);
  });
});

const NATIVE = TOGGLE_LANGS.map(({ value }) => value).filter((lang) => !(lang in MOUNT));

describe.each(NATIVE)('code for two-state icons, %s', (lang) => {
  it('names every icon as the package does, and gives it the state', () => {
    const go = lang.endsWith('go') ? fs.readFileSync(`packages/${lang}/line/toggles_gen.go`, 'utf8') : '';
    for (const [name, { kind }] of Object.entries(STATES)) {
      const code = toggleCode(lang, { component: `${pascal(name)}Toggle`, kind, off, on });
      if (lang === 'react-native') expect(code, name).toContain(`line/toggles/${name}"`);
      if (go) expect(go, name).toContain(`\nfunc ${/line\.(\w+)\(\)/.exec(code)![1]}() *Icon`);
      expect(code, name).not.toMatch(/undefined|size|stroke/i);
      // (an icon in a React Native or Flutter motion area turns by itself when something is done)
      if (kind !== 'done') expect(code, name).toMatch(/active|isOn|selected|select\(/i);
    }
  });

  it('writes the settings that differ from the defaults', () => {
    const code = toggleCode(lang, { component: 'MicToggle', kind: 'switch', off, on, look });
    expect(code).toMatch(lang === 'rust' ? /1\.75/ : /size\W+20.*1\.75|1\.75.*size\W+20|Size: 20/is);
    expect(code).toMatch(/solid-tint|solidTint|SolidTint/);
    expect(code).toMatch(/#?64748B|0\.392, green: 0\.455|0x64, 0x74, 0x8B/);
  });
});
