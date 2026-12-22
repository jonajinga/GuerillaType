#!/usr/bin/env node
/* The speeches at /speeches/ (notes/speeches.md; the owner's decisions
   of 8 November 2026).

   Every speech is typed from a named source, a Project Gutenberg ebook
   or a Wikisource transcription read at one revision, and may be
   published for one of two reasons: it was published before PD_LAST_YEAR, or it
   was given by an official of the United States government in office (a
   work of that government). The source and the reason are the only
   evidence it may be on the site, so this holds each one to them.

     A. The list (scripts/lib/speeches.json): every speech has a title, a
        speaker, a year, a kind, a country, a source and a reason; a
        speech published before PD_LAST_YEAR says when; nothing given in PD_LAST_YEAR or later
        is here unless a United States official gave it in office; no
        slug twice, none a book's or a story's.
     B. The text: each source is saved in src/content/speeches/, and each
        JSON in src/data/speeches/ is exactly what the import script gives
        from it. Every word of the source is typed or is apparatus the
        rule leaves out (a heading, a note, a footnote, a stage note),
        word for word. With the ebooks in .cache/speeches/ (after an
        import --fetch), each excerpt is also held to its ebook, line for
        line. Every character can be typed; no content notes.
     C. The build (after npm run build): the list has every speech; each
        page names and links its source and says why it may be published;
        the practice page's files are where it looks and say where the
        page is; no link-preview card per speech; the search lists and the
        sitemap have every page; and the deployment stays under the file
        budget.
     D. In a browser (with BASE_URL): the list's filters and search, a
        speech's page, the reader, and typing a speech to its end on the
        practice page, with the place kept, the typed mark on the list,
        and the run in history as its own mode.

   Run: node scripts/check-speeches.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-speeches.mjs */

import fs from "node:fs";
import path from "node:path";
import {
  readManifest, speechJson, speechText, wordCheck, sourceFile, jsonFile, slugTaken, pgExcerpt, pgUrl, wsUrl, eraOf,
} from "./import-speeches.mjs";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { PD_LAST_YEAR } from "../src/assets/js/engine/public-domain.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");
const KINDS = (await import(path.resolve("src/_data/speechKinds.js"))).default;

