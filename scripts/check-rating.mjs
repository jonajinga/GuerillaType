#!/usr/bin/env node
/* check-rating: the rating, rebuilt (release 578; plans/rating-and-competition.md, P1).

   Node (always):
     A. The worked numbers of the plan: a run's points from its speed,
        the text's difficulty and its length (the table under "Points for
        one run"); the weights of the places (0.97 a place, never under a
        hundredth, 33.99 over 250); the ratings of 250, 120, 50 and 20
        runs of 67 points; the caps (250 runs, 75 of a kind, 15 of
        15-second tests); the place ("12th of 19" under 30 people, then
        "top 8%").
     B. The rated boards and their kinds, and that a library board takes
        a plain letter for an accented one (release 573, the base the
        rating trusts).
     C. The words: the guide, the privacy page and the Rating page say
        the same rules, and no word of a tier is left on them.
     D. The rated dialogue pool (P6, engine/ranked-dialogue.js): 400
        passages of each length, every character typeable, each id a
        passage of its work and its text the work's own, the file frozen
        (count, ends and checksum pinned), and none left out by the read.
     E. The rated songs pool (P7, engine/ranked-songs.js): 400 stanzas
        of each length, every character typeable, each id a verse of its
        song and its text the song's own, none left out by the read, the
        first id, the last id and the checksum pinned (the pool is not
        frozen until the read is done).
     F. The rated long facts batches (P8, engine/ranked-facts/), each:
        its facts are exactly the signed batch's, in order, as the site
        builds them; every text typeable; the board rates as Long facts
        and the seed picks the fact; the file pinned by its first id,
        its last id and its checksum.

   Build (with _site): the page is built only with accounts.

   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself): signed out, the season's list and the rule; signed in, your
   rating large, your place under it, your runs and a row for each kind.

     node scripts/check-rating.mjs
     BASE_URL=http://127.0.0.1:8765 node scripts/check-rating.mjs */

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BEST_RUNS, KIND_CAP, SHORT_CAP, RATED_KINDS, blendDifficulty, countedRuns, observeDifficulty, isFreshBoard, isRatedBoard, isShortBoard, kindOf,
  lengthFactor, perRunAverage, placeText, placeWeight, priorOf, ratingOf, ratingByDay, ratingRunLine, raceKindOf, runPoints,
} from "../src/assets/js/engine/rating.js";
import { boardPlainLetters, rankedText, useRankedDialogue, useRankedQuotes, useRankedFacts, useRankedSongs } from "../src/assets/js/engine/ranked.js";
import QUOTES from "../src/assets/js/engine/ranked-quotes.js";
import DIALOGUE from "../src/assets/js/engine/ranked-dialogue.js";
import { dialoguePieces } from "../src/assets/js/engine/dialogue.js";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { workExchanges } from "./lib/dialogue.mjs";
import { readLeftOut } from "./lib/rated-dialogue-left-out.mjs";
import SONGS from "../src/assets/js/engine/ranked-songs.js";
import { readLeftOut as readSongsLeftOut } from "./lib/rated-songs-left-out.mjs";
import ALL_FACTS from "../src/assets/js/engine/ranked-facts/all.js";
import { FACT_BATCHES, FACT_BOARDS } from "../src/assets/js/engine/ranked-facts/batches.js";
import { batchNames, buildTopics, signOff } from "./import-long-facts.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
useRankedQuotes(QUOTES);
useRankedDialogue(DIALOGUE);
useRankedSongs(SONGS);
for (const [batch, list] of Object.entries(ALL_FACTS)) useRankedFacts(batch, list);

/* The sentence the Rating page shows to everyone (the plan, P1). */
const RULE = "Your best 250 runs count. Each counts a little less than the one before it, and none counts less than a hundredth.";

