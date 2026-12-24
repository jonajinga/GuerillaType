import { nowIso } from "../crypto.js";
import { WELCOME_KIND, welcomeDispatch } from "../../../../src/assets/js/social/welcome.js";
import { pictureFor } from "./pictures.js";
import type { Env } from "../env.js";

/* The welcome dispatch (22 November 2026; the owner: "Every new account
   should come with a nice 'Welcome to the Revolution' message and call
   each user Comrade." and "Definitely include my handle in the dispatch
   and invite them to add me as a friend and send me a duel as well (ps
   message).").

   One dispatch in a new account's Field Post, put there by resolveUser
   (db.ts) as the account is made, and never again. Its id is the
   account's own ("w-" and the account id), written with INSERT OR
   IGNORE, so a second call for the same account changes nothing, and
   nothing else calls it: an account is made once. It comes from the
   account itself (from_id is the new account), so no other person is
   named as its sender, and it holds only the handle it was made for. The
   words are the site's own (src/assets/js/social/welcome.js), filled in
   as the Field Post is read, with the account's handle as it is then and
   the owner's handle from OWNER_ACCOUNT, so a rerolled handle on either
   side reads right. Like every dispatch it goes 30 days after it was
   made (src/sweep.ts), or at once when Delete is pressed on it. It needs
   no switch and sends no notification: the account has no device yet. */

export const welcomeId = (userId: string) => `w-${userId}`;

export async function putWelcome(env: Env, userId: string, handle: string): Promise<void> {
  await env.DB.prepare(
    `INSERT OR IGNORE INTO notices (id, user_id, from_id, kind, data, ref, at) VALUES (?, ?, ?, ?, ?, NULL, ?)`,
  ).bind(welcomeId(userId), userId, userId, WELCOME_KIND, JSON.stringify({ handle }), nowIso()).run();
}

/* The owner's handle to name in the last lines, or "" when OWNER_ACCOUNT is
   unset, names no account, or is this account itself. */
export async function ownerHandleFor(env: Env, userId: string): Promise<string> {
  const owner = env.OWNER_ACCOUNT || "";
  if (!owner || owner === userId) return "";
  /* Nobody is asked to befriend someone either of them has blocked. */
  const blocked = await env.DB.prepare(
    `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
  ).bind(owner, userId, userId, owner).first();
  if (blocked) return "";
  const r = await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(owner).first<{ handle: string }>();
  return r?.handle || "";
}

/* The dispatch as the Field Post shows it, with the owner's picture
   beside those lines: the one the owner chose, as this account may see it
   (social/pictures.ts), the same picture as anyone's (release 205), or
   none. */
export async function welcomeFor(env: Env, userId: string, handle: string) {
  const boss = await ownerHandleFor(env, userId);
  const w = welcomeDispatch(handle, boss);
  return boss ? { ...w, psPic: await pictureFor(env, userId, boss) } : w;
}
