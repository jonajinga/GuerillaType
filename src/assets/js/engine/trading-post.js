/* The Trading Post's rules (plans/guerrilla-theme.md, "The Trading
   Post"; plans/boards.md, "The Trading Post"). Shared by the account
   service (workers/api/src/social/trading-post.ts), the page
   (pages/trading-post-page.js) and scripts/check-trading-post.mjs, so
   the limits and the words are written once.

   Items change hands only between accounts, so the account service keeps
   who owns what and how many coins each account has. It starts from this
   browser's own count (engine/depot.js), once: importPlan below says what
   that first count may hold. After it, the service checks every
   purchase, every coin earned and every trade itself.

   Coins are earned, never bought, and are never money; nothing on the
   Trading Post is ever sold for money (CLAUDE.md). Pure: no DOM, no
   storage. */

import { itemById, neverSold, idKind, REWARDS, dropCoinsOn, PRICES, SOLD_GRADES, GRADE_NAMES, SLOTS } from "./depot.js";
import { priceOfKey, sellPriceOfKey, isSellableKey, SELL_SHARE, THINGS, FRAMES } from "./quarters.js";
import { serviceIdEnd } from "./service.js";
import { YEAR_OWN_FROM } from "./missions.js";
import { quartersShown, isQuartersId } from "../util/quarters-switch.js";

export { GRADE_NAMES, SLOTS };

/* Fair limits (plans/guerrilla-theme.md, "Fair limits"). */
export const LISTING_CAP = 10;         // open listings per person (the owner, December 13, 2026)
export const OFFER_CAP = 10;           // offers a person has waiting at once
/* An item just received waited a day before it could be listed; the owner
   dropped the wait (December 13, 2026), and on December 22, 2026 the wait
   of three days on the coins a trade brings: they arrive with the trade. */
export const COOLDOWN_HOURS = 0;       // an item just received waits this long
export const COOLDOWN_MS = COOLDOWN_HOURS * 3600 * 1000;
/* Gear a trade brought waits a day before it is sold back to the Shop. It
   can be listed or traded at once. */
export const SELLBACK_HOURS = 24;
export const SELLBACK_MS = SELLBACK_HOURS * 3600 * 1000;
/* The most coins a trade may move for a thing: this many times what the
   Shop asks for it (coinCap), said beside every amount. MAX_COINS is that
   for the dearest grade. */
export const PRICE_TIMES = 2;
export const MAX_COINS = PRICE_TIMES * Math.max(...Object.values(PRICES).filter(Boolean));
/* In NEW_DAYS days an account may be sent at most NEW_COINS by accounts
   less than NEW_DAYS days old, all trades together. */
export const NEW_DAYS = 30;
export const NEW_MS = NEW_DAYS * 86400 * 1000;
export const NEW_COINS = 1600;
/* The one import, by the account's age (release 246): a new account is
   given at most IMPORT_START_COINS of the coins its browser counted, and
   IMPORT_DAY_COINS more each day it is old, until all have arrived.
   That is about four times what the calendar lets anyone earn in a day,
   so a long history arrives within weeks. Since release 612b what is
   earned after the import shares the same allowance (earnedPace), and an
   imported item waits until the allowance reaches it (importHolds). */
export const IMPORT_START_COINS = 1000;
export const IMPORT_DAY_COINS = 250;
export const AUDIENCES = Object.freeze(["everyone", "friends"]);
/* Everything starts on (the owner, 23 November 2026): a listing is seen
   by everyone unless its trader chooses friends only. */
export const DEFAULT_AUDIENCE = "everyone";
/* The first day a mission or a supply drop may come from, for the one
   import: the day before the site's first release (May 7, 2026), since a
   person's own day may be behind UTC. No practice is older. */
export const IMPORT_FROM = "2026-05-06";
export const GRADES = Object.freeze(["standard", "rare", "unique", "revolutionary"]);

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

/* May this item change hands? It must be in the catalog (the berets
   included, since the owner's answer C2 of November 24, 2026), or a
   bought thing or frame of your quarters (release 302, WQ5; the owner's
   answer 5 of December 5, 2026: "q:<id>"). Steps, kinds, styles and
   anything earned never are. */
