/* Ask the guide (plans/live-help.md, L1): writes _site/data/guide/index.json,
   the passages the account service searches for an answer, after
   Eleventy has built the site. Only in the build with accounts
   (GT_ACCOUNTS=1): the build without accounts has no guide, and writes
   no index (a stale one from an earlier build is removed).

   The pages come from ALLOWED_PAGES in src/assets/js/help/terms.js, an
   allow list; Settings' words come from settings-copy.js. See
   scripts/lib/guide-index.mjs for how a page is cut. */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALLOWED_PAGES } from "../src/assets/js/help/terms.js";
import { buildIndex, passagesOf, settingsPassages } from "./lib/guide-index.mjs";
import * as copy from "../src/assets/js/util/settings-copy.js";
import { KEYWORDS } from "../src/assets/js/util/settings-meta.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(ROOT, process.env.SITE_DIR || "_site");
const OUT = join(SITE, "data", "guide", "index.json");
const accounts = process.env.GT_ACCOUNTS === "1";

if (!accounts) {
  if (existsSync(OUT)) rmSync(OUT);
  console.log("[guide-index] the build without accounts has no guide; no index written");
} else {
  const passages = [];
  for (const url of ALLOWED_PAGES) {
    const file = join(SITE, url, "index.html");
    if (!existsSync(file)) { console.warn(`[guide-index] ${url} is not in the build; skipped`); continue; }
    passages.push(...passagesOf(url, readFileSync(file, "utf8")));
  }
  passages.push(...settingsPassages(copy, true, KEYWORDS));
  const index = buildIndex(passages);
  mkdirSync(dirname(OUT), { recursive: true });
  const body = JSON.stringify(index);
  writeFileSync(OUT, body);
  console.log(`[guide-index] ${index.passages.length} passages, ${Object.keys(index.terms).length} terms, ${Math.round(body.length / 1024)} KB`);
}
