import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { limitUser, readJsonObject } from "./common.js";
import { groupOf, notFound, notOwner } from "./groups.js";
import {
  HEALTH_PER_MEMBER, MIN_MEMBERS, RUN_CAP, damageOf, firstWeek, healthOf, isBossId, weekEnd, weekOf,
} from "../../../../src/assets/js/social/shared-boss.js";
import type { Env } from "../env.js";

/* A shared boss (release 69; plans/social.md, section 6, and
   plans/boards.md, "Release 69, a shared boss").

   Boss Battle played by a whole group across a week. The person who
   made the group starts a boss, one of the game's five (69.4 A), with
   POST /groups/:id/boss. It comes at once, for what is left of the UTC
   week (or on Monday, when the camp has already beaten one this week),
   and then every week, Monday to Sunday, at full health, until the maker stops it (DELETE /groups/:id/boss).
   Its health is HEALTH_PER_MEMBER for each member the group has now
   (69.1 A), so a small group can win.

   Damage comes from counted runs only: a run this Worker replayed
   itself and accepted, which is a ranked run sent with a ticket (POST
   /lb/submit; since release 246 a quote's own board takes a ticket
   too, and a log counts once, so a quote's run does damage as well), a
   duel's run or a
   group race's run. Each does one point for each character typed
   correctly, at most RUN_CAP a run (69.2 A), to the boss of every group
   the typist is in, recordBossDamage below. Nothing a browser says is
   taken on trust.

   Who sees what: only the group's members, each the group's total and
   their own part, never another member's and never a ranking (69.3 A).
   The total is the sum of the parts of the members the group has now,
   so a member who leaves takes their part, and their share of the
   health, with them. When the total reaches the health the boss falls,
   and the group keeps a mark for that week (69.5 A); a week it stands
   leaves nothing, and the next week starts fresh. A member's part goes
   when they leave the group or are removed, the sweep deletes a week's
   parts once the week is over (src/sweep.ts), and closing the group
   deletes everything. Nothing here sends anyone a notice. */

interface BossRow { group_id: string; boss: string; from_week: string; at: string }

const isMember = async (env: Env, groupId: string, userId: string) =>
  !!(await env.DB.prepare(`SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ? AND joined = 1`).bind(groupId, userId).first());

const sizeOf = async (env: Env, groupId: string) =>
  (await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE group_id = ? AND joined = 1`).bind(groupId).first<{ n: number }>())?.n ?? 0;

/* The week's total: the parts of the members the group has now. */
async function totalOf(env: Env, groupId: string, week: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT COALESCE(SUM(p.damage), 0) AS n FROM group_boss_parts p
       JOIN group_members m ON m.group_id = p.group_id AND m.user_id = p.user_id AND m.joined = 1
      WHERE p.group_id = ? AND p.week = ?`,
  ).bind(groupId, week).first<{ n: number }>();
  return r?.n ?? 0;
}

/* Whether the boss fell in `week`: a mark already kept, or, while the
   boss is out, a total that has reached its health now, which keeps
   the mark. */
async function settle(env: Env, b: BossRow, week: string, size: number, total: number): Promise<boolean> {
  const won = await env.DB.prepare(`SELECT 1 FROM group_boss_wins WHERE group_id = ? AND week = ?`).bind(b.group_id, week).first();
  if (won) return true;
  if (b.from_week > week || size < 1 || total < healthOf(size)) return false;
  await env.DB.prepare(`INSERT INTO group_boss_wins (group_id, week, boss, at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING`)
    .bind(b.group_id, week, b.boss, nowIso()).run();
  return true;
}

const beatenIn = async (env: Env, groupId: string, week: string) =>
  !!(await env.DB.prepare(`SELECT 1 FROM group_boss_wins WHERE group_id = ? AND week = ?`).bind(groupId, week).first());

const winsOf = async (env: Env, groupId: string) =>
  (await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_boss_wins WHERE group_id = ?`).bind(groupId).first<{ n: number }>())?.n ?? 0;

/* The group's boss as `viewer`, a member, may see it:
   { group: { id, name, mine, size }, perMember, runCap, minMembers,
     firstWeek, wins,
     boss: { id, from, active, week, endsAt, health, damage, mine, won } | null }
   `firstWeek` is the Monday of the week a boss started now would first
   come: this week's, or the next when the camp beat one this week.
   `damage` is the group's total this week and `mine` the viewer's own
   part; nothing names another member. */
export async function bossView(env: Env, g: { id: string; name: string; owner_id: string }, viewer: string, nowMs = Date.now()) {
  const week = weekOf(nowMs);
  const size = await sizeOf(env, g.id);
  const b = await env.DB.prepare(`SELECT * FROM group_bosses WHERE group_id = ?`).bind(g.id).first<BossRow>();
  let boss = null;
  if (b) {
    const active = b.from_week <= week;
    const damage = active ? await totalOf(env, g.id, week) : 0;
    const mine = active
      ? (await env.DB.prepare(`SELECT damage FROM group_boss_parts WHERE group_id = ? AND week = ? AND user_id = ?`)
        .bind(g.id, week, viewer).first<{ damage: number }>())?.damage ?? 0
      : 0;
    const won = active ? await settle(env, b, week, size, damage) : false;
    boss = {
      id: b.boss, from: b.from_week, active,
      week: active ? week : b.from_week,
      endsAt: weekEnd(active ? week : b.from_week),
      health: healthOf(size), damage, mine, won,
    };
  }
  return {
    group: { id: g.id, name: g.name, mine: g.owner_id === viewer, size },
    perMember: HEALTH_PER_MEMBER, runCap: RUN_CAP, minMembers: MIN_MEMBERS,
    firstWeek: firstWeek(nowMs, !b && g.owner_id === viewer && await beatenIn(env, g.id, week)),
    wins: await winsOf(env, g.id),
    boss,
  };
}

/* A group the viewer is in, or 404, as if it were gone. */
async function yours(env: Env, groupId: string, userId: string) {
  const g = await groupOf(env, groupId);
  if (!g || !(await isMember(env, groupId, userId))) throw notFound();
  return g;
}

/* GET /groups/:id/boss -> the boss, as bossView has it, for a member. */
export async function get(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await yours(env, groupId, user.id);
  return json(await bossView(env, g, user.id), request, env);
}

/* POST /groups/:id/boss { boss } -> the boss: the maker starts one, which
   comes at once, or on Monday when the camp has beaten one this week. One at a time, and it needs two
   members. Nobody is sent anything. */
export async function start(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const g = await groupOf(env, groupId);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  if (!isBossId(body.boss)) throw new HttpError(400, "bad_boss", "Choose a boss from the list.");
  if ((await sizeOf(env, groupId)) < MIN_MEMBERS) throw new HttpError(409, "alone", "A boss needs two people. Invite a friend first.");
  const nowMs = Date.now();
  const done = await env.DB.prepare(
    `INSERT INTO group_bosses (group_id, boss, from_week, at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  ).bind(groupId, body.boss, firstWeek(nowMs, await beatenIn(env, groupId, weekOf(nowMs))), new Date(nowMs).toISOString()).run();
  if (!done.meta.changes) throw new HttpError(409, "open", "This camp already has a boss. Stop it to start another.");
  return json(await bossView(env, g, user.id, nowMs), request, env);
}

