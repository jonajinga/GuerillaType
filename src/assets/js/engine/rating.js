/* The rating (release 37, rebuilt in release 578; plans/rating-and-competition.md, P1).

   One file for the browser and the account service, so both work a
   rating out the same way. Only the account service's numbers count: it
   replays every run it rates (workers/api/src/lb/routes.ts) and keeps
   them (workers/api/src/lb/rating.ts).

   - A rated run's points are its net speed times the text's difficulty D
     times a length factor L, to a tenth.
   - D starts as a prior worked out from the text itself (priorOf): what
     its characters cost to type, against the same measure of the
     language's own frozen 1,000 words. A short text is pulled toward
     1.00, since a capital and a period in 22 characters say little.
   - L takes up to a fifth off a run shorter than 600 characters.
   - The rating is the sum of the points of your best 250 runs, the run in
     place n counting 0.97 to the power n - 1, never less than 0.01. A
     text counts once, by its best run; a test whose words are drawn
     fresh on each run makes each run its own text.
   - At most 75 of the 250 runs come from one kind, and at most 15 from
     15-second tests.
   - A season is a calendar quarter ("2026-Q4"), as on the boards, and
     every rating starts at nothing on its first day.

   Every formula here is written fresh for this site. */

import { boardSpec, isQuoteBoard, periodOf, rankedWordList } from "./ranked.js";
import { plainKey, baseLetter } from "./plain-keys.js";

/* ---- Kinds and rated boards ---- */

/* The kinds a rated run can be, in the order the Rating page lists them
   (the plan's breakdown). Only the kinds with rated boards today are
   here; each kind joins as it is rated. Races
   and duels (P5) have no boards of their own: a live race or a duel
   typed on a rated text is rated, kind "races". */
export const RATED_KINDS = Object.freeze([
  Object.freeze({ id: "quotes", name: "Quotes and passages" }),
  Object.freeze({ id: "dialogue", name: "Dialogue" }),
  Object.freeze({ id: "longfacts", name: "Long facts" }),
  Object.freeze({ id: "songs", name: "Songs" }),
  Object.freeze({ id: "tests", name: "Tests" }),
  Object.freeze({ id: "pn", name: "Punctuation and numbers" }),
  Object.freeze({ id: "code", name: "Code" }),
  Object.freeze({ id: "races", name: "Races and duels" }),
]);

/* The tests whose runs are rated, in every language they have (release
   579): 15 seconds, 60 seconds and 50 words, beside the Daily, the
   Weekly and the weekly hour. The other lengths stay unrated, so the
   rating rewards the same few tests for everyone. */
export const RATED_TESTS = Object.freeze(["time-15", "time-60", "words-50"]);
export const kindName = (id) => (RATED_KINDS.find((k) => k.id === id) || {}).name || "";

/* The kind of a board's runs, or null when the board is not rated.
   Quotes and passages: the three quote boards, a quote's own board, and
   the text of the year. Dialogue: the three dialogue boards. Long facts: each batch's board. Songs: the song board. Tests: 15 seconds, 60 seconds, 50 words, the
   Daily, the Weekly and the weekly hour (decision 12), in every
   language. Punctuation and numbers: its 60-second test. Code: each
   code list's 60-second test. */
export function kindOf(board) {
  if (isQuoteBoard(board)) return "quotes";
  const spec = boardSpec(board);
  if (!spec) return null;
  if (spec.list === "quote" || spec.yearly) return "quotes";
  if (spec.list === "dialogue") return "dialogue";
  if (spec.list === "fact") return "longfacts";
  if (spec.list === "song") return "songs";
  if (spec.list === "code") return "code";
  if (spec.decor === "pn") return "pn";
  if (spec.hour || spec.weekly || spec.daily || RATED_TESTS.includes(spec.test)) return "tests";
  return null;
}
export const isRatedBoard = (board) => kindOf(board) !== null;

/* The kind of a live race's or a duel's run: "races" when it was typed
   on a rated text (the same boards as above, so a quote raced is the
   quote a board rates), else null. A race on a text no board rates, such
   as 10 or 25 words, counts for nothing. */
export const raceKindOf = (board) => (kindOf(board) !== null ? "races" : null);

/* Is each run of this board its own text? A board that draws fresh words
   on every run (a timed test, a word count, code) is; a quote, a dialogue
   passage, a long fact, a song's stanza, a book passage, the Daily, the Weekly, the text of the year,
   and the weekly hour are one text each. A fresh board's difficulty is learned per board. */
