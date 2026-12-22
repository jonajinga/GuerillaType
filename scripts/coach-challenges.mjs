#!/usr/bin/env node
/* The challenges the coach may name (plans/coach.md, section 5), made
   from the site's own data and never written by hand.

     node scripts/coach-challenges.mjs            writes workers/api/src/coach/challenges.gen.ts
     node scripts/coach-challenges.mjs --check    exits 1 when that file is not current

   The data is src/_data/challenges.js (the catalog behind /data/challenges.json,
   engine/catalog.js). Each entry is { id, name, aim }: the challenge's id
   and name as the page shows them, and an aim of at most 10 words that is
   the front of the challenge's own blurb, cut at a phrase and not mid-way.

   There are far more challenges than a message should carry (one for each
   tier of each ladder). The service gets LIMIT of them, chosen by a rule:

     1. The kinds are the catalog's families, in its own order, except that
        "Numbers, symbols and capitals" is split into its four (numbers,
        punctuation, symbols, capitals), since they ask for different keys.
     2. Each round takes one ladder from each kind that still has one, and
        from that ladder its middle tier, which a typical person can do.
        The file also holds each chosen ladder whole, and the service
        shows a person the tier at or just above their own speed; the
        middle tier is for a summary with no speed in it.
     3. Within a kind the ladders come in a spread order (a golden-ratio
        step through the list), so the first picks sit far apart.
     4. Rounds go on until LIMIT are taken.

   So every kind (speed, distance, accuracy, endurance, consistency, no
   fixing, stopping on an error, a second wind, a language, code, numbers,
   punctuation, symbols, capitals, real texts, your own keys) is in
   before any kind is in twice. A page that is given an id the service does
   not hold still knows it: the page reads the whole list from the site. */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = resolve(ROOT, "workers/api/src/coach/challenges.gen.ts");
export const LIMIT = 40;
export const AIM_WORDS = 10;
/* Words a phrase may not end on. */
const DANGLING = new Set(["a", "an", "the", "at", "with", "and", "or", "for", "of", "to", "in", "on", "by", "than", "from", "as", "is", "are", "if", "it", "until", "when", "so", "that", "then"]);

/* The front of a blurb: its first sentence, cut at most AIM_WORDS words
   in, never ending on a small word, with no closing mark. */
export function aimOf(blurb) {
  const first = String(blurb || "").replace(/\s+/g, " ").trim().split(/(?<=[.!?:])\s/)[0].replace(/[.!?:]+$/, "");
  const words = first.split(" ").filter(Boolean);
  let take = words.slice(0, AIM_WORDS);
  if (words.length > AIM_WORDS) {
    /* Prefer the last comma inside the window. */
    const comma = take.map((w, i) => (/,$/.test(w) ? i : -1)).filter((i) => i >= 3).pop();
    if (comma !== undefined) take = take.slice(0, comma + 1);
    while (take.length > 1 && (DANGLING.has(take[take.length - 1].replace(/[,;]$/, "").toLowerCase()))) take.pop();
  }
  return take.join(" ").replace(/[,;]$/, "");
}

/* A golden-ratio walk through 0..n-1 that visits each index once. */
function spread(n) {
  const out = [], seen = new Set();
  for (let k = 0; out.length < n; k++) {
    let i = Math.floor((((0.5 + k * 0.6180339887498949) % 1) + 1) % 1 * n);
    while (seen.has(i)) i = (i + 1) % n;
    seen.add(i);
    out.push(i);
  }
  return out;
}

export function choose(all, families, limit = LIMIT) {
  const kindOf = (c) => (c.family === "marks" ? c.ladder.split("-").slice(0, 2).join("-") : c.family);
  const kinds = [];
  for (const [id] of families) for (const c of all) if (c.family === id && !kinds.includes(kindOf(c))) kinds.push(kindOf(c));
  const byFamily = kinds.map((id) => {
    const ladders = [];
    for (const c of all) {
      if (kindOf(c) !== id) continue;
      let l = ladders.find((x) => x.id === c.ladder);
      if (!l) ladders.push(l = { id: c.ladder, tiers: [] });
      l.tiers.push(c);
    }
    return { id, ladders, order: spread(ladders.length) };
  });
  const out = [];
  for (let round = 0; out.length < limit; round++) {
    let any = false;
    for (const f of byFamily) {
      if (round >= f.ladders.length || out.length >= limit) continue;
      const l = f.ladders[f.order[round]];
      out.push(l.tiers[Math.floor(l.tiers.length / 2)]);
      any = true;
    }
    if (!any) break;
  }
  return out;
}

export async function entries() {
  const prev = process.cwd();
  process.chdir(ROOT);
  try {
    const all = (await import("../src/_data/challenges.js")).default.filter((c) => c && !c.alias);
    const { CHALLENGE_FAMILIES } = await import("../src/assets/js/engine/catalog.js");
    const row = (c) => ({ id: c.id, name: c.name, aim: aimOf(c.blurb) });
    const chosen = choose(all, CHALLENGE_FAMILIES);
    /* Each chosen challenge's whole ladder, slowest first, with the speed
       each tier asks for, so the service can show the tier that fits the
       person's own speed. */
    const ladders = chosen.map((c) => all.filter((x) => x.ladder === c.ladder && x.goal && Number.isFinite(x.goal.wpm)).sort((a, b) => a.goal.wpm - b.goal.wpm).map((x) => ({ ...row(x), wpm: x.goal.wpm })));
    return { total: all.length, list: chosen.map(row), ladders };
  } finally { process.chdir(prev); }
}

export async function build() {
  const { total, list, ladders } = await entries();
  const rows = list.map((c) => `  ${JSON.stringify(c)},`).join("\n");
  const tiers = ladders.map((l) => `  [\n${l.map((c) => `    ${JSON.stringify(c)},`).join("\n")}\n  ],`).join("\n");
  return `/* Generated by scripts/coach-challenges.mjs from the site's challenges
   (src/_data/challenges.js). Do not edit: run \`node scripts/coach-challenges.mjs\`.
   ${list.length} of the site's ${total}, one for each kind first (see the script). */
export type CoachChallenge = { id: string; name: string; aim: string };

export const COACH_CHALLENGES: CoachChallenge[] = [
${rows}
];

/* The whole ladder of each challenge above, in the same order, slowest
   first: the service shows the tier that fits the person's speed. */
export const COACH_LADDERS: (CoachChallenge & { wpm: number })[][] = [
${tiers}
];
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = await build();
  if (process.argv.includes("--check")) {
    let now = "";
    try { now = readFileSync(OUT, "utf8"); } catch {}
    if (now !== text) { console.error("workers/api/src/coach/challenges.gen.ts is not current: run node scripts/coach-challenges.mjs"); process.exit(1); }
    console.log("challenges.gen.ts is current");
  } else {
    writeFileSync(OUT, text);
    console.log(`wrote ${OUT}`);
  }
}
