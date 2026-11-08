/* The Wikipedia relay (the owner's answers of 7 November 2026,
   notes/reading-features-plan.md, Part A): what functions/wikipedia-api/
   runs for /wikipedia-api/*, written as one function with its fetch,
   its cache and its clock passed in, so scripts/check-wikipedia.mjs runs
   it in node against recorded answers and the browser gates answer the
   page's requests with it.

   Why a relay at all: a visitor's browser never talks to Wikipedia. It
   asks this site, and this site asks Wikipedia, so Wikipedia sees
   Cloudflare's address and this site's User-Agent, never the visitor's
   address, browser or cookies. Nothing from the visitor's request is
   passed on (no header, no cookie, no address), and nothing is logged:
   there is no console call in this file.

   The routes, all GET:

     /wikipedia-api/<lang>/search?q=<words>   up to ten articles, each
                                              { id, key, title, description }
     /wikipedia-api/<lang>/about/<pageId>     the article's title, its
                                              newest revision and when, its
                                              short description, and its
                                              lead picture when the
                                              picture's license allows it
     /wikipedia-api/<lang>/revision/<revId>   one revision's HTML (Parsoid),
                                              which the browser cleans
                                              (src/assets/js/wikipedia/clean.js)
     /wikipedia-api/<lang>/featured/<date>    the day's featured article,
                                              for today, yesterday or
                                              tomorrow (UTC) only
     /wikipedia-api/<lang>/picture/<pageId>   the lead picture's bytes, only
                                              for a picture `about` allowed

   Wikimedia's rules for clients (API:Etiquette, the User-Agent policy,
   the 2026 rate limits) and what this does for each:

   - A User-Agent naming the client and a way to reach its owner: the
     site's contact page, never an email address.
   - One request at a time: upstream requests from one instance wait in
     line, at most three at once, and a long line is turned away.
   - Cache what can be reused: every answer is kept in Cloudflare's cache
     (the Cache API), under the language and the words, the page id or
     the revision, and nothing about who asked. A revision never changes
     and is kept for 30 days; a search for a day; the newest revision of
     an article for an hour; the featured article until the day ends.
   - maxlag=5 on every Action API request, so a lagged database is left
     alone.
   - A 429 or a 503 is honored: its Retry-After (a minute when it gives
     none, ten at most) stops this instance from asking again until then,
     and a copy past its time is served meanwhile when there is one.

   The Workers Free plan gives a request 10 ms of CPU. Only small JSON is
   parsed here; an article's HTML is passed through as it came (about
   1.6 MB for Albert Einstein), after one look at its first few
   kilobytes for its namespace.

   No imports: the Pages Function bundles this file alone. */

export const USER_AGENT = "GuerillaType/1.0 (https://guerillatype.com/contact/; Wikipedia articles for typing practice)";

/* The Wikipedias this relay asks. A language is added with its host;
   the browser needs its section names too (wikipedia/clean.js). */
export const LANGS = { en: { host: "en.wikipedia.org" } };

/* How long a copy is fresh, and how much longer it may stand in when
   Wikipedia cannot be reached or has asked us to wait. Seconds. */
export const FRESH = {
  search: 86400,
  about: 3600,
  revision: 30 * 86400,
  featured: 6 * 3600,
  picture: 30 * 86400,
};
export const STALE = 7 * 86400;

/* Where Wikimedia serves pictures; the relay fetches a picture from
   these only, at the address its own `about` stored. */
export const PICTURE_HOSTS = new Set(["upload.wikimedia.org", "thumb.wikimedia.org"]);

const MAX_Q = 100;
const LINE_MAX = 8;
const AT_ONCE = 3;
const WAIT_DEFAULT = 60;
const WAIT_MAX = 600;

/* Licenses a picture may carry to be shown: the public domain, CC0, and
   Creative Commons Attribution, with or without ShareAlike. Read from
   the file's own LicenseShortName on Commons or Wikipedia; a non-free
   file (fair use) is never shown, whatever else it says. */
