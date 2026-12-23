#!/usr/bin/env node
/* Build the word lists drawn from the library's own books
   (plans/word-lists.md, section 4.13). No network: every list is made
   from src/data/books/, so anyone can rerun this and get the same bytes.

   THE BOOKS. A book is read if its text was written in English; a book
   in translation (its source names a translator, or its writer is in
   TRANSLATED) holds the translator's words, so it counts only toward
   "the rest of the library", the thing each list is measured against.

   A WORD is two letters or more, a to z, in small letters. A token cut
   by an apostrophe ("'tis", "goin'") is no word. A word must be written
   in small letters by at least MIN_WRITERS writers of the library, so a
   misprint, a writer's own spelling and a made-up word stay out, and
   more often in small letters than with a capital by the writer.

   A WRITER'S WORDS: used at least 5 times as often as in the rest of the
   library, at least 8 times, and in 3 of the writer's books or more
   (every one, if there are fewer than 3). The most used first, at most
   MAX.

   THE WORDS OF AN AGE: used at least 3 times as often in the English
   books first published in those years as in the rest of the library, at
   least 10 times, by 5 writers of the age or more. The most used first,
   at most MAX.

   Then the word filter, and hold/books.json: the words read out by eye.

   INVENTED NAMES are picked by eye, in book-names.json; this script
   checks that the library holds each and orders them by use.

   Usage: node scripts/wordlists/build-book-lists.mjs [--check] [--names]
          --check writes nothing and exits 1 if any file would change;
          --names prints the capitalized words to pick names from. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isBlocked } from "../../src/assets/js/engine/wordfilter.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../..");
const BOOKS = join(ROOT, "src/data/books");
export const MAX = 500;
const MIN_WRITERS = 5;
const TRANSLATED = new Set(["Homer", "Plato", "Leo Tolstoy"]);

/* The writers with a list of their own: about 500,000 words or more in
   the library, and at least 200 words by the rule above. */
export const WRITERS = [
  ["austen", "Jane Austen"], ["buchan", "John Buchan"], ["burroughs", "Edgar Rice Burroughs"], ["chesterton", "G. K. Chesterton"],
  ["conrad", "Joseph Conrad"], ["darwin", "Charles Darwin"], ["dickens", "Charles Dickens"], ["doyle", "Arthur Conan Doyle"],
  ["eliot", "George Eliot"], ["gibbon", "Edward Gibbon"], ["hardy", "Thomas Hardy"], ["james", "Henry James"],
  ["lawrence", "D. H. Lawrence"], ["london", "Jack London"], ["melville", "Herman Melville"], ["morris", "William Morris"],
  ["pepys", "Samuel Pepys"], ["shakespeare", "William Shakespeare"], ["shaw", "George Bernard Shaw"], ["stevenson", "Robert Louis Stevenson"],
  ["trollope", "Anthony Trollope"], ["twain", "Mark Twain"], ["wells", "H. G. Wells"], ["wodehouse", "P. G. Wodehouse"],
];
/* The ages, by the year a book was first published. */
export const AGES = [[1500, 1660], [1661, 1799], [1800, 1836], [1837, 1869], [1870, 1900], [1901, 1914], [1915, 1935]];

const TOKEN = /(’?)([A-Za-zÀ-ÖØ-öø-ÿ]+)(’[A-Za-z]+)?(’?)|[.!?:“‘—]/g;
const add = (m, k, n) => m.set(k, (m.get(k) || 0) + n);

