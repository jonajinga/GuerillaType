import { HttpError } from "../http.js";
import { nowIso, randomToken } from "../crypto.js";
import type { Env } from "../env.js";
import { pushStored } from "../push/send.js";

/* What a bracket and a relay share (release 68; social/bracket.ts and
   social/relay.ts): the group they belong to, who is in it, the one
   notice each member has of them, what goes when someone leaves the
   group or it is closed, and the sweep.

   Kept apart from social/groups.ts, which calls the leaving and closing
   statements here, so that neither imports the other. */

export const rand = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 4294967296;
export const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!;

export type GroupRow = { id: string; name: string; owner_id: string };

export const groupGone = () => new HttpError(404, "not_found", "That group is gone.");
export const notMaker = () => new HttpError(403, "not_owner", "Only the person who made the group can do that.");

export async function groupRow(env: Env, id: string): Promise<GroupRow | null> {
  return env.DB.prepare(`SELECT id, name, owner_id FROM friend_groups WHERE id = ?`).bind(id).first<GroupRow>();
}

/* The group's joined members, by account id. */
export async function joinedIds(env: Env, groupId: string): Promise<Set<string>> {
  const { results } = await env.DB.prepare(`SELECT user_id FROM group_members WHERE group_id = ? AND joined = 1`)
    .bind(groupId).all<{ user_id: string }>();
  return new Set((results ?? []).map((r) => r.user_id));
}

/* A group you are in, or 404 as if it were gone. */
export async function memberGroup(env: Env, groupId: string, userId: string): Promise<GroupRow> {
  const g = await groupRow(env, groupId);
  if (!g || !(await joinedIds(env, groupId)).has(userId)) throw groupGone();
  return g;
}

/* The people `viewer` and anyone in `ids` have blocked, either way. */
export async function blockedAmong(env: Env, viewer: string, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const { results } = await env.DB.prepare(
    `SELECT CASE WHEN user_id = ?1 THEN blocked_id ELSE user_id END AS other FROM blocks
      WHERE user_id = ?1 OR blocked_id = ?1`,
  ).bind(viewer).all<{ other: string }>();
  const set = new Set(ids);
  return new Set((results ?? []).map((r) => r.other).filter((o) => set.has(o)));
}

/* The handles of `ids`. */
export async function handlesOf(env: Env, ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const uniq = [...new Set(ids)];
  for (let i = 0; i < uniq.length; i += 50) {
    const part = uniq.slice(i, i + 50);
    const { results } = await env.DB.prepare(`SELECT id, handle FROM users WHERE id IN (${part.map(() => "?").join(",")})`)
      .bind(...part).all<{ id: string; handle: string }>();
    for (const r of results ?? []) out.set(r.id, r.handle);
  }
  return out;
}

/* A player as `viewer` may see them: null for nobody (a bye), else
   { handle, me, hidden }. The handle is there only while they are in the
   group and neither has blocked the other; `hidden` says it is a block. */
export type Player = { handle: string | null; me: boolean; hidden: boolean } | null;
export function playerOf(id: string | null, viewer: string, joined: Set<string>, blocked: Set<string>, handles: Map<string, string>): Player {
  if (!id) return null;
  if (id === viewer) return { handle: handles.get(id) ?? null, me: true, hidden: false };
  if (blocked.has(id)) return { handle: null, me: false, hidden: true };
  return { handle: joined.has(id) ? handles.get(id) ?? null : null, me: false, hidden: false };
}

/* The one notice of a bracket or relay comes back to the top of `userId`'s
   inbox, unread: it is their turn. */
export async function touchNotice(env: Env, kind: "bracket" | "relay", ref: string, userIds: string[]): Promise<void> {
  if (!userIds.length) return;
  await env.DB.prepare(
    `UPDATE notices SET seen = 0, at = ? WHERE kind = ? AND ref = ? AND user_id IN (${userIds.map(() => "?").join(",")})`,
  ).bind(nowIso(), kind, ref, ...userIds).run();
  /* Your turn reaches your devices too (release 78). */
  await pushStored(env, { kind, ref, userIds, turn: true });
}

/* The maker's own notice of what they started, read already: unlike a
   race of a day, a bracket or relay runs for days, and their turn comes
   too. `mine` tells the inbox to say "You started". */
