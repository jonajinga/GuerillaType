import { HttpError, assertTrustedOrigin, corsHeaders, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { requireOwner } from "../messages/routes.js";
import { limitClient, limitUser, readJsonObject } from "../social/common.js";
import { nowIso } from "../crypto.js";
import { campaignOn, FIRST_CAMPAIGN } from "../../../../src/assets/support/campaign.js";
import { DISPATCH } from "../../../../src/assets/support/words.js";
import type { Env } from "../env.js";

/* The yearly campaign (plans/support.md): the one value the owner sets
   from the desk, and the letter in the Field Post.

   - GET /support/state: { state }, "auto", "open" or "closed", public and
     cached a few minutes. Nothing else is ever in it.
   - GET and PUT /desk/support: the owner's only (404 to anyone else).
   - POST /support/letter: signed in. Puts one notice of kind "letter" in
     the caller's own Field Post, once for each campaign year, when the
     campaign is open on the server's UTC date and not before the first
     campaign. Otherwise 204 and nothing is written. No push is sent.
   The notice is from the account itself, so no one is named as its
   sender, like the welcome (social/welcome.ts). It goes like any notice:
   after 30 days, or at once when Delete is pressed on it. */

export const STATES = ["auto", "open", "closed"] as const;
export type State = typeof STATES[number];
export const LETTER_KIND = "letter";
const isMissingTable = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));
const NO_CONTENT = (request: Request, env: Env) => new Response(null, { status: 204, headers: { "Cache-Control": "no-store", ...corsHeaders(request, env) } });

export async function stateOf(env: Env): Promise<State> {
  try {
    const r = await env.DB.prepare(`SELECT state FROM support_state WHERE id = 1`).first<{ state: string }>();
    return r && (STATES as readonly string[]).includes(r.state) ? (r.state as State) : "auto";
  } catch (e) {
    if (isMissingTable(e)) return "auto";
    throw e;
  }
}

export async function publicState(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  return json({ state: await stateOf(env) }, request, env, { headers: { "Cache-Control": "public, max-age=300", "Vary": "Origin" } });
}

export async function deskGet(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  return json({ state: await stateOf(env) }, request, env);
}

export async function deskPut(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 256, "That is too long.");
  const state = body.state;
  if (typeof state !== "string" || !(STATES as readonly string[]).includes(state)) {
    throw new HttpError(400, "bad_state", "The campaign is by the dates, open or closed.");
  }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS support_state (id INTEGER PRIMARY KEY CHECK (id = 1), state TEXT NOT NULL CHECK (state IN ('auto', 'open', 'closed')), at TEXT NOT NULL)`).run();
  await env.DB.prepare(`INSERT INTO support_state (id, state, at) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET state = excluded.state, at = excluded.at`)
    .bind(state, nowIso()).run();
  return json({ state }, request, env);
}

export const letterId = (year: number, userId: string) => `g-${year}-${userId}`;

export async function letter(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const day = nowIso().slice(0, 10);
  if (day < FIRST_CAMPAIGN) return NO_CONTENT(request, env);
  const c = campaignOn(day, await stateOf(env));
  if (!c.open) return NO_CONTENT(request, env);
  const data = { year: c.year, title: DISPATCH.title, body: DISPATCH.body, href: "/support/", label: DISPATCH.label };
  await env.DB.prepare(
    `INSERT OR IGNORE INTO notices (id, user_id, from_id, kind, data, ref, at) VALUES (?, ?, ?, ?, ?, NULL, ?)`,
  ).bind(letterId(c.year, user.id), user.id, user.id, LETTER_KIND, JSON.stringify(data), nowIso()).run();
  return NO_CONTENT(request, env);
}
