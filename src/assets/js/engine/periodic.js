/* Monthly and yearly challenges, and the text of the year
   (plans/challenges-drills.md, "Monthly and yearly challenges"; release
   18, 13 November 2026).

   Like the daily and weekly challenges (engine/catalog.js), they are the
   same for everyone and need no server: the month's goal is picked from
   MONTHLY_GOALS by the month alone, and the text of the year from the
   very long passages by the year alone. Both use the visitor's own
   calendar, so a month starts at their own midnight.

   Progress is never stored: it is added up from the day buckets every
   saved run and game round fills (profile.daily, engine/session-
   recorder.js and games/shell.js), which sync with an account. So a past
   month or year can always be read again, and missing a day takes
   nothing away. A word is five characters, as in wpm. A day practiced is
   a day with a saved run or a game round in it.

   The one record kept is the best run of each year's text, in
   profile.yearText: { "2026": { id, wpm, acc, at } }, the faster per
   year when two devices merge (sync/merge.js).

   MONTHLY_GOALS and the passage pool are append-only: a past month's
   goal is found again by the same pick, so reordering them would change
   what an earlier month asked for. */

import { hash } from "./catalog.js";

/* The month's goal: one of these, picked by "month YYYY-MM". */
export const MONTHLY_GOALS = Object.freeze([
  { kind: "words", amount: 20000 },
  { kind: "days", amount: 15 },
  { kind: "hours", amount: 5 },
  { kind: "words", amount: 50000 },
  { kind: "days", amount: 20 },
  { kind: "hours", amount: 10 },
  { kind: "words", amount: 30000 },
  { kind: "days", amount: 10 },
]);

/* The year's ladders, each with three tiers, low to high. */
export const YEARLY_LADDERS = Object.freeze([
  { kind: "words", tiers: [100000, 500000, 1000000] },
  { kind: "hours", tiers: [25, 100, 250] },
  { kind: "days", tiers: [100, 200, 300] },
]);

const pad = (n) => String(n).padStart(2, "0");
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const yearKey = (d = new Date()) => String(d.getFullYear());

export function monthlyGoal(key = monthKey()) {
  return MONTHLY_GOALS[hash(`month ${key}`) % MONTHLY_GOALS.length];
}

/* The text of the year from a sorted pool of passage ids. */
export function yearTextId(pool, year = yearKey()) {
  const ids = [...(pool || [])].sort();
  return ids.length ? ids[hash(`year ${year}`) % ids.length] : null;
}

const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);

/* Words, hours and days practiced in the day buckets whose key starts
   with `prefix` ("2026" for a year, "2026-11" for a month). */
export function totalsFor(profile, prefix) {
  const daily = (profile && profile.daily) || {};
  let chars = 0, ms = 0, days = 0;
  for (const [day, b] of Object.entries(daily)) {
    if (!day.startsWith(prefix) || !b || typeof b !== "object") continue;
    chars += num(b.chars) + num(b.gameChars);
    ms += num(b.timeMs) + num(b.gameMs);
    /* A day of practice is a day with a run, as the streak, the
       missions and the achievements have it (release 243): a day of
       games alone is not one, though its rounds still count toward the
       words and the hours. */
    if (num(b.sessions) > 0) days++;
  }
  return { words: chars / 5, hours: ms / 3600000, days };
}

/* A month: its goal, how far it came, and whether it was met. */
export function monthProgress(profile, key = monthKey()) {
  const goal = monthlyGoal(key);
  const done = totalsFor(profile, key)[goal.kind];
  return { key, goal, done, met: done >= goal.amount };
}

/* A year: each ladder's total, the tiers reached and the next tier. */
export function yearProgress(profile, key = yearKey()) {
  const t = totalsFor(profile, key);
  return {
    key,
    totals: t,
    ladders: YEARLY_LADDERS.map((l) => {
      const done = t[l.kind];
      const reached = l.tiers.filter((n) => done >= n).length;
      return { kind: l.kind, tiers: l.tiers, done, reached, next: l.tiers[reached] ?? null };
    }),
  };
}

/* The months of a year whose goal was met. */
export function monthsMet(profile, year = yearKey()) {
  const out = [];
  for (let m = 1; m <= 12; m++) {
    const key = `${year}-${pad(m)}`;
    if (monthProgress(profile, key).met) out.push(key);
  }
  return out;
}

/* Every year with any practice, newest first. */
export function yearsPracticed(profile) {
  const ys = new Set(Object.keys((profile && profile.daily) || {}).filter((k) => /^\d{4}-/.test(k)).map((k) => k.slice(0, 4)));
  return [...ys].sort().reverse();
}

/* The best tier any year reached on a ladder (for the achievements),
   and how many months met their goal in all. */
export function bestYearTotal(profile, kind) {
  return yearsPracticed(profile).reduce((m, y) => Math.max(m, totalsFor(profile, y)[kind]), 0);
}
export function allMonthsMet(profile) {
  return yearsPracticed(profile).reduce((n, y) => n + monthsMet(profile, y).length, 0);
}

/* ── Words for the page ─────────────────────────────────────────────── */
const fmt = (n) => Math.floor(n).toLocaleString("en-US");
export function amountText(kind, n) {
  if (kind === "words") return `${fmt(n)} ${Math.floor(n) === 1 ? "word" : "words"}`;
  if (kind === "hours") return `${fmt(n)} ${Math.floor(n) === 1 ? "hour" : "hours"}`;
  return `${fmt(n)} ${Math.floor(n) === 1 ? "day" : "days"}`;
}
/* "Type 50,000 words in runs or games", "Type on 20 days",
   "Type or play for 10 hours": a game's round counts toward the words
   and the hours, and the sentence says so (the owner, November 22,
   2026); a day counts with a run in it (release 243). */
export function goalText(goal) {
  if (goal.kind === "words") return `Type ${amountText("words", goal.amount)} in runs or games`;
  if (goal.kind === "hours") return `Type or play for ${amountText("hours", goal.amount)}`;
  return `Type on ${amountText("days", goal.amount)}`;
}
/* How far: "12,340 of 50,000 words". Hours show one decimal under ten. */
export function doneText(kind, done, amount) {
  const d = kind === "hours" && done < 10 ? (Math.floor(done * 10) / 10).toLocaleString("en-US") : fmt(done);
  const unit = kind === "words" ? "words" : kind === "hours" ? "hours" : "days";
  return `${d} of ${fmt(amount)} ${unit}`;
}

/* The same, short, to see: "12,340/50,000" (the card rules of
   9 December 2026); doneText is what a screen reader hears. */
export function doneShort(kind, done, amount) {
  const d = kind === "hours" && done < 10 ? (Math.floor(done * 10) / 10).toLocaleString("en-US") : fmt(done);
  return `${d}/${fmt(amount)}`;
}

/* When a month or a year ends: the first moment of the next, in the
   visitor's own time. */
export function monthEnd(d = new Date()) { return new Date(d.getFullYear(), d.getMonth() + 1, 1); }
export function yearEnd(d = new Date()) { return new Date(d.getFullYear() + 1, 0, 1); }
/* "18 days left, through November 30." counts today; on the last day,
   "Last day: ends in 4 h 12 min." */
export function endsText(end, now = new Date()) {
  const ms = end - now;
  if (ms <= 0) return "Ended.";
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
  const days = Math.round((last - today) / 86400000) + 1;
  if (days <= 1) {
    const mins = Math.ceil(ms / 60000), h = Math.floor(mins / 60), m = mins % 60;
    return `Last day: ends in ${h ? `${h} h ` : ""}${m} min.`;
  }
  const day = last.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  return `${days} days left, through ${day}.`;
}
