import { json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, randomToken } from "../crypto.js";
import { limitUser } from "./common.js";
import { areFriends, blockedEitherWay, putNotice } from "./inbox.js";
import { SHARED_IDS, bookAchievements, duelAchievements } from "../../../../src/assets/js/social/shared-achievements.js";
import type { Env } from "../env.js";

/* Shared achievements (release 62; plans/boards.md, "Release 62, shared
   achievements"). The catalog is the site's social/shared-achievements.js.

   Earned from real events only, both at the same moment, once each:
   - a duel finished, which is the run that makes it typed by both
     (duels.ts run, after the Worker replayed it): the pair's count goes
     up once for that duel (duels.counted), and the duel achievements
     its count reaches are earned. Every kind of duel counts (62.5).
   - a book typed together (together.ts putProgress): once each of the
     two has finished a whole chapter, or the whole book, after both
     joined it, as each one's device says (the chapter has always come
     from the device; the Worker cannot replay a book).

   Each achievement is two rows, one for each of the two, written in one
   batch with one time; the unique keys make a second earning a no-op.
   The one who finished a duel hears of it on the duel's result (the run's
   answer carries `shared`); the other, and both for a book, get one
   notice each (62.1 A). Nothing is taken away: not when the two stop
   being friends, nor by a block, which only hides the handle; when the
   friend deletes their account the row stays, as "a former friend"
   (62.4 A; the migration sets friend_id to NULL). */

/* The tie the two rows of a pair share: the one they have, or a new one. */
async function tieOf(env: Env, a: string, b: string): Promise<string> {
  const r = await env.DB.prepare(`SELECT tie FROM shared_achievements WHERE user_id = ? AND friend_id = ? LIMIT 1`)
    .bind(a, b).first<{ tie: string }>();
  return r?.tie ?? randomToken(12);
}

/* Earn `ids` for both `a` and `b`, at one moment. Returns the ids that
   were new, in the catalog's order. */
export async function award(env: Env, a: string, b: string, ids: string[]): Promise<string[]> {
  const want = SHARED_IDS.filter((id) => ids.includes(id));
  if (!want.length || a === b) return [];
  const tie = await tieOf(env, a, b);
  const at = nowIso();
  const put = (me: string, them: string, id: string) => env.DB.prepare(
    `INSERT OR IGNORE INTO shared_achievements (user_id, friend_id, tie, ach, at) VALUES (?, ?, ?, ?, ?)`,
  ).bind(me, them, tie, id, at);
  const res = await env.DB.batch(want.flatMap((id) => [put(a, b, id), put(b, a, id)]));
  return want.filter((_, i) => (res[2 * i]?.meta?.changes ?? 0) > 0 || (res[2 * i + 1]?.meta?.changes ?? 0) > 0);
}

/* One notice for each achievement newly earned, to `to`, from `from`. */
export async function tell(env: Env, to: string, from: string, ids: string[]): Promise<void> {
  for (const id of ids) await putNotice(env, to, from, "shared", { ach: id });
}

/* A duel both have typed: counted once, then the duel achievements its
   pair's count reaches. Returns the ids newly earned. */
export async function duelFinished(env: Env, d: { id: string; a_id: string; b_id: string }): Promise<string[]> {
  const claim = await env.DB.prepare(`UPDATE duels SET counted = 1 WHERE id = ? AND counted = 0 AND a_at IS NOT NULL AND b_at IS NOT NULL`)
    .bind(d.id).run();
  if (!claim.meta.changes) return [];
  const [lo, hi] = d.a_id < d.b_id ? [d.a_id, d.b_id] : [d.b_id, d.a_id];
  const r = await env.DB.prepare(
    `INSERT INTO shared_counts (lo_id, hi_id, duels) VALUES (?, ?, 1)
     ON CONFLICT (lo_id, hi_id) DO UPDATE SET duels = duels + 1 RETURNING duels`,
  ).bind(lo, hi).first<{ duels: number }>();
  return award(env, d.a_id, d.b_id, duelAchievements(r?.duels ?? 0));
}

type BookRow = { id: string; a_id: string; b_id: string; at: string; a_whole_at: string | null; b_whole_at: string | null; a_done_at: string | null; b_done_at: string | null };

