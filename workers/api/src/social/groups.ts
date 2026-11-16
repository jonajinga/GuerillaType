import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken } from "../crypto.js";
import { generateGroupName } from "../auth/handle.js";
import { limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, putAsk, spendSend } from "./inbox.js";
import { picturesFor } from "./pictures.js";
import { closeStatements, leaveStatements } from "./group-games.js";
import { bracketStatus } from "./bracket.js";
import { relayStatus } from "./relay.js";
import { leagueOn } from "./group-league.js";
import { bossSummary, dropBossParts, dropGroupBoss } from "./shared-boss.js";
import type { Env } from "../env.js";

/* Small friend groups (release 39; plans/boards.md, F7, F8 and Groups
   first). They live under Compete on the site.

   A person makes a group; the Worker names it with two words, as it
   names handles, so nobody types a name. The maker invites friends one
   at a time; an invitation costs one of the day's 20 sends (Limits),
   shared with race notices, reactions and phrases. An invited friend
   joins or declines on the Groups page. Members see each other's
   handles and time typed this week (F8), and nothing else. Anyone may
   leave; the maker may remove a member or close the group, which
   deletes it.

   Time typed this week is reported by each member's own device, once a
   week's total changes, and is kept only while the member is in a group
   (week_time). Weeks run Monday to Sunday in UTC. The sweep deletes a
   week's time two weeks after the week began. */

export const MAX_MEMBERS = 8;      // the maker included
export const MAX_GROUPS = 5;       // groups one person is in, made or joined
export const MAX_MADE = 3;         // groups one person has made
const WEEK_SECS = 7 * 24 * 3600;
export const WEEK_TIME_KEEP_DAYS = 14;

/* The Monday of the UTC week that holds `ms`, as YYYY-MM-DD. */
export function weekOf(ms = Date.now()): string {
  const d = new Date(ms);
  const back = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back)).toISOString().slice(0, 10);
}

export const notFound = () => new HttpError(404, "not_found", "That group is gone.");
export const notOwner = () => new HttpError(403, "not_owner", "Only the person who made the group can do that.");

export async function groupOf(env: Env, id: string) {
  return env.DB.prepare(`SELECT id, name, owner_id FROM friend_groups WHERE id = ?`)
    .bind(id).first<{ id: string; name: string; owner_id: string }>();
}

