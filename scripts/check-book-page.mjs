#!/usr/bin/env node
/* A book's page and an author's page, the Apple way (plans/apple-sitewide.md,
   phase 1; the owner, 22 November 2026, after the board's drawings of a
   book on a computer, a book on a phone and an author on a computer).

   In a browser, against a built site (BASE_URL), in either build:

     A. A book on a computer (1440 by 900), A Christmas Carol: the cover
        large at the left of the title; the title very large; the author
        and the year on one line; the description as prose on the page,
        with no information button; a thin progress line with words under
        it; Continue and Read as wide and as tall as each other, side by
        side, each at least 44 px; then the chapters as a quiet list.
     B. With some of a book typed (Pinocchio, written into the profile as
        the page writes it): the bar and the words say how far, the
        chapter being read says Reading, a chapter pressed in the list
        opens on the page below with the focus on its title, and Show all
        lists every chapter. Back and forward: the line is read again.
     C. A book on a phone, at 390 and at 320 by 844: one column, centered,
        in the order of the board (cover, title, author, the progress
        line, the two buttons, then the description); no sideways scroll;
        every control in the head at least 44 px tall.
     D. An author on a computer, Charles Dickens: the way back to Authors
        above the name; the name very large; the life in one plain line;
        the note as prose; all of it on one left edge; the books as a row
        of covers, each with its year; then each other kind under its own
        heading, with no "In the other lists", no line of counts, and no
        number in a heading, so each count is said once.
     E. An author on a phone, at 390 and at 320: no sideways scroll, the
        covers three to a row, and every link and button at least 44 px
        tall.
     F. No errors on any page.
     G. A book's details, set in groups (the owner, December 5, 2026), at
        1440, 390 and 320: the head, a thin bar with the share typed and
        the chapter and paragraph counts beside it, the times as a real
        table (Read and Type; the book, the chapter, the page) with one
        line under it that names the speed, the source at the foot as one
        line with a named i button, its rights and release date only in
        the i box, no ellipsis anywhere, and nothing spilling sideways. A
        story, a speech and a play show their words and parts the same way.
        The description is not in the header: a button in the details,
        About this book, opens it in a dialog with its credit. The chapter
        list is folded until the person has a place in the book.

   Run: BASE_URL=http://127.0.0.1:8910 node scripts/check-book-page.mjs */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
if (!B) { console.log("BASE_URL is not set: this gate needs a built site served locally."); process.exit(1); }

const notes = JSON.parse(readFileSync(resolve(ROOT, "src/_data/authorNotes.json"), "utf8"));
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const browser = await chromium.launch();
const errors = [];
async function open(url, w, h = 900) {
  const phone = w < 768;
  const ctx = await browser.newContext(phone
    ? { viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, userAgent: PHONE_UA }
    : { viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${url} ${w}: ${e.message}`));
  await page.goto(B + url, { waitUntil: "load" });
  await page.waitForTimeout(400);
  return { ctx, page };
}
const box = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, x: r.left + r.width / 2 }; }, sel);
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/* Every shown control in a part of the page under 44 px tall, as calm
   measures (scripts/lib/calm/measure.mjs): a link stretched over its
   row counts with the row, and a link in a line of prose needs 24 px. */
const short = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} a, ${s} button`)].filter((e) => e.getClientRects().length && !e.closest("[hidden]")).map((e) => {
  const row = e.closest(".author-works__list li");
  const inProse = e.parentElement.tagName === "P" && e.parentElement.textContent.trim().length > e.textContent.trim().length + 2;
  return [e.textContent.trim().slice(0, 30), Math.round((row || e).getBoundingClientRect().height), inProse ? 24 : 44];
}).filter(([, h, min]) => h < min), sel);

