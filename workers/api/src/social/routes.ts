import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { keepApart } from "./exchanges.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { limitUser, userIdByHandle } from "./common.js";
import { picturesFor } from "./pictures.js";
import { leaveStatements } from "./group-games.js";
import { blockStatement as friendAskBlock, ensureFriendAsks } from "./friend-asks.js";
import { ensureSeries } from "./duel-series.js";
import { ensureRivalTables } from "./rival.js";
import type { Env } from "../env.js";

/* Social-lite (M9): follows and blocks. Server side only; everything
   else social (tags, presets, favourites) lives in the
   browser's profile and syncs with it.

   A follow is one-way and a friend is a mutual follow. Handles are found
   only by typing one exactly: there is no search, no directory, and no
   list of who follows whom anywhere public. A block hides the blocked
   person's board entries from the blocker, removes any follow between the
   two either way, and stops either following the other while it stands.
   Since release 35 it also deletes every notice and duel between them
   (social/inbox.ts).
   To the blocked person a blocked handle looks like an unknown one. */

const MAX_FOLLOWS = 100;
const MAX_BLOCKS = 1000;

const notFound = () => new HttpError(404, "not_found", "No account has that codename.");

async function blockedEitherWay(env: Env, a: string, b: string): Promise<boolean> {
  const r = await env.DB.prepare(
    `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
  ).bind(a, b, b, a).first();
  return !!r;
}

async function isMutual(env: Env, me: string, them: string): Promise<boolean> {
  const r = await env.DB.prepare(`SELECT 1 FROM follows WHERE user_id = ? AND follows_id = ?`).bind(them, me).first();
  return !!r;
}

/* POST /friends/:handle -> { handle, mutual } */
export async function follow(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const target = await userIdByHandle(env, handle);
  if (!target) throw notFound();
  if (target === user.id) throw new HttpError(400, "self", "You cannot follow yourself.");
  if (await blockedEitherWay(env, user.id, target)) throw notFound();

  const already = await env.DB.prepare(`SELECT 1 FROM follows WHERE user_id = ? AND follows_id = ?`).bind(user.id, target).first();
  if (!already) {
    /* No limit for the owner's account (the owner, 22 November 2026). */
    const n = user.id === env.OWNER_ACCOUNT ? { n: 0 } : await env.DB.prepare(`SELECT COUNT(*) AS n FROM follows WHERE user_id = ?`).bind(user.id).first<{ n: number }>();
    if ((n?.n ?? 0) >= MAX_FOLLOWS) throw new HttpError(409, "too_many", `You can follow up to ${MAX_FOLLOWS} people.`);
    await env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`)
      .bind(user.id, target, nowIso()).run();
  }
  return json({ handle, mutual: await isMutual(env, user.id, target) }, request, env);
}

/* DELETE /friends/:handle -> { ok } (idempotent) */
export async function unfollow(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const target = await userIdByHandle(env, handle);
  if (target) {
    await env.DB.prepare(`DELETE FROM follows WHERE user_id = ? AND follows_id = ?`).bind(user.id, target).run();
  }
  return json({ ok: true }, request, env);
}

