import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut, optedOut } from "../social/defaults.js";
import { blockedEitherWay, putNotice } from "../social/inbox.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { picturesFor } from "../social/pictures.js";
import { normalizeInvite } from "../../../../src/assets/js/social/invites.js";
import { KEEP_DAYS, spendDaily } from "./limits.js";
import { DEFAULT_NOW_DAILY, ensureRaceNow, makeNowRoom, type Rec } from "./now.js";
import type { Env } from "../env.js";

/* Race a past race, and Races to watch (release 546; plans/races-more.md,
   change 6).

     POST /live/past/<code> { round? } -> { code, startsAt }
       A race of your own on the text of a finished race, its racers'
       kept keystroke logs played beside you as recordings (now.ts, the
       recordings of Race now, which this room is). Who may: whoever may
       fetch the race's replay (routes.ts, GET /live/replay), that is, a
       race open to watching, or one you raced. A racer who turned off
       Let others replay my races, or between whom and you a block stands,
       is left out, and the race says how many were. Race now never seats
       anyone in it (now.ts skips these rooms), so only a person given its
       code could join. It spends one of the day's Race now presses.
     GET /live/recent -> { races: [{ code, round, board, endedAt, n, wpm,
       racers: [{ handle, pic }] }] }
       Races to watch: up to RECENT finished races of the last RECENT_DAYS
       days that were open to watching, the newest first, each with two
       racers or more. A racer who turned off Show my codename on others'
       result cards shows as "A racer" with no picture; a race whose maker
       and you stand blocked is left out.

   The notice. Each racer whose run was raced hears of it once a day, at
   TELL_HOUR_UTC, in one notice that gathers the day's: how many people
   raced their race, and one who beat them (past_race). The place list of
   the race itself never changes. */

export const RECENT = 10;
export const RECENT_DAYS = 7;
export const PAST_WAIT_MS = 8_000;
export const PAST_RECS = 7;
export const TELL_HOUR_UTC = 18;
const DAY_MS = 86_400_000;

const CREATE = `CREATE TABLE IF NOT EXISTS race_past (
  code TEXT PRIMARY KEY, race_id TEXT NOT NULL, user_id TEXT NOT NULL, made_at TEXT NOT NULL,
  ghosts TEXT NOT NULL, told INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID`;
