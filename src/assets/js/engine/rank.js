/* Ranks: seventeen guerrilla ranks over the skill level (plans/
   guerrilla-theme.md, items 1 and 2; TODO.md, "Ranks with insignia").

   A rank is a name for a band of levels. The level is skill.js's:
   1 + floor(effective wpm / 5), kept until the speed falls under its
   floor by more than 2 wpm or 3% of the speed (skill.js, levelFor).

   A rank is earned and kept (the owner, 5 December 2026, plans/ranks-
   and-honors.md, phase 2; this replaces the decision of 22 November 2026
   that a rank follows the level up and down). It is earned by holding
   its speed across ten qualifying runs at its first level or above, and
   it is never lost. A qualifying run is one that feeds the skill model
   (skill.js, skipReason: not failed, flagged, assisted or modified, and
   long enough), and its level is the level the reading shows after it.
   The level itself still moves with the speed; it is the person's PACE,
   shown as a quiet second line beside the kept rank.

     Recruit          levels  1 to  4   under 20 wpm
     Lookout                  5 to  6   from 20 wpm
     Scout                    7 to  8   from 30 wpm
     Courier                  9 to 10   from 40 wpm
     Fighter                 11 to 12   from 50 wpm
     Marksman                13 to 14   from 60 wpm
     Squad Leader            15 to 16   from 70 wpm
     Platoon Leader          17 to 18   from 80 wpm
     Column Leader           19 to 21   from 90 wpm
     Field Commander         22 to 25   from 105 wpm
     Commander               26 to 31   from 125 wpm
     Legend                  32 to 34   from 155 wpm
     Legend I                35 to 37   from 170 wpm
     Legend II               38 to 40   from 185 wpm
     Legend III              41 to 44   from 200 wpm
     Legend IV               45 to 50   from 220 wpm
     Legend V                51 and up  from 250 wpm

   The five grades above Legend (the owner, 7 December 2026, plans/
   ranks-and-honors.md) are ranks 13 to 17, earned by the same rule as
   every rank. Only two accounts had ranked runs that day, the fastest at
   105.66 wpm, too few to set them from data, so they follow the plan's
   top of about 250 wpm in widening steps, to be reviewed once 30 people
   reach 155 wpm.

   Inside a rank, each level is a grade, shown as a pip under the
   insignia from 48 px up (gradeOf below).

   The kept rank is { n, held }: `n` the highest rank earned (0 before a
   first reading) and `held[rank number]` how many qualifying runs have
   been at that rank's first level or above, for each rank above `n`
   that has any (at most nine: the tenth earns it). Two copies fold by
   the larger of each number, so the fold is idempotent, commutative
   and associative, and a copy can only ever go up.

   Pure: no imports, no DOM, no storage, so the account service
   (workers/api/src/social/ranks.ts), the pages and scripts/
   check-ranks.mjs share it. The drawings are lib/og/rank-art.js, by the
   rank's number. */

/* A level is a band of this many wpm (skill-summary.js, LEVEL_STEP). */
const STEP = 5;

export const RANKS = Object.freeze([
  { n: 1, id: "recruit", name: "Recruit", from: 1, to: 4 },
  { n: 2, id: "lookout", name: "Lookout", from: 5, to: 6 },
  { n: 3, id: "scout", name: "Scout", from: 7, to: 8 },
  { n: 4, id: "courier", name: "Courier", from: 9, to: 10 },
  { n: 5, id: "fighter", name: "Fighter", from: 11, to: 12 },
  { n: 6, id: "marksman", name: "Marksman", from: 13, to: 14 },
  { n: 7, id: "squad-leader", name: "Squad Leader", from: 15, to: 16 },
  { n: 8, id: "platoon-leader", name: "Platoon Leader", from: 17, to: 18 },
  { n: 9, id: "column-leader", name: "Column Leader", from: 19, to: 21 },
  { n: 10, id: "field-commander", name: "Field Commander", from: 22, to: 25 },
  { n: 11, id: "commander", name: "Commander", from: 26, to: 31 },
  { n: 12, id: "legend", name: "Legend", from: 32, to: 34 },
  { n: 13, id: "legend-1", name: "Legend I", from: 35, to: 37 },
  { n: 14, id: "legend-2", name: "Legend II", from: 38, to: 40 },
  { n: 15, id: "legend-3", name: "Legend III", from: 41, to: 44 },
  { n: 16, id: "legend-4", name: "Legend IV", from: 45, to: 50 },
  { n: 17, id: "legend-5", name: "Legend V", from: 51, to: Infinity },
].map((r) => Object.freeze(r)));

