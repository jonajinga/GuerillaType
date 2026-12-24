#!/usr/bin/env node
/* check-words: the interface's words, each different string once, may not
   grow (the owner, December 23, 2026; plans/fewer-words.md). The counting
   is scripts/lib/count-words.mjs; the ceiling is in scripts/lib/
   words-ceiling.json, and it only goes down.

   Usage: npm run words            after a build with accounts, in that tree
          node scripts/check-words.mjs --list[=<area>]   the strings
          WORDS_WRITE=1            lower the ceiling to what is measured
          WORDS_WRITE=1 WORDS_RAISE="<who decided, and why>"   raise it:
                                   recorded in the file beside the figure */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { built, countWords } from "./lib/count-words.mjs";

const ROOT = process.cwd();
/* The accounts copy release-check builds writes to the tree it came from. */
const HOME = /[\\/]\.cache[\\/]release-check[\\/]accounts$/.test(ROOT) ? resolve(ROOT, "..", "..", "..") : ROOT;
const FILE = join(HOME, "scripts", "lib", "words-ceiling.json");
if (process.env.GT_ACCOUNTS !== "1") { console.log("SKIP  the words are counted in the build with accounts, which holds them all (GT_ACCOUNTS=1)"); process.exit(0); }
if (!built(ROOT)) { console.log("SKIP  no build in _site"); process.exit(0); }
const now = countWords(ROOT), num = (n) => n.toLocaleString("en-US");
const list = process.argv.find((a) => a.startsWith("--list"));
if (list) {
  const area = list.split("=")[1];
  for (const s of now.strings) if (!area || s.area === area) console.log(`${s.words}\t${s.at.slice(0, 3).join(" ")}\t${s.text}`);
  process.exit(0);
}
const was = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { total: null, raised: [] };
const RAISE = (process.env.WORDS_RAISE || "").trim(), WRITE = process.env.WORDS_WRITE === "1";
let pass = 0, fail = 0, lower = 0;
const next = { what: "The most words the interface may have, each different string once. Only goes down (scripts/check-words.mjs).", total: was.total, raised: was.raised || [] };
const hold = (name, is, max, set) => {
  const over = max != null && is > max;
  if (over && WRITE && RAISE) { next.raised.push({ area: name, from: max, to: is, by: RAISE }); set(is); console.log(`  RAISED  ${name}: ${num(max)} to ${num(is)}`); pass++; return; }
  if (max == null ? WRITE : is < max) { lower++; if (WRITE) set(is); }
  const ok = max == null ? WRITE : !over;
  ok ? pass++ : fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}: ${num(is)} words${max == null ? ", no ceiling yet" : `, ceiling ${num(max)}`}`);
};
console.log(`${num(now.pages)} pages and ${num(now.scripts)} scripts read\n`);
hold("The whole interface", now.total.words, was.total, (n) => { next.total = n; });
/* By area for the reader alone: a string two areas come to share moves to
   another line, which is a gain and must not fail. */
for (const [a, x] of Object.entries(now.areas).sort((p, q) => q[1].words - p[1].words)) console.log(`        ${a}: ${num(x.words)} words in ${num(x.strings)} strings`);
if (WRITE) { writeFileSync(FILE, JSON.stringify(next, null, 2) + "\n"); console.log(`\nwritten: ${FILE}`); } else if (lower) console.log(`\nThe ceiling can go down: WORDS_WRITE=1 GT_ACCOUNTS=1 npm run words, and commit the file`);
if (fail) console.log("\nTake words out, or say them as the site already does (--list shows them all). To raise a ceiling needs the owner's decision: WORDS_RAISE.");
console.log(`\n${num(now.total.strings)} strings. ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
