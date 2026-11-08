#!/usr/bin/env node
/* The list Random article draws from on /wikipedia/: English Wikipedia's
 * vital articles, level 4, the ten thousand or so topics its editors keep
 * as the most important (https://en.wikipedia.org/wiki/Wikipedia:Vital_articles).
 * Run by hand, as the word lists are, and committed:
 *
 *   node scripts/build-wikipedia-vital.mjs
 *
 * writes src/data/wikipedia/vital-en.json, [[pageId, "Title"], ...] sorted
 * by title, which the page fetches only when Random article is pressed.
 * No word filter (the owner's answers of 7 November 2026: none for
 * Wikipedia at all).
 *
 * How: for each of the level's eleven pages, the articles it links to
 * (Action API, generator=links, namespace 0, redirects followed), less the
 * few links every such page has that are not part of the list. Gentle, as
 * scripts/wikipedia-dev.mjs is: one request at a time, eight seconds
 * apart, a 429's Retry-After waited out, maxlag=5.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

if (!process.env.NODE_USE_ENV_PROXY && (process.env.HTTPS_PROXY || process.env.https_proxy)) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } });
  process.exit(r.status == null ? 1 : r.status);
}
const { USER_AGENT } = await import("../lib/wikipedia/api.js");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "data", "wikipedia", "vital-en.json");

const PAGES = [
  "People", "History", "Geography", "Arts", "Philosophy and religion", "Everyday life",
  "Society and social sciences", "Biological and health sciences", "Physical sciences", "Technology", "Mathematics",
].map((p) => `Wikipedia:Vital articles/Level/4/${p}`);
/* Links on every list page that are not topics of the list. */
const NOT_TOPICS = new Set(["Main Page"]);

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
async function get(params) {
  const u = new URL("https://en.wikipedia.org/w/api.php");
  for (const [k, v] of Object.entries({ action: "query", format: "json", formatversion: "2", maxlag: "5", ...params })) u.searchParams.set(k, v);
  for (;;) {
    const wait = last + 8000 - Date.now();
    if (wait > 0) await pause(wait);
    last = Date.now();
    const res = await fetch(u, { headers: { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT } });
    if (res.status === 429 || res.status === 503) {
      const after = Math.min(300, parseInt(res.headers.get("Retry-After") || "60", 10) || 60);
      console.log(`  ${res.status}: waiting ${after} s, as Wikipedia asked`);
      await pause(after * 1000);
      continue;
    }
    const body = await res.json();
    if (body.error && body.error.code === "maxlag") { await pause(10000); continue; }
    if (body.error) throw new Error(JSON.stringify(body.error));
    return body;
  }
}

const found = new Map();
for (const title of PAGES) {
  let cont = {};
  let n = 0;
  for (;;) {
    const body = await get({ titles: title, generator: "links", gplnamespace: "0", gpllimit: "max", redirects: "1", prop: "info", ...cont });
    for (const p of (body.query && body.query.pages) || []) {
      if (p.missing || p.ns !== 0 || !Number.isInteger(p.pageid) || NOT_TOPICS.has(p.title)) continue;
      if (!found.has(p.pageid)) { found.set(p.pageid, p.title); n++; }
    }
    if (!body.continue) break;
    cont = body.continue;
  }
  console.log(`${title}: ${n} articles`);
}
const list = [...found.entries()].sort((a, b) => a[1].localeCompare(b[1], "en"));
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, "[\n" + list.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
console.log(`${list.length} vital articles in ${OUT}`);
