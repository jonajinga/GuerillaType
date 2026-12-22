/* Best of three between friends (plans/sharing-friends-duels.md,
   release 97, the owner's answer Q12: "Rematch and best of three
   between friends"; migration 0058).

   A best of three is made from the new-duel sheet, as a duel is, with
   Best of three on. Each round is an ordinary duel (duels.ts): a fresh
   text, 24 hours, each of the two types it once and the Worker replays
   each run. When a round is done and the series is not, the Worker
   opens the next round on a fresh text at once and tells both. Who won
   is worked out from the rounds each time it is asked
   (src/assets/js/social/best-of.js seriesState), so nothing but the
   rounds is kept.

   Only the two see a series, and each sees the other's speed in a round
   only once both have typed it, as in any duel. Block deletes it with
   the duels; it goes 30 days after it began (src/sweep.ts), and with
   either account. */
import type { Env } from "../env.js";
import { nowIso } from "../crypto.js";
import { BEST_OF, roundWinner, seriesState } from "../../../../src/assets/js/social/best-of.js";

const CREATE = [
  `CREATE TABLE IF NOT EXISTS duel_series (
    id TEXT PRIMARY KEY,
    a_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    b_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_duel_series_created ON duel_series(created_at)`,
  `CREATE TABLE IF NOT EXISTS duel_rounds (
    duel_id TEXT PRIMARY KEY REFERENCES duels(id) ON DELETE CASCADE,
    series_id TEXT NOT NULL REFERENCES duel_series(id) ON DELETE CASCADE,
    round INTEGER NOT NULL,
    UNIQUE (series_id, round))`,
];
let made = false;
export async function ensureSeries(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

type RoundRow = {
  duel_id: string; round: number; series_id: string; a_id: string; b_id: string;
  a_wpm: number | null; a_acc: number | null; a_at: string | null;
  b_wpm: number | null; b_acc: number | null; b_at: string | null; ends_at: string;
};

/* The series a duel is a round of, or null for a lone duel. */
export async function seriesOf(env: Env, duelId: string): Promise<{ id: string; a_id: string; b_id: string; round: number } | null> {
  await ensureSeries(env);
  return env.DB.prepare(
    `SELECT s.id, s.a_id, s.b_id, r.round FROM duel_rounds r JOIN duel_series s ON s.id = r.series_id WHERE r.duel_id = ?`,
  ).bind(duelId).first<{ id: string; a_id: string; b_id: string; round: number }>();
}

/* A new series, with `duelId` as its first round. `a` is the one who
   asked, as in the duel. */
export async function startSeries(env: Env, id: string, a: string, b: string, duelId: string): Promise<void> {
  await ensureSeries(env);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO duel_series (id, a_id, b_id, created_at) VALUES (?, ?, ?, ?)`).bind(id, a, b, nowIso()),
    env.DB.prepare(`INSERT INTO duel_rounds (duel_id, series_id, round) VALUES (?, ?, 1)`).bind(duelId, id),
  ]);
}

export async function addRound(env: Env, seriesId: string, duelId: string, round: number): Promise<void> {
  await env.DB.prepare(`INSERT INTO duel_rounds (duel_id, series_id, round) VALUES (?, ?, ?)`).bind(duelId, seriesId, round).run();
}

async function roundsOf(env: Env, seriesId: string): Promise<RoundRow[]> {
  const r = await env.DB.prepare(
    `SELECT r.duel_id, r.round, r.series_id, d.a_id, d.b_id, d.a_wpm, d.a_acc, d.a_at, d.b_wpm, d.b_acc, d.b_at, d.ends_at
       FROM duel_rounds r JOIN duels d ON d.id = r.duel_id WHERE r.series_id = ? ORDER BY r.round`,
  ).bind(seriesId).all<RoundRow>();
  return r.results ?? [];
}

/* The series as `me` sees it: each round with your speed once you typed
   it, the other's once both have, and who took it; the score; and, once
   it is over, who won. "you", "them", "tie" and "draw" are from your
   side. Its speeds are put in the series' a and b, whichever side of a
   round's duel each sat on. */
export async function seriesView(env: Env, seriesId: string, me: string) {
  const s = await env.DB.prepare(`SELECT id, a_id, b_id FROM duel_series WHERE id = ?`).bind(seriesId).first<{ id: string; a_id: string; b_id: string }>();
  if (!s) return null;
  const rows = await roundsOf(env, seriesId);
  const now = nowIso();
  const sideOf = (r: RoundRow, who: string) => (r.a_id === who
    ? { wpm: r.a_wpm, acc: r.a_acc, at: r.a_at } : { wpm: r.b_wpm, acc: r.b_acc, at: r.b_at });
  const plain = rows.map((r) => {
    const sa = sideOf(r, s.a_id), sb = sideOf(r, s.b_id);
    return { a: sa.at ? sa.wpm : null, b: sb.at ? sb.wpm : null, ended: r.ends_at <= now };
  });
  const st = seriesState(plain);
  const meA = me === s.a_id;
  const side = (w: string | null) => (w === null ? null : w === "tie" || w === "draw" ? w : (w === "a") === meA ? "you" : "them");
  const other = meA ? s.b_id : s.a_id;
  const rounds = rows.map((r, i) => {
    const mine = sideOf(r, me), theirs = sideOf(r, other);
    const both = !!(mine.at && theirs.at);
    return {
      round: r.round, duel: r.duel_id,
      mine: mine.at ? { wpm: mine.wpm, acc: mine.acc } : null,
      theirs: both ? { wpm: theirs.wpm, acc: theirs.acc } : null,
      winner: side(roundWinner(plain[i]!.a, plain[i]!.b)),
      open: r.ends_at > now && !(mine.at && theirs.at),
    };
  });
  return {
    id: s.id, best: BEST_OF,
    rounds,
    score: { mine: meA ? st.a : st.b, theirs: meA ? st.b : st.a },
    done: st.done,
    winner: side(st.winner),
    next: st.next,
  };
}

/* The state that decides what comes after a round: due another round,
   and which number it would be. */
export async function afterRound(env: Env, seriesId: string): Promise<{ next: boolean; round: number; done: boolean }> {
  const s = await env.DB.prepare(`SELECT a_id, b_id FROM duel_series WHERE id = ?`).bind(seriesId).first<{ a_id: string; b_id: string }>();
  if (!s) return { next: false, round: 0, done: true };
  const rows = await roundsOf(env, seriesId);
  const now = nowIso();
  const pick = (r: RoundRow, who: string) => (r.a_id === who ? (r.a_at ? r.a_wpm : null) : (r.b_at ? r.b_wpm : null));
  const st = seriesState(rows.map((r) => ({ a: pick(r, s.a_id), b: pick(r, s.b_id), ended: r.ends_at <= now })));
  return { next: st.next, round: rows.length + 1, done: st.done };
}

/* The sweep: a series 30 days after it began, as a duel. */
export async function sweepSeries(env: Env, cutoff: string, limit: number): Promise<number> {
  await ensureSeries(env);
  const r = await env.DB.prepare(`DELETE FROM duel_series WHERE id IN (SELECT id FROM duel_series WHERE created_at < ? LIMIT ?)`).bind(cutoff, limit).run();
  return r.meta.changes ?? 0;
}
