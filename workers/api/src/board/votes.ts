import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { DAY_MS, nowIso } from "../crypto.js";
import type { Env } from "../env.js";
import { pushStored } from "../push/send.js";
import { requireUser } from "../auth/session.js";
import { limitUser, readJsonObject } from "../social/common.js";
import { requireOwner } from "../messages/routes.js";
import { COUNT_FLOOR, POST_COUNT_FLOOR, VOTES_CLOSED } from "../../../../src/assets/js/board/fields.js";

/* Votes, following and merging (release 48; plans/board.md, release 48,
   and plans/boards.md, "Release 48").

   The rules, each with a test in test/board-votes.test.ts:
   - one vote per account per post, from an account at least a day old,
     as for ranked runs; a vote can be taken back. Votes close when a post
     is Live or Not planned, and the count stays (48.7 A);
   - only counts are ever shown, never a voter or a follower, each the
     true count from 1 (the owner, 22 November 2026, ended 48.2 A and
     48.3 A's floor of 10): the public answer gives null only for none;
   - a vote follows the post; Follow turns that off, or on, per post;
   - a change of status or an update from the owner sends one inbox
     notice a post to each follower whose switch, Posts you follow, is on,
     and always to the signed-in senders of the messages behind the post:
     the one it was published from and those the owner added as asks
     (48.4 A);
   - the asks are messages the owner adds on the desk; their count is
     worked out from them and shown apart from votes;
   - a merge is final (48.5 A): votes, followers and asks move to the
     post merged into, each account counted once, and the old number
     leads there. */

const DAY = DAY_MS;
const N_RE = /^[1-9]\d{0,8}$/;

const noPost = () => new HttpError(404, "no_post", "That post is not on the board. It may have been taken down.");

export const shown = (n: number | null | undefined) => (typeof n === "number" && n >= COUNT_FLOOR ? n : null);
/* A post's votes and follows, from 1 (release 92). */
export const shownPost = (n: number | null | undefined) => (typeof n === "number" && n >= POST_COUNT_FLOOR ? n : null);
export const votesOpen = (status: string) => !(VOTES_CLOSED as readonly string[]).includes(status);

type Counts = { votes: number; followers: number; asks: number };

/* The counts of each post, for the owner exactly and for the public
   through `shown`. */
export async function countsFor(env: Env, ids: number[]): Promise<Map<number, Counts>> {
  const out = new Map<number, Counts>();
  for (const id of ids) out.set(id, { votes: 0, followers: 0, asks: 0 });
  if (!ids.length) return out;
  /* The numbers go as one value, as routes.ts's updatesFor sends them. */
  const all = JSON.stringify(ids);
  const [v, f, a] = await env.DB.batch([
    env.DB.prepare(`SELECT post_id, COUNT(*) AS n FROM board_votes WHERE post_id IN (SELECT value FROM json_each(?)) GROUP BY post_id`).bind(all),
    env.DB.prepare(`SELECT post_id, COUNT(*) AS n FROM board_follows WHERE post_id IN (SELECT value FROM json_each(?)) GROUP BY post_id`).bind(all),
    env.DB.prepare(`SELECT post_id, COUNT(*) AS n FROM board_asks WHERE post_id IN (SELECT value FROM json_each(?)) GROUP BY post_id`).bind(all),
  ]);
  for (const [rows, key] of [[v, "votes"], [f, "followers"], [a, "asks"]] as const) {
    for (const r of (rows!.results ?? []) as { post_id: number; n: number }[]) {
      const c = out.get(r.post_id);
      if (c) c[key] = r.n;
    }
  }
  return out;
}

/* Where a merged post's number leads, or null. */
export async function mergedInto(env: Env, n: string): Promise<number | null> {
  if (!N_RE.test(n)) return null;
  const r = await env.DB.prepare(`SELECT into_n FROM board_merges WHERE from_n = ?`).bind(Number(n)).first<{ into_n: number }>();
  return r ? r.into_n : null;
}

async function livePost(env: Env, n: string) {
  if (!N_RE.test(n)) throw noPost();
  const row = await env.DB.prepare(`SELECT id, title, status FROM board_posts WHERE id = ?`).bind(Number(n)).first<{ id: number; title: string; status: string }>();
  if (!row) throw noPost();
  return row;
}

/* An account at least a day old, as for ranked runs; the votes with
   fixed answers (release 71) ask the same. */
export async function oldEnough(env: Env, userId: string): Promise<boolean> {
  const u = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(userId).first<{ created_at: string }>();
  return !!u && Date.now() - Date.parse(u.created_at) >= DAY;
}

