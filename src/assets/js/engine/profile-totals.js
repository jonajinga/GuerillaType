/* Totals worked out from synced profiles (release 19's unfinished part,
   finished by release 61; plans/stats-and-profiles.md, section 4, and
   plans/social.md, release 61), and People like you (release 61;
   plans/boards.md, "Release 61, people like you").

   The account service reads nothing of a synced profile for these (only its daily time typed, for release 84): the copies are
   merged in the browser, and the merge rule lives in one place
   (sync/merge.js). So the browser of a signed-in person works out a
   few facts from the open profile, once that profile is in the
   account, and sends them (social/profile-facts.js); the service keeps
   them beside the profile, adds every account's up once a day, and
   shows the true figures, whatever the number of people behind them
   (the owner, 22 November 2026, ended the floor of 10 people). This
   file is both halves:
   what one profile's facts are, and what the service makes of
   everyone's. The Worker imports it (workers/api/src/totals/people.ts),
   so the two never drift.

   One profile's facts, and nothing else:

     { weeks: [w1, w2, w3, w4, w5],   its average speed in each of its
                                      first five weeks, whole wpm, or
                                      null for a week with no run or one
                                      not over yet
       ach:   ["first-session", ...], the achievements it holds, by id
       books: ["walden", ...],        the library books read to their
                                      end (engine/reading.js), by slug
       pairs: ["th", ...] }           its five hardest letter pairs

   No name, no date, no word typed, no time of day. A week is counted
   from the profile's first run, so no calendar date is sent.

   What the service makes of them (answerOf), and so what anyone sees:

     { people, groups: [{ from, to, people, weeks }],
       achievements: [{ id, people }], books: [{ id, people }],
       pairs: [{ pair, people }] }

   A group is everyone whose first week fell in one band of 10 wpm
   (61.2 A), and its weeks are the middle speed of the group in each
   week. A group of one person shows, and a week that only one of a
   group reached shows that one speed; a week nobody in the group has
   reached is null. People are counted by account: two profiles of one
   account in one group are one person. Nothing in the answer names an
   account, a profile or a handle.

   Pure: the gate (scripts/check-people-like-you.mjs) and the Worker's
   tests call it with plain objects. */

import { isLine } from "./run-counts.js";
export const BAND = 10;
export const TOP_BAND = 150;
export const WEEKS = 5;
export const TOP = 10;
export const MAX_PAIRS = 5;
/* A pair needs this many recent presses before its error rate means
   anything (the model keeps up to 100 a pair, engine/adaptive.js). */
export const PAIR_MIN_N = 20;
export const MAX_IDS = 600;
export const MAX_SPEED = 400;

const DAY = 86400000;
const WEEK = 7 * DAY;
const SITE_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const PAIR = /^\p{L}{2}$/u;

const pad = (n) => String(n).padStart(2, "0");
const localDay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const timeOf = (s) => { const t = new Date(s && s.at).getTime(); return Number.isFinite(t) ? t : null; };
/* A run that counts toward speed, as Stats' average speed counts it
   (stats/summary-view.js): not flagged, a speed, characters typed. */
const counted = (s) => s && !s.suspect && !isLine(s) && Number.isFinite(Number(s.wpm)) && Number(s.wpm) > 0 && Number(s.chars) > 0 && timeOf(s) != null;

/* The average speed of each of the profile's first WEEKS weeks, counted
   from its first run, whole wpm. A week with no run is null, and so is
   a week not over yet, unless `open` (the person's own line, drawn in
   their own browser, shows the week in progress too). When the runs of
   the first weeks are no longer all kept (a profile keeps its latest
   thousand, and fewer on a full device), nothing is known: every week
   is null rather than a guess. */
export function firstWeeks(profile, now = Date.now(), { open = false } = {}) {
  const p = profile || {};
  const none = Array(WEEKS).fill(null);
  const all = (Array.isArray(p.sessions) ? p.sessions : []).filter((s) => timeOf(s) != null);
  const runs = all.filter(counted);
  if (!runs.length) return none;
  const oldest = Math.min(...all.map(timeOf));
  const days = Object.keys(p.daily && typeof p.daily === "object" ? p.daily : {}).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  if (days.length && days[0] < localDay(oldest)) return none;
  const t0 = Math.min(...runs.map(timeOf));
  const at = typeof now === "number" ? now : new Date(now).getTime();
  return none.map((_, k) => {
    const from = t0 + k * WEEK, to = from + WEEK;
    if (!open && at < to) return null;
    const xs = runs.filter((s) => { const t = timeOf(s); return t >= from && t < to; }).map((s) => Number(s.wpm));
    if (!xs.length) return null;
    return Math.min(MAX_SPEED, Math.max(1, Math.round(xs.reduce((a, b) => a + b, 0) / xs.length)));
  });
}

/* The achievements held, by id. */
export function achievementsOf(profile) {
  const list = Array.isArray(profile && profile.achievements) ? profile.achievements : [];
  return [...new Set(list.filter((id) => typeof id === "string" && SITE_ID.test(id)))].sort().slice(0, MAX_IDS);
}

/* The library books read to their end (engine/reading.js, the read
   mark), by slug: what the friends feed calls a book finished. */
export function booksOf(profile) {
  const map = profile && profile.reading && typeof profile.reading === "object" ? profile.reading : {};
  const out = [];
  for (const [key, r] of Object.entries(map)) {
    if (!key.startsWith("book:") || !r || typeof r.done !== "string" || !r.done) continue;
    const slug = key.slice(5);
    if (SITE_ID.test(slug)) out.push(slug);
  }
  return [...new Set(out)].sort().slice(0, MAX_IDS);
}

