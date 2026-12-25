import { nowIso } from "../crypto.js";
import { servedPicture } from "../social/common.js";
import type { Env } from "../env.js";

/* Whether the founder is here (plans/live-help.md, L2, "Presence").

   One row, founder_state (migration 0084). The desk's chat panel marks
   the founder online when it opens (its socket to the FounderHub, or
   POST /desk/chat/seen), says so again every 45 seconds while it stays
   open, and marks them offline when it closes. A read treats a `seen`
   older than three minutes as offline, so a desk that vanished without
   a word stops showing the founder within three minutes; the hub's alarm
   and the hourly sweep write it down.

   The founder is shown as here only with a handle set at the desk
   (founder_profile), so a visitor is never shown a founder without a
   name. What a visitor learns is the handle and the picture, nothing
   else. */

export const IDLE_MS = 3 * 60_000;

/* 3 to 24 letters, digits and spaces, one space at a time. */
export const HANDLE_RE = /^(?=.{3,24}$)[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/;

export type Founder = { name: string; picture: string | null };

type StateRow = { online: number; since: string | null; seen: string | null };

const fresh = (seen: string | null, now = Date.now()) => !!seen && now - Date.parse(seen) < IDLE_MS;

export async function founderHandle(env: Env): Promise<string | null> {
  const r = await env.DB.prepare(`SELECT handle FROM founder_profile WHERE id = 1`).first<{ handle: string }>();
  return r ? r.handle : null;
}

/* Is the founder here now: online, seen within three minutes. */
export async function isOnline(env: Env): Promise<boolean> {
  const r = await env.DB.prepare(`SELECT online, since, seen FROM founder_state WHERE id = 1`).first<StateRow>();
  return !!r && r.online === 1 && fresh(r.seen);
}

/* What a visitor is told: the founder's handle and picture while the
   founder is here, or null. Null too while the tables or the Durable
   Objects are not there yet. */
export async function founderNow(env: Env): Promise<Founder | null> {
  if (!env.CHAT_ROOM || !env.FOUNDER_HUB) return null;
  const owner = env.OWNER_ACCOUNT || "";
  try {
    const r = await env.DB.prepare(
      `SELECT s.online, s.seen, p.handle, u.pic
         FROM founder_state s JOIN founder_profile p ON p.id = 1 LEFT JOIN users u ON u.id = ?
        WHERE s.id = 1`,
    ).bind(owner).first<{ online: number; seen: string | null; handle: string; pic: string | null }>();
    if (!r || r.online !== 1 || !fresh(r.seen)) return null;
    return { name: r.handle, picture: servedPicture(r.pic, r.handle) };
  } catch {
    return null;
  }
}

/* The founder is here, as of now. */
export async function markSeen(env: Env): Promise<void> {
  const now = nowIso();
  await env.DB.prepare(
    `INSERT INTO founder_state (id, online, since, seen) VALUES (1, 1, ?1, ?1)
     ON CONFLICT (id) DO UPDATE SET online = 1, seen = ?1,
       since = CASE WHEN founder_state.online = 1 THEN founder_state.since ELSE ?1 END`,
  ).bind(now).run();
}

export async function markOffline(env: Env): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO founder_state (id, online, since, seen) VALUES (1, 0, NULL, NULL)
     ON CONFLICT (id) DO UPDATE SET online = 0, since = NULL`,
  ).run();
}

/* The three minutes, written down: true when it marked the founder
   offline just now. */
export async function expireIdle(env: Env): Promise<boolean> {
  const r = await env.DB.prepare(
    `UPDATE founder_state SET online = 0, since = NULL WHERE id = 1 AND online = 1 AND (seen IS NULL OR seen < ?)`,
  ).bind(new Date(Date.now() - IDLE_MS).toISOString()).run();
  return !!(r.meta && r.meta.changes);
}

/* Tell the hub the founder came or went, so every open panel and every
   room hears it at once. Never an error to the caller. */
export async function announce(env: Env): Promise<void> {
  if (!env.FOUNDER_HUB) return;
  try {
    await env.FOUNDER_HUB.get(env.FOUNDER_HUB.idFromName("founder")).presenceChanged();
  } catch (e) {
    console.error("[guerillatype-api] chat: presence was not announced", e);
  }
}