export async function groupsIn(env: Env, userId: string): Promise<number> {
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE user_id = ? AND joined = 1`)
    .bind(userId).first<{ n: number }>();
  return r?.n ?? 0;
}

/* GET /groups -> { groups, invites, week }

   groups: [{ id, name, mine, league, bracket, relay, members: [{ handle, secs, me }], invited: [handle],
   boss, bossWins }] (`invited` only for the maker; `boss` and `bossWins`, release 69, as
   social/shared-boss.ts bossSummary has them); invites: [{ id, name, from }]. A
   member whom the viewer has blocked, or who has blocked the viewer, is
   left out. `league` is whether the group is in the group league
   (release 67, social/group-league.ts), left out when that cannot be
   told. `bracket` and `relay` (release 68, social/bracket.ts and
   relay.ts) say where the group's latest stands for you: "none",
   "turn", "open" or "ended". */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const week = weekOf();
  const rows = await env.DB.prepare(
    `SELECT g.id, g.name, g.owner_id, m.joined, o.handle AS owner_handle
       FROM group_members m
       JOIN friend_groups g ON g.id = m.group_id
       JOIN users o ON o.id = g.owner_id
      WHERE m.user_id = ?
      ORDER BY g.created_at`,
  ).bind(user.id).all<any>();
  const groups = [];
  const invites = [];
  const inLeague = await leagueOn(env, user.id);
  for (const g of rows.results ?? []) {
    if (!g.joined) {
      if (!(await blockedEitherWay(env, user.id, g.owner_id))) invites.push({ id: g.id, name: g.name, from: g.owner_handle });
      continue;
    }
    const people = await env.DB.prepare(
      `SELECT u.id, u.handle, m.joined, COALESCE(w.secs, 0) AS secs
         FROM group_members m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN week_time w ON w.user_id = m.user_id AND w.week = ?
        WHERE m.group_id = ?
          AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ? AND b.blocked_id = m.user_id)
                                                    OR (b.user_id = m.user_id AND b.blocked_id = ?))
        ORDER BY secs DESC, u.handle`,
    ).bind(week, g.id, user.id, user.id).all<any>();
    const mine = g.owner_id === user.id;
    const all = people.results ?? [];
    /* Each member's picture as you may see it: a friend's always, anyone
       else's only while their public page is on (social/pictures.ts). */
    const pics = await picturesFor(env, user.id, all.filter((p) => p.joined).map((p) => p.handle));
    /* The group's boss and its marks (release 69). */
    const boss = await bossSummary(env, g.id);
    groups.push({
      id: g.id, name: g.name, mine,
      ...(inLeague ? { league: inLeague.has(g.id) } : {}),
      bracket: await bracketStatus(env, g.id, user.id),
      relay: await relayStatus(env, g.id, user.id),
      members: all.filter((p) => p.joined).map((p) => ({ handle: p.handle, pic: pics.get(p.handle) ?? null, secs: p.secs, me: p.id === user.id })),
      ...(mine ? { invited: all.filter((p) => !p.joined).map((p) => p.handle) } : {}),
      ...(boss ? { boss: boss.boss, bossWins: boss.wins } : {}),
    });
  }
  return json({ groups, invites, week }, request, env);
}

/* POST /groups -> { id, name }: a new group, with its maker in it. */
export async function create(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const made = await env.DB.prepare(`SELECT COUNT(*) AS n FROM friend_groups WHERE owner_id = ?`)
    .bind(user.id).first<{ n: number }>();
  if ((made?.n ?? 0) >= MAX_MADE) throw new HttpError(409, "too_many", `You can make up to ${MAX_MADE} groups. Close one to make another.`);
  if ((await groupsIn(env, user.id)) >= MAX_GROUPS) throw new HttpError(409, "too_many", `You can be in up to ${MAX_GROUPS} groups. Leave one to make another.`);
  const id = randomToken(12);
  const name = generateGroupName();
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES (?, ?, ?, ?)`).bind(id, name, user.id, at),
    env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)`).bind(id, user.id, at),
  ]);
  return json({ id, name }, request, env);
}

/* DELETE /groups/:id -> { ok }: the maker closes the group, and it is
   deleted with its members and invitations. Anyone else leaves it. */
export async function close(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, id);
  if (!g) return json({ ok: true }, request, env);
  if (g.owner_id === user.id) {
    /* Its races and their runs go with it (release 41e), and its
       readings with their progress and its marks (release 66), and its
       brackets and relays (release 68), and its boss, the damage done to
       it and its marks (release 69). */
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM group_reading_progress WHERE reading_id IN (SELECT id FROM group_readings WHERE group_id = ?)`).bind(id),
      env.DB.prepare(`DELETE FROM group_readings WHERE group_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM group_race_runs WHERE race_id IN (SELECT id FROM group_races WHERE group_id = ?)`).bind(id),
      env.DB.prepare(`DELETE FROM group_races WHERE group_id = ?`).bind(id),
      ...closeStatements(env, id),
      ...dropGroupBoss(env, id),
      env.DB.prepare(`DELETE FROM group_members WHERE group_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM friend_groups WHERE id = ?`).bind(id),
    ]);
  } else {
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM group_members WHERE group_id = ? AND user_id = ?`).bind(id, user.id),
      dropRaceRuns(env, id, user.id),
      dropReadingProgress(env, id, user.id),
      ...leaveStatements(env, user.id, "= ?", id),
      dropBossParts(env, id, user.id),
    ]);
  }
  await dropIdleTime(env, user.id);
  return json({ ok: true }, request, env);
}

/* POST /groups/:id/invite { to } -> { ok }: the maker invites a friend. */
export async function invite(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const g = await groupOf(env, id);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (!target || target === user.id || !(await areFriends(env, user.id, target)) || (await blockedEitherWay(env, user.id, target))) {
    throw new HttpError(404, "not_friend", "You can invite only a friend.");
  }
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?`).bind(id).first<{ n: number }>();
  const there = await env.DB.prepare(`SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?`).bind(id, target).first();
  if (there) return json({ ok: true }, request, env);
  if ((n?.n ?? 0) >= MAX_MEMBERS) throw new HttpError(409, "full", `A group holds up to ${MAX_MEMBERS} people, invitations included.`);
  await spendSend(env, user.id);
  await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 0, ?) ON CONFLICT DO NOTHING`)
    .bind(id, target, nowIso()).run();
  await putAsk(env, target, user.id, "group_invite", { name: g.name }, id);
  return json({ ok: true }, request, env);
}

/* POST /groups/:id/join -> { ok }: an invited friend joins. */
export async function join(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, id);
  const row = g && await env.DB.prepare(`SELECT joined FROM group_members WHERE group_id = ? AND user_id = ?`)
    .bind(id, user.id).first<{ joined: number }>();
  if (!g || !row || (await blockedEitherWay(env, user.id, g.owner_id))) throw notFound();
  if (row.joined) return json({ ok: true }, request, env);
  if ((await groupsIn(env, user.id)) >= MAX_GROUPS) throw new HttpError(409, "too_many", `You can be in up to ${MAX_GROUPS} groups. Leave one to join another.`);
  await env.DB.prepare(`UPDATE group_members SET joined = 1, at = ? WHERE group_id = ? AND user_id = ?`)
    .bind(nowIso(), id, user.id).run();
  return json({ ok: true }, request, env);
}

/* DELETE /groups/:id/members/:handle -> { ok } (idempotent): the maker
   removes a member or takes back an invitation. */
export async function removeMember(request: Request, env: Env, ctx: ExecutionContext, id: string, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, id);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  const target = await userIdByHandle(env, handle);
  if (!target || target === user.id) return json({ ok: true }, request, env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM group_members WHERE group_id = ? AND user_id = ?`).bind(id, target),
    dropRaceRuns(env, id, target),
    dropReadingProgress(env, id, target),
    ...leaveStatements(env, target, "= ?", id),
    dropBossParts(env, id, target),
  ]);
  await dropIdleTime(env, target);
  return json({ ok: true }, request, env);
}

