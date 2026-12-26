import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { randomToken } from "../crypto.js";
import { limitClient, limitUser, readJsonObject } from "./common.js";
import { blockedEitherWay, prefsOf, putNotice } from "./inbox.js";
import { forSale, priceOf, itemById } from "../../../../src/assets/js/engine/depot.js";
import {
  ADDITION_CAP, AUDIENCES, COOLDOWN_HOURS, COOLDOWN_MS, SELLBACK_MS, DEFAULT_AUDIENCE, IMPORT_DAY_COINS, IMPORT_START_COINS, LISTING_CAP, MAX_COINS, OFFER_CAP, PROFILE_RE,
  capLine, cleanTerms, coinCap, NEW_COINS, NEW_DAYS, NEW_MS, creditOf, earnedPace, importAllowance, importHolds, importPlan, importWaitText, readyAt, sameTerms, sinceImport, tradable,
} from "../../../../src/assets/js/engine/trading-post.js";
import { ROOM_SHOWN, isQuartersId } from "../../../../src/assets/js/util/quarters-switch.js";
import { MILESTONE_POINTS, parseServiceId, serviceIdOf, shiftWeek, weekOf } from "../../../../src/assets/js/engine/service.js";
import { priceOfKey, sellPriceOfKey, isSellableKey } from "../../../../src/assets/js/engine/quarters.js";
import { milestoneCounted, weekPointsOf } from "../lb/service.js";
import { deliver, giftMoves } from "./gifts.js";
import { tellWishers } from "./wishlist.js";
import { loadPartnerKeyboards, retiredHeldBy } from "./partner-keyboards.js";
import { applyGrant, testCoinsOf } from "./test-coins.js";
import type { Env } from "../env.js";

/* The Trading Post (plans/guerrilla-theme.md, "The Trading Post";
   plans/boards.md, "The Trading Post"; migration 0065).

   Gear changes hands between accounts here, so this service keeps who
   owns what and how many GuerillaCoin each account has, and the browser
   only asks. GuerillaCoin is earned, never bought, and is never money;
   nothing here is ever sold for money.

   The one import. An account's holdings start the first time it opens
   the Trading Post (POST /trade/start), from that browser's own count
   (engine/depot.js, release 153): the items bought in the Depot, and the
   missions, campaigns, achievements and supply drops its ledger counts. That is the
   one time this service reads the browser's own count, and trade_purses
   records it (imported_at, imported_coins, imported_items). Even then it
   takes nothing the catalog and the calendar rule out
   (engine/trading-post.js, importPlan): only items the Depot sells and
   the credits pay for, in the order bought, what the quarters cost
   (their "q:" purchases, at the quarters tables' prices, so the coins
   carried over are the ones the device showed), each mission's
   reward from the table, each id once, nothing after tomorrow, and no
   race or Service milestone its own records rule out (onRecord). A
   second start changes nothing.

   After it, every coin and item that reaches the service is checked
   here: a credit (POST /trade/earn) by its id's shape and calendar, at
   the table's reward, once, and only for a period still running the day
   before the import, since the import counted the rest; an achievement
   by the catalog's ids, at 10, once, whenever it is reported, so an
   account that started before achievements paid gets them too; a purchase
   (POST /trade/buy) by the Depot's own rule of what is on sale, its
   price and the coins held; a listing and an offer by what each side
   owns now and the cooldown; and a trade by all of these again, inside
   the batch that makes it (runSwap). The service cannot see a person's
   runs (sync stores bytes it does not read), so a credit is believed as
   to whether the mission was done, as the browser's own count is; what
   it can no longer be is copied, counted twice, or larger than the
   calendar allows.

   Listings are seen by everyone signed in unless their trader chooses
   friends only (the owner, 23 November 2026: every feature starts on).
   A listing shows the item, its grade, what is wanted, and the trader's
   codename, with their rank beside it (social/ranks.ts). Nobody sees
   what anyone owns beyond what they list. Offers are fixed, with no
   chat: take it as listed, or offer something else; the trader takes
   it, counters once with an item or a coin amount, or declines; a
   counter is taken or declined. Both sides confirm (the listing is its
   trader's), and the swap is one D1 batch: everything or nothing.

   Two limits keep coins from being farmed by new accounts and handed on
   (release 246; the data audit of 30 November 2026, F13). The import
   gives a new account at most engine/trading-post.js importAllowance of
   the coins its browser counted, 1,000 at first and 250 more for each
   day the account is old; the rest waits in trade_import_owed and
   arrives as the account ages. Since release 612b an imported item waits
   the same way before it is sold back or traded (trade_import_holds,
   migration 0111), and what is earned after the import shares the one
   allowance (earnedPace): nothing is lost, it arrives on later days, in
   `settle`, which every route runs first. And a trade moves at most twice
   the Shop's price of the thing it is for (coinCap), checked when it is
   listed, offered, countered and made; and accounts less than NEW_DAYS
   days old send one account at most NEW_COINS in NEW_DAYS days
   (underSum). A listing or an offer from before the limit that asks for
   more than coinCap is shown only to the person whose it is.

   Coins a trade brings reach the purse in the trade's own batch (the
   owner, December 22, 2026: nobody "should need to wait to get coins from
   trades"). Until then they waited three days in trade_arrivals; what was
   waiting there is given at the account's next request, or by the hourly
   sweep, whatever day it was due.

   Your quarters (release 302, WQ5; the owner's answer 5 of December 5,
   2026). A bought thing or frame of your quarters is gear's equal here:
   it is held in trade_holdings under its "q:" key (no migration: the
   item columns hold any id), sold back for half its price, listed and
   traded. A step, a kind or a style, and anything earned, never is; they
   stay in trade_quarters. A thing bought before this release sits in
   trade_quarters until the account's next request moves it (promote).

   While the room is put away (ROOM_SHOWN, util/quarters-switch.js; since
   release 612b) no room thing is sold, listed or offered here. What is
   owned stays owned, and the open listings and offers that hold or want
   a room thing are set aside: they show to nobody, take no place under
   the caps, and are there again when the room is.

   With accounts off none of this exists: the Depot, the Cache and
   wearing gear stay in the browser. */

const NOT_READY = () => new HttpError(503, "not_ready", "Trades is not ready yet. Try again later.");
const isMissingTable = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));

async function guarded<T>(f: () => Promise<T>): Promise<T> {
  try {
    return await f();
  } catch (e) {
    if (e instanceof HttpError) throw e;
    if (isMissingTable(e)) throw NOT_READY();
    throw e;
  }
}

const iso = (ms: number) => new Date(ms).toISOString();

/* Is Your room shown? The site's switch; the tests may set their own. */
const roomOn = (env: Env) => (env.GT_QUARTERS ? env.GT_QUARTERS === "1" : ROOM_SHOWN);
const roomAway = () => new HttpError(409, "room_away", "Your room and its things are put away for now. What you own is kept.");
const refuseRoom = (env: Env, ...ids: unknown[]) => { if (!roomOn(env) && ids.some(isQuartersId)) throw roomAway(); };
/* Leaves out, while the room is away, each row with a room thing in one
   of these columns. */
const aside = (env: Env, ...cols: string[]) => (roomOn(env) ? "" : cols.map((c) => ` AND (${c} IS NULL OR ${c} NOT LIKE 'q:%')`).join(""));
const LISTING_COLS = ["l.item", "l.want_item"], OFFER_COLS = ["o.give_item", "o.counter_item"];

/* A thing or frame bought before they were held (or counted by the one
   import) moves from trade_quarters to trade_holdings, once; running it
   again changes nothing. Which keys move is the engine's own rule
   (engine/quarters.js isSellableKey), so a step, a kind, a style and
   anything earned always stay where they are. */
async function promoteQuarters(env: Env, userId: string): Promise<void> {
  try {
    const rows = await env.DB.prepare(`SELECT key, at, how FROM trade_quarters WHERE user_id = ? AND key LIKE 'q:%'`).bind(userId).all();
    const move = (rows.results ?? []).filter((r: any) => isSellableKey(r.key));
    if (!move.length) return;
    await env.DB.batch(move.flatMap((r: any) => [
      env.DB.prepare(`INSERT OR IGNORE INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, ?)`).bind(userId, r.key, r.at, r.how),
      env.DB.prepare(`DELETE FROM trade_quarters WHERE user_id = ? AND key = ?`).bind(userId, r.key),
    ]));
  } catch (e) {
    if (!isMissingTable(e)) throw e;
  }
}

const CREATE = [
  `CREATE TABLE IF NOT EXISTS trade_arrivals (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    coins INTEGER NOT NULL CHECK (coins > 0), due TEXT NOT NULL, ref TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_trade_arrivals_user ON trade_arrivals(user_id, due)`,
  `CREATE TABLE IF NOT EXISTS trade_import_owed (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total INTEGER NOT NULL CHECK (total >= 0), at TEXT NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS trade_import_holds (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item TEXT NOT NULL, due TEXT NOT NULL, PRIMARY KEY (user_id, item)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS trade_additions (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    profile TEXT NOT NULL, coins INTEGER NOT NULL CHECK (coins >= 0), items INTEGER NOT NULL CHECK (items >= 0),
    at TEXT NOT NULL, PRIMARY KEY (user_id, profile)) WITHOUT ROWID`,
];
let made = false;
/* Made on first use as well as by migrations 0076, 0111 and 0116. */
async function ensureArrivals(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((x) => env.DB.prepare(x)));
  made = true;
}

