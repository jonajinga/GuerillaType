/* An open duel's link (/d/<code>) and a friend invite's (/f/<code>) ->
 * the strings a link preview is made of.
 *
 * Split out from functions/d/[[code]].js and functions/f/[[code]].js for
 * the reason u-meta.js is split out from functions/u/[[handle]].js: the
 * part worth testing, "given this answer from the account service, what
 * does a link preview read", is a pure function, and
 * scripts/check-short-links.mjs runs it, and the Functions themselves,
 * in Node. scripts/check-share-page.mjs allows the Functions to import
 * this file, and this file only s-meta.js and r-meta.js.
 *
 * Only a link preview asks (isBrowserNavigation, as the short links
 * decide it): a person's browser opening the link gets the page as it
 * always did, and the Function asks the service nothing. A preview asks
 * the service for the facts anyone with the link already sees, and
 * which the maker chose to share by making the link: for a duel, the
 * maker's handle and speed; for an invite, the handle. Nothing else is
 * asked for or written. A handle is checked against the server's own
 * pattern again here and a speed is range-checked, so an answer with
 * anything else gives the site's own preview, not a title with it in.
 */
import { speedFigure } from "./speed-figure.js";
import { isBrowserNavigation } from "./s-meta.js";
import { resultCardPath, resultCardAlt, DEFAULT_IMAGE, SITE_NAME } from "./r-meta.js";

export { isBrowserNavigation };

/* The server's own handle pattern (workers/api/src/social/common.ts). */
export const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;
/* An invite's code (src/assets/js/social/invites.js): eight characters
   with no look-alikes, XXXX-XXXX. */
export const CODE_RE = /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;
/* How long a preview's answer may be kept: five minutes, as the account
   service's own answer says. Long enough that a link pasted into a busy
   chat is asked about once, short enough that a closed duel or a
   cancelled invite stops showing within minutes. */
export const PREVIEW_CACHE = "public, max-age=300";
export const PREVIEW_TTL = 300;

