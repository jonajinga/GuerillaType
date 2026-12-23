import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken } from "../crypto.js";
import { pushStored } from "../push/send.js";
import { generateGroupName } from "../auth/handle.js";
import { limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, putAsk, spendSend } from "./inbox.js";
import { picturesFor } from "./pictures.js";
import { closeStatements, leaveStatements } from "./group-games.js";
import { bracketStatus } from "./bracket.js";
import { relayStatus } from "./relay.js";
import { leagueOn } from "./group-league.js";
import { bossSummary, dropBossParts, dropGroupBoss } from "./shared-boss.js";
import { FIRE_CREATE, closeFires, fireFor } from "./camp-fire.js";
import { notOptedOut, optedOut, setOptOut } from "./defaults.js";
import { MAX_WEEK_RUNS, MAX_WPM, campColor, campTotals, isCampColor } from "../../../../src/assets/js/social/camps.js";
import type { Env } from "../env.js";

/* Small friend groups (release 39; plans/boards.md, F7, F8 and Groups
   first). They live under Compete on the site.

   A person makes a group; the Worker names it with two words, as it
   names handles, so nobody types a name. The maker invites friends one
   at a time; an invitation costs one of the day's 20 sends (Limits),
   shared with race notices, reactions and phrases. An invited friend
   joins or declines on the Groups page. Members see each other's
   handles, and the camp's minutes this week, which are added up. Anyone may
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

export const notFound = () => new HttpError(404, "not_found", "That camp is gone.");
export const notOwner = () => new HttpError(403, "not_owner", "Only the person who made the camp can do that.");

/* Camps (plans/guerrilla-theme.md, item 7; migration 0070;
   src/assets/js/social/camps.js). Friend groups are called camps on the
   site from this release; the tables and routes keep their names.

   camp_colors: a camp's color, one of the bandana colors, set by its
   maker; a camp with no row has the color the site picks from its id.
   camp_week: the runs and the best run of a member's week, as their
   browser counts them, beside week_time's time typed, and kept as long.
   A member who turns off "Count me in camp totals" (opt_outs, what =
   'camp_totals') keeps no row in either week table.

   Both are additive, and made on first use as well as by migration
   0070, so a Worker deployed before the migration runs answers as it
   should. */
const CAMPS_CREATE = [
  `CREATE TABLE IF NOT EXISTS camp_colors (
    group_id TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
    color TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS camp_week (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week TEXT NOT NULL, runs INTEGER NOT NULL, best_wpm REAL, at TEXT NOT NULL,
    PRIMARY KEY (user_id, week)) WITHOUT ROWID`,
  FIRE_CREATE,
];
let campsMade = false;
export async function ensureCamps(env: Env): Promise<void> {
  if (campsMade) return;
  await env.DB.batch(CAMPS_CREATE.map((q) => env.DB.prepare(q)));
  campsMade = true;
}

export async function groupOf(env: Env, id: string) {
  return env.DB.prepare(`SELECT id, name, owner_id FROM friend_groups WHERE id = ?`)
    .bind(id).first<{ id: string; name: string; owner_id: string }>();
}

