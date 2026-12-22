import { HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser } from "../social/common.js";
import { groupOf } from "../social/groups.js";
import type { Env } from "../env.js";

/* A camp's room (plans/games.md, section 7): one at a time, seen by the
   camp's members and nobody else, on the camp's page and on Play
   together. Nobody is told that it opened: a member finds it there.

     GET /play/camp/<id> -> { name, room: { code, game, size, free } | null }

   A room is named only while it is open to the person who asks: not when
   it is full, and not when a block stands between them and anyone in it
   (room.ts, facts). */

const roomOf = (env: Env, code: string) => env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName(code));
const notYours = () => new HttpError(404, "no_group", "You are not in that camp.");

export async function campFor(env: Env, id: unknown, userId: string): Promise<{ id: string; name: string }> {
  const g = typeof id === "string" && id.length <= 64 ? await groupOf(env, id) : null;
  const m = g && (await env.DB.prepare(`SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ? AND joined = 1`).bind(g.id, userId).first());
  if (!g || !m) throw notYours();
  return g;
}
export async function campRoom(env: Env, campId: string, userId: string) {
  const row = await env.DB.prepare(`SELECT code FROM camp_rooms WHERE group_id = ?`).bind(campId).first<{ code: string }>();
  if (!row) return null;
  const f = await roomOf(env, row.code).facts(userId);
  /* Someone already seated may always go back. */
  if (!f.open || (!f.free && !(await roomOf(env, row.code).seated("u:" + userId)))) return null;
  return { code: row.code, game: f.game, size: f.size, free: f.free };
}
export const keepCampRoom = (env: Env, campId: string, code: string) =>
  env.DB.prepare(`INSERT OR REPLACE INTO camp_rooms (group_id, code, made_at) VALUES (?, ?, ?)`).bind(campId, code, new Date().toISOString()).run();

export async function get(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const camp = await campFor(env, id, user.id);
  return json({ name: camp.name, room: await campRoom(env, camp.id, user.id) }, request, env, { headers: NO_STORE });
}
export async function sweepCampRooms(env: Env): Promise<void> {
  await env.DB.prepare(`DELETE FROM camp_rooms WHERE made_at < ?`).bind(new Date(Date.now() - 86_400_000).toISOString()).run();
}
