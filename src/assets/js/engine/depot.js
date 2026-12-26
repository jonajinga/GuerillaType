/* GuerillaCoin, the Supply Depot and the Cache (plans/guerrilla-theme.md,
   items 5 and 6; plans/boards.md, "GuerillaCoin and the Supply Depot").

   GuerillaCoin is earned, never bought. No coin is ever sold for money,
   and nothing on the site costs money (docs/rules.md). Coins buy only
   flair: things your picture wears, and things for your quarters
   (engine/quarters.js).

   The balance is worked out from data, never kept as a number:

     earned  = the reward of every mission and campaign done, each once
               (engine/missions.js and its ids: daily:<day> 10,
               weekly:<Monday> 50, monthly:<yyyy-mm> 200, annual:<yyyy>
               1,000, campaign:<Monday> 100), of every achievement
               earned, once (ach:<achievement id> 10, release 206; the
               owner's decision of November 29, 2026, plans/coins.md),
               of every Service milestone, once (service:<week>:<n> 20,
               up to 100 a week, release 311; engine/service.js),
               plus each supply drop
     spent   = the price of every item bought, and of every step and
               thing of your quarters (engine/quarters.js)
     balance = earned - spent, and never below zero

   Missions are counted again from the profile's runs and days each time.
   A profile keeps its last 1,000 runs (engine/limits.js), so a daily
   mission counted from runs long gone could no longer be seen; every id
   seen done is therefore kept in profile.depot.banked, a set of ids (not
   a number), and earned is the union of the ids counted now and the ids
   kept. Each id is checked against its shape and the calendar, and its
   reward is always the table's, never a number from the profile.

   Achievements are counted the same way, from what the profile holds
   (profile.achievements, the ids engine/achievements.js has added and
   never takes away, an old second name standing for the id it points
   to), and kept in banked once seen, so an achievement that drops out
   of view still pays, once. An ach: id pays only when it is in the
   catalog (engine/achievement-ids.js, every id ever shipped, written
   from the catalog by scripts/achievement-ids.mjs), so a made-up one
   pays nothing. The first count is the back pay: whatever a profile had
   earned before release 206 pays the first time the ledger is read.

   profile.depot = {
     bought: { <item id>: { at, price } }   what you own, bought once
     banked: { <mission or ach: id>: <time> }
                                            missions seen done and
                                            achievements seen earned
     drops:  { <day>: { n, at } }           a supply drop: its coins and
                                            the run that brought it
     swaps:  { <mission id>: <time> }       a period whose mission was
                                            swapped for its second one
                                            (engine/missions.js, altOf;
                                            release 223), once
     trades: { <trade id>: { at, in, out, coins, handle } }
                                            a trade the account service
                                            finished (the Trading Post):
                                            the items that came in and
                                            went out, the coins received
                                            (or paid, below zero), and,
                                            from release 349, the other
                                            trader's codename
   }
   It follows the profile through sync as a union (mergeDepot), so a buy
   or a drop on one device reaches the others and nothing is lost.

   None of this is checked by a server: it is your own browser's count
   of your own practice, and with accounts off it is the whole of it.
   The Trading Post (accounts only) keeps a ledger the account service
   checks (engine/trading-post.js, workers/api/src/social/trading-post.ts),
   seeded once from this one; a trade it finishes comes back here as a
   `trades` entry, so this browser's count follows what the service
   moved. Here nothing has to be tamper-proof, only fair and steady: a
   purchase is made once however often it is asked for, a reload cannot
   change a drop, and the balance is never below zero.

   Pure: no DOM, no storage. scripts/check-depot.mjs tests it in node. */

import { ITEMS as GEAR, SEASON_NAMES } from "./depot-catalog.js";
import { KEYBOARDS } from "./keyboard-catalog.js";
import { partnerItem, partnerOnSale } from "./partner-keyboards.js";
import { indexProfile, missionOf, progressOf, campaignOf, dailyDone, doneOf, weekStart, usualSpeed, KINDS, periodsOf, firstDayOf, yearPeriod, yearKeyOf, SWAP_ID } from "./missions.js";
import { localDayIso } from "../util/format.js";
import { readSessionCache } from "../util/session-cache.js";
import { spentOf as quartersSpent, refundedOf as quartersRefunded, SELL_SHARE, COOLDOWN_MS, sellPriceOfKey, isSellableKey, purchasesQ, tradesQ, heldKeys, paidOf, PREFIX as Q_PREFIX } from "./quarters.js";
import { rankById } from "./rank.js";
import { ACHIEVEMENT_IDS, ACHIEVEMENT_ALIASES } from "./achievement-ids.js";
import { isServiceId, serviceIdsEarned, MILESTONE_COINS } from "./service.js";
import { isRaceId, raceIdsEarned, RACE_COINS } from "./race-coins.js";
import { paidView } from "./paid.js";

/* The keyboards (release 303, WQ6; plans/keyboards.md) are Depot items of
   the Keyboard slot: bought, sold back at half and traded as gear is, by
   id and by grade. Each carries the definition that draws it. None is
   worn: the body always holds the G board (the owner, November 28, 2026),
   and a keyboard a person owns sits on the desk in their quarters. */
export const ITEMS = Object.freeze([...GEAR, ...KEYBOARDS.map((k) => Object.freeze({ id: k.id, name: k.name, slot: "keyboard", group: k.group, grade: k.grade, season: null, ...(k.note ? { note: k.note } : {}) }))]);
export { SEASON_NAMES };

/* ---------------------------------------------------------------- *
 * Prices and rewards                                                 *
 * ---------------------------------------------------------------- */

/* Prices follow the grade (plans/guerrilla-theme.md, "The Trading
   Post"). The catalog's first draft priced by rarity, common 50,
   uncommon 150, rare 400 and legendary 1,000; the four grades take
   those places: Standard 50, Rare 150, Unique 400. Revolutionary gear is
   earned by feats and never sold, so it has no price. Standard, Rare and
   Unique are all on sale at once, with no rotation (the owner's answer
   C5 and D1, notes/decisions-2026-11-24.md); holiday gear only in its
   season.

   BEFORE RAISING A PRICE, change the import first. The first count of an
   account's purse (engine/trading-post.js, importPlan) charges every past
   purchase at the prices here, not at what was paid, so a price raised
   today would leave out gear a person paid for in full. Lowering one is
   safe. The same holds for engine/quarters.js PRICES. */
