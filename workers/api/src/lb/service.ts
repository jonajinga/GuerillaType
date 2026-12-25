import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS } from "../crypto.js";
import { NO_STORE, boardHeaders, servedPicture, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut } from "../social/defaults.js";
import {
  MILESTONE_POINTS, MILESTONES_A_WEEK, SERVICE_BOARD, SERVICE_WINDOWS,
  cleanPost, dayEnd, dayOf, milestonesOf, parseServiceId, postPoints, seasonOfWeek, shiftWeek, weekEnd, weekOf,
} from "../../../../src/assets/js/engine/service.js";
import type { Env } from "../env.js";

/* Service, the effort board (release 311; the rules are
   engine/service.js's, shared with the page; the owner, December 1,
   2026).

   POST /service/run { ms, acc, keys, even, at, piece? } -> { ok, points,
   week, weekPoints } | { ok: false, reason }
     One run's (or one piece of a long run's) active time, accuracy,
     keystrokes, whether its timing came evenly, and when it ended. The
     points are worked out here again (postPoints), never read from the
     body. What can be checked is checked:
       - the post is one the page could send (cleanPost): a run or a
         piece no longer than a piece can be, a speed a person types
         (keystrokes over active time), an end no later than now and no
         more than two days ago;
       - the time fits the time that passed: one person types one run at
         a time, so a post whose time began before the end of the last
         one counted is refused ("overlap"), in the same statement that
         moves the clock, so two sent at once cannot both count. The
         time counted can therefore never be more than the time that
         passed.
     The service cannot see the keys themselves (nothing typed is sent),
     so within those limits a post is believed, as the browser's own
     count is. It is kept for every account that sends one, by day, by week,
     by season and for all time; Post my runs to the boards off keeps a
     person off the board (lb/posting.ts), and the privacy page says so.
   GET /service?window=day|week|last|all
     The board: { board: "service", window, period, entries: [{ rank,
     handle, points, ms, public, pic }], total, now, resetsAt?, version,
     me?: { rank, points, ms } | null, mine?: { points, ms, runs,
     milestones } }. The day is the UTC day ("2026-12-13"), its board
     resetting at the next 00:00 UTC; milestones are weekly, so null for
     the day and all time. Public and cached for a minute signed out; private
     signed in, with the caller's own place and week. Only rows with a
     point on them, and nobody the caller blocked.

   Milestones pay through the Trading Post's ledger
   (social/trading-post.ts, earn): a milestone id, service:<week>:<n>, is
   credited only when this service's own count of that week reaches
   n x 3,600 points (weekPointsOf).

   Season honors (release 270, lb/honors.ts): the top three of each
   season's Service board, from the season rows here (seasonPlaces).

   Remove my entries deletes every row here; the account's deletion
   cascades. Tables are made on first use as well as by migration 0080. */

const CREATE = [
  `CREATE TABLE IF NOT EXISTS service_points (
    period TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pts INTEGER NOT NULL, ms INTEGER NOT NULL, runs INTEGER NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (period, user_id)
  ) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_service_points_user ON service_points(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_service_points_period ON service_points(period, pts)`,
  `CREATE TABLE IF NOT EXISTS service_clock (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, until INTEGER NOT NULL
  ) WITHOUT ROWID`,
];
let made = false;
export async function ensureService(env: Env): Promise<void> {
  if (made) return;
  await ensureDefaults(env);
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}
/* For the tests, which drop the tables. */
export const forgetServiceTables = () => { made = false; };

/* Two posts may touch: a run's end is when its post was made. */
export const SERVICE_SLACK_MS = 2000;
const BOARD_SIZE = 100;
const iso = (ms: number) => new Date(ms).toISOString();

/* ── Recording ───────────────────────────────────────────────────── */

export interface Counted { points: number; week: string; why: string | null }

/* Count one checked post for `userId`. -> what it added, or null when
   it overlaps a post counted before. */
export async function recordService(env: Env, userId: string, body: unknown, nowMs = Date.now()): Promise<Counted | null | "bad"> {
  const c = cleanPost(body, nowMs);
  if (!c) return "bad";
  const piece = !!(body && typeof body === "object" && (body as Record<string, unknown>).piece === true);
  const b = postPoints(c);
  await ensureService(env);
  const moved = await env.DB.prepare(
    `INSERT INTO service_clock (user_id, until) SELECT ?1, ?2 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
     ON CONFLICT (user_id) DO UPDATE SET until = excluded.until WHERE service_clock.until <= ?3`,
  ).bind(userId, c.at, c.at - c.ms + SERVICE_SLACK_MS).run();
  if (!moved.meta.changes) return null;
  const week = weekOf(c.at);
  const periods = [dayOf(c.at), week, seasonOfWeek(week)!, "all"];
  const at = iso(nowMs);
  await env.DB.batch(periods.map((p) => env.DB.prepare(
    `INSERT INTO service_points (period, user_id, pts, ms, runs, at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (period, user_id) DO UPDATE SET pts = pts + excluded.pts, ms = ms + excluded.ms, runs = runs + excluded.runs, at = excluded.at`,
  ).bind(p, userId, b.points, c.ms, piece ? 0 : 1, at)));
  return { points: b.points, week, why: b.why };
}