/* How old an account is, in ms. */
async function ageOf(env: Env, userId: string, nowMs: number): Promise<number> {
  const u = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(userId).first<{ created_at: string }>();
  const at = u ? Date.parse(u.created_at) : NaN;
  return Number.isFinite(at) ? Math.max(0, nowMs - at) : 0;
}

/* What is due reaches the purse: coins still waiting from a trade made
   before trades paid at once, and as much of the import as the account's
   age allows. One batch each, so two requests at once move each coin
   once. */
async function settle(env: Env, userId: string, nowMs = Date.now()): Promise<void> {
  try {
    await ensureArrivals(env);
    const now = iso(nowMs);
    /* Coins for testing (social/test-coins.ts) reach the purse here too,
       apart from the import and its allowance. */
    await applyGrant(env, userId, now);
    await env.DB.batch([
      env.DB.prepare(`UPDATE trade_purses SET coins = coins + (SELECT COALESCE(SUM(coins), 0) FROM trade_arrivals WHERE user_id = ?1), updated_at = ?2
        WHERE user_id = ?1 AND EXISTS (SELECT 1 FROM trade_arrivals WHERE user_id = ?1)`).bind(userId, now),
      env.DB.prepare(`DELETE FROM trade_arrivals WHERE user_id = ?1 AND EXISTS (SELECT 1 FROM trade_purses WHERE user_id = ?1)`).bind(userId),
      env.DB.prepare(`DELETE FROM trade_import_holds WHERE user_id = ?1 AND due <= ?2`).bind(userId, now),
      env.DB.prepare(`DELETE FROM trade_new_coins WHERE user_id = ?1 AND at <= ?2`).bind(userId, iso(nowMs - NEW_MS)),
    ]);
    /* What friends have given (social/gifts.ts). */
    await deliver(env, userId, nowMs);
    if (!(await env.DB.prepare(`SELECT 1 FROM trade_import_owed WHERE user_id = ?`).bind(userId).first())) return;
    const allow = importAllowance(await ageOf(env, userId, nowMs));
    /* Each SET reads the row as it was, so both use the same imported_coins. */
    await env.DB.batch([
      env.DB.prepare(`UPDATE trade_purses SET
          coins = coins + MAX(0, MIN((SELECT total FROM trade_import_owed WHERE user_id = ?1), ?2) - imported_coins),
          imported_coins = MAX(imported_coins, MIN((SELECT total FROM trade_import_owed WHERE user_id = ?1), ?2)),
          updated_at = ?3
        WHERE user_id = ?1`).bind(userId, allow, now),
      env.DB.prepare(`DELETE FROM trade_import_owed WHERE user_id = ?1 AND total <= (SELECT imported_coins FROM trade_purses WHERE user_id = ?1)`).bind(userId),
    ]);
  } catch (e) {
    if (!isMissingTable(e)) console.error("[guerillatype-api] could not settle the coins on their way", e);
  }
}

/* The hourly sweep: every coin still waiting from an older trade, a batch at a time. */
export async function sweepArrivals(env: Env, nowMs = Date.now(), limit = 200): Promise<void> {
  await ensureArrivals(env);
  const { results } = await env.DB.prepare(`SELECT DISTINCT user_id FROM trade_arrivals LIMIT ?`)
    .bind(limit).all<{ user_id: string }>();
  for (const r of results ?? []) await settle(env, r.user_id, nowMs);
  /* The count of coins from newer accounts is kept for 30 days, also for
     a person who does not come back. */
  await env.DB.prepare(`DELETE FROM trade_new_coins WHERE at <= ?`).bind(iso(nowMs - NEW_MS)).run();
}

/* The day an imported item may first be sold back or traded, or null
   when it does not wait. */
async function holdOf(env: Env, userId: string, h: Holding, nowMs: number): Promise<string | null> {
  if (h.how !== "import") return null;
  await ensureArrivals(env);
  const r = await env.DB.prepare(`SELECT due FROM trade_import_holds WHERE user_id = ? AND item = ? AND due > ?`).bind(userId, h.item, iso(nowMs)).first<{ due: string }>();
  return r ? r.due : null;
}
const importWait = (due: string, nowMs: number) => new HttpError(409, "import_wait", importWaitText(due, nowMs), { readyAt: due });

/* Which of these credits this service's own records rule out: the one
   check, for the import and for every later report (release 612b). A
   live race counts when the day's record of races (live_race_runs)
   reaches it, and a live-race achievement when the races in all do. A
   Service milestone of this week or last counts when the week's own
   count reaches it; an older week's count is no longer kept
   (lb/service.ts), so those count, oldest first, as far as the points
   recorded in all cover them beyond what was credited before. */
async function onRecord(env: Env, userId: string, refs: string[]): Promise<Set<string>> {
  const no = new Set<string>();
  const milestones = [...new Set(refs)].filter((ref) => parseServiceId(ref));
  if (milestones.length) {
    const week = weekOf(Date.now()), last = shiftWeek(week, -1) ?? "";
    const kept = (ref: string) => { const w = parseServiceId(ref)?.week; return w === week || w === last; };
    const weeks = await weekPointsOf(env, userId, [serviceIdOf(week, 1), serviceIdOf(last, 1)]);
    for (const ref of milestones) if (kept(ref) && !milestoneCounted(ref, weeks)) no.add(ref);
    const older = milestones.filter((ref) => !kept(ref)).sort();
    if (older.length) {
      const all = await env.DB.prepare(`SELECT pts FROM service_points WHERE user_id = ? AND period = 'all'`).bind(userId).first<{ pts: number }>();
      const { results } = await env.DB.prepare(`SELECT ref FROM trade_credits WHERE user_id = ? AND ref LIKE 'service:%'`).bind(userId).all<{ ref: string }>();
      const had = new Set((results ?? []).map((r) => r.ref).filter((ref) => !kept(ref)));
      const before = (all?.pts ?? 0) - (weeks.get(week) ?? 0) - (weeks.get(last) ?? 0);
      let left = Math.floor(before / MILESTONE_POINTS) - had.size;
      for (const ref of older) if (!had.has(ref) && --left < 0) no.add(ref);
    }
  }
  const races = refs.filter((ref) => ref.startsWith("race:"));
  const feats = refs.filter((ref) => /^ach:live-race-\d+$/.test(ref));
  if (races.length || feats.length) {
    const byDay = new Map<string, number>();
    let all = 0;
    try {
      const { results } = await env.DB.prepare(
        /* A race one person ran earns nothing as a live race: only races with a second run in them are counted. */
        `SELECT substr(l.started_at, 1, 10) AS day, COUNT(*) AS n FROM live_race_runs r JOIN live_races l ON l.id = r.race_id
          WHERE r.user_id = ? AND (SELECT COUNT(*) FROM live_race_runs o WHERE o.race_id = r.race_id) >= 2 GROUP BY day`,
      ).bind(userId).all<{ day: string; n: number }>();
      for (const x of results ?? []) { byDay.set(x.day, Number(x.n) || 0); all += Number(x.n) || 0; }
    } catch { /* no table yet: nothing counted */ }
    for (const ref of races) if ((byDay.get(ref.split(":")[1]!) ?? 0) < Number(ref.split(":")[2])) no.add(ref);
    for (const ref of feats) if (all < Number(ref.slice("ach:live-race-".length))) no.add(ref);
  }
  return no;
}

/* What is on its way to an account: each trade's coins and when they
   arrive, and what of the import has yet to come, with when the last
   of it does. */
async function onTheWay(env: Env, userId: string, purse: Purse, nowMs: number) {
  try {
    await ensureArrivals(env);
    const [a, o] = await env.DB.batch<any>([
      env.DB.prepare(`SELECT coins, due, ref FROM trade_arrivals WHERE user_id = ? ORDER BY due`).bind(userId),
      env.DB.prepare(`SELECT total FROM trade_import_owed WHERE user_id = ?`).bind(userId),
    ]);
    const arriving = (a!.results ?? []).map((r: any) => ({ coins: r.coins, due: r.due, trade: r.ref }));
    const total = o!.results?.[0]?.total ?? 0;
    const left = Math.max(0, total - purse.imported_coins);
    let carried = null;
    if (left > 0) {
      /* The allowance grows on each day of the account's age, so the
         last of it comes on the day the allowance reaches the total. */
      const created = nowMs - (await ageOf(env, userId, nowMs));
      const days = Math.max(0, Math.ceil((total - IMPORT_START_COINS) / IMPORT_DAY_COINS));
      carried = { coins: left, perDay: IMPORT_DAY_COINS, due: iso(created + days * 86_400_000) };
    }
    return { arriving, carried };
  } catch (e) {
    if (isMissingTable(e)) return { arriving: [], carried: null };
    throw e;
  }
}

type Terms = { item: string } | { coins: number };
/* Coins for a thing, held to its limit (engine/trading-post.js coinCap). */
function underCap(item: string, t: Terms): void {
  if ("coins" in t && t.coins > coinCap(item)) throw new HttpError(400, "over_cap", capLine(item));
}
/* An account may be sent at most NEW_COINS in NEW_DAYS days by accounts
   less than NEW_DAYS days old, all trades together. The swap checks it
   again inside its batch, from trade_new_coins (migration 0120: how
   many coins and when, never from whom); this says it in words. `asker` is the person
   answered: they are told only of their own side. */