/* The five letter pairs with the highest recent error rate, from the
   adaptive model's record (profile.perBigram, { n, errors }), each with
   PAIR_MIN_N presses or more and at least one error. Letters only, in
   lower case: a space, a digit or a mark is never sent. */
export function pairsOf(profile) {
  const bg = profile && profile.perBigram && typeof profile.perBigram === "object" ? profile.perBigram : {};
  const rows = new Map();
  for (const [ab, e] of Object.entries(bg)) {
    const pair = typeof ab === "string" ? ab.toLowerCase() : "";
    if (!PAIR.test(pair)) continue;
    const n = Number(e && e.n) || 0, errors = Number(e && e.errors) || 0;
    if (n < PAIR_MIN_N || errors <= 0) continue;
    const rate = errors / n;
    const had = rows.get(pair);
    if (!had || rate > had.rate) rows.set(pair, { pair, rate, n });
  }
  return [...rows.values()].sort((a, b) => b.rate - a.rate || b.n - a.n || (a.pair < b.pair ? -1 : a.pair > b.pair ? 1 : 0)).slice(0, MAX_PAIRS).map((r) => r.pair);
}

/* What the browser sends for one profile. */
export function factsOf(profile, now = Date.now()) {
  return { weeks: firstWeeks(profile, now), ach: achievementsOf(profile), books: booksOf(profile), pairs: pairsOf(profile) };
}

/* The service's fence: facts as this file makes them, or null. Unknown
   keys are dropped; a list past its bound, or a value of the wrong kind,
   refuses the whole. */
export function cleanFacts(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const { weeks, ach, books, pairs } = raw;
  if (!Array.isArray(weeks) || weeks.length !== WEEKS) return null;
  if (!weeks.every((w) => w === null || (Number.isInteger(w) && w >= 1 && w <= MAX_SPEED))) return null;
  const ids = (xs) => Array.isArray(xs) && xs.length <= MAX_IDS && xs.every((x) => typeof x === "string" && SITE_ID.test(x));
  if (!ids(ach) || !ids(books)) return null;
  if (!Array.isArray(pairs) || pairs.length > MAX_PAIRS || !pairs.every((x) => typeof x === "string" && PAIR.test(x) && x === x.toLowerCase())) return null;
  return { weeks: weeks.slice(), ach: [...new Set(ach)].sort(), books: [...new Set(books)].sort(), pairs: [...new Set(pairs)] };
}

/* The band of a first week's speed: 0, 10, ..., up to TOP_BAND, which
   holds every speed from TOP_BAND up. */
export const bandOf = (wpm) => Math.min(TOP_BAND, Math.max(0, Math.floor(Number(wpm) / BAND) * BAND));
export const BANDS = Array.from({ length: TOP_BAND / BAND + 1 }, (_, i) => i * BAND);

/* The middle of a list of speeds, whole wpm: the middle one, or halfway
   between the two middle ones. */
export function median(xs) {
  const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
}

/* How many people hold each id, most first, then by id; the first
   TOP. */
function counts(rows, key, name) {
  const by = new Map();
  for (const r of rows) for (const id of r.facts[key]) {
    if (!by.has(id)) by.set(id, new Set());
    by.get(id).add(r.user);
  }
  return [...by.entries()].map(([id, users]) => ({ [name]: id, people: users.size }))
    .sort((a, b) => b.people - a.people || (a[name] < b[name] ? -1 : a[name] > b[name] ? 1 : 0))
    .slice(0, TOP);
}

/* Everyone's facts, [{ user, facts }] (facts as cleanFacts gives them),
   into the one answer the service gives everyone. */
export function answerOf(rows) {
  const ok = (Array.isArray(rows) ? rows : []).filter((r) => r && typeof r.user === "string" && r.facts);
  const everyone = new Set(ok.map((r) => r.user)).size;
  const bands = new Map();
  for (const r of ok) {
    const w1 = r.facts.weeks[0];
    if (w1 == null) continue;
    const b = bandOf(w1);
    if (!bands.has(b)) bands.set(b, []);
    bands.get(b).push(r);
  }
  const groups = [];
  for (const b of [...bands.keys()].sort((x, y) => x - y)) {
    const members = bands.get(b);
    const people = new Set(members.map((r) => r.user)).size;
    /* Each week's middle speed is of the members who reached that week,
       so a later week may stand on fewer; `n` says how many typists each
       week's figure is from (release 242). */
    const n = [];
    const weeks = Array.from({ length: WEEKS }, (_, k) => {
      const reached = members.filter((r) => r.facts.weeks[k] != null);
      n.push(new Set(reached.map((r) => r.user)).size);
      if (!reached.length) return null;
      return median(reached.map((r) => r.facts.weeks[k]));
    });
    groups.push({ from: b, to: b === TOP_BAND ? null : b + BAND - 1, people, weeks, n });
  }
  return {
    people: everyone,
    groups,
    achievements: counts(ok, "ach", "id"),
    books: counts(ok, "books", "id"),
    pairs: counts(ok, "pairs", "pair"),
  };
}

/* The group a band names in an answer, or null (nobody began there). */
export function groupOf(answer, band) {
  const gs = answer && Array.isArray(answer.groups) ? answer.groups : [];
  return gs.find((g) => g && g.from === band) || null;
}
