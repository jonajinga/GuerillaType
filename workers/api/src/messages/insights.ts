import { json } from "../http.js";
import { DAY_MS } from "../crypto.js";
import type { Env } from "../env.js";
import { requireOwner } from "./routes.js";
import { ensureDefaults } from "../social/defaults.js";
import { ensureActiveDays } from "../active-days.js";
import { PERIODS, usage } from "./insights-use.js";

/* The desk's Stats (release 109): how many accounts there are, how
   many joined each day, how many were active, a few totals, and the 50
   newest handles. GET /desk/insights, for the account in OWNER_ACCOUNT
   alone, and 404 to anyone else, as every desk route (requireOwner).

   Nothing here reads an email address or a provider's id: the newest
   accounts are a handle, the day it joined and when it last synced. The
   answer is no-store, as every answer json() makes.

   Active: an account is active in a window when, within it, one of its
   sessions was used (sessions.last_seen_at, written at most every five
   minutes), it synced (profile_blobs, account_blobs and account_texts,
   updated_at), or it sent a ranked run to a board (lb_runs.at). Expired
   and signed-out sessions are deleted, so the count can only miss an
   account, never add one. The windows are the last 24 hours, 7 days and
   30 days, from now.

   Totals are what the tables hold now, so each says its own window where
   the service keeps rows for a time only: lb_runs keeps this ISO week
   and the four before (sweep.ts), a duel is deleted 30 days after it
   began, an open duel 30 days after it closed, and a friend invite code
   is replaced by its owner's next one. A count whose table is missing
   is left out of the answer, never sent as 0.

   retention: the days each account was active, kept 400 days (migration
   0071, active-days.ts), and what they say about people coming back.

   Release 190: ?days=7|30|90|365 (30 when left out or anything else) is
   the period the figures that have a date are counted over, and how
   people use the site (insights-use.ts) is added: new accounts, the
   first week, the features used, the ways in, the switches turned off,
   and what is done together. Each figure is left out when its own
   query fails. */

const JOIN_DAYS = 30;
const NEWEST = 50;

/* Each inbox switch, and whether it is on for an account that never
   saved its choices (social/inbox.ts, DEFAULT_PREFS). */
/* Each switch, and whether it started on before everything did. */
const SWITCHES: [string, boolean][] = [
  ["race", true], ["reactions", false], ["runs", false], ["duels", false],
  ["suggestions", false], ["posts", true], ["boards", false],
];

type Totals = Record<string, number | Record<string, number>>;

/* One count, or null when its table is not there. */
async function count(env: Env, sql: string, ...binds: unknown[]): Promise<number | null> {
  try {
    const r = await env.DB.prepare(sql).bind(...binds).first<{ n: number | null }>();
    return r ? Number(r.n ?? 0) : 0;
  } catch {
    return null;
  }
}

const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/* Retention, from active_days (active-days.ts): do people come back?
   Every figure is one grouped query on the table's indexes; the weeks
   run Monday to Sunday, UTC, the current one counted as far as it has
   gone. Days and weeks with no rows are 0. A cohort with no accounts has
   a share of null, as a week of a cohort not yet reached does. */
const RETENTION_DAYS = 90;
const RETENTION_WEEKS = 13;
const COHORT_WEEKS = 8;
const WEEK_OF = (col: string) => `date(${col}, 'weekday 0', '-6 days')`;

const mondayOf = (ms: number) => dayOf(ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY_MS);
const share = (k: number, n: number) => (n > 0 ? Math.round((k / n) * 10000) / 10000 : null);