export function readLibrary() {
  const writers = new Map(), ages = new Map(), total = new Map(), byWriters = new Map();
  let all = 0;
  for (const f of readdirSync(BOOKS).filter((n) => n.endsWith(".json")).sort()) {
    const d = JSON.parse(readFileSync(join(BOOKS, f), "utf8"));
    if (!Array.isArray(d.chapters)) continue;
    const small = new Map(), caps = new Map();
    let n = 0;
    for (const c of d.chapters) for (const p of c.paragraphs || []) {
      let start = true;
      for (const m of String(p.text || "").replace(/'/g, "’").matchAll(TOKEN)) {
        if (!m[2]) { start = true; continue; }
        const w = m[2], cut = m[1] || (m[4] && !m[3]) || (m[3] && m[3] !== "’s");
        n++;
        if (/^[a-z]{2,}$/.test(w)) { if (!cut) add(small, w, 1); }
        else if (!start && /^\p{Lu}\p{Ll}/u.test(w)) add(caps, w, 1);
        start = false;
      }
    }
    all += n;
    const english = !((d.source || {}).translators || []).length && !TRANSLATED.has(d.author);
    for (const [w, k] of small) { add(total, w, k); if (!byWriters.has(w)) byWriters.set(w, new Set()); byWriters.get(w).add(d.author); }
    if (!english) continue;
    if (!writers.has(d.author)) writers.set(d.author, { n: 0, books: 0, small: new Map(), caps: new Map(), inBooks: new Map() });
    const a = writers.get(d.author);
    a.n += n; a.books++;
    for (const [w, k] of small) { add(a.small, w, k); add(a.inBooks, w, 1); }
    for (const [w, k] of caps) add(a.caps, w, k);
    const age = AGES.find(([x, y]) => d.pubYear >= x && d.pubYear <= y);
    if (!age) continue;
    const key = age.join("-");
    if (!ages.has(key)) ages.set(key, { n: 0, small: new Map(), who: new Map() });
    const g = ages.get(key);
    g.n += n;
    for (const [w, k] of small) { add(g.small, w, k); if (!g.who.has(w)) g.who.set(w, new Set()); g.who.get(w).add(d.author); }
  }
  return { writers, ages, total, byWriters, all };
}

const byUse = (m) => (a, b) => m.get(b) - m.get(a) || (a < b ? -1 : 1);
const cap = (w) => w[0].toUpperCase() + w.slice(1);

export function bookLists(lib, hold = {}) {
  const held = new Set(hold.all || []);
  const often = (k, n, w) => (k / n) / ((lib.total.get(w) - k + 1) / (lib.all - n));
  const ok = (w, own) => lib.byWriters.get(w).size >= MIN_WRITERS && !isBlocked(w) && !held.has(w) && !own.has(w);
  const out = {};
  for (const [slug, name] of WRITERS) {
    const a = lib.writers.get(name), own = new Set(hold[slug] || []);
    out[`writer-${slug}`] = [...a.small.keys()].filter((w) => { const k = a.small.get(w); return k >= 8 && a.inBooks.get(w) >= Math.min(3, a.books) && (a.caps.get(cap(w)) || 0) < k && often(k, a.n, w) >= 5 && ok(w, own); }).sort(byUse(a.small)).slice(0, MAX);
  }
  for (const [from, to] of AGES) {
    const id = `${from}-${to}`, g = lib.ages.get(id), own = new Set(hold[id] || []);
    out[`age-${id}`] = [...g.small.keys()].filter((w) => { const k = g.small.get(w); return k >= 10 && g.who.get(w).size >= 5 && often(k, g.n, w) >= 3 && ok(w, own); }).sort(byUse(g.small)).slice(0, MAX);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lib = readLibrary();
  const uses = new Map(), whose = new Map();
  for (const [name, a] of lib.writers) for (const [w, k] of a.caps) { add(uses, w, k); if (!whose.has(w)) whose.set(w, []); whose.get(w).push([k, name]); }
  if (process.argv.includes("--names")) {
    for (const w of [...uses.keys()].filter((x) => uses.get(x) >= 60 && (lib.total.get(x.toLowerCase()) || 0) < uses.get(x) / 20).sort(byUse(uses))) {
      const [k, name] = whose.get(w).sort((a, b) => b[0] - a[0])[0];
      if (k >= uses.get(w) * 0.8) console.log(`${w}\t${uses.get(w)}\t${name}`);
    }
    process.exit(0);
  }
  const holdFile = join(HERE, "hold/books.json"), namesFile = join(HERE, "book-names.json");
  const lists = bookLists(lib, existsSync(holdFile) ? JSON.parse(readFileSync(holdFile, "utf8")) : {});
  if (existsSync(namesFile)) {
    const names = JSON.parse(readFileSync(namesFile, "utf8"));
    const lost = names.filter((w) => !uses.has(w));
    if (lost.length) { console.error(`not in the library: ${lost.join(", ")}`); process.exit(1); }
    lists["names-from-novels"] = [...new Set(names)].filter((w) => !isBlocked(w)).sort(byUse(uses));
  }
  let changed = 0;
  for (const [id, words] of Object.entries(lists)) {
    const file = join(ROOT, "src/data/words", `${id}.json`), text = JSON.stringify(words) + "\n";
    if (existsSync(file) && readFileSync(file, "utf8") === text) continue;
    changed++;
    if (process.argv.includes("--check")) console.log(`FAIL  ${id} is not what the books give`);
    else { writeFileSync(file, text); console.log(`${id}: ${words.length}`); }
  }
  console.log(`${Object.keys(lists).length} lists, ${changed} changed`);
  if (changed && process.argv.includes("--check")) process.exit(1);
}
