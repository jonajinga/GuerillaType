import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { generateGroupName } from "../auth/handle.js";
import { limitUser, readJsonObject } from "./common.js";
import { groupOf, notFound, notOwner, weekOf } from "./groups.js";
import { MAX_LISTED, MAX_RUN_CHARS, MIN_MEMBERS, rankGroups } from "../../../../src/assets/js/social/group-league.js";
import type { Env } from "../env.js";

/* Group against group (release 67; plans/social.md, section 6, 67, and
   plans/boards.md, "Release 67, group against group").

   The league of release 55 with groups in place of people, in one
   league for every group (67.3 A). A group is in it unless its maker
   turns it off (PUT /groups/:id/league; the owner, 23 November 2026,
   social/defaults.ts): a group with no group_league row is on, and a
   row with on_now = 0 is one its maker turned off. Only groups that are
   on, with at least MIN_MEMBERS members (67.1 A), are placed.

   A group's score for the week is the characters its members typed
   correctly in ranked runs this Worker replayed and accepted (POST
   /lb/submit, recordGroupLeagueRun, from the replay's own count),
   divided by all its members, whether they typed or not (67.2 A).
   Nothing a browser claims reaches a score. The week runs from Monday
   00:00 UTC, and the league starts again each Monday.

   What anyone signed in sees: each placed group's generated name, its
   score and its place. Never a member, never a group's size, never one
   person's typing. A group that is off is seen only by its members, on
   Groups, as before.

   A group's name is generated (release 39). Until the group first
   enters the league, its maker may draw a new one (POST
   /groups/:id/name, 67.4 A); from then on it is final, even if the
   league is turned off. A group enters when its maker turns it on, or
   by itself once it reaches MIN_MEMBERS members while on. No route here sends anything to anyone. */

/* At most this many groups are read for one week's league; bounded, as
   every read is. */
const MAX_POOL = 5000;
const NAME_TRIES = 5;

/* A member of a group that is in the league. */
const IN_LEAGUE = `SELECT 1 FROM group_members m LEFT JOIN group_league l ON l.group_id = m.group_id
                    WHERE m.user_id = ?1 AND m.joined = 1 AND COALESCE(l.on_now, 1) = 1`;
/* Everyone in a group that is on, for the deletes below. */
const ALL_IN_LEAGUE = `SELECT m.user_id FROM group_members m LEFT JOIN group_league l ON l.group_id = m.group_id
                        WHERE m.joined = 1 AND COALESCE(l.on_now, 1) = 1`;

/* A ranked run the server replayed and accepted (lb/routes.ts, submit):
   its characters typed correctly count toward this week, only for
   someone in a group in the league. Never costs the run: a failure is
   logged and the run stands. */
export async function recordGroupLeagueRun(env: Env, userId: string, correctChars: number, nowMs = Date.now()): Promise<void> {
  const chars = Math.round(Number(correctChars));
  if (!Number.isFinite(chars) || chars <= 0 || chars > MAX_RUN_CHARS) return;
  try {
    await env.DB.prepare(
      `INSERT INTO group_league_typing (user_id, week, chars, runs)
         SELECT ?1, ?2, ?3, 1 WHERE EXISTS (${IN_LEAGUE})
       ON CONFLICT (user_id, week) DO UPDATE SET chars = chars + excluded.chars, runs = runs + 1`,
    ).bind(userId, weekOf(nowMs), chars).run();
  } catch (e) {
    /* A Worker deployed before its migration has no table yet. */
    console.error("[guerillatype-api] counting a ranked run for the group league failed", e);
  }
}

type Placed = { id: string; name: string; score: number; place: number };

/* This week's league: every group that is on and big enough, with its
   score and place (social/group-league.js, rankGroups). */
