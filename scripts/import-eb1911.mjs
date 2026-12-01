#!/usr/bin/env node
/* The 1911 encyclopedia (release 264; plans/modes.md, item 7;
   notes/eb1911.md). The owner, November 29, 2026: "I don't care about
   fact checking it" and "I will of course want to give my users the
   ability to type full 1911 encyclopedia articles".

   The source is Wikisource's transcription of the Encyclopaedia
   Britannica, eleventh edition (1910 to 1911), which is in the public
   domain. Three steps, so the build and the gates never need the
   network:

     node scripts/import-eb1911.mjs --fetch
       Lists every article (the MediaWiki API, 500 titles a request,
       with whether Wikisource credits it to a contributor), then has
       Wikisource render the articles in scope, about seventy to a
       request, into .cache/eb1911/ (git ignores .cache). One request at
       a time, about two a second at most, and longer when Wikisource
       asks (scripts/lib/eb1911-fetch.mjs). Nothing cached is fetched
       again.

     node scripts/import-eb1911.mjs
       Turns the cached pages into the site's files under
       src/data/eb1911/ (lib/eb1911.js says what each holds), and writes
       notes/data/eb1911-report.json: the counts, and every article
       left out with its reason.

     node scripts/import-eb1911.mjs --check
       Writes nothing; fails when the files are not what the cache
       gives. scripts/check-encyclopedia.mjs runs it when the cache is
       there.

   The scope (notes/eb1911.md, "Scope"), a rule a computer can apply:
     1. the article is a signed article: Wikisource credits it to the
        contributor who wrote it, as the encyclopedia printed initials
        under its main articles (the category "Pages with contributor");
     2. every printed page it is on has been proofread on Wikisource
        (quality 3, proofread, or 4, validated);
     3. its text, as typed, is between MIN_CHARS and MAX_CHARS
        characters;
     4. it is mostly prose: what is left out for tables, figures and
        formulas is less than its text;
     5. it is not on the excluded list (scripts/lib/eb1911-excluded.json,
        notes/eb1911.md): an article whose purpose is to demean a group.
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

export const MIN_CHARS = 1500;
export const MAX_CHARS = 400000;
const LIST_FILE = path.join(CACHE, "list.json");
const EXCLUDED = "scripts/lib/eb1911-excluded.json";
const REPORT = "notes/data/eb1911-report.json";
/* How much Wikisource renders in one request: whole articles, and a
   batch that came back over the parser's limit is split in two. */
const BATCH = 70;

const args = process.argv.slice(2);

/* -- the list -------------------------------------------------------- */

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

/* -- rendering ------------------------------------------------------ */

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

export function inScope(list) {
  return list.filter((x) => x.signed);
}

async function fetchAll() {
  const list = await listArticles();
  const scope = inScope(list);
  console.log(`${list.length} articles listed, ${scope.length} signed`);
  for (let i = 0; i < scope.length; i += BATCH) {
    await renderBatch(scope.slice(i, i + BATCH).map((x) => x.title));
    if ((i / BATCH) % 10 === 0) console.log(`  rendered ${Math.min(i + BATCH, scope.length)} of ${scope.length}`);
  }
  console.log("done");
}

/* -- building ------------------------------------------------------- */

async function buildAll({ write }) {
  if (!fs.existsSync(LIST_FILE)) throw new Error(`${LIST_FILE} is missing: run with --fetch first`);
  const list = JSON.parse(fs.readFileSync(LIST_FILE, "utf8"));
  const scope = inScope(list);
  const excluded = JSON.parse(fs.readFileSync(EXCLUDED, "utf8"));
  const excludedTitles = new Map(excluded.articles.map((x) => [x.title, x.reason]));
  const kept = [], left = [];
  const ids = new Set();
  for (let i = 0; i < scope.length; i += BATCH) {
    let rendered;
    try { rendered = await renderBatchCachedOnly(scope.slice(i, i + BATCH).map((x) => x.title)); } catch (e) { throw new Error(`not in the cache: ${e.message}; run with --fetch`); }
    for (const r of rendered) {
      const a = articleFromHtml(r.title, r.html);
      const why = excludedTitles.has(r.title) ? "excluded"
        : !a ? "empty"
        : a.quality < 3 ? "not proofread"
        : a.chars < MIN_CHARS ? "short"
        : a.chars > MAX_CHARS ? "long"
        : a.leftChars > a.chars ? "mostly tables, figures or formulas"
        : !/^[a-z]/.test(articleId(r.title)) ? "title not under a letter"
        : null;
      if (why) { left.push({ title: r.title, why }); continue; }
      let id = articleId(r.title);
      for (let n = 2; ids.has(id); n++) id = `${articleId(r.title)}-${n}`;
      ids.add(id);
      kept.push({ id, ...a });
    }
  }
  const counts = {};
  for (const x of left) counts[x.why] = (counts[x.why] || 0) + 1;
  const report = {
    listed: list.length,
    signed: scope.length,
    kept: kept.length,
    chars: kept.reduce((n, a) => n + a.chars, 0),
    leftOut: counts,
    left: left.sort((a, b) => (a.title < b.title ? -1 : 1)),
  };
  if (!write) return { kept, report };
  const files = writeEb1911(kept, EB_DIR);
  report.files = files.files;
  report.bytes = files.bytes;
  fs.mkdirSync(path.dirname(REPORT), { recursive: true });
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 1) + "\n");
  console.log(`${kept.length} articles kept of ${scope.length} signed (${list.length} listed); ${files.files} files, ${(files.bytes / 1048576).toFixed(1)} MB`);
  console.log("left out:", counts);
  return { kept, report };
}

/* A batch from the cache alone: the build never reaches the network. */
async function renderBatchCachedOnly(titles) {
  process.env.EB1911_OFFLINE = "1";
  return renderBatch(titles);
}

if (args.includes("--fetch")) await fetchAll();
else if (args.includes("--check")) {
  const { kept } = await buildAll({ write: false });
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
  console.log(`eb1911: ${kept.length} articles, the files match the cache`);
} else await buildAll({ write: true });
