#!/usr/bin/env node
/* The poems in the shared files (plans/poems.md, sections 1 and 3).

     A. The data: every poem has a poet, a book, a year in the public
        domain and an address of its own; none that is held back or left
        out is published; none repeats one of the first 267; the known
        faults of cutting are not in any of them.
     B. The files: how many, how large, and that each row and each id
        leads to its poem.
     C. The Pages function, run in Node over the built page: a poem, an
        address with no poem, and a shared file that cannot be had.
     D. The pages, in a browser: the front, a search, a shelf, a poet, a
        poem's page, a poem typed, and a long one a part at a time.

   Run: BASE_URL=http://127.0.0.1:8765 npm run poems */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { sharedPoems, poemDays, writeSharedPoems, typeable, shelfSlug, PART } from "../lib/poems-shared.js";
import { bookYears, shardOf, poemHref, idFromPath, partId, splitPart, findKey, poemWords, wordKey, placesOf, MOVED_POEMS, GONE_POEMS, poemMovedTo } from "../src/assets/js/engine/poem-id.js";
import { partOf, partAt } from "../src/assets/js/engine/poem-store.js";
import { foldText } from "../src/assets/js/util/fold.js";
import { poemToLines } from "../src/assets/js/engine/piece-target.js";

const BASE = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? `  ${x}` : ""}`); if (!ok) fail++; };
const some = (list) => `${list.length}: ${list.slice(0, 4).join(", ")}`;
const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

const { poems, rows, people, old, slugOf, forms, subjects } = sharedPoems();
console.log("## A. The data");
{
  const last = new Date().getFullYear() - 96;
  const none = (n, bad) => chk(!bad.length, n, bad.length ? some(bad.map((p) => p.id || p)) : "");
  chk(poems.length > 5000, "the collection loads", `${poems.length} poems by ${people.length} poets, and the first ${old}`);
  none(`every poem's book is from ${last} or before`, poems.filter((p) => !(p.year > 1500 && p.year <= last)));
  none("every poem names its poet, its book and the page its text is from", poems.filter((p) => !p.author || !p.source || !/^https:\/\/(www\.gutenberg\.org|github\.com\/standardebooks|en\.wikisource\.org)\//.test(p.at)));
  none("every id is the site's shape and leads back to itself", poems.filter((p) => !/^[a-z0-9-]{3,75}$/.test(p.id) || idFromPath(poemHref(p.id)) !== p.id || splitPart(partId(p.id, 9))[0] !== p.id || partId(p.id, 99).length > 80));
  chk(new Set(poems.map((p) => p.id)).size === poems.length, "no two poems share an id");
  /* An address once given leads somewhere: to the poem's new one, or to its poet. */
  const now = new Set(poems.map((p) => p.id)), poets = new Set(poems.map((p) => p.poet));
  const astray = [...Object.entries(MOVED_POEMS).filter(([was, is]) => now.has(was) || !now.has(is)), ...Object.keys(GONE_POEMS).filter((id) => now.has(id) || !poets.has(id.split("--")[0]))];
  chk(!astray.length, "a poem renamed leads to its new name, and one taken off the site to a poet who is here", some(astray));
  const held = new Set([...Object.keys(json("src/data/poems-held.json")), ...Object.keys(json("src/data/poems-left-out.json"))]);
  none("none that is held back is published", poems.filter((p) => held.has(p.id)));
  /* The owner, December 24, 2026: on the shelf with their dates, and off a child's. */
  const dated = json("src/data/poems-dated.json");
  chk(Object.entries(dated).every(([id, year]) => { const p = poems.find((x) => x.id === id); return p && bookYears(p) === String(year) && !p.child; }), "each poem that must say its date is here, says it, and is not on the children's shelf");
  /* The faults a reader found, each now a rule of scripts/verse/cut.mjs. */
  const body = (re) => poems.filter((p) => re.test(p.text));
  none("no note, caption or editor's mark stands in a poem", body(/\[(illustration|footnote|page|pg)|project gutenberg|https?:|^\s*(to|back to) contents$/im));
  none("no poem begins with where it was taken from, or its tune", poems.filter((p) => /^\(?(from|in) (the )?“[^”]{3,60}”\.?\)?$/i.test(p.text.split("\n")[0]) || /^\(?tune[—:. ]/i.test(p.text)));
  none("no poem has a blank line after every line", poems.filter((p) => { const s = p.text.split("\n\n"); return s.length > 12 && s.every((x) => !x.includes("\n")) && !/crane|sandburg/.test(p.id); }));
  none("a poem no key can write is marked so", poems.filter((p) => !p.mute !== typeable(p.text)));
  none("a long poem has its parts, and they are the whole of it", poems.filter((p) => {
    if (!p.parts) return p.text.length > PART * 1.6;
    const whole = poemToLines(p.text).join(" "), parts = p.parts.map((_, i) => poemToLines(partOf(p, i + 1).text).join(" "));
    const mid = Math.floor(whole.length / 2), at = partAt(p, mid);
    return parts.map((x) => x.trim()).join(" ").replace(/\s+/g, " ") !== whole.replace(/\s+/g, " ") || !parts[at.part - 1];
  }));
}

console.log("\n## A2. The poem of the day");
{
  const { from, days, names } = poemDays(), all = [];
  for (let i = 0; i < 366; i++) all.push(new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(5, 10));
  const lost = all.filter((d) => !days.has(d)), per = new Map();
  for (const p of days.values()) per.set(p.author, (per.get(p.author) || 0) + 1);
  chk(/^\d{4}-\d\d-\d\d$/.test(from) && !lost.length && Object.keys(names).length === 366, "every date of the year has its poem", lost.map((d) => `${d} ${names[d] || ""}`).slice(0, 6).join(", "));
  chk(new Set([...days.values()].map((p) => p.id)).size === days.size, "no poem has two dates");
  const many = [...per].filter(([, n]) => n > 12);
  chk(!many.length, "no poet has more than 12 of them", many.map((x) => x.join(" ")).join(", "));
  chk([...days.values()].every((p) => p.text.length < 3000 && !p.mute), "each is short, and every key of it can be typed");
}

console.log("\n## B. The files");
{
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || "/tmp"), "poems-"));
  const { files } = writeSharedPoems(dir);
  chk(files <= 640, "the shared files are few", `${files}`);
  const all = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".json"));
  const { gzipSync } = createRequire(import.meta.url)("node:zlib");
  const big = all.filter((f) => f !== "index.json").map((f) => [gzipSync(fs.readFileSync(path.join(dir, f))).length, f]).sort((a, b) => b[0] - a[0])[0];
  /* A line half remembered: each word's list, unpacked, holds the poem. */
  const index = json(path.join(dir, "index.json")), line = (q) => {
    const lists = poemWords(foldText(q)).map((w) => json(path.join(dir, `w/${wordKey(w)}.json`))[w]).filter(Boolean).map((s) => new Set(placesOf(s)));
    return [...lists[0]].filter((n) => lists.every((s) => s.has(n))).map((n) => index[n][0]);
  };
  const lines = [["miles to go before sleep woods", "robert-frost--stopping-by-woods-on-a-snowy-evening"], ["tirra lirra river lancelot", "alfred-lord-tennyson--the-lady-of-shalott"], ["wandered lonely cloud daffodils", "p-wordsworth-daffodils"]].map(([q, id]) => [q, id, line(q)]);
  chk(lines.every(([, id, got]) => got.includes(id) && got.length < 40), "a few words of a poem find it", lines.map(([q, , got]) => `${q}: ${got.length}`).join("; "));
  chk(index.every((r, i) => i % 5000 || json(path.join(dir, `r/${i >> 8}.json`))[i & 255][0] === r[0]), "and its row is in the file its place names");
  chk(big[0] < 200 * 1024, "none is large, compressed", `${big[1]}, ${Math.round(big[0] / 1024)} KB`);
  const shard = {};
  const lost = poems.filter((p) => !(shard[shardOf(p.id)] ??= json(path.join(dir, `t/${shardOf(p.id)}.json`)))[p.id]);
  chk(!lost.length, "every poem is in the file its id names", lost.length ? some(lost.map((p) => p.id)) : "");
  const frost = json(path.join(dir, `find/${findKey("ro")}.json`)).ro || [];
  chk(frost.some((r) => r[0] === "robert-frost--the-road-not-taken"), "a title is found by the first letters of its words");
  chk(rows.length === poems.length + old, "the index holds every poem and the first ones", `${rows.length}`);
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log("\n## C. The function");
const built = await fetch(`${BASE}/poem/`).then((r) => (r.ok ? r.text() : "")).catch(() => "");
{
  chk(/data-poem-text/.test(built), "the page for a shared poem is built");
  /* A small HTMLRewriter over the built page: enough for the selectors the
     function uses, as scripts/check-public-profile.mjs has. */
  const TAG = /<([a-z0-9]+)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? ""]));
  globalThis.HTMLRewriter = class {
    constructor() { this.rules = []; }
    on(sel, h) { const m = /^([a-z]*)(?:#([\w-]+))?(?:\[([\w:-]+)(?:="([^"]*)")?\])?$/.exec(sel); this.rules.push([m, h]); return this; }
    transform(res) {
      const rules = this.rules;
      const body = (async () => {
        let html = await res.text(), out = "", at = 0;
        for (const t of html.matchAll(TAG)) {
          if (t.index < at) continue;
          const a = attrs(t[2]);
          const hit = rules.filter(([m]) => (!m[1] || m[1] === t[1].toLowerCase()) && (!m[2] || a.id === m[2]) && (!m[3] || (m[3] in a && (m[4] === undefined || a[m[3]] === m[4]))));
          if (!hit.length) continue;
          let inner = null, after = "";
          for (const [, h] of hit) h.element({ setAttribute: (k, v) => { a[k] = v; }, setInnerContent: (v) => { inner = v; }, after: (v) => { after += v; } });
          out += html.slice(at, t.index) + `<${t[1]}${Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join("")}>`;
          at = t.index + t[0].length;
          if (inner !== null) { const end = html.indexOf(`</${t[1]}>`, at); out += inner; at = end; }
          if (after) { const end = html.indexOf(">", at) + 1; out += html.slice(at, end) + after; at = end; }
        }
        return out + html.slice(at);
      })();
      return new Response(new ReadableStream({ async start(c) { c.enqueue(new TextEncoder().encode(await body)); c.close(); } }), { headers: res.headers });
    }
  };
  const { onRequestGet } = await import("../functions/poem/[[path]].js");
  const ask = (p, broken = false) => onRequestGet({ request: new Request(BASE + p, { redirect: "manual" }), env: { ASSETS: { fetch: (r) => (broken && /\/data\/poems\//.test(r.url) ? Promise.resolve(new Response("", { status: 503 })) : fetch(r)) } }, waitUntil() {} });
  const p = poems.find((x) => x.id === "robert-frost--the-road-not-taken"), r = await ask(poemHref(p.id)), html = await r.text();
  chk(r.status === 200 && html.includes("Two roads diverged in a yellow wood") && /<title>“The Road Not Taken” by Robert Frost<\/title>/.test(html), "a poem's address answers with the poem and its title");
  chk(html.includes(`rel="canonical"`) && html.includes(poemHref(p.id)) && !/noindex/.test((html.match(/<meta[^>]*name="?robots[^>]*>/) || [""])[0]) && !r.headers.get("X-Robots-Tag"), "with its own address, open to search engines");
  chk((await ask("/poem/robert-frost/no-such-poem/")).status === 404 && (await ask("/poem/")).status === 404, "an address with no poem is a 404");
  chk((await ask("/poem/robert-frost/the-road-not-taken")).status === 301, "an address with no last slash is sent to the one with it");
  const led = await Promise.all([...Object.keys(MOVED_POEMS), ...Object.keys(GONE_POEMS)].map(async (id) => { const a = await ask(poemHref(id)); return a.status === 301 && a.headers.get("Location") === BASE + poemMovedTo(id); }));
  chk(led.length && led.every(Boolean), "the old address of a poem renamed or taken off is a redirect, never a 404", `${led.length}`);
  const b = await ask(poemHref(p.id), true);
  chk(b.status === 200 && b.headers.get("Cache-Control") === "no-store", "a file that cannot be had is not called a missing poem, and is not kept");
  /* The finished page is kept a day. A deploy changes the built page, by a
     script's stamp if by nothing else, and what was kept is not sent then. */
  const kept = new Map(), waits = [];
  globalThis.caches = { default: { match: async (k) => kept.get(k.url)?.clone(), put: async (k, v) => { kept.set(k.url, new Response(await v.text(), { headers: v.headers })); } } };
  let stamp = "one", files = 0;
  const visit = async () => {
    const r = await onRequestGet({ request: new Request(BASE + poemHref(p.id)), waitUntil: (w) => waits.push(w), env: { ASSETS: { fetch: async (r) => {
      if (/\/data\/poems\//.test(r.url)) files++;
      const a = await fetch(r);
      return /\/poem\/$/.test(r.url) ? new Response((await a.text()).replace("<title", `<meta name="build" content="${stamp}"><title`), { status: a.status }) : a;
    } } } });
    const t = await r.text(); await Promise.all(waits); return t;
  };
  const first = await visit(), again = await visit(), once = files;
  stamp = "two";
  const next = await visit();
  delete globalThis.caches;
  chk(/content="one"/.test(first) && again === first && once === 1, "the page is kept, and the poem's file is read once");
  chk(/content="two"/.test(next) && !/content="one"/.test(next) && next.includes("Two roads diverged"), "a page kept from one build is not sent by the next");
}

console.log("\n## D. The pages");
{
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
  const open = async (url, wait, how = {}) => { const page = await (await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 }, ...how })).newPage(); page.on("pageerror", (e) => chk(false, `no error on ${url}`, String(e).slice(0, 120))); await page.goto(BASE + url, { waitUntil: "domcontentloaded" }); if (wait) await page.waitForFunction(wait, null, { timeout: 20000 }).catch(() => {}); return page; };
  const ready = () => "lcReady" in document.querySelector('[data-lc="poem"]').dataset && !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait");
  const see = (page) => page.evaluate(() => ({ n: document.querySelector("#corpus-count").textContent, front: !document.querySelector("#kind-front").hidden, rows: [...document.querySelectorAll("#corpus-list .lc-row:not([hidden])")].map((e) => e.innerText.replace(/\s+/g, " ")), wide: document.documentElement.scrollWidth > innerWidth }));
  const total = rows.length.toLocaleString("en-US");
  await Promise.all([
    (async () => {
      const page = await open("/poetry/", ready), asked = [];
      page.on("request", (r) => { if (/\/data\/poems\//.test(r.url())) asked.push(r.url()); });
      let s = await see(page);
      chk(s.front && s.rows.length >= 20 && s.n.startsWith(`${total} poems`), "the front has its ways to browse and the well-known poems", `${s.n}; ${s.rows.length} rows`);
      await page.fill("#corpus-search", "listeners");
      await page.waitForFunction(() => document.querySelectorAll("#corpus-list .lc-row:not([hidden])").length < 10, null, { timeout: 10000 }).catch(() => {});
      s = await see(page);
      chk(!s.front && s.rows.some((r) => /The Listeners/.test(r) && /Walter de la Mare/.test(r)), "a search finds a poem by its title", s.n);
      chk(!asked.some((u) => /index\.json/.test(u)), "and never asks for the whole index");
      await page.fill("#corpus-search", "emily dickinson");
      await page.waitForFunction(() => document.querySelectorAll("#corpus-list .lc-row:not([hidden])").length > 50, null, { timeout: 10000 }).catch(() => {});
      s = await see(page);
      chk(s.rows.length > 50 && s.rows.every((r) => /Dickinson/.test(r)), "a search finds a poet's poems", s.n);
      await page.fill("#corpus-search", "");
      await page.waitForFunction(() => !document.querySelector("#kind-front").hidden, null, { timeout: 10000 }).catch(() => {});
      s = await see(page);
      chk(s.front && s.rows.length >= 20 && s.rows.length < 50, "and clearing it brings the front back", `${s.rows.length} rows`);
      await page.context().close();
    })(),
    (async () => {
      const page = await open("/poetry/?q=miles+to+go+before+I+sleep", () => /Stopping by Woods/.test(document.querySelector("#corpus-list").innerText)), s = await see(page);
      chk(s.rows.some((r) => /Stopping by Woods on a Snowy Evening/.test(r)) && s.rows.length < 60, "a search for a line finds the poem it is in", s.n);
      await page.context().close();
    })(),
    ...[["subject=the-sea", /./, "a subject"], ["for=children&form=limericks", /./, "a form, for children"], ["by=robert-frost", /Robert Frost/, "a poet"], ["by=henry-abbey", /Henry Abbey/, "a poet with one poem"]].map(async ([q, re, name]) => {
      const page = await open(`/poetry/?${q}`, ready, { viewport: { width: 390, height: 844 } }), s = await see(page);
      chk(s.rows.length > 0 && s.rows.every((r) => re.test(r)) && / of /.test(s.n) && !s.wide, `${name} opens from its address`, `${s.n}`);
      await page.context().close();
    }),
    (async () => {
      const page = await open("/poem/?id=walter-de-la-mare--the-listeners", () => document.querySelectorAll(".poem-line").length > 20);
      const s = await page.evaluate(() => ({ t: document.querySelector("h1").innerText, lines: document.querySelectorAll(".poem-line:not(.poem-line--break)").length, type: document.querySelector("[data-type-this]").getAttribute("href"), foot: document.querySelector("[data-poem-foot]").innerText }));
      chk(s.t === "The Listeners" && s.lines === 36 && /pid=walter-de-la-mare--the-listeners/.test(s.type) && /Project Gutenberg/.test(s.foot), "a poem's page shows the whole poem and where its text is from", `${s.lines} lines`);
      await page.context().close();
    })(),
    (async () => {
      const long = poems.find((p) => p.id === "alfred-lord-tennyson--the-lady-of-shalott") || poems.find((p) => p.parts && p.parts.length === 3);
      const page = await open(`/practice/?mode=poem&pid=${long.id}&from=poem`, () => document.querySelector(".tt-text")?.innerText.length > 200);
      const first = await page.evaluate(() => [document.querySelector(".tt-text").innerText, document.body.innerText]);
      chk(first[1].includes(`part 1 of ${long.parts.length}`) && first[0].replace(/\s+/g, " ").includes(poemToLines(long.text)[0].trim().slice(0, 20)), "a long poem opens at its first part", long.id);
      await page.goto(`${BASE}/practice/?mode=poem&pid=${long.id}&part=2&from=poem`); await page.waitForFunction(() => /part 2 of/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
      chk(await page.evaluate(() => /part 2 of/.test(document.body.innerText)), "and at the part its address names");
      await page.goto(`${BASE}/read/?poem=${long.id}`); await page.waitForFunction(() => document.querySelector("#reader, main")?.innerText.length > 2500, null, { timeout: 15000 }).catch(() => {});
      chk((await page.evaluate(() => document.querySelector("main").innerText.length)) > 2500, "and the reader has the whole of it");
      await page.context().close();
    })(),
    /* An old link, a favorite and a best of a poem renamed or taken off. */
    (async () => {
      const [was, is] = Object.entries(MOVED_POEMS)[0], gone = Object.keys(GONE_POEMS)[0], at = `/poetry/?by=${gone.split("--")[0]}`;
      const page = await open(`/poem/?id=${was}`, () => location.pathname.startsWith("/poem/") && document.querySelectorAll(".poem-line").length > 4).catch(() => null);
      chk(!!page, "an old address opens the poem under its new name with no function either");
      const names = await page.evaluate(async (ids) => { const m = await (await import("/assets/js/engine/poem-store.js")).poemsByIds(ids); return ids.map((id) => m.get(id)?.title || ""); }, [was, gone]);
      chk(names.every(Boolean), "a list that holds one still has its name", names.join("; "));
      for (const [url, to] of [[`/read/?poem=${was}`, is], [`/practice/?mode=poem&pid=${was}&from=poem`, ""]]) {
        await page.goto(BASE + url); await page.waitForFunction((t) => document.body.innerText.includes(t), names[0], { timeout: 15000 }).catch(() => {});
        chk(await page.evaluate(([t, id]) => document.body.innerText.includes(t) && location.search.includes(id), [names[0], to]), `${url} opens it`);
      }
      for (const url of [`/poem/?id=${gone}`, `/read/?poem=${gone}`, `/practice/?mode=poem&pid=${gone}&from=poem`]) {
        await page.goto(BASE + url).catch(() => {}); await page.waitForURL(BASE + at, { timeout: 15000 }).catch(() => {});
        chk(page.url() === BASE + at, `${url} leads to the poet's poems`, page.url());
      }
      await page.context().close();
    })(),
    (async () => {
      const p = poems.find((x) => x.id === "carl-sandburg--fog"), page = await open(`/practice/?mode=poem&pid=${p.id}&from=poem`, () => document.querySelector(".tt-text")?.innerText.includes("fog"));
      await page.click(".tt-text").catch(() => {});
      await page.keyboard.type(poemToLines(p.text).join(" ").replace(/[—]/g, "--").replace(/[’‘]/g, "'").replace(/[“”]/g, '"'), { delay: 12 });
      await page.waitForFunction((id) => JSON.stringify({ ...localStorage }).includes(id), p.id, { timeout: 8000 }).catch(() => {});
      chk(await page.evaluate((id) => Object.values(localStorage).some((v) => v.includes(`"${id}":{"wpm"`)), p.id), "a shared poem typed to its end is marked typed");
      await page.context().close();
    })(),
  ]);

  /* What scripts/check-mode-pages.mjs asks of a list whose rows are all in
     its page, asked of this one against the data. */
  console.log("\n## E. The list, against the data");
  const n = (x) => x.toLocaleString("en-US");
  {
    const page = await open("/poetry/", () => true, { javaScriptEnabled: false });
    const s = await page.$$eval("#corpus-list .lc-row", (els) => [els.length, els.filter((el) => el.offsetParent && el.querySelector("a[href]")).length]), count = await page.$eval("#corpus-count", (el) => el.textContent.trim());
    chk(s[0] >= 20 && s[0] < 50 && s[1] === s[0] && count === `${total} poems`, "without scripts, the well-known poems are there, each with its link, and the count is the data's", `${s.join(" of ")}; ${count}`);
    await page.context().close();
  }
  const page = await open("/poetry/", ready), long = (k) => (k <= 14 ? "short" : k <= 40 ? "medium" : k <= 100 ? "long" : "longest");
  const HAS = {
    subject: (r, v) => r[5].some((i) => shelfSlug(subjects[i]) === v), form: (r, v) => !!r[4] && shelfSlug(forms[r[4]]) === v,
    length: (r, v) => long(r[3]) === v, for: (r, v) => v === "children" && !!r[6], by: (r, v) => slugOf(r[2]) === v, status: (r, v) => v === "todo",
  };
  const now = () => page.evaluate(() => ({ count: document.querySelector("#corpus-count").textContent.trim(), at: location.search, ids: [...document.querySelectorAll('[data-lc-results] .lc-row:not([data-everyone])')].filter((el) => !el.hidden && el.offsetParent).map((el) => el.dataset.id) }));
  const choose = async (sel, v) => {
    await page.selectOption(sel, v);
    await page.waitForFunction(ready, null, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    return now();
  };
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  await page.click("[data-lc-open]");
  const fields = await page.$$eval("[data-lc-filter]", (els) => els.map((el) => [el.dataset.lcFilter, [...el.options].map((o) => o.value).filter(Boolean)]));
  const wrong = [];
  let tried = 0;
  for (const [key, all] of fields) {
    /* The Poet filter's hundreds are tried on 30, from first to last. */
    const values = all.length > 40 ? Array.from({ length: 30 }, (_, i) => all[Math.round((i * (all.length - 1)) / 29)]) : all;
    for (const v of values) {
      const want = HAS[key] ? rows.filter((r) => HAS[key](r, v)).map((r) => r[0]) : null, s = await choose(`[data-lc-filter="${key}"]`, v);
      tried++;
      const counted = want && (want.length === rows.length ? s.count.startsWith(`${total} `) || s.count.startsWith(`${total} of ${total}`) : s.count.startsWith(`${n(want.length)} of ${total} poems`));
      if (!counted || !same([...s.ids].sort(), want.slice(0, 200).sort()) || new URLSearchParams(s.at).get(key) !== v) wrong.push(`${key}=${v}: ${s.ids.length} shown, ${want && want.length} expected, "${s.count}", ${s.at}`);
    }
    await choose(`[data-lc-filter="${key}"]`, "");
  }
  chk(!wrong.length && tried > 60 && fields.length === Object.keys(HAS).length, `every filter choice (${tried}) shows its poems, says how many of how many, and is in the address`, wrong.slice(0, 3).join("; "));
  const name = (r) => foldText(r[1]).replace(/^[^a-z0-9]+/, "").replace(/^(the|a|an) /, ""), sorted = (f) => rows.map((r, i) => [r, i]).sort((a, b) => f(a[0], b[0]) || a[1] - b[1]).slice(0, 200).map(([r]) => r[0]);
  const ORDER = { name: () => sorted((a, b) => name(a).localeCompare(name(b))), length: () => sorted((a, b) => a[3] - b[3]), "length-desc": () => sorted((a, b) => b[3] - a[3]), recent: () => rows.slice(0, 200).map((r) => r[0]) };
  const sorts = await page.$$eval("[data-lc-sort] option", (els) => els.map((o) => o.value).filter(Boolean)), out = [];
  for (const so of sorts) {
    const s = await choose("[data-lc-sort]", so), want = ORDER[so] && ORDER[so]();
    if (!want || !same(s.ids, want) || new URLSearchParams(s.at).get("sort") !== so) out.push(`${so}: ${s.ids.slice(0, 3)} for ${want && want.slice(0, 3)}`);
  }
  chk(!out.length && sorts.length === Object.keys(ORDER).length, `every sort (${sorts.length}) puts the poems in its order, and is in the address`, out.join("; "));
  await page.context().close();
  {
    const page = await open("/poetry/?subject=the-sea&sort=length", ready), s = await page.evaluate(() => ({ count: document.querySelector("#corpus-count").textContent.trim(), f: document.querySelector('[data-lc-filter="subject"]').value, so: document.querySelector("[data-lc-sort]").value, first: document.querySelector("[data-lc-results] .lc-row:not([hidden]):not([data-everyone])").dataset.id }));
    const sea = rows.filter((r) => HAS.subject(r, "the-sea")), least = Math.min(...sea.map((r) => r[3]));
    chk(s.f === "the-sea" && s.so === "length" && s.count.startsWith(`${n(sea.length)} of ${total} poems`) && sea.find((r) => r[0] === s.first)?.[3] === least, "an address with a filter and a sort opens with both", s.count);
    await page.context().close();
  }
  await browser.close();
}
console.log(fail ? `\nFAIL: ${fail}` : "\nPASS");
process.exit(fail ? 1 : 0);