/* The code in a /d/ or /f/ path, read in any case, or null. */
export function codeFromPath(pathname, prefix) {
  const re = prefix === "f" ? /^\/f\/([^/]+)\/?$/ : /^\/d\/([^/]+)\/?$/;
  const m = re.exec(String(pathname || ""));
  if (!m) return null;
  let raw;
  try { raw = decodeURIComponent(m[1]); } catch { return null; }
  const s = raw.toUpperCase().replace(/[\s-]/g, "");
  const code = s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4)}` : "";
  return CODE_RE.test(code) ? code : null;
}

/* The account service's route for a code's public facts. */
export const previewPath = (prefix, code) => (prefix === "f"
  ? `/friends/invite/${encodeURIComponent(code)}/preview`
  : `/duels/open/${encodeURIComponent(code)}/preview`);

/* The API origin from the built shell's <meta name="gt-api">, wherever
   the minifier put its attributes (functions/u/[[handle]].js does the
   same). */
export function apiOf(html) {
  const tag = (String(html || "").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v && /^https?:\/\//.test(v) ? v.replace(/\/$/, "") : null;
}

const abs = (origin, p) => `${String(origin || "").replace(/\/+$/, "")}${p}`;

/* { handle, wpm, words } -> the preview of an open duel, or null:
   "BrassKestrel482 challenges you: 87.40 wpm"; its description says the
   length too: "BrassKestrel482 challenges you: 87.40 wpm on 25 words." */
export function duelMeta(data, { origin = "", code = "" } = {}) {
  if (!data || typeof data !== "object" || !HANDLE_RE.test(String(data.handle || ""))) return null;
  const w = typeof data.wpm === "number" && Number.isFinite(data.wpm) && data.wpm > 0 && data.wpm <= 400 ? speedFigure(data.wpm) : null;
  if (w == null || !CODE_RE.test(code)) return null;
  /* A duel is 10, 25, 50 or 100 words (workers/api/src/social/duels.ts). */
  const words = [10, 25, 50, 100].includes(data.words) ? data.words : null;
  const h = data.handle;
  return {
    title: `${h} challenges you: ${w} wpm`,
    description: `${h} challenges you: ${w} wpm${words ? ` on ${words} words` : ""}. Type the same ${words ? "words" : "text"} on ${SITE_NAME}, a free typing tutor, and see who was faster.`,
    url: abs(origin, `/d/${code}`),
    /* The build's result card names a mode and no number (release 218):
       a duel of 25 words is a words test; any other is a typing test. */
    image: abs(origin, resultCardPath(words ? "words" : "")),
    alt: resultCardAlt(words ? "words" : ""),
  };
}

/* { handle } -> the preview of a friend invite, or null:
   "BrassKestrel482 invites you to GuerillaType". */
export function inviteMeta(data, { origin = "", code = "" } = {}) {
  if (!data || typeof data !== "object" || !HANDLE_RE.test(String(data.handle || "")) || !CODE_RE.test(code)) return null;
  const h = data.handle;
  return {
    title: `${h} invites you to ${SITE_NAME}`,
    description: `Open the link to add ${h} as a friend on ${SITE_NAME}, a free typing tutor.`,
    url: abs(origin, `/f/${code}`),
    image: abs(origin, DEFAULT_IMAGE),
    alt: "GuerillaType. Power to the typists.",
  };
}

/* The service's answer for a code, as the preview's strings, or null:
   no API in the shell, no answer, a 404 (an unknown, closed or
   cancelled code) or anything off-pattern. The request carries no
   cookie and nothing but the code; the answer is cached at the edge
   for PREVIEW_TTL seconds. `fetcher` is the global fetch in a Function. */
export async function previewMeta(prefix, code, { api, origin, fetcher }) {
  if (!api || !code || typeof fetcher !== "function") return null;
  try {
    const init = { headers: { Accept: "application/json" }, cf: { cacheTtl: PREVIEW_TTL, cacheEverything: true } };
    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) init.signal = AbortSignal.timeout(3000);
    const r = await fetcher(`${api}${previewPath(prefix, code)}`, init);
    if (!r || !r.ok) return null;
    const data = await r.json();
    return prefix === "f" ? inviteMeta(data, { origin, code }) : duelMeta(data, { origin, code });
  } catch {
    return null;
  }
}

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* The headers every answer has. Never framed, noindex, and no referrer
   beyond the site, so the code does not leave in a Referer header. A
   browser's page is never cached (a duel changes as people take it, a
   cancelled invite must stop at once); a preview's for PREVIEW_CACHE.
   `index` drops noindex: only for /d/ itself, the Duels page, which is
   meant to be found like every page (the owner, December 16, 2026); a
   duel's or an invite's own address stays noindex. */
export function headersFor(cache = "no-store", { index = false } = {}) {
  const h = new Headers();
  h.set("Content-Type", "text/html; charset=utf-8");
  h.set("Cache-Control", cache);
  h.set("Vary", "Sec-Fetch-Mode, Sec-Fetch-Dest");
  if (!index) h.set("X-Robots-Tag", "noindex");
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

/* The whole answer for GET /d/<code> or /f/<code>, `prefix` "d" or "f".

   It serves the static shell Eleventy built (src/d.njk or src/f.njk)
   through the ASSETS binding, for every code; the page itself reads the
   code from its address. The shell exists only in a build with accounts
   on; without it this answers with the site's own 404 page.

   A person's browser gets the shell as it is, and nothing is asked. A
   link preview gets the shell with its title, description, card and
   address rewritten from the service's public facts for the code
   (previewMeta), by `Rewriter` (HTMLRewriter in a Function); with no
   facts (an unknown, closed or cancelled code, no service, no answer)
   it gets the shell's own tags, which are the site's default preview. */
export async function servePage({ request, env, prefix, fetcher, Rewriter }) {
  const url = new URL(request.url);
  let res = null;
  try {
    res = await env.ASSETS.fetch(new Request(new URL(`/${prefix}/`, url.origin).toString(), { headers: request.headers }));
  } catch {
    res = null;
  }
  if (!res || !res.ok) return siteNotFound(env, url);
  const html = await res.text();
  const duelsPage = prefix === "d" && /^\/d\/?$/.test(url.pathname);
  const plain = () => new Response(html, { status: 200, headers: headersFor("no-store", { index: duelsPage }) });
  if (isBrowserNavigation(request.headers) || typeof Rewriter !== "function") return plain();
  const code = codeFromPath(url.pathname, prefix);
  const meta = code ? await previewMeta(prefix, code, { api: apiOf(html), origin: url.origin, fetcher }) : null;
  if (!meta) return plain();
  const set = (v) => ({ element(el) { el.setAttribute("content", v); } });
  const out = new Rewriter()
    .on("title", { element(el) { el.setInnerContent(esc(meta.title), { html: true }); } })
    .on('meta[name="description"]', set(meta.description))
    .on('meta[property="og:title"]', set(meta.title))
    .on('meta[property="og:description"]', set(meta.description))
    .on('meta[property="og:url"]', set(meta.url))
    .on('meta[property="og:image"]', set(meta.image))
    .on('meta[property="og:image:alt"]', set(meta.alt))
    .on('meta[name="twitter:title"]', set(meta.title))
    .on('meta[name="twitter:description"]', set(meta.description))
    .on('meta[name="twitter:image"]', set(meta.image))
    .on('meta[name="twitter:image:alt"]', set(meta.alt))
    .on('link[rel="canonical"]', { element(el) { el.setAttribute("href", meta.url); } })
    .transform(new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
  return new Response(out.body, { status: 200, headers: headersFor(PREVIEW_CACHE) });
}

export default { servePage, codeFromPath, previewPath, apiOf, duelMeta, inviteMeta, previewMeta, isBrowserNavigation, PREVIEW_CACHE };
