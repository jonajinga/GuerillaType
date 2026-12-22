/* The duel record (release 417; plans/duels-and-live-races.md, D6;
   migration 0088).

   A duel is deleted 30 days after it closes, and it left no count. This
   keeps, for each pair of people who dueled, three counts (each one's
   wins and the ties) and the speeds and dates of their last ten duels,
   so a rival is a person you can name a score against. It holds two
   account ids, numbers and dates: no run, no keystrokes and no text.

   A result is recorded once, when both speeds of a duel are known:
   when the second of two friends types a duel (duels.ts; a handicap
   duel by its own verdict, a best of three round by round), and when a
   challenger's run is counted against an open duel's maker
   (open-duels.ts, kind "open"). Nothing is recorded across a block, or
   when either person turned off Keep my duel record (an opt_outs row,
   `duel_record`, on until turned off). Turning it off deletes every row
   the person is in, at once.

   Only the two see it, each from their own side:

     GET /duels/record                 { rows: [{ handle, pic, mine, theirs, ties, lastAt }], daily?: { typed, won } }
     GET /duels/record/:handle         { handle, mine, theirs, ties, results: [{ mine, theirs, kind, at, src?, ref? }] }
     GET /duels/waiting                { duels: [{ id, with, pic, words, quote?, round?, best?, rematch?, handicap?, endsAt }] }
     GET and PUT /duels/recording      { on }: Keep my duel record

   The rows go with either account (ON DELETE CASCADE).

   Replays from the record (release 583, migration 0103): each result
   keeps the duel it came from, `src` ("friend", "open" or "live") and
   `ref` (the friends' duel's id, or the open duel's or the live room's
   code), so a row of Your record opens that duel, where both runs can be
   played back together. A result kept before then has neither. The
   friends' duel's two logs are kept for it in duel_run_logs (duels.ts),
   and served by GET /duels/:id/replay below; an open duel's by GET
   /duels/open/:code/replay (open-duels.ts); a live duel's by the live
   race's own replay. Each leaves out the run of a person who turned off
   Let others replay my races.

   Today's duel (release 418, daily-duel.ts) adds a row of its own for a
   person, daily_duel_totals: how many they typed and how many they won,
   with no opponent, since the one chosen did not choose them. GET
   /duels/record answers it as `daily: { typed, won }` once typed is above
   0, and Keep my duel record off deletes it with the rest. */
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { NO_STORE, limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { ensureDefaults, optedOut, setOptOut } from "./defaults.js";
import { picturesFor } from "./pictures.js";
import { areFriends } from "./inbox.js";
import { sharedOpenDuel } from "./duels.js";
import { ensureSeries } from "./duel-series.js";
import { ranksByHandle } from "./ranks.js";
import { boardSpec, isQuoteBoard } from "../../../../src/assets/js/engine/ranked.js";
import type { Env } from "../env.js";

export const KEEP_RESULTS = 10;
export const MAX_ROWS = 50;

const CREATE = [
  `CREATE TABLE IF NOT EXISTS duel_record (
    a_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    b_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    a_wins INTEGER NOT NULL DEFAULT 0, b_wins INTEGER NOT NULL DEFAULT 0, ties INTEGER NOT NULL DEFAULT 0,
    last_at TEXT NOT NULL,
    PRIMARY KEY (a_id, b_id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_duel_record_b ON duel_record(b_id)`,
  `CREATE TABLE IF NOT EXISTS duel_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    a_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    b_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    a_wpm REAL NOT NULL, b_wpm REAL NOT NULL, kind TEXT NOT NULL, at TEXT NOT NULL, src TEXT, ref TEXT, outcome TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_duel_results_pair ON duel_results(a_id, b_id, id)`,
  /* Today's duel (release 418, migration 0089): one row for a person, no
     opponent in it. */
  `CREATE TABLE IF NOT EXISTS daily_duel_totals (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    typed INTEGER NOT NULL DEFAULT 0, won INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID`,
  /* Replays from the record (release 583, migration 0103): a friends'
     duel's two runs. */
  `CREATE TABLE IF NOT EXISTS duel_run_logs (
    duel_id TEXT NOT NULL REFERENCES duels(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log TEXT NOT NULL,
    PRIMARY KEY (duel_id, user_id)) WITHOUT ROWID`,
];
let made = false;
export async function ensureRecord(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  /* The duel a result came from (migration 0103), added here too for a
     database made before it. */
  try {
    await env.DB.prepare(`SELECT src, ref FROM duel_results LIMIT 0`).all();
  } catch {
    await env.DB.prepare(`ALTER TABLE duel_results ADD COLUMN src TEXT`).run().catch(() => {});
    await env.DB.prepare(`ALTER TABLE duel_results ADD COLUMN ref TEXT`).run().catch(() => {});
  }
  made = true;
}

export type ResultKind = "duel" | "rematch" | "round" | "open";
export type Winner = "a" | "b" | "tie";
/* Where a result came from (release 583): which duel, to open it. */
export type ResultSrc = "friend" | "open" | "live";
const SRCS: readonly string[] = ["friend", "open", "live"];
const REF_RE = /^[A-Za-z0-9_-]{1,64}$/;

/* One finished duel, added to the pair's record. `a` and `b` are the two
   people, in either order; `winner` is "a", "b" or "tie" in that order.
   Nothing is kept when either turned the record off or either blocked
   the other. Returns whether it was kept. */
export async function recordResult(
  env: Env,
  o: { a: string; b: string; aWpm: number; bWpm: number; winner: Winner; kind: ResultKind; at?: string; src?: ResultSrc; ref?: string },
): Promise<boolean> {
  if (!o.a || !o.b || o.a === o.b) return false;
  await Promise.all([ensureRecord(env), ensureDefaults(env)]);
  const blocked = await env.DB.prepare(
    `SELECT 1 FROM blocks WHERE (user_id = ?1 AND blocked_id = ?2) OR (user_id = ?2 AND blocked_id = ?1)`,
  ).bind(o.a, o.b).first();
  if (blocked) return false;
  if ((await optedOut(env, o.a, "duel_record")) || (await optedOut(env, o.b, "duel_record"))) return false;
  /* The pair is ordered by id, so it has one row. */
  const swap = o.a > o.b;
  const lo = swap ? o.b : o.a, hi = swap ? o.a : o.b;
  const loWpm = swap ? o.bWpm : o.aWpm, hiWpm = swap ? o.aWpm : o.bWpm;
  const w: Winner = o.winner === "tie" ? "tie" : (o.winner === "a") !== swap ? "a" : "b";
  const at = o.at || nowIso();
  const from = o.src && SRCS.includes(o.src) && o.ref && REF_RE.test(o.ref) ? { src: o.src, ref: o.ref } : { src: null, ref: null };
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO duel_record (a_id, b_id, a_wins, b_wins, ties, last_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT (a_id, b_id) DO UPDATE SET a_wins = a_wins + ?3, b_wins = b_wins + ?4, ties = ties + ?5, last_at = ?6`,
    ).bind(lo, hi, w === "a" ? 1 : 0, w === "b" ? 1 : 0, w === "tie" ? 1 : 0, at),
    env.DB.prepare(`INSERT INTO duel_results (a_id, b_id, a_wpm, b_wpm, kind, at, src, ref, outcome) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(lo, hi, loWpm, hiWpm, o.kind, at, from.src, from.ref, w),
    env.DB.prepare(
      `DELETE FROM duel_results WHERE a_id = ?1 AND b_id = ?2
         AND id NOT IN (SELECT id FROM duel_results WHERE a_id = ?1 AND b_id = ?2 ORDER BY id DESC LIMIT ${KEEP_RESULTS})`,
    ).bind(lo, hi),
  ]);
  return true;
}