export async function groupsIn(env: Env, userId: string): Promise<number> {
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE user_id = ? AND joined = 1`)
    .bind(userId).first<{ n: number }>();
  return r?.n ?? 0;
}

/* GET /groups -> { groups, invites, week, counting }

   groups: [{ id, name, mine, color, totals, fire, league, bracket, relay, members: [{ handle, secs, me }], invited: [handle],
   boss, bossWins }] (`invited` only for the maker; `boss` and `bossWins`, release 69, as
   social/shared-boss.ts bossSummary has them); invites: [{ id, name, from }]. A
   member whom the viewer has blocked, or who has blocked the viewer, is
   left out. `league` is whether the group is in the group league
   (release 67, social/group-league.ts), left out when that cannot be
   told. `bracket` and `relay` (release 68, social/bracket.ts and
   relay.ts) say where the group's latest stands for you: "none",
   "turn", "open" or "ended".

   Camps (release camps): `color` is the camp's bandana color, chosen or
   the site's pick; `totals` is the camp's week, { secs, runs, best },
   added up over its members who count (camps.js, campTotals), with no
   member named; `fire` is { mins, goal, lit, founded } (social/
   camp-fire.ts). Both are the same whoever in the camp looks. `secs` is
   the viewer's own and null for everyone else: nobody is shown another
   member's minutes. `counting` says whether the viewer counts. Members come in codename
   order, never by time. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureCamps(env);
  /* Whether the viewer counts (and opt_outs made, which the members'
     read below asks). */
  const counting = !(await optedOut(env, user.id, "camp_totals"));
  const week = weekOf(), before = weekOf(Date.now() - 7 * DAY_MS);
  const rows = await env.DB.prepare(
    `SELECT g.id, g.name, g.owner_id, m.joined, o.handle AS owner_handle, cc.color,
            g.created_at, cf.weeks_lit, cf.w1, cf.w2, cf.w3, cf.w4
       FROM group_members m
       JOIN friend_groups g ON g.id = m.group_id
       JOIN users o ON o.id = g.owner_id
       LEFT JOIN camp_colors cc ON cc.group_id = g.id
       LEFT JOIN camp_fire cf ON cf.group_id = g.id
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
      `SELECT u.id, u.handle, m.joined, COALESCE(w.secs, 0) AS secs, COALESCE(lw.secs, 0) AS before, cw.runs, cw.best_wpm,
              EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ? AND b.blocked_id = m.user_id)
                                                OR (b.user_id = m.user_id AND b.blocked_id = ?)) AS blocked,
              (${notOptedOut("m.user_id", "camp_totals")}) AS counts
         FROM group_members m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN week_time w ON w.user_id = m.user_id AND w.week = ?
         LEFT JOIN week_time lw ON lw.user_id = m.user_id AND lw.week = ?
         LEFT JOIN camp_week cw ON cw.user_id = m.user_id AND cw.week = ?
        WHERE m.group_id = ?
        ORDER BY u.handle`,
    ).bind(user.id, user.id, week, before, week, g.id).all<any>();
    const mine = g.owner_id === user.id;
    /* Everyone counts in the camp's own numbers; a member either has
       blocked is left out of the list. */
    const everyone = people.results ?? [], all = everyone.filter((p) => !p.blocked);
    /* Each member's picture as you may see it: a friend's always, anyone
       else's only while their public page is on (social/pictures.ts). */
    const pics = await picturesFor(env, user.id, all.filter((p) => p.joined).map((p) => p.handle));
    /* The group's boss and its marks (release 69). */
    const boss = await bossSummary(env, g.id);
    /* The camp's week: its members who count, added up, nobody named. */
    const counted = everyone.filter((p) => p.joined && p.counts);
    const totals = campTotals(counted.map((p) => ({ secs: p.secs, runs: p.runs, best: p.best_wpm })));
    groups.push({
      id: g.id, name: g.name, mine, color: campColor(g.id, g.color), totals, fire: fireFor(g, counted),
      ...(inLeague ? { league: inLeague.has(g.id) } : {}),
      bracket: await bracketStatus(env, g.id, user.id),
      relay: await relayStatus(env, g.id, user.id),
      members: all.filter((p) => p.joined).map((p) => ({ handle: p.handle, pic: pics.get(p.handle) ?? null, secs: p.counts && p.id === user.id ? p.secs : null, me: p.id === user.id })),
      ...(mine ? { invited: all.filter((p) => !p.joined).map((p) => p.handle) } : {}),
      ...(boss ? { boss: boss.boss, bossWins: boss.wins } : {}),
    });
  }
  return json({ groups, invites, week, counting }, request, env);
}

/* POST /groups -> { id, name }: a new group, with its maker in it. */
export async function create(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const made = await env.DB.prepare(`SELECT COUNT(*) AS n FROM friend_groups WHERE owner_id = ?`)
    .bind(user.id).first<{ n: number }>();
  if ((made?.n ?? 0) >= MAX_MADE) throw new HttpError(409, "too_many", `You can make up to ${MAX_MADE} camps. Close one to make another.`);
  if ((await groupsIn(env, user.id)) >= MAX_GROUPS) throw new HttpError(409, "too_many", `You can be in up to ${MAX_GROUPS} camps. Leave one to make another.`);
  const id = randomToken(12);
  const name = generateGroupName();
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES (?, ?, ?, ?)`).bind(id, name, user.id, at),
    env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)`).bind(id, user.id, at),
  ]);
  return json({ id, name }, request, env);
}

