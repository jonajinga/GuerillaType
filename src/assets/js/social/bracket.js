/* Brackets (release 68; plans/social.md, section 6, 68, and
   plans/boards.md, "Release 68, brackets and relays"): inside a group,
   an elimination bracket of duels, which the group's maker starts.

   The rules, shared unchanged by the account service
   (workers/api/src/social/bracket.ts), which settles every match by
   them, and the site (pages/bracket-page.js, pages/duel-run.js and
   pages/inbox-page.js), which says them. Pure: no DOM.

   Seeding is random (68.1 A). Each round lasts ROUND_DAYS (68.2 A). A
   match is decided when both have typed it, when one of the two is not
   there (a bye, or someone who left), or once the round's time is up:
   the one who typed goes through, and if neither did, one is picked at
   random, so the bracket always ends. Nothing else moves it on. The
   handicap of release 58 is off unless the maker turns it on (68.4 A). */

import { winnerOf } from "./handicap.js";

export const ROUND_DAYS = 3;
export const MIN_PLAYERS = 2;

/* How many rounds n players need: 2 -> 1, 3 or 4 -> 2, 5 to 8 -> 3. */
export const roundsFor = (n) => (n < MIN_PLAYERS ? 0 : Math.ceil(Math.log2(n)));

/* A copy of `list` in random order (68.1 A), by `rand`, which returns a
   number from 0 up to 1. */