console.log("\nA. a book on a computer");
{
  const { ctx, page } = await open("/library/a-christmas-carol/", 1440);
  const cover = await box(page, "#book-details-open");
  const title = await box(page, ".book-header__title");
  const by = await box(page, ".book-header__byline");
  chk(cover && title && cover.w >= 240 && cover.r < title.l && Math.abs(cover.t - title.t) < 40, "the cover large, at the left of the title", JSON.stringify({ cover, title }));
  const fs = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".book-header__title")).fontSize));
  chk(fs >= 48, "the title very large", `${fs}px`);
  chk(by && /Charles Dickens, 1843/.test(await page.textContent(".book-header__byline")) && by.t > title.b - 2, "the author and the year on one line under it", await page.textContent(".book-header__byline"));
  const about = await page.evaluate(() => ({ header: !!document.querySelector(".book-header__about, .book-header__credit, .book-header__more"), info: document.querySelectorAll(".book-header .info-btn").length, btn: (document.querySelector("#book-details #book-about-open") || {}).textContent || "", dlg: (document.querySelector("dialog#book-about") || {}).textContent || "" }));
  chk(!about.header && about.info === 0 && /^About this book$/.test(about.btn.trim()) && /Ebenezer Scrooge/.test(about.dlg) && /Standard Ebooks edition/.test(about.dlg), "the description is in a dialog the details open, with its credit, and not in the header", JSON.stringify({ header: about.header, info: about.info, btn: about.btn.trim() }));
  const bar = await box(page, "#book-bar");
  const place = await page.textContent("#book-place");
  chk(bar && bar.h <= 6 && bar.w > 200 && place.trim() === "", "a thin progress line, with nothing under it until something is typed", JSON.stringify({ bar, place }));
  const go = await page.evaluate(() => ["#book-resume", "#book-read-link"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }));
  chk(Math.abs(go[0][2] - go[1][2]) <= 1 && Math.abs(go[0][3] - go[1][3]) <= 1 && Math.abs(go[0][1] - go[1][1]) <= 2 && go[0][0] < go[1][0] && go[0][3] >= 44, "Continue and Read: two buttons of one width and height, side by side", JSON.stringify(go));
  const order = await page.evaluate(() => [".book-header__byline", ".book-header__progress", ".book-header__go"].map((s) => document.querySelector(s).getBoundingClientRect().top));
  chk(order[0] < order[1] && order[1] < order[2], "the author, then the progress line, then the buttons", JSON.stringify(order));
  chk(await page.evaluate(() => { const d = document.getElementById("book-chapters"); return d && d.tagName === "DETAILS" && !d.open; }), "the chapters are folded until there is a place in the book");
  chk(await page.evaluate(() => document.getElementById("book-reset").closest("li").hidden), "Reset progress is hidden while nothing is typed");
  await page.evaluate(() => { document.getElementById("book-chapters").open = true; });
  const ch = await page.evaluate(() => { const s = document.querySelector(".book-chapters"); const h = document.querySelector(".book-header"); return s && { below: s.getBoundingClientRect().top > h.getBoundingClientRect().bottom, rows: s.querySelectorAll(".book-chapters__list a").length, head: s.querySelector("h2").textContent }; });
  chk(ch && ch.below && ch.rows >= 2 && /^Chapters/.test(ch.head), "then the chapters as a list, under the head", JSON.stringify(ch));
  chk(await sideways(page) <= 0, "no sideways scroll");
  await ctx.close();
}