async function standings(env: Env, week: string): Promise<Placed[]> {
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.name, COUNT(m.user_id) AS size, COALESCE(SUM(t.chars), 0) AS chars
       FROM friend_groups g
       LEFT JOIN group_league l ON l.group_id = g.id
       JOIN group_members m ON m.group_id = g.id AND m.joined = 1
       LEFT JOIN group_league_typing t ON t.user_id = m.user_id AND t.week = ?1
      WHERE COALESCE(l.on_now, 1) = 1
      GROUP BY g.id
     HAVING COUNT(m.user_id) >= ?2
      ORDER BY COALESCE(NULLIF(l.first_at, ''), g.created_at)
      LIMIT ?3`,
  ).bind(week, MIN_MEMBERS, MAX_POOL).all<{ id: string; name: string; size: number; chars: number }>();
  return rankGroups(results ?? []) as Placed[];
}

/* What GET /groups/league answers, for `me`:
   { week, resetsAt, min, groups: [{ name, score, place, yours? }],
     made: [{ id, name, on, named, enough, place }], version }
   `groups` is the top MAX_LISTED, then any of your own groups placed
   below them. `made` is the groups you made: whether each is on,
   whether its name is final, whether it has enough members, and its
   place this week (null when not placed). No size and no member. */
async function view(env: Env, me: string, nowMs = Date.now()) {
  const week = weekOf(nowMs);
  const resetsAt = new Date(Date.parse(week + "T00:00:00Z") + 7 * DAY_MS).toISOString();
  const placed = await standings(env, week);
  const { results: inRows } = await env.DB.prepare(
    `SELECT group_id FROM group_members WHERE user_id = ? AND joined = 1`,
  ).bind(me).all<{ group_id: string }>();
  const mine = new Set((inRows ?? []).map((r) => r.group_id));
  const groups = placed
    .filter((g, i) => i < MAX_LISTED || mine.has(g.id))
    .map((g) => ({ name: g.name, score: g.score, place: g.place, ...(mine.has(g.id) ? { yours: true } : {}) }));
  const { results: madeRows } = await env.DB.prepare(
    `SELECT g.id, g.name, l.on_now, COALESCE(l.first_at, '') != '' AS entered,
            (SELECT COUNT(*) FROM group_members m WHERE m.group_id = g.id AND m.joined = 1) AS size
       FROM friend_groups g LEFT JOIN group_league l ON l.group_id = g.id
      WHERE g.owner_id = ?
      ORDER BY g.created_at`,
  ).bind(me).all<{ id: string; name: string; on_now: number | null; entered: number; size: number }>();
  const placeOf = new Map(placed.map((g) => [g.id, g.place]));
  const made = (madeRows ?? []).map((g) => {
    const on = g.on_now !== 0;
    return {
      id: g.id, name: g.name, on, named: !!g.entered || (on && g.size >= MIN_MEMBERS),
      enough: g.size >= MIN_MEMBERS, place: placeOf.get(g.id) ?? null,
    };
  });
  return { week, resetsAt, min: MIN_MEMBERS, groups, made, version: 1 };
}

/* GET /groups/league -> view (signed in only, never cached). */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json(await view(env, user.id), request, env);
}

/* The group, for its maker only. */
async function ownGroup(env: Env, id: string, me: string) {
  const g = await groupOf(env, id);
  if (!g) throw notFound();
  if (g.owner_id !== me) throw notOwner();
  return g;
}

/* PUT /groups/:id/league { on } -> view. The maker only. On: the group
   is placed from now on, once it has MIN_MEMBERS members. The first
   time it is on with that many, the group's name becomes final.
   Off: the group is not placed, and the week's typing of its members in
   no other group in the league is deleted at once.

   A row's first_at is when the group entered; "" for a group turned off
   before it ever had enough members to enter, whose name is not final. */
export async function put(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await ownGroup(env, id, user.id);
  const at = nowIso();
  if (body.on) {
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE group_id = ? AND joined = 1`)
      .bind(id).first<{ n: number }>();
    if ((n?.n ?? 0) < MIN_MEMBERS) {
      /* On, as it starts: placed once it has enough members. */
      await env.DB.prepare(`UPDATE group_league SET on_now = 1, at = ? WHERE group_id = ?`).bind(at, id).run();
    } else {
      await env.DB.prepare(
        `INSERT INTO group_league (group_id, on_now, first_at, at) VALUES (?1, 1, ?2, ?2)
         ON CONFLICT (group_id) DO UPDATE SET on_now = 1, at = excluded.at,
           first_at = CASE WHEN group_league.first_at = '' THEN excluded.first_at ELSE group_league.first_at END`,
      ).bind(id, at).run();
    }
  } else {
    await env.DB.batch([
      /* A group that was on without a row (on by default) gets one now,
         off; its name is final if it had entered by its size. */
      env.DB.prepare(
        `INSERT INTO group_league (group_id, on_now, first_at, at)
           VALUES (?1, 0, CASE WHEN (SELECT COUNT(*) FROM group_members WHERE group_id = ?1 AND joined = 1) >= ?3 THEN ?2 ELSE '' END, ?2)
         ON CONFLICT (group_id) DO UPDATE SET on_now = 0, at = excluded.at,
           first_at = CASE WHEN group_league.first_at = '' AND group_league.on_now = 1 THEN excluded.first_at ELSE group_league.first_at END`,
      ).bind(id, at, MIN_MEMBERS),
      env.DB.prepare(
        `DELETE FROM group_league_typing
          WHERE user_id IN (SELECT user_id FROM group_members WHERE group_id = ?1)
            AND user_id NOT IN (${ALL_IN_LEAGUE})`,
      ).bind(id),
    ]);
  }
  return json(await view(env, user.id), request, env);
}

