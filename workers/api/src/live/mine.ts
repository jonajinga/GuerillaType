import { json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser } from "../social/common.js";
import type { Env } from "../env.js";

/* Between races (plans/race-and-replay-polish.md, S5, item 6).

     GET /live/mine?since=<time> -> { last: [{ n, wpm }], today }
       The races you finished that counted (live_race_runs, the rows the
       service's replay made; a run that was not counted or not finished
       has none), newest first by the time the race began. `last` has the
       average speed of your last 10 races, or of however many you have
       when fewer; then of your last 25 only once you have 25, and of your
       last 50 only once you have 50. `today` is how many of them began
       since `since`, which the browser sends as the start of its own
       local day. A `since` that is not a time, or is more than 36 hours
       back, or in the future, is read as the start of the service's day
       (UTC). Signed in only. */

export const LAST = [10, 25, 50] as const;
const DAY_MS = 86_400_000;

export function sinceOf(raw: string | null, now = Date.now()): string {
  const t = raw ? Date.parse(raw) : NaN;
  if (Number.isFinite(t) && t <= now + 60_000 && t >= now - 1.5 * DAY_MS) return new Date(t).toISOString();
  return new Date(Math.floor(now / DAY_MS) * DAY_MS).toISOString();
}

/* The averages for a newest-first list of speeds. Pure, for the tests. */
export function lastAverages(wpms: readonly number[]): { n: number; wpm: number }[] {
  const out: { n: number; wpm: number }[] = [];
  const avg = (k: number) => wpms.slice(0, k).reduce((s, w) => s + w, 0) / k;
  if (wpms.length) out.push({ n: Math.min(wpms.length, LAST[0]), wpm: avg(Math.min(wpms.length, LAST[0])) });
  for (const k of LAST.slice(1)) if (wpms.length >= k) out.push({ n: k, wpm: avg(k) });
  return out;
}

/* GET /live/mine */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const since = sinceOf(new URL(request.url).searchParams.get("since"));
  const rows = (await env.DB.prepare(
    `SELECT r.wpm AS wpm, l.started_at AS at FROM live_race_runs r JOIN live_races l ON l.id = r.race_id
      WHERE r.user_id = ? ORDER BY l.started_at DESC LIMIT ${LAST[2]}`,
  ).bind(user.id).all<{ wpm: number; at: string }>().catch(() => ({ results: [] as { wpm: number; at: string }[] }))).results ?? [];
  const today = (await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM live_race_runs r JOIN live_races l ON l.id = r.race_id WHERE r.user_id = ? AND l.started_at >= ?`,
  ).bind(user.id, since).first<{ n: number }>().catch(() => null))?.n ?? 0;
  const last = lastAverages(rows.map((r) => Number(r.wpm) || 0)).map((x) => ({ n: x.n, wpm: Math.round(x.wpm * 100) / 100 }));
  return json({ last, today }, request, env, { headers: NO_STORE });
}