export const RANK_COUNT = RANKS.length;

/* The rank of a level, or null for no level (0, a missing reading, or
   anything that is not a whole number of 1 or more). */
export function rankOfLevel(level) {
  const l = Number(level);
  if (!Number.isFinite(l) || l < 1) return null;
  const whole = Math.floor(l);
  for (let i = RANKS.length - 1; i >= 0; i--) if (whole >= RANKS[i].from) return RANKS[i];
  return null;
}

/* The rank with this number (1 to 17), or null. The account service
   sends a rank's number, never the level under it. */
export function rankByNo(n) {
  const k = Number(n);
  return Number.isInteger(k) && k >= 1 && k <= RANKS.length ? RANKS[k - 1] : null;
}

export const rankById = (id) => RANKS.find((r) => r.id === id) || null;

/* The rank after this one, or null for the highest, Legend V. */
export const nextRank = (rank) => (rank && rank.n < RANKS.length ? RANKS[rank.n] : null);

/* The effective speed at which a rank begins: its first level's floor. */
export const rankFloorWpm = (rank) => (rank ? (rank.from - 1) * STEP : 0);

/* "Courier at 40 wpm": the next rank and where it begins, or "" for
   the highest rank. `speed` writes a speed in the person's own unit (util/
   speed-unit.js speedText); wpm by default. */
export function nextRankText(level, speed = (w) => `${w} wpm`) {
  const next = nextRank(rankOfLevel(level));
  return next ? `${next.name} at ${speed(rankFloorWpm(next))}` : "";
}

/* "Scout BrassKestrel482": a rank and a codename read together. With no
   rank, the codename alone. */
export const withRank = (rank, codename) => (rank ? `${rank.name} ${codename}` : String(codename || ""));

/* ------------------------------------------------------------------ */
/* The kept rank. */

/* How many qualifying runs at a rank's first level or above earn it. */
export const KEPT_RUNS = 10;

const whole = (v) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? n : 0; };

/* A kept rank in its one shape: { n, held }, `n` from 0 to the top rank
   and `held` only for ranks above `n`, each from 1 to KEPT_RUNS - 1. */
export function cleanKept(k) {
  const src = k && typeof k === "object" ? k : {};
  const n = Math.max(0, Math.min(RANKS.length, whole(src.n)));
  const held = {};
  const h = src.held && typeof src.held === "object" && !Array.isArray(src.held) ? src.held : {};
  for (const key of Object.keys(h)) {
    const r = Number(key);
    const c = Math.min(KEPT_RUNS, whole(h[key]));
    if (!Number.isInteger(r) || r <= n || r > RANKS.length || c < 1) continue;
    held[r] = c;
  }
  /* A rank with all its runs is earned, whoever's copy said so. */
  let top = n;
  for (const key of Object.keys(held)) if (held[key] >= KEPT_RUNS && Number(key) > top) top = Number(key);
  if (top !== n) return cleanKept({ n: top, held });
  for (const key of Object.keys(held)) if (held[key] >= KEPT_RUNS) delete held[key];
  return { n, held };
}

/* A kept rank holds anything worth keeping. */
export const keptHasData = (k) => !!k && (k.n >= 1 || Object.keys(k.held || {}).length > 0);

