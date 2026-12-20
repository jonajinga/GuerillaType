/* Weekly leagues (release 55; plans/social.md, section 6, 55;
   plans/boards.md, "Release 55").

   Shared, unchanged, by the account service (workers/api/src/lb/leagues.ts
   places, ranks and moves people with these rules), the Weekly leagues
   page (pages/leagues-boot.js) and the gate (scripts/check-leagues.mjs).
   Pure: no DOM, no fetch, no Date unless passed in.

   The rules, as the tier 8 board answered them (every recommendation):
   - On for everyone with an account (the owner, 23 November 2026: every
     feature starts on), and off in one step; Join weekly leagues puts a
     person who left back in.
   - Five leagues: Bronze, Silver, Gold, Platinum and Diamond, the names
     the rating's tiers had until release 578, when the rating dropped
     its tiers. Everyone starts in Bronze.
   - Each Monday (the first hourly sweep of the UTC week) everyone who
     has not left and has a ranked run in the week before is placed: each
     league's typists sorted by the average speed of last week's runs
     and cut into boards of about 30 (SIZE).
   - A board would have fewer than 10 (55.5 A): it joins the board
     nearest to it in speed, so each board has rivals enough to race.
     With fewer than MIN_BOARD in all, everyone is on one board, however
     few (the owner, 22 November 2026: before, there was no board).
   - A week's score is your best ranked run of the week, as the server
     replayed it: the same runs Most improved keeps (engine/improved.js,
     isImprovedBoard), any test and language.
   - When the week ends the top 5 move up a league and the bottom 5 move
     down (55.1 A), about one in six each way: on a board with fewer
     listed, one in six, rounded up. Nobody moves up from Diamond or
     down from Bronze.
   - A week with no ranked run (55.4 A): you are not listed, and you keep
     your league. */

import { periodOf, shiftPeriod } from "./ranked.js";

/* The leagues, lowest first, by id and name. */
export const LEVELS = Object.freeze([
  ["bronze", "Bronze"], ["silver", "Silver"], ["gold", "Gold"], ["platinum", "Platinum"], ["diamond", "Diamond"],
].map(([id, name]) => Object.freeze({ id, name })));
export const TOP_LEVEL = LEVELS.length - 1;

/* About this many on a board. */
export const SIZE = 30;
/* A smaller board joins its nearest while another is left (55.5 A). */
export const MIN_BOARD = 10;
/* How many move up and down at most (55.1 A). */
export const UP = 5;
export const DOWN = 5;

/* The week a time falls in, "2026-W47", as every board's week. */
export const weekOf = (ms) => periodOf("week", ms);
export const lastWeekOf = (week) => shiftPeriod(week, -1);

/* A league by its number, 0 for Bronze; null for anything else. */
export function levelAt(n) {
  const i = Number(n);
  return Number.isInteger(i) && i >= 0 && i <= TOP_LEVEL ? LEVELS[i] : null;
}

/* How many of `listed` typists on a board move each way: the top 5 and
   the bottom 5, and one in six, rounded up, when fewer than 25 are
   listed. Alone on a board, nobody moves. */
export function moveCount(listed) {
  const n = Math.floor(Number(listed) || 0);
  if (n < 2) return 0;
  return Math.min(UP, Math.ceil(n / 6));
}

/* One board's standing: rows are { id, handle, level, best, at } with
   `best` the week's best speed (null or 0 with no run) and `at` when it
   was typed. Only the listed are kept (55.4 A), the fastest first; on a
   tie the earlier best, then the handle, so the order never depends on
   how the rows were read. Each gains `rank` and `move`: "up", "stay" or
   "down", by its place and its own league. */
export function rankBoard(rows) {
  const listed = (rows || []).filter((r) => Number(r.best) > 0);
  listed.sort((a, b) => b.best - a.best
    || String(a.at || "").localeCompare(String(b.at || ""))
    || (a.handle < b.handle ? -1 : a.handle > b.handle ? 1 : 0));
  const k = moveCount(listed.length);
  const n = listed.length;
  return listed.map((r, i) => {
    const level = Number(r.level) || 0;
    let move = "stay";
    if (i < k && level < TOP_LEVEL) move = "up";
    else if (i >= n - k && level > 0) move = "down";
    return { ...r, rank: i + 1, move };
  });
}

/* The league after a move. */
export function movedLevel(level, move) {
  const l = Number(level) || 0;
  if (move === "up") return Math.min(TOP_LEVEL, l + 1);
  if (move === "down") return Math.max(0, l - 1);
  return l;
}

const middle = (speeds) => {
  const s = [...speeds].sort((a, b) => a - b);
  if (!s.length) return 0;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/* The week's boards, from everyone placed: members are { id, level,
   speed }. Each league is sorted by speed and cut into boards of about
   SIZE, as even as they can be; then, while a board has fewer than
   MIN_BOARD and another board is left, the smallest joins the board
   nearest to it in middle speed, whichever league that is (55.5 A).
   With fewer than MIN_BOARD in all, that leaves one board of everyone.

   Returns [{ level, ids }], slowest league first and slowest board first
   in each; `level` is the league the board was cut from, and each
   member keeps their own. */
export function buildBoards(members) {
  const byLevel = new Map();
  for (const m of members || []) {
    if (!m || !m.id || !(Number(m.speed) > 0)) continue;
    const l = levelAt(m.level) ? Number(m.level) : 0;
    if (!byLevel.has(l)) byLevel.set(l, []);
    byLevel.get(l).push({ id: String(m.id), speed: Number(m.speed) });
  }
  let boards = [];
  for (const l of [...byLevel.keys()].sort((a, b) => a - b)) {
    const list = byLevel.get(l).sort((a, b) => a.speed - b.speed || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const g = Math.max(1, Math.round(list.length / SIZE));
    let from = 0;
    for (let i = 0; i < g; i++) {
      const take = Math.floor(list.length / g) + (i < list.length % g ? 1 : 0);
      boards.push({ level: l, members: list.slice(from, from + take) });
      from += take;
    }
  }
  while (boards.length > 1) {
    let small = -1;
    for (let i = 0; i < boards.length; i++) {
      if (boards[i].members.length >= MIN_BOARD) continue;
      if (small < 0 || boards[i].members.length < boards[small].members.length) small = i;
    }
    if (small < 0) break;
    const mid = middle(boards[small].members.map((m) => m.speed));
    let near = -1, gap = Infinity;
    for (let i = 0; i < boards.length; i++) {
      if (i === small) continue;
      const d = Math.abs(middle(boards[i].members.map((m) => m.speed)) - mid);
      if (d < gap) { gap = d; near = i; }
    }
    const into = boards[near];
    into.members = [...into.members, ...boards[small].members].sort((a, b) => a.speed - b.speed || (a.id < b.id ? -1 : 1));
    boards = boards.filter((_, i) => i !== small);
  }
  return boards.map((b) => ({ level: b.level, ids: b.members.map((m) => m.id) }));
}