export const PRICES = Object.freeze({ standard: 50, rare: 150, unique: 400, revolutionary: null });
export const GRADE_NAMES = Object.freeze({ standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary" });
export const SOLD_GRADES = Object.freeze(["standard", "rare", "unique"]);
export const REWARDS = Object.freeze({ daily: 10, weekly: 50, monthly: 200, annual: 1000, campaign: 100, achievement: 10, first: 50, service: MILESTONE_COINS, race: RACE_COINS });
/* A supply drop holds the same coins for everyone. Before December 28,
   2026 the run decided, 5 to 25, and a drop found then keeps its own. */
export const DROP_COINS = 15, DROP_EVEN_FROM = "2026-12-28";
export const DROP_MIN = 5, DROP_MAX = 25;
/* The coins of a day's drop, from what was kept for it, or null. */
export const dropCoinsOn = (day, kept) => { const c = Math.round(Number(kept)); return !(c >= DROP_MIN && c <= DROP_MAX) ? null : String(day) >= DROP_EVEN_FROM ? DROP_COINS : c; };
/* The first run a person finishes, at any speed: 50 coins, once, so the
   Shop has something for them on their first day. It has no period, and
   everyone who had run before it paid is paid once too. */
export const FIRST_RUN = "first:run";

export const SLOTS = Object.freeze([
  { id: "head", name: "Head" },
  { id: "face", name: "Face" },
  { id: "neck", name: "Neck" },
  { id: "back", name: "Back" },
  { id: "flag", name: "Flag" },
  { id: "frame", name: "Frame" },
  { id: "bandana", name: "Bandana" },
  { id: "look", name: "Face and body" },
  { id: "background", name: "Background" },
  { id: "cursor", name: "Cursor" },
  { id: "nameplate", name: "Nameplate" },
  { id: "effect", name: "Personal best effect" },
  { id: "keyboard", name: "Keyboard" },
  { id: "color", name: "Color" },
]);
/* Owned but never worn in the picture: a keyboard sits on the desk of
   your quarters (engine/quarters.js, the Keyboard place). */
/* A color is held and never worn either: each part that takes color
   names one (og/dye.js; the coordinating session in the owner's place,
   December 25, 2026). */
export const NOT_WORN = Object.freeze(["keyboard", "color"]);
const wearable = (it) => !!it && !NOT_WORN.includes(it.slot);
/* One of each is worn, and none counts as gear: the frame, the bandana,
   and the four that are not drawn in the picture (release 195). */
export const ONE_SLOTS = Object.freeze(["frame", "bandana", "background", "cursor", "nameplate", "effect"]);
/* Gear: at most MAX_GEAR worn at once. The frame, the bandana and the
   face-and-body details do not count (plans/guerrilla-theme.md). */
export const GEAR_SLOTS = Object.freeze(["head", "face", "neck", "back", "flag"]);
export const MAX_GEAR = 4;

/* The catalog, then the keyboards made with partners (engine/partner-keyboards.js; none unless the account service has told this page of them). */
const BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
export const itemById = (id) => BY_ID.get(id) || partnerItem(id);
export const priceOf = (it) => (it && PRICES[it.grade] != null ? PRICES[it.grade] : null);
/* Nothing in the catalog is held back by name: the owner's red and gold
   beret joined the Depot as a Unique item, and the olive, navy and sand
   berets are sold and traded like any other (the owner's answer C2,
   November 24, 2026). Only a missing item is never sold. */
export const neverSold = (it) => !it;

/* ---------------------------------------------------------------- *
 * Seasons (plans/guerrilla-theme.md, "Decisions made in the owner's  *
 * absence"), by the device's own calendar                            *
 * ---------------------------------------------------------------- */

const dayOf = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, m - 1, d); };
const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
/* The first day of Lunar New Year, by year. */
export const LUNAR_NEW_YEAR = Object.freeze({
  2026: "02-17", 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03",
  2031: "01-23", 2032: "02-11", 2033: "01-31", 2034: "02-19", 2035: "02-08",
});
/* The site's birthday: the first release on The Wire, November 12, 2026,
   and the six days after it. */
export const BIRTHDAY = "11-12";

/* The Monday to Sunday week that holds the fourth Thursday of November. */
function thanksgivingWeek(year) {
  const first = new Date(year, 10, 1);
  const thu = 1 + ((4 - first.getDay() + 7) % 7) + 21;
  const mon = new Date(year, 10, thu - 3);
  return [mon, new Date(year, 10, thu + 3)];
}

/* Is `season` on, on the day `date` (a Date or YYYY-MM-DD)? */
export function inSeason(season, date = new Date()) {
  const d = typeof date === "string" ? dayOf(date) : new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const v = md(d), y = d.getFullYear();
  const within = (a, b) => (a <= b ? v >= a && v <= b : v >= a || v <= b);
  switch (season) {
    case "july4": return within(701, 707);
    case "halloween": return within(1015, 1031);
    case "dead": return within(1028, 1102);
    case "thanks": { const [a, b] = thanksgivingWeek(y); return d >= a && d <= b; }
    case "christmas": return within(1201, 1226);
    case "newyear": return within(1227, 107);
    case "valentine": return within(207, 214);
    case "lunar": {
      const s = LUNAR_NEW_YEAR[y];
      if (!s) return false;
      const start = dayOf(`${y}-${s}`), end = new Date(y, start.getMonth(), start.getDate() + 14);
      return d >= start && d <= end;
    }
    case "birthday": { const [m, dd] = BIRTHDAY.split("-").map(Number); const a = new Date(y, m - 1, dd); return d >= a && d <= new Date(y, m - 1, dd + 6); }
    default: return false;
  }
}

/* The words for when a season comes, for a card that is out of season. */
export const SEASON_WHEN = Object.freeze({
  july4: "July 1 to 7", halloween: "October 15 to 31", dead: "October 28 to November 2",
  thanks: "the week of Thanksgiving", christmas: "December 1 to 26", newyear: "December 27 to January 7",
  valentine: "February 7 to 14", lunar: "the first fifteen days of Lunar New Year", birthday: "November 12 to 18",
});

/* Is the item sold on `date`? A grade that is sold (not Revolutionary),
   and in season if it has one. */
export function forSale(it, date = new Date()) {
  if (it && it.partner && !partnerOnSale(it, date)) return false;
  if (!it || neverSold(it) || !SOLD_GRADES.includes(it.grade) || priceOf(it) == null) return false;
  return !it.season || inSeason(it.season, date);
}
export const catalogNow = (date = new Date()) => ITEMS.filter((it) => forSale(it, date));

/* ---------------------------------------------------------------- *
 * The profile's record                                               *
 * ---------------------------------------------------------------- */

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/* When an id was first banked (release 349; the Pay book): from that
   release a banked id keeps the time it was first seen, as an ISO
   string, in place of the 1 it held before. The Pay book dates an entry
   by it; an older id (1) has no time, and the book places it by its
   period. Anything truthy still means banked. */
export const bankStamp = (now = new Date()) => new Date(now).toISOString();
export const bankedAt = (v) => (typeof v === "string" && Number.isFinite(Date.parse(v)) ? v : "");
/* Two devices' marks for one id: the earlier time, and a 1 (banked
   before times were kept, so earlier than any) over any time. */
