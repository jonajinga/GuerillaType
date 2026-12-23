import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { cacheHeaders, limitClient, limitUser, readJsonObject } from "./common.js";
import { prefsOf, putNotice } from "./inbox.js";
import { MAX_WISHES, cleanWishes, wishable } from "../../../../src/assets/js/engine/wishlist.js";
import type { Env } from "../env.js";

/* The wishlist (the owner, December 22, 2026: "people can add things to
   a their wishlist, could be made public as well"; migration 0118).

   The list is the person's own, made in their browser and kept with
   their profile (engine/wishlist.js); signed in, the browser sends the
   whole list here in order, and this keeps it for three things a browser
   cannot do:

   - show it on their public page, unless they turned that off. It is on
     to begin with, as every feature is;
   - tell them, once for each thing, when one is listed in Trades that
     they may see (tellWishers). The switch for all of them is in the
     inbox (Prefs.wishes);
   - say how many people wish for a thing, from three up, and never who.

   Only a thing the Shop sells or sold may be on it: nothing earned, and
   nothing of the room while the room is away (wishable). A thing they
   own is left out wherever the list is read, so it is off the list from
   the moment it is theirs. */

const NOT_OWNED = `NOT EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = w.user_id AND h.item = w.item)`;
export const COUNT_FROM = 3;
/* The most told of one listing, the longest waiting first. The rest keep
   their place for the next. */
const TELL_MAX = 40;

async function view(env: Env, userId: string) {
  const [rows, off] = await env.DB.batch<any>([
    env.DB.prepare(`SELECT w.item, w.tell FROM wishlists w WHERE w.user_id = ? AND ${NOT_OWNED} ORDER BY w.pos, w.item`).bind(userId),
    env.DB.prepare(`SELECT 1 AS off FROM wishlist_off WHERE user_id = ?`).bind(userId),
  ]);
  return {
    items: (rows!.results ?? []).filter((r: any) => wishable(r.item)).map((r: any) => ({ item: r.item, tell: !!r.tell })),
    shown: !(off!.results ?? []).length,
  };
}

async function mine(request: Request, env: Env, ctx: ExecutionContext, write: boolean) {
  if (write) assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return user;
}

/* GET /wishlist -> { items: [{ item, tell }], shown } */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await mine(request, env, ctx, false);
  return json(await view(env, user.id), request, env);
}

/* PUT /wishlist { items: [id] } -> the view. The whole list, in order.
   A thing that was on it keeps its Tell me; a new one starts with it on. */
export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await mine(request, env, ctx, true);
  const body = await readJsonObject(request, 8192, "Too much to save.");
  if (!Array.isArray(body.items) || body.items.length > MAX_WISHES) throw new HttpError(400, "bad_list", `A wishlist holds up to ${MAX_WISHES} things.`);
  const items = cleanWishes(body.items), now = nowIso(), json1 = JSON.stringify(items);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM wishlists WHERE user_id = ?1 AND item NOT IN (SELECT value FROM json_each(?2))`).bind(user.id, json1),
    env.DB.prepare(`INSERT INTO wishlists (user_id, item, pos, tell, at) SELECT ?1, value, key, 1, ?3 FROM json_each(?2) WHERE true
      ON CONFLICT (user_id, item) DO UPDATE SET pos = excluded.pos`).bind(user.id, json1, now),
  ]);
  return json(await view(env, user.id), request, env);
}

/* POST /wishlist/tell { item, on } -> the view */
export async function tell(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await mine(request, env, ctx, true);
  const body = await readJsonObject(request, 512, "Too much to save.");
  if (!wishable(body.item) || typeof body.on !== "boolean") throw new HttpError(400, "bad_tell", "Choose a thing on your wishlist, and on or off.");
  await env.DB.prepare(`UPDATE wishlists SET tell = ? WHERE user_id = ? AND item = ?`).bind(+body.on, user.id, body.item).run();
  return json(await view(env, user.id), request, env);
}

/* POST /wishlist/shown { on } -> the view */
export async function shown(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await mine(request, env, ctx, true);
  const body = await readJsonObject(request, 512, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_shown", "The wishlist is shown or not.");
  await (body.on ? env.DB.prepare(`DELETE FROM wishlist_off WHERE user_id = ?`).bind(user.id)
    : env.DB.prepare(`INSERT OR IGNORE INTO wishlist_off (user_id, at) VALUES (?, ?)`).bind(user.id, nowIso())).run();
  return json(await view(env, user.id), request, env);
}

/* GET /wishlist/counts -> { counts: { item: n } }: how many people wish
   for each thing, from COUNT_FROM up. Anyone may read it. */
export async function counts(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  const { results } = await env.DB.prepare(`SELECT w.item, COUNT(*) AS n FROM wishlists w WHERE ${NOT_OWNED} GROUP BY w.item HAVING n >= ${COUNT_FROM}`).all<{ item: string; n: number }>();
  return json({ counts: Object.fromEntries((results ?? []).filter((r) => wishable(r.item)).map((r) => [r.item, r.n])) }, request, env, { headers: cacheHeaders(false) });
}

/* The list as a public page shows it, or undefined when it is off or
   empty (profile/routes.ts). */
export async function publicWishlist(env: Env, userId: string): Promise<string[] | undefined> {
  const v = await view(env, userId);
  return v.shown && v.items.length ? v.items.map((x) => x.item) : undefined;
}

/* A thing was listed in Trades: tell those who wish for it, asked to be
   told, may see the listing, and have not been told already. Each is
   told once: `tell` is turned off in the statement that picks them, so
   two listings at once cannot tell one person twice. */
export async function tellWishers(env: Env, listingId: string): Promise<number> {
  const { results } = await env.DB.prepare(`UPDATE wishlists SET tell = 0
     WHERE (user_id, item) IN (
       SELECT w.user_id, w.item FROM wishlists w JOIN trade_listings l ON l.item = w.item
        WHERE l.id = ?1 AND l.closed_at IS NULL AND w.tell = 1 AND w.user_id <> l.user_id AND ${NOT_OWNED}
          AND NOT EXISTS (SELECT 1 FROM inbox_prefs p WHERE p.user_id = w.user_id AND p.wishes = 0)
          AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = w.user_id AND b.blocked_id = l.user_id) OR (b.user_id = l.user_id AND b.blocked_id = w.user_id))
          AND (l.audience = 'everyone' OR (EXISTS (SELECT 1 FROM follows f WHERE f.user_id = w.user_id AND f.follows_id = l.user_id)
            AND EXISTS (SELECT 1 FROM follows f WHERE f.user_id = l.user_id AND f.follows_id = w.user_id)))
        ORDER BY w.at LIMIT ${TELL_MAX})
     RETURNING user_id`).bind(listingId).all<{ user_id: string }>();
  const l = await env.DB.prepare(`SELECT user_id, item, want_coins FROM trade_listings WHERE id = ?`).bind(listingId).first<{ user_id: string; item: string; want_coins: number | null }>();
  if (!l) return 0;
  let n = 0;
  for (const r of results ?? []) {
    if (!(await prefsOf(env, r.user_id)).wishes) continue;
    await putNotice(env, r.user_id, l.user_id, "wish", { item: l.item, coins: l.want_coins }, listingId);
    n++;
  }
  return n;
}
