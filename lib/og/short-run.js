/* Short links: what a run must be before this site will keep it.
 *
 * The owner's decision of 1 November 2026 (TODO.md, section 1): a shared
 * run of a PUBLIC text may be kept on this site, so its link can be
 * guerillatype.com/s/<code> instead of a few kilobytes after a "#". A run
 * of the visitor's own text never is. This file is the one place that
 * says which runs qualify, and both sides read it:
 *
 *   - the browser (share/short-link.js, as /assets/js/og/short-run.js),
 *     before it asks for a short link at all;
 *   - the Pages Function that keeps the run (functions/s/index.js),
 *     before it writes a byte.
 *
 * Two answers to "may this be stored?" would be two answers, so there is
 * one. The Function runs it again because a request can come from
 * anything, not only from this site's own script.
 *
 * What a stored run is: exactly what the long link carries, and nothing
 * else. The query (numbers, mode, word list, layout, date, at most a
 * public content id, as lib/og/validate.js allows, and the sharer's
 * handle only when they shared it with their public profile on) and the
 * fragment (v, t, o, and r or ru, as share/codec.js writes them). No
 * account, no address, and no other name for whoever made it.
 *
 * Pure: no DOM, no Worker APIs beyond the WHATWG streams the codec
 * already needs, and no import outside lib/og. The codec itself is
 * handed in by the caller (checkRun's second argument), because it lives
 * in src/assets/js/share/ and this file is copied to /assets/js/og/,
 * where a relative path to it would point at nothing.
 */
import { validate } from "./validate.js";
import { canonicalQuery } from "./r-meta.js";

/* The path a short link lives under, and the shape of its code: ten
   characters from 0-9, A-Z and a-z, which is 62^10, about 8 x 10^17.
   With the free plan's ceiling of 1,000 new links a day kept for a year,
   at most 365,000 codes are alive at once, so a guess finds one about
   once in two trillion tries. */
export const SHORT_PATH = "/s/";
export const CODE_LENGTH = 10;
export const CODE_RE = /^[0-9A-Za-z]{10}$/;

/* The deletion token: 24 of the same characters, about 143 bits. Only
   its SHA-256 is stored beside the run; the token itself goes back to
   the browser that made the link and nowhere else. */
export const TOKEN_LENGTH = 24;
export const TOKEN_RE = /^[0-9A-Za-z]{24}$/;

/* How long a short link lasts: a year from the day it is made. Cloudflare
   KV deletes the run itself when the time is up (expirationTtl). */
export const LIFETIME_DAYS = 365;
export const LIFETIME_SECONDS = LIFETIME_DAYS * 24 * 60 * 60;

/* Size caps. The share builder's fragment budget is 8,192 characters
   (codec.js, buildFragment), and the query is under 300, so a real run
   always fits; anything bigger was not made by this site. The inflated
   keystroke log is capped too, so a small, highly compressed body cannot
   make the Function decode megabytes. */
export const MAX_QUERY = 600;
export const MAX_FRAGMENT = 8192;
export const MAX_BODY_BYTES = 10240;
export const MAX_LOG_BYTES = 256 * 1024;

/* The keys a fragment may hold, in the order codec.js writes them. `m`
   is the run's test modifiers (src/assets/js/engine/modifiers.js), a
   code of letters, digits, dots, underscores and hyphens. */
export const FRAGMENT_KEYS = ["v", "t", "o", "m", "r", "ru"];
const MODS_RE = /^[A-Za-z0-9._-]{1,400}$/;

/* The modes whose text is a stream from a public word list, the same set
   as WORD_STREAM in share/result-link.js. Only these may carry their
   words (`t`) into a stored run: every other public text is named by its
   id (`src`) and looked up from /data/, and a text of your own is never
   stored at all. */
export const WORD_STREAM_MODES = new Set(["time", "words", "zen", "adaptive", "letters", "tape", "game"]);

/* The KV key a run is stored under. */
export const storeKey = (code) => `run:${code}`;

/* 0-9, A-Z, a-z. */
export const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/* n random characters from ALPHABET, without modulo bias: a byte is used
   only when it is below 248 (4 x 62), so every character is equally
   likely. `rand` is crypto.getRandomValues, injectable for the gate. */
export function randomString(n, rand) {
  const fill = rand || ((a) => globalThis.crypto.getRandomValues(a));
  let out = "";
  while (out.length < n) {
    const bytes = fill(new Uint8Array(n * 2));
    for (const b of bytes) {
      if (b < 248) out += ALPHABET[b % 62];
      if (out.length === n) break;
    }
  }
  return out;
}

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* The fragment as parameters, or null when it holds a key that is not
   one of FRAGMENT_KEYS, or the same key twice. */
