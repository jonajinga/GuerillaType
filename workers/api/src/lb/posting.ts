import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { limitUser, readJsonObject } from "../social/common.js";
import { optedOut, setOptOut } from "../social/defaults.js";
import type { Env } from "../env.js";

/* Post my runs to the boards (24 November 2026; plans/boards.md, "Post
   my runs to the boards").

   Since release 149 a ranked or qualifying run posts itself, and quote
   runs do too since "Quote runs post themselves". Everything starts on
   (the owner, 23 November 2026; social/defaults.ts), and each feature
   that shows a person to others can be turned off. This is that switch
   for the boards.

   On unless the person turned it off: a row in opt_outs (what =
   'boards', migration 0063) means off, so no migration was needed. Off,
   POST /lb/submit refuses every run from the account (accepted: false,
   reason posting_off) before it reads the ticket, from any device, and
   POST /lb/ticket refuses the weekly hour's, whose one start a week it
   would spend. A ranked run still gets its ticket, since the ticket
   carries the text; its answer says `posting: false`, so the card says
   the run was not posted. Nothing already on a board is touched:
   Remove my entries (DELETE /lb/me) does that. */

export const postingOff = (env: Env, userId: string) => optedOut(env, userId, "boards");

/* GET /lb/posting -> { on } */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await postingOff(env, user.id)) }, request, env);
}

/* PUT /lb/posting { on } -> { on } */
export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await optedOut(env, user.id, "boards"); // makes the table on first use
  await setOptOut(env, user.id, "boards", !body.on).run();
  return json({ on: body.on }, request, env);
}
