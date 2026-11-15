/* Short links, from the browser's side.

   A shared run of a public text (a word list, a quote, a lesson, a book
   page, a drill, a challenge and the like) may be kept on this site so
   its link can be guerillatype.com/s/<code> rather than a few kilobytes
   after a "#" (the owner's decision of 1 November 2026; TODO.md,
   section 1). This file asks for one, remembers the ones this browser
   made, and deletes them on request. share.js decides when to ask.

   The rules, in the order they are applied:

     1. Only a long /r/ link that lib/og/short-run.js calls shortable is
        ever sent: never a run of your own text (the mode "custom"), and
        never words beside anything but a public word list. The Pages
        Function applies the same file to whatever arrives.
     2. Before the first run is sent, one HEAD /s/ asks whether the site
        has a store at all (functions/s/index.js answers X-Short-Links:
        ready). It carries nothing. Until the owner binds the store, the
        answer is no, and no run ever leaves the device: sharing sends
        exactly what it sent before short links existed.
     3. What is sent is the link itself, split at the "#": {q, f}. No
        id, no title, no profile, no cookie (credentials: "omit").
     4. Any failure is silence. No store bound, a day's writes used up,
        no network, a static host with no Functions: the caller gets
        null and shares the long link, as it always did. After an answer
        that says the store is not there, this page stops asking.
     5. localStorage is written only when a link is made or deleted.
        "tt:short-links" holds, per link: the code, the deletion token,
        when it expires, the profile's id for the run when there is one,
        and a 53-bit hash of the long link (so the same run pressed twice
        gets the same code). Never the words, never the link itself.
        Signed in, the same records go to the person's account (release
        41c; sync/keep.js), so a link can be deleted from any device.

   Nothing here reports to analytics. */

import { splitRunLink, CODE_RE, TOKEN_RE, SHORT_PATH, LIFETIME_DAYS } from "../og/short-run.js";
import { canonicalQuery } from "../og/r-meta.js";
import { noteGone, touched } from "../sync/keep-marks.js";

export const STORE_KEY = "tt:short-links";
export const CHANGED_EVENT = "tt:short-links";
const MAX_KEPT = 200;
/* A link that dies within a week is not handed out again; a new one is
   made instead. */
const REUSE_MARGIN_MS = 7 * 24 * 60 * 60 * 1000;
/* How long the request itself may take. Separate from how long the
   share button waits for it (share.js): a link that lands after the
   button gave up is still kept, so it can be deleted. */
const REQUEST_TIMEOUT_MS = 10000;
const DAY_MS = 24 * 60 * 60 * 1000;

/* Set when the endpoint answered that there is no store (or no
   endpoint at all). Lives as long as the page. */
let unavailable = false;
const inflight = new Map();   // hash -> Promise
let readyP = null;

/* HEAD /s/ -> true when the site says X-Short-Links: ready. A static
   host, a site with no store bound, and a refused request all answer
   no, and the answer is kept for the page. A network failure is not
   kept: the next press asks again. */
function storeReady() {
  if (unavailable) return Promise.resolve(false);
  if (!readyP) {
    readyP = fetch(SHORT_PATH, { method: "HEAD", credentials: "omit", cache: "no-store" })
      .then((r) => {
        const ok = (r.headers.get("X-Short-Links") || "") === "ready";
        if (!ok) unavailable = true;
        return ok;
      })
      .catch(() => { readyP = null; return false; });
  }
  return readyP;
}

/* A 53-bit hash of a string, as 14 hex digits. Not cryptographic and
   not meant to be: it tells two long links apart in a list of at most a
   couple of hundred, and it cannot be turned back into the link. */
export function linkHash(s) {
  const str = String(s || "");
  let a = 0x9e3779b1 ^ str.length, b = 0x85ebca77 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    a = Math.imul(a ^ c, 0x2c1b3c6d);
    b = Math.imul(b ^ c, 0x297a2d39);
    a = (a << 13) | (a >>> 19);
  }
  a = Math.imul(a ^ (a >>> 15), 0x85ebca6b) ^ Math.imul(b ^ (b >>> 13), 0xc2b2ae35);
  b = Math.imul(b ^ (b >>> 16), 0x27d4eb2f) ^ Math.imul(a ^ (a >>> 11), 0x165667b1);
  const hi = (b >>> 0) & 0x1fffff;
  return hi.toString(16).padStart(6, "0") + (a >>> 0).toString(16).padStart(8, "0");
}

function validRecord(l) {
  return l && typeof l === "object"
    && CODE_RE.test(l.c) && TOKEN_RE.test(l.k)
    && Number.isFinite(l.e)
    && (l.r == null || typeof l.r === "string")
    && (l.h == null || /^[0-9a-f]{14}$/.test(l.h));
}

function readAll() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    return v && Array.isArray(v.links) ? v.links.filter(validRecord) : [];
  } catch { return []; }
}

/* Expired links are dropped whenever the list is written, and the key
   is removed altogether when nothing is left in it. */
function writeAll(links) {
  const now = Date.now();
  const keep = links.filter((l) => l.e > now).slice(-MAX_KEPT);
  try {
    if (keep.length) localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, links: keep }));
    else localStorage.removeItem(STORE_KEY);
  } catch { /* storage full or refused: the link still works, it just cannot be deleted from here */ }
}