const earlierBank = (a, b) => (!a ? b : !b ? a : !bankedAt(a) || !bankedAt(b) ? 1 : a < b ? a : b);

export function depotOf(profile) {
  const d = obj(profile && profile.depot);
  return { bought: { ...obj(d.bought) }, buys: { ...obj(d.buys) }, sold: { ...obj(d.sold) }, banked: { ...obj(d.banked) }, drops: { ...obj(d.drops) }, trades: { ...obj(d.trades) }, swaps: { ...obj(d.swaps) } };
}

/* Purchases and sales back (release 196; the owner's answers B17 to B23,
   notes/decisions-2026-11-24.md). Each purchase is its own record: an
   item's first purchase stays where it always was, depot.bought[<id>]
   (its key is the item's id), and any purchase of it after a sale back
   is depot.buys[<id>@<time>] = { item, at, price }. A sale back is
   depot.sold[<key>] = { item, at }: it names the purchase it ends (or
   t:<trade id>:<item> for an item a trade brought in), so each copy is
   sold back once, for half of what that copy cost (or, from a trade, of
   the Depot's price of its grade), rounded down. Every refund is less
   than what that copy cost, so buying and selling back again and again
   only ever loses coins; and the latest event of an item (bought, traded
   in or out, sold back) decides whether it is held, so an older record
   from another device cannot bring a sold item back. */
export { SELL_SHARE };
export const refundOf = (it) => (priceOf(it) == null ? 0 : Math.floor(priceOf(it) * SELL_SHARE));
const atOf = (r) => (typeof obj(r).at === "string" ? r.at : "");
/* What a purchase cost when it was made, as its record keeps it (the Pay
   book lists it at that), or the catalog's price where none was kept.
   Since release 612b the balance counts it too, and a sale back gives
   half of it, so a price that changes later changes nobody's coins. The
   rule is engine/quarters.js's, for the room's things as well. */
export { paidOf };
const boughtAt = (key, id, r) => { const paid = paidOf(r, priceOf(itemById(id))); return { key, id, at: atOf(r), price: paid, paid }; };
export function purchasesOf(dep) {
  const out = [];
  for (const [id, r] of Object.entries(dep.bought)) if (itemById(id) && priceOf(itemById(id)) != null) out.push(boughtAt(id, id, r));
  for (const [key, r] of Object.entries(dep.buys)) {
    const id = obj(r).item;
    if (typeof id !== "string" || key !== `${id}@${atOf(r)}` || !itemById(id) || priceOf(itemById(id)) == null) continue;
    out.push(boughtAt(key, id, r));
  }
  return out;
}
/* What a sale back brought, kept with it; one from before it was kept, at
   half of what that copy cost. */
const saleCoins = (r, half) => { const c = Number(obj(r).coins); return Number.isInteger(c) && c >= 0 && c <= 1e6 ? c : half; };
/* The sales back that stand: each names a purchase (or a trade's copy)
   of its own item, and is no earlier than it. */
export function salesOf(dep) {
  const buys = new Map(purchasesOf(dep).map((b) => [b.key, b]));
  const out = [];
  for (const [key, r] of Object.entries(dep.sold)) {
    const at = atOf(r), item = obj(r).item;
    if (!at || typeof item !== "string" || !itemById(item)) continue;
    const b = buys.get(key);
    if (b) { if (b.id === item && at >= b.at) out.push({ key, id: item, at, coins: saleCoins(r, Math.floor(b.price * SELL_SHARE)) }); continue; }
    const m = /^t:([A-Za-z0-9_-]{4,64}):([a-z0-9-]+)$/.exec(key);
    const t = m && cleanTrade(m[1], dep.trades[m[1]]);
    if (t && m[2] === item && t.in.includes(item) && at >= t.at) out.push({ key, id: item, at, coins: saleCoins(r, refundOf(itemById(item))) });
  }
  return out;
}

/* A trade as the profile keeps it, made whole: its time, the item ids
   that came in and went out, and the coins (received above zero, paid
   below), or null. */
const TRADE_ID_RE = /^[A-Za-z0-9_-]{4,64}$/;
const HANDLE_RE = /^[A-Za-z][A-Za-z0-9]{2,39}$/;
export function cleanTrade(id, t) {
  const r = obj(t);
  if (!TRADE_ID_RE.test(String(id || "")) || typeof r.at !== "string" || !r.at) return null;
  const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && (itemById(x) || isSellableKey(x))) : []);
  const coins = Math.round(Number(r.coins) || 0);
  /* The other trader's codename (release 349), as the Trading Post sends
     it; a trade kept before then has none. */
  const handle = typeof r.handle === "string" && HANDLE_RE.test(r.handle) ? r.handle : "";
  return { at: r.at, in: ids(r.in), out: ids(r.out), coins: Math.abs(coins) <= 1e6 ? coins : 0, ...(handle ? { handle } : {}), ...(r.gift === "given" || r.gift === "got" ? { gift: r.gift } : {}) };
}

/* Revolutionary gear is earned by a feat, never sold (release 195): the
   Signal flare frame for 100 days of practice, the Aurora for reaching Legend
   rank. Each is read from what the profile already keeps: the days with a
   run, which need not be in a row (a streak of a hundred counts too, by
   the daily record, the lifetime count or the badge, whichever says so),
   and the kept rank
   (skill.kept, engine/rank.js: Legend is earned with ten runs and never
   lost, so a feat once done stays done). A profile whose highest level
   had reached Legend's before ranks were kept is given the rank when it loads
   (engine/kept-rank.js), so nobody loses the Aurora. */
