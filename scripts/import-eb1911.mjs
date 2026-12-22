#!/usr/bin/env node
/* The 1911 encyclopedia (release 264, and release 274: the whole of it;
   plans/modes.md, item 7; notes/eb1911.md). The owner, November 29,
   2026: "I don't care about fact checking it" and "I will of course
   want to give my users the ability to type full 1911 encyclopedia
   articles"; December 1, 2026: "I want all encyclopedia articles on the
   site except the insulting ones you flagged."

   The source is Wikisource's transcription of the Encyclopaedia
   Britannica, eleventh edition (1910 to 1911), which is in the public
   domain. Two ways to have it, so the build and the gates never need
   the network:

     node scripts/import-eb1911.mjs --dump=<enwikisource-...-multistream.xml.bz2>
       Reads a download of English Wikisource (its multistream file, and
       the index beside it, or --index=<file>): only the streams holding
       the encyclopedia's articles, the scanned pages of its volumes and
       its own templates (scripts/lib/eb1911-dump.mjs), into
       .cache/eb1911/dump/ (git ignores .cache), and renders each article
       from them (scripts/lib/eb1911-wiki.mjs). Then builds, as below.
       Release 274 was built so, from the download of November 1, 2026.

     node scripts/import-eb1911.mjs --fetch
       The way release 264 was built: lists every article through the
       MediaWiki API and has Wikisource render them, about seventy to a
       request, into .cache/eb1911/ (scripts/lib/eb1911-fetch.mjs). One
       request at a time; nothing cached is fetched again.

     node scripts/import-eb1911.mjs
       Turns the cache into the site's files under src/data/eb1911/
       (lib/eb1911.js says what each holds), and writes
       notes/data/eb1911-report.json: the counts, and every article left
       out with its reason. It reads the download's cache when there is
       one, and Wikisource's rendering otherwise.

     node scripts/import-eb1911.mjs --check
       Writes nothing; fails when the files are not what the cache
       gives. scripts/check-encyclopedia.mjs runs it when the cache the
       report names is there.

   The scope (notes/eb1911.md, "Scope"), a rule a computer can apply:
   every article of the encyclopedia on Wikisource, signed or not, with
   text of its own, except
     1. an article on the excluded list (scripts/lib/eb1911-excluded.json):
        one whose purpose is to demean a group of people;
     2. a cross-reference: an entry that only points to another article
        ("HYDROMECHANICS, see Hydraulics"), a pointer and not an article
        (isCrossReference);
     3. an article Wikisource has not transcribed: a printed page of it
        that Wikisource does not have (or has as blank) leaves it out,
        whole, rather than set it with a gap;
     4. a page with no text a keyboard types once tables, figures and
        formulas are left out.
   An article whose printed pages are not all proofread on Wikisource is
   kept, and marked (its proofreading level, `q`, in its file), and so is
   one set on Wikisource's own page and not from the scans.
   The words of an article kept are never changed (scripts/lib/
   eb1911-text.mjs says what is left out of the page and why). No word
   filter: this is a public-domain text (CLAUDE.md).

   The downloads are data: this script reads them and runs nothing from
   them. */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

if (process.argv.includes("--fetch") && !process.env.NODE_USE_ENV_PROXY && (process.env.HTTPS_PROXY || process.env.https_proxy)) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } });
  process.exit(r.status == null ? 1 : r.status);
}

const { api, apiAll, CACHE, PREFIX } = await import("./lib/eb1911-fetch.mjs");
const { articleFromHtml, splitBatch } = await import("./lib/eb1911-text.mjs");
const { writeEb1911, EB_DIR, articleId } = await import("../lib/eb1911.js");

const LIST_FILE = path.join(CACHE, "list.json");
const DUMP_CACHE = path.join(CACHE, "dump");
const EXCLUDED = "scripts/lib/eb1911-excluded.json";
const REPORT = "notes/data/eb1911-report.json";
/* How much Wikisource renders in one request: whole articles, and a
   batch that came back over the parser's limit is split in two. */
const BATCH = 70;

const args = process.argv.slice(2);
const opt = (name) => { const a = args.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };

/* -- what is not an article ------------------------------------------ */

/* The work's own pages under its title on Wikisource: its volumes and
   their lists of articles, its title page, preface and contents, the
   list of contributors and the index volume. Not articles, so not
   counted among them. */