async function retention(env: Env, now: number) {
  await ensureActiveDays(env);
  const today = dayOf(now);
  const ago = (d: number) => dayOf(now - d * DAY_MS);
  const monday = mondayOf(now);
  const mondayMs = Date.parse(monday);
  const firstWeek = dayOf(mondayMs - (RETENTION_WEEKS - 1) * 7 * DAY_MS);
  const firstCohort = dayOf(mondayMs - (COHORT_WEEKS - 1) * 7 * DAY_MS);
  /* Joined between `lo` and `hi` days ago, as a range of created_at. */
  const joinedRange = (lo: number, hi: number) => [ago(hi), ago(lo - 1)];
  /* Active on days `a` to `b` (or from `a` on) after the join day. */
  const back = async (lo: number, hi: number, from: number, to: number | null) => {
    const [first, past] = joinedRange(lo, hi);
    const window = to == null
      ? `a.day >= date(substr(u.created_at, 1, 10), '+${from} days')`
      : `a.day BETWEEN date(substr(u.created_at, 1, 10), '+${from} days') AND date(substr(u.created_at, 1, 10), '+${to} days')`;
    const r = await env.DB.prepare(
      `SELECT COUNT(*) AS n,
              COALESCE(SUM(EXISTS (SELECT 1 FROM active_days a WHERE a.user_id = u.id AND ${window})), 0) AS k
         FROM users u WHERE u.created_at >= ? AND u.created_at < ?`,
    ).bind(first, past).first<{ n: number; k: number }>();
    const n = Number(r?.n ?? 0);
    return { n, share: share(Number(r?.k ?? 0), n) };
  };

  const [daily, weekly, perWeek, nextDay, week, after30, cohortSizes, cohortActive] = await Promise.all([
    env.DB.prepare(`SELECT day AS d, COUNT(*) AS n FROM active_days WHERE day >= ? GROUP BY day`)
      .bind(ago(RETENTION_DAYS - 1)).all<{ d: string; n: number }>(),
    env.DB.prepare(
      `SELECT ${WEEK_OF("day")} AS w, COUNT(DISTINCT user_id) AS n FROM active_days WHERE day >= ? GROUP BY w`,
    ).bind(firstWeek).all<{ w: string; n: number }>(),
    env.DB.prepare(
      `SELECT c, COUNT(*) AS people FROM
         (SELECT COUNT(*) AS c FROM active_days WHERE day >= ? GROUP BY user_id) GROUP BY c`,
    ).bind(ago(6)).all<{ c: number; people: number }>(),
    back(2, 31, 1, 1),
    back(8, 37, 1, 7),
    back(31, 120, 30, null),
    env.DB.prepare(
      `SELECT ${WEEK_OF("substr(created_at, 1, 10)")} AS w, COUNT(*) AS n FROM users WHERE created_at >= ? GROUP BY w`,
    ).bind(firstCohort).all<{ w: string; n: number }>(),
    env.DB.prepare(
      `SELECT u.w AS w,
              CAST(ROUND((julianday(${WEEK_OF("a.day")}) - julianday(u.w)) / 7) AS INTEGER) AS k,
              COUNT(DISTINCT u.id) AS n
         FROM (SELECT id, ${WEEK_OF("substr(created_at, 1, 10)")} AS w FROM users WHERE created_at >= ?) u
         JOIN active_days a ON a.user_id = u.id AND a.day >= u.w AND a.day <= date(u.w, '+55 days')
        GROUP BY u.w, k`,
    ).bind(firstCohort).all<{ w: string; k: number; n: number }>(),
  ]);

  const dayN = new Map((daily.results ?? []).map((r) => [r.d, r.n]));
  const weekN = new Map((weekly.results ?? []).map((r) => [r.w, r.n]));
  const dailyOut = [];
  for (let i = RETENTION_DAYS - 1; i >= 0; i--) dailyOut.push({ day: ago(i), n: dayN.get(ago(i)) ?? 0 });
  const weeklyOut = [];
  for (let i = RETENTION_WEEKS - 1; i >= 0; i--) {
    const w = dayOf(mondayMs - i * 7 * DAY_MS);
    weeklyOut.push({ week: w, n: weekN.get(w) ?? 0 });
  }

  /* The median of a histogram of days a person was active. */
  const hist = [...(perWeek.results ?? [])].sort((a, b) => a.c - b.c);
  const people = hist.reduce((t, r) => t + r.people, 0);
  const nth = (i: number) => { let seen = 0; for (const r of hist) { seen += r.people; if (i < seen) return r.c; } return 0; };
  const daysPerWeek = people ? (nth(Math.floor((people - 1) / 2)) + nth(Math.floor(people / 2))) / 2 : null;

  const size = new Map((cohortSizes.results ?? []).map((r) => [r.w, r.n]));
  const reached = new Map<string, number>();
  for (const r of cohortActive.results ?? []) reached.set(`${r.w}/${r.k}`, r.n);
  const cohorts = [];
  for (let i = COHORT_WEEKS - 1; i >= 0; i--) {
    const w = dayOf(mondayMs - i * 7 * DAY_MS);
    const n = size.get(w) ?? 0;
    const shares: (number | null)[] = [];
    for (let k = 0; k < 8; k++) {
      const start = dayOf(Date.parse(w) + k * 7 * DAY_MS);
      shares.push(start > today ? null : share(reached.get(`${w}/${k}`) ?? 0, n));
    }
    cohorts.push({ week: w, n, shares });
  }
  return { daily: dailyOut, weekly: weeklyOut, back: { nextDay, week, after30 }, daysPerWeek, cohorts };
}

