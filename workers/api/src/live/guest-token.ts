import { b64urlText, hmacSha256, sha256Hex, textFromB64url, timingSafeEqual } from "../crypto.js";
import type { Env } from "../env.js";

/* A guest's token: who a person with no account is, for one code and for
   two hours (B13). It is signed by this service and kept by nobody but
   the visitor's own tab. A race's room reads it (routes.ts), and so may
   any other kind of thing a code names (codes.ts).

   `guestMark` is what the service may keep of a guest who makes
   something: a scrambled mark of the token's id, never the id, so the
   row says "the same visit" to the one who holds the token and nothing
   to anybody else. */

export type GuestToken = { r: string; id: string; h: string; exp: number };

export async function signGuest(env: Env, g: GuestToken): Promise<string> {
  const body = b64urlText(JSON.stringify(g));
  return `${body}.${await hmacSha256(env.STATE_SECRET, "live-guest:" + body)}`;
}

/* The token's contents, or null: signed by this service, for this code,
   not past its two hours. */
export async function readGuest(env: Env, token: unknown, code: string): Promise<GuestToken | null> {
  if (typeof token !== "string" || token.length > 400) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (!timingSafeEqual(sig, await hmacSha256(env.STATE_SECRET, "live-guest:" + body))) return null;
  try {
    const g = JSON.parse(textFromB64url(body)) as GuestToken;
    if (g.r !== code || typeof g.id !== "string" || typeof g.h !== "string" || typeof g.exp !== "number" || g.exp < Date.now()) return null;
    return g;
  } catch { return null; }
}

export const guestMark = async (id: string): Promise<string> => (await sha256Hex("play-guest:" + id)).slice(0, 32);