console.log("\n## A. The worked numbers");
{
  /* The table under "Points for one run": speed, characters, the
     difficulty the plan's script measured (to more places than the table
     shows), and the points. The two quotes' difficulty is measured here
     from the text itself. */
  const failure = rankedText("q-anthony-failure", 0);
  const aurelius = rankedText("q-aurelius-what-is-my-ruling-faculty-now-to-me-and", 0);
  const dF = priorOf(failure), dA = priorOf(aurelius);
  chk(failure === "Failure is impossible." && dF.toFixed(2) === "1.02" && runPoints({ wpm: 80, d: dF, chars: 22 }) === 65.8,
    "a short quote, \"Failure is impossible.\", 22 characters, D 1.02, at 80 wpm: 65.8 points", `${dF} ${runPoints({ wpm: 80, d: dF, chars: 22 })}`);
  /* The text's difficulty measures 0.9753, which shows as 0.98 and
     makes 60.8 (the plan's table said 60.9 until release 579). */
  chk(Array.from(aurelius).length === 272 && dA.toFixed(2) === "0.98" && runPoints({ wpm: 70, d: dA, chars: 272 }) === 60.8,
    "a long quote (Marcus Aurelius, 272 characters), D 0.98, at 70 wpm: 60.8 points", `${dA} ${runPoints({ wpm: 70, d: dA, chars: 272 })}`);
  const rows = [[72, 360, 0.963, 63.8], [85, 106, 0.973, 69.1], [60, 300, 1.098, 59.3]];
  chk(rows.every(([w, c, d, p]) => runPoints({ wpm: w, d, chars: c }) === p),
    "60 s English (360 characters, 72 wpm), 15 s (106, 85 wpm), punctuation and numbers (300, 60 wpm): 63.8, 69.1 and 59.3", rows.map(([w, c, d]) => runPoints({ wpm: w, d, chars: c })).join());
  chk(Math.abs(lengthFactor(22) - 0.8073) < 1e-4 && lengthFactor(600) === 1 && lengthFactor(6000) === 1 && Math.abs(lengthFactor(0) - 0.8) < 1e-12,
    "the length factor: 1 - 0.2 x (1 - characters / 600), whole from 600 characters");
  chk(priorOf("SELECT NAME FROM USERS WHERE ID = 1 AND ROLE = 'ADMIN' ORDER BY NAME;".repeat(4)) <= 1.4 && priorOf("a".repeat(400)) >= 0.8,
    "a text's difficulty is held between 0.80 and 1.40");
  chk(priorOf("“Don’t,” she said — café.") === priorOf("\"Don't,\" she said - cafe."),
    "a curly quote, a dash and an accented letter cost what their plain keys cost");

  chk(placeWeight(1) === 1 && placeWeight(2) === 0.97 && placeWeight(10).toFixed(2) === "0.76" && placeWeight(60).toFixed(2) === "0.17" && placeWeight(100).toFixed(2) === "0.05",
    "the best run counts in full, the second 0.97, the tenth 0.76, the sixtieth 0.17, the hundredth 0.05");
  /* The per-run average Race now matches by (P5): the rating over the weights of the runs it counts. */
  let w10 = 0;
  for (let n = 1; n <= 10; n++) w10 += placeWeight(n);
  chk(perRunAverage(0, 10) === null && perRunAverage(500, 0) === null && perRunAverage(NaN, 3) === null && perRunAverage(500, 1) === 500,
    "no rating or no runs has no per-run average; one run's is its points");
  chk(Math.abs(perRunAverage(600, 10) - 600 / w10) < 1e-9 && Math.abs(perRunAverage(80 * (1 + 0.97 + 0.97 ** 2), 3) - 80) < 1e-9,
    "the per-run average is the rating over the sum of the place weights, so a typist with few runs is not matched low");
  chk(placeWeight(152) > 0.01 && placeWeight(153) === 0.01 && placeWeight(250) === 0.01, "from the 153rd run on, each counts a hundredth");
  let sum = 0, ten = 0, fifty = 0, tail = 0;
  for (let n = 1; n <= 250; n++) { const w = placeWeight(n); sum += w; if (n <= 10) ten += w; if (n <= 50) fifty += w; if (n > 150) tail += w; }
  chk(sum.toFixed(2) === "33.99" && (ten / sum * 100).toFixed(1) === "25.8" && (fifty / sum * 100).toFixed(1) === "76.7" && (tail / sum * 100).toFixed(1) === "2.9",
    "the weights of 250 places add to 33.99; the best ten carry 25.8%, the best fifty 76.7%, runs 151 to 250 2.9%", `${sum} ${ten / sum} ${fifty / sum} ${tail / sum}`);
  const kinds = ["quotes", "tests", "pn", "code"];
  const full = (n) => ratingOf(Array.from({ length: n }, (_, i) => ({ points: 67, kind: kinds[i % 4] }))).rating;
  {
    /* The season's line: the rating at the end of each day typed, oldest first, whatever order the runs come in. */
    const r = (points, at, kind = "quotes") => ({ points, kind, at });
    const runs = [r(60, "2026-12-03T10:00:00.000Z"), r(80, "2026-12-01T09:00:00.000Z"), r(70, "2026-12-03T22:00:00.000Z", "tests"), r(0, "2026-12-04T00:00:00.000Z")];
    const line = ratingByDay(runs);
    chk(JSON.stringify(line) === JSON.stringify([["2026-12-01", 80], ["2026-12-03", ratingOf(runs).rating]]) && ratingByDay([]).length === 0 && line[1][1] === Math.round(80 + 70 * 0.97 + 60 * 0.97 * 0.97),
      "the season's line is the rating at the end of each day a counted run was typed, oldest first, and ends at the rating", JSON.stringify(line));
  }
  chk([250, 120, 50, 20].map(full).join() === "2277,2176,1746,1019", "250 runs at 67 points make 2,277; 120 make 2,176; 50 make 1,746; 20 make 1,019", [250, 120, 50, 20].map(full).join());

  chk(BEST_RUNS === 250 && KIND_CAP === 75 && SHORT_CAP === 15, "the caps: 250 runs, 75 of one kind, 15 of 15-second tests");
  const one = countedRuns(Array.from({ length: 300 }, () => ({ points: 50, kind: "quotes" })));
  const shorts = countedRuns(Array.from({ length: 40 }, () => ({ points: 90, kind: "tests", short: true })));
  const four = countedRuns(kinds.flatMap((k) => Array.from({ length: 80 }, () => ({ points: 50, kind: k }))));
  chk(one.length === 75 && shorts.length === 15 && four.length === 250, "one kind gives at most 75, 15-second tests at most 15, and four kinds fill 250", `${one.length} ${shorts.length} ${four.length}`);

  chk(placeText(12, 19) === "12th of 19" && placeText(29, 29) === "29th of 29" && placeText(8, 100) === "top 8%" && placeText(1, 30) === "top 4%" && placeText(1, 5000) === "top 1%" && placeText(0, 10) === "",
    "the place: \"12th of 19\" under 30 people, then \"top 8%\", rounded up, top 1% at best");

  /* The rated run's line on the results card (plans/race-and-replay-polish.md, S1). */
  const lines = [
    ratingRunLine({ added: 14, runPlace: 12, improved: true }),
    ratingRunLine({ added: 66, runPlace: 1, improved: true }),
    ratingRunLine({ added: 0, runPlace: 260, improved: true }),
    ratingRunLine({ added: 0, runPlace: null, improved: false }),
    ratingRunLine(null),
  ];
  chk(lines[0] === "+14 to your rating, your 12th best run." && lines[1] === "+66 to your rating, your best run."
    && lines[2] === "Your 260th best run. It adds less than a point to your rating."
    && lines[3] === "Your earlier run of this text scored more." && lines[4] === "",
    "the rated run's line: \"+14 to your rating, your 12th best run.\"", lines.join(" | "));
  chk(/ratingRunLine\(res\.rating\)/.test(read("src/assets/js/pages/ranked-run.js")), "the ranked run's card draws the line from the service's answer");
}

