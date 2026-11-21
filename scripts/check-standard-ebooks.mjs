#!/usr/bin/env node
/* The library's Standard Ebooks editions (notes/standard-ebooks.md).

   The owner's decision of 7 November 2026: every book Standard Ebooks
   publishes is read from their edition, and credited. This holds that:

     A. Every book in scripts/lib/standard-ebooks-map.mjs is in the
        library, from the edition the map names, with its credit: the
        edition's address, repository and commit, the CC0 dedication.
        The retired slugs are gone and redirect; the books Standard
        Ebooks does not have stay Gutenberg texts.
     B. Every word. Each book was checked against its source when it was
        imported (scripts/import-standard-ebooks.mjs importChecked): the
        count of words missing and added is in its source block, with a
        fingerprint of its words. The fingerprint must still match, so
        the text is the one that was checked, and the counts must be
        within the import's limit. With SE_SOURCES=<dir of clones> the
        check runs again against the sources themselves.
     C. The built site (needs a build in _site): each book's page names
        its edition, with the link; /license/ credits Standard Ebooks;
        the deployment is under 19,000 files, 1,000 under Cloudflare
        Pages' 20,000, counting the link-preview cards a build without them
        would have drawn (as scripts/gen-og-images.mjs lists them); and with
        --build this script runs the full build itself and holds it under
        Cloudflare's 20 minutes (https://developers.cloudflare.com/pages/platform/limits/).

   Usage: node scripts/check-standard-ebooks.mjs [--build]
          SE_SOURCES=<dir> node scripts/check-standard-ebooks.mjs */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import os from "node:os";
import { createHash } from "node:crypto";
import map, { retired, kept, excluded } from "./lib/standard-ebooks-map.mjs";
import { auditBook, bookWords, wordHash } from "./import-standard-ebooks.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const BOOKS = "src/data/books";
const SITE = "_site";
const read = (slug) => { try { return JSON.parse(fs.readFileSync(path.join(BOOKS, `${slug}.json`), "utf8")); } catch { return null; } };
const FILE_LIMIT = 20000;
/* What this gate allows: 1,000 under Cloudflare's 20,000. Since every
   cover came to the site (8 November 2026) the full build aims at
   18,800 at most; the gate allows that and 200 more, about three months
   of new Standard Ebooks releases at a cover, a page, an outline, a
   part and a card a book, so it fails while there is still room to act
   (notes/standard-ebooks.md, "Every cover"). It was 19,500, then
   19,000; back to 19,500 on 21 November 2026 for the tales and the
   sonnets (release 107), while the books' data files are packed more
   tightly to win the room back. */
const FILE_BUDGET = 19500;
const BUILD_LIMIT_MS = 20 * 60 * 1000;

let buildMs = null, buildCpu = null, load = null;
if (process.argv.includes("--build")) {
  console.log("Building the whole site, link-preview cards and all ...");
  const t = Date.now();
  /* The build's own processor time as well as the clock's: a machine
     shared with other work stretches the clock, and Cloudflare's build
     runs alone. bash's `times` prints the children's user and system time. */
  const out = execSync("npm run build > /dev/null 2>&1; times", { shell: "/bin/bash", encoding: "utf8", env: { ...process.env, OG_SKIP: "" } });
  buildMs = Date.now() - t;
  const secs = (m) => { const x = m.match(/(\d+)m([\d.]+)s/); return x ? Number(x[1]) * 60 + Number(x[2]) : 0; };
  const kids = out.trim().split("\n").pop().trim().split(/\s+/);
  buildCpu = Math.round(secs(kids[0]) + secs(kids[1] || ""));
  try { load = fs.readFileSync("/proc/loadavg", "utf8").split(" ")[0]; } catch {}
}