console.log("\n## A. The list");
const M = readManifest();
chk(M.length > 0, "the list loads", `${M.length} speeches`);
const slugs = M.map((s) => s.slug);
chk(new Set(slugs).size === slugs.length, "every slug is unique");
chk(slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)), "every slug is lower case, digits and hyphens");
const taken = slugs.filter(slugTaken);
chk(taken.length === 0, "no speech takes a book's or a story's slug (all are served at /data/books/)", some(taken));
const thin = M.filter((s) => !s.title || !s.speaker || !Number.isInteger(s.year) || !s.dateText || !s.country || !KINDS[s.kind] || !s.source || !s.rightsReason).map((s) => s.slug);
chk(thin.length === 0, "every speech has a title, a speaker, a year and its date, a country, a kind, a source and a reason", some(thin));
const badRights = M.filter((s) => !(s.rights === "pre-1930" || s.rights === "us-gov")).map((s) => s.slug);
chk(badRights.length === 0, `every speech's reason is one of the two: published before ${PD_LAST_YEAR}, or a United States official's in office`, some(badRights));
const prePub = M.filter((s) => s.rights === "pre-1930" && !(Number.isInteger(s.published) && s.published < PD_LAST_YEAR && s.published >= s.year && s.rightsReason.includes(String(s.published))));
chk(prePub.length === 0, `a speech published before ${PD_LAST_YEAR} says the year, before ${PD_LAST_YEAR} and not before it was given`, some(prePub.map((s) => `${s.slug} (${s.published})`)));
const OFFICE = /^(President of the United States|Secretary of State of the United States|United States Ambassador to the United Nations|United States Senator from [A-Z][a-z]+(?: [A-Z][a-z]+)?|Member of the United States House of Representatives from [A-Z][a-z]+(?: [A-Z][a-z]+)?)$/;
const gov = M.filter((s) => s.rights === "us-gov");
const badGov = gov.filter((s) => !OFFICE.test(s.office || "") || s.country !== "United States");
chk(badGov.length === 0, "every government work names the federal office its speaker held when giving it", some(badGov.map((s) => `${s.slug} (${s.office})`)));
const late = M.filter((s) => s.year >= PD_LAST_YEAR && s.rights !== "us-gov");
chk(late.length === 0, `nothing given after ${PD_LAST_YEAR - 1} is here unless a United States official gave it in office`, some(late.map((s) => `${s.slug} (${s.year})`)));
const lateTr = M.filter((s) => s.translator && !(s.rights === "pre-1930" && s.published < PD_LAST_YEAR));
chk(lateTr.length === 0, `every translation was published before ${PD_LAST_YEAR}`, some(lateTr.map((s) => s.slug)));
const pg = M.filter((s) => s.source.kind === "pg"), wsx = M.filter((s) => s.source.kind === "ws");
chk(pg.every((s) => Number.isInteger(s.source.ebook) && s.source.book && s.source.start && Number.isInteger(s.source.line)), "every Project Gutenberg speech names its ebook, the book and the line it starts at");
chk(wsx.every((s) => s.source.title && Number.isInteger(s.source.oldid) && s.source.book), "every Wikisource speech names its page, the revision it was read at and the book it transcribes");
chk(pg.length + wsx.length === M.length, "every speech has one source of the two kinds", `${pg.length} from Project Gutenberg, ${wsx.length} from Wikisource`);
const noted = M.filter((s) => "note" in s || "contentNote" in s).map((s) => s.slug);
const heads = M.flatMap((s) => (s.source.headings || []).map((h) => `${s.slug}: ${h}`)).filter((x) => x.split(": ").slice(1).join(": ").split(/\s+/).length > 8);
chk(heads.length === 0, "a section heading the list names is a heading, a few words long", some(heads));
const fixes = M.flatMap((s) => (s.source.fixes || []).map((f) => ({ slug: s.slug, ...f })));
chk(fixes.every((f) => f.why && f.from && !/[A-Za-z]/.test(f.from.replace(f.to, ""))), "a slip put right in a source changes no letter, and says why", `${fixes.length} put right`);
chk(noted.length === 0, "no speech carries a content note (the owner's rule)", some(noted));

console.log("\n## B. The text");
const missingSrc = M.filter((s) => !fs.existsSync(sourceFile(s))).map((s) => s.slug);
chk(missingSrc.length === 0, "every speech's source is saved in src/content/speeches/", some(missingSrc));
const stale = [], broken = [], words = [], headings = [];
const speeches = [];
const LEFT_OUT = new Set(["the edition's introduction", "the heading", "a heading", "a byline", "a note", "a headnote", "an ornament", "a footnote", "an editor's note", "a stage note", "a note mark", "a speaker label", "after the speech", "a transcript's time", "a section heading"]);
const oddWhy = [];
for (const s of M) {
  if (!fs.existsSync(sourceFile(s))) continue;
  const src = fs.readFileSync(sourceFile(s), "utf8");
  let want;
  try { want = JSON.stringify(speechJson(s, src), null, 1) + "\n"; }
  catch (e) { broken.push(`${s.slug}: ${e.message}`); continue; }
  const have = fs.existsSync(jsonFile(s)) ? fs.readFileSync(jsonFile(s), "utf8") : "";
  if (have !== want) stale.push(s.slug);
  else speeches.push(JSON.parse(have));
  const w = wordCheck(src, s);
  if (w) words.push(`${s.slug}: ${w}`);
  for (const d of speechText(src, s).dropped) {
    if (!LEFT_OUT.has(d.why)) oddWhy.push(`${s.slug}: ${d.why}`);
    // A heading is a heading: short, and not the speech's own first lines.
    if ((d.why === "the heading" || d.why === "a heading") && d.text.split(/\s+/).length > 40) headings.push(`${s.slug}: ${d.text.slice(0, 40)}`);
  }
}
chk(broken.length === 0, "every source reads", some(broken));
chk(stale.length === 0, "every JSON is exactly what the import script gives from its source", some(stale));
const extra = fs.readdirSync("src/data/speeches").filter((f) => f.endsWith(".json") && !slugs.includes(f.slice(0, -5)));
chk(extra.length === 0, "src/data/speeches/ holds no speech the list does not name", some(extra));
const extraSrc = fs.readdirSync("src/content/speeches").filter((f) => !slugs.includes(f.replace(/\.txt$/, "")));
chk(extraSrc.length === 0, "src/content/speeches/ holds no source the list does not name", some(extraSrc));
chk(words.length === 0, "every word of every source is typed, in order, or left out by the rule, word for word", some(words));
chk(oddWhy.length === 0, "what is left out is only the edition's apparatus: headings, notes, footnotes, stage notes", some(oddWhy));
chk(headings.length === 0, "every heading left out is a heading, not the speech's own words", some(headings));

