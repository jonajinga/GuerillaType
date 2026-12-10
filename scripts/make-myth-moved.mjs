#!/usr/bin/env node
/* Writes src/data/myth-moved.json (release 392): where each part of a
   myth that was cut into parts now lies in the whole myth.

   Until release 392 a myth over 600 words was cut into parts, each its
   own entry ("Perseus and Medusa, part 1 of 2", id perseus-and-medusa-1).
   The owner asked for one myth, one entry (December 10, 2026), and
   scripts/import-myths.mjs now writes each myth whole. An old part's
   address, a place saved in it, a typed mark and a read mark must still
   land, so each old part id is listed here as

     "<old part id>": ["<whole myth's id>", start, length, paragraph]

   `start` is where the part begins in the whole myth as it is typed (its
   paragraphs joined with one character between each, as the engine joins
   them), and `length` the part's own length typed the same way: a place
   saved in the part (profile.resume, engine/resume-spot.js) is a place
   in the whole at start + offset, and was saved with `len` equal to
   `length`. `paragraph` is the reader's paragraph the part starts at
   (reader/doc.js, itemDoc), where a place read in the part now lies.
   The parts of one myth tile it exactly, which
   scripts/check-letters-myths.mjs checks.

   The old parts are read from a copy of src/data/myths as it stood
   before release 392 (git show <commit>:src/data/myths/<n>.json), so the
   list never changes again once written:

     node scripts/make-myth-moved.mjs <folder of the old files>

   It fails, writing nothing, unless every old part's paragraphs are the
   whole myth's, in order, word for word. */
import fs from "node:fs";
import path from "node:path";
import { itemDoc, locate } from "../src/assets/js/reader/doc.js";

const OLD = process.argv[2];
if (!OLD) { console.error("usage: node scripts/make-myth-moved.mjs <folder of the old src/data/myths files>"); process.exit(1); }

const shards = (dir) => {
  const recs = {};
  for (const f of fs.readdirSync(dir)) if (/^\d+\.json$/.test(f)) Object.assign(recs, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
  return { meta: JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8")), recs };
};
const old = shards(OLD);
const now = shards("src/data/myths");
const typedLen = (paras) => paras.reduce((t, s, i) => t + s.length + (i ? 1 : 0), 0);

const byStory = new Map(now.meta.ids.map((id) => [now.recs[id].story, id]));
const moved = {};
const bad = [];
const stories = new Map();
for (const id of old.meta.ids) {
  const r = old.recs[id];
  if (!r.parts) continue;
  if (!stories.has(r.story)) stories.set(r.story, []);
  stories.get(r.story).push([id, r]);
}
for (const [story, parts] of stories) {
  const whole = byStory.get(story);
  if (!whole) { bad.push(`${story}: no whole myth`); continue; }
  const paras = now.recs[whole].paras;
  const doc = itemDoc("myth", { id: whole, title: story }, paras);
  parts.sort((a, b) => a[1].part - b[1].part);
  let para = 0, start = 0;
  for (const [id, r] of parts) {
    const same = r.paras.every((p, k) => paras[para + k] === p);
    if (!same) { bad.push(`${id}: its words are not the whole myth's at paragraph ${para}`); break; }
    const len = typedLen(r.paras);
    moved[id] = [whole, start, len, locate(doc.paras, start).para];
    para += r.paras.length;
    start += len + 1;
  }
  if (para !== paras.length) bad.push(`${story}: the parts hold ${para} of the whole myth's ${paras.length} paragraphs`);
}
/* Every story that was whole before is the same myth, with the same id and words. */
for (const id of old.meta.ids) {
  const r = old.recs[id];
  if (r.parts) continue;
  const n = now.recs[id];
  if (!n || n.paras.join("\n") !== r.paras.join("\n")) bad.push(`${id}: was whole and is not the same now`);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
fs.writeFileSync("src/data/myth-moved.json", JSON.stringify({
  note: "Written by scripts/make-myth-moved.mjs (release 392): each old part of a myth, and where it lies in the whole myth: [id, start, length, paragraph].",
  moved,
}) + "\n");
console.log(`${Object.keys(moved).length} parts of ${stories.size} myths moved into their whole myth`);