const isNew = async (env: Env, id: string, nowMs: number) => (await ageOf(env, id, nowMs)) < NEW_MS;
async function underSum(env: Env, to: string, from: string, coins: number, asker: string, nowMs: number): Promise<void> {
  if (!(await isNew(env, from, nowMs))) return;
  await ensureArrivals(env);
  const { results } = await env.DB.prepare(`SELECT coins, at FROM trade_new_coins WHERE user_id = ? AND at > ? ORDER BY at`)
    .bind(to, iso(nowMs - NEW_MS)).all<{ coins: number; at: string }>();
  const rows = results ?? [];
  let over = rows.reduce((t, r) => t + r.coins, 0) + coins - NEW_COINS;
  if (over <= 0) return;
  const grown = nowMs + NEW_MS - (await ageOf(env, from, nowMs));
  if (asker === from) {
    throw new HttpError(409, "new_sum", `Accounts less than ${NEW_DAYS} days old can send one person only so many coins. Offer an item instead, or try again on ${dayText(grown)}, when yours is ${NEW_DAYS} days old.`);
  }
  let when = nowMs;
  for (const r of rows) { if (over <= 0) break; over -= r.coins; when = Date.parse(r.at) + NEW_MS; }
  throw new HttpError(409, "new_sum", `In ${NEW_DAYS} days you can take ${NEW_COINS.toLocaleString("en-US")} coins from accounts less than ${NEW_DAYS} days old, and this would pass it. Ask for an item instead, or try again on ${dayText(when)}.`);
}
/* The first whole day after a moment, in UTC, so the day named is never early. */
const dayText = (ms: number) => new Date(ms + 86_400_000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const termsOf = (item: string | null, coins: number | null): Terms | null => (item ? { item } : coins ? { coins } : null);

type Purse = { coins: number; imported_at: string; imported_coins: number; imported_items: number };
async function purseOf(env: Env, userId: string): Promise<Purse | null> {
  return env.DB.prepare(`SELECT coins, imported_at, imported_coins, imported_items FROM trade_purses WHERE user_id = ?`)
    .bind(userId).first<Purse>();
}
async function needPurse(env: Env, userId: string): Promise<Purse> {
  const p = await purseOf(env, userId);
  if (!p) throw new HttpError(409, "not_started", "Open Trades first, so it can count what you own.");
  return p;
}

type Holding = { item: string; serial: number | null; got_at: string; how: string };
async function holdingOf(env: Env, userId: string, item: string): Promise<Holding | null> {
  return env.DB.prepare(`SELECT item, serial, got_at, how FROM trade_holdings WHERE user_id = ? AND item = ?`).bind(userId, item).first<Holding>();
}

/* A listing `viewer` may see: open, not their own, for everyone or for
   friends when the two are friends, and neither has blocked the other. */
const visible = (env: Env) => `l.closed_at IS NULL${aside(env, ...LISTING_COLS)} AND l.user_id <> ?1
  AND (l.audience = 'everyone' OR (SELECT COUNT(*) FROM follows f
        WHERE (f.user_id = l.user_id AND f.follows_id = ?1) OR (f.user_id = ?1 AND f.follows_id = l.user_id)) = 2)
  AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = l.user_id AND b.blocked_id = ?1) OR (b.user_id = ?1 AND b.blocked_id = l.user_id))`;

type Listing = { id: string; user_id: string; item: string; want_item: string | null; want_coins: number | null; audience: string; created_at: string; closed_at: string | null };
async function listingOf(env: Env, id: string): Promise<Listing | null> {
  return env.DB.prepare(`SELECT id, user_id, item, want_item, want_coins, audience, created_at, closed_at FROM trade_listings WHERE id = ?`).bind(id).first<Listing>();
}
const noListing = () => new HttpError(404, "no_listing", "That listing is no longer open.");
async function visibleListing(env: Env, viewer: string, id: string): Promise<Listing> {
  const l = await env.DB.prepare(`SELECT l.id, l.user_id, l.item, l.want_item, l.want_coins, l.audience, l.created_at, l.closed_at
      FROM trade_listings l WHERE l.id = ?2 AND ${visible(env)}`).bind(viewer, id).first<Listing>();
  if (!l) throw noListing();
  return l;
}

type Offer = { id: string; listing_id: string; from_id: string; give_item: string | null; give_coins: number | null; counter_item: string | null; counter_coins: number | null; state: string };
async function offerOf(env: Env, id: string): Promise<Offer | null> {
  return env.DB.prepare(`SELECT id, listing_id, from_id, give_item, give_coins, counter_item, counter_coins, state FROM trade_offers WHERE id = ?`).bind(id).first<Offer>();
}
const noOffer = () => new HttpError(404, "no_offer", "That offer is no longer open.");

/* Can `who`, the person asking, give `t` now? An item they hold, past
   its cooldown; coins they have. Throws a refusal that says what to do.
   Only ever asked about the person asking: what the other side holds is
   never checked before the swap, so no answer says anything of it
   (release 612b). */
async function canGive(env: Env, who: string, t: Terms, nowMs: number): Promise<void> {
  if ("item" in t) {
    if (isSellableKey(t.item)) await promoteQuarters(env, who);
    const h = await holdingOf(env, who, t.item);
    if (!h) throw new HttpError(409, "not_owned", "You do not own that item. Only gear in your items can be traded.");
    if (Date.parse(h.got_at) + COOLDOWN_MS > nowMs) {
      throw new HttpError(409, "cooldown", `That item just came to you. It can be traded ${COOLDOWN_HOURS} hours after it arrived.`, { readyAt: readyAt(h.got_at) });
    }
    const due = await holdOf(env, who, h, nowMs);
    if (due) throw importWait(due, nowMs);
  } else {
    const p = await needPurse(env, who);
    if (p.coins < t.coins) throw new HttpError(409, "short", `You have ${p.coins.toLocaleString("en-US")} GuerillaCoin, not enough for that.`);
  }
}
/* For a gift (social/gifts.ts): the same checks as for a trade, and the
   same view after it. */
export const giverReady = canGive;
export const tradeView = (env: Env, userId: string) => view(env, userId);
async function mustNotHold(env: Env, who: string, t: Terms): Promise<void> {
  if ("item" in t && isSellableKey(t.item)) await promoteQuarters(env, who);
  if ("item" in t && (await holdingOf(env, who, t.item))) throw new HttpError(409, "have_it", "You already have that item.");
}

/* ---------------------------------------------------------------- *
 * The swap                                                            *
 * ---------------------------------------------------------------- */

/* A trade's dispatch, made only while its recipient's Trading Post
   switch is on (0066). Turned off, the trade still happens; nothing
   tells the other side. */
async function tradeNotice(env: Env, to: string, from: string, kind: "trade", data: Record<string, unknown>, ref: string): Promise<void> {
  if (!(await prefsOf(env, to)).trades) return;
  await putNotice(env, to, from, kind, data, ref);
}

/* One trade, in one D1 batch. The lister `a` gives item `x`; the other
   side `b` gives item `y` or `n` coins. The first statement writes the
   trade's row, whose `ok` is the product of every check made again
   here, inside the batch: if anything changed since the routes looked,
   its CHECK (ok = 1) fails and D1 rolls the whole batch back, so the
   items and coins are as they were and nothing is half done. Then the
   items move (a row each, so nothing is copied), the coins leave `b`'s
   purse (each purse is CHECK (coins >= 0)) and set out for `a`'s, where
   the trader has them in the same batch, the offer
   is done, other offers that
   counted on either item are void, the listing closes, and any listing
   of the item that left `b` closes too. Returns the trade's id. */
export type Swap = { listingId: string; offerId: string | null; expect: "open" | "countered" | null; a: string; x: string; b: string; y: string | null; n: number | null };
export async function runSwap(env: Env, s: Swap, nowMs = Date.now(), asker = s.b): Promise<string> {
  /* Terms agreed before the limit are held to it too. */
  if (s.n) underCap(s.x, { coins: s.n });
  await ensureArrivals(env);
  const fresh = !!s.n && (await isNew(env, s.b, nowMs));
  if (s.n) await underSum(env, s.a, s.b, s.n, asker, nowMs);
  /* A thing either side bought before it was held counts as held. */
  if (isSellableKey(s.x) || (s.y && isSellableKey(s.y))) { await promoteQuarters(env, s.a); await promoteQuarters(env, s.b); }
  const id = randomToken(12), now = iso(nowMs), cutoff = iso(nowMs - COOLDOWN_MS);
  const db = env.DB;
  const stmts: D1PreparedStatement[] = [
    db.prepare(
      `INSERT INTO trade_log (id, listing_id, offer_id, a_id, a_item, b_id, b_item, b_coins, at, ok)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, (
         (SELECT COUNT(*) FROM trade_listings WHERE id = ?2 AND user_id = ?4 AND item = ?5 AND closed_at IS NULL
            AND (?3 IS NOT NULL OR (want_item IS ?7 AND want_coins IS ?8)))
         * (SELECT COUNT(*) FROM trade_holdings WHERE user_id = ?4 AND item = ?5)
         * (1 - (SELECT COUNT(*) FROM trade_holdings WHERE user_id = ?6 AND item = ?5))
         * (SELECT COUNT(*) FROM trade_purses WHERE user_id = ?4)
         * (SELECT COUNT(*) FROM trade_purses WHERE user_id = ?6 AND coins >= COALESCE(?8, 0))
         * (CASE WHEN ?7 IS NULL THEN 1 ELSE
              (SELECT COUNT(*) FROM trade_holdings WHERE user_id = ?6 AND item = ?7 AND got_at <= ?10)
              * (1 - (SELECT COUNT(*) FROM trade_holdings WHERE user_id = ?4 AND item = ?7)) END)
         * (CASE WHEN ?3 IS NULL THEN 1 ELSE
              (SELECT COUNT(*) FROM trade_offers WHERE id = ?3 AND listing_id = ?2 AND from_id = ?6 AND state = ?11) END)
         * (CASE WHEN ?4 = ?6 THEN 0 ELSE 1 END)
         * (CASE WHEN (?7 IS NULL) = (?8 IS NULL) THEN 0 ELSE 1 END)
         * (CASE WHEN ?12 = 0 OR ?8 + (SELECT COALESCE(SUM(coins), 0) FROM trade_new_coins WHERE user_id = ?4 AND at > ?13) <= ${NEW_COINS} THEN 1 ELSE 0 END)
       ))`,
    ).bind(id, s.listingId, s.offerId, s.a, s.x, s.b, s.y, s.n, now, cutoff, s.expect ?? "open", fresh ? 1 : 0, iso(nowMs - NEW_MS)),
    db.prepare(`UPDATE trade_holdings SET user_id = ?, got_at = ?, how = 'trade' WHERE user_id = ? AND item = ?`).bind(s.b, now, s.a, s.x),
  ];
  if (s.y) stmts.push(db.prepare(`UPDATE trade_holdings SET user_id = ?, got_at = ?, how = 'trade' WHERE user_id = ? AND item = ?`).bind(s.a, now, s.b, s.y));
  if (s.n) {
    stmts.push(db.prepare(`UPDATE trade_purses SET coins = coins - ?, updated_at = ? WHERE user_id = ?`).bind(s.n, now, s.b));
    stmts.push(db.prepare(`UPDATE trade_purses SET coins = coins + ?, updated_at = ? WHERE user_id = ?`).bind(s.n, now, s.a));
    if (fresh) stmts.push(db.prepare(`INSERT INTO trade_new_coins (id, user_id, coins, at) VALUES (?, ?, ?, ?)`).bind(id, s.a, s.n, now));
  }
  if (s.offerId) stmts.push(db.prepare(`UPDATE trade_offers SET state = 'done', updated_at = ? WHERE id = ?`).bind(now, s.offerId));
  stmts.push(db.prepare(
    `UPDATE trade_offers SET state = 'void', updated_at = ?1
      WHERE state IN ('open', 'countered') AND (
        listing_id = ?2
        OR listing_id IN (SELECT id FROM trade_listings WHERE closed_at IS NULL AND user_id = ?5 AND item = ?6)
        OR (from_id = ?3 AND (give_item = ?4 OR counter_item = ?4))
        OR (from_id = ?5 AND ?6 IS NOT NULL AND (give_item = ?6 OR counter_item = ?6)))`,
  ).bind(now, s.listingId, s.a, s.x, s.b, s.y));
  stmts.push(db.prepare(`UPDATE trade_listings SET closed_at = ?, closed_how = 'traded' WHERE id = ?`).bind(now, s.listingId));
  if (s.y) stmts.push(db.prepare(`UPDATE trade_listings SET closed_at = ?, closed_how = 'gone' WHERE closed_at IS NULL AND user_id = ? AND item = ?`).bind(now, s.b, s.y));
  try {
    await db.batch(stmts);
  } catch (e) {
    if (isMissingTable(e)) throw NOT_READY();
    if (/CHECK constraint|UNIQUE constraint|PRIMARY KEY/i.test(String((e as Error)?.message ?? e))) {
      if (s.n) await underSum(env, s.a, s.b, s.n, asker, nowMs);
      throw new HttpError(409, "changed", "Something changed since you looked, so nothing was traded. Look again and try once more.");
    }
    throw e;
  }
  return id;
}

/* ---------------------------------------------------------------- *
 * What a person sees                                                  *
 * ---------------------------------------------------------------- */

const MAX_LISTINGS_SHOWN = 200;
const DONE_DAYS = 7;

async function view(env: Env, userId: string, nowMs = Date.now()) {
  const purse = await purseOf(env, userId);
  const base = { cap: LISTING_CAP, offerCap: OFFER_CAP, cooldownHours: COOLDOWN_HOURS, audiences: AUDIENCES, version: 1 };
  if (!purse) return { started: false, ...base };
  const since = iso(nowMs - DONE_DAYS * 86_400_000);
  await ensureArrivals(env);
  const [items, listings, mine, toMe, mineOut, trades] = await env.DB.batch<any>([
    env.DB.prepare(`SELECT h.item, h.serial, h.got_at, h.how,
        (SELECT id FROM trade_listings l WHERE l.user_id = h.user_id AND l.item = h.item AND l.closed_at IS NULL) AS listed,
        (SELECT due FROM trade_import_holds w WHERE w.user_id = h.user_id AND w.item = h.item AND h.how = 'import') AS waits
        FROM trade_holdings h WHERE h.user_id = ? ORDER BY h.got_at DESC`).bind(userId),
    env.DB.prepare(`SELECT l.id, l.item, l.want_item, l.want_coins, l.audience, l.created_at, u.handle,
        (SELECT h.serial FROM trade_holdings h WHERE h.user_id = l.user_id AND h.item = l.item) AS serial,
        (SELECT o.id FROM trade_offers o WHERE o.listing_id = l.id AND o.from_id = ?1 AND o.state IN ('open', 'countered')) AS offered
        FROM trade_listings l JOIN users u ON u.id = l.user_id
       WHERE ${visible(env)} ORDER BY l.created_at DESC LIMIT ${MAX_LISTINGS_SHOWN}`).bind(userId),
    env.DB.prepare(`SELECT l.id, l.item, l.want_item, l.want_coins, l.audience, l.created_at,
        (SELECT COUNT(*) FROM trade_offers o WHERE o.listing_id = l.id AND o.state = 'open') AS offers
        FROM trade_listings l WHERE l.user_id = ? AND l.closed_at IS NULL${aside(env, ...LISTING_COLS)} ORDER BY l.created_at DESC`).bind(userId),
    /* Offers to you: open offers on your listings, and the counters you
       made that wait for an answer. */
    env.DB.prepare(`SELECT o.id, o.listing_id, o.give_item, o.give_coins, o.counter_item, o.counter_coins, o.state, o.updated_at,
        l.item, l.want_item, l.want_coins, u.handle
        FROM trade_offers o JOIN trade_listings l ON l.id = o.listing_id JOIN users u ON u.id = o.from_id
       WHERE l.user_id = ? AND o.state IN ('open', 'countered') AND l.closed_at IS NULL${aside(env, ...LISTING_COLS, ...OFFER_COLS)}
       ORDER BY o.updated_at DESC LIMIT 100`).bind(userId),
    /* Your offers: those waiting, and those that ended this week. */
    env.DB.prepare(`SELECT o.id, o.listing_id, o.give_item, o.give_coins, o.counter_item, o.counter_coins, o.state, o.updated_at,
        l.item, l.want_item, l.want_coins, u.handle
        FROM trade_offers o JOIN trade_listings l ON l.id = o.listing_id JOIN users u ON u.id = l.user_id
       WHERE o.from_id = ? AND (o.state IN ('open', 'countered') OR o.updated_at >= ?)${aside(env, ...LISTING_COLS, ...OFFER_COLS)}
       ORDER BY o.updated_at DESC LIMIT 100`).bind(userId, since),
    env.DB.prepare(`SELECT t.id, t.a_id, t.a_item, t.b_id, t.b_item, t.b_coins, t.at, ua.handle AS a_handle, ub.handle AS b_handle
        FROM trade_log t JOIN users ua ON ua.id = t.a_id JOIN users ub ON ub.id = t.b_id
       WHERE t.a_id = ?1 OR t.b_id = ?1 ORDER BY t.at DESC LIMIT 100`).bind(userId),
  ]);
  const offerRow = (r: any) => ({
    id: r.id, listing: r.listing_id, item: r.item, want: termsOf(r.want_item, r.want_coins),
    give: termsOf(r.give_item, r.give_coins), counter: termsOf(r.counter_item, r.counter_coins),
    state: r.state, at: r.updated_at, handle: r.handle,
  });
  /* Coins on their way (release 246): each trade's, with when they
     arrive, and what of the import is still to come. */
  const way = await onTheWay(env, userId, purse, nowMs);
  const gifts = await giftMoves(env, userId);
  return {
    started: true,
    ...base,
    coins: purse.coins,
    arriving: way.arriving,
    carried: way.carried,
    quarters: [...(await quartersOf(env, userId)), ...(items!.results ?? []).filter((r: any) => isSellableKey(r.item)).map((r: any) => ({ key: r.item, at: r.got_at }))].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)),
    importedAt: purse.imported_at,
    /* A retired partner keyboard this account holds or sees listed, whole, so the site can draw it and sell it back (release 307). */
    retiredKeyboards: await retiredHeldBy(env, userId),
    items: (items!.results ?? []).filter((r: any) => itemById(r.item)).map((r: any) => ({
      id: r.item, serial: r.serial ?? null, gotAt: r.got_at, readyAt: readyAt(r.got_at), how: r.how, listed: r.listed ?? null, waits: r.waits ?? null,
    })),
    /* The quarters things and frames held (release 302), as items are. */
    things: (items!.results ?? []).filter((r: any) => isSellableKey(r.item)).map((r: any) => ({
      key: r.item, gotAt: r.got_at, readyAt: readyAt(r.got_at), how: r.how, listed: r.listed ?? null, waits: r.waits ?? null,
    })),
    listings: (listings!.results ?? []).filter((r: any) => (itemById(r.item) || isSellableKey(r.item)) && !(r.want_coins > coinCap(r.item))).map((r: any) => ({
      id: r.id, item: r.item, serial: r.serial ?? null, want: termsOf(r.want_item, r.want_coins), audience: r.audience, at: r.created_at, handle: r.handle, offered: r.offered ?? null,
    })),
    mine: (mine!.results ?? []).map((r: any) => ({ id: r.id, item: r.item, want: termsOf(r.want_item, r.want_coins), audience: r.audience, at: r.created_at, offers: r.offers })),
    offersToMe: (toMe!.results ?? []).filter((r: any) => !(r.state === "open" && r.give_coins > coinCap(r.item))).map(offerRow),
    myOffers: (mineOut!.results ?? []).map(offerRow),
    /* Each finished trade from your side: what came in, what went out,
       and the coins (received above zero, paid below). The site keeps
       these in the profile (engine/depot.js, trades). */
    trades: [...gifts, ...(trades!.results ?? []).map((r: any) => {
      const a = r.a_id === userId;
      const theirs = r.b_item ? [r.b_item] : [];
      return {
        id: r.id, at: r.at, handle: a ? r.b_handle : r.a_handle,
        in: a ? theirs : [r.a_item], out: a ? [r.a_item] : theirs,
        coins: r.b_coins ? (a ? r.b_coins : -r.b_coins) : 0,
      };
    })],
  };
}

