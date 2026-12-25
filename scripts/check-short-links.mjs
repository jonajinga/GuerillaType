/* Short links: a shared run of a public text kept on this site, so its
   link can be guerillatype.com/s/<code> (the owner's decision of
   1 November 2026; TODO.md, section 1).

   The Pages Functions (functions/s/index.js and functions/s/[code].js)
   are tested by importing them, with a fake KV store and a fake ASSETS
   binding, in this process: no wrangler, no network. The browser half
   runs against a server this file starts, which serves _site and hands
   /s and /s/* to those same handlers, so the share flow meets the real
   Function code and a store whose state the gate controls (bound,
   absent, failing, or a static host with no Functions at all).

   What must hold:

     A. The rule (lib/og/short-run.js shortable): a words run with its
        text and a quote run with its replay may be kept; a run of your
        own text, words beside a public id, words for a mode that is not
        a word list, a log with nothing to say what was typed, a link
        with nothing to keep, and a bad query may not.
     B. Create (POST /s/): a good run is kept under a ten-character code
        for 365 days, and the record is {v, q, f, h} and nothing else (no
        address, no cookie, no agent, even when the request carries
        them), h being the SHA-256 of the token handed back. Rejected:
        a body that is not JSON, too big (declared or actual), extra or
        missing fields, a query not in canonical form, a fragment key
        that is not one of six, a key twice, a settings mask out of
        range, both r and ru, a log that does not decode or inflates
        past 256 KB, own text, and another site's page. No store, or a
        store whose write fails: 503. Two hundred codes are all different.
     C. Open (GET /s/<code>): a browser's navigation is a 302 to
        /r/?<query>#<fragment>&s=<code>; anything else (a link preview)
        gets 200 with the long link's own title, description and
        pre-rendered card, og:url at the short link, and a refresh to
        the replay; HEAD answers the same with no body. Unknown,
        malformed and expired codes get the expired page with a 404.
        Nothing is cacheable; everything is noindex.
     D. Delete (DELETE /s/<code>): a wrong token is refused and the run
        stays; the right one deletes it at once; again is a 404.
     E. In the browser, on a computer: one press on a words run copies
        /s/<code>, the sheet shows the link, says what it is and offers
        Delete this link. The request sent exactly {q, f}, the long
        link split at its "#", with no cookie. Pressing Share again
        reuses the code: no second request.
     F. The short link opened in a new browser lands on /r/ with the
        whole run: the same text, the replay ready with every keystroke,
        Type this test offered and working. Share this there hands on
        the same short link and asks for nothing.
     G. The stats page (its Runs and bests report, where the list of
        runs is) shows the run's short link with Delete link;
        deleting it removes the run from the store, the line goes, and
        the link then opens the expired page, which says so and what to
        do. Delete this link in the sheet does the same and leaves the
        long link to copy.
     H. A run of your own text never makes a request with the text: no
        POST to /s/, and its long link is what is copied.
     I. No store, a failing store, and a static host: Share copies the
        long link, says nothing about short links, and throws nothing.
        The browser asks HEAD /s/ first, with nothing in the request; with
        no store bound, or no Functions, the run is sent nowhere at all.
     J. On a phone, one tap hands the system share menu the short link.
     K. Analytics hear no url, no code and no text.
     L. The other links (open duels, part two): /d/<code> and /f/<code>
        give a person's browser the page as built and ask nothing; a
        link preview gets the maker's handle (and, for a duel, speed)
        from the account service, cached for five minutes, and an
        unknown or closed code the site's default preview
        (scripts/lib/link-previews.mjs).

   Screenshots go to audit/short-links/ (git-ignored).

   Usage:
     OG_SKIP=1 npm run build
     npm run short-links          (own server on 8782; PORT= to move it)
*/
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { pressShare } from "./lib/test-bar.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";

const PORT = Number(process.env.PORT) || 8782;
const ROOT = resolve("_site");
const SHOTS = resolve("audit/short-links");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
const abort = (msg) => {
  chk(false, msg);
  console.log("\nRUN ABORTED — the counts below are partial.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
};
process.on("unhandledRejection", (err) => abort(`unhandled rejection — ${err && err.stack ? err.stack.split("\n").slice(0, 3).join(" | ") : err}`));

let rules, sMetaMod, rMetaMod, codec, createFn, openFn;
try {
  rules = await import("../lib/og/short-run.js");
  sMetaMod = await import("../lib/og/s-meta.js");
  rMetaMod = await import("../lib/og/r-meta.js");
  codec = await import("../src/assets/js/share/codec.js");
  createFn = await import("../functions/s/index.js");
  openFn = await import("../functions/s/[code].js");
} catch (e) {
  abort(`the short-link modules are missing — ${e && e.message ? e.message : e}`);
}

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/* ---------------------------------------------------------------- fakes
   A KV namespace with the parts the Functions use, an expiry that
   honours expirationTtl against a clock the gate can move, and a mode:
   "on", "failing" (every write and delete throws, as when the day's
   allowance is spent) or "absent" (no binding at all). */
const store = new Map();
let clockOffset = 0;
const now = () => Date.now() + clockOffset;
const kvCalls = [];
let kvMode = "on";
const KV = {
  async put(key, value, opts = {}) {
    kvCalls.push({ op: "put", key, opts });
    if (kvMode === "failing") throw new Error("KV put failed: 429 Too Many Requests");
    store.set(key, { value, expiresAt: opts.expirationTtl ? now() + opts.expirationTtl * 1000 : null });
  },
  async get(key, opts) {
    kvCalls.push({ op: "get", key });
    const e = store.get(key);
    if (!e) return null;
    if (e.expiresAt && e.expiresAt <= now()) { store.delete(key); return null; }
    const t = typeof opts === "string" ? opts : opts && opts.type;
    return t === "json" ? JSON.parse(e.value) : e.value;
  },
  async delete(key) {
    kvCalls.push({ op: "delete", key });
    if (kvMode === "failing") throw new Error("KV delete failed");
    store.delete(key);
  },
};

try { await stat(join(ROOT, "s", "index.html")); } catch {
  abort("the site is built with the expired-link page — run `OG_SKIP=1 npm run build` first");
}
const missingPage = await readFile(join(ROOT, "s", "index.html"), "utf8");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8", ".ttf": "font/ttf",
  ".wasm": "application/wasm", ".webmanifest": "application/manifest+json",
};
async function staticFile(pathname) {
  let file = join(ROOT, normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, ""));
  try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); }
  catch { if (!extname(file)) file += ".html"; }
  const body = await readFile(file);
  return new Response(body, { status: 200, headers: { "content-type": TYPES[extname(file)] || "application/octet-stream" } });
}
const ASSETS = {
  async fetch(req) {
    try { return await staticFile(new URL(typeof req === "string" ? req : req.url).pathname); }
    catch { return new Response("not found", { status: 404 }); }
  },
};
const envNow = () => ({ ...(kvMode === "absent" ? {} : { SHORT_RUNS: KV }), ASSETS });

/* The request a Function sees. Built the way the Workers runtime would:
   method, absolute url, headers, body. */
function fnContext(request) {
  return { request, env: envNow(), params: {}, next: async () => ASSETS.fetch(request) };
}

