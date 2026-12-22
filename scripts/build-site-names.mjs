#!/usr/bin/env node
/* The names a site-totals record may carry (workers/api/src/totals/
   site-names.ts), written from the site's own data: the modes, the word
   lists, the keyboard layouts, the texts a run may name, and the books
   with their chapters and paragraphs. The account service counts a name
   only when it is here; another mode, list or layout counts as "other".

     node scripts/build-site-names.mjs           writes the file
     node scripts/build-site-names.mjs --check   exits 1 if it is stale

   Run it after adding a mode, a list, a layout, a quote, a poem, a
   parable, an idiom, a book, a story, a speech or a play.
   scripts/check-site-totals.mjs runs the check. */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_LISTS } from "../lib/wordlist-registry.js";
import { ALL_REGISTRY } from "../src/assets/js/engine/layout-registry.js";
import { PUZZLE_MODES } from "../src/assets/js/puzzles/kinds.js";
import { QUIZ_MODE_IDS } from "../src/assets/js/puzzles/quiz-modes.js";
import { SEQ_MODE_IDS } from "../src/assets/js/sequences/seq-modes.js";
import { LIBRARY_MODES } from "../src/assets/js/engine/plain-keys.js";
import { WHOLE_TEXT_MODES, TALLY_MODES } from "../src/assets/js/engine/run-counts.js";
import { siteTextKey } from "../src/assets/js/engine/site-totals.js";
import { isSiteBook } from "../src/assets/js/engine/popular-passages.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "workers/api/src/totals/site-names.ts");
const data = async (name) => {
  const d = (await import(`../src/_data/${name}.js`)).default;
  return typeof d === "function" ? d() : d;
};

/* The modes of the practice page, and those the sets above name. */
const PLAIN = ["time", "words", "quote", "dialogue", "dictionary", "zen", "adaptive", "custom", "letters", "lesson", "drill", "challenge", "book", "game",
  "poem", "idiom", "parable", "fable", "tape", "tape-zen", "wikipedia", "speech", "song", "encyclopedia", "selftalk", "fact", "rhyme", "twister"];
const sorted = (it) => [...new Set(it)].sort();
const WORD = /^[a-z0-9][a-z0-9-]{0,31}$/;

export async function siteNames() {
  const modes = sorted([...PLAIN, ...PUZZLE_MODES, ...QUIZ_MODE_IDS, ...SEQ_MODE_IDS, ...LIBRARY_MODES, ...WHOLE_TEXT_MODES, ...TALLY_MODES, "other"]);
  const lists = sorted([...ALL_LISTS.map((l) => l.id), "other"]);
  const layouts = sorted([...ALL_REGISTRY.map((l) => l.id), "other"]);
  for (const n of [...modes, ...lists, ...layouts]) if (!WORD.test(n)) console.warn(`[site-names] ${n} is not a name a record can carry; it counts as "other"`);
  const texts = [];
  for (const [kind, from] of [["quote", "quotes"], ["poem", "poems"], ["parable", "parables"], ["idiom", "idioms"]]) {
    for (const t of await data(from)) { const k = siteTextKey(kind, t.id); if (k) texts.push(k); }
  }
  const books = new Map();
  for (const from of ["books", "stories", "speeches", "plays"]) {
    for (const b of await data(from)) {
      if (!isSiteBook(b.slug) || books.has(b.slug)) continue;
      const paras = b.chapters.map((c) => (Number.isInteger(c.n) ? c.n : (c.paragraphs || []).length));
      books.set(b.slug, `${b.slug}:${paras.length}:${Math.max(0, ...paras)}`);
    }
  }
  return { modes, lists, layouts, texts: sorted(texts), books: [...books.values()].sort() };
}

function fileOf(n) {
  const text = (name, list) => `export const ${name} = ${JSON.stringify(list.join(" "))};\n`;
  return `/* Written by scripts/build-site-names.mjs from the site's own data: do
   not edit. The names a site-totals record may carry, each list one
   string with a space between names. A book is its slug, its chapters
   and the most paragraphs a chapter of it has. */
${text("MODES", n.modes)}${text("LISTS", n.lists)}${text("LAYOUTS", n.layouts)}${text("TEXTS", n.texts)}${text("BOOKS", n.books)}`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const want = fileOf(await siteNames());
  if (process.argv.includes("--check")) {
    let have = "";
    try { have = readFileSync(OUT, "utf8"); } catch {}
    if (have !== want) { console.error("workers/api/src/totals/site-names.ts is stale: run node scripts/build-site-names.mjs"); process.exit(1); }
    console.log("site-names: current");
  } else {
    writeFileSync(OUT, want);
    console.log(`site-names: ${(want.length / 1024).toFixed(0)} KB`);
  }
}