export function tradable(id) {
  if (typeof id !== "string") return false;
  if (isSellableKey(id)) return true;
  const it = itemById(id);
  return !!it && !neverSold(it);
}

/* What the Shop asks for a thing that can change hands, in or out of its
   season, or null. */
export function shopPrice(id) {
  if (!tradable(id)) return null;
  const it = itemById(id);
  return (it ? PRICES[it.grade] : sellPriceOfKey(id)) ?? null;
}
/* The most coins that may change hands for it. */
export const coinCap = (id) => { const p = shopPrice(id); return p ? p * PRICE_TIMES : MAX_COINS; };
/* The two figures, in a line: beside an amount being typed, and as the
   service's answer to one that is over. */
export const capLine = (id) => { const p = shopPrice(id); return p ? `The Shop price is ${n(p)}. A trade can bring up to ${n(coinCap(id))} coins for it.` : ""; };

/* What a listing wants, or what an offer gives: one item, or an amount
   of GuerillaCoin. Anything else is null. */
export function cleanTerms(v) {
  const t = obj(v);
  if (typeof t.item === "string" && t.coins == null) return tradable(t.item) ? { item: t.item } : null;
  if (t.item == null && Number.isInteger(t.coins) && t.coins >= 1 && t.coins <= MAX_COINS) return { coins: t.coins };
  return null;
}
export const sameTerms = (a, b) => !!a && !!b && (a.item ?? null) === (b.item ?? null) && (a.coins ?? null) === (b.coins ?? null);

const n = (v) => Number(v).toLocaleString("en-US");
export const coinsText = (c) => `${n(c)} GuerillaCoin`;
/* A quarters thing's or frame's name, by its key ("q:desk-mug"), or "". */
export const quartersNameOf = (key) => {
  const id = isSellableKey(key) ? key.slice(2) : "";
  const t = id && (THINGS.find((x) => x.id === id) || FRAMES.find((x) => x.id === id));
  return t ? t.name : "";
};
/* "Rope frame", or "120 GuerillaCoin". */
export function termsText(t) {
  if (!t) return "";
  if (t.item) { const it = itemById(t.item); return it ? it.name : quartersNameOf(t.item) || "an item this site no longer has"; }
  return coinsText(t.coins);
}

/* A Unique item's place in its run, "14 of 250". No item has a number
   yet: Unique runs are not sold or dropped (plans/boards.md, "The
   Trading Post", Next), so this is "" until one has. */
export function numberText(serial, of) {
  const s = Number(serial), o = Number(of);
  return Number.isInteger(s) && Number.isInteger(o) && s >= 1 && s <= o ? `${n(s)} of ${n(o)}` : "";
}
export const gradeName = (id) => {
  const it = itemById(id);
  if (it) return GRADE_NAMES[it.grade];
  const t = isSellableKey(id) ? THINGS.find((x) => x.id === id.slice(2)) || FRAMES.find((x) => x.id === id.slice(2)) : null;
  return t ? GRADE_NAMES[t.grade] || "" : "";
};

/* When an item received at `gotAt` may be listed or offered. */
export const readyAt = (gotAt) => new Date(Date.parse(gotAt) + COOLDOWN_MS).toISOString();
export const ready = (gotAt, now = Date.now()) => Number.isFinite(Date.parse(gotAt)) && Date.parse(gotAt) + COOLDOWN_MS <= now;

/* The last day of a mission's period: daily:<day> its day, weekly and
   campaign:<Monday> the Sunday after, monthly:<yyyy-mm> the month's last
   day, annual:<yyyy> the last day of the next year, since a person's own
   year begins on their own day (engine/missions.js, yearPeriod). */
