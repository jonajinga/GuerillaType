#!/usr/bin/env node
/* The short stories at /stories/ (notes/short-stories.md; the owner's
   decision of 7 November 2026).

   Every story is the whole story, typed from a named public-domain
   edition: Standard Ebooks first where it has the story, otherwise a
   Project Gutenberg ebook. The edition named on its page is the only
   evidence it may be published, so this holds each one to it.

     A. The list (scripts/lib/short-stories.json): every story has a
        title, an author, a year of first publication before PD_BEFORE (in
        the public domain in the United States by that alone), where it
        first appeared, and a source; no slug twice, none a library
        book's.
     B. The text: each source is saved in src/content/stories/, and each
        JSON in src/data/stories/ is exactly what the import script gives
        from it. With the ebooks in .cache/ (after an import --fetch),
        each Project Gutenberg excerpt is also held to its ebook, line
        for line. Every character can be typed, and no story carries a
        content note (the owner's rule of 7 November 2026: none anywhere
        on the site).
     C. The build (after npm run build): the list at /stories/ has every
        story; each story's page names and links its edition, and shows
        no content note; the practice page's files for it are where it looks,
        and say where its page is; the search list has it; and the
        license page and THIRD-PARTY-NOTICES.md credit the sources.
     D. In a browser (with BASE_URL): the list's filters work, a story's
        page opens its first page on the practice page, and the practice
        page offers the way back to the story.

   Run: node scripts/check-short-stories.mjs
        BASE_URL=http://127.0.0.1:8784 node scripts/check-short-stories.mjs */

import fs from "node:fs";
import path from "node:path";
import {
  readManifest, storyJson, sourceFile, jsonFile, bookSlugTaken, pgExcerpt, seUrl, pgUrl,
} from "./import-short-stories.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");

console.log("\n## A. The list");
const M = readManifest();
chk(M.length > 0, "the list loads", `${M.length} stories`);
const slugs = M.map((s) => s.slug);
chk(new Set(slugs).size === slugs.length, "every slug is unique");
chk(slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)), "every slug is lower case, digits and hyphens");
const taken = slugs.filter(bookSlugTaken);
chk(taken.length === 0, "no story takes a library book's slug (both are served at /data/books/)", some(taken));
const thin = M.filter((s) => !s.title || !s.author || !s.firstPublished || !(s.se || s.pg)).map((s) => s.slug);
chk(thin.length === 0, "every story has a title, an author, where it first appeared and a source", some(thin));
const late = M.filter((s) => !(Number.isInteger(s.year) && s.year < PD_BEFORE)).map((s) => `${s.slug} (${s.year})`);
chk(late.length === 0, `every story was first published before ${PD_BEFORE}, so it is public domain in the United States`, some(late));
const both = M.filter((s) => s.se && s.pg).map((s) => s.slug);
chk(both.length === 0, "each story has one source", some(both));
const se = M.filter((s) => s.se), pg = M.filter((s) => s.pg);
chk(se.every((s) => s.se.repo && s.se.file && /^[0-9a-f]{40}$/.test(s.se.commit || "")), "every Standard Ebooks story names its repository, file and commit",
  some(se.filter((s) => !/^[0-9a-f]{40}$/.test(s.se.commit || "")).map((s) => s.slug)));
chk(pg.every((s) => Number.isInteger(s.pg.ebook) && s.pg.book && s.pg.start && Number.isInteger(s.pg.line)), "every Project Gutenberg story names its ebook, the book and the line it starts at");
console.log(`  (${se.length} from Standard Ebooks, ${pg.length} from Project Gutenberg)`);

console.log("\n## B. The text");
const missingSrc = M.filter((s) => !fs.existsSync(sourceFile(s))).map((s) => s.slug);
chk(missingSrc.length === 0, "every story's source is saved in src/content/stories/", some(missingSrc));
const stale = [], broken = [];
const stories = [];
for (const s of M) {
  if (!fs.existsSync(sourceFile(s))) continue;
  let want;
  try { want = JSON.stringify(storyJson(s, fs.readFileSync(sourceFile(s), "utf8")), null, 2) + "\n"; }
  catch (e) { broken.push(`${s.slug}: ${e.message}`); continue; }
  const have = fs.existsSync(jsonFile(s)) ? fs.readFileSync(jsonFile(s), "utf8") : "";
  if (have !== want) stale.push(s.slug);
  else stories.push(JSON.parse(have));
}
chk(broken.length === 0, "every source reads", some(broken));
chk(stale.length === 0, "every JSON is exactly what the import script gives from its source", some(stale));
const extra = fs.readdirSync("src/data/stories").filter((f) => f.endsWith(".json") && !slugs.includes(f.slice(0, -5)));
chk(extra.length === 0, "src/data/stories/ holds no story the list does not name", some(extra));

