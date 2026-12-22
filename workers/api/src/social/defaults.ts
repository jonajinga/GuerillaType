import { nowIso } from "../crypto.js";
import type { Env } from "../env.js";

/* Everything on by default (the owner, 23 November 2026; migration
   0063; notes/defaults.md).

   Every switch starts on, and a person turns off what they do not
   want. Nothing stored is rewritten: a switch nobody touched reads as
   on, and one a person set keeps what they set.

   opt_outs holds the switches where a row once meant on and now a row
   means off: the public page, Show my rating, People your friends know
   and the weekly leagues; and Post my runs to the boards (`boards`,
   lb/posting.ts), a switch that never had a table of its own; and
   Count me in camp totals (`camp_totals`, social/groups.ts, camps).
   Release 203 adds two that start on: Show me in Discover (`discover`,
   social/discover.ts) and List my open duels (`open_duels_listed`,
   social/open-duels.ts), each a row only when turned off. Release 270
   adds Show my season honors (`honors`, lb/honors.ts), on the same rule,
   and release 403 Rematches from people I dueled (`duel_rematch_any`,
   social/duels.ts), and release 417 Keep my duel record (`duel_record`,
   social/duel-record.ts), and release 418 Let others duel my daily run
   (`daily_duel`, social/daily-duel.ts), and release 477 Standing duels
   (`standing_duel`, social/standing-duels.ts), and release 482 Let others watch
   my races (`live_watch`, live/routes.ts), and release 483 Let others
   replay my races (`live_replay`, live/routes.ts), and release 484 Show
   my codename on others' result cards (`live_names`, live/routes.ts), and
   release RR7 Let visitors race my recordings (`visitor_races`,
   live/guest-race.ts).

   prefs_written marks a person's inbox_prefs or feed_prefs row as
   written since everything started on, so its values are all theirs.
   A row from before holds every switch, the untouched ones at their
   old default; one at its old default of off is read as on. */

export type OptOut = "public_page" | "rating" | "known" | "leagues" | "boards" | "camp_totals" | "discover" | "open_duels_listed" | "honors" | "duel_rematch_any" | "duel_record" | "daily_duel" | "standing_duel" | "live_watch" | "live_replay" | "live_names" | "live_online" | "challenge_any" | "daily_race" | "live_open" | "visitor_races";
export type PrefsTable = "inbox" | "feed";

const CREATE = [
  `CREATE TABLE IF NOT EXISTS opt_outs (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    what TEXT NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (user_id, what)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS prefs_written (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    what TEXT NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (user_id, what)) WITHOUT ROWID`,
];
let made = false;
/* Made on first use as well as by migration 0063. */
export async function ensureDefaults(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

export async function optedOut(env: Env, userId: string, what: OptOut): Promise<boolean> {
  await ensureDefaults(env);
  return !!(await env.DB.prepare(`SELECT 1 FROM opt_outs WHERE user_id = ? AND what = ?`).bind(userId, what).first());
}

/* The statements that record a switch turned on or off, to run with the
   caller's own writes. */
export function setOptOut(env: Env, userId: string, what: OptOut, off: boolean): D1PreparedStatement {
  return off
    ? env.DB.prepare(`INSERT INTO opt_outs (user_id, what, at) SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
                      ON CONFLICT (user_id, what) DO UPDATE SET at = excluded.at`).bind(userId, what, nowIso())
    : env.DB.prepare(`DELETE FROM opt_outs WHERE user_id = ? AND what = ?`).bind(userId, what);
}

/* SQL for "this person has not turned it off", with `col` the column
   that holds their id. */
export const notOptedOut = (col: string, what: OptOut) =>
  `NOT EXISTS (SELECT 1 FROM opt_outs oo WHERE oo.user_id = ${col} AND oo.what = '${what}')`;

export async function prefsWritten(env: Env, userId: string, what: PrefsTable): Promise<boolean> {
  await ensureDefaults(env);
  return !!(await env.DB.prepare(`SELECT 1 FROM prefs_written WHERE user_id = ? AND what = ?`).bind(userId, what).first());
}
export function markPrefsWritten(env: Env, userId: string, what: PrefsTable): D1PreparedStatement {
  return env.DB.prepare(`INSERT INTO prefs_written (user_id, what, at) VALUES (?, ?, ?) ON CONFLICT (user_id, what) DO NOTHING`)
    .bind(userId, what, nowIso());
}

/* SQL for a switch whose old default was off and whose new one is on,
   read from the row aliased `p` (inbox_prefs or feed_prefs, LEFT JOINed
   so it may be missing): on with no row, on when the row says on, and
   on when the row was written before everything started on, since its
   off was then the default nobody chose. */
export const switchOnSql = (p: string, col: string, what: PrefsTable) =>
  `(${p}.user_id IS NULL OR ${p}.${col} = 1 OR NOT EXISTS (SELECT 1 FROM prefs_written pw WHERE pw.user_id = ${p}.user_id AND pw.what = '${what}'))`;