/* What this account's quarters hold in the service (0074): each key,
   with when. Before 0074 runs, nothing, and the rest of the view is as
   it was. */
async function quartersOf(env: Env, userId: string): Promise<{ key: string; at: string }[]> {
  try {
    const { results } = await env.DB.prepare(`SELECT key, at FROM trade_quarters WHERE user_id = ? ORDER BY at`).bind(userId).all<{ key: string; at: string }>();
    return (results ?? []).filter((r) => priceOfKey(r.key) != null).map((r) => ({ key: r.key, at: r.at }));
  } catch (e) {
    if (isMissingTable(e)) return [];
    throw e;
  }
}

/* ---------------------------------------------------------------- *
 * Routes                                                              *
 * ---------------------------------------------------------------- */

async function signedIn(request: Request, env: Env, ctx: ExecutionContext, write: boolean) {
  if (write) assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  /* The keyboards made with partners (release 307), retired ones too, are
     known to every lookup below. */
  await loadPartnerKeyboards(env);
  /* Coins that are due arrive before anything is read or spent. */
  await settle(env, user.id);
  await promoteQuarters(env, user.id);
  return user;
}

/* GET /trade -> the view: your coins and items, the open listings you
   may see, your listings, offers to you, your offers, and your trades. */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, false);
  return guarded(async () => json(await view(env, user.id), request, env));
}