/* ---------------------------------------------------------------- A */
console.log("\nA. the rule: which runs may be kept");
const LOG = "the quick brown fox".split("").map((c, i) => [c, i ? 70 + (i % 5) * 9 : 0]);
const packedR = await codec.packLog(LOG, { quantum: 1 });
const WORDS_Q = "v=1&wpm=60&raw=62&acc=98&con=80&dur=4&n=19&err=0&w=4&mode=words&lang=en-1k&d=2026-11-01";
const QUOTE_Q = "v=1&wpm=55&raw=57&acc=97&con=78&dur=12&n=60&err=2&mode=quote&d=2026-11-01&src=q%3Aq-emerson-friend";
const CUSTOM_Q = "v=1&wpm=50&raw=52&acc=96&con=70&dur=10&n=40&err=1&mode=custom&d=2026-11-01";
const frag = (o) => { const p = new URLSearchParams(); for (const [k, v] of Object.entries(o)) p.set(k, v); return p.toString(); };
const WORDS_F = frag({ v: "1", t: "the quick brown fox", o: "4", [packedR.key]: packedR.value });
const QUOTE_F = frag({ v: "1", [packedR.key]: packedR.value });
const RULES = [
  [true, "a words run with its words and replay", WORDS_Q, WORDS_F],
  [true, "a quote run with its replay and no words", QUOTE_Q, QUOTE_F],
  [false, "a run of your own text (mode custom)", CUSTOM_Q, frag({ v: "1", t: "my secret diary" })],
  [false, "words beside a public id", QUOTE_Q, frag({ v: "1", t: "to be or not", [packedR.key]: packedR.value })],
  [false, "words for a mode that is not a word list", WORDS_Q.replace("mode=words", "mode=book").replace("&w=4", ""), frag({ v: "1", t: "some words" })],
  [false, "words with no mode at all", WORDS_Q.replace("&w=4&mode=words&lang=en-1k", ""), frag({ v: "1", t: "some words" })],
  [false, "a keystroke log with nothing to say what was typed", WORDS_Q, frag({ v: "1", [packedR.key]: packedR.value })],
  [false, "nothing after the # worth keeping", QUOTE_Q, "v=1&o=4"],
  [false, "a query the validator refuses", "v=1&wpm=9999", WORDS_F],
  [false, "a fragment key that is not one of six", WORDS_Q, WORDS_F + "&x=1"],
];
for (const [want, label, q, f] of RULES) {
  const got = rules.shortable(q, f);
  chk(got.ok === want, `A. ${want ? "kept" : "refused"}: ${label}`, got.ok ? "" : got.why);
}
chk(rules.CODE_RE.test(rules.randomString(10)) && rules.TOKEN_RE.test(rules.randomString(24)),
  "A. codes and tokens are letters and digits, 10 and 24 long");
{
  /* Without modulo bias: feed the generator bytes 248..255 (to be
     skipped) followed by a known byte, and see only the known byte used. */
  let calls = 0;
  const rand = (a) => { calls++; a.fill(calls === 1 ? 250 : 61); return a; };
  const s = rules.randomString(10, rand);
  chk(s === "z".repeat(10), "A. bytes from 248 up are thrown away rather than folded into the alphabet", s);
}

/* ---------------------------------------------------------------- B */
console.log("\nB. making a short link: POST /s/");
const ORIGIN_T = "https://gt.test";
function post(body, { headers = {}, raw = null, origin = ORIGIN_T } = {}) {
  const h = { "Content-Type": "application/json", ...headers };
  if (origin) h.Origin = origin;
  return createFn.onRequestPost(fnContext(new Request(`${ORIGIN_T}/s/`, {
    method: "POST", headers: h, body: raw != null ? raw : JSON.stringify(body),
  })));
}
store.clear();
let made;
{
  const res = await post({ q: WORDS_Q, f: WORDS_F }, {
    headers: { "CF-Connecting-IP": "203.0.113.9", Cookie: "gt_session=abc", "User-Agent": "Mozilla/5.0 GateBrowser" },
  });
  made = await res.json().catch(() => ({}));
  chk(res.status === 201, "B. a words run is kept", `${res.status} ${JSON.stringify(made)}`);
  chk(rules.CODE_RE.test(made.code || "") && rules.TOKEN_RE.test(made.token || ""), "B. the answer is a ten-character code and a 24-character token", `${made.code} ${made.token}`);
  const exp = Date.parse(made.expires || "");
  const days = Math.round((exp - Date.now()) / 86400000);
  chk(days >= 364 && days <= 366, "B. it expires in a year", `${made.expires} (${days} days)`);
  const put = kvCalls.filter((c) => c.op === "put").pop();
  chk(put && put.key === `run:${made.code}` && put.opts.expirationTtl === 365 * 86400, "B. stored under run:<code> with a 365-day expirationTtl", put && `${put.key} ttl=${put.opts.expirationTtl}`);
  const rec = JSON.parse((store.get(`run:${made.code}`) || {}).value || "{}");
  chk(Object.keys(rec).sort().join(",") === "f,h,q,v", "B. the record is {v, q, f, h} and nothing else", Object.keys(rec).join(","));
  chk(rec.q === WORDS_Q && rec.f === WORDS_F, "B. q and f are the long link's own two halves");
  chk(rec.h === sha256(made.token) && !JSON.stringify(rec).includes(made.token), "B. only the token's SHA-256 is kept, never the token");
  const recText = JSON.stringify(rec);
  chk(!/203\.0\.113\.9|gt_session|GateBrowser|Mozilla/.test(recText), "B. no address, cookie or browser is stored, though the request carried all three");
  chk(res.headers.get("cache-control") === "no-store" && /noindex/.test(res.headers.get("x-robots-tag") || ""), "B. the answer is no-store and noindex");
}
{
  const res = await post({ q: QUOTE_Q, f: QUOTE_F });
  chk(res.status === 201, "B. a quote run (public id, replay, no words) is kept", String(res.status));
}
{
  /* The stored fragment is the codec's own order, whatever order came. */
  const res = await post({ q: WORDS_Q, f: frag({ [packedR.key]: packedR.value, o: "4", t: "the quick brown fox", v: "1" }) });
  const b = await res.json().catch(() => ({}));
  const rec = JSON.parse((store.get(`run:${b.code}`) || {}).value || "{}");
  chk(res.status === 201 && rec.f === WORDS_F, "B. a fragment in another order is stored in the codec's order", rec.f && rec.f.slice(0, 40));
}
const bigLog = Array.from({ length: 160000 }, () => ["a", 0]);
const bomb = await codec.packLog(bigLog, { quantum: 1 });
const BAD = [
  ["a body that is not JSON", { raw: "q=1&f=2", headers: { "Content-Type": "application/x-www-form-urlencoded" } }, null, 415],
  ["JSON that does not parse", { raw: "{not json" }, null, 400],
  ["a body over 10 KB, declared", { raw: "x".repeat(20), headers: { "Content-Length": "20000" } }, null, 413],
  ["a body over 10 KB, undeclared", { raw: JSON.stringify({ q: WORDS_Q, f: WORDS_F, pad: "x".repeat(12000) }) }, null, 413],
  ["an extra field", {}, { q: WORDS_Q, f: WORDS_F, name: "me" }, 422],
  ["a missing field", {}, { q: WORDS_Q }, 422],
  ["a field that is not a string", {}, { q: WORDS_Q, f: 7 }, 422],
  ["an array", {}, [WORDS_Q, WORDS_F], 422],
  ["a query with an extra key", {}, { q: WORDS_Q + "&utm_source=x", f: WORDS_F }, 422],
  ["a query out of canonical order", {}, { q: "v=1&raw=62&wpm=60&acc=98&con=80&dur=4&n=19&err=0&w=4&mode=words&lang=en-1k&d=2026-11-01", f: WORDS_F }, 422],
  ["a fragment key that is not one of six", {}, { q: WORDS_Q, f: WORDS_F + "&name=me" }, 422],
  ["a fragment key twice", {}, { q: WORDS_Q, f: WORDS_F + "&t=again" }, 422],
  ["a fragment version that is not 1", {}, { q: WORDS_Q, f: WORDS_F.replace("v=1", "v=2") }, 422],
  ["a settings mask out of range", {}, { q: WORDS_Q, f: WORDS_F.replace("o=4", "o=999") }, 422],
  ["both r and ru", {}, { q: WORDS_Q, f: WORDS_F + (packedR.key === "r" ? "&ru=AQE" : "&r=AQE") }, 422],
  ["a log that does not decode", {}, { q: WORDS_Q, f: frag({ v: "1", t: "the quick", r: "!!!notbase64" }) }, 422],
  ["a log whose bytes are not a log", {}, { q: WORDS_Q, f: frag({ v: "1", t: "the quick", ru: "AAAA" }) }, 422],
  [`a log that inflates past 256 KB (${bomb.value.length} characters in the link, ${codec.encodeLog(bigLog).length} bytes inflated)`, {}, { q: WORDS_Q, f: frag({ v: "1", t: "a b c", [bomb.key]: bomb.value }) }, 422],
  ["a run of your own text", {}, { q: CUSTOM_Q, f: frag({ v: "1", t: "my secret diary" }) }, 422],
  ["words beside a public id", {}, { q: QUOTE_Q, f: frag({ v: "1", t: "to be or not" }) }, 422],
  ["a fragment past 8,192 characters", {}, { q: WORDS_Q, f: frag({ v: "1", t: "word ".repeat(1700) }) }, 422],
];
for (const [label, opts, body, want] of BAD) {
  const before = store.size;
  const res = await post(body, opts);
  chk(res.status === want && store.size === before, `B. refused: ${label}`, `${res.status} (want ${want}), ${store.size - before} stored`);
}
{
  const before = store.size;
  const res = await post({ q: WORDS_Q, f: WORDS_F }, { origin: "https://evil.example" });
  chk(res.status === 403 && store.size === before, "B. refused: a request from another site's page", String(res.status));
}
{
  kvMode = "absent";
  const res = await post({ q: WORDS_Q, f: WORDS_F });
  chk(res.status === 503, "B. no store bound: 503, and the browser will share the long link", String(res.status));
  kvMode = "failing";
  const res2 = await post({ q: WORDS_Q, f: WORDS_F });
  chk(res2.status === 503, "B. a store whose write fails (the day's writes spent): 503", String(res2.status));
  kvMode = "on";
}
{
  const codes = new Set();
  for (let i = 0; i < 200; i++) {
    const r = await post({ q: WORDS_Q, f: WORDS_F });
    codes.add((await r.json()).code);
  }
  chk(codes.size === 200, "B. two hundred links, two hundred different codes", String(codes.size));
}