console.log("\nB. a book with some of it typed");
{
  const slug = "pinocchio";
  const { ctx, page } = await open(`/library/${slug}/`, 1440);
  /* Two paragraphs of chapter 2 typed, written as the page writes them
     (bookProgress, with the book's structure, engine/book-structure.js). */
  await page.evaluate(async (slug) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    const { bookStructureSig } = await import("/assets/js/engine/book-structure.js");
    const x = await (await fetch(`/data/books/${slug}/index.json`)).json();
    const sig = bookStructureSig(x.chapters.map((c) => ({ title: c.title, paragraphs: { length: c.n } })));
    const at = new Date().toISOString();
    updateActive((p) => { p.bookProgress = p.bookProgress || {}; p.bookProgress[slug] = { typed: { "1:p0": { at }, "1:p1": { at } }, lastChapter: 1, lastParagraphId: "p1", sig }; return p; });
  }, slug);
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => /You stopped|typed/.test(document.getElementById("book-place").textContent), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  const got = await page.evaluate(() => ({
    now: Number(document.getElementById("book-bar").getAttribute("aria-valuenow")),
    fill: document.getElementById("book-bar-fill").getBoundingClientRect().width,
    place: document.getElementById("book-place").textContent,
    reading: [...document.querySelectorAll(".book-chapters__list a")].filter((a) => /Reading/.test(a.textContent)).map((a) => [a.dataset.ch, a.getAttribute("aria-current")]),
  }));
  chk(await page.evaluate(() => document.getElementById("book-chapters").open), "the chapters open once there is a place");
  chk(await page.evaluate(() => !document.getElementById("book-reset").closest("li").hidden), "Reset progress is there once something is typed");
  chk(got.now >= 1 && got.fill > 0, "the bar fills to the share typed", JSON.stringify(got));
  chk(/^You stopped on page \d+ of chapter 2\.$/.test(got.place), "the words say where typing stopped", got.place);
  chk(got.reading.length === 1 && got.reading[0][0] === "1" && got.reading[0][1] === "true", "the chapter being read says Reading", JSON.stringify(got.reading));
  await page.click('.book-chapters__list a[data-ch="3"]');
  await page.waitForTimeout(400);
  const jump = await page.evaluate(() => ({ sel: document.getElementById("book-chapter-select").value, focus: document.activeElement.className, top: document.querySelector(".book-reader__chapter-title").getBoundingClientRect().top }));
  chk(jump.sel === "3" && /book-reader__chapter-title/.test(jump.focus) && jump.top < 400, "a chapter pressed opens on the page below, with the focus on its title", JSON.stringify(jump));
  const all = await page.evaluate(() => { const b = document.getElementById("book-chapters-all"); return b && b.textContent; });
  const n = await page.evaluate(() => document.getElementById("book-chapter-select").options.length);
  chk(all === `Show all ${n} chapters`, "Show all says how many, once", all);
  await page.click("#book-chapters-all");
  chk(await page.locator(".book-chapters__list a").count() === n && await page.evaluate(() => !!document.activeElement.closest(".book-chapters__list")), "and lists every chapter, the focus on the first", String(await page.locator(".book-chapters__list a").count()));
  /* Back and forward: the page comes from the cache, and reads the
     profile again (the stop marker of release 132 does the same). */
  await page.goto(`${B}/library/`, { waitUntil: "load" }).catch(() => {});
  await page.evaluate((slug) => import("/assets/js/profiles.js").then(({ updateActive }) => updateActive((p) => { delete p.bookProgress[slug]; if (p.resume) for (const k of Object.keys(p.resume)) if (k.startsWith(`b:${slug}:`)) delete p.resume[k]; return p; })), slug).catch(() => {});
  await page.goBack({ waitUntil: "load" });
  await page.waitForTimeout(700);
  const back = await page.evaluate(() => document.getElementById("book-place").textContent);
  chk(back === "", "shown again from the back and forward cache, it reads the profile again", back);
  await ctx.close();
}

