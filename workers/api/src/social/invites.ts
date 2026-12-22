/* Finding friends (release 96; plans/sharing-friends-duels.md, release
   96, with the owner's answers Q8 and Q10 of 21 November 2026).

   An invite: a code a person makes and hands out, as a link
   (/f/<code>), a QR code of that link, or the code read aloud. Whoever
   opens it, signed in, and presses Add friend becomes their friend at
   once, since both chose: one by handing out the code, the other by the
   press. A code lasts INVITE_DAYS days or INVITE_USES friends, whichever
   comes first, and its maker can cancel it at any time; making a new one
   ends the old. Opening a code shows its maker's handle and picture and
   nothing else. A code of someone you blocked, or who blocked you,
   answers as an unknown one.

   People your friends know (Q10): on for everyone unless turned off
   (the owner, 23 November 2026; social/defaults.ts, where a row of
   opt_outs means off; friends_known, where a row meant on, is no longer
   read). A person appears to another only when both have it on, and
   share a friend; it
   shows the handle, the picture and how many friends they share, never
   which. Turning it off takes you out at once.

     POST   /friends/invite            { code, until, uses, max }: a new code
     GET    /friends/invite            { invite }: yours, or null
     DELETE /friends/invite            { ok }: cancel it
     GET    /friends/invite/:code      { handle, pic }: whose code (public)
     GET    /friends/invite/:code/preview  { handle }: for a link preview (public, cached briefly)
     POST   /friends/invite/:code      { handle, friends: true }: add them
     GET    /friends/known             { on, people: [{ handle, pic, shared }] }
     PUT    /friends/known { on }      { on } */
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { nowIso, isoIn, DAY_MS } from "../crypto.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "./common.js";
import { picturesFor } from "./pictures.js";
import { ensureFriendAsks } from "./friend-asks.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "./defaults.js";
import { INVITE_DAYS, INVITE_USES, MAX_FOLLOWS, normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import type { Env } from "../env.js";

const CREATE = [
  `CREATE TABLE IF NOT EXISTS friend_invites (
    code TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL, ends_at TEXT NOT NULL,
    uses INTEGER NOT NULL DEFAULT 0, max_uses INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_friend_invites_user ON friend_invites(user_id)`,
  `CREATE TABLE IF NOT EXISTS friends_known (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    at TEXT NOT NULL) WITHOUT ROWID`,
];
let made = false;
export async function ensureInvites(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

const unknown = () => new HttpError(404, "no_invite", "That code is not in use. It may have ended or been cancelled.");
type Row = { code: string; user_id: string; ends_at: string; uses: number; max_uses: number };

async function liveInvite(env: Env, code: string): Promise<(Row & { handle: string }) | null> {
  const c = normalizeInvite(code);
  if (!c) return null;
  const r = await env.DB.prepare(
    `SELECT i.code, i.user_id, i.ends_at, i.uses, i.max_uses, u.handle FROM friend_invites i JOIN users u ON u.id = i.user_id WHERE i.code = ?`,
  ).bind(c).first<Row & { handle: string }>();
  if (!r || r.ends_at <= nowIso() || r.uses >= r.max_uses) return null;
  return r;
}
const shape = (r: Row) => ({ code: r.code, until: r.ends_at, uses: r.uses, max: r.max_uses });
const blocked = async (env: Env, a: string, b: string) => !!(await env.DB.prepare(
  `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
).bind(a, b, b, a).first());

export async function makeInvite(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureInvites(env);
  const now = nowIso();
  const until = isoIn(INVITE_DAYS * DAY_MS);
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    try {
      await env.DB.batch([
        env.DB.prepare(`DELETE FROM friend_invites WHERE user_id = ?`).bind(user.id),
        env.DB.prepare(`INSERT INTO friend_invites (code, user_id, created_at, ends_at, uses, max_uses) VALUES (?, ?, ?, ?, 0, ?)`)
          .bind(code, user.id, now, until, INVITE_USES),
      ]);
      return json(shape({ code, user_id: user.id, ends_at: until, uses: 0, max_uses: INVITE_USES }), request, env, { headers: NO_STORE });
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A code could not be made just now. Try again.");
}

export async function myInvite(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await ensureInvites(env);
  const r = await env.DB.prepare(`SELECT code, user_id, ends_at, uses, max_uses FROM friend_invites WHERE user_id = ?`).bind(user.id).first<Row>();
  const live = r && r.ends_at > nowIso() && r.uses < r.max_uses ? shape(r) : null;
  return json({ invite: live }, request, env, { headers: NO_STORE });
}

export async function cancelInvite(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await ensureInvites(env);
  await env.DB.prepare(`DELETE FROM friend_invites WHERE user_id = ?`).bind(user.id).run();
  return json({ ok: true }, request, env);
}

/* Whose code: public, so a link opened signed out can say who invites
   you and ask you to sign in. Limited as any public read is. */
export async function readInvite(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  await limitClient(env, request);
  await ensureInvites(env);
  const r = await liveInvite(env, code);
  if (!r) throw unknown();
  const session = await authenticate(request, env, ctx).catch(() => null);
  const viewer = session && session.user ? session.user.id : "";
  if (viewer && viewer !== r.user_id && (await blocked(env, viewer, r.user_id))) throw unknown();
  const pic = (await picturesFor(env, viewer || r.user_id, [r.handle])).get(r.handle) ?? null;
  return json({ handle: r.handle, pic, mine: viewer === r.user_id }, request, env, { headers: NO_STORE });
}

/* GET /friends/invite/:code/preview -> { handle }: what a link preview
   of /f/<code> shows (functions/f/[[code]].js), the handle anyone with
   the link sees already, and nothing else: no picture, no session read.
   Only a live code; any other answers 404, and the preview falls back
   to the site's own. Cached for five minutes. */
export async function previewInvite(request: Request, env: Env, code: string): Promise<Response> {
  await limitClient(env, request);
  await ensureInvites(env);
  const r = await liveInvite(env, code);
  if (!r) throw unknown();
  return json({ handle: r.handle }, request, env, { headers: { "Cache-Control": "public, max-age=300" } });
}

export async function acceptInvite(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureInvites(env);
  const r = await liveInvite(env, code);
  if (!r || (await blocked(env, user.id, r.user_id))) throw unknown();
  if (r.user_id === user.id) throw new HttpError(400, "self", "That is your own code.");
  const has = async (a: string, b: string) => !!(await env.DB.prepare(`SELECT 1 FROM follows WHERE user_id = ? AND follows_id = ?`).bind(a, b).first());
  const count = async (a: string) => (await env.DB.prepare(`SELECT COUNT(*) AS n FROM follows WHERE user_id = ?`).bind(a).first<{ n: number }>())?.n ?? 0;
  const mine = await has(user.id, r.user_id), theirs = await has(r.user_id, user.id);
  if (mine && theirs) return json({ handle: r.handle, friends: true }, request, env);
  /* No limit for the owner's account, on either side (the owner, 22
     November 2026: "lift the limit"). */
  if (!mine && user.id !== env.OWNER_ACCOUNT && (await count(user.id)) >= MAX_FOLLOWS) throw new HttpError(409, "too_many", `You can have up to ${MAX_FOLLOWS} friends and requests.`);
  if (!theirs && r.user_id !== env.OWNER_ACCOUNT && (await count(r.user_id)) >= MAX_FOLLOWS) throw new HttpError(409, "their_too_many", "They have as many friends as there can be.");
  const at = nowIso();
  await ensureFriendAsks(env);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(user.id, r.user_id, at),
    env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(r.user_id, user.id, at),
    /* A request either way is answered by the code. */
    env.DB.prepare(`DELETE FROM friend_asks WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)`).bind(user.id, r.user_id, r.user_id, user.id),
    env.DB.prepare(`UPDATE friend_invites SET uses = uses + 1 WHERE code = ?`).bind(r.code),
  ]);
  return json({ handle: r.handle, friends: true }, request, env);
}

/* People your friends know: both sides have it on, a friend in common, not
   already following each other, no block either way. At most 10, most
   friends in common first. The owner's account is never the friend in
   common: since 22 November 2026 nearly every account is the owner's
   friend (social/owner-friend.ts), so through it everyone who has
   this on would be suggested to everyone else who has it on. The owner can
   still be suggested, and sees suggestions, as anyone. */
export async function known(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureInvites(env);
  const on = !(await optedOut(env, user.id, "known"));
  if (!on) return json({ on: false, people: [] }, request, env, { headers: NO_STORE });
  const r = await env.DB.prepare(
    `WITH mine AS (
       SELECT a.follows_id AS id FROM follows a JOIN follows b ON b.user_id = a.follows_id AND b.follows_id = a.user_id WHERE a.user_id = ?1 AND a.follows_id != ?2
     ), theirs AS (
       SELECT a.user_id AS who, a.follows_id AS friend FROM follows a JOIN follows b ON b.user_id = a.follows_id AND b.follows_id = a.user_id
        WHERE a.follows_id IN (SELECT id FROM mine)
     )
     SELECT u.handle, COUNT(DISTINCT t.friend) AS shared FROM theirs t
       JOIN users u ON u.id = t.who
      WHERE t.who != ?1
        AND ${notOptedOut("t.who", "known")}
        AND NOT EXISTS (SELECT 1 FROM follows f WHERE (f.user_id = ?1 AND f.follows_id = t.who) OR (f.user_id = t.who AND f.follows_id = ?1))
        AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.user_id = ?1 AND bl.blocked_id = t.who) OR (bl.user_id = t.who AND bl.blocked_id = ?1))
      GROUP BY t.who ORDER BY shared DESC, u.handle LIMIT 10`,
  ).bind(user.id, env.OWNER_ACCOUNT || "").all<{ handle: string; shared: number }>();
  const rows = r.results ?? [];
  const pics = await picturesFor(env, user.id, rows.map((x) => x.handle));
  return json({ on: true, people: rows.map((x) => ({ handle: x.handle, pic: pics.get(x.handle) ?? null, shared: x.shared })) }, request, env, { headers: NO_STORE });
}

export async function setKnown(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureInvites(env);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_known", "It is on or off.");
  await ensureDefaults(env);
  await env.DB.batch([
    setOptOut(env, user.id, "known", !body.on),
    env.DB.prepare(`DELETE FROM friends_known WHERE user_id = ?`).bind(user.id),
  ]);
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