/* ---------------------------------------------------------------- C */
console.log("\nC. opening a short link: GET /s/<code>");
const openReq = (code, headers = {}, method = "GET") => new Request(`${ORIGIN_T}/s/${code}`, { method, headers });
const browserNav = { "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Dest": "document", "Sec-Fetch-Site": "none" };
{
  const res = await openFn.onRequestGet(fnContext(openReq(made.code, browserNav)));
  const loc = res.headers.get("location") || "";
  const want = `${ORIGIN_T}/r/?${WORDS_Q}#${WORDS_F}&s=${made.code}`;
  chk(res.status === 302 && loc === want, "C. a browser is sent to /r/ with the whole run after the # and the code at its end", `${res.status} ${loc.slice(0, 90)}`);
  chk(res.headers.get("cache-control") === "no-store", "C. and the redirect is not cached, so a deleted link stops working");
}
{
  const res = await openFn.onRequestGet(fnContext(openReq(made.code, { "User-Agent": "facebookexternalhit/1.1" })));
  const html = await res.text();
  const meta = rMetaMod.rMeta(WORDS_Q, { origin: ORIGIN_T });
  const tag = (re) => { const m = html.match(re); return m ? m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">") : null; };
  chk(res.status === 200 && /text\/html/.test(res.headers.get("content-type") || ""), "C. a link preview gets a page", String(res.status));
  chk(tag(/<title>([^<]*)<\/title>/) === meta.title && tag(/property="og:title" content="([^"]*)"/) === meta.title, "C. with the long link's own title", meta.title);
  chk(tag(/property="og:description" content="([^"]*)"/) === meta.description, "C. and its description");
  chk(tag(/property="og:image" content="([^"]*)"/) === meta.image && /\/og\/run\/words\.png$/.test(meta.image), "C. and its pre-rendered result card, the words card (release 218)", meta.image);
  chk(tag(/name="twitter:card" content="([^"]*)"/) === "summary_large_image" && tag(/name="twitter:image" content="([^"]*)"/) === meta.image, "C. a large card on X too");
  chk(tag(/property="og:url" content="([^"]*)"/) === `${ORIGIN_T}/s/${made.code}`, "C. og:url is the short link itself");
  chk(tag(/http-equiv="refresh" content="0; url=([^"]*)"/) === `${ORIGIN_T}/r/?${WORDS_Q}#${WORDS_F}&s=${made.code}`, "C. and a refresh to the replay, for anything that follows one");
  chk(/noindex/.test(tag(/name="robots" content="([^"]*)"/) || "") && /noindex/.test(res.headers.get("x-robots-tag") || ""), "C. noindex, in the page and the header");
  const metaBlock = html.split("<body>")[0].replace(/http-equiv="refresh"[^>]*>/, "");
  chk(!metaBlock.includes("the quick brown") && !metaBlock.includes(packedR.value.slice(0, 16)), "C. no word of the run and no keystroke is in any preview tag");
}
{
  const res = await openFn.onRequestHead(fnContext(openReq(made.code, {}, "HEAD")));
  chk(res.status === 200 && (await res.text()) === "", "C. HEAD answers the same, with no body", String(res.status));
}
for (const [label, code] of [["an unknown code", "AAAAAAAAAA"], ["a malformed code", "abc"], ["a code with a dot", "abcdefghi."]]) {
  const res = await openFn.onRequestGet(fnContext(openReq(code, browserNav)));
  const body = await res.text();
  chk(res.status === 404 && body === missingPage, `C. ${label}: the expired page, with a 404`, `${res.status}`);
}
{
  const r = await post({ q: QUOTE_Q, f: QUOTE_F });
  const old = await r.json();
  clockOffset = 366 * 86400000;
  const res = await openFn.onRequestGet(fnContext(openReq(old.code, browserNav)));
  chk(res.status === 404 && (await res.text()) === missingPage, "C. a year and a day later the link has expired: the same page, a 404", String(res.status));
  clockOffset = 0;
}
{
  kvMode = "absent";
  const res = await openFn.onRequestGet(fnContext(openReq(made.code, browserNav)));
  chk(res.status === 404, "C. with no store bound, every code is the expired page", String(res.status));
  kvMode = "on";
}
chk(/This link has expired or never existed/.test(missingPage) && /Ask whoever sent it for a new link/.test(missingPage), "C. the expired page says what happened and what to do");
{
  const robots = (missingPage.match(/<meta\b[^>]*\bname="?robots"?[^>]*>/) || [""])[0];
  chk(/noindex/.test(robots), "C. and it is noindex", robots);
}

