import { HttpError, readBodyCapped } from "../http.js";
import { seededPicture } from "../../../../src/assets/js/util/default-picture.js";
import { clientKey } from "../auth/routes.js";
import type { Env } from "../env.js";

/* Helpers shared by the public profile, leaderboard and follow routes. */

/* Generated handles (auth/handle.ts): two capitalised words and three
   digits, sometimes with a "-xxxx" discriminator. Anything outside this
   shape cannot be a handle, so it is refused before it reaches a query. */
export const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

/* One limiter (SOCIAL_LIMIT in wrangler.jsonc) for the whole surface.
   Signed-in requests are keyed by account, as /sync is; the public reads
   (a profile page, a board) by client address, as /auth is. */
async function limitKey(env: Env, key: string): Promise<void> {
  if (!env.SOCIAL_LIMIT) return;
  const { success } = await env.SOCIAL_LIMIT.limit({ key });
  if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
}
export const limitUser = (env: Env, userId: string) => limitKey(env, "u:" + userId);
/* A class (release 75): a pupil has no account, and a class's pupils
   often share one address, so a pupil's writes are keyed by the pupil
   and a known code by its class, not by address. */
export const limitBy = (env: Env, key: string) => limitKey(env, key);
export const limitClient = (env: Env, request: Request) =>
  limitKey(env, "ip:" + clientKey(request.headers.get("CF-Connecting-IP")));

/* A handle to an account id, or null. Exact match: handles are typed
   exactly (there is no search), and the UNIQUE index on users.handle is
   case-sensitive, so a case-folded lookup would scan the table. */
export async function userIdByHandle(env: Env, handle: string): Promise<string | null> {
  if (!HANDLE_RE.test(handle)) return null;
  const row = await env.DB.prepare(`SELECT id FROM users WHERE handle = ?`).bind(handle).first<{ id: string }>();
  return row ? row.id : null;
}

/* Public reads are cached for a minute by whoever may cache them. A
   response that depends on who is asking (a board with "me", a friends
   filter, hidden blocked entries) must never be: it is private and not
   stored. Vary covers the credentials too, so a browser cannot hand a
   signed-in response to a signed-out request or the other way round. */
export function cacheHeaders(personal: boolean): Record<string, string> {
  return {
    "Cache-Control": personal ? "private, no-store" : "public, max-age=60",
    "Vary": "Origin, Cookie, Authorization",
  };
}

/* Release 89 (plans/boards.md, "Release 89, reports kept and caches
   cleared"): the owner asked that Remove my entries clear every cached
   copy of what it removes. Cloudflare keeps none at its edge: an answer
   this Worker makes is stored in Cloudflare's cache only if the Worker
   puts it there (the Cache API), and it never does, so neither a cache
   delete nor a purge has anything to take. What remained were the copies
   that "public, max-age=60" let any browser, and any proxy between, keep
   for a minute. So an answer that lists people's leaderboard entries (a
   board, the hub, the weekly hour, Most improved, the rating, Time typed
   and Skill) may now be kept by the browser that asked, for its minute,
   and by no shared cache; and a proof, which holds a person's
   keystrokes, is kept by no cache at all (NO_STORE), so once its entry
   is removed the next request for it, from anyone, is a 404. */
export function boardHeaders(personal: boolean): Record<string, string> {
  return {
    "Cache-Control": personal ? "private, no-store" : "private, max-age=60",
    "Vary": "Origin, Cookie, Authorization",
  };
}

export const NO_STORE: Record<string, string> = {
  "Cache-Control": "no-store",
  "Vary": "Origin, Cookie, Authorization",
};

/* A JSON body, refused past `max` bytes (413) or when it does not parse
   to an object (400). */
export async function readJsonObject(request: Request, max: number, tooLarge: string): Promise<Record<string, unknown>> {
  const bytes = await readBodyCapped(request, max, tooLarge);
  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new HttpError(400, "bad_json", "The request body is not valid JSON.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "bad_json", "The request body must be a JSON object.");
  }
  return value as Record<string, unknown>;
}

export const round2 = (x: number) => Math.round(x * 100) / 100;

export const isDay = (s: unknown): s is string => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(s + "T00:00:00Z");
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === s;
};

/* The shape of a picture id: "m:<cut>:<face>:<bandana>", with a fifth
   field for a character other than the gorilla
   ("m:head:grin:teal:chimpanzee"), or "bg:<background or cover id>". The site's engine/public-summary.js
   holds the same, and scripts/check-pictures.mjs keeps them alike. The
   site draws only the ids it knows, so an id of the right shape that it
   does not know shows as the letter disc. */
export const PICTURE_RE = /^(?:m:[a-z]{2,12}:[a-z]{2,16}:[a-z0-9-]{2,24}(?::[a-z0-9-]{2,24})?|bg:[A-Za-z0-9_-]{1,80}(?::[A-Za-z0-9_-]{1,80})?)$/;
export const cleanPicture = (v: unknown): string | null => (typeof v === "string" && PICTURE_RE.test(v) ? v : null);
/* The picture to send for an account that others may see. One whose
   browser has sent none yet (NULL, and no public page's either) is
   somebody all the same: the character, face, and bandana its codename
   draws (util/default-picture.js, the site's own module), from free
   parts alone and the same every time. "" is a choice of none and
   stays none. */
export const servedPicture = (v: unknown, handle: string | null | undefined): string | null =>
  v === null || v === undefined ? (handle ? cleanPicture(seededPicture(handle)) : null) : cleanPicture(v);
