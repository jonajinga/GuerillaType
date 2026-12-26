/* Where a person stands, in words (release 275; the owner's design of
   December 1, 2026, "Boards, Redesigned"). Pure on purpose: no DOM, no
   fetch, no storage. The leaderboards page (pages/leaderboards-boot.js)
   and the Ranked runs page (pages/ranked-boot.js) draw from it, and
   scripts/check-leaderboards-hub.mjs imports it in Node.

   - placeLine: "12th of 1,204 this week · 60 seconds · English".
   - gapLine: "0.84 wpm from 11th, 3.10 wpm from the top ten.", each
     speed exact, in the reader's unit.
   - goalLabel: the one button that starts the run, named for the goal:
     "Try for 11th", "Get ranked", "Try again" at the top.
   - foldBoard: the rows of a board as the page shows them, the top ten,
     the places around yours, and the places between folded into one row.
   - yourBoards: up to four boards worked out from a person's own runs
     and pins.
   - needsYou: the one shared run that needs the person today. */

import { boardSpec, boardFor, boardLang, boardTest, windowOf, periodOf, testHasLanguages } from "../engine/ranked.js";
import { boardName, boardLanguage, ordinal, isBoard } from "./boards.js";
import { speedText } from "../util/speed-unit.js";

const whole = (n) => Number(n).toLocaleString("en-US");

/* The period inside a line: "this week", "today", "this year", "this
   season", "this month", "all time"; a closed period by its window
   ("last week" when it is the one before this one). */
export function periodWords(period, now = Date.now()) {
  const win = windowOf(period);
  if (!win || win === "all") return "all time";
  const word = win === "day" ? "today" : `this ${win}`;
  if (periodOf(win, now) === period) return word;
  return win === "day" ? "that day" : `that ${win}`;
}

/* "60 seconds · English", or "Weekly challenge": what the board is,
   short. A board with no word list names no language. */
export function fieldOf(board) {
  const spec = boardSpec(board);
  if (!spec) return "";
  const name = boardName(board, "short");
  return testHasLanguages(boardTest(board)) ? `${name} · ${boardLanguage(board)}` : name;
}

/* "12th of 1,204 this week · 60 seconds · English"; with `short`, the
   count is "12th/1,204", which is what is drawn (the words are for a
   screen reader). Not on the board:
   "Not on it yet this week · 60 seconds · English". */
export function placeLine({ rank, total, period, board, now = Date.now(), short = false }) {
  const when = periodWords(period, now);
  const field = fieldOf(board);
  if (!(rank > 0)) return when === "all time" ? `Not on it yet · ${field}` : `Not on it yet ${when} · ${field}`;
  const of = Number(total) >= rank ? (short ? `/${whole(total)}` : ` of ${whole(total)}`) : "";
  return `${ordinal(rank)}${of} ${when} · ${field}`;
}

/* The speeds that matter for a place: the one just above `rank` and the
   tenth, from the rows a board sent (the top 100, or near me). Null
   where the rows do not hold it. */
export function targetsFor(rank, rows) {
  const at = (r) => (rows || []).find((e) => e && e.rank === r) || null;
  return { above: rank > 1 ? at(rank - 1) : null, tenth: rank > 10 ? at(10) : null };
}

/* How far a speed is from another, in the reader's unit: "0.84 wpm".
   speedText rounds to two places, as every speed on the site is. */
const gap = (a, b, unit) => speedText(Math.max(0, Number(a) - Number(b)), unit);

/* "1.20 wpm from QuietOtter." The run just above, by its codename, on a
   ranked run's card (plans/competing.md, release 2): the gap in the
   words gapLine has for it. Empty when nobody is above. */
export function aboveLine(above, mine, unit = "wpm") {
  return above && above.handle && Number(above.wpm) > Number(mine) ? `${gap(above.wpm, mine, unit)} from ${above.handle}.` : "";
}

/* "0.84 wpm from 11th, 3.10 wpm from the top ten." In first place:
   "You are first." Not on the board: what the last place there is takes,
   when the rows hold it. Empty when nothing is known. */
export function gapLine({ me, rows, unit = "wpm", total }) {
  if (me && me.rank === 1) return "You are first.";
  if (me && me.rank > 1) {
    const { above, tenth } = targetsFor(me.rank, rows);
    const parts = [];
    if (above) parts.push(`${gap(above.wpm, me.wpm, unit)} from ${ordinal(above.rank)}`);
    if (tenth && tenth !== above) parts.push(`${gap(tenth.wpm, me.wpm, unit)} from the top ten`);
    return parts.length ? `${parts.join(", ")}.` : "";
  }
  const list = (rows || []).filter((e) => e && e.rank > 0);
  if (!list.length) return "Nobody is on it yet. A run the server accepts takes first place.";
  /* Not on it: a run the server accepts gets a place; the board keeps
     each person's fastest. */
  const n = Number(total) || list.length;
  return `${whole(n)} ${n === 1 ? "typist is" : "typists are"} on it. A run the server accepts gets you a place.`;
}

/* The same gaps as figures (plans/small-details.md, numbers 4 and 7):
   [{ to: "12th", by: "1.26", unit: "wpm" }, { to: "10th", ... }], the
   place above and, past it, the tenth; none in first place, off the
   board, or while the rows do not hold them. */
