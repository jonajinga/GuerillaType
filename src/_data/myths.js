/* Myths (release 262; plans/modes.md, item 6): Thomas Bulfinch's
   tellings in src/data/myths/ (scripts/import-myths.mjs;
   src/assets/js/puzzles/pd-texts.js), for the list at /myths/, in the
   book's order and grouped by tradition as the parables are browsed.
   The practice page reads the same files for Myths mode.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("src/data/myths");

/* The pictures of the myths (release 293, scripts/make-myth-pictures.mjs):
   one for each myth. A myth with none (one whose picture could not be
   confirmed free) has `picture: null`. Each myth is one entry, whole,
   since release 392 (the owner, December 10, 2026). */
function pictures() {
  try {
    const d = JSON.parse(fs.readFileSync(path.resolve("src/data/myth-pictures.json"), "utf8"));
    return { list: d.pictures || [], myths: d.myths || {} };
  } catch {
    return { list: [], myths: {} };
  }
}

function load() {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(DIR, "meta.json"), "utf8"));
    const recs = {};
    for (const f of fs.readdirSync(DIR)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
    const names = new Map((meta.traditions || []).map((t) => [t.id, t.name]));
    const items = (meta.ids || []).filter((id) => recs[id] && Array.isArray(recs[id].paras) && recs[id].paras.length)
      .map((id) => ({ id, ...recs[id], text: recs[id].paras.join(" "), traditionName: names.get(recs[id].tradition) || "" }));
    const pics = pictures();
    for (const m of items) { const i = pics.myths[m.id]; m.picture = i == null ? null : pics.list[i]; }
    const traditions = (meta.traditions || []).map((t) => ({ ...t, count: items.filter((m) => m.tradition === t.id).length })).filter((t) => t.count);
    /* The myths left without a picture. */
    const unpictured = items.filter((m) => !m.picture).length;
    return { items, traditions, pictures: pics.list, unpictured, source: meta.source || null, minWords: meta.minWords };
  } catch {
    return { items: [], traditions: [], source: null };
  }
}

export default load();