/* DELETE /groups/:id -> { ok, to? }: anyone leaves the camp. The person
   who keeps it leaves too, with ?pass=1, and it goes to another member
   first (passOnStatements); `to` is who. With nobody else joined there
   is nobody to pass it to, and the keeper closes it: it is deleted with
   its invitations. A camp that others are in cannot be closed. A page
   from before that rule asks without ?pass=1, having said "closes for
   everyone", so it is refused and told, and nothing is done. */
export async function close(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, id);
  if (!g) return json({ ok: true }, request, env);
  const others = g.owner_id === user.id && !!(await env.DB.prepare(
    `SELECT 1 FROM group_members WHERE group_id = ? AND user_id != ? AND joined = 1 LIMIT 1`).bind(id, user.id).first());
  let to: string | undefined;
  if (others) {
    if (new URL(request.url).searchParams.get("pass") !== "1") {
      throw new HttpError(409, "not_alone", "Others are in this camp, so it stays. Reload the page to leave it and pass it on.");
    }
    /* First the camp changes hands, then the person leaves it as any
       member does. Should the second part fail, they are still in it,
       and can press again. */
    await env.DB.batch(passOnStatements(env, user.id, id));
    const now = await env.DB.prepare(`SELECT g.owner_id, u.handle FROM friend_groups g JOIN users u ON u.id = g.owner_id WHERE g.id = ?`)
      .bind(id).first<{ owner_id: string; handle: string }>();
    /* The others all left in that moment. */
    if (!now || now.owner_id === user.id) throw new HttpError(409, "changed", "The camp changed just now. Reload the page and try again.");
    to = now.handle;
    ctx.waitUntil(tellKeepers(env, [id]));
  }
  if (g.owner_id === user.id && !others) {
    /* Its races and their runs go with it (release 41e), and its
       readings with their progress and its marks (release 66), and its
       brackets and relays (release 68), and its boss, the damage done to
       it and its marks (release 69), and its color and its fire (camps). */
    await ensureCamps(env);
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM camp_colors WHERE group_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM camp_fire WHERE group_id = ?`).bind(id),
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
  return json({ ok: true, ...(to ? { to } : {}) }, request, env);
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
  if ((n?.n ?? 0) >= MAX_MEMBERS) throw new HttpError(409, "full", `A camp holds up to ${MAX_MEMBERS} people, invitations included.`);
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
  if ((await groupsIn(env, user.id)) >= MAX_GROUPS) throw new HttpError(409, "too_many", `You can be in up to ${MAX_GROUPS} camps. Leave one to join another.`);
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

/* PUT /groups/time { secs, runs?, best?, week? } -> { ok, kept }: a
   week's time typed, as the device counts it, and (camps) its runs and
   the speed of its best run in wpm (camps.js, memberWeek). Kept only for
   someone in a camp who has not turned off "Count me in camp totals";
   a browser from before camps sends secs alone, and keeps no runs.

   `week` is the Monday the browser counted from, by its own clock, which
   is up to 14 hours from this one: without it, this service's week. What
   is kept only grows, so that a second device or a late send never
   takes anything from a week. */
export async function putTime(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const secs = body.secs;
  if (typeof secs !== "number" || !Number.isFinite(secs) || secs < 0) throw new HttpError(400, "bad_time", "That is not a length of time.");
  const runs = body.runs;
  if (runs !== undefined && (typeof runs !== "number" || !Number.isInteger(runs) || runs < 0)) throw new HttpError(400, "bad_runs", "That is not a count of runs.");
  const best = body.best;
  if (best !== undefined && best !== null && (typeof best !== "number" || !Number.isFinite(best) || best <= 0)) throw new HttpError(400, "bad_best", "That is not a speed.");
  const near = [-14, 0, 14].map((h) => weekOf(Date.now() + h * 3600_000));
  if (body.week !== undefined && !near.includes(body.week as string)) throw new HttpError(400, "bad_week", "That week is not this one. Check this device's date, then try again.");
  if ((await groupsIn(env, user.id)) === 0) return json({ ok: true, kept: false }, request, env);
  if (await optedOut(env, user.id, "camp_totals")) return json({ ok: true, kept: false }, request, env);
  await ensureCamps(env);
  const week = (body.week as string | undefined) ?? weekOf(), at = nowIso();
  const writes = [env.DB.prepare(
    `INSERT INTO week_time (user_id, week, secs, at) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, week) DO UPDATE SET secs = excluded.secs, at = excluded.at
       WHERE excluded.secs > secs`,
  ).bind(user.id, week, Math.min(Math.round(secs), WEEK_SECS), at)];
  if (typeof runs === "number") {
    const b = typeof best === "number" ? Math.round(Math.min(best, MAX_WPM) * 10) / 10 : null;
    writes.push(env.DB.prepare(
      `INSERT INTO camp_week (user_id, week, runs, best_wpm, at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id, week) DO UPDATE SET runs = MAX(runs, excluded.runs), at = excluded.at,
         best_wpm = CASE WHEN best_wpm IS NULL OR excluded.best_wpm > best_wpm THEN excluded.best_wpm ELSE best_wpm END
       WHERE excluded.runs > runs OR excluded.best_wpm > IFNULL(best_wpm, 0)`,
    ).bind(user.id, week, Math.min(runs, MAX_WEEK_RUNS), b, at));
  }
  await env.DB.batch(writes);
  return json({ ok: true, kept: true }, request, env);
}

/* PUT /groups/:id/color { color } -> { ok, color }: the camp's maker
   chooses its banner's color, one of the bandana colors (camps.js). */
export async function putColor(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (!isCampColor(body.color)) throw new HttpError(400, "bad_color", "Choose a color from the list.");
  const g = await groupOf(env, id);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  await ensureCamps(env);
  await env.DB.prepare(
    `INSERT INTO camp_colors (group_id, color, at) VALUES (?, ?, ?)
     ON CONFLICT (group_id) DO UPDATE SET color = excluded.color, at = excluded.at`,
  ).bind(id, body.color, nowIso()).run();
  return json({ ok: true, color: body.color }, request, env);
}

/* PUT /groups/counting { on } -> { ok, on }: "Count me in camp totals",
   on unless turned off (everything on, the owner, 23 November 2026).
   Off deletes the week's time and runs this account kept for its
   camps, and keeps none until it is on again; the browser then sends
   them on its next visit to Camps. */
export async function putCounting(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await optedOut(env, user.id, "camp_totals");
  await ensureCamps(env);
  await env.DB.batch([
    setOptOut(env, user.id, "camp_totals", !body.on),
    ...(body.on ? [] : [
      env.DB.prepare(`DELETE FROM week_time WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`DELETE FROM camp_week WHERE user_id = ?`).bind(user.id),
    ]),
  ]);
  return json({ ok: true, on: body.on }, request, env);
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

