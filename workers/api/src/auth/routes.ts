import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authorizeUrl, exchangeCode, fetchProfile, isProviderName } from "./providers.js";
import { clearCookie, mintSession, readSessionToken, requireUser, revokeAllForUser, revokeSession, sessionCookie } from "./session.js";
import { clearStateCookie, mintState, verifyState } from "./state.js";
import { listIdentities, rerollHandle as rerollHandleFor, resolveUser } from "../db.js";
import type { Env } from "../env.js";

/* Only same-origin app paths. Blocks "//evil.com" (protocol-relative)
   and backslash tricks that some URL parsers normalise to a slash. */
export function safeRedirectPath(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
  return raw;
}

/* Where a COMPLETED sign-in lands: the path that was asked for, plus
   ?auth=ok.

   The marker is how the page learns it should ask who it is. The app
   keeps a hard rule that an anonymous visitor's browser never contacts
   this API, so it cannot simply probe /auth/me on every load to find
   out; and the session cookie is HttpOnly, so it cannot look. The
   marker costs nothing to forge and is worth nothing forged: a page
   that sees it makes one request, and without a real session that
   request answers 401. */
export function landing(env: Env, path: string): string {
  const u = new URL(safeRedirectPath(path), env.APP_ORIGIN);
  u.searchParams.set("auth", "ok");
  return u.toString();
}

export async function limit(env: Env, request: Request): Promise<void> {
  if (!env.AUTH_LIMIT) return;
  const key = request.headers.get("CF-Connecting-IP") ?? "anon";
  const { success } = await env.AUTH_LIMIT.limit({ key });
  if (!success) throw new HttpError(429, "rate_limited", "Too many attempts. Try again shortly.");
}

/* GET /auth/login?provider=&redirect=

   Writes nothing. The state is signed and carries itself; see state.ts
   for why it is not in a store and what the cookie is for. */
export async function login(request: Request, env: Env): Promise<Response> {
  await limit(env, request);
  const url = new URL(request.url);
  const provider = url.searchParams.get("provider") ?? "";
  if (!isProviderName(provider)) throw new HttpError(400, "bad_provider", "Unknown sign-in provider.");

  const { state, cookie } = await mintState(env, provider, safeRedirectPath(url.searchParams.get("redirect")));

  // Response.redirect() returns immutable headers, and this response has
  // to carry a cookie.
  return new Response(null, {
    status: 302,
    headers: { Location: authorizeUrl(provider, env, url, state), "Set-Cookie": cookie },
  });
}

/* GET /auth/callback/:provider */
export async function callback(request: Request, env: Env, providerParam: string): Promise<Response> {
  await limit(env, request);
  const url = new URL(request.url);
  if (!isProviderName(providerParam)) throw new HttpError(400, "bad_provider", "Unknown sign-in provider.");

  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  if (!state || !code) return fail(env, "missing_code");

  const checked = await verifyState(env, request, state, providerParam);
  if (!checked.ok) return fail(env, checked.reason);

  let user;
  try {
    const token = await exchangeCode(providerParam, env, url, code);
    user = await resolveUser(env, providerParam, await fetchProfile(providerParam, token));
  } catch (e) {
    // An unverified email is the user's problem to fix, not a 500 --
    // send them back with something they can act on.
    if (e instanceof HttpError && e.code === "email_unverified") return fail(env, "email_unverified");
    throw e;
  }

  const { token: sessionToken, expiresAt } = await mintSession(env, user.id, request.headers.get("User-Agent"));
  const headers = new Headers({ Location: landing(env, checked.redirect) });
  headers.append("Set-Cookie", sessionCookie(env, sessionToken, expiresAt));
  // The nonce cookie has done its job. Clearing it is also what makes a
  // second run of this same callback URL fail the state check.
  headers.append("Set-Cookie", clearStateCookie(env));
  return new Response(null, { status: 302, headers });
}

/* Failures land on the settings page, which is where the account card
   lives and the only page that knows how to explain them. The reason
   travels as a query parameter so the message is in the app's voice. */
function fail(env: Env, reason: string): Response {
  const headers = new Headers({ Location: `${env.APP_ORIGIN}/settings/?auth_error=${encodeURIComponent(reason)}` });
  headers.append("Set-Cookie", clearStateCookie(env));
  return new Response(null, { status: 302, headers });
}

/* GET /auth/me */
export async function me(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user, expiresAt } = await requireUser(request, env, ctx);
  // expiresAt is returned so the client can size its offline grace
  // window from the truth instead of assuming the default TTL.
  return json({ user: { ...user, providers: await listIdentities(env, user.id) }, expiresAt }, request, env);
}

/* POST /auth/handle/reroll -- a new generated handle.

   Handles are generated, never typed (see handle.ts), so this is the only
   way to change one. It goes through the same limiter as sign-in: a
   handle is cheap to make, but each reroll is a uniqueness read and a
   write, and nobody needs more than a few. */
export async function rerollHandle(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  const handle = await rerollHandleFor(env, user.id);
  return json({ handle }, request, env);
}

/* POST /auth/logout   — idempotent, even with an already-dead session. */
export async function logout(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  const token = readSessionToken(request, env);
  if (token) await revokeSession(env, token);
  return json({ ok: true }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
}

/* DELETE /auth/account -- erase the account and everything in it.

   The privacy page promises this, so it has to actually be complete: R2
   objects first (they are not covered by any foreign key), then the user
   row, whose ON DELETE CASCADE takes identities, sessions and the sync
   index with it. Unused sign-in links for the address go too; they are
   keyed by email, not by user, so no cascade reaches them.

   R2 before D1 on purpose. If the delete fails halfway, orphaned bytes
   nobody can reach are recoverable; a live account pointing at bytes that
   are already gone is not. */
export async function deleteAccount(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);

  // R2 has no cascade, so enumerate and remove explicitly.
  let cursor: string | undefined;
  do {
    const listed = await env.SYNC.list({ prefix: `u/${user.id}/`, cursor });
    if (listed.objects.length) {
      await env.SYNC.delete(listed.objects.map((o) => o.key));
    }
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);

  await env.DB.batch([
    env.DB.prepare(`DELETE FROM magic_links WHERE email = ?`).bind(user.email),
    env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(user.id),
  ]);

  return json({ ok: true }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
}

/* POST /auth/logout-all — the payoff of opaque sessions. */
export async function logoutAll(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await revokeAllForUser(env, user.id);
  return json({ ok: true }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
}