/* The replay of a duel between two (release 583), in the shape the live
   race's replay has (live/routes.ts, GET /live/replay/<code>), so the
   site plays it with the same view: both cursors on one clock, each from
   its kept log. `viewer` is one of the two. Null, and so no replay, when
   either log is missing (a duel typed before logs were kept) or when
   either of the two turned off Let others replay my races: a duel has two
   runs, and one alone is not a replay of it. */
export type PairRun = { userId: string; handle: string; wpm: number; acc: number | null; ms?: number | null; log: string | null };
export async function pairReplay(
  env: Env, viewer: string,
  o: { kind: string; board: string; seed: number; text?: string | null; endedAt: string; runs: [PairRun, PairRun]; outcome?: Winner | null },
): Promise<Record<string, unknown> | null> {
  const [x, y] = o.runs;
  if (!x.log || !y.log) return null;
  await ensureDefaults(env);
  if ((await optedOut(env, x.userId, "live_replay")) || (await optedOut(env, y.userId, "live_replay"))) return null;
  const handles = [x.handle, y.handle];
  const [pics, ranks] = await Promise.all([picturesFor(env, viewer, handles), ranksByHandle(env, handles, true)]);
  /* As it was judged; a duel from before that was kept, by speed. */
  const tie = o.outcome ? o.outcome === "tie" : Math.abs(x.wpm - y.wpm) < 0.005;
  const sorted = o.outcome === "a" ? [x, y] : o.outcome === "b" ? [y, x] : [x, y].sort((p, q) => q.wpm - p.wpm);
  const racers = sorted.map((r, k) => ({
    handle: r.handle, pic: pics.get(r.handle) ?? null, rank: ranks.get(r.handle) ?? null, guest: false,
    place: tie ? 1 : k + 1, wpm: r.wpm, acc: r.acc, ms: r.ms ?? null, you: r.userId === viewer, shown: true, log: r.log,
  }));
  return {
    round: 1, rounds: [{ round: 1, endedAt: o.endedAt }], kind: o.kind, board: o.board, seed: o.seed,
    ...(o.text ? { text: o.text } : {}), endedAt: o.endedAt, racers,
  };
}

