/* GET /s/<code> -- a short link to a shared run.
 * DELETE /s/<code> -- delete it, with the token its maker was given.
 *
 * Cloudflare Pages runs this file for /s/* (src/_routes.json); POST /s/,
 * which makes a link, is functions/s/index.js.
 *
 * GET looks the code up in the SHORT_RUNS KV namespace and answers one
 * of three ways:
 *
 *   - a browser opening the link (Sec-Fetch-Mode: navigate, Dest:
 *     document) is redirected to the replay page, /r/?<query>#<fragment>,
 *     so the replay, Type this test and the ghost all work exactly as
 *     they do for a long link: it IS the long link, read back;
 *   - anything else, which is how link previews fetch, gets a small page
 *     with the run's preview tags (lib/og/s-meta.js, the same title and
 *     pre-rendered card as the long link) and a refresh to the replay;
 *   - a code that is unknown, expired or deleted gets the page Eleventy
 *     built from src/s.njk, which says so and what to do, with a 404.
 *
 * Nothing is cached, here or in the browser (Cache-Control: no-store),
 * so a deleted link stops opening as soon as KV forgets it: at once
 * where it was deleted, and within about a minute everywhere else.
 *
 * The Free plan's 10 ms of CPU is not at risk: one KV read, a string
 * template, and for DELETE one SHA-256 and one KV delete.
 *
 * Imports: lib/og only (s-meta.js, short-run.js and what they import).
 * See the allowlist in scripts/check-share-page.mjs.
 */
import { codeFromPath, replayUrl, sMeta, isBrowserNavigation, previewPage } from "../../lib/og/s-meta.js";
import { TOKEN_RE, storeKey } from "../../lib/og/short-run.js";

const BASE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function headersWith(extra) {
  const h = new Headers(BASE_HEADERS);
  for (const [k, v] of Object.entries(extra || {})) h.set(k, v);
  return h;
}

function json(status, body) {
  return new Response(body == null ? null : JSON.stringify(body), {
    status,
    headers: headersWith(body == null ? {} : { "Content-Type": "application/json; charset=utf-8" }),
  });
}

/* The expired-or-never-existed page, with a 404. */
async function missing(env, url) {
  let body = "This short link has expired or never existed. Ask whoever sent it for a new link, or type a test yourself at /practice/.";
  let type = "text/plain; charset=utf-8";
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/s/", url.origin).toString()));
    if (r && r.ok) { body = await r.text(); type = "text/html; charset=utf-8"; }
  } catch { /* the plain sentence will do */ }
  return new Response(body, { status: 404, headers: headersWith({ "Content-Type": type, "X-Frame-Options": "DENY" }) });
}

async function readRecord(store, code) {
  if (!store || typeof store.get !== "function") return null;
  let rec = null;
  try { rec = await store.get(storeKey(code), { type: "json" }); } catch { return null; }
  if (!rec || typeof rec.q !== "string" || typeof rec.f !== "string") return null;
  return rec;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const code = codeFromPath(url.pathname);
  if (!code) return missing(env, url);
  const rec = await readRecord(env && env.SHORT_RUNS, code);
  if (!rec) return missing(env, url);

  const target = replayUrl(url.origin, rec.q, rec.f, code);
  if (isBrowserNavigation(request.headers)) {
    return new Response(null, { status: 302, headers: headersWith({ Location: target }) });
  }
  const meta = sMeta(rec.q, code, { origin: url.origin, dynamic: env && env.OG_DYNAMIC === "1" });
  return new Response(previewPage(meta, target), {
    status: 200,
    headers: headersWith({ "Content-Type": "text/html; charset=utf-8", "X-Frame-Options": "DENY" }),
  });
}

/* Some preview fetchers ask with HEAD first. Same answer, no body. */
export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}

async function sha256Hex(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/* Equal strings, compared without stopping at the first difference. */
function sameHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const store = env && env.SHORT_RUNS;
  if (!store || typeof store.delete !== "function") return json(503, { error: "unavailable" });
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json(403, { error: "origin" });
  const code = codeFromPath(url.pathname);
  if (!code) return json(404, { error: "gone" });

  let token = "";
  try {
    const text = await request.text();
    if (text.length > 200) return json(413, { error: "size" });
    const body = JSON.parse(text);
    token = body && typeof body.token === "string" ? body.token : "";
  } catch { return json(400, { error: "body" }); }
  if (!TOKEN_RE.test(token)) return json(400, { error: "token" });

  const rec = await readRecord(store, code);
  if (!rec) return json(404, { error: "gone" });
  if (!sameHex(await sha256Hex(token), rec.h)) return json(403, { error: "token" });
  try {
    await store.delete(storeKey(code));
  } catch {
    return json(503, { error: "unavailable" });
  }
  return json(204, null);
}
