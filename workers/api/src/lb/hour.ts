import { HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { secretOf } from "../auth/state.js";
import { b64urlToBytes, hmacSha256 } from "../crypto.js";
import { boardHeaders, limitClient, limitUser } from "../social/common.js";
import {
  COUNT_MIN, TOP, canStart, closesAt, counts, hourState, hourWeek, isClosed, lastClosedWeek, nextOpensAt,
  oldestKeptWeek, opensAt, showsCount,
} from "../../../../src/assets/js/engine/hour.js";
import type { Env } from "../env.js";

/* The weekly typing hour (release 63; plans/boards.md, "Release 63").

   Every Sunday from 16:00 to 17:00 UTC everyone types the same text, a
   60-second run on the ranked words, and the results appear when the
   hour closes. The rules are in engine/hour.js, shared with the page and
   the gate.

   - The text is fixed by this service: its seed is an HMAC of the week
     under STATE_SECRET (hourSeed), so nobody can work it out, or
     rehearse it, before the hour opens. GET /lb/hour gives the seed
     only while the hour is open, for anyone to type it unranked; the
     ticket of a ranked run carries the same seed.
   - One counted run (63.2 A): a person's first ticket of the hour
     writes their row here, and a second ticket is refused, whether or
     not the first run was submitted.
   - A run counts only inside the hour: a ticket is issued only from the
     open until two minutes before the close, and a run is accepted only
     before the close (lb/routes.ts submit).
   - Nothing is published before the close: the runs live here, not in
     lb_entries, so no leaderboard, place, spread, proof or report can
     reach them, and GET /lb/hour shows the board of the latest hour
     that has closed. Under 10 typists it shows no list and no count,
     only your own result (63.4 A).

   Rows (hour_runs, migration 0035, also made on first use) are kept
   through their week and the four after it; the hourly sweep deletes
   older ones. No keystroke log is kept: the service replays the run
   when it is submitted and keeps its own numbers. */

/* The service's clock, a seam for the tests (test/hour.test.ts): every
   decision about the hour reads it, so a test can stand inside or
   outside the hour without waiting for Sunday. */
export const hourClock = { now: (): number => Date.now() };

const CREATE = `CREATE TABLE IF NOT EXISTS hour_runs (
  week        TEXT NOT NULL,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at  TEXT NOT NULL,
  wpm         REAL,
  raw         REAL,
  acc         REAL,
  consistency REAL,
  ms          INTEGER,
  at          TEXT,
  PRIMARY KEY (week, user_id)
)`;
let made = false;
/* Made on first use as well as by migration 0035, so a Worker deployed
   before the migration is applied neither fails a ticket nor the page. */
async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(CREATE),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_hour_runs_board ON hour_runs(week, wpm)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_hour_runs_user ON hour_runs(user_id)`),
  ]);
  made = true;
}

/* The week's seed: the first four bytes of an HMAC of the week, so only
   this service knows it before the hour opens. */
export async function hourSeed(env: Env, week: string): Promise<number> {
  const b = b64urlToBytes(await hmacSha256(secretOf(env), "hour-seed.v1." + week));
  return ((b[0]! << 24) | (b[1]! << 16) | (b[2]! << 8) | b[3]!) >>> 0;
}

/* POST /lb/ticket for the hour, before the ticket is issued: the hour
   must be open, with time for a run, and this is the person's one start
   of it. Writes the start, so a second ticket is refused. */
export async function startHour(env: Env, userId: string, nowMs: number): Promise<string> {
  const week = hourWeek(nowMs) as string;
  if (!canStart(week, nowMs)) {
    throw new HttpError(409, "hour_closed", "The weekly hour is not open now. A run may start from the open until two minutes before the close.");
  }
  await ensureTable(env);
  const r = await env.DB.prepare(
    `INSERT INTO hour_runs (week, user_id, started_at)
     SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (week, user_id) DO NOTHING`,
  ).bind(week, userId, new Date(nowMs).toISOString(), userId).run();
  if (!(r.meta.changes ?? 0)) {
    throw new HttpError(409, "hour_typed", "You have already started this hour's run. The results appear when the hour closes.");
  }
  return week;
}

/* POST /lb/submit for the hour, before the ticket is spent: only before
   the close. */
export function assertCounts(week: string, nowMs: number): void {
  if (!counts(week, nowMs)) {
    throw new HttpError(409, "hour_closed", "The weekly hour has closed. A run counts only inside the hour.");
  }
}

/* Keep the run's replayed numbers on the person's row of the week, once:
   the row was written by their one ticket. */
export async function recordHourRun(
  env: Env, userId: string, week: string,
  c: { wpm: number; raw: number; acc: number; consistency: number; ms: number }, nowMs: number,
): Promise<boolean> {
  await ensureTable(env);
  const r = await env.DB.prepare(
    `UPDATE hour_runs SET wpm = ?, raw = ?, acc = ?, consistency = ?, ms = ?, at = ?
      WHERE week = ? AND user_id = ? AND wpm IS NULL`,
  ).bind(c.wpm, c.raw, c.acc, c.consistency, c.ms, new Date(nowMs).toISOString(), week, userId).run();
  return (r.meta.changes ?? 0) > 0;
}

interface Row { user_id: string; handle: string; wpm: number; acc: number; at: string }

const iso = (ms: number) => new Date(ms).toISOString();

/* GET /lb/hour
   -> { version, now, week, state: "before"|"open"|"closed", opensAt, closesAt, lastStartAt, nextOpensAt,
        seed, top, countMin,
        results: { week, opensAt, closesAt, total, entries: [{ rank, handle, wpm, acc }] },
        me? }

   Public. Signed out it is the same for everyone and kept for a
   minute by the browser that asked (boardHeaders). `seed` is this week's while its hour is open, else null.
   `results` is the latest hour that has closed: `total` and `entries`
   (the top ten, the people you blocked hidden, places kept) only when 10
   or more typed it; under 10, `total` is null and `entries` empty.
   Signed in, `me` says whether you started and submitted this week's
   hour, and gives your own result of the closed hour, with your place
   only when the list is shown. */
export async function board(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureTable(env);
  const nowMs = hourClock.now();
  const now = hourState(nowMs);
  const seed = now.state === "open" ? await hourSeed(env, now.week as string) : null;

  const lw = lastClosedWeek(nowMs) as string;
  if (!isClosed(lw, nowMs)) throw new HttpError(500, "hour_clock", "The weekly hour's clock is wrong.");
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM hour_runs WHERE week = ? AND wpm IS NOT NULL`)
    .bind(lw).first<{ n: number }>();
  const total = count?.n ?? 0;
  const listed = showsCount(total);
  const me = session?.user.id;
  let entries: { rank: number; handle: string; wpm: number; acc: number }[] = [];
  if (listed) {
    let hide = new Set<string>();
    if (me) {
      const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
      hide = new Set((blocked.results ?? []).map((b) => b.blocked_id));
    }
    const { results } = await env.DB.prepare(
      `SELECT r.user_id, u.handle, r.wpm, r.acc, r.at FROM hour_runs r JOIN users u ON u.id = r.user_id
        WHERE r.week = ? AND r.wpm IS NOT NULL ORDER BY r.wpm DESC, r.at ASC LIMIT ?`,
    ).bind(lw, TOP).all<Row>();
    entries = (results ?? []).map((r, i) => ({ r, rank: i + 1 })).filter(({ r }) => !hide.has(r.user_id))
      .map(({ r, rank }) => ({ rank, handle: r.handle, wpm: r.wpm, acc: r.acc }));
  }

  const out: Record<string, unknown> = {
    version: 1, now: iso(nowMs), week: now.week, state: now.state,
    opensAt: iso(now.opensAt!), closesAt: iso(now.closesAt!), lastStartAt: iso(now.lastStartAt!),
    nextOpensAt: iso(nextOpensAt(nowMs)!), seed, top: TOP, countMin: COUNT_MIN,
    results: { week: lw, opensAt: iso(opensAt(lw)!), closesAt: iso(closesAt(lw)!), total: listed ? total : null, entries },
  };
  if (me) {
    const rows = await env.DB.prepare(
      `SELECT week, wpm, acc, at FROM hour_runs WHERE user_id = ? AND week IN (?, ?)`,
    ).bind(me, now.week, lw).all<{ week: string; wpm: number | null; acc: number | null; at: string | null }>();
    const mineNow = (rows.results ?? []).find((r) => r.week === now.week && now.week !== lw);
    const mineThen = (rows.results ?? []).find((r) => r.week === lw);
    let result: { wpm: number; acc: number; rank: number | null } | null = null;
    if (mineThen && mineThen.wpm != null) {
      let rank: number | null = null;
      if (listed) {
        const ahead = await env.DB.prepare(
          `SELECT COUNT(*) AS n FROM hour_runs WHERE week = ? AND wpm IS NOT NULL AND (wpm > ? OR (wpm = ? AND at < ?))`,
        ).bind(lw, mineThen.wpm, mineThen.wpm, mineThen.at).first<{ n: number }>();
        rank = (ahead?.n ?? 0) + 1;
      }
      result = { wpm: mineThen.wpm, acc: mineThen.acc ?? 0, rank };
    }
    out.me = {
      started: !!mineNow || (now.state === "closed" && !!mineThen),
      submitted: mineNow ? mineNow.wpm != null : now.state === "closed" ? !!(mineThen && mineThen.wpm != null) : false,
      result,
    };
  }
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