/* One typed duel of the day added to a person's totals (daily-duel.ts).
   Nothing is kept while Keep my duel record is off. Returns whether it
   was kept. */
export async function recordDaily(env: Env, userId: string, won: boolean): Promise<boolean> {
  await Promise.all([ensureRecord(env), ensureDefaults(env)]);
  if (await optedOut(env, userId, "duel_record")) return false;
  await env.DB.prepare(
    `INSERT INTO daily_duel_totals (user_id, typed, won) SELECT ?1, 1, ?2 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
     ON CONFLICT (user_id) DO UPDATE SET typed = typed + 1, won = won + ?2`,
  ).bind(userId, won ? 1 : 0).run();
  return true;
}

/* Typed and won, or null before the first. */
export async function dailyTotals(env: Env, userId: string): Promise<{ typed: number; won: number } | null> {
  await ensureRecord(env);
  const r = await env.DB.prepare(`SELECT typed, won FROM daily_duel_totals WHERE user_id = ?`).bind(userId).first<{ typed: number; won: number }>();
  return r && r.typed > 0 ? { typed: r.typed, won: r.won } : null;
}

/* Every row a person is in, deleted: Keep my duel record turned off. */
async function forget(env: Env, userId: string): Promise<void> {
  await ensureRecord(env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM daily_duel_totals WHERE user_id = ?1`).bind(userId),
    env.DB.prepare(`DELETE FROM duel_record WHERE a_id = ?1 OR b_id = ?1`).bind(userId),
    env.DB.prepare(`DELETE FROM duel_results WHERE a_id = ?1 OR b_id = ?1`).bind(userId),
  ]);
}

/* GET and PUT /duels/recording: Keep my duel record, on from the start.
   Off, the record is deleted at once and no more is kept. */
export async function getRecording(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "duel_record")) }, request, env, { headers: NO_STORE });
}
export async function setRecording(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_recording", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "duel_record", !body.on).run();
  if (!body.on) await forget(env, user.id);
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

type PairRow = { a_id: string; b_id: string; a_wins: number; b_wins: number; ties: number; last_at: string; other_id: string; handle: string };

/* GET /duels/record: your pairs, most recent first. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureRecord(env);
  const r = await env.DB.prepare(
    `SELECT r.*, CASE WHEN r.a_id = ?1 THEN r.b_id ELSE r.a_id END AS other_id, u.handle
       FROM duel_record r JOIN users u ON u.id = (CASE WHEN r.a_id = ?1 THEN r.b_id ELSE r.a_id END)
      WHERE (r.a_id = ?1 OR r.b_id = ?1)
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id) OR (b.user_id = u.id AND b.blocked_id = ?1))
      ORDER BY r.last_at DESC LIMIT ${MAX_ROWS}`,
  ).bind(user.id).all<PairRow>();
  const rows = r.results ?? [];
  const pics = await picturesFor(env, user.id, rows.map((x) => x.handle));
  const daily = await dailyTotals(env, user.id);
  return json({
    ...(daily ? { daily } : {}),
    rows: rows.map((x) => {
      const mineFirst = x.a_id === user.id;
      return {
        handle: x.handle, pic: pics.get(x.handle) ?? null,
        mine: mineFirst ? x.a_wins : x.b_wins, theirs: mineFirst ? x.b_wins : x.a_wins,
        ties: x.ties, lastAt: x.last_at,
      };
    }),
  }, request, env, { headers: NO_STORE });
}

/* A reported duel the owner removed (lb/reported.ts, P3 of the rating
   plan): its result leaves the record, both the row in the last ten and
   the count of wins, losses and ties it added. `src` and `ref` are what
   recordResult kept ("friend" and the duel's id, or "live" and the
   room's code). The outcome is the one kept with it; before one was kept,
   a live duel called it a tie within half a wpm, and the others within a
   hundredth, as they were written. A result kept before
   release 583 has neither and cannot be found, so it stays. */
export async function removeResults(env: Env, src: ResultSrc, ref: string, who?: string): Promise<number> {
  await ensureRecord(env);
  const at = nowIso();
  const rows = (await env.DB.prepare(`SELECT id, a_id, b_id, a_wpm, b_wpm, outcome FROM duel_results WHERE src = ? AND ref = ? AND removed_at IS NULL${who ? " AND (a_id = ?3 OR b_id = ?3)" : ""}`)
    .bind(src, ref, ...(who ? [who] : [])).all<{ id: number; a_id: string; b_id: string; a_wpm: number; b_wpm: number; outcome: string | null }>()).results ?? [];
  if (!rows.length) return 0;
  const tie = src === "live" ? 0.5 : 0.005;
  await env.DB.batch(rows.flatMap((r) => {
    const gap = r.a_wpm - r.b_wpm;
    const col = r.outcome ? (r.outcome === "tie" ? "ties" : r.outcome === "a" ? "a_wins" : "b_wins") : Math.abs(gap) < tie ? "ties" : gap > 0 ? "a_wins" : "b_wins";
    return [
      env.DB.prepare(`UPDATE duel_results SET removed_at = ? WHERE id = ?`).bind(at, r.id),
      env.DB.prepare(`UPDATE duel_record SET ${col} = MAX(${col} - 1, 0) WHERE a_id = ? AND b_id = ?`).bind(r.a_id, r.b_id),
    ];
  }));
  return rows.length;
}

/* GET /duels/record/:handle: your record with one person, and the last
   ten results, yours first. 404 when there is none or a block stands. */
export async function withPerson(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureRecord(env);
  const gone = () => new HttpError(404, "no_record", "You have no duels with them to count.");
  const other = await userIdByHandle(env, handle);
  if (!other || other === user.id) throw gone();
  const blocked = await env.DB.prepare(
    `SELECT 1 FROM blocks WHERE (user_id = ?1 AND blocked_id = ?2) OR (user_id = ?2 AND blocked_id = ?1)`,
  ).bind(user.id, other).first();
  if (blocked) throw gone();
  const lo = user.id < other ? user.id : other, hi = user.id < other ? other : user.id;
  const rec = await env.DB.prepare(`SELECT * FROM duel_record WHERE a_id = ? AND b_id = ?`).bind(lo, hi).first<PairRow>();
  if (!rec) throw gone();
  const mineLo = user.id === lo;
  const res = await env.DB.prepare(
    `SELECT a_wpm, b_wpm, kind, at, src, ref FROM duel_results WHERE a_id = ? AND b_id = ? AND removed_at IS NULL ORDER BY id DESC LIMIT ${KEEP_RESULTS}`,
  ).bind(lo, hi).all<{ a_wpm: number; b_wpm: number; kind: string; at: string; src: string | null; ref: string | null }>();
  const who = await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(other).first<{ handle: string }>();
  return json({
    handle: who?.handle ?? handle,
    mine: mineLo ? rec.a_wins : rec.b_wins, theirs: mineLo ? rec.b_wins : rec.a_wins, ties: rec.ties,
    /* The duel it came from (release 583), when it was kept. */
    results: (res.results ?? []).map((x) => ({
      mine: mineLo ? x.a_wpm : x.b_wpm, theirs: mineLo ? x.b_wpm : x.a_wpm, kind: x.kind, at: x.at,
      ...(x.src && x.ref ? { src: x.src, ref: x.ref } : {}),
    })),
  }, request, env, { headers: NO_STORE });
}

/* GET /duels/waiting: duels between friends (and rematches) that are
   open and that you have not typed, newest first. A handicap duel you
   were asked to and have not accepted waits in the inbox instead, since
   it cannot be typed before. */
export async function waiting(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureSeries(env);
  const r = await env.DB.prepare(
    `SELECT d.id, d.board, d.ends_at, d.handicap, d.b_id, d.b_ok, d.created_at,
            CASE WHEN d.a_id = ?1 THEN d.b_id ELSE d.a_id END AS other_id,
            u.handle, rd.round, rd.series_id,
            (SELECT n.data FROM notices n WHERE n.kind = 'duel' AND n.ref = d.id LIMIT 1) AS note
       FROM duels d
       JOIN users u ON u.id = (CASE WHEN d.a_id = ?1 THEN d.b_id ELSE d.a_id END)
       LEFT JOIN duel_rounds rd ON rd.duel_id = d.id
      WHERE (d.a_id = ?1 OR d.b_id = ?1) AND d.ends_at > ?2
        AND ((d.a_id = ?1 AND d.a_at IS NULL) OR (d.b_id = ?1 AND d.b_at IS NULL))
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id) OR (b.user_id = u.id AND b.blocked_id = ?1))
      ORDER BY d.created_at DESC LIMIT 50`,
  ).bind(user.id, nowIso()).all<{ id: string; board: string; ends_at: string; handicap: number; b_id: string; b_ok: number | null; other_id: string; handle: string; round: number | null; series_id: string | null; note: string | null }>();
  const kept: typeof r.results = [];
  for (const x of r.results ?? []) {
    if (x.handicap && x.b_id === user.id && x.b_ok !== 1) continue;
    /* Its codename is known to a friend, or to one who shared an open duel. */
    if (!(await areFriends(env, user.id, x.other_id)) && !(await sharedOpenDuel(env, user.id, x.other_id))) continue;
    kept.push(x);
  }
  const pics = await picturesFor(env, user.id, kept.map((x) => x.handle));
  return json({
    duels: kept.map((x) => {
      let note: { rematch?: boolean } = {};
      try { note = x.note ? JSON.parse(x.note) : {}; } catch { note = {}; }
      const words = (boardSpec(x.board) as { words?: number } | null)?.words;
      return {
        id: x.id, with: x.handle, pic: pics.get(x.handle) ?? null,
        ...(words ? { words } : {}),
        /* A duel on a quote's own board (release 476, D9) is named a quote. */
        ...(isQuoteBoard(x.board) ? { quote: true } : {}),
        ...(x.series_id ? { round: x.round, best: 3 } : {}),
        ...(note.rematch ? { rematch: true } : {}),
        ...(x.handicap ? { handicap: true } : {}),
        endsAt: x.ends_at,
      };
    }),
  }, request, env, { headers: NO_STORE });
}
