#!/usr/bin/env node
/* The 1911 encyclopedia (release 264, the whole of it since release
   274; notes/eb1911.md, lib/eb1911.js, src/assets/js/eb1911/data.js).

   Node, from the files in src/data/eb1911/:
     A. Every article has its credit and source: a title, the volume
        and page where the encyclopedia printed it (the page when
        Wikisource gives it), and its Wikisource address; the reader, the practice page's Details and the page's
        i box credit the encyclopedia of 1911 and say it is a reference
        of 1911 that later knowledge has overtaken in places, and no
        sentence of them says it is right.
     B. No empty article: every one has a section, every section a
        paragraph, every paragraph words, and its count of characters is
        the sum of its paragraphs'.
     C. The excluded list (scripts/lib/eb1911-excluded.json, its rule in
        notes/eb1911.md) is honored: none of its articles is here, and
        each has its reason.
     D. The files stay within their byte limits: a text file within
        SHARD_BYTES or one article alone, an A to Z page within
        PAGE_BYTES, no page across two letters, the ids in order, and
        the index finds every article in its file (shardOf) and every
        row on its page; the titles file names every article, and the
        title search's files hold each row under the first character of
        each word of its title, each small enough for a phone. The
        site's new files stay well under the file budget (at most
        1,500).
     E. The length estimate is right: "about 40 minutes" for 8,000
        characters at 40 wpm, the same rule as every typing time on the
        site (util/time-text.js), the person's own speed in its place.
     F. The place is kept between sections: typing a section to its end
        puts the place at the start of the next (engine/resume-spot.js,
        bookPlace, and reader/doc.js placeInChapter), a page left part
        way is kept to the character, and the article's slug is one the
        book machinery takes (engine/book-structure.js).
     G. The counts in notes/eb1911.md and the report are the files'
        own (notes/data/eb1911-report.json); an article not proofread
        is marked; and when the cache is here (.cache/eb1911: the
        download's, or Wikisource's rendering), the files are what the
        import makes of it (scripts/import-eb1911.mjs --check).

   With BASE_URL, a browser:
     H. /library/encyclopedia/ links each letter to a page of its own,
        which draws its rows, each with its time to type and Type, under
        a letter bar, a title and a description of its own; the search,
        from another letter's page, finds an article by its title.
     I. /read/?eb=<id> is the article's page: the credit, the length, the
        progress, Type the opening paragraph and Type the whole article.
     J. /practice/?book=eb:<id>&ch=0&p=p0 types the opening paragraph
        alone; Encyclopedia on the mode bar (?mode=encyclopedia) becomes
        an article's opening paragraph; and with the first section typed,
        /practice/?book=eb:<id> opens at the second.

   Usage: node scripts/check-encyclopedia.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-encyclopedia.mjs */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };

const { EB_DIR, SHARD_BYTES, PAGE_BYTES, LETTERS, readEb1911, articleId } = await import("../lib/eb1911.js");
const { shardOf, ebLength, ebOpeningUrl, ebPracticeUrl, ebReadUrl, isEbId } = await import("../src/assets/js/eb1911/data.js");
const { durationText, typeMinutes } = await import("../src/assets/js/util/time-text.js");
const { isEbBookSlug, isOutsideLibrarySlug, bookStructureSig } = await import("../src/assets/js/engine/book-structure.js");

const d = readEb1911();
chk(!!d, "the encyclopedia's files are in src/data/eb1911", EB_DIR);
if (!d) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
const { index } = d;
const shards = index.s.map((_, k) => d.shard(k));
const all = [];
shards.forEach((file, k) => { for (const [id, a] of Object.entries(file)) all.push({ id, k, a }); });

