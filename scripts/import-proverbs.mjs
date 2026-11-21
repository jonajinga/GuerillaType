#!/usr/bin/env node
/* Proverbs (release 115): the proverbs of Thomas Preston's A Dictionary
   of English Proverbs and Proverbial Phrases (London: Whittaker and Co.,
   1880), from Project Gutenberg's text (ebook 39281), kept whole in
   src/content/proverbs/. The book is in the public domain in the United
   States, printed long before 1930.

   Preston files each proverb under its subject word ("ADVERSITY.
   Adversity tries friends."). He gives no meanings, so none is written
   here: the mode shows the word he files a proverb under, and the few
   old words he explains in brackets ("A whet is no let [hindrance].")
   are kept as his gloss, out of the typed line.

   Left out, and counted in the report:
     - verses (a proverb set as lines of a rhyme), which are not one line;
     - a proverb the site's idioms already hold (src/data/idioms.json);
     - a proverb with a word the word filter blocks, or one about women
       or wives, a people or a nation, beating or hanging: many of those
       wound by today's standards, as the dictionary's entries were sifted
       (release 90), and the rest go with them rather than be judged one
       by one;
     - a line longer than 140 characters, or one with a sign no key types.

     node scripts/import-proverbs.mjs           writes src/data/proverbs.json
     node scripts/import-proverbs.mjs --check   fails if the file is stale */

import fs from "node:fs";
import { typesetProse, typedOk } from "./lib/typeset.mjs";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";

export const SOURCE_FILE = "src/content/proverbs/preston-dictionary-of-english-proverbs.txt";
export const OUT = "src/data/proverbs.json";
export const SOURCE = {
  title: "A Dictionary of English Proverbs and Proverbial Phrases",
  by: "Thomas Preston",
  printed: "Whittaker and Co., London, 1880",
  rights: "Printed in 1880, so in the public domain in the United States.",
  host: "Project Gutenberg",
  url: "https://www.gutenberg.org/ebooks/39281",
};
export const MAX_CHARS = 140;
/* Themes left out whole (see above). Whole words, in lower case. */
export const LEFT_OUT = /\b(women|woman|wife|wives|wife's|maid|maids|maiden|widow|wench|daughter|daughters|husband|whore|harlot|beat|beats|beaten|hang|hanged|hangs|hanging|gallows|scot|scots|scotch|welsh|welshman|irish|irishman|french|frenchman|dutch|dutchman|spaniard|italian|jew|jews|turk|turks|english|englishman|negro|moor|gipsy|gypsy)\b/i;

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const slug = (s) => norm(s).split(" ").slice(0, 8).join("-");

/* The entries as Preston numbers them: number, subject and what follows,
   up to the next number. */
export function entries(text) {
  const start = text.indexOf("_A Dictionary of English Proverbs._");
  const end = text.indexOf("\nINDEX\n", start);
  const body = text.slice(start, end > 0 ? end : undefined);
  const out = [];
  const re = /^(\d{1,4})\. ([A-Z][A-Z' ,&()-]*?)\.(?: |$)([\s\S]*?)(?=^\d{1,4}\. [A-Z]|^\s*[A-Z]\s*$|(?![\s\S]))/gm;
  let m;
  while ((m = re.exec(body))) out.push({ n: Number(m[1]), subject: m[2].trim(), rest: m[3] });
  return out;
}

/* "AGE (OLD)" as "Age (old)". */
export const subjectName = (s) => {
  const t = String(s).toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function build(text = fs.readFileSync(SOURCE_FILE, "utf8"), idioms = JSON.parse(fs.readFileSync("src/data/idioms.json", "utf8"))) {
  const known = new Set(idioms.map((i) => norm(i.text)));
  const report = { entries: 0, verse: 0, idiom: 0, filtered: 0, theme: 0, long: 0, keys: 0, kept: 0 };
  const list = [];
  const ids = new Set();
  for (const e of entries(text)) {
    report.entries++;
    const raw = e.rest.replace(/\n+$/, "");
    /* A verse: the entry's first line is empty and its lines are indented. */
    if (!raw.trim() || /^\s*\n/.test(e.rest) || /\n {3,}\S/.test(raw)) { report.verse++; continue; }
    let line = raw.replace(/\s+/g, " ").trim();
    const glosses = [];
    line = line.replace(/\s*\[([^\]]+)\]/g, (_, g) => { glosses.push(g.replace(/_/g, "").trim()); return ""; });
    line = line.replace(/_/g, "");
    const typed = typesetProse(line);
    if (known.has(norm(typed))) { report.idiom++; continue; }
    if (blockedIn(typed).length) { report.filtered++; continue; }
    if (LEFT_OUT.test(typed)) { report.theme++; continue; }
    if (typed.length > MAX_CHARS) { report.long++; continue; }
    if (!typedOk(typed)) { report.keys++; continue; }
    let id = slug(typed);
    if (ids.has(id)) id = `${id}-${e.n}`;
    ids.add(id);
    const item = { id, n: e.n, text: typed, subject: subjectName(e.subject) };
    /* Preston's bracketed word explains the word before it. */
    if (glosses.length) {
      const before = raw.replace(/\s+/g, " ").split(/\s*\[/)[0].replace(/[^\p{L}' -]/gu, "").trim().split(" ").pop();
      item.gloss = { word: before, means: glosses.join("; ") };
    }
    list.push(item);
  }
  report.kept = list.length;
  return { data: { source: SOURCE, proverbs: list }, report };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const { data, report } = build();
  const json = JSON.stringify(data) + "\n";
  if (process.argv.includes("--check")) {
    const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (now !== json) { console.error(`${OUT} is stale: run node scripts/import-proverbs.mjs`); process.exit(1); }
    console.log(`${OUT} is current (${report.kept} proverbs)`);
  } else {
    fs.writeFileSync(OUT, json);
    console.log(JSON.stringify(report));
  }
}
