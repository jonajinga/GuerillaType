/* GET /api/online -- how many people are on the site now, by Umami's
 * count (TODO.md, section 5a). Cloudflare Pages runs this file for
 * /api/online (src/_routes.json). Everything it does is in
 * lib/online/count.js, which scripts/check-online.mjs runs in node; this
 * file only hands it the platform's fetch, cache and waitUntil, and the
 * secret.
 *
 * The secret: UMAMI_API_KEY, set on the Pages project as an encrypted
 * variable, never in the repository, and the site's id in Umami,
 * UMAMI_WEBSITE_ID (the same id as the build's GT_UMAMI_ID). Without
 * both the answer is { "online": null } and the home page shows no line.
 */
import { makeHandler, makeState } from "../../lib/online/count.js";

/* One per instance: the last count and when it came. */
const STATE = makeState();

export async function onRequest(context) {
  const { request, env } = context;
  let cache = null;
  try { cache = typeof caches !== "undefined" && caches.default ? caches.default : null; } catch { cache = null; }
  const handle = makeHandler({
    fetch: (url, init) => fetch(url, init),
    cache,
    waitUntil: (p) => context.waitUntil(p),
    key: env && typeof env.UMAMI_API_KEY === "string" ? env.UMAMI_API_KEY.trim() : "",
    websiteId: env && typeof env.UMAMI_WEBSITE_ID === "string" ? env.UMAMI_WEBSITE_ID.trim() : "",
    state: STATE,
  });
  return handle(request);
}
