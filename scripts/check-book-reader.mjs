/* The book pages hold the chapter list and the first chapter's opening
   pages; the rest of the text loads when a reader goes past them (the
   owner's decision of 31 October 2026, plans/app.md 35;
   src/library-detail.njk and the bookShellJson filter in
   eleventy.config.js).

     A. What the page relies on in the data: every book's paragraph ids
        are p0, p1, p2 ... in order, and the structure fingerprint made
        from titles and counts alone is the one made from the full book.
     B. Every built book page is small, holds its first page as HTML,
        and holds nothing of the second chapter.
     C. A visit fetches no book text. Paging through what the page holds
        fetches nothing; going past it fetches the book once, and the
        page then shows the right paragraphs.
     D. A link to a later page (#ch=2&page=1) opens on that page's text.
     E. Saved progress still shows: the marks, the figure, and Continue
        typing at the first paragraph not yet typed.
     F. When the text cannot be fetched, the page says so and offers to
        try again, and trying again works.
     G. Without a script, the first page is there to read.
     (B also holds the byline to the year the book was published, never
     the date Project Gutenberg released the e-text.)

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-book-reader.mjs
   (A and B need only a built _site; C to G need it served.) */
import { readingForm } from "../src/assets/js/util/typeset.js";
import { chromium } from "./lib/gate-browser.mjs";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); ok ? pass++ : fail++; };

const { bookStructureSig, pageStarts } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/book-structure.js")).href);
const { default: bookMeta } = await import(pathToFileURL(join(ROOT, "src/_data/bookMeta.js")).href);
const BOOKS_DIR = join(ROOT, "src/data/books");
const books = readdirSync(BOOKS_DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(BOOKS_DIR, f), "utf8")));
/* A book held back (src/_data/bookDrafts.js) has no page; B to G look at
   the books that have one. A applies to every file. check-book-drafts
   makes sure a draft has no page. */
const { default: bookDrafts } = await import(pathToFileURL(join(ROOT, "src/_data/bookDrafts.js")).href);
const live = books.filter((b) => !Object.hasOwn(bookDrafts, b.slug));

console.log("\nA. what the page relies on in the data");
{
  const badIds = books.filter((b) => b.chapters.some((c) => c.paragraphs.some((p, i) => p.id !== `p${i}`))).map((b) => b.slug);
  chk(books.length > 0 && badIds.length === 0, `every book's paragraph ids run p0, p1, p2 ... (${books.length} books)`, badIds.slice(0, 5).join(", "));
  const badSig = books.filter((b) => bookStructureSig(b.chapters) !== bookStructureSig(b.chapters.map((c) => ({ title: c.title, paragraphs: { length: c.paragraphs.length } })))).map((b) => b.slug);
  chk(badSig.length === 0, "the fingerprint from titles and counts is the full book's", badSig.slice(0, 5).join(", "));
}