/* ---------------------------------------------------------------- D */
console.log("\nD. deleting a short link: DELETE /s/<code>");
const del = (code, token, origin = ORIGIN_T) => openFn.onRequestDelete(fnContext(new Request(`${ORIGIN_T}/s/${code}`, {
  method: "DELETE", headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) }, body: JSON.stringify({ token }),
})));
{
  const r = await post({ q: WORDS_Q, f: WORDS_F });
  const m = await r.json();
  const wrong = await del(m.code, "x".repeat(24));
  chk(wrong.status === 403 && store.has(`run:${m.code}`), "D. a wrong token is refused, and the run stays", String(wrong.status));
  const bad = await del(m.code, "short");
  chk(bad.status === 400 && store.has(`run:${m.code}`), "D. a token of the wrong shape is refused", String(bad.status));
  const cross = await del(m.code, m.token, "https://evil.example");
  chk(cross.status === 403 && store.has(`run:${m.code}`), "D. another site's page cannot delete it", String(cross.status));
  const ok = await del(m.code, m.token);
  chk(ok.status === 204 && !store.has(`run:${m.code}`), "D. the right token deletes the run at once", String(ok.status));
  const open2 = await openFn.onRequestGet(fnContext(openReq(m.code, browserNav)));
  chk(open2.status === 404, "D. and the link opens the expired page", String(open2.status));
  const again = await del(m.code, m.token);
  chk(again.status === 404, "D. deleting it again is a 404", String(again.status));
  kvMode = "absent";
  const none = await del(m.code, m.token);
  chk(none.status === 503, "D. no store bound: 503", String(none.status));
  kvMode = "on";
}

/* The other links the site shares (open duels, part two): an open
   duel's /d/<code> and a friend invite's /f/<code> preview from the
   account service's public facts, only for a link preview, by the same
   rule as /s/ (scripts/lib/link-previews.mjs says what must hold). */