console.log("\nC. a book on a phone");
for (const w of [390, 320]) {
  const { ctx, page } = await open("/library/a-christmas-carol/", w);
  const parts = await page.evaluate(() => ["#book-details-open", ".book-header__title", ".book-header__byline", ".book-header__progress", ".book-header__go"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { s, t: Math.round(r.top), b: Math.round(r.bottom), x: Math.round(r.left + r.width / 2), w: Math.round(r.width) }; }));
  const mid = w / 2;
  const inOrder = parts.every((p, i) => i === 0 || p.t >= parts[i - 1].b - 1);
  chk(inOrder, `${w}: one column, in the board's order (cover, title, author, progress, buttons)`, JSON.stringify(parts.map((p) => [p.s, p.t, p.b])));
  chk(parts.slice(0, 5).every((p) => Math.abs(p.x - mid) <= 2), `${w}: centered`, JSON.stringify(parts.map((p) => [p.s, p.x])));
  chk(parts[0].w >= 120 && parts[0].w <= 170, `${w}: the cover large for a phone`, `${parts[0].w}px`);
  chk(await sideways(page) <= 0, `${w}: no sideways scroll`, String(await sideways(page)));
  const s = await short(page, ".book-header");
  chk(s.length === 0, `${w}: every control in the head at least 44 px tall`, JSON.stringify(s));
  const back = await box(page, ".breadcrumbs__link");
  chk(back && back.t < parts[0].t && /^Books$/.test((await page.textContent(".breadcrumbs__link")).trim()), `${w}: the way back, "Books", above the cover`);
  await ctx.close();
}

console.log("\nD. an author on a computer");
const shardOf = await import("../src/assets/js/util/author-names.js");
async function entry(slug) {
  const r = await fetch(`${B}/data/authors/${shardOf.authorShardOf(slug)}.json`);
  return (await r.json())[slug];
}
{
  const slug = "charles-dickens";
  const a = await entry(slug);
  const { ctx, page } = await open(`/authors/?a=${slug}`, 1440);
  await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
  const v = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), b: Math.round(b.bottom), text: e.textContent.trim() }; };
    const range = document.createRange();
    const h1 = document.getElementById("authors-title");
    range.selectNodeContents(h1);
    const tl = Math.round(range.getBoundingClientRect().left);
    const bl = document.querySelector(".author-view__back a");
    const br = document.createRange(); br.selectNodeContents(bl.lastChild || bl);
    return {
      back: r(".author-view__back a"), backText: Math.round(br.getBoundingClientRect().left), h1: r("#authors-title"), h1Text: tl,
      size: parseFloat(getComputedStyle(h1).fontSize), life: r("#author-life"), note: r("#author-note"),
      heads: [...document.querySelectorAll("#author-works h2")].map((h) => [h.textContent.trim(), Math.round(h.getBoundingClientRect().left)]),
      covers: [...document.querySelectorAll("#author-book-list li")].map((li) => [!!li.querySelector(".author-book__cover"), li.querySelector(".author-book__line").textContent]),
      body: document.getElementById("author-view").innerText,
      info: [...document.querySelectorAll(".lc-head .info-btn")].filter((e) => e.getClientRects().length).length,
    };
  });
  chk(v.back && v.back.text === "Authors" && v.back.b <= v.h1.t + 2, "the way back, Authors, above the name", JSON.stringify([v.back, v.h1 && v.h1.t]));
  chk(v.h1.text === a.n && v.size >= 48 && v.info === 0, "the name very large, with nothing floating beside it", `${v.h1.text} ${v.size}px, ${v.info} buttons`);
  chk(v.life && v.life.text === a.w && a.w === "1812 to 1870. English.", "the life in one plain line", v.life && v.life.text);
  chk(v.note && v.note.text === notes["Charles Dickens"], "the note as prose, not behind a button", v.note && v.note.text.slice(0, 80));
  const edges = [v.backText, v.h1Text, v.life.l, v.note.l, ...v.heads.map((h) => h[1])];
  chk(edges.every((x) => Math.abs(x - edges[1]) <= 3), "the way back, the name, the line, the note and the headings on one left edge", JSON.stringify(edges));
  chk(v.heads[0] && v.heads[0][0] === "Books" && v.covers.length === a.l.book.length && v.covers.every(([c, line]) => c && /^\d{3,4}/.test(line)), "the books first, as covers, each with its year", JSON.stringify(v.covers.slice(0, 3)));
  chk(v.heads.every(([t]) => !/\d/.test(t)) && !/In the other lists/.test(v.body) && !/ · /.test(v.body), "no number in a heading, no line of counts, and no \"In the other lists\"", JSON.stringify(v.heads));
  const kinds = { story: "Short stories", poem: "Poems", speech: "Speeches", quote: "Quotes", song: "Songs", rhyme: "Rhymes", twister: "Tongue twisters", parable: "Fables", selftalk: "Self-talk" };
  const want = ["Books", ...Object.entries(kinds).filter(([k]) => (a.l && a.l[k] && a.l[k].length) || (a.s && a.s[k])).map(([, t]) => t)];
  chk(JSON.stringify(v.heads.map((h) => h[0])) === JSON.stringify(want), "each other kind under a heading of its own", JSON.stringify(v.heads.map((h) => h[0])));
  /* Each count once: a number that counts a kind shows at most once on
     the page (the quotes' "All 120 quotes", a list's "Show all 24"). */
  const twice = Object.entries(a.c).filter(([, n]) => n > 1 && (v.body.match(new RegExp(`(^|[^\\d,])${n.toLocaleString("en-US")}(?![\\d,])`, "g")) || []).length > 1 && !(a.l.book || []).some((b) => String(b[2]) === String(n)));
  chk(twice.length === 0, "each count said once", JSON.stringify(twice));
  chk(await sideways(page) <= 0, "no sideways scroll");
  await ctx.close();
}
{
  /* The board's own author: three books, the note, no quotes list. */
  const slug = "mary-de-morgan";
  const a = await entry(slug);
  if (a) {
    const { ctx, page } = await open(`/authors/?a=${slug}`, 1440);
    await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
    const covers = await page.locator("#author-book-list .author-book__cover").count();
    chk(covers === (a.l.book || []).length && await page.isVisible("#author-note"), "Mary De Morgan: her books as covers, and the note", `${covers} covers`);
    await ctx.close();
  }
}
{
  /* An author with no books in the library: no Books section at all. */
  let slug = "";
  for (const n of [0, 1, 2, 3]) {
    const r = await (await fetch(`${B}/data/authors/${n}.json`)).json();
    slug = Object.keys(r).find((k) => !(r[k].l && r[k].l.book) && r[k].s && r[k].s.quote) || "";
    if (slug) break;
  }
  if (slug) {
    const { ctx, page } = await open(`/authors/?a=${slug}`, 1440);
    await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
    const heads = await page.evaluate(() => [...document.querySelectorAll("#author-works h2")].map((h) => h.textContent));
    chk(!heads.includes("Books") && heads.includes("Quotes"), `${slug}: an author with no books has no Books section`, JSON.stringify(heads));
    await ctx.close();
  }
}

