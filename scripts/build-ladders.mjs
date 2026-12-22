#!/usr/bin/env node
/* Word ladder's ladders (release 263; puzzles/ladder.js). Made with a
   breadth-first search over Word chain's words (src/data/quiz/
   chain-words.json, the word filter applied there and again here):

     - the steps: every word of the list of four or five letters, a to z
       only, joined to each word as long with one letter changed;
     - the ends: the common words, those of English 5k that the list has
       (the word filter applied);
     - the familiar words: those of English 20k that the list has.

   A pair of ends is kept when its shortest ladder over every word is 3 to
   7 steps, and a ladder of familiar words is as short, so the shortest is
   one a person can find; that ladder is kept with it, as the example the
   card shows. The search is run from every common word, the pairs drawn
   in a fixed order (a seeded shuffle), a share for each length, no word
   an end of more than PER_END ladders, so the file is the same each time
   it is made and the daily ladder (ladderOfDay) moves only when the words
   do.

   Written to src/data/quiz/ladders.json: a ladder a line, its words with
   a space between ("cold cord card ward warm"). The page fetches it with
   the chain's words, and the account service imports both, so the two
   judge a ladder alike. check-ladders holds the file to what this script
   makes and every ladder to its length.

   Usage: node scripts/build-ladders.mjs [--check] */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { wordSet } from "../src/assets/js/puzzles/chain.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHAIN = join(ROOT, "src/data/quiz/chain-words.json");
const WORDS = join(ROOT, "src/data/words");
const OUT = join(ROOT, "src/data/quiz/ladders.json");

export const LENGTHS = [4, 5];
export const MIN_STEPS = 3;
export const MAX_STEPS = 7;
/* How many ladders of each length of shortest ladder. */
export const SHARE = { 3: 260, 4: 300, 5: 240, 6: 140, 7: 60 };
/* No word ends more than this many ladders. */
export const PER_END = 3;

const listOf = (id) => { const j = JSON.parse(readFileSync(join(WORDS, `${id}.json`), "utf8")); return Array.isArray(j) ? j : j.words; };
const ok = (w) => typeof w === "string" && /^[a-z]+$/.test(w) && LENGTHS.includes(w.length) && !isBlocked(w);

/* Each word's neighbors, through buckets: "c?ld" holds cold and cord's kin. */
export function graphOf(words) {
  const buckets = new Map();
  for (const w of words) for (let i = 0; i < w.length; i++) {
    const k = `${w.length}:${w.slice(0, i)}?${w.slice(i + 1)}`;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(w);
  }
  const next = new Map(words.map((w) => [w, []]));
  for (const ws of buckets.values()) if (ws.length > 1) for (const a of ws) for (const b of ws) if (a !== b) next.get(a).push(b);
  for (const v of next.values()) v.sort();
  return next;
}

/* Distances from `start` (and, with `parents`, a way back), at most `max` steps. */
export function bfs(graph, start, max, parents = false) {
  const dist = new Map([[start, 0]]);
  const back = parents ? new Map() : null;
  let frontier = [start];
  for (let d = 1; d <= max && frontier.length; d++) {
    const nextF = [];
    for (const w of frontier) for (const n of graph.get(w) || []) {
      if (dist.has(n)) continue;
      dist.set(n, d);
      if (back) back.set(n, w);
      nextF.push(n);
    }
    frontier = nextF;
  }
  return { dist, back };
}
const pathTo = (back, start, end) => { const p = [end]; while (p[0] !== start) p.unshift(back.get(p[0])); return p; };

/* mulberry32, as the site's other seeded draws. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function buildLadders() {
  const chain = wordSet(JSON.parse(readFileSync(CHAIN, "utf8")));
  const all = [...chain].filter(ok).sort();
  const known = new Set(all);
  const common = [...new Set(listOf("en-5k").filter((w) => ok(w) && known.has(w)))].sort();
  /* The day's ladders are frozen: English 20k was filled from 19,983 words
     to 20,000 on December 22, 2026, and they are drawn from it as it was. */
  const FROZEN_20K = 19983;
  const familiar = [...new Set(listOf("en-20k").slice(0, FROZEN_20K).filter((w) => ok(w) && known.has(w)))].sort();
  const gAll = graphOf(all);
  const gFam = graphOf(familiar);
  const commonSet = new Set(common);
  const pairs = [];
  for (const a of common) {
    const far = bfs(gAll, a, MAX_STEPS);
    const near = bfs(gFam, a, MAX_STEPS, true);
    for (const [b, d] of far.dist) {
      if (b <= a || !commonSet.has(b) || d < MIN_STEPS) continue;
      if (near.dist.get(b) !== d) continue;
      pairs.push(pathTo(near.back, a, b));
    }
  }
  /* A fixed draw: shuffled from one seed, then taken a share for each
     length, no word ending too many. */
  const rand = seeded(263);
  for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
  const taken = [];
  const left = { ...SHARE };
  const ends = new Map();
  for (const p of pairs) {
    const steps = p.length - 1;
    if (!(left[steps] > 0)) continue;
    const a = p[0], b = p[p.length - 1];
    if ((ends.get(a) || 0) >= PER_END || (ends.get(b) || 0) >= PER_END) continue;
    ends.set(a, (ends.get(a) || 0) + 1);
    ends.set(b, (ends.get(b) || 0) + 1);
    left[steps]--;
    /* Half the ladders climb the other way, so neither end is always the earlier word. */
    taken.push(rand() < 0.5 ? p : [...p].reverse());
  }
  return {
    text: `${JSON.stringify({
      about: "Word ladder's ladders, one a line, its words with a space between: from the first word to the last, a letter at a time, each step a word of Word chain's list. The shortest ladder of each pair, found by a breadth-first search over that list; this one climbs on common words. Made by scripts/build-ladders.mjs from src/data/quiz/chain-words.json and the site's English lists; do not edit by hand.",
      licence: "CC BY-SA 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      note: "Drawn from Word chain's words, which are shared under CC BY-SA 4.0 (see chain-words.json), so these are too.",
      count: taken.length,
      ladders: taken.map((p) => p.join(" ")),
    }, null, 1)}\n`,
    stats: { words: all.length, common: common.length, familiar: familiar.length, pairs: pairs.length, taken: taken.length, left },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { text, stats } = buildLadders();
  if (process.argv.includes("--check")) {
    let now = "";
    try { now = readFileSync(OUT, "utf8"); } catch {}
    if (now !== text) { console.error("build-ladders: src/data/quiz/ladders.json is not what its sources make. Run node scripts/build-ladders.mjs."); process.exit(1); }
    console.log("build-ladders: up to date.");
  } else {
    writeFileSync(OUT, text);
    console.log(`build-ladders: ${stats.taken} ladders from ${stats.pairs} pairs (${stats.words} words, ${stats.common} common, ${stats.familiar} familiar).`, JSON.stringify(stats.left));
  }
}