console.log("\nL. the previews of /d/ and /f/ links");
{
  const { checkPreviews, builtShell } = await import("./lib/link-previews.mjs");
  await checkPreviews(chk, "d", { label: "L. /d/: " });
  await checkPreviews(chk, "f", { label: "L. /f/: " });
  const real = builtShell("d");
  if (real) await checkPreviews(chk, "d", { label: "L. /d/, the built page: ", shell: real.replace(/(<meta\b[^>]*\bname=["']?gt-api["']?[^>]*\bcontent=)(?:"[^"]*"|'[^']*'|[^\s>]+)|(<meta\b[^>]*\bcontent=)(?:"[^"]*"|'[^']*'|[^\s>]+)([^>]*\bname=["']?gt-api)/i, (m, a, b, c) => (a ? `${a}"https://api.example.test"` : `${b}"https://api.example.test"${c}`)) });
}

/* ---------------------------------------------------------------- server */
/* What the browser half meets: _site, with /s and /s/* answered by the
   Functions above. `hostMode` "functions" is Cloudflare with Functions;
   "static" is a host with none, where /s/ is only a file. */
let hostMode = "functions";
const posts = [];
const probes = [];   // HEAD /s/: "is there a store?"
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    const isS = url.pathname === "/s" || url.pathname === "/s/" || url.pathname.startsWith("/s/");
    let out;
    if (isS && hostMode === "functions") {
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
      const request = new Request(url.toString(), {
        method: req.method, headers,
        body: ["GET", "HEAD"].includes(req.method) ? undefined : body,
      });
      const ctx = fnContext(request);
      if (url.pathname === "/s" || url.pathname === "/s/") {
        if (req.method === "POST") { posts.push({ body: body.toString("utf8"), headers: req.headers }); out = await createFn.onRequestPost(ctx); }
        else if (req.method === "HEAD") { probes.push(1); out = await createFn.onRequestHead(ctx); }
        else if (req.method === "GET") out = await createFn.onRequestGet(ctx);
        else out = new Response("method", { status: 405 });
      } else if (req.method === "GET") out = await openFn.onRequestGet(ctx);
      else if (req.method === "HEAD") out = await openFn.onRequestHead(ctx);
      else if (req.method === "DELETE") out = await openFn.onRequestDelete(ctx);
      else out = new Response("method", { status: 405 });
    } else {
      if (isS && req.method === "POST") posts.push({ body: body.toString("utf8"), headers: req.headers });
      if ((url.pathname === "/s" || url.pathname === "/s/") && req.method === "HEAD") probes.push(1);
      if (req.method !== "GET" && req.method !== "HEAD") out = new Response("not here", { status: 405 });
      else out = await staticFile(url.pathname).catch(() => new Response("not found", { status: 404 }));
    }
    const h = {};
    out.headers.forEach((v, k) => { h[k] = v; });
    res.writeHead(out.status, h);
    res.end(out.body ? Buffer.from(await out.arrayBuffer()) : undefined);
  } catch (e) {
    res.writeHead(500, { "content-type": "text/plain" });
    res.end(String(e && e.stack || e));
  }
});
await new Promise((ok, no) => { server.on("error", no); server.listen(PORT, "127.0.0.1", ok); }).catch((e) => {
  abort(`could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
});
const B = `http://127.0.0.1:${PORT}`;
{
  const served = await fetch(B + "/assets/js/share/share.js").then((r) => r.text()).catch(() => "");
  chk(/data-share-delete/.test(served) && /short-link\.js/.test(served), `the server on ${PORT} is this build, with short links in it`);
  if (!/data-share-delete/.test(served)) { server.close(); abort("stale build"); }
}
await mkdir(SHOTS, { recursive: true }).catch(() => {});

const browser = await chromium.launch();
/* Every analytics event, from every page, handed to this process as it
   happens, so a page that is left does not take its events with it. */
const gateEvents = [];
const EVENTS = () => {
  window.__ttEvents = [];
  window.umami = { track: (name, props) => {
    const e = { name, props: props || {} };
    window.__ttEvents.push(e);
    try { if (window.__gateEvent) window.__gateEvent(e); } catch {}
  } };
};
const SHARE_STUB = () => {
  window.__shares = [];
  Object.defineProperty(navigator, "share", { value: async (d) => { window.__shares.push({ url: d.url, title: d.title, text: d.text }); }, configurable: true, writable: true });
  Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true, writable: true });
};
/* Confirm dialogs answered "yes" without a click: the gate presses the
   real button in the real modal below. */
async function confirmYes(page) {
  await page.waitForSelector("#confirm-modal[open] [data-ok]", { timeout: 5000 });
  await confirmOk(page, "#confirm-modal[open] [data-ok]");
}

async function typeRun(page, url = `${B}/practice/?mode=words&words=12`) {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".tt-char", { timeout: 20000 });
  await page.click(".tt-stage").catch(() => {});
  const target = await page.$$eval("#tt-text .tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  for (let i = 0; i < target.length; i++) await page.keyboard.type(target[i], { delay: 45 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  await page.waitForFunction(() => (document.getElementById("tt-share").getAttribute("data-share-url") || "").includes("#"), null, { timeout: 15000 });
  const full = await page.getAttribute("#tt-share", "data-share-url");
  const shorten = await page.getAttribute("#tt-share", "data-share-shorten");
  return { target, full, shorten };
}
const sheet = (page) => page.evaluate(() => {
  const d = document.getElementById("share-sheet");
  const vis = (el) => !!(el && !el.hidden && el.offsetParent !== null);
  if (!d) return { open: false };
  return {
    open: d.open,
    status: (d.querySelector("[data-share-status]") || {}).textContent || "",
    link: vis(d.querySelector("[data-share-link]")) ? d.querySelector("[data-share-link]").textContent : "",
    shortNote: vis(d.querySelector("[data-share-short-note]")) ? d.querySelector("[data-share-short-note]").textContent : "",
    runNote: vis(d.querySelector("[data-share-run-note]")) ? d.querySelector("[data-share-run-note]").textContent : "",
    deleteVisible: vis(d.querySelector("[data-share-delete]")),
    state: d.dataset.link || "",
  };
});
const allText = [];   // every sentence the sheet showed, for the voice checks at the end

/* ---------------------------------------------------------------- E */
console.log("\nE. a computer: one press copies the short link");
const ctxE = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
await ctxE.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
await ctxE.addInitScript(EVENTS);
await ctxE.exposeFunction("__gateEvent", (e) => { gateEvents.push(e); });
const pageE = await ctxE.newPage();
const eErrors = [];
pageE.on("pageerror", (e) => eErrors.push(String(e).slice(0, 200)));
const reqE = [];
pageE.on("request", (r) => { let b = ""; try { b = r.postData() || ""; } catch {} reqE.push({ url: r.url(), method: r.method(), body: b }); });
const runE = await typeRun(pageE);
chk(runE.shorten === "1", "E. the run's Share button may make a short link (a words run, a public word list)", String(runE.shorten));
const [longQ, longF] = [new URL(runE.full).search.slice(1), new URL(runE.full).hash.slice(1)];
/* What a short link keeps of the query: its canonical form, which drops
   a picture with no handle beside it (share/share-handle.js). Every
   profile has a picture since release 151, the default one if it never
   chose (a character, a face, and a free bandana with a color since the
   seed chose them, release 977), so the long link signed out carries one
   and the short link does not. */
const keptQ = rMetaMod.canonicalQuery(longQ);
chk(!/(^|&)pic=/.test(keptQ) && /(^|&)pic=m%3Ahead%3A[a-z]{2,16}%3A(?:red|orange|gold|green|teal|blue|purple|pink)(?:%3A[a-z-]{2,24})?(&|$)/.test(longQ), "E. the long link carries the default picture, and the short link's query is the long one without it (release 151)", longQ.slice(-60));
await pageE.evaluate(() => navigator.clipboard.writeText("__nothing__"));
posts.length = 0;
const markE = reqE.length;
await pressShare(pageE);
await pageE.waitForFunction(() => (document.getElementById("share-sheet") || {}).dataset && document.getElementById("share-sheet").dataset.link === "short", null, { timeout: 8000 }).catch(() => {});
await pageE.waitForTimeout(300);
let clipE = await pageE.evaluate(() => navigator.clipboard.readText());
let codeE = (clipE.match(/\/s\/([0-9A-Za-z]{10})$/) || [])[1] || "";
chk(clipE.startsWith(`${B}/s/`) && !!codeE, "E. the clipboard holds the short link", clipE);
chk(clipE.length < 60 && runE.full.length > 4 * clipE.length, "E. and it is short: under sixty characters, a fraction of the long link", `${runE.full.length} -> ${clipE.length}`);
let sE = await sheet(pageE);
allText.push(sE.status, sE.shortNote);
chk(/^Link copied\./.test(sE.status), "E. the sheet says the link was copied", sE.status);
chk(sE.link === `127.0.0.1:${PORT}/s/${codeE}`, "E. and shows the short link it copied", sE.link);
/* One plain fact, under twelve words (release 41a, part 2): who can
   open it, and until when. What is kept is on the privacy page. */
chk(/^Anyone with the link can open it until [A-Z][a-z]+ \d{1,2}, \d{4}\.$/.test(sE.shortNote), "E. it says who can open the run, and until when", sE.shortNote);
chk(sE.deleteVisible && !sE.runNote, "E. Delete this link is offered, and the long-link note is not shown", JSON.stringify({ d: sE.deleteVisible, n: sE.runNote }));
await pageE.screenshot({ path: join(SHOTS, "gate-desktop-shared.png") }).catch(() => {});
chk(posts.length === 1, "E. one request made the link", String(posts.length));
{
  const p = posts[0] || { body: "{}", headers: {} };
  let b = {};
  try { b = JSON.parse(p.body); } catch {}
  chk(Object.keys(b).sort().join(",") === "f,q", "E. it sent exactly {q, f}", Object.keys(b).join(","));
  chk(b.q === keptQ && b.f === longF, "E. the long link split at its #, and nothing else, its query canonical", `${(b.q || "").slice(0, 30)}… / ${(b.f || "").slice(0, 30)}…`);
  chk(!p.headers.cookie, "E. with no cookie", p.headers.cookie || "");
  chk(/^application\/json/.test(p.headers["content-type"] || ""), "E. as JSON");
  const others = reqE.slice(markE).filter((r) => !/\/s\/?$/.test(new URL(r.url).pathname) && (r.body.includes(runE.target.slice(0, 12)) || r.url.includes("#")));
  chk(others.length === 0, "E. no other request carried the text or a #", others.map((r) => r.url.slice(0, 60)).join(" | "));
  const offSite = reqE.slice(markE).filter((r) => !r.url.startsWith(B) && !/^(data|blob):/.test(r.url));
  chk(offSite.length === 0, "E. and none left this site", offSite.map((r) => r.url.slice(0, 60)).join(" | "));
}
chk(store.has(`run:${codeE}`), "E. the store holds the run under that code");
{
  const ls = await pageE.evaluate(() => localStorage.getItem("tt:short-links"));
  let v = null; try { v = JSON.parse(ls); } catch {}
  const rec = v && v.links && v.links.find((l) => l.c === codeE);
  chk(!!rec && rules.TOKEN_RE.test(rec.k) && Object.keys(rec).sort().join(",") === "c,e,h,k,r", "E. this browser keeps the code, the token, the expiry, the run's id and a hash", rec ? Object.keys(rec).join(",") : String(ls));
  chk(!String(ls).includes(runE.target.slice(0, 10)) && !String(ls).includes("/r/?"), "E. and never the words or the long link");
}
/* The same run again: the same code, no request. */
await pageE.keyboard.press("Escape");
await pageE.evaluate(() => navigator.clipboard.writeText("__nothing__"));
posts.length = 0;
await pressShare(pageE);
await pageE.waitForTimeout(600);
const clipE2 = await pageE.evaluate(() => navigator.clipboard.readText());
chk(clipE2 === clipE && posts.length === 0, "E. pressing Share again reuses the code, and asks for nothing", `${clipE2} (${posts.length} requests)`);
/* A link the site no longer has (the store unbound and bound again, a
   record lost) is not handed out again: a new one is made in its place. */
{
  store.delete(`run:${codeE}`);
  await pageE.keyboard.press("Escape");
  await pageE.evaluate(() => navigator.clipboard.writeText("__nothing__"));
  posts.length = 0;
  await pressShare(pageE);
  await pageE.waitForFunction(() => document.getElementById("share-sheet").dataset.link === "short", null, { timeout: 8000 }).catch(() => {});
  await pageE.waitForTimeout(400);
  const clip3 = await pageE.evaluate(() => navigator.clipboard.readText());
  const code3 = (clip3.match(/\/s\/([0-9A-Za-z]{10})$/) || [])[1] || "";
  const ls = await pageE.evaluate(() => JSON.parse(localStorage.getItem("tt:short-links") || "{}"));
  chk(!!code3 && code3 !== codeE && posts.length === 1 && store.has(`run:${code3}`),
    "E. a link the site no longer has is not handed out again: a new one is made", `${codeE} -> ${code3} (${posts.length} requests)`);
  chk(ls.links && ls.links.length === 1 && ls.links[0].c === code3, "E. and this browser forgets the old one", JSON.stringify((ls.links || []).map((l) => l.c)));
  clipE = clip3;
  codeE = code3;
}
/* More ways to share: Copy link copies the short link; the intents that a
   crawler reads keep the numbers-only link. */
await pageE.click("#share-sheet [data-share-more]");
await pageE.waitForTimeout(150);
await pageE.evaluate(() => navigator.clipboard.writeText("__nothing__"));
await pageE.click("#share-sheet [data-share-copy]");
await pageE.waitForTimeout(250);
chk((await pageE.evaluate(() => navigator.clipboard.readText())) === clipE, "E. Copy link copies the short link too");
{
  const hrefs = await pageE.$$eval("#share-sheet [data-share-target]", (as) => Object.fromEntries(as.map((a) => [a.dataset.shareTarget, a.getAttribute("href")])));
  chk(decodeURIComponent(hrefs.email || "").includes(clipE) && decodeURIComponent(hrefs.telegram || "").includes(clipE), "E. email and Telegram, which go to a person, carry the short link");
  chk(decodeURIComponent(hrefs.x || "").includes("/r/?") && !decodeURIComponent(hrefs.x || "").includes("/s/"), "E. X and the other crawler-read intents keep the numbers-only link");
}
await pageE.keyboard.press("Escape");

/* ---------------------------------------------------------------- F */
console.log("\nF. the short link opened elsewhere: the replay, whole");
const ctxF = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
await ctxF.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
await ctxF.addInitScript(EVENTS);
const pageF = await ctxF.newPage();
const fErrors = [];
pageF.on("pageerror", (e) => fErrors.push(String(e).slice(0, 200)));
await pageF.goto(clipE, { waitUntil: "domcontentloaded" });
await pageF.waitForFunction(() => window.__ttReplay && window.__ttGhost, null, { timeout: 15000 }).catch(() => {});
const landed = pageF.url();
chk(landed === `${B}/r/?${keptQ}#${longF}&s=${codeE}`, "F. it lands on /r/ with the long link's canonical query and fragment, and the code", landed.slice(0, 90));
const rp = await pageF.evaluate(() => ({ ready: window.__ttReplay.ready, entries: (window.__ttReplay.entries || []).length, text: window.__ttReplay.text, ghost: window.__ttGhost.available }));
const wantEntries = (await codec.unpackLog({ r: new URLSearchParams(longF).get("r"), ru: new URLSearchParams(longF).get("ru") })).entries.length;
chk(rp.ready && rp.entries === wantEntries, "F. the replay is ready, with every keystroke", `${rp.entries} of ${wantEntries}`);
chk(rp.text === runE.target, "F. and the same text", JSON.stringify((rp.text || "").slice(0, 30)));
chk(rp.ghost, "F. Type this test is offered");
/* The page's note on where the run is kept went in release 41a, part 2
   (the owner, 15 November 2026); the privacy page keeps the fact. What
   must hold is that nothing on the page still says the site never saw
   a run it keeps. */
const runWords = await pageF.evaluate(() => document.getElementById("tt-shared").innerText.replace(/\s+/g, " "));
chk(!(await pageF.$('[data-r="footnote"]')) && !/never receive|in the address/.test(runWords), "F. the page says nothing about where the run is kept, and never that the site did not see it", runWords.slice(-80));
{
  await pageF.click("#tt-type-this");
  await pageF.waitForFunction(() => window.__ttGhost.state && window.__ttGhost.state().ready, null, { timeout: 15000 }).catch(() => {});
  const st = await pageF.evaluate(() => window.__ttGhost.state());
  chk(!!st.ready, "F. Type this test opens the same test", JSON.stringify(st).slice(0, 120));
  const first = runE.target.slice(0, 6);
  for (const ch of first) await pageF.keyboard.type(ch, { delay: 60 });
  await pageF.waitForTimeout(300);
  const st2 = await pageF.evaluate(() => window.__ttGhost.state());
  chk(JSON.stringify(st2) !== JSON.stringify(st), "F. and it takes the viewer's typing", JSON.stringify(st2).slice(0, 120));
  await pageF.keyboard.press("Escape");
  await pageF.waitForTimeout(300);
}
await pageF.goto(clipE, { waitUntil: "domcontentloaded" });
await pageF.waitForFunction(() => window.__ttReplay, null, { timeout: 15000 }).catch(() => {});
posts.length = 0;
await pageF.evaluate(() => navigator.clipboard.writeText("__nothing__"));
await pageF.click("#tt-shared-more"); // Share this is in More (stream G of the quiet sweep)
await pageF.click("#tt-reshare");
await pageF.waitForTimeout(600);
const clipF = await pageF.evaluate(() => navigator.clipboard.readText());
const sF = await sheet(pageF);
chk(clipF === clipE && posts.length === 0, "F. Share this hands on the same short link, and asks for nothing", `${clipF} (${posts.length})`);
chk(sF.shortNote === "Anyone with the link can open it for up to a year." && !sF.deleteVisible, "F. the sheet says what the link is, and offers no Delete (this browser did not make it)", sF.shortNote);
allText.push(sF.shortNote);
chk(fErrors.length === 0, "F. nothing threw", fErrors.join(" | "));
/* A link preview, asked the way a crawler asks. */
{
  const res = await fetch(clipE, { headers: { "User-Agent": "Slackbot-LinkExpanding 1.0" }, redirect: "manual" });
  const html = await res.text();
  const meta = rMetaMod.rMeta(keptQ, { origin: B });
  chk(res.status === 200 && html.includes(`content="${meta.image}"`) && html.includes(meta.title.replace(/&/g, "&amp;")), "F. a crawler gets the long link's title and card", `${res.status} ${meta.image}`);
}
await ctxF.close();

/* ---------------------------------------------------------------- G */
console.log("\nG. Delete link on the stats page, and the expired page");
/* The list of runs is in the Runs and bests report since the quiet
   redesign (plans/quiet.md, phase 6): one report shows at a time, and
   the address of a part of it opens that report. */
await pageE.goto(`${B}/stats/#recent-runs`, { waitUntil: "domcontentloaded" });
const lineSel = ".session-row__link";
const haveLine = await pageE.waitForSelector(lineSel, { timeout: 20000 }).then(() => true).catch(() => false);
chk(haveLine, "G. the run's row shows its short link");
if (haveLine) {
  const lineText = (await pageE.textContent(lineSel)).replace(/\s+/g, " ").trim();
  chk(lineText.includes(`/s/${codeE}`) && /until [A-Z][a-z]+ \d{1,2}, \d{4}/.test(lineText) && /Delete link/.test(lineText), "G. with the link, when it stops working, and Delete link", lineText);
  allText.push(lineText);
  const lines = await pageE.$$eval(lineSel, (els) => els.length);
  chk(lines === 1, "G. on that row only", String(lines));
  await pageE.locator(lineSel).scrollIntoViewIfNeeded();
  await pageE.screenshot({ path: join(SHOTS, "gate-desktop-stats.png") }).catch(() => {});
  await pageE.click(`${lineSel} .session-row__unlink`);
  await confirmYes(pageE);
  await pageE.waitForSelector(lineSel, { state: "detached", timeout: 8000 }).catch(() => {});
  chk(!(await pageE.$(lineSel)), "G. deleted: the line goes");
  chk(!store.has(`run:${codeE}`), "G. and the run is gone from the store");
  const ls = await pageE.evaluate(() => localStorage.getItem("tt:short-links"));
  chk(ls === null, "G. and this browser forgets the link (the list was empty, so the key is gone)", String(ls).slice(0, 60));
}
{
  const pageX = await ctxE.newPage();
  const resp = await pageX.goto(clipE, { waitUntil: "domcontentloaded" });
  const h1 = await pageX.textContent("h1").catch(() => "");
  const body = (await pageX.textContent("main").catch(() => "")) || "";
  chk(resp && resp.status() === 404 && /This link has expired or never existed/.test(h1), "G. the deleted link opens the expired page, with a 404", `${resp && resp.status()} ${h1}`);
  chk(/Ask whoever sent it for a new link/.test(body) && await pageX.isVisible('a[href="/practice/"].btn'), "G. which says what to do, with a way to type a test");
  allText.push(body);
  await pageX.screenshot({ path: join(SHOTS, "gate-desktop-expired.png") }).catch(() => {});
  await pageX.close();
}
/* Delete this link from the sheet. */
{
  const run = await typeRun(pageE);
  await pageE.evaluate(() => navigator.clipboard.writeText("__nothing__"));
  await pressShare(pageE);
  await pageE.waitForFunction(() => document.getElementById("share-sheet").dataset.link === "short", null, { timeout: 8000 }).catch(() => {});
  await pageE.waitForTimeout(250);
  const clip = await pageE.evaluate(() => navigator.clipboard.readText());
  const code = (clip.match(/\/s\/([0-9A-Za-z]{10})$/) || [])[1] || "";
  chk(!!code && store.has(`run:${code}`), "G. a second run gets its own short link", clip);
  await pageE.click("#share-sheet [data-share-delete]");
  await confirmYes(pageE);
  await pageE.waitForFunction(() => /^Link deleted\./.test(document.querySelector("#share-sheet [data-share-status]").textContent), null, { timeout: 8000 }).catch(() => {});
  const s = await sheet(pageE);
  allText.push(s.status, s.runNote);
  chk(/^Link deleted\./.test(s.status) && !store.has(`run:${code}`), "G. Delete this link in the sheet deletes it, and says so", s.status);
  chk(!s.link && !s.deleteVisible && s.runNote === "Anyone with the link can see the whole run.", "G. the short link and its button go, and the sheet says anyone with the link sees the whole run", s.runNote);
  await pageE.click("#share-sheet [data-share-more]");
  await pageE.click("#share-sheet [data-share-copy]");
  await pageE.waitForTimeout(250);
  chk((await pageE.evaluate(() => navigator.clipboard.readText())) === run.full, "G. Copy link then copies the long link");
  await pageE.keyboard.press("Escape");
}

/* ---------------------------------------------------------------- H */
console.log("\nH. a run of your own text never leaves the device");
{
  const SECRET = "velvetmoose quietly ponders the brass lantern";
  const ID = "c_shortgate1";
  await pageE.goto(`${B}/texts/`, { waitUntil: "domcontentloaded" });
  await pageE.evaluate(({ id, body }) => {
    localStorage.setItem("tt:custom-texts", JSON.stringify([{ id, title: "My diary", createdAt: new Date().toISOString(), bytes: body.length, lastSeg: 0, segments: [body], meta: null }]));
  }, { id: ID, body: SECRET });
  const markH = reqE.length;
  posts.length = 0;
  const run = await typeRun(pageE, `${B}/practice/?mode=custom&custom=${ID}&seg=0`);
  chk(run.target.includes("velvetmoose"), "H. the text being typed is the visitor's own", run.target.slice(0, 30));
  chk(run.shorten === null, "H. its Share button may not make a short link", String(run.shorten));
  await pageE.evaluate(() => navigator.clipboard.writeText("__nothing__"));
  await pressShare(pageE);
  await pageE.waitForTimeout(800);
  const clip = await pageE.evaluate(() => navigator.clipboard.readText());
  chk(clip === run.full && clip.includes("/r/?") && new URL(clip).hash.includes("velvetmoose"), "H. the long link is copied, with the words after the #", clip.slice(0, 60));
  chk(posts.length === 0, "H. no request was made to /s/", String(posts.length));
  const carriers = reqE.slice(markH).filter((r) => r.body.includes("velvetmoose") || decodeURIComponent(r.url).includes("velvetmoose"));
  chk(carriers.length === 0, "H. and no request of any kind carried the text", carriers.map((r) => r.url.slice(0, 60)).join(" | "));
  const s = await sheet(pageE);
  chk(s.runNote === "Anyone with the link can read what you typed." && !s.link && !s.shortNote, "H. the sheet says anyone with the link can read the text, and nothing about a short link", s.runNote);
  allText.push(s.runNote);
  await pageE.keyboard.press("Escape");
  /* And from the stats page. */
  await pageE.goto(`${B}/stats/`, { waitUntil: "domcontentloaded" });
  await pageE.waitForSelector("button[data-share][data-share-ready]", { timeout: 20000 }).catch(() => {});
  const rows = await pageE.$$eval("button[data-share][data-share-ready]", (bs) => bs.map((b) => ({ url: b.getAttribute("data-share-url"), shorten: b.getAttribute("data-share-shorten") })));
  const own = rows.find((r) => decodeURIComponent(r.url || "").includes("velvetmoose"));
  chk(!!own && own.shorten === null, "H. its row on the stats page may not make a short link either", JSON.stringify(own && own.shorten));
}
chk(eErrors.length === 0, "E-H. the desktop pages threw nothing", eErrors.join(" | "));

/* ---------------------------------------------------------------- I */
console.log("\nI. no store, a failing store, a static host: the long link, silently");
{
  /* The question the browser asks first, answered by the Function. */
  const head = (mode) => { kvMode = mode; return createFn.onRequestHead(fnContext(new Request(`${ORIGIN_T}/s/`, { method: "HEAD" }))); };
  const on = await head("on");
  const off = await head("absent");
  kvMode = "on";
  chk(on.status === 204 && on.headers.get("x-short-links") === "ready", "I. HEAD /s/ with a store bound answers X-Short-Links: ready", `${on.status} ${on.headers.get("x-short-links")}`);
  chk(off.status === 204 && off.headers.get("x-short-links") === "off", "I. and without one, off", `${off.status} ${off.headers.get("x-short-links")}`);
}
/* `sends`: whether the run is sent at all. With no store, or a static
   host, the HEAD says no and nothing is sent: sharing is exactly what it
   was before short links. A store that is bound but whose write fails
   is asked, and refuses. */
for (const [label, setup, sends] of [
  ["no store bound", () => { kvMode = "absent"; hostMode = "functions"; }, false],
  ["a store whose write fails", () => { kvMode = "failing"; hostMode = "functions"; }, true],
  ["a static host with no Functions", () => { kvMode = "on"; hostMode = "static"; }, false],
]) {
  setup();
  const ctxI = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  await ctxI.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
  const pageI = await ctxI.newPage();
  const errs = [];
  pageI.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  pageI.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  const run = await typeRun(pageI);
  const reqI = [];
  pageI.on("request", (r) => { let b = ""; try { b = r.postData() || ""; } catch {} reqI.push({ url: r.url(), method: r.method(), body: b }); });
  await pageI.evaluate(() => navigator.clipboard.writeText("__nothing__"));
  posts.length = 0;
  probes.length = 0;
  await pressShare(pageI);
  await pageI.waitForTimeout(900);
  const clip = await pageI.evaluate(() => navigator.clipboard.readText());
  const s = await sheet(pageI);
  chk(clip === run.full, `I. ${label}: Share copies the long link`, clip.slice(0, 50));
  chk(probes.length === 1, `I. ${label}: after asking once whether the site keeps short links`, `${probes.length} HEAD /s/`);
  if (sends) {
    chk(posts.length === 1, `I. ${label}: the site says yes, the run is sent once, and refused`, String(posts.length));
  } else {
    const carried = reqI.filter((r) => r.body.includes(run.target.slice(0, 10)) || decodeURIComponent(r.url).includes(run.target.slice(0, 10)));
    chk(posts.length === 0 && carried.length === 0, `I. ${label}: the answer is no, and the run is sent nowhere`, `${posts.length} POSTs, ${carried.length} requests with the text`);
  }
  chk(/^Link copied\./.test(s.status) && !s.link && !s.shortNote && !s.deleteVisible, `I. ${label}: the sheet says it was copied, and nothing about a short link`, s.status);
  chk(s.runNote === "Anyone with the link can see the whole run.", `I. ${label}: and says anyone with the link sees the whole run`, s.runNote);
  const ls = await pageI.evaluate(() => localStorage.getItem("tt:short-links"));
  chk(ls === null, `I. ${label}: nothing is written to this browser`, String(ls));
  chk(errs.length === 0, `I. ${label}: nothing threw`, errs.join(" | "));
  if (label === "no store bound") {
    /* The page remembers the answer: a second press asks nothing. */
    await pageI.keyboard.press("Escape");
    posts.length = 0;
    probes.length = 0;
    await pressShare(pageI);
    await pageI.waitForTimeout(500);
    chk(posts.length === 0 && probes.length === 0, "I. no store bound: the page stops asking after that answer", `${posts.length} POSTs, ${probes.length} HEADs`);
    await pageI.screenshot({ path: join(SHOTS, "gate-desktop-fallback.png") }).catch(() => {});
  }
  await ctxI.close();
}
kvMode = "on"; hostMode = "functions";

/* ---------------------------------------------------------------- J */
console.log("\nJ. a phone: the system share menu gets the short link");
{
  const ctxJ = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block" });
  await ctxJ.addInitScript(EVENTS);
  await ctxJ.addInitScript(SHARE_STUB);
  const pageJ = await ctxJ.newPage();
  const errs = [];
  pageJ.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  await typeRun(pageJ);
  posts.length = 0;
  await pressShare(pageJ, { tap: true });
  /* Release 94: the sheet opens on the card first; its Share sends it. */
  await pageJ.waitForSelector("#share-sheet[open] [data-share-native]", { timeout: 5000 }).catch(() => {});
  await pageJ.waitForTimeout(600);
  await pageJ.tap("#share-sheet [data-share-native]");
  await pageJ.waitForFunction(() => window.__shares.length > 0, null, { timeout: 15000 }).catch(() => {});
  await pageJ.waitForTimeout(300);
  const shares = await pageJ.evaluate(() => window.__shares.slice());
  const sent = shares[0] ? shares[0].url || (shares[0].text || "").split(" ").pop() : "";
  chk(shares.length === 1 && /\/s\/[0-9A-Za-z]{10}$/.test(sent), "J. Share opens the menu with the short link", sent);
  chk(posts.length === 1, "J. after one request", String(posts.length));
  const s = await sheet(pageJ);
  chk(s.status === "Shared." && /\/s\//.test(s.link) && s.deleteVisible, "J. the sheet behind it shows the link and Delete this link", JSON.stringify({ st: s.status, l: s.link }));
  await pageJ.screenshot({ path: join(SHOTS, "gate-phone-shared.png") }).catch(() => {});
  chk(errs.length === 0, "J. nothing threw", errs.join(" | "));
  gateEvents.push(...(await pageJ.evaluate(() => window.__ttEvents.slice())));
  await ctxJ.close();
}

/* ---------------------------------------------------------------- K */
console.log("\nK. analytics hear no url, no code and no text");
{
  const evs = gateEvents.filter((e) => /^share_/.test(e.name));
  const hay = JSON.stringify(evs);
  chk(evs.length >= 4, "K. share events were recorded", evs.map((e) => e.name).join(", "));
  chk(!/http|\/s\/|#/.test(hay) && !(codeE && hay.includes(codeE)) && !hay.includes(runE.target.slice(0, 10)), "K. not one carries a url, a short link's code or the text", hay.slice(0, 120));
}

/* ---------------------------------------------------------------- voice */
console.log("\nThe sentences the short links put on screen");
{
  const said = allText.filter(Boolean).join(" ");
  chk(!/[–—]/.test(said), "no em or en dash in anything the sheet, the stats page or the expired page said");
  chk(!/\bsession\b/i.test(said.replace(/"[^"]*"/g, "")), "no \"session\" for a run");
}

await ctxE.close();
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
