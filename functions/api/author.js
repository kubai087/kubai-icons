// GET /api/author
// How many followers and posts the author has on X: { followers, posts }. X has no open API for this, so the counts
// come from FxTwitter's. The site asks here, so that no visitor's browser contacts another service, and an answer serves everyone for an hour.
const SOURCE = 'https://api.fxtwitter.com/Kubai087';
const HOUR = 3600;

const answer = (body, status, cache) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' } });

export async function onRequestGet({ request, waitUntil }) {
  const key = new Request(new URL('/api/author', request.url)), cache = globalThis.caches?.default, kept = await cache?.match(key);
  if (kept) return kept;
  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(4000) });
    const { followers, tweets: posts } = (await res.json()).user;
    if (!Number.isInteger(followers) || !Number.isInteger(posts)) throw new Error('no counts');
    const fresh = answer({ followers, posts }, 200, `public, max-age=${HOUR}`);
    if (cache) waitUntil(cache.put(key, fresh.clone()));
    return fresh;
  } catch {
    return answer({ error: 'The counts could not be read.' }, 502, 'no-store');
  }
}
