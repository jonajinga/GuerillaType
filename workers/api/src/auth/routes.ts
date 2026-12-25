import { forgetRacer } from "../live/forget.js";
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { leaveAll } from "../social/exchanges.js";
import { authorizeUrl, exchangeCode, fetchProfile, isProviderName } from "./providers.js";
import { clearCookie, readSessionToken, requireUser, revokeAllForUser, revokeSession } from "./session.js";
import { signInHere } from "./place.js";
import { clearStateCookie, mintState, verifyState } from "./state.js";
import { listIdentities, rerollHandle as rerollHandleFor, resolveUser } from "../db.js";
import { nowIso, sha256Hex } from "../crypto.js";
import { sweepUserPrefix } from "../sweep.js";
import { dropSessionDevice, dropUserDevices, dropUserDevicesStep, ensurePushTable } from "../push/store.js";
import { isOwnerAccount } from "../social/owner-picture.js";
import { testCoinsOf } from "../social/test-coins.js";
import { campsKept, passOnStatements, tellKeepers } from "../social/groups.js";
import type { Env } from "../env.js";

/* Only same-origin app paths.

   This used to be three string checks: starts with "/", not with "//",
   no backslash. That is not how the URL that is finally built gets read.
   The WHATWG URL parser deletes every tab, LF and CR before it parses, so
   "/\t/evil.example" passed all three checks and then became
   "//evil.example", a scheme-relative URL to another host, straight after
   a real sign-in. Checking strings against a parser is a losing game, so
   the answer is decided by the parser itself: resolve the path against a
   placeholder origin and keep it only if it is still on that origin.

   Three belts on top of that, each cheap:
   - control characters and backslashes are refused outright, so nothing
     depends on how a particular parser treats them;
   - what is returned is the parser's own normalised path, not the raw
     string, so what was checked is what gets used;
   - that normalised path must not itself start with "//". Dot segments
     can produce one ("/.//evil.example" normalises to "//evil.example" on
     the SAME origin), and a path like that, resolved again later against
     the app's origin, would be scheme-relative. */
const PLACEHOLDER_ORIGIN = "https://app.invalid";

export function safeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/")) return "/";
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return "/";
  let u: URL;
  try { u = new URL(raw, PLACEHOLDER_ORIGIN); } catch { return "/"; }
  if (u.origin !== PLACEHOLDER_ORIGIN) return "/";
  const path = u.pathname + u.search + u.hash;
  return path.startsWith("//") ? "/" : path;
}

/* Where a COMPLETED sign-in lands: the path that was asked for, plus
   ?auth=ok.

   The marker is how the page learns it should ask who it is. The app
   keeps a hard rule that an anonymous visitor's browser never contacts
   this API, so it cannot simply probe /auth/me on every load to find
   out; and the session cookie is HttpOnly, so it cannot look. The
   marker costs nothing to forge and is worth nothing forged: a page
   that sees it makes one request, and without a real session that
   request answers 401.

   The path is checked again here, and the final URL's origin is compared
   with the app's, whatever the path says. Return paths are stored: in
   signed OAuth states (ten minutes) and in sign-in link rows (fifteen),
   and some of those were written by the older, weaker check. This is the
   last step before the browser is sent somewhere, so it is the one place
   that can guarantee it is never somewhere else. */
export function landing(env: Env, path: string): string {
  const app = new URL(env.APP_ORIGIN).origin;
  let u = new URL(safeRedirectPath(path), app);
  if (u.origin !== app) u = new URL("/", app);
  u.searchParams.set("auth", "ok");
  return u.toString();
}

/* The limiter's key for a client address.

   An IPv4 address is one subscriber. An IPv6 address is not: a home or a
   phone is normally handed a whole /64, which is eighteen quintillion
   addresses, and anyone can pick a fresh one for every request. Keying
   on the full address meant the limiter never bound for those clients,
   so an IPv6 address is keyed on its /64. */
export function clientKey(ip: string | null): string {
  if (!ip) return "anon";
  if (!ip.includes(":")) return ip;
  const lower = ip.toLowerCase();
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
  if (mapped) return mapped[1]!;
  const halves = lower.split("::");
  if (halves.length > 2) return lower;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  let groups = head;
  if (halves.length === 2) {
    const fill = 8 - head.length - tail.length;
    if (fill < 1) return lower;
    groups = [...head, ...Array<string>(fill).fill("0"), ...tail];
  }
  // Anything odd (an embedded IPv4 tail, say) falls back to the whole
  // address, which is no worse than before.
  if (groups.length !== 8 || !groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return lower;
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":") + "::/64";
}

export async function limit(env: Env, request: Request): Promise<void> {
  if (!env.AUTH_LIMIT) return;
  const key = clientKey(request.headers.get("CF-Connecting-IP"));
  const { success } = await env.AUTH_LIMIT.limit({ key });
  if (!success) throw new HttpError(429, "rate_limited", "Too many attempts. Try again shortly.");
}

/* GET /auth/login?provider=&redirect=&only=1

   `only`: sign in, and make no account if there is none.

   Writes nothing. The state is signed and carries itself; see state.ts
   for why it is not in a store and what the cookie is for. */