const LEGEND = rankById("legend");
function longestStreak(p) {
  const d = obj(p.daily);
  const days = Object.keys(d).filter((k) => DAY_RE.test(k) && d[k] && Number(d[k].sessions) > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const day of days) {
    if (prev) { const x = dayOf(prev); x.setDate(x.getDate() + 1); run = localDayIso(x) === day ? run + 1 : 1; } else run = 1;
    best = Math.max(best, run); prev = day;
  }
  return Math.max(best, Number(obj(p.lifetime).streakDays) || 0);
}
/* A hundred days of practice, in a row or not. */
const practiceDays = (p) => Object.entries(obj(p.daily)).filter(([k, d]) => DAY_RE.test(k) && d && Number(d.sessions) > 0).length;
const hundredDays = (p) => hasBadge(p, "streak-100") || practiceDays(p) >= 100 || longestStreak(p) >= 100;
const hasBadge = (p, id) => Array.isArray(p.achievements) && p.achievements.includes(id);
export const FEATS = Object.freeze({
  "frame-flare": { how: "Earned with 100 days of practice", test: hundredDays },
  "effect-aurora": { how: "Earned by reaching Legend rank", test: (p) => (Number(obj(obj(p.skill).kept).n) || 0) >= (LEGEND ? LEGEND.n : 12) },
  /* Keyboard things earned (release K8; the Keyboards part, engine/keyboard-catalog.js): gold keycaps
     for every lesson of the course, a keyboard for 100 days of practice, and the afterglow light for a
     spotless run at 80 wpm. Each is the achievement's badge, as the pets' are. */
  "keyboard-caps-gold": { how: "Earned by clearing every lesson of the course", test: (p) => hasBadge(p, "lesson-500") },
  "keyboard-streak-100": { how: "Earned with 100 days of practice", test: hundredDays },
  "keyboard-lights-afterglow": { how: "Earned with a spotless run at 80 wpm", test: (p) => hasBadge(p, "clean-80-100") },
});
/* A set: every thing of one kind this build has, and how many of them are
   held, { name, have, of, done }. What a season sells counts too, since
   the season comes round every year; the country flags are a set of their
   own, and a partner's things are in none. */
export function setsOf(profile) {
  const own = new Set(ownedIds(profile)), sets = new Map();
  for (const it of ITEMS) {
    const id = it.country ? "country" : it.slot === "keyboard" ? it.group : it.slot;
    if (!sets.has(id)) sets.set(id, { id, have: 0, of: 0 });
    const s = sets.get(id);
    s.of++;
    if (own.has(it.id)) s.have++;
  }
  return [...sets.values()].map((s) => ({ ...s, done: s.have === s.of }));
}
/* "Head, 17 of 17. Complete." */
export const setText = (name, s) => `${name}, ${s.have.toLocaleString("en-US")} of ${s.of.toLocaleString("en-US")}${s.done ? ". Complete." : ""}`;
/* The Revolutionary items this profile has earned. */
export const featsEarned = (profile) => Object.keys(FEATS).filter((id) => itemById(id) && FEATS[id].test(obj(profile)));

/* What the record holds now, item by item: earned by a feat, bought in the
   Depot or received in a trade, and not traded away since. The latest
   event of each item decides; a feat counts from the start. */
function heldOf(dep, earned = []) {
  const last = new Map();
  for (const id of earned) last.set(id, { at: "", inn: true });
  const see = (id, at, inn) => {
    const cur = last.get(id);
    if (!cur || at > cur.at || (at === cur.at && !inn)) last.set(id, { at, inn });
  };
  for (const b of purchasesOf(dep)) see(b.id, b.at, true);
  for (const [tid, t] of Object.entries(dep.trades)) {
    const c = cleanTrade(tid, t);
    if (!c) continue;
    for (const id of c.in) see(id, c.at, true);
    for (const id of c.out) see(id, c.at, false);
  }
  for (const x of salesOf(dep)) see(x.id, x.at, false);
  return new Set([...last].filter(([id, e]) => e.inn && itemById(id)).map(([id]) => id));
}

/* A mission or campaign id, checked: its kind, its key's shape, and not
   after today; or an achievement's, ach:<id>, checked against the
   catalog (an achievement has no period, so no day rules it out).
   Returns the kind, or "". */
const ACH_IDS = new Set(ACHIEVEMENT_IDS);
export const isAchievementId = (id) => typeof id === "string" && id.startsWith("ach:") && ACH_IDS.has(id.slice(4));
export function idKind(id, today) {
  if (isAchievementId(id)) return "achievement";
  if (id === FIRST_RUN) return "first";
  /* A Service milestone (release 311): a week begun by today, and one
     of its five (engine/service.js). */
  if (isServiceId(id, today)) return "service";
  /* A live race finished (release 543): race:<day>:<n>, ten a day at most
     (engine/race-coins.js). */
  if (isRaceId(id, today)) return "race";
  const m = /^(daily|weekly|monthly|annual|campaign):(\d{4}(?:-\d{2}(?:-\d{2})?)?)$/.exec(String(id || ""));
  if (!m) return "";
  const [, kind, key] = m;
  const shape = { daily: DAY_RE, weekly: DAY_RE, campaign: DAY_RE, monthly: /^\d{4}-\d{2}$/, annual: /^\d{4}$/ }[kind];
  if (!shape.test(key)) return "";
  if (key > String(today).slice(0, key.length)) return "";
  if ((kind === "weekly" || kind === "campaign") && localDayIso(weekStart(dayOf(key))) !== key) return "";
  return kind;
}

/* Every mission and campaign done, counted from the profile as of `now`:
   a Set of ids. Each day the profile keeps, each week, month, and year
   that holds one of them. */
/* `skip` (optional): ids not to work out, such as those already banked.
   ledgerOf passes the banked ids, since a banked id is counted whether
   or not it is found again and is never fresh, so the ledger comes out
   the same; working out a year of missions on every page that shows the
   purse was most of the time the Pay book and Stats took to open
   (release 395). An id skipped is left out of the Set returned. */
export function missionIdsDone(profile, now = new Date(), skip = null) {
  const has = skip ? (id) => skip.has(id) : () => false;
  const idx = indexProfile(profile);
  const today = localDayIso(now);
  const days = [...idx.days.keys()].filter((d) => d <= today && idx.days.get(d).runs > 0).sort();
  const ids = new Set();
  if (!days.length) return ids;
  const at = (to) => (to >= today ? now : null);
  const weeks = new Set(), months = new Set(), years = new Set(), first = firstDayOf(idx);
  for (const d of days) {
    weeks.add(localDayIso(weekStart(dayOf(d))));
    months.add(d.slice(0, 7));
    years.add(yearKeyOf(d, first));
  }
  for (const d of days) {
    if (has(`daily:${d}`)) continue;
    /* A past day through dailyDone, the same question asked the same
       way, so its answer is kept in the index for the week's campaign,
       which asks about the same seven days. */
    const done = d < today ? dailyDone(idx, d) : doneOf(missionOf({ kind: "daily", key: d, id: `daily:${d}`, from: d, to: d }, false, idx), idx, at(d));
    if (done) ids.add(`daily:${d}`);
  }
  for (const w of weeks) {
    const end = localDayIso(new Date(dayOf(w).getFullYear(), dayOf(w).getMonth(), dayOf(w).getDate() + 6));
    if (!has(`weekly:${w}`) && doneOf(missionOf({ kind: "weekly", key: w, id: `weekly:${w}`, from: w, to: end }, false, idx), idx, at(end))) ids.add(`weekly:${w}`);
    if (!has(`campaign:${w}`) && campaignOf(idx, w, end < today ? dayOf(end) : now).done) ids.add(`campaign:${w}`);
  }
  for (const mo of months) {
    const [y, m] = mo.split("-").map(Number);
    const end = localDayIso(new Date(y, m, 0));
    if (!has(`monthly:${mo}`) && doneOf(missionOf({ kind: "monthly", key: mo, id: `monthly:${mo}`, from: `${mo}-01`, to: end }, false, idx), idx, at(end))) ids.add(`monthly:${mo}`);
  }
  for (const y of years) {
    const per = yearPeriod(y, first);
    if (!has(per.id) && doneOf(missionOf(per, false, idx), idx, at(per.to))) ids.add(per.id);
  }
  return ids;
}