{
  /* Release 580: what results say. Two typists, five plain texts each,
     and a text both type at two thirds of their speed: it reads 1.5
     hard, and with two runs its difficulty moves a little toward that. */
  const seen = [];
  for (const [user, base] of [["a", 60], ["b", 90]]) {
    for (let i = 0; i < 5; i++) seen.push({ user, unit: `t${i}`, fresh: false, wpm: base, prior: 1, d: 1 });
    seen.push({ user, unit: "hard", fresh: false, wpm: base * 2 / 3, prior: 1, d: 1 });
  }
  const o = observeDifficulty(seen).get("hard");
  chk(o.n === 2 && Math.abs(o.observed - 1.5) < 1e-9 && Math.abs(blendDifficulty(1, 2, 1.5) - 28 / 27) < 1e-12 && blendDifficulty(1, 25, 1.5) === 1.25 && blendDifficulty(1, 1e4, 9) === 1.6 && blendDifficulty(1, 1e4, 0.1) === 0.7,
    "results correct a difficulty: D = (n x observed + 25 x prior) / (n + 25), held between 0.70 and 1.60");
  const few = observeDifficulty(seen.filter((r) => r.unit === "hard" || r.unit === "t0"));
  chk(few.size === 0, "a typist with fewer than five rated runs teaches nothing");
}

