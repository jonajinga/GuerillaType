/* GET /u/<handle> -- somebody's public profile, with a preview card a
 * scraper can read and the profile itself already in the page.
 *
 * Cloudflare Pages runs this file for /u, /u/ and /u/* (src/_routes.json).
 * It does three small things, the way functions/r/index.js does, and
 * for the same reason (10 ms of CPU on the Free plan):
 *
 *   1. Fetch the static shell Eleventy built from src/u.njk, through the
 *      ASSETS binding. The shell exists only in a build with accounts on;
 *      in a build without them there is no /u/ at all, the fetch fails,
 *      and this answers with the site's own 404 page. So a deploy that
 *      has not switched accounts on has no profile pages, rather than
 *      profile pages that say "not available".
 *   2. Ask the account API for GET /u/<handle>. The API's address is read
 *      from the shell's own <meta name="gt-api">, which the build writes
 *      from the same setting that switches accounts on, so there is one
 *      place it is configured and this file never disagrees with it.
 *   3. Rewrite the head with HTMLRewriter: title, description, the
 *      Open Graph and Twitter tags and the canonical link, and put the
 *      API's answer beside them as a JSON <script> the page reads on load.
 *
 * Step 3's last part is what keeps a visitor's browser away from the
 * API: the page arrives with the profile in it, and pages/u-boot.js
 * only asks the API itself when that block is missing (a static host
 * with no Functions, which is how the local gates serve the site, or an
 * API this Function could not reach). The request made here carries
 * no cookie and nothing about the visitor but the handle in the path.
 *
 * Status codes are honest: 404 for a handle that does not exist, is not
 * public, or is not a handle (the API does not tell those apart and
 * neither does this), 200 otherwise. A profile that is found may be
 * listed by search engines (the owner, December 16, 2026: every page
 * indexed, the promise of noindex given up "if it helps the site be found
 * by others"; the privacy page says so). Every other answer, a missing
 * profile or one this could not fetch, is noindex.
 *
 * /u/<handle>/picture.svg is the picture of that person at an address of
 * its own (lib/og/u-picture.js, which says who is shown and why): the
 * same answer from the account API, drawn here as one SVG. Each thing
 * worn is read from its own file among the assets of the site, so
 * neither this bundle nor the account service carries the drawings.
 *
 * Imports: lib/og/u-meta.js and lib/og/u-picture.js. scripts/check-share-page.mjs walks
 * everything under functions/ and refuses any import outside its
 * allowlist; see the note at the top of functions/og/[[path]].js.
 */
import { uMeta, pageData, handleFromPath } from "../../lib/og/u-meta.js";
import { PICTURE_PATH_RE, pictureHandle, pictureParts, pictureAnswer, pictureNotFound, itemFile, itemFromFile } from "../../lib/og/u-picture.js";

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

function contentSetter(value) {
  return { element(el) { el.setAttribute("content", value); } };
}

/* The API origin from the built shell. The minifier rewrites the tag
   freely (unquoted attributes, `content` before `name`), so find the tag
   by its name and read `content` from wherever it sits. */
function apiOf(html) {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v && /^https?:\/\//.test(v) ? v.replace(/\/$/, "") : null;
}

/* Where the heads' pictures are, when the build says they are on the
   data host: <meta name="gt-data" content="<origin>" data-heads="1">
   (src/_data/site.js; lib/data-origin.js, HEAD_PICTURES_ON). Otherwise null, and a preview
   shows the site's card. data-coats="1" beside it says the heads in each
   coat are there too (HEAD_COATS_ON). */
function headsOf(html) {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-data["']?[^>]*>/i) || [])[0];
  if (!tag || !/\bdata-heads=["']?1["']?/.test(tag)) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]*))/i);
  const v = (m && (m[1] ?? m[2] ?? m[3])) || "";
  const coats = /\bdata-coats=["']?1["']?/.test(tag);
  return /^https:\/\/[a-z0-9.-]+$/i.test(v) ? { origin: v, coats } : v === "" ? { origin: "", coats } : null;
}

function headersFor(status, cache, index = false) {
  const h = new Headers();
  h.set("Content-Type", "text/html; charset=utf-8");
  h.set("Cache-Control", cache);
  if (!index) h.set("X-Robots-Tag", "noindex");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("X-Frame-Options", "DENY");
  return h;
}

async function siteNotFound(env, url) {
  let body = "Not found";
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin).toString()));
    if (r && r.ok) body = await r.text();
  } catch { /* the plain text will do */ }
  return new Response(body, { status: 404, headers: headersFor(404, "public, max-age=300") });
}

