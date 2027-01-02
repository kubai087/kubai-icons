import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isoAddress, isoExportOptions } from '../site/src/lib/isometric';
import { LOOKS, render } from '../styles/isometric/looks/index.mjs';
import { onRequestGet } from '../functions/api/isometric/[style]/[name].js';

const get = (path) => { const [style, file] = path.split('/'); return onRequestGet({ params: { style, name: file.split('?')[0] }, request: new Request(`https://example.test/api/isometric/${path}`), waitUntil() {} }); };

describe('/api/isometric/<style>/<name>.svg', () => {
  it.each(Object.keys(LOOKS))('draws the icon in the %s style, at the size and in the color asked for', async (style) => {
    const res = await get(`${style}/folder.svg?color=ec4899&size=256`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    const svg = await res.text();
    expect(svg).toBe(render(style, 'folder', { id: `folder-${style}`, size: 256, primary: '#EC4899' }));
    expect(svg).toMatch(/^<svg[^>]* width="256" height="256"/);
    expect(await (await get(`${style}/folder.svg?color=${LOOKS[style].color.slice(1)}`)).text()).toBe(await (await get(`${style}/folder.svg`)).text());
  });

  it('knows dark pages and the shadow on the ground', async () => {
    const text = async (path) => (await get(path)).text();
    expect(await text('soft/folder.svg?dark=1')).not.toBe(await text('soft/folder.svg'));
    expect(await text('accent/folder.svg?shadow=0')).not.toContain('ap-shadow');
  });

  it.each(Object.keys(LOOKS))('draws the lines of the %s style as heavy as asked for', async (style) => {
    const text = async (query) => (await get(`${style}/server.svg${query}`)).text(), plain = await text('');
    expect(await text('?inner=100&edge=100&outer=100')).toBe(plain);
    for (const line of ['inner', 'edge', 'outer']) {
      const has = LOOKS[style].lines.includes(line), svg = await text(`?${line}=150`);
      expect(svg === plain).toBe(!has);
      if (has) expect(svg).toBe(render(style, 'server', { id: `server-${style}`, size: 128, [line]: 1.5 }));
    }
  });

  it.each(Object.keys(LOOKS))('draws the %s style with its colors as strong as asked for', async (style) => {
    const text = async (query) => (await get(`${style}/server.svg${query}`)).text(), plain = await text('');
    expect(await text('?saturation=100')).toBe(plain);
    const gray = await text('?saturation=0');
    expect(gray).toBe(render(style, 'server', { id: `server-${style}`, size: 128, saturation: 0 }));
    const colors = [...gray.matchAll(/#([0-9a-f]{6})\b/gi)].map(([, hex]) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)));
    expect(colors.length).toBeGreaterThan(0);
    expect(await text('?saturation=150')).toBe(render(style, 'server', { id: `server-${style}`, size: 128, saturation: 1.5 }));
    expect(colors.filter((rgb) => Math.max(...rgb) - Math.min(...rgb) > 2)).toEqual([]);
  });

  it.each([
    ['soft/folder.svg?saturation=151', 400], ['soft/folder.svg?saturation=-5', 400], ['soft/folder.svg?saturation=full', 400],
    ['draft/folder.svg?inner=thick', 400], ['draft/folder.svg?inner=10', 400], ['draft/folder.svg?outer=300', 400], ['soft/folder.svg?edge=0', 400],
    ['soft/folder.svg?color=red', 400], ['soft/folder.svg?color=%22%3E%3Cscript%3E', 400], ['soft/folder.svg?size=4096', 400], ['soft/folder.svg?dark=yes', 400],
    ['soft/folder.png', 404], ['soft/nope.svg', 404], ['soft/constructor.svg', 404], ['constructor/folder.svg', 404], ['loud/folder.svg', 404],
  ])('rejects %s', async (path, status) => { expect((await get(path)).status).toBe(status); });
});

describe('the statistics of /api/isometric', () => {
  const env = { UMAMI_SRC: 'https://stats.test/script.js', UMAMI_WEBSITE_ID: 'site-id' };
  const ask = async (file, { headers, ...rest } = { env }) => {
    const sent = vi.fn(async () => { throw new Error('offline'); }), waiting = [];
    vi.stubGlobal('fetch', sent);
    const res = await onRequestGet({ params: { style: 'soft', name: file }, request: new Request(`https://example.test/api/isometric/soft/${file}?size=64`, { headers }), waitUntil: (p) => waiting.push(p), ...rest });
    await Promise.all(waiting);
    return { res, sent };
  };
  afterEach(() => vi.unstubAllGlobals());

  it('counts a picture by its icon and style, with nothing about the caller, and draws it when the count fails', async () => {
    const { res, sent } = await ask('folder.svg', { env, headers: { 'User-Agent': 'their browser', Referer: 'https://their.site/page', 'CF-Connecting-IP': '203.0.113.7' } });
    expect(res.status).toBe(200);
    expect(sent).toHaveBeenCalledTimes(1);
    const [address, { body, headers }] = sent.mock.calls[0];
    expect(String(address)).toBe('https://stats.test/api/send');
    expect(JSON.parse(body)).toMatchObject({ type: 'event', payload: { website: 'site-id', hostname: 'example.test', url: '/api/isometric/soft/folder.svg', name: 'image_request', data: { icon: 'isometric/folder', style: 'soft' } } });
    expect(body + JSON.stringify(headers)).not.toMatch(/their|203\.0\.113\.7/);
  });

  it.each([
    ['without the settings', 'folder.svg', {}], ['for an unknown icon', 'nope.svg', { env }],
    ['for Do Not Track', 'folder.svg', { env, headers: { DNT: '1' } }], ['for Global Privacy Control', 'folder.svg', { env, headers: { 'Sec-GPC': '1' } }],
  ])('counts nothing %s', async (_, file, options) => { expect((await ask(file, options)).sent).not.toHaveBeenCalled(); });
});

describe('the code that follows the settings of the isometric page', () => {
  it.each(Object.keys(LOOKS))('draws the %s style alike by its address and by the options of export.mjs', async (style) => {
    const options = { size: 96, primary: '#EC4899', saturation: 1.2, inner: 0.6, ...(style === 'accent' && { shadow: false }), ...(style === 'soft' && { dark: true }) };
    const drawn = (id) => render(style, 'cloud', { ...options, id });
    const address = new URL(isoAddress(style, 'cloud', options));
    expect(await (await get(address.pathname.replace('/api/isometric/', '') + address.search)).text()).toBe(drawn(`cloud-${style}`));
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-isometric-'));
    try {
      execFileSync(process.execPath, ['styles/isometric/export.mjs', ...isoExportOptions(style, options).replaceAll('"', '').split(' '), '--only', 'cloud', '--out', out]);
      expect(fs.readFileSync(path.join(out, 'cloud.svg'), 'utf8')).toBe(`${drawn('cloud')}\n`);
    } finally { fs.rmSync(out, { recursive: true, force: true }); }
  });
});