/* Every achievement the profile holds, as ach: ids: a Set, worked out
   once per call from profile.achievements alone (no achievement's test
   is run here; engine/achievements.js decides what is earned and keeps
   it there). An old second name stands for the id it points to, as
   evaluate() adds it; an id the catalog never had pays nothing. */
export function achievementIdsEarned(profile) {
  const list = profile && Array.isArray(profile.achievements) ? profile.achievements : [];
  const out = new Set();
  for (const raw of list) {
    if (typeof raw !== "string") continue;
    const id = Object.prototype.hasOwnProperty.call(ACHIEVEMENT_ALIASES, raw) ? ACHIEVEMENT_ALIASES[raw] : raw;
    if (ACH_IDS.has(id)) out.add(`ach:${id}`);
  }
  return out;
}

/* Has this profile finished a run that counts (engine/run-counts.js)? */
/* A run judged not typed by this person is not the first (paid.js). */
const firstRunDone = (whole, p = paidView(whole)) => Object.values(obj(obj(p).daily)).some((d) => d && Number(d.sessions) - (Number(d.short) || 0) > 0);

/* Coins for testing (plans/test-coins.md): the owner's desk can grant an
   account some GuerillaCoin to try the Depot, the quarters and the
   Trading Post with. The account service keeps the grant and sends it on
   the account's own sign-in answer (testCoins), and the browser keeps
   that with its session, never in the profile: the profile syncs up, and
   a number a device could type into it would be coins out of nothing.
   Here it is only what the page shows before the Trading Post is opened;
   after that the purse is the service's own count, which the grant has
   already reached, and a purchase is checked against it there. Signed
   out, or on an account with no grant, this is 0 and the ledger is what
   it always was. */
function grantedHere() {
  const s = readSessionCache();
  const g = s && s.user ? s.user.testCoins : 0;
  return Number.isInteger(g) && g > 0 && g <= 1_000_000_000 ? g : 0;
}

/* The ledger, as of `now`:
     earned   [{ id, kind, coins }]  each mission, campaign and
                                     achievement, once
     drops    [{ day, coins, at }]
     bought   [{ id, price, at }]
     earnedTotal, spentTotal, balance (never below zero)
   and, only on an account the owner granted coins for testing, `granted`
   (added to the balance, never to earnedTotal or to anything earned),
   and `fresh`, the mission and achievement ids counted now that are not
   banked yet. */
export function ledgerOf(profile, now = new Date()) {
  const dep = depotOf(profile);
  const today = localDayIso(now);
  const counted = missionIdsDone(profile, now, new Set(Object.keys(dep.banked).filter((id) => dep.banked[id])));
  for (const id of achievementIdsEarned(profile)) counted.add(id);
  /* Service milestones (release 311), from the profile's weeks. */
  for (const id of serviceIdsEarned(profile)) counted.add(id);
  /* Live races finished (release 543), from the profile's runs. */
  for (const id of raceIdsEarned(profile)) counted.add(id);
  if (firstRunDone(profile)) counted.add(FIRST_RUN);
  const all = new Set([...counted, ...Object.keys(dep.banked)]);
  const earned = [];
  for (const id of all) {
    const kind = idKind(id, today);
    if (kind) earned.push({ id, kind, coins: REWARDS[kind] });
  }
  earned.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const drops = [];
  for (const [day, d] of Object.entries(dep.drops)) {
    const r = obj(d);
    const n = dropCoinsOn(day, r.n);
    if (!DAY_RE.test(day) || day > today || n == null) continue;
    drops.push({ day, coins: n, at: typeof r.at === "string" ? r.at : "" });
  }
  drops.sort((a, b) => (a.day < b.day ? -1 : 1));
  const bought = purchasesOf(dep).map((b) => ({ id: b.id, price: b.price, paid: b.paid, at: b.at, key: b.key }));
  const sold = salesOf(dep);
  const traded = Object.entries(dep.trades).map(([tid, t]) => cleanTrade(tid, t)).filter(Boolean).reduce((a, t) => a + t.coins, 0);
  const earnedTotal = earned.reduce((a, e) => a + e.coins, 0) + drops.reduce((a, d) => a + d.coins, 0);
  /* Quarters (engine/quarters.js) keeps its steps and things in the same
     record, as "q:" ids, each priced from its own tables. */
  const quarters = quartersSpent(profile);
  const spentTotal = bought.reduce((a, b) => a + b.price, 0) + quarters;
  const soldTotal = sold.reduce((a, x) => a + x.coins, 0) + quartersRefunded(profile);
  const fresh = [...counted].filter((id) => !dep.banked[id] && idKind(id, today));
  const granted = grantedHere();
  return { earned, drops, bought, sold, quarters, earnedTotal, spentTotal, soldTotal, traded, balance: Math.max(0, earnedTotal - spentTotal + traded + soldTotal + granted), fresh, ...(granted ? { granted } : {}) };
}

/* What one run added to the purse (release 201): `before` and `after`
   are ledgerOf's answers on either side of the run. Returns
   { n, reason, drop, rest }, or null for a run that earned nothing.
   Several at once add up. The reason names every kind that paid
   (release 243), in this order: the missions (today's, this week's,
   this month's, this year's), the week's campaign, the achievements, a
   drop: "+60 for today's and this week's missions", "+17 from a drop".
   `drop` is what came from a drop and `rest` ({ n, reason } or null)
   everything else, with a reason that names the kinds other than the
   drop (release 229): the card shows a drop's coins rising out of its
   crate, without words, and the rest on the coin line. The amounts are
   the coins themselves, from REWARDS and the drop. */
