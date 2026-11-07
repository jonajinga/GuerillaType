/* Short stories: src/data/stories/<slug>.json -> the paginated
   /stories/<slug>/ pages and the list at /stories/ (notes/short-stories.md;
   the owner's decision of 7 November 2026).

   Each story is stored in the book format (one chapter, or one per
   numbered section, its paragraphs as its edition prints them), so the
   book reader on its page and the practice page's book mode type it a
   page at a time and keep the reader's place, with no typing code of
   its own. Each file also carries `source` and `sourceUrl` (the edition
   it is typed from), `sourceRef` (where in that edition), `firstPublished`
   and, for some, a content `note`. scripts/import-short-stories.mjs
   writes them from scripts/lib/short-stories.json, and
   scripts/check-short-stories.mjs holds them to their sources.

   A DEFAULT EXPORT ONLY (see quotes.js): a named export beside it would
   make `stories` the module namespace and paginate over nothing. */

import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("src/data/stories");

function loadAll() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
      catch { return null; }
    })
    .filter((s) => s && s.slug && Array.isArray(s.chapters))
    .sort((a, b) => (a.title || "").replace(/^(The|A|An) /, "").localeCompare((b.title || "").replace(/^(The|A|An) /, "")));
}

export default loadAll().map((s) => ({ ...s, permalink: `/stories/${s.slug}/` }));
