/* The proverbs (release 114; src/data/proverbs.json, Thomas Preston's
   A Dictionary of English Proverbs and Proverbial Phrases, 1880), for
   the list at /proverbs/ (release 215; partials/corpus/list.njk). The
   practice page reads the same file for Proverbs mode.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import fs from "node:fs";
import path from "node:path";

let data = null;
try { data = JSON.parse(fs.readFileSync(path.resolve("src/data/proverbs.json"), "utf8")); } catch { data = null; }
const items = ((data && data.proverbs) || []).filter((p) => p && p.id && p.text);
/* The first letters of the subjects, for the list's Subject filter. */
const letters = [...new Set(items.map((p) => String(p.subject || "").charAt(0).toLowerCase()).filter((c) => /[a-z]/.test(c)))].sort();

export default { source: (data && data.source) || null, items, letters };