let checkedPg = 0;
const drift = [];
for (const s of pg) {
  const cached = path.join(".cache/short-stories", `pg${s.pg.ebook}.txt`);
  if (!fs.existsSync(cached) || !fs.existsSync(sourceFile(s))) continue;
  checkedPg++;
  try { if (pgExcerpt(fs.readFileSync(cached, "utf8"), s.pg) !== fs.readFileSync(sourceFile(s), "utf8")) drift.push(s.slug); }
  catch (e) { drift.push(`${s.slug}: ${e.message}`); }
}
if (checkedPg) chk(drift.length === 0, `each Project Gutenberg excerpt is its ebook's lines, word for word (${checkedPg} with the ebook in .cache/)`, some(drift));
else console.log("  (skipped: no ebooks in .cache/short-stories; run the import with --fetch to hold each excerpt to its ebook)");

/* What a keyboard can send, the dashes and curly quotes the plain keys
   type (engine/plain-keys.js), and the few signs the library's books keep
   as they are (scripts/ingest-books.mjs: a pound, a degree), and the
   letters of another script, which the typing page allows. A "\n" is a
   line of verse inside a paragraph, drawn as its own line. */
const odd = [];
for (const st of stories) for (const c of st.chapters) for (const p of c.paragraphs) {
  for (const ch of p.text) if (!/[\x20-\x7E\n\u00A3\u00B0\u00A7\u00B2\u00D7\u00F7\u2010-\u2015\u2212\u2018\u2019\u201C\u201D\u2E3A\u2E3B]|\p{L}|\p{M}/u.test(ch)) odd.push(`${st.slug} ${p.id} U+${ch.codePointAt(0).toString(16)}`);
}
chk(odd.length === 0, "every character in every story can be typed", some(odd));
const empty = stories.filter((st) => !st.chapters.length || st.chapters.some((c) => !c.paragraphs.length)).map((st) => st.slug);
chk(empty.length === 0, "every story has text, and no part of one is empty", some(empty));
const dupe = (() => {
  const seen = new Map(), out = [];
  for (const st of stories) {
    const k = st.chapters[0].paragraphs.slice(0, 2).map((p) => p.text).join(" ").slice(0, 160);
    if (seen.has(k)) out.push(`${seen.get(k)} = ${st.slug}`); else seen.set(k, st.slug);
  }
  return out;
})();
chk(dupe.length === 0, "no story is in the list twice", some(dupe));
const off = M.filter((s) => {
  const st = stories.find((x) => x.slug === s.slug);
  return st && s.siteWords && !(st.wordCount / s.siteWords > 0.7 && st.wordCount / s.siteWords < 1.7);
}).map((s) => s.slug);
chk(off.length === 0, "no story is far shorter or longer than the reading list says (a sign of a cut in the wrong place)", some(off));
/* No content notes anywhere on the site (the owner's rule of 7
   November 2026): not in the list, and not in a story's file. */
const noted = [...M.filter((s) => "note" in s).map((s) => `list: ${s.slug}`), ...fs.readdirSync("src/data/stories").filter((f) => f.endsWith(".json") && "note" in JSON.parse(fs.readFileSync(path.join("src/data/stories", f), "utf8"))).map((f) => `file: ${f}`)];
chk(noted.length === 0, "no story carries a content note, in the list or in its file", some(noted));

