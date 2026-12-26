/* Every achievement at its threshold and just short of it
   (scripts/check-achievements.mjs, section N; notes/achievements-audit.md).

   THRESHOLDS maps each id of the catalog, retired ones included, to
     what   the condition the code tests, in words
     at     a constructed profile (and, for an achievement judged on the
            run being saved, that run) that earns it
     below  the same one step short: one run, one day, one character,
            one tenth of a wpm, one lesson fewer, or the wrong mode
   A function returns them fresh, so no case shares an object with
   another. The gate fails for an id with no row, and for a row whose
   id the catalog does not have.

   Days are counted from Monday, January 5, 2026; local times are built
   with the Date constructor, so a run "at 6:59 AM" is at 6:59 AM in the
   time zone the gate runs in, as achievements read it. */

import { readFileSync } from "node:fs";
import { STAGES, COURSE_STAGES } from "../../src/assets/js/engine/course.js";
import { monthlyGoal } from "../../src/assets/js/engine/periodic.js";
import { CHALLENGE_ALIASES } from "../../src/assets/js/engine/catalog.js";
import { GAME_KEYS, ALL_MODES, RETIRED_GAME_KEYS, RETIRED_MODE_KEYS } from "../../src/assets/js/engine/achievements.js";
import { KINDS as PUZZLE_KINDS } from "../../src/assets/js/puzzles/kinds.js";

