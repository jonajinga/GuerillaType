import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { randomToken } from "../crypto.js";
import { limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { blockedEitherWay, prefsOf, putNotice } from "./inbox.js";
import { picturesFor } from "./pictures.js";
import { giverReady, tradeView } from "./trading-post.js";
import { NEW_COINS, NEW_DAYS, NEW_MS, shopPrice, tradable } from "../../../../src/assets/js/engine/trading-post.js";
import { forSale, itemById, priceOf } from "../../../../src/assets/js/engine/depot.js";
import { FRIEND_DAYS, GET_DAY, GIVE_AGE_DAYS, GIVE_DAY, NEW_GIFTS, WAIT_DAYS, isGiftNote } from "../../../../src/assets/js/engine/gifts.js";
import { isQuartersId } from "../../../../src/assets/js/util/quarters-switch.js";
import type { Env } from "../env.js";

/* Gifts between friends (the owner, December 22, 2026: "build a gifting
   feature where people can gift items"; migration 0117).

   A person gives a thing they own, or buys one for somebody, to a friend:
   each follows the other. It is the friend's for good: never lent, never
   taken back, and nothing is asked in return. What may be said with it is
   one of the site's notes (engine/gifts.js), or nothing.

   - Given: every check is made for a plain answer, then again in the one
     batch that writes the gift and takes the thing or the coins from the
     giver, so two presses at once cannot give one thing twice.
   - Received: deliver() puts it among the friend's things, once (`claim`).
     A plain gift goes at once; a friend who has not opened Trades yet has
     no holdings, so it waits for their first count (trading-post.ts,
     settle). Someone who has one already by then is given what it sells
     back for in its place, since each thing is held once.
   - Secret: the friend sees a present from a secret friend, and what it
     is once they open it. They have one guess; a right one shows the name,
     and the giver can show it at any time. No answer here names the giver
     before then, and no notice does. The service knows who gave it, so
     blocks, limits and the switch hold as for any gift. One left
     unopened, or whose giver has gone or is blocked since, goes among
     their things by itself: a gift is theirs either way.
   - A gift is never sold back to the Shop (trading-post.ts, sell).

   The friend's switch, Let friends give me things, is in the inbox (on to
   begin with), and a block stops gifts both ways. Nothing counts gifts in
   public, and giving earns nothing. */

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();
const dayText = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const hoursText = (ms: number) => { const h = Math.max(1, Math.ceil(ms / 3_600_000)); return `${h} ${h === 1 ? "hour" : "hours"}`; };
const no = (code: string, text: string, status = 409) => new HttpError(status, code, text);
export const FRIEND_MS = FRIEND_DAYS * DAY;
export const giveable = (id: unknown): id is string => typeof id === "string" && !isQuartersId(id) && !!itemById(id) && priceOf(itemById(id)) != null && tradable(id);

/* The two are friends, neither blocks the other, for at least FRIEND_DAYS. */
const TIES = (a: string, b: string) => `(SELECT COUNT(*) FROM follows f WHERE ((f.user_id = ${a} AND f.follows_id = ${b}) OR (f.user_id = ${b} AND f.follows_id = ${a}))`;
export const HAS = (who: string, item: string) => `(EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = ${who} AND h.item = ${item}) OR EXISTS (SELECT 1 FROM gifts g2 WHERE g2.to_id = ${who} AND g2.item = ${item} AND g2.held_at IS NULL))`;

async function me(request: Request, env: Env, ctx: ExecutionContext, write: boolean) {
  if (write) assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return user;
}

/* A thing of yours is free to give while it is in no listing or offer. */
export async function freeThing(env: Env, userId: string, item: string): Promise<void> {
  const busy = await env.DB.prepare(`SELECT
      EXISTS (SELECT 1 FROM trade_listings WHERE user_id = ?1 AND item = ?2 AND closed_at IS NULL) AS listed,
      EXISTS (SELECT 1 FROM trade_offers WHERE from_id = ?1 AND (give_item = ?2 OR counter_item = ?2) AND state IN ('open', 'countered')) AS offered`).bind(userId, item).first<{ listed: number; offered: number }>();
  if (busy?.listed) throw no("listed", "It is listed in Trades. Take the listing down first.");
  if (busy?.offered) throw no("offered", "It is in an open offer in Trades. Take the offer back first.");
}

/* GET /gifts/friends?item= -> { friends: [{ handle, pic, wished, why }] }

   Everyone the asker may give to (or, with no thing named, ask to a gift
   exchange), those who wish for the thing first, and
   `why` when one cannot be given it now, so the page says so before the
   press. */
export async function friends(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await me(request, env, ctx, false);
  const item = new URL(request.url).searchParams.get("item") || "";
  if (item && !giveable(item)) throw no("bad_item", "That thing cannot be given.", 400);
  const { results } = await env.DB.prepare(`SELECT u.id, u.handle, MAX(a.at, b.at) AS since,
        ${HAS("u.id", "?2")} AS has,
        EXISTS (SELECT 1 FROM inbox_prefs p WHERE p.user_id = u.id AND p.gifts = 0) AS off,
        EXISTS (SELECT 1 FROM wishlists w WHERE w.user_id = u.id AND w.item = ?2) AND NOT EXISTS (SELECT 1 FROM wishlist_off o WHERE o.user_id = u.id) AS wished
      FROM follows a JOIN follows b ON b.user_id = a.follows_id AND b.follows_id = a.user_id JOIN users u ON u.id = a.follows_id
     WHERE a.user_id = ?1 AND NOT EXISTS (SELECT 1 FROM blocks x WHERE (x.user_id = ?1 AND x.blocked_id = u.id) OR (x.user_id = u.id AND x.blocked_id = ?1))
     ORDER BY wished DESC, u.handle LIMIT 200`).bind(user.id, item).all<any>();
  const rows = results ?? [], pics = await picturesFor(env, user.id, rows.map((r) => r.handle));
  const cut = iso(Date.now() - FRIEND_DAYS * DAY);
  const out = [];
  for (const r of rows) {
    const why = r.has ? "Has one" : r.off ? "Gifts are off" : r.since > cut ? "Friends for less than a day" : "";
    out.push({ handle: r.handle, pic: pics.get(r.handle) ?? null, wished: !!r.wished && !r.has, why });
  }
  return json({ friends: [...out.filter((f) => !f.why), ...out.filter((f) => f.why)] }, request, env);
}

/* POST /gifts { to, item, from: "mine" | "shop", note?, secret? } -> the
   Trades view, with `given` (the gift's id). */
export async function give(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const body = await readJsonObject(request, 1024, "Too much to give.");
  const item = body.item, shop = body.from === "shop", note = body.note ?? null, secret = body.secret === true;
  if (!giveable(item)) throw no("bad_item", "That thing cannot be given.", 400);
  if (body.from !== "shop" && body.from !== "mine") throw no("bad_from", "Give something you own, or buy it from the Shop to give.", 400);
  if (note !== null && !isGiftNote(note)) throw no("bad_note", "Choose one of the notes, or none.", 400);
  const nowMs = Date.now(), now = iso(nowMs);
  const to = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  const tie = to && to !== user.id ? await env.DB.prepare(`SELECT COUNT(*) AS n, MAX(at) AS since FROM follows WHERE (user_id = ?1 AND follows_id = ?2) OR (user_id = ?2 AND follows_id = ?1)`).bind(user.id, to).first<{ n: number; since: string }>() : null;
  if (!to || !tie || tie.n !== 2 || (await blockedEitherWay(env, user.id, to))) throw no("not_friend", "You can give only to a friend: someone you follow who follows you back.", 404);
  if (!(await prefsOf(env, to)).gifts) throw no("off", "They have gifts turned off.");
  const ready = Date.parse(tie.since) + FRIEND_DAYS * DAY;
  if (ready > nowMs) throw no("new_friend", `You can give to a friend once you have been friends for a day. Try again in ${hoursText(ready - nowMs)}.`);
  const age = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(user.id).first<{ created_at: string }>();
  const born = Date.parse(age?.created_at ?? now), old = born + GIVE_AGE_DAYS * DAY;
  if (old > nowMs) throw no("new_account", `You can give once your account is ${GIVE_AGE_DAYS} days old. Try again on ${dayText(old + DAY)}.`);

  const it = itemById(item)!, worth = shopPrice(item) as number;
  if (shop && !forSale(it, new Date(nowMs))) throw no("not_sold", "That item is not on sale today.");
  const price = shop ? (priceOf(it) as number) : 0;
  /* What the giver has: the coins, or the thing, free to go. */
  await giverReady(env, user.id, shop ? { coins: price } : { item }, nowMs);
  if (!shop) await freeThing(env, user.id, item);
  if (await env.DB.prepare(`SELECT 1 WHERE ${HAS("?1", "?2")}`).bind(to, item).first()) throw no("have_it", "They have one already.");

  /* The limits, each with when it lifts. */
  const dayAgo = iso(nowMs - DAY), newAgo = iso(nowMs - NEW_MS), fresh = nowMs - born < NEW_MS;
  const n = await env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM gifts WHERE from_id = ?1 AND at > ?3) AS given, (SELECT MIN(at) FROM gifts WHERE from_id = ?1 AND at > ?3) AS first,
      (SELECT COUNT(*) FROM gifts WHERE to_id = ?2 AND at > ?3) AS got, (SELECT MIN(at) FROM gifts WHERE to_id = ?2 AND at > ?3) AS gotFirst,
      (SELECT COUNT(*) FROM gifts WHERE to_id = ?2 AND fresh = 1 AND at > ?4) AS news,
      (SELECT COALESCE(SUM(coins), 0) FROM trade_new_coins WHERE user_id = ?2 AND at > ?4) AS sum`).bind(user.id, to, dayAgo, newAgo).first<any>();
  if (n.given >= GIVE_DAY) throw no("give_day", `You can give ${GIVE_DAY} things a day. Try again in ${hoursText(Date.parse(n.first) + DAY - nowMs)}.`);
  if (n.got >= GET_DAY) throw no("get_day", `A person can be given ${GET_DAY} things a day, and they have been. Try again in ${hoursText(Date.parse(n.gotFirst) + DAY - nowMs)}.`);
  if (fresh && (n.news >= NEW_GIFTS || n.sum + worth > NEW_COINS)) {
    throw no("new_sum", `Accounts less than ${NEW_DAYS} days old can give one person only so much. Try again on ${dayText(born + NEW_MS + DAY)}, when yours is ${NEW_DAYS} days old.`);
  }

  const id = randomToken(12);
  const stmts = [
    env.DB.prepare(`INSERT INTO gifts (id, from_id, to_id, item, price, worth, fresh, note, secret, at, ok) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, (
        (${TIES("?2", "?3")} AND f.at <= ?11) = 2)
        * (1 - EXISTS (SELECT 1 FROM blocks x WHERE (x.user_id = ?2 AND x.blocked_id = ?3) OR (x.user_id = ?3 AND x.blocked_id = ?2)))
        * (1 - ${HAS("?3", "?4")})
        * ((SELECT COUNT(*) FROM gifts WHERE from_id = ?2 AND at > ?11) < ${GIVE_DAY})
        * ((SELECT COUNT(*) FROM gifts WHERE to_id = ?3 AND at > ?11) < ${GET_DAY})
        * (?7 = 0 OR ((SELECT COUNT(*) FROM gifts WHERE to_id = ?3 AND fresh = 1 AND at > ?12) < ${NEW_GIFTS}
            AND ?6 + (SELECT COALESCE(SUM(coins), 0) FROM trade_new_coins WHERE user_id = ?3 AND at > ?12) <= ${NEW_COINS}))
        * (?5 > 0 OR (EXISTS (SELECT 1 FROM trade_holdings WHERE user_id = ?2 AND item = ?4)
            AND NOT EXISTS (SELECT 1 FROM trade_listings WHERE user_id = ?2 AND item = ?4 AND closed_at IS NULL)
            AND NOT EXISTS (SELECT 1 FROM trade_offers WHERE from_id = ?2 AND (give_item = ?4 OR counter_item = ?4) AND state IN ('open', 'countered'))))
      ))`).bind(id, user.id, to, item, price, worth, +fresh, note, +secret, now, dayAgo, newAgo),
    shop ? env.DB.prepare(`UPDATE trade_purses SET coins = coins - ?, updated_at = ? WHERE user_id = ?`).bind(price, now, user.id)
      : env.DB.prepare(`DELETE FROM trade_holdings WHERE user_id = ? AND item = ?`).bind(user.id, item),
  ];
  /* Its worth counts with the coins newer accounts send (trading-post.ts). */
  if (fresh) stmts.push(env.DB.prepare(`INSERT INTO trade_new_coins (id, user_id, coins, at) VALUES (?, ?, ?, ?)`).bind(id, to, worth, now));
  try {
    await env.DB.batch(stmts);
  } catch (e) {
    if (/CHECK constraint/i.test(String((e as Error)?.message ?? e))) throw no("changed", "Something changed since you looked, so nothing was given. Look again and try once more.");
    throw e;
  }
  if (!secret) await deliver(env, to, nowMs);
  await putNotice(env, to, user.id, "gift", {}, id);
  return json({ ...(await tradeView(env, user.id)), given: id }, request, env);
}

/* Put what has been given to this person among their things: plain gifts,
   opened ones, and those that waited too long or whose giver has gone.
   Each once: the first statement claims the gift, and the rest act only
   for the claim. Nothing happens before their first count, which makes
   their purse. */
export async function deliver(env: Env, userId: string, nowMs = Date.now()): Promise<void> {
  const { results } = await env.DB.prepare(`SELECT g.id FROM gifts g JOIN trade_purses p ON p.user_id = g.to_id
     WHERE g.to_id = ?1 AND g.held_at IS NULL AND (g.secret = 0 OR g.opened_at IS NOT NULL OR g.from_id IS NULL OR g.at < ?2
       OR EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = g.to_id AND b.blocked_id = g.from_id) OR (b.user_id = g.from_id AND b.blocked_id = g.to_id)))
     ORDER BY g.at LIMIT 20`).bind(userId, iso(nowMs - WAIT_DAYS * DAY)).all<{ id: string }>();
  for (const [k, g] of (results ?? []).entries()) {
    const claim = randomToken(12), now = iso(nowMs + k);
    await env.DB.batch(delivery(env, g.id, userId, claim, now));
  }
}
/* One gift into its receiver's things: also the end of the batch that
   makes a gift exchange's present (exchanges.ts). */
export const delivery = (env: Env, giftId: string, userId: string, claim: string, now: string): D1PreparedStatement[] => [
  env.DB.prepare(`UPDATE gifts SET held_at = ?2, claim = ?3, opened_at = COALESCE(opened_at, ?2),
      paid = CASE WHEN EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = gifts.to_id AND h.item = gifts.item) THEN worth / 2 ELSE 0 END
    WHERE id = ?1 AND held_at IS NULL`).bind(giftId, now, claim),
  env.DB.prepare(`UPDATE trade_purses SET coins = coins + (SELECT paid FROM gifts WHERE id = ?1), updated_at = ?2
    WHERE user_id = ?4 AND EXISTS (SELECT 1 FROM gifts WHERE id = ?1 AND claim = ?3 AND paid > 0)`).bind(giftId, now, claim, userId),
  env.DB.prepare(`INSERT INTO trade_holdings (user_id, item, serial, got_at, how) SELECT to_id, item, NULL, held_at, 'trade' FROM gifts
    WHERE id = ?1 AND claim = ?2 AND paid = 0`).bind(giftId, claim),
];

type Gift = { id: string; from_id: string | null; to_id: string; item: string; note: number | null; secret: number; named: number; guessed: number; thanked: number; opened_at: string | null; held_at: string | null; paid: number; at: string; from_handle: string | null; to_handle: string };
const SELECT = `SELECT g.id, g.from_id, g.to_id, g.item, g.price, g.note, g.secret, g.named, g.guessed, g.thanked, g.opened_at, g.held_at, g.paid, g.at, a.handle AS from_handle, b.handle AS to_handle
  FROM gifts g LEFT JOIN users a ON a.id = g.from_id JOIN users b ON b.id = g.to_id`;
const giftOf = (env: Env, id: string) => env.DB.prepare(`${SELECT} WHERE g.id = ?`).bind(id).first<Gift>();
const gone = () => no("not_found", "That gift is no longer here.", 404);

/* A gift as its receiver may see it: nothing of what is inside before it
   is opened, and nothing of who gave it while that is a secret. */
export function received(g: Gift) {
  const open = !g.secret || !!g.opened_at, known = !g.secret || !!g.named;
  return { id: g.id, secret: !!g.secret, opened: open, item: open ? g.item : null, note: open ? g.note : null, from: known ? g.from_handle : null, guessed: g.guessed, thanked: !!g.thanked, canGuess: !!g.secret && open && !known && !g.guessed && !!g.from_id, paid: open ? g.paid : 0, at: g.at };
}
/* And as its giver sees it. */
const sent = (g: Gift) => ({ id: g.id, secret: !!g.secret, named: !g.secret || !!g.named, opened: !!g.opened_at, item: g.item, note: g.note, to: g.to_handle, at: g.at });

/* What the inbox's notices of gifts show (inbox.ts): by gift id. */
export async function giftNotices(env: Env, userId: string, ids: string[]): Promise<Map<string, ReturnType<typeof received>>> {
  if (!ids.length) return new Map();
  const { results } = await env.DB.prepare(`${SELECT} WHERE g.to_id = ?1 AND g.id IN (SELECT value FROM json_each(?2))`).bind(userId, JSON.stringify(ids)).all<Gift>();
  return new Map((results ?? []).map((g) => [g.id, received(g)]));
}

/* GET /gifts -> { given, got }: the quiet lines in Trades' Finished. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await me(request, env, ctx, false);
  const [a, b] = await env.DB.batch<Gift>([
    env.DB.prepare(`${SELECT} WHERE g.from_id = ? ORDER BY g.at DESC LIMIT 100`).bind(user.id),
    env.DB.prepare(`${SELECT} WHERE g.to_id = ? AND (g.secret = 0 OR g.opened_at IS NOT NULL) ORDER BY g.at DESC LIMIT 100`).bind(user.id),
  ]);
  return json({ given: (a!.results ?? []).map(sent), got: (b!.results ?? []).map(received) }, request, env);
}

/* POST /gifts/:id/open -> { gift, trade }: the present, opened, and the
   Trades view, which now holds it. */
export async function open(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const g = await giftOf(env, id);
  if (!g || g.to_id !== user.id) throw gone();
  await env.DB.prepare(`UPDATE gifts SET opened_at = ? WHERE id = ? AND opened_at IS NULL`).bind(iso(Date.now()), id).run();
  await deliver(env, user.id);
  return json({ gift: received((await giftOf(env, id))!), trade: await tradeView(env, user.id) }, request, env);
}

/* POST /gifts/:id/guess { handle } -> { gift }: one guess, of a friend. */
export async function guess(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const body = await readJsonObject(request, 512, "Too much to guess.");
  const g = await giftOf(env, id);
  if (!g || g.to_id !== user.id) throw gone();
  if (!received(g).canGuess) throw no("guessed", "There is no guess left for this one.");
  const who = typeof body.handle === "string" ? await userIdByHandle(env, body.handle) : null;
  if (!who) throw no("bad_guess", "Choose one of your friends.", 400);
  const right = who === g.from_id;
  const r = await env.DB.prepare(`UPDATE gifts SET guessed = ?1, named = MAX(named, ?2) WHERE id = ?3 AND guessed = 0 AND named = 0`).bind(right ? 1 : 2, +right, id).run();
  if (!r.meta.changes) throw no("guessed", "There is no guess left for this one.");
  if (right && g.from_id) await putNotice(env, g.from_id, user.id, "gift_news", { what: "guessed", item: g.item }, id);
  return json({ gift: received((await giftOf(env, id))!) }, request, env);
}

/* POST /gifts/:id/thanks -> { gift }: once, to whoever gave it, named or not. */
export async function thanks(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const g = await giftOf(env, id);
  if (!g || g.to_id !== user.id || !received(g).opened) throw gone();
  const r = await env.DB.prepare(`UPDATE gifts SET thanked = 1 WHERE id = ? AND thanked = 0`).bind(id).run();
  if (r.meta.changes && g.from_id && !(await blockedEitherWay(env, user.id, g.from_id))) await putNotice(env, g.from_id, user.id, "gift_news", { what: "thanks", item: g.item }, id);
  return json({ gift: received((await giftOf(env, id))!) }, request, env);
}

/* POST /gifts/:id/name -> { given }: the giver shows their name. */
export async function name(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await me(request, env, ctx, true);
  const r = await env.DB.prepare(`UPDATE gifts SET named = 1 WHERE id = ? AND from_id = ? AND secret = 1`).bind(id, user.id).run();
  if (!r.meta.changes) throw gone();
  await env.DB.prepare(`UPDATE notices SET seen = 0 WHERE ref = ? AND kind = 'gift'`).bind(id).run();
  return json({ given: sent((await giftOf(env, id))!) }, request, env);
}

/* A gift in the Trades view's list of what moved (trading-post.ts), so
   the browser's own record follows (engine/depot.js, trades). */
export async function giftMoves(env: Env, userId: string) {
  const { results } = await env.DB.prepare(`${SELECT} WHERE g.from_id = ?1 OR (g.to_id = ?1 AND g.held_at IS NOT NULL) ORDER BY g.at DESC LIMIT 200`).bind(userId).all<Gift & { price: number }>();
  return (results ?? []).map((g) => (g.from_id === userId
    ? { id: `gift-${g.id}-a`, at: g.at, handle: g.to_handle, in: [], out: g.price ? [] : [g.item], coins: -g.price, gift: "given", gid: g.id, item: g.item, secret: !!g.secret, named: !g.secret || !!g.named, opened: !!g.opened_at }
    : { id: `gift-${g.id}-b`, at: g.held_at, handle: !g.secret || g.named ? g.from_handle : null, in: g.paid ? [] : [g.item], out: [], coins: g.paid, gift: "got", gid: g.id, item: g.item }));
}