export async function deskInsights(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const now = Date.now();
  const asked = Number(new URL(request.url).searchParams.get("days"));
  const period = PERIODS.includes(asked) ? asked : JOIN_DAYS;
  const iso = (ms: number) => new Date(now - ms).toISOString();
  const month = iso(30 * DAY_MS), week = iso(7 * DAY_MS), day = iso(DAY_MS);
  /* The first of the period's days, from its midnight UTC. */
  const firstDay = dayOf(now - (period - 1) * DAY_MS);

  const [accounts, joined, active, newest] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM users`).first<{ n: number }>(),
    env.DB.prepare(
      `SELECT substr(created_at, 1, 10) AS d, COUNT(*) AS n FROM users WHERE created_at >= ? GROUP BY d`,
    ).bind(firstDay).all<{ d: string; n: number }>(),
    env.DB.prepare(
      `WITH seen AS (
         SELECT user_id, MAX(t) AS t FROM (
           SELECT user_id, last_seen_at AS t FROM sessions WHERE last_seen_at >= ?1
           UNION ALL SELECT user_id, updated_at FROM profile_blobs WHERE updated_at >= ?1
           UNION ALL SELECT user_id, updated_at FROM account_blobs WHERE updated_at >= ?1
           UNION ALL SELECT user_id, updated_at FROM account_texts WHERE updated_at >= ?1
           UNION ALL SELECT user_id, at FROM lb_runs WHERE at >= ?1
         ) GROUP BY user_id)
       SELECT COALESCE(SUM(t >= ?2), 0) AS day, COALESCE(SUM(t >= ?3), 0) AS week, COUNT(*) AS month FROM seen`,
    ).bind(month, day, week).first<{ day: number; week: number; month: number }>(),
    env.DB.prepare(
      `SELECT u.handle, u.created_at,
              (SELECT MAX(updated_at) FROM profile_blobs WHERE user_id = u.id) AS p,
              (SELECT MAX(updated_at) FROM account_blobs WHERE user_id = u.id) AS a,
              (SELECT MAX(updated_at) FROM account_texts WHERE user_id = u.id) AS x
         FROM users u ORDER BY u.created_at DESC, u.handle LIMIT ${NEWEST}`,
    ).all<{ handle: string; created_at: string; p: string | null; a: string | null; x: string | null }>(),
  ]);

  const byDay = new Map((joined.results ?? []).map((r) => [r.d, r.n]));
  const days = [];
  for (let i = period - 1; i >= 0; i--) {
    const d = dayOf(now - i * DAY_MS);
    days.push({ day: d, n: byDay.get(d) ?? 0 });
  }

  const n = accounts?.n ?? 0;
  /* Every switch starts on since 23 November 2026 (social/defaults.ts):
     one is off for an account that saved it off, where a saved off of
     a switch that used to start off counts only in a row written since. */
  const switchCols = SWITCHES.map(([k, on]) => (on
    ? `SUM(${k} = 0) AS ${k}`
    : `SUM(${k} = 0 AND EXISTS (SELECT 1 FROM prefs_written pw WHERE pw.user_id = inbox_prefs.user_id AND pw.what = 'inbox')) AS ${k}`)).join(", ");
  await ensureDefaults(env).catch(() => {});
  const [runs, duels, openDuels, groups, invitesUsed, pushDevices, boardVotes, prefs] = await Promise.all([
    count(env, `SELECT COUNT(*) AS n FROM lb_runs`),
    count(env, `SELECT COUNT(*) AS n FROM duels WHERE created_at >= ?`, month),
    count(env, `SELECT COUNT(*) AS n FROM open_duels WHERE created_at >= ?`, month),
    count(env, `SELECT COUNT(*) AS n FROM friend_groups`),
    count(env, `SELECT SUM(uses) AS n FROM friend_invites`),
    count(env, `SELECT COUNT(*) AS n FROM push_devices`),
    count(env, `SELECT COUNT(*) AS n FROM board_votes`),
    env.DB.prepare(`SELECT COUNT(*) AS saved, ${switchCols} FROM inbox_prefs`).first<Record<string, number | null>>().catch(() => null),
  ]);
  const totals: Totals = {};
  const put = (k: string, v: number | null) => { if (v != null) totals[k] = v; };
  put("runs", runs);
  put("duels", duels);
  put("openDuels", openDuels);
  put("groups", groups);
  put("invitesUsed", invitesUsed);
  put("pushDevices", pushDevices);
  put("boardVotes", boardVotes);
  if (prefs) {
    /* Every switch is on for every account but those that saved it off. */
    const inbox: Record<string, number> = {};
    for (const [k] of SWITCHES) inbox[k] = Math.max(0, n - Number(prefs[k] ?? 0));
    totals.inbox = inbox;
  }

  const retentionOut = await retention(env, now).catch(() => null);
  const use = await usage(env, now, period).catch(() => ({ days: period }) as Record<string, unknown>);
  if (prefs) {
    /* The switches turned off, as a count of accounts each. */
    const inbox: Record<string, number> = {};
    for (const [k] of SWITCHES) inbox[k] = Number(prefs[k] ?? 0);
    use.off = { ...((use.off as object) || {}), inbox };
  }
  if (Number.isFinite(use.leagues)) totals.leagues = use.leagues as number;
  delete use.leagues;
  const latest = (...xs: (string | null)[]) => xs.filter((x): x is string => !!x).sort().pop() ?? null;
  return json({
    at: new Date(now).toISOString(),
    accounts: n,
    joined: days,
    active: { day: active?.day ?? 0, week: active?.week ?? 0, month: active?.month ?? 0 },
    totals,
    ...(retentionOut ? { retention: retentionOut } : {}),
    ...use,
    newest: (newest.results ?? []).map((r) => ({ handle: r.handle, joined: r.created_at.slice(0, 10), synced: latest(r.p, r.a, r.x) })),
  }, request, env);
}