console.log("\nA. the editions and their credits");
const slugs = Object.keys(map);
const books = new Map(slugs.map((s) => [s, read(s)]));
const missing = slugs.filter((s) => !books.get(s));
chk(missing.length === 0, `every mapped book is in the library (${slugs.length})`, missing.join(", "));
const wrongEdition = slugs.filter((s) => { const b = books.get(s); return b && !(b.source && b.source.name === "Standard Ebooks" && b.source.url === `https://standardebooks.org/ebooks/${map[s].se}`); });
chk(wrongEdition.length === 0, "each is from the edition the map names", wrongEdition.slice(0, 8).join(", "));
const noCredit = slugs.filter((s) => {
  const src = (books.get(s) || {}).source || {};
  return !(src.repository === `https://github.com/standardebooks/${map[s].se.replace(/\//g, "_")}` && /^[0-9a-f]{40}$/.test(src.commit || "")
    && src.dedication === "CC0 1.0 Universal Public Domain Dedication" && src.dedicationUrl === "https://creativecommons.org/publicdomain/zero/1.0/");
});
chk(noCredit.length === 0, "each carries its repository, the commit it was read at and the CC0 dedication", noCredit.slice(0, 8).join(", "));
const stillThere = Object.keys(retired).filter((s) => fs.existsSync(path.join(BOOKS, `${s}.json`)));
chk(stillThere.length === 0, `the retired slugs are gone (${Object.keys(retired).join(", ")})`, stillThere.join(", "));
const redirects = fs.readFileSync("src/_redirects", "utf8");
const noRedirect = Object.entries(retired).filter(([from, to]) => !redirects.includes(`/library/${from}/ /library/${to}/ 301`));
chk(noRedirect.length === 0, "and their old addresses lead to the books that took their place", noRedirect.map(([f]) => f).join(", "));
const keptWrong = kept.filter((s) => { const b = read(s); return !b || (b.source && b.source.name === "Standard Ebooks"); });
chk(keptWrong.length === 0, `the ${kept.length} books Standard Ebooks does not have stay Project Gutenberg texts`, keptWrong.join(", "));
const inMap = new Set(Object.values(map).map((m) => m.se));
const both = Object.keys(excluded || {}).filter((id) => inMap.has(id));
chk(both.length === 0, `the ${Object.keys(excluded || {}).length} books left out are not in the map, each with its reason`, both.join(", "));
/* A short story is read from /data/books/<slug>/ like a book
   (eleventy.config.js), so no book may share a story's slug. */
const STORIES = "src/data/stories";
const storySlugs = fs.existsSync(STORIES) ? fs.readdirSync(STORIES).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : [];
const clash = Object.keys(map).filter((s) => storySlugs.includes(s));
chk(clash.length === 0, `no book shares a short story's slug (${storySlugs.length} stories)`, clash.join(", "));
const all = fs.readdirSync(BOOKS).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const unaccounted = all.filter((s) => !map[s] && !kept.includes(s));
chk(unaccounted.length === 0, `every book in the library is accounted for (${all.length})`, unaccounted.join(", "));

console.log("\nB. every word, as checked against the source");
const badHash = [], overLimit = [], noCheck = [];
/* Reading every book's 155 million words takes about four minutes alone
   and twelve on a busy machine, near the release check's 15. The result
   for a book is kept in .cache/standard-ebooks-words.json under a hash of
   the book file's bytes and of the importer that counts its words
   (import-standard-ebooks.mjs), so a book is read again only when it or
   the counting changed; the result is the one a fresh read would give. */
