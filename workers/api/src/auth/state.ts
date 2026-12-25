import { b64urlText, hmacSha256, randomToken, textFromB64url, timingSafeEqual } from "../crypto.js";
import { HttpError } from "../http.js";
import { isDev, type Env } from "../env.js";

/* The OAuth `state` parameter, without a store.

   The first version of this Worker kept `state` in KV: one write on
   /auth/login, one read and one delete on the callback. KV's free tier
   allows 1,000 writes a day, and /auth/login is unauthenticated, so that
   store was a hard ceiling of a thousand sign-in STARTS a day and the
   easiest thing on the whole surface to exhaust on purpose.

   So the state carries itself. It is `payload.signature`, where the
   payload names the provider, the path to return to, a nonce and an
   expiry, and the signature is an HMAC over the payload with a secret
   only this Worker holds. Nothing is written anywhere.

   Signing alone proves WE issued the state. It does not prove it was
   issued to THIS browser, and that is the property that matters: without
   it an attacker can start a sign-in, stop before the callback, and hand
   the finished callback URL to a victim, who then lands signed in to the
   attacker's account and practises into it (login CSRF). The KV version
   had the same hole. The nonce closes it: it rides in the state AND in a
   short-lived HttpOnly cookie set on /auth/login, and the callback
   refuses a state whose nonce is not the one in the cookie. A state lifted
   from another browser has no matching cookie.

   Replay: the cookie is cleared on the callback, and the provider's
   authorisation code is single-use, so a second run of the same callback
   URL fails twice over. */

const STATE_TTL_SECONDS = 600;

interface StatePayload {
  p: string;   // provider
  r: string;   // path to return to, already validated as same-origin
  n: string;   // nonce, mirrored in the cookie
  e: number;   // expiry, epoch seconds
  o?: 1;       // only sign in: make no account
}

export type StateFailure = "expired_state" | "state_mismatch";

export const stateCookieName = (env: Env) => (isDev(env) ? "gt_oauth" : "__Host-gt_oauth");

/* A missing secret must never degrade into an unsigned or guessable
   state. Fail closed and say so in the log, not to the client. */
export function secretOf(env: Env): string {
  if (!env.STATE_SECRET || env.STATE_SECRET.length < 16) {
    console.error("[guerillatype-api] STATE_SECRET is missing or too short");
    throw new HttpError(500, "server_misconfigured", "Sign-in is not configured.");
  }
  return env.STATE_SECRET;
}

function cookie(env: Env, value: string, maxAge: number): string {
  // SameSite=Lax for the same reason as the session cookie: the callback
  // is a cross-site top-level navigation back from the provider, and
  // Strict would withhold the cookie on exactly that hop.
  const parts = [`${stateCookieName(env)}=${value}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`];
  if (!isDev(env)) parts.push("Secure");
  return parts.join("; ");
}

export const clearStateCookie = (env: Env) => cookie(env, "", 0);

export async function mintState(
  env: Env, provider: string, redirect: string, only = false,
): Promise<{ state: string; cookie: string }> {
  const payload: StatePayload = {
    p: provider,
    r: redirect,
    n: randomToken(16),
    e: Math.floor(Date.now() / 1000) + STATE_TTL_SECONDS,
    ...(only ? { o: 1 as const } : {}),
  };
  const body = b64urlText(JSON.stringify(payload));
  const sig = await hmacSha256(secretOf(env), body);
  return { state: `${body}.${sig}`, cookie: cookie(env, payload.n, STATE_TTL_SECONDS) };
}

function readCookie(request: Request, name: string): string | null {
  const raw = request.headers.get("Cookie");
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

export async function verifyState(
  env: Env, request: Request, state: string, provider: string,
): Promise<{ ok: true; redirect: string; only?: true } | { ok: false; reason: StateFailure }> {
  const dot = state.lastIndexOf(".");
  if (dot <= 0) return { ok: false, reason: "state_mismatch" };
  const body = state.slice(0, dot);
  const sig = state.slice(dot + 1);

  // Signature first. Nothing inside the payload is trusted, or even
  // parsed, until this passes.
  const expected = await hmacSha256(secretOf(env), body);
  if (!timingSafeEqual(sig, expected)) return { ok: false, reason: "state_mismatch" };

  let payload: StatePayload;
  try {
    payload = JSON.parse(textFromB64url(body)) as StatePayload;
  } catch {
    return { ok: false, reason: "state_mismatch" };
  }
  if (typeof payload.e !== "number" || payload.e * 1000 <= Date.now()) return { ok: false, reason: "expired_state" };
  if (payload.p !== provider) return { ok: false, reason: "state_mismatch" };

  // The cookie lives exactly as long as the state, so a missing cookie on
  // an otherwise valid state almost always means the ten minutes ran out
  // in a browser that then dropped it. Say "expired", which is what the
  // person can act on.
  const nonce = readCookie(request, stateCookieName(env));
  if (!nonce) return { ok: false, reason: "expired_state" };
  if (typeof payload.n !== "string" || !timingSafeEqual(nonce, payload.n)) return { ok: false, reason: "state_mismatch" };

  return { ok: true, redirect: typeof payload.r === "string" ? payload.r : "/", ...(payload.o === 1 ? { only: true as const } : {}) };
}
