/* GET /p/<code> -- a private progress link (release 73; plans/boards.md,
 * "Release 73, a private progress link").
 *
 * Cloudflare Pages runs this file for /p and /p/* (src/_routes.json). It
 * serves the static shell Eleventy built from src/p.njk, through the
 * ASSETS binding, for every /p/<code>, and the page itself
 * (pages/progress-view.js) reads the code from its address and asks the
 * account service for the snapshot, without a cookie.
 *
 * It asks the service nothing itself and keeps nothing: the code is in
 * the path only. The shell exists only in a build with accounts on; in a
 * build without them the fetch fails and this answers with the site's
 * own 404 page, as functions/u/[[handle]].js does for /u/.
 *
 * The answer is never cached (a withdrawn link must stop at once, and
 * the page is the same for every code anyway), is noindex, cannot be
 * framed, and sends no referrer beyond the site, so the code does not
 * leave in a Referer header.
 *
 * Imports: none. scripts/check-share-page.mjs walks everything under
 * functions/ and refuses any import outside its allowlist. */

function headersFor() {
  const h = new Headers();
  h.set("Content-Type", "text/html; charset=utf-8");
  h.set("Cache-Control", "no-store");
  h.set("X-Robots-Tag", "noindex");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "no-referrer");
  h.set("X-Frame-Options", "DENY");
  return h;
}

async function siteNotFound(env, url) {
  let body = "Not found";
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin).toString()));
    if (r && r.ok) body = await r.text();
  } catch { /* the plain text will do */ }
  return new Response(body, { status: 404, headers: headersFor() });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  let res = null;
  try {
    res = await env.ASSETS.fetch(new Request(new URL("/p/", url.origin).toString(), { headers: request.headers }));
  } catch {
    res = null;
  }
  if (!res || !res.ok) return siteNotFound(env, url);
  return new Response(await res.text(), { status: 200, headers: headersFor() });
}

export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
