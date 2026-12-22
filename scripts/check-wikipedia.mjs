#!/usr/bin/env node
/* Wikipedia (the owner's answers of 7 November 2026;
   notes/reading-features-plan.md, Part A), against answers recorded from
   the real Wikipedia (scripts/fixtures/wikipedia/, made by
   scripts/wikipedia-dev.mjs), so the gate never needs the network.

   Always (node, and a bare Chromium page with no site):
     A. The relay (lib/wikipedia/api.js, functions/wikipedia-api/): its
        routes and what it refuses; what it reads from each answer and
        what it leaves out (the picture's Wikimedia address, a picture
        whose license does not allow it, a page that is not an article);
        the cache (hit, miss, a copy past its time when Wikipedia is
        busy) keyed by nothing about who asked; Wikipedia's "wait"
        honored; nothing from the visitor's request passed on; a
        User-Agent with the contact page and no email address; no
        console call, so no log; routed in src/_routes.json; never kept
        by the service worker.
     B. The cleaning (src/assets/js/wikipedia/clean.js) over each
        recorded article: chapters from sections, the introduction
        first; no reference marks, pronunciation or glosses in other
        scripts; simple formulas written out; common signs written out
        in words (° degrees, ± plus or minus...) and no paragraph left
        out for a sign no key types (Water); the sections of sources
        dropped and counted; the attribution names what was left out.
     C. Sync (sync/merge.js): the articles opened and their places fold
        per article, a Delete travels, damaged records are dropped.

   Against a built site (BASE_URL), with /wikipedia-api/ answered by the
   relay itself in node from the recorded answers:
     D. /wikipedia/: today's featured article, search, Random from the
        vital list, Recent articles; the browser never asks Wikipedia or
        Wikimedia for anything.
     E. The reader: the article with its picture's credit and Wikipedia's
        attribution (the revision, the history, the license); its place
        kept and opened again; the tab's title does not name it.
     F. Typing the introduction to its end: a "wikipedia" run, no
        personal best, the typed marks under wiki:<lang>:<id>, and its
        share link names the article's version and page and no words;
        the share page shows that page with the credit.
     G. Resume: a page left halfway is typed from where it stopped.
     J. The place to the character, and progress (the owner's request
        of 8 November 2026): part of a page typed and left; Recent
        articles says "page 2 of 5, n% typed" and offers Continue; the
        practice page, by Continue, a new tab, a reload and Back, types
        from that very character; the reader, by Recent articles, the
        practice page's way back and a link, opens at it, marks it,
        says how far typing has come, and Type this article and
        Continue typing type from it. A page typed to its end: its
        paragraphs are marked typed in the reader, its page in the
        list of pages, and the figures move. Wikipedia's chapters are
        called pages everywhere: the list, the pager, the counts, the
        practice page's counter ("Page 2 of 5, part 1 of 2") and the
        results card.
     K. A sign no key types, left as written (Water): the practice page
        passes over it, neither right nor wrong, and the paragraph is
        still marked typed.
     H. Offline, an article opened before still opens; a relay that
        cannot reach Wikipedia, or a host with no relay, says so plainly.
     I. Delete in Recent articles: gone, with its place, and noted so it
        stays gone on the person's other devices.

   Usage: node scripts/check-wikipedia.mjs
          BASE_URL=http://127.0.0.1:8950 node scripts/check-wikipedia.mjs */

import { readFileSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import * as api from "../lib/wikipedia/api.js";
import { mergeRemote, toBlob, comparable } from "../src/assets/js/sync/merge.js";
import { texText, typeable, typeableChar, spellOut } from "../src/assets/js/wikipedia/clean.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
import { confirmOk } from "./lib/confirm-ok.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FX = join(ROOT, "scripts", "fixtures", "wikipedia");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---------- the recorded answers ---------- */
const INDEX = JSON.parse(readFileSync(join(FX, "index.json"), "utf8"));
const ARTICLES = JSON.parse(readFileSync(join(FX, "articles.json"), "utf8"));
const FEATURED_DAY = "2026-11-08";
const keyOf = (url) => { const u = new URL(url); return u.hostname + u.pathname + u.search; };
const seen = [];
function recordedFetch(opts = {}) {
  return async (url, init) => {
    seen.push({ url, init });
    if (opts.status) return new Response("busy", { status: opts.status, headers: opts.retryAfter ? { "Retry-After": String(opts.retryAfter) } : {} });
    const k = keyOf(url);
    const kept = INDEX[k];
    if (!kept) return new Response("not recorded: " + k, { status: 404, headers: { "Content-Type": "text/plain" } });
    return new Response(gunzipSync(readFileSync(join(FX, kept.file))), { status: kept.status, headers: { "Content-Type": kept.type } });
  };
}
function memoryCache() {
  const m = new Map();
  return {
    m,
    async match(k) { const r = m.get(String(k)); return r ? r.clone() : undefined; },
    async put(k, res) { m.set(String(k), new Response(await res.arrayBuffer(), { status: res.status, headers: res.headers })); },
  };
}
const NOW = Date.parse(FEATURED_DAY + "T12:00:00Z");
/* What the relay hands to waitUntil (its writes to the cache), awaited
   by the gate as Cloudflare would let them finish. */
const pending = [];
const later = (p) => { pending.push(p); };
const settle = async () => { while (pending.length) await pending.shift(); };

/* ---------------------------------------------------------------- A */
console.log("\nA. the relay");
{
  const r = (p) => { const u = new URL("https://guerillatype.com" + p); return api.parseRoute(u.pathname, u.searchParams); };
  chk(r("/wikipedia-api/en/search?q=Typewriter").arg === "typewriter", "a search is asked and filed in lower case");
  chk(r("/wikipedia-api/en/search?q=%20%20a%20%20b%20").arg === "a b", "with its spaces closed up");
  chk(r("/wikipedia-api/en/search?q=").error === "query", "an empty search is refused");
  chk(r("/wikipedia-api/en/search?q=" + "x".repeat(300)).arg.length === 100, "a search is cut at 100 characters");
  chk(r("/wikipedia-api/zz/search?q=x").status === 404, "a language with no Wikipedia here is refused");
  chk(r("/wikipedia-api/en/about/0").error === "id" && r("/wikipedia-api/en/about/12a").error === "id", "a page id must be a number");
  chk(r("/wikipedia-api/en/revision/1384436628").kind === "revision", "a revision is asked by its number");
  chk(r("/wikipedia-api/en/anything").status === 404 && r("/wikipedia-api/en/page/Albert_Einstein").status === 404, "nothing else is answered");
  chk(api.featuredDateOk(FEATURED_DAY, NOW) && !api.featuredDateOk("2026-10-01", NOW), "a featured article only for yesterday, today or tomorrow");
  chk(/https:\/\/guerillatype\.com\/contact\//.test(api.USER_AGENT) && !/@/.test(api.USER_AGENT) && /^GuerillaType\//.test(api.USER_AGENT), "the User-Agent names the site and its contact page, and no email address", api.USER_AGENT);

  const cache = memoryCache();
  let now = NOW;
  const state = api.makeState();
  const handle = api.makeHandler({ fetch: recordedFetch(), cache, now: () => now, state, waitUntil: later });
  const get = async (p, init) => { const res = await handle(new Request("https://guerillatype.com" + p, init)); await settle(); return res; };
  seen.length = 0;
  const visitor = { headers: { Cookie: "gt_session=secret", "User-Agent": "Visitor/1.0", "X-Forwarded-For": "203.0.113.9", Referer: "https://guerillatype.com/wikipedia/" } };
  const s1 = await get("/wikipedia-api/en/search?q=typewriter", visitor);
  const sj = await s1.json();
  chk(s1.status === 200 && sj.results.length > 0 && sj.results.every((x) => Number.isInteger(x.id) && x.title && typeof x.description === "string"), "a search gives articles with their id, title and short description", JSON.stringify(sj.results[0]));
  chk(s1.headers.get("X-GT-Cache") === "miss" && s1.headers.get("Cache-Control") === "no-store", "asked of Wikipedia the first time, and kept by no browser");
  const sent = seen.map((x) => Object.keys(x.init.headers).sort().join(","));
  chk(seen.length === 1 && sent[0] === "Accept,Api-User-Agent,User-Agent", "nothing of the visitor's request is passed on: only Accept and the site's User-Agent", sent.join(" | "));
  chk(!JSON.stringify(seen).includes("secret") && !JSON.stringify(seen).includes("203.0.113.9") && !JSON.stringify(seen).includes("Visitor/1.0"), "no cookie, address or browser of the visitor's reaches Wikipedia");
  chk([...cache.m.keys()].every((k) => /^https:\/\/guerillatype\.com\/wikipedia-api\/__cache\/v1\/en\/search\/typewriter$/.test(k)), "the cache is filed under the language and the words, nothing about who asked", [...cache.m.keys()].join(" "));
  const s2 = await get("/wikipedia-api/en/search?q=TYPEWRITER");
  chk(s2.headers.get("X-GT-Cache") === "hit" && seen.length === 1, "the same words again come from the cache");
  const none = await (await get("/wikipedia-api/en/search?q=qzxqzxqzxqzx")).json();
  chk(Array.isArray(none.results) && none.results.length === 0, "a search with no match says so with an empty list");

  const ein = ARTICLES["Albert Einstein"];
  const a = await get(`/wikipedia-api/en/about/${ein.id}`);
  const aj = await a.json();
  chk(a.status === 200 && aj.id === ein.id && aj.rev === ein.rev && aj.title === "Albert Einstein" && aj.key === "Albert_Einstein" && /^\d{4}-/.test(aj.at), "about: the article's title, newest revision and its time", JSON.stringify({ ...aj, picture: !!aj.picture }));
  chk(aj.picture && /^(Public domain|PD|CC)/i.test(aj.picture.license) && aj.picture.width > 0 && aj.picture.page, "its lead picture, with its license, author and page, when the license allows it", JSON.stringify(aj.picture));
  chk(aj.picture && !("thumb" in aj.picture) && !JSON.stringify(aj).includes("wikimedia.org/wikipedia"), "the picture's address on Wikimedia stays with the relay");
  const stored = JSON.parse(await (await cache.match(api.cacheKey("https://guerillatype.com", { kind: "about", lang: "en", arg: String(ein.id) }))).text());
  chk(stored.picture && api.PICTURE_HOSTS.has(new URL(stored.picture.thumb).hostname), "the stored copy keeps it, on Wikimedia's picture hosts only");
  for (const [name, x] of Object.entries(ARTICLES)) {
    const j = await (await get(`/wikipedia-api/en/about/${x.id}`)).json();
    if (j.picture) chk(/^(public domain|pd|cc0|cc[- ]by)/i.test(j.picture.license), `${name}: its picture's license is one that allows it (${j.picture.license})`);
  }
  /* A picture whose license is not free is left out. */
  const nonFree = api.readPicture({ query: { pages: [{ title: "File:Cover.jpg", imageinfo: [{ mime: "image/jpeg", thumburl: "https://upload.wikimedia.org/wikipedia/en/x/Cover.jpg", extmetadata: { LicenseShortName: { value: "Fair use" }, NonFree: { value: "true" } } }] }] } });
  chk(nonFree.leftOut === "license" && !nonFree.picture, "a picture used under fair use is never shown");
  const byOther = api.readPicture({ query: { pages: [{ title: "File:X.jpg", imageinfo: [{ mime: "image/jpeg", thumburl: "https://evil.example/x.jpg", extmetadata: { LicenseShortName: { value: "CC BY-SA 4.0" } } }] }] } });
  chk(byOther.leftOut === "missing", "nor one served from anywhere but Wikimedia's picture hosts");
  chk(api.readAbout({ query: { pages: [{ pageid: 5, ns: 2, title: "User:Someone", revisions: [{ revid: 9 }] }] } }) === null, "a page that is not an article is not one");
  const miss = await get("/wikipedia-api/en/about/999999999");
  chk(miss.status === 404 || miss.status === 503, "an id that was never recorded is not found");

  const rv = await get(`/wikipedia-api/en/revision/${ein.rev}`);
  const html = await rv.text();
  chk(rv.status === 200 && /mw:pageId" content="736"/.test(html.slice(0, 8192)), "a revision's HTML, as Wikipedia wrote it", rv.status);
  chk(/sandbox/.test(rv.headers.get("Content-Security-Policy") || "") && rv.headers.get("X-Content-Type-Options") === "nosniff", "served inert: opened as a page it runs nothing and loads nothing");
  chk(api.revisionHead('<meta property="mw:pageNamespace" content="1"/>').ns === 1, "a revision of a page that is not an article is told apart by its namespace");

  const f = await get(`/wikipedia-api/en/featured/${FEATURED_DAY}`);
  const fj = await f.json();
  chk(f.status === 200 && fj.tfa && Number.isInteger(fj.tfa.id) && fj.tfa.title && fj.tfa.extract && !/<|>/.test(fj.tfa.title + fj.tfa.extract), "today's featured article: its id, title and first lines, as text", fj.tfa && fj.tfa.title);
  chk(api.featuredFresh(FEATURED_DAY, NOW) === 6 * 3600 && api.featuredFresh(FEATURED_DAY, Date.parse(FEATURED_DAY + "T23:58:00Z")) === 300, "kept until the day ends (six hours at most, five minutes at least)");
  chk((await get("/wikipedia-api/en/featured/2026-01-01")).status === 400, "another day is refused, so the cache cannot be filled with every day there is");
  chk((await get("/wikipedia-api/en/search?q=x", { method: "POST" })).status === 405, "only GET");

  /* Wikipedia asks us to wait: a copy past its time stands in, and
     nothing is asked until the wait is over. */
  const busyCache = memoryCache();
  const busyState = api.makeState();
  let t = NOW;
  const ok = api.makeHandler({ fetch: recordedFetch(), cache: busyCache, now: () => t, state: busyState, waitUntil: later });
  await ok(new Request("https://guerillatype.com/wikipedia-api/en/search?q=typewriter"));
  await settle();
  t += 2 * 86400 * 1000;
  seen.length = 0;
  const busy = api.makeHandler({ fetch: recordedFetch({ status: 429, retryAfter: 42 }), cache: busyCache, now: () => t, state: busyState });
  const stale = await busy(new Request("https://guerillatype.com/wikipedia-api/en/search?q=typewriter"));
  chk(stale.status === 200 && stale.headers.get("X-GT-Cache") === "stale", "Wikipedia busy: the copy past its time is served", stale.headers.get("X-GT-Cache"));
  chk(busyState.waitUntilMs === t + 42000, "and its Retry-After is kept", busyState.waitUntilMs - t);
  const n0 = seen.length;
  const fresh = await busy(new Request("https://guerillatype.com/wikipedia-api/en/search?q=touch%20typing"));
  chk(fresh.status === 503 && fresh.headers.get("Retry-After") && seen.length === n0, "meanwhile a new question is not asked of Wikipedia: 503 with how long to wait", `${fresh.status} ${fresh.headers.get("Retry-After")}`);
  chk((await fresh.json()).error === "unreachable", "and says it could not be reached");
  const down = api.makeHandler({ fetch: async () => { throw new TypeError("network"); }, cache: null, now: () => NOW, state: api.makeState() });
  chk((await down(new Request("https://guerillatype.com/wikipedia-api/en/search?q=x"))).status === 503, "Wikipedia out of reach and nothing kept: 503, plainly");
  /* One instance asks at most three at a time and turns a long line away. */
  let open = 0, most = 0;
  const slow = api.makeHandler({ fetch: async (u) => { open++; most = Math.max(most, open); await new Promise((r) => setTimeout(r, 20)); open--; return recordedFetch()(u); }, cache: null, now: () => NOW, state: api.makeState() });
  const many = await Promise.all(Array.from({ length: 14 }, (_, i) => slow(new Request(`https://guerillatype.com/wikipedia-api/en/search?q=w${i}`))));
  chk(most <= 3, "at most three requests to Wikipedia at once", most);
  chk(many.some((x) => x.status === 503), "and a long line is turned away rather than piled on Wikipedia");

  /* The picture: only the one `about` allowed. */
  const tw = ARTICLES["Typewriter"];
  if (tw && Object.keys(INDEX).some((k) => /^(upload|thumb)\.wikimedia\.org\//.test(k))) {
    const pic = await get(`/wikipedia-api/en/picture/${tw.id}`);
    chk(pic.status === 200 && /^image\//.test(pic.headers.get("Content-Type") || ""), "a lead picture comes through the relay", pic.status);
  } else chk(true, "(no picture bytes recorded; the route is checked by its refusal below)");
  const noPic = await get(`/wikipedia-api/en/picture/${ARTICLES["Formula, Vol. 1"] ? ARTICLES["Formula, Vol. 1"].id : 34078105}`);
  chk(noPic.status === 404, "an article whose picture is not allowed, or has none, gives no picture", noPic.status);

  /* The Function itself, and what surrounds it. */
  const fn = readFileSync(join(ROOT, "functions", "wikipedia-api", "[[path]].js"), "utf8");
  const lib = readFileSync(join(ROOT, "lib", "wikipedia", "api.js"), "utf8");
  chk(!/console\./.test(fn.replace(/\/\*[\s\S]*?\*\//g, "")) && !/console\./.test(lib.replace(/\/\*[\s\S]*?\*\//g, "")), "no console call in the relay: nothing is logged");
  chk(/makeHandler/.test(fn) && /caches\.default/.test(fn) && /127\\\.0\\\.0\\\.1/.test(fn), "the Function hands the library Cloudflare's cache, and takes a development relay only on a loopback address");
  chk(!/^\s*import\b|\bimport\(/m.test(lib), "the relay's library imports nothing, so the Function bundles it alone");
  const routes = JSON.parse(readFileSync(join(ROOT, "src", "_routes.json"), "utf8"));
  chk(routes.include.includes("/wikipedia-api/*"), "src/_routes.json sends /wikipedia-api/* to the Function");
  const sw = readFileSync(join(ROOT, "src", "sw.njk"), "utf8");
  const swRule = sw.indexOf('url.pathname.startsWith("/wikipedia-api/")');
  const swHtml = sw.indexOf('req.mode === "navigate"');
  chk(swRule > 0 && swRule < swHtml && /startsWith\("\/wikipedia-api\/"\)\) \{\s*return;\s*\}/.test(sw), "the service worker leaves /wikipedia-api/ to the network and keeps nothing of it, before its HTML rule");
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the cleaning");
{
  chk(texText("{\\displaystyle a^{2}+b^{2}=c^{2}}") === "a² + b² = c²", "a simple formula is written out", texText("{\\displaystyle a^{2}+b^{2}=c^{2}}"));
  chk(texText("E=mc^2") === "E = mc²" && texText("H_2O") === "H₂O" && texText("x^{-1}") === "x⁻¹", "with raised and lowered digits", [texText("E=mc^2"), texText("H_2O"), texText("x^{-1}")].join(" "));
  chk(texText("\\tfrac{1}{2}ab") === "1/2ab" || texText("\\tfrac{1}{2}ab") === "1/2ab", "a simple fraction with a slash", texText("\\tfrac{1}{2}ab"));
  chk(texText("\\sqrt{a^2+b^2}") === null && texText("\\alpha + \\beta") === null && texText("x^n") === null, "anything more is not, and its paragraph goes");
  chk(typeable("Touch typing — “home row” Kyōto ½") === false && typeable("Touch typing — “home row” Kyōto, mc², 3 × 4, 5′") === true, "typeable: plain keys for dashes, curly quotes, accents, × and ′; nothing for ½");
  const so = [
    ["Water boils at 100 °C (212 °F) at sea level.", "Water boils at 100 degrees Celsius (212 degrees Fahrenheit) at sea level."],
    ["a turn of 90° to the left", "a turn of 90 degrees to the left"],
    ["5 ± 0.2 grams, ≈ 3, x ≤ 4 and y ≥ 5", "5 plus or minus 0.2 grams, approximately 3, x less than or equal to 4 and y greater than or equal to 5"],
    ["a cell of 10 μm and 3 µg", "a cell of 10 micrometers and 3 micrograms"],
    ["2½ cups and ¾ of it", "2 1/2 cups and 3/4 of it"],
  ];
  const bad = so.filter(([a, b]) => spellOut(a) !== b);
  chk(!bad.length, "common signs written out in words: degrees, plus or minus, approximately, less or greater than or equal to, micro, fractions", bad.map(([a]) => `${a} -> ${spellOut(a)}`).join(" | "));
  chk(spellOut("the angle θ and π") === "the angle θ and π" && !typeableChar("θ"), "any other sign stays as written (θ, π), for the practice page to pass over");

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route("http://gt.test/**", (route) => {
    const u = new URL(route.request().url());
    const f = join(ROOT, "src", decodeURIComponent(u.pathname));
    if (!existsSync(f) || !f.endsWith(".js")) return route.fulfill({ status: u.pathname === "/" ? 200 : 404, contentType: "text/html", body: "<!doctype html><title>t</title>" });
    route.fulfill({ status: 200, contentType: "text/javascript", body: readFileSync(f) });
  });
  await page.goto("http://gt.test/");
  for (const [name, x] of Object.entries(ARTICLES)) {
    const k = `en.wikipedia.org/w/rest.php/v1/revision/${x.rev}/html`;
    if (!INDEX[k]) { chk(false, `${name}: its revision is recorded`); continue; }
    const html = gunzipSync(readFileSync(join(FX, INDEX[k].file))).toString("utf8");
    const out = await page.evaluate(async (h) => {
      const m = await import("/assets/js/wikipedia/clean.js");
      const c = await import("/assets/js/wikipedia/credit.js");
      const a = m.cleanArticle(h, { lang: "en" });
      const all = a.chapters.flatMap((ch) => ch.paragraphs.map((p) => p.text));
      return {
        a: { ...a, chapters: a.chapters.map((ch) => ({ title: ch.title, n: ch.paragraphs.length, ids: ch.paragraphs.map((p) => p.id) })) },
        first: all[0] || "", all,
        bad: all.filter((t) => !m.typeable(t)).slice(0, 2),
        keyless: [...new Set(all.join("").split("").filter((c) => !m.typeableChar(c)))].join(""),
        refs: all.filter((t) => /\[\d+\]|\[citation needed\]|\[[a-z]\]/.test(t)).slice(0, 2),
        marks: all.filter((t) => /|\(\s*[;,]?\s*\)/.test(t)).slice(0, 2),
        short: all.filter((t) => (t.match(/[\p{L}\p{N}]+/gu) || []).length < 5).length,
        line: c.leftOutSentence(a.left),
        credit: c.creditHtml({ ...a, key: a.title.replace(/ /g, "_") }).line,
      };
    }, html);
    const a = out.a;
    chk(a.id === x.id && a.rev === x.rev && a.title && /^\d{4}-\d\d-\d\d/.test(a.modified || ""), `${name}: its id, revision, title and date from the HTML`, `${a.id} ${a.rev} ${a.modified}`);
    chk(a.chapters.length >= 3 && a.chapters[0].title === "Introduction" && a.chapters.every((c) => c.n > 0 && c.ids.every((id, i) => id === `p${i}`)), `${name}: the introduction, then a chapter per section, each with paragraphs p0, p1...`, a.chapters.map((c) => `${c.title} ${c.n}`).join(", "));
    chk(!out.bad.length || out.bad.every((t) => [...t].some((c) => !typeableChar(c))), `${name}: a paragraph with a sign no key types is kept, the sign as written`, out.bad.join(" | ").slice(0, 120));
    chk(!out.refs.length && a.left.references > 0, `${name}: no reference marks (${a.left.references} taken out)`, out.refs.join(" | "));
    chk(!out.marks.length, `${name}: no brackets left empty by a pronunciation or a gloss`, out.marks.join(" | "));
    chk(out.short === 0, `${name}: no line of fewer than five words`);
    chk(a.left.sections.some((s) => /references|notes|see also|external links/i.test(s)) && !a.chapters.some((c) => /^(references|see also|external links|notes|further reading)$/i.test(c.title)), `${name}: the sections of sources and links are dropped, and named`, a.left.sections.join(", "));
    chk(/left out/.test(out.line) && /^References/.test(out.line), `${name}: the attribution says what was left out`, out.line);
    chk(/oldid=\d+/.test(out.credit) && /action=history/.test(out.credit) && /creativecommons\.org\/licenses\/by-sa\/4\.0/.test(out.credit) && /its contributors/.test(out.credit), `${name}: the attribution links the revision, the history and CC BY-SA 4.0`);
    if (name === "Albert Einstein") chk(/^Albert Einstein \(14 March 1879 – 18 April 1955\) was a German-born theoretical physicist/.test(out.first) && out.all.some((t) => /E = mc²/.test(t)), "Albert Einstein: the first paragraph, its pronunciation gone and E = mc² kept", out.first.slice(0, 140));
    if (name === "Kyoto") chk(/^Kyoto, officially Kyoto City \(Kyōto-shi\), is/.test(out.first), "Kyoto: the gloss in Japanese script goes, the romanized name stays", out.first.slice(0, 100));
    if (name === "Water") {
      chk(/H₂O/.test(out.first), "Water: H₂O with its subscript", out.first.slice(0, 80));
      chk(out.all.some((t) => /\d degrees Celsius\b/.test(t)) && !out.all.some((t) => /[°±≈≤≥]/.test(t)), "Water: the degree sign written out (\"100 degrees Celsius\"), and no °, ±, ≈, ≤ or ≥ left", out.all.find((t) => /degrees/.test(t)) ? out.all.find((t) => /degrees/.test(t)).slice(0, 120) : "");
      const n = out.all.length;
      chk(n >= 140, `Water: no paragraph left out for a sign (${n} paragraphs; about two dozen were, before)`, n);
      console.log(`        (signs left as written in Water, passed over in typing: ${JSON.stringify(out.keyless)})`);
    }
    if (name === "Pythagorean theorem") chk(out.all.some((t) => /a² \+ b² = c²/.test(t)) && a.left.math > 0, "Pythagorean theorem: a² + b² = c² written out, harder formulas left out and counted", a.left.math);
    if (name === "Python (programming language)") chk(a.left.code > 0 && !out.all.some((t) => /^\s*(def|import|print\()/.test(t)), "Python: blocks of code left out", a.left.code);
  }
  await browser.close();
}

/* ---------------------------------------------------------------- C */
console.log("\nC. sync");
{
  const blank = () => ({ version: 7, id: "11111111-2222-4333-8444-555555555555", name: "Default", createdAt: "2026-01-01T00:00:00.000Z", settings: {}, preferences: {}, lifetime: { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null }, perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {}, missedWords: {}, sessions: [], daily: {}, hourly: {}, achievements: [], testBests: {}, challengeBests: {}, lessonBests: {}, lessonResults: [], sessionsByLesson: {}, bookProgress: {}, corpusProgress: {}, gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} }, collections: [] });
  const T = (n) => `2026-11-0${n}T10:00:00.000Z`;
  const dev = (id, f) => { const p = blank(); f(p); return { id, p }; };
  const up = (d) => clone(toBlob(d.p, d.id, "2026-11-08T00:00:00.000Z"));
  const fold = (d, blobs) => { d.p = mergeRemote(d.p, blobs, { deviceId: d.id, now: NOW }); return d; };
  const a = dev("devA", (p) => { p.wikipedia = { "en:736": { at: T(2), title: "Albert Einstein", key: "Albert_Einstein", rev: 100 } }; p.reading = { "wiki:en:736": { at: T(2), ch: 1, para: 4, sig: "abc" } }; });
  const b = dev("devB", (p) => { p.wikipedia = { "en:736": { at: T(4), title: "Albert Einstein", key: "Albert_Einstein", rev: 200 }, "en:44365": { at: T(3), title: "Typewriter", key: "Typewriter", rev: 7 } }; p.reading = { "wiki:en:736": { at: T(4), ch: 2, para: 1, sig: "def", done: T(4) } }; });
  chk(up(a).wikipedia && up(a).wikipedia["en:736"].rev === 100, "the articles opened go up with the profile (title, name and revision; no text)");
  fold(a, [up(b)]); fold(b, [up(a)]);
  chk(a.p.wikipedia["en:736"].rev === 200 && a.p.wikipedia["en:44365"], "the article opened last wins, with its revision; another device's articles join", JSON.stringify(a.p.wikipedia));
  chk(a.p.reading["wiki:en:736"].ch === 2 && a.p.reading["wiki:en:736"].done === T(4), "an article's place and read mark fold as a book's");
  chk(JSON.stringify(comparable(a.p).wikipedia) === JSON.stringify(comparable(b.p).wikipedia), "both devices agree");
  const del = dev("devA", (p) => { p.wikipedia = clone(a.p.wikipedia); delete p.wikipedia["en:44365"]; p.resets = { "wiki:en:44365": T(5) }; });
  fold(b, [up(del)]);
  chk(!b.p.wikipedia["en:44365"] && b.p.wikipedia["en:736"], "a Delete on one device takes the article off the others");
  const later = dev("devC", (p) => { p.wikipedia = { "en:44365": { at: T(6), title: "Typewriter", key: "Typewriter", rev: 8 } }; });
  fold(b, [up(later)]);
  chk(b.p.wikipedia["en:44365"] && b.p.wikipedia["en:44365"].rev === 8, "an article opened again after the Delete is back");
  const bad = dev("devD", (p) => { p.wikipedia = { "en:1": { at: T(1), rev: "x" }, "xx": { at: T(1), rev: 3 }, "en:2": { rev: 3 }, "en:3": { at: T(1), rev: 3, title: "<b>ok</b>", extra: "dropped" } }; p.reading = { "wiki:en:3": { at: T(1), para: 2, ch: 0 }, "wiki:../x": { at: T(1) } }; });
  const d = fold(dev("devE", () => {}), [up(bad)]);
  chk(JSON.stringify(Object.keys(d.p.wikipedia)) === '["en:3"]' && !("extra" in d.p.wikipedia["en:3"]), "damaged records are dropped, and no field but the five comes in", JSON.stringify(d.p.wikipedia));
  const counted = dev("devH", (p) => { p.wikipedia = { "en:5": { at: T(1), title: "t", key: "t", rev: 3, paras: [4, 7, 2] }, "en:6": { at: T(1), title: "u", key: "u", rev: 3, paras: [4, "x"] } }; });
  const cd = fold(dev("devI", () => {}), [up(counted)]);
  chk(JSON.stringify(cd.p.wikipedia["en:5"].paras) === "[4,7,2]" && cd.p.wikipedia["en:6"] && !("paras" in cd.p.wikipedia["en:6"]), "each page's paragraph count travels with the article, for its progress figure; a damaged count is dropped", JSON.stringify(cd.p.wikipedia));
  chk(d.p.reading && d.p.reading["wiki:en:3"] && !d.p.reading["wiki:../x"], "an article's place is kept under wiki:<lang>:<id> only");
  const many = dev("devF", (p) => { p.wikipedia = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`en:${i + 1}`, { at: `2026-11-01T10:${String(i).padStart(2, "0")}:00.000Z`, title: "t", key: "t", rev: 1 }])); });
  const m = fold(dev("devG", () => {}), [up(many)]);
  chk(Object.keys(m.p.wikipedia).length === 50 && m.p.wikipedia["en:60"] && !m.p.wikipedia["en:1"], "fifty kept, the most recent");
}

/* ---------------------------------------------------------------- D-I */
if (!BASE) {
  console.log("\n(no BASE_URL: D to I need a built site)");
} else {
  await browserHalf();
}

async function browserHalf() {
  const cache = memoryCache();
  const handler = api.makeHandler({ fetch: recordedFetch(), cache, now: () => NOW, state: api.makeState(), waitUntil: later });
  let relayMode = "ok";
  const outside = [];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  ctx.on("request", (r) => { if (/wikipedia\.org|wikimedia\.org/.test(new URL(r.url()).hostname)) outside.push(r.url()); });
  await ctx.route("**/wikipedia-api/**", async (route) => {
    const u = new URL(route.request().url());
    if (relayMode === "busy") return route.fulfill({ status: 503, contentType: "application/json", body: '{"error":"unreachable"}' });
    if (relayMode === "none") return route.fulfill({ status: 404, contentType: "text/html", body: "<!doctype html><h1>Not found</h1>" });
    /* The page asks for today's date; the recorded day stands in. */
    const path = u.pathname.replace(/\/featured\/\d{4}-\d{2}-\d{2}$/, `/featured/${FEATURED_DAY}`);
    const res = await handler(new Request("https://guerillatype.com" + path + u.search, { method: route.request().method() }));
    await settle();
    const body = Buffer.from(await res.arrayBuffer());
    const headers = {};
    res.headers.forEach((v, k) => { headers[k] = v; });
    route.fulfill({ status: res.status, headers, body });
  });
  /* Random draws from the recorded articles only. */
  await ctx.route("**/data/wikipedia/vital-en.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(Object.entries(ARTICLES).filter(([n]) => !/featured/.test(n)).map(([n, x]) => [x.id, n])) }));
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));

  console.log("\nD. /wikipedia/");
  await page.goto(BASE + "/wikipedia/");
  await page.waitForSelector("#wiki-featured .wiki-featured__title a", { timeout: 15000 });
  const feat = await page.$eval("#wiki-featured", (el) => ({ title: el.querySelector(".wiki-featured__title").textContent, href: el.querySelector(".wiki-featured__title a").getAttribute("href"), extract: (el.querySelector(".wiki-featured__extract") || {}).textContent || "" }));
  chk(feat.title && /^\/read\/\?wiki=en:\d+$/.test(feat.href) && feat.extract.length > 40, "today's featured article, with its first lines, opens in the reader", JSON.stringify(feat).slice(0, 160));
  chk(await page.$eval("h1", (h) => h.textContent.trim()) === "Wikipedia" && !(await page.$(".wiki-note")) && !/filters it/.test(await page.textContent("main")), "the page has its title and no note about filtering (the owner, 8 November 2026)");
  /* Since the quieter menus (release 188) the Library's menu holds its
     main places and Everything in the Library, the page of every link
     of it, Wikipedia among them. */
  const all = await (await fetch(BASE + "/menu/library/all/")).text(); /* release 433: the full list moved here */
  chk(await page.$$eval(".site-header a[href='/menu/library/'], .site-header a[href='/menu/library/all/']", (as) => as.length) > 0 && /href="?\/wikipedia\/"?/.test(all), "Wikipedia is in Everything in the Library, which the Library menu links");
  await page.fill("#wiki-q", "typewriter");
  await page.press("#wiki-q", "Enter");
  await page.waitForSelector("#wiki-results .wiki-row", { timeout: 15000 });
  const rows = await page.$$eval("#wiki-results .wiki-row", (rs) => rs.map((r) => ({ t: r.querySelector(".lib-item__title").textContent, h: r.querySelector(".lib-item__title").getAttribute("href"), type: r.querySelector(".lib-item__type").getAttribute("href") })));
  chk(rows.length > 1 && rows[0].t === "Typewriter" && /^\/practice\/\?book=wiki%3Aen%3A\d+$/.test(rows[0].type), "a search lists articles, each to read or type (Type names no page: it goes on from where typing stopped)", JSON.stringify(rows[0]));
  chk(!/typewriter/i.test(page.url()), "the words searched are not put in the address");
  chk(/articles found/.test(await page.textContent("#wiki-status")), "and says how many it found");
  await page.click("#wiki-random");
  await page.waitForURL(/\/read\/\?wiki=en:\d+/, { timeout: 15000 });
  chk(Object.values(ARTICLES).some((x) => page.url().endsWith(`wiki=en:${x.id}`)), "Random article opens one from the vital list", page.url());

  console.log("\nE. the reader");
  const tt = ARTICLES["Touch typing"];
  await page.goto(`${BASE}/read/?wiki=en:${tt.id}`);
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  const r = await page.evaluate(() => ({
    title: document.querySelector(".reader__title").textContent,
    tab: document.title,
    src: document.querySelector(".reader").dataset.textSource,
    chapters: [...document.querySelectorAll(".reader__chapter-pick option")].map((o) => o.textContent),
    credit: document.querySelector(".reader__wiki-credit").innerHTML,
    type: document.querySelector(".reader__type").textContent.trim(),
    intro: document.querySelector("[data-wiki-intro]").getAttribute("href"),
    back: document.getElementById("reader-back-label").textContent,
    pic: document.querySelector(".reader__wiki-picture figcaption") && document.querySelector(".reader__wiki-picture figcaption").textContent,
  }));
  chk(r.title === "Touch typing" && r.chapters[0] === "1. Introduction" && r.chapters.length >= 3, "the article, its sections as its pages", r.chapters.join(" | "));
  const words = await page.evaluate(() => ({ label: document.querySelector(".reader__chapter-pick .visually-hidden").textContent, pager: [...document.querySelectorAll(".reader__pager button span")].map((s) => s.textContent), nav: document.querySelector(".reader__pager").getAttribute("aria-label"), count: document.querySelector(".reader__count").textContent, facts: document.querySelector(".reader__wiki-facts").textContent, whole: document.querySelector(".reader__single-all").getAttribute("aria-label") }));
  chk(words.label === "Page" && words.pager.join("|") === "Previous page|Next page" && words.nav === "Pages" && /^Page 1 of \d+$/.test(words.count) && /\d+ pages, [\d,]+ words/.test(words.facts) && words.whole === "Whole page" && !/chapter/i.test(JSON.stringify(words)), "and calls them pages: the list, the pager, its count, the facts, Whole page", JSON.stringify(words));
  chk(/oldid=\d+/.test(r.credit) && /action=history/.test(r.credit) && /CC BY-SA 4\.0/.test(r.credit) && /left out/.test(r.credit), "under it, Wikipedia's attribution", r.credit.replace(/<[^>]+>/g, "").slice(0, 200));
  chk(!/Touch typing/.test(r.tab) && /Wikipedia article/.test(r.tab), "the tab's title does not name the article (analytics read it)", r.tab);
  chk(r.type === "Type this article" && /intro=1/.test(r.intro) && r.back === "Back to Wikipedia", "Type this article, Type the introduction, and the way back");
  chk(new RegExp(`^wiki:en:${tt.id}:${tt.rev}$`).test(r.src), "the reader names its text for what attaches to it (data-text-source)", r.src);
  if (r.pic) chk(/Picture: .*(CC|public domain|PD)/i.test(r.pic), "the picture's credit", r.pic);
  /* Links to Wikipedia name the article by its title, on the first
     opening and again when the copy kept on this device is used. Copies
     once had their title replaced by their storage label ("en:<rev>"),
     and every link from them led to a page that does not exist. */
  const wikiLinks = () => page.evaluate(() => [...document.querySelectorAll("[data-wiki-link], .reader__wiki-credit a[href*='wikipedia.org']")].map((a) => a.getAttribute("href")));
  const goodLinks = (hrefs) => hrefs.length >= 3 && hrefs.every((h) => /^https:\/\/en\.wikipedia\.org\/(wiki\/Touch_typing|w\/index\.php\?title=Touch_typing&)/.test(h));
  const first = await wikiLinks();
  chk(goodLinks(first), "Read it on Wikipedia and the attribution link to the article by its title", first.join(" "));
  await page.reload();
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  const reopened = await wikiLinks();
  chk(goodLinks(reopened), "and so do they when the article is opened again from this device's copy", reopened.join(" "));
  const keptKey = await page.evaluate(async () => { const s = await import("/assets/js/wikipedia/store.js"); return s.recentArticles().map((a) => a.key); });
  chk(keptKey.length && keptKey.every((k) => !/^[a-z]{2,3}:\d+$/.test(k)), "Recent articles keep each article's title, not a storage label", keptKey.join(" "));
  /* One paragraph alone: the article's own words (Whole page, and the
     page in its count), and no credit in that view, as no title or byline
     is shown there; back on the whole page, the credit is there again. */
  await page.click('.reader__para[data-para="1"]');
  await page.waitForFunction(() => document.querySelector(".reader").dataset.view === "paragraph", null, { timeout: 10000 });
  const one = await page.evaluate(() => { const seen = (s) => { const el = document.querySelector(s); return !!el && el.getClientRects().length > 0; }; return { whole: document.querySelector(".reader__single-all").getAttribute("aria-label"), count: document.querySelector(".reader__single-count").textContent, credit: seen(".reader__wiki-credit") }; });
  chk(one.whole === "Whole page" && /^Paragraph 2 of \d+, page 1$/.test(one.count) && !one.credit, "one paragraph alone says Whole page, counts within the page, and leaves the credit out", JSON.stringify(one));
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.querySelector(".reader").dataset.view === "chapter", null, { timeout: 10000 });
  chk(await page.evaluate(() => { const el = document.querySelector(".reader__wiki-credit"); return !!el && el.getClientRects().length > 0; }), "back on the whole page, the credit is under it");
  /* The place: chapter 2, paragraph 3, kept and opened again. */
  /* The pages are listed in the reader's More (plans/quiet.md, section 7). */
  await page.click(".reader__more");
  await page.selectOption(".reader__chapter-pick select", "1");
  await page.waitForFunction(() => document.querySelector(".reader__chapter").textContent !== "Introduction");
  await page.evaluate(() => { const el = document.querySelectorAll(".reader__para")[3]; el.scrollIntoView({ block: "start" }); });
  await page.waitForTimeout(1200);
  const saved = await page.evaluate(async (k) => { const m = await import("/assets/js/profiles.js"); return (m.getActive().reading || {})[k]; }, `wiki:en:${tt.id}`);
  chk(saved && saved.ch === 1 && saved.para >= 2 && saved.sig, "the place is kept under the article", JSON.stringify(saved));
  await page.goto(`${BASE}/read/?wiki=en:${tt.id}`);
  await page.waitForSelector(".reader__para");
  await page.waitForTimeout(400);
  chk(await page.$eval(".reader__chapter-pick select", (s) => s.value) === "1", "opened again, it is at that chapter");

  console.log("\nF. typing the introduction");
  await page.goto(BASE + r.intro);
  await page.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 50, null, { timeout: 20000 });
  const run = await page.evaluate(() => ({ text: window.__tt.targetArr.join(""), tab: document.title, cap: (document.getElementById("tt-caption") || {}).innerHTML || "", back: document.getElementById("tt-back-link").getAttribute("href") }));
  chk(/oldid=/.test(run.cap) && /CC BY-SA 4\.0/.test(run.cap), "the practice page shows the attribution under the text");
  chk(!/Touch typing/.test(run.tab), "and its tab does not name the article", run.tab);
  chk(new RegExp(`^/read/\\?wiki=en(%3A|:)${tt.id}`).test(run.back), "its way back is the article in the reader", run.back);
  const plain = await page.evaluate(async (t) => { const m = await import("/assets/js/engine/plain-keys.js"); return [...t].map((c) => m.keyFor(c, true)).join(""); }, run.text);
  await page.focus("#tt-input").catch(() => {});
  await page.keyboard.type(plain, { delay: 2 });
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 30000 });
  const rec = await page.evaluate(async (slug) => { const m = await import("/assets/js/profiles.js"); const p = m.getActive(); return { s: p.sessions[0], bp: (p.bookProgress || {})[slug], best: Object.keys(p.testBests || {}).length, wiki: p.wikipedia }; }, `wiki:en:${tt.id}`);
  chk(rec.s && rec.s.mode === "wikipedia", "the run is a Wikipedia run in history", rec.s && rec.s.mode);
  chk(rec.best === 0 && !rec.s.noBest, "it sets no personal best", rec.best);
  chk(rec.bp && Object.keys(rec.bp.typed || {}).length >= 2, "the introduction's paragraphs are marked typed under the article", rec.bp && Object.keys(rec.bp.typed || {}).join(","));
  chk(rec.wiki && rec.wiki[`en:${tt.id}`] && rec.wiki[`en:${tt.id}`].rev === tt.rev, "and the article is in the profile's list, with its revision");
  const share = await page.evaluate(() => { const b = document.querySelector("[data-share-kind='result']"); return b ? { url: b.getAttribute("data-share-url") || "", short: b.getAttribute("data-share-short") || "" } : null; });
  const shortQ = share && share.url ? share.url.split("#")[0] : "";
  chk(new RegExp(`src=wk%3Aen-${tt.id}-${tt.rev}%3A0%3A0`).test(shortQ) && /mode=wikipedia/.test(shortQ), "its share link names the article's version and page", shortQ);
  chk(share && !/[#&]t=/.test(share.url), "and none of its words", share && share.url.slice(0, 200));
  if (share && share.url) {
    const sp = await ctx.newPage();
    await sp.goto(share.url.replace(/^https?:\/\/[^/]+/, BASE));
    await sp.waitForSelector("[data-wiki-credit]", { timeout: 20000 }).catch(() => {});
    const sh = await sp.evaluate(() => ({ credit: (document.querySelector("[data-wiki-credit]") || {}).innerHTML || "", text: (document.querySelector("[data-role='text']") || {}).textContent || "" }));
    chk(/CC BY-SA 4\.0/.test(sh.credit) && /oldid=/.test(sh.credit), "the share page shows the page typed, with Wikipedia's credit", sh.text.slice(0, 80));
    await sp.close();
  }

  console.log("\nG. resume");
  await page.goto(`${BASE}/practice/?book=wiki%3Aen%3A${tt.id}&ch=1&page=0`);
  await page.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 50, null, { timeout: 20000 });
  const whole = await page.evaluate(() => window.__tt.targetArr.join(""));
  const part = await page.evaluate(async (t) => { const m = await import("/assets/js/engine/plain-keys.js"); return [...t.slice(0, 60)].map((c) => m.keyFor(c, true)).join(""); }, whole);
  await page.focus("#tt-input").catch(() => {});
  await page.keyboard.type(part, { delay: 2 });
  await page.waitForTimeout(400);
  await page.goto(BASE + "/wikipedia/");
  await page.goto(`${BASE}/practice/?book=wiki%3Aen%3A${tt.id}&ch=1&page=0`);
  await page.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 10, null, { timeout: 20000 });
  const again = await page.evaluate(() => window.__tt.targetArr.join(""));
  chk(again.length < whole.length && whole.endsWith(again), "a page left halfway is typed from where it stopped", `${whole.length} then ${again.length}`);

  console.log("\nJ. the place to the character, and progress");
  {
    const slug = `wiki:en:${tt.id}`;
    const enc = `wiki%3Aen%3A${tt.id}`;
    const waitT = (pg = page) => pg.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 10 && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
    const tgt = (pg = page) => pg.evaluate(() => window.__tt.targetArr.join(""));
    const plainOf = (t) => [...t].filter((c) => typeableChar(c)).map((c) => keyFor(c, true)).join("");
    /* A fresh start on the second page: G's spot goes. */
    await page.evaluate(async (slug) => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { for (const k of Object.keys(p.resume || {})) if (k.startsWith("b:" + slug + ":")) delete p.resume[k]; return p; }); }, slug);
    await page.goto(`${BASE}/practice/?book=${enc}&ch=1&page=0`);
    await waitT();
    const pageText = await tgt();
    const counter = await page.textContent(".tt-book-page");
    chk(/^Page 2 of \d+, part 1 of \d+ · \d+% typed$/.test(counter), "the practice page's counter: the page, its part, and how much of the article is typed", counter);
    await page.focus("#tt-input").catch(() => {});
    await page.keyboard.type(plainOf(pageText.slice(0, 60)), { delay: 3 });
    await page.waitForTimeout(300);
    let lead = 60; while (/\s/.test(pageText[lead])) lead++;
    const want = pageText.slice(lead);
    await page.goto(BASE + "/wikipedia/");
    await page.waitForSelector(`#wiki-recent .wiki-row[data-id="${tt.id}"]`);
    const row = await page.$eval(`#wiki-recent .wiki-row[data-id="${tt.id}"]`, (r) => ({ line: r.querySelector(".lib-item__line").textContent, label: r.querySelector(".lib-item__type").textContent, href: r.querySelector(".lib-item__type").getAttribute("href") }));
    chk(/page 2 of \d+, \d+% typed/.test(row.line), "Recent articles: how far it is typed, \"page 2 of 5, n% typed\"", row.line);
    chk(row.label === "Continue" && row.href === `/practice/?book=${enc}`, "and Continue, which names no page", JSON.stringify(row));
    await page.click(`#wiki-recent .wiki-row[data-id="${tt.id}"] .lib-item__type`);
    await waitT();
    const viaContinue = { t: await tgt(), url: page.url() };
    chk(viaContinue.t === want, "Continue: the practice page types from the very character where typing stopped", JSON.stringify({ want: want.slice(0, 30), got: viaContinue.t.slice(0, 30) }));
    chk(/[?&]ch=1&page=0$/.test(viaContinue.url), "and the address names that page", viaContinue.url);
    chk(/Back where you stopped/.test(await page.textContent("#toast").catch(() => "")), "and a note says it is back where you stopped");
    await page.reload();
    await waitT();
    chk(await tgt() === want, "a reload: the same character");
    const tab = await ctx.newPage();
    await tab.goto(`${BASE}/practice/?book=${enc}`);
    await waitT(tab);
    chk(await tgt(tab) === want, "a new tab, by the same Continue: the same character");
    await tab.close();
    await page.goto(BASE + "/wikipedia/");
    await page.goBack();
    await waitT();
    chk(await tgt() === want, "Back to the practice page: the same character");

    /* The reader, by Recent articles. */
    await page.goto(BASE + "/wikipedia/");
    await page.click(`#wiki-recent .wiki-row[data-id="${tt.id}"] .lib-item__title`);
    await page.waitForSelector(".reader__here", { timeout: 15000 }).catch(() => {});
    const rd = await page.evaluate(() => ({
      ch: document.querySelector(".reader__chapter-pick select").value,
      here: (() => { const h = document.querySelector(".reader__here"); if (!h) return ""; const c = h.cloneNode(true); c.querySelectorAll("[data-hl-ui]").forEach((x) => x.remove()); return c.textContent; })(),
      prog: (document.querySelector("[data-wiki-progress] [data-wiki-said]") || {}).textContent || "",
      progShown: (document.querySelector("[data-wiki-progress] [aria-hidden]") || {}).textContent || "",
      cont: (document.querySelector("[data-wiki-continue]") || {}).getAttribute && document.querySelector("[data-wiki-continue]").getAttribute("href"),
      type: document.querySelector(".reader__type").getAttribute("href"),
    }));
    chk(rd.ch === "1" && rd.here && want.startsWith(rd.here), "the reader, from Recent articles: at that page, the word where typing stopped marked", JSON.stringify(rd));
    chk(/^Typing: page 2 of \d+, \d+% typed\.$/.test(rd.prog) && /^Page 2\/\d+ · \d+% typed$/.test(rd.progShown) && rd.cont === `/practice/?book=${enc}`, "it says how far typing has come, with Continue typing", rd.prog);
    const tu = new URL(rd.type, BASE);
    chk(tu.searchParams.get("ch") === "1" && tu.searchParams.get("page") === "0" && tu.searchParams.get("at") === String(lead), "Type this article types from that very character", rd.type);
    /* Type this article is a row of More (the owner's request of 22 November 2026). */
    await page.click(".reader__more");
    await page.click(".reader__type");
    await waitT();
    chk(await tgt() === want, "and does", (await tgt()).slice(0, 30));
    const back = await page.$eval("#tt-back-link", (a) => a.getAttribute("href"));
    await page.goto(BASE + back);
    await page.waitForSelector(".reader__here", { timeout: 15000 }).catch(() => {});
    chk(await page.evaluate(() => document.querySelector(".reader__chapter-pick select").value === "1" && !!document.querySelector(".reader__here")), "the practice page's way back: the reader at that page, the place marked", back);
    await page.click(".reader__more");
    await page.click("[data-wiki-continue]");
    await waitT();
    chk(await tgt() === want, "Continue typing in the reader's More: the same character");
    const link = await ctx.newPage();
    await link.goto(`${BASE}/read/?wiki=en:${tt.id}`);
    await link.waitForSelector(".reader__here", { timeout: 15000 }).catch(() => {});
    chk(await link.evaluate(() => document.querySelector(".reader__chapter-pick select").value === "1" && !!document.querySelector(".reader__here")), "a link to the article inside the site, in a new tab: at that page, the place marked");
    await link.close();

    /* The page typed to its end. */
    await page.goto(`${BASE}/practice/?book=${enc}&ch=1&page=0`);
    await waitT();
    const before = Number(/(\d+)% typed/.exec(await page.textContent(".tt-book-page"))[1]);
    await page.focus("#tt-input").catch(() => {});
    await page.keyboard.type(plainOf(await tgt()), { delay: 2 });
    await page.waitForSelector("#tt-results:not([hidden])", { timeout: 30000 });
    const card = await page.evaluate(() => ({ next: (document.getElementById("tt-next-page") || {}).textContent || "", href: (document.getElementById("tt-next-page") || {}).getAttribute && document.getElementById("tt-next-page").getAttribute("href") }));
    chk(/Continue/.test(card.next) && /ch=1&page=1$/.test(card.href), "the results card: Continue (the owner's request of 22 November 2026), to the second part of this page", JSON.stringify(card));
    await page.goto(BASE + "/wikipedia/");
    await page.waitForSelector(`#wiki-recent .wiki-row[data-id="${tt.id}"]`);
    const row2 = await page.$eval(`#wiki-recent .wiki-row[data-id="${tt.id}"] .lib-item__line`, (e) => e.textContent);
    const after = Number((/(\d+)% typed/.exec(row2) || [0, -1])[1]);
    chk(after > before && /page 2 of/.test(row2), "Recent articles: more of it typed, still on page 2 (its second part)", `${before}% then ${row2}`);
    await page.click(`#wiki-recent .wiki-row[data-id="${tt.id}"] .lib-item__type`);
    await waitT();
    chk(/[?&]ch=1&page=1$/.test(page.url()), "Continue: the next part, from its start", page.url());
    await page.goto(`${BASE}/read/?wiki=en:${tt.id}&ch=1`);
    await page.waitForSelector(".reader__para");
    await page.waitForTimeout(300);
    const marks = await page.evaluate(() => ({ typed: document.querySelectorAll(".reader__para.is-typed").length, ticks: document.querySelectorAll(".reader__para.is-typed .reader__tick").length, said: (document.querySelector(".reader__para.is-typed .visually-hidden") || {}).textContent, opt0: document.querySelector(".reader__chapter-pick option[value='0']").textContent }));
    chk(marks.typed >= 2 && marks.ticks === marks.typed && marks.said === "Typed. ", "the reader marks the paragraphs typed, and says so", JSON.stringify(marks));
    chk(/, typed$/.test(marks.opt0), "and the introduction, typed to its end, is marked typed in the list of pages", marks.opt0);
  }

  console.log("\nH. offline, and failures");
  await page.goto(`${BASE}/read/?wiki=en:${tt.id}`);
  await page.waitForSelector(".reader__para");
  relayMode = "busy";
  await page.goto(`${BASE}/read/?wiki=en:${tt.id}`);
  await page.waitForSelector(".reader__para", { timeout: 15000 }).catch(() => {});
  chk(await page.$$eval(".reader__para", (e) => e.length) > 0, "an article opened before opens from this device when the relay cannot answer");
  await page.goto(`${BASE}/read/?wiki=en:${ARTICLES["Water"].id}`);
  await page.waitForSelector(".reader__status", { timeout: 15000 });
  await page.waitForFunction(() => /cannot be reached/.test(document.querySelector(".reader__status").textContent), null, { timeout: 15000 }).catch(() => {});
  chk(/Wikipedia cannot be reached through this site right now/.test(await page.textContent(".reader__status")), "one never opened says Wikipedia cannot be reached, plainly");
  relayMode = "none";
  await page.goto(BASE + "/wikipedia/");
  await page.waitForFunction(() => /cannot be reached/.test(document.getElementById("wiki-featured").textContent), null, { timeout: 15000 }).catch(() => {});
  chk(/cannot be reached/.test(await page.textContent("#wiki-featured")), "a host with no relay at all (a preview) says the same, and the page stands");
  relayMode = "ok";

  console.log("\nK. a sign no key types, passed over");
  {
    const water = ARTICLES["Water"];
    await page.goto(`${BASE}/read/?wiki=en:${water.id}`);
    await page.waitForSelector(".reader__para", { timeout: 15000 });
    const spot = await page.evaluate(async (id) => {
      const [c, d, k] = await Promise.all([import("/assets/js/wikipedia/client.js"), import("/assets/js/reader/doc.js"), import("/assets/js/wikipedia/clean.js")]);
      const { article } = await c.loadArticle("en", id);
      for (let ch = 0; ch < article.chapters.length; ch++) {
        const paras = d.chapterParas(article.chapters[ch].paragraphs.map((p) => p.text), "wiki:en:" + id);
        for (const p of paras) {
          const t = p.parts[0].text;
          /* A sign of one code unit, in a paragraph with none of two. */
          if (/[\ud800-\udfff]/.test(t)) continue;
          for (let i = 12; i < t.length - 2; i++) if (!k.typeableChar(t[i]) && k.typeableChar(t[i - 1])) return { ch, page: p.page, at: p.parts[0].start + i, sign: t[i] };
        }
      }
      return null;
    }, water.id);
    if (!spot) chk(false, "Water has a sign left as written");
    else {
      await page.goto(`${BASE}/practice/?book=wiki%3Aen%3A${water.id}&ch=${spot.ch}&page=${spot.page}&at=${spot.at - 8}`);
      await page.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 3 && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
      const t = await page.evaluate(() => window.__tt.targetArr);
      const k = t.indexOf(spot.sign);
      let end = k; while (end < t.length && !typeableChar(t[end])) end++;
      await page.focus("#tt-input").catch(() => {});
      await page.keyboard.type(t.slice(0, k).filter((c) => typeableChar(c)).map((c) => keyFor(c, true)).join(""), { delay: 15 });
      const mid = await page.evaluate(() => ({ cursor: window.__tt.cursor, errors: window.__tt.errors }));
      await page.keyboard.type(keyFor(t[end], true), { delay: 15 });
      const got = await page.evaluate(() => ({ cursor: window.__tt.cursor, errors: window.__tt.errors, skipped: window.__tt.skippedSummary().chars, kinds: (window.__tt._skips || []).map((x) => x.kind) }));
      chk(k > 0 && mid.cursor === end && mid.errors === 0, `the cursor passes over "${spot.sign}" as soon as it reaches it`, JSON.stringify({ k, end, mid }));
      chk(got.cursor === end + 1 && got.errors === 0 && got.skipped === 0 && got.kinds.every((x) => x === "keyless"), "neither right nor wrong: no error, nothing counted as skipped", JSON.stringify(got));
    }
  }

  console.log("\nI. Delete");
  await page.goto(BASE + "/wikipedia/");
  await page.waitForSelector("#wiki-recent .wiki-row");
  const before = await page.$$eval("#wiki-recent .wiki-row", (r) => r.length);
  await page.click(`#wiki-recent [data-delete="en:${tt.id}"]`);
  await confirmOk(page, "dialog[open] [data-ok]");
  await page.waitForFunction((n) => document.querySelectorAll("#wiki-recent .wiki-row").length === n - 1, before, { timeout: 10000 });
  const after = await page.evaluate(async (id) => { const m = await import("/assets/js/profiles.js"); const p = m.getActive(); return { w: (p.wikipedia || {})[`en:${id}`], r: (p.reading || {})[`wiki:en:${id}`], bp: (p.bookProgress || {})[`wiki:en:${id}`], resets: Object.keys(p.resets || {}) }; }, tt.id);
  chk(!after.w && !after.r && !after.bp, "Delete takes the article, its place and what was typed of it");
  chk(after.resets.includes(`wiki:en:${tt.id}`) && after.resets.includes(`read:wiki:en:${tt.id}`), "and leaves the notes that keep it deleted on other devices");

  chk(outside.length === 0, "the browser never asked Wikipedia or Wikimedia for anything", outside.slice(0, 3).join(" "));
  const swKept = await page.evaluate(async () => { const out = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) if (r.url.includes("/wikipedia-api/")) out.push(r.url); } return out; });
  chk(swKept.length === 0, "no answer from the relay sits in the service worker's caches", swKept.slice(0, 2).join(" "));
  chk(errs.length === 0, "no script errors", errs.slice(0, 3).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
