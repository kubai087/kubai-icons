import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestGet } from '../functions/api/author.js';

const ask = () => onRequestGet({ request: new Request('https://icons.kubai.design/api/author'), waitUntil: () => {} });
afterEach(() => vi.unstubAllGlobals());

describe('/api/author', () => {
  it('answers with the two counts alone, to be kept for an hour', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ user: { followers: 1234, tweets: 56, likes: 7 } }));
    const res = await ask();
    expect(await res.json()).toEqual({ followers: 1234, posts: 56 });
    expect(res.headers.get('cache-control')).toBe('public, max-age=3600');
  });
  it('fails without being kept when the counts cannot be read', async () => {
    for (const source of [async () => Response.json({ message: 'busy' }), async () => { throw new Error('offline'); }]) {
      vi.stubGlobal('fetch', source);
      const res = await ask();
      expect(res.status).toBe(502);
      expect(res.headers.get('cache-control')).toBe('no-store');
    }
  });
});
