/* Build the British spelling map for English word tests
   (src/data/spelling/en-gb.json; Settings > Typing test > British
   spelling, plans/parity.md sections 6 and 12).

     node scripts/build-british-spelling.mjs <path to varcon.txt>

   WHERE THE WORDS COME FROM
   VarCon (Variant Conversion Info) by Kevin Atkinson and Benjamin Titze,
   part of the SCOWL word list project (wordlist.aspell.net), read from
   https://raw.githubusercontent.com/en-wl/wordlist/master/varcon/varcon.txt
   with its README beside it. Its licence is permissive: use, copy,
   modify, distribute and sell, "provided that the above copyright notice
   appears in all copies and that both that copyright notice and this
   permission notice appear in supporting documentation", and the Ispell
   word lists it grew from are under a BSD-style licence that asks for the
   same. THIRD-PARTY-NOTICES.md and /license/ carry all three notices, and
   the map's own file names its source. Nothing is copied from any GPL or
   AGPL source, other typing sites included. Download varcon.txt to a folder of its
   own outside the repository and pass its path; it is not committed.

   WHICH PAIRS ARE KEPT
   Each VarCon line pairs the spellings of one word, tagged by where each
   is preferred: "A" American, "B" British (the -ise spelling, the one the
   owner asked for: organise, colour, centre, travelled). A line gives a
   pair when it has a word tagged plain "A" and a word tagged plain "B".
   An American word is mapped only when every line that names it agrees
   on one British spelling that is not its own. That rule is what keeps
   the words whose spelling depends on the meaning as they are: "check"
   (cheque is only the bank's), "practice" (the noun stays, the verb is
   practise), "program" (a computer's), "draft", "tire", "story", "meter".
   A test is a list of single words with no meaning around them, so a
   word that could go either way stays American. Lines marked rare or
   archaic, "(-)", do not count against a word: "gray" the unit of
   radiation does not stop gray from becoming grey. A word British
   dictionaries spell either way, tagged "B." beside the American "A"
   (among and amongst, learned and learnt), stays as it is. Only clusters
   VarCon marks <verified> are read.

   Kept only for words in the site's English lists (English 1k to 50k
   and English advanced vocabulary), lower case a to z, and never a pair
   whose British spelling the word filter blocks
   (src/assets/js/engine/wordfilter.js): the filter applies to word tests
   in either spelling. scripts/check-input-extras.mjs checks the file. */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";

const ROOT = resolve(".");
const LISTS = ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "en-advanced"];
const OUT = join(ROOT, "src/data/spelling/en-gb.json");

const varconPath = process.argv[2];
if (!varconPath) {
  console.error("Pass the path to a downloaded varcon.txt (see the comment at the top of this file).");
  process.exit(1);
}

const words = new Set();
for (const id of LISTS) {
  const json = JSON.parse(readFileSync(join(ROOT, "src/data/words", `${id}.json`), "utf8"));
  for (const w of Array.isArray(json) ? json : json.words) if (typeof w === "string") words.add(w);
}

const PLAIN = /^[a-z]+$/;
/* American word -> the set of British spellings its lines give. */
const outcomes = new Map();
let verified = false;
for (const raw of readFileSync(varconPath, "utf8").split("\n")) {
  if (raw.startsWith("# ")) { verified = raw.includes("<verified>"); continue; }
  if (!verified || !raw.trim() || raw.startsWith("##")) continue;
  /* "body | usage | -- note  # comment" */
  const noComment = raw.replace(/\s#.*$/, "");
  const [body, ...ann] = noComment.split(" | ");
  if (ann.join(" | ").includes("(-)")) continue;
  let am = null, br = null, even = false;
  for (const part of body.split(" / ")) {
    const at = part.indexOf(": ");
    if (at < 0) continue;
    const tags = part.slice(0, at).trim().split(/\s+/);
    const word = part.slice(at + 2).trim();
    if (tags.includes("A")) { am = word; even = tags.includes("B."); }
    if (tags.includes("B")) br = word;
  }
  /* "B." on the American word: British dictionaries hold the two
     spellings equal (among and amongst, learned and learnt), so there
     is nothing to change. */
  if (even) { am && outcomes.set(am, new Set([am])); continue; }
  if (!am || !br || !PLAIN.test(am) || !PLAIN.test(br)) continue;
  if (!outcomes.has(am)) outcomes.set(am, new Set());
  outcomes.get(am).add(br);
}

const map = {};
for (const [am, set] of [...outcomes].sort((a, b) => a[0].localeCompare(b[0]))) {
  if (set.size !== 1 || !words.has(am)) continue;
  const [br] = set;
  if (br === am || isBlocked(br) || isBlocked(am)) continue;
  map[am] = br;
}

const version = (/Version\s+([0-9.]+)/.exec(readFileSync(join(dirname(varconPath), "README"), "utf8")) || [])[1] || "";
const file = {
  source: `VarCon (Variant Conversion Info)${version ? ` ${version}` : ""}, from SCOWL`,
  sourceUrl: "https://github.com/en-wl/wordlist/tree/master/varcon",
  attribution: "Kevin Atkinson and Benjamin Titze; word lists from Ispell by Geoff Kuenning",
  licence: "VarCon licence (permissive; notices in THIRD-PARTY-NOTICES.md and on /license/)",
  retrieved: new Date().toISOString().slice(0, 10),
  note: "American spelling to British (-ise) spelling, for the words of the English lists whose spelling does not depend on their meaning. Built by scripts/build-british-spelling.mjs.",
  words: map,
};
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(file, null, 1) + "\n");
console.log(`${Object.keys(map).length} words mapped, written to ${OUT}`);
