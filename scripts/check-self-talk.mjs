#!/usr/bin/env node
/* Self-talk at /self-talk/ (notes/self-talk.md; the owner's decisions of
   8 November 2026).

   Every line is word for word from a book published in PD_LAST_YEAR or earlier,
   in an edition or translation of PD_LAST_YEAR or earlier, as a dated printing
   gives it. Its source is the only evidence it may be on the site, so
   this holds each line to it.

     A. The list (scripts/lib/self-talk.json): every source names its
        writer, work, first year and dated printing (PD_LAST_YEAR or earlier) and
        its Project Gutenberg ebook; every line has a source, a theme and
        8 to 60 words; no id twice; no line twice.
     B. The words: the lines' files in src/data/self-talk/ are exactly
        what the import script gives; every character can be typed with a
        plain key; the import, the pages and the cards find a line in the
        same file. With the ebooks in .cache/self-talk/ (after an import
        --fetch), every line is in its ebook, word for word and in order.
     C. The build (after npm run build): the list has every line, each
        opening in the reader and on the practice page; the search's list
        has every line; no line has a page or a card of its own; the guide,
        the site map, the license page and THIRD-PARTY-NOTICES.md describe
        them; the Library's menu links Everything in the Library, which
        links the list.
     D. In a browser (with BASE_URL): the list's filters and search, the
        site search, the reader with its way back and Next, typing a line
        to its end, its mode in history, the results card's Details, the
        list's mark, and a share link that carries no words.

   Run: node scripts/check-self-talk.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-self-talk.mjs */

import fs from "node:fs";
import path from "node:path";
import { readManifest, buildShards, OUT, CACHE, SHARDS, wordsOf, ebookBody, inEbook } from "./import-self-talk.mjs";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { plainKey, baseLetter } from "../src/assets/js/engine/plain-keys.js";
import { shortShard as pageShard, SHORTS } from "../src/assets/js/shorts/data.js";
import { shortShard as cardShard, SHORT_FILES } from "../lib/og/resolve.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { PD_LAST_YEAR, beforeOk } from "./lib/pd-year.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");
const THEMES = new Set(["calm", "courage", "persistence", "focus", "kindness", "growth"]);
const norm = (t) => wordsOf(t).join(" ").toLowerCase();

