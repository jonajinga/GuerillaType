#!/usr/bin/env node
/* Take the words the site never shows (src/assets/js/engine/wordfilter.js
   and wordfilter-langs.js) out of the word lists in src/data/words/.

   The builder filters too (build-lang-lists.mjs, English included),
   so a list rebuilt from its corpus comes out clean and full length. This
   script is for the lists as they stand, when the corpus is not at hand
   or a word has just been added to the filter:

   - A list that is the head of a longer list in the same family (en-5k
     of en-50k, fr-1k of fr-5k) is cut again from the cleaned longer
     list, so it keeps its length and the next-ranked words fill the gaps.
   - Any other list simply loses the words, and the number it lost is
     added to src/_data/wordFilterRemoved.json, which check-word-lists
     reads:
     a list whose name states a size must then be filled again, with the
     next words of its source added at its end, or check-word-lists fails
     (owner, December 22, 2026).

   Lists that are not in a language the filter knows are left alone and
   named: Latin phrases ("magna cum laude").

   Usage: node scripts/filter-words.mjs           report what would change
          node scripts/filter-words.mjs --write   change the files */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "src/data/words");
const MANIFEST = join(ROOT, "src/_data/wordFilterRemoved.json");
const { isBlocked } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/wordfilter.js")).href);
const { BLOCKED_BY_LANG, langOf } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/wordfilter-langs.js")).href);

const WRITE = process.argv.includes("--write");
/* Not English and not a language with a list of its own. */
export const UNFILTERED = new Set(["latin-phrases"]);

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
/* A list under ShareAlike is { licence, ..., words } (lib/word-sources.js):
   only the words are filtered, and the licence is written back with them. */
const raw = new Map();
const read = (id) => {
  const json = JSON.parse(readFileSync(join(DIR, `${id}.json`), "utf8"));
  raw.set(id, json);
  return Array.isArray(json) ? json : json.words;
};
const shaped = (id, words) => { const json = raw.get(id); return Array.isArray(json) ? words : { ...json, words }; };
const ids = readdirSync(DIR).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();

/* Families: lists named <code>-<size> share a ranking (en-5k ... en-50k). */
const families = new Map();
for (const id of ids) {
  const m = /^([a-z]{2})-(\d+)k$/.exec(id);
  const key = m ? m[1] : id;
  if (!families.has(key)) families.set(key, []);
  families.get(key).push(id);
}

const changes = [];
for (const [key, members] of families) {
  if (members.some((id) => UNFILTERED.has(id))) { console.log(`  left alone: ${members.join(", ")} (no filter for this language)`); continue; }
  const lang = langOf(`${members[0]}.json`);
  const other = lang ? (BLOCKED_BY_LANG[lang] || null) : null;
  if (lang && !other) { console.log(`  left alone: ${members.join(", ")} (no list for "${lang}" in wordfilter-langs.js)`); continue; }
  const blocked = (w) => isBlocked(w, other);
  const lists = new Map(members.map((id) => [id, read(id)]));
  const byLength = [...members].sort((a, b) => lists.get(b).length - lists.get(a).length);
  const longest = byLength[0];
  const full = lists.get(longest);
  const cleanFull = full.filter((w) => !blocked(w));
  for (const id of byLength) {
    const before = lists.get(id);
    const isHead = id !== longest && before.every((w, i) => full[i] === w);
    let after;
    if (id === longest) after = cleanFull;
    else if (isHead && cleanFull.length >= before.length) after = cleanFull.slice(0, before.length);
    else after = before.filter((w) => !blocked(w));
    const removed = before.filter((w) => !after.includes(w));
    if (!removed.length) continue;
    const lost = before.length - after.length;
    changes.push({ id, removed, lost, refilled: after.length === before.length });
    if (WRITE) {
      writeFileSync(join(DIR, `${id}.json`), JSON.stringify(shaped(id, after)));
      if (lost) manifest[id] = (manifest[id] || 0) + lost;
    }
  }
}

for (const c of changes) {
  console.log(`  ${c.id}: ${c.removed.length} out (${c.removed.join(" ")})${c.refilled ? ", refilled from the longer list" : `, ${c.lost} shorter`}`);
}
if (!changes.length) console.log("  nothing to remove");
if (WRITE && changes.length) {
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
  console.log(`\nwrote ${changes.length} lists and src/_data/wordFilterRemoved.json`);
} else if (changes.length) {
  console.log("\n(report only: run with --write to change the files)");
}
