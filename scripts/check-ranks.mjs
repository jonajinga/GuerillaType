/* check-ranks: twelve ranks over the skill level, and codenames
   (plans/guerrilla-theme.md, items 1 and 2; TODO.md, "Ranks with
   insignia"; the owner, 22 November 2026: "Definitely add their ranks to
   their handles").

   Node:
     A. The rank of every level, at every boundary, and the next rank's
        threshold ("Courier at 40 wpm").
     B. The level's grace, which now moves the pace and not the rank: a
        level holds while the speed is within 2 wpm or 3% of its floor,
        and follows it past that (engine/skill.js, levelFor).
     B2. The kept rank (release 316, plans/ranks-and-honors.md, phase 2):
        ten qualifying runs at a rank's first level or above earn it, a
        slower week never lowers it, the pace line is right, two copies
        fold by the larger of each number, and the backfill gives every
        profile with readings at least the rank it showed.
     C. The drawings: lib/og/rank-art.js and src/assets/img/ranks/ are the
        approved art (art/ranks/draw.mjs), brass #A27A0C the one fixed
        color, names as engine/rank.js has them; a picture of 32 px or
        more carries the patch, a smaller one none.
     D. The account service: ranks beside codenames (src/social/ranks.ts),
        the kept level (migration 0061) and the Worker's tests.
     E. The words: codename for handle on the pages a visitor reads, the
        guide and the privacy page say what a rank is and where it comes
        from, and What's new has the entry.
   Browser (BASE_URL; the account service answered by the gate):
     F. With accounts: the insignia and the rank's name before codenames
        on a leaderboard, the friends list, a dispatch and a profile; the
        patch on a leaderboard's pictures, and none beside a written
        insignia (release 252), in the light and the dark theme,
        16 px and legible. Your own rank on You and Stats at 48 px, with
        the next rank's threshold, in both builds.

   Run: node scripts/check-ranks.mjs
        BASE_URL=http://127.0.0.1:8970 node scripts/check-ranks.mjs
   RANKS_SHOTS=<dir> also saves screenshots of the pages it opens. */

import { existsSync, readFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { RANKS, rankOfLevel, rankByNo, nextRankText, rankFloorWpm, withRank, KEPT_RUNS, cleanKept, keptStep, mergeKept, keptFromReadings, shownRank, paceLine, keptProgress, gradeOf } from "../src/assets/js/engine/rank.js";
import { backfillKept, keptReadings, ownShown } from "../src/assets/js/engine/kept-rank.js";
import { mergeSkill, cleanSkill } from "../src/assets/js/engine/skill.js";
import { levelFor } from "../src/assets/js/engine/skill.js";
import { RANK_ART, BRASS, BRASS_LO, BRASS_HI, tierOf, insigniaSvg, patchSvg, PATCH_MIN_PX } from "../lib/og/rank-art.js";
import { markSvg, ownerSvg } from "../lib/og/picture.js";
import { servedFiles, IMG_DIR } from "./rank-art.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const squash = (s) => String(s).replace(/\s+/g, " ");
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (!ok) fails++;
};

/* ---------------------------------------------------------------- A */
console.log("## A. The rank of every level");
{
  const WANT = [
    ["Recruit", 1, 4], ["Lookout", 5, 6], ["Scout", 7, 8], ["Courier", 9, 10], ["Fighter", 11, 12], ["Marksman", 13, 14],
    ["Squad Leader", 15, 16], ["Platoon Leader", 17, 18], ["Column Leader", 19, 21], ["Field Commander", 22, 25],
    ["Commander", 26, 31], ["Legend", 32, 34], ["Legend I", 35, 37], ["Legend II", 38, 40], ["Legend III", 41, 44], ["Legend IV", 45, 50], ["Legend V", 51, Infinity],
  ];
  chk(RANKS.length === WANT.length && RANKS.every((r, i) => r.name === WANT[i][0] && r.from === WANT[i][1] && r.to === WANT[i][2] && r.n === i + 1),
    "the owner's ranks, in order, over the levels decided", RANKS.map((r) => `${r.name} ${r.from}-${r.to}`).join(", "));
  const bad = [];
  for (const [name, from, to] of WANT) {
    for (const l of [from, Math.min(to, from + 40)]) if ((rankOfLevel(l) || {}).name !== name) bad.push(`${l}: ${(rankOfLevel(l) || {}).name}`);
    if (from > 1 && (rankOfLevel(from - 1) || {}).name === name) bad.push(`${from - 1} is already ${name}`);
  }
  chk(!bad.length, "each rank begins and ends at its levels, on both sides of every boundary", bad.join("; "));
  chk([0, -1, NaN, null, undefined, "x"].every((l) => rankOfLevel(l) === null) && rankOfLevel(999).name === "Legend V",
    "no level, no rank; past 51, always Legend V");
  /* Each level is 5 wpm: level = 1 + floor(wpm / 5). */
  const byWpm = (w) => rankOfLevel(1 + Math.floor(w / 5)).name;
  chk(byWpm(19.9) === "Recruit" && byWpm(20) === "Lookout" && byWpm(39.9) === "Scout" && byWpm(40) === "Courier" && byWpm(104.9) === "Column Leader" && byWpm(105) === "Field Commander" && byWpm(155) === "Legend" && byWpm(169.9) === "Legend" && byWpm(170) === "Legend I" && byWpm(185) === "Legend II" && byWpm(200) === "Legend III" && byWpm(220) === "Legend IV" && byWpm(250) === "Legend V",
    "from effective speed: Lookout from 20 wpm, Courier from 40, Field Commander from 105, Legend from 155, then Legend I from 170, II from 185, III from 200, IV from 220 and V from 250");
  chk(nextRankText(7) === "Courier at 40 wpm" && nextRankText(1) === "Lookout at 20 wpm" && nextRankText(31) === "Legend at 155 wpm" && nextRankText(32) === "Legend I at 170 wpm" && nextRankText(51) === "" && nextRankText(9, (w) => `${w * 5} cpm`) === "Fighter at 250 cpm",
    "the next rank's threshold, in the person's unit, and none after Legend V");
  chk(rankByNo(3).name === "Scout" && rankByNo(17).name === "Legend V" && rankByNo(18) === null && rankByNo(0) === null && rankByNo(2.5) === null && rankByNo(null) === null && rankFloorWpm(rankByNo(12)) === 155,
    "a rank from the number the service sends, and nothing from anything else");
  chk(withRank(rankByNo(3), "BrassKestrel482") === "Scout BrassKestrel482" && withRank(null, "BrassKestrel482") === "BrassKestrel482",
    "a rank and a codename read together, and a codename alone without one");
}

