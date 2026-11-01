/* POST /s/ -- keep a shared run so its link can be short.
 *
 * The owner's decision of 1 November 2026 (TODO.md, section 1, item 2).
 * The browser sends exactly what the long /r/ link would carry, the
 * query and the fragment, as {"q": "...", "f": "..."}; this checks it
 * with lib/og/short-run.js (the same rule the browser applied before it
 * asked), stores it in Cloudflare KV under a random ten-character code
 * for a year, and answers {code, token, expires}. The token deletes the
 * link (functions/s/[code].js, DELETE); only its SHA-256 is stored.
 *
 * What is stored, in full: {v, q, f, h}. The run as its link carries it,
 * and the hash of the deletion token. No account, no IP address, no time
 * of day, no browser, nothing that says who made it. KV's own expiry
 * removes the record when the year is up.
 *
 * Inert until the owner binds a KV namespace to the Pages project as
 * SHORT_RUNS (the steps are in TODO.md). Without it HEAD /s/ says so,
 * the browser sends no run at all and shares the long link, as it always
 * has; a POST that arrives anyway gets a 503.
 *
 * Limits. Workers KV on the Free plan allows 1,000 writes a day (and
 * 1,000 deletes, 100,000 reads, 1 GB stored). A write that fails for any
 * reason, the day's allowance spent included, is a 503 here and a long
 * link in the browser, never an error a visitor sees. Each body is
 * capped at 10 KB before it is read, and the keystroke log at 256 KB
 * once inflated. A request from another site's page is refused (the
 * Origin check, and a JSON body, which a plain cross-site form cannot
 * send). A per-address rate limit, if wanted, is a Cloudflare rate
 * limiting rule on POST /s/, set in the dashboard: nothing here sees or
 * keeps the address.
 *
 * Imports: lib/og/short-run.js (and what it imports) and the share
 * codec, which has no imports of its own. scripts/check-share-page.mjs
 * walks everything under functions/ and refuses any import outside its
 * allowlist; see the note at the top of functions/og/[[path]].js.
 */
import {
  checkRun, randomString, storeKey, CODE_LENGTH, TOKEN_LENGTH, LIFETIME_SECONDS, MAX_BODY_BYTES,
} from "../../lib/og/short-run.js";
import * as codec from "../../src/assets/js/share/codec.js";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}

async function sha256Hex(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/* The body as text, or null past `max` bytes. Content-Length can be
   absent or wrong, so the stream is counted as it is read. */
async function readCapped(request, max) {
  const declared = Number(request.headers.get("Content-Length"));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const parts = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      try { await reader.cancel(); } catch { /* already closed */ }
      return null;
    }
    parts.push(value);
  }
  const all = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  return new TextDecoder("utf-8", { fatal: true }).decode(all);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const store = env && env.SHORT_RUNS;
  if (!store || typeof store.put !== "function") return json(503, { error: "unavailable" });

  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json(403, { error: "origin" });
  if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) {
    return json(415, { error: "type" });
  }

  let text;
  try { text = await readCapped(request, MAX_BODY_BYTES); } catch { return json(400, { error: "body" }); }
  if (text === null) return json(413, { error: "size" });
  let body;
  try { body = JSON.parse(text); } catch { return json(400, { error: "body" }); }

  const run = await checkRun(body, codec);
  if (!run.ok) return json(422, { error: run.why });

  const code = randomString(CODE_LENGTH);
  const token = randomString(TOKEN_LENGTH);
  const record = { v: 1, q: run.q, f: run.f, h: await sha256Hex(token) };
  try {
    await store.put(storeKey(code), JSON.stringify(record), { expirationTtl: LIFETIME_SECONDS });
  } catch {
    return json(503, { error: "unavailable" });
  }
  const expires = new Date(Date.now() + LIFETIME_SECONDS * 1000).toISOString().slice(0, 10);
  return json(201, { code, token, expires });
}

/* GET /s/ with no code: the static page Eleventy built from src/s.njk,
   which says a short link has expired or never existed. */
export async function onRequestGet(context) {
  return context.next();
}

/* HEAD /s/: is there a store? The browser asks this, with nothing in
   the request, before it sends a run, so that a site with no store
   bound never receives one: until the owner binds SHORT_RUNS, sharing
   sends exactly what it sent before short links existed. A static host
   answers HEAD /s/ without this header, which reads as "no". */
export async function onRequestHead(context) {
  const store = context.env && context.env.SHORT_RUNS;
  const ready = !!(store && typeof store.put === "function");
  return new Response(null, {
    status: 204,
    headers: { "X-Short-Links": ready ? "ready" : "off", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