/* Move the account's clock to `atMs`: time before it is counted already
   or not at all, so a post for it is an overlap. Never back, and never
   an error: what called it has its own answer to give. */
export async function passService(env: Env, userId: string, atMs: number): Promise<void> {
  try {
    await ensureService(env);
    await env.DB.prepare(
      `INSERT INTO service_clock (user_id, until) SELECT ?1, ?2 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
       ON CONFLICT (user_id) DO UPDATE SET until = MAX(service_clock.until, excluded.until)`,
    ).bind(userId, atMs).run();
  } catch (e) {
    console.error("[guerillatype-api] moving the service clock failed", e);
  }
}

/* POST /service/run */
export async function postRun(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Too much for one run.");
  const nowMs = Date.now();
  const got = await recordService(env, user.id, body, nowMs);
  if (got === "bad") throw new HttpError(400, "bad_run", "That run could not be counted.");
  if (!got) return json({ ok: false, reason: "overlap" }, request, env, { headers: NO_STORE });
  const own = await env.DB.prepare(`SELECT pts FROM service_points WHERE period = ? AND user_id = ?`).bind(got.week, user.id).first<{ pts: number }>();
  return json({ ok: true, points: got.points, why: got.why, week: got.week, weekPoints: own?.pts ?? got.points }, request, env, { headers: NO_STORE });
}

/* Remove my entries (DELETE /lb/me): Service's rows go with them. */
export async function deleteService(env: Env, userId: string): Promise<void> {
  try {
    await ensureService(env);
    await env.DB.batch(["service_points", "service_clock"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(userId)));
  } catch (e) {
    console.error("[guerillatype-api] removing service points failed", e);
  }
}

/* The hourly sweep: the days before yesterday, the weeks before last week, the seasons before the
   last one (kept a season more, for its honors), and a clock a few days
   old (no post that late is taken). */
