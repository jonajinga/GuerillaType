import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "../social/defaults.js";
import { putNotice } from "../social/inbox.js";
import { dailySeed } from "../../../../src/assets/js/engine/ranked.js";
import { chooseText, ensureRaceNow, makeNowRoom, type Cand } from "./now.js";
import type { Env } from "../env.js";

/* The daily race (release 542; plans/races-more.md, change 9).

   One live race a day at 17:00 UTC, on today's Daily text (50 words),
   shown everywhere in the viewer's own time. Its lobby opens 10 minutes
   before; at 17:00 it starts by itself with everyone in it, and empty
   seats up to eight are recordings of today's Daily (now.ts). Until 30
   minutes after the start the page shows it as under way, with Watch.

     GET /live/daily -> { at, state, code, here }
       `at` is the start in ms; `state` is "soon", "open" or "started".
       While it is "open", the first signed-in person to ask makes the
       room (the race_daily row names it), so nothing runs on a day
       nobody comes. `code` is the room's, once made; `here`, how many are
       in it.
     GET and PUT /live/daily-switch { on }
       Remind me of the daily race (opt_outs `daily_race`), on to begin
       with.

   The reminder: the hourly sweep at 16:17 UTC writes one inbox notice,
   "daily_race", to each person who raced live in the last 14 days and has
   the switch on, once a day; push follows the notice's group, Race
   reminders. */

export const DAILY_HOUR_UTC = 17;
export const LOBBY_MS = 10 * 60_000;
export const LATE_MS = 30 * 60_000;
export const DAILY_SEATS = 8;
export const DAILY_RECS = 7;
const DAY_MS = 86_400_000;
const REMIND_DAYS = 14;
const REMIND_MAX = 1000;

const CREATE = `CREATE TABLE IF NOT EXISTS race_daily (day TEXT PRIMARY KEY, code TEXT NOT NULL) WITHOUT ROWID`;
let made = false;
async function ensureDaily(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(CREATE).run();
  made = true;
}

/* Today's race, or tomorrow's once today's is 30 minutes past its start. */
export function slotOf(now: number): { day: string; at: number } {
  const d = new Date(now);
  let at = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), DAILY_HOUR_UTC);
  if (now >= at + LATE_MS) at += DAY_MS;
  return { day: new Date(at).toISOString().slice(0, 10), at };
}
export const stateOf = (now: number, at: number): "soon" | "open" | "started" => (now < at - LOBBY_MS ? "soon" : now < at ? "open" : "started");

const roomOf = (env: Env, code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

/* GET /live/daily */
export async function dailyRace(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const s = await authenticate(request, env, ctx);
  if (s) await limitUser(env, s.user.id); else await limitClient(env, request);
  await Promise.all([ensureDaily(env), ensureRaceNow(env)]);
  const now = Date.now();
  const { day, at } = slotOf(now);
  const state = stateOf(now, at);
  let row = await env.DB.prepare(`SELECT code FROM race_daily WHERE day = ?`).bind(day).first<{ code: string }>();
  if (!row && state === "open" && s) {
    await ensureDefaults(env);
    const cands = await env.DB.prepare(
      `SELECT e.user_id, u.handle, e.board, e.seed, e.wpm, e.acc, e.ms, e.proof_key FROM lb_entries e JOIN users u ON u.id = e.user_id
        WHERE e.board = 'daily' AND e.period = ?1 AND e.proof_key IS NOT NULL
          AND ${notOptedOut("e.user_id", "daily_duel")} AND ${notOptedOut("e.user_id", "boards")}
        ORDER BY e.wpm LIMIT 200`,
    ).bind(day).all<Cand>().catch(() => ({ results: [] as Cand[] }));
    const seed = dailySeed(day);
    const pick = chooseText((cands.results ?? []).filter((c) => c.seed === seed), [], null, DAILY_RECS) ?? { board: "daily", seed, recs: [] };
    try {
      await makeNowRoom(env, s.user.id, { board: "daily", seed, recs: pick.recs }, null, at, DAILY_SEATS, [],
        (code) => [env.DB.prepare(`INSERT INTO race_daily (day, code) VALUES (?, ?)`).bind(day, code)]);
    } catch { /* another person made it at the same moment */ }
    row = await env.DB.prepare(`SELECT code FROM race_daily WHERE day = ?`).bind(day).first<{ code: string }>();
  }
  let here = 0;
  if (row && state !== "soon") { try { here = (await roomOf(env, row.code).facts()).here; } catch { here = 0; } }
  return json({ at, state, code: row?.code ?? null, here }, request, env, { headers: NO_STORE });
}

/* The reminder, from the hourly sweep. */
export async function remindDailyRace(env: Env, now = Date.now()): Promise<number> {
  if (new Date(now).getUTCHours() !== DAILY_HOUR_UTC - 1) return 0;
  try {
    await ensureDefaults(env);
    const { day, at } = slotOf(now);
    const since = new Date(now - REMIND_DAYS * DAY_MS).toISOString();
    const r = await env.DB.prepare(
      `SELECT DISTINCT r.user_id AS id FROM live_race_runs r JOIN live_races l ON l.id = r.race_id
        WHERE r.user_id IS NOT NULL AND l.started_at >= ?1 AND ${notOptedOut("r.user_id", "daily_race")}
          AND NOT EXISTS (SELECT 1 FROM notices n WHERE n.user_id = r.user_id AND n.kind = 'daily_race' AND n.ref = ?2)
        LIMIT ${REMIND_MAX}`,
    ).bind(since, day).all<{ id: string }>();
    let n = 0;
    for (const x of r.results ?? []) { await putNotice(env, x.id, x.id, "daily_race", { at }, day); n++; }
    return n;
  } catch (e) {
    console.error("[guerillatype-api] the daily race's reminders failed", e);
    return 0;
  }
}

export async function getDailySwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "daily_race")) }, request, env, { headers: NO_STORE });
}
export async function setDailySwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean" || Object.keys(body).some((k) => k !== "on")) throw new HttpError(400, "bad_switch", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "daily_race", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