export function shuffled(list, rand = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* The first round's pairs, for players in seeded order: slot i holds
   the i-th against the one half the list further on. An odd number
   leaves the last slot one player alone, the round's one bye: nobody
   waits while someone else could be typed against. */
export function firstRound(seeded) {
  const half = Math.ceil(seeded.length / 2);
  return Array.from({ length: half }, (_, i) => [seeded[i] ?? null, seeded[half + i] ?? null]);
}

/* The next round's pairs, from this round's winners in slot order (null
   where nobody went through), and which of them had a bye (`rested`).
   Those who went through meet in order; an odd one out has the round's
   one bye, which goes to someone who did not have the last one. Halving
   like this still ends in roundsFor(n) rounds. */
export function nextRound(winners, rested = []) {
  const live = winners.map((id, i) => ({ id, rested: !!rested[i] })).filter((w) => w.id != null);
  let alone = null;
  if (live.length % 2) {
    let k = live.length - 1;
    if (live[k].rested) k = Math.max(0, live.findIndex((w) => !w.rested));
    [alone] = live.splice(k, 1);
  }
  const pairs = Array.from({ length: live.length / 2 }, (_, i) => [live[2 * i].id, live[2 * i + 1].id]);
  if (alone) pairs.push([alone.id, null]);
  /* A round with nobody still has its slot, so the bracket can end. */
  return pairs.length ? pairs : [[null, null]];
}

/* Who goes through a match both have typed: "a" or "b".

   a and b are { wpm, acc, share }. Plain: the faster, then the more
   accurate. With the handicap: the larger share over one's own average
   (social/handicap.js), with shares within half a point a draw, then
   the more accurate. Still level, `rand` picks. */
export function decideTyped(a, b, handicap, rand = Math.random) {
  if (handicap) {
    const w = winnerOf(a.share, b.share);
    if (w !== "draw") return w === "mine" ? "a" : "b";
  } else if (Number(a.wpm) !== Number(b.wpm)) {
    return Number(a.wpm) > Number(b.wpm) ? "a" : "b";
  }
  if (Number(a.acc) !== Number(b.acc)) return Number(a.acc) > Number(b.acc) ? "a" : "b";
  return rand() < 0.5 ? "a" : "b";
}

/* A match as the rules settle it now, or null while it waits.

   m: { a, b, handicap, timeUp }, where a side is null for a bye, else
   { there, typed, wpm, acc, share }: `there` is false once they have
   left the bracket or the group. -> { winner: "a" | "b" | "none", how }

   The plan's gate: before the round's time is up, a match between two
   who are both there is decided only once both have typed it. */
export function settleMatch(m, rand = Math.random) {
  const inA = !!(m.a && m.a.there), inB = !!(m.b && m.b.there);
  const why = (side) => (side ? "left" : "bye");
  if (!inA && !inB) return { winner: "none", how: m.a || m.b ? "left" : "bye" };
  if (!inA) return { winner: "b", how: why(m.a) };
  if (!inB) return { winner: "a", how: why(m.b) };
  if (m.a.typed && m.b.typed) return { winner: decideTyped(m.a, m.b, m.handicap, rand), how: "played" };
  if (!m.timeUp) return null;
  if (m.a.typed) return { winner: "a", how: "time" };
  if (m.b.typed) return { winner: "b", how: "time" };
  return { winner: rand() < 0.5 ? "a" : "b", how: "random" };
}

/* ---- the words ---- */

/* "Final", or "Round 2". */
export const roundName = (round, rounds) => (round >= rounds ? "Final" : `Round ${round}`);

const time = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const day = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

/* "Round 1 of 3. Ends Thursday, November 19, at 3:40 PM." With `short`,
   "Round 1/3. Ends ...", which is what is drawn (owner, December 9,
   2026); the words are for a screen reader. */
export function roundLine(round, rounds, endsAt, short = false) {
  const d = new Date(endsAt);
  const when = Number.isNaN(d.getTime()) ? "" : ` Ends ${day(d)}, at ${time(d)}.`;
  const of = short ? "/" : " of ";
  return `${round >= rounds ? `The final, round ${round}${of}${rounds}.` : `Round ${round}${of}${rounds}.`}${when}`;
}

/* "Ends Saturday, 10:59 PM", under the title: the drawing shows the round. */
export function endsText(endsAt) {
  const d = new Date(endsAt);
  return Number.isNaN(d.getTime()) ? "" : `Ends ${d.toLocaleDateString("en-US", { weekday: "long" })}, ${time(d)}`;
}

/* A player as the viewer may name them: "You", their handle, "Another
   member" for someone either of you has blocked, or "A member who left"
   once they are out of the group. p: { handle, me, hidden } or null. */
export function nameOf(p) {
  if (!p) return null;
  if (p.me) return "You";
  if (p.hidden) return "Another member";
  return p.handle || "A member who left";
}

/* A match's row: [label, value].

   m: { a, b, winner, how, typed: { a, b } } with players as nameOf
   takes them. "You against SteadyHeron208", "SteadyHeron208 won", "Your
   turn", "Waiting"; a bye is the one player and "A bye". */
export function matchRow(m) {
  const a = nameOf(m.a), b = nameOf(m.b);
  const mineB = !!(m.b && m.b.me);
  if (!a || !b) {
    const one = a || b;
    return [one || "Nobody", "A bye"];
  }
  const label = mineB ? `You against ${a}` : `${a} against ${b}`;
  if (m.winner === "none") return [label, "Nobody goes through"];
  if (m.winner === "a" || m.winner === "b") {
    const who = m.winner === "a" ? a : b;
    if (m.how === "played") return [label, who === "You" ? "You won" : `${who} won`];
    return [label, who === "You" ? "You go through" : `${who} goes through`];
  }
  const me = m.a && m.a.me ? "a" : mineB ? "b" : null;
  if (me && !(m.typed && m.typed[me])) return [label, "Your turn"];
  return [label, "Waiting"];
}

/* The line under a finished bracket. */
export function endedLine(winner) {
  const who = nameOf(winner);
  if (!who) return "The bracket has ended, and nobody won it.";
  return who === "You" ? "The bracket has ended. You won it." : `The bracket has ended. ${who} won it.`;
}

/* ---- the drawing ---- */

const same = (p, q) => !!p && !!q && (p.me ? !!q.me : !q.me && p.handle != null && p.handle === q.handle);

/* Where everything stands, from the service's answer: pure.

   -> { rows, cols, names: [{ y, p, out }], nodes: [{ x, y, p, end }],
        lines: [{ d, kind }] }. y counts rows from 0. x counts columns
   from 0, the first after the names; `cols` is how many there are, the
   last the trophy's. A line's kind is "mine", "won", "lost" or "open". */
export function treeOf(b) {
  const list = b.list || [], cols = Math.max(1, b.rounds), names = [], nodes = [], lines = [];
  /* The people of a round, each { p, y, x }, two to a match. */
  let y = 0;
  let round = ((list[0] && list[0].matches) || []).map((m) => {
    const side = (p) => { if (!p) return null; const at = { p, x: null, y: y++ }; names.push(at); return at; };
    return { m, a: side(m.a), b: side(m.b) };
  });
  const rows = Math.max(1, y);
  for (let r = 0; r < cols; r++) {
    const last = r === cols - 1, nextList = (list[r + 1] && list[r + 1].matches) || null;
    const outs = round.map(({ m, a, b: c }, i) => {
      const ends = [a, c].filter(Boolean), mid = ends.length ? ends.reduce((n, e) => n + e.y, 0) / ends.length : ((i + 0.5) * rows) / round.length;
      const won = m && m.winner === "a" ? a : m && m.winner === "b" ? c : null;
      for (const e of ends) {
        const kind = e.p && e.p.me && (!won || won === e) ? "mine" : !e.p ? "open" : won && won !== e ? "lost" : "won";
        if (won && won !== e) e.out = true;
        lines.push({ kind, x: e.x, y: e.y, to: r, mid });
      }
      lines.push({ kind: won ? (won.p && won.p.me ? "mine" : "won") : "open", stem: true, to: r, mid });
      return { p: won ? won.p : null, x: r, y: mid };
    });
    if (last) { nodes.push({ ...(outs[0] || { p: null, x: r, y: (rows - 1) / 2 }), end: true }); break; }
    nodes.push(...outs);
    /* The next round's matches, by who is in them; until it opens, by order. */
    const left = [...outs];
    const take = (p) => { const i = left.findIndex((o) => same(o.p, p)); return i < 0 ? null : left.splice(i, 1)[0]; };
    if (nextList) {
      const found = nextList.map((m) => ({ m, a: take(m.a), b: take(m.b) }));
      round = found.map(({ m, a, b: c }) => ({ m, a: a || (m.a ? left.shift() || null : null), b: c || (m.b ? left.shift() || null : null) }));
    } else {
      round = [];
      while (left.length) round.push({ m: null, a: left.shift(), b: left.shift() || null });
    }
  }
  return { rows, cols, names, nodes, lines };
}

export default { ROUND_DAYS, MIN_PLAYERS, roundsFor, shuffled, firstRound, nextRound, decideTyped, settleMatch, roundName, roundLine, endsText, nameOf, treeOf, matchRow, endedLine };
