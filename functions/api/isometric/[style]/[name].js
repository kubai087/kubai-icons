// GET /api/isometric/<style>/<name>.svg?color=EC4899&size=256
// A standalone SVG of a 2.5D icon in any style and main colour, for tools that cannot draw one themselves.
// inner, edge, outer: the weight of the lines within, the bright edges (accent, soft) and the outline (draft, sticker),
// in percent. dark=1: for dark pages (soft).
// saturation: how strong the colours are, in percent, from 0 to 150.
// shadow=0: no shadow on the ground (accent).
import { LOOKS } from '../../../../styles/isometric/looks/index.mjs';

const NAME = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.svg$/, HEX = /^#?([0-9a-f]{6})$/i;
const HEADERS = { 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' };
const fail = (status, message) => new Response(`${message}\n`, { status, headers: { ...HEADERS, 'Content-Type': 'text/plain; charset=utf-8' } });
const flag = (value) => (value === null ? undefined : { 1: true, 0: false }[value] ?? null);

// What the statistics take for the visitor of every request: one made-up address and browser, in place of the caller's.
const CALLER = { ip: '192.0.2.1', userAgent: 'Mozilla/5.0 (X11; Linux x86_64) KubaiIcons/1.0' };

/** Counts a picture in the site's statistics by its icon and style alone. Off unless the deployment sets UMAMI_SRC and UMAMI_WEBSITE_ID. */
function count({ request, env, waitUntil }, name, style) {
  if (!env?.UMAMI_SRC || !env.UMAMI_WEBSITE_ID) return;
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return;
  const { hostname, pathname } = new URL(request.url);
  const payload = { website: env.UMAMI_WEBSITE_ID, hostname, url: pathname, name: 'image_request', data: { icon: `isometric/${name}`, style }, ...CALLER };
  waitUntil(fetch(new URL('/api/send', env.UMAMI_SRC), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': CALLER.userAgent },
    body: JSON.stringify({ type: 'event', payload }),
    signal: AbortSignal.timeout(4000),
  }).catch(() => {}));
}

export async function onRequestGet(context) {
  const { params, request, waitUntil } = context;
  const url = new URL(request.url), query = url.searchParams, name = NAME.exec(params.name)?.[1];
  const look = Object.hasOwn(LOOKS, params.style) ? LOOKS[params.style] : null;
  if (!look) return fail(404, `The styles are ${Object.keys(LOOKS).join(', ')}`);
  if (!name) return fail(404, 'Use /api/isometric/<style>/<name>.svg');
  if (!look.has(name)) return fail(404, `Unknown icon: ${name}`);
  const color = query.has('color') ? HEX.exec(query.get('color'))?.[1] : '';
  if (color === undefined) return fail(400, 'color must be a six-digit hex value, such as EC4899');
  const size = Number(query.get('size') ?? 128);
  if (!Number.isInteger(size) || size < 16 || size > 1024) return fail(400, 'size must be a whole number from 16 to 1024');
  const weights = ['inner', 'edge', 'outer'].map((k) => [k, Number(query.get(k) ?? 100)]);
  if (!weights.every(([, v]) => Number.isInteger(v) && v >= 25 && v <= 200)) return fail(400, 'inner, edge and outer must be whole numbers from 25 to 200');
  const saturation = Number(query.get('saturation') ?? 100);
  if (!Number.isInteger(saturation) || saturation < 0 || saturation > 150) return fail(400, 'saturation must be a whole number from 0 to 150');
  const dark = flag(query.get('dark')), shadow = flag(query.get('shadow'));
  if (dark === null || shadow === null) return fail(400, 'dark and shadow must be 0 or 1');
  count(context, name, params.style);

  // Drawing takes work, so a picture is kept under an address that holds only what it depends on.
  const own = color && color.toUpperCase() !== look.color.slice(1).toUpperCase() ? { primary: `#${color.toUpperCase()}` } : {};
  const o = { id: `${name}-${params.style}`, size, ...own, ...(saturation !== 100 && { saturation: saturation / 100 }), ...Object.fromEntries(weights.filter(([k, v]) => v !== 100 && look.lines.includes(k)).map(([k, v]) => [k, v / 100])), ...(params.style === 'soft' && dark ? { dark } : {}), ...(params.style === 'accent' && shadow === false ? { shadow } : {}) };
  const key = new URL(url.pathname, url); for (const k of Object.keys(o).sort()) if (k !== 'id') key.searchParams.set(k, o[k]);
  const kept = globalThis.caches?.default, found = await kept?.match(key);
  if (found) return found;
  const res = new Response(look.render(name, o), { headers: { ...HEADERS, 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' } });
  if (kept) waitUntil(kept.put(key, res.clone()));
  return res;
}
