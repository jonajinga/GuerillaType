import { ensureRaceNow } from "./now.js";
import { ensureRacePast } from "./past.js";
import { ensureLiveOpen } from "./open-rooms.js";
import type { Env } from "../env.js";

/* What a deleted account takes with it from the races. Its rows in
   live_races and live_race_runs go by themselves (ON DELETE CASCADE).
   Three tables hold an account's id with no such tie: race_now, whose
   recordings each name their racer by id and codename; race_past, whose
   row names who raced a past race, and whom; and live_open, an open
   race's maker. Here the rows of the person's own go, and their entry
   leaves every recording that holds one; the race itself stays, for the
   others who raced it. */
export async function forgetRacer(env: Env, userId: string): Promise<D1PreparedStatement[]> {
  await Promise.all([ensureRaceNow(env), ensureRacePast(env), ensureLiveOpen(env)]);
  return [
    env.DB.prepare(`DELETE FROM race_past WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`DELETE FROM live_open WHERE maker_id = ?`).bind(userId),
    env.DB.prepare(
      `UPDATE race_past SET ghosts = json_set(ghosts, '$.recs', (
          SELECT json_group_array(json(r.value)) FROM json_each(ghosts, '$.recs') r WHERE json_extract(r.value, '$.user_id') IS NOT ?1))
        WHERE instr(ghosts, ?1) > 0 AND json_valid(ghosts)`,
    ).bind(userId),
    env.DB.prepare(
      `UPDATE race_now SET recs = (
          SELECT json_group_array(json(r.value)) FROM json_each(recs) r WHERE json_extract(r.value, '$.user_id') IS NOT ?1)
        WHERE instr(recs, ?1) > 0 AND json_valid(recs)`,
    ).bind(userId),
  ];
}
