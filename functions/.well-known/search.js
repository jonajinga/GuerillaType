/* GET /.well-known/search?q=... -- the site's own search, for agents
 * (the owner, December 16, 2026). Cloudflare Pages runs this file for
 * /.well-known/search alone (src/_routes.json). Everything it does is in
 * lib/agent-search.js, which scripts/check-agent-search.mjs runs in node;
 * this file only hands it the built search files through the ASSETS
 * binding, so reading them is no request of its own. Nothing is logged. */
import { makeHandler, makeState } from "../../lib/agent-search.js";

/* One per instance: the index, made once. */
const STATE = makeState();

function handler(context) {
  const { request, env } = context;
  const origin = new URL(request.url).origin;
  return makeHandler({
    origin,
    state: STATE,
    readJson: async (path) => {
      const r = await env.ASSETS.fetch(new Request(new URL(path, origin).toString()));
      return r.ok ? r.json() : null;
    },
  });
}

/* A query asked before is answered from Cloudflare's cache for five
   minutes (its Cache-Control), so it is matched only once; the key is the
   query alone, its spaces made single. */
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const q = (url.searchParams.get("q") || "").replace(/\s+/g, " ").trim();
  const key = new Request(`${url.origin}/.well-known/search?q=${encodeURIComponent(q)}`);
  let cache = null;
  try { cache = typeof caches !== "undefined" && caches.default ? caches.default : null; } catch { cache = null; }
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return hit;
  }
  const res = await handler(context)(context.request);
  if (cache && res.status === 200) context.waitUntil(cache.put(key, res.clone()));
  return res;
}

export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