/* PUT /groups/time { secs } -> { ok, kept }: this week's time typed, as
   the device counts it. Kept only for someone in a group. */
export async function putTime(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const secs = body.secs;
  if (typeof secs !== "number" || !Number.isFinite(secs) || secs < 0) throw new HttpError(400, "bad_time", "That is not a length of time.");
  if ((await groupsIn(env, user.id)) === 0) return json({ ok: true, kept: false }, request, env);
  await env.DB.prepare(
    `INSERT INTO week_time (user_id, week, secs, at) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, week) DO UPDATE SET secs = excluded.secs, at = excluded.at`,
  ).bind(user.id, weekOf(), Math.min(Math.round(secs), WEEK_SECS), nowIso()).run();
  return json({ ok: true, kept: true }, request, env);
}

/* A member's runs in a group's races go when they leave it or are
   removed (release 41e, social/group-races.ts). */
const dropRaceRuns = (env: Env, groupId: string, userId: string) =>
  env.DB.prepare(`DELETE FROM group_race_runs WHERE user_id = ? AND race_id IN (SELECT id FROM group_races WHERE group_id = ?)`)
    .bind(userId, groupId);

/* A member's place in a group's readings goes when they leave it or are
   removed (release 66, social/group-readings.ts). The rest may then
   finish without them, which the next read of the readings sees. */
const dropReadingProgress = (env: Env, groupId: string, userId: string) =>
  env.DB.prepare(`DELETE FROM group_reading_progress WHERE user_id = ? AND reading_id IN (SELECT id FROM group_readings WHERE group_id = ?)`)
    .bind(userId, groupId);

/* Someone in no group keeps no week's time. */
async function dropIdleTime(env: Env, userId: string): Promise<void> {
  if ((await groupsIn(env, userId)) > 0) return;
  await env.DB.prepare(`DELETE FROM week_time WHERE user_id = ?`).bind(userId).run();
}

export const weekTimeCutoff = () => weekOf(Date.now() - WEEK_TIME_KEEP_DAYS * DAY_MS);