const PICTURE_LICENSE = /^(?:public domain|pd\b.*|cc0(?: 1\.0)?|cc[- ]by(?:-sa)?(?:[- ]\d\.\d)?(?: [a-z]{2,3})?|attribution)$/i;

/* ---------- the address ---------- */

/* What a request asks for: { kind, lang, arg }, or { error } with the
   status to answer. */
export function parseRoute(pathname, searchParams) {
  const m = /^\/wikipedia-api\/([a-z]{2,3})\/(search|about|revision|featured|picture)(?:\/([^/]*))?\/?$/.exec(pathname || "");
  if (!m) return { error: "unknown", status: 404 };
  const lang = m[1];
  if (!LANGS[lang]) return { error: "language", status: 404 };
  const kind = m[2];
  const arg = m[3] == null ? "" : m[3];
  if (kind === "search") {
    if (arg) return { error: "unknown", status: 404 };
    const q = normalQuery(searchParams && searchParams.get("q"));
    if (!q) return { error: "query", status: 400 };
    return { kind, lang, arg: q };
  }
  if (kind === "about" || kind === "picture") {
    if (!/^[1-9]\d{0,11}$/.test(arg)) return { error: "id", status: 400 };
    return { kind, lang, arg };
  }
  if (kind === "revision") {
    if (!/^[1-9]\d{0,11}$/.test(arg)) return { error: "id", status: 400 };
    return { kind, lang, arg };
  }
  if (kind === "featured") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(arg)) return { error: "date", status: 400 };
    return { kind, lang, arg };
  }
  return { error: "unknown", status: 404 };
}

/* The words of a search as they are asked for and filed: trimmed, one
   space between words, in lower case (Wikipedia's search ignores case,
   and one spelling of the words means one copy in the cache). */
export function normalQuery(v) {
  if (typeof v !== "string") return "";
  let s = v.normalize("NFC").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  if (!s) return "";
  if (s.length > MAX_Q) s = s.slice(0, MAX_Q).trim();
  return s;
}

/* A featured date the relay will ask about: today, yesterday or
   tomorrow in UTC, so the cache cannot be filled with every day there
   is. */
export function featuredDateOk(date, nowMs) {
  const t = Date.parse(date + "T00:00:00Z");
  if (Number.isNaN(t)) return false;
  const today = Date.parse(new Date(nowMs).toISOString().slice(0, 10) + "T00:00:00Z");
  return Math.abs(t - today) <= 86400000;
}

/* ---------- Wikipedia's addresses ---------- */

const enc = (s) => encodeURIComponent(s);

/* `base` replaces https://<host> while developing only: a loopback
   relay (scripts/wikipedia-dev.mjs) that asks Wikipedia through the
   development machine's proxy and keeps its answers on disk. */
export function upstream(host, path, base) {
  return base ? `${base.replace(/\/$/, "")}/${host}${path}` : `https://${host}${path}`;
}
export function searchPath(q) {
  return `/w/rest.php/v1/search/page?q=${enc(q)}&limit=10`;
}
export function aboutPath(id) {
  return `/w/api.php?action=query&format=json&formatversion=2&maxlag=5&redirects=1&prop=info%7Crevisions%7Cpageimages%7Cdescription&rvprop=ids%7Ctimestamp&piprop=name&pageids=${enc(id)}`;
}
export function imageInfoPath(file) {
  return `/w/api.php?action=query&format=json&formatversion=2&maxlag=5&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata&iiurlwidth=800&iiextmetadatafilter=LicenseShortName%7CLicenseUrl%7CArtist%7CCredit%7CNonFree%7CAttributionRequired%7CUsageTerms&titles=${enc("File:" + file)}`;
}
export function revisionPath(rev) {
  return `/w/rest.php/v1/revision/${enc(rev)}/html`;
}
export function featuredPath(date) {
  return `/api/rest_v1/feed/featured/${date.replace(/-/g, "/")}`;
}

/* ---------- reading Wikipedia's answers ---------- */

/* Text from a bit of HTML Wikipedia sends in a field (an artist's
   credit, a search excerpt): tags out, entities in, white space closed. */