/* ---------------------------------------------------------------- B */
console.log("\n## B. The level's grace (the pace)");
{
  /* Walk a speed through a list, as runs would move it. */
  const walk = (speeds) => { let l = 0; return speeds.map((w) => (l = levelFor(w, l))).map((x) => rankOfLevel(x).name); };
  const cases = [
    [[41, 38.1, 38], ["Courier", "Courier", "Courier"], "Courier at 41 wpm keeps its rank at 38.1 and 38 (within 2 wpm of 40)"],
    [[41, 37.9], ["Courier", "Scout"], "and goes down to Scout at 37.9"],
    [[37.9, 40], ["Scout", "Courier"], "and back up at 40, with no grace going up"],
    [[156, 151], ["Legend", "Legend"], "Legend at 156 wpm keeps its rank at 151 (within 3% of 155)"],
    [[156, 150.4], ["Legend", "Commander"], "and goes down at 150.4"],
    [[19.9, 20, 18.1, 17.9], ["Recruit", "Lookout", "Lookout", "Recruit"], "Recruit, Lookout at 20, kept at 18.1, Recruit at 17.9"],
    [[106, 102, 101.8], ["Field Commander", "Field Commander", "Column Leader"], "Field Commander at 106 kept at 102, Column Leader at 101.8"],
  ];
  for (const [speeds, want, name] of cases) {
    const got = walk(speeds);
    chk(JSON.stringify(got) === JSON.stringify(want), name, got.join(", "));
  }
  /* Inside a rank, the level moves and the rank stays. */
  chk(walk([62, 66, 71, 69.5]).join() === "Marksman,Marksman,Squad Leader,Squad Leader", "a level up inside Marksman keeps Marksman; Squad Leader at 71 holds at 69.5");
}


/* --------------------------------------------------------------- B2 */
console.log("\n## B2. The kept rank");
{
  const run = (k, level, times = 1) => { for (let i = 0; i < times; i++) k = keptStep(k, level); return k; };
  const name = (k) => (k.n ? RANKS[k.n - 1].name : "none");
  let k = cleanKept(null);
  chk(KEPT_RUNS === 10 && k.n === 0 && JSON.stringify(k.held) === "{}", "ten runs earn a rank, and a person starts with none");
  k = run(k, 1);
  chk(name(k) === "Recruit", "the first reading earns Recruit, the rank everyone starts in", name(k));
  /* Level 9 is Courier's first level: Lookout (5), Scout (7) and Courier (9) each count the run. */
  k = run(k, 9, 9);
  chk(name(k) === "Recruit" && k.held[2] === 9 && k.held[3] === 9 && k.held[4] === 9, "nine runs at level 9 earn nothing yet", JSON.stringify(k));
  k = run(k, 9, 1);
  chk(name(k) === "Courier" && !Object.keys(k.held).length, "the tenth earns Courier, and the lower ranks with it", JSON.stringify(k));
  const slow = run(k, 1, 200);
  chk(name(slow) === "Courier", "a slow stretch of two hundred runs never lowers it", name(slow));
  const just = run(run(cleanKept(null), 8, 10), 9, 0);
  chk(name(just) === "Scout", "ten runs at level 8 earn Scout (its first level is 7) and not Courier", name(just));
  const below = run(cleanKept(null), 8, 30);
  chk(below.held[4] === undefined, "a run under a rank's first level counts toward nothing above it");
  /* The runs are counted, not consecutive: a slower run in between costs nothing. */
  let mix = cleanKept(null);
  for (let i = 0; i < 10; i++) { mix = keptStep(mix, 11); mix = keptStep(mix, 3); }
  chk(name(mix) === "Fighter", "runs at Fighter pace count even with slower runs between them", name(mix));
  chk(name(run(cleanKept(null), 33, 10)) === "Legend", "ten runs at level 33 earn Legend, every rank on the way");
  chk(name(run(cleanKept(null), 51, 10)) === "Legend V" && name(run(cleanKept(null), 40, 10)) === "Legend II", "ten runs at level 51 earn Legend V, and at level 40 Legend II: the grades above Legend are earned like any rank");
  chk(keptStep(k, 0).n === k.n && keptStep(k, NaN).n === k.n && keptStep(k, null).n === k.n, "a run with no level changes nothing");
  /* The pace line. */
  const sh = shownRank({ n: 10 }, 15);
  chk(sh.rank.name === "Field Commander" && sh.pace && sh.pace.name === "Squad Leader" && paceLine(sh) === "Typing at Squad Leader pace this week",
    "the pace line: Field Commander, typing at Squad Leader pace this week", paceLine(sh));
  chk(paceLine(shownRank({ n: 6 }, 13)) === "" && paceLine(shownRank({ n: 6 }, 0)) === "", "no line when the pace is the rank itself, or there is no level");
  chk(shownRank(null, 13).rank.name === "Marksman" && shownRank(null, 0).rank === null, "a profile with no kept rank yet shows its level's rank, as it did before");
  chk(paceLine(shownRank({ n: 2 }, 20)) === "Typing at Column Leader pace this week", "a pace above the rank has the line too");
  const prog = keptProgress(shownRank({ n: 6, held: { 7: 4 } }, 15));
  chk(prog && prog.rank.name === "Squad Leader" && prog.runs === 4 && prog.of === 10 && keptProgress(shownRank({ n: 17 }, 60)) === null && keptProgress(shownRank({ n: 12 }, 40)).rank.name === "Legend I", "the Ranks page's count toward the next rank, and none past Legend V", JSON.stringify(prog));
  /* Folding. */
  const A = { n: 4, held: { 5: 6, 6: 2 } }, Bk = { n: 3, held: { 4: 9, 5: 8 } };
  const m = mergeKept(A, Bk);
  chk(m.n === 4 && m.held[5] === 8 && m.held[6] === 2 && m.held[4] === undefined, "two copies fold by the higher rank and the larger counts", JSON.stringify(m));
  chk(JSON.stringify(mergeKept(A, Bk)) === JSON.stringify(mergeKept(Bk, A)) && JSON.stringify(mergeKept(m, m)) === JSON.stringify(m) && JSON.stringify(mergeKept(m, A)) === JSON.stringify(m), "the fold is commutative and idempotent, and a copy never goes down");
  chk(mergeKept({ n: 3, held: { 4: 10 } }, null).n === 4, "a count of ten is a rank earned, whoever's copy said it");
  const sk = mergeSkill({ kept: { n: 5, held: {} } }, { kept: { n: 7, held: { 8: 3 } } });
  chk(sk.kept && sk.kept.n === 7 && sk.kept.held[8] === 3 && cleanSkill({ kept: "x" }).kept === undefined && cleanSkill({}).kept === undefined, "sync folds a profile's kept rank, and a profile with none has none");
  chk(JSON.stringify(cleanKept({ n: 99, held: { 2: -1, x: 3, 13: 4, 9: 2.9 } })) === JSON.stringify({ n: 17, held: {} }) && JSON.stringify(cleanKept({ n: 3, held: { 9: 2.9, 1: 5 } })) === JSON.stringify({ n: 3, held: { 9: 2 } }), "nonsense is cleaned, never trusted");
  /* The backfill. */
  const today = new Date(2026, 11, 5, 12);
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const day = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const profile = (readings, level, sessions = []) => ({
    sessions,
    skill: { tracks: { "qwerty|keyboard": { cur: { x: 1, w: (level - 1) * 5, l: level, p: [0, 0, 0, 0], at: 0 } } }, days: Object.fromEntries(readings.map(([n, lv]) => [ymd(day(n)), { "qwerty|keyboard": [1, 1, lv, 1, {}] }])), peak: level },
  });
  const sess = (n, count) => Array.from({ length: count }, (_, i) => ({ at: new Date(day(n).getTime() + i * 60000).toISOString(), layout: "qwerty", wpm: 50 }));
  let p1 = profile([], 13);
  chk(name(backfillKept(p1)) === "Marksman", "a profile with a level and no history keeps the rank of its level", name(backfillKept(p1)));
  p1 = profile([[1, 13], [2, 13], [3, 15]], 13, [...sess(1, 4), ...sess(2, 4), ...sess(3, 4), { at: day(3).toISOString(), layout: "qwerty", suspect: true }]);
  const kb = backfillKept(p1);
  chk(keptReadings(p1).map((x) => x.join("x")).join() === "13x4,13x4,15x4" && name(kb) === "Marksman" && kb.held[7] === 4, "the days' readings count the runs they still list (not flagged ones): twelve at level 13 or above earn Marksman, four at level 15 count toward Squad Leader", `${keptReadings(p1).map((x) => x.join("x")).join()} ${name(kb)} ${JSON.stringify(kb.held)}`);
  const fell = backfillKept(profile([[1, 20], [2, 20]], 12));
  chk(name(fell) === "Fighter" && fell.held[8] === 2, "a level that fell since keeps at least the rank of its own level, and counts the days it was higher toward the ranks above", `${name(fell)} ${JSON.stringify(fell.held)}`);
  const fellMany = backfillKept(profile([[1, 20], [2, 20], [3, 20]], 12, [...sess(1, 4), ...sess(2, 4), ...sess(3, 4)]));
  chk(name(fellMany) === "Column Leader", "and twelve listed runs at level 20 earn Column Leader (from level 19), though the level has since fallen", name(fellMany));
  /* The highest level ever (skill.peak) counts, as the old rule held that rank then. */
  const fallen = profile([], 13); fallen.skill.peak = 27;
  chk(name(backfillKept(fallen)) === "Commander", "a level that fell from Commander's keeps Commander (the peak), not only the rank of the level now", name(backfillKept(fallen)));
  const nopeak = profile([], 13); delete nopeak.skill.peak;
  chk(name(backfillKept(nopeak)) === "Marksman", "with no peak stored, the level now");
  const old = profile([], 5);
  old.skill.kept = { n: 3, held: {} };
  chk(backfillKept(old) === null && backfillKept({}) === null && backfillKept({ skill: { tracks: {}, days: {} } }) === null && backfillKept(null) === null, "a profile that has a kept rank, or no reading at all, is not touched (a plain visit stores nothing)");
  /* Every level, as everyone had it, is at least as high after. */
  const lows = [];
  for (let l = 1; l <= 45; l++) {
    const cur = backfillKept(profile([], l)).n, high = profile([], l);
    high.skill.peak = l + 7;
    if (cur < rankOfLevel(l).n || backfillKept(high).n < rankOfLevel(l + 7).n) lows.push(l);
  }
  chk(!lows.length, "after the backfill every level has at least the rank it showed before, and the rank of a higher peak", lows.join());
  chk(ownShown(profile([], 13)).rank.name === "Marksman" && ownShown({}) === null, "ownShown reads the main track's level and the kept rank");
  const pr = profile([], 13); pr.skill.kept = { n: 10, held: {} };
  chk(ownShown(pr).rank.name === "Field Commander" && ownShown(pr).pace.name === "Marksman", "the rank is the kept one, and the pace is the level's");
  const st = read("src/assets/js/storage.js");
  chk(/function backfillKeptRanks\(\)/.test(st) && /backfillKeptRanks\(\);\s*const meta = getMeta\(\)/.test(st) && /raw\.includes\('"cur":\{'\)/.test(st), "storage.js runs the backfill on load, and only reads a profile that has a reading");
  const rec = read("src/assets/js/engine/session-recorder.js");
  chk(/p\.skill\.kept = keptStep\(p\.skill\.kept, t\.cur\.l\)/.test(rec), "a run that feeds the model, and so has a reading, counts toward the kept rank");
}