/* Someone in no camp keeps no week's time, and no week's runs. */
async function dropIdleTime(env: Env, userId: string): Promise<void> {
  if ((await groupsIn(env, userId)) > 0) return;
  await ensureCamps(env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM week_time WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`DELETE FROM camp_week WHERE user_id = ?`).bind(userId),
  ]);
}

/* What a deleted account leaves to the others of the camps it made
   (auth/routes.ts deleteAccount): these go in its batch, before the row
   in users, whose cascade would otherwise take each camp it keeps and
   every race, book, bracket, and relay it started. No reads first, so
   the whole of it is one transaction.

   The camp goes to another joined member: one who typed this week or
   last first, then the one longest in it. Someone who has blocked a
   member, or is blocked by one, is passed over unless everyone is. A
   camp with nobody else joined goes with the account. The new keeper may
   then keep more than MAX_MADE or be in more than MAX_GROUPS; only
   making or joining one counts them.

   With `only`, that one camp alone: its keeper is leaving it (close). */
export function passOnStatements(env: Env, userId: string, only: string | null = null): D1PreparedStatement[] {
  const next = `(
       SELECT m.user_id FROM group_members m
        WHERE m.group_id = friend_groups.id AND m.joined = 1 AND m.user_id != ?1
        ORDER BY
          EXISTS (SELECT 1 FROM group_members o JOIN blocks b
                     ON (b.user_id = m.user_id AND b.blocked_id = o.user_id) OR (b.user_id = o.user_id AND b.blocked_id = m.user_id)
                   WHERE o.group_id = m.group_id AND o.joined = 1 AND o.user_id NOT IN (m.user_id, ?1)),
          NOT EXISTS (SELECT 1 FROM week_time w WHERE w.user_id = m.user_id AND w.secs > 0 AND w.week IN (?2, ?3)),
          m.at, m.user_id
        LIMIT 1)`;
  /* First a line in the inbox of whoever is next, while the camp still
     says whose it was; it stands once the camp is theirs. */
  const told = env.DB.prepare(
    `INSERT INTO notices (id, user_id, from_id, kind, data, ref, at)
     SELECT lower(hex(randomblob(8))), heir, heir, 'camp_keeper', json_object('name', name), id, ?5
       FROM (SELECT id, name, ${next} AS heir FROM friend_groups WHERE owner_id = ?1 AND (?4 IS NULL OR id = ?4))
      WHERE heir IS NOT NULL`,
  ).bind(userId, weekOf(), weekOf(Date.now() - 7 * DAY_MS), only, nowIso());
  const heir = env.DB.prepare(
    `UPDATE friend_groups SET owner_id = ${next}
     WHERE owner_id = ?1 AND (?4 IS NULL OR id = ?4)
       AND EXISTS (SELECT 1 FROM group_members x WHERE x.group_id = friend_groups.id AND x.joined = 1 AND x.user_id != ?1)`,
  ).bind(userId, weekOf(), weekOf(Date.now() - 7 * DAY_MS), only);
  /* What the person started, in any camp that stays, is the keeper's. */
  const started = ["group_races", "group_readings", "brackets", "relays"].map((t) => env.DB.prepare(
    `UPDATE ${t} SET starter_id = (SELECT g.owner_id FROM friend_groups g WHERE g.id = ${t}.group_id)
      WHERE starter_id = ?1 AND (?2 IS NULL OR group_id = ?2) AND EXISTS (SELECT 1 FROM friend_groups g WHERE g.id = ${t}.group_id AND g.owner_id != ?1)`,
  ).bind(userId, only));
  /* And the others' notices of them, which name who sent them and would
     go with that account: they are the keeper's too, except to someone
     who has blocked the keeper or is blocked by them. */
  const notices = ([["group_invite", "friend_groups", "id"], ["group_race", "group_races", "group_id"], ["bracket", "brackets", "group_id"], ["relay", "relays", "group_id"]] as const)
    .map(([kind, t, col]) => {
      const keeper = `(SELECT g.owner_id FROM ${t} t JOIN friend_groups g ON g.id = t.${col} WHERE t.id = notices.ref AND (?2 IS NULL OR g.id = ?2))`;
      return env.DB.prepare(
        `UPDATE notices SET from_id = ${keeper}
          WHERE from_id = ?1 AND user_id != ?1 AND kind = '${kind}' AND ${keeper} != ?1
            AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = notices.user_id AND b.blocked_id = ${keeper})
                                                      OR (b.blocked_id = notices.user_id AND b.user_id = ${keeper}))`,
      ).bind(userId, only);
    });
  return [told, heir, ...started, ...notices];
}

/* The new keepers' devices, told once the batch is done. */
export async function tellKeepers(env: Env, ids: string[]): Promise<void> {
  for (const ref of ids) await pushStored(env, { kind: "camp_keeper", ref });
}
export const campsKept = async (env: Env, userId: string): Promise<string[]> =>
  ((await env.DB.prepare(`SELECT id FROM friend_groups WHERE owner_id = ?`).bind(userId).all<{ id: string }>()).results ?? []).map((r) => r.id);

export const weekTimeCutoff = () => weekOf(Date.now() - WEEK_TIME_KEEP_DAYS * DAY_MS);

/* The sweep: each camp's fire for the week that ended, once a quarter of
   the day (social/camp-fire.ts), then a week's runs go when its time
   does, two weeks after the week began. */
export async function sweepCampWeeks(env: Env): Promise<void> {
  await ensureCamps(env);
  if (new Date().getUTCHours() % 6 === 0) await closeFires(env, weekOf);
  await env.DB.prepare(`DELETE FROM camp_week WHERE week < ?`).bind(weekTimeCutoff()).run();
}