/* ── A. credit and source ─────────────────────────────────────────── */
console.log("A. Credit and source");
const noCredit = all.filter(({ a }) => !(typeof a.t === "string" && a.t.trim() && Number.isInteger(a.v) && a.v >= 1 && a.v <= 29 && Number.isInteger(a.pg) && a.pg >= 0));
chk(noCredit.length === 0, `every article (${all.length.toLocaleString("en-US")}) has its title and the volume it was printed in`, noCredit.slice(0, 5).map((x) => x.id).join(", "));
const paged = all.filter(({ a }) => a.pg > 0).length;
chk(paged / all.length > 0.99, "and nearly every one the page it begins on (0 only where Wikisource gives none: an article set on its own page, or one that opens on a plate)", `${(all.length - paged).toLocaleString("en-US")} without`);
const read = (f) => fs.readFileSync(f, "utf8");
const readBoot = read("src/assets/js/pages/read-boot.js");
const practice = read("src/assets/js/pages/practice-boot.js");
const page = read("src/library-encyclopedia.njk");
const guide = read("src/_includes/partials/guide/encyclopedia.md");
chk(/eleventh edition \(1911\)/.test(readBoot) && /later knowledge has overtaken it in places/.test(readBoot) && /ebSourceUrl\(a\)/.test(readBoot) && /Wikisource/.test(readBoot), "the reader credits the encyclopedia of 1911, says later knowledge has overtaken it, and links the article on Wikisource");
chk(/isEb\(\) && state\._eb/.test(practice) && /eleventh edition \(1911\)/.test(practice) && /later knowledge has overtaken it in places/.test(practice), "the results card's Details credits it the same way");
chk(/infoSheet "eb-about"/.test(page) && /reference work of 1911: later knowledge has overtaken it in places/.test(page) && /nothing here says it is right/.test(page), "the page's i box says it is a reference work of 1911 that later knowledge has overtaken, and claims nothing for it");
chk(/<dl class="you-help">/.test(page) && ["Source", "Left out", "How to use"].every((t) => page.includes(`<dt>${t}</dt>`)) && !/<div class="dict-about"><p>|<p>[^<]*Left out/.test(page), "the About sheet is three labeled lines: Source, Left out and How to use (release 294)");
const claims = /\b(accurate|correct|reliable|authoritative|up to date|up-to-date|trustworthy)\b/i;
chk(![page, guide].some((t) => claims.test(t.replace(/\{#[\s\S]*?#\}/g, ""))), "no sentence on the page or in the guide calls it accurate, correct, reliable or up to date");
const { ebSourceUrl } = await import("../src/assets/js/eb1911/data.js");
const sample = all[Math.floor(all.length / 2)];
chk(/^https:\/\/en\.wikisource\.org\/wiki\/1911_Encyclop%C3%A6dia_Britannica\/\S+$/.test(ebSourceUrl({ title: sample.a.t })), "an article's source is its page on Wikisource", ebSourceUrl({ title: sample.a.t }));

/* ── B. no empty article ──────────────────────────────────────────── */
console.log("B. No empty article");
const empty = all.filter(({ a }) => !Array.isArray(a.c) || !a.c.length || a.c.some((c) => !Array.isArray(c) || !Array.isArray(c[1]) || !c[1].length || c[1].some((p) => typeof p !== "string" || !/[A-Za-z0-9\u00C0-\u024F]/.test(p))));
chk(empty.length === 0, "every article has a section, every section a paragraph, every paragraph a letter or figure to type", empty.slice(0, 5).map((x) => x.id).join(", "));
const miscount = all.filter(({ a }) => a.n !== a.c.reduce((n, c) => n + c[1].reduce((m, p) => m + p.length, 0), 0));
chk(miscount.length === 0, "each article's count of characters is the sum of its paragraphs'", miscount.slice(0, 5).map((x) => x.id).join(", "));
const titled = all.filter(({ a }) => a.c.length > 1 && a.c.some((c) => !c[0] || !String(c[0]).trim()));
chk(titled.length === 0, "an article of several sections names each one", titled.slice(0, 5).map((x) => x.id).join(", "));
chk(index.n === all.length && index.chars === all.reduce((n, x) => n + x.a.n, 0), "the index's counts are the files' own", `${index.n} / ${all.length}`);
const leftMarks = all.filter(({ a }) => a.c.some((c) => c[1].some((p) => /\[edit\]|Page:EB1911|cite_note|[\u200b\u00ad]/.test(p))));
chk(leftMarks.length === 0, "no page name, link to a note or invisible character is left in the text", leftMarks.slice(0, 5).map((x) => x.id).join(", "));

/* ── C. the excluded list ─────────────────────────────────────────── */
console.log("C. The excluded list");
const excluded = JSON.parse(read("scripts/lib/eb1911-excluded.json"));
chk(typeof excluded.rule === "string" && excluded.rule.length > 40 && Array.isArray(excluded.articles), "the list states its rule and lists its articles");
chk(excluded.articles.every((x) => x && x.title && x.reason && x.reason.length > 10), "each excluded article has its reason");
const ids = new Set(all.map((x) => x.id));
const titles = new Set(all.map((x) => x.a.t));
const kept = excluded.articles.filter((x) => titles.has(x.title) || ids.has(articleId(x.title)));
chk(kept.length === 0, "no excluded article is in the files", kept.map((x) => x.title).join(", "));
const notes = read("notes/eb1911.md");
chk(excluded.articles.every((x) => notes.includes(x.title)), "notes/eb1911.md names every excluded article");

/* ── D. the files' sizes ──────────────────────────────────────────── */
console.log("D. The files' sizes");
const bytes = (f) => fs.statSync(f).size;
const bigShards = index.s.map((_, k) => ({ k, b: bytes(path.join(EB_DIR, "a", `${k}.json`)), n: Object.keys(shards[k]).length })).filter((x) => x.b > SHARD_BYTES && x.n > 1);
chk(bigShards.length === 0, `every text file is within ${SHARD_BYTES / 1024} KB, or one article alone`, bigShards.slice(0, 5).map((x) => `${x.k}: ${x.b}`).join(", "));
const sorted = all.every((x, i) => i === 0 || all[i - 1].id < x.id);
chk(sorted, "the articles run in id order across the text files");
chk(index.s.every((first, k) => Object.keys(shards[k])[0] === first), "the index names each text file's first article");
const lost = all.filter((x) => shardOf(index.s, x.id) !== x.k);
chk(lost.length === 0, "the index finds every article in its file", lost.slice(0, 5).map((x) => x.id).join(", "));
chk(all.every((x) => isEbId(x.id) && x.id.length <= 80 && LETTERS.includes(x.id[0])), "every id is a slug of at most 80 characters that starts with a letter");
let rows = 0, bigPages = [], crossed = [], misplaced = [];
for (const [l, pages] of Object.entries(index.l)) {
  pages.forEach(([first, count], n) => {
    const f = path.join(EB_DIR, "az", `${l}-${n}.json`);
    const list = JSON.parse(read(f));
    rows += list.length;
    if (bytes(f) > PAGE_BYTES && list.length > 1) bigPages.push(`${l}-${n}`);
    if (list.some((r) => r[0][0] !== l)) crossed.push(`${l}-${n}`);
    if (list[0][0] !== first || list.length !== count) misplaced.push(`${l}-${n}`);
  });
}
chk(bigPages.length === 0, `every A to Z page is within ${PAGE_BYTES / 1024} KB`, bigPages.join(", "));
chk(crossed.length === 0 && misplaced.length === 0, "no page holds two letters, and the index names each page's first article and count", [...crossed, ...misplaced].join(", "));
chk(rows === all.length, "the A to Z pages hold every article once", `${rows} / ${all.length}`);
const { ebSlug, ebWords } = await import("../src/assets/js/eb1911/slug.js");
const titlesFile = JSON.parse(read(path.join(EB_DIR, "titles.json")));
const fromTitles = titlesFile.map((r) => (typeof r === "string" ? [ebSlug(r), r] : r));
const byId = new Map(all.map((x) => [x.id, x.a.t]));
chk(fromTitles.length === all.length && fromTitles.every(([id, t]) => byId.get(id) === t), "the titles file names every article, by its bare title when the id is its slug, for site search");
chk(articleId === ebSlug, "the import and site search make an id from a title the same way (eb1911/slug.js)");
const tBytes = bytes(path.join(EB_DIR, "titles.json"));
chk(tBytes <= 1024 * 1024, "the titles file stays within 1 MB", `${Math.round(tBytes / 1024)} KB`);
/* The title search's files: every row under each first character of
   its title's words, and nowhere else. */
const wordFiles = index.w || [];
let wRows = 0, wWrong = [], wBig = [];
const wantRows = new Map();
for (const x of all) for (const c of new Set(ebWords(x.a.t).map((w) => w[0]))) wantRows.set(c, (wantRows.get(c) || 0) + 1);
for (const c of wordFiles) {
  const f = path.join(EB_DIR, "t", `${c}.json`);
  const list = JSON.parse(read(f));
  wRows += list.length;
  if (bytes(f) > 512 * 1024) wBig.push(`${c}: ${Math.round(bytes(f) / 1024)} KB`);
  if (list.length !== wantRows.get(c) || list.some((r) => !ebWords(r[1]).some((w) => w[0] === c) || byId.get(r[0]) !== r[1])) wWrong.push(c);
}
chk(wordFiles.length === wantRows.size && wWrong.length === 0, "the title search's files hold each article under the first character of each word of its title", wWrong.join(", "));
chk(wBig.length === 0, "each title search file stays within 512 KB, for a phone", wBig.join(", "));
let files = 0;
const walk = (dir) => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p); else files++; } };
walk(EB_DIR);
chk(files <= 1500, "the encyclopedia adds at most 1,500 files to the site", `${files} files`);

/* ── E. the length estimate ───────────────────────────────────────── */
console.log("E. The length estimate");
chk(ebLength(8000, 40) === "about 40 minutes", "8,000 characters at 40 wpm is about 40 minutes", ebLength(8000, 40));
chk(ebLength(8000, 80) === "about 20 minutes" && ebLength(150, 40) === "under a minute" && ebLength(48000, 40) === "about 4 hours", "at 80 wpm half that; a short paragraph is under a minute; 48,000 characters is about 4 hours", [ebLength(8000, 80), ebLength(150, 40), ebLength(48000, 40)].join(" | "));
const wrong = all.filter((x) => ebLength(x.a.n, 40) !== durationText(typeMinutes(x.a.n, 40)));
chk(wrong.length === 0, "every article's time is the site's typing time for its characters");
chk(/ebLength\(a\.chars, sp\.wpm\)/.test(readBoot) && /speedNow\(\)/.test(readBoot), "the article's page gives its time at the person's own speed, or 40 wpm");
const pageJs = read("src/assets/js/pages/encyclopedia-page.js");
chk(/typeRowHtml\(chars, speed\.wpm \|\| DEFAULT_WPM, speed\.speed\)/.test(pageJs) && /time\.type\(r\.chars\)/.test(page), "each row gives the time before it starts, from its characters");

/* ── F. the place between sections ────────────────────────────────── */
console.log("F. The place between sections");
chk(isEbBookSlug("eb:balkan-peninsula") && !isEbBookSlug("eb:Balkan") && !isEbBookSlug("eb:") && isOutsideLibrarySlug("eb:abbey"), "eb:<id> is a book slug outside the library");
chk(ebOpeningUrl("abbey") === "/practice/?book=eb%3Aabbey&ch=0&p=p0" && ebPracticeUrl("abbey") === "/practice/?book=eb%3Aabbey" && ebReadUrl("abbey") === "/read/?eb=abbey", "the opening paragraph, the whole article and the reader each have their address");
const many = all.find((x) => x.a.c.length >= 2);
if (many) {
  const { bookPlace } = await import("../src/assets/js/engine/resume-spot.js");
  const { placeInChapter } = await import("../src/assets/js/reader/doc.js").catch(() => ({}));
  const chapters = many.a.c.map(([title, paras]) => ({ title, paragraphs: paras.map((text, i) => ({ id: `p${i}`, text })) }));
  const sig = bookStructureSig(chapters);
  const slug = `eb:${many.id}`;
  const at = new Date(Date.now() - 60000).toISOString();
  const typed = Object.fromEntries(chapters[0].paragraphs.map((p) => [`0:${p.id}`, { wpm: 50, acc: 98, at }]));
  const prof = { bookProgress: { [slug]: { typed, sig, lastChapter: 0 } }, resume: {} };
  const place = bookPlace(prof, slug, sig);
  chk(place && place.kind === "after" && place.ch === 0 && place.para === chapters[0].paragraphs.length - 1, "the first section typed to its end is kept as typed", JSON.stringify(place));
  if (typeof placeInChapter === "function") {
    const got = placeInChapter(place, chapters[0].paragraphs.map((p) => p.text));
    chk(got && got.next === true, "and the place is the start of the next section", JSON.stringify(got));
  } else chk(false, "reader/doc.js placeInChapter can be read in node");
  const spotProf = { bookProgress: {}, resume: { [`b:${slug}:1:p0`]: { at, offset: 25, len: 1000 } } };
  const spot = bookPlace(spotProf, slug, sig);
  chk(spot && spot.kind === "spot" && spot.ch === 1 && spot.offset === 25, "a page of the second section left part way is kept to the character", JSON.stringify(spot));
} else chk(false, "an article of several sections to test the place with");
chk(/isEbBookSlug\(state\.bookSlug\) \|\|/.test(practice) && /state\._continue = /.test(practice), "the whole article, opened without a place, goes on where typing stopped (practice-boot.js, continueBook)");

/* ── G. the files are the import's ────────────────────────────────── */
console.log("G. The import");
const report = JSON.parse(read("notes/data/eb1911-report.json"));
chk(report.kept === all.length && report.chars === index.chars && report.files === files, "the report's counts are the files' own", `${report.kept} / ${all.length}`);
const num = (n) => Number(n).toLocaleString("en-US");
chk(notes.includes(`Kept: ${num(report.kept)} articles`) && notes.includes(`${num(report.chars)} characters`), "notes/eb1911.md states the counts the report gives");
const markedQ = all.filter(({ a }) => a.q != null);
chk(markedQ.every(({ a }) => [0, 1, 2].includes(a.q)) && markedQ.length === Object.values(report.marked || {}).reduce((n, c) => n + c, 0), "an article not proofread on Wikisource is marked (q 1 or 2, 0 when set on its own page), as many as the report counts", `${markedQ.length}`);
chk(index.u === markedQ.length && /\{\{ eb1911\.unproofread \| num \}\} are not proofread there yet/.test(guide) && /unproofread: d \? d\.index\.u/.test(read("src/_data/eb1911.js")), "the guide gives how many are not proofread from the files (index.json), not a number written in", `${index.u} / ${markedQ.length}`);
chk(/\{\{ eb1911\.total \| num \}\}/.test(guide) && /\{\{ eb\.total \| num \}\}/.test(page) && /\{\{ eb1911\.total \| num \}\}/.test(read("src/license.md")), "the guide, the page's i box and the license page count the articles from the files");
const hasDump = fs.existsSync(".cache/eb1911/dump") && fs.readdirSync(".cache/eb1911/dump").some((d) => fs.existsSync(path.join(".cache/eb1911/dump", d, "templates.json")));
if (hasDump || (!/download/.test(report.source || "") && fs.existsSync(".cache/eb1911/list.json"))) {
  const r = spawnSync(process.execPath, ["scripts/import-eb1911.mjs", "--check"], { encoding: "utf8" });
  chk(r.status === 0, "the files are what scripts/import-eb1911.mjs makes of the cache", (r.stdout + r.stderr).trim().split("\n").pop());
} else console.log("  SKIP  no cache here (.cache/eb1911): run node scripts/import-eb1911.mjs --dump=<a download of English Wikisource> to check the files against it");

/* ── H to J. in a browser ─────────────────────────────────────────── */
if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  console.log("H. The A to Z pages");
  /* The first page: the letters, each a link to a page of its own, and
     the search; no list of articles (release 275). */
  await p.goto(`${B}/library/encyclopedia/`, { waitUntil: "load" });
  const hub = await p.evaluate(() => ({ links: [...document.querySelectorAll("#eb-index a[data-letter]")].map((a) => [a.dataset.letter, a.getAttribute("href")]), rows: document.querySelectorAll("#eb-list .eb-row").length, title: document.title }));
  const have = Object.keys(index.l);
  chk(JSON.stringify(hub.links) === JSON.stringify(have.map((l) => [l, `/library/encyclopedia/${l}/`])) && hub.rows === 0, "the first page links every letter that has articles to a page of its own, and lists no article", JSON.stringify(hub.links.slice(0, 3)) + " " + hub.rows);
  const L = index.l.m ? "m" : have[1];
  await p.goto(`${B}/library/encyclopedia/${L}/`, { waitUntil: "load" });
  await p.waitForFunction((n) => document.querySelectorAll("#eb-list .eb-row").length > n, 60, { timeout: 15000 }).catch(() => {});
  const first = await p.evaluate(() => [...document.querySelectorAll("#eb-list .eb-row")].map((li) => ({ id: li.dataset.id, time: (li.querySelector("[data-time-type]") || {}).textContent || "", type: (li.querySelector(".lib-item__type") || {}).getAttribute("href") || "" })));
  chk(first.length > 60, `a letter's page (${L.toUpperCase()}) draws past its first screen`, first.length);
  chk(first.every((r) => r.id[0] === L), "and holds only that letter's articles");
  chk(first.every((r) => /^(about \d[\d,.]* (minute|minutes|hour|hours)|under a minute) to type$/.test(r.time) && r.type === `/practice/?book=eb:${r.id}&ch=0&p=p0`), "every row says how long it takes to type, and Type types its opening paragraph", JSON.stringify(first.find((r) => !/to type$/.test(r.time)) || ""));
  const bar = await p.evaluate(() => ({ cur: [...document.querySelectorAll('#eb-index a[aria-current="page"]')].map((a) => a.dataset.letter), n: document.querySelectorAll("#eb-index a[data-letter]").length, title: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content || "" }));
  chk(bar.n === have.length && bar.cur.join() === L, "it has the letter bar, with its own letter marked", JSON.stringify(bar));
  chk(bar.title === `1911 encyclopedia: ${L.toUpperCase()} | GuerillaType` && bar.desc === `Articles of the 1911 encyclopedia beginning with ${L.toUpperCase()}, a public-domain reference work, to read and type.`, "and a title and description of its own", bar.title + " / " + bar.desc);
  const target = many || all[0];
  const word = target.a.t.split(/[\s,]+/).find((w) => w.length >= 5) || target.a.t;
  /* The search finds an article of any letter, from any of the pages. */
  await p.goto(`${B}/library/encyclopedia/${target.id[0] === "a" ? "b" : "a"}/`, { waitUntil: "load" });
  await p.fill("#eb-q", word);
  await p.waitForFunction((id) => !!document.getElementById(`a-${id}`), target.id, { timeout: 10000 }).catch(() => {});
  chk(await p.evaluate((id) => !!document.getElementById(`a-${id}`), target.id), `the search finds an article by a word of its title ("${word}")`);
  chk(/found/.test(await p.textContent("#eb-status")), "and says how many it found", await p.textContent("#eb-status"));

  console.log("I. The article's page");
  await p.goto(`${B}/read/?eb=${target.id}`, { waitUntil: "load" });
  await p.waitForSelector(".reader__eb", { timeout: 15000 }).catch(() => {});
  const lead = await p.evaluate(() => { const e = document.querySelector(".reader__eb"); const sh = document.getElementById("eb-article-about"); return e && sh ? { text: e.textContent + " " + sh.textContent, sub: (document.querySelector(".reader__byline") || {}).textContent, info: !!document.querySelector(".reader__titlerow .info-btn[data-opens=eb-article-about]"), plain: !/Encyclopædia/.test([".reader__head", ".reader__eb", ".reader__titlerow"].map((x) => (document.querySelector(x) || {}).textContent || "").join(" ")), opening: (e.querySelector("[data-eb-opening]") || {}).getAttribute("href"), whole: (e.querySelector("[data-eb-whole]") || {}).getAttribute("href") } : null; });
  chk(!!lead && /eleventh edition \(1911\)/.test(lead.text) && /later knowledge has overtaken it in places/.test(lead.text), "the article's information sheet credits the encyclopedia of 1911 and says later knowledge has overtaken it", lead && lead.text.slice(0, 160));
  chk(!!lead && lead.info && /^Encyclopedia Britannica, 1911/.test(lead.sub || "") && lead.plain, "the page itself says Encyclopedia Britannica, 1911 under the title, has an information button beside it, and keeps the formal spelling to the sheet", lead && lead.sub);
  chk(!!lead && new RegExp(`${ebLength(target.a.n, 40)} to type at 40 wpm`).test(lead.text), "it says how long the article takes to type, before it starts", lead && lead.text);
  chk(!!lead && /Not typed yet\./.test(lead.text), "and how much of it is typed");
  chk(!!lead && lead.opening === `/practice/?book=eb%3A${target.id}&ch=0&p=p0` && lead.whole === `/practice/?book=eb%3A${target.id}`, "Type the opening paragraph and Type the whole article lead to the practice page");
  chk(await p.evaluate(() => /Wikisource/.test((document.querySelector(".reader__source") || {}).textContent || "")), "the source is linked under the text");

  console.log("J. Typing it");
  await p.goto(`${B}/practice/?book=eb:${target.id}&ch=0&p=p0`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__ttEngine || document.querySelector("#tt-text .word, #tt-text letter, #tt-text span"), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(800);
  const opening = target.a.c[0][1][0];
  const shown = await p.evaluate(() => (document.getElementById("tt-text") || document.body).textContent.replace(/\s+/g, " ").trim());
  chk(shown.startsWith(opening.slice(0, 40).replace(/\s+/g, " ")) && !shown.includes((target.a.c[0][1][1] || "\u0000").slice(0, 40)), "the opening paragraph alone is the test", shown.slice(0, 80));
  await p.goto(`${B}/practice/?mode=encyclopedia`, { waitUntil: "load" });
  await p.waitForFunction(() => /book=eb%3A|book=eb:/.test(location.search), null, { timeout: 15000 }).catch(() => {});
  chk(/book=eb(%3A|:)[a-z0-9-]+/.test(await p.evaluate(() => location.search)) && /p=p0/.test(await p.evaluate(() => location.search)), "Encyclopedia on the mode bar types an article's opening paragraph", await p.evaluate(() => location.search));
  /* The first section typed, in this browser's profile: the whole
     article opens at the second. */
  const chapters = target.a.c.map(([title, paras]) => ({ title, paragraphs: paras.map((text, i) => ({ id: `p${i}`, text })) }));
  const sig = bookStructureSig(chapters);
  /* Through the site's own profile code, which makes the profile when a
     fresh browser has none yet. */
  await p.evaluate(async ({ slug, sig, n }) => {
    const m = await import("/assets/js/profiles.js");
    const at = new Date(Date.now() - 60000).toISOString();
    const typed = {};
    for (let i = 0; i < n; i++) typed[`0:p${i}`] = { wpm: 50, acc: 98, at };
    m.updateActive((q) => { q.bookProgress = { ...(q.bookProgress || {}), [slug]: { typed, sig, lastChapter: 0 } }; return q; });
  }, { slug: `eb:${target.id}`, sig, n: chapters[0].paragraphs.length });
  await p.goto(`${B}/practice/?book=eb:${target.id}`, { waitUntil: "load" });
  await p.waitForFunction(() => new URLSearchParams(location.search).has("ch"), null, { timeout: 15000 }).catch(() => {});
  chk(new URLSearchParams(await p.evaluate(() => location.search)).get("ch") === "1", "with the first section typed, the whole article opens at the second", await p.evaluate(() => location.search));
  await p.goto(`${B}/read/?eb=${target.id}`, { waitUntil: "load" });
  await p.waitForSelector(".reader__eb", { timeout: 15000 }).catch(() => {});
  chk(/\d+% typed: .* left at 40 wpm\./.test(await p.evaluate(() => (document.querySelector("[data-eb-progress]") || {}).textContent || "")) && /\d+% typed\./.test(await p.evaluate(() => (document.querySelector("[data-eb-place]") || {}).textContent || "")) && /^Continue$/.test(await p.evaluate(() => (document.querySelector("[data-eb-whole]") || {}).textContent || "")), "the article's page shows the progress, and Continue goes on from the place", await p.evaluate(() => (document.querySelector("[data-eb-progress]") || {}).textContent || ""));
  chk(errors.length === 0, "no script error on these pages", errors.slice(0, 3).join(" | "));
  await browser.close();
} else console.log("  SKIP  H to J: no BASE_URL (serve _site and set BASE_URL to run the browser half)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
