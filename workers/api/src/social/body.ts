import { assertTrustedOrigin, HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { limitUser, readJsonObject } from "./common.js";
import { parseBody, bodyId, BODY_MAX } from "../../../../lib/og/body-record.js";
import type { Env } from "../env.js";

/* A person's body, beside their picture (plans/gorilla-body.md, section 9).

   The browser sends the open profile's body (PUT /me/body) when it
   changes, while its switch, Show what I wear, is on, and none when the
   switch is off. The switch starts on (the owner's rule: every feature
   starts on, and each can be turned off).

   Nothing is taken on trust. The value is read by the site's own reader
   (lib/og/body-record.js), the one the pages draw from, and written back
   by its writer, so what is kept is always one of the site's own builds,
   coats, and stances, 64 characters at most, with no free text and no
   free color. A value that does not read is refused, and the person keeps
   what they had. The plain body, Oak in the theme's ink, is kept as none:
   a person who never chose and one who chose it back look the same.

   Wherever this service names a person beside their picture, the body
   goes with it (social/ranks.ts, withRanks): `body` beside a `handle`,
   `fromBody` beside a `from`, `withBody` beside a `with`. An object with
   no picture gets none, so a person whose picture is kept from a viewer
   (a block; social/pictures.ts) keeps their body from them too. It is
   read in the same query as what the picture wears (social/worn.ts).

   A kind's own choice that does not fit the picture's character is left
   in the value and dropped where it is drawn (bodyOptions). */

const PLAIN = bodyId() as string;
const SORRY = "That is not a body.";

/* The value as it is kept: the site's own writing of it, "" for the
   plain body or none, and null for anything that does not read. */
export function cleanBody(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return "";
  if (typeof v !== "string" || v.length > BODY_MAX) return null;
  const b = parseBody(v);
  if (!b) return null;
  const id = bodyId(b) as string;
  return id === PLAIN ? "" : id;
}

const notReady = (e: unknown) => /no such (column|table)/i.test(String((e as Error)?.message ?? e));

/* PUT /me/body { body } -> { body }: the account's body, or none for "",
   null and the plain body. */
export async function putBody(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const sent = await readJsonObject(request, 256, SORRY);
  const body = cleanBody(sent.body);
  if (body === null) throw new HttpError(400, "bad_body", SORRY);
  try {
    await env.DB.prepare(`UPDATE users SET body = ? WHERE id = ?`).bind(body || null, user.id).run();
  } catch (e) {
    if (notReady(e)) throw new HttpError(503, "not_ready", "Your character's body can't be shown to others yet. Try again later.");
    throw e;
  }
  return json({ body: body || null }, request, env);
}
