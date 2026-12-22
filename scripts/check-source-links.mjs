#!/usr/bin/env node
/* Names and sources as links (lib/authors.js; the owner's request of 9
   November 2026: a source that is on the site links to it, and an
   author's name links to everything of theirs).

     A. The index (node only): every author has a slug of their own and
        two texts or more; names are joined only by authorKey's rule or
        by SAME_PERSON, each of whose names is in the data; every source
        that leads somewhere leads to a page the site has, of a work by
        the same author or the one the quote's own record names; a source
        that matches nothing has no link; what /data/links.json says is
        what the build would write. The counts of sources matched, by
        kind, are printed.
     B. The build (after npm run build): /data/links.json and the
        authors' files are the index's; every link to /authors/ in the
        pages it reads names an author whose entry lists that page's work
        (or is their list); every link a source makes opens a page that
        was built; a poem whose source matches nothing has no link round
        it; a row of a list names its author and its work in plain words
        (the whole row is one link, plans/quiet.md, and the page it opens
        links them); /authors/ lists every author once; the library page,
        the site map and the search's list reach it.
     C. In a browser (with BASE_URL): an author's entry, its links and the
        quotes list it opens; its quotes shown whole, with no ellipsis the
        quote's own text lacks; a quote's author and work under the text on
        the practice page, with names a screen reader can say, reached by
        Tab; following one in the middle of a run pauses the run; a quote
        whose work is not here has no link; the reader's byline; the site
        search finds an author; the list of authors searches.

   Run: node scripts/check-source-links.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-source-links.mjs */

import fs from "node:fs";
import path from "node:path";
import { buildAuthorIndex, authorKey, normTitle, KINDS, SPLIT_NAMES, listSlug } from "../lib/authors.js";
import { splitAuthors } from "../src/assets/js/util/author-names.js";
import { sourceHref } from "../src/assets/js/util/work-links.js";
import { AUTHOR_SHARDS, authorShardOf } from "../src/assets/js/util/author-names.js";
/* Every href of an <a class="src-link"> in some HTML, attributes in any
   order, quoted or not (the build's minifier changes both). */