export function gapFigures({ me, rows, unit = "wpm" }) {
  if (!me || !(me.rank > 1)) return [];
  const { above, tenth } = targetsFor(me.rank, rows);
  return [above, tenth && tenth !== above ? tenth : null].filter(Boolean).map((e) => {
    const [by, u] = gap(e.wpm, me.wpm, unit).split(/\s+/);
    return { to: ordinal(e.rank), by, unit: u || unit };
  });
}

/* The one button's words: "Try for 11th", "Get ranked", "Try again"
   when first. */
export function goalLabel(me) {
  if (!me || !(me.rank > 0)) return "Get ranked";
  if (me.rank === 1) return "Try again";
  return `Try for ${ordinal(me.rank - 1)}`;
}

/* A board's rows as the page shows them (the owner's design): the top
   ten; then, when yours is further down, one row for the places between
   and the places around yours; then one row for the places below, when
   the rows go on. A fold is { fold: true, from, to, n, rows }: `rows` are
   the places it holds that the page has (it opens to show them), empty
   when the service sent none of them.
   `rows` are the top 100 the board sent; `near` the five places above
   yours and the five below, when it sent them. */
export function foldBoard({ rows = [], near = null, mine = 0, top = 10, open = new Set() } = {}) {
  const byRank = new Map();
  for (const e of rows) if (e && e.rank > 0) byRank.set(e.rank, e);
  for (const e of near || []) if (e && e.rank > 0 && !byRank.has(e.rank)) byRank.set(e.rank, e);
  const ranks = [...byRank.keys()].sort((a, b) => a - b);
  if (!ranks.length) return [];
  /* What is shown whatever is folded: the top ten and the places
     around yours (five on each side). */
  const keep = (r) => r <= top || (mine > 0 && Math.abs(r - mine) <= 5);
  const out = [];
  let k = 0;
  while (k < ranks.length) {
    const r = ranks[k];
    if (keep(r)) { out.push(byRank.get(r)); k++; continue; }
    /* A run of places not kept: from r up to the next kept place. */
    let j = k;
    while (j < ranks.length && !keep(ranks[j])) j++;
    const held = ranks.slice(k, j).map((x) => byRank.get(x));
    /* The fold ends at the last place it holds: the places past the
       top 100 that the service did not send get their own fold below. */
    const to = ranks[j - 1];
    const id = `${r}-${to}`;
    if (open.has(id)) out.push(...held);
    else out.push({ fold: true, id, from: r, to, n: to - r + 1, rows: held });
    k = j;
  }
  /* Places between the end of the top 100 and the places around yours
     (you are far below it), which the service did not send: one fold
     that cannot open. A gap inside the top 100 is someone you blocked,
     left out as the board leaves them out. */
  const topMax = rows.reduce((m, e) => (e && e.rank > m ? e.rank : m), 0);
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1], b = out[i];
    const ar = a.fold ? a.to : a.rank, br = b.fold ? b.from : b.rank;
    if (br - ar > 1 && ar <= topMax && br > topMax) { out.splice(i, 0, { fold: true, id: `${ar + 1}-${br - 1}`, from: ar + 1, to: br - 1, n: br - ar - 1, rows: [] }); i++; }
  }
  return out;
}
/* "12 places between", "1 place between". */
export const foldText = (f) => `${whole(f.n)} ${f.n === 1 ? "place" : "places"} between`;

/* Up to four boards for "Your boards", from a person's own runs and
   pins (the owner's design): the setup they type most in their language,
   the Daily, their pins, and a second language they type. `runs` are the
   profile's sessions (a ranked run keeps its board as `rb`), `pins` the
   profile's pins ({ url }), `lang` the language the page opens in. */
export function yourBoards({ runs = [], pins = [], lang = "en" } = {}) {
  const count = new Map();
  for (const s of runs) {
    const b = s && typeof s.rb === "string" ? s.rb : null;
    if (!b || !isBoard(b)) continue;
    count.set(b, (count.get(b) || 0) + 1);
  }
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const shared = (b) => { const s = boardSpec(b); return !!(s && (s.daily || s.weekly || s.yearly)); };
  const out = [];
  const add = (b, why) => { if (b && isBoard(b) && !out.some((x) => x.board === b) && out.length < 4) out.push({ board: b, why }); };
  /* The setup typed most in the language: 60 seconds before any run. */
  const most = ranked.find(([b]) => !shared(b) && boardLang(b) === lang);
  add(most ? most[0] : boardFor("time-60", lang), "most");
  add(boardFor("daily", lang), "daily");
  for (const p of pins) {
    let b = null;
    try { const u = new URL(String(p && p.url || ""), "https://x.invalid"); if (u.pathname === "/leaderboards/") b = u.searchParams.get("board"); } catch {}
    add(b, "pin");
  }
  const other = ranked.find(([b]) => !shared(b) && testHasLanguages(boardTest(b)) && boardLang(b) !== lang);
  if (other) add(other[0], "language");
  return out;
}

/* The shared run that needs the person today (the owner's design): the
   Daily while it is not run today, then the Weekly challenge this week,
   then the text of the year this year. `done` says which are done. */
export function needsYou(done = {}) {
  for (const id of ["daily", "weekly", "year"]) if (!done[id]) return id;
  return null;
}