const P = (o = {}) => ({ lifetime: {}, sessions: [], daily: {}, hourly: {}, achievements: [], ...o });
const range = (n, from = 0) => Array.from({ length: n }, (_, i) => from + i);
const iso = (n) => { const d = new Date(Date.UTC(2026, 0, 5)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const local = (y, mo, d, h, mi = 0) => new Date(y, mo, d, h, mi).toISOString();
const run = (i = 0, over = {}) => ({ id: `r${i}`, at: new Date(Date.UTC(2026, 0, 5, 12, 0, 0, 0) + i * 1000).toISOString(), mode: "time", wpm: 50, acc: 96, cons: 70, chars: 250, errors: 3, ms: 30000, layout: "qwerty", lang: "en-1k", ...over });
const runs = (n, over = {}) => range(n).map((i) => run(i, typeof over === "function" ? over(i) : over));
const withRuns = (list) => P({ sessions: list.slice().reverse() });   // kept newest first
const days = (list, b = { sessions: 1, timeMs: 60000, chars: 300 }) => Object.fromEntries(list.map((n) => [iso(n), { ...b }]));
const onDays = (list) => P({ daily: days(list) });
const life = (k, v) => P({ lifetime: { [k]: v } });
const lessons = (ids) => Object.fromEntries(ids.map((i) => [String(i), { wpm: 30, acc: 95 }]));
const stageIds = (stage) => stage.ranges.flatMap(([lo, hi]) => range(hi - lo + 1, lo));
const games = (byMode) => P({ gameStats: { rounds: 0, byMode } });
const keyed = (n, f) => Object.fromEntries(range(n).map(f));
const typed = (text, over = {}) => ({ ...run(0, over), typedText: text });

const T = {};
const row = (id, what, at, below) => { T[id] = { what, at, below }; };
/* A pair of profiles, or of [profile, run] for an achievement judged on
   the run being saved. */
const pp = (at, below) => [() => at(), () => below()];

/* ── Lifetime totals ─────────────────────────────────────────────── */
for (const [id, n] of [["first-1k-chars", 1e3], ["ten-k-chars", 1e4], ["fifty-k-chars", 5e4], ["hundred-k-chars", 1e5], ["half-million-chars", 5e5], ["million-chars", 1e6],
  ["vol-1k", 1e3], ["vol-10k", 1e4], ["vol-100k", 1e5], ["vol-1m", 1e6], ["chars-2m", 2e6], ["chars-5m", 5e6], ["chars-10m", 1e7], ["five-million-chars", 5e6], ["ten-million-chars", 1e7], ["chars-25m", 2.5e7], ["chars-50m", 5e7]]) {
  row(id, `characters typed in all (lifetime.chars) ${n.toLocaleString("en-US")} or more`, ...pp(() => life("chars", n), () => life("chars", n - 1)));
}
for (const [id, n] of [["first-session", 1], ["sessions-5", 5], ["sessions-10", 10], ["sessions-25", 25], ["sessions-50", 50], ["sessions-100", 100], ["sessions-200", 200], ["sessions-500", 500],
  ["sessions-250", 250], ["sessions-1000", 1000], ["sessions-2000", 2000], ["sessions-5000", 5000], ["sessions-10000", 10000]]) {
  row(id, `runs in all (lifetime.sessions) ${n.toLocaleString("en-US")} or more`, ...pp(() => life("sessions", n), () => life("sessions", n - 1)));
}
for (const [id, min] of [["time-30min", 30], ["time-2h", 120], ["time-10h", 600], ["time-50h", 3000], ["time-1h", 60], ["time-5h", 300], ["time-25h", 1500], ["time-100h", 6000], ["time-500h", 30000],
  ["time-250h", 15000], ["time-1000h", 60000], ["hours-10", 600], ["hours-50", 3000], ["hours-100", 6000]]) {
  row(id, `time typed in all (lifetime.totalMs) ${min} minutes or more`, ...pp(() => life("totalMs", min * 60000), () => life("totalMs", min * 60000 - 1)));
}

/* ── Speed ───────────────────────────────────────────────────────── */
for (const w of [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 200]) {
  row(`wpm-${w}`, `fastest counted test (lifetime.bestTestWpm) ${w} wpm or more`, ...pp(() => life("bestTestWpm", w), () => life("bestTestWpm", w - 0.1)));
}
for (const [id, w, c] of [["speed-300-chars", 100, 300], ["sustain-60-500", 60, 500], ["sustain-80-500", 80, 500], ["sustain-100-1000", 100, 1000], ["sustain-120-2000", 120, 2000], ["sustain-40-1000", 40, 1000], ["sustain-140-2000", 140, 2000]]) {
  row(id, `a fair run (no early end, pause or modifier) at ${w} wpm or more of ${c} characters or more`,
    ...pp(() => withRuns(runs(1, { wpm: w, chars: c })), () => withRuns([run(0, { wpm: w - 0.1, chars: c }), run(1, { wpm: w, chars: c - 1 }), run(2, { wpm: w + 50, chars: c, noBest: "paused" })])));
}

/* ── Accuracy ────────────────────────────────────────────────────── */
for (const [id, a] of [["acc-90", 90], ["acc-95", 95], ["acc-98", 98], ["acc-100", 100], ["acc-99", 99], ["acc-995", 99.5]]) {
  row(id, `a run at ${a}% accuracy or more`, ...pp(() => withRuns(runs(1, { acc: a })), () => withRuns([run(0, { acc: a - 0.1 }), run(1, { acc: 100, suspect: true })])));
}
for (const [id, a, c] of [["acc-100-long", 100, 500], ["acc-99-medium", 99, 200], ["acc-100-1000", 100, 1000], ["acc-99-5", 99.5, 250], ["acc-100-marathon", 100, 500]]) {
  row(id, `a run at ${a}% accuracy of ${c} characters or more`, ...pp(() => withRuns(runs(1, { acc: a, chars: c })), () => withRuns([run(0, { acc: a, chars: c - 1 }), run(1, { acc: a - 0.1, chars: c })])));
}
row("no-backspace-100", "the run being saved: 100 characters or more, and no Backspace in its keystroke log",
  () => [P(), { ...run(0, { chars: 100 }), backspaces: 0 }], () => [P(), { ...run(0, { chars: 100 }), backspaces: 1 }]);
for (const [w, a] of [[40, 100], [60, 100], [80, 100], [100, 100], [120, 100], [90, 99], [120, 99]]) {
  row(`clean-${w}-${a}`, `a fair run at ${w} wpm or more and ${a}% accuracy or more, of 100 characters or more`,
    ...pp(() => withRuns(runs(1, { wpm: w, acc: a, chars: 100 })), () => withRuns([run(0, { wpm: w - 0.1, acc: a, chars: 100 }), run(1, { wpm: w, acc: a, chars: 99 }), run(2, { wpm: w, acc: a - 0.1, chars: 100 })])));
}
row("acc100-runs-10", "10 runs at 100% accuracy", ...pp(() => withRuns(runs(10, { acc: 100 })), () => withRuns(runs(10, (i) => ({ acc: i ? 100 : 99.9 })))));
row("acc100-runs-50", "50 runs at 100% accuracy", ...pp(() => withRuns(runs(50, { acc: 100 })), () => withRuns(runs(49, { acc: 100 }))));
row("acc95-row-10", "10 runs in a row, in the order typed, at 95% accuracy or more", ...pp(() => withRuns(runs(10, { acc: 95 })), () => withRuns(runs(19, (i) => ({ acc: i === 9 ? 94.9 : 95 })))));
row("acc98-row-10", "10 runs in a row, in the order typed, at 98% accuracy or more", ...pp(() => withRuns(runs(10, { acc: 98 })), () => withRuns(runs(19, (i) => ({ acc: i === 9 ? 97.9 : 98 })))));

/* ── Levels ──────────────────────────────────────────────────────── */
for (const lv of [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 31, 35]) {
  row(`level-${lv}`, `highest level reached on any track (skill.peak) ${lv} or more; level ${lv} is ${(lv - 1) * 5} wpm (engine/skill.js)`,
    ...pp(() => P({ skill: { peak: lv } }), () => P({ skill: { peak: lv - 1 } })));
}

/* ── Streaks ─────────────────────────────────────────────────────── */
for (const n of [2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 100, 180, 250, 365, 500]) {
  row(`streak-${n}`, `the longest run of consecutive days with runs ${n} or more`, ...pp(() => onDays(range(n)), () => onDays([...range(n - 1), ...range(n - 1, n + 1)])));
}

/* ── Lessons ─────────────────────────────────────────────────────── */
row("lesson-first", "lesson 1 has a best (passed)", ...pp(() => P({ lessonBests: lessons([1]) }), () => P({ lessonBests: lessons([2]) })));
row("lesson-stage-1", `every lesson of stage 1 (${stageIds(STAGES[0]).length}) has a best`, ...pp(() => P({ lessonBests: lessons(stageIds(STAGES[0])) }), () => P({ lessonBests: lessons(stageIds(STAGES[0]).slice(0, -1)) })));
row("lesson-foundation", "lessons 1 to 9 all have a best", ...pp(() => P({ lessonBests: lessons(range(9, 1)) }), () => P({ lessonBests: lessons(range(8, 1)) })));
row("lesson-graduate", "a lesson of the course's last stage has a best", ...pp(() => P({ lessonBests: lessons([stageIds(COURSE_STAGES[COURSE_STAGES.length - 1])[0]]) }), () => P({ lessonBests: lessons([20, 21, 22, 23, 24]) })));
{
  /* Curriculum master: every lesson of the course (release 247: the
     course is no longer ids 1 to 500). */
  const all = STAGES.flatMap((st) => stageIds(st));
  row("lesson-500", `every lesson of the course (${all.length}) has a best`, ...pp(() => P({ lessonBests: lessons(all) }), () => P({ lessonBests: lessons(all.slice(1)) })));
}
for (const [id, n] of [["lesson-half", 12], ["lesson-all", 80], ["lesson-50", 50], ["lesson-100", 100], ["lesson-250", 250]]) {
  row(id, `numbered lessons with a best ${n} or more${n === 500 ? " (all of them)" : ""}`, ...pp(() => P({ lessonBests: lessons(range(n, 1)) }), () => P({ lessonBests: { ...lessons(range(n - 1, 1)), "custom:mine": { wpm: 90, acc: 99 } } })));
}
for (const n of [3, 10, 25, 50]) {
  row(`lesson-${n}-passed`, `numbered lessons passed (a best, or a passed lesson result) ${n} or more`,
    ...pp(() => P({ lessonResults: range(n, 1).map((i) => ({ lessonId: i, passed: true })) }), () => P({ lessonResults: [...range(n - 1, 1).map((i) => ({ lessonId: i, passed: true })), { lessonId: "custom:abc", passed: true }, { lessonId: 400, passed: false }] })));
}
for (const w of [40, 60, 80]) row(`lesson-wpm-${w}`, `the best of a numbered lesson at ${w} wpm or more`, ...pp(() => P({ lessonBests: { 5: { wpm: w, acc: 95 } } }), () => P({ lessonBests: { 5: { wpm: w - 0.1, acc: 95 }, "custom:abc": { wpm: w + 40, acc: 99 } } })));
COURSE_STAGES.filter((stage) => stage.index !== 0).forEach((stage) => {
  const ids = stageIds(stage);
  row(`course-stage-${stage.index + 1}`, `every lesson of stage ${stage.num} (${ids.length}) has a best`, ...pp(() => P({ lessonBests: lessons(ids) }), () => P({ lessonBests: lessons(ids.slice(0, -1)) })));
});

/* ── Modes ───────────────────────────────────────────────────────── */
const langRuns = (ls) => withRuns(ls.map((l, i) => run(i, { lang: l })));
row("polyglot", "runs from the word lists of 3 languages or more (the two letters a list's id begins with)", ...pp(() => langRuns(["en-1k", "es-1k", "fr-1k"]), () => langRuns(["en-1k", "en-5k", "es-1k", "code-js"])));
for (const id of ["five-modes", "modes-5"]) row(id, "runs of 5 different modes or more", ...pp(() => withRuns(["time", "words", "quote", "zen", "poem"].map((m, i) => run(i, { mode: m }))), () => withRuns(["time", "words", "quote", "zen", "zen"].map((m, i) => run(i, { mode: m })))));
for (const [id, w] of [["code-mode-50", 50], ["code-mode-80", 80]]) row(id, `a fair run on a code list at ${w} wpm or more`, ...pp(() => withRuns(runs(1, { lang: "code-js", wpm: w })), () => withRuns([run(0, { lang: "code-js", wpm: w - 0.1 }), run(1, { lang: "en-1k", wpm: w + 20 })])));
row("numbers-master", "a fair run on the Numbers list at 50 wpm or more", ...pp(() => withRuns(runs(1, { lang: "numbers", wpm: 50 })), () => withRuns([run(0, { lang: "numbers", wpm: 49.9 }), run(1, { lang: "en-1k", wpm: 90 })])));
row("punctuation-master", "a fair run on the Punctuation list at 60 wpm or more", ...pp(() => withRuns(runs(1, { lang: "punctuation", wpm: 60 })), () => withRuns([run(0, { lang: "punctuation", wpm: 59.9 }), run(1, { lang: "en-1k", wpm: 90 })])));
row("zen-1k", "a Zen run of 1,000 characters or more", ...pp(() => withRuns(runs(1, { mode: "zen", chars: 1000 })), () => withRuns([run(0, { mode: "zen", chars: 999 }), run(1, { mode: "time", chars: 5000 })])));

/* ── Challenges ──────────────────────────────────────────────────── */
const bests = (ids) => Object.fromEntries(ids.map((id) => [id, { wpm: 40, acc: 96 }]));
for (const [id, n] of [["challenge-first", 1], ["challenge-five", 5], ["challenge-10", 10], ["challenge-all", 25], ["challenge-50", 50], ["challenge-100", 100], ["challenge-250", 250], ["challenge-500", 500]]) {
  row(id, `different challenges cleared (challengeBests) ${n} or more`, ...pp(() => P({ challengeBests: bests(range(n).map((i) => `c-${i}`)) }), () => P({ challengeBests: bests(range(n - 1).map((i) => `c-${i}`)) })));
}
const FAMILY_EXAMPLE = { speed: "sp-15-20", distance: "ds-25-20", accuracy: "ac-50-97-20", endurance: "nd-5-30", consistency: "cs-60-70-30", nofix: "nf-50-95-30", stop: "so-50-30", second: "sw-3-45", language: "lg-en-1k-30", code: "cd-code-js-25", marks: "mk-numbers-50-35", texts: "tx-quote-short-40", yours: "yk-30" };
for (const [f, ex] of Object.entries(FAMILY_EXAMPLE)) {
  const other = f === "speed" ? "ds-25-20" : "sp-15-20";
  row(`challenge-family-${f}`, `a challenge of the ${f} family cleared`, ...pp(() => P({ challengeBests: bests([ex]) }), () => P({ challengeBests: bests([other]) })));
}
const dailyIn = (list) => P({ dailyChallenges: { d: Object.fromEntries(list.map((n) => [iso(n), "x"])), w: {} } });
for (const n of [3, 7, 14, 30, 100]) row(`daily-${n}`, `the daily challenge cleared ${n} days in a row`, ...pp(() => dailyIn(range(n)), () => dailyIn([...range(n - 1), ...range(n - 1, n + 1)])));
row("dailies-50", "the daily challenge cleared on 50 different days", ...pp(() => dailyIn(range(50).map((i) => i * 2)), () => dailyIn(range(49).map((i) => i * 2))));
const weeklies = (n) => P({ dailyChallenges: { d: {}, w: Object.fromEntries(range(n).map((i) => [`2026-W${String(i + 1).padStart(2, "0")}`, "x"])) } });
for (const n of [4, 12, 52]) row(`weekly-${n}`, `the weekly challenge cleared in ${n} different weeks`, ...pp(() => weeklies(n), () => weeklies(n - 1)));
/* The month's goal, met in each of the first n months of 2026 (and,
   below, n - 1 of them). */
const monthDays = (key, goal) => {
  const out = {};
  if (goal.kind === "days") for (let d = 1; d <= goal.amount; d++) out[`${key}-${String(d).padStart(2, "0")}`] = { sessions: 1, timeMs: 1000, chars: 10 };
  else out[`${key}-01`] = goal.kind === "words" ? { sessions: 1, timeMs: 1000, chars: goal.amount * 5 } : { sessions: 1, timeMs: goal.amount * 3600000, chars: 10 };
  return out;
};
const monthsMet = (n) => P({ daily: Object.assign({}, ...range(n).map((m) => { const k = `${2025 + Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}`; return monthDays(k, monthlyGoal(k)); })) });
for (const n of [1, 6, 12]) row(`monthly-${n}`, `the month's goal met in ${n} different months (game rounds count, engine/periodic.js)`, ...pp(() => monthsMet(n), () => monthsMet(n - 1)));
for (const [id, n] of [["year-words-100k", 1e5], ["year-words-500k", 5e5], ["year-words-1m", 1e6]]) {
  row(id, `${n.toLocaleString("en-US")} words (characters / 5, game rounds included) in one calendar year`,
    ...pp(() => P({ daily: { "2026-03-01": { sessions: 1, timeMs: 1, chars: n * 5 } } }), () => P({ daily: { "2026-03-01": { sessions: 1, timeMs: 1, chars: n * 5 - 1 }, "2025-03-01": { sessions: 1, timeMs: 1, chars: n * 5 - 1 } } })));
}
for (const [id, h] of [["year-hours-25", 25], ["year-hours-100", 100], ["year-hours-250", 250]]) {
  row(id, `${h} hours typed (game rounds included) in one calendar year`,
    ...pp(() => P({ daily: { "2026-03-01": { sessions: 1, timeMs: h * 3600000, chars: 1 } } }), () => P({ daily: { "2026-03-01": { sessions: 1, timeMs: h * 3600000 - 1, chars: 1 }, "2025-03-01": { sessions: 1, timeMs: h * 3600000 - 1, chars: 1 } } })));
}
for (const [id, n] of [["year-days-100", 100], ["year-days-200", 200], ["year-days-300", 300]]) {
  const yearDays = (k, year) => Object.fromEntries(range(k).map((i) => { const d = new Date(Date.UTC(year, 0, 1 + i)); return [d.toISOString().slice(0, 10), { sessions: 1, timeMs: 1, chars: 1 }]; }));
  row(id, `${n} days with a run or a game round in one calendar year`, ...pp(() => P({ daily: yearDays(n, 2026) }), () => P({ daily: { ...yearDays(n - 1, 2026), ...yearDays(n - 1, 2025) } })));
}
const NAMED = { "tier-bronze": "speed-tier-bronze", "tier-silver": "speed-tier-silver", "tier-gold": "speed-tier-gold", "tier-platinum": "speed-tier-platinum", "tier-diamond": "speed-tier-diamond",
  "challenge-perfect-100": "perfect-100", "challenge-precision-50": "precision-50", "challenge-stop-error": "stop-on-error", "challenge-no-backspace": "no-backspace", "challenge-hour": "hour-of-power",
  "challenge-1000-words": "word-1000", "challenge-lightning": "lightning-15", "challenge-alphabet": "alphabet-sprint", "challenge-poetry": "poetry-run", "challenge-speech": "speech-run" };
for (const [id, old] of Object.entries(NAMED)) {
  const now = CHALLENGE_ALIASES[old] || old;
  row(id, `the challenge ${old}${now !== old ? ` (now ${now})` : ""} cleared, under either id`, ...pp(() => P({ challengeBests: bests([now]) }), () => P({ challengeBests: bests(["sp-15-20"]) })));
}
const CLASSIC = ["sprint", "marathon", "word-100", "word-500", "quote-chase", "mountain-climb", "pangram", "numbers", "punctuation", "code-mode"];
row("challenges-all-classic", "the ten first challenges all cleared, under either id", ...pp(() => P({ challengeBests: bests(CLASSIC.map((c) => CHALLENGE_ALIASES[c] || c)) }), () => P({ challengeBests: bests(CLASSIC.slice(1).map((c) => CHALLENGE_ALIASES[c] || c)) })));
const TIERS = ["speed-tier-bronze", "speed-tier-silver", "speed-tier-gold", "speed-tier-platinum", "speed-tier-diamond"];
row("challenges-all-tiers", "the five speed tiers all cleared", ...pp(() => P({ challengeBests: bests(TIERS) }), () => P({ challengeBests: bests(TIERS.slice(1)) })));

/* ── Drills ──────────────────────────────────────────────────────── */
for (const n of [10, 25, 50, 100, 250]) row(`drills-${n}`, `different drills done (drillBests, kept at 95% over 20 keys) ${n} or more`, ...pp(() => P({ drillBests: bests(range(n).map((i) => `d-${i}`)) }), () => P({ drillBests: bests(range(n - 1).map((i) => `d-${i}`)) })));
for (const [id, ex, other] of [["drill-places", "home-row", "bigram-th"], ["drill-pairs", "bigram-th", "home-row"], ["drill-yours", "you-keys", "home-row"], ["drill-bands", "fq-en-100-200", "home-row"], ["drill-numbers", "num-pairs", "sym-excl"],
  ["drill-symbols", "sym-excl", "num-pairs"], ["drill-code", "cx-code-js-keywords", "sym-excl"], ["drill-everyone", "everyone-missed", "you-keys"]]) {
  row(id, `a drill of its family done (${ex})`, ...pp(() => P({ drillBests: bests([ex]) }), () => P({ drillBests: bests([other]) })));
}

/* ── Bests ───────────────────────────────────────────────────────── */
const tb = (keys) => P({ testBests: Object.fromEntries(keys.map((k) => [k, { wpm: 50, acc: 96 }])) });
const setup = (mode, n, list = "en-1k") => `${mode}:${n}|${list}|-|standard|qwerty`;
for (const n of [15, 30, 60, 120, 300]) row(`pr-time-${n}`, `a personal best for a ${n}-second test, of any list or rules`, ...pp(() => tb([setup("time", n, "es-1k")]), () => tb([setup("time", n === 15 ? 30 : 15), setup("words", n)])));
for (const n of [10, 25, 50, 100]) row(`pr-words-${n}`, `a personal best for a ${n}-word test`, ...pp(() => tb([setup("words", n)]), () => tb([setup("words", n === 10 ? 25 : 10), setup("time", n)])));
row("all-time-prs", "personal bests at 15, 30, 60, 120 and 300 seconds", ...pp(() => tb([15, 30, 60, 120, 300].map((n) => setup("time", n))), () => tb([15, 30, 60, 120].map((n) => setup("time", n)))));
row("all-word-prs", "personal bests at 10, 25, 50 and 100 words", ...pp(() => tb([10, 25, 50, 100].map((n) => setup("words", n))), () => tb([10, 25, 50].map((n) => setup("words", n)))));
row("pr-quote", "a personal best for a quote test", ...pp(() => tb(["quote:short|-|-|standard|qwerty"]), () => tb([setup("time", 30), "dialogue:short|-|-|standard|qwerty"])));
row("pr-dialogue", "a personal best for a dialogue test", ...pp(() => tb(["dialogue:short|-|-|standard|qwerty"]), () => tb(["quote:short|-|-|standard|qwerty"])));
row("bests-10", "personal bests on 10 setups of timed and word tests", ...pp(() => tb(range(10).map((i) => setup(i < 5 ? "time" : "words", [15, 30, 60, 120, 300, 10, 25, 50, 100, 10][i], i === 9 ? "es-1k" : "en-1k"))), () => tb([...range(9).map((i) => setup("time", 15, `l${i}-1k`)), "quote:short|-|-|standard|qwerty"])));
row("quote-bests-10", "your own best on 10 different quotes (qid)", ...pp(() => tb(range(10).map((i) => `qid:q${i}|standard|qwerty`)), () => tb(range(10).map((i) => `qid:q${i % 9}|${i === 9 ? "expert" : "standard"}|qwerty`))));

/* ── Special ─────────────────────────────────────────────────────── */
row("comeback", "7 days or more with no run, between two days with runs", ...pp(() => onDays([0, 8]), () => onDays([0, 7, 14, 21])));
row("custom-text", "a run of your texts (mode custom)", ...pp(() => withRuns(runs(1, { mode: "custom" })), () => withRuns(runs(1, { mode: "time" }))));
const book = (n, per, slug = (b) => `book-${b}`) => Object.fromEntries(range(n).map((b) => [slug(b), { typed: keyed(per, (i) => [`${i % 3}:p${i}`, { at: "x" }]) }]));
row("library-reader", "a paragraph of the library typed (not a text of your own)", ...pp(() => P({ bookProgress: book(1, 1) }), () => P({ bookProgress: book(1, 5, () => "custom:mine") })));
row("speed-and-acc", "a fair run at 80 wpm or more and 98% accuracy or more", ...pp(() => withRuns(runs(1, { wpm: 80, acc: 98 })), () => withRuns([run(0, { wpm: 79.9, acc: 99 }), run(1, { wpm: 90, acc: 97.9 })])));
row("epic-quote", "a quote run of 500 characters or more", ...pp(() => withRuns(runs(1, { mode: "quote", chars: 500 })), () => withRuns([run(0, { mode: "quote", chars: 499 }), run(1, { mode: "time", chars: 900 })])));
const ALPHA = "abcdefghijklmnopqrstuvwxyz";
row("fox-pangram", "the run being saved: a pangram of the site's list (src/data/pangrams.json) typed whole, and no error in the run", () => [P(), typed("Pack my box with five dozen liquor jugs.", { errors: 0 })], () => [P(), typed("Pack my box with five dozen liquor jugs.", { errors: 1 })]);
row("easter-alphabet", "the run being saved: the text typed holds all 26 letters (retired: the same as Quick brown fox until November 22, 2026)", () => [P(), typed("pack my box with five dozen liquor jugs")], () => [P(), typed("pack my box with five dozen liquor mugs")]);
row("alphabet-word", "the run being saved: the text typed holds the letters a to z in a row, spaces allowed", () => [P(), typed("a b c d e f g h i j k l m n o p q r s t u v w x y z")], () => [P(), typed(ALPHA.slice(0, 13) + "x" + ALPHA.slice(13))]);
row("easter-fox", "the run being saved: the text typed holds \"quick brown fox jumps over the lazy dog\"", () => [P(), typed("The quick brown fox jumps over the lazy dog.")], () => [P(), typed("The quick brown fox jumps over the lazy cat.")]);
row("easter-pangram-2", "the run being saved: the text typed holds \"sphinx of black quartz\"", () => [P(), typed("Sphinx of black quartz, judge my vow.")], () => [P(), typed("Sphinx of white quartz, judge my vow.")]);
row("easter-100-on-fox", "the run being saved: a fair run at 100 wpm or more whose text typed holds the classic pangram", () => [P(), typed("the quick brown fox jumps over the lazy dog", { wpm: 100 })], () => [P(), typed("the quick brown fox jumps over the lazy dog", { wpm: 99.9 })]);
row("easter-leetspeak", "the run being saved: the text typed holds the first 50 digits of pi", () => [P(), typed("3.14159265358979323846264338327950288419716939937510")], () => [P(), typed("3.1415926535897932384626433832795028841971693993751")]);
row("easter-call-me-ishmael", "the run being saved: the text typed begins \"Call me Ishmael\"", () => [P(), typed("Call me Ishmael. Some years ago")], () => [P(), typed("They call me Ishmael.")]);
row("easter-zen-master", "a Zen run that lasted 30 minutes or more", ...pp(() => withRuns(runs(1, { mode: "zen", ms: 1800000 })), () => withRuns([run(0, { mode: "zen", ms: 1799000 }), run(1, { mode: "time", ms: 3600000 })])));
row("easter-no-mistakes-1k", "the run being saved: 100% accuracy, 1,000 characters or more, and no Backspace", () => [P(), { ...run(0, { acc: 100, chars: 1000 }), backspaces: 0 }], () => [P(), { ...run(0, { acc: 100, chars: 1000 }), backspaces: 1 }]);
row("easter-three-in-row", "three fair runs in a row at 90 wpm or more and 95% accuracy or more", ...pp(() => withRuns(runs(3, { wpm: 90, acc: 95 })), () => withRuns(runs(5, (i) => ({ wpm: i === 2 ? 89.9 : 90, acc: 95 })))));
row("no-mistakes", "a run of 100 characters or more with no errors", ...pp(() => withRuns(runs(1, { errors: 0, chars: 100 })), () => withRuns([run(0, { errors: 0, chars: 99 }), run(1, { errors: 1, chars: 900 })])));
row("easter-leap", "a run on February 29, local time", ...pp(() => withRuns([run(0, { at: local(2028, 1, 29, 12) })]), () => withRuns([run(0, { at: local(2028, 2, 1, 12) })])));
row("easter-pi", "a run on March 14, local time", ...pp(() => withRuns([run(0, { at: local(2026, 2, 14, 12) })]), () => withRuns([run(0, { at: local(2026, 2, 13, 12) })])));
row("easter-newyear", "a run on January 1, local time", ...pp(() => withRuns([run(0, { at: local(2026, 0, 1, 12) })]), () => withRuns([run(0, { at: local(2026, 0, 2, 12) })])));
row("easter-friday-13", "a run on a Friday the 13th, local time", ...pp(() => withRuns([run(0, { at: local(2026, 10, 13, 12) })]), () => withRuns([run(0, { at: local(2026, 10, 12, 12) }), run(1, { at: local(2026, 10, 20, 12) })])));

/* ── Consistency ─────────────────────────────────────────────────── */
for (const [id, c] of [["consistency-90", 90], ["consistency-95", 95]]) row(id, `a run at ${c}% consistency or more`, ...pp(() => withRuns(runs(1, { cons: c })), () => withRuns(runs(1, { cons: c - 0.1 }))));
row("cons-80-500", "a run at 80% consistency or more of 500 characters or more", ...pp(() => withRuns(runs(1, { cons: 80, chars: 500 })), () => withRuns([run(0, { cons: 80, chars: 499 }), run(1, { cons: 79.9, chars: 900 })])));
row("cons-85-60", "a fair run at 85% consistency or more and 60 wpm or more", ...pp(() => withRuns(runs(1, { cons: 85, wpm: 60 })), () => withRuns([run(0, { cons: 85, wpm: 59.9 }), run(1, { cons: 84.9, wpm: 90 })])));
row("cons-90-80", "a fair run at 90% consistency or more and 80 wpm or more", ...pp(() => withRuns(runs(1, { cons: 90, wpm: 80 })), () => withRuns([run(0, { cons: 90, wpm: 79.9 }), run(1, { cons: 89.9, wpm: 90 })])));
row("cons-85-runs-10", "10 runs at 85% consistency or more", ...pp(() => withRuns(runs(10, { cons: 85 })), () => withRuns(runs(10, (i) => ({ cons: i ? 85 : 84.9 })))));

/* ── Collections and pins ────────────────────────────────────────── */
const coll = (items, over = {}) => ({ id: `c${Math.random().toString(36).slice(2, 7)}`, name: "c", items, ...over });
const ent = (kind, n) => range(n).map((i) => ({ kind, id: `${kind}-x${i}` }));
row("quote-collector", "a collection holding 5 quotes or more", ...pp(() => P({ collections: [coll(ent("quote", 5))] }), () => P({ collections: [coll([...ent("quote", 4), ...ent("poem", 3)])] })));
row("collection-first", "a collection kept (not deleted)", ...pp(() => P({ collections: [coll([])] }), () => P({ collections: [coll([], { deleted: true })] })));
row("collections-5", "5 collections kept", ...pp(() => P({ collections: range(5).map(() => coll([])) }), () => P({ collections: [...range(4).map(() => coll([])), coll([], { deleted: true })] })));
row("collection-25", "a collection holding 25 texts", ...pp(() => P({ collections: [coll([...ent("quote", 20), ...ent("poem", 5)])] }), () => P({ collections: [coll(ent("quote", 24)), coll(ent("poem", 24))] })));
row("collection-kinds", "a collection holding a quote, a poem, an idiom and a parable", ...pp(() => P({ collections: [coll(["quote", "poem", "idiom", "parable"].flatMap((k) => ent(k, 1)))] }), () => P({ collections: [coll(["quote", "poem", "idiom"].flatMap((k) => ent(k, 1))), coll(ent("parable", 1))] })));
const pins = (n, deleted = 0) => P({ pins: keyed(n + deleted, (i) => [`p${i}`, i < n ? { at: "x", kind: "test", url: "/" } : { at: "x", deleted: true }]) });
row("pin-first", "a pin kept (not deleted)", ...pp(() => pins(1), () => pins(0, 1)));
row("pins-5", "5 pins kept at once", ...pp(() => pins(5), () => pins(4, 1)));

/* ── Recovery ────────────────────────────────────────────────────── */
row("recover-bad-session", "after a run at 80% accuracy or less, one at 95% or more within the next three, in the order typed",
  ...pp(() => withRuns([run(0, { acc: 80 }), run(1, { acc: 85 }), run(2, { acc: 85 }), run(3, { acc: 95 })]), () => withRuns([run(0, { acc: 95 }), run(1, { acc: 80 }), run(2, { acc: 85 }), run(3, { acc: 85 }), run(4, { acc: 85 }), run(5, { acc: 95 })])));
row("from-the-pit", "after a run under 80% accuracy, one at 90% or more within the next three, in the order typed",
  ...pp(() => withRuns([run(0, { acc: 79.9 }), run(1, { acc: 90 })]), () => withRuns([run(0, { acc: 90 }), run(1, { acc: 80 }), run(2, { acc: 90 }), run(3, { acc: 0 }), run(4, { acc: 89.9 })])));
row("return-30", "30 days or more with no run, between two days with runs", ...pp(() => onDays([0, 31]), () => onDays([0, 30])));
row("return-90", "90 days or more with no run, between two days with runs", ...pp(() => onDays([0, 91]), () => onDays([0, 90])));
row("streak-rebuilt", "two separate streaks of 7 days", ...pp(() => onDays([...range(7), ...range(7, 20)]), () => onDays([...range(7), ...range(6, 20)])));

/* ── Time of day ─────────────────────────────────────────────────── */
const at = (y, mo, d, h, mi = 0) => withRuns([run(0, { at: local(y, mo, d, h, mi) })]);
row("early-bird", "a run before 7 AM, local time", ...pp(() => at(2026, 0, 6, 6, 59), () => at(2026, 0, 6, 7, 0)));
row("night-owl", "a run from midnight to before 4 AM, local time", ...pp(() => at(2026, 0, 6, 3, 59), () => at(2026, 0, 6, 4, 0)));
row("lunch-break", "a run from noon to before 1 PM, local time", ...pp(() => at(2026, 0, 6, 12, 59), () => withRuns([run(0, { at: local(2026, 0, 6, 13, 0) }), run(1, { at: local(2026, 0, 6, 11, 59) })])));
row("weekend-warrior", "a run on a Saturday and a run on a Sunday, local time", ...pp(() => withRuns([run(0, { at: local(2026, 0, 10, 12) }), run(1, { at: local(2026, 0, 11, 12) })]), () => withRuns([run(0, { at: local(2026, 0, 10, 12) }), run(1, { at: local(2026, 0, 17, 12) })])));
row("time-day-weekend", "a run on a Saturday or a Sunday, local time", ...pp(() => at(2026, 0, 11, 12), () => at(2026, 0, 9, 12)));
const hourly = (map) => P({ hourly: Object.fromEntries(Object.entries(map).map(([h, n]) => [`2026-01-05T${String(h).padStart(2, "0")}`, { sessions: n, timeMs: 1, chars: 1 }])) });
row("hours-12-of-day", "runs in 12 different local hours of the day", ...pp(() => hourly(Object.fromEntries(range(12).map((h) => [h, 1]))), () => hourly(Object.fromEntries(range(11).map((h) => [h, 5])))));
row("hours-24-of-day", "runs in all 24 local hours of the day", ...pp(() => hourly(Object.fromEntries(range(24).map((h) => [h, 1]))), () => hourly(Object.fromEntries(range(23).map((h) => [h, 5])))));
for (const [id, from, to] of [["runs-morning-50", 5, 12], ["runs-afternoon-50", 12, 17], ["runs-evening-50", 17, 22], ["runs-night-50", 22, 5]]) {
  const inside = from, last = (to + 23) % 24, outside = to;
  row(id, `50 runs from ${from}:00 to before ${to}:00, local time`, ...pp(() => hourly({ [inside]: 25, [last]: 25 }), () => hourly({ [inside]: 25, [last]: 24, [outside]: 40 })));
}
row("monday-morning", "a run on a Monday before 9 AM, local time", ...pp(() => at(2026, 0, 5, 8, 59), () => withRuns([run(0, { at: local(2026, 0, 5, 9, 0) }), run(1, { at: local(2026, 0, 6, 8, 0) })])));

/* ── Endurance ───────────────────────────────────────────────────── */
for (const [id, secs] of [["endurance-5", 300], ["endurance-10", 600], ["endurance-15", 900], ["endurance-30", 1800], ["endurance-60", 3600], ["endurance-5min", 300], ["endurance-15min", 900], ["endurance-30min", 1800], ["endurance-60min", 3600]]) {
  row(id, `a run that lasted ${secs / 60} minutes or more (its time, ms)`, ...pp(() => withRuns(runs(1, { ms: secs * 1000 })), () => withRuns(runs(1, { ms: secs * 1000 - 1000, duration: secs }))));
}
for (const secs of [1800, 3600, 7200, 14400, 28800]) row(`endurance-run-${secs / 60}`, `an endurance run of ${secs / 60} minutes finished to its end (a best kept for it)`, ...pp(() => P({ enduranceBests: { [`t:${secs}`]: { wpm: 20 } } }), () => P({ enduranceBests: { [`t:${secs === 1800 ? 900 : 1800}`]: { wpm: 90 } } })));
for (const [id, secs, w] of [["endurance-40-30", 1800, 40], ["endurance-80-30", 1800, 80], ["endurance-60-60", 3600, 60]]) row(id, `the best of the ${secs / 60}-minute endurance run at ${w} wpm or more`, ...pp(() => P({ enduranceBests: { [`t:${secs}`]: { wpm: w } } }), () => P({ enduranceBests: { [`t:${secs}`]: { wpm: w - 0.1 }, "t:900": { wpm: w + 40 } } })));

/* ── Practice ────────────────────────────────────────────────────── */
const missed = (n) => keyed(n, (i) => [`w${i}`, { n: 2, last: 1 }]);
row("missed-curated", "25 words or more in the missed-words list", ...pp(() => P({ missedWords: missed(25) }), () => P({ missedWords: missed(24) })));
row("missed-cleared", "the missed-words list under 10 after it held 25 or more (missedWordsPeak)", ...pp(() => P({ missedWords: missed(9), missedWordsPeak: 25 }), () => P({ missedWords: missed(10), missedWordsPeak: 40 })));
row("missed-drill-1", "a run of your missed words (list \"missed\")", ...pp(() => withRuns(runs(1, { lang: "missed" })), () => withRuns(runs(1, { lang: "en-1k" }))));
row("missed-drill-25", "25 runs of your missed words", ...pp(() => withRuns(runs(25, { lang: "missed" })), () => withRuns(runs(25, (i) => ({ lang: i ? "missed" : "en-1k" })))));

/* ── Library ─────────────────────────────────────────────────────── */
const lib = (o) => P({ bookProgress: o });
row("library-first-paragraph", "a paragraph of a library book typed", ...pp(() => lib(book(1, 1)), () => lib({ ...book(1, 0), "custom:mine": { typed: { "0:p1": {} } } })));
row("library-first-chapter", "10 paragraphs of one library book typed", ...pp(() => lib(book(1, 10)), () => lib(book(3, 9))));
row("library-bookworm", "paragraphs typed in 5 library books", ...pp(() => lib(book(5, 1)), () => lib({ ...book(4, 1), ...book(1, 9, () => "custom:mine") })));
row("library-books-10", "paragraphs typed in 10 library books", ...pp(() => lib(book(10, 1)), () => lib(book(9, 3))));
row("library-books-25", "paragraphs typed in 25 library books", ...pp(() => lib(book(25, 1)), () => lib(book(24, 3))));
row("library-books-50", "paragraphs typed in 50 library books", ...pp(() => lib(book(50, 1)), () => lib(book(49, 3))));
for (const n of [100, 500, 2000]) row(`library-paragraphs-${n}`, `${n} paragraphs of the library typed`, ...pp(() => lib(book(4, n / 4)), () => lib({ ...book(1, n - 1), ...book(1, 50, () => "custom:mine") })));
for (const n of [100, 500]) row(`library-book-${n}`, `${n} paragraphs of one library book typed`, ...pp(() => lib(book(1, n)), () => lib(book(3, n - 1))));
row("library-chapters-10", "paragraphs typed in 10 chapters of library books", ...pp(() => lib(book(4, 9)), () => lib(book(3, 30))));
const bookRuns = (total, slug = "pride-and-prejudice") => withRuns([run(0, { mode: "book", chars: total - 1000, link: { v: 1, bookSlug: slug } }), run(1, { mode: "book", chars: 1000, link: { v: 1, bookSlug: slug } })]);
for (const [id, n] of [["library-chars-10k", 1e4], ["library-chars-50k", 5e4], ["library-chars-200k", 2e5]]) {
  row(id, `${n.toLocaleString("en-US")} characters typed in runs of library books (the runs kept)`, ...pp(() => bookRuns(n), () => withRuns([...bookRuns(n - 1).sessions, run(5, { mode: "book", chars: 90000, link: { v: 1, bookSlug: "custom:mine" } })])));
}

/* ── Variety ─────────────────────────────────────────────────────── */
row("variety-modes", "runs of time, words, quote, zen, custom and adaptive", ...pp(() => withRuns(["time", "words", "quote", "zen", "custom", "adaptive"].map((m, i) => run(i, { mode: m }))), () => withRuns(["time", "words", "quote", "zen", "custom", "poem"].map((m, i) => run(i, { mode: m })))));
for (const [id, n] of [["variety-langs-3", 3], ["langs-3", 3], ["variety-langs-5", 5], ["variety-langs", 10], ["variety-langs-20", 20]]) {
  row(id, `runs from ${n} different word lists`, ...pp(() => langRuns(range(n).map((i) => `l${i}-1k`)), () => langRuns([...range(n - 1).map((i) => `l${i}-1k`), "l0-1k"])));
}
row("variety-drills-half", "35 different drills run (a run's link) or done", ...pp(() => withRuns(range(35).map((i) => run(i, { mode: "drill", link: { v: 1, drillId: `d-${i}` } }))), () => P({ sessions: range(34).map((i) => run(i, { mode: "drill", link: { v: 1, drillId: `d-${i}` } })), drillBests: bests(["d-3"]) })));
const FINGERS = ["L_pinky", "L_ring", "L_middle", "L_index", "R_thumb", "R_index", "R_middle", "R_ring", "R_pinky"];
row("variety-fingers", "samples on the eight fingers and the right thumb (the space bar) in the per-finger map", ...pp(() => P({ perFinger: Object.fromEntries(FINGERS.map((f) => [f, { n: 1 }])) }), () => P({ perFinger: Object.fromEntries(FINGERS.map((f, i) => [f, { n: i ? 1 : 0 }])) })));
const EIGHT = ["time", "words", "quote", "zen", "custom", "adaptive", "idiom", "poem"];
row("modes-all", "runs of time, words, quote, zen, custom, adaptive, idiom and poem", ...pp(() => withRuns(EIGHT.map((m, i) => run(i, { mode: m }))), () => withRuns([...EIGHT.slice(0, 7), "parable"].map((m, i) => run(i, { mode: m })))));
const quotesDone = (ids) => P({ corpusProgress: { quote: Object.fromEntries(ids.map((id) => [id, { wpm: 40 }])) } });
/* Real quotes: John Adams, John Quincy Adams and Henry Adams are three
   authors, whose ids all begin "q-adams-". */
const QUOTES = JSON.parse(readFileSync(new URL("../../src/data/quotes.json", import.meta.url), "utf8"));
const firstBy = (name) => QUOTES.find((q) => q.author === name).id;
const ADAMS = ["John Adams", "John Quincy Adams", "Henry Adams"].map(firstBy);
row("authors-5", "quotes typed to the end from 5 authors, by full name (engine/quote-authors.js)", ...pp(() => quotesDone([...ADAMS, firstBy("Aristotle"), firstBy("Marcus Aurelius")]), () => quotesDone([...ADAMS, ...QUOTES.filter((q) => q.author === "John Adams").slice(1, 4).map((q) => q.id), "q-nobody-removed-quote"])));

/* ── Time ────────────────────────────────────────────────────────── */
const oneDay = (b) => P({ daily: { "2026-01-05": { sessions: 1, timeMs: 1, chars: 1, ...b }, "2026-01-06": { sessions: 1, timeMs: 1, chars: 1, ...b } } });
row("day-hour", "an hour of runs in one day", ...pp(() => oneDay({ timeMs: 3600000 }), () => oneDay({ timeMs: 3599999, gameMs: 3600000 })));
row("day-3h", "three hours of runs in one day", ...pp(() => oneDay({ timeMs: 3 * 3600000 }), () => oneDay({ timeMs: 3 * 3600000 - 1 })));
row("day-runs-25", "25 runs in one day", ...pp(() => oneDay({ sessions: 25 }), () => oneDay({ sessions: 24, games: 30 })));
row("day-runs-100", "100 runs in one day", ...pp(() => oneDay({ sessions: 100 }), () => oneDay({ sessions: 99 })));
row("day-chars-50k", "50,000 characters of runs in one day", ...pp(() => oneDay({ chars: 50000 }), () => oneDay({ chars: 49999, gameChars: 50000 })));

/* ── Rituals ─────────────────────────────────────────────────────── */
for (const n of [10, 30, 100, 250, 500, 1000]) row(`days-${n}`, `${n} different days with runs`, ...pp(() => onDays(range(n).map((i) => i * 2)), () => P({ daily: { ...days(range(n - 1).map((i) => i * 2)), [iso(-1)]: { sessions: 0, games: 3 } } })));
row("weekdays-all", "runs on each of the seven days of the week", ...pp(() => onDays([0, 1, 2, 3, 4, 5, 13]), () => onDays([0, 1, 2, 3, 4, 5, 12])));
row("weeks-10", "runs in 10 different weeks, Monday to Sunday", ...pp(() => onDays(range(10).map((i) => i * 7)), () => onDays(range(9).flatMap((i) => [i * 7, i * 7 + 6]))));
row("weeks-52", "runs in 52 different weeks", ...pp(() => onDays(range(52).map((i) => i * 7)), () => onDays(range(51).map((i) => i * 7))));
row("weekends-10", "runs on 10 different weekends", ...pp(() => onDays(range(10).map((i) => i * 7 + 5)), () => onDays(range(10).map((i) => i * 7 + 4))));
row("months-12", "runs in 12 different calendar months", ...pp(() => onDays(range(12).map((i) => i * 31)), () => onDays(range(30).map((i) => i * 11))));

/* ── Mastery ─────────────────────────────────────────────────────── */
const corpus = (kind, n) => P({ corpusProgress: { [kind]: keyed(n, (i) => [`${kind}-${i}`, { wpm: 40 }]) } });
for (const [id, kind, n] of [["quote-25", "quote", 25], ["quote-100", "quote", 100], ["quote-250", "quote", 250], ["quote-500", "quote", 500], ["idiom-25", "idiom", 25], ["idiom-100", "idiom", 100], ["idiom-250", "idiom", 250],
  ["poem-10", "poem", 10], ["poem-25", "poem", 25], ["poem-50", "poem", 50], ["parable-10", "parable", 10], ["parable-50", "parable", 50], ["dialogue-10", "dialogue", 10], ["dictionary-25", "dictionary", 25], ["dictionary-100", "dictionary", 100]]) {
  row(id, `${n} different ${kind} pieces typed to the end`, ...pp(() => corpus(kind, n), () => P({ corpusProgress: { [kind]: keyed(n - 1, (i) => [`${kind}-${i}`, {}]), other: keyed(n, (i) => [`o${i}`, {}]) } })));
}
row("books-1", "a library book begun (a record in bookProgress)", ...pp(() => lib(book(1, 0)), () => lib(book(1, 3, () => "custom:mine"))));
row("books-5", "5 library books begun", ...pp(() => lib(book(5, 0)), () => lib(book(4, 0))));

/* ── Kinds of typing, More modes ─────────────────────────────────── */
for (const k of ["poem", "idiom", "parable", "speech", "song", "selftalk", "fact", "rhyme", "twister", "wikipedia", "letters", "dialogue", "dictionary", "adaptive", "drill"]) {
  row(`kind-${k}`, `a run of the mode "${k}"`, ...pp(() => withRuns(runs(1, { mode: k })), () => withRuns([run(0, { mode: "time" }), run(1, { mode: k, suspect: true })])));
}
row("kind-dictation", "a dictation run", ...pp(() => withRuns(runs(1, { dict: "w" })), () => withRuns(runs(1))));
row("dictation-25", "25 dictation runs", ...pp(() => withRuns(runs(25, { dict: "s" })), () => withRuns(runs(24, { dict: "s" }))));
row("dictation-both", "a dictation of words and one of sentences", ...pp(() => withRuns(runs(2, (i) => ({ dict: i ? "w" : "s" }))), () => withRuns(runs(3, { dict: "w" }))));
const KINDS20 = ["time", "words", "quote", "zen", "custom", "adaptive", "poem", "idiom", "parable", "book", "lesson", "drill", "letters", "dialogue", "dictionary", "speech", "song", "fact", "rhyme", "twister"];
for (const n of [10, 20]) row(`kinds-${n}`, `runs of ${n} different modes`, ...pp(() => withRuns(KINDS20.slice(0, n).map((m, i) => run(i, { mode: m }))), () => withRuns([...KINDS20.slice(0, n - 1), KINDS20[0]].map((m, i) => run(i, { mode: m })))));
const PZ = Object.keys(PUZZLE_KINDS);
for (const [kind, w] of [["proverb", 50], ["riddle", 40], ["numbers", 40], ["morse", 30], ["blank", 50]]) {
  const other = PZ.find((k) => k !== kind);
  row(`puzzle-${kind}-1`, `a run of the mode "${kind}"`, ...pp(() => withRuns(runs(1, { mode: kind })), () => withRuns(runs(3, { mode: other }))));
  row(`puzzle-${kind}-25`, `25 runs of the mode "${kind}"`, ...pp(() => withRuns(runs(25, { mode: kind })), () => withRuns(runs(25, (i) => ({ mode: i ? kind : other })))));
  row(`puzzle-${kind}-best`, `a best for "${kind}" (puzzleBests, any choice) at ${w} wpm or more`, ...pp(() => P({ puzzleBests: { [`${kind}:standard`]: { wpm: w } } }), () => P({ puzzleBests: { [`${kind}:standard`]: { wpm: w - 0.1 }, [`${other}:standard`]: { wpm: w + 40 } } })));
}
row("puzzle-math-1", `a run of the mode "math"`, ...pp(() => withRuns(runs(1, { mode: "math" })), () => withRuns(runs(3, { mode: "morse" }))));
row("puzzle-math-25", `25 runs of the mode "math"`, ...pp(() => withRuns(runs(25, { mode: "math" })), () => withRuns(runs(25, (i) => ({ mode: i ? "math" : "morse" })))));
row("puzzle-math-best", `a best for "math" (puzzleBests, any choice) at 20 problems right a minute or more`, ...pp(() => P({ puzzleBests: { "math:add.sub-2-p-t60:standard": { ppm: 20, wpm: 10 } } }), () => P({ puzzleBests: { "math:add.sub-2-p-t60:standard": { ppm: 19.9, wpm: 90 }, "morse:words-10-see:assisted": { wpm: 90, ppm: 90 } } })));
row("puzzle-all", `a run of each of the ${PZ.length} modes on More modes`, ...pp(() => withRuns(PZ.map((k, i) => run(i, { mode: k }))), () => withRuns(PZ.slice(1).map((k, i) => run(i, { mode: k })))));

/* ── Languages and layouts ───────────────────────────────────────── */
const LANGS = ["en", "es", "fr", "de", "it", "pt", "nl", "pl", "ru", "tr", "sv"];
for (const n of [2, 3, 5, 10]) row(`lang-${n}`, `runs from the word lists of ${n} languages`, ...pp(() => langRuns(LANGS.slice(0, n).map((l) => `${l}-1k`)), () => langRuns([...LANGS.slice(0, n - 1).map((l) => `${l}-1k`), `${LANGS[0]}-5k`, "code-js", "missed"])));
row("script-cyrillic", "a run whose text is in the Cyrillic alphabet", ...pp(() => withRuns(runs(1, { scr: "cyrl" })), () => withRuns(runs(1, { scr: "grek" }))));
row("script-greek", "a run whose text is in the Greek alphabet", ...pp(() => withRuns(runs(1, { scr: "grek" })), () => withRuns(runs(1, { scr: "cyrl" }))));
row("lang-rtl", "a run from an Arabic, Persian, Urdu or Hebrew list", ...pp(() => langRuns(["he-1k"]), () => langRuns(["ru-1k", "en-1k"])));
const CODE = ["js", "py", "go", "c", "ts", "java", "ruby", "rust", "php", "sql", "lua"];
for (const n of [3, 10]) row(`code-${n}`, `runs from ${n} code lists`, ...pp(() => langRuns(CODE.slice(0, n).map((c) => `code-${c}`)), () => langRuns([...CODE.slice(0, n - 1).map((c) => `code-${c}`), "code-js", "en-1k"])));
for (const n of [2, 3]) row(`layout-${n}`, `runs on ${n} keyboard layouts`, ...pp(() => withRuns(["qwerty", "dvorak", "colemak"].slice(0, n).map((l, i) => run(i, { layout: l }))), () => withRuns(runs(4, (i) => ({ layout: ["qwerty", "dvorak", "colemak"][i % (n - 1)] })))));
row("touch-run", "a run on a touch screen", ...pp(() => withRuns(runs(1, { tch: 1 })), () => withRuns(runs(1))));

/* ── Rules and modifiers ─────────────────────────────────────────── */
for (const r of ["strict", "expert", "master"]) row(`rule-${r}`, `a run under the ${r[0].toUpperCase() + r.slice(1)} rules`, ...pp(() => withRuns(runs(1, { rule: r })), () => withRuns(runs(1, { rule: r === "master" ? "expert" : "master" }))));
row("master-60", "a fair run under Master at 60 wpm or more", ...pp(() => withRuns(runs(1, { rule: "master", wpm: 60 })), () => withRuns([run(0, { rule: "master", wpm: 59.9 }), run(1, { rule: "expert", wpm: 90 }), run(2, { rule: "master", wpm: 80, noBest: "early" })])));
row("extras-both", "a test with both Punctuation and Numbers on", ...pp(() => withRuns(runs(1, { extras: "pn" })), () => withRuns(runs(2, (i) => ({ extras: i ? "p" : "n" })))));
const mods = (n) => range(n).map((i) => `m${i}`).join(".");
for (const n of [1, 5, 15]) row(`mods-${n}`, `runs with ${n} different test modifiers (by id)`, ...pp(() => withRuns(runs(1, { mods: mods(n) })), () => withRuns([run(0, { mods: n > 1 ? mods(n - 1) + "_3" : "" }), run(1, { mods: n > 1 ? "m0_5" : "" })])));

/* ── Ranked ──────────────────────────────────────────────────────── */
for (const n of [1, 10, 50, 100]) row(`ranked-${n}`, `${n} ranked runs, duels or races`, ...pp(() => withRuns(runs(n, { noBest: "ranked" })), () => withRuns(runs(n, (i) => ({ noBest: i ? "ranked" : "practice" })))));
row("ranked-clean", "a ranked run at 100% accuracy", ...pp(() => withRuns(runs(1, { noBest: "ranked", acc: 100 })), () => withRuns([run(0, { noBest: "ranked", acc: 99.9 }), run(1, { acc: 100 })])));
row("ranked-80", "a ranked run at 80 wpm or more", ...pp(() => withRuns(runs(1, { noBest: "ranked", wpm: 80 })), () => withRuns([run(0, { noBest: "ranked", wpm: 79.9 }), run(1, { wpm: 100 })])));

/* ── Duels and races (release 545) ───────────────────────────────── */
for (const n of [1, 10, 50, 100, 500]) row(`live-race-${n}`, `${n} live races`, ...pp(() => withRuns(runs(n, { noBest: "ranked", vs: "live" })), () => withRuns(runs(n, (i) => (i ? { noBest: "ranked", vs: "live" } : { noBest: "ranked", vs: "duel" })))));
row("live-race-clean", "a live race at 100% accuracy", ...pp(() => withRuns(runs(1, { noBest: "ranked", vs: "live", acc: 100 })), () => withRuns([run(0, { noBest: "ranked", vs: "live", acc: 99.9 }), run(1, { noBest: "ranked", vs: "duel", acc: 100 })])));
for (const n of [1, 10, 50, 100]) row(`duel-typed-${n}`, `${n} duels`, ...pp(() => withRuns(runs(n, { noBest: "ranked", vs: "duel" })), () => withRuns(runs(n, (i) => (i ? { noBest: "ranked", vs: "duel" } : { noBest: "ranked", vs: "live" })))));

/* ── Games ───────────────────────────────────────────────────────── */
const ALL_KEYS = Object.values(GAME_KEYS).flat();
const gsum = (keys, field, n) => games(Object.fromEntries(keys.map((k, i) => [k, { [field]: i === 0 ? n - (keys.length - 1) : 1 }])));
row("game-first-round", "a round of any game", ...pp(() => games({ "stars-classic": { rounds: 1 } }), () => games({ "stars-classic": { rounds: 0 } })));
for (const n of [10, 50, 250]) row(`games-rounds-${n}`, `${n} rounds of the games, in all`, ...pp(() => gsum(ALL_KEYS, "rounds", n), () => gsum(ALL_KEYS, "rounds", n - 1)));
row("games-every-game", "a round of each game", ...pp(() => games(Object.fromEntries(Object.values(GAME_KEYS).map((k) => [k[k.length - 1], { rounds: 1 }]))), () => games(Object.fromEntries(Object.values(GAME_KEYS).slice(1).map((k) => [k[0], { rounds: 3 }])))));
row("games-every-mode", "a round in each mode of each game", ...pp(() => games(Object.fromEntries(ALL_MODES.map((k) => [k[0], { rounds: 1 }]))), () => games(Object.fromEntries(ALL_MODES.slice(1).flat().map((k) => [k, { rounds: 2 }])))));
const gameDaysP = (n) => P({ daily: Object.fromEntries(range(n).map((i) => [iso(i * 2), { sessions: 0, timeMs: 0, chars: 0, games: 1 }])) });
for (const n of [7, 30]) row(`games-days-${n}`, `game rounds on ${n} different days`, ...pp(() => gameDaysP(n), () => P({ daily: { ...gameDaysP(n - 1).daily, [iso(-3)]: { sessions: 4, timeMs: 1, chars: 1 } } })));
for (const [id, h] of [["games-hour", 1], ["games-10h", 10]]) row(id, `${h} hour${h > 1 ? "s" : ""} of typing in the games (gameMs), in all`, ...pp(() => P({ daily: { [iso(0)]: { sessions: 0, gameMs: h * 3600000 - 1000 }, [iso(1)]: { sessions: 0, gameMs: 1000 } } }), () => P({ daily: { [iso(0)]: { sessions: 1, timeMs: 3600000 * h, gameMs: h * 3600000 - 1 } } })));

/* One mode's field at n, and below at n - 1 with the other modes of the
   game (and another game) far past it where they must not count. */
const gmax = (id, what, keys, field, n, others = []) => row(id, what, ...pp(() => games({ [keys[keys.length - 1]]: { rounds: 1, [field]: n } }), () => games({ ...Object.fromEntries(keys.map((k) => [k, { rounds: 1, [field]: n - 1 }])), ...Object.fromEntries(others.map((k) => [k, { rounds: 1, [field]: n * 10 }])) })));
const gtot = (id, what, keys, field, n) => row(id, what, ...pp(() => gsum(keys, field, n), () => games({ ...gsum(keys, field, n - 1).gameStats.byMode, "skyline-classic": { [field]: keys.includes("skyline-classic") ? 0 : n * 10 } })));
const gall = (id, what, keys) => row(id, what, ...pp(() => games(Object.fromEntries(keys.map((k) => [k, { rounds: 1 }]))), () => games(Object.fromEntries(keys.slice(1).map((k) => [k, { rounds: 5 }])))));
const notStars = ["catch-classic", "skyline-classic"];
gmax("game-catch-25", "a combo of 25 (bestStreak) in Catch the Word", GAME_KEYS.catch, "bestStreak", 25, ["stars-classic"]);
gmax("game-catch-50", "50 words caught in one round of Catch the Word", GAME_KEYS.catch, "bestCount", 50, ["stars-classic"]);
gtot("catch-rounds-25", "25 rounds of Catch the Word", GAME_KEYS.catch, "rounds", 25);
gmax("catch-100", "100 words caught in one round of Catch the Word", GAME_KEYS.catch, "bestCount", 100, ["stars-classic"]);
gmax("catch-combo-50", "a combo of 50 in Catch the Word", GAME_KEYS.catch, "bestStreak", 50, ["stars-classic"]);
gmax("catch-sprint-40", "40 in one Sprint round of Catch the Word", ["catch-sprint"], "bestCount", 40, ["catch-classic"]);
gmax("catch-defuse-30", "30 in one Defuse round of Catch the Word", ["catch-defuse", "catch-defuse-90"], "bestCount", 30, ["catch-classic"]);
gtot("catch-total-1000", "1,000 words caught in all in Catch the Word", GAME_KEYS.catch, "totalCaught", 1000);
gall("catch-all-modes", "a round in each mode of Catch the Word, in either length", ["catch-classic-90", "catch-sprint", "catch-defuse"]);
for (const [id, key] of [["race-40", "race-easy"], ["game-race-60", "race-medium"], ["race-80", "race-hard"], ["game-race-100", "race-pro"], ["race-best", "race-best"]]) {
  row(id, `a win against the ghost of ${key}`, ...pp(() => games({ [key]: { rounds: 1, wins: 1, highScore: 70 } }), () => games({ [key]: { rounds: 9, wins: 0, highScore: 0 }, ...Object.fromEntries(GAME_KEYS.race.filter((k) => k !== key).map((k) => [k, { rounds: 1, wins: 3, highScore: 150 }])) })));
}
gmax("race-120", "a win in Typing Race at 120 wpm or more (highScore, kept from wins)", GAME_KEYS.race, "highScore", 120, ["stars-classic"]);
gtot("race-wins-10", "10 wins in Typing Race", GAME_KEYS.race, "wins", 10);
gtot("race-wins-50", "50 wins in Typing Race", GAME_KEYS.race, "wins", 50);
gtot("race-rounds-25", "25 races in Typing Race", GAME_KEYS.race, "rounds", 25);
row("game-boss-win", "a round of Boss Battle won (all five bosses)", ...pp(() => games({ "boss-normal": { rounds: 1, wins: 1, bestCount: 5 } }), () => games({ "boss-normal": { rounds: 3, wins: 0, bestCount: 4 }, "race-easy": { wins: 5 } })));
row("game-boss-hard", "a round of Boss Battle won at pace 70", ...pp(() => games({ "boss-battle": { rounds: 1, wins: 1, bestCount: 5, topPace: 70 } }), () => games({ "boss-hard": { rounds: 3, wins: 0, bestCount: 4 }, "boss-normal": { wins: 5 }, "boss-battle": { wins: 9, topPace: 65 } })));
gmax("boss-first", "a boss defeated in Boss Battle", GAME_KEYS.boss, "bestCount", 1, ["stars-classic"]);
gmax("boss-three", "three bosses defeated in one round of Boss Battle", GAME_KEYS.boss, "bestCount", 3, ["stars-classic"]);
gtot("boss-wins-5", "5 wins in Boss Battle", GAME_KEYS.boss, "wins", 5);
row("boss-hard-5", "5 wins in Boss Battle at pace 70 or higher, a win on the old Hard among them", ...pp(() => games({ "boss-hard": { rounds: 2, wins: 2 }, "boss-battle": { rounds: 3, wins: 3, hardWins: 3 } }), () => games({ "boss-hard": { rounds: 2, wins: 2 }, "boss-battle": { rounds: 20, wins: 20, hardWins: 2 } })));
gmax("boss-combo-30", "a combo of 30 in Boss Battle", GAME_KEYS.boss, "bestStreak", 30, ["stars-classic"]);
gtot("boss-rounds-25", "25 rounds of Boss Battle", GAME_KEYS.boss, "rounds", 25);
gmax("game-storm-30", "30 fragments in one round of Punctuation Storm", GAME_KEYS.storm, "bestCount", 30, ["stars-classic"]);
gmax("storm-15", "15 fragments in one round of Punctuation Storm", GAME_KEYS.storm, "bestCount", 15, ["stars-classic"]);
gmax("storm-60", "60 fragments in one round of Punctuation Storm", GAME_KEYS.storm, "bestCount", 60, ["stars-classic"]);
gmax("storm-prose-30", "30 fragments in one Prose round", ["storm-prose", "storm-prose-90"], "bestCount", 30, ["storm"]);
gmax("storm-code-30", "30 fragments in one Code round", ["storm-code", "storm-code-90"], "bestCount", 30, ["storm"]);
gmax("storm-combo-25", "a combo of 25 in Punctuation Storm", GAME_KEYS.storm, "bestStreak", 25, ["stars-classic"]);
gtot("storm-total-500", "500 fragments in all in Punctuation Storm", GAME_KEYS.storm, "totalCaught", 500);
gall("storm-all-modes", "a round in each mode of Punctuation Storm, in either length", ["storm-numbers", "storm-mixed-90", "storm-prose", "storm-code-90"]);
gmax("stars-20", "20 asteroids in one round of Star Shooter", GAME_KEYS.stars, "bestCount", 20, notStars);
gmax("game-stars-40", "40 asteroids in one round of Star Shooter", GAME_KEYS.stars, "bestCount", 40, notStars);
gmax("stars-80", "80 asteroids in one round of Star Shooter", GAME_KEYS.stars, "bestCount", 80, notStars);
gmax("stars-sprint-50", "50 asteroids in one Sprint round", ["stars-sprint"], "bestCount", 50, ["stars-classic"]);
gmax("stars-survival-60", "60 asteroids in one Survival round (retired)", RETIRED_MODE_KEYS.stars, "bestCount", 60, ["stars-classic"]);
gmax("stars-combo-30", "a combo of 30 in Star Shooter", GAME_KEYS.stars, "bestStreak", 30, notStars);
gtot("stars-total-1000", "1,000 asteroids in all in Star Shooter", GAME_KEYS.stars, "totalCaught", 1000);
gall("stars-all-modes", "a round in each mode of Star Shooter", GAME_KEYS.stars);
gmax("game-golf-clean", "all nine holes of a round of Typing Golf at par", GAME_KEYS.golf, "bestCount", 9, ["stars-classic"]);
gmax("golf-par-5", "five holes of a round of Typing Golf at par", GAME_KEYS.golf, "bestCount", 5, ["stars-classic"]);
gtot("golf-total-100", "100 holes at par in all in Typing Golf", GAME_KEYS.golf, "totalCaught", 100);
gall("golf-all-modes", "a round on the short and the long course of Typing Golf", ["golf-short", "golf-long"]);
gmax("skyline-20", "20 words shot down in one round of Skyline Guard", GAME_KEYS.skyline, "bestCount", 20, ["stars-classic"]);
gmax("skyline-80", "80 words shot down in one round of Skyline Guard", GAME_KEYS.skyline, "bestCount", 80, ["stars-classic"]);
gmax("skyline-sprint-60", "60 in one Sprint round of Skyline Guard", ["skyline-sprint"], "bestCount", 60, ["skyline-classic"]);
gmax("skyline-combo-30", "a combo of 30 in Skyline Guard", GAME_KEYS.skyline, "bestStreak", 30, ["stars-classic"]);
row("skyline-total-1000", "1,000 words shot down in all in Skyline Guard", ...pp(() => gsum(GAME_KEYS.skyline, "totalCaught", 1000), () => games({ ...gsum(GAME_KEYS.skyline, "totalCaught", 999).gameStats.byMode, "stars-classic": { totalCaught: 5000 } })));
gall("skyline-all-modes", "a round in each mode of Skyline Guard", GAME_KEYS.skyline);
gmax("ciphers-sprint-4", "four dispatches decoded in one Sprint round of Ciphers", ["ciphers-sprint"], "bestCount", 4, ["ciphers-classic"]);
gtot("ciphers-total-50", "50 dispatches decoded in all in Ciphers", GAME_KEYS.ciphers, "totalCaught", 50);
gall("ciphers-all-modes", "a round in each mode of Ciphers", GAME_KEYS.ciphers);
const SHELL_IDS = ["ring", "willow", "palm", "crown", "comet", "lantern", "cross", "pinwheel", "star", "flower", "moon", "bell"];
const shellsP = (n) => P({ gameStats: { rounds: 1, byMode: {}, fireworks: { shells: SHELL_IDS.slice(0, n) } } });
for (const n of [4, 12]) row(`fireworks-shells-${n}`, `${n} shells of Fireworks earned`, ...pp(() => shellsP(n), () => shellsP(n - 1)));
const skies = (n) => P({ gameStats: { rounds: 1, byMode: { "fireworks-show": { rounds: 9 } }, fireworks: { places: ["moon", "square", "castle"].slice(0, n) } } });
row("fireworks-all-modes", "a show in three places of Fireworks", ...pp(() => skies(3), () => skies(2)));
gtot("fire-dawn", "a night of Keep the Fire kept until dawn (wins)", GAME_KEYS.fire, "wins", 1);
gtot("fire-dawn-10", "ten nights of Keep the Fire kept until dawn", GAME_KEYS.fire, "wins", 10);
gall("fire-all-modes", "a night in each mode of Keep the Fire", GAME_KEYS.fire);
const FOUND = ["Ori", "UMa", "Leo", "Cru", "Sco", "Lyr", "Cyg", "Del"];
const foundP = (n) => P({ gameStats: { rounds: 1, byMode: {}, starbystar: { figures: Object.fromEntries(FOUND.slice(0, n).map((c) => [c, { w: 40, c: 5, n: 1 }])) } } });
row("starbystar-first", "one constellation of Star by Star found", ...pp(() => foundP(1), () => foundP(0)));
row("starbystar-8", "eight constellations of Star by Star found", ...pp(() => foundP(8), () => foundP(7)));
gtot("starbystar-dawn", "a night of Star by Star typed until dawn (wins)", GAME_KEYS.starbystar, "wins", 1);
const worldsP = (n) => P({ gameStats: { rounds: 1, byMode: {}, worldbyworld: { figures: Object.fromEntries(["sun", "moon", "mars", "jupiter", "saturn"].slice(0, n).map((c) => [c, { w: 40, c: 5, n: 1 }])) } } });
row("worldbyworld-first", "one world of World by World typed", ...pp(() => worldsP(1), () => worldsP(0)));
row("worldbyworld-5", "five worlds of World by World typed", ...pp(() => worldsP(5), () => worldsP(4)));
row("worldbyworld-outward", "the long way out of World by World typed", ...pp(() => P({ gameStats: { rounds: 1, byMode: {}, worldbyworld: { figures: { outward: { w: 40, c: 12, n: 1 } } } } }), () => worldsP(5)));
const chapterP = (n, c = 16) => P({ gameStats: { rounds: 1, byMode: {}, offtheearth: { figures: n ? { first: { w: 40, c, n: 1 } } : {} } } });
row("offtheearth-first", "the first chapter of Off the Earth typed", ...pp(() => chapterP(1), () => chapterP(0)));
row("offtheearth-clear", "every line of a chapter clear", ...pp(() => chapterP(1), () => chapterP(1, 15)));
row("offtheearth-moon", "the second chapter typed", ...pp(() => P({ gameStats: { rounds: 1, byMode: {}, offtheearth: { figures: { moon: { w: 40, c: 9, n: 1 } } } } }), () => chapterP(1)));
gmax("crew-leg", "a leg of All Hands made (bestCount)", GAME_KEYS.crew, "bestCount", 1, ["stars-classic"]);
gtot("crew-mail", "the mail brought in once in All Hands (wins)", GAME_KEYS.crew, "wins", 1);
gtot("crew-clean", "a run of All Hands with every call clean (cleanRuns)", GAME_KEYS.crew, "cleanRuns", 1);
gtot("crew-early", "ten controls of All Hands worked early (early)", GAME_KEYS.crew, "early", 10);
const litP = (n) => P({ gameStats: { rounds: 1, byMode: {}, comingtolight: { figures: Object.fromEntries(Array.from({ length: n }, (_, i) => [`p${i}`, { w: 40, c: 5, n: 1 }])) } } });
row("comingtolight-first", "one picture of Coming to Light brought up", ...pp(() => litP(1), () => litP(0)));
row("comingtolight-10", "ten pictures of Coming to Light brought up", ...pp(() => litP(10), () => litP(9)));
/* Retired with their games (release 127): the test still says what it
   says; evaluate() never grants them anew. */
gmax("game-stack-10", "10 rows in one round of Word Stack (retired)", RETIRED_GAME_KEYS.stack, "bestCount", 10, ["stars-classic"]);
gmax("stack-rows-3", "3 rows in one round of Word Stack (retired)", RETIRED_GAME_KEYS.stack, "bestCount", 3, ["stars-classic"]);
gmax("stack-rows-25", "25 rows in one round of Word Stack (retired)", RETIRED_GAME_KEYS.stack, "bestCount", 25, ["stars-classic"]);
gtot("stack-total-200", "200 rows in all in Word Stack (retired)", RETIRED_GAME_KEYS.stack, "totalCaught", 200);
gall("stack-all-modes", "a round in each mode of Word Stack (retired)", RETIRED_GAME_KEYS.stack);
gmax("game-snake-25", "25 words in one round of Word Snake (retired)", RETIRED_GAME_KEYS.snake, "bestCount", 25, ["stars-classic"]);
gmax("snake-words-10", "10 words in one round of Word Snake (retired)", RETIRED_GAME_KEYS.snake, "bestCount", 10, ["stars-classic"]);
gmax("snake-words-50", "50 words in one round of Word Snake (retired)", RETIRED_GAME_KEYS.snake, "bestCount", 50, ["stars-classic"]);
gtot("snake-total-500", "500 words in all in Word Snake (retired)", RETIRED_GAME_KEYS.snake, "totalCaught", 500);
gall("snake-all-modes", "a round in each mode of Word Snake (retired)", RETIRED_GAME_KEYS.snake);

export const THRESHOLDS = T;

/* Whether a case earns the achievement: its test on the profile, or, for
   one judged on the run being saved, `run` on that run. */
export function earns(a, c) {
  const [profile, current] = Array.isArray(c) ? c : [c, null];
  return !!a.test(profile) || (!!a.run && !!current && !!a.run(current));
}