export function periodEnd(id) {
  const [kind, key] = String(id).split(":");
  const utc = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  if (kind === "daily") return key;
  if (kind === "weekly" || kind === "campaign") { const [y, m, d] = key.split("-").map(Number); return utc(y, m - 1, d + 6); }
  if (kind === "monthly") { const [y, m] = key.split("-").map(Number); return utc(y, m, 0); }
  if (kind === "annual") return `${Number(key) + (Number(key) >= YEAR_OWN_FROM ? 1 : 0)}-12-31`;
  /* A Service milestone, service:<week>:<n> (release 311): its week's
     Sunday. */
  if (kind === "service") return serviceIdEnd(id);
  /* A live race's coins, race:<day>:<n> (release 543): its day. */
  if (kind === "race") return String(id).split(":")[1] || "";
  return "";
}
const dayBefore = (day) => { const [y, m, d] = day.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10); };
const dayAfter = (day) => { const [y, m, d] = day.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };
/* The calendar day for a check, a day ahead of UTC, since a person's own
   day may be ahead of it. */
export const latestDay = (nowMs = Date.now()) => dayAfter(new Date(nowMs).toISOString().slice(0, 10));

/* A credit the browser reports: a mission or campaign done, or an
   achievement earned (ach:<id>, in the catalog), by its id, or a supply
   drop, by its day. Returns { ref, coins } or null. Its
   reward is always the table's (engine/depot.js), never a number the
   browser sends; an id or day after tomorrow, or before `from`, earns
   nothing. After the import `from` is the day before the import, so a
   mission counts only if its period was still running then.
   @param {string} kind  "mission" or "drop"
   @param {unknown} value  the mission's id, or the drop's day
   @param {{ from?: string, nowMs?: number, coins?: unknown }} [o] */
export function creditOf(kind, value, o = {}) {
  const { from = IMPORT_FROM, nowMs = Date.now(), coins } = o;
  const latest = latestDay(nowMs);
  if (kind === "mission") {
    const k = idKind(value, latest);
    /* An achievement (ach:<id>, release 206) has no period: it pays once,
       whenever it is reported, since an account that started before
       achievements paid was never credited for them. The service's own
       record of each ref keeps it to once. The first run finished
       (first:run) is the same. */
    if (!k || (k !== "achievement" && k !== "first" && !(periodEnd(value) >= from))) return null;
    return { ref: String(value), coins: REWARDS[k] };
  }
  if (kind === "drop") {
    if (!DAY_RE.test(String(value)) || value > latest || value < from) return null;
    const c = dropCoinsOn(value, coins);
    if (c == null) return null;
    return { ref: `drop:${value}`, coins: c };
  }
  return null;
}
export const sinceImport = (importedAt) => dayBefore(String(importedAt).slice(0, 10));

/* The one import (plans/boards.md, "The Trading Post"): what this
   browser counted, as release 153 counts it, taken once. `bought` is each item held from a purchase (ids with { at });
   `sold` each sale back ({ item, at }); `earned` the
   mission, campaign and achievement ids the ledger counts (counted now
   and banked);
   `drops` profile.depot.drops. The service keeps:
     items    each item in the catalog sold in the Depot, with when it
              was bought (no later than now), kept only while the credits
              pay for it (below)
     credits  each mission and achievement id and drop that passes
              creditOf from IMPORT_FROM, at the table's reward, and
              that `counts` does not refuse: the service's own records
              answer for the few it keeps (social/trading-post.ts)
     quarters each step and thing of your quarters bought (a "q:" id in
              bought, engine/quarters.js), at the price the browser
              counted for it: the quarters tables', as engine/depot.js
              ledgerOf counts it, never a price the body names. They are
              not items: nothing of a person's quarters changes hands.
     spent    the Depot's price of each item kept, what each sale
              back lost, and the quarters'
     coins    the credits less what was spent, never below zero
   Purchases are taken in the order bought, gear and room things alike,
   each only if the credits (and `extra`, coins for testing) still pay
   for it after what the sales back lost; the rest are left out, and
   `left` counts them. A browser's own ledger never lets anyone buy past
   their balance, so what it counted pays for all of it, unless a part
   was a race or a Service milestone the service never saw.
   So a browser can claim nothing the calendar and the catalog rule out,
   and the coins carried over are the coins the device showed.
   @param {unknown} body
   @param {number} [nowMs]
   `has` names what the account holds already, for a late addition: it is
   neither charged nor kept again.
   @param {{ counts?: (ref: string) => boolean, extra?: number, has?: (id: string) => boolean }} [o] */
