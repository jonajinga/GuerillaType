#!/usr/bin/env node
/* Keep the library's Standard Ebooks editions in step with Standard Ebooks.

   The books and the editions they come from are listed in
   scripts/lib/standard-ebooks-map.mjs; the reading of one edition is
   scripts/import-standard-ebooks.mjs. notes/standard-ebooks.md has the
   research, and the terms this keeps to: the texts come from each book's
   public repository at github.com/standardebooks, fetched one at a time
   with a pause, only the files that hold the text (and the book's own
   small style sheet, which says how its numbered lists are numbered),
   never from their
   website's /ebooks/.../text or /downloads addresses (their robots.txt
   asks bots not to), and never from their patron-only feeds.

     node scripts/sync-standard-ebooks.mjs check
         Asks each repository for its latest commit (git ls-remote, one
         short request each, a second apart) and lists the books whose
         edition has changed since it was imported. Then reads the open
         new-releases feed and lists the books there that the library
         does not have. Changes nothing.

     node scripts/sync-standard-ebooks.mjs fetch --sources <dir> [--changed] [slug ...]
         Clones the books missing from <dir> (text only: a shallow,
         blobless, sparse clone), one at a time with a pause. With
         --changed, clones again each book whose repository has moved on
         since the book was imported. To pull updates: check, then fetch
         --changed, then import the books it names.
         <dir> is downloaded data: nothing in it is ever run.

     node scripts/sync-standard-ebooks.mjs import --sources <dir> [--fetch] [--clean] [slug ...]
         Imports each book from its clone in <dir>, checks every word
         against the source, and writes src/data/books/<slug>.json. A book
         whose words do not match is left as it was and reported. Then
         removes the retired slugs and rewrites src/data/library.json.
         --fetch clones a book that has no clone yet, text only, a pause
         after each; --clean deletes each clone once its book is written,
         so the catalog (about 2 GB of clones) is never on disk at once.

   A book that comes back with other chapters or paragraph counts loses
   the typed marks saved in it, by the rule in library-detail.njk (the
   owner's decision of 7 November 2026: keep that rule). */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import map, { retired } from "./lib/standard-ebooks-map.mjs";
import { importChecked, writeBook } from "./import-standard-ebooks.mjs";
import { freeSlug } from "./lib/text-slugs.mjs";
import { bookFacts } from "./lib/book-facts.mjs";
import bookMeta from "../src/_data/bookMeta.js";

const BOOKS = "src/data/books";
const INDEX = "src/data/library.json";
const UA = "GuerillaType-research/1.0";
const repoOf = (se) => se.replace(/\//g, "_");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readBook = (slug) => { try { return JSON.parse(fs.readFileSync(path.join(BOOKS, `${slug}.json`), "utf8")); } catch { return null; } };

const args = process.argv.slice(2);
const cmd = args.shift();
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const sources = opt("--sources");
const flag = (k) => (args.includes(k) ? (args.splice(args.indexOf(k), 1), true) : false);
const changedOnly = flag("--changed");
const fetchEach = flag("--fetch");
const cleanEach = flag("--clean");
const cloned = new Set();
const only = args.length ? args : Object.keys(map);
for (const s of only) if (!map[s]) { console.error(`${s} is not in scripts/lib/standard-ebooks-map.mjs`); process.exit(1); }

function git(argv, cwd) {
  return execFileSync("git", argv, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
}
function remoteHead(se) {
  const out = git(["ls-remote", `https://github.com/standardebooks/${repoOf(se)}`, "HEAD"]);
  return out.split(/\s/)[0] || null;
}
function localHead(dir) {
  try { return git(["rev-parse", "HEAD"], dir).trim(); } catch { return null; }
}
function clone(se, dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  git(["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", `https://github.com/standardebooks/${repoOf(se)}`, dir]);
  git(["sparse-checkout", "set", "--no-cone", "/src/epub/content.opf", "/src/epub/toc.xhtml", "/src/epub/text/*", "/src/epub/css/local.css"], dir);
  // Hooks off: nothing in a downloaded repository runs here.
  git(["-c", "core.hooksPath=/dev/null", "checkout", "-q"], dir);
}

/* The library's index of books, /data/library.json: what search and the
   list's filters read, in the list's order (author, then title, as
   src/_data/books.js sorts), with each book's year and genre by the one
   rule in scripts/lib/book-facts.mjs. Drafts are in it; the build leaves
   them out (eleventy.config.js). */
export function writeLibraryIndex() {
  const files = fs.readdirSync(BOOKS).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  /* Why a work later than the cutoff year may be here (`basis`) is
     written by hand into the index, from records no edition holds, so it
     is carried over (docs/data.md, scripts/check-later-books.mjs). */
  const basis = new Map((fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, "utf8")) : []).filter((b) => b.basis).map((b) => [b.slug, b.basis]));
  const index = files.map((s) => {
    const b = readBook(s);
    const f = bookFacts(b, bookMeta[s]);
    return { slug: s, title: b.title, author: b.author, year: b.year, pubYear: f.pubYear, genre: f.genre, chapterCount: b.chapters.length, paragraphCount: b.chapters.reduce((n, c) => n + c.paragraphs.length, 0), charCount: b.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0), ...(basis.has(s) ? { basis: basis.get(s) } : {}) };
  }).sort((a, b) => (a.author || "").localeCompare(b.author || "") || (a.title || "").localeCompare(b.title || ""));
  fs.writeFileSync(INDEX, JSON.stringify(index, null, 2));
  return index.length;
}