export function isFreshBoard(board) {
  const spec = boardSpec(board);
  return !!spec && spec.windowed && spec.list !== "quote" && spec.list !== "quote-one" && spec.list !== "dialogue" && spec.list !== "song" && spec.list !== "fact";
}

/* Does this board's run count toward the 15-second cap? */
export function isShortBoard(board) {
  const spec = boardSpec(board);
  return !!spec && spec.mode === "time" && spec.duration === 15;
}

/* ---- Difficulty: the prior from the text ---- */

const RARE = new Set([..."jqxzkv"]);
const DEAR_PUNCT = new Set([..."'\"-;:?!"]);

/* What one character costs to type, in units of a plain lowercase
   letter. A curly quote or a dash costs what its plain key costs, and an
   accented letter what its plain letter costs, since one key types it. */
export function charCost(ch) {
  const c = baseLetter(plainKey(ch));
  if (c === " ") return 0.9;
  if (c >= "a" && c <= "z") return RARE.has(c) ? 1.4 : 1.0;
  if (c >= "A" && c <= "Z") return 2.2;
  if (c >= "0" && c <= "9") return 2.4;
  if (c === "," || c === ".") return 1.5;
  if (DEAR_PUNCT.has(c)) return 2.2;
  /* A letter of another alphabet (Greek, Cyrillic) costs as a letter,
     its capital as a capital, as its own language's words are measured
     the same way. */
  if (c.toLowerCase() !== c.toUpperCase()) return c === c.toLowerCase() ? 1.0 : 2.2;
  return 2.8;
}

/* The mean cost of a text's characters, times 1 + 0.06 for each letter
   its average word runs over 4.7 (and less for each under). */
export function textMeasure(text) {
  const chars = Array.from(String(text || ""));
  if (!chars.length) return 0;
  let sum = 0;
  for (const c of chars) sum += charCost(c);
  const words = String(text).split(/\s+/).filter(Boolean);
  const avg = words.length ? words.reduce((s, w) => s + Array.from(w).length, 0) / words.length : 0;
  return (sum / chars.length) * (1 + 0.06 * (avg - 4.7));
}

const REF = new Map();
/* The same measure of a language's reference text: its frozen 1,000
   words as running text. Code is measured against English, as its
   boards are English. */
export function referenceMeasure(lang = "en") {
  const key = lang || "en";
  if (REF.has(key)) return REF.get(key);
  const own = rankedWordList(key);
  /* A language whose words are not registered here (the browser
     registers only the one a run needs) is measured as English, and not
     kept, so the right measure is taken once its words arrive. */
  const m = textMeasure((own || rankedWordList("en")).join(" ")) || 1;
  if (own) REF.set(key, m);
  return m;
}

export const PRIOR_MIN = 0.8;
export const PRIOR_MAX = 1.4;
/* The length at which a text's own measure counts in full. */
export const PRIOR_FULL_CHARS = 200;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/* A text's prior difficulty: its measure over the language's, held
   between 0.80 and 1.40, and pulled toward 1.00 below 200 characters. */
export function priorOf(text, lang = "en") {
  const n = Array.from(String(text || "")).length;
  if (!n) return 1;
  const raw = clamp(textMeasure(text) / referenceMeasure(lang), PRIOR_MIN, PRIOR_MAX);
  return 1 + (raw - 1) * Math.min(1, n / PRIOR_FULL_CHARS);
}

/* ---- Difficulty: learned from results ---- */

/* Runs a text needs before its results weigh as much as its prior. */
export const PRIOR_WEIGHT = 25;
export const D_MIN = 0.7;
export const D_MAX = 1.6;
/* Rated runs a person needs this season before their runs teach a
   text's difficulty. */
export const BASE_RUNS = 5;

/* A text's difficulty from its prior and what n runs observed. */
export function blendDifficulty(prior, n, observed) {
  const p = Number.isFinite(prior) && prior > 0 ? prior : 1;
  if (!(n > 0) || !Number.isFinite(observed) || !(observed > 0)) return clamp(p, D_MIN, D_MAX);
  return clamp((n * observed + PRIOR_WEIGHT * p) / (n + PRIOR_WEIGHT), D_MIN, D_MAX);
}

