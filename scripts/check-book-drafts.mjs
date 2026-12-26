#!/usr/bin/env node
/* Books held back until their text is clean (src/_data/bookDrafts.js;
   the owner's request of 2 November 2026, notes/books-readiness.md).

   A draft must be nowhere on the site, and every other book must still
   be everywhere it was.

     A. The list. Every slug in it is a real book file, each with a line
        saying why; src/_data/books.js, which every page reads, holds
        none of them and every other book. No book has the slug of a
        story, a play, or a speech (lib/text-slugs.mjs).
     B. The build, read from _site. For a draft: no page under
        /library/, no file or parts under /data/books/, no row in
        /data/library.json (which search reads), no link-preview card,
        no address in sitemap.xml or on the site map page, no link or
        file name in any page, in the search index or in the service
        worker. For every other book: its page, its file, its outline
        and every part the outline names, and its card when the build
        drew cards. The counts the site shows (/library/, the guide, the
        FAQ) are the books on the site, and the FAQ's longest book is
        the longest of them.
     C. Served (BASE_URL). A draft's old address and its file answer 404.
        Every other book opens at its last page on its last paragraph
        (B checked each page's title and first paragraph). On the
        practice page, the first, a middle and the last page of three
        books open with their text, and the last paragraph of each types
        to the end.
     D. Saved progress on a draft. A profile that holds marks in a draft
        and in a book on the site: /library/ shows the second's progress
        and nothing of the draft, /stats/ opens with no error and no link
        to the draft, and /practice/?book=<draft> says there is no such
        book and leads back to /library/. The draft's marks are still in
        the profile afterwards, untouched, for when it comes back.

     E. The books withdrawn from the library (engine/gone-books.js):
        nothing of one in the data or the build, and its old address goes
        to /library/, which says so. Served, the practice page, the reader
        and a shared run each say so, and the Library report names the
        book, still counts its paragraphs, and leaves the marks as they
        were.

   Usage: node scripts/check-book-drafts.mjs           (A and B; build first)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-book-drafts.mjs */
import { readingForm } from "../src/assets/js/util/typeset.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pageStarts } from "../src/assets/js/engine/book-structure.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { FOLDERS, freeSlug, sharedSlugs } from "./lib/text-slugs.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const some = (list, n = 4) => list.slice(0, n).join(", ") + (list.length > n ? ` and ${list.length - n} more` : "");

