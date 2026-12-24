/* GET /poem/<poet>/<title>/ -- a poem kept in the shared files, with the
 * poem itself, its title and its canonical address already in the page
 * (plans/poems.md, section 1).
 *
 * Cloudflare Pages runs this file for /poem and /poem/* (src/_routes.json).
 * It does three small things, as functions/u/[[handle]].js does and for
 * the same reason (10 ms of CPU on the Free plan):
 *
 *   1. Fetch the static page Eleventy built from src/poem-shared.njk.
 *   2. Fetch the one shared file that holds the poem, by a sum of its id
 *      (engine/poem-id.js), from where the page's own <meta name="gt-data">
 *      says the reading data is, and take the poem out of it.
 *   3. Write the poem and its head into the page with HTMLRewriter.
 *
 * Reading a shared file costs under 1 ms. The answer is kept in the
 * cache for a day, so a poem that is asked for often has its file read
 * once in each place. It is kept under its address and a sum of the
 * built page, which holds the stamps of the build's scripts and styles
 * and the data's version: a page of one build is never sent by the next.
 *
 * An address with no poem behind it is a 404, with the site's own page. A
 * shared file that could not be had is not a 404: the page goes out as it
 * was built, and asks for the poem itself (pages/poem-boot.js).
 *
 * Imports: engine/poem-id.js and engine/poem-page.js, which import
 * nothing; scripts/check-share-page.mjs holds that list.
 */
import { idFromPath, shardOf, poemHref, poemMovedTo } from "../../src/assets/js/engine/poem-id.js";
import { poemHtml, poemMeta, typeHref, readHref, esc } from "../../src/assets/js/engine/poem-page.js";

const DAY = 86400;
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")); return m ? m[1] ?? m[2] ?? m[3] ?? "" : ""; };
/* Where the reading data is, from the page itself; the minifier writes
   the tag's attributes in any order, quoted or not. */
export function dataOf(html, origin) {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-data["']?[^>]*>/i) || [""])[0];
  const at = attr(tag, "content"), v = attr(tag, "data-v");
  return { at: /^https?:\/\//.test(at) ? at.replace(/\/$/, "") : origin, own: !/^https?:\/\//.test(at), v: /^[0-9a-z]{1,32}$/i.test(v) ? v : "" };
}

/* A short sum of the built page: another build's page has another. */
export function sumOf(text) {
  let a = 2166136261, b = 5381;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

function headers(cache, index) {
  const h = new Headers({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "DENY" });
  if (!index) h.set("X-Robots-Tag", "noindex");
  return h;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const own = (p) => env.ASSETS.fetch(new Request(new URL(p, url.origin).toString()));
  const missing = async () => {
    let body = "Not found";
    try { const r = await own("/404.html"); if (r && r.ok) body = await r.text(); } catch { /* the plain text will do */ }
    return new Response(body, { status: 404, headers: headers("public, max-age=300", false) });
  };
  const id = idFromPath(url.pathname);
  if (!id) return missing();
  const moved = poemMovedTo(id);
  if (moved) return Response.redirect(url.origin + moved, 301);
  if (url.pathname !== poemHref(id)) return Response.redirect(url.origin + poemHref(id) + url.search, 301);

  /* The built page first: it is an asset beside this code, and its sum is
     part of the name the finished page is kept by. */
  const shell = await own("/poem/").catch(() => null);
  if (!shell || !shell.ok) return missing();
  const html = await shell.text(), data = dataOf(html, url.origin);
  const cache = typeof caches !== "undefined" ? caches.default : null, key = new Request(`${url.origin}${url.pathname}?build=${sumOf(html)}`);
  const kept = cache ? await cache.match(key).catch(() => null) : null;
  if (kept) return kept;

  let poem = null, had = false;
  try {
    const p = `/data/poems/t/${shardOf(id)}.json${data.v ? `?v=${data.v}` : ""}`;
    const r = data.own ? await own(p) : await fetch(data.at + p, { cf: { cacheTtl: DAY, cacheEverything: true } });
    if (r.ok) { had = true; poem = (await r.json())[id] || null; }
  } catch { /* the page asks for itself */ }
  if (had && !poem) return missing();
  if (!poem) return new Response(html, { headers: headers("no-store", false) });

  const parts = poemHtml(poem), meta = poemMeta(poem), address = url.origin + poemHref(id);
  const put = (v) => ({ element(el) { el.setAttribute("content", v); } }), inner = (v) => ({ element(el) { el.setInnerContent(v, { html: true }); } }), href = (v) => ({ element(el) { el.setAttribute("href", v); } });
  const out = new HTMLRewriter()
    /* The poem goes in after <title>, as data the page reads on load. */
    .on("title", { element(el) { el.setInnerContent(esc(meta.title), { html: true }); el.after(`<script type="application/json" id="gt-poem">${JSON.stringify(poem).replace(/</g, "\\u003c")}</script>`, { html: true }); } })
    .on('meta[name="description"]', put(meta.description)).on('meta[property="og:title"]', put(meta.title)).on('meta[property="og:description"]', put(meta.description)).on('meta[property="og:url"]', put(address))
    .on('meta[name="twitter:title"]', put(meta.title)).on('meta[name="twitter:description"]', put(meta.description))
    .on('meta[name="robots"]', put("index, follow"))
    .on('link[rel="canonical"]', href(address))
    .on("[data-poem-title]", inner(parts.title)).on("[data-poem-byline]", inner(parts.byline)).on("[data-poem-text]", inner(parts.text)).on("[data-poem-foot]", inner(parts.foot))
    .on("[data-type-this]", href(typeHref(poem))).on("#corpus-read-link", href(readHref(poem)))
    .transform(new Response(html, { headers: headers(`public, max-age=300, s-maxage=${DAY}`, true) }));
  if (cache && context.waitUntil) context.waitUntil(cache.put(key, out.clone()).catch(() => {}));
  return out;
}
