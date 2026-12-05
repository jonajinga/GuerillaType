/* The recipes (release 263; src/data/recipes/, Fannie Merritt Farmer's
   The Boston Cooking-School Cook Book, scripts/import-recipes.mjs), for
   the list at /recipes/ (partials/corpus/list.njk), in the book's order
   and chapters. The practice page reads the same files for Recipes mode.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("src/data/recipes");
const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch { return null; } };

const index = read("index.json") || {};
const chapters = (index.chapters || []).filter((c) => c && c.n);
const items = [];
for (const c of chapters) {
  for (const r of ((read(`${c.n}.json`) || {}).recipes) || []) {
    if (!r || !r.id || !r.title) continue;
    const text = [r.title, ...(r.ingredients || []), ...(r.method || [])].join(" ");
    items.push({ id: r.id, title: r.title, chapter: c.n, chapterTitle: c.title, ingredients: r.ingredients || [], length: text.length });
  }
}

export default { source: index.source || null, chapters, items };