export function plainText(html) {
  return String(html == null ? "" : html)
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos|nbsp|#39);/gi, (m, e) => {
      const k = e.toLowerCase();
      if (k === "amp") return "&";
      if (k === "lt") return "<";
      if (k === "gt") return ">";
      if (k === "quot") return "\"";
      if (k === "apos" || k === "#39") return "'";
      if (k === "nbsp") return " ";
      const n = k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
      return Number.isFinite(n) && n > 31 && n < 0x110000 ? String.fromCodePoint(n) : " ";
    })
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const short = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const keyOf = (title) => String(title || "").replace(/ /g, "_");

export function readSearch(body) {
  const pages = body && Array.isArray(body.pages) ? body.pages : [];
  const results = [];
  for (const p of pages) {
    if (!p || !Number.isInteger(p.id) || typeof p.title !== "string") continue;
    results.push({
      id: p.id,
      key: typeof p.key === "string" ? p.key : keyOf(p.title),
      title: short(plainText(p.title), 200),
      description: short(plainText(p.description || ""), 200),
    });
    if (results.length >= 10) break;
  }
  return { results };
}

/* The article, from the Action API's query: null when there is no such
   article (no page, a page that is not an article, or a redirect to
   one that is not). */
export function readAbout(body) {
  const q = body && body.query;
  const page = q && Array.isArray(q.pages) ? q.pages[0] : null;
  if (!page || page.missing || page.invalid || page.ns !== 0 || !Number.isInteger(page.pageid)) return null;
  const rev = Array.isArray(page.revisions) && page.revisions[0];
  if (!rev || !Number.isInteger(rev.revid)) return null;
  return {
    id: page.pageid,
    key: keyOf(page.title),
    title: short(plainText(page.title), 200),
    rev: rev.revid,
    at: typeof rev.timestamp === "string" ? rev.timestamp : null,
    description: short(plainText(page.description || ""), 200),
    imageFile: typeof page.pageimage === "string" && page.pageimage ? page.pageimage : null,
  };
}

/* The lead picture, from imageinfo: { picture } when its license allows
   it to be shown, with its credit, or { leftOut } saying why not. */
