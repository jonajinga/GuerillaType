/* Short stories data: src/data/stories/<slug>.json -> the paginated
   /stories/<slug>/ pages. A PILOT, off by default (notes/short-stories.md).

   Each story is stored in the book format (one chapter, its paragraphs
   as the edition prints them), so the book reader on its page and the
   book mode of the practice page type it a page at a time and keep the
   reader's place, with no new typing code. Each file also carries
   `source` (the edition) and `sourceRef` (where in it to check the
   text); scripts/import-short-stories.mjs writes them.

   Nothing is built unless the build is run with GT_STORIES=1: this
   returns no stories, eleventy.config.js copies no story files, and
   the live site is as it was. The owner decides whether the kind
   launches.

   A DEFAULT EXPORT ONLY (see quotes.js): a named export beside it would
   make `stories` the module namespace and paginate over nothing. */

import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("src/data/stories");
const STORIES_ON = process.env.GT_STORIES === "1";

function loadAll() {
  if (!STORIES_ON || !fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
      catch { return null; }
    })
    .filter((s) => s && s.slug && Array.isArray(s.chapters))
    .sort((a, b) => (a.author || "").localeCompare(b.author || "")
                 || (a.title || "").localeCompare(b.title || ""));
}

export default loadAll().map((s) => ({ ...s, permalink: `/stories/${s.slug}/` }));
