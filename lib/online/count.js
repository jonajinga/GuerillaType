/* People online (TODO.md, section 5a; the owner's approval of 9 November
   2026): what functions/api/online.js runs for GET /api/online, written
   as one function with its fetch, cache and clock passed in, so
   scripts/check-online.mjs runs it in node.

   The number is Umami's own: the visitors its tracker has seen on the
   site in the last few minutes (GET /websites/<id>/active on Umami's
   API). Nothing new is tracked and nothing new is stored. People who
   block analytics, or who turned off counting their visits, are not
   counted, which is right.

   - The API key is a server secret (UMAMI_API_KEY on the Pages project).
     It goes to Umami and nowhere else, and never into an answer. Without
     it the answer is { "online": null } and the page shows nothing.
   - Umami is asked at most about once a minute: an answer is kept for 60
     seconds in this instance and in Cloudflare's cache (caches.default),
     under one fixed key, never under anything about who asked.
   - Nothing from the visitor's request is passed on (no header, no
     cookie, no address), and nothing is logged: no console call here.
   - When Umami fails, a count up to five minutes old is served; after
     that, null. A count is never made up.
   - The answer is the real number, small ones included. The page hides
     the line below site.online.min (src/_data/site.js), so the owner
     changes the threshold in one place.

   No imports: the Pages Function bundles this file alone. */

export const API_BASE = "https://api.umami.is/v1";
export const FRESH_MS = 60 * 1000;
export const STALE_MS = 5 * 60 * 1000;

export function makeState() { return { at: 0, value: null }; }

/* Umami has answered { visitors: n }, and older versions { x: n } or
   [{ x: n }]. Anything else is no count. */
export function readCount(body) {
  let n = null;
  if (body && typeof body === "object") {
    if (Array.isArray(body)) n = body[0] && body[0].x;
    else n = body.visitors !== undefined ? body.visitors : body.x;
  }
  return validCount(n);
}

const validCount = (n) => (typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 1e7 ? n : null);

const answer = (online) => new Response(JSON.stringify({ online }), {
  status: 200,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "public, max-age=60",
    "x-content-type-options": "nosniff",
  },
});

export function makeHandler({ fetch, cache = null, waitUntil = () => {}, key = "", websiteId = "", base = API_BASE, now = () => Date.now(), state = makeState() }) {
  return async function handle(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    }
    /* No key or no website id (UMAMI_API_KEY and UMAMI_WEBSITE_ID, set on
       the Pages project) means no count and no request. */
    if (!key || !websiteId) return answer(null);

    const t = now();
    if (state.at && t - state.at < FRESH_MS) return answer(state.value);

    const cacheKey = new Request(new URL("/api/online", request.url).toString());
    if (cache) {
      try {
        const hit = await cache.match(cacheKey);
        if (hit) {
          const kept = await hit.json();
          const v = validCount(kept && kept.online);
          state.at = t; state.value = v;
          return answer(v);
        }
      } catch { /* a cache that fails is no cache */ }
    }

    let v = null;
    let ok = false;
    try {
      const init = { headers: { accept: "application/json", "x-umami-api-key": key } };
      if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) init.signal = AbortSignal.timeout(4000);
      const res = await fetch(`${base}/websites/${websiteId}/active`, init);
      if (res && res.ok) { v = readCount(await res.json()); ok = v !== null; }
    } catch { ok = false; }

    if (!ok) {
      /* Umami failed: a recent count, or nothing. Asked again in a minute. */
      const recent = state.at && t - state.at < STALE_MS ? state.value : null;
      return answer(recent);
    }
    state.at = t; state.value = v;
    if (cache) {
      try { waitUntil(cache.put(cacheKey, answer(v))); } catch { /* not kept */ }
    }
    return answer(v);
  };
}