const drafts = (await import(pathToFileURL(join(ROOT, "src/_data/bookDrafts.js")).href)).default;
const DRAFT = Object.keys(drafts);
const files = readdirSync(join(ROOT, "src/data/books")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const LIVE = files.filter((s) => !Object.hasOwn(drafts, s));
const readBook = (slug) => JSON.parse(readFileSync(join(ROOT, "src/data/books", `${slug}.json`), "utf8"));

console.log(`\nA. the list: ${DRAFT.length} drafts, ${LIVE.length} books on the site`);
{
  const unknown = DRAFT.filter((s) => !files.includes(s));
  chk(DRAFT.length > 0 && unknown.length === 0, "every draft is a book file in src/data/books", some(unknown));
  const unexplained = DRAFT.filter((s) => typeof drafts[s] !== "string" || drafts[s].trim().length < 20);
  chk(unexplained.length === 0, "every draft says in a line what is wrong", some(unexplained));
  chk(LIVE.length > 0, "some books are on the site", String(LIVE.length));
  const shared = sharedSlugs();
  chk(shared.length === 0, `no slug stands in two of ${FOLDERS.join(", ")}, whose passages are known by it`, some(shared));
  const story = readdirSync(join(ROOT, "src/data/stories")).find((f) => f.endsWith(".json")).slice(0, -5);
  let refused = false;
  try { freeSlug(story, "books"); } catch { refused = true; }
  chk(refused, "and the programs that bring books in refuse a book with a story's slug", story);
  /* books.js resolves its folder from the working directory, as Eleventy
     runs it. */
  process.chdir(ROOT);
  const books = (await import(pathToFileURL(join(ROOT, "src/_data/books.js")).href)).default;
  const listed = books.map((b) => b.slug);
  chk(!listed.some((s) => Object.hasOwn(drafts, s)), "src/_data/books.js holds no draft", some(listed.filter((s) => Object.hasOwn(drafts, s))));
  chk(listed.length === LIVE.length && LIVE.every((s) => listed.includes(s)), "and every other book", `${listed.length} of ${LIVE.length}`);
}

console.log("\nB. the build");
let liveShown = null;
if (!existsSync(join(SITE, "library"))) {
  chk(false, "_site/library exists (build first)");
} else {
  const left = (p) => DRAFT.filter((s) => existsSync(join(SITE, p(s))));
  chk(left((s) => `library/${s}`).length === 0, "no draft has a page under /library/", some(left((s) => `library/${s}`)));
  chk(left((s) => `data/books/${s}.json`).length === 0, "no draft has a file in /data/books/", some(left((s) => `data/books/${s}.json`)));
  chk(left((s) => `data/books/${s}`).length === 0, "no draft has parts in /data/books/", some(left((s) => `data/books/${s}`)));
  chk(left((s) => `og/book/${s}.png`).length === 0, "no draft has a link-preview card", some(left((s) => `og/book/${s}.png`)));

  const index = JSON.parse(readFileSync(join(SITE, "data/library.json"), "utf8")).map((b) => b.slug);
  chk(!index.some((s) => Object.hasOwn(drafts, s)), "/data/library.json, which search reads, lists no draft", some(index.filter((s) => Object.hasOwn(drafts, s))));
  chk(index.length === LIVE.length && LIVE.every((s) => index.includes(s)), "and lists every other book", `${index.length} of ${LIVE.length}`);

  const sitemap = readFileSync(join(SITE, "sitemap.xml"), "utf8");
  const inMap = (s) => sitemap.includes(`/library/${s}/<`);
  chk(!DRAFT.some(inMap), "sitemap.xml has no draft's address", some(DRAFT.filter(inMap)));
  chk(LIVE.every(inMap), "and has every other book's", some(LIVE.filter((s) => !inMap(s))));

  /* Every page the build wrote, the search index and the service worker:
     no link to a draft's page, and no draft's file or card named. */
  const pages = [];
  (function walk(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { if (!["og", "assets", "data"].includes(e.name) || dir !== SITE) walk(p); }
      else if (e.name.endsWith(".html")) pages.push(p);
    }
  })(SITE);
  for (const extra of ["data/search-pages.json", "sw.js", "site.webmanifest", "_redirects"]) if (existsSync(join(SITE, extra))) pages.push(join(SITE, extra));
  const draftRe = new RegExp(`(?:/library/|/data/books/|og/book/)(${DRAFT.map((s) => s.replace(/[-]/g, "\\-")).join("|")})(?=[/."?#&\\s<]|$)`);
  const mentions = [];
  for (const p of pages) {
    const m = readFileSync(p, "utf8").match(draftRe);
    if (m) mentions.push(`${relative(SITE, p)} (${m[1]})`);
  }
  chk(pages.length > 1000 && mentions.length === 0, `no page, search index or service worker names a draft's address, file or card (${pages.length} files read)`, some(mentions));
  const humanMap = readFileSync(join(SITE, "sitemap/index.html"), "utf8");
  chk(LIVE.every((s) => humanMap.includes(`/library/${s}/`)), "the site map page lists every book on the site", some(LIVE.filter((s) => !humanMap.includes(`/library/${s}/`))));

  /* Every other book: its page, its outline and its parts, and no whole file. */
  const broken = [];
  for (const s of LIVE) {
    if (!existsSync(join(SITE, "library", s, "index.html"))) { broken.push(`${s}: page`); continue; }
    // No book is shipped as one whole file any more, only its outline and parts.
    if (existsSync(join(SITE, "data/books", `${s}.json`))) { broken.push(`${s}: a whole file`); continue; }
    const outline = join(SITE, "data/books", s, "index.json");
    if (!existsSync(outline)) { broken.push(`${s}: outline`); continue; }
    const ix = JSON.parse(readFileSync(outline, "utf8"));
    const parts = [...new Set(ix.chapters.map((c) => c.part))];
    // A book in one part carries it in its outline (scripts/lib/book-parts.mjs).
    const missing = ix.text ? (parts.length === 1 && parts[0] === 0 && Array.isArray(ix.text.chapters) && ix.text.chapters.length === ix.chapters.length && !existsSync(join(SITE, "data/books", s, "0.json")) ? [] : ["0 (in the outline, and wrong)"])
      : parts.filter((k) => !existsSync(join(SITE, "data/books", s, `${k}.json`)));
    if (missing.length) broken.push(`${s}: part ${missing.join(", ")}`);
  }
  chk(broken.length === 0, "every other book has its page, its outline and every part, and no whole file", some(broken));
  /* Each page opens on its own book: its title, and its first paragraph
     in the HTML (the minifier drops attribute quotes, and the HTML
     escapes what it must). */
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const wrongPage = LIVE.filter((s) => {
    const p = join(SITE, "library", s, "index.html");
    if (!existsSync(p)) return false;
    const html = readFileSync(p, "utf8");
    const b = readBook(s);
    const h1 = (html.match(/<h1[^>]*book-header__title[^>]*>([^<]*)</) || [])[1] || "";
    // A verse paragraph's lines are set with <br> (library-detail.njk).
    /* The page sets the text for reading (util/typeset.js readingForm). */
    const set = readingForm(b.chapters[0].paragraphs[0].text);
    const first = set.replace(/\n/g, "<br>");
    return !(h1 === esc(b.title) || h1 === b.title) || !(html.includes(esc(set).replace(/\n/g, "<br>").slice(0, 80)) || html.includes(first.slice(0, 80)));
  });
  chk(wrongPage.length === 0, "every book's page carries its title and its first paragraph", some(wrongPage));
  /* Since release 218 no book has a card of its own: a book's page
     previews with the books card (og/books.png). */
  const ogImg = (s) => ((readFileSync(join(SITE, "library", s, "index.html"), "utf8").match(/<meta[^>]*property=["']?og:image["'\s>][^>]*>/) || [""])[0]);
  const noPreview = LIVE.filter((s) => existsSync(join(SITE, "library", s, "index.html")) && !/\/og\/books\.png/.test(ogImg(s)));
  chk(noPreview.length === 0, "every other book's page previews with the books card", some(noPreview));

  /* The counts shown are the books on the site. */
  const text = (p) => readFileSync(join(SITE, p), "utf8").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  // "1,560 books": the count is written with a thousands comma.
  const libCount = ((text("library/index.html").match(/(\d[\d,]*) (?:public-domain )?books/) || [])[1] || "").replace(/,/g, "");
  chk(Number(libCount) === LIVE.length, "/library/ says how many books it lists", `${libCount} vs ${LIVE.length}`);
  /* A hundred books to a page: /library/, then /library/page/2/ and on. */
  const listPages = ["library/index.html", ...(existsSync(join(SITE, "library/page")) ? readdirSync(join(SITE, "library/page")).map((n) => `library/page/${n}/index.html`) : [])];
  const rows = listPages.reduce((n, f) => n + (readFileSync(join(SITE, f), "utf8").match(/data-slug="?[a-z0-9]/g) || []).length, 0);
  chk(rows === LIVE.length, "and lists that many, over its pages", `${rows} on ${listPages.length} pages`);
  const guide = ((text(GUIDE_ALL_FILE).match(/holds ([\d,]+) public-domain books/) || [])[1] || "").replace(/,/g, "");
  chk(Number(guide) === LIVE.length, "the guide's count of books is the books on the site", `${guide}`);
  /* The FAQ joined the guide on 8 November 2026; the sentence about the
     longest book is in the guide's part on your texts now. */
  const longest = LIVE.map((s) => ({ s, b: readBook(s) })).sort((x, y) => y.b.charCount - x.b.charCount)[0].b;
  liveShown = longest;
  const guideText = text(GUIDE_ALL_FILE);
  const longCount = (guideText.match(/the longest of the (\d+) books/) || [])[1];
  chk(Number(longCount) === LIVE.length && guideText.includes(`length of ${longest.title}, the longest`), "the guide names the longest book on the site and counts them", `${longest.title}; ${longCount}`);
}


console.log("\nE. the books withdrawn from the library");
const { GONE_BOOKS, GONE_BOOK } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/gone-books.js")).href);
const GONE = Object.keys(GONE_BOOKS);
{
  const library = JSON.parse(readFileSync(join(ROOT, "src/data/library.json"), "utf8"));
  const kept = GONE.filter((s) => files.includes(s) || library.some((b) => b.slug === s) || Object.hasOwn(drafts, s));
  chk(kept.length === 0, `no text and no row for any of the ${GONE.length} withdrawn`, some(kept));
  const redirects = readFileSync(join(ROOT, "src/_redirects"), "utf8");
  const unsent = GONE.filter((s) => !redirects.includes(`\n/library/${s} /library/?gone=1 302\n`) || !redirects.includes(`\n/library/${s}/ /library/?gone=1 302\n`));
  chk(unsent.length === 0, "each one's old address goes to the library", some(unsent));
  if (existsSync(SITE)) {
    const left = [];
    for (const f of readdirSync(SITE, { recursive: true })) {
      const path = String(f);
      for (const s of GONE) {
        if (path.includes(s)) left.push(path);
        else if (/\.(html|xml|json)$/.test(path) && !/^data\/(eb1911|wikipedia|dictionary)\//.test(path) && statSync(join(SITE, path)).isFile() && readFileSync(join(SITE, path), "utf8").includes(s)) left.push(`${path} names it`);
      }
    }
    chk(left.length === 0, "no file, page, list or search entry in the build names one", some(left));
  }
}
if (!B) {
  console.log("\n(C and D skipped: set BASE_URL to a served _site)");
} else {
  console.log("\nC. served");
  {
    const status = async (u) => { try { return (await fetch(B + u, { method: "HEAD", redirect: "manual" })).status; } catch { return 0; } };
    const answered = [];
    for (const s of DRAFT) {
      const a = await status(`/library/${s}/`), b = await status(`/data/books/${s}.json`), c = await status(`/data/books/${s}/index.json`);
      if (a !== 404 || b !== 404 || c !== 404) answered.push(`${s} ${a}/${b}/${c}`);
    }
    chk(answered.length === 0, `every draft's page, file and outline answer 404 (${DRAFT.length} drafts)`, some(answered));
  }

  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const errors = [];
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${page.url().replace(B, "")}: ${String(e).slice(0, 120)}`));
  const decode = (t) => t.replace(/\s+/g, " ").trim();

  {
    /* One visit per book, straight to its last page: the page has to
       fetch the book to show it (only the first chapter's opening is in
       the HTML, which B read). */
    const bad = [];
    for (const s of LIVE) {
      const b = readBook(s);
      const lastCh = b.chapters.length - 1;
      // Pages are cut by length (engine/book-structure.js pageStarts).
      const lastPage = pageStarts(b.chapters[lastCh].paragraphs.map((p) => p.text)).length - 1;
      await page.goto(`${B}/library/${s}/#ch=${lastCh}&page=${lastPage}`, { waitUntil: "load" });
      /* The page sets the text for reading (util/typeset.js readingForm). */
      const want = decode(readingForm(b.chapters[lastCh].paragraphs.at(-1).text));
      const ok = await page.waitForFunction((w) => [...document.querySelectorAll("#book-page-content .book-reader__para")].some((p) => p.textContent.replace(/\s+/g, " ").trim() === w), want, { timeout: 15000 }).then(() => true).catch(() => false);
      if (!ok) bad.push(`${s}: last page`);
    }
    chk(bad.length === 0, `every book on the site opens at its last page on its last paragraph (${LIVE.length} books)`, some(bad));
  }

  {
    /* The first page, a middle page and the last page of three books,
       one each from the start, middle and end of the list: each opens
       on the practice page with that page's text, and its last
       paragraph, opened by itself as the book page's paragraph links
       do, types to the end. (A whole page is typed by the engine a key
       at a time with the page drawn after each; at 60 ms a key, nine
       pages would take a quarter of an hour, so the paragraph stands in
       for the page's end.) */
    const pick = [LIVE[0], LIVE[Math.floor(LIVE.length / 2)], LIVE[LIVE.length - 1]];
    const bad = [];
    let opened = 0, typed = 0;
    const loaded = () => page.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0, null, { timeout: 15000 }).then(() => true).catch(() => false);
    for (const s of pick) {
      const b = readBook(s);
      const starts = b.chapters.map((c) => pageStarts(c.paragraphs.map((p) => p.text)));
      const pages = starts.map((s) => s.length);
      const mid = Math.floor(b.chapters.length / 2);
      for (const [ch, pg] of [[0, 0], [mid, Math.floor(pages[mid] / 2)], [b.chapters.length - 1, pages[b.chapters.length - 1] - 1]]) {
        const paras = b.chapters[ch].paragraphs.slice(starts[ch][pg], starts[ch][pg + 1]);
        await page.goto(`${B}/practice/?book=${s}&ch=${ch}&page=${pg}`, { waitUntil: "load" });
        if (!(await loaded())) { bad.push(`${s} ${ch}/${pg}: no text`); continue; }
        const target = await page.evaluate(() => window.__tt.target);
        const want = paras.map((p) => p.text.replace(/\s+/g, " ").trim()).join(" ");
        if (target.replace(/[\u2029\s]+/g, " ").trim() !== want) { bad.push(`${s} ${ch}/${pg}: not the page's text`); continue; }
        opened++;
        const last = paras.at(-1);
        await page.goto(`${B}/practice/?book=${s}&ch=${ch}&p=${last.id}`, { waitUntil: "load" });
        if (!(await loaded())) { bad.push(`${s} ${ch}/${last.id}: no text`); continue; }
        const text = await page.evaluate(() => window.__tt.target);
        const start = page.url();
        await page.click(".tt-stage").catch(() => {});
        /* Typed with the plain keys a person presses (engine/plain-keys.js):
           a hyphen for a dash, ' and " for curly quotes, a plain letter
           for an accented one in a library book. */
        await page.keyboard.type([...text.replace(/\u2029/g, "")].map((c) => keyFor(c, true)).join(""));
        const ended = await page.waitForFunction((u) => {
          const r = document.getElementById("tt-results");
          return (r && !r.hidden) || location.href !== u;
        }, start, { timeout: 15000 }).then(() => true).catch(() => false);
        if (!ended) bad.push(`${s} ${ch}/${last.id}: the run did not end`); else typed++;
      }
    }
    chk(bad.length === 0 && opened === 9 && typed === 9, `the first, a middle and the last page of ${pick.join(", ")} open with their text, and each one's last paragraph types to the end`, bad.length ? some(bad) : `${opened} pages, ${typed} paragraphs`);
  }

  console.log("\nD. saved progress on a draft");
  {
    const draft = DRAFT.includes("frankenstein") ? "frankenstein" : DRAFT[0];
    // A book on the first page of all books (a hundred to a page).
    const firstPage = [...readFileSync(join(SITE, "library/page/1/index.html"), "utf8").matchAll(/data-slug="?([a-z0-9-]+)/g)].map((m) => m[1]);
    const liveSlug = firstPage.includes("pride-and-prejudice") ? "pride-and-prejudice" : firstPage.find((s) => LIVE.includes(s));
    const p2 = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" })).newPage();
    p2.on("pageerror", (e) => errors.push(`${p2.url().replace(B, "")}: ${String(e).slice(0, 120)}`));
    await p2.goto(`${B}/library/page/1/`, { waitUntil: "load" });
    const before = await p2.evaluate(async ([d, l]) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((p) => {
        p.bookProgress = p.bookProgress || {};
        p.bookProgress[d] = { typed: { "0:p0": Date.now(), "0:p1": Date.now(), "1:p0": Date.now() }, lastChapter: 1, lastParagraphId: "p0", sig: "kept" };
        p.bookProgress[l] = { typed: { "0:p0": Date.now(), "0:p1": Date.now() }, lastChapter: 0, lastParagraphId: "p1" };
        return p;
      });
      return JSON.stringify(m.getActive().bookProgress[d]);
    }, [draft, liveSlug]);
    await p2.reload({ waitUntil: "load" });
    const lib = await p2.evaluate(([d, l]) => ({
      draftRow: !!document.querySelector(`[data-slug="${d}"]`) || !!document.querySelector(`a[href*="/library/${d}/"]`),
      liveFigure: ((document.querySelector(`.library-row__progress[data-slug="${l}"]`) || {}).textContent || "").trim(),
    }), [draft, liveSlug]);
    chk(!lib.draftRow, `/library/ shows nothing of ${draft}, whose marks are in the profile`);
    chk(/^\d+%$/.test(lib.liveFigure), `and still shows the progress in ${liveSlug}`, lib.liveFigure);
    await p2.goto(`${B}/stats/`, { waitUntil: "load" });
    await p2.waitForTimeout(800);
    const statsLinks = await p2.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
    chk(!statsLinks.some((h) => h.includes(`/library/${draft}`)), "/stats/ has no link to the draft");
    await p2.goto(`${B}/practice/?book=${draft}&ch=1&page=0`, { waitUntil: "load" });
    await p2.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 }).catch(() => {});
    const said = await p2.evaluate(() => (window.__tt && window.__tt.target) || "");
    chk(/no book at this address/i.test(said) && /choose one from the library/i.test(said), "/practice/?book=<draft> says there is no such book and where to choose one", said);
    const back = await p2.evaluate(() => { const a = document.getElementById("tt-back-link"); return a && !a.hidden ? [a.getAttribute("href"), a.textContent.trim()] : null; });
    chk(!!back && back[0] === "/library/", "and its way back goes to /library/", JSON.stringify(back));
    const after = await p2.evaluate(async (d) => JSON.stringify(((await import("/assets/js/profiles.js")).getActive().bookProgress || {})[d]), draft);
    chk(after === before, "the draft's marks are still in the profile, untouched", after);
  }

  console.log("\nE. the withdrawn books, served");
  for (const slug of GONE) {
    const p3 = await (await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" })).newPage();
    p3.on("pageerror", (e) => errors.push(`${p3.url().replace(B, "")}: ${String(e).slice(0, 120)}`));
    await p3.goto(`${B}/library/?gone=1`, { waitUntil: "load" });
    const line = await p3.waitForSelector("#library-gone:not([hidden])", { timeout: 15000 }).then((el) => el.innerText()).catch(() => "");
    chk(/no longer here/.test(line), "the library says the book that link opened is gone", line);
    await p3.goto(`${B}/library/`, { waitUntil: "load" });
    chk(await p3.isHidden("#library-gone"), "and says nothing without such a link");
    const marks = await p3.evaluate(async (s) => {
      const m = await import("/assets/js/profiles.js");
      const at = new Date().toISOString();
      m.updateActive((p) => {
        p.bookProgress = { ...(p.bookProgress || {}), [s]: { typed: { "0:p0": { wpm: 40, acc: 97, at }, "0:p1": { wpm: 41, acc: 97, at }, "0:p2": { wpm: 42, acc: 97, at } }, lastChapter: 0, lastParagraphId: "p2", sig: "kept" } };
        return p;
      });
      return JSON.stringify(m.getActive().bookProgress[s]);
    }, slug);
    await p3.goto(`${B}/practice/?book=${slug}&ch=0&page=0`, { waitUntil: "load" });
    await p3.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 }).catch(() => {});
    const said = await p3.evaluate(() => (window.__tt && window.__tt.target) || "");
    chk(said.startsWith(GONE_BOOK), "a saved place in it opens on a line that says so", said);
    await p3.goto(`${B}/read/?book=${slug}`, { waitUntil: "load" });
    const read = await p3.waitForFunction((t) => document.querySelector("main").innerText.includes(t), GONE_BOOK, { timeout: 15000 }).then(() => true).catch(() => false);
    chk(read, "the reader says so");
    await p3.goto(`${B}/r/?v=1&wpm=62&raw=68&acc=97&con=84&dur=30&mode=book&src=bk:${slug}:0:0&d=2026-09-16`, { waitUntil: "load" });
    const run = await p3.waitForFunction((t) => document.querySelector("main").innerText.includes(t), GONE_BOOK, { timeout: 15000 }).then(() => true).catch(() => false);
    chk(run, "a shared run of a page of it says so", run ? "" : await p3.evaluate(() => document.querySelector("main").innerText.slice(0, 200)));
    await p3.goto(`${B}/stats/#library-stats`, { waitUntil: "load" });
    const stats = await p3.waitForSelector("#lib-gone:not([hidden])", { timeout: 15000 }).then((el) => el.innerText()).catch(() => "");
    const paras = await p3.evaluate(() => (document.querySelector('[data-lib="paras"]') || {}).textContent);
    chk(stats.includes(GONE_BOOKS[slug].title) && /3 paragraphs you typed in it still count/.test(stats) && paras === "3", "the Library report names the book, says it is gone, and still counts its paragraphs", JSON.stringify({ stats, paras }));
    const kept = await p3.evaluate(async (s) => JSON.stringify((await import("/assets/js/profiles.js")).getActive().bookProgress[s]), slug);
    chk(kept === marks, "and its marks are as they were", kept);
    await p3.context().close();
  }

  chk(errors.length === 0, "no page errors", some(errors, 2));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