/* GET /trade/listings -> { listings }: what anyone may read, signed in or
   not: each open listing its trader shows to everyone, the thing and what
   is wanted for it. No codename, so nobody is named to a reader with no
   account. */
export async function listed(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  return guarded(async () => {
    await loadPartnerKeyboards(env);
    const { results } = await env.DB.prepare(
      `SELECT l.id, l.item, l.want_item, l.want_coins, l.created_at FROM trade_listings l
        WHERE l.closed_at IS NULL AND l.audience = 'everyone'${aside(env, ...LISTING_COLS)} ORDER BY l.created_at DESC LIMIT ${MAX_LISTINGS_SHOWN}`,
    ).all<any>();
    return json({
      listings: (results ?? []).filter((r) => (itemById(r.item) || isSellableKey(r.item)) && !(r.want_coins > coinCap(r.item))).map((r) => ({ id: r.id, item: r.item, want: termsOf(r.want_item, r.want_coins), at: r.created_at })),
    }, request, env);
  });
}

/* POST /trade/start { bought, earned, drops } -> the view. The one
   import, the first time; afterwards the body is not read. */
export async function start(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    if (await purseOf(env, user.id)) return json(await view(env, user.id), request, env);
    const body = await readJsonObject(request, 256 * 1024, "Too much to import.");
    const nowMs = Date.now(), now = iso(nowMs);
    /* Coins for testing (social/test-coins.ts) go in beside the import,
       not through it, so its allowance does not cut them; they also pay
       for what the browser bought from them. */
    const grant = await testCoinsOf(env, user.id);
    const age = await ageOf(env, user.id, nowMs);
    const refused = await onRecord(env, user.id, (Array.isArray(body.earned) ? body.earned : []).slice(0, 5000).filter((x): x is string => typeof x === "string"));
    const plan = importPlan(body, nowMs, { counts: (ref: string) => !refused.has(ref), extra: grant });
    /* A new account is given as much of its coins as its age allows
       (release 246); the rest arrives day by day (settle). */
    const given = Math.min(plan.coins, importAllowance(age));
    await ensureArrivals(env);
    /* Whatever this browser spent beyond what it earned was spent from them (its
       balance held them), so that much is taken off, and nothing is
       spent twice. */
    const granted = grant > 0 ? Math.max(0, grant - Math.max(0, plan.spent - plan.earned)) : 0;
    const stmts: D1PreparedStatement[] = [
      env.DB.prepare(`INSERT INTO trade_purses (user_id, coins, imported_at, imported_coins, imported_items, updated_at) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(user.id, given + granted, now, given, plan.items.length, now),
    ];
    if (grant > 0) stmts.push(env.DB.prepare(`UPDATE test_grants SET applied = coins WHERE user_id = ? AND coins = ?`).bind(user.id, grant));
    if (given < plan.coins) {
      stmts.push(env.DB.prepare(`INSERT INTO trade_import_owed (user_id, total, at) VALUES (?, ?, ?)`).bind(user.id, plan.coins, now));
    }
    for (const it of plan.items) {
      stmts.push(env.DB.prepare(`INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'import')`).bind(user.id, it.id, it.at));
    }
    for (const h of importHolds(plan.kept, given - grant, nowMs - age, nowMs)) {
      stmts.push(env.DB.prepare(`INSERT INTO trade_import_holds (user_id, item, due) VALUES (?, ?, ?)`).bind(user.id, h.item, h.due));
    }
    /* What the quarters cost, counted as spent above, kept so the
       service knows what this account has built and bought (0074). */
    for (const q of plan.quarters) {
      const b = body.bought && typeof body.bought === "object" ? (body.bought as Record<string, any>)[q.id] : null;
      const at = b && typeof b.at === "string" && !Number.isNaN(Date.parse(b.at)) && Date.parse(b.at) <= nowMs ? new Date(Date.parse(b.at)).toISOString() : now;
      stmts.push(env.DB.prepare(`INSERT INTO trade_quarters (user_id, key, price, at, how) VALUES (?, ?, ?, ?, 'import')`).bind(user.id, q.id, q.price, at));
    }
    for (const c of plan.credits) {
      stmts.push(env.DB.prepare(`INSERT INTO trade_credits (user_id, ref, coins, at, how) VALUES (?, ?, ?, ?, 'import')`).bind(user.id, c.ref, c.coins, now));
    }
    try {
      await env.DB.batch(stmts);
    } catch (e) {
      /* Two tabs at once: the other made the purse first. */
      if (!/UNIQUE|PRIMARY KEY/i.test(String((e as Error)?.message ?? e))) throw e;
    }
    await promoteQuarters(env, user.id);
    await deliver(env, user.id, nowMs);
    return json(await view(env, user.id, nowMs), request, env);
  });
}

/* POST /trade/add { profile, bought, sold, earned, drops } -> the view.
   A profile that joined the account after its purse had started, such as
   the one of a device used signed out, adds its own count, once. It is
   checked as the first count is, by the same importPlan, onRecord and
   prices, and only what is new counts: a credit the account has already
   pays nothing and buys nothing, and an item it holds already is
   neither charged nor added. So however many profiles add theirs, an
   account can never be credited more than one count of the whole
   calendar would give. What is left joins the coins on their way, within
   the one allowance (settle), and an item waits until the allowance
   reaches everything credited before it. */
export async function add(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    await needPurse(env, user.id);
    await ensureArrivals(env);
    const body = await readJsonObject(request, 256 * 1024, "Too much to add.");
    const profile = typeof body.profile === "string" && PROFILE_RE.test(body.profile) ? body.profile : "";
    if (!profile) throw new HttpError(400, "bad_profile", "That profile cannot be added.");
    const nowMs = Date.now(), now = iso(nowMs);
    const [done, credits, holds, rooms] = await env.DB.batch<any>([
      env.DB.prepare(`SELECT profile FROM trade_additions WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`SELECT ref, coins FROM trade_credits WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`SELECT item FROM trade_holdings WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`SELECT key FROM trade_quarters WHERE user_id = ?`).bind(user.id),
    ]);
    const added = (done!.results ?? []).map((r: any) => r.profile);
    if (added.includes(profile)) return json(await view(env, user.id, nowMs), request, env);
    if (added.length >= ADDITION_CAP) throw new HttpError(409, "additions", "This account has added as many profiles as it can.");
    const have = new Set((credits!.results ?? []).map((r: any) => r.ref));
    const before = (credits!.results ?? []).reduce((a: number, r: any) => a + (Number(r.coins) || 0), 0);
    const own = new Set([...(holds!.results ?? []).map((r: any) => r.item), ...(rooms!.results ?? []).map((r: any) => r.key)]);
    const claimed = (Array.isArray(body.earned) ? body.earned : []).slice(0, 5000).filter((x): x is string => typeof x === "string" && !have.has(x));
    const refused = await onRecord(env, user.id, claimed);
    /* Sales back are left out: what they lost was taken at the first
       count, or by the sale itself where the service made it, and this
       body names them again. One made only on this profile's device is
       forgiven with them, since nothing tells the two apart. */
    const plan = importPlan({ ...body, sold: [] }, nowMs, { counts: (ref: string) => !refused.has(ref) && !have.has(ref), has: (id: string) => own.has(id) });
    const stmts: D1PreparedStatement[] = [
      env.DB.prepare(`INSERT INTO trade_additions (user_id, profile, coins, items, at) VALUES (?, ?, ?, ?, ?)`).bind(user.id, profile, plan.coins, plan.items.length, now),
      ...plan.credits.map((c: any) => env.DB.prepare(`INSERT INTO trade_credits (user_id, ref, coins, at, how) VALUES (?, ?, ?, ?, 'import')`).bind(user.id, c.ref, c.coins, now)),
    ];
    for (const x of plan.kept) {
      stmts.push(isSellableKey(x.id) || !x.room
        ? env.DB.prepare(`INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'import')`).bind(user.id, x.id, x.at)
        : env.DB.prepare(`INSERT INTO trade_quarters (user_id, key, price, at, how) VALUES (?, ?, ?, ?, 'import')`).bind(user.id, x.id, x.price, x.at));
    }
    for (const h of importHolds(plan.kept, before, nowMs - (await ageOf(env, user.id, nowMs)), nowMs)) {
      stmts.push(env.DB.prepare(`INSERT OR REPLACE INTO trade_import_holds (user_id, item, due) VALUES (?, ?, ?)`).bind(user.id, h.item, h.due));
    }
    if (plan.coins > 0) {
      stmts.push(
        env.DB.prepare(`INSERT OR IGNORE INTO trade_import_owed (user_id, total, at) SELECT user_id, imported_coins, ? FROM trade_purses WHERE user_id = ?`).bind(now, user.id),
        env.DB.prepare(`UPDATE trade_import_owed SET total = total + ? WHERE user_id = ?`).bind(plan.coins, user.id),
      );
    }
    try {
      await env.DB.batch(stmts);
    } catch (e) {
      /* The same profile from two tabs, or a credit or a purchase made
         in this moment: nothing was added. The first is done already;
         for the others the browser asks again after its next sync. */
      if (!/UNIQUE|PRIMARY KEY/i.test(String((e as Error)?.message ?? e))) throw e;
      if (!(await env.DB.prepare(`SELECT 1 FROM trade_additions WHERE user_id = ? AND profile = ?`).bind(user.id, profile).first())) {
        throw new HttpError(409, "changed", "Something changed just now, so nothing was added. Try again.");
      }
    }
    await settle(env, user.id, nowMs);
    return json(await view(env, user.id, nowMs), request, env);
  });
}