console.log("\nE. an author on a phone");
for (const w of [390, 320]) {
  const { ctx, page } = await open("/authors/?a=charles-dickens", w);
  await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
  chk(await sideways(page) <= 0, `${w}: no sideways scroll`, String(await sideways(page)));
  const row = await page.evaluate(() => { const li = [...document.querySelectorAll("#author-book-list li")].filter((e) => e.getClientRects().length); const t = li.length ? li[0].getBoundingClientRect().top : 0; return li.filter((e) => Math.abs(e.getBoundingClientRect().top - t) < 2).length; });
  chk(row === 3, `${w}: the covers three to a row`, String(row));
  const s = await short(page, "#author-view");
  const s2 = await short(page, ".author-view__back");
  chk(s.length === 0 && s2.length === 0, `${w}: every link and button at least 44 px tall`, JSON.stringify([...s, ...s2].slice(0, 6)));
  await ctx.close();
}

console.log("\nG. a book's details, set in groups");
const DETAILS = [
  ["/library/a-christmas-carol/", "book", "Standard Ebooks"],
  ["/library/dracula/", "book", ""],
  ["/stories/" + (process.env.STORY || "the-1000000-bank-note"), "story", ""],
  ["/speeches/gettysburg-address/", "speech", ""],
  ["/plays/hamlet-act-3-scene-1/", "play", "Standard Ebooks"],
];
for (const [url, kind] of DETAILS) {
  for (const w of [1440, 390, 320]) {
    const { ctx, page } = await open(url, w);
    const miss = await page.$("#book-details-open");
    if (!miss) { chk(false, `${kind} ${url}: the page has its details button`); await ctx.close(); continue; }
    const head = await page.evaluate(() => ({ about: !!document.querySelector(".book-header__about"), more: !!document.querySelector(".book-header__more") }));
    chk(!head.about && !head.more, `${kind} ${w}: the header holds no description and no More`, JSON.stringify(head));
    await page.click("#book-details-open");
    await page.waitForSelector("#book-details[open]", { timeout: 5000 });
    await page.waitForTimeout(300);
    const v = await page.evaluate(() => {
      const d = document.getElementById("book-details");
      const q = (s) => d.querySelector(s);
      const bar = d.querySelector(".book-details__bar, #book-details-bar");
      const rows = [...d.querySelectorAll("#book-times tbody tr")].filter((r) => !r.hidden && r.getClientRects().length).map((r) => [r.querySelector("th").textContent.trim(), ...[...r.querySelectorAll("td")].map((t) => t.textContent.trim())]);
      const credit = q(".book-details__credit");
      const info = credit && credit.querySelector(".info-btn");
      const sheet = info && document.getElementById(info.getAttribute("data-opens"));
      const order = ["#book-progress", ".book-times", ".book-details__credit", ".book-details__actions"].map((s) => { const e = q(s); return e ? Math.round(e.getBoundingClientRect().top) : -1; });
      return {
        bar: bar && { role: bar.getAttribute("role"), name: bar.getAttribute("aria-label"), h: bar.getBoundingClientRect().height },
        typed: q("#book-progress").parentElement.textContent.replace(/\s+/g, " ").trim(),
        figures: [...d.querySelectorAll(".book-details__figure")].map((f) => f.textContent.replace(/\s+/g, " ").trim()),
        table: !!q("table#book-times") && !!q("#book-times caption") && [...d.querySelectorAll("#book-times thead th")].map((h) => h.getAttribute("scope") + ":" + h.textContent.trim()).join("|"),
        rowHeads: [...d.querySelectorAll("#book-times tbody th")].every((h) => h.getAttribute("scope") === "row"),
        rows,
        note: !!q("[data-time-note]"),
        credit: credit && credit.textContent.replace(/\s+/g, " ").trim(),
        creditHasRights: credit && /public domain|released on|dedicate/.test(credit.textContent),
        info: info && { name: info.getAttribute("aria-label"), h: info.getBoundingClientRect().height, w: info.getBoundingClientRect().width, sheet: !!sheet, sheetText: sheet ? sheet.querySelector(".info-sheet__text").textContent.trim() : "", sheetLink: sheet ? [...sheet.querySelectorAll(".info-sheet__text a")].map((a) => a.textContent) : [], lineLinks: credit ? credit.querySelectorAll("a:not(.info-btn)").length : 0 },
        order,
        text: d.innerText,
        side: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        dlgSide: d.scrollWidth - d.clientWidth,
      };
    });
    const tag = `${kind} ${w}`;
    chk(!v.bar && /^\d+% typed/.test(v.typed), `${tag}: the share typed in words, with no second bar (the header has the bar)`, JSON.stringify([v.bar, v.typed]));
    chk(v.figures.length >= (kind === "book" ? 2 : 1) && v.figures.every((f) => /^[\d,]+ [a-z]+$/.test(f)), `${tag}: the counts as small figures (${v.figures.join(", ")})`, JSON.stringify(v.figures));
    chk(/^col:Part of the [a-z]+\|col:Read\|col:Type$/.test(v.table) && v.rowHeads && v.rows.length >= 1 && v.rows[0][0] === kind[0].toUpperCase() + kind.slice(1) && v.rows.every((r) => r.length === 3 && /^(About|Under) /i.test(r[1]) && /^(About|Under) /i.test(r[2])), `${tag}: the times are a real table, Read and Type, with row headers (${v.rows.map((r) => r[0]).join(", ")})`, JSON.stringify(v));
    chk(v.note === false, `${tag}: no line under the table names the speed (the guide says it)`, String(v.note));
    chk(v.credit && /^Text from /.test(v.credit) && !v.creditHasRights, `${tag}: the source is one line, its rights not in it`, v.credit);
    chk(!!(v.info && v.info.sheet && /^About /.test(v.info.name) && v.info.h >= 44 && v.info.w >= 44 && v.info.sheetText.length > 20) || (kind === "book" && !v.info), `${tag}: the i box beside it has a name and carries the rights`, JSON.stringify(v.info));
    chk(!v.info || (v.info.lineLinks === 0 && v.info.sheetLink.includes("Open the edition")), `${tag}: the edition's link is in the i box, so the line holds one control`, JSON.stringify(v.info && [v.info.lineLinks, v.info.sheetLink]));
    chk(!/\u2026|\.\.\./.test(v.text), `${tag}: no ellipsis in the details`);
    chk(v.order.every((t, i) => t >= 0 && (i === 0 || t >= v.order[i - 1])), `${tag}: in order: progress, times, source, then Share and Reset`, JSON.stringify(v.order));
    chk(v.side <= 0 && v.dlgSide <= 0, `${tag}: nothing spills sideways`, `${v.side} ${v.dlgSide}`);
    if (kind === "play") chk(/\bFirst released on|first released on/i.test(v.info ? v.info.sheetText : ""), `${tag}: the i box gives the edition's release date`, v.info && v.info.sheetText);
    if (w === 1440 && v.info) {
      await page.click("#book-details .book-details__credit .info-btn");
      await page.waitForSelector("#book-source-about[open]", { timeout: 4000 }).catch(() => {});
      chk(await page.evaluate(() => document.getElementById("book-source-about").open), `${tag}: the i button opens its box`);
      await page.keyboard.press("Escape");
    }
    await ctx.close();
  }
}

