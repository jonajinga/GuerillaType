/* GET /wikipedia-api/* -- Wikipedia, asked by this site on a visitor's
 * behalf, so the visitor's browser never talks to Wikipedia (the owner's
 * answers of 7 November 2026; notes/reading-features-plan.md, Part A).
 *
 * Cloudflare Pages runs this file for /wikipedia-api/* (src/_routes.json).
 * Everything it does is in lib/wikipedia/api.js, which the gate
 * (scripts/check-wikipedia.mjs) runs in node against recorded answers:
 * this file only hands it the platform's fetch, cache and waitUntil.
 *
 * No logs: nothing here or in the library writes to the console, and the
 * Pages project's own logs (Workers Logs, Logpush) stay off. The cache is
 * Cloudflare's own (caches.default), keyed by the language and the words,
 * the page id or the revision, never by who asked. The Cache API stores
 * nothing on a *.pages.dev preview address, only on the site's own domain,
 * so a preview asks Wikipedia every time.
 *
 * WIKIPEDIA_DEV_UPSTREAM is for development only: a loopback relay
 * (scripts/wikipedia-dev.mjs) that `wrangler pages dev` can reach when
 * this machine reaches the internet through a proxy. Anything that is not
 * a loopback address is ignored.
 */
import { makeHandler, makeState } from "../../lib/wikipedia/api.js";

/* One per instance: Wikipedia's last "wait" and the line of requests. */
const STATE = makeState();

const devBase = (env) => {
  const v = env && typeof env.WIKIPEDIA_DEV_UPSTREAM === "string" ? env.WIKIPEDIA_DEV_UPSTREAM : "";
  return /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(v) ? v : "";
};

export async function onRequest(context) {
  const { request, env } = context;
  let cache = null;
  try { cache = typeof caches !== "undefined" && caches.default ? caches.default : null; } catch { cache = null; }
  const handle = makeHandler({
    fetch: (url, init) => fetch(url, init),
    cache,
    waitUntil: (p) => context.waitUntil(p),
    state: STATE,
    base: devBase(env),
  });
  return handle(request);
}
