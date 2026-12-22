import { DAY_MS } from "../crypto.js";
import type { Env } from "../env.js";

/* How people use the site, for the desk's Stats (release 190;
   GET /desk/insights?days=7|30|90|365, messages/insights.ts).

   Every figure here is one grouped query over a table the service
   already keeps, run alone: one that fails (a table not made yet, a
   column missing) leaves out only its own figure and the rest are sent.
   A figure that has a date is counted over the period asked for; one
   that has none is what the table holds now, and the page says so.

   Nothing here reads an email address or a provider's id: the sign-in
   figures are counts of accounts by the name of the way in. The
   service sends a count or a count and the number it is out of, never
   a name, an account or a handle.

   Two windows are shorter than the period, because the rows go sooner:
   lb_runs keeps this ISO week and the four before (sweep.ts) and a duel
   is deleted 30 days after it began. So what is counted from them, the
   first week of new accounts and the features used, covers at most the
   last 30 days, and the answer says how many (`days`). */

const WINDOW_CAP = 30;
export const PERIODS = [7, 30, 90, 365];

/* "Within seven days of joining", as an ISO time. */
const WEEK_AFTER = `strftime('%Y-%m-%dT%H:%M:%fZ', u.created_at, '+7 days')`;

async function value<T>(run: () => Promise<T>): Promise<T | null> {
  try { return await run(); } catch { return null; }
}

async function one(env: Env, sql: string, ...binds: unknown[]): Promise<number | null> {
  return value(async () => {
    const r = await env.DB.prepare(sql).bind(...binds).first<{ n: number | null }>();
    return Number(r?.n ?? 0);
  });
}

type Share = { key: string; n: number };

/* Of the accounts made from `first` up to `past`, how many did each
   thing within seven days of joining. */
async function firstWeek(env: Env, first: string, past: string) {
  const total = await one(env, `SELECT COUNT(*) AS n FROM users WHERE created_at >= ? AND created_at < ?`, first, past);
  if (!total) return null;
  const did = (exists: string) =>
    one(env, `SELECT COUNT(*) AS n FROM users u WHERE u.created_at >= ? AND u.created_at < ? AND EXISTS (${exists})`, first, past);
  const queries: [string, string][] = [
    ["run", `SELECT 1 FROM lb_runs x WHERE x.user_id = u.id AND x.at < ${WEEK_AFTER}`],
    ["friend", `SELECT 1 FROM follows x WHERE x.user_id = u.id AND x.at < ${WEEK_AFTER}`],
    ["camp", `SELECT 1 FROM group_members x WHERE x.user_id = u.id AND x.joined = 1 AND x.at < ${WEEK_AFTER}`],
    ["duel", `SELECT 1 FROM duels x WHERE (x.a_id = u.id OR x.b_id = u.id) AND x.created_at < ${WEEK_AFTER}
              UNION ALL SELECT 1 FROM open_duels x WHERE x.maker_id = u.id AND x.created_at < ${WEEK_AFTER}`],
    ["notifications", `SELECT 1 FROM push_devices x WHERE x.user_id = u.id AND x.created_at < ${WEEK_AFTER}`],
    ["vote", `SELECT 1 FROM board_votes x WHERE x.user_id = u.id AND x.at < ${WEEK_AFTER}`],
  ];
  const got = await Promise.all(queries.map(async ([key, sql]) => ({ key, n: await did(sql) })));
  return { n: total, items: got.filter((g): g is Share => g.n != null) };
}

/* Of the accounts active since `since`, how many did each thing since. */
async function features(env: Env, since: string, sinceDay: string) {
  const active = await one(env, `SELECT COUNT(DISTINCT user_id) AS n FROM active_days WHERE day >= ?`, sinceDay);
  if (!active) return null;
  const did = (sql: string) =>
    one(env, `SELECT COUNT(*) AS n FROM (SELECT DISTINCT who FROM (${sql}) WHERE who IN (SELECT user_id FROM active_days WHERE day >= ?2))`, since, sinceDay);
  const queries: [string, string][] = [
    ["boards", `SELECT user_id AS who FROM lb_runs WHERE at >= ?1`],
    ["friends", `SELECT user_id AS who FROM follows WHERE at >= ?1`],
    ["duels", `SELECT a_id AS who FROM duels WHERE created_at >= ?1 UNION ALL SELECT b_id FROM duels WHERE created_at >= ?1
                UNION ALL SELECT maker_id FROM open_duels WHERE created_at >= ?1`],
    ["camps", `SELECT user_id AS who FROM group_members WHERE joined = 1 AND at >= ?1`],
    ["trading", `SELECT a_id AS who FROM trade_log WHERE at >= ?1 UNION ALL SELECT b_id FROM trade_log WHERE at >= ?1`],
    ["votes", `SELECT user_id AS who FROM board_votes WHERE at >= ?1`],
  ];
  const got = await Promise.all(queries.map(async ([key, sql]) => ({ key, n: await did(sql) })));
  return { n: active, items: got.filter((g): g is Share => g.n != null) };
}