const srcLinks = (html) => [...String(html).matchAll(/<a\b[^>]*>/g)].map((m) => m[0]).filter((t) => /\bclass="?src-link\b/.test(t)).map((t) => (t.match(/\bhref="?([^"\s>]+)/) || [])[1]).filter(Boolean);

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");
const read = (f) => JSON.parse(fs.readFileSync(path.resolve(f), "utf8"));

console.log("\n## A. The index");
const X = buildAuthorIndex();
const L = X.links;
chk(X.authors.length > 100, "there are authors", `${X.authors.length}`);
const slugs = X.authors.map((a) => a.slug);
chk(new Set(slugs).size === slugs.length && slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)), "every author has a slug of their own, lower case, digits and hyphens");
chk(X.authors.every((a) => a.total >= 2), "every author has two texts or more");
const odd = X.authors.filter((a) => a.names.some((n) => authorKey(n) !== a.key)).map((a) => a.names.join(" / "));
chk(odd.length === 0, "every name an entry joins reads as that one person", some(odd));
const joined = X.authors.filter((a) => a.names.length > 1).map((a) => a.names.join(" = "));
console.log(`  (names joined: ${joined.join("; ") || "none"})`);
const bySlug = new Map(X.authors.map((a) => [a.slug, a]));
const badName = Object.entries(L.a).filter(([n, s]) => !bySlug.has(s) || !bySlug.get(s).names.includes(n)).map(([n]) => n);
chk(badName.length === 0, "every name the browser links is one of its author's names", some(badName));
const people = new Set(X.authors.map((a) => a.key));
const notPeople = ["Traditional", "Anonymous", "Unknown"].filter((n) => L.a[n]);
chk(notPeople.length === 0, "Traditional, Anonymous and Unknown are never linked", some(notPeople));
void people;

/* Every link a source makes, and where it goes. */
const pages = new Map(X.works.map((w) => [w.href, w]));
const targets = [...Object.values(L.w), ...Object.values(L.i)];
const nowhere = targets.filter((h) => !pages.has(h));
chk(nowhere.length === 0, "every source that leads somewhere leads to a book, story, speech or poem the site has", some(nowhere));
const quotes = read("src/data/quotes.json");
const qsrc = read("src/data/quote-sources.json");
const linkSlug = (q) => { const l = (qsrc[q.id] || {}).link; const m = typeof l === "string" ? l.match(/^\/read\/\?book=([a-z0-9-]+)/) : null; return m ? m[1] : null; };
const ownWork = (q) => (linkSlug(q) ? X.works.find((w) => w.kind !== "poem" && w.id === linkSlug(q)) : X.resolve(q.source, q.author, q.sourceKind)) || null;
const sameWorks = new Map();
for (const q of quotes) if (q.source && ownWork(q)) { const k = `${q.source}\n${q.author}`; sameWorks.set(k, (sameWorks.get(k) || new Set()).add(ownWork(q).href)); }
const sameWork = (q) => { const s = sameWorks.get(`${q.source}\n${q.author}`); return s && s.size === 1 ? pages.get([...s][0]) : null; };
const wrongAuthor = [], unmatchedLinked = [], byIdOnly = [];
let qShown = 0, qLinked = 0;
for (const q of quotes) {
  if (!q.source) continue;
  qShown++;
  const href = sourceHref(L, q.source, q.author, `quote:${q.id}`);
  const m = typeof (qsrc[q.id] || {}).link === "string" ? qsrc[q.id].link.match(/^\/read\/\?book=([a-z0-9-]+)/) : null;
  /* Its own record's slug, else its title and author, else those of
     another quote with the same title and author that found its work. */
  const want = m ? X.works.find((w) => w.kind !== "poem" && w.id === m[1]) : X.resolve(q.source, q.author, q.sourceKind) || sameWork(q);
  if (!want && href) unmatchedLinked.push(q.id);
  if (want && href !== want.href) wrongAuthor.push(`${q.id} -> ${href || "nothing"}`);
  if (href) {
    qLinked++;
    const w = pages.get(href);
    const keys = new Set([authorKey(q.author), ...splitAuthors(q.author).map(authorKey)]);
    if (!m && ![...keys].some((k) => w.keys.has(k))) byIdOnly.push(q.id);
  }
}
chk(unmatchedLinked.length === 0, "a quote whose work is not here, or is more than one work here, has no link", some(unmatchedLinked));
chk(wrongAuthor.length === 0, "every other quote's work links to the one work matched: by the slug its record reads it at, or by title and author", some(wrongAuthor));
chk(byIdOnly.length === 0, "a work matched by title is by the quote's author", some(byIdOnly));
/* Title matches are exact: the normalized titles agree. */
const loose = quotes.filter((q) => q.source && !((qsrc[q.id] || {}).link) && !sameWork(q) && sourceHref(L, q.source, q.author, `quote:${q.id}`)).filter((q) => normTitle(pages.get(sourceHref(L, q.source, q.author, `quote:${q.id}`)).title) !== normTitle(q.source)).map((q) => q.id);
chk(loose.length === 0, "a match by title is the same title, letter for letter once case, accents and punctuation are set aside", some(loose));
console.log("  (sources matched, by kind:)");
for (const [k, s] of Object.entries(X.stats)) console.log(`    ${k.padEnd(9)} ${String(s.linked).padStart(5)} of ${String(s.shown).padStart(5)} shown with a source`);
chk(qShown === X.stats.quote.shown && qLinked === X.stats.quote.linked, "the quotes' count is the index's own", `${qLinked} of ${qShown}`);

/* Every author's entry lists each of their works with a page. */
const missingWork = [];
for (const w of X.works) for (const p of splitAuthors(w.author)) {
  const a = X.authorOf(p);
  if (!a) continue;
  const listed = (a.listed[w.kind] || []).map((x) => x[1]);
  if (!listed.includes(w.href)) missingWork.push(`${a.slug}: ${w.href}`);
}
chk(missingWork.length === 0, "every author's entry lists each book, story, speech and poem of theirs", some(missingWork));
const kinds = new Set(KINDS.map(([k]) => k));
chk(X.authors.every((a) => Object.keys(a.counts).every((k) => kinds.has(k)) && Object.values(a.counts).reduce((n, c) => n + c, 0) === a.total), "every author's counts add up to their total");

/* Two writers named Samuel Butler: the poet of Hudibras (born 1612) and
   the novelist of Erewhon (born 1835) are two entries, each with the
   right works, and the old shared address is a choice between them. */
const BUTLER = { poet: "Samuel Butler (1612)", novelist: "Samuel Butler (1835)" };
const poet = X.authors.find((a) => a.names.includes(BUTLER.poet));
const novelist = X.authors.find((a) => a.names.includes(BUTLER.novelist));
chk(!!poet && !!novelist && poet.slug !== novelist.slug, "the two Samuel Butlers are two entries with two slugs", `${poet && poet.slug}, ${novelist && novelist.slug}`);
chk(!X.authors.some((a) => a.names.includes("Samuel Butler")) && !X.works.some((w) => w.author === "Samuel Butler") && !quotes.some((q) => q.author === "Samuel Butler"), "no text is credited to a bare Samuel Butler");
const butlerWorks = X.works.filter((w) => /^Samuel Butler \(\d{4}\)$/.test(w.author));
chk(butlerWorks.length >= 4 && butlerWorks.every((w) => w.author === (w.id === "hudibras" ? BUTLER.poet : BUTLER.novelist)), "Hudibras is the poet's and every other Butler book the novelist's", butlerWorks.map((w) => `${w.id}: ${w.author}`).join("; "));
if (poet && novelist) {
  const hrefs = (a) => (a.listed.book || []).map((x) => x[1]).sort().join(",");
  chk(hrefs(poet) === "/library/hudibras/", "the poet's entry lists Hudibras and nothing else", hrefs(poet));
  chk(hrefs(novelist) === butlerWorks.filter((w) => w.id !== "hudibras").map((w) => w.href).sort().join(",") && !hrefs(novelist).includes("hudibras"), "the novelist's entry lists his books and not Hudibras", hrefs(novelist));
  const hq = quotes.filter((q) => q.source === "Hudibras" && /Butler/.test(q.author)), oq = quotes.filter((q) => q.source !== "Hudibras" && /^Samuel Butler \(/.test(q.author));
  chk(hq.length > 0 && hq.every((q) => q.author === BUTLER.poet) && oq.length > 0 && oq.every((q) => q.author === BUTLER.novelist), "each Butler quote is credited to the one who wrote it", `${hq.length} Hudibras, ${oq.length} other`);
  chk(poet.counts.quote === hq.length && novelist.counts.quote === oq.length, "each entry counts its own quotes", `${poet.counts.quote}, ${novelist.counts.quote}`);
  chk(!bySlug.has("samuel-butler") && SPLIT_NAMES["samuel-butler"].every((n) => X.authors.some((a) => a.names.includes(n))), "the old shared address is free for the choice, and every name it splits into has an entry");
}

console.log("\n## B. The build");
const SITE = path.resolve("_site");
const built = (u) => fs.existsSync(path.join(SITE, u.replace(/^\//, "").replace(/[?#].*$/, ""), "index.html"));
if (!fs.existsSync(path.join(SITE, "data", "links.json"))) {
  console.log("  (no _site/data/links.json: run npm run build first; skipped)");
} else {
  const site = read(path.join(SITE, "data", "links.json"));
  chk(JSON.stringify(site) === JSON.stringify(L), "/data/links.json is the index's");
  const index = read(path.join(SITE, "data", "authors.json"));
  chk(index.length === X.authors.length && index.every(([s, n]) => bySlug.has(s) && bySlug.get(s).name === n), "/data/authors.json has every author, by slug and name", `${index.length}`);
  const shardsOk = X.authors.every((a) => {
    const f = path.join(SITE, "data", "authors", `${authorShardOf(a.slug)}.json`);
    if (!fs.existsSync(f)) return false;
    const e = read(f)[a.slug];
    /* A book's row also carries its cover and its paragraphs, for the
       covers on the author's page (plans/apple-sitewide.md, phase 1). */
    const l = e && Object.fromEntries(Object.entries(e.l || {}).map(([k, rows]) => [k, rows.map((r) => r.slice(0, 3))]));
    return e && e.n === a.name && JSON.stringify(l) === JSON.stringify(a.listed) && (e.l.book || []).every((r) => r.length === 5 && typeof r[3] === "string" && Number.isInteger(r[4]));
  });
  chk(shardsOk && fs.readdirSync(path.join(SITE, "data", "authors")).length === AUTHOR_SHARDS, `the ${AUTHOR_SHARDS} files of entries hold every author's`);
  const deadWorks = X.authors.flatMap((a) => Object.values(a.listed).flat().map((x) => x[1])).filter((h) => !built(h));
  chk(deadWorks.length === 0, "every work an entry lists has its page in the build", some([...new Set(deadWorks)]));

  /* The links in the pages, each to a real place. */
  const dirs = ["library", "stories", "speeches", "poetry", "parables"];
  const files = [];
  for (const d of dirs) {
    const dir = path.join(SITE, d);
    if (!fs.existsSync(dir)) continue;
    for (const s of fs.readdirSync(dir)) if (s !== "page" && fs.existsSync(path.join(dir, s, "index.html"))) files.push([`/${d}/${s}/`, path.join(dir, s, "index.html")]);
  }
  /* A row of a list is one link, to the piece: its second line names
     the author and the work in plain words (the owner's decision of 13
     November 2026, plans/quiet.md, the standard, 2). The piece's own
     page, the reader's byline and the practice page link them. */
  const inRows = [];
  for (const d of ["quotes", "self-talk", "songs", "rhymes", "poetry", "stories", "speeches"]) {
    const f = path.join(SITE, d, "index.html");
    if (!fs.existsSync(f)) { inRows.push(`/${d}/: not built`); continue; }
    const n = srcLinks(fs.readFileSync(f, "utf8")).length;
    if (n) inRows.push(`/${d}/: ${n}`);
  }
  chk(inRows.length === 0, "a list's rows name the author and the work without a link inside the row's link", some(inRows));
  let nAuthor = 0, nWork = 0;
  const badA = [], badW = [], notListed = [];
  for (const [url, f] of files) {
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, "utf8");
    /* On a work's own page, one of the authors linked (its author; a
       translator may be linked too) has an entry that lists the work. */
    const own = pages.get(url);
    const ownAuthors = [];
    /* The minifier drops quotes and may put href before class. */
    for (const m of srcLinks(html)) {
      const href = m.replace(/&amp;/g, "&");
      const am = href.match(/^\/authors\/\?a=([a-z0-9-]+)$/);
      if (am) {
        nAuthor++;
        const a = bySlug.get(am[1]);
        if (!a) { badA.push(`${url}: ${href}`); continue; }
        if (own) ownAuthors.push(a.slug);
      } else {
        nWork++;
        if (!pages.has(href.replace(/#.*$/, "")) || !built(href)) badW.push(`${url}: ${href}`);
      }
    }
    /* The work's own author, when they have an entry, is linked here and
       lists the work; a translator may be linked as well, and an author
       with one text here has no entry to link. */
    const mine = own && L.a[own.author];
    if (mine && !(ownAuthors.includes(mine) && ((bySlug.get(mine) || {}).listed?.[own.kind] || []).some((x) => x[1] === url))) notListed.push(`${url}: ${mine}`);
  }
  chk(nAuthor > 1000 && badA.length === 0, "every author link in the pages names an author with an entry", `${nAuthor} links${badA.length ? "; " + some(badA) : ""}`);
  chk(notListed.length === 0, "on a work's own page, its author's entry lists that work", some(notListed));
  /* Few since 13 November 2026: a list's rows no longer link a work, so
     these are the bylines of the poems and parables whose book is here. */
  chk(nWork > 0 && badW.length === 0,"every work link in the pages opens a page that was built", `${nWork} links${badW.length ? "; " + some(badW) : ""}`);
  const poems = read("src/data/poetry.json");
  const plainPoem = poems.find((p) => p.source && !sourceHref(L, p.source, p.author, `poem:${p.id}`));
  const linkedPoem = poems.find((p) => p.source && sourceHref(L, p.source, p.author, `poem:${p.id}`));
  if (plainPoem) {
    const html = fs.readFileSync(path.join(SITE, "poetry", plainPoem.id, "index.html"), "utf8");
    const by = (html.match(/<p class="?corpus-page__byline"?>([\s\S]*?)(?:<\/p>|<p\b|<\/header>)/) || [, ""])[1];
    chk(by && !srcLinks(by).some((h) => /^\/(library|stories|speeches|poetry)\//.test(h)), "a poem whose book is not here names it without a link", plainPoem.id);
  }
  if (linkedPoem) {
    const html = fs.readFileSync(path.join(SITE, "poetry", linkedPoem.id, "index.html"), "utf8");
    chk(srcLinks(html).includes(sourceHref(L, linkedPoem.source, linkedPoem.author, `poem:${linkedPoem.id}`)), "a poem whose book is here links it", linkedPoem.id);
  }
  const ah = fs.readFileSync(path.join(SITE, "authors", "index.html"), "utf8");
  const rows = [...ah.matchAll(/<li\b[^>]*>/g)].map((m) => m[0]).filter((t) => /\bauthor-row\b/.test(t)).map((t) => (t.match(/\bdata-id="?([a-z0-9-]+)/) || [])[1]).filter(Boolean);
  chk(rows.length === X.authors.length && new Set(rows).size === rows.length, "/authors/ lists every author once", `${rows.length}`);
  /* The old address of the shared name: a choice of the two. */
  if (poet && novelist) {
    const sf = path.join(SITE, "data", "authors", `${authorShardOf("samuel-butler")}.json`);
    const ch = fs.existsSync(sf) ? read(sf)["samuel-butler"] : null;
    chk(!!ch && ch.n === "Samuel Butler" && Array.isArray(ch.x) && ch.x.map((r) => r[1]).join() === `${poet.slug},${novelist.slug}`, "/data/authors holds a choice at the old Samuel Butler address, the poet then the novelist", JSON.stringify(ch && ch.x && ch.x.map((r) => r[1])));
    chk(!!ch && ch.x.map((r) => r[2]).join("|") === "1612 to 1680. English.|1835 to 1902. English.", "each choice has its own life in one line", JSON.stringify(ch && ch.x && ch.x.map((r) => r[2])));
    chk(L.a[BUTLER.poet] === poet.slug && L.a[BUTLER.novelist] === novelist.slug && !("Samuel Butler" in L.a), "/data/links.json sends each name to its own entry");
  }
  const lib = fs.readFileSync(path.join(SITE, "library", "index.html"), "utf8");
  const map = fs.readFileSync(path.join(SITE, "sitemap", "index.html"), "utf8");
  chk(/href="?\/authors\/"?/.test(lib) && /href="?\/authors\/"?/.test(map), "the library page and the site map link /authors/");
}

const B = process.env.BASE_URL;
if (B) {
  console.log("\n## C. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  /* An author's entry. The one with the most books and quotes both. */
  const twain = X.authors.filter((a) => a.counts.book && a.counts.quote).sort((a, b) => b.total - a.total)[0];
  await page.goto(`${B}/authors/?a=${twain.slug}`, { waitUntil: "load" });
  await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
  const entry = await page.evaluate(() => ({
    h1: document.getElementById("authors-title").textContent,
    list: getComputedStyle(document.getElementById("author-index")).display,
    books: [...document.querySelectorAll("#author-book-list a")].map((a) => a.getAttribute("href")),
    lists: [...document.querySelectorAll(".author-works__list--lists a")].map((a) => [a.getAttribute("href"), a.textContent]),
  }));
  chk(entry.h1 === twain.name && entry.list === "none", "an author's address shows their entry, headed by their name, in place of the list", JSON.stringify([entry.h1, entry.list]));
  chk(entry.books.length === twain.counts.book && entry.books.every((h) => pages.has(h)), "it lists each of their books, linked to its page", `${entry.books.length} of ${twain.counts.book}`);
  const ql = entry.lists.find(([h]) => h.startsWith("/quotes/?by="));
  chk(!!ql, "it links their quotes in the quotes list", JSON.stringify(entry.lists));
  if (ql) {
    await page.goto(`${B}${ql[0]}`, { waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait") && document.querySelector("#quotes-count"), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const count = await page.evaluate(() => Number((document.getElementById("quotes-count").textContent.match(/[\d,]+/) || ["0"])[0].replace(/,/g, "")));
    chk(count === Number(ql[1].match(/\d+/)[0]), "the quotes list it opens holds that many, all theirs", `${count}, "${ql[1]}"`);
  }
  /* Its quotes, whole (CLAUDE.md, "Text is never cut off"): each quote an
     author's page shows is the quote's own text, with no ellipsis that
     the text does not have. On the entry above, and on the three whose
     shown quotes are the longest. */
  const quoteText = new Map(quotes.map((x) => [String(x.id), String(x.text)]));
  const flat = (t) => t.replace(/[ \t]*\n+[ \t]*/g, " / ");
  const longest = X.authors.filter((a) => a.quoteSample && a.quoteSample.length && a.slug !== twain.slug)
    .map((a) => [a.slug, Math.max(...a.quoteSample.map(([, t]) => String(t).length))]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s]) => s);
  const cut = [];
  let shown = 0;
  for (const slug of [twain.slug, ...longest]) {
    await page.goto(`${B}/authors/?a=${slug}`, { waitUntil: "load" });
    await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
    const rows = await page.evaluate(() => [...document.querySelectorAll(".author-works__list--quotes a")].map((a) => [new URL(a.href).searchParams.get("qid"), a.textContent]));
    for (const [qid, text] of rows) {
      shown++;
      const src = quoteText.get(String(qid));
      if (src == null) { cut.push(`${slug}: quote ${qid} is not in the quotes`); continue; }
      if (/(…|\.\.\.)\s*$/.test(text) && !/(…|\.\.\.)\s*$/.test(src)) cut.push(`${slug}: quote ${qid} ends in an ellipsis its text does not have: "${text.slice(-40)}"`);
      else if (text !== flat(src)) cut.push(`${slug}: quote ${qid} is not shown whole: "${text.slice(0, 40)}"`);
    }
  }
  chk(shown > 4 && !cut.length, `an author's page shows each of its quotes whole, with no ellipsis its text lacks (${shown} quotes on ${1 + longest.length} pages)`, cut.slice(0, 4).join(" | "));
  await page.goto(`${B}/authors/?a=no-such-author`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const none = await page.evaluate(() => [document.getElementById("author-missing").textContent, getComputedStyle(document.getElementById("author-index")).display]);
  chk(/no author at this address/.test(none[0]) && none[1] !== "none", "an address that names no author says so, with the list", JSON.stringify(none));
  await page.goto(`${B}/authors/`, { waitUntil: "load" });
  await page.fill("#authors-search", twain.name.split(" ").pop());
  await page.waitForTimeout(800);
  const found = await page.evaluate(() => [...document.querySelectorAll(".author-row:not([hidden])")].map((r) => r.dataset.id));
  chk(found.includes(twain.slug), "the list of authors finds one by name", JSON.stringify(found.slice(0, 4)));

  /* A quote whose book is here, on the practice page. */
  const q = quotes.find((x) => x.source && X.quoteWork.get(x.id) && X.quoteWork.get(x.id).kind === "book" && L.a[x.author] && x.text.length < 120 && /^[A-Za-z ,.;']+$/.test(x.text));
  await page.goto(`${B}/practice/?mode=quote&quote=id&qid=${q.id}`, { waitUntil: "load" });
  await page.waitForSelector("#tt-caption a.src-link", { timeout: 15000 }).catch(() => {});
  const cap = await page.evaluate(() => [...document.querySelectorAll("#tt-caption a.src-link")].map((a) => ({ href: a.getAttribute("href"), label: a.getAttribute("aria-label"), text: a.textContent })));
  const aHref = `/authors/?a=${L.a[q.author]}`;
  const wHref = sourceHref(L, q.source, q.author, `quote:${q.id}`);
  chk(cap.some((c) => c.href === aHref && c.label.startsWith(q.author)) && cap.some((c) => c.href === wHref && c.label.startsWith(c.text)), "under a quote, its author and its book are links, each named for a screen reader by the words it shows", JSON.stringify(cap));
  /* Reached by Tab from the text. */
  const tabbed = [];
  for (let i = 0; i < 40 && tabbed.length < 2; i++) {
    await page.keyboard.press("Tab");
    const h = await page.evaluate(() => (document.activeElement && document.activeElement.closest("#tt-caption") ? document.activeElement.getAttribute("href") : null));
    if (h && !tabbed.includes(h)) tabbed.push(h);
  }
  chk(tabbed.includes(aHref) && tabbed.includes(wHref), "Tab reaches both", JSON.stringify(tabbed));
  /* In the middle of a run, following one pauses it. The page is held
     back from leaving, to read the run after. */
  await page.goto(`${B}/practice/?mode=quote&quote=id&qid=${q.id}`, { waitUntil: "load" });
  await page.waitForSelector("#tt-caption a.src-link", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  await page.keyboard.type(q.text.slice(0, 6), { delay: 40 });
  await page.waitForTimeout(600);
  const paused = await page.evaluate((h) => {
    document.addEventListener("click", (e) => e.preventDefault(), { once: true });
    const before = !!(window.__tt && window.__tt.running && !window.__tt._pauseAt);
    document.querySelector(`#tt-caption a.src-link[href="${h}"]`).click();
    return { before, after: !!(window.__tt && window.__tt._userPaused && window.__tt._pauseAt) };
  }, wHref);
  chk(paused.before && paused.after, "following one in the middle of a run pauses the run first", JSON.stringify(paused));

  /* A quote whose work is not here: plain. */
  const plainQ = quotes.find((x) => x.source && !sourceHref(L, x.source, x.author, `quote:${x.id}`) && !L.a[x.author]);
  if (plainQ) {
    await page.goto(`${B}/practice/?mode=quote&quote=id&qid=${plainQ.id}`, { waitUntil: "load" });
    await page.waitForSelector("#tt-caption .tt-attribution__source", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const n = await page.evaluate(() => [document.querySelectorAll("#tt-caption a").length, (document.querySelector("#tt-caption") || {}).textContent || ""]);
    chk(n[0] === 0 && n[1].includes(plainQ.source.slice(0, 10)), "a quote whose work is not here, by someone with one text, names both without a link", JSON.stringify(n));
  }

  /* The reader's byline. */
  await page.goto(`${B}/read/?quote=${q.id}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__byline a.src-link", { timeout: 15000 }).catch(() => {});
  const rb = await page.evaluate(() => [...document.querySelectorAll(".reader__byline a.src-link")].map((a) => a.getAttribute("href")));
  chk(rb.includes(aHref) && rb.includes(wHref), "the reader's byline links the quote's author and book", JSON.stringify(rb));

  /* The site search. */
  await page.goto(`${B}/search/?q=${encodeURIComponent(twain.name)}`, { waitUntil: "load" });
  await page.waitForFunction((h) => !!document.querySelector(`a[href="${h}"]`), `/authors/?a=${twain.slug}`, { timeout: 15000 }).catch(() => {});
  const hit = await page.evaluate((h) => !!document.querySelector(`a[href="${h}"]`), `/authors/?a=${twain.slug}`);
  chk(hit, "the site search finds an author by name", twain.name);
  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  /* The tooltip is made from the link (tooltips.js, srcLinkTip), not
     carried in the HTML, which keeps a list of 200 rows light. */
  await page.goto(B + "/library/dracula/", { waitUntil: "networkidle" });
  const raw = await page.evaluate(() => document.querySelector(".book-header__byline a.src-link").hasAttribute("data-tip"));
  await page.hover(".book-header__byline a.src-link");
  await page.waitForSelector("[data-tippy-root]", { timeout: 5000 }).catch(() => {});
  const tip = await page.evaluate(() => (document.querySelector("[data-tippy-root]") || {}).textContent || document.querySelector(".book-header__byline a.src-link").getAttribute("title") || "");
  chk(!raw && /^Everything by Bram Stoker here$/.test(tip.trim()), "an author link's tooltip is made on the page, not carried in the HTML", tip);

  /* Two writers named Samuel Butler. */
  if (poet && novelist) {
    await page.goto(`${B}/authors/?a=samuel-butler`, { waitUntil: "load" });
    await page.waitForSelector("#author-works .author-works", { timeout: 15000 }).catch(() => {});
    const ch = await page.evaluate(() => ({
      h1: document.getElementById("authors-title").textContent,
      note: document.getElementById("author-note").textContent,
      links: [...document.querySelectorAll("#author-works a")].map((a) => [a.getAttribute("href"), a.textContent]),
      year: [...document.querySelectorAll("#author-works .author-works__year")].map((s) => s.textContent),
      index: getComputedStyle(document.getElementById("author-index")).display,
    }));
    chk(ch.h1 === "Samuel Butler" && /Two writers share this name/.test(ch.note) && ch.index === "none", "the old Samuel Butler address says two writers share the name", JSON.stringify([ch.h1, ch.note]));
    chk(JSON.stringify(ch.links) === JSON.stringify([[`/authors/?a=${poet.slug}`, BUTLER.poet], [`/authors/?a=${novelist.slug}`, BUTLER.novelist]]) && ch.year.join("|") === "1612 to 1680. English.|1835 to 1902. English.", "it offers each of them, by name and life", JSON.stringify(ch.links));
    for (const [who, a, book, other] of [["poet", poet, "Hudibras", "Erewhon"], ["novelist", novelist, "Erewhon", "Hudibras"]]) {
      await page.goto(`${B}/authors/?a=${a.slug}`, { waitUntil: "load" });
      await page.waitForSelector("#author-book-list a", { timeout: 15000 }).catch(() => {});
      const e = await page.evaluate(() => ({ h1: document.getElementById("authors-title").textContent, life: document.getElementById("author-life").textContent, books: [...document.querySelectorAll("#author-book-list a")].map((x) => x.textContent), quotes: [...document.querySelectorAll(".author-works__list--lists a")].map((x) => x.getAttribute("href")) }));
      chk(e.h1 === a.name && e.books.some((b) => b.includes(book)) && !e.books.some((b) => b.includes(other)) && e.life === (who === "poet" ? "1612 to 1680. English." : "1835 to 1902. English."), `the ${who}'s page has his own life and books`, JSON.stringify(e));
      chk(e.quotes.some((h) => h === `/quotes/?by=${listSlug(a.name)}`), `the ${who}'s quotes link to a list made by his own name`, JSON.stringify(e.quotes));
    }
    for (const [slug, a] of [["hudibras", poet], ["erewhon", novelist]]) {
      await page.goto(`${B}/library/${slug}/`, { waitUntil: "networkidle" });
      const by = await page.evaluate(() => [...document.querySelectorAll(".book-header__byline a.src-link")].map((x) => x.getAttribute("href")));
      chk(by.includes(`/authors/?a=${a.slug}`), `${slug}'s byline links to ${a.name}`, JSON.stringify(by));
    }
  }
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
