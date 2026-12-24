#!/usr/bin/env node
/* The songs at /songs/ (notes/songs.md; the owner's decisions of 8
   November 2026).

   Every song is typed from a Project Gutenberg transcription of a
   printing dated PD_LAST_YEAR or earlier, and was first published in PD_LAST_YEAR or
   earlier, so its words are in the public domain in the United States.
   Its source and its reason are the only evidence it may be on the site,
   so this holds each song to them.

     A. The list (scripts/lib/songs.json): every song has a title, a
        writer, a year no later than 1930, a kind, a country, a source
        (an ebook, the printing and its date, the song's first and last
        lines) and its reason; no id twice; no hymn, carol or spiritual;
        no content note.
     B. The words: each song's lines are saved in src/content/songs/, and
        the songs' files in src/data/songs/ are exactly what the import
        script gives from them. Every word of the source is typed, in
        order, or is something the rule leaves out (a verse number, a
        label, a direction, a note mark), word for word. With the ebooks
        in .cache/songs/ (after an import --fetch), each song's lines are
        also held to its ebook, line for line. Every character can be
        typed with a plain key.
     C. The build (after npm run build): the list has every song; the
        search's list has every song; no song has a page or a card of its
        own; the songs add few files; the guide, the site map and the
        license page describe them.
     D. In a browser (with BASE_URL): the list's filters, sorts and search
        (by a word inside a song), the reader, typing a song to its end
        with the place kept to the character after a reload, the marks on
        the list, the run in history as its own mode, and a share link
        that carries no words.

   Run: node scripts/check-songs.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-songs.mjs */

import fs from "node:fs";
import path from "node:path";
import {
  readManifest, songText, wordCheck, sourceFile, pgExcerpt, buildShards, songShard, SHARDS, OUT, TEXTS, eraOf,
} from "./import-songs.mjs";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { plainKey, baseLetter } from "../src/assets/js/engine/plain-keys.js";
import { songShard as pageShard, SHARDS as PAGE_SHARDS } from "../src/assets/js/songs/data.js";
import { songShard as cardShard, SONG_SHARDS as CARD_SHARDS } from "../lib/og/resolve.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { PD_LAST_YEAR, PD_BEFORE, beforeOk } from "./lib/pd-year.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");

const KINDS = new Set(["ballad", "folk", "sea", "popular", "stage", "patriotic", "anthem"]);
/* No hymns, carols or spirituals (the owner's decision): not by name,
   and no song whose words call on the sacred names a hymn does. */
const SACRED_TITLE = /\b(hymns?|carols?|spirituals?|psalms?|anthem of praise|doxology|te deum|gloria|nunc dimittis|magnificat)\b/i;
const SACRED_WORDS = /\b(hallelujah|halleluiah|hosanna|alleluia|jesus|redeemer|saviour|savior)\b/i;

console.log("\n## A. The list");
const M = readManifest();
chk(M.length >= 1000 && M.length <= 1500, "between 1,000 and 1,500 songs", `${M.length}`);
const ids = M.map((s) => s.id);
chk(new Set(ids).size === ids.length, "every id is unique");
chk(ids.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80), "every id is lower case, digits and hyphens, at most 80 long");
const thin = M.filter((s) => !s.title || !s.writer || !Number.isInteger(s.year) || !KINDS.has(s.kind) || !s.country || !s.rights || !s.source).map((s) => s.id);
chk(thin.length === 0, "every song has a title, a writer, a year, a kind, a country, a source and a reason", some(thin));
const late = M.filter((s) => !(s.year <= PD_LAST_YEAR)).map((s) => `${s.id} (${s.year})`);
chk(late.length === 0, `every song was first published in ${PD_LAST_YEAR} or earlier`, some(late));
const src = M.filter((s) => !(s.source.kind === "pg" && Number.isInteger(s.source.ebook) && s.source.book && s.source.printed && Number.isInteger(s.source.line) && s.source.start && Number.isInteger(s.source.lastLine) && s.source.last));
chk(src.length === 0, "every source names its ebook, the printing and the song's first and last lines", some(src.map((s) => s.id)));
/* The printing's own year: the first year its line names (a reprint's
   year may follow it, as Dover's of Child's ballads does). */
