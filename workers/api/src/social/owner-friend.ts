import { nowIso } from "../crypto.js";
import { ensureFriendAsks } from "./friend-asks.js";
import type { Env } from "../env.js";

/* Friends with the owner (the owner, 22 November 2026: "I'd like
   everyone to start as friends with me automatically." and, the same
   day, "yes all accounts should be added as my friend.").

   A friendship here is the two follows that Add friend and an invite
   link write, nothing more, so it is an ordinary one: either side ends
   it on People (DELETE /friends/:handle), a block ends it as any block
   does, and it gives each side only what any friend has. Nothing is
   sent to the owner, who would otherwise hear of every account.

   Two ways in:
   - befriendOwner, for a new account, called by resolveUser (db.ts)
     beside the welcome dispatch as the account is made, and from nowhere
     else. A second sign-in, a second way in or a link by email finds the
     account already made and never comes here, so a friendship that was
     ended is never written again.
   - befriendEveryone, once, for the accounts made before, from the
     hourly sweep (src/sweep.ts). It records that it ran, for the account
     in OWNER_ACCOUNT, in owner_friend_done (migration 0060, or made here
     on first use), and never runs again for it.

   Both do nothing when OWNER_ACCOUNT is unset or names no account, and
   neither touches the owner's own account. */

export const OWNER_FRIEND_KIND = "owner_friend";

export async function befriendOwner(env: Env, userId: string): Promise<void> {
  const owner = env.OWNER_ACCOUNT || "";
  if (!owner || owner === userId) return;
  const at = nowIso();
  /* The SELECT finds no row when OWNER_ACCOUNT names no account, so
     nothing is written. A new account has no blocks, and nobody can
     have blocked an id that did not exist. */
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) SELECT ?1, id, ?2 FROM users WHERE id = ?3 ON CONFLICT DO NOTHING`).bind(userId, at, owner),
    env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) SELECT id, ?1, ?2 FROM users WHERE id = ?3 ON CONFLICT DO NOTHING`).bind(userId, at, owner),
  ]);
}

let made = false;
async function ensureDone(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS owner_friend_done (owner_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, at TEXT NOT NULL, n INTEGER NOT NULL)`,
  ).run();
  made = true;
}

/* The accounts made before: each becomes the owner's friend, once, with
   a dispatch in its Field Post that says so (kind owner_friend, from the
   owner, read in the owner's words by social/welcome.js). It is a
   notice like any other: it goes after 30 days, or when Delete is
   pressed, and it shows only while the two are friends. No notification
   is sent for it: it is written here, not through putNotice.

   Who is made a friend:
   - an account with no follow either way between it and the owner, and
     no block either way;
   - an account whose friend request to the owner still stands (from
     before such requests were accepted at once): the request is
     accepted, as pressing Add friend again would.
   Who is left alone: an account already the owner's friend (nothing to
   do, and no dispatch), one that follows the owner or is followed by the
   owner without the other (one of the two ended the friendship, or a
   request stands that is not to the owner), and one either has blocked.

   One D1 batch, so it all happens or none of it does. Returns how many
   accounts became friends, or -1 when there was nothing to do. */
export async function befriendEveryone(env: Env): Promise<number> {
  const owner = env.OWNER_ACCOUNT || "";
  if (!owner) return -1;
  await ensureDone(env);
  if (await env.DB.prepare(`SELECT 1 FROM owner_friend_done WHERE owner_id = ?`).bind(owner).first()) return -1;
  if (!(await env.DB.prepare(`SELECT 1 FROM users WHERE id = ?`).bind(owner).first())) return -1;
  await ensureFriendAsks(env);
  const at = nowIso();
  const noBlock = `NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = u.id AND b.blocked_id = ?1) OR (b.user_id = ?1 AND b.blocked_id = u.id))`;
  const none = `NOT EXISTS (SELECT 1 FROM follows f WHERE (f.user_id = u.id AND f.follows_id = ?1) OR (f.user_id = ?1 AND f.follows_id = u.id))`;
  const standing = `(EXISTS (SELECT 1 FROM follows f WHERE f.user_id = u.id AND f.follows_id = ?1)
     AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.user_id = ?1 AND f.follows_id = u.id)
     AND EXISTS (SELECT 1 FROM friend_asks a WHERE a.from_id = u.id AND a.to_id = ?1 AND a.declined = 0))`;
  /* This run's dispatches, by their time: the follows and the clearing
     below go by them, so they reach exactly the accounts chosen first. */
  const chosen = `SELECT n.user_id FROM notices n WHERE n.kind = '${OWNER_FRIEND_KIND}' AND n.from_id = ?1 AND n.at = ?2`;
  const res = await env.DB.batch([
    env.DB.prepare(
      `INSERT OR IGNORE INTO notices (id, user_id, from_id, kind, data, ref, at)
       SELECT 'of-' || u.id, u.id, ?1, '${OWNER_FRIEND_KIND}', '{}', NULL, ?2 FROM users u
        WHERE u.id != ?1 AND ${noBlock} AND (${none} OR ${standing})`,
    ).bind(owner, at),
    env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) SELECT user_id, ?1, ?2 FROM (${chosen}) WHERE true ON CONFLICT DO NOTHING`).bind(owner, at),
    env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) SELECT ?1, user_id, ?2 FROM (${chosen}) WHERE true ON CONFLICT DO NOTHING`).bind(owner, at),
    env.DB.prepare(`DELETE FROM friend_asks WHERE to_id = ?1 AND from_id IN (${chosen})`).bind(owner, at),
    env.DB.prepare(`DELETE FROM notices WHERE user_id = ?1 AND kind = 'friend_ask' AND from_id IN (${chosen})`).bind(owner, at),
    env.DB.prepare(`INSERT INTO owner_friend_done (owner_id, at, n) VALUES (?1, ?2, (SELECT COUNT(*) FROM (${chosen})))`).bind(owner, at),
  ]);
  return res[0]?.meta.changes ?? 0;
}