const MISSION_WHOSE = Object.freeze({ daily: "today's", weekly: "this week's", monthly: "this month's", annual: "your year's" });
const listWords = (xs) => (xs.length <= 2 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);
export function coinsEarned(before, after) {
  if (!before || !after) return null;
  const had = new Set(before.earned.map((e) => e.id));
  const hadDrop = new Set(before.drops.map((d) => d.day));
  /* A Service milestone has a quiet line of its own on the card
     (engine/service.js, milestoneLine), so it is left out here. */
  const gained = after.earned.filter((e) => !had.has(e.id) && e.kind !== "service");
  const dropped = after.drops.filter((d) => !hadDrop.has(d.day));
  const n = gained.reduce((a, e) => a + e.coins, 0) + dropped.reduce((a, d) => a + d.coins, 0);
  if (!(n > 0)) return null;
  const parts = [];
  const whose = Object.keys(MISSION_WHOSE).filter((k) => gained.some((e) => e.kind === k)).map((k) => MISSION_WHOSE[k]);
  if (whose.length) parts.push(`${listWords(whose)} ${whose.length === 1 ? "mission" : "missions"}`);
  if (gained.some((e) => e.kind === "campaign")) parts.push("this week's campaign");
  if (gained.some((e) => e.kind === "first")) parts.push("your first run");
  /* Achievements pay too (release 206), named as one kind. */
  const ach = gained.filter((e) => e.kind === "achievement").length;
  if (ach) parts.push(ach === 1 ? "an achievement" : `${ach.toLocaleString("en-US")} achievements`);
  /* A live race finished (release 543). */
  const races = gained.filter((e) => e.kind === "race").length;
  if (races) parts.push(races === 1 ? "a live race" : `${races.toLocaleString("en-US")} live races`);
  const drop = dropped.reduce((a, d) => a + d.coins, 0);
  const restN = n - drop;
  const rest = restN > 0 && parts.length ? { n: restN, reason: `for ${listWords(parts)}` } : null;
  const all = drop > 0 ? [...parts, "a drop"] : parts;
  const reason = !all.length ? "" : all.length === 1 && drop > 0 ? "from a drop" : `for ${listWords(all)}`;
  return { n, reason, drop, rest };
}

/* What a profile holds, worked out once for each profile object until
   the current task ends (release 435; audit of December 11, 2026, F11).
   The Depot asks for every item in turn, and each ask counted the whole
   record and every feat's test again: with a year of runs, a 4.4 second
   freeze on a slow phone. A record, runs or achievements that change size
   in the same task are counted again. */
let HELD = new WeakMap();
let heldClearing = false;
function heldNow(profile) {
  const p = obj(profile), d = obj(p.depot);
  const len = (v) => (Array.isArray(v) ? v.length : Object.keys(obj(v)).length);
  const sig = [d.bought, d.buys, d.sold, d.trades, p.sessions, p.achievements, p.badges].map(len).join(",") + "," + (Number(obj(obj(p.skill).kept).n) || 0);
  const hit = HELD.get(p);
  if (hit && hit.depot === p.depot && hit.sig === sig) return hit.set;
  const set = heldOf(depotOf(p), featsEarned(p));
  HELD.set(p, { depot: p.depot, sig, set });
  if (!heldClearing) { heldClearing = true; setTimeout(() => { HELD = new WeakMap(); heldClearing = false; }, 0); }
  return set;
}
export const owns = (profile, id) => heldNow(profile).has(id);
export const ownedIds = (profile) => [...heldNow(profile)];

/* Keep every mission seen done and every achievement seen earned, so
   the cap on runs never takes coins back. Returns the profile changed, or null when there is nothing new. */
export function bankInto(profile, now = new Date()) {
  const l = ledgerOf(profile, now);
  if (!l.fresh.length) return null;
  const dep = depotOf(profile);
  for (const id of l.fresh) dep.banked[id] = bankStamp(now);
  return { ...profile, depot: dep };
}

/* Buy an item: { ok, profile, reason } with reason "owned" (already
   yours: nothing changes, and ok is true, so asking twice buys once),
   "unknown", "not-sold" or "short" (not enough coins). The missions
   counted are banked in the same write. */
export function buy(profile, id, now = new Date()) {
  const it = itemById(id);
  if (!it) return { ok: false, reason: "unknown", profile };
  if (owns(profile, id)) return { ok: true, reason: "owned", profile };
  if (!forSale(it, now)) return { ok: false, reason: "not-sold", profile };
  const price = priceOf(it);
  const l = ledgerOf(profile, now);
  if (l.balance < price) return { ok: false, reason: "short", profile, balance: l.balance, price };
  const dep = depotOf(profile);
  for (const f of l.fresh) dep.banked[f] = bankStamp(now);
  withPurchase(dep, id, new Date(now).toISOString(), price);
  return { ok: true, reason: "", profile: { ...profile, depot: dep }, balance: l.balance - price, price };
}
/* A purchase into the record: the item's first in depot.bought, any
   later one (after a sale back) in depot.buys. */
export function withPurchase(dep, id, at, price) {
  if (!dep.bought[id]) dep.bought[id] = { at, price };
  else dep.buys[`${id}@${at}`] = { item: id, at, price };
  return dep;
}

/* Can the item be sold back, and for what? { ok, key, coins, at } or
   { ok: false, reason }: "not-owned"; "earned" (earned by a feat, never
   sold in the Depot); "cooldown" (a trade brought it in under 24 hours
   ago: `ready` is when it can go); "unknown". Listings and offers are
   the account service's to check (POST /trade/sell). */
/* A quarters thing or frame is sold back by the same rule, through
   engine/quarters.js (its key is "q:<id>"): a bought one for half its
   price, steps, kinds, styles and anything earned never ("kept"). */
export const isQuartersKey = (id) => typeof id === "string" && id.startsWith(Q_PREFIX);
export function sellable(profile, id, now = new Date()) {
  const q = isQuartersKey(id);
  const it = q ? null : itemById(id);
  if (!q && !it) return { ok: false, reason: "unknown" };
  if (q && !isSellableKey(id)) return { ok: false, reason: "kept" };
  if (q ? !heldKeys(profile).has(id) : !owns(profile, id)) return { ok: false, reason: "not-owned" };
  const dep = depotOf(profile);
  const price = q ? sellPriceOfKey(id) : priceOf(it);
  const half = Math.floor(price * SELL_SHARE);
  /* The event that brought it in last: a purchase or a trade. */
  let best = null;
  for (const b of q ? purchasesQ(profile) : purchasesOf(dep)) if (b.id === id && (!best || b.at >= best.at)) best = { key: b.key, at: b.at, coins: Math.floor(b.price * SELL_SHARE) };
  for (const c of q ? tradesQ(profile).map((t) => ({ ...t, id: t.tid })) : Object.entries(dep.trades).map(([tid, t]) => ({ ...cleanTrade(tid, t), id: tid }))) {
    if (c.at && c.in && c.in.includes(id) && (!best || c.at > best.at)) best = { key: `t:${c.id}:${id}`, at: c.at, coins: half, traded: true, gift: c.gift === "got" };
  }
  if (!best || (!q && (FEATS[id] || PRICES[it.grade] == null))) return { ok: false, reason: "earned" };
  if (dep.sold[best.key]) return { ok: false, reason: "not-owned" };
  /* A gift is never sold back (workers/api/src/social/gifts.ts). */
  if (best.gift) return { ok: false, reason: "gift" };
  if (best.traded && Date.parse(best.at) + COOLDOWN_MS > +new Date(now)) return { ok: false, reason: "cooldown", ready: new Date(Date.parse(best.at) + COOLDOWN_MS).toISOString() };
  return { ok: true, key: best.key, coins: best.coins, at: best.at };
}
/* Sell an item back: { ok, profile, coins, balance } or { ok: false,
   reason } as sellable says. The missions counted are banked in the same
   write. What is worn is the caller's to take off. */