/* ---------------------------------------------------------------- C */
console.log("\n## C. The drawings");
{
  const artSrc = read("lib/og/rank-art.js");
  chk(!/^\s*import\b/m.test(artSrc) && !/\b(document|window)\b/.test(artSrc.replace(/\/\*[\s\S]*?\*\//g, "")), "lib/og/rank-art.js is plain code with no imports and nothing of the browser, so the pages, cards and account service share it");
  chk(RANK_ART.every((a) => [16, 24, 48, 128].every((px) => insigniaSvg(a.n, { size: px, pips: { pips: 3, filled: 2 } }) === insigniaSvg(a.n, { size: px, pips: { pips: 3, filled: 2 } }))), "a drawing is the same every time it is drawn (ids included)");
  const served = servedFiles();
  const inSite = existsSync(IMG_DIR) ? readdirSync(IMG_DIR).filter((f) => f.endsWith(".svg")).sort() : [];
  chk(served.length === RANKS.length * 2 && inSite.join() === served.map((f) => f.name).join() && served.every((f) => readFileSync(join(IMG_DIR, f.name), "utf8") === f.text),
    "src/assets/img/ranks/ serves each insignia and its patch, as scripts/rank-art.mjs draws them from lib/og/rank-art.js", `${inSite.length} files`);
  chk(RANK_ART.length === RANKS.length && RANK_ART.every((a, i) => a.n === RANKS[i].n && a.id === RANKS[i].id && a.name === RANKS[i].name),
    "the drawings' names are engine/rank.js's");
  chk([[16, "S16"], [17, "S24"], [24, "S24"], [25, "M"], [48, "M"], [64, "M"], [65, "L"], [128, "L"]].every(([px, t]) => tierOf(px) === t), "a drawing is made for each size: 16, 24, 48 and 128 px, never a scaled blur");
  const sizes = [16, 24, 48, 128], viewBoxes = new Set();
  for (const a of RANK_ART) for (const px of sizes) { const svg = insigniaSvg(a.n, { size: px }); viewBoxes.add(`${px}:${(svg.match(/viewBox="([^"]+)"/) || [])[1]}`); }
  chk([...viewBoxes].sort().join() === "128:0 0 24 24,16:0 0 16 16,24:0 0 24 24,48:0 0 24 24", "16 px is drawn on a 16 box, one unit to the pixel; the others on the 24 box", [...viewBoxes].join(" "));
  const bodies = new Set(RANK_ART.map((a) => insigniaSvg(a.n, { size: 48 })));
  chk(bodies.size === RANK_ART.length && new Set(RANK_ART.map((a) => insigniaSvg(a.n, { size: 16 }))).size === RANK_ART.length && new Set(RANK_ART.map((a) => insigniaSvg(a.n, { size: 24 }))).size === RANK_ART.length, "every rank, Legend's five grades included, has its own drawing at 16, 24 and 48 px");
  const colors = new Set();
  const toneOk = new Set([BRASS, BRASS_LO, BRASS_HI, "#111", "#FFF"]);
  for (const a of RANK_ART) for (const px of sizes) for (const svg of [insigniaSvg(a.n, { size: px, pips: { pips: 2, filled: 1 } }), patchSvg(a.n)]) for (const c of svg.match(/#[0-9A-Fa-f]{3,6}\b/g) || []) colors.add(c.toUpperCase());
  chk(BRASS === "#A27A0C" && [...colors].every((c) => toneOk.has(c)), "brass #A27A0C, in a lighter and a darker tone, is the only color; ink and paper are the theme's", [...colors].join(" "));
  chk(RANK_ART.every((a) => /var\(--rank-ink/.test(insigniaSvg(a.n)) && /var\(--rank-ink/.test(patchSvg(a.n)) && /var\(--rank-paper/.test(patchSvg(a.n))) && /fill="#222"/.test(insigniaSvg(3, { ink: "#222", paper: "#eee" })) && !/var\(--rank/.test(insigniaSvg(3, { ink: "#222", paper: "#eee" })), "ink and paper come from the page's theme, or from a share card's own");
  const pip = (px, g) => (insigniaSvg(1, { size: px, pips: g }).match(/<circle/g) || []).length;
  chk(pip(48, { pips: 4, filled: 1 }) === 4 && pip(128, { pips: 2, filled: 2 }) === 2 && pip(24, { pips: 4, filled: 1 }) === 0 && pip(16, { pips: 4, filled: 1 }) === 0 && pip(48, { pips: 0, filled: 0 }) === 0 && pip(48, null) === 0,
    "pips sit under the insignia from 48 px up, one for each level in the rank, and none at 16 and 24 px");
  chk(/viewBox="0 0 24 29.2"/.test(insigniaSvg(1, { size: 48, pips: { pips: 4, filled: 1 } })) && /viewBox="0 0 24 24"/.test(insigniaSvg(1, { size: 48 })), "the pips make the drawing taller, and only they do");
  /* Grades inside a rank (gradeOf). */
  const G = (n, l) => JSON.stringify(gradeOf(n, l));
  chk(G(1, 1) === '{"pips":4,"filled":1}' && G(1, 3) === '{"pips":4,"filled":3}' && G(1, 4) === '{"pips":4,"filled":4}' && G(2, 5) === '{"pips":2,"filled":1}' && G(2, 6) === '{"pips":2,"filled":2}' && G(9, 21) === '{"pips":3,"filled":3}' && G(10, 25) === '{"pips":4,"filled":4}' && G(11, 26) === '{"pips":6,"filled":1}',
    "a grade: the pips are the levels in the rank, and the filled ones the level within it");
  chk(G(3, 40) === '{"pips":2,"filled":2}' && G(3, 4) === '{"pips":2,"filled":1}' && G(11, 3) === '{"pips":6,"filled":1}' && G(3, 0) === '{"pips":2,"filled":1}' && G(3, NaN) === '{"pips":2,"filled":1}',
    "a pace above the rank fills every pip; a pace below the kept rank shows its first pip only");
  chk(RANKS.every((r) => r.to === Infinity || gradeOf(r.n, r.to).pips === r.to - r.from + 1 && gradeOf(r.n, r.to).filled === gradeOf(r.n, r.to).pips && gradeOf(r.n, r.from).filled === 1) && G(17, 60) === '{"pips":0,"filled":0}' && G(0, 5) === '{"pips":0,"filled":0}' && G(99, 5) === '{"pips":0,"filled":0}',
    "every rank's pips run from its first level to its last, and the open top rank and a number that is no rank have none");
  chk(G(12, 33) === '{"pips":3,"filled":2}' && G(13, 35) === '{"pips":3,"filled":1}' && G(15, 44) === '{"pips":4,"filled":4}' && G(16, 45) === '{"pips":6,"filled":1}', "Legend and the grades above it have their pips too");
  chk(insigniaSvg(3, { size: 16 }).includes('width="16" height="16"') && insigniaSvg(3, { size: 48 }).includes('width="48"') && /aria-hidden="true"/.test(insigniaSvg(3)),
    "16 px beside a codename, 48 px for your own, hidden from a screen reader (the name is written beside it)");
  const big = markSvg({ cut: "head", face: "grin", band: "teal", size: 64, rank: 3 });
  const small = markSvg({ cut: "head", face: "grin", band: "teal", size: 24, rank: 3 });
  const owner = ownerSvg({ size: 56, rank: 12 });
  chk(PATCH_MIN_PX === 32 && /data-rank-patch/.test(big) && !/data-rank-patch/.test(small) && /data-rank-patch/.test(owner) && !/data-rank-patch/.test(markSvg({ size: 64 })),
    "lib/og/picture.js composes the patch on a picture of 32 px or more, and on none smaller or without a rank");
  chk(big.indexOf("data-rank-patch") > big.indexOf("</g>"), "the patch is drawn outside the circle's clip, so it may break the circle");
  const card = read("lib/og/card.js"), run = read("lib/og/run-card.js"), val = read("lib/og/validate.js"), rm = read("lib/og/r-meta.js");
  chk(/rank \}\);/.test(card) && /rank: opts\.rank/.test(run) && /rk: params\.has\("rk"\) && params\.has\("by"\)/.test(val) && /"pic", "rk",/.test(rm),
    "share cards carry the rank beside the codename (rk, only beside by), and its patch on the picture");
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. The account service");
{
  const ranks = read("workers/api/src/social/ranks.ts"), index = read("workers/api/src/index.ts"), ts = read("workers/api/src/lb/time-skill.ts");
  chk(/await withRanks\(response, env, provenPlace\(pathname\)\)/.test(index), "every answer that names a person goes through withRanks");
  chk(/handle: "rankNo", from: "fromRankNo", with: "withRankNo"/.test(ranks), "beside a codename under handle, from and with");
  chk(/k\.proven_no AS proven/.test(ranks) && !/p\.summary/.test(ranks) && /return response;\s*\}\s*\}\s*$/.test(ranks.trim() + "\n"),
    "from the account's own row, by practice or proven, never from a published level, and never failing an answer");
  chk(/const level = levelFor\(s\.wpm, before\);/.test(ts) && existsSync(join(ROOT, "workers/api/migrations/0061_rank_level.sql")) && /ALTER TABLE lb_skill ADD COLUMN level INTEGER/.test(read("workers/api/migrations/0061_rank_level.sql")),
    "a Skill track keeps its level with the grace (migration 0061)");
  chk(existsSync(join(ROOT, "workers/api/test/ranks.test.ts")) && ["where a rank comes from", "a rank by practice that rises", "migration 0112 gives every account its two ranks", "a Skill track's level keeps the level's grace", "answers carry rankNo beside each codename"].every((d) => read("workers/api/test/ranks.test.ts").includes(`describe("${d}"`)),
    "the Worker's tests are there (workers/api/test/ranks.test.ts)");
  chk(/ensureKeptRanks/.test(ranks) && /putMyRank/.test(ranks) && /\/me\/rank/.test(index) && /keepRankStep\(env, userId, level\)/.test(ts) && /JOIN kept_ranks k/.test(ranks),
    "the kept rank is kept by the account service (kept_ranks), raised by ranked runs and by a device's report, and goes beside the codename");
  const mig = existsSync(join(ROOT, "workers/api/migrations/0081_kept_rank.sql")) ? read("workers/api/migrations/0081_kept_rank.sql") : "";
  chk(/CREATE TABLE IF NOT EXISTS kept_ranks/.test(mig) && /INSERT OR IGNORE INTO kept_ranks/.test(mig) && !/\b(DROP|DELETE FROM|UPDATE|ALTER)\b/.test(mig.replace(/--.*$/gm, "")),
    "migration 0081 creates the table if absent and backfills with INSERT OR IGNORE, and changes nothing else");
  /* The service deploys and migrates on every push since December 1, 2026; the old steps by hand are kept in the archive. */
  chk(/0061_rank_level/.test(read("notes/todo-archive-2026-12-01.md")) && !/0061_rank_level/.test(read("TODO.md")), "the old steps by hand for migration 0061 are archived, out of TODO.md");
}

/* ---------------------------------------------------------------- E */
console.log("\n## E. The words");
{
  const pages = {
    "src/you-account.njk": ["a codename made for you", ">Codename</span>", ">New codename</button>", '["Your codename", "Generated, never typed. A new codename changes the address of your public page."]'],
    "src/you-friends-people.njk": [">Add by codename</label>"],
    "src/u.njk": ["picked a new codename, which changes the address"],
    "src/you-inbox.njk": ["Someone pressed Add friend on your codename."],
    "src/assets/js/social/add-friend.js": ['"That codename cannot be added."', '"That is your own codename."'],
    "src/assets/js/pages/account-panel.js": ['"No account has that codename. Codenames are matched exactly, capitals included."', "`Your codename is now ${handle}.`"],
  };
  const missing = [];
  for (const [f, list] of Object.entries(pages)) { const s = read(f); for (const w of list) if (!s.includes(w)) missing.push(`${f}: ${w}`); }
  chk(!missing.length, "a visitor reads codename, never handle, on Account, People, the profile and the inbox", missing.join(" | "));
  chk(/codename handle/.test(read("src/_data/navigation.js")) && /codename handle/.test(read("src/assets/js/util/settings-meta.js")), "search still finds them by handle");
  const guide = squash(read("src/_includes/partials/guide/ranks.md"));
  chk(/Each level has a rank: \{% for r in ranks %\}/.test(guide) && guide.includes("You earn a rank with ten runs at its first level or above, and you keep it for good, even in a slow week.") && guide.includes("a quiet line under your rank says so") && guide.includes("Typing at Squad Leader pace this week") && guide.includes("the speed where the next rank begins") && !guide.includes("follows your level up and down"),
    "the guide lists the ranks from the data and says a rank is earned with ten runs and kept");
  const priv = squash(read("src/privacy.md"));
  const P = ["Wherever the site shows your codename, to you or to anyone else, it shows your rank with it: its name, before the codename or, on the leaderboards, after it, and its insignia once, before the name or as a patch on your picture.",
    "you earn one with ten runs at its first level or above, and you keep it.", "The rank comes from the account: the server keeps the highest rank that your ranked runs on the boards and your devices have earned,", "Only the rank is sent with your codename, never the level or the speed under it."];
  chk(P.every((s) => priv.includes(s)), "the privacy page says the rank is earned and kept, shows wherever the codename does, and comes from the account", P.filter((s) => !priv.includes(s)).join(" | "));
  const V = "A rank comes from your own practice; Verified means the service replayed the runs";
  chk(guide.includes(V) && priv.includes(V), "the guide and the privacy page say what a rank comes from and what Verified means");
  const where = priv.indexOf("**Your rank.**"), on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  chk(where > on && where < end, "and only in the build with accounts");
  const entry = existsSync(join(ROOT, "src/changelog/release-141.md")) ? read("src/changelog/release-141.md") : "";
  chk(/release: 141/.test(entry) && /Handles are now called codenames/.test(entry) && /from Recruit to Legend/.test(entry), "What's new has the entry");
}

/* ---------------------------------------------------------------- build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = built ? apiOf(readFileSync(join(SITE, "index.html"), "utf8")) : null;
if (built) {
  console.log(`\n## The build, with accounts ${API ? "on" : "off"}`);
  const you = readFileSync(join(SITE, "menu/you/index.html"), "utf8"), stats = readFileSync(join(SITE, "stats/index.html"), "utf8");
  chk(!/data-rank-own\b/.test(you) && /data-you-speed-sub\b/.test(you) && /data-rank-own\b/.test(stats), "Stats has the place for your own rank; You has it in its head (release 229)");
  const guide = readFileSync(join(SITE, GUIDE_ALL_FILE), "utf8").replace(/<[^>]+>/g, "");
  chk(/Each level has a rank: Recruit for levels 1 to 4, Lookout for levels 5 and 6,[^.]*, Legend for levels 32 to 34, Legend I for levels 35 to 37, Legend II for levels 38 to 40, Legend III for levels 41 to 44, Legend IV for levels 45 to 50, and Legend V for levels 51 and up\./.test(squash(guide)), "the guide's list of ranks, as built");
  chk(API ? /your rank has its own line above your codename on You/.test(guide) : !/codename/i.test(guide), API ? "with accounts, the guide says where a rank shows" : "without accounts, the guide never names a codename");
  chk(existsSync(join(SITE, "assets/img/ranks/rank-03-scout.svg")) && existsSync(join(SITE, "assets/js/og/rank-art.js")) && existsSync(join(SITE, "assets/js/engine/rank.js")), "the insignia and the rank modules are served");
}

/* ---------------------------------------------------------------- F */
if (B && built) {
  console.log(`\n## F. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const SHOTS = process.env.RANKS_SHOTS ? resolve(process.env.RANKS_SHOTS) : "";
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const now = Date.now();
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const entry = (rank, handle, wpm, rankNo, pic = null) => ({ rank, handle, wpm, raw: wpm + 4, acc: 98, consistency: 80, ms: 15000, at: new Date(now).toISOString(), layout: "qwerty", public: true, pic, proof: null, ...(rankNo ? { rankNo } : {}) });
  const BOARD = { board: "time-15", period: "2026-W47", layout: null, entries: [entry(1, "BraveFinch", 160.4, 12, "m:head:grin:teal"), entry(2, "CalmHeron", 110.2, 10), entry(3, "BrassKestrel482", 33.1, 3, "m:head:calm:gold"), entry(4, "NewLynx", 21.0)], total: 4, now: new Date(now).toISOString(), resetsAt: new Date(now + 3 * 864e5).toISOString(), first: "2026-W47", near: false, version: 2 };
  const nowMin = Math.round(now / 60000);
  const track = (l, w) => ({ pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: nowMin, cur: { x: Math.round(w * 140), w, l, p: [w * 100, w * 20, w * 20, 400], at: nowMin } });

  async function open(path, { width = 390, theme = "light", level = 7, kept = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    if (API) {
      await p.route((url) => url.origin === new URL(B).origin && /^\/u\/[^/]+\/?$/.test(url.pathname), (r) => r.continue({ url: `${B}/u/` }));
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() });
        if (u.pathname.startsWith("/u/")) {
          const h = decodeURIComponent(u.pathname.slice(3));
          return json(r, { handle: h, rankNo: 4, since: "2026-10-01", updatedAt: "2026-11-16", pic: "m:head:proud:red", summary: { skill: { level: 9, xp: 5400, layout: "qwerty", input: "keyboard" }, streakDays: 3, bests: { "time:60": { wpm: 41.25, acc: 97.4 } }, achievements: 3, activity: {} }, verified: {}, badges: [] });
        }
        if (u.pathname === "/friends/state") return json(r, { states: {} });
        if (u.pathname === "/friends") return json(r, { following: [{ handle: "KeenLynx", mutual: true, public: false, pic: "m:head:wink:blue", rankNo: 6 }, { handle: "BrassKestrel482", mutual: true, public: true, pic: null, rankNo: 3 }, { handle: "PlainWren", mutual: false, public: false, pic: null }], followers: [{ handle: "CalmHeron", public: true, pic: null, rankNo: 10 }] });
        if (u.pathname === "/blocks") return json(r, { blocked: [] });
        if (u.pathname === "/feed") return json(r, { events: [], prefs: { share: false, best: true, book: true, badge: true } });
        if (u.pathname === "/inbox") return json(r, { notices: [{ id: "n-friend-0001", kind: "friend_ask", from: "BrassKestrel482", fromRankNo: 3, pic: "m:head:calm:gold", at: new Date(now).toISOString(), seen: false, data: {}, reply: null, canReply: false }], prefs: { race: true, reactions: false, runs: false, duels: false, suggestions: false, posts: true }, unseen: 1 });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 1, groups: 0 });
        if (u.pathname.startsWith("/lb/")) return json(r, { ...BOARD, board: u.pathname.slice(4) });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async ({ me, signedIn, t, kept }) => {
      if (signedIn) localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => {
        x.skill = { tracks: t ? { "qwerty|keyboard": t } : {}, days: {}, peak: 0, ...(kept ? { kept } : {}) };
        /* One run, so Stats draws its sections. */
        if (t) x.sessions = [{ id: "s_rank1", at: new Date().toISOString(), mode: "time", wpm: t.cur.w, raw: t.cur.w + 2, acc: 98, cons: 82, chars: 250, correctChars: 245, errors: 5, ms: 60000, layout: "qwerty" }];
        if (t) x.lifetime = { ...(x.lifetime || {}), sessions: 1, chars: 250, ms: 60000 };
        return x;
      });
    }, { me: ME, signedIn: !!API, t: level ? track(level, level * 5 - 2) : null, kept });
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }
  /* What a rank tag looks like where it is: its name, the insignia's
     drawn size, and the contrast of its ink and its brass with the page. */
  const tagsIn = (p, sel) => p.evaluate((sel) => {
    const lum = (c) => { const m = String(c).match(/\d+(\.\d+)?/g); if (!m) return 1; const v = m.slice(0, 3).map((x) => { const s = Number(x) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return getComputedStyle(document.body).backgroundColor; };
    return [...document.querySelectorAll(sel)].filter((t) => t.getClientRects().length).map((t) => {
      const svg = t.querySelector("svg"), r = svg.getBoundingClientRect();
      const ink = svg.querySelector('[fill^="var(--rank-ink"]'), brass = svg.querySelector('[fill="#A27A0C"]');
      const bg = bgOf(t);
      return { name: t.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), ink: ink ? cr(getComputedStyle(ink).fill, bg) : null, brass: brass ? cr("rgb(162, 122, 12)", bg) : null, next: (t.nextSibling && t.nextSibling.nextSibling && t.nextSibling.nextSibling.textContent) || "" };
    });
  }, sel);
  const patches = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((d) => d.getClientRects().length).map((d) => {
    const pt = d.querySelector(".disc__patch"); const r = d.getBoundingClientRect(), q = pt && pt.getBoundingClientRect();
    return { size: Math.round(r.width), patch: !!pt && getComputedStyle(pt).display !== "none", left: q ? q.left <= r.left + r.width * 0.2 : false, low: q ? q.bottom >= r.bottom - r.height * 0.1 : false };
  }), sel);
  const legible = (tags) => tags.every((t) => t.w === 16 && t.h === 16 && (t.ink === null || t.ink >= 4.5) && (t.brass === null || t.brass >= 3));
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false }); };

  /* Ranked places show the rank ranked runs earned, your own row too;
     your own pages keep yours (release 612d). */
  if (API) {
    const { ctx, p } = await open("/privacy/", { width: 390, level: 15, kept: { n: 10, held: {} } });
    const showsAt = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), new Date(now).getDate() + 5, 12).getTime();
    await p.route(`${API}/lb/**`, (r) => (r.request().method() === "GET" ? json(r, { ...BOARD, board: new URL(r.request().url()).pathname.slice(4), entries: [entry(1, "BraveFinch", 160.4, 12), entry(2, ME, 81.2, 3), entry(3, "NewLynx", 21.0)], total: 3 }) : r.fallback()));
    await p.route(`${API}/me/rank`, (r) => (r.request().method() === "PUT" ? json(r, { rankNo: 10, held: {}, provenNo: 3, showsAt }) : r.fallback()));
    let proven = 3;
    await p.route(`${API}/u/**`, (r) => json(r, { handle: "BrassKestrel482", rankNo: 11, ...(proven ? { provenNo: proven } : {}), since: "2026-10-01", updatedAt: "2026-11-16", pic: null, summary: {}, verified: {}, badges: [] }));
    await p.goto(`${B}/leaderboards/`, { waitUntil: "load" });
    await p.waitForSelector(".lb__row .lb__open", { timeout: 15000 }).catch(() => {});
    const rows = await p.evaluate(() => [...document.querySelectorAll(".lb__row .lb__open")].map((x) => x.textContent.replace(/\s+/g, " ").trim()));
    chk(rows.some((x) => x.includes(ME) && x.includes("Scout")) && !rows.some((x) => x.includes("Field Commander")) && rows.includes("NewLynx"), "a ranked board shows the rank ranked runs earned, on your own row too, and the codename alone with none", rows.join(" | "));
    for (const [path, sel, name] of [["/stats/", "[data-rank-own-wait]", "[data-rank-own-name]"], ["/ranks/", "[data-ranks-you-wait]", "[data-ranks-you-name]"]]) {
      await p.evaluate((s) => sessionStorage.setItem("tt:kept-rank-sent.v1", JSON.stringify({ u: "u-1", id: "x", json: "", at: Date.now(), provenNo: 3, showsAt: s })), showsAt);
      await p.goto(B + path, { waitUntil: "load" });
      await p.waitForSelector(`${sel}:not([hidden])`, { timeout: 15000 }).catch(() => {});
      const got = await p.evaluate(([a, b]) => ({ wait: document.querySelector(a)?.textContent, name: document.querySelector(b)?.textContent }), [sel, name]);
      const day = new Date(showsAt).toLocaleDateString("en-US", { month: "long", day: "numeric" });
      chk(got.name === "Field Commander" && got.wait === `Your rank shows to others from ${day}. Ranked runs prove it sooner.`, `${path} shows your own rank and the day others see it`, JSON.stringify(got));
    }
    const standing = async () => {
      await p.goto(`${B}/u/BrassKestrel482/`, { waitUntil: "load" });
      await p.waitForFunction(() => /BrassKestrel482/.test(document.querySelector("#u-handle")?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(400);
      return p.evaluate(() => { const s = document.querySelector("#u-standing-h").closest("section"), row = document.querySelector("#u-rank-row"); return { head: document.querySelector("#u-handle").textContent.trim(), shown: !s.hidden && !row.closest("section").hidden, rank: row.querySelector("dd").textContent.trim(), icon: !!row.querySelector("svg"), note: document.querySelector("#u-standing-note").textContent }; });
    };
    const two = await standing();
    chk(/^Commander BrassKestrel482/.test(two.head) && two.shown && two.rank === "Scout Verified" && two.icon && two.note === "Rank by practice: Commander. Verified in ranked runs: Scout.", "a public page shows both ranks when they differ, the proven one with the Verified mark", JSON.stringify(two));
    proven = 11;
    const same = await standing();
    chk(same.shown && same.rank === "Commander Verified" && !/practice/.test(same.note), "one rank, and no line, when they agree", JSON.stringify(same));
    proven = 0;
    const none = await standing();
    chk(/^Commander /.test(none.head) && !none.shown, "no rank in Standing with none proven, and nothing said of it", JSON.stringify(none));
    await ctx.close();
  }

  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const at = `${theme}, ${width} px`;
      if (API) {
        /* A leaderboard. */
        {
          const { ctx, p } = await open("/leaderboards/?board=time-15", { width, theme });
          await p.waitForSelector(".lb__open .rank-tag", { timeout: 10000 }).catch(() => {});
          const tags = await tagsIn(p, ".lb__open .rank-tag");
          const names = await p.evaluate(() => [...document.querySelectorAll(".lb__open")].map((b) => b.textContent.replace(/\s+/g, " ").trim()));
          /* Release 202 (the owner's approved design of November 28, 2026):
             the codename, then the rank's name in quieter type, which goes
             below 400 px; the insignia is the patch on the picture, not a
             tag on the row. */
          chk(names.join("|") === "BraveFinch Legend|CalmHeron Field Commander|BrassKestrel482 Scout|NewLynx", `a leaderboard (${at}): the rank's name after each codename the service ranked, the codename alone otherwise`, names.join("|"));
          chk(tags.length === 0, `and no insignia tag on the row: the patch on the picture shows the rank`, JSON.stringify(tags.map((t) => [t.w, t.ink && t.ink.toFixed(1), t.brass && t.brass.toFixed(1)])));
          const ps = await patches(p, "#lb-rows .lb__disc");
          chk(ps.length === 4 && ps.slice(0, 3).every((x) => x.size >= 32 && x.patch && x.left && x.low) && !ps[3].patch, "the patch at the lower left of each ranked picture (32 px), none without a rank", JSON.stringify(ps));
          await shot(p, `leaderboard-${width}-${theme}`);
          await ctx.close();
        }
        /* The friends list. */
        {
          const { ctx, p } = await open("/you/friends/people/", { width, theme });
          await p.waitForSelector("#friends-following .rank-tag", { timeout: 10000 }).catch(() => {});
          const names = await p.evaluate(() => [...document.querySelectorAll("#friends-following .friends__handle, #friends-followers .friends__handle")].map((b) => b.textContent.replace(/\s+/g, " ").trim()));
          const tags = await tagsIn(p, "#friends-following .rank-tag, #friends-followers .rank-tag");
          chk(names.join("|") === "Marksman KeenLynx|Scout BrassKestrel482|PlainWren|Field Commander CalmHeron|Marksman KeenLynx|Scout BrassKestrel482", `the friends list (${at}): ranks before codenames, a friend in both lists`, names.join("|"));
          chk(tags.length >= 2 && legible(tags), "16 px and legible, on each one in view", JSON.stringify(tags.map((t) => [t.w, t.ink && t.ink.toFixed(1)])));
          /* One insignia for a person (release 252): the tag before the
             codename, and no patch on the picture beside it. */
          const ps = await patches(p, "#friends-following .disc");
          chk(ps.length === 3 && ps.every((x) => !x.patch), "and no patch on the pictures beside them: one insignia each", JSON.stringify(ps));
          await shot(p, `friends-${width}-${theme}`);
          await ctx.close();
        }
        /* A dispatch in the Field Post. */
        if (width === 390) {
          const { ctx, p } = await open("/you/inbox/", { width, theme });
          await p.waitForSelector('.inbox__row[data-kind="friend_ask"] .inbox__line .rank-tag', { timeout: 10000 }).catch(() => {});
          const line = await p.evaluate(() => { const l = document.querySelector('.inbox__row[data-kind="friend_ask"] .inbox__line'); return l ? l.textContent.replace(/\s+/g, " ").trim() : ""; });
          const tags = await tagsIn(p, '.inbox__row[data-kind="friend_ask"] .inbox__line .rank-tag');
          chk(line === "Scout BrassKestrel482 asks to be your friend." && tags.length === 1 && legible(tags), `a dispatch (${at}): "Scout BrassKestrel482 asks to be your friend.", with the insignia`, line);
          await ctx.close();
        }
        /* A public profile. */
        if (width === 390) {
          const { ctx, p } = await open("/u/BrassKestrel482/", { width, theme });
          await p.waitForSelector("#u-handle .rank-tag", { timeout: 10000 }).catch(() => {});
          const h = await p.evaluate(() => document.getElementById("u-handle").textContent.replace(/\s+/g, " ").trim());
          /* The large picture, or the whole body that stands in its place (social/body-stand.js). */
          const ps = await patches(p, "#u-disc, [data-u-body]");
          chk(h === "Courier BrassKestrel482" && ps.length === 1 && !ps[0].patch && ps[0].size >= 64, `a profile (${at}): the rank in the heading, and no patch on the large picture (release 252: one insignia)`, JSON.stringify({ h, ps }));
          await ctx.close();
        }
      }
      /* Your own rank, large: You and Stats, in both builds. */
      {
        const { ctx, p } = await open("/menu/you/", { width, theme, level: 7 });
        /* Release 229 (the owner, November 30, 2026: "no need to
           duplicate the rank text here"): the rank before the codename is
           the link to the ranks page, its insignia as tall as the
           letters; the next rank's threshold is the speed tile's line. */
        await p.waitForSelector("[data-you-handle] .you-head__rank", { timeout: 10000 }).catch(() => {});
        const own = await p.evaluate(() => {
          const a = document.querySelector("[data-you-handle] .you-head__rank");
          const svg = a && a.querySelector("svg"), h = document.querySelector("[data-you-handle]");
          const fs = parseFloat(getComputedStyle(h).fontSize);
          return { row: !!document.querySelector("[data-you-head] [data-rank-own]"), href: a && a.getAttribute("href"), label: a && a.getAttribute("aria-label"), w: svg ? Math.round(svg.getBoundingClientRect().width) : 0, fs: Math.round(fs), sub: (document.querySelector("[data-you-speed-sub]") || {}).textContent, streakSub: (document.querySelector("[data-you-streak]").closest(".ap-tile").querySelector(".ap-tile__sub") || {}).textContent.replace(/\u00a0/g, "").trim(), above: a && document.querySelector("[data-you-handle] .codename") ? a.getBoundingClientRect().bottom <= document.querySelector("[data-you-handle] .codename").getBoundingClientRect().top + 1 : null, afs: a ? Math.round(parseFloat(getComputedStyle(a).fontSize)) : 0 };
        });
        chk(!own.row && own.href === "/ranks/" && own.label === "Scout, all the ranks" && own.w === 16 && own.sub === "Last 30 days" && own.streakSub === "" && (own.above === null || (own.above === true && own.afs < own.fs)), `You (${at}): the rank is the link to the ranks page on its own line above the codename, smaller, its insignia 16 px; the speed tile says only Last 30 days, the streak tile has no caption`, JSON.stringify(own));
        const head = await p.evaluate(() => document.querySelector("[data-you-handle]").textContent.replace(/\s+/g, " ").trim());
        chk(head === (API ? `Scout ${ME}` : "Scout"), API ? "and your rank before your codename in the head" : "and, without a codename, your rank alone in its place", head);
        await shot(p, `you-${width}-${theme}${API ? "" : "-no-accounts"}`);
        await ctx.close();
      }
      if (width === 390) {
        const { ctx, p } = await open("/stats/", { width, theme, level: 9 });
        await p.waitForSelector("#level [data-rank-own]:not([hidden])", { timeout: 15000 }).catch(() => {});
        const own = await p.evaluate(() => { const el = document.querySelector("#level [data-rank-own]"); return el ? { shown: !el.hidden, name: el.querySelector("[data-rank-own-name]").textContent, next: el.querySelector("[data-rank-own-next]").textContent, w: el.querySelector("svg") ? Math.round(el.querySelector("svg").getBoundingClientRect().width) : 0 } : null; });
        chk(own && own.shown && own.name === "Courier" && own.next === "Fighter at 50 wpm" && own.w === 48, `Stats (${at}): your rank at 48 px, and the next rank's threshold`, JSON.stringify(own));
        /* A kept rank above the pace (release 316): Field Commander, level 15. */
        {
          const k = await open("/stats/", { width, theme, level: 15, kept: { n: 10, held: { 11: 4 } } });
          await k.p.waitForSelector("#level [data-rank-own]:not([hidden])", { timeout: 15000 }).catch(() => {});
          const o = await k.p.evaluate(() => { const el = document.querySelector("#level [data-rank-own]"); return el ? { name: el.querySelector("[data-rank-own-name]").textContent, next: el.querySelector("[data-rank-own-next]").textContent, pace: el.querySelector("[data-rank-own-pace]").textContent, paceShown: !el.querySelector("[data-rank-own-pace]").hidden } : null; });
          chk(o && o.name === "Field Commander" && o.next.startsWith("Commander at 125 wpm") && o.pace === "Typing at Squad Leader pace this week" && o.paceShown, `Stats (${at}): the kept rank, Field Commander, with the pace beside it`, JSON.stringify(o));
          await k.p.goto(B + "/ranks/", { waitUntil: "load" });
          await k.p.waitForSelector("[data-ranks-you]:not([hidden])", { timeout: 10000 }).catch(() => {});
          const r = await k.p.evaluate(() => ({ name: document.querySelector("[data-ranks-you-name]").textContent, level: document.querySelector("[data-ranks-you-level]").textContent, next: document.querySelector("[data-ranks-you-next]").textContent, held: document.querySelector("[data-ranks-you-held]").hidden ? "" : document.querySelector("[data-ranks-you-held]").textContent, mine: (document.querySelector(".ranks-row[aria-current]") || {}).dataset && document.querySelector(".ranks-row[aria-current]").dataset.rank }));
          chk(r.name === "Field Commander" && /^Level 15 \u00b7 \d+\.\d\d wpm$/.test(r.level) && /^\d+\.\d\d wpm to Commander$/.test(r.next) && r.held === "" && r.mine === "field-commander", `Ranks (${at}): your kept rank, the level and speed on one line, the way to the next rank on the next, and no run count before the pace reaches the next rank's first level`, JSON.stringify(r));
          const rail = await k.p.evaluate(() => ({ ways: [...document.querySelectorAll(".ranks-list > li")].map((li) => li.dataset.way || "").join(), bars: [...document.querySelectorAll("[data-ranks-way]")].filter((b) => b.checkVisibility()).map((b) => [b.closest(".ranks-row").dataset.rank, parseFloat(b.querySelector("i").style.width), b.getAttribute("aria-hidden")]) }));
          chk(/^(past,)+here(,next)+$/.test(rail.ways) && rail.bars.length === 1 && rail.bars[0][0] === "field-commander" && rail.bars[0][1] >= 0 && rail.bars[0][1] < 100 && rail.bars[0][2] === "true", `Ranks (${at}): the rail is solid through the ranks you have and dashed past them, with one bar, in your own row`, JSON.stringify(rail));
          const back = await k.p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]").map((x) => x.skill && x.skill.kept));
          chk(JSON.stringify(back[0]) === JSON.stringify({ n: 10, held: { 11: 4 } }), `the profile keeps the rank it had (${at})`, JSON.stringify(back));
          await k.ctx.close();
        }
        /* The pace has reached the next rank's first level: the runs counted toward it show. */
        {
          const k = await open("/ranks/", { width, theme, level: 26, kept: { n: 10, held: { 11: 4 } } });
          await k.p.waitForSelector("[data-ranks-you]:not([hidden])", { timeout: 10000 }).catch(() => {});
          const r = await k.p.evaluate(() => ({ name: document.querySelector("[data-ranks-you-name]").textContent, held: document.querySelector("[data-ranks-you-held]").hidden ? "" : document.querySelector("[data-ranks-you-held]").textContent, info: !!document.querySelector("[data-ranks-you] .info-btn[data-opens=ranks-card-about]") && !!document.getElementById("ranks-card-about"), about: !!document.getElementById("ranks-about") && /Speed/.test(document.getElementById("ranks-about").textContent) && /Reads/.test(document.getElementById("ranks-about").textContent), table: !!document.querySelector(".ranks-how"), foot: !!document.querySelector("#ranks-where .glist__footnote") }));
          chk(r.name === "Field Commander" && r.held === "4 of 10 runs toward Commander" && r.info && r.about && !r.table && !r.foot, `Ranks (${at}): once the pace reaches the next rank, "4 of 10 runs toward Commander"; the card and the title have their information windows; no What it takes section, no paragraph under Where your rank shows`, JSON.stringify(r));
          await k.ctx.close();
        }
        {
          /* No kept rank, a level and a reading: the backfill gives the rank of the level, once, on load. */
          const k = await open("/ranks/", { width, theme, level: 13 });
          await k.p.waitForSelector("[data-ranks-you]:not([hidden])", { timeout: 10000 }).catch(() => {});
          const back = await k.p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]").map((x) => x.skill && x.skill.kept));
          const nm = await k.p.evaluate(() => document.querySelector("[data-ranks-you-name]").textContent);
          chk(back[0] && back[0].n >= 6 && nm === "Marksman", `the backfill on load: a profile with a level and no kept rank keeps its level's rank (${at})`, JSON.stringify([back, nm]));
          await k.ctx.close();
        }
        await ctx.close();
      }
    }
  }
  chk(!errors.length, "no script errors", errors.slice(0, 3).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks F are skipped)");

/* The owner, December 7, 2026: "What it takes" is not on the Ranks page; its rows are in the information window at the title, in full, with the paragraph that was under Where your rank shows. */
{
  const njk = read("src/ranks.njk");
  chk(!/ranks-how|ranks-how-title/.test(njk) && /opens: "ranks-about"/.test(njk) && /you\.help\("ranks-about"/.test(njk) && ["Level", "Speed", "Reads", "Rank"].every((t) => njk.includes(`["${t}", `)) && njk.includes('["Where your rank shows", whereMore]') && !/glist__footnote/.test(njk),
    "the Ranks page has no What it takes section: Level, Speed, Reads and Rank are in the title's information window, with where the rank shows");
  chk(/data-opens="ranks-card-about"/.test(njk) && /you\.help\("ranks-card-about"/.test(njk), "the Your rank card has its own information window, for what the runs toward the next rank are");
}

console.log(`\n${fails ? `${fails} FAILED` : "all passed"}`);
process.exit(fails ? 1 : 0);
