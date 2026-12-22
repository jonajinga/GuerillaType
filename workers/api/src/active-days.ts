import type { Env } from "./env.js";

/* The days each account was active (migration 0071).

   A row is an account and a UTC day, nothing more. It is written where a
   session is touched (auth/session.ts), so an account costs one insert
   at most every five minutes and one new row a day. Every route that
   marks a person active, a ranked run and a sync included, goes through
   that touch, so there is no second place to write it.

   The sweep deletes rows 400 days after their day (sweep.ts). The
   desk's Stats reads them (messages/insights.ts). */

export const ACTIVE_DAYS_KEPT = 400;

let made = false;
/* Made on first use as well as by migration 0071. */
export async function ensureActiveDays(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS active_days (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        PRIMARY KEY (user_id, day)) WITHOUT ROWID`,
    ),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS active_days_day ON active_days (day)`),
  ]);
  made = true;
}

/* The statement that records today for an account, to run in the
   caller's batch. A day already there is left alone. */
export function recordDay(env: Env, userId: string, at = Date.now()): D1PreparedStatement {
  return env.DB.prepare(`INSERT OR IGNORE INTO active_days (user_id, day) VALUES (?, ?)`)
    .bind(userId, new Date(at).toISOString().slice(0, 10));
}

/* Delete rows older than the keeping time, `limit` at a time. */
export async function sweepActiveDays(env: Env, now: number, limit: number): Promise<number> {
  await ensureActiveDays(env);
  const cutoff = new Date(now - ACTIVE_DAYS_KEPT * 86_400_000).toISOString().slice(0, 10);
  return (await env.DB.prepare(
    `DELETE FROM active_days WHERE (user_id, day) IN
       (SELECT user_id, day FROM active_days WHERE day < ? LIMIT ?)`,
  ).bind(cutoff, limit).run()).meta.changes ?? 0;
}
