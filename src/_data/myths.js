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
   one for each story, shown on every part of it. A part with none (a
   story whose picture could not be confirmed free) has `picture: null`. */
function pictures() {
  try {
    const d = JSON.parse(fs.readFileSync(path.resolve("src/data/myth-pictures.json"), "utf8"));
    return { list: d.pictures || [], parts: d.parts || {} };
  } catch {
    return { list: [], parts: {} };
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
    for (const m of items) { const i = pics.parts[m.id]; m.picture = i == null ? null : pics.list[i]; }
    const traditions = (meta.traditions || []).map((t) => ({ ...t, count: items.filter((m) => m.tradition === t.id).length })).filter((t) => t.count);
    /* The stories (a story is cut into parts) and those left without a picture. */
    const stories = [...new Set(items.map((m) => m.story))];
    const pictured = new Set(items.filter((m) => m.picture).map((m) => m.story));
    const unpictured = stories.filter((s) => !pictured.has(s));
    return { items, traditions, pictures: pics.list, stories: stories.length, unpictured: unpictured.length, source: meta.source || null, minWords: meta.minWords, maxWords: meta.maxWords };
  } catch {
    return { items: [], traditions: [], source: null };
  }
}

export default load();