/* The median of a list of numbers, or NaN for none. */
export function median(list) {
  const a = (list || []).filter(Number.isFinite).sort((x, y) => x - y);
  if (!a.length) return NaN;
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/* What a season's results say about each text's difficulty (release
   578). `runs` is every rated run of the season, one per person and
   text: { user, unit, fresh, wpm, prior, d }, where unit is the text's
   key, or for a fresh board "b:" and the board (whose runs each have a
   prior of their own).

   A person with at least five rated runs has a base speed for each of
   their texts: the median of speed / D over their runs on the other
   texts. A run then says the text is base / speed hard; for a fresh
   board, that over the run's own prior, which gives the board's factor.
   Returns Map unit -> { n, observed }, the observed difficulty the
   median of what its runs said. */
export function observeDifficulty(runs) {
  const byUser = new Map();
  for (const r of runs || []) {
    if (!r || !(r.wpm > 0) || !(r.d > 0) || !(r.prior > 0)) continue;
    if (!byUser.has(r.user)) byUser.set(r.user, []);
    byUser.get(r.user).push(r);
  }
  const said = new Map();
  for (const list of byUser.values()) {
    if (list.length < BASE_RUNS) continue;
    for (const r of list) {
      const base = median(list.filter((o) => o.unit !== r.unit).map((o) => o.wpm / o.d));
      if (!(base > 0)) continue;
      const v = r.fresh ? base / r.wpm / r.prior : base / r.wpm;
      if (!said.has(r.unit)) said.set(r.unit, []);
      said.get(r.unit).push(v);
    }
  }
  const out = new Map();
  for (const [unit, vs] of said) out.set(unit, { n: vs.length, observed: median(vs) });
  return out;
}

/* ---- Points for one run ---- */

/* The length at which a run's length takes nothing off. */
export const FULL_LENGTH = 600;
export const LENGTH_PENALTY = 0.2;
export function lengthFactor(chars) {
  const c = Number(chars);
  const share = Number.isFinite(c) && c > 0 ? Math.min(1, c / FULL_LENGTH) : 0;
  return 1 - LENGTH_PENALTY * (1 - share);
}

const round1 = (n) => Math.round(n * 10) / 10;

/* A run's points: net speed x D x L, to a tenth.
   @param {{ wpm?: number, d?: number, chars?: number }} run */
export function runPoints(run) {
  const w = Number(run && run.wpm);
  if (!Number.isFinite(w) || w <= 0) return 0;
  const d = Number(run.d);
  const dd = Number.isFinite(d) && d > 0 ? d : 1;
  return round1(w * dd * lengthFactor(run.chars));
}

/* ---- The rating ---- */

export const BEST_RUNS = 250;
export const PLACE_FALLOFF = 0.97;
export const MIN_WEIGHT = 0.01;
export const KIND_CAP = 75;
export const SHORT_CAP = 15;

/* The weight of the run in place n (1 for the best). */
export function placeWeight(n) {
  if (!(n >= 1)) return 0;
  return Math.max(MIN_WEIGHT, Math.pow(PLACE_FALLOFF, n - 1));
}

/* A person's rating spread over the runs it counts: the rating divided
   by the sum of those runs' place weights, in points a run. A typist
   with a few good runs is matched by what a run of theirs is worth, not
   by a rating a long history has built (Race now, P5). null for no
   rating or no runs. */
export function perRunAverage(rating, counted) {
  const r = Number(rating), n = Math.floor(Number(counted));
  if (!(r > 0) || !(n >= 1)) return null;
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += placeWeight(i);
  return r / sum;
}

/* The runs that count, best first, within the caps: at most 250, at
   most 75 of one kind, and at most 15 from 15-second tests. `runs` is
   one entry per text: { points, kind, short? }. Taking the best run that
   still fits, one after another, gives the highest rating the caps
   allow, since the caps nest (15-second tests are a part of one kind). */
export function countedRuns(runs) {
  const sorted = (runs || []).filter((r) => r && r.points > 0).slice().sort((a, b) => b.points - a.points);
  const out = [];
  const perKind = new Map();
  let short = 0;
  for (const r of sorted) {
    if (out.length >= BEST_RUNS) break;
    const k = perKind.get(r.kind) || 0;
    if (k >= KIND_CAP) continue;
    if (r.short && short >= SHORT_CAP) continue;
    perKind.set(r.kind, k + 1);
    if (r.short) short++;
    out.push(r);
  }
  return out;
}

/* The rating from a season's runs, a whole number, with what each kind
   adds: { rating, counted, kinds: [{ id, name, runs, points }] }. */
export function ratingOf(runs) {
  const counted = countedRuns(runs);
  let sum = 0;
  const kinds = new Map();
  counted.forEach((r, i) => {
    const w = r.points * placeWeight(i + 1);
    sum += w;
    const k = kinds.get(r.kind) || { runs: 0, points: 0 };
    k.runs++;
    k.points += w;
    kinds.set(r.kind, k);
  });
  return {
    rating: Math.round(sum),
    counted: counted.length,
    kinds: RATED_KINDS.filter((k) => kinds.has(k.id)).map((k) => ({
      id: k.id, name: k.name, runs: kinds.get(k.id).runs, points: Math.round(kinds.get(k.id).points),
    })),
  };
}

/* The season's line (plans/competing.md, release 3): the rating at the
   end of each day a counted run was typed, oldest first, as
   [["2026-12-03", 412], ...]. Worked out from the runs kept, each under
   the day of the best run of its text, so nothing more is stored; a run
   since bettered counts from the day of the better one. */
export function ratingByDay(runs) {
  const dated = (runs || []).filter((r) => r && r.points > 0 && typeof r.at === "string" && r.at.length >= 10)
    .slice().sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const out = [];
  for (let i = 0; i < dated.length; i++) {
    const day = dated[i].at.slice(0, 10);
    if (i + 1 < dated.length && dated[i + 1].at.slice(0, 10) === day) continue;
    out.push([day, ratingOf(dated.slice(0, i + 1)).rating]);
  }
  return out;
}

/* ---- The place ---- */

/* Until this many people have a rating, a place is shown as "12th of
   19", since a percent of a few people misleads. */
export const PERCENT_FROM = 30;

const ORD = ["th", "st", "nd", "rd"];
const ordinalOf = (n) => { const v = n % 100; return n + (ORD[(v - 20) % 10] || ORD[v] || ORD[0]); };

/* The share of everyone rated this season at or above a place, rounded
   up to a whole percent, top 1% at best. */
export const topPercent = (place, of) => Math.max(1, Math.ceil((place / of) * 100));

/* A place in words: "12th of 19" under 30 people, then "top 8%". */
export function placeText(place, of) {
  const p = Math.floor(Number(place)), n = Math.floor(Number(of));
  if (!(p >= 1) || !(n >= p)) return "";
  if (n < PERCENT_FROM) return `${ordinalOf(p)} of ${n.toLocaleString("en-US")}`;
  return `top ${topPercent(p, n)}%`;
}

/* The results card's line for a rated run (plans/race-and-replay-polish.md,
   S1), from what POST /lb/submit says of it (lb/rating.ts, recordRated):
   "+14 to your rating, your 12th best run." A run that a better run of
   the same text outscored says so; one the service did not rate says
   nothing. */
export function ratingRunLine(r) {
  if (!r || typeof r !== "object") return "";
  const place = Math.floor(Number(r.runPlace));
  if (!(place >= 1)) return r.improved === false ? "Your earlier run of this text scored more." : "";
  const added = Math.max(0, Math.floor(Number(r.added) || 0));
  const best = place === 1 ? "your best run" : `your ${ordinalOf(place)} best run`;
  if (added >= 1) return `+${added.toLocaleString("en-US")} to your rating, ${best}.`;
  return `${best[0].toUpperCase()}${best.slice(1)}. It adds less than a point to your rating.`;
}

/* ---- Seasons and texts ---- */

/* The season a time falls in: a calendar quarter, UTC. */
export const seasonOf = (ms) => periodOf("season", ms);
export const isSeason = (s) => typeof s === "string" && /^\d{4}-Q[1-4]$/.test(s);

/* The key one text is kept under: the same quote counts once, whichever
   board it was typed on. FNV-1a, 32 bit, of the words. */
export function textKey(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return "t" + (h >>> 0).toString(16).padStart(8, "0");
}

/* A text's difficulty as it is printed: two places ("1.04"). */
export const difficultyText = (d) => (Number(d) > 0 ? (Math.round(Number(d) * 100) / 100).toFixed(2) : "");
/* What a run's row says under its name: "Difficulty 1.04, 272 characters",
   with only the part that is known, and "" with neither. */
export function runFacts(d, chars) {
  const dt = difficultyText(d), n = Math.round(Number(chars));
  const len = n > 0 ? `${n.toLocaleString("en-US")} ${n === 1 ? "character" : "characters"}` : "";
  return [dt ? `Difficulty ${dt}` : "", len].filter(Boolean).join(", ");
}
