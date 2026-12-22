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

import { itemById, neverSold, idKind, REWARDS, DROP_MIN, DROP_MAX, PRICES, SOLD_GRADES, GRADE_NAMES, SLOTS } from "./depot.js";
import { priceOfKey, sellPriceOfKey, isSellableKey, SELL_SHARE, THINGS, FRAMES } from "./quarters.js";
import { serviceIdEnd } from "./service.js";

export { GRADE_NAMES, SLOTS };

/* Fair limits (plans/guerrilla-theme.md, "Fair limits"). */
export const LISTING_CAP = 10;         // open listings per person (the owner, December 13, 2026)
export const OFFER_CAP = 10;           // offers a person has waiting at once
/* An item just received waited a day before it could be listed; the owner
   dropped the wait (December 13, 2026). Coins still wait (HOLD_DAYS). */
export const COOLDOWN_HOURS = 0;       // an item just received waits this long
export const COOLDOWN_MS = COOLDOWN_HOURS * 3600 * 1000;
/* Gear a trade brought still waits a day before it is sold back to the
   Shop, so a trade cannot turn gear into coins at once and step around
   the coins' own wait (HOLD_DAYS). */
export const SELLBACK_HOURS = 24;
export const SELLBACK_MS = SELLBACK_HOURS * 3600 * 1000;
export const MAX_COINS = 10000;        // the most a listing may ask, or an offer give
/* Coins a trade brings arrive this many days later, and only then can
   be spent or traded again (release 246), so coins cannot be passed on
   from account to account as fast as accounts are made. */
export const HOLD_DAYS = 3;
export const HOLD_MS = HOLD_DAYS * 86400 * 1000;
/* The one import, by the account's age (release 246): a new account is
   given at most IMPORT_START_COINS of the coins its browser counted, and
   IMPORT_DAY_COINS more each day it is old, until all have arrived.
   That is about four times what the calendar lets anyone earn in a day,
   so a long history arrives within weeks, while an account made today
   to hand its coins to another brings 1,000 at most. */
export const IMPORT_START_COINS = 1000;
export const IMPORT_DAY_COINS = 250;
export const AUDIENCES = Object.freeze(["everyone", "friends"]);
/* Everything starts on (the owner, 23 November 2026): a listing is seen
   by everyone unless its trader chooses friends only. */
export const DEFAULT_AUDIENCE = "everyone";
/* The first day a mission or a supply drop may come from, for the one
   import: no account's practice is older. */
export const IMPORT_FROM = "2025-01-01";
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
   day, annual:<yyyy> December 31. */
export function periodEnd(id) {
  const [kind, key] = String(id).split(":");
  const utc = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  if (kind === "daily") return key;
  if (kind === "weekly" || kind === "campaign") { const [y, m, d] = key.split("-").map(Number); return utc(y, m - 1, d + 6); }
  if (kind === "monthly") { const [y, m] = key.split("-").map(Number); return utc(y, m, 0); }
  if (kind === "annual") return `${key}-12-31`;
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
       record of each ref keeps it to once. */
    if (!k || (k !== "achievement" && !(periodEnd(value) >= from))) return null;
    return { ref: String(value), coins: REWARDS[k] };
  }
  if (kind === "drop") {
    const c = Math.round(Number(coins));
    if (!DAY_RE.test(String(value)) || value > latest || value < from || !(c >= DROP_MIN && c <= DROP_MAX)) return null;
    return { ref: `drop:${value}`, coins: c };
  }
  return null;
}
export const sinceImport = (importedAt) => dayBefore(String(importedAt).slice(0, 10));

/* The one import (plans/boards.md, "The Trading Post"): what this
   browser counted, as release 153 counts it, taken once and trusted
   once. `bought` is each item held from a purchase (ids with { at });
   `sold` each sale back ({ item, at }); `earned` the
   mission, campaign and achievement ids the ledger counts (counted now
   and banked);
   `drops` profile.depot.drops. The service keeps:
     items    each item in the catalog sold in the Depot (Standard
              grade), with when it was bought (no later
              than now)
     credits  each mission and achievement id and drop that passes
              creditOf from IMPORT_FROM, at the table's reward
     quarters each step and thing of your quarters bought (a "q:" id in
              bought, engine/quarters.js), at the price the browser
              counted for it: the quarters tables', as engine/depot.js
              ledgerOf counts it, never a price the body names. They are
              not items: nothing of a person's quarters changes hands.
     spent    the Depot's price of each item kept, what each sale
              back lost, and the quarters'
     coins    the credits less what was spent, never below zero
   so a browser can claim nothing the calendar and the catalog rule out,
   and the coins carried over are the coins the device showed. */
export function importPlan(body, nowMs = Date.now()) {
  const b = obj(body);
  const nowIso = new Date(nowMs).toISOString();
  const items = [], quarters = [];
  for (const [id, r] of Object.entries(obj(b.bought)).slice(0, 500)) {
    const qp = priceOfKey(id);
    if (qp) { quarters.push({ id, price: qp }); continue; }
    const it = itemById(id);
    if (!it || !tradable(id) || !SOLD_GRADES.includes(it.grade)) continue;
    const at = typeof obj(r).at === "string" && Number.isFinite(Date.parse(r.at)) && r.at <= nowIso ? new Date(r.at).toISOString() : nowIso;
    items.push({ id, at });
  }
  const credits = new Map();
  for (const id of (Array.isArray(b.earned) ? b.earned : []).slice(0, 5000)) {
    const c = creditOf("mission", id, { nowMs });
    if (c) credits.set(c.ref, c);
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
  const spent = items.reduce((a, x) => a + PRICES[itemById(x.id).grade], 0) + lost + quarters.reduce((a, q) => a + q.price, 0);
  const earned = [...credits.values()].reduce((a, c) => a + c.coins, 0);
  return { items, quarters, credits: [...credits.values()], earned, spent, coins: Math.max(0, earned - spent) };
}

/* How many of the imported coins an account `ageMs` old may hold. */
export const importAllowance = (ageMs) => IMPORT_START_COINS + IMPORT_DAY_COINS * Math.max(0, Math.floor(Number(ageMs) / 86400000) || 0);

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
   listed item's id. */
export function dispatchText(what, by, item) {
  const name = termsText({ item }) || "your item";
  const who = by || "Someone";
  if (what === "offer") return `${who} made an offer for your ${name}.`;
  if (what === "counter") return `${who} countered your offer for the ${name}.`;
  if (what === "done") return `Your trade with ${who} for the ${name} is done.`;
  return "Something new in Trades.";
}
