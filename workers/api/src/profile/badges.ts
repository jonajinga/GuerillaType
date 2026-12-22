import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { readJsonObject, userIdByHandle } from "../social/common.js";
import { requireOwner } from "../messages/routes.js";
import type { Env } from "../env.js";

/* Badges the owner gives by hand (plans/open-source.md, question 7;
   migration 0108). One is given this way, "contributor": it marks help
   with building the site, the code or the texts, and is never a gift of
   money. Early adopter is not here; it is worked out from the account's
   age (profile/routes.ts, badgesFor).

   - GET /desk/badges: who holds one, each with the handle, the badge and
     the day it was given.
   - POST /desk/badges { handle, badge }: gives it. Giving it again keeps
     the first date.
   - DELETE /desk/badges { handle, badge }: takes it back.
   Each answers the owner alone: 404 to anyone else, as the rest of the
   desk does. A badge is given to a generated handle, never a name. */

export const GIVEN_BADGES = ["contributor"] as const;

const isMissingTable = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));

/* The badges an account was given by hand, for its profile. With no
   table yet, none; it never fails the profile. */
export async function givenBadgesOf(env: Env, userId: string): Promise<{ id: string; grantedAt: string }[]> {
  try {
    const { results } = await env.DB.prepare(`SELECT badge AS id, given_at AS grantedAt FROM given_badges WHERE user_id = ? ORDER BY given_at, badge`)
      .bind(userId).all<{ id: string; grantedAt: string }>();
    return (results ?? []).filter((b) => (GIVEN_BADGES as readonly string[]).includes(b.id));
  } catch (e) {
    if (isMissingTable(e)) return [];
    throw e;
  }
}

async function target(request: Request, env: Env): Promise<{ id: string; badge: string }> {
  const body = await readJsonObject(request, 1024, "That is too long.");
  const badge = typeof body.badge === "string" ? body.badge : "";
  if (!(GIVEN_BADGES as readonly string[]).includes(badge)) {
    throw new HttpError(400, "bad_badge", `That badge is not given by hand. Use one of: ${GIVEN_BADGES.join(", ")}.`);
  }
  const id = typeof body.handle === "string" ? await userIdByHandle(env, body.handle.trim()) : null;
  if (!id) throw new HttpError(404, "no_such_handle", "No account has that handle. Check it and try again.");
  return { id, badge };
}

/* GET /desk/badges -> { badges: [{ handle, badge, givenAt }], known: [id] } */
export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  let badges: unknown[] = [];
  try {
    const { results } = await env.DB.prepare(`SELECT u.handle AS handle, g.badge AS badge, g.given_at AS givenAt
        FROM given_badges g JOIN users u ON u.id = g.user_id ORDER BY g.given_at DESC LIMIT 500`).all();
    badges = results ?? [];
  } catch (e) {
    if (!isMissingTable(e)) throw e;
  }
  return json({ badges, known: GIVEN_BADGES }, request, env);
}

/* POST /desk/badges { handle, badge } -> { badges, known } */
export async function deskGive(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const owner = await requireOwner(request, env, ctx);
  const { id, badge } = await target(request, env);
  try {
    await env.DB.prepare(`INSERT INTO given_badges (user_id, badge, given_at, given_by) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id, badge) DO NOTHING`)
      .bind(id, badge, new Date().toISOString(), owner).run();
  } catch (e) {
    if (isMissingTable(e)) throw new HttpError(503, "not_ready", "Badges are not ready yet. Try again later.");
    throw e;
  }
  return deskList(request, env, ctx);
}

/* DELETE /desk/badges { handle, badge } -> { badges, known } */
export async function deskTake(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const { id, badge } = await target(request, env);
  try {
    await env.DB.prepare(`DELETE FROM given_badges WHERE user_id = ? AND badge = ?`).bind(id, badge).run();
  } catch (e) {
    if (isMissingTable(e)) throw new HttpError(503, "not_ready", "Badges are not ready yet. Try again later.");
    throw e;
  }
  return deskList(request, env, ctx);
}