export function importPlan(body, nowMs = Date.now(), o = {}) {
  const { counts = () => true, extra = 0, has = () => false } = o;
  const b = obj(body);
  const nowIso = new Date(nowMs).toISOString();
  const buys = [];
  for (const [id, r] of Object.entries(obj(b.bought)).slice(0, 500)) {
    if (has(id)) continue;
    const qp = priceOfKey(id);
    const it = qp ? null : itemById(id);
    if (!qp && (!it || !tradable(id) || !SOLD_GRADES.includes(it.grade))) continue;
    const at = typeof obj(r).at === "string" && Number.isFinite(Date.parse(r.at)) && r.at <= nowIso ? new Date(r.at).toISOString() : nowIso;
    buys.push({ id, at, price: qp || PRICES[it.grade], room: !!qp });
  }
  buys.sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : 0));
  const credits = new Map();
  for (const id of (Array.isArray(b.earned) ? b.earned : []).slice(0, 5000)) {
    const c = creditOf("mission", id, { nowMs });
    if (c && counts(c.ref)) credits.set(c.ref, c);
  }
  for (const [day, d] of Object.entries(obj(b.drops)).slice(0, 2000)) {
    const c = creditOf("drop", day, { nowMs, coins: obj(d).n });
    if (c) credits.set(c.ref, c);
  }
  /* Each sale back the browser made before the import (release 196): its
     copy cost the Depot's price and gave back half, rounded down, so each
     one takes what it lost. A browser that claims a sale it did not make
     only loses coins by it, so none is believed to give any. */
  let lost = 0;
  for (const x of (Array.isArray(b.sold) ? b.sold : []).slice(0, 2000)) {
    const it = itemById(obj(x).item);
    const price = it ? PRICES[it.grade] : sellPriceOfKey(obj(x).item);
    if (price == null) continue;
    lost += price - Math.floor(price * SELL_SHARE);
  }
  const earned = [...credits.values()].reduce((a, c) => a + c.coins, 0);
  let budget = earned + Math.max(0, extra) - lost, spent = lost;
  const kept = buys.filter((x) => {
    if (x.price > budget) return false;
    budget -= x.price;
    spent += x.price;
    return true;
  });
  const items = kept.filter((x) => !x.room).map(({ id, at }) => ({ id, at }));
  const quarters = kept.filter((x) => x.room).map(({ id, price }) => ({ id, price }));
  return { items, quarters, credits: [...credits.values()], earned, spent, coins: Math.max(0, earned - spent), kept, left: buys.length - kept.length };
}

/* How many of the imported coins an account `ageMs` old may hold. */
export const importAllowance = (ageMs) => IMPORT_START_COINS + IMPORT_DAY_COINS * Math.max(0, Math.floor(Number(ageMs) / 86400000) || 0);

/* When each imported item that can change hands may first be sold back
   or traded (release 612b): its price is counted after the coins given at
   the start and the items bought before it, and it waits for the day the
   allowance reaches that sum. `from` is what was given, less any coins
   for testing. Returns [{ item, due }] for those that wait; an account
   old enough has none. */
export function importHolds(kept, from, createdMs, nowMs = Date.now()) {
  const out = [];
  let sum = from;
  for (const x of kept || []) {
    if (!tradable(x.id)) continue;
    sum += x.price;
    const due = createdMs + Math.max(0, Math.ceil((sum - IMPORT_START_COINS) / IMPORT_DAY_COINS)) * 86400000;
    if (due > nowMs) out.push({ item: x.id, due: new Date(due).toISOString() });
  }
  return out;
}
/* A late addition (POST /trade/add): the most profiles one account may
   add, as many as it may sync, and the shape of a profile's id. */
export const ADDITION_CAP = 50;
export const PROFILE_RE = /^[A-Za-z0-9_-]{1,64}$/;

/* The refusal while one waits. */
export const importWaitText = (due, nowMs = Date.now()) => {
  const d = Math.max(1, daysUntil(due, nowMs));
  return `That item came with your first count, and your account is still new. It can be sold back or traded in ${d} ${d === 1 ? "day" : "days"}.`;
};