/* After one of the two sent their progress in a book: each book typed
   together on it that both joined, with a friend still, judged, and
   both told of what is new. */
export async function bookProgressed(env: Env, userId: string, book: string): Promise<string[]> {
  const rows = await env.DB.prepare(
    `SELECT id, a_id, b_id, at, a_whole_at, b_whole_at, a_done_at, b_done_at FROM book_pairs
      WHERE book = ? AND joined = 1 AND (a_id = ? OR b_id = ?)`,
  ).bind(book, userId, userId).all<BookRow>();
  const all: string[] = [];
  for (const r of rows.results ?? []) {
    const ids = bookAchievements({ at: r.at, aWhole: r.a_whole_at, bWhole: r.b_whole_at, aDone: r.a_done_at, bDone: r.b_done_at });
    if (!ids.length) continue;
    if (!(await areFriends(env, r.a_id, r.b_id)) || (await blockedEitherWay(env, r.a_id, r.b_id))) continue;
    const got = await award(env, r.a_id, r.b_id, ids);
    if (!got.length) continue;
    await tell(env, r.a_id, r.b_id, got);
    await tell(env, r.b_id, r.a_id, got);
    all.push(...got);
  }
  return all;
}

/* GET /shared-achievements -> { friends: [{ with, open, duels, earned: [{ id, at }] }] }

   One entry for each friend you have earned something with, or finished
   a duel with, latest first. `with` is their handle, or null for a
   former friend: an account deleted, or one either of you blocked.
   `open` is true while you are friends and neither blocked the other,
   and only then is `duels`, the count of duels you both finished, there
   (null otherwise), since only then can more be earned. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const [earnedRows, countRows] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT s.friend_id, s.tie, s.ach, s.at, u.handle FROM shared_achievements s
         LEFT JOIN users u ON u.id = s.friend_id
        WHERE s.user_id = ? ORDER BY s.at, s.rowid`,
    ).bind(user.id),
    env.DB.prepare(
      `SELECT CASE WHEN c.lo_id = ?1 THEN c.hi_id ELSE c.lo_id END AS other, c.duels, u.handle
         FROM shared_counts c JOIN users u ON u.id = (CASE WHEN c.lo_id = ?1 THEN c.hi_id ELSE c.lo_id END)
        WHERE (c.lo_id = ?1 OR c.hi_id = ?1) AND c.duels > 0`,
    ).bind(user.id),
  ]);
  type Group = { key: string; friend: string | null; handle: string | null; duels: number; earned: { id: string; at: string }[]; last: string };
  const groups = new Map<string, Group>();
  const groupOf = (friend: string | null, tie: string, handle: string | null) => {
    const key = friend ? `u:${friend}` : `t:${tie}`;
    let g = groups.get(key);
    if (!g) { g = { key, friend, handle, duels: 0, earned: [], last: "" }; groups.set(key, g); }
    return g;
  };
  for (const r of earnedRows?.results ?? []) {
    const g = groupOf(r.friend_id ?? null, r.tie, r.handle ?? null);
    if (!g.earned.some((e) => e.id === r.ach)) g.earned.push({ id: r.ach, at: r.at });
    if (r.at > g.last) g.last = r.at;
  }
  for (const r of countRows?.results ?? []) {
    const g = groupOf(r.other, "", r.handle ?? null);
    g.duels = r.duels;
  }
  const friends = [];
  for (const g of groups.values()) {
    const open = !!g.friend && (await areFriends(env, user.id, g.friend)) && !(await blockedEitherWay(env, user.id, g.friend));
    const blocked = !!g.friend && !open && (await blockedEitherWay(env, user.id, g.friend));
    /* A group with nothing earned shows only while more can be: a
       count of duels with someone no longer a friend is not shown. */
    if (!open && !g.earned.length) continue;
    friends.push({
      with: g.friend && !blocked ? g.handle : null,
      open,
      duels: open ? g.duels : null,
      earned: g.earned.map((e) => ({ id: e.id, at: e.at })),
      last: g.last,
    });
  }
  friends.sort((x, y) => (x.last < y.last ? 1 : x.last > y.last ? -1 : (y.duels ?? 0) - (x.duels ?? 0)));
  return json({ friends: friends.map(({ last, ...f }) => f) }, request, env);
}
