#!/usr/bin/env node
/* build-quote-authors: write src/assets/js/engine/quote-authors.js, the
   full name of the author of each quote, for Curator ("Type quotes from
   five different authors", engine/achievements.js). The owner, November
   22, 2026: authors are told apart by full name, not by the surname in
   a quote's id ("q-adams-..." is John Adams, John Quincy Adams or Henry
   Adams).

   Kept small: a quote's id begins with a word of its author's name, and
   for most such words one author holds every quote; those are named by
   the word (BY_WORD). Only the quotes whose word several authors share
   are named one by one (BY_ID).

   `npm run achievements` builds it again in memory and fails when the
   file is stale, so a quote added or edited means running this.

   Usage: node scripts/build-quote-authors.mjs [--print] */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
export const OUT = resolve(ROOT, "src/assets/js/engine/quote-authors.js");

/* FNV-1a, 32 bits, in base 36: a short key for a quote's id. */
export const idKey = (s) => { let h = 0x811c9dc5; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };

export function quoteAuthorsSource() {
  const quotes = JSON.parse(readFileSync(resolve(ROOT, "src/data/quotes.json"), "utf8"));
  const byWord = new Map();
  for (const q of quotes) {
    const w = String(q.id).split("-")[1] || q.id;
    if (!byWord.has(w)) byWord.set(w, new Set());
    byWord.get(w).add(q.author);
  }
  const word = {}, id = {}, names = [];
  for (const [w, set] of [...byWord].sort(([a], [b]) => a.localeCompare(b))) if (set.size === 1) word[w] = [...set][0];
  for (const q of quotes.slice().sort((a, b) => a.id.localeCompare(b.id))) {
    const w = String(q.id).split("-")[1] || q.id;
    if (w in word) continue;
    if (!names.includes(q.author)) names.push(q.author);
    const k = idKey(q.id);
    if (k in id) throw new Error(`two quotes share the key ${k}: give idKey more bits`);
    id[k] = names.indexOf(q.author);
  }
  const idKeySrc = idKey.toString();
  return `/* Written by scripts/build-quote-authors.mjs from src/data/quotes.json;
   do not edit. The full name of each quote's author: by the word its id
   begins with where one author holds every quote with that word, and
   otherwise quote by quote, by a short key of its id. */
export const BY_WORD = ${JSON.stringify(word)};
export const SHARED = ${JSON.stringify(names)};
export const BY_ID = ${JSON.stringify(id)};
const idKey = ${idKeySrc};
export const quoteAuthor = (qid) => { const s = String(qid || ""), w = s.split("-")[1]; if (w in BY_WORD) return BY_WORD[w]; const k = idKey(s); return k in BY_ID ? SHARED[BY_ID[k]] : null; };
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const src = quoteAuthorsSource();
  if (process.argv.includes("--print")) process.stdout.write(src);
  else { writeFileSync(OUT, src); console.log(`wrote ${OUT} (${src.length.toLocaleString("en-US")} characters)`); }
}