console.log("\n## A. The list");
const M = readManifest();
const S = new Map(M.sources.map((s) => [s.id, s]));
chk(M.lines.length >= 100 && M.lines.length <= 800, "between 100 and 800 lines", `${M.lines.length}`);
const printYear = (p) => Math.max(...(String(p).match(/\b1[5-9]\d\d\b/g) || ["9999"]).map(Number));
const badSrc = M.sources.filter((s) => !(s.writer && s.work && s.printing && Number.isInteger(s.ebook) && printYear(s.printing) <= PD_LAST_YEAR && (s.year == null || s.year <= PD_LAST_YEAR))).map((s) => s.id);
chk(badSrc.length === 0, `every source names its writer, work and ebook, and a printing dated ${PD_LAST_YEAR} or earlier`, some(badSrc));
const iaOk = M.sources.filter((s) => s.checkedAgainst && !/^https:\/\/archive\.org\/details\/[\w.-]+$/.test(s.checkedAgainst)).map((s) => s.id);
chk(iaOk.length === 0, "a printing checked on the Internet Archive is named by its address there", some(iaOk));
const ids = M.lines.map((l) => l.id);
chk(new Set(ids).size === ids.length, "every id is unique");
chk(ids.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80), "every id is lower case, digits and hyphens, at most 80 long");
const thin = M.lines.filter((l) => !S.has(l.source) || !THEMES.has(l.theme) || !l.text).map((l) => l.id);
chk(thin.length === 0, "every line has a known source, a theme and words", some(thin));
const len = M.lines.filter((l) => { const n = wordsOf(l.text).length; return n < 8 || n > 60; }).map((l) => `${l.id} (${wordsOf(l.text).length})`);
chk(len.length === 0, "every line is 8 to 60 words long", some(len));
const seen = new Map(), dupe = [];
for (const l of M.lines) { const k = norm(l.text); if (seen.has(k)) dupe.push(`${seen.get(k)} = ${l.id}`); else seen.set(k, l.id); }
chk(dupe.length === 0, "no line is on the list twice", some(dupe));
const ends = M.lines.filter((l) => !/[.!?]["'”’)]*$/.test(l.text.trim())).map((l) => l.id);
chk(ends.length === 0, "every line is a whole sentence, ending as one", some(ends));
const unused = M.sources.filter((s) => !M.lines.some((l) => l.source === s.id)).map((s) => s.id);
chk(unused.length === 0, "every source gives at least one line", some(unused));
const by = {};
for (const l of M.lines) by[l.source] = (by[l.source] || 0) + 1;
console.log(`  (${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(", ")})`);

console.log("\n## B. The words");
const shards = buildShards(M);
const stale = shards.map((o, n) => [n, JSON.stringify(o) + "\n"]).filter(([n, t]) => !fs.existsSync(path.join(OUT, `${n}.json`)) || fs.readFileSync(path.join(OUT, `${n}.json`), "utf8") !== t).map(([n]) => String(n));
chk(stale.length === 0, `the ${SHARDS} files are exactly what the import script gives`, some(stale));
const extra = fs.readdirSync(OUT).filter((f) => !/^\d+\.json$/.test(f) || Number(f.slice(0, -5)) >= SHARDS);
chk(extra.length === 0, "src/data/self-talk/ holds the lines' files and nothing else", some(extra));
const recs = shards.flatMap((o) => Object.values(o));
const odd = [];
for (const r of recs) {
  if (!typedOk(r.text)) odd.push(r.id);
  for (const ch of r.text) if (!/^[\x20-\x7E]$/.test(baseLetter(plainKey(ch)))) { odd.push(`${r.id} U+${ch.codePointAt(0).toString(16)}`); break; }
}
chk(odd.length === 0, "every character in every line can be typed with a plain key", some(odd));
const wrongShard = recs.filter((r) => pageShard("selftalk", r.id) !== cardShard("selftalk", r.id)).map((r) => r.id);
chk(wrongShard.length === 0 && SHORTS.selftalk.shards === SHARDS && SHORT_FILES.selftalk[1] === SHARDS && SHORT_FILES.selftalk[0] === SHORTS.selftalk.dir, "the import, the pages and the cards find a line in the same file");
let held = 0;
const drift = [];
for (const l of M.lines) {
  const f = path.join(CACHE, `pg${S.get(l.source).ebook}.txt`);
  if (!fs.existsSync(f)) continue;
  held++;
  if (!inEbook(l.text, ebookBody(fs.readFileSync(f, "utf8")))) drift.push(l.id);
}
if (held) chk(drift.length === 0 && held === M.lines.length, `every line is in its ebook, word for word and in order (${held} held to the ebooks in ${CACHE})`, some(drift));
else console.log(`  (skipped: no ebooks in ${CACHE}; run node scripts/import-self-talk.mjs --fetch to hold each line to its ebook)`);

console.log("\n## C. The build");
const SITE = "_site";
if (!fs.existsSync(path.join(SITE, "self-talk", "index.html"))) {
  console.log("  (skipped: no _site/self-talk/; run npm run build first)");
} else {
  const list = fs.readFileSync(path.join(SITE, "self-talk", "index.html"), "utf8").replace(/&amp;/g, "&");
  const has = (h) => list.includes(`${h}"`) || list.includes(`${h} `) || list.includes(`${h}>`);
  const notListed = ids.filter((id) => !has(`/read/?selftalk=${id}`));
  chk(notListed.length === 0, "/self-talk/ lists every line, each opening in the reader", some(notListed));
  const noType = ids.filter((id) => !list.includes(`/practice/?book=selftalk:${id}`));
  chk(noType.length === 0, "every row offers Type on the practice page", some(noType));
  const search = JSON.parse(fs.readFileSync(path.join(SITE, "data", "self-talk.json"), "utf8"));
  chk(search.length === M.lines.length && search.every((x) => ids.includes(x.id) && x.writer && x.text), "the search's list has every line, with its writer and words", `${search.length}`);
  const pages = fs.readdirSync(path.join(SITE, "self-talk")).filter((f) => f !== "index.html");
  chk(pages.length === 0, "no line has a page of its own", some(pages));
  const shipped = fs.readdirSync(path.join(SITE, "data", "self-talk"));
  chk(shipped.length === SHARDS && shipped.every((f) => /^\d+\.json$/.test(f)), `the lines ship in ${SHARDS} files`, `${shipped.length}`);
  const cards = fs.existsSync(path.join(SITE, "og")) ? fs.readdirSync(path.join(SITE, "og"), { recursive: true }).filter((f) => /self-talk|selftalk/.test(f)) : [];
  /* run/selftalk.png is the card of a shared self-talk run, one for the
     whole mode (release 218), not a line's. */
  chk(cards.every((f) => f === "self-talk.png" || f === path.join("run", "selftalk.png")), "no line has a card of its own (one card, /og/self-talk.png, and the mode's run card)", some(cards));
  const human = fs.readFileSync(path.join(SITE, "sitemap", "index.html"), "utf8");
  chk(/href="?\/self-talk\/"?/.test(human), "the site map describes self-talk");
  const guide = fs.readFileSync(path.join(SITE, GUIDE_ALL_FILE), "utf8");
  chk(/>Self-talk<\/h2>/.test(guide) && guide.includes("/self-talk/"), "the guide has a section on self-talk");
  const license = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
  chk(/id="?self-talk/.test(license) && M.sources.every((s) => license.includes(`ebooks/${s.ebook}`) && (!s.checkedAgainst || license.includes(s.checkedAgainst))), "the license page credits every book and printing the lines come from", `${M.sources.length} books`);
  const notices = fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8");
  chk(/Self-talk \(`\/self-talk\/`\)/.test(notices) && M.sources.every((s) => notices.includes(`ebook ${s.ebook}`)), "THIRD-PARTY-NOTICES.md records the sources of the lines");
  /* Since the quieter menus (release 188) the Library's menu holds its
     main places and a last row, Everything in the Library, to the page
     that lists every link of it, self-talk among them. */
  const nav = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
  const all = fs.readFileSync(path.join(SITE, "menu", "library", "all", "index.html"), "utf8");
  chk(/href="?\/menu\/library\/"?/.test(nav) && /href="?\/self-talk\/"?/.test(all), "the Library's menu links Everything in the Library, which links self-talk");
}

const B = process.env.BASE_URL;
if (B) {
  console.log("\n## D. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const rowsFor = async (query) => {
    await page.goto(`${B}/self-talk/${query}`, { waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    return page.evaluate(() => Number((document.getElementById("self-talk-count").textContent.match(/[\d,]+/) || ["0"])[0].replace(/,/g, "")));
  };
  const all = await rowsFor("");
  chk(all === M.lines.length, "/self-talk/ counts every line", `${all}`);
  const slug = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const marcus = await rowsFor("?by=marcus-aurelius");
  chk(marcus === M.lines.filter((l) => S.get(l.source).writer === "Marcus Aurelius").length && marcus > 0, "the writer filter keeps that writer's lines", `${marcus}`);
  const calm = await rowsFor("?theme=calm");
  chk(calm === M.lines.filter((l) => l.theme === "calm").length && calm > 0, "the theme filter keeps that theme", `${calm}`);
  const short = await rowsFor("?length=short");
  chk(short === M.lines.filter((l) => wordsOf(l.text).length < 20).length, "the length filter keeps lines of that length", `${short}`);
  const line = M.lines.find((l) => /^Be like the promontory/.test(l.text)) || M.lines[0];
  await page.goto(`${B}/self-talk/`, { waitUntil: "load" });
  await page.fill("#self-talk-search", "promontory");
  await page.waitForTimeout(800);
  const found = await page.evaluate(() => [...document.querySelectorAll(".short-row:not([hidden])")].map((r) => r.dataset.id));
  chk(found.includes(line.id), "the search finds a line by a word in it", JSON.stringify(found.slice(0, 5)));
  void slug;

  await page.goto(`${B}/search/?q=${encodeURIComponent("promontory against which the waves")}`, { waitUntil: "load" });
  await page.waitForFunction((k) => [...document.querySelectorAll("a")].some((a) => (a.getAttribute("href") || "").startsWith(`/read/?${k}=`)), "selftalk", { timeout: 10000 }).catch(() => {});
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")).filter((h) => /selftalk/.test(h || "")));
  const hit = hrefs.includes(`/read/?selftalk=${line.id}`);
  chk(hit, "the site search finds a line by its words and opens it in the reader", JSON.stringify(hrefs.slice(0, 3)));

  const rec = recs.find((r) => r.id === line.id);
  await page.goto(`${B}/read/?selftalk=${line.id}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  await page.waitForTimeout(800);
  const reader = await page.evaluate(() => ({ h1: (document.querySelector(".reader__title") || {}).textContent, by: (document.querySelector(".reader__byline") || {}).textContent, back: document.getElementById("reader-back").getAttribute("href"), text: document.querySelector(".reader__body").innerText, next: [...document.querySelectorAll("a")].filter((a) => /^\/read\/\?selftalk=/.test(a.getAttribute("href") || "")).map((a) => a.getAttribute("href")) }));
  chk(reader.h1 === rec.writer && reader.by.includes(rec.work) && reader.back === "/self-talk/", "the reader opens a line by its address, with its writer, its book and the way back to the list", JSON.stringify({ h1: reader.h1, by: reader.by, back: reader.back }));
  chk(reader.text.replace(/\s+/g, " ").includes(rec.text.slice(0, 30)), "the reader shows its words", rec.text.slice(0, 40));
  chk(reader.next.some((h) => h !== `/read/?selftalk=${line.id}`), "the reader offers the next or previous line in the list", JSON.stringify(reader.next.slice(0, 2)));
  const nope = await page.goto(`${B}/read/?selftalk=no-such-line`, { waitUntil: "load" }).then(() => page.waitForTimeout(1200)).then(() => page.evaluate(() => document.getElementById("reader-host").innerText));
  chk(/no line at this address/i.test(nope), "an id the list does not have says so, and leads to the list", nope.slice(0, 80));

  const plain = (t) => t.replace(/[—–‒‐‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").normalize("NFD").replace(/[̀-ͯ]/g, "");
  await page.goto(`${B}/practice/?book=selftalk:${line.id}`, { waitUntil: "load" });
  await page.waitForSelector(".tt-text", { timeout: 15000 });
  await page.waitForTimeout(1200);
  const shown = await page.evaluate(() => document.querySelector(".tt-text").textContent.replace(/\s+/g, " ").trim());
  await page.keyboard.type(plain(shown), { delay: 2 });
  await page.waitForTimeout(1500);
  const prof = await page.evaluate((s) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const p = ps.find((x) => x.id === id) || ps[0] || {};
    return { typed: p.bookProgress && p.bookProgress[s] ? Object.keys(p.bookProgress[s].typed || {}).length : 0, modes: [...new Set((p.sessions || []).map((x) => x.mode))] };
  }, `selftalk:${line.id}`);
  chk(prof.typed === 1, "typed to its end, the line is marked typed", JSON.stringify(prof));
  chk(prof.modes.includes("selftalk") && !prof.modes.includes("book"), "its run is in history as its own mode", JSON.stringify(prof.modes));
  const card = await page.evaluate(() => ({ credit: [...document.querySelectorAll(".results__credit")].map((p) => p.textContent).join(" "), next: (document.getElementById("tt-next-page") || {}).getAttribute ? document.getElementById("tt-next-page").getAttribute("href") : null }));
  chk(card.credit.includes(rec.work) && beforeOk(card.credit), "the results card's Details names the line's book and why it may be here", card.credit.slice(0, 140));
  chk(/^\/practice\/\?book=selftalk(%3A|:)/.test(card.next || "") && !String(card.next).includes(line.id), "Next goes on to the next line", String(card.next));
  const shared = await page.evaluate(async (id) => {
    const m = await import("/assets/js/share/result-link.js");
    const link = await m.build({ origin: location.origin, result: { wpm: 50, raw: 52, accuracy: 97, ms: 20000, chars: 100, mode: "selftalk", target: "x" }, state: { bookSlug: `selftalk:${id}`, bookCh: 0, bookPage: 0, mode: "book" } });
    return link.fullUrl;
  }, line.id);
  const words3 = (rec.text.match(/[A-Za-z]{6,}/g) || []).filter((w) => !line.id.includes(w.toLowerCase())).slice(0, 3);
  chk(/src=st(%3A|:)/.test(shared) && shared.includes(line.id), "the share link names the line by its id", shared.slice(0, 120));
  chk(!words3.some((w) => shared.toLowerCase().includes(w.toLowerCase())) && !/[#&]t=/.test(shared), "the share link carries none of its words", shared.slice(0, 160));
  await page.goto(`${B}/self-talk/`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const row = await page.evaluate((s) => (document.querySelector(`.library-row__progress[data-slug="${s}"]`) || {}).textContent || "", `selftalk:${line.id}`);
  chk(/Typed/.test(row), "the list marks it typed", row);
  const typedOnly = await rowsFor("?status=done");
  chk(typedOnly === 1, "Your marks keeps the lines typed", `${typedOnly}`);
  /* The list of runs is in Stats' Runs and bests report since the quiet
     redesign (plans/quiet.md, phase 6); its address opens that report. */
  const statsMode = await page.goto(`${B}/stats/#recent-runs`, { waitUntil: "load" }).then(() => page.waitForTimeout(1500)).then(() => page.evaluate(() => /\bSelf-talk\b/.test(document.body.innerText)));
  chk(statsMode, "the stats page names the run's mode, Self-talk");
  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