export async function login(request: Request, env: Env): Promise<Response> {
  await limit(env, request);
  const url = new URL(request.url);
  const provider = url.searchParams.get("provider") ?? "";
  if (!isProviderName(provider)) throw new HttpError(400, "bad_provider", "Unknown sign-in provider.");

  const { state, cookie } = await mintState(env, provider, safeRedirectPath(url.searchParams.get("redirect")), url.searchParams.get("only") === "1");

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
    user = await resolveUser(env, providerParam, await fetchProfile(providerParam, token), !checked.only);
    if (!user) return fail(env, "no_account");
  } catch (e) {
    // An unverified email is the user's problem to fix, not a 500 --
    // send them back with something they can act on.
    if (e instanceof HttpError && e.code === "email_unverified") return fail(env, "email_unverified");
    throw e;
  }

  /* Google or GitHub may answer without asking anyone anything, so on a
     computer where this account is put away it is not a proof (place.ts). */
  const { away, cookies } = await signInHere(env, request, user.id, false);
  const headers = new Headers({ Location: away ? `${env.APP_ORIGIN}/who/?need=proof` : landing(env, checked.redirect) });
  for (const c of cookies) headers.append("Set-Cookie", c);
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
  // `owner` (22 November 2026) only for the account in OWNER_ACCOUNT
  // (social/owner-picture.ts); anyone else's answer is as before. Since
  // release 205 no page draws a different picture from it: the owner's
  // picture is the one the owner chose, as anyone's is.
  const owner = isOwnerAccount(env, user.id) ? { owner: true } : {};
  /* Coins for testing (social/test-coins.ts): only an account that holds
     a grant gets the field, and only in its own answer. */
  const granted = await testCoinsOf(env, user.id);
  return json({ user: { ...user, providers: await listIdentities(env, user.id), ...owner, ...(granted ? { testCoins: granted } : {}) }, expiresAt }, request, env);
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
  if (token) {
    /* This device's notifications end with its session (release 78). */
    await dropSessionDevice(env, await sha256Hex(token));
    await revokeSession(env, token);
  }
  return json({ ok: true }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
}

/* DELETE /auth/account -- erase the account and everything in it.

   The privacy page promises this, so it has to actually be complete: the
   user row, whose ON DELETE CASCADE takes identities, sessions, the sync
   index and the tombstones with it, and also the public profile,
   leaderboard entries and tickets, reports made by or about the account,
   and follows and blocks in either direction (migrations 0006-0008);
   unused sign-in links for the address, which are keyed by email, not by
   user, so no cascade reaches them; and every R2 object under the
   account's prefix, which no foreign key covers: the sync blobs and the
   leaderboard proofs (u/<id>/lb/...).

   The order matters because another device may be in the middle of an
   upload. That request authenticated before the deletion and may still
   be receiving its body, and it will write its object whenever the body
   arrives: possibly after any sweep of R2 this handler could do. So:

   1. D1 first, in one batch. From this instant no request can
      authenticate as this account, and the row that push() checks for
      before it records an upload is gone. The id is written to
      deleted_users in the same batch.
   2. Then R2 is swept. Any upload whose index row was written before
      step 1 wrote its object before that, so this sweep finds it.
   3. Any upload that lands later finds no user row when it records the
      upload, and deletes its own object (sync/routes.ts, push).
   4. If this Worker dies between 1 and 2, or R2 fails, or an upload
      cannot reach D1 to find out, the hourly sweep (src/sweep.ts) lists
      each prefix in deleted_users every hour for a day, then forgets the id.

   This used to sweep R2 first, on the grounds that bytes nobody can reach
   were "recoverable". Nothing ever recovered them; an upload in flight
   landed a full profile copy after the sweep and it stayed forever. */
export async function deleteAccount(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);

  /* Out of every gift exchange first, so nobody is left without a present;
     a failure here never keeps an account. */
  await leaveAll(env, user.id).catch((e) => console.error("[guerillatype-api] could not leave an exchange before deleting an account", e));

  /* Every device's notifications go in the same batch (release 78); the
     table is made first, so a missing one cannot fail the deletion. */
  await ensurePushTable(env);
  /* Its id and codename leave the races that kept them (live/forget.ts). */
  const races = await forgetRacer(env, user.id), camps = await campsKept(env, user.id);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO deleted_users (id, deleted_at) VALUES (?, ?)
       ON CONFLICT (id) DO UPDATE SET deleted_at = excluded.deleted_at`,
    ).bind(user.id, nowIso()),
    env.DB.prepare(`DELETE FROM magic_links WHERE email = ?`).bind(user.email),
    dropUserDevicesStep(env, user.id),
    ...races,
    /* The camps this person made pass to another member first. */
    ...passOnStatements(env, user.id),
    env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(user.id),
  ]);

  ctx.waitUntil(tellKeepers(env, camps));

  // The account is already gone, and the person has no session left to
  // retry with, so a failure here is not theirs to see: it would only
  // tell them the account still exists, which is false. The hourly sweep
  // finishes the job.
  try {
    await sweepUserPrefix(env, user.id);
  } catch (e) {
    console.error("[guerillatype-api] R2 sweep after account deletion failed; the hourly sweep will retry", e);
  }

  return json({ ok: true }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
}

/* POST /auth/logout-all — the payoff of opaque sessions. */
export async function logoutAll(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await dropUserDevices(env, user.id);
  await revokeAllForUser(env, user.id);
  return json({ ok: true }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
}