/* How a credit earned after the import reaches the purse (release 612b):
     "checked"  a Service milestone or a live race, which the service's
                own records answer for: at once
     "now"      a day's or a week's mission, a campaign or a drop, of
                which the calendar allows few: at once, and counted in
                the new account's allowance
     "age"      an achievement, or a month's or a year's mission: as the
                allowance has room, and the rest on later days, so none
                is lost */
export function earnedPace(ref) {
  const k = String(ref).split(":")[0];
  if (k === "service" || k === "race") return "checked";
  return k === "daily" || k === "weekly" || k === "campaign" || k === "drop" ? "now" : "age";
}

/* Whole days until `due`, at least 1 while it is still ahead. */
export function daysUntil(due, nowMs = Date.now()) {
  const left = Date.parse(due) - nowMs;
  return left > 0 ? Math.max(1, Math.ceil(left / 86400000)) : 0;
}
/* "Arrives in 3 days", "Arrives in 1 day", or "" once it has. */
export function arrivesText(due, nowMs = Date.now()) {
  const d = daysUntil(due, nowMs);
  return d ? `Arrives in ${d} ${d === 1 ? "day" : "days"}` : "";
}

/* Every coin still on its way to an account, from the service's view:
   what a new account's days bring and what trades did, as { coins, due },
   due the day the last arrives; null when there is none. */
export function comingOf(view) {
  const v = obj(view), all = [...(Array.isArray(v.arriving) ? v.arriving : []), ...(v.carried ? [v.carried] : [])]
    .filter((x) => x && x.coins > 0 && Number.isFinite(Date.parse(x.due)));
  if (!all.length) return null;
  return { coins: all.reduce((a, x) => a + x.coins, 0), due: all.map((x) => x.due).sort().pop() };
}
/* The line under a balance (release 612b): "4,510 more coins are on the
   way. The last arrive by January 9, 2027.", or, where there is room for
   little, "4,510 more by January 9, 2027"; "" when none is, or once the
   day has passed. */
export function comingText(c, { short = false, nowMs = Date.now() } = {}) {
  if (!c || !(c.coins > 0) || !(Date.parse(c.due) > nowMs)) return "";
  /* No-break spaces, so the date stays whole on a narrow line. */
  const day = new Date(c.due).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }).replace(/ /g, "\u00a0");
  if (short) return `${n(c.coins)} more by ${day}`;
  return c.coins === 1 ? `1 more coin is on the way. It arrives by ${day}.` : `${n(c.coins)} more coins are on the way. The last arrive by ${day}.`;
}

/* The words of a listing's sheet and a dispatch. */
export const audienceText = (a) => (a === "friends" ? "Friends only" : "Everyone");
export const wantsText = (t) => (t ? `Wants ${termsText(t)}` : "");
export function cooldownText(gotAt, nowMs = Date.now()) {
  const left = Date.parse(gotAt) + COOLDOWN_MS - nowMs;
  if (!(left > 0)) return "";
  const h = Math.ceil(left / 3600000);
  return `Just received. It can be traded in ${h} ${h === 1 ? "hour" : "hours"}.`;
}
export const capText = (open) => `${open} of ${LISTING_CAP} listings open`;

/* A dispatch in the Field Post (workers/api/src/social/inbox.ts, kind
   "trade"): an offer on your listing, a counter to your offer, or a
   finished trade. `by` is the other trader's codename, `item` the
   listed item's id. While your room is put away (util/quarters-switch.js)
   a room thing is not named. */
export function dispatchText(what, by, item) {
  const name = termsText({ item }) || "your item";
  const who = by || "Someone";
  if (isQuartersId(item) && !quartersShown()) {
    if (what === "offer") return `${who} made an offer on a listing of yours.`;
    if (what === "counter") return `${who} countered an offer of yours.`;
    if (what === "done") return `Your trade with ${who} is done.`;
  }
  if (what === "offer") return `${who} made an offer for your ${name}.`;
  if (what === "counter") return `${who} countered your offer for the ${name}.`;
  if (what === "done") return `Your trade with ${who} for the ${name} is done.`;
  return "Something new in Trades.";
}