export async function ownNotice(env: Env, userId: string, kind: "bracket" | "relay", name: string, ref: string): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO notices (id, user_id, from_id, kind, data, ref, at, seen) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
  ).bind(randomToken(12), userId, userId, kind, JSON.stringify({ name, mine: true }), ref, nowIso()).run();
}

/* Someone who leaves a group, or is removed, or is taken out of it by a
   block: they leave its brackets and relays, their speeds in its
   brackets go (who went through stays), and a part they typed in its
   relays keeps its time with no name to it. `groupWhere` is "= ?" for
   one group, or a subquery, with `groupBind` its one value. */
export function leaveStatements(env: Env, userId: string, groupWhere: string, groupBind: string) {
  const now = nowIso();
  const inB = `bracket_id IN (SELECT id FROM brackets WHERE group_id ${groupWhere})`;
  const inR = `relay_id IN (SELECT id FROM relays WHERE group_id ${groupWhere})`;
  return [
    env.DB.prepare(`UPDATE bracket_players SET left_at = COALESCE(left_at, ?) WHERE user_id = ? AND ${inB}`).bind(now, userId, groupBind),
    env.DB.prepare(`UPDATE bracket_matches SET a_wpm = NULL, a_acc = NULL, a_avg = NULL, a_avg_replayed = NULL WHERE a_id = ? AND ${inB}`).bind(userId, groupBind),
    env.DB.prepare(`UPDATE bracket_matches SET b_wpm = NULL, b_acc = NULL, b_avg = NULL, b_avg_replayed = NULL WHERE b_id = ? AND ${inB}`).bind(userId, groupBind),
    env.DB.prepare(`UPDATE relay_members SET out_at = COALESCE(out_at, ?) WHERE user_id = ? AND ${inR}`).bind(now, userId, groupBind),
    env.DB.prepare(`UPDATE relay_parts SET user_id = NULL WHERE user_id = ? AND at IS NOT NULL AND ${inR}`).bind(userId, groupBind),
  ];
}

/* A group closed: its brackets and relays go, with every row of them. */
export function closeStatements(env: Env, groupId: string) {
  return [
    env.DB.prepare(`DELETE FROM bracket_matches WHERE bracket_id IN (SELECT id FROM brackets WHERE group_id = ?)`).bind(groupId),
    env.DB.prepare(`DELETE FROM bracket_players WHERE bracket_id IN (SELECT id FROM brackets WHERE group_id = ?)`).bind(groupId),
    env.DB.prepare(`DELETE FROM brackets WHERE group_id = ?`).bind(groupId),
    env.DB.prepare(`DELETE FROM relay_parts WHERE relay_id IN (SELECT id FROM relays WHERE group_id = ?)`).bind(groupId),
    env.DB.prepare(`DELETE FROM relay_members WHERE relay_id IN (SELECT id FROM relays WHERE group_id = ?)`).bind(groupId),
    env.DB.prepare(`DELETE FROM relays WHERE group_id = ?`).bind(groupId),
  ];
}

/* The hourly sweep: a bracket or a relay, with its rows, 30 days after
   it began (`cutoff`), as a group race. At most `limit` of each a call;
   returns how many went. */
export async function sweepGames(env: Env, cutoff: string, limit: number): Promise<number> {
  const b = await env.DB.prepare(`SELECT id FROM brackets WHERE created_at < ? LIMIT ?`).bind(cutoff, limit).all<{ id: string }>();
  const r = await env.DB.prepare(`SELECT id FROM relays WHERE created_at < ? LIMIT ?`).bind(cutoff, limit).all<{ id: string }>();
  const steps = [];
  for (const { id } of b.results ?? []) {
    steps.push(
      env.DB.prepare(`DELETE FROM bracket_matches WHERE bracket_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM bracket_players WHERE bracket_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM brackets WHERE id = ?`).bind(id),
    );
  }
  for (const { id } of r.results ?? []) {
    steps.push(
      env.DB.prepare(`DELETE FROM relay_parts WHERE relay_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM relay_members WHERE relay_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM relays WHERE id = ?`).bind(id),
    );
  }
  if (steps.length) await env.DB.batch(steps);
  return Math.max(b.results?.length ?? 0, r.results?.length ?? 0);
}
