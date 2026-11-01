/* A short link (/s/<code>) -> the page a link preview reads, and the
 * address a browser is sent on to.
 *
 * Split out from functions/s/[code].js for the reason r-meta.js is split
 * out from functions/r/index.js: the part worth testing is a pure
 * function of a stored run, and scripts/check-short-links.mjs runs it in
 * Node. The Function adds only the store lookup and the response.
 *
 * Everything a preview shows comes from rMeta(), so a short link unfurls
 * to the same title, description and pre-rendered /og/result/ card as
 * the long link it stands for. Nothing from the stored fragment (the
 * words, the replay) is ever written into a meta tag: it goes into the
 * address the browser is sent to, after its "#", and nowhere else.
 */
import { rMeta } from "./r-meta.js";
import { CODE_RE, SHORT_PATH } from "./short-run.js";

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* The code in a /s/ path, or null. "/s/", "/s/x/y", and anything that
   is not ten letters and digits give null. */
export function codeFromPath(pathname) {
  const m = /^\/s\/([^/]+)\/?$/.exec(String(pathname || ""));
  return m && CODE_RE.test(m[1]) ? m[1] : null;
}

/* The /r/ address for a stored run. The code rides at the end of the
   fragment as `s`, so the replay page can hand the short link on when
   somebody shares it again, rather than the long one. */
export function replayUrl(origin, q, f, code) {
  const o = String(origin || "").replace(/\/+$/, "");
  const frag = f ? `${f}&s=${code}` : `s=${code}`;
  return `${o}/r/?${q}#${frag}`;
}

/* The preview strings for a stored run: rMeta()'s, with og:url pointing
   at the short link itself. */
export function sMeta(q, code, options = {}) {
  const origin = String(options.origin || "").replace(/\/+$/, "");
  const meta = rMeta(q, { origin, dynamic: !!options.dynamic });
  return { ...meta, url: `${origin}${SHORT_PATH}${code}` };
}

/* Is this request a person's browser opening the link? Every current
   browser sends Sec-Fetch-Mode: navigate and Sec-Fetch-Dest: document
   on a top-level navigation; the link-preview fetchers (X, Facebook,
   Slack, Discord, Telegram, WhatsApp, LinkedIn) send neither. A browser
   gets a redirect straight to the replay; everything else gets the page
   below, with the preview tags and a refresh that does the same job. A
   fetcher that does send them is redirected to /r/, whose own Function
   answers with the same tags, so either way the preview is right. */
export function isBrowserNavigation(headers) {
  const get = (k) => (headers && typeof headers.get === "function" ? headers.get(k) : null) || "";
  return get("sec-fetch-mode").toLowerCase() === "navigate"
    && get("sec-fetch-dest").toLowerCase() === "document";
}

/* The page a link preview reads. Small and complete: the same tags
   base.njk writes for every page, filled from sMeta(), plus a refresh to
   the replay and a plain link to it for anything that ignores refreshes. */
export function previewPage(meta, target) {
  const t = esc(target);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="robots" content="noindex, nofollow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GuerillaType">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${esc(meta.url)}">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="${esc(meta.image)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(meta.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${esc(meta.image)}">
<meta name="twitter:image:alt" content="${esc(meta.alt)}">
<meta http-equiv="refresh" content="0; url=${t}">
</head>
<body>
<p><a href="${t}">Open the shared run</a></p>
</body>
</html>
`;
}

export default { codeFromPath, replayUrl, sMeta, isBrowserNavigation, previewPage };