export function readPicture(body) {
  const q = body && body.query;
  const page = q && Array.isArray(q.pages) ? q.pages[0] : null;
  const info = page && Array.isArray(page.imageinfo) ? page.imageinfo[0] : null;
  if (!info) return { leftOut: "missing" };
  const meta = info.extmetadata || {};
  const val = (k) => (meta[k] && typeof meta[k].value === "string" ? meta[k].value : "");
  const license = plainText(val("LicenseShortName"));
  if (/^true$/i.test(plainText(val("NonFree"))) || !PICTURE_LICENSE.test(license)) return { leftOut: "license" };
  const mime = typeof info.mime === "string" ? info.mime : "";
  if (!/^image\/(jpeg|png|gif|webp|svg\+xml)$/.test(mime)) return { leftOut: "kind" };
  const thumb = typeof info.thumburl === "string" ? info.thumburl : "";
  let host = "";
  try { host = new URL(thumb).hostname; } catch { host = ""; }
  if (!PICTURE_HOSTS.has(host)) return { leftOut: "missing" };
  const page2 = typeof info.descriptionurl === "string" && /^https:\/\/[a-z.]+\.(wikipedia|wikimedia)\.org\//.test(info.descriptionurl) ? info.descriptionurl : null;
  let licenseUrl = plainText(val("LicenseUrl"));
  if (!/^https?:\/\/[^\s"<>]+$/.test(licenseUrl)) licenseUrl = null;
  return {
    picture: {
      file: String(page.title || "").replace(/^File:/, ""),
      width: Number(info.thumbwidth) || null,
      height: Number(info.thumbheight) || null,
      license,
      licenseUrl,
      artist: short(plainText(val("Artist")), 200),
      page: page2,
      thumb,
    },
  };
}

/* The day's featured article from the feed: { date, tfa } with tfa
   null when the day has none yet. */
export function readFeatured(body, date) {
  const t = body && body.tfa;
  if (!t || !Number.isInteger(t.pageid) || !t.titles) return { date, tfa: null };
  return {
    date,
    tfa: {
      id: t.pageid,
      key: typeof t.titles.canonical === "string" ? t.titles.canonical : keyOf(t.title),
      title: short(plainText(t.titles.normalized || t.title || ""), 200),
      description: short(plainText(t.description || ""), 200),
      extract: short(plainText(t.extract || ""), 600),
    },
  };
}

/* The article's namespace and page, from the head of a revision's HTML. */
export function revisionHead(html) {
  const head = String(html || "").slice(0, 8192);
  const ns = /<meta property="mw:pageNamespace" content="(-?\d+)"/.exec(head);
  const id = /<meta property="mw:pageId" content="(\d+)"/.exec(head);
  return { ns: ns ? Number(ns[1]) : null, id: id ? Number(id[1]) : null };
}

/* ---------- the cache ---------- */

export function cacheKey(origin, r) {
  return `${origin}/wikipedia-api/__cache/v1/${r.lang}/${r.kind}/${encodeURIComponent(r.arg)}`;
}

/* How long a featured answer is fresh: until the end of its UTC day
   for today and the days before (yesterday's never changes again), at
   least five minutes, and no more than FRESH.featured. */
export function featuredFresh(date, nowMs) {
  const end = Date.parse(date + "T00:00:00Z") + 86400000;
  const left = Math.floor((end - nowMs) / 1000);
  if (left <= 0) return FRESH.featured;
  return Math.max(300, Math.min(FRESH.featured, left));
}

/* ---------- the handler ---------- */

const BASE = {
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
  "Referrer-Policy": "no-referrer",
};

function answer(status, body, type, extra) {
  const h = new Headers(BASE);
  h.set("Content-Type", type);
  for (const [k, v] of Object.entries(extra || {})) h.set(k, v);
  return new Response(body, { status, headers: h });
}
export function jsonAnswer(status, value, extra) {
  return answer(status, JSON.stringify(value), "application/json; charset=utf-8", { "Cache-Control": "no-store", ...(extra || {}) });
}
const failure = (status, error, extra) => jsonAnswer(status, { error }, extra);

/* Per instance: when Wikipedia last asked us to wait, and the line of
   requests waiting to go to it. */
export function makeState() {
  return { waitUntilMs: 0, active: 0, line: [] };
}

class Busy extends Error {
  constructor(retryAfter) { super("busy"); this.retryAfter = retryAfter; }
}
class Missing extends Error {
  constructor() { super("missing"); }
}

/* opts: { fetch, cache (a Cache, or null), now() -> ms, waitUntil(p),
   state (makeState()), base (development upstream, or ""), origin } */
export function makeHandler(opts) {
  const o = opts || {};
  const now = o.now || (() => Date.now());
  const state = o.state || makeState();
  const cache = o.cache || null;
  const later = o.waitUntil || ((p) => { if (p && p.catch) p.catch(() => {}); });

  async function turn(fn) {
    if (state.active >= AT_ONCE) {
      if (state.line.length >= LINE_MAX) throw new Busy(5);
      await new Promise((resolve) => state.line.push(resolve));
    }
    state.active++;
    try { return await fn(); } finally {
      state.active--;
      const next = state.line.shift();
      if (next) next();
    }
  }

  /* One request to Wikipedia, in line, with the waiting rule. */
  async function ask(url, accept) {
    const t = now();
    if (t < state.waitUntilMs) throw new Busy(Math.ceil((state.waitUntilMs - t) / 1000));
    return turn(async () => {
      let res;
      try {
        res = await o.fetch(url, {
          method: "GET",
          headers: { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT, Accept: accept },
          redirect: "follow",
        });
      } catch {
        throw new Busy(0);
      }
      if (res.status === 429 || res.status === 503) {
        let wait = parseInt(res.headers.get("Retry-After") || "", 10);
        if (!Number.isFinite(wait) || wait <= 0) wait = WAIT_DEFAULT;
        wait = Math.min(WAIT_MAX, wait);
        state.waitUntilMs = Math.max(state.waitUntilMs, now() + wait * 1000);
        throw new Busy(wait);
      }
      if (res.status === 404) throw new Missing();
      if (!res.ok) throw new Busy(0);
      return res;
    });
  }
  async function askJson(url) {
    const res = await ask(url, "application/json");
    let body;
    try { body = await res.json(); } catch { throw new Busy(0); }
    /* The Action API answers a lagged database with 200 and an error. */
    if (body && body.error) {
      if (body.error.code === "maxlag") {
        state.waitUntilMs = Math.max(state.waitUntilMs, now() + 5000);
        throw new Busy(5);
      }
      throw new Busy(0);
    }
    return body;
  }

  /* A copy from the cache: { res, fresh } or null. */
  async function fromCache(key, fresh) {
    if (!cache) return null;
    let hit = null;
    try { hit = await cache.match(key); } catch { hit = null; }
    if (!hit) return null;
    const at = Number(hit.headers.get("X-GT-At")) || 0;
    const age = (now() - at) / 1000;
    if (age > fresh + STALE) return null;
    return { res: hit, fresh: age <= fresh };
  }
  function keep(key, body, type, fresh, extra) {
    if (!cache) return;
    const h = new Headers({ "Content-Type": type, "Cache-Control": `public, max-age=${fresh + STALE}`, "X-GT-At": String(now()), ...(extra || {}) });
    later(cache.put(key, new Response(body, { status: 200, headers: h })).catch(() => {}));
  }

  /* The stored form of each kind, made fresh from Wikipedia. */
  const base = o.base || "";
  async function make(r) {
    const host = LANGS[r.lang].host;
    if (r.kind === "search") {
      const v = readSearch(await askJson(upstream(host, searchPath(r.arg), base)));
      return { body: JSON.stringify({ lang: r.lang, q: r.arg, ...v }), type: "application/json; charset=utf-8" };
    }
    if (r.kind === "about") {
      const a = readAbout(await askJson(upstream(host, aboutPath(r.arg), base)));
      if (!a) throw new Missing();
      let pic = { leftOut: "none" };
      if (a.imageFile) {
        try { pic = readPicture(await askJson(upstream(host, imageInfoPath(a.imageFile), base))); }
        catch (e) { if (e instanceof Busy) pic = { leftOut: "unreachable" }; else pic = { leftOut: "missing" }; }
      }
      const { imageFile, ...rest } = a;
      return { body: JSON.stringify({ lang: r.lang, ...rest, picture: pic.picture || null, pictureLeftOut: pic.picture ? null : pic.leftOut }), type: "application/json; charset=utf-8" };
    }
    if (r.kind === "revision") {
      const res = await ask(upstream(host, revisionPath(r.arg), base), "text/html");
      const html = await res.text();
      const head = revisionHead(html);
      if (head.ns !== 0) throw new Missing();
      return { body: html, type: "text/html; charset=utf-8" };
    }
    if (r.kind === "featured") {
      const v = readFeatured(await askJson(upstream(host, featuredPath(r.arg), base)), r.arg);
      return { body: JSON.stringify({ lang: r.lang, ...v }), type: "application/json; charset=utf-8" };
    }
    throw new Missing();
  }

  function freshFor(r) {
    return r.kind === "featured" ? featuredFresh(r.arg, now()) : FRESH[r.kind];
  }

  /* An answer for the browser, from what is stored. */
  function out(r, body, type, from) {
    const extra = { "X-GT-Cache": from };
    if (r.kind === "revision") {
      /* Wikipedia's HTML on this site's address, inert: opened as a page
         it runs nothing and loads nothing. */
      return answer(200, body, type, { ...extra, "Cache-Control": "no-store", "Content-Security-Policy": "sandbox; default-src 'none'" });
    }
    if (r.kind === "about") {
      /* The picture's address on Wikimedia stays here: the browser asks
         for /picture/<id>, never for Wikimedia. */
      let v = null;
      try { v = JSON.parse(body); } catch { v = null; }
      if (v && v.picture) { const { thumb, ...pic } = v.picture; v.picture = pic; body = JSON.stringify(v); }
    }
    return answer(200, body, type, { ...extra, "Cache-Control": "no-store" });
  }

  /* What is stored for a request, fresh from the cache, made now, or a
     copy past its time when Wikipedia cannot answer: { body, type, from }.
     Throws Missing, or Busy when there is nothing to stand in. */
  async function obtain(r, origin) {
    const key = cacheKey(origin, r);
    const fresh = freshFor(r);
    const copy = await fromCache(key, fresh);
    if (copy && copy.fresh) return { body: await copy.res.text(), type: copy.res.headers.get("Content-Type"), from: "hit" };
    try {
      const made = await make(r);
      keep(key, made.body, made.type, fresh);
      return { ...made, from: "miss" };
    } catch (e) {
      if (e instanceof Missing) throw e;
      if (copy) return { body: await copy.res.text(), type: copy.res.headers.get("Content-Type"), from: "stale" };
      throw e instanceof Busy ? e : new Busy(0);
    }
  }
  const fail = (e) => {
    if (e instanceof Missing) return failure(404, "missing");
    const wait = e instanceof Busy ? e.retryAfter : 0;
    return failure(503, "unreachable", wait > 0 ? { "Retry-After": String(wait) } : {});
  };

  async function serve(r, origin) {
    try {
      const got = await obtain(r, origin);
      return out(r, got.body, got.type, got.from);
    } catch (e) { return fail(e); }
  }

  /* The lead picture: only the one its article's stored `about` names
     and allows, so this is never a way to fetch any address at all. */
  async function picture(r, origin) {
    const key = cacheKey(origin, r);
    const copy = await fromCache(key, FRESH.picture);
    const send = async (res, from) => answer(200, await res.arrayBuffer(), res.headers.get("Content-Type") || "image/jpeg", { "X-GT-Cache": from, "Cache-Control": "private, max-age=2592000" });
    if (copy && copy.fresh) return send(copy.res, "hit");
    let thumb = "";
    try {
      const got = await obtain({ kind: "about", lang: r.lang, arg: r.arg }, origin);
      const v = JSON.parse(got.body);
      thumb = v && v.picture && typeof v.picture.thumb === "string" ? v.picture.thumb : "";
    } catch (e) {
      if (copy) return send(copy.res, "stale");
      return fail(e);
    }
    if (!thumb) return failure(404, "missing");
    try {
      const at = new URL(thumb);
      if (!PICTURE_HOSTS.has(at.hostname)) return failure(404, "missing");
      const res = await ask(upstream(at.hostname, at.pathname, base), "image/*");
      const type = (res.headers.get("Content-Type") || "").split(";")[0].trim();
      if (!/^image\/(jpeg|png|gif|webp|svg\+xml)$/.test(type)) return failure(404, "missing");
      const bytes = await res.arrayBuffer();
      if (cache) {
        const h = new Headers({ "Content-Type": type, "Cache-Control": `public, max-age=${FRESH.picture + STALE}`, "X-GT-At": String(now()) });
        later(cache.put(key, new Response(bytes, { status: 200, headers: h })).catch(() => {}));
      }
      const h = { "X-GT-Cache": "miss", "Cache-Control": "private, max-age=2592000" };
      /* An SVG on this site's address is inert too. */
      if (type === "image/svg+xml") h["Content-Security-Policy"] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
      return answer(200, bytes, type, h);
    } catch (e) {
      if (copy) return send(copy.res, "stale");
      return fail(e);
    }
  }

  return async function handle(request) {
    if (request.method !== "GET" && request.method !== "HEAD") return failure(405, "method", { Allow: "GET, HEAD" });
    const url = new URL(request.url);
    const r = parseRoute(url.pathname, url.searchParams);
    if (r.error) return failure(r.status, r.error);
    if (r.kind === "featured" && !featuredDateOk(r.arg, now())) return failure(400, "date");
    const origin = o.origin || url.origin;
    if (r.kind === "picture") return picture(r, origin);
    return serve(r, origin);
  };
}
