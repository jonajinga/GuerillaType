/* The self-talk lines (notes/self-talk.md; the owner's decisions of 8
   November 2026): src/data/self-talk/<n>.json holds them
   (scripts/import-self-talk.mjs), and scripts/lib/self-talk.json their
   sources. What the list at /self-talk/, the search's /data/self-talk.json
   and the license page read: each line with its writer, work, chapter,
   theme and length, in the order of the writers and then the list; and
   each source with its printing and how many lines come from it.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import fs from "node:fs";
import path from "node:path";

const MANIFEST = path.resolve("scripts/lib/self-talk.json");
const DIR = path.resolve("src/data/self-talk");

function load() {
  if (!fs.existsSync(MANIFEST) || !fs.existsSync(DIR)) return { lines: [], sources: [] };
  const recs = {};
  for (const f of fs.readdirSync(DIR)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
  const M = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  const order = new Map(M.lines.map((l, i) => [l.id, i]));
  const surname = (w) => w.split(" ").slice(-1)[0];
  const lines = M.lines.map((l) => recs[l.id]).filter(Boolean)
    .sort((a, b) => surname(a.writer).localeCompare(surname(b.writer)) || order.get(a.id) - order.get(b.id));
  const sources = M.sources.map((s) => ({ ...s, count: M.lines.filter((l) => l.source === s.id).length }))
    .filter((s) => s.count)
    .sort((a, b) => surname(a.writer).localeCompare(surname(b.writer)));
  return { lines, sources };
}

export default load();