const FRONT = /^(Vol(ume)?\b|Title page$|Preface$|Prefatory Note\b|Classified (Table|List)\b|List of contributors$|Contributors$|Copyright notice$|Index(Page)?$|Index to the Encyclop|Editorial Introduction$|Introduction$|Abbreviations\b)/i;
export function isWorkPage(title, wikitext) {
  return FRONT.test(title) || /IndexPage/.test(wikitext || "") || !/\{\{\s*EB1911\s*[\n|}]/.test(wikitext || "");
}

/* A cross-reference: an entry whose whole text is its headword and a
   pointer to another article ("HYDROMECHANICS, see Hydraulics.", "BEY,
   or Beg, see Turkey."). Its headword is in capitals; anything that
   says what the word means is text of its own, and the entry is kept. */
export function isCrossReference(a) {
  if (!a || a.chars > 300) return false;
  const text = a.chapters.map((c) => c.paragraphs.join(" ")).join(" ").trim();
  const m = /^([^a-z]+?)(?:,\s*or\s+[^,;.]{1,40})?[,.;:—]*\s*\(?\s*(?:[Ss]ee|SEE)\s+(?:also\s+)?([^]*)$/.exec(text);
  if (!m) return false;
  /* What follows "see" is only titles: no second sentence. */
  return !/[.;:!?]\s+[A-Z][a-z]+\s+[a-z]/.test(m[2]) && m[2].length <= 200;
}

/* -- the list (the fetch) -------------------------------------------- */

async function listArticles() {
  if (fs.existsSync(LIST_FILE)) return JSON.parse(fs.readFileSync(LIST_FILE, "utf8"));
  const out = [];
  await apiAll("list", {
    action: "query", generator: "allpages", gapnamespace: "0", gapprefix: PREFIX, gapfilterredir: "nonredirects", gaplimit: "500",
    prop: "categories", clcategories: "Category:Pages with contributor", cllimit: "max",
  }, (j) => {
    for (const p of (j.query && j.query.pages) || []) {
      const t = p.title.slice(PREFIX.length);
      /* The work's own pages (its volumes, its index, its contributors) are
         not articles. */
      if (!t || t.includes("/")) continue;
      out.push({ title: t, pageid: p.pageid, signed: !!(p.categories && p.categories.length) });
    }
  });
  out.sort((a, b) => (a.title < b.title ? -1 : a.title > b.title ? 1 : 0));
  /* A title listed twice (the list continued in the middle of a batch)
     is kept once. */
  const seen = new Set();
  const list = out.filter((x) => (seen.has(x.title) ? false : (seen.add(x.title), true)));
  fs.writeFileSync(LIST_FILE, JSON.stringify(list));
  return list;
}

/* -- rendering (the fetch) ------------------------------------------- */

const wrapText = (titles) => titles.map((t, i) => `<div class="gt-art" data-n="${i}">\n{{:${PREFIX}${t}}}\n</div>`).join("\n");

/* The rendered HTML of each title, from the cache or Wikisource. A
   batch the parser could not finish (its include limit) is rendered in
   halves. */
async function renderBatch(titles) {
  const j = await api("parse", { action: "parse", text: wrapText(titles), contentmodel: "wikitext", title: "API", prop: "text|limitreportdata", disableeditsection: "1" }, { post: true });
  const html = j.parse.text;
  const limit = (j.parse.limitreportdata || []).find((x) => x.name === "limitreport-postexpandincludesize");
  const over = /post-expand include size too large|Template include size is too large/i.test(html) || (limit && limit[0] >= limit[1]);
  const parts = splitBatch(html, titles.length);
  /* An article the parser did not reach is left as a bare link, with no
     printed pages in it: its batch is rendered again in halves, down to
     one article, which then stands as Wikisource gives it. */
  if ((over || parts.some((p) => p == null || !p.includes("prp-pages-output"))) && titles.length > 1) {
    const h = Math.ceil(titles.length / 2);
    return [...(await renderBatch(titles.slice(0, h))), ...(await renderBatch(titles.slice(h)))];
  }
  return parts.map((p, i) => ({ title: titles[i], html: p || "" }));
}

/* Every article of the list (release 274; release 264 took the signed
   ones alone). */
export function inScope(list) {
  return list.filter((x) => !FRONT.test(x.title));
}

async function fetchAll() {
  const list = await listArticles();
  const scope = inScope(list);
  console.log(`${list.length} articles listed, ${scope.length} in scope`);
  for (let i = 0; i < scope.length; i += BATCH) {
    await renderBatch(scope.slice(i, i + BATCH).map((x) => x.title));
    if ((i / BATCH) % 10 === 0) console.log(`  rendered ${Math.min(i + BATCH, scope.length)} of ${scope.length}`);
  }
  console.log("done");
}

/* -- the source: the download, or Wikisource's rendering -------------- */

/* The download's cache, when it has been read: the newest. */
function dumpCacheDir() {
  if (!fs.existsSync(DUMP_CACHE)) return null;
  const dirs = fs.readdirSync(DUMP_CACHE).map((d) => path.join(DUMP_CACHE, d))
    .filter((d) => ["articles.json", "pages.json", "templates.json"].every((f) => fs.existsSync(path.join(d, f))))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return dirs[0] || null;
}

/* The download's file name, as its cache records it. */
function dumpName() {
  const f = path.join(dumpCacheDir(), "meta.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).file : path.basename(dumpCacheDir());
}

/* Each article as { title, html, header, scans, blank, quality, ownPage,
   ownPageNumber, wikitext } (the download) or { title, html } (the
   fetch), in title order. */
async function* sourceArticles(kind) {
  if (kind === "dump") {
    const dir = dumpCacheDir();
    const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    const articles = read("articles.json"), pages = read("pages.json");
    W.setContributorTemplates(W.contributorTemplates(read("templates.json")));
    const nums = new Map();
    const numbers = (idx) => { if (!nums.has(idx)) nums.set(idx, W.pageNumbers(pages[`Index:${idx}`])); return nums.get(idx); };
    const subtitles = Object.keys(articles).filter((t) => t.includes("/"));
    for (const title of Object.keys(articles).sort()) {
      if (title.includes("/")) continue;
      const wikitext = articles[title];
      if (isWorkPage(title, wikitext)) { yield { title, work: true }; continue; }
      const r = W.articleHtml(wikitext, (n) => pages[n], numbers, title);
      /* Its parts set on pages of their own follow it, each a section
         under its name. */
      for (const part of W.partsOf(title, wikitext, subtitles)) {
        const p = W.articleHtml(articles[part.title], (n) => pages[n], numbers, part.title.split("/").pop());
        if (!p.scans) continue;
        r.html += `<div class="prp-pages-output"><h2>${part.label.replace(/[<&]/g, (c) => (c === "<" ? "&lt;" : "&amp;"))}</h2>${p.body}</div>`;
        r.scans += p.scans;
        r.missing += p.missing;
        r.blank += p.blank;
        r.parts = (r.parts || 0) + 1;
      }
      yield { title, wikitext, ...r };
    }
    return;
  }
  if (!fs.existsSync(LIST_FILE)) throw new Error(`no cache: run with --dump=<file> or --fetch first`);
  const scope = inScope(JSON.parse(fs.readFileSync(LIST_FILE, "utf8")));
  for (let i = 0; i < scope.length; i += BATCH) {
    let rendered;
    try { rendered = await renderBatchCachedOnly(scope.slice(i, i + BATCH).map((x) => x.title)); } catch (e) { throw new Error(`not in the cache: ${e.message}; run with --fetch`); }
    for (const r of rendered) yield r;
  }
}

/* A batch from the cache alone: the build never reaches the network. */
async function renderBatchCachedOnly(titles) {
  process.env.EB1911_OFFLINE = "1";
  return renderBatch(titles);
}

/* -- building -------------------------------------------------------- */

async function buildAll({ write, kind }) {
  const excluded = JSON.parse(fs.readFileSync(EXCLUDED, "utf8"));
  const excludedTitles = new Map(excluded.articles.map((x) => [x.title, x.reason]));
  const kept = [], left = [];
  const ids = new Set();
  let listed = 0, workPages = 0, withParts = 0, parts = 0;
  const marked = { "not proofread": 0, "set on its own page": 0 };
  for await (const r of sourceArticles(kind)) {
    if (r.work) { workPages++; continue; }
    listed++;
    if (r.parts) { withParts++; parts += r.parts; }
    const a = articleFromHtml(r.title, r.html);
    /* Parts set on pages of their own can each bring in the page they
       share: a paragraph met again is the same paragraph, and goes. */
    if (a && r.parts) dropRepeats(a);
    const why = excludedTitles.has(r.title) ? "excluded"
      : !a && r.scans > 0 && r.blank + r.missing >= r.scans ? "not transcribed"
      : !a || !a.chars ? "no text on Wikisource"
      : isCrossReference(a) ? "cross-reference"
      : !/^[a-z]/.test(articleId(r.title)) ? "title not under a letter"
      : null;
    if (why) { left.push({ title: r.title, why }); continue; }
    let id = articleId(r.title);
    for (let n = 2; ids.has(id); n++) id = `${articleId(r.title)}-${n}`;
    ids.add(id);
    /* The volume and page an article set on its own page gives, and
       how far its pages are proofread: 3 proofread and 4 validated are
       not marked; 1 and 2 are, and 0 for an article set on its own page
       rather than from the scans. */
    const volume = a.volume || Number((r.header || {}).volume) || 0;
    const page = a.page || r.ownPageNumber || 0;
    const q = r.ownPage ? 0 : a.quality;
    if (q < 3) marked[r.ownPage ? "set on its own page" : "not proofread"]++;
    kept.push({ id, ...a, volume, page, quality: q });
  }
  const counts = {};
  for (const x of left) counts[x.why] = (counts[x.why] || 0) + 1;
  const report = {
    source: kind === "dump" ? `a download of English Wikisource (${dumpName()})` : "Wikisource's rendering, fetched",
    listed,
    workPages,
    withParts: { articles: withParts, parts },
    /* Wikisource sets the encyclopedia's cross-references ("BEY, see
       Turkey") as redirects to the article they point to: not read. */
    ...(kind === "dump" ? { redirects: Object.keys(JSON.parse(fs.readFileSync(path.join(dumpCacheDir(), "redirects.json"), "utf8"))).filter((t) => !t.includes("/")).length } : {}),
    kept: kept.length,
    chars: kept.reduce((n, a) => n + a.chars, 0),
    marked,
    leftOut: counts,
    left: left.sort((a, b) => (a.title < b.title ? -1 : 1)),
  };
  if (!write) return { kept, report };
  const files = writeEb1911(kept, EB_DIR);
  report.files = files.files;
  report.bytes = files.bytes;
  fs.mkdirSync(path.dirname(REPORT), { recursive: true });
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 1) + "\n");
  console.log(`${kept.length} articles kept of ${listed} (and ${workPages} pages of the work's own); ${files.files} files, ${(files.bytes / 1048576).toFixed(1)} MB`);
  console.log("left out:", counts, "marked:", marked);
  return { kept, report };
}

/* Removes from an article each paragraph of 80 characters or more that
   it already holds, and any section left empty. */
export function dropRepeats(a) {
  const seen = new Set();
  a.chapters = a.chapters.map((c) => ({ ...c, paragraphs: c.paragraphs.filter((p) => (p.length < 80 ? true : seen.has(p) ? false : (seen.add(p), true))) })).filter((c) => c.paragraphs.length);
  if (a.chapters.length === 1) a.chapters[0].title = "";
  else if (a.chapters.length) a.chapters[0].title = a.chapters[0].title || "Opening";
  a.chars = a.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.length, 0), 0);
  return a;
}

