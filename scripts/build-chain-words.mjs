#!/usr/bin/env node
/* Word chain's words (release quizzes; puzzles/chain.js): every headword
   of the site's dictionary (Webster's Revised Unabridged Dictionary of
   1913, as scripts/import-webster.mjs wrote it to src/data/dictionary/),
   in lower case, of two letters or more, letters with a hyphen between
   them at most, and none the word filter holds back.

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
const OUT = join(ROOT, "src/data/quiz/chain-words.json");

export function buildChainWords() {
  const heads = [];
  for (const f of readdirSync(DICT).filter((x) => /^\d+\.json$/.test(x))) {
    for (const e of JSON.parse(readFileSync(join(DICT, f), "utf8"))) if (e && typeof e.w === "string") heads.push(e.w);
  }
  const words = chainWordsFrom(heads);
  return `${JSON.stringify({ about: "Word chain's words: the headwords of Webster's Revised Unabridged Dictionary (1913) as the site keeps it, in lower case, one to a line. Made by scripts/build-chain-words.mjs; do not edit by hand.", count: words.length, words: words.join("\n") })}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = buildChainWords();
  if (process.argv.includes("--check")) {
    let now = "";
    try { now = readFileSync(OUT, "utf8"); } catch {}
    if (now !== text) { console.error("build-chain-words: src/data/quiz/chain-words.json is not what the dictionary makes. Run node scripts/build-chain-words.mjs."); process.exit(1); }
    console.log("build-chain-words: up to date.");
  } else {
    writeFileSync(OUT, text);
    console.log(`build-chain-words: ${JSON.parse(text).count} words.`);
  }
}