export function sellBack(profile, id, now = new Date()) {
  const s = sellable(profile, id, now);
  if (!s.ok) return { ...s, profile };
  const l = ledgerOf(profile, now);
  const dep = depotOf(profile);
  for (const f of l.fresh) dep.banked[f] = bankStamp(now);
  const at = new Date(Math.max(+new Date(now), Date.parse(s.at) || 0)).toISOString();
  dep.sold[s.key] = { item: id, at, coins: s.coins };
  return { ok: true, reason: "", profile: { ...profile, depot: dep }, coins: s.coins, balance: l.balance + s.coins };
}

/* ---------------------------------------------------------------- *
 * Supply drops (item 6)                                              *
 * ---------------------------------------------------------------- */

/* A good run, measured against your own runs: saved and not flagged, at
   least 100 characters (twenty words), and either a new personal best
   or at your usual speed or faster (engine/missions.js usualSpeed, the
   middle of your last 20 runs before today) at 96% accuracy or better.
   With fewer than five runs before today there is no usual speed yet,
   and only a personal best counts. */
export const DROP_ACC = 96, DROP_CHARS = 100;
export function goodRun(profile, run, meta = {}) {
  if (!run || run.suspect || run.un === 1 || !(Number(run.chars) >= DROP_CHARS) || typeof run.at !== "string") return false;
  if (meta && meta.newBest) return true;
  const day = localDayIso(new Date(run.at));
  const usual = usualSpeed(indexProfile(profile), day);
  return usual != null && Number(run.wpm) >= usual && Number(run.acc) >= DROP_ACC;
}

/* The drop a run brings, or null: at most one a day, on the first good
   run of the day. `profile` is the profile with the run saved. */
export function dropFor(profile, run, meta = {}) {
  if (!goodRun(profile, run, meta)) return null;
  const day = localDayIso(new Date(run.at));
  if (depotOf(profile).drops[day]) return null;
  return { day, n: DROP_COINS, at: run.at };
}
export function withDrop(profile, drop) {
  const dep = depotOf(profile);
  if (!drop || dep.drops[drop.day]) return null;
  dep.drops[drop.day] = { n: drop.n, at: drop.at };
  return { ...profile, depot: dep };
}

/* ---------------------------------------------------------------- *
 * Outfitting                                                         *
 * ---------------------------------------------------------------- */

/* What is worn, made whole: items you own, known to this build, one of
   each group (a later one replaces an earlier), one frame and one
   bandana, and at most MAX_GEAR pieces of gear. A list of ids, in a
   fixed order. */
export function cleanWorn(worn, owned) {
  const have = new Set(owned || []);
  const byGroup = new Map();
  for (const id of Array.isArray(worn) ? worn : []) {
    const it = itemById(id);
    if (!wearable(it) || !have.has(id)) continue;
    const g = ONE_SLOTS.includes(it.slot) ? it.slot : `${it.slot}:${it.group || it.slot}`;
    byGroup.delete(g);
    byGroup.set(g, id);
  }
  let list = [...byGroup.values()];
  const gear = list.filter((id) => GEAR_SLOTS.includes(itemById(id).slot));
  if (gear.length > MAX_GEAR) {
    const drop = new Set(gear.slice(0, gear.length - MAX_GEAR));
    list = list.filter((id) => !drop.has(id));
  }
  const order = (id) => SLOTS.findIndex((s) => s.id === itemById(id).slot);
  return list.sort((a, b) => order(a) - order(b) || (a < b ? -1 : 1));
}
/* The country flag the profile wears (one it holds), as its code ("fr"),
   or "": the flag your quarters fly on their own pole (release 240),
   from the profile alone, so a public page draws the same. */
export function countryWorn(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  const it = cleanWorn(p.preferences && p.preferences.outfit, ownedIds(p)).map(itemById).find((x) => x && x.country);
  return it ? it.country : "";
}
export const gearCount = (worn) => (worn || []).filter((id) => { const it = itemById(id); return it && GEAR_SLOTS.includes(it.slot); }).length;

/* Put an item on (or take it off): the new list, and what had to come
   off to make room ({ worn, removed }). Wearing a fifth piece of gear is
   refused ({ full: true }) rather than taking one off unasked. */
export function toggleWorn(worn, id, owned) {
  const now = cleanWorn(worn, owned);
  if (now.includes(id)) return { worn: now.filter((x) => x !== id), removed: [] };
  const it = itemById(id);
  if (!wearable(it) || !(owned || []).includes(id)) return { worn: now, removed: [] };
  const same = now.filter((x) => { const o = itemById(x); return o.slot === it.slot && (ONE_SLOTS.includes(it.slot) || (o.group || o.slot) === (it.group || it.slot)); });
  const rest = now.filter((x) => !same.includes(x));
  if (GEAR_SLOTS.includes(it.slot) && gearCount(rest) >= MAX_GEAR) return { worn: now, removed: [], full: true };
  return { worn: cleanWorn([...rest, id], owned), removed: same };
}

/* Trying an item on (the owner's answers B11 to B14): the outfit as it
   would be with `id` on, whether owned or not, by the wearing rules: it
   takes the place of what is worn from its group, and a fifth piece of
   gear takes the place of the last piece in the list. Nothing is saved.
   { worn, replaced } (replaced: the ids it takes the place of). */
export function tryOn(worn, id, owned) {
  const it = itemById(id);
  const now = cleanWorn(worn, owned);
  if (!wearable(it) || now.includes(id)) return { worn: now, replaced: [] };
  const same = now.filter((x) => { const o = itemById(x); return o.slot === it.slot && (ONE_SLOTS.includes(it.slot) || (o.group || o.slot) === (it.group || it.slot)); });
  let rest = now.filter((x) => !same.includes(x));
  const replaced = [...same];
  if (GEAR_SLOTS.includes(it.slot) && gearCount(rest) >= MAX_GEAR) {
    const last = rest.filter((x) => GEAR_SLOTS.includes(itemById(x).slot)).pop();
    rest = rest.filter((x) => x !== last);
    replaced.push(last);
  }
  return { worn: cleanWorn([...rest, id], [...(owned || []), id]), replaced };
}