/* POST /trade/earn { earned: [mission and achievement ids], drops:
   { <day>: { n } } } -> { coins, credited }. Each new credit, checked
   (creditOf): a mission at the table's reward for a period still
   running the day before the import, an achievement (ach:<id>, one of
   the catalog's ids, engine/achievement-ids.js) at 10 whenever it is
   reported (release 206), each ref once; a day's drop at the larger of
   the amounts reported (release 243). The first 2,000 ids are read.
   `credited` is what these credits are worth and `waiting` how much of
   the account's coins have yet to arrive: a new account's share the
   import's allowance (earnedPace; release 612b). */
export async function earn(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    const purse = await needPurse(env, user.id);
    await ensureArrivals(env);
    const body = await readJsonObject(request, 128 * 1024, "Too much to count.");
    const nowMs = Date.now(), now = iso(nowMs);
    const from = sinceImport(purse.imported_at);
    const asked = new Map<string, { ref: string; coins: number }>();
    for (const id of (Array.isArray(body.earned) ? body.earned : []).slice(0, 2000)) {
      const c = creditOf("mission", id, { from, nowMs });
      if (c) asked.set(c.ref, c);
    }
    /* A Service milestone (release 311), a live race's coins (release
       543) and the live-race achievements are credited only when this
       service's own records reach them, so one the browser claims and
       the service never counted pays nothing here. */
    for (const ref of await onRecord(env, user.id, [...asked.keys()])) asked.delete(ref);
    const drops = body.drops && typeof body.drops === "object" && !Array.isArray(body.drops) ? body.drops as Record<string, any> : {};
    for (const [day, d] of Object.entries(drops).slice(0, 400)) {
      const c = creditOf("drop", day, { from, nowMs, coins: d && d.n });
      if (c) asked.set(c.ref, c);
    }
    let credited = 0;
    if (asked.size) {
      const { results } = await env.DB.prepare(`SELECT ref, coins FROM trade_credits WHERE user_id = ?`).bind(user.id).all<{ ref: string; coins: number }>();
      const have = new Map((results ?? []).map((r) => [r.ref, Number(r.coins) || 0]));
      const fresh = [...asked.values()].filter((c) => !have.has(c.ref)).slice(0, 400);
      /* One drop a day, the larger of those reported (release 243): two
         devices that each found one keep the larger, as the browser's
         sync does (engine/depot.js, mergeDepot), so the service and the
         client agree. A drop credited smaller is topped up by the
         difference, once; it can never pass DROP_MAX, which creditOf
         checks. */
      const raise = [...asked.values()].filter((c) => c.ref.startsWith("drop:") && have.has(c.ref) && c.coins > (have.get(c.ref) as number)).slice(0, 400);
      if (fresh.length || raise.length) {
        const by = (want: string) => fresh.reduce((a, c) => a + (earnedPace(c.ref) === want ? c.coins : 0), 0);
        const checked = by("checked"), age = by("age");
        const now0 = by("now") + raise.reduce((a, c) => a + c.coins - (have.get(c.ref) as number), 0);
        const total = checked + now0 + age;
        try {
          const done = await env.DB.batch([
            ...fresh.map((c) => env.DB.prepare(`INSERT INTO trade_credits (user_id, ref, coins, at, how) VALUES (?, ?, ?, ?, 'earned')`).bind(user.id, c.ref, c.coins, now)),
            ...raise.map((c) => env.DB.prepare(`UPDATE trade_credits SET coins = ?, at = ? WHERE user_id = ? AND ref = ? AND coins = ?`).bind(c.coins, now, user.id, c.ref, have.get(c.ref))),
            /* All but the checked ones count toward the allowance: the
               total to come grows by them, and what is paid now is
               counted as given. settle pays the rest as it has room. */
            env.DB.prepare(`INSERT OR IGNORE INTO trade_import_owed (user_id, total, at) SELECT user_id, imported_coins, ? FROM trade_purses WHERE user_id = ?`).bind(now, user.id),
            env.DB.prepare(`UPDATE trade_import_owed SET total = total + ? WHERE user_id = ?`).bind(now0 + age, user.id),
            env.DB.prepare(`UPDATE trade_purses SET coins = coins + ?, imported_coins = imported_coins + ?, updated_at = ? WHERE user_id = ?`).bind(checked + now0, now0, now, user.id),
          ]);
          /* A top-up another tab made first changed no row: take back
             what it would have added, so nothing is counted twice. */
          const missed = raise.reduce((a, c, i) => a + ((done[fresh.length + i]?.meta?.changes ?? 1) === 0 ? c.coins - (have.get(c.ref) as number) : 0), 0);
          if (missed) {
            await env.DB.batch([
              env.DB.prepare(`UPDATE trade_purses SET coins = coins - ?1, imported_coins = imported_coins - ?1, updated_at = ?2 WHERE user_id = ?3`).bind(missed, now, user.id),
              env.DB.prepare(`UPDATE trade_import_owed SET total = total - ? WHERE user_id = ?`).bind(missed, user.id),
            ]);
          }
          credited = total - missed;
          await settle(env, user.id, nowMs);
        } catch (e) {
          /* Another tab credited the same just now: nothing is counted twice. */
          if (!/UNIQUE|PRIMARY KEY/i.test(String((e as Error)?.message ?? e))) throw e;
        }
      }
    }
    const p = await needPurse(env, user.id);
    const waiting = (await onTheWay(env, user.id, p, nowMs)).carried?.coins ?? 0;
    return json({ coins: p.coins, credited, waiting }, request, env);
  });
}

/* POST /trade/buy { item } -> the view. The Depot's purchase, checked:
   on sale today, not already yours, and the coins there. */
export async function buy(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    await needPurse(env, user.id);
    const body = await readJsonObject(request, 1024, "Too much to buy.");
    const id = typeof body.item === "string" ? body.item : "";
    const it = itemById(id);
    const nowMs = Date.now(), now = iso(nowMs);
    if (!it || !tradable(id) || !forSale(it, new Date(nowMs))) throw new HttpError(409, "not_sold", "That item is not on sale today.");
    if (await holdingOf(env, user.id, id)) return json(await view(env, user.id, nowMs), request, env);
    const price = priceOf(it) as number;
    try {
      await env.DB.batch([
        env.DB.prepare(`UPDATE trade_purses SET coins = coins - ?, updated_at = ? WHERE user_id = ?`).bind(price, now, user.id),
        env.DB.prepare(`INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'buy')`).bind(user.id, id, now),
      ]);
    } catch (e) {
      const m = String((e as Error)?.message ?? e);
      if (/CHECK constraint/i.test(m)) throw new HttpError(409, "short", "Not enough GuerillaCoin for that yet. Missions, achievements, and supply drops earn more.");
      if (/UNIQUE|PRIMARY KEY/i.test(m)) return json(await view(env, user.id, nowMs), request, env);
      throw e;
    }
    return json(await view(env, user.id, nowMs), request, env);
  });
}