/* GET /friends -> { following: [{ handle, mutual, public, pic }], followers: [{ handle, public, pic }] }
   `pic` is a friend's picture always (release 41b, social/pictures.ts),
   and anyone else's only while their profile is public, else null.
   `following` is everyone I follow, with whether they follow me back (a
   friend) and whether they have a public profile. `followers` is people
   who follow me whom I do not follow, so I can follow back. `public`
   is whether they have a public profile, so the handle can link to it
   (and only then: a profile that is off is never hinted at). */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const [following, followers] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT u.handle,
              EXISTS (SELECT 1 FROM follows b WHERE b.user_id = f.follows_id AND b.follows_id = f.user_id) AS mutual,
              EXISTS (SELECT 1 FROM public_profiles p WHERE p.user_id = f.follows_id) AS pub
         FROM follows f JOIN users u ON u.id = f.follows_id
        WHERE f.user_id = ? ORDER BY f.at`,
    ).bind(user.id),
    env.DB.prepare(
      `SELECT u.handle,
              EXISTS (SELECT 1 FROM public_profiles p WHERE p.user_id = f.user_id) AS pub
         FROM follows f JOIN users u ON u.id = f.user_id
        WHERE f.follows_id = ?
          AND NOT EXISTS (SELECT 1 FROM follows b WHERE b.user_id = f.follows_id AND b.follows_id = f.user_id)
          AND NOT EXISTS (SELECT 1 FROM blocks k WHERE k.user_id = f.follows_id AND k.blocked_id = f.user_id)
        ORDER BY f.at LIMIT 200`,
    ).bind(user.id),
  ]);
  const ing = following?.results ?? [], ers = followers?.results ?? [];
  const pics = await picturesFor(env, user.id, [...ing, ...ers].map((r: any) => r.handle));
  return json({
    following: ing.map((r: any) => ({ handle: r.handle, mutual: !!r.mutual, public: !!r.pub, pic: pics.get(r.handle) ?? null })),
    followers: ers.map((r: any) => ({ handle: r.handle, public: !!r.pub, pic: pics.get(r.handle) ?? null })),
  }, request, env);
}

/* POST /blocks/:handle -> { ok } */
export async function block(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const target = await userIdByHandle(env, handle);
  if (!target) throw notFound();
  if (target === user.id) throw new HttpError(400, "self", "You cannot block yourself.");
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM blocks WHERE user_id = ?`).bind(user.id).first<{ n: number }>();
  const exists = await env.DB.prepare(`SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?`).bind(user.id, target).first();
  if (!exists && (n?.n ?? 0) >= MAX_BLOCKS) throw new HttpError(409, "too_many", `You can block up to ${MAX_BLOCKS} people.`);
  await ensureFriendAsks(env);
  await ensureSeries(env);
  await ensureRivalTables(env);
  await env.DB.batch([
    /* Friend requests (release 83): every one between the two, both
       ways, with the 30 days they kept. The block refuses new ones. */
    friendAskBlock(env, user.id, target),
    env.DB.prepare(`INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`)
      .bind(user.id, target, nowIso()),
    env.DB.prepare(`DELETE FROM follows WHERE (user_id = ? AND follows_id = ?) OR (user_id = ? AND follows_id = ?)`)
      .bind(user.id, target, target, user.id),
    /* The inbox (release 35): every notice between the two, both ways,
       and every duel. They are not told. */
    env.DB.prepare(`DELETE FROM notices WHERE (user_id = ? AND from_id = ?) OR (user_id = ? AND from_id = ?)`)
      .bind(user.id, target, target, user.id),
    env.DB.prepare(`DELETE FROM duels WHERE (a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)`)
      .bind(user.id, target, target, user.id),
    /* A best of three (duel-series.ts): every series between the two,
       with its rounds. */
    env.DB.prepare(`DELETE FROM duel_series WHERE (a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)`)
      .bind(user.id, target, target, user.id),
    /* Friend groups (release 39): each leaves the other's groups, and
       every invitation between the two goes. Groups they share with a
       third person stay; each is left out of the other's list. */
    env.DB.prepare(`DELETE FROM group_members WHERE user_id = ? AND group_id IN (SELECT id FROM friend_groups WHERE owner_id = ?)`)
      .bind(target, user.id),
    env.DB.prepare(`DELETE FROM group_members WHERE user_id = ? AND group_id IN (SELECT id FROM friend_groups WHERE owner_id = ?)`)
      .bind(user.id, target),
    /* A shared boss (release 69): a member's damage goes with their
       place in the group. */
    env.DB.prepare(`DELETE FROM group_boss_parts WHERE user_id = ? AND group_id IN (SELECT id FROM friend_groups WHERE owner_id = ?)`)
      .bind(target, user.id),
    env.DB.prepare(`DELETE FROM group_boss_parts WHERE user_id = ? AND group_id IN (SELECT id FROM friend_groups WHERE owner_id = ?)`)
      .bind(user.id, target),
    /* Group races (release 41e): a run goes with its place in the group. */
    env.DB.prepare(`DELETE FROM group_race_runs WHERE user_id = ? AND race_id IN
      (SELECT r.id FROM group_races r JOIN friend_groups g ON g.id = r.group_id WHERE g.owner_id = ?)`)
      .bind(target, user.id),
    env.DB.prepare(`DELETE FROM group_race_runs WHERE user_id = ? AND race_id IN
      (SELECT r.id FROM group_races r JOIN friend_groups g ON g.id = r.group_id WHERE g.owner_id = ?)`)
      .bind(user.id, target),
    /* Group reading schedules (release 66): a place in a reading goes
       with the place in the group. */
    env.DB.prepare(`DELETE FROM group_reading_progress WHERE user_id = ? AND reading_id IN
      (SELECT r.id FROM group_readings r JOIN friend_groups g ON g.id = r.group_id WHERE g.owner_id = ?)`)
      .bind(target, user.id),
    env.DB.prepare(`DELETE FROM group_reading_progress WHERE user_id = ? AND reading_id IN
      (SELECT r.id FROM group_readings r JOIN friend_groups g ON g.id = r.group_id WHERE g.owner_id = ?)`)
      .bind(user.id, target),
    /* Brackets and relays (release 68): as leaving the group does. */
    ...leaveStatements(env, target, "IN (SELECT id FROM friend_groups WHERE owner_id = ?)", user.id),
    ...leaveStatements(env, user.id, "IN (SELECT id FROM friend_groups WHERE owner_id = ?)", target),
    /* Study partners and books together (release 39, F9 and F10):
       every one between the two, asked or joined. */
    env.DB.prepare(`DELETE FROM study_partners WHERE (a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)`)
      .bind(user.id, target, target, user.id),
    env.DB.prepare(`DELETE FROM book_pairs WHERE (a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)`)
      .bind(user.id, target, target, user.id),
    /* A rival (release 60): the pairing between the two goes. Neither
       is told, and the weekly pairing never pairs them again while the
       block stands (social/rival.ts). */
    env.DB.prepare(`DELETE FROM rival_pairs WHERE (a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)`)
      .bind(user.id, target, target, user.id),
    /* A rival for everyone (23 November 2026): a block between someone
       and the site's owner takes away the owner's stand-in for them, and
       the owner never stands in for them while it lasts. */
    env.DB.prepare(`DELETE FROM rival_standins WHERE (user_id = ?1 AND ?2 = ?3) OR (user_id = ?2 AND ?1 = ?3)`)
      .bind(user.id, target, env.OWNER_ACCOUNT || ""),
    /* Shared achievements (release 62): the count of duels the two
       finished goes. What they earned together stays with each (62.4),
       shown without the other's handle while the block stands. */
    env.DB.prepare(`DELETE FROM shared_counts WHERE (lo_id = ? AND hi_id = ?) OR (lo_id = ? AND hi_id = ?)`)
      .bind(user.id, target, target, user.id),
  ]);
  /* A gift exchange both are in: they are not left drawn for each other. */
  await keepApart(env, user.id, target).catch((e) => console.error("[guerillatype-api] could not draw an exchange again after a block", e));
  return json({ ok: true }, request, env);
}

/* DELETE /blocks/:handle -> { ok } (idempotent). Follows removed by the
   block do not come back. */
export async function unblock(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const target = await userIdByHandle(env, handle);
  if (target) {
    await env.DB.prepare(`DELETE FROM blocks WHERE user_id = ? AND blocked_id = ?`).bind(user.id, target).run();
  }
  return json({ ok: true }, request, env);
}

/* GET /blocks -> { blocked: [handle] } */
export async function listBlocks(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const { results } = await env.DB.prepare(
    `SELECT u.handle FROM blocks b JOIN users u ON u.id = b.blocked_id WHERE b.user_id = ? ORDER BY b.at`,
  ).bind(user.id).all<{ handle: string }>();
  return json({ blocked: (results ?? []).map((r) => r.handle) }, request, env);
}
