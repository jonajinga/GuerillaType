/* The riddles (release 115; src/data/riddles.json, the rhymes' riddles
   and those chosen from Dean Rivers's Conundrums, Riddles and Puzzles,
   1903), for the list at /riddles/ (release 215; partials/corpus/
   list.njk), each with the book it comes from. The practice page reads
   the same file for Riddles mode.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import fs from "node:fs";
import path from "node:path";

let data = null;
try { data = JSON.parse(fs.readFileSync(path.resolve("src/data/riddles.json"), "utf8")); } catch { data = null; }
const sources = (data && data.sources) || [];
const byId = new Map(sources.map((s) => [s.id, s]));
/* A filter's value for each book: its title, as a slug. */
const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const items = ((data && data.riddles) || []).filter((r) => r && r.id && r.text && r.answer).map((r) => {
  const s = byId.get(r.source) || {};
  return { ...r, book: s.title || "", bookKey: slug(s.title) };
});

export default { sources: sources.map((s) => ({ ...s, key: slug(s.title) })), items };