console.log("\n## B. The rated boards");
{
  chk(RATED_KINDS.map((k) => k.name).join() === "Quotes and passages,Dialogue,Long facts,Songs,Tests,Punctuation and numbers,Code,Races and duels", "the kinds rated so far: Quotes and passages, Dialogue, Long facts, Songs, Tests, Punctuation and numbers, Code, and Races and duels (release 579, P5; dialogue, P6; songs, P7; long facts, P8)", RATED_KINDS.map((k) => k.name).join());
  chk(raceKindOf("words-50") === "races" && raceKindOf("daily") === "races" && raceKindOf("quote-short") === "races" && raceKindOf("q-anthony-failure") === "races" && raceKindOf("weekly") === "races"
    && raceKindOf("words-10") === null && raceKindOf("words-25") === null && raceKindOf("words-100") === null && raceKindOf("") === null,
    "a race or a duel is rated on the texts a board rates, as Races and duels, and on no other (P5)");
  const quotes = ["quote-short", "quote-medium", "quote-long", "year", "q-anthony-failure"];
  chk(quotes.every((b) => kindOf(b) === "quotes") && kindOf("weekly") === "tests", "the quote boards, a quote's own board and the year's text are quotes and passages; the Weekly is a test");
  const tests = ["time-15", "time-60", "words-50", "daily", "hour", "time-15-pl", "time-60-de", "words-50-ru", "daily-pl"];
  chk(tests.every((b) => kindOf(b) === "tests"), "15 seconds, 60 seconds, 50 words, the Daily and the weekly hour are tests, in every language", tests.filter((b) => kindOf(b) !== "tests").join());
  const dlg = ["dialogue-short", "dialogue-medium", "dialogue-long"];
  chk(dlg.every((b) => kindOf(b) === "dialogue" && isRatedBoard(b) && raceKindOf(b) === "races" && !isFreshBoard(b) && boardPlainLetters(b)), "the three dialogue boards are rated, each run of one a fixed text, as the kind Dialogue", dlg.filter((b) => kindOf(b) !== "dialogue").join());
  chk(dlg.every((b, i) => rankedText(b, 7).length > 0 && rankedText(b, 7) === DIALOGUE[["short", "medium", "long"][i]][7 % 400].text), "a dialogue board's seed picks a passage of the pool, the seed modulo 400");
  chk(kindOf("song") === "songs" && isRatedBoard("song") && raceKindOf("song") === "races" && !isFreshBoard("song") && boardPlainLetters("song"), "the song board is rated, each run of one a fixed text, as the kind Songs");
  chk(rankedText("song", 7) === SONGS[7].text && rankedText("song", 1207) === SONGS[7].text, "the song board's seed picks a stanza of the pool, the seed modulo 1,200");
  chk(FACT_BOARDS.every((b) => kindOf(b) === "longfacts" && isRatedBoard(b) && raceKindOf(b) === "races" && !isFreshBoard(b) && boardPlainLetters(b)), "each long facts board is rated, each run of one a fixed text, as the kind Long facts");
  chk(FACT_BATCHES.every(([b]) => rankedText(`fact-${b}`, 7) === ALL_FACTS[b][7].text && rankedText(`fact-${b}`, 7 + ALL_FACTS[b].length) === ALL_FACTS[b][7].text), "a long facts board's seed picks a fact of its own batch, the seed modulo the batch's size");
  chk(kindOf("time-60-pn") === "pn" && kindOf("time-60-pn-pl") === "pn" && kindOf("code-js") === "code" && kindOf("code-sql") === "code", "punctuation and numbers, and each code list, are kinds of their own");
  const unrated = ["time-30", "time-120", "words-10", "words-25", "words-100", "time-600", "time-30-pl", "q-no-such-quote", ""];
  chk(unrated.every((b) => !isRatedBoard(b)), "a board outside the rated kinds is not rated", unrated.filter(isRatedBoard).join());
  chk(isFreshBoard("time-60") && isFreshBoard("words-50") && !isFreshBoard("quote-short") && !isFreshBoard("daily") && !isFreshBoard("weekly") && isShortBoard("time-15") && !isShortBoard("time-60"),
    "a test that draws fresh words makes each run its own text; 15-second tests are counted for their cap");
  chk([...quotes, "weekly"].every((b) => boardPlainLetters(b)), "every rated library board takes a plain letter for an accented one (release 573)");
  const verify = read("src/assets/js/engine/verify.js");
  chk(/const plainLetters = boardPlainLetters\(board\);/.test(verify), "and the replay takes that rule from the board, never the caller");
  const ts = read("workers/api/src/lb/rating.ts");
  chk(/recordRated\(env: Env, userId: string, r: RatedRun/.test(ts) && /runPoints\(\{ wpm: r\.wpm, d, chars: r\.chars \}\)/.test(ts) && /ratingOf\(runs\)/.test(ts),
    "the account service works points and ratings out with engine/rating.js, from its own replay");
  chk(/text_difficulty/.test(read("workers/api/migrations/0102_rating_v2.sql")) && /rating_runs/.test(read("workers/api/migrations/0102_rating_v2.sql")), "migration 0102 keeps each run and each text's difficulty");
}

console.log("\n## C. The words");
{
  const squash = (s) => s.replace(/\s+/g, " ");
  const guide = squash(read("src/_includes/partials/guide/rating.md"));
  const njk = read("src/rating.njk");
  const priv = squash(read("src/privacy.md"));
  chk(guide.includes(RULE) && njk.includes(RULE), "the guide and the Rating page say the rule in the same words", RULE);
  chk(guide.includes('"Failure is impossible." has a difficulty of 1.02 and 22 characters, so a run of it at 80 wpm earns 65.8 points.') && guide.includes("50 runs of 67 points make a rating of 1,746, and 250 of them make 2,277."),
    "the guide's examples are the numbers pinned above");
  chk(guide.includes('"12th of 19"') && guide.includes('"top 8%"') && guide.includes("Until 30 people have one"), "the guide says how a place reads");
  chk(guide.includes("At most 75 of the 250 runs can be of one kind, and at most 15 can be 15-second tests"), "the guide says both caps");
  chk(guide.includes("Once a text has about 25 such runs, they weigh as much as its characters do, and a difficulty is held between 0.70 and 1.60.") && guide.includes("between Mondays a rating moves only by new runs. When a season ends, its ratings and places are frozen"),
    "the guide says how results correct a difficulty, each Monday, and that a season freezes (release 580)");
  chk(/id="rating-season"[^>]*hidden/.test(njk) && /data-season="last"/.test(njk) && /seg\.hidden = !previous/.test(read("src/assets/js/pages/rating-boot.js")), "This season and Last season, shown once a season has closed");
  chk(guide.includes("**Tests:** 15 seconds, 60 seconds, and 50 words, in every language, the Daily, the Weekly challenge, and the weekly hour."), "the guide lists the rated tests");
  chk(priv.includes("your best run on it: its board, layout, speed, accuracy, length, difficulty, points, and time, and the rating worked out from them."), "the privacy page says what the rating keeps");
  const words = [guide, njk, read("src/assets/js/pages/rating-boot.js"), read("src/u.njk"), read("src/assets/js/pages/u-boot.js"), priv.match(/\*\*The rating\.\*\*[^\n]*/)?.[0] || ""];
  chk(words.every((w) => !/\btiers?\b/i.test(w.replace(/\{#[\s\S]*?#\}/g, "").replace(/\/\*[\s\S]*?\*\//g, ""))), "no word of a tier is left on the rating's pages");
  const boot = read("src/assets/js/pages/rating-boot.js");
  chk(/id="rating-best-h"/.test(njk) && /verifiedMark\(\)/.test(boot) && /said\.textContent = ", verified"/.test(boot) && (boot.match(/verifiedMark\(\)/g) || []).length === 1,
    "Your best runs says Verified once, at the head of the list, and each row's spoken label ends \", verified\" (P3)");
  const lbBoot = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/isRatedBoard\(String\(b\)\.split\("~"\)\[0\]\)/.test(lbBoot) && /span\("visually-hidden", ", verified"\)/.test(lbBoot) && (lbBoot.match(/verifiedMark\(\{ link: false \}\)/g) || []).length === 1,
    "a rated board's page says Verified once beside the heading, as words with no link, and each row's spoken label ends \", verified\" (P3)");
  chk(/whole\(d\.points\)/.test(boot) && /sentence\(d\.placeText\)/.test(boot) && /paintKinds\(d\.kinds\)/.test(boot), "the page draws the service's rating, place and kinds");
  chk(/permalink: on \? "\/rating\/" : false/.test(read("src/rating.11tydata.js")), "the page is built only with accounts");
}

console.log("\n## D. The rated dialogue pool");
{
  /* The pool is frozen once the owner's read is done (scripts/
     build-ranked-dialogue.mjs, FROZEN). Until then these three change
     with each read and are set again from the build's last line. */
  const FIRST = "the-giants-heart.0.170", LAST = "michael-strogoff.29.69";
  const SHA = "b4eb388b168f49dcac85e6c458a4b384e1f6f6148a34bbef9259a7d68778b831";
  const bands = [["short", 0, 250], ["medium", 250, 500], ["long", 500, 901]];
  const all = bands.flatMap(([b]) => DIALOGUE[b]);
  chk(bands.every(([b]) => DIALOGUE[b].length === 400) && Object.keys(DIALOGUE).join() === "short,medium,long", "400 passages of each length: short, medium and long", bands.map(([b]) => DIALOGUE[b].length).join());
  chk(bands.every(([b, lo, hi]) => DIALOGUE[b].every((e) => e.text.length >= lo && e.text.length < hi)), "each is of the length its list names: under 250, 250 to under 500, 500 to 900 characters",
    bands.flatMap(([b, lo, hi]) => DIALOGUE[b].filter((e) => e.text.length < lo || e.text.length >= hi).map((e) => e.id)).slice(0, 3).join());
  chk(all.every((e) => typedOk(e.text) && !/\n/.test(e.text) && !/^ | $|  /.test(e.text) && !e.text.includes("\u2026")), "every character is typeable (typedOk, as the rated quotes), single spaces, no line break, no ellipsis glyph",
    all.filter((e) => !typedOk(e.text)).slice(0, 3).map((e) => e.id).join());
  chk(new Set(all.map((e) => e.id)).size === 1200 && new Set(all.map((e) => e.text)).size === 1200, "no id and no text twice");
  /* Each id is a passage of its own work, and its text the work's. */
  const bySlug = new Map();
  for (const e of all) bySlug.set(e.slug, [...(bySlug.get(e.slug) || []), e]);
  const lost = [], moved = [];
  for (const [slug, list] of bySlug) {
    const file = ["books", "stories"].map((d) => join(ROOT, "src/data", d, `${slug}.json`)).find(existsSync);
    if (!file) { lost.push(`${slug}: no work`); continue; }
    const work = JSON.parse(readFileSync(file, "utf8"));
    const have = new Set(workExchanges(work).exchanges.flatMap((x) => x.parts.map((pt) => `${slug}.${x.c}.${pt.p}${pt.k ? `:${pt.k}` : ""}`)));
    for (const e of list) {
      const m = /^(.+)\.(\d+)\.(\d+)(?::(\d+))?$/.exec(e.id);
      if (!m || m[1] !== slug || !have.has(e.id)) { lost.push(e.id); continue; }
      const paras = (work.chapters[Number(m[2])].paragraphs || []).map((p) => String(p.text || ""));
      /* The paragraphs it spans are not stored; the text must begin the
         paragraph its id names, or the piece of it (the first piece has
         no ":k" in its id, engine/dialogue.js dialogueIdOf). */
      const para = paras[Number(m[3])] || "";
      const first = m[4] != null ? dialoguePieces(para)[Number(m[4])] : e.text.startsWith(para) ? para : dialoguePieces(para)[0];
      if (!first || !e.text.startsWith(first) || e.title !== work.title || e.author !== work.author) moved.push(e.id);
    }
  }
  chk(lost.length === 0, "every id is a passage of its book or story in the dialogue data", lost.slice(0, 3).join(", "));
  chk(moved.length === 0, "every text is its work's own words, and its title and author are the work's", moved.slice(0, 3).join(", "));
  const left = readLeftOut();
  chk(!all.some((e) => left.has(e.id)), `none of the ${left.size} passages left out by the read is in the pool (notes/rated-dialogue-left-out.md)`, all.filter((e) => left.has(e.id)).map((e) => e.id).join(", "));
  const sha = createHash("sha256").update(JSON.stringify(Object.fromEntries(bands.map(([b]) => [b, DIALOGUE[b]])))).digest("hex");
  chk(DIALOGUE.short[0].id === FIRST && DIALOGUE.long[399].id === LAST && sha === SHA, "the file is the frozen pool: its first and last ids and its checksum are pinned", `${DIALOGUE.short[0].id} ${DIALOGUE.long[399].id} ${sha}`);
}

console.log("\n## E. The rated songs pool");
{
  /* The pool is frozen once the owner's read is done (scripts/
     build-ranked-songs.mjs, FROZEN). Until then these three change
     with each build and are set again from its last lines. */
  const FIRST = "the-rose-of-england.0.9", LAST = "now-winter-nights-enlarge.0.0";
  const SHA = "8fece65898d928f0aad46e54ffd0e3404a82710c739b138e5c4dc122e2216fc9";
  /* The long band's floor is 290, not the 400 the owner decided: the
     songs hold 97 distinct stanzas of 400 to 600 (build-ranked-songs.mjs). */
  const bands = [["short", 120, 250], ["medium", 250, 290], ["long", 290, 601]];
  chk(Array.isArray(SONGS) && SONGS.length === 1200, "1,200 stanzas in one list", String(SONGS.length));
  chk(bands.every(([, lo, hi], i) => SONGS.slice(i * 400, i * 400 + 400).every((e) => e.text.length >= lo && e.text.length < hi)), "400 of each length in order: short 120 to under 250, medium 250 to under 290, long 290 to 600 characters",
    SONGS.filter((e, i) => { const [, lo, hi] = bands[Math.floor(i / 400)]; return e.text.length < lo || e.text.length >= hi; }).slice(0, 3).map((e) => e.id).join());
  chk(SONGS.every((e) => typedOk(e.text) && !/\n/.test(e.text) && !/^ | $|  /.test(e.text) && !e.text.includes("\u2026")), "every character is typeable (typedOk), single spaces, no line break, no ellipsis glyph",
    SONGS.filter((e) => !typedOk(e.text)).slice(0, 3).map((e) => e.id).join());
  chk(new Set(SONGS.map((e) => e.id)).size === 1200 && new Set(SONGS.map((e) => e.text)).size === 1200, "no id and no text twice");
  /* Each id is a verse of its own song, and its text the song's. */
  const songsById = new Map();
  for (let n = 0; n < 16; n++) for (const s of Object.values(JSON.parse(read(`src/data/songs/${n}.json`)))) songsById.set(s.id, s);
  const lostS = [], movedS = [];
  for (const e of SONGS) {
    const m = /^(.+)\.(\d+)\.(\d+)$/.exec(e.id);
    const s = m && songsById.get(m[1]);
    const p = s && s.chapters[Number(m[2])] && s.chapters[Number(m[2])].paragraphs[Number(m[3])];
    if (!p || e.song !== m[1]) { lostS.push(e.id); continue; }
    if (p.text.split("\n").join(" ") !== e.text || e.title !== s.title || e.writers !== s.writer || e.year !== s.year) movedS.push(e.id);
  }
  chk(lostS.length === 0, "every id is a verse of its song in the songs' data", lostS.slice(0, 3).join(", "));
  chk(movedS.length === 0, "every text is its song's own words, and its title, writers and year are the song's", movedS.slice(0, 3).join(", "));
  const leftS = readSongsLeftOut();
  chk(!SONGS.some((e) => leftS.has(e.id)), `none of the ${leftS.size} stanzas left out by the read is in the pool (notes/rated-songs-left-out.md)`, SONGS.filter((e) => leftS.has(e.id)).map((e) => e.id).join(", "));
  const shaS = createHash("sha256").update(JSON.stringify(SONGS)).digest("hex");
  chk(SONGS[0].id === FIRST && SONGS[1199].id === LAST && shaS === SHA, "the file is the pool as built: its first and last ids and its checksum are pinned (frozen once the read is done)", `${SONGS[0].id} ${SONGS[1199].id} ${shaS}`);
}

/* First id, last id and checksum of each batch, as build-ranked-facts.mjs
   printed them. A batch is frozen, so a line here is never changed, but
   while no run stands on any board of facts. Twice that was so: space-1
   was written again on December 22, 2026, to correct five facts
   (notes/long-facts/space-1.md), and all nine on December 26, 2026, when
   every fact in them was read at its source (notes/fifty-live-facts.md).
   The coordinating session counted the live service's runs each time. */
const FACT_PINS = {
  "space-1": ["lf-space-0001", "lf-space-0050", "d78318fdc37cee39de997703059676b7d00b4a10153152845dc075f5b27dd7b3"],
  "earth-1": ["lf-earth-0001", "lf-earth-0050", "539e5de5b6bfa5d9b108dd7f6709b096c39e2e2bbef51b465d6576b1d7718c25"],
  "flight-1": ["lf-flight-0001", "lf-flight-0050", "8f94b692633795c74ebaf97944eb2155d61411ff518c122477106c086abc10e4"],
  "animals-1": ["lf-animals-0001", "lf-animals-0050", "5d1c910a26e4034bc6a7478310a02946699cd2a52f8f4a10f6a3f122cd71b031"],
  "history-1": ["lf-history-0001", "lf-history-0050", "8f7926c4966c74c1e0e73e344d3a5b0aa9e52af80aabb8a22a4709896c9e2609"],
  "oceans-1": ["lf-oceans-0001", "lf-oceans-0050", "9a59feb915f4343a4affdd7679af32f2ba4d5906e649285bb0f7912bcdb50011"],
  "plants-1": ["lf-plants-0001", "lf-plants-0050", "7bd37510e637f23e2b1dc259f7fe50b16043132234f438a0a5698993a0084e3d"],
  "inventions-1": ["lf-inventions-0001", "lf-inventions-0050", "8f3a7517e4e1491e37d36fc2b1b4503d7c98a55d4fbe25f61ceac0f996116894"],
  "arts-1": ["lf-arts-0001", "lf-arts-0050", "7e72286a0029c1ac475f6351a0ecad36d5dcd1567a7111925538a19e6788a130"],
};
chk(FACT_BATCHES.map(([b]) => b).join() === Object.keys(ALL_FACTS).join() && FACT_BATCHES.map(([b]) => b).join() === Object.keys(FACT_PINS).join(), "every rated batch is listed (batches.js), loaded (all.js) and pinned here");
for (const [batch] of FACT_BATCHES) {
  console.log(`\n## F. The rated long facts batch ${batch}`);
  const FACTS = ALL_FACTS[batch];
  /* A batch is frozen once the owner has signed off its sample
     (scripts/build-ranked-facts.mjs): its board replays stored proofs
     against these texts, so the three pins below never move. */
  const [FIRST, LAST, SHA] = FACT_PINS[batch] || [];
  chk(batchNames().includes(batch) && signOff(batch).ok, `the batch is the owner's signed one (notes/long-facts/${batch}.md)`);
  /* The facts as the site builds them from the signed batch, in id order. */
  const built = {};
  for (const shard of Object.values(buildTopics([batch]))) Object.assign(built, shard);
  const want = Object.values(built).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  chk(Array.isArray(FACTS) && FACTS.length >= 40 && FACTS.length <= 50 && FACTS.length === want.length, "40 to 50 facts in one list (a set was fifty, less those cut on December 26, 2026)", String(FACTS.length));
  const strayedF = FACTS.filter((e, i) => {
    const w = want[i];
    return !w || e.id !== w.id || e.text !== w.text || e.topic !== w.topic || e.band !== w.band
      || e.source.title !== w.source.title || e.source.publisher !== w.source.publisher || e.source.url !== w.source.url
      || Object.keys(e).join() !== "id,topic,band,text,source" || Object.keys(e.source).join() !== "title,publisher,url";
  }).map((e) => e.id);
  chk(strayedF.length === 0, "the facts are exactly the signed batch's, in id order, each with its topic, band, text and source", strayedF.slice(0, 3).join());
  chk(FACTS.every((e) => typedOk(e.text) && !/\n/.test(e.text) && !/^ | $|  /.test(e.text)), "every character is typeable (typedOk), single spaces, no line break",
    FACTS.filter((e) => !typedOk(e.text)).slice(0, 3).map((e) => e.id).join());
  chk(FACTS.every((e) => e.text.length >= 200 && e.text.length <= 550), "every fact is 200 to 550 characters", FACTS.filter((e) => e.text.length < 200 || e.text.length > 550).map((e) => e.id).join());
  chk(new Set(FACTS.map((e) => e.id)).size === FACTS.length && new Set(FACTS.map((e) => e.text)).size === FACTS.length, "no id and no text twice");
  chk(/^https:\/\//.test(FACTS[0].source.url) && FACTS.every((e) => /^https:\/\/\S+$/.test(e.source.url) && e.source.title && e.source.publisher), "every fact names its source: a title, a publisher and an https address");
  const shaF = createHash("sha256").update(JSON.stringify(FACTS)).digest("hex");
  chk(FACTS[0].id === FIRST && FACTS.at(-1).id === LAST && shaF === SHA, "the file is the frozen batch: its first and last ids and its checksum are pinned", `${FACTS[0].id} ${FACTS.at(-1).id} ${shaF}`);
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (built) {
  API = apiOf(readFileSync(join(SITE, "index.html"), "utf8"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const page = join(SITE, "rating", "index.html");
  chk(API ? existsSync(page) : !existsSync(page), API ? "the Rating page is built" : "no Rating page without accounts");
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const BOARD = { season: "2026-Q4", current: true, of: 19, entries: [
    { rank: 1, handle: "BraveFinch", points: 2180, runs: 120 }, { rank: 3, handle: "QuietOtter", points: 1746, runs: 50 },
  ] };
  const ME = { season: "2026-Q4", current: true, points: 1746, runs: 50, full: 250, place: 3, of: 19, placeText: "3rd of 19", public: true,
    kinds: [{ id: "quotes", name: "Quotes and passages", runs: 44, points: 1600 }, { id: "tests", name: "Tests", runs: 6, points: 146 }],
    best: [{ board: "time-60", kind: "tests", points: 96.4, wpm: 81, at: "2026-12-01T10:00:00Z" }, { board: "words-50~dvorak", kind: "tests", points: 90.1, wpm: 76, at: "2026-12-02T10:00:00Z" }] };

  const asked = [];
  async function open({ signedIn = false, board = BOARD } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const send = (status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
      if (u.pathname === "/auth/me") return signedIn ? send(200, { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : send(401, { error: "unauthenticated" });
      if (u.pathname === "/rating" || u.pathname === "/rating/me") asked.push(u.pathname + u.search);
      if (u.pathname === "/rating") return send(200, u.searchParams.get("season") ? { ...board, season: u.searchParams.get("season"), current: false, previous: null } : board);
      if (u.pathname === "/rating/me") return signedIn ? send(200, ME) : send(401, { error: "unauthenticated" });
      return send(404, { error: "not_found" });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}/rating/`, { waitUntil: "load" });
    await p.waitForFunction(() => document.querySelectorAll("#rating-entries li").length > 0, null, { timeout: 10000 }).catch(() => {});
    return { ctx, p };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const rows = (p, sel) => p.$$eval(`${sel} .glist__row`, (rs) => rs.map((r) => [...r.querySelectorAll(".glist__label, .glist__value")].map((s) => s.textContent.replace(/\s+/g, " ").trim()).join(" = ")));
  {
    const { ctx, p } = await open();
    const list = await rows(p, "#rating-entries");
    chk(list.length === 2 && /^1st BraveFinch = 2,180$/.test(list[0]) && /^3rd QuietOtter = 1,746$/.test(list[1]), "signed out: the season's list, each row a place among everyone, a codename and a whole rating", JSON.stringify(list));
    chk(!(await vis(p, "#rating-mine")) && (await p.textContent("#rating-board")).includes(RULE), "no rating of your own, and the rule beneath the list");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ signedIn: true });
    await p.waitForFunction(() => !document.getElementById("rating-mine").hidden, null, { timeout: 10000 }).catch(() => {});
    chk((await p.textContent("#rating-points")).trim() === "1,746" && (await p.textContent("#rating-place")).trim() === "3rd of 19", "signed in: your rating large, your place under it");
    const mine = await rows(p, "#rating-rows");
    chk(mine[0] === "Runs that count = 50 of 250" && mine[1] === "Quotes and passages = 44 runs" && mine[2] === "Tests = 6 runs" && /^Show my rating = On/.test(mine[3] || ""),
      "your runs that count, a row for each kind, and Show my rating", JSON.stringify(mine));
    chk(!(await vis(p, "#rating-private")), "with the switch on, no line about it being off");
    const best = await p.evaluate(() => ({ marks: document.querySelectorAll("#rating-best .ranked-result__verified").length, rows: [...document.querySelectorAll("#rating-best-list .glist__label")].map((l) => l.textContent) }));
    chk(best.marks === 1 && best.rows.length === 2 && best.rows.every((t) => t.endsWith(", verified")), "Your best runs: Verified once at the head, \", verified\" spoken on each row", JSON.stringify(best));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ signedIn: true, board: { ...BOARD, season: "2027-Q1", previous: "2026-Q4" } });
    await p.waitForFunction(() => !document.getElementById("rating-season").hidden, null, { timeout: 5000 }).catch(() => {});
    chk(await vis(p, "#rating-season"), "once a season has closed: This season and Last season (release 580)");
    asked.length = 0;
    await p.click('#rating-season [data-season="last"]');
    await p.waitForFunction(() => /Last season/.test(document.getElementById("rating-board-h").textContent), null, { timeout: 5000 }).catch(() => {});
    chk(asked.includes("/rating?season=2026-Q4") && asked.includes("/rating/me?season=2026-Q4") && (await p.textContent("#rating-mine-h")).trim() === "Your rating last season",
      "Last season asks for that season's list and your rating in it", asked.join(", "));
    await ctx.close();
  }
  {
    const { ctx, p } = await open();
    chk(!(await vis(p, "#rating-season")), "before any season has closed, no season control");
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no page)");
} else {
  console.log("\n(BASE_URL not set or no _site: the browser checks are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