function announce() {
  try { document.dispatchEvent(new CustomEvent(CHANGED_EVENT)); } catch { /* no document */ }
}

const urlFor = (code) => `${location.origin}${SHORT_PATH}${code}`;
const publicView = (l) => ({ code: l.c, url: urlFor(l.c), expires: l.e });

/* The live short link this browser made for a run (by the profile's
   run id) or for a long link (by its hash), or null. */
export function findShortLink({ run, longUrl } = {}, margin = 0) {
  const now = Date.now() + margin;
  const h = longUrl ? linkHash(longUrl) : null;
  const links = readAll().filter((l) => l.e > now);
  const hit = (run && links.find((l) => l.r === run)) || (h && links.find((l) => l.h === h));
  return hit ? publicView(hit) : null;
}

/* longUrl -> Promise<{ url, code, expires, reused } | null>. Never
   rejects. opts.run is the profile's id for the run, when the caller has
   one, so the stats page can find the link again. */
export function makeShortLink(longUrl, opts = {}) {
  let parts = null;
  try { parts = splitRunLink(longUrl, location.origin); } catch { parts = null; }
  if (!parts) return Promise.resolve(null);
  const run = typeof opts.run === "string" && opts.run ? opts.run : null;
  const h = linkHash(longUrl);
  let found = findShortLink({ run, longUrl }, REUSE_MARGIN_MS);
  /* The same run can have another link (release 41b): its sharer's name
     taken out with Share without my name, or put back, or another
     picture. A short link is handed out again only for the very link it
     was made from, so a run shared without a name never reuses the copy
     that names its sharer. A link kept before the hash was stored is
     found by the run alone, as it always was. */
  if (found && run) {
    const rec = readAll().find((l) => l.c === found.code);
    if (rec && rec.h && rec.h !== h) found = findShortLink({ longUrl }, REUSE_MARGIN_MS);
  }
  const q = canonicalQuery(parts.query);
  if (!found && (unavailable || !q)) return Promise.resolve(null);
  if (inflight.has(h)) return inflight.get(h);

  const p = (async () => {
    /* A link made before is handed out again, if the site still has it.
       One HEAD (a read, not a write) tells: the store can have been
       unbound since, and a link that opens the expired page is worse
       than a long one. Unknown (no network) counts as still there. */
    if (found) {
      let alive = null;
      try {
        const r = await fetch(`${SHORT_PATH}${found.code}`, { method: "HEAD", credentials: "omit", cache: "no-store" });
        alive = r.status === 200 ? true : (r.status === 404 ? false : null);
      } catch { alive = null; }
      if (alive !== false) return { ...found, reused: true };
      writeAll(readAll().filter((l) => l.c !== found.code));
      announce();
      if (unavailable || !q) return null;
    }
    /* Is there a store? Asked once per page, with nothing in the
       request; a run is sent only after a yes. */
    if (!(await storeReady())) return null;
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), REQUEST_TIMEOUT_MS) : null;
    let res;
    try {
      res = await fetch(SHORT_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, f: parts.fragment }),
        credentials: "omit",
        cache: "no-store",
        signal: ctl ? ctl.signal : undefined,
      });
    } catch {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
    /* 404, 405 and 501: no endpoint here (a static host). 503: no store,
       or no writes left today. Either way, not worth asking again. */
    if (res.status !== 201) {
      if ([404, 405, 501, 503].includes(res.status)) unavailable = true;
      return null;
    }
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!data || !CODE_RE.test(data.code) || !TOKEN_RE.test(data.token)) {
      unavailable = true;
      return null;
    }
    const parsed = Date.parse(String(data.expires || ""));
    const e = Number.isFinite(parsed) ? parsed + DAY_MS - 1 : Date.now() + LIFETIME_DAYS * DAY_MS;
    const rec = { c: data.code, k: data.token, e, r: run, h };
    writeAll(readAll().filter((l) => l.c !== rec.c).concat([rec]));
    announce();
    // Signed in, the key goes to the account too, so any device can delete the link.
    touched();
    return { ...publicView(rec), reused: false };
  })().catch(() => null).finally(() => { inflight.delete(h); });
  inflight.set(h, p);
  return p;
}

/* code -> Promise<{ ok, gone?, why? }>. Deletes the run from the site
   with the token this browser kept, then forgets the link. A link the
   site no longer has (expired, or deleted already) counts as deleted. */
export async function deleteShortLink(code) {
  const rec = readAll().find((l) => l.c === code);
  if (!rec) return { ok: false, why: "unknown" };
  let res;
  try {
    res = await fetch(`${SHORT_PATH}${code}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: rec.k }),
      credentials: "omit",
      cache: "no-store",
    });
  } catch {
    return { ok: false, why: "network" };
  }
  if (res.status === 204 || res.status === 200 || res.status === 404) {
    writeAll(readAll().filter((l) => l.c !== code));
    noteGone("s", code, { e: rec.e });
    announce();
    return { ok: true, gone: res.status === 404 };
  }
  return { ok: false, why: res.status === 403 ? "token" : "server" };
}

/* "November 1, 2027": when a link stops working, for the sheet and the
   stats page. */
export function expiryLabel(ms) {
  try {
    return new Date(ms).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  } catch { return ""; }
}

export default { makeShortLink, findShortLink, deleteShortLink, linkHash, expiryLabel };