/* DELETE /groups/:id/boss -> the view, with no boss: the maker stops it
   at once, and this week's damage to it is deleted. The marks stay. */
export async function stop(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, groupId);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM group_bosses WHERE group_id = ?`).bind(groupId),
    env.DB.prepare(`DELETE FROM group_boss_parts WHERE group_id = ?`).bind(groupId),
  ]);
  return json(await bossView(env, g, user.id), request, env);
}

/* A counted run's damage (69.2 A), from the correct characters this
   Worker's own replay counted, to the boss of each group `userId` is in
   whose boss is out this week and still standing. Called by POST
   /lb/submit (a ranked run with a ticket), a duel's run and a group
   race's run, after the run is accepted. A failure never fails the run:
   a Worker deployed before its migration has no tables yet. */
export async function recordBossDamage(env: Env, userId: string, correct: number, nowMs = Date.now()): Promise<void> {
  const dmg = damageOf(correct);
  if (!dmg) return;
  const week = weekOf(nowMs);
  try {
    const { results } = await env.DB.prepare(
      `SELECT b.* FROM group_bosses b
         JOIN group_members m ON m.group_id = b.group_id AND m.user_id = ? AND m.joined = 1
        WHERE b.from_week <= ?
          AND NOT EXISTS (SELECT 1 FROM group_boss_wins w WHERE w.group_id = b.group_id AND w.week = ?)`,
    ).bind(userId, week, week).all<BossRow>();
    for (const b of results ?? []) {
      await env.DB.prepare(
        `INSERT INTO group_boss_parts (group_id, week, user_id, damage) VALUES (?, ?, ?, ?)
         ON CONFLICT (group_id, week, user_id) DO UPDATE SET damage = damage + excluded.damage`,
      ).bind(b.group_id, week, userId, dmg).run();
      await settle(env, b, week, await sizeOf(env, b.group_id), await totalOf(env, b.group_id, week));
    }
  } catch (e) {
    console.error("[guerillatype-api] counting a run's damage to a shared boss failed", e);
  }
}

/* What Groups shows of a group's boss: { boss: { id, active, won } |
   null, wins }, or null from a Worker deployed before its migration, so
   the page shows no Boss row. */
export async function bossSummary(env: Env, groupId: string, nowMs = Date.now()) {
  try {
    const week = weekOf(nowMs);
    const b = await env.DB.prepare(`SELECT * FROM group_bosses WHERE group_id = ?`).bind(groupId).first<BossRow>();
    const won = b ? !!(await env.DB.prepare(`SELECT 1 FROM group_boss_wins WHERE group_id = ? AND week = ?`).bind(groupId, week).first()) : false;
    return {
      boss: b ? { id: b.boss, active: b.from_week <= week, won } : null,
      wins: await winsOf(env, groupId),
    };
  } catch {
    return null;
  }
}

/* A member's damage goes with their place in the group: when they
   leave, are removed, or block or are blocked by its maker. */
export const dropBossParts = (env: Env, groupId: string, userId: string) =>
  env.DB.prepare(`DELETE FROM group_boss_parts WHERE group_id = ? AND user_id = ?`).bind(groupId, userId);

/* Everything of a group's boss, when the group is closed. */
export const dropGroupBoss = (env: Env, groupId: string) => [
  env.DB.prepare(`DELETE FROM group_boss_parts WHERE group_id = ?`).bind(groupId),
  env.DB.prepare(`DELETE FROM group_boss_wins WHERE group_id = ?`).bind(groupId),
  env.DB.prepare(`DELETE FROM group_bosses WHERE group_id = ?`).bind(groupId),
];

/* The hourly sweep: a week's parts once the week is over. */
export async function sweepBosses(env: Env, nowMs = Date.now()): Promise<void> {
  await env.DB.prepare(`DELETE FROM group_boss_parts WHERE week < ?`).bind(weekOf(nowMs)).run();
}