/* Which cache to build from: the download's when it is here, else the
   fetch's. */
const sourceKind = () => (dumpCacheDir() ? "dump" : "fetch");
let W = null;

if (args.includes("--fetch")) await fetchAll();
else {
  W = await import("./lib/eb1911-wiki.mjs");
  const dump = opt("dump");
  if (dump) {
    const { loadDump } = await import("./lib/eb1911-dump.mjs");
    const index = opt("index") || dump.replace(/\.xml\.bz2$/, "-index.txt.bz2");
    if (!fs.existsSync(dump) || !fs.existsSync(index)) { console.error(`the download (${dump}) and its index (${index}) must both be there`); process.exit(1); }
    await loadDump(dump, index, CACHE);
  }
  const kind = sourceKind();
  if (args.includes("--check")) {
    const { kept } = await buildAll({ write: false, kind });
    const tmp = fs.mkdtempSync(path.join(CACHE, "check-"));
    writeEb1911(kept, tmp);
    const diff = [];
    const walk = (d, rel = "") => {
      for (const f of fs.readdirSync(path.join(d, rel))) {
        const r = path.join(rel, f);
        if (fs.statSync(path.join(d, r)).isDirectory()) walk(d, r);
        else if (!fs.existsSync(path.join(EB_DIR, r)) || !fs.readFileSync(path.join(EB_DIR, r)).equals(fs.readFileSync(path.join(d, r)))) diff.push(r);
      }
    };
    walk(tmp);
    fs.rmSync(tmp, { recursive: true, force: true });
    if (diff.length) { console.error(`${diff.length} files differ from the cache, such as ${diff.slice(0, 5).join(", ")}`); process.exit(1); }
    console.log(`eb1911: ${kept.length} articles, the files match the cache (${kind === "dump" ? "the download" : "Wikisource's rendering"})`);
  } else await buildAll({ write: true, kind });
}
