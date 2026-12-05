/* Myths (release 262; plans/modes.md, item 6): Thomas Bulfinch's
   tellings in src/data/myths/ (scripts/import-myths.mjs;
   src/assets/js/puzzles/pd-texts.js), for the list at /myths/, in the
   book's order and grouped by tradition as the parables are browsed.
   The practice page reads the same files for Myths mode.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("src/data/myths");

function load() {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(DIR, "meta.json"), "utf8"));
    const recs = {};
    for (const f of fs.readdirSync(DIR)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
    const names = new Map((meta.traditions || []).map((t) => [t.id, t.name]));
    const items = (meta.ids || []).filter((id) => recs[id] && Array.isArray(recs[id].paras) && recs[id].paras.length)
      .map((id) => ({ id, ...recs[id], text: recs[id].paras.join(" "), traditionName: names.get(recs[id].tradition) || "" }));
    const traditions = (meta.traditions || []).map((t) => ({ ...t, count: items.filter((m) => m.tradition === t.id).length })).filter((t) => t.count);
    return { items, traditions, source: meta.source || null, minWords: meta.minWords, maxWords: meta.maxWords };
  } catch {
    return { items: [], traditions: [], source: null };
  }
}

export default load();