const printYear = (p) => Number((/\b(1[5-9]\d\d)\b/.exec(p) || [])[1]);
const latePrint = M.filter((s) => !(printYear(s.source.printed) <= PD_LAST_YEAR)).map((s) => `${s.id} (${s.source.printed})`);
chk(latePrint.length === 0, `every song is typed from a printing dated ${PD_LAST_YEAR} or earlier`, some(latePrint));
const reason = M.filter((s) => !(s.rights.includes(String(s.year)) && beforeOk(s.rights) && /public domain in the United States/.test(s.rights)));
chk(reason.length === 0, `every reason says the year and that it is before a year no later than ${PD_BEFORE}, and so in the public domain in the United States`, some(reason.map((s) => s.id)));
const sacredT = M.filter((s) => SACRED_TITLE.test(s.title)).map((s) => s.title);
chk(sacredT.length === 0, "no hymn, carol or spiritual by its title", some(sacredT));
chk(M.every((s) => !("note" in s) && !("contentNote" in s)), "no song carries a content note (the owner's rule)");
const stage = M.filter((s) => s.kind === "stage" && !s.work).map((s) => s.id);
chk(stage.length === 0, "every stage song names the work it is from", some(stage));
const byKind = {};
for (const s of M) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
console.log(`  (${Object.entries(byKind).map(([k, n]) => `${k} ${n}`).join(", ")})`);