console.log("\n## C. The build");
const SITE = "_site";
if (!fs.existsSync(path.join(SITE, "stories", "index.html"))) {
  console.log("  (skipped: no _site/stories/; run npm run build first)");
} else {
  const list = fs.readFileSync(path.join(SITE, "stories", "index.html"), "utf8");
  // The HTML is minified, so an address may stand without its quotes.
  const notListed = slugs.filter((s) => !list.includes(`href="/stories/${s}/"`) && !list.includes(`href=/stories/${s}/ `) && !list.includes(`href=/stories/${s}/>`));
  chk(notListed.length === 0, "/stories/ lists every story", some(notListed));
  /* The list's closing note moved into the guide on 14 November 2026
     (plans/quiet.md, section 7, answer 4). */
  const guide = fs.existsSync(path.join(SITE, GUIDE_ALL_FILE)) ? fs.readFileSync(path.join(SITE, GUIDE_ALL_FILE), "utf8") : "";
  chk(guide.includes("https://www.libraryofshortstories.com/"), "the guide's section on stories thanks the Library of Short Stories, with a link");
  const pageFaults = [];
  for (const st of stories) {
    const f = path.join(SITE, "stories", st.slug, "index.html");
    if (!fs.existsSync(f)) { pageFaults.push(`${st.slug}: no page`); continue; }
    const h = fs.readFileSync(f, "utf8");
    if (!h.includes(st.sourceUrl)) pageFaults.push(`${st.slug}: no link to its edition`);
    if (/content note/i.test(h) || h.includes("book-header__note")) pageFaults.push(`${st.slug}: a content note`);
    /* Its cover, or the stories card (release 218: no card a story). */
    if (!h.includes("/og/stories.png")) pageFaults.push(`${st.slug}: no stories card`);
    const idx = path.join(SITE, "data", "books", st.slug, "index.json");
    if (!fs.existsSync(idx)) { pageFaults.push(`${st.slug}: no files for the practice page`); continue; }
    /* No whole file ships, as for the books: the outline and parts. */
    if (fs.existsSync(path.join(SITE, "data", "books", `${st.slug}.json`))) pageFaults.push(`${st.slug}: a whole file shipped`);
    const ix = JSON.parse(fs.readFileSync(idx, "utf8"));
    if (ix.home !== `/stories/${st.slug}/` || ix.kind !== "story") pageFaults.push(`${st.slug}: its outline does not say where its page is`);
  }
  chk(pageFaults.length === 0, "every story has its page, its edition linked, no content note, its card, and its outline and parts (no whole file) for the practice page", some(pageFaults));
  const sources = new Set(stories.map((st) => st.sourceUrl));
  chk([...sources].every((u) => u.startsWith("https://standardebooks.org/ebooks/") || /^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/.test(u)), "every edition link goes to Standard Ebooks or Project Gutenberg");
  const searchList = JSON.parse(fs.readFileSync(path.join(SITE, "data", "stories.json"), "utf8"));
  chk(searchList.length === stories.length && searchList.every((x) => slugs.includes(x.slug) && x.title && x.author), "the search list has every story, by title and author", `${searchList.length} vs ${stories.length}`);
  chk(!fs.existsSync(path.join(SITE, "data", "stories")), "the stories are published once, at /data/books/, not also at /data/stories/");
  const license = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
  chk(/Standard Ebooks/.test(license) && /stories/i.test(license), "the license page credits Standard Ebooks for the stories");
  const notices = fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8");
  chk(/Standard Ebooks/.test(notices) && /Library of Short Stories/.test(notices), "THIRD-PARTY-NOTICES.md credits Standard Ebooks and the Library of Short Stories");
}

const B = process.env.BASE_URL;
if (B) {
  console.log("\n## D. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  /* The list controls every list page shares (util/list-controls.js,
     8 November 2026): a filter is in the address, and the list shows
     200 rows at a time, with Show more. */
  const rowsFor = async (query) => {
    await page.goto(`${B}/stories/${query}`, { waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait"), null, { timeout: 15000 }).catch(() => {});
    for (let i = 0; i < 20 && await page.locator("[data-lc-more]:visible").count(); i++) {
      await page.click("[data-lc-more]");
      await page.waitForTimeout(100);
    }
    return page.locator(".story-row:not([hidden])").count();
  };
  const all = await rowsFor("");
  chk(all === stories.length, "/stories/ shows every story", `${all}`);
  const henry = await rowsFor("?by=o-henry");
  chk(henry === stories.filter((s) => s.author === "O. Henry").length && henry > 0, "the author filter keeps that author's stories", `${henry}`);
  const short = await rowsFor("?length=short");
  chk(short === stories.filter((s) => s.wordCount < 2500).length, "the length filter keeps the stories of that length", `${short}`);

  const st = stories.find((s) => s.slug === "the-gift-of-the-magi") || stories[0];
  await page.goto(`${B}/stories/${st.slug}/`, { waitUntil: "load" });
  await page.click("#book-type-page");
  await page.waitForURL(/\/practice\//, { timeout: 15000 });
  await page.waitForSelector(".tt-text", { timeout: 15000 });
  await page.waitForTimeout(800);
  const shown = await page.evaluate(() => document.querySelector(".tt-text").textContent.replace(/\s+/g, " ").trim());
  const first = st.chapters[0].paragraphs[0].text;
  chk(shown.startsWith(first.slice(0, 60)), "Type this page opens the story's first page on the practice page", shown.slice(0, 60));
  await page.keyboard.type(first.slice(0, 20), { delay: 20 });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);
  const back = await page.evaluate(() => [...document.querySelectorAll("a")].filter((a) => /Back to the story/.test(a.textContent)).map((a) => a.getAttribute("href")));
  chk(back.includes(`/stories/${st.slug}/`), "the practice page offers the way back to the story", JSON.stringify(back));
  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