/* Kits: saved outfits, named, worn in one tap. */
export const KITS_MAX = 6, KIT_NAME_MAX = 24;
export function cleanKits(kits, owned) {
  return (Array.isArray(kits) ? kits : []).slice(0, KITS_MAX).map((k) => ({
    name: String(obj(k).name || "").replace(/\s+/g, " ").trim().slice(0, KIT_NAME_MAX),
    worn: cleanWorn(obj(k).worn, owned),
  })).filter((k) => k.name);
}

/* ---------------------------------------------------------------- *
 * Sync (sync/merge.js): a union                                      *
 * ---------------------------------------------------------------- */

/* Fold two devices' depot records: every item bought on either (the
   earlier purchase kept), every mission banked on either, and one drop a
   day (the earlier run's). Idempotent, commutative and convergent. */
export function mergeDepot(a, b) {
  const A = depotOf({ depot: a }), B = depotOf({ depot: b });
  const out = { bought: {}, buys: {}, sold: {}, banked: {}, drops: {}, trades: {}, swaps: {} };
  for (const src of [A, B]) {
    /* A trade is the service's, the same on every device: kept once. */
    for (const [tid, t] of Object.entries(src.trades)) {
      const c = cleanTrade(tid, t);
      if (c && !out.trades[tid]) out.trades[tid] = c;
    }
    for (const [id, r] of Object.entries(src.bought)) {
      const cur = out.bought[id];
      const at = typeof obj(r).at === "string" ? r.at : "";
      if (!cur || at < cur.at || (at === cur.at && Number(r.price) < cur.price)) out.bought[id] = { at, price: Number(obj(r).price) || 0 };
    }
    /* A later purchase and a sale back are each their own record, kept
       once; a sale seen twice keeps its earlier time. */
    for (const [key, r] of Object.entries(src.buys)) if (!out.buys[key]) out.buys[key] = { item: obj(r).item, at: atOf(r), price: Number(obj(r).price) || 0 };
    for (const [key, r] of Object.entries(src.sold)) {
      const cur = out.sold[key], at = atOf(r);
      const coins = Number.isInteger(obj(r).coins) ? r.coins : cur && Number.isInteger(cur.coins) ? cur.coins : null;
      const first = !cur || (at && at < cur.at);
      out.sold[key] = { item: first ? obj(r).item : cur.item, at: first ? at : cur.at, ...(coins != null ? { coins: first || !Number.isInteger(cur.coins) ? coins : cur.coins } : {}) };
    }
    for (const [id, v] of Object.entries(src.banked)) if (v) out.banked[id] = earlierBank(out.banked[id], v);
    /* A swap is made once: kept on every device, at its earlier time. */
    for (const [id, at] of Object.entries(src.swaps)) {
      if (!SWAP_ID.test(id)) continue;
      const t = typeof at === "string" ? at : "";
      if (!(id in out.swaps) || (t && (!out.swaps[id] || t < out.swaps[id]))) out.swaps[id] = t;
    }
    /* One drop a day. Two devices that each found one keep the larger
       (release 243), so a balance shown is never lowered by a sync; a
       tie keeps the earlier time. */
    for (const [day, r] of Object.entries(src.drops)) {
      const cur = out.drops[day];
      const at = typeof obj(r).at === "string" ? r.at : "";
      const n = Math.round(Number(obj(r).n)) || 0;
      if (!cur || n > cur.n || (n === cur.n && at < cur.at)) out.drops[day] = { n, at };
    }
  }
  return out;
}
export const emptyDepot = (d) => { const x = depotOf({ depot: d }); return !Object.keys(x.bought).length && !Object.keys(x.buys).length && !Object.keys(x.sold).length && !Object.keys(x.banked).length && !Object.keys(x.drops).length && !Object.keys(x.trades).length && !Object.keys(x.swaps).length; };

/* ---------------------------------------------------------------- *
 * The swap (release 223; plans/missions.md, M1, item 3)              *
 * ---------------------------------------------------------------- */

/* Swap this period's mission of `kind` for its second one: the depot
   record with the swap, or null when it cannot be (not this period, swapped already,
   or done, so a mission done is never taken back). The reward is the
   same, since the id is. */
export function withSwap(profile, kind, now = new Date()) {
  const idx = indexProfile(profile);
  const per = periodsOf(now, firstDayOf(idx))[kind];
  if (!per) return null;
  const dep = depotOf(profile);
  if (dep.swaps[per.id] || dep.banked[per.id]) return null;
  if (progressOf(missionOf(per, false, idx), idx, now).done) return null;
  dep.swaps[per.id] = new Date(now).toISOString();
  return dep;
}

/* ---------------------------------------------------------------- *
 * The mission log in Stats (release 223; M1, item 4)                 *
 * ---------------------------------------------------------------- */

/* Every mission and campaign done, as the ledger counts them (the ones
   counted now and the ones banked), as a record, not a pressure:
     months   [{ month: "2026-11", daily, weekly, monthly, annual,
                campaign, total }], newest first; each counted in the
                month its period ended, or this month while it runs
     total    missions done, campaigns apart
     campaigns
     longest  the most days in a row with the daily mission done */
export function missionLog(profile, now = new Date()) {
  const today = localDayIso(now);
  const l = ledgerOf(profile, now), first = firstDayOf(indexProfile(profile));
  const months = new Map();
  const dailies = [];
  let total = 0, campaigns = 0;
  const endOf = (kind, key) => {
    if (kind === "daily") return key;
    if (kind === "weekly" || kind === "campaign") { const d = dayOf(key); return localDayIso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6)); }
    if (kind === "monthly") { const [y, m] = key.split("-").map(Number); return localDayIso(new Date(y, m, 0)); }
    return yearPeriod(key, first).to;
  };
  for (const e of l.earned) {
    if (!KINDS.includes(e.kind) && e.kind !== "campaign") continue;
    const key = e.id.slice(e.kind.length + 1);
    const end = endOf(e.kind, key);
    const month = (end > today ? today : end).slice(0, 7);
    if (!months.has(month)) months.set(month, { month, daily: 0, weekly: 0, monthly: 0, annual: 0, campaign: 0, total: 0 });
    const row = months.get(month);
    row[e.kind]++;
    if (e.kind === "campaign") campaigns++;
    else { row.total++; total++; }
    if (e.kind === "daily") dailies.push(key);
  }
  dailies.sort();
  let longest = 0, run = 0, prev = null;
  for (const d of dailies) {
    const next = prev ? (() => { const p = dayOf(prev); return localDayIso(new Date(p.getFullYear(), p.getMonth(), p.getDate() + 1)); })() : null;
    run = next === d ? run + 1 : 1;
    if (run > longest) longest = run;
    prev = d;
  }
  return { months: [...months.values()].sort((a, b) => (a.month < b.month ? 1 : -1)), total, campaigns, longest };
}

export { KINDS };