let made = false;
export async function ensureRacePast(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_race_past_told ON race_past(told, made_at)`)]);
  made = true;
}

const nowCap = (env: Env) => {
  const n = Number(env.RACE_NOW_DAILY ?? DEFAULT_NOW_DAILY);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_NOW_DAILY;
};
const noRace = () => new HttpError(404, "no_replay", "There is no replay of this race.");

type RoundRow = { id: string; round: number; board: string; seed: number; maker_id: string | null; ended_at: string; open_watch: number };
type RunRow = { user_id: string; handle: string; wpm: number; acc: number; ms: number };

/* POST /live/past/<code> */
export async function racePast(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = normalizeInvite(String(rawCode || ""));
  if (!code) throw noRace();
  const body = await readJsonObject(request, 256, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "round")) throw new HttpError(400, "bad_request", "That is not a race.");
  const want = body.round === undefined ? null : Number(body.round);
  if (want !== null && !(Number.isInteger(want) && want >= 0 && want < 10_000)) throw new HttpError(400, "bad_request", "That is not a race.");
  await Promise.all([ensureRaceNow(env), ensureRacePast(env), ensureDefaults(env), ensureOpenDuels(env)]);

  const { results } = await env.DB.prepare(
    `SELECT id, round, board, seed, maker_id, ended_at, open_watch FROM live_races
      WHERE code = ? AND ended_at IS NOT NULL AND started_at >= ? ORDER BY round`,
  ).bind(code, new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString()).all<RoundRow>();
  const all = results ?? [];
  if (!all.length) throw noRace();
  const maker = all[0]!.maker_id;
  if (maker && maker !== user.id && (await blockedEitherWay(env, user.id, maker))) throw noRace();
  const mine = new Set<string>();
  {
    const marks = all.map(() => "?").join(", ");
    const r = await env.DB.prepare(`SELECT DISTINCT race_id FROM live_race_runs WHERE race_id IN (${marks}) AND user_id = ?`)
      .bind(...all.map((x) => x.id), user.id).all<{ race_id: string }>();
    for (const x of r.results ?? []) mine.add(x.race_id);
  }
  const allowed = all.filter((r) => r.open_watch !== 0 || mine.has(r.id));
  const pick = want === null ? allowed[allowed.length - 1] : allowed.find((r) => r.round === want);
  if (!pick) throw noRace();

  const runs = (await env.DB.prepare(
    `SELECT user_id, handle, wpm, acc, ms FROM live_race_runs
      WHERE race_id = ? AND place IS NOT NULL AND user_id IS NOT NULL AND user_id != ? AND log IS NOT NULL AND log != '' ORDER BY place`,
  ).bind(pick.id, user.id).all<RunRow>()).results ?? [];
  const recs: Rec[] = [];
  let hidden = 0;
  for (const r of runs) {
    if (recs.length >= PAST_RECS) break;
    if ((await blockedEitherWay(env, user.id, r.user_id)) || (await optedOut(env, r.user_id, "live_replay"))) { hidden++; continue; }
    recs.push({ user_id: r.user_id, handle: r.handle, wpm: r.wpm, acc: r.acc, ms: r.ms, proof_key: "", race_id: pick.id });
  }
  if (!recs.length) throw new HttpError(409, "no_racers", "Nobody in this race can be raced again.");

  await spendDaily(env, "u:" + user.id, "race_now", nowCap(env), `You can press Race now ${nowCap(env)} times a day. Try again tomorrow.`);
  const startsAt = Date.now() + PAST_WAIT_MS;
  const ghosts = JSON.stringify({ day: pick.ended_at.slice(0, 10), hidden, recs: recs.map((r) => ({ user_id: r.user_id, wpm: r.wpm })) });
  const made = await makeNowRoom(env, user.id, { board: pick.board, seed: pick.seed, recs }, null, startsAt, 1, [],
    (c) => [env.DB.prepare(`INSERT INTO race_past (code, race_id, user_id, made_at, ghosts) VALUES (?, ?, ?, ?, ?)`)
      .bind(c, pick.id, user.id, new Date().toISOString(), ghosts)]);
  return json({ code: made, startsAt }, request, env, { headers: NO_STORE });
}

/* What a recording's room says of itself when it raced a past race: the
   day of that race and how many of its racers are left out. For now.ts. */
export async function pastOf(env: Env, code: string): Promise<{ day: string; hidden: number; of: string | null; round: number | null } | null> {
  await ensureRacePast(env);
  const row = await env.DB.prepare(
    `SELECT p.ghosts, l.code AS of, l.round FROM race_past p LEFT JOIN live_races l ON l.id = p.race_id WHERE p.code = ?`,
  ).bind(code).first<{ ghosts: string; of: string | null; round: number | null }>().catch(() => null);
  if (!row) return null;
  let day = "", hidden = 0;
  try {
    const g = JSON.parse(row.ghosts) as { day?: unknown; hidden?: unknown };
    day = typeof g.day === "string" ? g.day : "";
    hidden = Number(g.hidden) || 0;
  } catch { /* the day and the count stay unknown */ }
  return { day, hidden, of: row.of ?? null, round: typeof row.round === "number" ? row.round : null };
}

/* GET /live/recent */
type RecentRow = { id: string; code: string; round: number; board: string; ended_at: string; maker_id: string | null };
export async function recentRaces(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensureDefaults(env), ensureRacePast(env)]);
  const since = new Date(Date.now() - RECENT_DAYS * DAY_MS).toISOString();
  const rows = (await env.DB.prepare(
    `SELECT l.id, l.code, l.round, l.board, l.ended_at, l.maker_id FROM live_races l
      WHERE l.ended_at IS NOT NULL AND l.open_watch != 0 AND l.started_at >= ?1
        AND NOT EXISTS (SELECT 1 FROM race_past p WHERE p.code = l.code)
        AND (SELECT COUNT(*) FROM live_race_runs r WHERE r.race_id = l.id AND r.place IS NOT NULL) >= 2
        AND (l.maker_id IS NULL OR NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = l.maker_id) OR (b.user_id = l.maker_id AND b.blocked_id = ?2)))
      ORDER BY l.ended_at DESC LIMIT ${RECENT}`,
  ).bind(since, user.id).all<RecentRow>().catch(() => ({ results: [] as RecentRow[] }))).results ?? [];
  const races: { code: string; round: number; board: string; endedAt: string; n: number; wpm: number; racers: { handle: string; pic: string | null }[] }[] = [];
  const names = new Set<string>();
  const raw: { row: RecentRow; runs: { handle: string; wpm: number; named: boolean }[] }[] = [];
  for (const row of rows) {
    const runs = (await env.DB.prepare(
      `SELECT r.handle, r.wpm, r.user_id, ${notOptedOut("r.user_id", "live_names")} AS named FROM live_race_runs r
        WHERE r.race_id = ? AND r.place IS NOT NULL ORDER BY r.place`,
    ).bind(row.id).all<{ handle: string; wpm: number; user_id: string | null; named: number }>()).results ?? [];
    const list = runs.map((r) => ({ handle: r.handle, wpm: r.wpm, named: !!r.user_id && !!r.named || r.user_id === user.id }));
    for (const r of list) if (r.named) names.add(r.handle);
    raw.push({ row, runs: list });
  }
  const pics = names.size ? await picturesFor(env, user.id, [...names]) : new Map<string, string | null>();
  for (const { row, runs } of raw) {
    races.push({
      code: row.code, round: row.round, board: row.board, endedAt: row.ended_at, n: runs.length,
      wpm: runs.length ? Math.max(...runs.map((r) => r.wpm)) : 0,
      racers: runs.slice(0, 4).map((r) => r.named ? { handle: r.handle, pic: pics.get(r.handle) ?? null } : { handle: "A racer", pic: null }),
    });
  }
  return json({ races }, request, env, { headers: { "Cache-Control": "private, max-age=60" } });
}

/* The day's notice to each racer whose race was raced (at TELL_HOUR_UTC):
   one notice that gathers every run against them not yet told. */
type PastRow = { code: string; user_id: string; ghosts: string; runner: string; wpm: number | null; of: string | null };
export async function tellPastRaces(env: Env, now = Date.now()): Promise<number> {
  if (new Date(now).getUTCHours() !== TELL_HOUR_UTC) return 0;
  try {
    await Promise.all([ensureRacePast(env), ensureDefaults(env)]);
    const rows = (await env.DB.prepare(
      `SELECT p.code, p.user_id, p.ghosts, u.handle AS runner, (SELECT o.code FROM live_races o WHERE o.id = p.race_id) AS of,
          (SELECT r.wpm FROM live_races l JOIN live_race_runs r ON r.race_id = l.id
            WHERE l.code = p.code AND r.user_id = p.user_id AND r.place IS NOT NULL ORDER BY l.round DESC LIMIT 1) AS wpm
        FROM race_past p JOIN users u ON u.id = p.user_id WHERE p.told = 0 AND p.made_at < ? LIMIT 500`,
    ).bind(new Date(now - 10 * 60_000).toISOString()).all<PastRow>()).results ?? [];
    /* owner -> the day of their race, the people who raced it, and those who beat them. */
    const by = new Map<string, { day: string; ref: string; people: Set<string>; beat: { handle: string; named: boolean; wpm: number }[] }>();
    for (const r of rows) {
      if (typeof r.wpm !== "number" || !r.of) continue;
      let g: { day?: string; recs?: { user_id: string; wpm: number }[] };
      try { g = JSON.parse(r.ghosts); } catch { continue; }
      const named = !(await optedOut(env, r.user_id, "live_names"));
      for (const x of g.recs ?? []) {
        if (!x || typeof x.user_id !== "string" || x.user_id === r.user_id) continue;
        if (await blockedEitherWay(env, x.user_id, r.user_id)) continue;
        const e = by.get(x.user_id) || by.set(x.user_id, { day: g.day || "", ref: r.of, people: new Set(), beat: [] }).get(x.user_id)!;
        e.people.add(r.user_id);
        if (r.wpm > x.wpm) e.beat.push({ handle: r.runner, named, wpm: r.wpm });
      }
    }
    let n = 0;
    for (const [owner, e] of by) {
      if (await optedOut(env, owner, "live_replay")) continue;
      const best = e.beat.filter((b) => b.named).sort((a, b) => b.wpm - a.wpm)[0];
      await putNotice(env, owner, owner, "past_race", { n: e.people.size, day: e.day, beat: e.beat.length, by: best ? best.handle : null }, e.ref);
      n++;
    }
    if (rows.length) {
      const marks = rows.map(() => "?").join(", ");
      await env.DB.prepare(`UPDATE race_past SET told = 1 WHERE code IN (${marks})`).bind(...rows.map((r) => r.code)).run();
    }
    return n;
  } catch (e) {
    console.error("[guerillatype-api] the notices of past races failed", e);
    return 0;
  }
}

/* Rows go 30 days after they were made, as the races they name do. */
export async function sweepRacePast(env: Env): Promise<number> {
  try {
    await ensureRacePast(env);
    const r = await env.DB.prepare(`DELETE FROM race_past WHERE made_at < ?`).bind(new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString()).run();
    return r.meta?.changes ?? 0;
  } catch { return 0; }
}