/* POST /trade/quarters { key } -> the view. A quarters purchase, once
   the account's coins are here (plans/quarters.md, Q2b): a step, a
   thing, a kind or a style, at the quarters tables' price
   (engine/quarters.js priceOfKey), never one that is earned rather than
   sold, once each, and a step only after the one before it. What a step
   needs in practice is the site's own achievements, which the service
   cannot see (it never reads a person's runs), so it is believed, as a
   mission is; the coins it is not. */
export async function buyQuarters(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    if (!roomOn(env)) throw roomAway();
    await needPurse(env, user.id);
    const body = await readJsonObject(request, 1024, "Too much to buy.");
    const key = typeof body.key === "string" ? body.key : "";
    const price = priceOfKey(key);
    if (!price) throw new HttpError(409, "not_sold", "That is not sold for your room.");
    const nowMs = Date.now(), now = iso(nowMs);
    const have = new Set((await quartersOf(env, user.id)).map((q) => q.key));
    if (have.has(key)) return json(await view(env, user.id, nowMs), request, env);
    /* A thing or a frame is held, as gear is, so it can be sold back and
       traded (release 302); a step, a kind and a style are only kept. */
    const held = isSellableKey(key);
    if (held && (await holdingOf(env, user.id, key))) return json(await view(env, user.id, nowMs), request, env);
    const step = /^q:step-([2-5])$/.exec(key);
    if (step && Number(step[1]) > 2 && !have.has(`q:step-${Number(step[1]) - 1}`)) {
      throw new HttpError(409, "step_first", "Build the step before this one first.");
    }
    try {
      await env.DB.batch([
        env.DB.prepare(`UPDATE trade_purses SET coins = coins - ?, updated_at = ? WHERE user_id = ?`).bind(price, now, user.id),
        held
          ? env.DB.prepare(`INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'buy')`).bind(user.id, key, now)
          : env.DB.prepare(`INSERT INTO trade_quarters (user_id, key, price, at, how) VALUES (?, ?, ?, ?, 'buy')`).bind(user.id, key, price, now),
      ]);
    } catch (e) {
      const m = String((e as Error)?.message ?? e);
      if (/CHECK constraint/i.test(m)) throw new HttpError(409, "short", "Not enough GuerillaCoin for that yet. Missions, achievements, and supply drops earn more.");
      if (/UNIQUE|PRIMARY KEY/i.test(m)) return json(await view(env, user.id, nowMs), request, env);
      throw e;
    }
    return json(await view(env, user.id, nowMs), request, env);
  });
}

/* POST /trade/sell { item } -> the view. Selling back (release 196; the
   owner's answers B17 to B23): an item you hold, past its cooldown when a
   trade brought it, and not listed or offered, for half of the Depot's
   price of its grade, rounded down. The sale's row is written only while
   all of that holds, inside the batch, and the coins and the holding's
   removal follow only that row, so two asks at once sell it once. */
