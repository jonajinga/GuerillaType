import { assertTrustedOrigin, HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { cleanPicture, limitUser, readJsonObject, servedPicture } from "./common.js";
import type { Env } from "../env.js";

/* The account's picture (release 41b; plans/boards.md, "Accounts keep
   more, and fewer words about privacy", which changes release 38's A10).

   The account keeps one picture id (users.pic, migration 0020): one
   short id from the site's own drawings and pictures, never a file. The
   browser sends it when it changes and after sign-in. Who sees it:

     - you, always;
     - everyone else, wherever they see you (release 554, the owner's
       decision of December 16, 2026: the true account picture
       everywhere; until then someone who was not a friend saw only the
       public page's picture, while that page was on);
     - nobody either of you has blocked, ever.
   A run you share names you itself, in its link: that is the browser's,
   not this.

   An account whose browser has not sent a picture yet (NULL) shows the
   public profile's, when there is one, and otherwise the one its
   codename draws (servedPicture, common.ts; the owner, December 25,
   2026: everyone is somebody at first sight); "" is a choice of none. */

/* PUT /me/picture { pic } -> { pic }: the account's picture, or none
   for "", null or anything that is not a picture id. */
export async function putPicture(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "That is not a picture.");
  const raw = body.pic;
  if (raw !== null && raw !== "" && typeof raw !== "string") throw new HttpError(400, "bad_picture", "That is not a picture.");
  const pic = raw ? cleanPicture(raw) : "";
  if (pic === null) throw new HttpError(400, "bad_picture", "That is not a picture.");
  await env.DB.prepare(`UPDATE users SET pic = ? WHERE id = ?`).bind(pic, user.id).run();
  return json({ pic: pic || null }, request, env);
}

/* D1 takes at most 100 bound values a query. */
const CHUNK = 90;

/* handles -> handle -> the picture as `viewerId` may see it, or null.
   One query per 90 handles. A handle that is not an account is left
   out of the map, which callers read as none. */
export async function picturesFor(env: Env, viewerId: string, handles: readonly (string | null | undefined)[]): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  const list = [...new Set(handles.filter((h): h is string => typeof h === "string" && h.length > 0))];
  for (let i = 0; i < list.length; i += CHUNK) {
    const part = list.slice(i, i + CHUNK);
    const marks = part.map((_, j) => `?${j + 2}`).join(", ");
    const { results } = await env.DB.prepare(
      `SELECT u.handle, u.id,
              EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id)
                                                OR (b.user_id = u.id AND b.blocked_id = ?1)) AS blk,
              CASE
                WHEN u.id = ?1 THEN u.pic
                WHEN EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id)
                                                    OR (b.user_id = u.id AND b.blocked_id = ?1)) THEN NULL
                ELSE COALESCE(u.pic, (SELECT p.pic FROM public_profiles p WHERE p.user_id = u.id))
              END AS pic
         FROM users u WHERE u.handle IN (${marks})`,
    ).bind(viewerId, ...part).all<{ handle: string; id: string; blk: number; pic: string | null }>();
    for (const r of results ?? []) out.set(r.handle, r.blk ? null : servedPicture(r.pic, r.handle));
  }
  return out;
}

/* One handle's picture as `viewerId` may see it. */
export async function pictureFor(env: Env, viewerId: string, handle: string | null | undefined): Promise<string | null> {
  if (!handle) return null;
  return (await picturesFor(env, viewerId, [handle])).get(handle) ?? null;
}
