/* Time typed and Skill: two boards of a kind the speed boards are not
   (release 88; plans/boards.md, "Release 88, Time typed and skill
   boards"). Pure: the account service (workers/api/src/lb/time-skill.ts)
   and the leaderboards page share every rule here, and
   scripts/check-time-skill-boards.mjs holds them to their numbers.

   TIME TYPED counts effort. Its figure is the time typed (since release
   276 the active time, by the site's one measure: typedMs), in runs the
   account service replayed and accepted itself: a ranked run with a
   ticket (POST /lb/submit, the weekly hour's included), a duel's run and
   a group race's run, the "counted runs" teams (release 65) count. Each
   counts its own replayed length, from the first key to the last, as
   the replay measures it (verify.js, `ms`): what the person really
   spent typing, never a number the browser sends. A run counts nothing
   when it is not plausible:
     - under the boards' accuracy floor, 95% (verify.js minAcc; duels and
       group races allow less, and count nothing here then);
     - longer than a run of its test can be (a timed test's length and a
       second; a word test's ticket), or under a second;
     - overlapping a run already counted: one person types one run at a
       time, so the time counted can never be more than the time that
       passed.
   There is no daily cap (the owner's word). Windows: Today, This week,
   This month and This year, by the boards' UTC clock.

   SKILL is the standing board of skill XP, per language and layout.
   Skill XP is worked out in the browser from the profile (skill.js);
   the copies the account holds for sync are written by that browser, so
   a script could write one that claims anything. The service therefore
   builds the board only from what it measured itself: the ranked runs
   it replayed, on timed and word tests of the language's own ranked
   words, 30 seconds or longer (skill.js PACE_MIN_SECONDS), with the
   keyboard layout chosen in Settings. Each such run gives an effective
   speed the way skill.js reads one, every mistake charged the time it
   takes to fix (raw speed / (1 + 4 x the share missed)). A track's
   speed is the mean of its last 3,000 keystrokes' runs (skill.js
   PACE_CAP), each run counted by its keystrokes, with a run far from
   the rest damped as skill.js damps one. XP is then weighed as skill.js
   weighs it: 100 x the speed, 10 x the average key's speed, 10 x the
   average word's, and 5 x consistency. A replay gives one speed for the
   whole run, not one per key or word, so the key and word parts are
   each taken as the run's own speed (at most 150 wpm, as skill.js caps
   a part). That is the limit to say plainly: the board's XP is close to
   the XP on your Stats, not the same number. */

import { PARAMS } from "./skill.js";
import { boardSpec, RANKED_LANGS } from "./ranked.js";

export const TIME_BOARD = "time-typed";
export const SKILL_BOARD = "skill";
export const TIME_WINDOWS = Object.freeze(["day", "week", "month", "year"]);
export const TIME_WINDOW_NAMES = Object.freeze({ day: "Today", week: "This week", month: "This month", year: "This year" });
/* The window Time typed opens on, as a test's board does (L2). */
export const TIME_OPENS_ON = "week";

/* The boards' accuracy floor (verify.js VERIFY_LIMITS.minAcc, the
   owner's of 14 November 2026); the gate holds the two equal. */
export const FAIR_ACC = 95;
/* Two runs may touch: the end of one is when its submission arrived. */
export const OVERLAP_SLACK_MS = 2000;
export const MIN_RUN_MS = 1000;

/* Skill's numbers, from skill.js. */
export const SKILL_MIN_MS = PARAMS.PACE_MIN_SECONDS * 1000;
export const SKILL_WINDOW_KEYS = PARAMS.PACE_CAP;
export const SKILL_MIN_KEYS = PARAMS.PROVISIONAL_KEYS;
/* At least three runs, so one lucky run cannot decide a place. */
export const SKILL_MIN_RUNS = 3;
/* The most runs a track keeps: enough for 3,000 keystrokes of short runs. */
export const SKILL_KEEP_RUNS = 20;

const LANGS = new Set(["en", ...RANKED_LANGS]);
export const isSkillLang = (lang) => LANGS.has(lang);
/* "skill" for English, "skill-pl" for Polish. */
export const skillBoardFor = (lang) => (lang && lang !== "en" && LANGS.has(lang) ? `${SKILL_BOARD}-${lang}` : SKILL_BOARD);
/* The language of a skill board, or null for anything else. */
export function skillLangOf(board) {
  if (board === SKILL_BOARD) return "en";
  const m = /^skill-([a-z]{2,3})$/.exec(String(board || ""));
  return m && m[1] !== "en" && LANGS.has(m[1]) ? m[1] : null;
}
export const isTimeSkillBoard = (board) => board === TIME_BOARD || skillLangOf(board) !== null;

/* The longest a run of `board` can be: a timed test's length and the
   second after the bell, or a word test's ticket. */
export function maxRunMs(board) {
  const spec = boardSpec(board);
  if (!spec) return 0;
  return spec.mode === "time" ? spec.duration * 1000 + 1000 : (spec.ttlMin || 10) * 60000;
}