export async function usage(env: Env, now: number, days: number) {
  const iso = (ms: number) => new Date(now - ms).toISOString();
  const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const since = iso(days * DAY_MS);
  const capDays = Math.min(days, WINDOW_CAP);
  const capSince = iso(capDays * DAY_MS);
  const capDay = dayOf(now - capDays * DAY_MS);

  const [accounts, signIn, off, leagues, fw, ft, newDay, newWeek, newPeriod, publicOff, notifying, activePeriod, friendships, camps, trades, votes] = await Promise.all([
    one(env, `SELECT COUNT(*) AS n FROM users`),
    value(async () => {
      const r = await env.DB.prepare(`SELECT provider AS p, COUNT(DISTINCT user_id) AS n FROM identities GROUP BY provider`).all<{ p: string; n: number }>();
      const out: Record<string, number> = {};
      for (const { p, n } of r.results ?? []) out[p === "email" ? "link" : p] = n;
      const pk = await one(env, `SELECT COUNT(DISTINCT user_id) AS n FROM passkeys`);
      if (pk != null) out.passkey = pk;
      return out;
    }),
    value(async () => {
      const r = await env.DB.prepare(`SELECT what AS w, COUNT(*) AS n FROM opt_outs GROUP BY what`).all<{ w: string; n: number }>();
      const out: Record<string, number> = {};
      for (const { w, n } of r.results ?? []) out[w] = n;
      return out;
    }),
    one(env, `SELECT COUNT(*) AS n FROM league_members`),
    firstWeek(env, iso(capDays * DAY_MS), iso(7 * DAY_MS)),
    features(env, capSince, capDay),
    one(env, `SELECT COUNT(*) AS n FROM users WHERE created_at >= ?`, `${dayOf(now)}T00:00:00.000Z`),
    one(env, `SELECT COUNT(*) AS n FROM users WHERE created_at >= ?`, iso(7 * DAY_MS)),
    one(env, `SELECT COUNT(*) AS n FROM users WHERE created_at >= ?`, since),
    one(env, `SELECT COUNT(*) AS n FROM opt_outs WHERE what = 'public_page'`),
    one(env, `SELECT COUNT(DISTINCT user_id) AS n FROM push_devices`),
    one(env, `SELECT COUNT(DISTINCT user_id) AS n FROM active_days WHERE day >= ?`, dayOf(now - (days - 1) * DAY_MS)),
    one(env, `SELECT COUNT(*) AS n FROM follows f JOIN follows g ON g.user_id = f.follows_id AND g.follows_id = f.user_id
               WHERE f.user_id < f.follows_id AND MAX(f.at, g.at) >= ?`, since),
    one(env, `SELECT COUNT(*) AS n FROM friend_groups WHERE created_at >= ?`, since),
    one(env, `SELECT COUNT(*) AS n FROM trade_log WHERE at >= ?`, since),
    one(env, `SELECT COUNT(*) AS n FROM board_votes WHERE at >= ?`, since),
  ]);

  const out: Record<string, unknown> = { days };
  const put = (k: string, v: unknown) => { if (v != null) out[k] = v; };

  const acc: Record<string, number> = {};
  const set = (o: Record<string, number>, k: string, v: number | null) => { if (v != null) o[k] = v; };
  set(acc, "newDay", newDay);
  set(acc, "newWeek", newWeek);
  set(acc, "newPeriod", newPeriod);
  if (accounts != null && publicOff != null) acc.publicPage = Math.max(0, accounts - publicOff);
  set(acc, "notifying", notifying);
  put("accountsMore", Object.keys(acc).length ? acc : null);
  put("activePeriod", activePeriod);

  put("firstWeek", fw && fw.items.length ? { days: capDays, ...fw } : null);
  put("features", ft && ft.items.length ? { days: capDays, ...ft } : null);
  put("signIn", signIn && Object.keys(signIn).length ? signIn : null);
  put("off", off ? { optOuts: off } : null);

  const together: Record<string, number> = {};
  set(together, "friendships", friendships);
  set(together, "camps", camps);
  set(together, "trades", trades);
  set(together, "votes", votes);
  put("together", Object.keys(together).length ? together : null);
  put("leagues", leagues);
  return out;
}