/* DELETE /lb/me: the hour's runs go with the entries. A row of an hour
   that has not closed yet keeps only its start (the week and the time),
   its numbers cleared, so removing your entries is not a second try. */
export async function deleteHourRuns(env: Env, userId: string, nowMs: number = hourClock.now()): Promise<void> {
  await ensureTable(env);
  const week = hourWeek(nowMs) as string;
  const open = !isClosed(week, nowMs);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM hour_runs WHERE user_id = ? AND (week <> ? OR ? = 0)`).bind(userId, week, open ? 1 : 0),
    env.DB.prepare(
      `UPDATE hour_runs SET wpm = NULL, raw = NULL, acc = NULL, consistency = NULL, ms = NULL, at = NULL
        WHERE user_id = ? AND week = ?`,
    ).bind(userId, week),
  ]);
}

/* The hourly sweep: rows whose week is older than the four before this one. */
export async function sweepHourRuns(env: Env, nowMs: number, limit: number): Promise<number> {
  await ensureTable(env);
  const r = await env.DB.prepare(
    `DELETE FROM hour_runs WHERE rowid IN (SELECT rowid FROM hour_runs WHERE week < ? LIMIT ?)`,
  ).bind(oldestKeptWeek(nowMs), limit).run();
  return r.meta.changes ?? 0;
}
