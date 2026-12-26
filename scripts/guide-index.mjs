/* Ask the guide (plans/live-help.md, L1): writes _site/data/guide/index.json,
   the passages the account service searches for an answer, after
   Eleventy has built the site. Only in the build with accounts
   (GT_ACCOUNTS=1): the build without accounts has no guide, and writes
   no index (a stale one from an earlier build is removed).

   The pages are the guide's articles, from the list the build writes
   (_site/data/guide/articles.json, made from src/_data/guideWiki.js), and
   ALLOWED_PAGES in src/assets/js/help/terms.js, an allow list; Settings'
   words come from settings-copy.js. An article's `asks` (the map in
   scripts/lib/guide/map/) and the search plan's table of other words
   (src/_data/searchSynonyms.js) are added as terms (addKeys). The guide's front page, its topics,
   its A to Z and /guide/all/ are not read: the first three are lists,
   and the last holds every article's words a second time. See
   scripts/lib/guide-index.mjs for how a page is cut. */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALLOWED_PAGES } from "../src/assets/js/help/terms.js";
import { addKeys, buildIndex, passagesOf, settingsPassages, splitIndex } from "./lib/guide-index.mjs";
import synonyms from "../src/_data/searchSynonyms.js";
import * as copy from "../src/assets/js/util/settings-copy.js";
import { KEYWORDS } from "../src/assets/js/util/settings-meta.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(ROOT, process.env.SITE_DIR || "_site");
const OUT = join(SITE, "data", "guide", "index.json");
const accounts = process.env.GT_ACCOUNTS === "1";

if (!accounts) {
  if (existsSync(OUT)) rmSync(OUT);
  if (existsSync(dirname(OUT))) for (const f of readdirSync(dirname(OUT))) if (/^(text|terms)-\d+\.json$/.test(f)) rmSync(join(dirname(OUT), f));
  console.log("[guide-index] the build without accounts has no guide; no index written");
} else {
  const passages = [];
  const asks = {};
  /* A list of people's names stands on its own page alone (docs/rules.md),
     and answers no question about the site. */
  const NAMES_ONLY = new Set(["/guide/off-the-earth/#the-people-it-names-and-where"]);
  /* An article's address is /guide/<slug>/ and nothing else: a list the
     build wrote wrongly cannot let another page in. */
  const LISTS = ["topics", "a-z", "all"];
  const listFile = join(SITE, "data", "guide", "articles.json");
  const articles = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : [];
  if (!articles.length) throw new Error("[guide-index] _site/data/guide/articles.json is missing or empty: the guide's articles cannot be indexed");
  for (const a of articles) {
    const m = /^\/guide\/([\w-]+)\/$/.exec(a.url);
    if (!m || LISTS.includes(m[1])) throw new Error(`[guide-index] ${a.url} is not an article's address`);
    const file = join(SITE, a.url, "index.html");
    if (!existsSync(file)) throw new Error(`[guide-index] the article ${a.url} is not in the build`);
    passages.push(...passagesOf(a.url, readFileSync(file, "utf8"), { article: true }).filter((p) => !NAMES_ONLY.has(p.url)));
    /* What people type for it (the map's `asks`): terms of every passage. */
    if (a.asks && a.asks.length) asks[a.url] = a.asks;
  }
  for (const url of ALLOWED_PAGES) {
    const file = join(SITE, url, "index.html");
    if (!existsSync(file)) { console.warn(`[guide-index] ${url} is not in the build; skipped`); continue; }
    passages.push(...passagesOf(url, readFileSync(file, "utf8")));
  }
  passages.push(...settingsPassages(copy, true, KEYWORDS));
  addKeys(passages, { asks, synonyms });
  const whole = buildIndex(passages);
  const { index, parts, termParts } = splitIndex(whole);
  mkdirSync(dirname(OUT), { recursive: true });
  for (const f of readdirSync(dirname(OUT))) if (/^(text|terms)-\d+\.json$/.test(f)) rmSync(join(dirname(OUT), f));
  const body = JSON.stringify(index);
  writeFileSync(OUT, body);
  let texts = 0;
  parts.forEach((part, n) => { const b = JSON.stringify(part); texts += b.length; writeFileSync(join(dirname(OUT), `text-${n}.json`), b); });
  let terms = 0;
  termParts.forEach((part, n) => { const b = JSON.stringify(part); terms += b.length; writeFileSync(join(dirname(OUT), `terms-${n}.json`), b); });
  console.log(`[guide-index] ${whole.passages.length} passages, ${Object.keys(whole.terms).length} terms, ${Math.round(body.length / 1024)} KB, ${termParts.length} files of terms, ${Math.round(terms / 1024)} KB in all, and ${parts.length} files of texts, ${Math.round(texts / 1024)} KB in all`);
}