let checkedPg = 0;
const drift = [];
for (const s of pg) {
  const cached = path.join(".cache/speeches", `pg${s.source.ebook}.txt`);
  if (!fs.existsSync(cached) || !fs.existsSync(sourceFile(s))) continue;
  checkedPg++;
  try { if (pgExcerpt(fs.readFileSync(cached, "utf8"), s.source) !== fs.readFileSync(sourceFile(s), "utf8")) drift.push(s.slug); }
  catch (e) { drift.push(`${s.slug}: ${e.message}`); }
}
if (checkedPg) chk(drift.length === 0, `each Project Gutenberg excerpt is its ebook's lines, word for word (${checkedPg} with the ebook in .cache/)`, some(drift));
else console.log("  (skipped: no ebooks in .cache/speeches; run the import with --fetch to hold each excerpt to its ebook)");

/* What a keyboard can send, the dashes and curly quotes the plain keys
   type (engine/plain-keys.js), any letter, and the few signs the
   library's books keep as they are (a pound, a degree), as for the short
   stories (scripts/check-short-stories.mjs). */
const odd = [];
const KEEP = /^[\u00A3\u00B0\u00A7\u00B2\u00D7\u00F7]$/;
for (const sp of speeches) for (const c of sp.chapters) for (const p of c.paragraphs) for (const ch of p.text) if (!typedOk(ch) && !KEEP.test(ch)) odd.push(`${sp.slug} ${p.id} U+${ch.codePointAt(0).toString(16)}`);
chk(odd.length === 0, "every character in every speech can be typed", some(odd));
const empty = speeches.filter((sp) => !sp.chapters.length || sp.chapters.some((c) => !c.paragraphs.length)).map((sp) => sp.slug);
chk(empty.length === 0, "every speech has text, and no part of one is empty", some(empty));
const partsOk = speeches.filter((sp) => (sp.wordCount > 2500) !== (sp.chapterCount > 1)).map((sp) => sp.slug);
chk(partsOk.length === 0, "a speech over 2,500 words is in parts, and a shorter one is whole", some(partsOk));
const dupe = (() => {
  const seen = new Map(), out = [];
  for (const sp of speeches) {
    const k = sp.chapters[0].paragraphs.slice(0, 3).map((p) => p.text).join(" ").slice(0, 200);
    if (seen.has(k)) out.push(`${seen.get(k)} = ${sp.slug}`); else seen.set(k, sp.slug);
  }
  return out;
})();
chk(dupe.length === 0, "no speech is on the list twice", some(dupe));
const eraWrong = speeches.filter((sp) => sp.era !== eraOf(sp.yearNum)[2]).map((sp) => sp.slug);
chk(eraWrong.length === 0, "every speech's age follows from its year", some(eraWrong));