console.log("\nB. the built pages");
const shellOf = (html) => {
  const m = html.match(/const BOOK = (\{[\s\S]*?\});\n/);
  if (!m) return null;
  /* A chapter is written as [title, n, pages, c, w] (eleventy.config.js,
     bookShellJson), and the page makes the objects again. */
  const shell = JSON.parse(m[1]);
  shell.chapters = (shell.chapters || []).map((c) => (Array.isArray(c) ? { title: c[0], n: c[1], pages: c[2], c: c[3], w: c[4] } : null));
  return shell;
};
{
  if (!existsSync(join(SITE, "library"))) { chk(false, "_site/library exists (build first)"); }
  else {
    let biggest = { size: 0, slug: "" }, missing = [], noFirst = [], leaks = [], badShell = [], badYear = [];
    for (const b of live) {
      const file = join(SITE, "library", b.slug, "index.html");
      if (!existsSync(file)) { missing.push(b.slug); continue; }
      const size = statSync(file).size;
      if (size > biggest.size) biggest = { size, slug: b.slug };
      const html = readFileSync(file, "utf8");
      // The minifier drops attribute quotes, so the pattern does not ask for them.
      const article = (html.match(/<article[^>]*book-reader__page-content[\s\S]*?<\/article>/) || [""])[0];
      const p0 = b.chapters[0].paragraphs[0];
      const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      // A verse paragraph's lines are set with <br> (library-detail.njk).
      const shown = (t) => esc(t).replace(/\n/g, "<br>");
      /* The page sets the text for reading (util/typeset.js readingForm). */
      if (p0 && !article.includes(shown(readingForm(p0.text)).slice(0, 60)) && !article.includes(readingForm(p0.text).replace(/\n/g, "<br>").slice(0, 60))) noFirst.push(b.slug);
      const ch2 = b.chapters[1] && b.chapters[1].paragraphs.find((p) => p.text.length > 80);
      if (ch2 && html.includes(ch2.text.slice(0, 80).replace(/</g, "\\u003c"))) leaks.push(b.slug);
      /* The author is a link since release 10: read the text, tags out.
         The year is in the details sheet since 14 November 2026, after
         the author, as it was under the title. */
      const byline = ((html.match(/class="?book-details__byline"?>([\s\S]*?)(?:<\/p>|<p\b)/) || [])[1] || "").replace(/<[^>]*>/g, "").trim();
      const meta = bookMeta[b.slug];
      const want = meta && meta.pubYear ? (meta.pubYear > 0 ? String(meta.pubYear) : `${-meta.pubYear} BC`) : null;
      // A release date names a month; a curated year must be the one shown.
      // The author comes first, with no "by" since 1 November 2026, and is
      // left out of the month test: Louisa May Alcott is not a date.
      if (/January|February|March|April|May|June|July|August|September|October|November|December/.test(byline.replace(/^(?:by )?[^·]*/, ""))
        || (want && !byline.endsWith(`· ${want}`))) badYear.push(`${b.slug}: ${byline}`);
      const shell = shellOf(html);
      if (!shell || shell.chapters.length !== b.chapters.length || shell.chapters.some((c, i) => c.n !== b.chapters[i].paragraphs.length)
        || shell.chapters.some((c, i) => JSON.stringify(c.pages) !== JSON.stringify(pageStarts(b.chapters[i].paragraphs.map((p) => p.text))))
        || shell.first.some((t, i) => t !== b.chapters[0].paragraphs[i].text)
        || !(shell.first.length === b.chapters[0].paragraphs.length || pageStarts(b.chapters[0].paragraphs.map((p) => p.text)).includes(shell.first.length))) badShell.push(b.slug);
    }
    chk(missing.length === 0, "every book has a page", missing.slice(0, 5).join(", "));
    /* 220 KB. About 86 KB is what every page carries (the header, the
       menus, the footer and the early scripts); the rest is the book's
       own. Releases 151 to 157 added about 9 KB to every book page (the
       default picture drawn by the header's early script, 151; Your
       typing, 154; the footer's directory, 155), which took the largest,
       poetry-bierce with its 929 chapters, past 200 KB to 211 KB
       (measured 23 November 2026, plans/boards.md). It was 200 KB,
       measured 31 October 2026, with about 125 KB carried by every page.
       Release 292 (the details in groups, with the source's i box) added
       about 2 KB to every book page, and the budget went to 224 KB.
       Since December 7, 2026 a page writes only its first chapter's
       option in the chapter list, and the script adds the rest
       (fillChapterSelect): poetry-bierce went from 243 KB to 192 KB with
       accounts, and the budget came down to 200 KB. */
    chk(biggest.size < 200 * 1024, "no book page is over 200 KB (War and Peace was 3.4 MB)", `${Math.round(biggest.size / 1024)} KB, ${biggest.slug}`);
    chk(noFirst.length === 0, "every page has its first paragraph in the HTML, outside any script", noFirst.slice(0, 5).join(", "));
    chk(leaks.length === 0, "no page holds the second chapter's text", leaks.slice(0, 5).join(", "));
    chk(badYear.length === 0, "every byline gives the year of publication, not the e-text's release date", badYear.slice(0, 3).join(" | "));
    chk(badShell.length === 0, "each page's chapter list and opening text match its book, in whole pages", badShell.slice(0, 5).join(", "));
  }
}