/* The picture at its address. The shell is fetched only for the address
   of the API, as the page does. */
const LATER = () => new Response("The picture can't be drawn now. Try again later.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
async function picture(request, env, url) {
  const answer = (a) => new Response(a.body, { status: a.status, headers: a.headers });
  const handle = pictureHandle(url.pathname);
  if (!handle) return answer(pictureNotFound());
  let api = null;
  try {
    const shell = await env.ASSETS.fetch(new Request(new URL("/u/", url.origin).toString()));
    if (shell && shell.ok) api = apiOf(await shell.text());
  } catch { api = null; }
  if (!api) return answer(pictureNotFound());
  let data = null;
  try {
    const r = await fetch(`${api}/u/${encodeURIComponent(handle)}`, { headers: { Accept: "application/json" } });
    if (r.ok) data = await r.json();
    else if (r.status !== 404) return LATER();
  } catch {
    return LATER();
  }
  const parts = pictureParts(data);
  const art = new Map();
  if (parts) {
    await Promise.all(parts.worn.map(async (id) => {
      const file = itemFile(id);
      if (!file) return;
      try {
        const r = await env.ASSETS.fetch(new Request(new URL(file, url.origin).toString()));
        const a = r && r.ok ? itemFromFile(await r.text()) : null;
        if (a) art.set(id, a);
      } catch { /* the thing is left off */ }
    }));
  }
  return answer(pictureAnswer(parts, { search: url.searchParams, artOf: (id) => art.get(id) || null, ifNone: request.headers.get("If-None-Match") || "" }));
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (PICTURE_PATH_RE.test(url.pathname)) return picture(request, env, url);

  let res;
  try {
    res = await env.ASSETS.fetch(new Request(new URL("/u/", url.origin).toString(), { headers: request.headers }));
  } catch {
    res = null;
  }
  if (!res || !res.ok) return siteNotFound(env, url);
  const html = await res.text();

  const handle = handleFromPath(url.pathname);
  const api = apiOf(html);

  /* found: the API answered with a profile. missing: it answered 404, or
     the path holds no handle. unknown: it could not be asked or said
     something else; the page then asks for itself. */
  let state = handle ? "unknown" : "missing";
  let data = null;
  if (handle && api) {
    try {
      const r = await fetch(`${api}/u/${encodeURIComponent(handle)}`, { headers: { Accept: "application/json" } });
      if (r.ok) { data = await r.json(); state = "found"; }
      else if (r.status === 404) state = "missing";
    } catch { /* unknown */ }
  }

  const meta = uMeta(state === "found" ? data : null, { origin: url.origin, handle, unknown: state === "unknown", heads: headsOf(html) });
  const status = state === "missing" ? 404 : 200;

  /* The data goes in straight after <title>, not appended to <head>:
     the build's minifier leaves out optional tags, so the built page
     has no <head> element for HTMLRewriter to find (it matches tags
     that are in the source, and does not invent the ones a browser
     would). <title> is always there, in the head. */
  const json = state === "unknown" ? null : pageData(data, state === "found");
  const rw = new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(esc(meta.title), { html: true });
        if (json) el.after(`<script type="application/json" id="gt-u-data">${json}</script>`, { html: true });
      },
    })
    .on('meta[name="description"]', contentSetter(meta.description))
    .on('meta[property="og:title"]', contentSetter(meta.title))
    .on('meta[property="og:description"]', contentSetter(meta.description))
    .on('meta[property="og:url"]', contentSetter(meta.url))
    .on('meta[property="og:image"]', contentSetter(meta.image))
    .on('meta[property="og:image:alt"]', contentSetter(meta.alt))
    .on('meta[name="twitter:title"]', contentSetter(meta.title))
    .on('meta[name="twitter:description"]', contentSetter(meta.description))
    .on('meta[name="twitter:image"]', contentSetter(meta.image))
    .on('meta[name="twitter:image:alt"]', contentSetter(meta.alt))
    .on('link[rel="canonical"]', { element(el) { el.setAttribute("href", meta.url); } });
  const out = rw.transform(new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));

  /* A minute, like the API's own cache for the same answer: long enough
     that a link pasted into a busy chat is fetched once, short enough
     that turning a profile off is felt within the minute. An answer
     this Function could not get is not cached at all. */
  const cache = state === "unknown" ? "no-store" : "public, max-age=60";
  return new Response(out.body, { status, headers: headersFor(status, cache, state === "found") });
}