if (cmd === "check") {
  const changed = [];
  const seen = new Map();
  for (const slug of only) {
    const se = map[slug].se;
    const book = readBook(slug);
    let head = seen.get(se);
    if (!head) {
      try { head = remoteHead(se); } catch (e) { console.log(`${slug}: could not reach its repository (${String(e.message).split("\n")[0]})`); continue; }
      seen.set(se, head);
      await sleep(1000);
    }
    const have = book && book.source && book.source.commit;
    if (head !== have) { changed.push(slug); console.log(`${slug}: ${have ? `changed (${have.slice(0, 7)} -> ${head.slice(0, 7)})` : "not imported yet"}`); }
  }
  console.log(`${changed.length} of ${only.length} books have a newer edition.`);
  /* New books, from the list of their public repositories on GitHub, the
     newest first. (Until December 23, 2026 this read the feed on their
     website; the site fetches nothing from there.) */
  try {
    const ids0 = [];
    for (let page = 1; page <= 3; page++) {
      const res = await fetch(`https://api.github.com/orgs/standardebooks/repos?per_page=100&sort=created&direction=desc&page=${page}`, { headers: { "User-Agent": UA, Accept: "application/vnd.github+json" } });
      if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
      ids0.push(...(await res.json()).map((r) => r.name).filter((n) => n.includes("_")));
      await sleep(1000);
    }
    const have = new Set(Object.values(map).map((m) => m.se));
    const ids = ids0.map((n) => n.replace(/_/g, "/"));
    const fresh = ids.filter((id) => !have.has(id));
    console.log(`The newest repositories: ${ids.length} books, ${fresh.length} not in the library${fresh.length ? ":\n  " + fresh.join("\n  ") : "."}`);
  } catch (e) {
    console.log(`New releases feed: could not read it (${e.message}).`);
  }
} else if (cmd === "fetch") {
  if (!sources) { console.error("fetch needs --sources <dir>"); process.exit(1); }
  fs.mkdirSync(sources, { recursive: true });
  const done = new Set();
  for (const slug of only) {
    const se = map[slug].se;
    if (done.has(se)) continue;
    done.add(se);
    const dir = path.join(sources, repoOf(se));
    const have = localHead(dir);
    if (have && !changedOnly) continue;
    if (changedOnly) {
      /* Only the books whose edition moved on since they were imported. */
      const book = readBook(slug);
      let head = null;
      try { head = remoteHead(se); } catch { continue; }
      await sleep(1000);
      if (book && book.source && head === book.source.commit && have === head) continue;
    }
    try { clone(se, dir); console.log(`${slug}: fetched ${se}`); } catch (e) { console.log(`${slug}: could not fetch ${se} (${String(e.message).split("\n")[0]})`); }
    await sleep(2000);
  }
} else if (cmd === "import") {
  if (!sources) { console.error("import needs --sources <dir>"); process.exit(1); }
  let wrote = 0;
  const refused = [];
  for (const slug of only) {
    const m = map[slug];
    const dir = path.join(sources, repoOf(m.se));
    /* With --fetch, a book with no clone is cloned now (text only, a pause
       after), and with --clean every clone is deleted once its book is
       written, so the whole catalog never sits on disk at once. */
    if (fetchEach && !fs.existsSync(path.join(dir, "src/epub/content.opf")) && !cloned.has(m.se)) {
      try { clone(m.se, dir); cloned.add(m.se); } catch (e) { refused.push(`${slug}: could not fetch ${m.se} (${String(e.message).split("\n")[0]})`); continue; }
      await sleep(2000);
    }
    if (!fs.existsSync(path.join(dir, "src/epub/content.opf"))) { refused.push(`${slug}: no clone of ${m.se} in ${sources}`); continue; }
    let r;
    try { freeSlug(slug, "books"); r = importChecked(dir, { slug, only: m.only, title: m.title }); } catch (e) { refused.push(`${slug}: ${e.message}`); continue; }
    finally {
      // A clone another slug still needs (a collection we also took a work from) waits for it.
      if (cleanEach && !only.slice(only.indexOf(slug) + 1).some((x) => map[x].se === m.se)) fs.rmSync(dir, { recursive: true, force: true });
    }
    const { book, audit, ok } = r;
    if (!ok) { refused.push(`${slug}: ${audit.missingWords} words missing and ${audit.extraWords} extra of ${audit.sourceWords} (${[...audit.missing, ...audit.extra].slice(0, 3).map((x) => x.slice(0, 60)).join(" | ")})`); continue; }
    writeBook(book, BOOKS);
    wrote++;
    console.log(`${slug}: ${book.chapterCount} chapters, ${book.paragraphCount} paragraphs, ${audit.bookWords} words${audit.missingWords || audit.extraWords ? ` (${audit.missingWords} missing, ${audit.extraWords} extra)` : ""}`);
  }
  if (!args.length) for (const s of Object.keys(retired)) fs.rmSync(path.join(BOOKS, `${s}.json`), { force: true });
  const n = writeLibraryIndex();
  console.log(`\n${wrote} books written; the library has ${n}.`);
  if (refused.length) { console.log(`${refused.length} left as they were:\n  ${refused.join("\n  ")}`); process.exitCode = 2; }
} else if (cmd === "index") {
  console.log(`${writeLibraryIndex()} books in ${INDEX}.`);
} else {
  console.error("Usage: node scripts/sync-standard-ebooks.mjs check | index | fetch --sources <dir> [slug ...] | import --sources <dir> [slug ...]");
  process.exit(1);
}