export async function sweepService(env: Env, nowMs = Date.now()): Promise<void> {
  await ensureService(env);
  const week = weekOf(nowMs), last = shiftWeek(week, -1)!;
  const season = seasonOfWeek(week)!;
  const [y, q] = [Number(season.slice(0, 4)), Number(season.slice(6))];
  const prev = q === 1 ? `${y - 1}-Q4` : `${y}-Q${q - 1}`;
  const today = dayOf(nowMs), yesterday = dayOf(nowMs - DAY_MS);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM service_points WHERE period GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND period NOT IN (?, ?)`).bind(today, yesterday),
    env.DB.prepare(`DELETE FROM service_points WHERE period GLOB '[0-9][0-9][0-9][0-9]-W[0-9][0-9]' AND period NOT IN (?, ?)`).bind(week, last),
    env.DB.prepare(`DELETE FROM service_points WHERE period GLOB '[0-9][0-9][0-9][0-9]-Q[1-4]' AND period NOT IN (?, ?)`).bind(season, prev),
    env.DB.prepare(`DELETE FROM service_clock WHERE until < ?`).bind(nowMs - 3 * DAY_MS),
  ]);
}

/* ── Milestones (social/trading-post.ts) ─────────────────────────── */

/* This service's count of each week a list of milestone ids names. */
export async function weekPointsOf(env: Env, userId: string, ids: string[]): Promise<Map<string, number>> {
  const weeks = [...new Set(ids.map((id) => parseServiceId(id)?.week).filter((w): w is string => !!w))].slice(0, 20);
  const out = new Map<string, number>();
  if (!weeks.length) return out;
  try {
    await ensureService(env);
    const { results } = await env.DB.prepare(
      `SELECT period, pts FROM service_points WHERE user_id = ? AND period IN (${weeks.map(() => "?").join(", ")})`,
    ).bind(userId, ...weeks).all<{ period: string; pts: number }>();
    for (const r of results ?? []) out.set(r.period, Number(r.pts) || 0);
  } catch (e) {
    console.error("[guerillatype-api] reading service weeks failed", e);
  }
  return out;
}
/* Whether a milestone id is one this service counted. */
export const milestoneCounted = (id: string, weeks: Map<string, number>) => {
  const p = parseServiceId(id);
  return !!p && p.n <= MILESTONES_A_WEEK && (weeks.get(p.week as string) ?? 0) >= p.n * MILESTONE_POINTS;
};

/* ── Season honors (lb/honors.ts, release 270) ───────────────────── */

/* The top three of a season's Service board, in its order: the most
   points first and, as many, the earlier first. Each is a Place as
   honors.ts records one, the points standing where a board keeps its
   speed. Only people on the boards. */
export async function seasonPlaces(env: Env, season: string): Promise<{ board: string; place: number; userId: string; wpm: number; at: string }[]> {
  await ensureService(env);
  const { results } = await env.DB.prepare(
    `SELECT user_id, pts, at FROM service_points WHERE period = ? AND pts > 0 AND ${notOptedOut("service_points.user_id", "boards")}
     ORDER BY pts DESC, at ASC LIMIT 3`,
  ).bind(season).all<{ user_id: string; pts: number; at: string }>();
  return (results ?? []).map((r, i) => ({ board: SERVICE_BOARD, place: i + 1, userId: r.user_id, wpm: r.pts, at: r.at }));
}

/* ── Reading ─────────────────────────────────────────────────────── */

interface Row { user_id: string; handle: string; place: number; n: number; pub: number; pic: string | null; pts: number; ms: number; runs: number }

const placed = `
  WITH placed AS (
    SELECT x.pts, x.ms, x.runs, x.user_id, u.handle, (p.user_id IS NOT NULL) AS pub, COALESCE(u.pic, p.pic) AS pic,
           ROW_NUMBER() OVER (ORDER BY x.pts DESC, x.at ASC) AS place, COUNT(*) OVER () AS n
      FROM (SELECT user_id, pts, ms, runs, at FROM service_points WHERE period = ?1 AND pts > 0 AND ${notOptedOut("service_points.user_id", "boards")}) x
      JOIN users u ON u.id = x.user_id
      LEFT JOIN public_profiles p ON p.user_id = x.user_id
  )`;

/* The period a window names, as it runs now. */
export function periodFor(win: string, nowMs: number): string | null {
  if (win === "day") return dayOf(nowMs);
  if (win === "week") return weekOf(nowMs);
  if (win === "last") return shiftWeek(weekOf(nowMs), -1);
  if (win === "all") return "all";
  return null;
}

/* The period a request's window names (week when none is named). */
export function servicePeriod(url: URL, nowMs: number): { win: string; period: string } {
  const win = url.searchParams.get("window") || "week";
  if (!(SERVICE_WINDOWS as readonly string[]).includes(win)) throw new HttpError(400, "bad_window", "Service shows today, this week, last week or all time.");
  return { win, period: periodFor(win, nowMs)! };
}

/* The rows around one person on the Service board, for GET /lb/find
   (lb/find.ts): the two places above, theirs and the two below, as the
   board draws them, with its places. The board's own query leaves out
   whoever turned Post my runs to the boards off, so no row for the person
   means they are not on it. The viewer's blocked people are left out and
   the places stay. */
export async function serviceAround(env: Env, period: string, userId: string, hide: Set<string>) {
  await ensureService(env);
  const at = `(SELECT place FROM placed WHERE user_id = ?2)`;
  const { results } = await env.DB.prepare(`${placed} SELECT * FROM placed WHERE place BETWEEN ${at} - 2 AND ${at} + 2 ORDER BY place`)
    .bind(period, userId).all<Row>();
  const rows = results ?? [];
  const own = rows.find((r) => r.user_id === userId);
  if (!own) return null;
  return { rank: own.place, entries: rows.filter((r) => !hide.has(r.user_id)).map(serviceEntry), total: own.n };
}

const serviceEntry = (r: Row) => ({ rank: r.place, handle: r.handle, public: !!r.pub, pic: r.pub ? servedPicture(r.pic, r.handle) : null, points: r.pts, ms: r.ms });

/* GET /service?window= */
export async function board(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const nowMs = Date.now();
  const { win, period } = servicePeriod(url, nowMs);
  await ensureService(env);
  const me = session?.user.id;
  const blocked = new Set<string>();
  if (me) {
    const { results } = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
    for (const b of results ?? []) blocked.add(b.blocked_id);
  }
  const [top, own] = await env.DB.batch<Row>([
    env.DB.prepare(`${placed} SELECT * FROM placed ORDER BY place LIMIT ?2`).bind(period, BOARD_SIZE + blocked.size),
    env.DB.prepare(`${placed} SELECT * FROM placed WHERE user_id = ?2`).bind(period, me ?? ""),
  ]);
  const rows = (top?.results ?? []).filter((r) => !blocked.has(r.user_id)).slice(0, BOARD_SIZE);
  const mine = own?.results?.[0] ?? null;
  const out: Record<string, unknown> = {
    board: SERVICE_BOARD, window: win, period,
    entries: rows.map(serviceEntry),
    total: top?.results?.[0]?.n ?? mine?.n ?? 0,
    now: iso(nowMs), version: 1,
  };
  if (win !== "all") out.resetsAt = iso(win === "day" ? dayEnd(period)! : win === "week" ? weekEnd(period)! : weekEnd(weekOf(nowMs))!);
  if (session) {
    out.me = mine ? { rank: mine.place, points: mine.pts, ms: mine.ms } : null;
    /* The caller's own row of the period, on the board or not (posting
       off), for the week's total and the next milestone. */
    const row = await env.DB.prepare(`SELECT pts, ms, runs FROM service_points WHERE period = ? AND user_id = ?`).bind(period, me).first<{ pts: number; ms: number; runs: number }>();
    out.mine = { points: row?.pts ?? 0, ms: row?.ms ?? 0, runs: row?.runs ?? 0, milestones: win === "all" || win === "day" ? null : milestonesOf(row?.pts ?? 0) };
  }
  return json(out, request, env, { headers: boardHeaders(!!session) });
}