async function mineOf(env: Env, postId: number, status: string, userId: string) {
  const [v, f, old] = await Promise.all([
    env.DB.prepare(`SELECT 1 FROM board_votes WHERE post_id = ? AND user_id = ?`).bind(postId, userId).first(),
    env.DB.prepare(`SELECT 1 FROM board_follows WHERE post_id = ? AND user_id = ?`).bind(postId, userId).first(),
    oldEnough(env, userId),
  ]);
  const c = (await countsFor(env, [postId])).get(postId)!;
  return { voted: !!v, following: !!f, open: votesOpen(status), canVote: old, votes: shownPost(c.votes), followers: shownPost(c.followers) };
}

/* GET /board/:n/me -> { voted, following, open, canVote, votes, followers }: this
   account's own vote and follow on a post, for its page. */
export async function mine(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const p = await livePost(env, n);
  return json(await mineOf(env, p.id, p.status, user.id), request, env);
}

/* POST /board/:n/vote -> mine; DELETE takes the vote back. A vote
   follows the post; taking it back leaves the follow as it is. */
export async function vote(request: Request, env: Env, ctx: ExecutionContext, n: string, on: boolean): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const p = await livePost(env, n);
  if (!votesOpen(p.status)) throw new HttpError(409, "votes_closed", "Voting has closed on this post. Its count stays.");
  if (on) {
    if (!(await oldEnough(env, user.id))) throw new HttpError(403, "account_too_new", "Votes open 24 hours after an account is created.");
    const at = nowIso();
    await env.DB.batch([
      env.DB.prepare(`INSERT OR IGNORE INTO board_votes (post_id, user_id, at) VALUES (?, ?, ?)`).bind(p.id, user.id, at),
      env.DB.prepare(`INSERT OR IGNORE INTO board_follows (post_id, user_id, at) VALUES (?, ?, ?)`).bind(p.id, user.id, at),
    ]);
  } else {
    await env.DB.prepare(`DELETE FROM board_votes WHERE post_id = ? AND user_id = ?`).bind(p.id, user.id).run();
  }
  return json(await mineOf(env, p.id, p.status, user.id), request, env);
}

/* PUT /board/:n/follow { on } -> mine */
export async function follow(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_follow", "Follow is on or off.");
  const p = await livePost(env, n);
  if (body.on) {
    await env.DB.prepare(`INSERT OR IGNORE INTO board_follows (post_id, user_id, at) VALUES (?, ?, ?)`).bind(p.id, user.id, nowIso()).run();
  } else {
    await env.DB.prepare(`DELETE FROM board_follows WHERE post_id = ? AND user_id = ?`).bind(p.id, user.id).run();
  }
  return json(await mineOf(env, p.id, p.status, user.id), request, env);
}

/* ------------------------------------------------------------ notices */

/* Who hears of a change to post `?`: its followers whose switch is on,
   and, always, the signed-in senders of its message and of its asks.
   Bound with the post's id three times. Each account once (UNION). */
const HEARERS = `
  SELECT f.user_id AS uid FROM board_follows f LEFT JOIN inbox_prefs p ON p.user_id = f.user_id
   WHERE f.post_id = ? AND COALESCE(p.posts, 1) = 1
  UNION SELECT m.user_id FROM board_posts bp JOIN messages m ON m.id = bp.message_id
   WHERE bp.id = ? AND m.user_id IS NOT NULL
  UNION SELECT m.user_id FROM board_asks a JOIN messages m ON m.id = a.message_id
   WHERE a.post_id = ? AND m.user_id IS NOT NULL`;

/* The statements that tell the hearers of post `from` about post `to`
   (the same post, but for a merge): one notice a post for each, which
   replaces any earlier one. Never the owner, who made the change. */
export function noticeSteps(env: Env, from: number, to: number, owner: string, data: unknown) {
  return [
    env.DB.prepare(`DELETE FROM notices WHERE kind = 'board' AND ref IN (?, ?) AND user_id IN (${HEARERS})`)
      .bind(String(from), String(to), from, from, from),
    env.DB.prepare(
      `INSERT INTO notices (id, user_id, from_id, kind, data, ref, at)
       SELECT lower(hex(randomblob(12))), uid, ?, 'board', ?, ?, ? FROM (${HEARERS}) WHERE uid IS NOT NULL AND uid != ?`,
    ).bind(owner, JSON.stringify(data), String(to), nowIso(), from, from, from, owner),
  ];
}