console.log("\nE2. the way back names a book opened from its page");
{
  /* Once something is saved, a book's page keeps its name (tt:book-first),
     so the typing test's way back says it from the first paint: on the
     first visit too, not only the second. Nothing is kept before that. */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: PHONE_UA });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`way back: ${e.message}`));
  await page.goto(B + "/library/39-steps/", { waitUntil: "load" });
  const before = await page.evaluate(() => localStorage.getItem("tt:book-first"));
  chk(before === null, "a book's page keeps nothing before the first save", String(before).slice(0, 80));
  /* The first save, made the way the site makes it (profiles.js). */
  await page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.saveProfiles(m.getProfiles()); });
  await page.reload({ waitUntil: "load" });
  const kept = await page.evaluate(() => { try { return (JSON.parse(localStorage.getItem("tt:book-first") || "[]") || []).find((x) => x && x.s === "39-steps") || null; } catch { return null; } });
  chk(!!kept && !!kept.n && !!kept.t, "after a save, the book's page keeps its name for the way back", JSON.stringify(kept));
  /* The label the early script draws, read before any module runs. */
  await page.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const l = document.querySelector("#tt-back-link .tt-back-link__label"); window.__firstBack = l ? l.textContent : null; }, { once: true }); });
  await page.goto(B + "/practice/?book=39-steps&ch=0&page=0", { waitUntil: "load" });
  const first = await page.evaluate(() => window.__firstBack);
  chk(!!kept && first === "Back to " + kept.n, "the typing test's way back names the book at first paint", JSON.stringify(first));
  await ctx.close();
}

console.log("\nF. no errors");
chk(errors.length === 0, "no page threw an error", errors.slice(0, 3).join(" | "));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