/* The time a replayed run counts on Time typed, in ms: its own length,
   or 0 when it is not plausible (before the overlap, which needs the
   service's record). */
export function countedMs({ board, ms, acc } = {}) {
  const t = Math.round(Number(ms));
  if (!Number.isFinite(t) || t < MIN_RUN_MS || t > maxRunMs(board)) return 0;
  if (!(Number(acc) >= FAIR_ACC)) return 0;
  return t;
}

/* The time a counted run adds to Time typed, in ms (release 999, one
   measure of time typing sitewide; engine/active-time.js): its ACTIVE
   time, the replay's gaps between keys each counted as one second at
   most, never more than its length; 0 for a run countedMs refuses. A
   run held for review before release 999 has no active time kept, and
   counts its length, as it did. */
export function typedMs(run = {}) {
  const span = countedMs(run);
  if (!span) return 0;
  const a = Math.round(Number(run.active));
  return run.active != null && Number.isFinite(a) && a >= 0 ? Math.min(span, a) : span;
}

/* Whether a ranked run feeds Skill: a timed or word test of a language's
   ranked words (not punctuation and numbers, code, quotes or a text
   everyone types the same), 30 seconds or longer. */
export function isSkillRun(board, ms) {
  const spec = boardSpec(board);
  if (!spec || !spec.windowed || spec.list || spec.decor) return false;
  if (!/^(time|words)-\d+$/.test(spec.test)) return false;
  return Number(ms) >= SKILL_MIN_MS;
}

/* A run's effective speed, as skill.js reads one: each mistake costs
   LAMBDA keystrokes of time. `acc` is in percent. */
export function effectiveWpm(raw, acc) {
  const r = Number(raw), a = Number(acc);
  if (!(r > 0) || !Number.isFinite(a)) return 0;
  const miss = Math.min(1, Math.max(0, 1 - a / 100));
  return r / (1 + PARAMS.LAMBDA * miss);
}

/* A track's skill from its runs, newest first: [{ wpm, cons, keys }],
   `wpm` each run's effective speed. -> { xp, wpm, level, runs, keys }, or
   null while there are fewer than SKILL_MIN_RUNS runs or SKILL_MIN_KEYS
   keystrokes. */
export function skillOf(runs) {
  const list = [];
  let keys = 0;
  for (const r of runs || []) {
    const k = Math.max(0, Math.round(Number(r.keys) || 0));
    const w = Number(r.wpm);
    if (!(k > 0) || !(w > 0)) continue;
    list.push({ w, c: Math.max(0, Math.min(100, Number(r.cons) || 0)), k });
    keys += k;
    if (keys >= SKILL_WINDOW_KEYS) break;
  }
  if (list.length < SKILL_MIN_RUNS || keys < SKILL_MIN_KEYS) return null;
  const mean = (weights) => {
    let s = 0, n = 0;
    list.forEach((r, i) => { s += weights[i] * r.w; n += weights[i]; });
    return n > 0 ? s / n : 0;
  };
  const base = list.map((r) => r.k);
  const m0 = mean(base);
  /* A run far from the rest (HUBER_K spreads of RUN_SIGMA) counts less. */
  const damped = list.map((r, i) => {
    const z = Math.abs(r.w / m0 - 1) / PARAMS.RUN_SIGMA;
    return z > PARAMS.HUBER_K ? base[i] * (PARAMS.HUBER_K / z) : base[i];
  });
  const wpm = mean(damped);
  let cs = 0, cn = 0;
  list.forEach((r, i) => { cs += damped[i] * r.c; cn += damped[i]; });
  const cons = cn > 0 ? cs / cn : 0;
  const part = Math.min(PARAMS.PART_CAP_WPM, wpm);
  const xp = Math.round(PARAMS.XP_PER_WPM * wpm + PARAMS.XP_PER_KEY_WPM * part + PARAMS.XP_PER_WORD_WPM * part + PARAMS.XP_PER_CONS * cons);
  return { xp, wpm: Math.round(wpm * 100) / 100, level: 1 + Math.floor(wpm / PARAMS.LEVEL_STEP), runs: list.length, keys };
}

/* "4 h 12 min", "12 min 5 s", "45 s": time typed, as a person reads it. */
export function timeText(ms) {
  const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h) return `${h} h ${m} min`;
  if (m) return `${m} min ${sec} s`;
  return `${sec} s`;
}
/* "7,214 XP". */
export const xpText = (xp) => `${Math.round(Number(xp) || 0).toLocaleString("en-US")} XP`;

export default {
  TIME_BOARD, SKILL_BOARD, TIME_WINDOWS, TIME_WINDOW_NAMES, FAIR_ACC, countedMs, typedMs, isSkillRun, effectiveWpm, skillOf,
  timeText, xpText, skillBoardFor, skillLangOf, isTimeSkillBoard,
};