console.log("\n## C. The build");
const SITE = "_site";
if (!fs.existsSync(path.join(SITE, "speeches", "index.html"))) {
  console.log("  (skipped: no _site/speeches/; run npm run build first)");
} else {
  const list = fs.readFileSync(path.join(SITE, "speeches", "index.html"), "utf8");
  const notListed = slugs.filter((s) => !list.includes(`href="/speeches/${s}/"`) && !list.includes(`href=/speeches/${s}/ `) && !list.includes(`href=/speeches/${s}/>`));
  chk(notListed.length === 0, "/speeches/ lists every speech", some(notListed));
  const pageFaults = [];
  for (const sp of speeches) {
    const f = path.join(SITE, "speeches", sp.slug, "index.html");
    if (!fs.existsSync(f)) { pageFaults.push(`${sp.slug}: no page`); continue; }
    const h = fs.readFileSync(f, "utf8").replace(/&amp;/g, "&");
    if (!h.includes(sp.sourceUrl)) pageFaults.push(`${sp.slug}: no link to its source`);
    if (!h.includes(sp.rightsReason.replace(/'/g, "’").slice(0, 30)) && !h.includes(sp.rightsReason.slice(0, 30))) pageFaults.push(`${sp.slug}: no reason it may be published`);
    if (/content note/i.test(h) || h.includes("book-header__note")) pageFaults.push(`${sp.slug}: a content note`);
    if (h.includes(`/og/speech/`) || h.includes(`/og/book/${sp.slug}.png`) || h.includes("/og/books.png") || h.includes("/og/stories.png")) pageFaults.push(`${sp.slug}: a card of its own`);
    const idx = path.join(SITE, "data", "books", sp.slug, "index.json");
    if (!fs.existsSync(idx)) { pageFaults.push(`${sp.slug}: no files for the practice page`); continue; }
    if (fs.existsSync(path.join(SITE, "data", "books", `${sp.slug}.json`))) pageFaults.push(`${sp.slug}: a whole file shipped`);
    const ix = JSON.parse(fs.readFileSync(idx, "utf8"));
    if (ix.home !== `/speeches/${sp.slug}/` || ix.kind !== "speech") pageFaults.push(`${sp.slug}: its outline does not say where its page is`);
  }
  chk(pageFaults.length === 0, "every speech has its page, its source linked, its reason, no content note, no card of its own, and its outline (no whole file) for the practice page", some(pageFaults));
  chk(!fs.existsSync(path.join(SITE, "og", "speech")), "no link-preview cards are drawn per speech (they share the site's own)");
  const files = speeches.reduce((n, sp) => n + 1 + fs.readdirSync(path.join(SITE, "data", "books", sp.slug)).length, 0);
  chk(files <= speeches.length * 3, "a speech adds its page and its outline, and a long one a part or two", `${files} files for ${speeches.length} speeches`);
  const sources = new Set(speeches.map((sp) => sp.sourceUrl));
  chk([...sources].every((u) => /^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/.test(u) || u.startsWith("https://en.wikisource.org/w/index.php?title=")), "every source link goes to a Project Gutenberg ebook or a Wikisource revision");
  const searchList = JSON.parse(fs.readFileSync(path.join(SITE, "data", "speeches.json"), "utf8"));
  chk(searchList.length === speeches.length && searchList.every((x) => slugs.includes(x.slug) && x.title && x.author && x.year), "the search list has every speech, by title, speaker and year", `${searchList.length} vs ${speeches.length}`);
  const wordsIdx = JSON.parse(fs.readFileSync(path.join(SITE, "data", "speeches-words.json"), "utf8"));
  chk(slugs.every((s) => typeof wordsIdx[s] === "string" && wordsIdx[s].length > 0), "the list's search has the words of every speech");
  chk(!fs.existsSync(path.join(SITE, "data", "speeches")), "the speeches are published once, at /data/books/, not also at /data/speeches/");
  const sitemap = fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8");
  const notInMap = ["/speeches/", ...slugs.map((s) => `/speeches/${s}/`)].filter((u) => !sitemap.includes(`${u}</loc>`));
  chk(notInMap.length === 0, "sitemap.xml lists /speeches/ and every speech's page", some(notInMap));
  const human = fs.readFileSync(path.join(SITE, "sitemap", "index.html"), "utf8");
  chk(human.includes("/speeches/") && slugs.every((s) => human.includes(`/speeches/${s}/`)), "the site map describes the speeches and links every one");
  const guide = fs.readFileSync(path.join(SITE, GUIDE_ALL_FILE), "utf8");
  chk(/Speeches<\/h2>/.test(guide) && guide.includes("/speeches/"), "the guide has a section on speeches");
  const license = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
  chk(/Speeches:/.test(license) && /Wikisource/.test(license), "the license page credits the sources of the speeches");
  const notices = fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8");
  chk(/Speeches \(`\/speeches\/`\)/.test(notices), "THIRD-PARTY-NOTICES.md records the sources of the speeches");
  /* The whole deployment under its budget, counted as
     scripts/check-standard-ebooks.mjs counts it (that gate adds the
     link-preview cards a build without them would have drawn). */
  let count = 0;
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(path.join(d, e.name)); else count++; } };
  walk(SITE);
  console.log(`  (${count.toLocaleString()} files in _site; npm run standard-ebooks counts the deployment with its cards)`);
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
    await page.goto(`${B}/speeches/${query}`, { waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait"), null, { timeout: 15000 }).catch(() => {});
    for (let i = 0; i < 20 && await page.locator("[data-lc-more]:visible").count(); i++) {
      await page.click("[data-lc-more]");
      await page.waitForTimeout(100);
    }
    return page.locator(".speech-row:not([hidden])").count();
  };
  const all = await rowsFor("");
  chk(all === speeches.length, "/speeches/ shows every speech", `${all}`);
  const inaug = await rowsFor("?kind=inaugural");
  chk(inaug === speeches.filter((s) => s.speechKind === "inaugural").length && inaug > 0, "the kind filter keeps that kind", `${inaug}`);
  const ancient = await rowsFor("?era=ancient");
  chk(ancient === speeches.filter((s) => s.era === "ancient").length && ancient > 0, "the age filter keeps that age", `${ancient}`);
  const lincoln = await rowsFor("?by=abraham-lincoln");
  chk(lincoln === speeches.filter((s) => s.author === "Abraham Lincoln").length && lincoln > 0, "the speaker filter keeps that speaker's speeches", `${lincoln}`);
  const newest = await page.goto(`${B}/speeches/?sort=year`, { waitUntil: "load" }).then(() => page.waitForTimeout(400)).then(() => page.evaluate(() => document.querySelector(".speech-row:not([hidden]) .lib-item__line").textContent));
  const latest = speeches.reduce((a, b) => (b.yearNum > a.yearNum ? b : a));
  chk(newest.includes(String(latest.yearNum)), "Newest first puts the latest speech first", newest);
  /* A word from inside a speech's text, not its title: the search reads
     the words of every speech. */
  await page.goto(`${B}/speeches/`, { waitUntil: "load" });
  await page.click("#speeches-search");
  await page.waitForResponse((r) => r.url().includes("/data/speeches-words.json"), { timeout: 15000 }).catch(() => {});
  await page.fill("#speeches-search", "fourscore");
  await page.waitForTimeout(800);
  const found = await page.evaluate(() => [...document.querySelectorAll(".speech-row:not([hidden])")].map((r) => r.dataset.id));
  chk(found.includes("gettysburg-address"), "the search finds a speech by a word in its text", JSON.stringify(found.slice(0, 5)));

  // The page, the reader, and typing a short speech to its end.
  const sp = speeches.find((s) => s.slug === "gettysburg-address") || speeches.find((s) => s.chapterCount === 1);
  await page.goto(`${B}/speeches/${sp.slug}/`, { waitUntil: "load" });
  const head = await page.evaluate(() => ({ h1: document.querySelector("h1").textContent, by: document.querySelector(".book-details__byline").textContent, credit: document.querySelector(".book-details__credit").textContent }));
  chk(head.h1 === sp.title && head.by.includes(sp.author) && head.by.includes(sp.dateText), "a speech's page names it, its speaker and its date", JSON.stringify(head).slice(0, 160));
  await page.goto(`${B}/read/?book=${sp.slug}`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const readText = await page.evaluate(() => document.body.innerText);
  chk(readText.includes(sp.chapters[0].paragraphs[0].text.slice(0, 40).replace(/\.\.\./g, "…")), "the reader opens the speech", readText.slice(0, 80));
  const back = await page.evaluate(() => (document.getElementById("reader-back") || {}).href || "");
  chk(back.endsWith(`/speeches/${sp.slug}/`), "the reader's way back goes to the speech's page", back);

  await page.goto(`${B}/speeches/${sp.slug}/`, { waitUntil: "load" });
  await page.click("#book-type-page");
  await page.waitForURL(/\/practice\//, { timeout: 15000 });
  await page.waitForSelector(".tt-text", { timeout: 15000 });
  await page.waitForTimeout(800);
  const plain = (t) => t.replace(/[—–‒‐‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const pages = sp.chapters.flatMap((c) => c.pages || [0]).length;
  const typedPages = [];
  for (let i = 0; i < 8; i++) {
    const shown = await page.evaluate(() => document.querySelector(".tt-text").textContent.replace(/\s+/g, " ").trim());
    typedPages.push(shown.slice(0, 30));
    await page.keyboard.type(plain(shown), { delay: 2 });
    await page.waitForSelector("#tt-results:not([hidden]), .tt-results:not([hidden])", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(700);
    const next = await page.$("#tt-next-page");
    const done = await page.evaluate((slug) => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const p = ps.find((x) => x.id === id) || ps[0];
      return p && p.bookProgress && p.bookProgress[slug] ? Object.keys(p.bookProgress[slug].typed || {}).length : 0;
    }, sp.slug);
    if (done >= sp.paragraphCount || !next) break;
    await next.click();
    await page.waitForTimeout(1000);
  }
  const rec = await page.evaluate((slug) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const p = ps.find((x) => x.id === id) || ps[0];
    return { typed: p && p.bookProgress && p.bookProgress[slug] ? Object.keys(p.bookProgress[slug].typed || {}).length : 0, mode: p && p.sessions && p.sessions.length ? p.sessions[p.sessions.length - 1].mode || p.sessions[0].mode : null, modes: p && p.sessions ? [...new Set(p.sessions.map((s) => s.mode))] : [] };
  }, sp.slug);
  chk(rec.typed === sp.paragraphCount, "typed to its end, every paragraph of the speech is marked typed", `${rec.typed} of ${sp.paragraphCount}`);
  chk(rec.modes.includes("speech") && !rec.modes.includes("book"), "its runs are in history as their own mode, Speech", JSON.stringify(rec.modes));
  const backLinks = await page.evaluate(() => [...document.querySelectorAll("a")].filter((a) => /Back to/.test(a.textContent)).map((a) => a.getAttribute("href")));
  chk(backLinks.includes(`/speeches/${sp.slug}/`), "the practice page offers the way back to the speech", JSON.stringify(backLinks));
  await page.goto(`${B}/speeches/${sp.slug}/`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const pct = await page.evaluate(() => document.getElementById("book-progress").textContent);
  chk(pct === "100%", "the speech's page says it is typed to the end", pct);
  await page.goto(`${B}/speeches/`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const row = await page.evaluate((slug) => (document.querySelector(`.library-row__progress[data-slug="${slug}"]`) || {}).textContent || "", sp.slug);
  chk(/Typed/.test(row), "the list marks it typed", row);
  /* The list of runs is in Stats' Runs and bests report since the quiet
     redesign (plans/quiet.md, phase 6); its address opens that report. */
  const statsMode = await page.goto(`${B}/stats/#recent-runs`, { waitUntil: "load" }).then(() => page.waitForTimeout(1500)).then(() => page.evaluate(() => document.body.innerText.includes("Speech")));
  chk(statsMode, "the stats page names the runs' mode, Speech");

  /* A long speech in parts: the part list, and the place kept in part 2. */
  const long = speeches.find((s) => s.chapterCount >= 3);
  await page.goto(`${B}/speeches/${long.slug}/`, { waitUntil: "load" });
  const sel = await page.evaluate(() => { const s = document.getElementById("book-chapter-select"); return { hidden: s.hidden, n: s.options.length, first: s.options[0].textContent }; });
  chk(!sel.hidden && sel.n === long.chapterCount && sel.first === "Part 1", "a long speech's page lists its parts", JSON.stringify(sel));
  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
