#!/usr/bin/env node
/* Word chain's words (release quizzes; puzzles/chain.js). Since release
   210 (the owner, November 29, 2026: Word chain refused "eagle"), every
   word of these sources, through chainWordsFrom (lower case, letters with
   a hyphen between them at most, two letters or more, none the word
   filter holds back):

     1. every headword of Webster's Revised Unabridged Dictionary (1913),
        read from the whole text (src/content/dictionary/webster-1913.txt,
        Project Gutenberg ebook #29765, public domain): a line all in
        capitals, letters and hyphens, several headwords joined by "; ";
     2. the headwords Dictionary mode keeps (src/data/dictionary/, as
        scripts/import-webster.mjs wrote them), so no word accepted before
        release 210 is lost;
     3. the site's English word lists in src/data/words/: English 1k, 5k
        and 10k (counted from Tatoeba's sentences, CC BY 2.0 FR), 20k and
        50k (wordfreq by Robyn Speer, CC BY-SA 4.0), English, every word
        (Webster's with those lists and the forms the library's books
        print, CC BY-SA 4.0), advanced vocabulary, uncommon words, long
        words, and the field lists (en-field-*.json). These bring the
        everyday and modern words, plurals and past tenses (eagle,
        children, jumped, pizza, email) that the dictionary has no
        headword for.

   No word form is made by rule: a plural or a past tense counts only
   where a source has it. So the file is shared under CC BY-SA 4.0, as
   English, every word is, and the page credits its sources.

   Written to src/data/quiz/chain-words.json as one string, a word to a
   line, sorted: the page fetches it once a run (/data/quiz/chain-words.json)
   and the account service imports the same file, so the two always
   judge a chain by the same words. check-quizzes holds the file to what
   this script makes.

   Usage: node scripts/build-chain-words.mjs [--check] */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chainWordsFrom } from "../src/assets/js/puzzles/chain.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DICT = join(ROOT, "src/data/dictionary");
const WEBSTER = join(ROOT, "src/content/dictionary/webster-1913.txt");
const WORDS = join(ROOT, "src/data/words");
const OUT = join(ROOT, "src/data/quiz/chain-words.json");

/* The English lists the chain takes, all plain English words. */
const LISTS = ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "en-every", "en-advanced", "en-uncommon", "en-long"];

/* Every headword line of the 1913 text: all capitals, letters and
   hyphens, several joined by "; ". The file has CRLF line ends. */
export function websterHeads(text) {
  const out = [];
  for (const line of String(text).split(/\r?\n/)) {
    if (/^[A-Z][A-Z-]+(?:; [A-Z][A-Z-]+)*$/.test(line)) out.push(...line.split("; "));
  }
  return out;
}

export function buildChainWords() {
  const heads = websterHeads(readFileSync(WEBSTER, "utf8"));
  for (const f of readdirSync(DICT).filter((x) => /^\d+\.json$/.test(x))) {
    /* Only the entries the mode held before release 236 (t: 1): since then it holds every sense, names and phrases among them. */
    for (const e of JSON.parse(readFileSync(join(DICT, f), "utf8"))) if (e && e.t && typeof e.w === "string") heads.push(e.w);
  }
  const fields = readdirSync(WORDS).filter((f) => /^en-field-[a-z]+\.json$/.test(f)).map((f) => f.replace(/\.json$/, "")).sort();
  for (const id of [...LISTS, ...fields]) {
    const j = JSON.parse(readFileSync(join(WORDS, `${id}.json`), "utf8"));
    heads.push(...(Array.isArray(j) ? j : j.words));
  }
  const words = chainWordsFrom(heads);
  return `${JSON.stringify({
    about: "Word chain's words, in lower case, one to a line: every headword of Webster's Revised Unabridged Dictionary (1913), public domain, from Project Gutenberg's text (ebook #29765), with the words of the site's English lists: English 1k to 10k (from Tatoeba's sentences, CC BY 2.0 FR), 20k and 50k (wordfreq by Robyn Speer, CC BY-SA 4.0), English, every word, advanced, uncommon and long words, and the field lists. No word form is made by rule. Made by scripts/build-chain-words.mjs; do not edit by hand.",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    attribution: "the editors of Webster's 1913 by way of Project Gutenberg, Robyn Speer (wordfreq) and the contributors of Tatoeba",
    note: "A changed work: GuerillaType joined these words from its sources, filtered them and put them in alphabetical order. Shared under the same license.",
    count: words.length,
    words: words.join("\n"),
  })}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = buildChainWords();
  if (process.argv.includes("--check")) {
    let now = "";
    try { now = readFileSync(OUT, "utf8"); } catch {}
    if (now !== text) { console.error("build-chain-words: src/data/quiz/chain-words.json is not what its sources make. Run node scripts/build-chain-words.mjs."); process.exit(1); }
    console.log("build-chain-words: up to date.");
  } else {
    writeFileSync(OUT, text);
    console.log(`build-chain-words: ${JSON.parse(text).count} words.`);
  }
}