console.log("\n## B. The words");
const missing = M.filter((s) => !fs.existsSync(sourceFile(s))).map((s) => s.id);
chk(missing.length === 0, "every song's lines are saved in src/content/songs/", some(missing));
const extraSrc = fs.existsSync(TEXTS) ? fs.readdirSync(TEXTS).filter((f) => !ids.includes(f.replace(/\.txt$/, ""))) : [];
chk(extraSrc.length === 0, "src/content/songs/ holds no song the list does not name", some(extraSrc));
const read = (s) => fs.readFileSync(sourceFile(s), "utf8");
const words = [], why = new Set();
const LEFT_OUT = new Set(["a verse number", "a gap mark", "a label", "a direction", "the tune named", "a note mark", "music", "a page number", "a footnote", "a picture", "a refrain's shorthand", "editor's brackets"]);
const oddWhy = [];
for (const s of M) {
  if (!fs.existsSync(sourceFile(s))) continue;
  const w = wordCheck(read(s));
  if (w) words.push(`${s.id}: ${w}`);
  for (const d of songText(read(s)).dropped) { why.add(d.why); if (!LEFT_OUT.has(d.why)) oddWhy.push(`${s.id}: ${d.why}`); }
}
chk(words.length === 0, "every word of every source is typed, in order, or left out by the rule, word for word", some(words));
chk(oddWhy.length === 0, "what is left out is only the printing's apparatus", some(oddWhy));
if (missing.length === 0) {
  const shards = buildShards(M, read);
  const stale = shards.map((o, n) => [n, JSON.stringify(o) + "\n"]).filter(([n, t]) => !fs.existsSync(path.join(OUT, `${n}.json`)) || fs.readFileSync(path.join(OUT, `${n}.json`), "utf8") !== t).map(([n]) => n);
  chk(stale.length === 0, `the ${SHARDS} song files are exactly what the import script gives`, some(stale.map(String)));
  const extra = fs.readdirSync(OUT).filter((f) => !/^\d+\.json$/.test(f) || Number(f.slice(0, -5)) >= SHARDS);
  chk(extra.length === 0, "src/data/songs/ holds the song files and nothing else", some(extra));
  const recs = shards.flatMap((o) => Object.values(o));
  const odd = [];
  for (const r of recs) for (const c of r.chapters) for (const p of c.paragraphs) {
    if (!typedOk(p.text)) odd.push(`${r.id} ${p.id}`);
    for (const ch of p.text) if (ch !== "\n" && !/^[\x20-\x7E]$/.test(baseLetter(plainKey(ch)))) { odd.push(`${r.id} U+${ch.codePointAt(0).toString(16)}`); break; }
  }
  chk(odd.length === 0, "every character in every song can be typed with a plain key", some(odd));
  const empty = recs.filter((r) => !r.chapters.length || r.chapters.some((c) => !c.paragraphs.length) || r.words < 20).map((r) => r.id);
  chk(empty.length === 0, "every song has words, and no part of one is empty", some(empty));
  const parts = recs.filter((r) => (r.words > 3000) !== (r.chapters.length > 1)).map((r) => r.id);
  chk(parts.length === 0, "a song over 3,000 words is typed in parts, and a shorter one is whole", some(parts));
  const sacredW = recs.filter((r) => r.chapters.some((c) => c.paragraphs.some((p) => SACRED_WORDS.test(p.text)))).map((r) => r.id);
  chk(sacredW.length === 0, "no song's words are a hymn's (no hallelujah, hosanna or sacred name)", some(sacredW));
  /* Nothing of the printing's left in the words: no imprint, no tune
     named, no part heading, no bracket, no shorthand for a refrain. */
  const APPARATUS = /Printed|Licensed|Tune of|To the tune|\bFinis\b|Second Part|Third Part|\[|\]|&c\.|\betc\.|\bRepeat\b|^Tune,/m;
  const left = recs.filter((r) => r.chapters.some((c) => c.paragraphs.some((p) => APPARATUS.test(p.text)))).map((r) => r.id);
  chk(left.length === 0, "nothing of the printing is left in the words: no imprint, tune, part heading, bracket or shorthand", some(left));
  const seen = new Map(), dupe = [];
  for (const r of recs) {
    const k = r.chapters[0].paragraphs[0].text.toLowerCase().replace(/[^a-z]/g, "").slice(0, 60);
    if (seen.has(k)) dupe.push(`${seen.get(k)} = ${r.id}`); else seen.set(k, r.id);
  }
  chk(dupe.length === 0, "no song is on the list twice", some(dupe));
  /* The rated songs board (rating plan, P7) draws its stanzas from these
     words and edits none: every stanza of its pool is a verse of its
     song as the song files hold it, and every song stays on the list. */
  const RATED = (await import("../src/assets/js/engine/ranked-songs.js")).default;
  const byId = new Map(recs.map((r) => [r.id, r]));
  const strayed = RATED.filter((e) => {
    const m = /^(.+)\.(\d+)\.(\d+)$/.exec(e.id);
    const s = m && byId.get(m[1]);
    const p = s && s.chapters[Number(m[2])] && s.chapters[Number(m[2])].paragraphs[Number(m[3])];
    return !p || m[1] !== e.song || s.title !== e.title || s.writer !== e.writers || s.year !== e.year || p.text.split("\n").join(" ") !== e.text;
  }).map((e) => e.id);
  chk(RATED.length === 1200 && strayed.length === 0, "every stanza of the rated pool is a verse of its song, word for word, and its song is on the list", some(strayed));
  const wrongShard = recs.filter((r) => songShard(r.id) !== pageShard(r.id) || songShard(r.id) !== cardShard(r.id)).map((r) => r.id);
  chk(wrongShard.length === 0 && SHARDS === PAGE_SHARDS && SHARDS === CARD_SHARDS, "the import, the pages and the cards find a song in the same file");
}
let checkedPg = 0;
const drift = [];
for (const s of M) {
  const cached = path.join(".cache/songs", `pg${s.source.ebook}.txt`);
  if (!fs.existsSync(cached) || !fs.existsSync(sourceFile(s))) continue;
  checkedPg++;
  try { if (pgExcerpt(fs.readFileSync(cached, "utf8"), s.source) !== read(s)) drift.push(s.id); }
  catch (e) { drift.push(`${s.id}: ${e.message}`); }
}
if (checkedPg) chk(drift.length === 0, `each song's lines are its ebook's, line for line (${checkedPg} with the ebook in .cache/songs/)`, some(drift));
else console.log("  (skipped: no ebooks in .cache/songs; run node scripts/import-songs.mjs --fetch to hold each song to its ebook)");

