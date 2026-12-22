import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { HANDLE_RE, limitUser, userIdByHandle } from "./common.js";
import { blockedEitherWay, putNotice, spendSend } from "./inbox.js";
import type { Env } from "../env.js";

/* Add friend, in plain sight (release 83; plans/boards.md, "Release 83,
   Add friend in plain sight").

   A friend on this site has always been a follow returned (social/
   routes.ts): a follow is one-way, and two follows make two friends. So
   a friend request is a follow that has not been returned yet, and
   Add friend builds on that, adding what was missing: the person asked
   hears of it, in their inbox, with Accept and Decline.

   - Add friend (POST /friends/:handle/ask) follows, as Follow did, and
     puts a `friend_ask` notice in their inbox. When they already follow
     you, it makes you friends at once and sends nothing: that is Accept.
   - Accept is the same press from the other side.
   - Decline (POST /friends/:handle/decline) removes their follow of you
     and the notice. They are not told: their button keeps saying the
     request was sent until the 30 days below have passed.
   - The notice shows while the follow stands and is not returned
     (inbox.ts, STANDING), so withdrawing (unfollowing on People),
     accepting or a block takes it away with no second write.

   Limits, so a request is never a way to pester anyone: each request
   is one of the day's 20 sends (inbox.ts, spendSend); one person can
   reach another's inbox with a request at most once in 30 days, however
   often they unfollow and ask again; a declined request stays declined
   for those 30 days; a block either way refuses it, and looks like an
   unknown handle. Nothing here is public: only the two people see the
   request, and the hourly sweep deletes a row 30 days after it was made.

   friend_asks holds one row for each pair, the last request: who asked
   whom, when, and whether it was declined. Migration 0050 makes it; so
   does the first use, as with the tables of releases 55 and 78. */

export const ASK_GAP_DAYS = 30;
const MAX_FOLLOWS = 100;
const MAX_STATES = 100;

const CREATE = `CREATE TABLE IF NOT EXISTS friend_asks (
  from_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  declined INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (from_id, to_id)
) WITHOUT ROWID`;