if (!B) {
  console.log("\n(C to G skipped: set BASE_URL to a served _site)");
} else {
  /* A book of several chapters whose first chapter the page holds
     whole, and a book whose first chapter is longer than the page holds. */
  const whole = live.find((b) => b.chapters.length >= 4 && b.chapters[0].paragraphs.length >= 13 && b.chapters[1].paragraphs.length >= 13
    && b.chapters[0].paragraphs.reduce((n, p) => n + p.text.length, 0) < 30000);
  /* Longer than the 40,000 characters the page holds (BOOK_FIRST_CHARS
     in eleventy.config.js). It asked for 100,000 until the books held
     back on 2 November 2026 took every first chapter that long. */
  const long = live.find((b) => b.chapters[0].paragraphs.reduce((n, p) => n + p.text.length, 0) > 45000);
  /* The part files a reader fetches for these parts: a book in one part
     carries it in its outline as `text` (scripts/lib/book-parts.mjs). */
  const partFiles = (index, ks) => [...new Set(ks)].filter((k) => !(k === 0 && index.text));
  const browser = await chromium.launch();
  const errors = [];
  async function open(slug, hash = "", opts = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", javaScriptEnabled: opts.js !== false });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(String(e)));
    const fetched = [];
    page.on("request", (r) => { if (r.url().includes("/data/books/")) fetched.push(r.url()); });
    await page.goto(`${B}/library/${slug}/${hash}`, { waitUntil: "load" });
    await page.waitForTimeout(300);
    return { ctx, page, fetched };
  }
  /* Pages are cut by length (engine/book-structure.js pageStarts). A verse
     paragraph's lines are compared as lines, whitespace aside. */
  const flat = (t) => t.replace(/\s+/g, " ").trim();
  const shown = (page) => page.$$eval("#book-page-content .book-reader__para", (ps) => ps.map((p) => p.innerText)).then((a) => a.map(flat));
  const startsOf = (b, ch) => pageStarts(b.chapters[ch].paragraphs.map((p) => p.text));
  const texts = (b, ch, pg) => { const s = startsOf(b, ch); return b.chapters[ch].paragraphs.slice(s[pg], pg + 1 < s.length ? s[pg + 1] : undefined).map((p) => flat(readingForm(p.text))); };
  const same = (a, b) => a.length === b.length && a.every((t, i) => t === b[i]);

  console.log(`\nC. loading on demand (${whole.slug}, then ${long.slug})`);
  {
    const { ctx, page, fetched } = await open(whole.slug);
    chk(fetched.length === 0, "a visit fetches no book text", fetched.join(", "));
    chk(same(await shown(page), texts(whole, 0, 0)), "the first page shows, with the script's buttons",
      String(await page.locator("#book-page-content .book-reader__para[role=button]").count()));
    await page.click("#book-next-page");
    await page.waitForTimeout(200);
    chk(same(await shown(page), texts(whole, 0, 1)) && fetched.length === 0, "paging inside the first chapter fetches nothing", String(fetched.length));
    await page.selectOption("#book-chapter-select", "1");
    await page.waitForFunction(() => document.querySelectorAll("#book-page-content .book-reader__para").length > 0, null, { timeout: 8000 }).catch(() => {});
    chk(same(await shown(page), texts(whole, 1, 0)), "the second chapter shows its own text once fetched");
    // The site ships a book as its outline and parts (scripts/lib/book-parts.mjs).
    const wholeIndex = JSON.parse(readFileSync(join(SITE, "data", "books", whole.slug, "index.json"), "utf8"));
    const part1 = wholeIndex.chapters[1].part;
    const want1 = [`/data/books/${whole.slug}/index.json`, ...partFiles(wholeIndex, [part1]).map((k) => `/data/books/${whole.slug}/${k}.json`)];
    chk(fetched.length === want1.length && want1.every((w, i) => new URL(fetched[i]).pathname.endsWith(w)), "the book's outline and the part that holds the chapter were fetched, and nothing else", fetched.join(", "));
    await page.click("#book-next-page");
    await page.selectOption("#book-chapter-select", "3");
    await page.waitForTimeout(200);
    const parts3 = partFiles(wholeIndex, [part1, wholeIndex.chapters[3].part]).length;
    chk(same(await shown(page), texts(whole, 3, 0)) && fetched.length === 1 + parts3, "and a later chapter costs at most its own part", String(fetched.length));
    await ctx.close();
  }
  {
    const { ctx, page, fetched } = await open(long.slug);
    const heldParas = shellOf(readFileSync(join(SITE, "library", long.slug, "index.html"), "utf8")).first.length;
    const held = startsOf(long, 0).filter((s) => s < heldParas).length;
    chk(held >= 1 && held < startsOf(long, 0).length, `a long first chapter is held in part (${held} pages of ${startsOf(long, 0).length})`);
    await page.evaluate((h) => { location.hash = `ch=0&page=${h}`; }, held - 1);
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(200);
    chk(fetched.length === 0 && same(await shown(page), texts(long, 0, held - 1)), "its last held page shows with no fetch", String(fetched.length));
    await page.click("#book-next-page");
    await page.waitForFunction(() => document.querySelectorAll("#book-page-content .book-reader__para").length > 0, null, { timeout: 8000 }).catch(() => {});
    const longIndex = JSON.parse(readFileSync(join(SITE, "data", "books", long.slug, "index.json"), "utf8"));
    chk(fetched.length === 1 + partFiles(longIndex, [longIndex.chapters[0].part]).length && same(await shown(page), texts(long, 0, held)), "the page after it fetches the outline and the chapter's part, and shows the right text", String(fetched.length));
    await ctx.close();
  }

  console.log("\nD. a link to a later page");
  {
    const { ctx, page } = await open(whole.slug, "#ch=2&page=1");
    await page.waitForFunction(() => document.querySelectorAll("#book-page-content .book-reader__para").length > 0 && !document.querySelector(".book-reader__status"), null, { timeout: 8000 }).catch(() => {});
    chk(same(await shown(page), texts(whole, 2, 1)), "#ch=2&page=1 opens on that page's text");
    chk(await page.inputValue("#book-chapter-select") === "2", "and the chapter list says so");
    await ctx.close();
  }

  console.log("\nE. saved progress");
  {
    const total = whole.chapters.reduce((n, c) => n + c.paragraphs.length, 0);
    const sig = bookStructureSig(whole.chapters);
    // The whole first page typed (its length is set by pageStarts), and one paragraph of chapter 2.
    const firstPage = startsOf(whole, 0)[1] || whole.chapters[0].paragraphs.length;
    const seed = async ([slug, sig, n]) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((p) => {
        p.bookProgress = p.bookProgress || {};
        const typed = {};
        for (let i = 0; i < n; i++) typed[`0:p${i}`] = Date.now();
        typed["1:p0"] = Date.now();
        p.bookProgress[slug] = { typed, lastChapter: 0, lastParagraphId: `p${n - 1}`, sig };
        return p;
      });
    };
    const { ctx, page } = await open(whole.slug);
    await page.evaluate(seed, [whole.slug, sig, firstPage]);
    await page.evaluate(() => { location.hash = ""; });
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(300);
    const marks = await page.locator("#book-page-content .book-reader__para.is-typed").count();
    chk(marks === firstPage, "the typed paragraphs on the first page are marked", `${marks} of ${firstPage}`);
    const figure = await page.textContent("#book-progress");
    chk(figure === `${Math.round(((firstPage + 1) / total) * 100)}%`, "the progress figure counts every chapter", `${figure} of ${total}`);
    await Promise.all([page.waitForURL(/\/practice\//, { timeout: 8000 }).catch(() => {}), page.click("#book-resume")]);
    const u = new URL(page.url());
    chk(u.searchParams.get("book") === whole.slug && u.searchParams.get("ch") === "0" && u.searchParams.get("page") === "1",
      "Continue opens the first page not yet typed", page.url().replace(B, ""));
    await ctx.close();
    /* The page opens at the reader's place (plans/quiet.md, section 7,
       answer 1): with the first page typed, on the second, unless the
       address names a page. */
    if (startsOf(whole, 0)[1]) {
      const at = async ([slug, sig, n]) => {
        const m = await import("/assets/js/profiles.js");
        m.updateActive((p) => {
          const typed = {};
          for (let i = 0; i < n; i++) typed[`0:p${i}`] = { at: new Date(Date.UTC(2026, 10, 1, 0, 0, i)).toISOString() };
          p.bookProgress = { ...(p.bookProgress || {}), [slug]: { typed, lastChapter: 0, lastParagraphId: null, sig } };
          return p;
        });
      };
      const o = await open(whole.slug);
      await o.page.evaluate(at, [whole.slug, sig, firstPage]);
      await o.page.goto(`${B}/library/${whole.slug}/`, { waitUntil: "load" });
      await o.page.waitForFunction(() => /^Page 2 /.test(document.getElementById("book-page-label").textContent), null, { timeout: 8000 }).catch(() => {});
      chk(same(await shown(o.page), texts(whole, 0, 1)), "the page opens at the reader's place: the page after the last paragraph typed", await o.page.textContent("#book-page-label"));
      /* A change of the hash alone does not load the page again. */
      await o.page.goto(`${B}/library/${whole.slug}/#ch=0&page=0`, { waitUntil: "load" });
      await o.page.reload({ waitUntil: "load" });
      await o.page.waitForTimeout(600);
      chk(same(await shown(o.page), texts(whole, 0, 0)), "and where the address says, when it names a page");
      await o.ctx.close();
    }
  }

  console.log("\nF. when the text cannot be fetched");
  {
    const { ctx, page } = await open(whole.slug);
    await page.route("**/data/books/**", (r) => r.abort());
    await page.selectOption("#book-chapter-select", "1");
    await page.waitForSelector("[data-book-retry]", { timeout: 8000 }).catch(() => {});
    const msg = (await page.textContent("#book-page-content")) || "";
    chk(/did not load/.test(msg) && /try again/i.test(msg), "the page says the chapter did not load and what to do", msg.replace(/\s+/g, " ").trim().slice(0, 120));
    await page.unroute("**/data/books/**");
    await page.click("[data-book-retry]");
    await page.waitForFunction(() => document.querySelectorAll("#book-page-content .book-reader__para").length > 0, null, { timeout: 8000 }).catch(() => {});
    chk(same(await shown(page), texts(whole, 1, 0)), "Try again loads it");
    await ctx.close();
  }

  console.log("\nG. without a script");
  {
    const { ctx, page } = await open(whole.slug, "", { js: false });
    const ps = await shown(page);
    chk(same(ps, texts(whole, 0, 0)), "the first page is there to read");
    chk(await page.locator("#book-page-content").isVisible(), "and visible");
    await ctx.close();
  }

  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
