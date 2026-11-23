/* Ranks: twelve guerrilla ranks over the skill level (plans/
   guerrilla-theme.md, items 1 and 2; TODO.md, "Ranks with insignia").

   A rank is a name for a band of levels. The level is skill.js's:
   1 + floor(effective wpm / 5), kept until the speed falls under its
   floor by more than 2 wpm or 3% of the speed (skill.js, levelFor). The
   rank follows the current level up and down (the owner, 22 November
   2026: "follow the current level up and down"), so it has no memory of
   its own: the level's grace is the rank's grace.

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
     Legend                  32 and up  from 155 wpm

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
  { n: 12, id: "legend", name: "Legend", from: 32, to: Infinity },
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

/* The rank with this number (1 to 12), or null. The account service
   sends a rank's number, never the level under it. */
export function rankByNo(n) {
  const k = Number(n);
  return Number.isInteger(k) && k >= 1 && k <= RANKS.length ? RANKS[k - 1] : null;
}

export const rankById = (id) => RANKS.find((r) => r.id === id) || null;

/* The rank after this one, or null for Legend. */
export const nextRank = (rank) => (rank && rank.n < RANKS.length ? RANKS[rank.n] : null);

/* The effective speed at which a rank begins: its first level's floor. */
export const rankFloorWpm = (rank) => (rank ? (rank.from - 1) * STEP : 0);

/* "Courier at 40 wpm": the next rank and where it begins, or "" for
   Legend. `speed` writes a speed in the person's own unit (util/
   speed-unit.js speedText); wpm by default. */
export function nextRankText(level, speed = (w) => `${w} wpm`) {
  const next = nextRank(rankOfLevel(level));
  return next ? `${next.name} at ${speed(rankFloorWpm(next))}` : "";
}

/* "Scout BrassKestrel482": a rank and a codename read together. With no
   rank, the codename alone. */
export const withRank = (rank, codename) => (rank ? `${rank.name} ${codename}` : String(codename || ""));