let made = false;
export async function ensureFriendAsks(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(CREATE),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_friend_asks_to ON friend_asks(to_id)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_friend_asks_at ON friend_asks(at)`),
  ]);
  made = true;
}

/* A block (social/routes.ts): every request between the two, both ways. */
export const blockStatement = (env: Env, a: string, b: string) =>
  env.DB.prepare(`DELETE FROM friend_asks WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)`).bind(a, b, b, a);

/* The hourly sweep: a request 30 days after it was made. */
export async function sweepFriendAsks(env: Env, batch: number): Promise<number> {
  await ensureFriendAsks(env);
  const cutoff = new Date(Date.now() - ASK_GAP_DAYS * DAY_MS).toISOString();
  /* WITHOUT ROWID, so by its key. */
  const r = await env.DB.prepare(
    `DELETE FROM friend_asks WHERE (from_id, to_id) IN (SELECT from_id, to_id FROM friend_asks WHERE at < ? LIMIT ?)`,
  ).bind(cutoff, batch).run();
  return r.meta.changes ?? 0;
}

const notFound = () => new HttpError(404, "not_found", "No account has that codename.");
const since = () => new Date(Date.now() - ASK_GAP_DAYS * DAY_MS).toISOString();

export type FriendState = "none" | "asked" | "asks_you" | "friends";

/* A request from them stands above one of yours they declined: if they
   ask after declining yours, you see Accept. */
const stateFrom = (mine: unknown, theirs: unknown, declined: unknown): FriendState =>
  mine && theirs ? "friends" : mine ? "asked" : theirs ? "asks_you" : declined ? "asked" : "none";

/* Where `me` stands with `them`, as the button says it: friends, a
   request sent (or one declined in the last 30 days, which looks the
   same), a request from them, or none. */
async function stateOf(env: Env, me: string, them: string): Promise<FriendState> {
  const r = await env.DB.prepare(
    `SELECT EXISTS (SELECT 1 FROM follows WHERE user_id = ?1 AND follows_id = ?2) AS mine,
            EXISTS (SELECT 1 FROM follows WHERE user_id = ?2 AND follows_id = ?1) AS theirs,
            EXISTS (SELECT 1 FROM friend_asks WHERE from_id = ?1 AND to_id = ?2 AND declined = 1 AND at >= ?3) AS declined`,
  ).bind(me, them, since()).first<{ mine: number; theirs: number; declined: number }>();
  return stateFrom(r?.mine, r?.theirs, r?.declined);
}

/* POST /friends/:handle/ask -> { handle, state }

   One press of Add friend (or of Accept). `state` is "friends" when the
   other already follows you, else "asked". */
export async function ask(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFriendAsks(env);
  const target = await userIdByHandle(env, handle);
  if (!target) throw notFound();
  if (target === user.id) throw new HttpError(400, "self", "That is your own codename.");
  if (await blockedEitherWay(env, user.id, target)) throw notFound();

  const owner = env.OWNER_ACCOUNT || "";
  const now = await stateOf(env, user.id, target);
  /* A request to the owner still waiting from before it was accepted at
     once goes through below, as a new one would. */
  if (now === "friends" || (now === "asked" && target !== owner)) return json({ handle, state: now }, request, env);

  /* The owner's account has no limit (the owner, 22 November 2026: "Have
     friend requests auto approved for me and lift the limit."); anyone
     else keeps theirs, also when asking the owner. A request already
     standing is counted in the follows, so it is not counted twice. */
  if (user.id !== owner && now !== "asked") {
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM follows WHERE user_id = ?`).bind(user.id).first<{ n: number }>();
    if ((n?.n ?? 0) >= MAX_FOLLOWS) throw new HttpError(409, "too_many", `You can have up to ${MAX_FOLLOWS} friends and requests.`);
  }

  /* A request to the owner is accepted at once (the same decision): both
     follows are written, so the two are friends, nothing waits in the
     owner's Field Post, and the answer says "friends", as Accept does.
     It costs the sender nothing of the day's 20 sends, since nothing is
     sent to anyone. */
  if (owner && target === owner) {
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(user.id, target, nowIso()),
      env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(target, user.id, nowIso()),
      env.DB.prepare(`DELETE FROM friend_asks WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)`).bind(user.id, target, target, user.id),
      env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'friend_ask'`).bind(target, user.id),
    ]);
    return json({ handle, state: "friends" }, request, env);
  }

  if (now === "asks_you") {
    /* Accept: the follow returned. They asked, so nobody is told more. */
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(user.id, target, nowIso()),
      env.DB.prepare(`DELETE FROM friend_asks WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)`).bind(user.id, target, target, user.id),
    ]);
    return json({ handle, state: "friends" }, request, env);
  }

  /* A new request. Their inbox hears of it at most once in 30 days. */
  const recent = await env.DB.prepare(`SELECT 1 FROM friend_asks WHERE from_id = ? AND to_id = ? AND at >= ?`)
    .bind(user.id, target, since()).first();
  if (!recent) await spendSend(env, user.id);
  await env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`)
    .bind(user.id, target, nowIso()).run();
  if (!recent) {
    await env.DB.prepare(
      `INSERT INTO friend_asks (from_id, to_id, at, declined) VALUES (?, ?, ?, 0)
       ON CONFLICT (from_id, to_id) DO UPDATE SET at = excluded.at, declined = 0`,
    ).bind(user.id, target, nowIso()).run();
    /* An earlier notice of a request goes first: one notice, not two. */
    await env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'friend_ask'`).bind(target, user.id).run();
    await putNotice(env, target, user.id, "friend_ask", {});
  }
  return json({ handle, state: "asked" }, request, env);
}

/* POST /friends/:handle/decline -> { ok } (idempotent)

   Their request goes: their follow of you, and the notice. They are not
   told, and cannot ask again for 30 days. */
export async function decline(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFriendAsks(env);
  const asker = await userIdByHandle(env, handle);
  if (!asker || asker === user.id) return json({ ok: true }, request, env);
  /* Only a request that stands can be declined: friends are not undone here. */
  const st = await stateOf(env, user.id, asker);
  if (st !== "asks_you") return json({ ok: true }, request, env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM follows WHERE user_id = ? AND follows_id = ?`).bind(asker, user.id),
    env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'friend_ask'`).bind(user.id, asker),
    env.DB.prepare(
      `INSERT INTO friend_asks (from_id, to_id, at, declined) VALUES (?, ?, ?, 1)
       ON CONFLICT (from_id, to_id) DO UPDATE SET declined = 1`,
    ).bind(asker, user.id, nowIso()),
  ]);
  return json({ ok: true }, request, env);
}

/* GET /friends/state?h=A,B,... -> { states: { A: "none" | "asked" | "asks_you" | "friends" } }

   What Add friend says beside each handle on a page. Your own handle, an
   unknown one and anyone blocked either way are left out, so the page
   shows no button for them. At most 100 handles at a time. */
export async function states(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFriendAsks(env);
  const raw = new URL(request.url).searchParams.get("h") || "";
  const handles = [...new Set(raw.split(",").filter((h) => HANDLE_RE.test(h)))];
  if (handles.length > MAX_STATES) throw new HttpError(400, "too_many", `At most ${MAX_STATES} codenames at a time.`);
  const out: Record<string, FriendState> = {};
  if (!handles.length) return json({ states: out }, request, env);
  const { results } = await env.DB.prepare(
    `SELECT u.handle,
            EXISTS (SELECT 1 FROM follows f WHERE f.user_id = ?1 AND f.follows_id = u.id) AS mine,
            EXISTS (SELECT 1 FROM follows f WHERE f.user_id = u.id AND f.follows_id = ?1) AS theirs,
            EXISTS (SELECT 1 FROM friend_asks a WHERE a.from_id = ?1 AND a.to_id = u.id AND a.declined = 1 AND a.at >= ?2) AS declined
       FROM users u
      WHERE u.handle IN (${handles.map((_, i) => `?${i + 3}`).join(",")})
        AND u.id <> ?1
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id) OR (b.user_id = u.id AND b.blocked_id = ?1))`,
  ).bind(user.id, since(), ...handles).all<{ handle: string; mine: number; theirs: number; declined: number }>();
  for (const r of results ?? []) out[r.handle] = stateFrom(r.mine, r.theirs, r.declined);
  return json({ states: out }, request, env);
}