function fragmentParams(f) {
  let p;
  try { p = new URLSearchParams(String(f).replace(/^#/, "")); } catch { return null; }
  const seen = new Set();
  for (const k of p.keys()) {
    if (!FRAGMENT_KEYS.includes(k) || seen.has(k)) return null;
    seen.add(k);
  }
  return p;
}

/* THE privacy rule, as a yes or a no, from the link alone.

   query     the part before the "#" (with or without its "?")
   fragment  the part after it (with or without its "#")

   No, when:
     - the query does not validate, or names the mode "custom", which is
       what a text of your own is called in a link (result-link.js
       modeFor: a chapter of an imported book is "custom" too);
     - the fragment carries words (`t`) for a run that is not a stream
       from a public word list, or that also names a public id (the site
       never writes both: build() drops the words when there is a `src`);
     - it carries a keystroke log with nothing to say what was typed
       (neither `t` nor `src`), the case session-link.js refuses as well;
     - it carries nothing worth keeping: no words and no log, so the long
       link is already short.

   Returns { ok: true } or { ok: false, why }. */
export function shortable(query, fragment) {
  const q = String(query == null ? "" : query).replace(/^\?/, "");
  const model = validate(q);
  if (!model) return { ok: false, why: "query" };
  if (model.mode === "custom") return { ok: false, why: "own-text" };
  const p = fragmentParams(fragment == null ? "" : fragment);
  if (!p) return { ok: false, why: "fragment" };
  const t = p.get("t");
  const hasLog = p.has("r") || p.has("ru");
  if (t != null) {
    if (!t) return { ok: false, why: "fragment" };
    if (model.src) return { ok: false, why: "text-and-src" };
    if (!model.mode || !WORD_STREAM_MODES.has(model.mode)) return { ok: false, why: "own-text" };
  }
  if (hasLog && t == null && !model.src) return { ok: false, why: "log-without-text" };
  if (t == null && !hasLog) return { ok: false, why: "nothing-to-keep" };
  return { ok: true };
}

/* A long /r/ link -> { query, fragment } when it is one this site can
   shorten, or null. Used by the browser before it asks. */
export function splitRunLink(href, origin) {
  let u;
  try { u = new URL(String(href)); } catch { return null; }
  if (origin && u.origin !== origin) return null;
  if (u.pathname !== "/r/") return null;
  const query = u.search.replace(/^\?/, "");
  const fragment = u.hash.replace(/^#/, "");
  if (!shortable(query, fragment).ok) return null;
  return { query, fragment };
}

/* Inflate with a ceiling: stop reading, and fail, past `max` bytes. */
async function inflateBounded(bytes, max) {
  const reader = new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream("deflate-raw"))
    .getReader();
  const parts = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      try { await reader.cancel(); } catch { /* already closed */ }
      throw new Error("log too large");
    }
    parts.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  return out;
}

/* The whole check the Function runs on a request body, before anything
   is stored. `codec` is share/codec.js (decodeLog, fromBase64Url and
   PREF_MASK_MAX are used).

   body must be a plain object with exactly two keys, q and f, both
   strings. Then: the query validates and is already in canonical form
   (r-meta.js canonicalQuery, so no extra keys and a fixed order); the
   fragment holds only FRAGMENT_KEYS, v is "1", o is a whole number
   inside the settings mask, m is a modifiers code, r and ru are not
   both there, and the log
   decodes with the site's own codec; and shortable() says yes.

   Returns { ok: true, q, f } with the fragment rewritten in codec.js's
   own order, or { ok: false, why }. Never throws. */
export async function checkRun(body, codec) {
  try {
    if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, why: "body" };
    const keys = Object.keys(body);
    if (keys.length !== 2 || !own(body, "q") || !own(body, "f")) return { ok: false, why: "fields" };
    const { q, f } = body;
    if (typeof q !== "string" || typeof f !== "string") return { ok: false, why: "fields" };
    if (!q || q.length > MAX_QUERY) return { ok: false, why: "query" };
    if (f.length > MAX_FRAGMENT) return { ok: false, why: "size" };
    if (!validate(q) || canonicalQuery(q) !== q) return { ok: false, why: "query" };

    const p = fragmentParams(f);
    if (!p) return { ok: false, why: "fragment" };
    if (p.get("v") !== "1") return { ok: false, why: "fragment" };
    if (p.has("o")) {
      const o = p.get("o");
      const max = Number(codec && codec.PREF_MASK_MAX) || 0;
      if (!/^\d{1,3}$/.test(o) || Number(o) > max) return { ok: false, why: "fragment" };
    }
    if (p.has("r") && p.has("ru")) return { ok: false, why: "fragment" };
    if (p.has("m") && !MODS_RE.test(p.get("m"))) return { ok: false, why: "fragment" };

    const verdict = shortable(q, f);
    if (!verdict.ok) return verdict;

    if (p.has("r") || p.has("ru")) {
      const raw = codec.fromBase64Url(p.get("r") || p.get("ru"));
      const bytes = p.has("r") ? await inflateBounded(raw, MAX_LOG_BYTES) : raw;
      if (bytes.length > MAX_LOG_BYTES) return { ok: false, why: "log" };
      const log = codec.decodeLog(bytes);
      if (!log || !Array.isArray(log.entries) || !log.entries.length) return { ok: false, why: "log" };
    }

    const out = new URLSearchParams();
    out.set("v", "1");
    if (p.has("t")) out.set("t", p.get("t"));
    if (p.has("o")) out.set("o", p.get("o"));
    if (p.has("m")) out.set("m", p.get("m"));
    if (p.has("r")) out.set("r", p.get("r"));
    if (p.has("ru")) out.set("ru", p.get("ru"));
    return { ok: true, q, f: out.toString() };
  } catch {
    return { ok: false, why: "log" };
  }
}

export default { shortable, splitRunLink, checkRun, randomString };