/* POST /groups/:id/name -> view. The maker draws a new generated name,
   until the group first enters the league (67.4 A). */
export async function rename(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await ownGroup(env, id, user.id);
  /* Entered: by its maker (a row), or by itself, on by default and big
     enough to be placed. */
  const ENTERED = `EXISTS (SELECT 1 FROM group_league WHERE group_id = ?1 AND first_at != '')
    OR (NOT EXISTS (SELECT 1 FROM group_league WHERE group_id = ?1 AND on_now = 0)
        AND (SELECT COUNT(*) FROM group_members WHERE group_id = ?1 AND joined = 1) >= ${MIN_MEMBERS})`;
  const entered = await env.DB.prepare(`SELECT 1 WHERE ${ENTERED}`).bind(id).first();
  if (entered) throw new HttpError(409, "named", "The name is final once the group has entered the group league.");
  let name = generateGroupName();
  for (let i = 1; i < NAME_TRIES && name === g.name; i++) name = generateGroupName();
  await env.DB.prepare(
    `UPDATE friend_groups SET name = ?2 WHERE id = ?1 AND NOT (${ENTERED})`,
  ).bind(id, name).run();
  return json(await view(env, user.id), request, env);
}

/* Which of these groups are in the league now, for GET /groups; null
   when that cannot be told (a Worker deployed before its migration),
   and Groups then says nothing of the league. */
export async function leagueOn(env: Env, userId: string): Promise<Set<string> | null> {
  try {
    const { results } = await env.DB.prepare(
      `SELECT m.group_id FROM group_members m LEFT JOIN group_league l ON l.group_id = m.group_id
        WHERE m.user_id = ? AND m.joined = 1 AND COALESCE(l.on_now, 1) = 1`,
    ).bind(userId).all<{ group_id: string }>();
    return new Set((results ?? []).map((r) => r.group_id));
  } catch {
    return null;
  }
}

/* The sweep's part, every hour: a week's typing once the week has
   ended, and the typing of anyone in no group in the league (someone
   who left a group, or was removed, or whose group closed). */
export async function sweepGroupLeague(env: Env, nowMs = Date.now()): Promise<void> {
  await env.DB.prepare(
    `DELETE FROM group_league_typing
      WHERE week < ?
         OR user_id NOT IN (${ALL_IN_LEAGUE})`,
  ).bind(weekOf(nowMs)).run();
}
