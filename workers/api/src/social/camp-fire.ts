import { DAY_MS } from "../crypto.js";
import { CAP_SECS, FIRST_MINS, fireGoal, fireMins } from "../../../../src/assets/js/social/camp-fire.js";
import type { Env } from "../env.js";

/* A camp's fire (plans/camps.md; migration 0125; the rules are in
   src/assets/js/social/camp-fire.js, shared with the site). A camp's
   minutes this week are added up from week_time as GET /groups reads it,
   at most 40 from anyone; a week that has ended is closed into camp_fire
   by the sweep, which keeps the camp's totals and names nobody. */

export const FIRE_CREATE = `CREATE TABLE IF NOT EXISTS camp_fire (
    group_id TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
    weeks_lit INTEGER NOT NULL DEFAULT 0, w1 INTEGER, w2 INTEGER, w3 INTEGER, w4 INTEGER,
    closed TEXT NOT NULL) WITHOUT ROWID`;

export type FireRow = { weeks_lit: number | null; w1: number | null; w2: number | null; w3: number | null; w4: number | null; created_at: string };

/* What the camp's page is told: this week's minutes, the goal, the weeks
   lit, and when the camp was founded. The past weeks stay here. */
export function fireFor(row: FireRow, people: { secs: number; before: number }[]) {
  const active = people.filter((p) => p.secs > 0 || p.before > 0).length;
  return {
    mins: fireMins(people.map((p) => p.secs)),
    goal: fireGoal([row.w1, row.w2, row.w3, row.w4].filter((n) => n != null), active),
    lit: row.weeks_lit ?? 0,
    founded: String(row.created_at).slice(0, 10),
  };
}

const BATCH = 200;
/* Closes the week that ended at least a day ago, for every camp that
   typed in it, once: a summary may arrive a day late. A camp that typed
   nothing has no row written and loses nothing. */
export async function closeFires(env: Env, weekOf: (ms?: number) => string, now = Date.now()): Promise<number> {
  await env.DB.prepare(FIRE_CREATE).run();
  const week = weekOf(now - 8 * DAY_MS);
  let closed = 0;
  for (let round = 0; round < 10; round++) {
    const r = await env.DB.prepare(
      `INSERT INTO camp_fire (group_id, weeks_lit, w1, closed)
       SELECT t.id, t.mins >= ${FIRST_MINS}, t.mins, ?1
         FROM (SELECT m.group_id AS id, SUM(MIN(w.secs, ${CAP_SECS})) / 60 AS mins
                 FROM week_time w JOIN group_members m ON m.user_id = w.user_id AND m.joined = 1
                WHERE w.week = ?1 GROUP BY m.group_id) t
         LEFT JOIN camp_fire f ON f.group_id = t.id
        WHERE t.mins > 0 AND (f.closed IS NULL OR f.closed < ?1)
        LIMIT ${BATCH}
       ON CONFLICT (group_id) DO UPDATE SET weeks_lit = weeks_lit + excluded.weeks_lit,
         w4 = w3, w3 = w2, w2 = w1, w1 = excluded.w1, closed = excluded.closed
       RETURNING group_id`,
    ).bind(week).all();
    const n = r.results?.length ?? 0;
    closed += n;
    if (n < BATCH) break;
  }
  return closed;
}