/* One qualifying run, at `level` once it was read: each rank above the
   kept one whose first level the run is at or above gains a run, and a
   rank with ten has been earned. The first reading earns Recruit, the
   rank everyone starts in. A run with no level changes nothing. */
export function keptStep(kept, level) {
  const k = cleanKept(kept);
  const l = Number(level);
  if (!Number.isFinite(l) || l < 1) return k;
  const held = { ...k.held };
  let n = Math.max(1, k.n);
  for (const r of RANKS) if (r.n > n && r.from <= l) held[r.n] = (held[r.n] || 0) + 1;
  return cleanKept({ n, held });
}

/* Two copies folded into one: the higher rank, and for each rank above
   it the larger count. */
export function mergeKept(a, b) {
  const A = cleanKept(a), B = cleanKept(b);
  const held = {};
  for (const key of new Set([...Object.keys(A.held), ...Object.keys(B.held)])) held[key] = Math.max(A.held[key] || 0, B.held[key] || 0);
  return cleanKept({ n: Math.max(A.n, B.n), held });
}

/* The kept rank worked out once from what a device already stores
   (the one-time backfill, so nobody loses a rank in the change):
   `readings` is a list of [level, runs], the level a day's last reading
   shows and how many qualifying runs that day had; `current` is the
   level shown now. Each rank gets the runs at its first level or above;
   ten earn it. The rank of the current level is always kept as well, so
   no one is lower than the rank they showed before. */
export function keptFromReadings(readings, current = 0) {
  const held = {};
  let n = 0;
  for (const [level, runs] of Array.isArray(readings) ? readings : []) {
    const l = Number(level), c = Math.max(0, whole(runs));
    if (!Number.isFinite(l) || l < 1 || !c) continue;
    for (const r of RANKS) if (r.from <= l) held[r.n] = (held[r.n] || 0) + c;
  }
  for (const r of RANKS) if ((held[r.n] || 0) >= KEPT_RUNS) n = r.n;
  const now = rankOfLevel(current);
  if (now) n = Math.max(n, now.n);
  else if (Object.keys(held).length) n = Math.max(1, n);
  return cleanKept({ n, held });
}

/* What to show for a person: the kept rank, and their pace's rank when
   it is another one ("Field Commander, typing at Squad Leader pace this
   week"). `level` is the level shown now, or 0 for none. With no kept
   rank yet (a reading that has not been counted), the level's own rank
   stands, as it did before ranks were kept. */
export function shownRank(kept, level) {
  const k = cleanKept(kept);
  const pace = rankOfLevel(level);
  const rank = k.n >= 1 ? RANKS[k.n - 1] : pace;
  return { rank, pace: pace && rank && pace.n !== rank.n ? pace : null, kept: k };
}

/* The quiet second line, or "". */
export const paceLine = (shown) => (shown && shown.pace ? `Typing at ${shown.pace.name} pace this week` : "");

/* How far the next rank is: { rank, runs, of } or null at the top. */
export function keptProgress(shown) {
  const next = shown && shown.rank ? nextRank(shown.rank) : null;
  return next ? { rank: next, runs: (shown.kept.held && shown.kept.held[next.n]) || 0, of: KEPT_RUNS } : null;
}

/* The grade inside a rank: { pips, filled } for the pips under the
   insignia. `pips` is how many levels the rank spans (none for the open
   top rank, whose grades are the ranks above Legend); `filled` is the
   person's level within the rank, counted from the first. The level is
   the current one, the pace: a pace above the rank's band fills every
   pip, and a pace below the kept rank (a slow week) shows the first pip
   only, since the rank itself is never lost. */
export function gradeOf(keptRankNo, level) {
  const r = rankByNo(keptRankNo);
  if (!r || r.to === Infinity) return { pips: 0, filled: 0 };
  const pips = r.to - r.from + 1, l = Math.floor(Number(level));
  const at = Number.isFinite(l) ? l - r.from + 1 : 1;
  return { pips, filled: Math.max(1, Math.min(pips, at)) };
}
