import { json } from "../http.js";
import { DAY_MS } from "../crypto.js";
import type { Env } from "../env.js";
import { requireOwner } from "./routes.js";
import { ensureDefaults } from "../social/defaults.js";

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
   is left out of the answer, never sent as 0. */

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

export async function deskInsights(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const now = Date.now();
  const iso = (ms: number) => new Date(now - ms).toISOString();
  const month = iso(30 * DAY_MS), week = iso(7 * DAY_MS), day = iso(DAY_MS);
  /* The first of the 30 days, from its midnight UTC. */
  const firstDay = dayOf(now - (JOIN_DAYS - 1) * DAY_MS);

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
  for (let i = JOIN_DAYS - 1; i >= 0; i--) {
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

  const latest = (...xs: (string | null)[]) => xs.filter((x): x is string => !!x).sort().pop() ?? null;
  return json({
    at: new Date(now).toISOString(),
    accounts: n,
    joined: days,
    active: { day: active?.day ?? 0, week: active?.week ?? 0, month: active?.month ?? 0 },
    totals,
    newest: (newest.results ?? []).map((r) => ({ handle: r.handle, joined: r.created_at.slice(0, 10), synced: latest(r.p, r.a, r.x) })),
  }, request, env);
}
