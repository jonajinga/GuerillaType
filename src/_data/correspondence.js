/* Correspondence (release 262; plans/modes.md, item 3): the letters in
   src/data/correspondence/ (scripts/import-correspondence.mjs;
   src/assets/js/puzzles/pd-texts.js), for the list at /correspondence/,
   in the order they were written, each with its edition. The practice
   page reads the same files for Correspondence mode.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("src/data/correspondence");

function load() {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(DIR, "meta.json"), "utf8"));
    const recs = {};
    for (const f of fs.readdirSync(DIR)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
    const sources = new Map((meta.sources || []).map((s) => [s.id, s]));
    const items = (meta.ids || []).filter((id) => recs[id] && Array.isArray(recs[id].paras) && recs[id].paras.length).map((id) => {
      const r = recs[id];
      return { id, ...r, text: r.paras.join(" "), edition: sources.get(r.source) || null };
    });
    /* The writers, by surname. */
    const count = new Map();
    for (const it of items) count.set(it.writer, (count.get(it.writer) || 0) + 1);
    const writers = [...count.keys()].sort((a, b) => a.split(" ").pop().localeCompare(b.split(" ").pop()));
    return { items, writers, sources: meta.sources || [], minWords: meta.minWords, maxWords: meta.maxWords };
  } catch {
    return { items: [], writers: [], sources: [] };
  }
}

export default load();
