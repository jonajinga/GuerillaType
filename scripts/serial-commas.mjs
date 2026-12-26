#!/usr/bin/env node
/* The serial comma, put into the lists that were without it (plans/copy.md).

   scripts/lib/serial-commas.json holds, for each file, pairs of the text
   before and the text after, each a list with a few words round it. Every
   pair was read by itself: names, titles, quotations, literature, the
   facts people type, and pairs set off after a clause are not in it.

   A pair is changed only where the text before still stands exactly. What
   cannot be placed is printed, with its file, and nothing else is
   touched. Three shapes look like a list and often are not: two things
   after an opening clause ("On a phone, the header and the bar"), two
   things that are one item of a longer list ("lakes, seas and straits,
   waterfalls"), and a picture's or a book's own title. A title is never
   changed. The other two are left as they are and printed for a person,
   who writes true after the pair in the file once it is read and right. Run again, it finds what is done already and does no harm, so
   it can follow each group of branches that comes in.

     node scripts/serial-commas.mjs           change the files
     node scripts/serial-commas.mjs --dry     only say what it would do

   `npm run voice` looks for the lists that come after it. When no branch
   is left that holds the old text, this file and its pairs can go. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dry = process.argv.includes("--dry");
const pairs = JSON.parse(readFileSync(join(ROOT, "scripts/lib/serial-commas.json"), "utf8"));
let changed = 0, done = 0, files = 0;
const lost = [], ask = [];
const OPENS = /^[-*|>#\s]*(?:(?:New|Better|Fixed): )?(?:\*\*[^*]*\*\*[:.]? ?)?(?:If|When|Once|In|On|At|For|With|Without|After|Before|While|To|Signed in|Signed out|Under|From|By|Until|Where|During|Between|Out of|Inside|Unless)\b[^,]*,[^,]*$/;
/* Why the comma that a pair adds at one place needs a person, or "". */
function doubt(text, at, before, after) {
  let i = 0;
  while (before[i] === after[i]) i++;
  const cut = at + i, start = Math.max(text.lastIndexOf("\n", cut), text.lastIndexOf(". ", cut) + 1, text.lastIndexOf('"', cut), text.lastIndexOf("`", cut)) + 1;
  const line = text.slice(text.lastIndexOf("\n", cut) + 1, text.indexOf("\n", cut) + 1 || undefined);
  if (/\btitle"?:/.test(line) && /\b(?:artist|author|by|maker|year|date)"?:/.test(line)) return "a title";
  if (OPENS.test(text.slice(start, cut))) return "two things after an opening clause?";
  if (/^ (?:and|or) (?:[^\s,.;:]+ ){0,5}[^\s,.;:]+, /.test(text.slice(cut, cut + 90))) return "two things inside a longer list?";
  return "";
}
for (const [file, list] of Object.entries(pairs)) {
  const path = join(ROOT, file);
  if (!existsSync(path)) { lost.push(`${file}: no such file (${list.length})`); continue; }
  const was = readFileSync(path, "utf8");
  let text = was;
  for (const [before, after, read] of list) {
    const why = text.includes(before) ? doubt(text, text.indexOf(before), before, after) : "";
    if (why === "a title" || (why && !read)) ask.push(`${file}: ${before}  (${why})`);
    else if (text.includes(before)) { text = text.split(before).join(after); changed++; }
    else if (text.includes(after)) done++;
    else lost.push(`${file}: ${before}`);
  }
  if (text !== was) { files++; if (!dry) writeFileSync(path, text); }
}
console.log(`${dry ? "Would change" : "Changed"} ${changed} lists in ${files} files. ${done} were done already. ${lost.length} could not be placed${lost.length ? ":" : "."}`);
for (const l of lost) console.log(`  ${l}`);
if (ask.length) console.log(`${ask.length} are left for a person:`);
for (const l of ask) console.log(`  ${l}`);