export async function notify(env: Env, post: { id: number; title: string }, owner: string, change: { status?: string; update?: true }) {
  const since = nowIso();
  await env.DB.batch(noticeSteps(env, post.id, post.id, owner, { n: post.id, title: post.title, ...change }));
  /* And to the hearers' devices (release 78, Board news). */
  await pushStored(env, { kind: "board", ref: String(post.id), since });
}

/* -------------------------------------------------------------- the desk */

/* What the desk shows of a post beyond the public: the exact counts and
   the messages added as asks. */
export async function deskExtras(env: Env, postId: number) {
  const c = (await countsFor(env, [postId])).get(postId)!;
  const r = await env.DB.prepare(
    `SELECT a.message_id AS id, m.ref FROM board_asks a JOIN messages m ON m.id = a.message_id WHERE a.post_id = ? ORDER BY a.at`,
  ).bind(postId).all<{ id: string; ref: string }>();
  return { votes: c.votes, followers: c.followers, asks: c.asks, askMessages: r.results ?? [] };
}

/* POST /desk/board/:n/asks { ref } -> { ok }: a message, by its
   reference, asks for this post (48.4 A). A message asks for one post at
   most, and the message a post was published from is not an ask. */
export async function deskAsk(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const p = await livePost(env, n);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const ref = typeof body.ref === "string" ? body.ref.trim().toUpperCase() : "";
  const m = ref ? await env.DB.prepare(`SELECT id FROM messages WHERE ref = ?`).bind(ref).first<{ id: string }>() : null;
  if (!m) throw new HttpError(404, "no_message", "No message has that reference.");
  if (await env.DB.prepare(`SELECT 1 FROM board_posts WHERE message_id = ?`).bind(m.id).first()) {
    throw new HttpError(409, "already", "That message is on the board as a post of its own.");
  }
  const at = await env.DB.prepare(`SELECT post_id FROM board_asks WHERE message_id = ?`).bind(m.id).first<{ post_id: number }>();
  if (at && at.post_id !== p.id) throw new HttpError(409, "already", "That message already asks for another post.");
  await env.DB.prepare(`INSERT OR IGNORE INTO board_asks (message_id, post_id, at) VALUES (?, ?, ?)`).bind(m.id, p.id, nowIso()).run();
  return json({ ok: true }, request, env);
}

/* DELETE /desk/board/:n/asks/:id -> { ok } */
export async function deskUnask(request: Request, env: Env, ctx: ExecutionContext, n: string, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const p = await livePost(env, n);
  await env.DB.prepare(`DELETE FROM board_asks WHERE message_id = ? AND post_id = ?`).bind(id, p.id).run();
  return json({ ok: true }, request, env);
}

/* POST /desk/board/:n/merge { into } -> { into }: final (48.5 A). The
   old post's hearers are told first, then its votes, followers and asks
   move, each account counted once (INSERT OR IGNORE on the pair), its
   message becomes an ask of the new post so its sender keeps hearing,
   every number that led to it leads to the new post, and it goes. */
export async function deskMerge(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const owner = await requireOwner(request, env, ctx);
  const from = await livePost(env, n);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const into = await livePost(env, String(body.into ?? ""));
  if (into.id === from.id) throw new HttpError(400, "same_post", "Choose another post to merge into.");
  const at = nowIso();
  await env.DB.batch([
    ...noticeSteps(env, from.id, into.id, owner, { n: into.id, title: into.title, merged: from.title }),
    env.DB.prepare(`INSERT OR IGNORE INTO board_votes (post_id, user_id, at) SELECT ?, user_id, at FROM board_votes WHERE post_id = ?`).bind(into.id, from.id),
    env.DB.prepare(`INSERT OR IGNORE INTO board_follows (post_id, user_id, at) SELECT ?, user_id, at FROM board_follows WHERE post_id = ?`).bind(into.id, from.id),
    env.DB.prepare(`UPDATE board_asks SET post_id = ? WHERE post_id = ?`).bind(into.id, from.id),
    env.DB.prepare(
      `INSERT OR IGNORE INTO board_asks (message_id, post_id, at) SELECT message_id, ?, ? FROM board_posts WHERE id = ? AND message_id IS NOT NULL`,
    ).bind(into.id, at, from.id),
    env.DB.prepare(`UPDATE board_merges SET into_n = ? WHERE into_n = ?`).bind(into.id, from.id),
    env.DB.prepare(`INSERT INTO board_merges (from_n, into_n, at) VALUES (?, ?, ?)`).bind(from.id, into.id, at),
    env.DB.prepare(`DELETE FROM board_posts WHERE id = ?`).bind(from.id),
  ]);
  await pushStored(env, { kind: "board", ref: String(into.id), since: at });
  return json({ into: into.id }, request, env);
}
