#!/usr/bin/env node
/* Write the parables in src/data/parables.json from the editions they
   come from, each fable whole (the owner, 2 November 2026: "The whole
   idea is to have the complete parable not just a portion of it").

   Two sources, both in scripts/lib/aesop-editions.mjs:
     - the V. S. Vernon Jones translation of 1912, read fable by fable
       out of the copy of Project Gutenberg ebook 11339 in the repo
       (src/content/books/aesops-fables.txt): the story as `text`, and
       the moral the book sets on its own line, when it has one, as
       `moral`;
     - eleven fables from other public-domain editions, copied there
       word for word (OTHER_EDITIONS).

   A fable whose edition sets no moral takes one from BORROWED_MORALS
   (another edition's, with `moralSource` and `moralRef`) or from
   WRITTEN_MORALS (written for the site, `moralSource: SITE_MORAL`), so
   every fable has one. The fable's own moral always wins.

   Every parable keeps its id, title, tags and place in the list, so no
   link, mark or resume spot moves. A fable of the 1912 book that is not
   in the file yet is added after the one before it in the book, with
   an id and tags made the way the first import made them; a fable whose
   title is already used by one of the eleven is left out, since that
   fable is already here in its other edition, and so is a fable named
   in HELD_BACK, for the reason given there.

   Re-runnable: a second run changes nothing.
   Run: node scripts/import-aesop-parables.mjs */

import fs from "node:fs";
import {
  parseVernonJones, aesopId, VERNON_JONES, EDITIONS, vernonJonesRef, OTHER_EDITIONS, HELD_BACK,
  BORROWED_MORALS, WRITTEN_MORALS, SITE_MORAL,
} from "./lib/aesop-editions.mjs";
import { typesetProse } from "./lib/typeset.mjs";

const BOOK = "src/content/books/aesops-fables.txt";
const FILE = "src/data/parables.json";

/* Light keyword tags from a title, as the first import made them.
   Falls back to "fable". */
function pickTags(title) {
  const t = title.toLowerCase();
  const tags = new Set();
  const ANIMAL = ["fox","wolf","lion","mouse","mice","crow","dog","cat","frog","ox","ass","donkey","sheep","goat","stag","hare","tortoise","goose","hen","cock","rooster","eagle","owl","raven","swan","fish","snake","viper","ant","grasshopper","bee","bull","horse","pig","boar","crab","bear","monkey","kid","calf","kite","lark","jackdaw","peacock","camel","mule","hound"];
  for (const a of ANIMAL) if (new RegExp(`\\b${a}`).test(t)) { tags.add("animals"); break; }
  if (/king|queen|prince|tyrant|crown|throne/.test(t)) tags.add("power");
  if (/farmer|shepherd|miller|fisherman|hunter|keeper/.test(t)) tags.add("labor");
  if (/wind|sun|river|sea|mountain|wood|tree/.test(t)) tags.add("nature");
  if (/gold|treasure|jewel|wealth|riches|miser/.test(t)) tags.add("greed");
  if (!tags.size) tags.add("fable");
  return [...tags];
}

const key = (s) => String(s).toLowerCase().replace(/[^a-z]/g, "");

/* One parable in the order its fields have always been written, with
   its moral: the edition's own, else another edition's, else the one
   written for the site. */
function entry(base, { source, sourceRef, text, moral }) {
  const ed = EDITIONS[source];
  if (!ed) throw new Error(`${base.id}: "${source}" is not an edition in scripts/lib/aesop-editions.mjs`);
  /* Set as the Standard Ebooks manual sets literature (curly quotes,
     real dashes; scripts/lib/typeset.mjs). The plain key types them. */
  const out = { id: base.id, title: base.title, source, credit: ed.credit, year: ed.year, rights: ed.rights, sourceRef, tags: base.tags, text: typesetProse(text) };
  const lent = BORROWED_MORALS[base.id];
  const written = WRITTEN_MORALS[base.id];
  if (moral) {
    if (lent || written) throw new Error(`${base.id}: its edition sets a moral, so it needs no other`);
    out.moral = typesetProse(moral);
  } else if (lent) {
    if (written) throw new Error(`${base.id}: both a borrowed and a written moral`);
    if (!EDITIONS[lent.moralSource]) throw new Error(`${base.id}: "${lent.moralSource}" is not an edition in scripts/lib/aesop-editions.mjs`);
    out.moral = typesetProse(lent.moral);
    out.moralSource = lent.moralSource;
    out.moralRef = lent.moralRef;
  } else if (written) {
    out.moral = typesetProse(written);
    out.moralSource = SITE_MORAL;
  } else {
    throw new Error(`${base.id}: no moral, from its edition or any other`);
  }
  return out;
}

const fables = parseVernonJones(fs.readFileSync(BOOK, "utf8"));
const byTitle = new Map(fables.map((f) => [key(f.title), f]));
const before = JSON.parse(fs.readFileSync(FILE, "utf8"));

const out = [];
const fromBook = new Set();
for (const p of before) {
  const other = OTHER_EDITIONS[p.id];
  if (other) { out.push(entry(p, other)); continue; }
  const f = byTitle.get(key(p.title));
  if (f && HELD_BACK[f.heading]) continue;
  if (!f) throw new Error(`${p.id}: "${p.title}" is neither one of the eleven nor a fable of ebook 11339`);
  fromBook.add(f.heading);
  out.push(entry(p, { source: VERNON_JONES, sourceRef: vernonJonesRef(f.title), text: f.body, moral: f.moral }));
}

/* The 1912 fables still missing, each after the fable before it. */
const titles = new Set(out.map((p) => key(p.title)));
let added = 0;
for (let i = 0; i < fables.length; i++) {
  const f = fables[i];
  if (fromBook.has(f.heading) || titles.has(key(f.title)) || HELD_BACK[f.heading]) continue;
  let at = out.length;
  for (let j = i - 1; j >= 0; j--) {
    const k = out.findIndex((p) => key(p.title) === key(fables[j].title));
    if (k >= 0) { at = k + 1; break; }
  }
  const id = aesopId(f.title);
  if (out.some((p) => p.id === id)) throw new Error(`${id} is taken`);
  out.splice(at, 0, entry({ id, title: f.title, tags: pickTags(f.title) },
    { source: VERNON_JONES, sourceRef: vernonJonesRef(f.title), text: f.body, moral: f.moral }));
  fromBook.add(f.heading);
  titles.add(key(f.title));
  added++;
}

for (const p of out) {
  if (/[^\x20-\x7E\u2014\u2018\u2019\u201C\u201D\u2E3A\u2E3B]/.test(p.text + (p.moral || ""))) throw new Error(`${p.id}: a character no plain key types`);
}

const changed = out.filter((p) => {
  const b = before.find((x) => x.id === p.id);
  return !b || b.text !== p.text || (b.moral || null) !== (p.moral || null) || b.source !== p.source || b.sourceRef !== p.sourceRef
    || (b.moralSource || null) !== (p.moralSource || null) || (b.moralRef || null) !== (p.moralRef || null);
}).length;
fs.writeFileSync(FILE, JSON.stringify(out, null, 2));
console.log(`parables: ${out.length} (${added} added, ${changed} written anew)`);