export async function sell(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    await needPurse(env, user.id);
    const body = await readJsonObject(request, 1024, "Too much to sell.");
    const id = typeof body.item === "string" ? body.item : "";
    const it = itemById(id);
    const nowMs = Date.now(), now = iso(nowMs);
    const q = id.startsWith("q:");
    const price = it ? priceOf(it) : sellPriceOfKey(id);
    if (q && price == null) throw new HttpError(409, "not_sellable", "A step, a kind, or a style of your room, and anything earned, is never sold back.");
    if (price == null) throw new HttpError(409, "not_sellable", "Gear earned by a feat is never sold back.");
    const h = await holdingOf(env, user.id, id);
    if (!h) throw new HttpError(409, "not_held", "That item is no longer in your items.");
    const cutoff = iso(nowMs - SELLBACK_MS);
    const waits = await holdOf(env, user.id, h, nowMs);
    if (waits) throw importWait(waits, nowMs);
    if (h.how === "trade" && h.got_at > cutoff) { const hrs = Math.max(1, Math.ceil((Date.parse(h.got_at) + SELLBACK_MS - nowMs) / 3600000)); throw new HttpError(409, "cooldown", `Just received. It can be sold back in ${hrs} ${hrs === 1 ? "hour" : "hours"}.`); }
    if (await env.DB.prepare(`SELECT 1 FROM gifts WHERE to_id = ? AND item = ? AND held_at = ?`).bind(user.id, id, h.got_at).first()) throw new HttpError(409, "gift", "A gift is never sold back. You can give it to a friend or list it in Trades.");
    const busy = await env.DB.prepare(`SELECT
        (SELECT COUNT(*) FROM trade_listings WHERE user_id = ?1 AND item = ?2 AND closed_at IS NULL) AS listed,
        (SELECT COUNT(*) FROM trade_offers WHERE from_id = ?1 AND give_item = ?2 AND state IN ('open', 'countered')) AS offered`).bind(user.id, id).first<{ listed: number; offered: number }>();
    if (busy && busy.listed) throw new HttpError(409, "listed", "It is listed in Trades. Withdraw the listing first.");
    if (busy && busy.offered) throw new HttpError(409, "offered", "It is in an open offer in Trades. Withdraw the offer first.");
    const coins = Math.floor(price / 2);
    const saleId = randomToken(12);
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO trade_sales (id, user_id, item, got_at, how, coins, at)
        SELECT ?1, h.user_id, h.item, h.got_at, h.how, ?2, ?3 FROM trade_holdings h
        WHERE h.user_id = ?4 AND h.item = ?5 AND h.got_at = ?6 AND (h.how <> 'trade' OR h.got_at <= ?7)
          AND NOT EXISTS (SELECT 1 FROM gifts g WHERE g.to_id = ?4 AND g.item = ?5 AND g.held_at = ?6)
          AND NOT EXISTS (SELECT 1 FROM trade_listings l WHERE l.user_id = ?4 AND l.item = ?5 AND l.closed_at IS NULL)
          AND NOT EXISTS (SELECT 1 FROM trade_offers o WHERE o.from_id = ?4 AND o.give_item = ?5 AND o.state IN ('open', 'countered'))`)
        .bind(saleId, coins, now, user.id, id, h.got_at, cutoff),
      env.DB.prepare(`UPDATE trade_purses SET coins = coins + ?1, updated_at = ?2 WHERE user_id = ?3 AND EXISTS (SELECT 1 FROM trade_sales WHERE id = ?4)`).bind(coins, now, user.id, saleId),
      env.DB.prepare(`DELETE FROM trade_holdings WHERE user_id = ?1 AND item = ?2 AND EXISTS (SELECT 1 FROM trade_sales WHERE id = ?3)`).bind(user.id, id, saleId),
    ]);
    const done = await env.DB.prepare(`SELECT coins FROM trade_sales WHERE id = ?`).bind(saleId).first<{ coins: number }>();
    if (!done) throw new HttpError(409, "not_held", "That item is no longer in your items.");
    return json({ ...(await view(env, user.id, nowMs)), sold: { item: id, coins } }, request, env);
  });
}

/* POST /trade/listings { item, want: { item } | { coins }, audience }
   -> the view. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    await needPurse(env, user.id);
    const body = await readJsonObject(request, 1024, "Too much to list.");
    const item = typeof body.item === "string" ? body.item : "";
    const nowMs = Date.now();
    if (!tradable(item)) throw new HttpError(400, "not_tradable", "That item cannot be traded.");
    const want = cleanTerms(body.want) as Terms | null;
    if (!want || ("item" in want && want.item === item)) throw new HttpError(400, "bad_want", `Choose another item, or an amount of GuerillaCoin from 1 to ${MAX_COINS}.`);
    refuseRoom(env, item, "item" in want ? want.item : null);
    underCap(item, want);
    const audience = body.audience === undefined ? DEFAULT_AUDIENCE : body.audience;
    if (!(AUDIENCES as readonly unknown[]).includes(audience)) throw new HttpError(400, "bad_audience", "Choose everyone or friends only.");
    await canGive(env, user.id, { item }, nowMs);
    if (await env.DB.prepare(`SELECT 1 FROM trade_listings WHERE user_id = ? AND item = ? AND closed_at IS NULL`).bind(user.id, item).first()) throw new HttpError(409, "listed", "That item is listed already.");
    /* The cap is counted in the statement that lists, so two asked at
       once cannot both take the last place. */
    const listingId = randomToken(12);
    let made;
    try {
      made = await env.DB.prepare(`INSERT INTO trade_listings (id, user_id, item, want_item, want_coins, audience, created_at)
        SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
         WHERE (SELECT COUNT(*) FROM trade_listings l WHERE l.user_id = ?2 AND l.closed_at IS NULL${aside(env, ...LISTING_COLS)}) < ${LISTING_CAP}`)
        .bind(listingId, user.id, item, "item" in want ? want.item : null, "coins" in want ? want.coins : null, audience, iso(nowMs)).run();
    } catch (e) {
      if (/UNIQUE/i.test(String((e as Error)?.message ?? e))) throw new HttpError(409, "listed", "That item is listed already.");
      throw e;
    }
    if (!made.meta.changes) throw new HttpError(409, "cap", `You have ${LISTING_CAP} listings open, the most at once. Take one down to list another.`);
    /* Those who wish for it hear of it, after the answer (social/wishlist.ts). */
    ctx.waitUntil(tellWishers(env, listingId).catch((e) => console.error("[guerillatype-api] could not tell those who wish for a listing", e)));
    return json(await view(env, user.id, nowMs), request, env);
  });
}

/* POST /trade/listings/:id/price { want: { coins } } -> the view. The
   trader asks another amount for what they listed. Offers waiting stay
   as they are: each names its own terms. */
export async function reprice(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    const l = await listingOf(env, id);
    if (!l || l.user_id !== user.id || l.closed_at) throw noListing();
    refuseRoom(env, l.item, l.want_item);
    const body = await readJsonObject(request, 1024, "Too much to ask.");
    const want = cleanTerms(body.want) as Terms | null;
    if (!want || !("coins" in want)) throw new HttpError(400, "bad_want", `Ask for an amount of GuerillaCoin from 1 to ${MAX_COINS}.`);
    underCap(l.item, want);
    const done = await env.DB.prepare(`UPDATE trade_listings SET want_item = NULL, want_coins = ? WHERE id = ? AND user_id = ? AND closed_at IS NULL`).bind(want.coins, id, user.id).run();
    if (!done.meta.changes) throw noListing();
    return json(await view(env, user.id), request, env);
  });
}

/* POST /trade/listings/:id/withdraw -> the view. Its offers end. */
export async function withdraw(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    const l = await listingOf(env, id);
    if (!l || l.user_id !== user.id || l.closed_at) throw noListing();
    const now = iso(Date.now());
    await env.DB.batch([
      env.DB.prepare(`UPDATE trade_offers SET state = 'void', updated_at = ? WHERE listing_id = ? AND state IN ('open', 'countered')`).bind(now, id),
      env.DB.prepare(`UPDATE trade_listings SET closed_at = ?, closed_how = 'withdrawn' WHERE id = ? AND closed_at IS NULL`).bind(now, id),
    ]);
    return json(await view(env, user.id), request, env);
  });
}

/* POST /trade/listings/:id/offer { give: { item } | { coins } } -> the
   view, with `traded` (the trade's id) when the offer was what the
   listing wants: taken as listed, the trade is made at once, since the
   trader confirmed those terms by listing them. Otherwise the offer
   waits for the trader, who is sent a dispatch. */
export async function offer(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    await needPurse(env, user.id);
    const l = await visibleListing(env, user.id, id);
    const body = await readJsonObject(request, 1024, "Too much to offer.");
    const give = cleanTerms(body.give) as Terms | null;
    if (!give || ("item" in give && give.item === l.item)) throw new HttpError(400, "bad_give", `Offer another item, or an amount of GuerillaCoin from 1 to ${MAX_COINS}.`);
    refuseRoom(env, "item" in give ? give.item : null);
    underCap(l.item, give);
    const nowMs = Date.now(), now = iso(nowMs);
    if (await blockedEitherWay(env, user.id, l.user_id)) throw noListing();
    if (!(await purseOf(env, l.user_id))) throw noListing();
    /* An item the trader has already is offered like any other: they see
       it, and only they are told (accept). */
    await mustNotHold(env, user.id, { item: l.item });
    await canGive(env, user.id, give, nowMs);
    const want = termsOf(l.want_item, l.want_coins);
    if (sameTerms(give, want)) {
      const traded = await runSwap(env, {
        listingId: l.id, offerId: null, expect: null, a: l.user_id, x: l.item, b: user.id,
        y: "item" in give ? give.item : null, n: "coins" in give ? give.coins : null,
      }, nowMs);
      await tradeNotice(env, l.user_id, user.id, "trade", { what: "done", item: l.item }, l.id);
      return json({ ...(await view(env, user.id, nowMs)), traded }, request, env);
    }
    /* One offer on a listing, and the cap, both counted in the statement
       that makes the offer, so two asked at once cannot both pass. */
    const offerId = randomToken(12);
    const made = await env.DB.prepare(`INSERT INTO trade_offers (id, listing_id, from_id, give_item, give_coins, state, created_at, updated_at)
      SELECT ?1, ?2, ?3, ?4, ?5, 'open', ?6, ?6
       WHERE NOT EXISTS (SELECT 1 FROM trade_offers WHERE listing_id = ?2 AND from_id = ?3 AND state IN ('open', 'countered'))
         AND (SELECT COUNT(*) FROM trade_offers o JOIN trade_listings l ON l.id = o.listing_id
               WHERE o.from_id = ?3 AND o.state IN ('open', 'countered')${aside(env, ...LISTING_COLS, ...OFFER_COLS)}) < ${OFFER_CAP}`)
      .bind(offerId, l.id, user.id, "item" in give ? give.item : null, "coins" in give ? give.coins : null, now).run();
    if (!made.meta.changes) {
      if (await env.DB.prepare(`SELECT 1 FROM trade_offers WHERE listing_id = ? AND from_id = ? AND state IN ('open', 'countered')`).bind(l.id, user.id).first()) {
        throw new HttpError(409, "offered", "You have an offer on this listing already. Wait for an answer, or withdraw it.");
      }
      throw new HttpError(409, "offer_cap", `You have ${OFFER_CAP} offers waiting, the most at once. Wait for an answer, or withdraw one.`);
    }
    await tradeNotice(env, l.user_id, user.id, "trade", { what: "offer", item: l.item }, offerId);
    return json({ ...(await view(env, user.id, nowMs)), offered: offerId }, request, env);
  });
}

/* The offer and its listing, for its two sides. */
async function bothSides(env: Env, id: string) {
  const o = await offerOf(env, id);
  if (!o) throw noOffer();
  const l = await listingOf(env, o.listing_id);
  if (!l || l.closed_at) throw noOffer();
  /* Set aside with the room (above): not there until it returns. */
  if (!roomOn(env) && [l.item, l.want_item, o.give_item, o.counter_item].some(isQuartersId)) throw noOffer();
  return { o, l };
}

/* POST /trade/offers/:id/accept -> the view, with `traded`. The trader
   takes an open offer, or the offerer takes the trader's counter. */
export async function accept(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    const { o, l } = await bothSides(env, id);
    const nowMs = Date.now();
    let terms: Terms | null;
    let expect: "open" | "countered";
    if (o.state === "open" && l.user_id === user.id) { terms = termsOf(o.give_item, o.give_coins); expect = "open"; }
    else if (o.state === "countered" && o.from_id === user.id) { terms = termsOf(o.counter_item, o.counter_coins); expect = "countered"; }
    else throw noOffer();
    if (!terms) throw noOffer();
    if (await blockedEitherWay(env, l.user_id, o.from_id)) throw noOffer();
    /* The person answering is told what stops them on their own side; what
       stops the other side is the swap's to find. */
    if (expect === "open") await mustNotHold(env, user.id, terms);
    else await canGive(env, user.id, terms, nowMs);
    const traded = await runSwap(env, {
      listingId: l.id, offerId: o.id, expect, a: l.user_id, x: l.item, b: o.from_id,
      y: "item" in terms ? terms.item : null, n: "coins" in terms ? terms.coins : null,
    }, nowMs, user.id);
    const other = user.id === l.user_id ? o.from_id : l.user_id;
    await tradeNotice(env, other, user.id, "trade", { what: "done", item: l.item }, o.id);
    return json({ ...(await view(env, user.id, nowMs)), traded }, request, env);
  });
}

/* POST /trade/offers/:id/counter { ask: { item } | { coins } } -> the
   view. The trader's one counter to an open offer: another item, or an
   amount of coins, whatever the offerer has. The offerer is sent a dispatch. */
export async function counter(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    const { o, l } = await bothSides(env, id);
    if (l.user_id !== user.id) throw noOffer();
    if (o.state === "countered") throw new HttpError(409, "countered", "You have countered this offer once already. Each offer takes one counter.");
    if (o.state !== "open") throw noOffer();
    const body = await readJsonObject(request, 1024, "Too much to counter.");
    const ask = cleanTerms(body.ask) as Terms | null;
    const give = termsOf(o.give_item, o.give_coins);
    if (!ask || ("item" in ask && ask.item === l.item)) throw new HttpError(400, "bad_ask", `Ask for another item, or an amount of GuerillaCoin from 1 to ${MAX_COINS}.`);
    refuseRoom(env, "item" in ask ? ask.item : null);
    underCap(l.item, ask);
    if (sameTerms(ask, give)) throw new HttpError(400, "same", "That is what they offered already. Take the offer instead.");
    const nowMs = Date.now();
    /* Whatever is asked for, this is the offer's one counter, and the
       answer is the same whether or not they have it: only they are told,
       if they try to take it (accept). */
    await mustNotHold(env, user.id, ask);
    await env.DB.prepare(`UPDATE trade_offers SET counter_item = ?, counter_coins = ?, state = 'countered', updated_at = ? WHERE id = ? AND state = 'open'`)
      .bind("item" in ask ? ask.item : null, "coins" in ask ? ask.coins : null, iso(nowMs), o.id).run();
    await tradeNotice(env, o.from_id, user.id, "trade", { what: "counter", item: l.item }, o.id);
    return json(await view(env, user.id, nowMs), request, env);
  });
}

/* POST /trade/offers/:id/decline -> the view. The trader declines an
   open offer, the offerer declines a counter, or withdraws an offer of
   their own. No dispatch: a no is said once, on the page. */
export async function decline(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const user = await signedIn(request, env, ctx, true);
  return guarded(async () => {
    const o = await offerOf(env, id);
    if (!o || (o.state !== "open" && o.state !== "countered")) throw noOffer();
    const l = await listingOf(env, o.listing_id);
    if (!l) throw noOffer();
    let state: string;
    if (o.from_id === user.id) state = o.state === "open" ? "withdrawn" : "declined";
    else if (l.user_id === user.id && o.state === "open") state = "declined";
    else throw noOffer();
    await env.DB.prepare(`UPDATE trade_offers SET state = ?, updated_at = ? WHERE id = ? AND state = ?`).bind(state, iso(Date.now()), o.id, o.state).run();
    return json(await view(env, user.id), request, env);
  });
}