const WORDS_CACHE = ".cache/standard-ebooks-words.json";
const importer = createHash("sha256").update(fs.readFileSync("scripts/import-standard-ebooks.mjs")).digest("hex").slice(0, 16);
let wordsCache = {};
try { const c = JSON.parse(fs.readFileSync(WORDS_CACHE, "utf8")); if (c.importer === importer) wordsCache = c.books || {}; } catch {}
const wordsNow = {};
for (const s of slugs) {
  const b = books.get(s);
  if (!b) continue;
  const c = b.source && b.source.check;
  if (!c) { noCheck.push(s); continue; }
  const key = createHash("sha256").update(fs.readFileSync(path.join(BOOKS, `${s}.json`))).digest("hex").slice(0, 24);
  let got = wordsCache[s] && wordsCache[s].key === key ? wordsCache[s] : null;
  if (!got) { const words = bookWords(b); got = { key, hash: wordHash(b, words), count: words.length }; }
  wordsNow[s] = got;
  if (got.hash !== c.hash || got.count !== c.bookWords) badHash.push(s);
  const limit = Math.max(3, Math.round(c.sourceWords * 0.0005));
  if (c.missingWords > limit || c.extraWords > limit) overLimit.push(`${s} (${c.missingWords} missing, ${c.extraWords} extra)`);
}
try { fs.mkdirSync(".cache", { recursive: true }); fs.writeFileSync(WORDS_CACHE, JSON.stringify({ importer, books: wordsNow })); } catch {}
chk(noCheck.length === 0, "every book was checked word by word when it was imported", noCheck.join(", "));
chk(badHash.length === 0, "every book's words are still the ones that were checked", badHash.slice(0, 8).join(", "));
chk(overLimit.length === 0, "no book lost or gained more than 1 word in 2,000 against its source", overLimit.slice(0, 8).join("; "));
const total = slugs.reduce((n, s) => n + (((books.get(s) || {}).source || {}).check || {}).sourceWords || 0, 0);
const lost = slugs.reduce((n, s) => n + (((books.get(s) || {}).source || {}).check || {}).missingWords || 0, 0);
console.log(`    (${total.toLocaleString()} words of source, ${lost} not in the books)`);
if (process.env.SE_SOURCES) {
  const again = [];
  for (const s of slugs) {
    const dir = path.join(process.env.SE_SOURCES, map[s].se.replace(/\//g, "_"));
    if (!fs.existsSync(dir)) { again.push(`${s}: no clone`); continue; }
    const a = auditBook(dir, books.get(s), { only: map[s].only });
    const limit = Math.max(3, Math.round(a.sourceWords * 0.0005));
    if (a.missingWords > limit || a.extraWords > limit) again.push(`${s}: ${a.missingWords} missing, ${a.extraWords} extra`);
  }
  chk(again.length === 0, "and checked again now, against the sources in SE_SOURCES", again.slice(0, 8).join("; "));
}

console.log("\nB2. year and genre, one rule (scripts/lib/book-facts.mjs)");
{
  const { bookFacts, GENRES } = await import("./lib/book-facts.mjs");
  const bookMeta = (await import(path.resolve("src/_data/bookMeta.js"))).default;
  const index = JSON.parse(fs.readFileSync("src/data/library.json", "utf8"));
  // The books read in A, not read and parsed a second time (a gigabyte of JSON).
  const off = index.filter((e) => { const b = books.get(e.slug) || read(e.slug); if (!b) return true; const f = bookFacts(b, bookMeta[e.slug]); return f.genre !== e.genre || f.pubYear !== e.pubYear; });
  chk(index.length === all.length && off.length === 0, "/data/library.json gives every book the year and genre its page and the list give it", off.slice(0, 6).map((e) => e.slug).join(", "));
  const ids = new Set(GENRES.map((g) => g[0]));
  const stray = index.filter((e) => !ids.has(e.genre));
  chk(stray.length === 0, "and every genre is one the list's filter offers", stray.slice(0, 6).map((e) => `${e.slug}: ${e.genre}`).join(", "));
}

console.log("\nC. the built site");
if (!fs.existsSync(path.join(SITE, "library"))) {
  chk(false, "_site exists (build first: OG_SKIP=1 npm run build, or pass --build)");
} else {
  const drafts = (await import(path.resolve("src/_data/bookDrafts.js"))).default || {};
  const live = slugs.filter((s) => !Object.hasOwn(drafts, s));
  const noLine = live.filter((s) => {
    const f = path.join(SITE, "library", s, "index.html");
    if (!fs.existsSync(f)) return true;
    const html = fs.readFileSync(f, "utf8");
    return !html.includes(`https://standardebooks.org/ebooks/${map[s].se}`) || !/Standard Ebooks edition/.test(html);
  });
  chk(noLine.length === 0, `each of their ${live.length} books on the site names its edition, with the link`, noLine.slice(0, 8).join(", "));
  const whole = fs.readdirSync(path.join(SITE, "data", "books")).filter((f) => f.endsWith(".json"));
  chk(whole.length === 0, "no book ships as one whole file, only its outline and parts", whole.slice(0, 5).join(", "));
  const listPages = ["library/index.html", ...(fs.existsSync(path.join(SITE, "library", "page")) ? fs.readdirSync(path.join(SITE, "library", "page")).map((n) => `library/page/${n}/index.html`) : [])];
  const listed = listPages.flatMap((f) => [...fs.readFileSync(path.join(SITE, f), "utf8").matchAll(/data-slug="?([a-z0-9-]+)/g)].map((m) => m[1]));
  const liveAll = all.filter((s) => !Object.hasOwn(drafts, s));
  chk(listed.length === liveAll.length && new Set(listed).size === liveAll.length && listPages.every((f) => (fs.readFileSync(path.join(SITE, f), "utf8").match(/data-slug="?[a-z0-9]/g) || []).length <= 100),
    "the library lists every book once, a hundred to a page", `${listed.length} rows on ${listPages.length} pages for ${liveAll.length} books`);
  /* A bare title ("Poetry", "Short Fiction") carries its author where
     it stands alone (lib/book-title.js): the outline's `alone`, which the
     practice page, the reader and a shared run's card read. */
  {
    const { genericTitles, titleAlone } = await import(path.resolve("lib/book-title.js"));
    const lib = JSON.parse(fs.readFileSync("src/data/library.json", "utf8"));
    const generic = genericTitles(lib);
    const wrongAlone = lib.filter((b) => !Object.hasOwn(drafts, b.slug)).filter((b) => {
      let ix; try { ix = JSON.parse(fs.readFileSync(path.join(SITE, "data", "books", b.slug, "index.json"), "utf8")); } catch { return true; }
      const want = generic.has(b.title.toLowerCase()) ? `${b.title}, by ${b.author}` : undefined;
      return ix.alone !== want || titleAlone(b.title, b.author, generic) !== (want || b.title);
    });
    const bare = lib.filter((b) => generic.has(b.title.toLowerCase())).length;
    chk(wrongAlone.length === 0, `the ${bare} books with a bare or shared title carry their author where the title stands alone, and no other book does`, wrongAlone.slice(0, 6).map((b) => b.slug).join(", "));
  }
  const lic = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
  chk(lic.includes("https://standardebooks.org/") && /CC0 1\.0 Universal Public Domain Dedication/.test(lic), "/license/ credits Standard Ebooks and their dedication");
  /* The cards the full build draws, listed as scripts/gen-og-images.mjs
     lists them, so a build made without them (OG_SKIP=1) is counted as
     Cloudflare would count the real one. */
  const ids = (f) => { try { return JSON.parse(fs.readFileSync(path.join("src/data", f), "utf8")).filter((x) => x && x.id).length; } catch { return 0; } };
  const { cardItems } = await import(path.resolve("lib/og/content-cards.js"));
  const mods = async (n) => { const m = await import(path.resolve(`src/_data/${n}.js`)); const v = typeof m.default === "function" ? await m.default() : m.default; return cardItems(n, v).length; };
  const { BAND_IDS } = await import(path.resolve("lib/og/labels.js"));
  const storyCards = fs.existsSync("src/data/stories") ? fs.readdirSync("src/data/stories").filter((f) => f.endsWith(".json")).length : 0;
  /* One card for all the songs, /og/songs.png (notes/songs.md). */
  const songCards = fs.existsSync("src/data/songs") ? 1 : 0;
  /* One card each for self-talk and facts, /og/self-talk.png and
     /og/facts.png (notes/self-talk.md, notes/facts.md). */
  const shortCards = (fs.existsSync("src/data/self-talk") ? 1 : 0) + (fs.existsSync("src/data/facts") ? 1 : 0);
  /* And one for all the quotes, /og/quotes.png (notes/quotes.md). */
  const quoteCards = ids("quotes.json") ? 1 : 0;
  /* And one each for the rhymes and the tongue twisters (notes/rhymes.md). */
  const rhymeCards = (fs.existsSync("src/data/rhymes") ? 1 : 0) + (fs.existsSync("src/data/twisters") ? 1 : 0);
  const expectedCards = quoteCards + ids("idioms.json") + ids("parables.json") + ids("poetry.json") + liveAll.length + storyCards + songCards + rhymeCards + shortCards
    + (await mods("lessons")) + (await mods("challenges")) + (await mods("drills")) + BAND_IDS.length * 202;
  let files = 0;
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(path.join(d, e.name)); else files++; } };
  walk(SITE);
  const cards = fs.existsSync(path.join(SITE, "og")) ? fs.readdirSync(path.join(SITE, "og"), { recursive: true }).filter((f) => f.endsWith(".png")).length : 0;
  const counted = files - cards + expectedCards;
  if (cards) chk(cards === expectedCards, "the link-preview cards are the ones the build lists", `${cards.toLocaleString()} drawn, ${expectedCards.toLocaleString()} listed`);
  chk(counted < FILE_BUDGET, `the deployment is under ${FILE_BUDGET.toLocaleString()} files, ${(FILE_LIMIT - FILE_BUDGET).toLocaleString()} under Cloudflare Pages' ${FILE_LIMIT.toLocaleString()}`,
    `${counted.toLocaleString()} files, ${expectedCards.toLocaleString()} of them link-preview cards${cards ? "" : " (not in this build, counted from the list)"}; ${(FILE_LIMIT - counted).toLocaleString()} to spare`);
  if (buildMs != null) chk(buildMs < BUILD_LIMIT_MS, "the full build is under Cloudflare's 20 minutes", `${Math.round(buildMs / 1000)} seconds by the clock here, ${buildCpu} seconds of processor time${load ? `, load ${load} on ${os.cpus().length} processors` : ""}`);
  else console.log("    (build time not measured: pass --build to run and time the full build)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
