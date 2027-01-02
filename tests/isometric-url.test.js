import { describe, expect, it } from 'vitest';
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

  it.each([
    ['draft/folder.svg?inner=thick', 400], ['draft/folder.svg?inner=10', 400], ['draft/folder.svg?outer=300', 400], ['soft/folder.svg?edge=0', 400],
    ['soft/folder.svg?color=red', 400], ['soft/folder.svg?color=%22%3E%3Cscript%3E', 400], ['soft/folder.svg?size=4096', 400], ['soft/folder.svg?dark=yes', 400],
    ['soft/folder.png', 404], ['soft/nope.svg', 404], ['soft/constructor.svg', 404], ['constructor/folder.svg', 404], ['loud/folder.svg', 404],
  ])('rejects %s', async (path, status) => { expect((await get(path)).status).toBe(status); });
});