console.log("\n## C. The build");
const SITE = "_site";
if (!fs.existsSync(path.join(SITE, "songs", "index.html"))) {
  console.log("  (skipped: no _site/songs/; run npm run build first)");
} else {
  const list = fs.readFileSync(path.join(SITE, "songs", "index.html"), "utf8").replace(/&amp;/g, "&");
  const notListed = ids.filter((id) => !list.includes(`/read/?song=${id}"`) && !list.includes(`/read/?song=${id} `) && !list.includes(`/read/?song=${id}>`));
  chk(notListed.length === 0, "/songs/ lists every song, each opening in the reader", some(notListed));
  const noType = ids.filter((id) => !list.includes(`/practice/?book=song:${id}`));
  chk(noType.length === 0, "every row offers Type on the practice page", some(noType));
  const searchList = JSON.parse(fs.readFileSync(path.join(SITE, "data", "songs.json"), "utf8"));
  chk(searchList.length === M.length && searchList.every((x) => ids.includes(x.id) && x.title && x.writer && x.year && x.first), "the search's list has every song, by title, writer, year and first line", `${searchList.length}`);
  const pages = fs.readdirSync(path.join(SITE, "songs")).filter((f) => f !== "index.html");
  chk(pages.length === 0, "no song has a page of its own", some(pages));
  const shipped = fs.readdirSync(path.join(SITE, "data", "songs"));
  chk(shipped.length === SHARDS && shipped.every((f) => /^\d+\.json$/.test(f)), `the songs ship in ${SHARDS} files`, `${shipped.length}`);
  const cards = fs.existsSync(path.join(SITE, "og")) ? fs.readdirSync(path.join(SITE, "og"), { recursive: true }).filter((f) => /^songs?(?:[/\\.]|$)/.test(f)) : [];
  chk(cards.every((f) => f === "songs.png"), "no song has a card of its own (one card, /og/songs.png, for them all)", some(cards));
  const added = 1 + 1 + shipped.length + 1;
  chk(added <= 30, "the songs add at most 30 files: the list, its data, the songs' files and one card", `${added}`);
  const human = fs.readFileSync(path.join(SITE, "sitemap", "index.html"), "utf8");
  chk(human.includes('href="/songs/"') || human.includes("href=/songs/"), "the site map describes the songs");
  const guide = fs.readFileSync(path.join(SITE, GUIDE_ALL_FILE), "utf8");
  chk(/>Songs<\/h2>/.test(guide) && guide.includes("/songs/"), "the guide has a section on songs");
  const license = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
  const books = [...new Set(M.map((s) => s.source.ebook))];
  chk(/id="?songs/.test(license) && books.every((n) => license.includes(`ebooks/${n}`)), "the license page credits every collection the songs come from", `${books.length} collections`);
  const notices = fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8");
  chk(/Songs \(`\/songs\/`\)/.test(notices) && books.every((n) => notices.includes(String(n))), "THIRD-PARTY-NOTICES.md records the sources of the songs");
  /* Since the menus' contents (the owner, December 10, 2026) the header's
     Library panel holds three small groups, without Songs; Library's own
     page, /menu/library/, lists every link of the section, Songs too.
     Since the section pages (release 433) that list is Everything in
     Library, /menu/library/all/. */
  const nav = fs.readFileSync(path.join(SITE, "menu", "library", "all", "index.html"), "utf8");
  chk(nav.includes('href="/songs/"') || nav.includes("href=/songs/"), "Everything in Library links the songs");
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
  const shards = buildShards(M, read);
  const recs = new Map(shards.flatMap((o) => Object.entries(o)));
  const rowsFor = async (query) => {
    await page.goto(`${B}/songs/${query}`, { waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    return page.evaluate(() => Number((document.getElementById("songs-count").textContent.match(/[\d,]+/) || ["0"])[0].replace(/,/g, "")));
  };
  const all = await rowsFor("");
  chk(all === M.length, "/songs/ counts every song", `${all}`);
  const sea = await rowsFor("?kind=sea");
  chk(sea === M.filter((s) => s.kind === "sea").length && sea > 0, "the kind filter keeps that kind", `${sea}`);
  const old = await rowsFor("?era=before-1700");
  chk(old === M.filter((s) => eraOf(s.year) === "before-1700").length && old > 0, "the time filter keeps that time", `${old}`);
  const burns = await rowsFor("?by=robert-burns");
  chk(burns === M.filter((s) => s.writer === "Robert Burns").length && burns > 0, "the writer filter keeps that writer's songs", `${burns}`);
  const scot = await rowsFor("?country=scotland&kind=ballad");
  chk(scot === M.filter((s) => s.country === "Scotland" && s.kind === "ballad").length && scot > 0, "the country and kind filters together", `${scot}`);
  await page.goto(`${B}/songs/?sort=year`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const firstYear = await page.evaluate(() => document.querySelector(".song-row:not([hidden]) .lib-item__line").textContent);
  const oldest = Math.min(...M.map((s) => s.year));
  chk(firstYear.includes(String(oldest)), "Oldest first puts the oldest song first", firstYear);
  /* A word from inside a song, not its title: the search reads the words
     once the songs' files have come. */
  const pick = M.find((s) => s.id === "widdecombe-fair") || M[0];
  await page.goto(`${B}/songs/`, { waitUntil: "load" });
  await page.click("#songs-search");
  await page.waitForTimeout(2500);
  await page.fill("#songs-search", "Cobbley");
  await page.waitForTimeout(800);
  const found = await page.evaluate(() => [...document.querySelectorAll(".song-row:not([hidden])")].map((r) => r.dataset.id));
  chk(found.includes(pick.id), "the search finds a song by a word in its words", JSON.stringify(found.slice(0, 5)));

  /* The site search finds a song by its title, and opens it in the reader. */
  await page.goto(`${B}/search/?q=${encodeURIComponent("Widdecombe Fair")}`, { waitUntil: "load" });
  await page.waitForFunction(() => [...document.querySelectorAll("a")].some((a) => a.getAttribute("href") === "/read/?song=widdecombe-fair"), null, { timeout: 8000 }).catch(() => {});
  const hit = await page.evaluate(() => [...document.querySelectorAll("a")].some((a) => a.getAttribute("href") === "/read/?song=widdecombe-fair"));
  chk(hit, "the site search finds a song by its title and opens it in the reader");

  /* The reader. */
  const song = recs.get("the-englishman") || [...recs.values()].find((r) => r.words < 120);
  await page.goto(`${B}/read/?song=${song.id}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  const reader = await page.evaluate(() => ({ h1: (document.querySelector(".reader__title") || {}).textContent, by: (document.querySelector(".reader__byline") || {}).textContent, back: document.getElementById("reader-back").getAttribute("href"), text: document.querySelector(".reader__body").innerText }));
  chk(reader.h1 === song.title && reader.by.includes(song.writer) && reader.back === "/songs/", "the reader opens a song by its address, with its title, its writer and the way back to the list", JSON.stringify({ h1: reader.h1, by: reader.by, back: reader.back }));
  const firstLine = song.chapters[0].paragraphs[0].text.split("\n")[0];
  chk(reader.text.replace(/\s+/g, " ").includes(firstLine.replace(/\.\.\./g, "…").slice(0, 20)), "the reader shows its words, verse by verse", firstLine.slice(0, 40));
  const nope = await page.goto(`${B}/read/?song=no-such-song`, { waitUntil: "load" }).then(() => page.waitForTimeout(1200)).then(() => page.evaluate(() => document.getElementById("reader-host").innerText));
  chk(/no song at this address/i.test(nope), "a song id the list does not have says so, and leads to the list", nope.slice(0, 80));

  /* Typing a song: half of it, a reload, and the place kept to the
     character; then to its end. */
  const plain = (t) => t.replace(/[—–‒‐‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").normalize("NFD").replace(/[̀-ͯ]/g, "");
  await page.goto(`${B}/practice/?book=song:${song.id}`, { waitUntil: "load" });
  await page.waitForSelector(".tt-text", { timeout: 15000 });
  await page.waitForFunction(() => document.querySelector(".tt-text .tt-char:not(.tt-char--before)"), null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  const shown = await page.evaluate(() => document.querySelector(".tt-text").textContent.replace(/\s+/g, " ").trim());
  const half = plain(shown).slice(0, Math.floor(shown.length / 2)).replace(/\S*$/, "");
  await page.keyboard.type(half, { delay: 2 });
  await page.waitForTimeout(400);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1500);
  await page.goto(`${B}/practice/?book=song:${song.id}`, { waitUntil: "load" });
  await page.waitForSelector(".tt-text", { timeout: 15000 });
  await page.waitForFunction(() => document.querySelector(".tt-text .tt-char:not(.tt-char--before)"), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const resumed = await page.evaluate(() => { const c = document.querySelector(".tt-text").cloneNode(true); c.querySelectorAll(".tt-char--before").forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, " ").trim(); });
  chk(resumed.length < shown.length && shown.endsWith(resumed), "after a reload, typing goes on from the character where it stopped", `${shown.length} then ${resumed.length} characters`);
  await page.keyboard.type(plain(resumed), { delay: 2 });
  await page.waitForTimeout(1500);
  const rec = await page.evaluate((slug) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const p = ps.find((x) => x.id === id) || ps[0] || {};
    return { typed: p.bookProgress && p.bookProgress[slug] ? Object.keys(p.bookProgress[slug].typed || {}).length : 0, modes: [...new Set((p.sessions || []).map((s) => s.mode))] };
  }, `song:${song.id}`);
  const paras = song.chapters.reduce((n, c) => n + c.paragraphs.length, 0);
  chk(rec.typed === paras, "typed to its end, every verse of the song is marked typed", `${rec.typed} of ${paras}`);
  chk(rec.modes.includes("song") && !rec.modes.includes("book"), "its runs are in history as their own mode, Song", JSON.stringify(rec.modes));
  const backs = await page.evaluate(() => [...document.querySelectorAll("a")].filter((a) => /Back to the song|the song/i.test(a.textContent + (a.getAttribute("aria-label") || ""))).map((a) => a.getAttribute("href")));
  chk(backs.some((h) => h && h.startsWith(`/read/?song=${song.id}`)), "the practice page's way back goes to the song in the reader", JSON.stringify(backs.slice(0, 3)));
  const credit = await page.evaluate(() => [...document.querySelectorAll(".results__credit")].map((p) => p.textContent).join(" "));
  chk(credit.includes(song.source) && beforeOk(credit), "the results card's Details names the song's source and its reason", credit.slice(0, 120));

  /* The share link names the song and its page, never its words: the
     link the results card's Share builds (share/result-link.js build). */
  const shared = await page.evaluate(async (id) => {
    const m = await import("/assets/js/share/result-link.js");
    const target = "x";
    const link = await m.build({ origin: location.origin, result: { wpm: 50, raw: 52, accuracy: 97, ms: 20000, chars: 100, mode: "song", target }, state: { bookSlug: `song:${id}`, bookCh: 0, bookPage: 0, mode: "book" } });
    return link.fullUrl;
  }, song.id);
  /* Words of the song that its id does not hold. */
  const words3 = (song.chapters[0].paragraphs[0].text.match(/[A-Za-z]{5,}/g) || []).filter((w) => !song.id.includes(w.toLowerCase())).slice(0, 3);
  chk(/src=sg(%3A|:)/.test(shared) && shared.includes(song.id), "the share link names the song by its id", shared.slice(0, 120));
  chk(!words3.some((w) => shared.toLowerCase().includes(w.toLowerCase())) && !/[#&]t=/.test(shared), "the share link carries none of its words", shared.slice(0, 160));

  await page.goto(`${B}/songs/`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const row = await page.evaluate((slug) => (document.querySelector(`.library-row__progress[data-slug="${slug}"]`) || {}).textContent || "", `song:${song.id}`);
  chk(/Typed/.test(row), "the list marks it typed", row);
  const typedOnly = await rowsFor("?status=done");
  chk(typedOnly === 1, "Your marks keeps the songs typed", `${typedOnly}`);
  /* The list of runs is in Stats' Runs and bests report since the quiet
     redesign (plans/quiet.md, phase 6); its address opens that report. */
  const statsMode = await page.goto(`${B}/stats/#recent-runs`, { waitUntil: "load" }).then(() => page.waitForTimeout(1500)).then(() => page.evaluate(() => /\bSong\b/.test(document.body.innerText)));
  chk(statsMode, "the stats page names the runs' mode, Song");

  /* A long ballad in parts: the reader's list of parts. */
  const long = [...recs.values()].find((r) => r.chapters.length >= 3);
  if (long) {
    await page.goto(`${B}/read/?song=${long.id}&ch=1`, { waitUntil: "load" });
    await page.waitForSelector(".reader__para", { timeout: 15000 });
    const sel = await page.evaluate(() => { const s = document.querySelector(".reader__select"); return s ? { n: s.options.length, v: s.value } : null; });
    chk(sel && sel.n === long.chapters.length && sel.v === "1", "a long ballad is read in parts, and the address names the part", JSON.stringify(sel));
  }
  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
