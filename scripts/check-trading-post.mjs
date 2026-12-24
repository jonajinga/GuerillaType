#!/usr/bin/env node
/* check-trading-post: the Trading Post (plans/guerrilla-theme.md, "The
   Trading Post"; plans/boards.md, "The Trading Post";
   engine/trading-post.js, social/trade-sync.js, pages/trading-post-
   page.js, the Worker's src/social/trading-post.ts and migration 0065).
   The service's own rules (the import, credits, purchases, a fair trade,
   an item not owned, the swap all or nothing, the cooldown, the cap,
   friends only, an id outside the catalog) are tested in workers/api/test/trading-
   post.test.ts.

   Node, always:
     A. The rules: 10 listings, no wait for gear, 1 to 800 coins, Everyone the
        default; only catalog items tradable, the berets too; the one import keeps only
        Standard items and credits from the calendar, at the table's
        reward; a later credit only from the day before the import; a
        thing is numbered; the profile's trades decide
        what is owned, add their coins, and fold as a union.
     B. The account service: migration 0065's tables, each gone with its
        account, the swap's guard (trade_log.ok CHECK (ok = 1)) written
        first in the swap's one batch, purses never below zero, the
        routes, the dispatch kind and its notification group.
     C. The site's source: the page built only with accounts, its row in
        You's Gear group with accounts only, the shared parts, the
        guide's section and the privacy paragraph only with accounts,
        What's new's entry about accounts, and no dash in their words.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, no row, and no word of the Trading Post in
        the guide, the privacy page or What's new. Accounts on: all of
        them.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself, with page.route):
     E. Signed out: the Sign in row and nothing asked. Signed in, first
        visit: the import sends this browser's count, once; the tiles,
        the open listings with codename and rank, Slot and Grade; a
        listing's sheet, Take it and the confirmation, then the trade in
        the profile; an offer to you with Take it, Counter and Decline,
        and a counter sent; a new listing, Everyone by default; rows of
        44 px or more, no text cut off, no horizontal scroll, and the
        page in Dark. TRADING_SHOTS=<dir> saves the owner's screenshots.

   Usage: node scripts/check-trading-post.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-trading-post.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "../src/assets/js/engine/trading-post.js";
import * as D from "../src/assets/js/engine/depot.js";
import { KIND_GROUP, lineFor } from "../src/assets/js/social/push-rules.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { QUARTERS_SHOWN } from "./lib/help-switch.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SHOTS = process.env.TRADING_SHOTS || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const squash = (s) => s.replace(/\s+/g, " ");
const DASH = /[–—]/;

console.log("\n## A. The rules");
{
  chk(T.LISTING_CAP === 10 && T.COOLDOWN_HOURS === 0 && T.OFFER_CAP === 20 && T.MAX_COINS === 800 && T.DEFAULT_AUDIENCE === "everyone", "10 listings, no wait for gear, 20 offers, 1 to 800 coins, Everyone the default");
  chk(T.coinCap("frame-rope") === 100 && T.coinCap("frame-brass") === 800 && T.shopPrice("frame-rope") === 50 && T.capLine("frame-rope") === "The Shop price is 50. A trade can bring up to 100 coins for it.", "a trade brings at most twice the Shop price in coins, and says both figures");
  chk(T.bandText("frame-rope") === "Shop price 50. Sells back for 25." && T.bandText("nothing") === "", "the band a listing is read against");
  chk(["beret", "owner-beret", "head-beret", "Beret"].every((id) => !T.tradable(id)) && T.tradable("frame-rope") && T.tradable("head-beret-olive") && !T.tradable("nothing"), "a catalog item is tradable, the berets too; an id outside the catalog is not");
  chk(JSON.stringify(T.cleanTerms({ item: "neck-tags" })) === '{"item":"neck-tags"}' && JSON.stringify(T.cleanTerms({ coins: 30 })) === '{"coins":30}'
    && [{ coins: 0 }, { coins: 801 }, { coins: 2.5 }, { item: "owner-beret" }, { item: "neck-tags", coins: 3 }, null].every((t) => T.cleanTerms(t) === null), "terms are one item or 1 to 800 coins, never both, never an item outside the catalog");
  const now = Date.parse("2026-11-24T12:00:00Z");
  const plan = T.importPlan({
    bought: { "frame-rope": { at: "2026-11-20T00:00:00Z" }, "frame-brass": { at: "2026-11-20T00:00:00Z" }, "owner-beret": {}, "neck-tags": { at: "2030-01-01T00:00:00Z" } },
    earned: ["daily:2026-11-20", "daily:2026-11-20", "weekly:2026-11-16", "daily:2099-01-01", "daily:2001-05-05", "bonus:2026"],
    drops: { "2026-11-21": { n: 12 }, "2026-11-22": { n: 99 } },
  }, now);
  chk(JSON.stringify(plan.items.map((i) => i.id)) === '["frame-rope"]' && plan.left === 2, "the import keeps the items the Shop sells only while the credits pay for them, in the order bought, and never an id outside the catalog", JSON.stringify(plan.items));
  chk(plan.earned === 10 + 50 + 12 && plan.spent === 50 && plan.coins === 22 && plan.credits.length === 3, "each mission once at the table's reward, a drop of 5 to 25, nothing in the future or from before the site", JSON.stringify(plan));
  const paid = T.importPlan({ bought: { "frame-brass": { at: "2026-11-20T00:00:00Z" }, "neck-tags": { at: "2030-01-01T00:00:00Z" } }, earned: ["monthly:2026-08", "monthly:2026-09", "monthly:2026-10"] }, now);
  chk(JSON.stringify(paid.items.map((i) => i.id)) === '["frame-brass","neck-tags"]' && paid.items[1].at === new Date(now).toISOString() && paid.coins === 150, "an honest count keeps all of it (every grade but Revolutionary, the brass frame Unique), and dates no purchase after now", JSON.stringify(paid.items));
  chk(T.importPlan({ earned: ["daily:2026-05-05", "monthly:2026-04", "daily:2026-05-07"] }, now).earned === 10, "nothing counts from before the site's first release");
  /* Release 612b: an imported item waits for the account's age, and what is earned later shares the allowance. */
  const dearer = { depot: { bought: { "frame-rope": { at: "2026-11-20T00:00:00Z", price: 30 }, "neck-tags": { at: "2026-11-20T00:00:00Z" }, "q:desk-mug": { at: "2026-11-20T00:00:00Z", price: 20 } }, banked: Object.fromEntries(Array.from({ length: 20 }, (_, k) => [`daily:2026-10-${String(k + 1).padStart(2, "0")}`, 1])), drops: {} } };
  const dl = D.ledgerOf(dearer, new Date(now));
  chk(dl.spentTotal === 30 + 50 + 20 && dl.balance === 100 && D.sellable(dearer, "frame-rope", new Date(now)).coins === 15 && D.sellable(dearer, "neck-tags", new Date(now)).coins === 25, "the browser's ledger counts the price paid, gear and room things alike, or today's where none was kept, and a sale back gives half of it", JSON.stringify([dl.spentTotal, dl.balance]));
  chk(/await onRecord\(env, user\.id, /.test(read("workers/api/src/social/trading-post.ts")) && (read("workers/api/src/social/trading-post.ts").match(/await onRecord\(/g) || []).length === 3, "the import, a late addition and every later report ask one check of the service's own records");
  const way = T.comingOf({ arriving: [{ coins: 10, due: "2026-11-27T00:00:00Z" }], carried: { coins: 4500, due: "2026-12-12T20:00:00Z" } });
  chk(way.coins === 4510 && T.comingText(way, { nowMs: now }).replace(/\u00a0/g, " ") === `4,510 more coins are on the way. The last arrive by ${new Date(way.due).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.` && /^4,510 more by [A-Z][a-z]+\u00a0\d+,\u00a0\d{4}$/.test(T.comingText(way, { short: true, nowMs: now })) && T.comingOf({ arriving: [], carried: null }) === null && T.comingText(way, { nowMs: Date.parse("2027-01-01") }) === "",
    "the line under a balance counts every coin on the way and the day the last arrives, and ends that day", JSON.stringify(way));
  /* A late addition: who is sent, and when. */
  {
    chk((read("src/assets/js/account.js").match(/if \(!HANDS_OVER_EARLY\) return;/g) || []).length === 1 && !/SENDS_LATE/.test(read("src/assets/js/account.js") + read("src/assets/js/social/late-addition.js")) && /soon after each of the others, once, as is any profile you add later/.test(read("src/privacy.md")), "a profile that joins later sends its count under the hand-over's switch, and the privacy page says so");
    const store = new Map(), lent = ["localStorage", "document", "window"].filter((k) => globalThis[k] === undefined);
    globalThis.localStorage ??= { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
    globalThis.document ??= { querySelector: () => null };
    globalThis.window ??= { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
    const { lateNow } = await import("../src/assets/js/social/late-addition.js");
    const full = { earned: ["daily:2026-11-20"], drops: {}, bought: {} }, none = { earned: [], drops: {}, bought: {} };
    const of = (id, o = {}) => ({ id, sync: { mode: "account", account: "u", ...o } });
    const now2 = (o) => lateNow({ result: { failed: [], offers: [] }, uid: "u", state: {}, profiles: [of("p1"), of("p2")], count: () => full, ...o }).map((x) => x.profile).join();
    chk(now2({}) === "p1,p2" && now2({ state: { u: { done: ["p1"], wait: { gone: full } } } }) === "gone,p2" && now2({ state: { other: { done: ["p1"], wait: {} } } }) === "p1,p2"
      && now2({ profiles: [of("p1", { joining: true }), { id: "p2" }, of("p3", { account: "v" })] }) === "" && now2({ count: () => none }) === ""
      && now2({ result: { failed: [1], offers: [] } }) === "" && now2({ result: { failed: [], offers: [1] } }) === "" && now2({ result: null }) === "" && now2({ uid: "" }) === "",
      "it sends each of the account's own profiles once, after a clean sync, with a folded one's kept count first");
    for (const k of lent) delete globalThis[k];   // the checks after this one read the room as node does, with no page at all
  }
  const holds = T.importHolds([{ id: "frame-brass", price: 400 }, { id: "q:kind-tree", price: 150 }, { id: "neck-tags", price: 50 }, { id: "back-cape", price: 700 }].filter((x) => T.tradable(x.id) || x.id.startsWith("q:")), 600, now, now);
  chk(holds.length >= 1 && holds[0].item === "neck-tags" && holds[0].due === new Date(now + 86400000).toISOString() && !holds.some((h) => h.item === "q:kind-tree") && T.importHolds([{ id: "frame-brass", price: 400 }], 1000, now - 60 * 86400000, now).length === 0,
    "an item from the first count waits for the day the allowance reaches it, in the order bought; an account of some age has no wait", JSON.stringify(holds));
  chk(["daily:2026-11-20", "weekly:2026-11-16", "campaign:2026-11-16", "drop:2026-11-20"].every((r) => T.earnedPace(r) === "now") && ["ach:x", "monthly:2026-11", "annual:2026"].every((r) => T.earnedPace(r) === "age") && ["service:2026-11-16:1", "race:2026-11-20:1"].every((r) => T.earnedPace(r) === "checked"),
    "a day's or a week's coins show at once, achievements and the longer missions arrive with a new account's age, and what the service counts itself is outside the allowance");
  /* Your quarters (engine/quarters.js): what they cost is spent before
     the coins carry over, at the tables' price, so the service starts
     from the coins the device showed; nothing of them is an item. */
  const qp = T.importPlan({ bought: { "q:step-2": { at: "2026-11-20T00:00:00Z", price: 1 }, "q:shelf-brass": { at: "2026-11-20T00:00:00Z" }, "q:nothing": {}, "frame-rope": { at: "2026-11-20T00:00:00Z" } }, earned: Array.from({ length: 50 }, (_, k) => `daily:${new Date(Date.UTC(2026, 9, 1 + k)).toISOString().slice(0, 10)}`) }, now);
  const qProfile = { depot: { bought: { "q:step-2": { at: "2026-11-20T00:00:00Z", price: 250 }, "q:shelf-brass": { at: "2026-11-20T00:00:00Z", price: 150 }, "frame-rope": { at: "2026-11-20T00:00:00Z", price: 50 } }, banked: Object.fromEntries(Array.from({ length: 50 }, (_, k) => [`daily:${new Date(Date.UTC(2026, 9, 1 + k)).toISOString().slice(0, 10)}`, 1])), drops: {} } };
  const devBal = D.ledgerOf(qProfile, new Date(now)).balance;
  chk(qp.spent === 250 + 150 + 50 && qp.coins === 500 - 450 && qp.coins === devBal && JSON.stringify(qp.items.map((i) => i.id)) === '["frame-rope"]' && qp.quarters.length === 2,
    "the import counts your room's steps and things as spent, at the tables' price, so the coins carried over are the device's", JSON.stringify({ spent: qp.spent, coins: qp.coins, devBal }));
  /* Release 302 (WQ5): a bought thing or frame of your quarters may be listed, offered and wanted, by its "q:" key; the rest of
     your quarters never. */
  const QT = await import("../src/assets/js/engine/quarters.js");
  chk(T.tradable("q:shelf-brass") && T.tradable("q:frame-oak") && JSON.stringify(T.cleanTerms({ item: "q:shelf-brass" })) === '{"item":"q:shelf-brass"}'
    && ["q:kind-tree", "q:step-2", "q:style-treehut", "q:kind-airship", "q:frame-wood", "q:nothing"].every((k) => !T.tradable(k) && T.cleanTerms({ item: k }) === null), "a listing may hold or want a bought quarters thing or frame by its q: key, and never a step, a kind, a style, the plain frame or anything earned");
  chk(T.termsText({ item: "q:shelf-brass" }) === "Brass rail shelf" && T.gradeName("q:shelf-brass") === "Rare" && T.gradeName("q:frame-oak") === "Standard" && T.dispatchText("done", "", "q:shelf-brass") === "Your trade with Someone for the Brass rail shelf is done.", "its name and grade read from the quarters tables, in the listing's words and the dispatches");
  const qs = T.importPlan({ earned: Array.from({ length: 50 }, (_, k) => `daily:${new Date(Date.UTC(2026, 9, 1 + k)).toISOString().slice(0, 10)}`), sold: [{ item: "q:shelf-brass", at: "2026-11-20T00:00:00Z" }, { item: "q:kind-tree", at: "2026-11-20T00:00:00Z" }] }, now);
  chk(qs.spent === 150 - Math.floor(150 / 2) && QT.sellPriceOfKey("q:shelf-brass") === 150, "the import takes what each sale of a quarters thing lost, and counts no sale of a kind");
  const tsrc = read("workers/api/src/social/trading-post.ts");
  chk(/isSellableKey\(/.test(tsrc) && /sellPriceOfKey\(id\)/.test(tsrc) && /promoteQuarters/.test(tsrc) && !existsSync(join(ROOT, "workers/api/migrations/0078_trade_quarters_held.sql")), "the service holds a quarters thing as it holds gear, sells it back at the tables' price, and adds no migration");
  const from = T.sinceImport("2026-11-24T08:00:00Z");
  chk(from === "2026-11-23" && T.creditOf("mission", "daily:2026-11-23", { from, nowMs: now }) && !T.creditOf("mission", "daily:2026-11-22", { from, nowMs: now })
    && T.creditOf("mission", "weekly:2026-11-23", { from, nowMs: now }).coins === 50 && T.creditOf("mission", "monthly:2026-11", { from, nowMs: now }).coins === 200
    && !T.creditOf("drop", "2026-11-24", { from, nowMs: now, coins: 26 }) && T.creditOf("drop", "2026-11-24", { from, nowMs: now, coins: 5 }).ref === "drop:2026-11-24",
  "a later credit counts only for a period still running the day before the import");
  /* Release 246: a new account's import arrives as it ages. A trade's coins come with the trade. */
  chk(!("HOLD_DAYS" in T) && T.arrivesText(new Date(now + 3 * 86400000).toISOString(), now) === "Arrives in 3 days"
    && T.arrivesText(new Date(now + 3600000).toISOString(), now) === "Arrives in 1 day" && T.arrivesText(new Date(now - 1).toISOString(), now) === "",
  "a trade's coins wait for nothing; what a new account's days bring is said as Arrives in N days");
  chk(T.importAllowance(0) === 1000 && T.importAllowance(86400000 * 2.5) === 1500 && T.IMPORT_START_COINS === 1000 && T.IMPORT_DAY_COINS === 250, "a new account's import: 1,000 at first, 250 more each day");
  chk(!("numberText" in T) && !/numbered runs|\d+ of \d+, once/.test(read("src/_includes/partials/guide/trading-post.md")), "no thing is numbered, and the guide promises none");
  chk(T.ready(new Date(now).toISOString(), now) && T.cooldownText(new Date(now).toISOString(), now) === "", "no wait: gear just received can be listed at once (the owner, December 13, 2026)");
  chk(T.dispatchText("offer", "Scout BrassKestrel482", "frame-rope") === "Scout BrassKestrel482 made an offer for your Rope frame."
    && T.dispatchText("counter", "Scout BrassKestrel482", "frame-rope") === "Scout BrassKestrel482 countered your offer for the Rope frame."
    && T.dispatchText("done", "", "frame-rope") === "Your trade with Someone for the Rope frame is done.", "the dispatches' words");
  /* In node there is no page, so the room counts as shown; a stand-in page with no gt-quarters meta says it is away. */
  const hadDoc = globalThis.document;
  globalThis.document = { querySelector: () => null };
  try {
    chk(["offer", "counter", "done"].every((w) => !/mug|room/i.test(T.dispatchText(w, "BrassKestrel482", "q:desk-mug"))) && T.dispatchText("done", "BrassKestrel482", "q:desk-mug") === "Your trade with BrassKestrel482 is done."
      && T.dispatchText("done", "BrassKestrel482", "frame-rope") === "Your trade with BrassKestrel482 for the Rope frame is done.", "with the room put away, the inbox names no room thing, and names the rest as before");
  } finally { if (hadDoc === undefined) delete globalThis.document; else globalThis.document = hadDoc; }
  /* The profile follows the service. */
  const P = { depot: { bought: { "frame-rope": { at: "2026-11-20T00:00:00Z", price: 50 } }, banked: {}, drops: {}, trades: {
    t1aaaaa: { at: "2026-11-22T00:00:00Z", in: ["neck-tags"], out: ["frame-rope"], coins: 0 },
    t2bbbbb: { at: "2026-11-23T00:00:00Z", in: [], out: ["neck-tags"], coins: 40 },
    t3ccccc: { at: "2026-11-23T01:00:00Z", in: ["head-cap"], out: [], coins: -30 },
  } } };
  chk(JSON.stringify(D.ownedIds(P).sort()) === '["head-cap"]' && !D.owns(P, "frame-rope") && D.owns(P, "head-cap"), "an item is owned when its latest event brought it in", JSON.stringify(D.ownedIds(P)));
  chk(D.ledgerOf(P).traded === 10 && D.ledgerOf(P).spentTotal === 50, "the ledger adds the trades' coins");
  const m = D.mergeDepot(P.depot, { trades: { t4ddddd: { at: "2026-11-24T00:00:00Z", in: ["band-olive"], out: [], coins: -5 } } });
  chk(Object.keys(m.trades).length === 4 && JSON.stringify(D.mergeDepot(m, P.depot)) === JSON.stringify(D.mergeDepot(m, P.depot)) && !D.emptyDepot({ trades: m.trades }), "trades fold as a union by id");
  chk(JSON.stringify(D.ownedIds({ depot: { bought: { "frame-rope": { at: "x", price: 50 } } } })) === '["frame-rope"]', "without trades, owned is what was bought, as before");
}

/* A purchase or trade made on one device shows on another at once: the
   Depot and Your cache ask the service when they open and when they come
   back into view, and fold takes the items it sold (24 November 2026). */
{
  const ts = read("src/assets/js/social/trade-sync.js");
  chk(/export async function refreshFromService\(/.test(ts) && /i\.how === "buy"/.test(ts) && /earnTrade\(/.test(ts.slice(ts.indexOf("refreshFromService"))), "the service's coins and items reach this browser without waiting for sync, with this browser's credits reported");
  chk(["src/assets/js/panels/depot.js", "src/assets/js/panels/cache.js"].every((f) => { const t = read(f); return /refreshFromService\(\)/.test(t) && /visibilitychange/.test(t); }), "the Shop and Your items ask the service when they open and when they come back into view");
}

/* The hand-over (social/hand-over.js): once, soon after a clean sync, and
   only from a browser that holds the whole of it. */
{
  const src = read("src/assets/js/social/hand-over.js");
  const body = src.slice(src.indexOf("const clean = "), src.indexOf("let user = null;")).replace("export ", "");
  const mayStart = new Function(`${body}; return mayStart;`)();
  const p = { id: "a", sync: { mode: "account", account: "u-1" } }, here = { earned: ["d:1"], drops: {}, bought: {} }, ok = { result: { failed: [], offers: [] }, profile: p, profiles: [p, { id: "b" }], uid: "u-1", here };
  const no = {
    "a failed entry": { result: { failed: [{}], offers: [] } }, "a question open": { result: { failed: [], offers: [{}] } }, "no result": { result: null },
    "a profile with no sync": { profile: { id: "a" } }, "another account's profile": { uid: "u-2" }, "one still joining": { profile: { ...p, sync: { ...p.sync, joining: true } } },
    "two of the account's": { profiles: [p, { ...p, id: "c" }] }, "nothing counted": { here: { earned: [], drops: {}, bought: {} } },
  };
  const wrong = Object.keys(no).filter((k) => mayStart({ ...ok, ...no[k] }) !== false);
  chk(mayStart(ok) === true && !wrong.length, "a browser hands over after a clean sync, from the account's one folded profile, with something to count, and not otherwise", wrong.join(", "));
  chk(/const kept = keptPurse\(\);\s*if \(kept\) \{/.test(src) && /await openTradingPost\(\{ still \}\)/.test(src) && !/startTrade/.test(src), "and takes up a purse that has started, instead of starting another");
  const priv = read("src/privacy.md"), on = /export const HANDS_OVER_EARLY = true;/.test(read("src/assets/js/social/hand-over-switch.js"));
  chk(["whether or not you ever open Trades, your browser sends the gear", "missions, campaigns, achievements and supply drops it counted, once", "It does this so your account can say what is yours when others see it", "it waits until you open Trades"].every((w) => priv.includes(w)) === on, "the privacy page says what is sent, when and why");
  chk(/export const RECORD_NEEDED: boolean = false;/.test(read("workers/api/src/social/holds.ts")), "an account with no record is still believed");
}

console.log("\n## B. The account service");
{
  const mig = existsSync(join(ROOT, "workers/api/migrations/0065_trading_post.sql")) ? read("workers/api/migrations/0065_trading_post.sql") : "";
  const tables = ["trade_purses", "trade_holdings", "trade_credits", "trade_listings", "trade_offers", "trade_log"];
  chk(tables.every((t) => new RegExp(`CREATE TABLE ${t} \\(`).test(mig)) && !/DROP|ALTER/i.test(mig.replace(/--.*$/gm, "")), "migration 0065 adds six tables and changes nothing else");
  chk((mig.match(/REFERENCES users\(id\) ON DELETE CASCADE/g) || []).length >= 7, "each row goes with its account");
  chk(/coins\s+INTEGER NOT NULL CHECK \(coins >= 0\)/.test(mig) && /ok\s+INTEGER NOT NULL CHECK \(ok = 1\)/.test(mig) && /PRIMARY KEY \(user_id, item\)/.test(mig) && /PRIMARY KEY \(user_id, ref\)/.test(mig),
    "a purse is never below zero, an account holds one of each item, a credit counts once, and a trade's row is its guard");
  chk(/imported_at\s+TEXT NOT NULL/.test(mig) && /imported_coins/.test(mig) && /imported_items/.test(mig), "the purse records the one import");
  const src = read("workers/api/src/social/trading-post.ts");
  const swap = src.slice(src.indexOf("export async function runSwap"), src.indexOf("/* ---------------------------------------------------------------- *\n * What a person sees"));
  const first = swap.indexOf("INSERT INTO trade_log"), move = swap.indexOf("UPDATE trade_holdings");
  chk(first > 0 && move > first && /await db\.batch\(stmts\)/.test(swap) && (swap.match(/\.batch\(/g) || []).length === 1, "the swap is one batch, its guard written first");
  chk(["trade_listings WHERE id = ?2 AND user_id = ?4 AND item = ?5 AND closed_at IS NULL", "trade_holdings WHERE user_id = ?4 AND item = ?5", "1 - (SELECT COUNT(*) FROM trade_holdings WHERE user_id = ?6 AND item = ?5)", "coins >= COALESCE(?8, 0)", "got_at <= ?10", "state = ?11"].every((s) => swap.includes(s)),
    "the guard checks the listing, each side's items, the cooldown, the coins and the offer again, inside the batch");
  /* Release 171: a trade's dispatch has its own switch, on to begin with. */
  const sw = existsSync(join(ROOT, "workers/api/migrations/0066_trade_switch.sql")) ? read("workers/api/migrations/0066_trade_switch.sql").replace(/--.*$/gm, "").trim() : "";
  chk(sw === "ALTER TABLE inbox_prefs ADD COLUMN trades INTEGER NOT NULL DEFAULT 1;", "migration 0066 adds Trades switch, on, and nothing else");
  chk((src.match(/await putNotice\(/g) || []).length === 1 && (src.match(/await tradeNotice\(/g) || []).length === 4 && /if \(!\(await prefsOf\(env, to\)\)\.trades\) return;/.test(src), "every trade dispatch waits on its recipient's switch");
  chk(/data-inbox-pref="trades"/.test(read("src/you-inbox.njk")) && /turn off Trades under What can reach you/.test(read("src/privacy.md")), "the inbox has the switch, and the privacy page says how to turn it off");
  chk(/importPlan\(body, nowMs, \{ counts: \(ref: string\) => !refused\.has\(ref\), extra: grant \}\)/.test(src) && /if \(await purseOf\(env, user\.id\)\) return json\(await view/.test(src), "the import is the shared rule's, once");
  chk(/creditOf\("mission", id, \{ from, nowMs \}\)/.test(src) && /forSale\(it, new Date\(nowMs\)\)/.test(src), "a credit and a purchase are checked by the shared rules");
  chk(/audience = 'everyone' OR \(SELECT COUNT\(\*\) FROM follows/.test(src) && /NOT EXISTS \(SELECT 1 FROM blocks/.test(src), "a listing is seen by everyone, or by friends only, never across a block");
  const idx = read("workers/api/src/index.ts");
  chk(['pathname === "/trade") return tradingPost.get', 'pathname === "/trade/start") return tradingPost.start', 'pathname === "/trade/earn"', 'pathname === "/trade/buy"', 'pathname === "/trade/listings") return tradingPost.list', '"/trade/listings/:id/offer"', '"/trade/offers/:id/:answer"'].every((s) => idx.includes(s)), "the routes");
  chk(/"owner_friend", "trade"[,\]]/.test(read("workers/api/src/social/inbox.ts")) && KIND_GROUP.trade === "asks", "a dispatch kind, trade, in the group Asks and friend requests");
  chk(lineFor({ kind: "trade", data: { what: "offer", item: "frame-rope" } }, "BrassKestrel482") === "BrassKestrel482 made an offer on your listing."
    && lineFor({ kind: "trade", data: { what: "done" } }, null) === "Your trade with another trader is done." && !/Rope|coin/i.test(lineFor({ kind: "trade", data: { what: "counter", item: "frame-rope" } }, "X-1")),
  "a notification says who and what, never the item or the coins");
  chk(existsSync(join(ROOT, "workers/api/test/trading-post.test.ts")), "the service's tests are there");
  /* The coins a trade brings reach the purse in the swap's one batch. */
  chk(!/trade_arrivals/.test(swap) && !/INSERT INTO trade_arrivals/.test(src) && /UPDATE trade_purses SET coins = coins \+ \?/.test(swap) && !/trade_arrivals WHERE[^`]*due <=/.test(src), "a trade's coins reach the purse in the trade itself, and what waited from older trades is given whatever day it was due");
  chk(/if \(s\.n\) underCap\(s\.x/.test(swap) && (src.match(/underCap\((item|l\.item), (want|give|ask)\)/g) || []).length === 4, "the limit on coins is checked when a thing is listed, priced again, offered for, countered and traded");
  chk(/const age = await ageOf\(env, user\.id, nowMs\);/.test(src) && /Math\.min\(plan\.coins, importAllowance\(age\)\)/.test(src) && /await settle\(env, user\.id\)/.test(src), "the import is capped by the account's age, and what is due arrives before every route");
  /* Release 612b. */
  const hm = existsSync(join(ROOT, "workers/api/migrations/0111_import_holds.sql")) ? read("workers/api/migrations/0111_import_holds.sql").replace(/--.*$/gm, "") : "";
  chk(/^\s*CREATE TABLE IF NOT EXISTS trade_import_holds \([\s\S]*ON DELETE CASCADE[\s\S]*\) WITHOUT ROWID;\s*$/.test(hm) && (hm.match(/;/g) || []).length === 1, "migration 0111 adds one table and changes nothing else");
  chk((src.match(/await holdOf\(/g) || []).length === 2 && /await settle\(env, user\.id, nowMs\);/.test(src.slice(src.indexOf("export async function earn"), src.indexOf("export async function buy"))), "a waiting item is neither traded nor sold back, and what is earned later is paid through the allowance");
  chk((src.match(/\) < \$\{(LISTING|OFFER)_CAP\}/g) || []).length === 2 && !/>= (LISTING|OFFER)_CAP/.test(src), "both caps are counted in the statement that writes the row");
  chk(!/They (already )?(have|do not have|received)/.test(src) && [...src.matchAll(/await (?:canGive|mustNotHold)\(env, ([\w.]+),/g)].length === 6 && [...src.matchAll(/await (?:canGive|mustNotHold)\(env, ([\w.]+),/g)].every((m) => m[1] === "user.id"), "a refusal is only ever about the person asking, so none says what the other side owns");
  chk(/import \{ ROOM_SHOWN \} from "\.\.\/assets\/js\/util\/quarters-switch\.js"/.test(read("src/_data/site.js")) && /ROOM_SHOWN, isQuartersId/.test(src) && !/GT_QUARTERS/.test(read("workers/api/wrangler.jsonc")), "the site and the service read one switch for the room");
  chk(/whereCoinsAre\(waiting\)/.test(read("src/assets/js/panels/depot.js")) && /whereCoinsAre\(\)/.test(read("src/assets/js/social/item-sheet.js")), "the Shop knows who keeps the coins before it buys or sells back");
}

console.log("\n## C. The site's source");
{
  const nav = read("src/_data/navigation.js");
  const supply = nav.slice(nav.indexOf('id: "gear"'), nav.indexOf("/* The account, with accounts only. */"));
  chk(/\.\.\.\(ACCOUNTS \? \[\{ label: "Trades", href: "\/you\/trades\/"/.test(supply), "a row in You's Gear group (release 188; Play's Supply group before it), with accounts only");
  const page = read("src/you-trading-post.njk");
  chk(/permalink: \(data\) => \(data\.site && data\.site\.accounts && data\.site\.accounts\.enabled \? "\/you\/trades\/" : false\)/.test(page), "the page is built only with accounts");
  chk(/you\.title\("Trades"/.test(page) && /\{% include "partials\/you\/item-sheet\.njk" %\}/.test(page) && /apple\.sheet\("trading-new"/.test(page) && !/trading-confirm/.test(page) && /apple\.seg\("Yours"/.test(page) && /id="account-signed-out"/.test(page),
    "the shared parts: the large title, the one sheet for every thing, the new-listing sheet, Yours in three parts, and Sign in");
  /* The page: the coins change hands with the items, and what is on the way is a new account's own. */
  chk(/the items and the coins change hands at once\. A trade can bring up to twice the Shop price in coins\./.test(page) && (page.match(/data-cap-line/g) || []).length === 4 && !/days later/.test(page) && /data-trading-coming/.test(page) && /comingText\(comingOf\(box\)\)/.test(read("src/assets/js/panels/trading-post.js")),
    "the page says a trade's coins come at once, has a place for the limit in each of its four forms, and says what is on the way beside the coins");
  chk(/value="everyone" checked/.test(page) && /value="friends"/.test(page), "a new listing is for Everyone unless Friends only is chosen");
  chk(/data-you-page="trading-post"/.test(page) && /trading-post-page\.js/.test(read("src/assets/js/pages/you-boot.js")) && /"you-trading-post": \(\) => import\("\.\/pages\/you-boot\.js"/.test(read("src/assets/js/main.js")), "mounted as the You pages are");
  const sec = read("src/_includes/partials/guide/trading-post.md");
  chk(/^<h2 id="trading-post">Trades<\/h2>/.test(sec) && /\{% if site\.accounts\.enabled %\}\{% include "partials\/guide\/trading-post\.md" %\}\n(\{% include "partials\/guide\/[a-z-]+\.md" %\}\n)*\{% endif %\}/.test(read("src/guide.md")), "the guide's section, only with accounts");
  chk(/Coins you receive are yours at once, to spend or to trade\./.test(sec) && !/days later/.test(sec) && /up to twice the Shop price/.test(sec) && /1,000 of those coins at first and 250 more/.test(sec), "the guide says a trade's coins are yours at once, the limit, and how a new account's import arrives");
  chk(/ever sold for money/.test(sec) && /friends only/.test(sec) && !/beret/i.test(sec) && !/24 hours/.test(sec) && /10 listings/.test(sec) && !DASH.test(sec), "and it says how it works, with the rules' own numbers, without a dash");
  const priv = read("src/privacy.md");
  const para = (priv.match(/\*\*Trades\.\*\*[^\n]+/) || [""])[0];
  chk(para && priv.indexOf(para) > priv.indexOf('id="if-you-sign-in"') && priv.indexOf(para) < priv.indexOf("{% endif %}## Cookies") && /codename and rank/.test(para) && /once/.test(para) && /friends only/.test(para) && !DASH.test(para),
    "the privacy page says what is kept and what others see, only with accounts");
  const entry = read("src/changelog/release-170.md");
  chk(/^accounts: true$/m.test(entry) && /^release: 170$/m.test(entry) && /^date: 2026-11-24$/m.test(entry) && !/Apple/.test(entry) && !DASH.test(entry) && !/service|gate|deploy/i.test(entry), "What's new's entry: about accounts, in the site's voice, naming no one");
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (!built) {
  console.log("\n(no _site: the build checks D and the browser checks E are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<[^>]+>/g, " "));
  const guide = text(site(GUIDE_ALL_FILE)), priv = text(site("privacy/index.html"));
  const changes = existsSync(join(SITE, "changelog/index.html")) ? text(site("changelog/index.html")) : "";
  const play = existsSync(join(SITE, "menu/you/index.html")) ? site("menu/you/index.html") : "";
  const page = join(SITE, "you/trades/index.html");
  if (!API) {
    chk(!existsSync(page), "no Trades page");
    chk(!/trading-post/.test(play) && !/Trades/.test(guide + priv + changes), "no row, and no word of it in the guide, the privacy page or What's new");
  } else {
    chk(existsSync(page), "the page is built");
    const html = existsSync(page) ? site("you/trades/index.html") : "";
    const ids = [...html.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
    chk(ids.length === new Set(ids).size, "no id twice in the page", ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(" "));
    chk(/href="?\/you\/trades\/"?/.test(play), "You's page lists it in Gear");
    chk(/Trades/.test(guide) && /Trades\./.test(priv) && /Trades/.test(changes), "the guide, the privacy page and What's new say how it works");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const ME = "QuietOtter214";
  const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();
  /* The stand-in's state: one per context. */
  const fresh = () => ({
    started: false, coins: 0, imported: null,
    items: [],
    listings: [
      { id: "L1aaaaaaaaaaaaaa", item: "head-cap", serial: null, want: { coins: 40 }, audience: "everyone", at: hoursAgo(5), handle: "BrassKestrel482", rankNo: 4, offered: null },
      { id: "L2bbbbbbbbbbbbbb", item: "neck-scarf", serial: null, want: { item: "frame-rope" }, audience: "everyone", at: hoursAgo(8), handle: "MossyHeron107", rankNo: 7, offered: null },
      { id: "L3cccccccccccccc", item: "band-jade", serial: null, want: { coins: 120 }, audience: "friends", at: hoursAgo(20), handle: "CopperLynx563", rankNo: 2, offered: null },
      { id: "L4dddddddddddddd", item: "look-mustache-handlebar", serial: null, want: { coins: 300 }, audience: "everyone", at: hoursAgo(30), handle: "SilentOrca902", rankNo: 11, offered: null },
    ],
    mine: [], offersToMe: [], myOffers: [], trades: [],
  });
  const viewOf = (s) => (s.started ? { started: true, cap: 10, offerCap: 20, cooldownHours: 0, coins: s.coins, arriving: s.arriving || [], carried: s.carried || null, importedAt: s.imported, items: s.items, things: s.things || [], listings: s.listings, mine: s.mine, offersToMe: s.offersToMe, myOffers: s.myOffers, trades: s.trades, version: 1 } : { started: false, cap: 5, offerCap: 20, cooldownHours: 24, version: 1 });

  async function open({ signedIn = true, width = 390, theme = "light", state = fresh(), url = "/you/trades/" } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: SHOTS ? 2 : 1, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const body = req.postData() ? JSON.parse(req.postData()) : null;
      if (u.pathname === "/auth/me") return signedIn ? json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : json(r, { error: "unauthenticated" }, 401);
      if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
      if (u.pathname.startsWith("/trade")) {
        asked.push(`${req.method()} ${u.pathname}${body ? " " + JSON.stringify(body) : ""}`);
        const s = state;
        if (u.pathname === "/trade" && s.down) return json(r, { error: "server_error", message: "server_error" }, 500);
        if (u.pathname === "/trade" && s.slowMs) await new Promise((ok) => setTimeout(ok, s.slowMs));
        if (u.pathname === "/trade") return json(r, viewOf(s));
        if (u.pathname === "/trade/start") {
          if (!s.started) {
            s.started = true; s.imported = new Date().toISOString();
            s.items = Object.keys(body.bought || {}).map((id) => ({ id, serial: null, gotAt: body.bought[id].at || hoursAgo(48), readyAt: "", how: "import", listed: null }));
            s.coins = 10 * (body.earned || []).length - 50 * s.items.length + (s.extraCoins || 0);
            s.importBody = body;
          }
          return json(r, viewOf(s));
        }
        if (u.pathname === "/trade/earn") return json(r, { coins: s.coins, credited: 0 });
        const off = u.pathname.match(/^\/trade\/listings\/([^/]+)\/offer$/);
        if (off && state.refuse) return json(r, { error: "they_have_it", message: "They already have that item." }, 409);
        if (off) {
          const l = s.listings.find((x) => x.id === off[1]);
          if (body.give.coins === (l.want.coins ?? null) || body.give.item === l.want.item) {
            s.listings = s.listings.filter((x) => x !== l);
            if (body.give.coins) s.coins -= body.give.coins;
            s.items = [{ id: l.item, serial: null, gotAt: new Date().toISOString(), readyAt: "", how: "trade", listed: null }, ...s.items.filter((h) => h.id !== body.give.item)];
            s.trades = [{ id: "T1zzzzzzzzzzzzzz", at: new Date().toISOString(), handle: l.handle, in: [l.item], out: body.give.item ? [body.give.item] : [], coins: body.give.coins ? -body.give.coins : 0 }, ...s.trades];
            return json(r, { ...viewOf(s), traded: "T1zzzzzzzzzzzzzz" });
          }
          l.offered = "O9yyyyyyyyyyyyyy";
          s.myOffers = [{ id: "O9yyyyyyyyyyyyyy", listing: l.id, item: l.item, want: l.want, give: body.give, counter: null, state: "open", at: new Date().toISOString(), handle: l.handle, rankNo: l.rankNo }, ...s.myOffers];
          return json(r, { ...viewOf(s), offered: "O9yyyyyyyyyyyyyy" });
        }
        const ans = u.pathname.match(/^\/trade\/offers\/([^/]+)\/(accept|counter|decline)$/);
        if (ans) {
          const o = s.offersToMe.find((x) => x.id === ans[1]);
          if (o && ans[2] === "counter") { o.counter = body.ask; o.state = "countered"; }
          if (o && ans[2] === "decline") s.offersToMe = s.offersToMe.filter((x) => x !== o);
          return json(r, viewOf(s));
        }
        if (u.pathname === "/trade/listings" && req.method() === "GET") return json(r, { listings: s.listings.filter((l) => l.audience === "everyone").map(({ id, item, want, at }) => ({ id, item, want, at })) });
        if (u.pathname === "/trade/listings") {
          s.mine = [{ id: "M1xxxxxxxxxxxxxx", item: body.item, want: body.want, audience: body.audience, at: new Date().toISOString(), offers: 0 }, ...s.mine];
          s.items = s.items.map((h) => (h.id === body.item ? { ...h, listed: "M1xxxxxxxxxxxxxx" } : h));
          return json(r, viewOf(s));
        }
        return json(r, viewOf(s));
      }
      return json(r, { error: "not_found", message: "No such endpoint." }, 404);
    });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    if (signedIn) await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
    /* Gear and missions in this browser: what the import takes. */
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      m.updateActive((x) => {
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal" };
        const banked = {};
        for (let k = 1; k <= 40; k++) banked[`daily:${f.localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - k))}`] = 1;
        x.depot = { bought: { "frame-rope": { at: new Date(now - 3 * 864e5).toISOString(), price: 50 }, "neck-tags": { at: new Date(now - 3 * 864e5).toISOString(), price: 50 }, "face-paint-olive": { at: new Date(now - 2 * 3600e3).toISOString(), price: 50 } }, banked, drops: {} };
        return x;
      });
    });
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    await p.waitForTimeout(700);
    return { ctx, p, asked, state };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false }); };
  const part = async (p, name) => { await p.click(`[data-yours="${name}"]`); };
  /* Rows of 44 px or more, no text cut off, nothing wider than the window. */
  const layout = (p) => p.evaluate(() => {
    const small = [...document.querySelectorAll(".trading-page button, .trading-page a, .trading-page select, dialog[open] button, dialog[open] select, dialog[open] input:not([type=radio])")]
      .filter((el) => el.offsetParent && el.getBoundingClientRect().height < 44 && !el.closest(".page-title__back, .ap-tile, .glist__footnote, p"))
      .map((el) => `${el.tagName}#${el.id || el.className} ${Math.round(el.getBoundingClientRect().height)}`);
    const cut = [...document.querySelectorAll(".trading-row .glist__label, .trading-row__name, .glist__sub, .trading-card span, .item-sheet__facts dd")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.slice(0, 30));
    return { small, cut, wide: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });

  {
    const { ctx, p, asked } = await open({ signedIn: false });
    await p.waitForSelector("[data-trading-read]:not([hidden])", { timeout: 8000 }).catch(() => {});
    const read1 = await p.evaluate(() => ({ cards: [...document.querySelectorAll("[data-trading-read-list] .trading-card")].map((c) => c.textContent.replace(/\s+/g, " ").trim()), buttons: document.querySelectorAll("[data-trading-read-list] button, [data-trading-read-list] a").length, text: document.querySelector("#account-signed-out").textContent }));
    chk(await vis(p, "#account-signed-out") && !(await vis(p, "#account-signed-in")) && read1.cards.length === 3 && read1.cards[0] === "Field cap Standard Wants 40 coins Shop price 50" && !read1.buttons && !/BrassKestrel|MossyHeron/.test(read1.text), "signed out: Sign in, and what is listed for everyone to read, with no codename", JSON.stringify(read1));
    chk(asked.join() === "GET /trade/listings", "and nothing else asked of the service", asked.join(" | "));
    await shot(p, "trading-signed-out-390-light");
    chk((await p.getAttribute("#account-signed-out a", "href")) === "/you/account/?from=%2Fyou%2Ftrades%2F" || (await p.getAttribute("#account-signed-out a", "href")) === "/you/account/?from=/you/trades/", "Sign in comes back to Trades", await p.getAttribute("#account-signed-out a", "href"));
    await ctx.close();
  }
  for (const [width, theme] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]]) {
    const st = fresh();
    st.offersToMe = [{ id: "O1wwwwwwwwwwwwww", listing: "M0vvvvvvvvvvvvvv", item: "neck-tags", want: { coins: 60 }, give: { item: "band-olive" }, counter: null, state: "open", at: hoursAgo(1), handle: "MossyHeron107", rankNo: 7 }];
    st.extraCoins = 100;
    const { ctx, p, asked, state } = await open({ width, theme, state: st });
    const tag = `${width} ${theme}`;
    await p.waitForSelector(".trading-row", { timeout: 5000 }).catch(() => {});
    if (width === 390 && theme === "light") {
      const starts = asked.filter((a) => a.startsWith("POST /trade/start"));
      chk(starts.length === 1 && JSON.stringify(Object.keys(state.importBody.bought).sort()) === '["face-paint-olive","frame-rope","neck-tags"]' && state.importBody.earned.length === 40, "the first visit sends this browser's count, once: its gear and its 40 missions", starts.join(" | ").slice(0, 200));
      chk((await txt(p, "[data-trading-coins]")) === state.coins.toLocaleString("en-US") && !(await txt(p, "[data-trading-coming]")) && (await txt(p, "[data-trading-open]")) === "0" && (await txt(p, '[data-yours="offers"]')) === "Offers, 1", "your coins, nothing said of coins on the way when none are, and Offers counts the one that waits");
      chk(await vis(p, '[data-yours-panel="offers"]') && !(await vis(p, '[data-yours-panel="mine"]')) && (await p.getAttribute('[data-yours="offers"]', "aria-pressed")) === "true", "with an offer waiting for you, Yours opens on Offers");
      const cards = await p.$$eval("[data-trading-list] .trading-card", (bs) => bs.map((b) => b.textContent.replace(/\s+/g, " ").trim()));
      chk(cards.length === 4 && cards[0] === "Field cap Standard Wants 40 coins Shop price 50" && cards[1] === "Field scarf Standard Wants the rope frame Shop price 50", "each card: the thing, its grade, what is wanted, and the Shop price", JSON.stringify(cards));
      chk((await p.$$eval("[data-trading-for-you] .trading-row", (bs) => bs.map((b) => b.textContent.replace(/\s+/g, " ").trim()))).join() === "Field scarfWants your rope frameStandard. Shop price 50", "For you: the one listing that asks for something of yours", await txt(p, "[data-trading-for-you]"));
      chk(!(await vis(p, "[data-trading-filters]")), "four listings need no Find, Kind or Sort");
    }
    const got = await layout(p);
    chk(!got.small.length && !got.cut.length && !got.wide, `${tag}: rows and buttons of 44 px or more, no text cut off, no sideways scroll`, JSON.stringify(got));
    if (theme === "dark") {
      /* With a picture behind the page the body is clear, and <html> has the paper. */
      const bg = await p.evaluate(() => getComputedStyle(document.documentElement.hasAttribute("data-backdrop") ? document.documentElement : document.body).backgroundColor);
      chk(/rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/.test(bg), `${tag}: the page in Dark`, bg);
    }
    await shot(p, `trading-list-${width}-${theme}`);
    /* A listing's sheet. */
    await p.click('[data-listing="L1aaaaaaaaaaaaaa"]');
    await p.waitForSelector("#item-sheet[open]");
    /* Measured once the sheet has finished opening: mid-animation its
       buttons are drawn a little smaller than they are. */
    await p.waitForFunction(() => { const d = document.querySelector("#item-sheet"); return !!d && d.getAnimations({ subtree: true }).every((a) => a.playState !== "running" && a.playState !== "pending"); }, null, { timeout: 5000 }).catch(() => {});
    const sheetNow = () => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), price: t("[data-item-price]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`).join("|"), coin: !!d.querySelector("[data-item-ledger] svg.coin"), about: [...d.querySelectorAll("[data-item-about] p")].map((x) => x.textContent), info: !d.querySelector("[data-item-info]").hidden, by: t("[data-item-by]"), swap: d.querySelectorAll(".item-sheet__swap > span > svg").length + d.querySelectorAll(".item-sheet__swap > svg").length, state: t("[data-item-state]"), line: t("[data-item-line]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()) }; });
    if (width === 390 && theme === "light") {
      const sh = await sheetNow();
      chk(sh.name === "Field cap" && sh.meta === "" && !sh.price && sh.ledger === `Wants:40|You have:${state.coins.toLocaleString("en-US")}|Left after:${(state.coins - 40).toLocaleString("en-US")}` && sh.coin && sh.info && sh.about[0] === "Standard. Goes on your head." && sh.about[1] === "Shop price 50. Sells back for 25." && sh.by === "BrassKestrel482" && (await p.getAttribute("[data-item-by] a", "href")) === "/u/BrassKestrel482", "a listing opens the one sheet: the item, a ledger of what is wanted, your coins and what is left after, the way to the trader's page, and behind the i its grade, where it goes, the Shop price and what it sells back for", JSON.stringify(sh));
      chk(JSON.stringify(sh.buttons) === '["Trade","Make an offer","Try on","Add to wishlist"]' && sh.line === "This cannot be undone.", "Trade, Make an offer, Try on and Add to wishlist, and that a trade cannot be undone", JSON.stringify(sh));
    }
    const sheetSmall = (await layout(p)).small;
    chk(!sheetSmall.length, `${tag}: the sheet's buttons are 44 px or more`, JSON.stringify(sheetSmall));
    await shot(p, `trading-listing-${width}-${theme}`);
    if (width === 390 && theme === "light") {
      await p.click("[data-item-info]");
      const told = await p.evaluate(() => { const a = document.querySelector("[data-item-about]"); return { seen: !!a.offsetParent, exp: document.querySelector("[data-item-info]").getAttribute("aria-expanded"), one: document.querySelectorAll("dialog[open]").length }; });
      chk(told.seen && told.exp === "true" && told.one === 1, "the i shows the rest in the same sheet", JSON.stringify(told));
      await shot(p, "trading-about-390-light");
      await p.click("#item-sheet [data-act='try']");
      await p.waitForSelector("#item-sheet .item-sheet__pic--try svg", { timeout: 5000 }).catch(() => {});
      const on = await sheetNow();
      chk(on.state === "Trying on" && on.buttons.includes("Take it off") && !asked.some((a) => /offer/.test(a)), "Try on puts it on you in the sheet, and sends nothing", JSON.stringify(on));
      await p.click("#item-sheet [data-act='untry']");
      await p.click("#item-sheet [data-act='take']");
      await p.waitForTimeout(500);
      for (let i = 0; i < 80 && !asked.some((a) => a.startsWith("POST /trade/listings/L1a")); i++) await p.waitForTimeout(100);
      chk(asked.includes('POST /trade/listings/L1aaaaaaaaaaaaaa/offer {"give":{"coins":40}}'), "Trade sends the listing's own terms", asked.slice(-2).join(" | "));
      chk((await txt(p, "#trading-status")) === "Traded. The Field cap is in your items.", "the trade is said");
      const owned = await p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ownedIds((await import("/assets/js/profiles.js")).getActive()).sort());
      chk(owned.includes("head-cap"), "and the profile keeps the trade, so Your items shows it", JSON.stringify(owned));
      /* What a trade takes away leaves the stored outfit and every kit, since the header and the test read the outfit as stored (December 22, 2026). An id this browser only does not know of yet is kept: it may arrive with the next sync. */
      const left = await p.evaluate(async () => {
        const prof = await import("/assets/js/profiles.js"), sync = await import("/assets/js/social/trade-sync.js");
        const was = JSON.parse(JSON.stringify(prof.getActive()));
        prof.updateActive((q) => {
          q.depot = { ...q.depot, bought: { ...(q.depot || {}).bought, "neck-scarf": { at: "2026-11-01T00:00:00.000Z", price: 50 } } };
          q.preferences = { ...q.preferences, outfit: ["neck-scarf", "head-cap", "head-straw"], kits: [{ name: "Patrol", worn: ["neck-scarf", "head-cap"] }] };
          return q;
        });
        const at = new Date().toISOString();
        sync.fold({ started: true, trades: [{ id: "T1yyyyyyyyyyyyyy", at, handle: "MossyHeron107", in: [], out: ["neck-scarf"], coins: 40 }] });
        const now = prof.getActive().preferences, out = { outfit: now.outfit, kit: now.kits[0].worn };
        prof.updateActive((q) => { q.depot = was.depot; q.preferences = was.preferences; return q; });
        return out;
      });
      chk(JSON.stringify(left) === '{"outfit":["head-cap","head-straw"],"kit":["head-cap"]}', "a thing traded away leaves the stored outfit and the kits, and nothing else does", JSON.stringify(left));
    } else {
      await p.keyboard.press("Escape");
    }
    if (width === 390 && theme === "light") {
      await part(p, "done");
      const done = await txt(p, "[data-trading-done-rows]");
      chk(/Gave 40 coins\. Got the field cap\.With BrassKestrel482/.test(done), "Finished: what went each way, and with whom", done);
      await shot(p, "trading-finished-390-light");
    }
    /* An offer to you. */
    await part(p, "offers");
    await p.click('[data-offer="O1wwwwwwwwwwwwww"]');
    await p.waitForSelector("#item-sheet[open]");
    if (width === 390 && theme === "light") {
      const of = await sheetNow();
      chk(of.name === "An offer for your Dog tags" && /MossyHeron107$/.test(of.by) && of.price === "They offer the olive drab bandana" && of.swap === 3 && of.line === "This cannot be undone.", "an offer to you shows both things and says who offers what, in the same sheet", JSON.stringify(of));
      chk(JSON.stringify(of.buttons) === '["Accept","Ask for more","No thanks","Try on"]', "Accept, Ask for more, No thanks and Try on, two to a row", JSON.stringify(of));
    }
    await shot(p, `trading-offer-${width}-${theme}`);
    if (width === 390 && theme === "light") {
      await p.click("#item-sheet [data-act='counter']");
      await p.fill("#trading-counter-coins", "75");
      await p.click('#trading-counter-form button[type="submit"]');
      await p.waitForTimeout(400);
      await p.waitForFunction(() => /^Counter sent/.test(document.getElementById("trading-status").textContent.trim()), null, { timeout: 8000 }).catch(() => {});
      chk(asked.includes('POST /trade/offers/O1wwwwwwwwwwwwww/counter {"ask":{"coins":75}}') && /Counter sent: you ask 75 GuerillaCoin\./.test(await txt(p, "#trading-status")), "a counter, once, with coins", asked.slice(-1).join(""));
      /* A new listing. */
      await part(p, "mine");
      await p.click("#trading-new-open");
      await p.waitForSelector("#trading-new[open]");
      const opts = await p.$$eval("#trading-new-item option", (os) => os.map((o) => `${o.value}${o.disabled ? " (wait)" : ""}`));
      /* No wait on gear just received (the owner, December 13, 2026). */
      chk(opts.includes("face-paint-olive") && opts.includes("frame-rope") && !opts.some((o) => o.endsWith("(wait)")), "an item just received can be listed at once", JSON.stringify(opts));
      chk(await p.isChecked('#trading-new-form input[value="everyone"]'), "Everyone is the default");
      await p.selectOption("#trading-new-item", "frame-rope");
      await p.check('#trading-new-form input[value="friends"]');
      await p.click('#trading-new-form button[type="submit"]');
      await p.waitForTimeout(400);
      for (let i = 0; i < 80 && !asked.some((a) => a.startsWith('POST /trade/listings {"item":"frame-rope"')); i++) await p.waitForTimeout(100);
      chk(asked.some((a) => a === 'POST /trade/listings {"item":"frame-rope","want":{"coins":50},"audience":"friends"}'), "List it sends the item, the coins wanted and Friends only", asked.slice(-1).join(""));
      chk((await txt(p, "[data-trading-open]")) === "1" && /Friends can see it\. No offers yet\./.test(await txt(p, "[data-trading-mine-rows]")), "and Yours shows it, with who sees it and how many offers");
    }
    await ctx.close();
  }
  /* What Trades says when nothing is listed, true for each person; errors said inside the sheet. */
  {
    const st = fresh();
    st.started = true; st.imported = hoursAgo(72); st.coins = 300; st.listings = [];
    const newcomer = await open({ state: st });
    const say = (p) => p.waitForSelector("[data-trading-list]:not([aria-busy])", { state: "attached" }).then(() => p.evaluate(() => { const t = (s) => { const e = document.querySelector(s); return e && e.offsetParent ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { title: t("[data-trading-empty-title]"), text: t("[data-trading-empty-text]"), rows: [...document.querySelectorAll("[data-trading-empty] .glist__row")].filter((e) => e.offsetParent).map((e) => e.getAttribute("href") || "list").join(), open: !document.getElementById("trading-open").hidden }; }));
    const s0 = await say(newcomer.p);
    chk(s0.title === "Nothing is listed today" && /^You have nothing to trade yet\./.test(s0.text) && s0.rows === "/you/missions/,/you/shop/" && !s0.open, "a newcomer with nothing listed: said plainly, with Missions and Shop", JSON.stringify(s0));
    await newcomer.p.click("#trading-new-open");
    chk(await newcomer.p.evaluate(() => document.getElementById("trading-new-form").hidden && !document.querySelector("[data-new-none]").hidden && !!document.querySelector('[data-new-none] a[href="/you/shop/"]')), "List something of yours with nothing to list: the way to the Shop and Missions, never an empty menu");
    await newcomer.ctx.close();
    const st2 = { ...fresh(), started: true, imported: hoursAgo(72), coins: 300, listings: [] };
    st2.items = [{ id: "frame-rope", serial: null, gotAt: hoursAgo(48), readyAt: "", how: "import", listed: "M1xxxxxxxxxxxxxx" }, { id: "neck-tags", serial: null, gotAt: hoursAgo(48), readyAt: "", how: "import", listed: null }];
    const own = await open({ state: st2 });
    const s1 = await say(own.p);
    chk(s1.title === "Nothing is listed today" && /^Swap gear you no longer wear/.test(s1.text) && s1.rows === "list,/you/shop/", "with gear and nothing listed: what Trades is for, List something of yours, and the Shop", JSON.stringify(s1));
    st2.mine = [{ id: "M1xxxxxxxxxxxxxx", item: "frame-rope", want: { coins: 40 }, audience: "everyone", at: hoursAgo(2), offers: 0 }];
    await own.p.reload({ waitUntil: "load" });
    await own.p.waitForSelector("[data-mine]", { state: "attached" });
    const s2 = await say(own.p);
    chk(s2.title === "Nobody else is listing today" && (await own.p.$$("[data-mine]")).length === 1, "a person with a listing of their own is never told that nothing is listed", JSON.stringify(s2));
    await own.p.click("#trading-new-open");
    await own.p.check('#trading-new-form input[name="want-kind"][value="item"]');
    chk((await own.p.$eval("#trading-new-want", (e) => `${e.value}|${e.selectedOptions[0].textContent}`)) === "|Choose an item", "Another item starts with nothing chosen");
    await own.p.click('#trading-new-form button[type="submit"]');
    const err = await own.p.evaluate(() => { const e = document.querySelector("#trading-new-form [data-form-error]"); return { t: e.textContent, seen: !!e.offsetParent, role: e.getAttribute("role"), open: document.getElementById("trading-new").open }; });
    chk(err.t === "Choose the item you want for it." && err.seen && err.role === "alert" && err.open && !own.asked.some((a) => a.startsWith("POST /trade/listings")), "an error is said inside the open sheet, and nothing is sent", JSON.stringify(err));
    await own.ctx.close();
    const st3 = { ...fresh(), started: true, imported: hoursAgo(72), coins: 300, refuse: true };
    const r3 = await open({ state: st3 });
    await r3.p.waitForSelector(".trading-card");
    await r3.p.click('[data-listing="L1aaaaaaaaaaaaaa"]');
    await r3.p.click("#item-sheet [data-act='offer']");
    await r3.p.check('#trading-offer-form input[value="coins"]');
    await r3.p.fill("#trading-offer-coins", "7");
    await r3.p.click('#trading-offer-form button[type="submit"]');
    await r3.p.waitForTimeout(400);
    const ref = await r3.p.evaluate(() => { const e = document.querySelector("#trading-offer-form [data-form-error]"); return { t: e.textContent, seen: !!e.offsetParent, open: document.getElementById("item-sheet").open }; });
    chk(ref.t === "They already have that item." && ref.seen && ref.open, "the service's refusal is said inside the sheet, which stays open", JSON.stringify(ref));
    await shot(r3.p, "trading-refused-390-light");
    await r3.ctx.close();
  }
  /* A fuller market: Find, Kind and Sort. */
  for (const [width, theme] of [[390, "light"], [1440, "dark"]]) {
    const items = ["head-boonie", "neck-scarf", "frame-rope", "keyboard-form-75", "face-aviators", "band-jade", "head-cap", "neck-tags", "frame-brass"].filter((id) => T.tradable(id));
    const st = Object.assign(fresh(), { started: true, imported: hoursAgo(72), coins: 300 });
    st.listings = items.map((item, k) => ({ id: `F${k}aaaaaaaaaaaaaa`, item, serial: null, want: k % 3 === 1 ? { item: "face-paint-olive" } : { coins: 90 - k * 7 }, audience: "everyone", at: hoursAgo(k + 1), handle: "BrassKestrel482", rankNo: 4, offered: null }));
    const { ctx, p } = await open({ state: st, width, theme });
    await p.waitForSelector("[data-trading-filters]:not([hidden])", { timeout: 8000 }).catch(() => {});
    const names = () => p.$$eval("[data-trading-list] .trading-card__name", (es) => es.map((e) => e.textContent));
    const all = await names();
    const got = await layout(p);
    chk(all.length === items.length && !got.small.length && !got.cut.length && !got.wide, `${width} ${theme}: with more than a few listings, Find, Kind and Sort over the cards, nothing cut off`, JSON.stringify([all, got]));
    await shot(p, `trading-market-${width}-${theme}`);
    await p.fill("#trading-find", "FRAME"); const f = await names();
    await p.fill("#trading-find", "zzz"); const none = [await names(), await txt(p, "[data-trading-list-note]")];
    await p.fill("#trading-find", "");
    await p.selectOption("#trading-slot", "head"); const heads = await names();
    await p.selectOption("#trading-slot", "all");
    await p.selectOption("#trading-sort", "name"); const byName = await names();
    await p.selectOption("#trading-sort", "price"); const byPrice = await p.$$eval("[data-trading-list] .trading-card__want", (es) => es.map((e) => Number((/Wants (\d+) coin/.exec(e.textContent) || [0, 9999])[1])));
    chk(f.length === 2 && f.every((x) => /frame/i.test(x)) && !none[0].length && /^Nothing listed matches\./.test(none[1]) && heads.length === items.filter((i) => /^head-/.test(i)).length && byName.join() === [...all].sort((a, b) => a.localeCompare(b)).join() && byPrice.every((x, k) => !k || byPrice[k - 1] <= x), `${width}: Find by name, Kind, and Sort by name and by coins`, JSON.stringify([f, none, heads, byName, byPrice]));
    await p.selectOption("#trading-sort", "new");
    await ctx.close();
  }
  /* site.quarters.shown (put away on December 20, 2026): the room's things and pets are left out of what the page shows, counts and offers, though the service still holds them. */
  if (!QUARTERS_SHOWN) {
    const st = fresh();
    st.started = true; st.imported = hoursAgo(72); st.coins = 300;
    st.listings = [{ id: "L5eeeeeeeeeeeeee", item: "q:shelf-brass", serial: null, want: { coins: 80 }, audience: "everyone", at: hoursAgo(3), handle: "BrassKestrel482", rankNo: 4, offered: null }, { id: "L6ffffffffffffff", item: "q:animal-dog", serial: null, want: { item: "q:shelf-brass" }, audience: "everyone", at: hoursAgo(2), handle: "BrassKestrel482", rankNo: 4, offered: null }, ...st.listings.slice(0, 1)];
    st.mine = Array.from({ length: 10 }, (_, k) => ({ id: `L7gggggggggggg0${k}`, item: "q:desk-mug", want: { coins: 60 }, audience: "everyone", at: hoursAgo(5), offers: 0 }));
    st.things = [{ key: "q:desk-mug", gotAt: hoursAgo(48), readyAt: "", how: "buy", listed: "L7gggggggggggggg" }, { key: "q:animal-cat", gotAt: hoursAgo(48), readyAt: "", how: "buy", listed: null }];
    const { ctx, p } = await open({ state: st, url: "/you/trades/#list-q:animal-cat" });
    await p.waitForSelector("[data-trading-list] .trading-card", { timeout: 8000 }).catch(() => {});
    await p.waitForSelector("#trading-new[open]", { timeout: 5000 }).catch(() => {});
    const off = await p.evaluate(() => ({
      canList: !document.getElementById("trading-new-open").disabled,
      rows: [...document.querySelectorAll("[data-trading-list] .trading-card")].map((b) => b.querySelector(".trading-card__name").textContent),
      mine: [...document.querySelectorAll("[data-trading-mine-rows] .trading-row")].map((b) => b.querySelector(".trading-row__name").textContent),
      slots: [...document.querySelectorAll("#trading-slot optgroup")].map((g) => g.label),
      qSlots: [...document.querySelectorAll("#trading-slot option")].filter((o) => /^q-/.test(o.value)).length,
      wants: [...document.querySelectorAll("#trading-new-want option, #trading-new-item option")].filter((o) => /^q:/.test(o.value)).length,
      chosen: document.getElementById("trading-new-item").value,
      links: document.querySelectorAll('a[href^="/you/room"]').length,
      text: /\bfor your room\b|\bRoom\b/.test(document.querySelector("[data-trading]").textContent),
    }));
    chk(off.rows.length === 1 && off.rows[0] === "Field cap" && !off.mine.length && JSON.stringify(off.slots) === '["You","Your picture","Typing","Keyboards"]' && off.qSlots === 0 && off.wants === 0 && !/^q:/.test(off.chosen) && !off.links && !off.text && off.canList, "the room put away: Trades lists no room thing or pet (not in the open offers, not in your listings, not to list or to ask for), has no Room group in Kind, counts none toward the ten, and no link or word for the room", JSON.stringify(off));
    await ctx.close();
  }
  /* Release 302 (WQ5): a quarters thing in the Trading Post. */
  if (QUARTERS_SHOWN) {
    const st = fresh();
    st.started = true; st.imported = hoursAgo(72); st.coins = 300;
    st.listings = [{ id: "L5eeeeeeeeeeeeee", item: "q:shelf-brass", serial: null, want: { coins: 80 }, audience: "everyone", at: hoursAgo(3), handle: "BrassKestrel482", rankNo: 4, offered: null }, ...st.listings.slice(0, 1)];
    st.things = [{ key: "q:desk-mug", gotAt: hoursAgo(48), readyAt: "", how: "buy", listed: null }];
    const { ctx, p, asked } = await open({ state: st, url: "/you/trades/#list-q:desk-mug" });
    await p.waitForSelector("#trading-new[open]", { timeout: 5000 }).catch(() => {});
    const pre = await p.evaluate(() => { const sel = document.getElementById("trading-new-item"); return { value: sel.value, text: [...sel.options].map((o) => `${o.value}|${o.textContent}`) }; });
    chk(pre.value === "q:desk-mug" && pre.text.includes("q:desk-mug|Tin mug"), "List in Trades from the sheet (#list-q:desk-mug) opens the new listing with that thing chosen", JSON.stringify(pre));
    chk(await p.evaluate(() => [...document.querySelectorAll("#trading-new-want option")].some((o) => o.value === "q:shelf-brass" && o.textContent === "Brass rail shelf") && ![...document.querySelectorAll("#trading-new-want option")].some((o) => /^q:(kind|step|style)-/.test(o.value) || o.value === "q:frame-wood")), "a listing may want a quarters thing, and never a kind, a step or a style");
    await p.check('#trading-new-form input[value="coins"]').catch(() => {});
    await p.fill("#trading-new-coins", "70");
    await p.click('#trading-new-form button[type="submit"]');
    await p.waitForTimeout(400);
    for (let i = 0; i < 80 && !asked.some((a) => a.startsWith('POST /trade/listings {"item":"q:desk-mug"')); i++) await p.waitForTimeout(100);
    chk(asked.some((a) => a === 'POST /trade/listings {"item":"q:desk-mug","want":{"coins":70},"audience":"everyone"}'), "List it sends the quarters thing's key", asked.slice(-1).join(""));
    chk(/Tin mug/.test(await txt(p, "[data-trading-mine-rows]")), "and Your listings names it", await txt(p, "[data-trading-mine-rows]"));
    await p.waitForSelector("[data-trading-list] .trading-card__art svg", { timeout: 8000 }).catch(() => {});
    const rows = await p.$$eval("[data-trading-list] .trading-card", (bs) => bs.map((b) => `${b.querySelector(".trading-card__name").textContent}|${b.querySelectorAll(".trading-card__art svg").length}|${b.querySelector(".trading-card__sub").textContent}`));
    chk(rows.length === 2 && rows[0] === "Brass rail shelf|1|Rare", "a listing of a quarters thing shows its name, its drawing and its grade", JSON.stringify(rows));
    await p.click('[data-listing="L5eeeeeeeeeeeeee"]');
    await p.waitForSelector("#item-sheet[open]");
    await p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
    const sh = await p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`).join("|"), about: [...d.querySelectorAll("[data-item-about] p")].map((x) => x.textContent), info: !d.querySelector("[data-item-info]").hidden, state: t("[data-item-state]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), svg: d.querySelectorAll("[data-item-pic] svg").length }; });
    chk(sh.name === "Brass rail shelf" && /^Wants:80\|You have:/.test(sh.ledger) && sh.about[0] === "Rare. For the trophy shelf place." && JSON.stringify(sh.buttons) === '["Trade","Make an offer"]' && sh.svg === 1, "a quarters thing's listing opens the one sheet: its name, grade, price, where it goes, and its drawing", JSON.stringify(sh));
    await ctx.close();
  }
  /* Release 612b: signed in, the Shop learns who keeps the coins before
     it buys, and says so; with no answer nothing is bought, here or
     there. */
  for (const [how, over] of [["slow", { slowMs: 2500 }], ["down", { down: true }]]) {
    const st = Object.assign(fresh(), { started: true, imported: hoursAgo(72), coins: 300 }, over);
    const { ctx, p, asked } = await open({ state: st, url: "/you/shop/#item-head-cap" });
    await p.click('#item-head-cap [data-try="head-cap"]');
    await p.waitForSelector("#item-sheet[open] [data-act=buy]", { timeout: 5000 }).catch(() => {});
    await p.click("#item-sheet [data-act=buy]");
    if (how === "slow") {
      const line = await txt(p, "#item-sheet [data-item-line]");
      chk(/^Asking your account how many coins you have\. One moment\.$/.test(line) && !asked.some((a) => a.startsWith("POST /trade/buy")), "Buy, pressed before the purse is known, waits for it and says so", line);
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/shop-wait-390.png` });
      await p.waitForFunction(() => /Bought/.test(document.querySelector("#item-sheet [data-item-state]").textContent), null, { timeout: 8000 }).catch(() => {});
      chk(asked.some((a) => a === 'POST /trade/buy {"item":"head-cap"}') && /Bought/.test(await txt(p, "#item-sheet [data-item-state]")), "and then buys through the service", asked.join(" | "));
    } else {
      await p.waitForFunction(() => /Nothing was spent/.test(document.querySelector("#item-sheet [data-item-line]").textContent), null, { timeout: 8000 }).catch(() => {});
      const line = await txt(p, "#item-sheet [data-item-line]");
      const kept = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return Object.keys(m.getActive().depot.bought).sort(); });
      chk(/Try again\. Nothing was spent\.$/.test(line) && !kept.includes("head-cap") && !asked.some((a) => a.startsWith("POST /trade/buy")), "with no answer from the service nothing is bought in this browser either, and the sheet says so", JSON.stringify([line, kept]));
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/shop-down-390.png` });
    }
    await ctx.close();
  }
  /* An item that waits for a new account's days is shown so, and cannot
     be chosen; what is still to come is said beside your coins. */
  for (const width of [390, 1440]) {
    const st = Object.assign(fresh(), { started: true, imported: hoursAgo(1), coins: 1000, carried: { coins: 2000, perDay: 250, due: new Date(Date.now() + 8 * 864e5).toISOString() } });
    st.items = [{ id: "frame-brass", serial: null, gotAt: hoursAgo(72), readyAt: "", how: "import", listed: null, waits: new Date(Date.now() + 4.5 * 864e5).toISOString() }, { id: "neck-tags", serial: null, gotAt: hoursAgo(72), readyAt: "", how: "import", listed: null, waits: null }];
    const { ctx, p } = await open({ state: st, width, url: "/you/trades/#list-frame-brass" });
    await p.waitForSelector("#trading-new[open]", { timeout: 5000 }).catch(() => {});
    const o = await p.evaluate(() => { const s = document.getElementById("trading-new-item"); return { value: s.value, all: [...s.options].map((x) => `${x.textContent}|${x.disabled}`), note: document.querySelector("[data-new-note]").textContent }; });
    chk(o.value === "neck-tags" && o.all.includes("Brass frame (in 5 days)|true") && o.all.includes("Dog tags|false") && /came from your browser/.test(o.note), `${width}: an item that waits is listed with its days and cannot be chosen, and the note says why`, JSON.stringify(o));
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/trades-wait-${width}.png` });
    await p.keyboard.press("Escape");
    const way = await txt(p, "[data-trading-coming]");
    chk(/^2,000 more coins are on the way\. The last arrive by /.test(way), `${width}: what is still to come is said beside your coins`, way);
    await ctx.close();
  }
  /* Wherever the balance shows, a line says how many coins are still on
     the way and by when; with none, there is no line. */
  for (const width of [390, 1440]) {
    const due = new Date(Date.now() + 18 * 864e5);
    const day = due.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const full = `4,510 more coins are on the way. The last arrive by ${day}.`;
    const st = Object.assign(fresh(), { started: true, imported: hoursAgo(1), coins: 1000, arriving: [{ coins: 10, due: new Date(Date.now() + 2 * 864e5).toISOString(), trade: "T1zzzzzzzzzzzzzz" }], carried: { coins: 4500, perDay: 250, due: due.toISOString() } });
    const { ctx, p } = await open({ state: st, width, url: "/you/shop/" });
    await p.waitForSelector("[data-depot-coming]", { timeout: 8000 }).catch(() => {});
    chk(await txt(p, "[data-depot-balance]") === "1,000" && await txt(p, "[data-depot-coming]") === full, `${width}: the Shop says what can be spent and what is on the way`, await txt(p, "[data-depot-coming]"));
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/coming-shop-${width}.png` });
    await p.goto(`${B}/you/pay/`, { waitUntil: "load" });
    await p.waitForSelector("[data-pay-coming]", { timeout: 8000 }).catch(() => {});
    chk(await txt(p, "[data-pay-coming]") === full && await txt(p, '[data-fig="balance"]') === "1,000", `${width}: so does the Pay book, whose balance is the same figure`, await txt(p, "[data-pay-coming]"));
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/coming-pay-${width}.png` });
    /* With no runs the head shows no counts, so no line; with a run, both. */
    await p.goto(`${B}/menu/you/`, { waitUntil: "load" });
    await p.waitForSelector("[data-you-coming]", { state: "attached", timeout: 8000 }).catch(() => {});
    chk(!(await p.isVisible("[data-you-coins]")) && !(await p.isVisible("[data-you-coming]")), `${width}: with no runs the head of You shows neither the count nor the line`);
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.sessions = [{ at: new Date().toISOString(), mode: "words", wpm: 60, raw: 61, acc: 98, chars: 250, ms: 50000, layout: "qwerty" }]; x.lifetime = { ...(x.lifetime || {}), sessions: 1 }; return x; }); });
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector("[data-you-coming]:not([hidden])", { timeout: 8000 }).catch(() => {});
    chk(await p.isVisible("[data-you-coins]") && await p.isVisible("[data-you-coming]") && await txt(p, "[data-you-coins]") === "1,000" && await txt(p, "[data-you-coming]") === full, `${width}: so does the head of You`, await txt(p, "[data-you-coming]"));
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/coming-you-${width}.png` });
    await p.goto(`${B}/you/shop/`, { waitUntil: "load" });
    await p.evaluate(() => document.querySelector('[aria-controls="picture-menu"]').click());
    await p.waitForFunction(() => document.querySelector(".pm-card[data-painted] [data-pm-coming]"), null, { timeout: 5000 }).catch(() => {});
    chk(await txt(p, "[data-pm-coming]") === `4,510 more by ${day}`, `${width}: and the picture menu, in few words`, await txt(p, "[data-pm-coming]"));
    const nameLines = await p.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector(".pm-card__name")); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; });
    chk(nameLines === 1, `${width}: and the codename beside it stays on one line`, String(nameLines));
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/coming-menu-${width}.png` });
    st.carried = null; st.arriving = [];
    await p.goto(`${B}/you/shop/`, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    chk(!(await p.$("[data-depot-coming]")), `${width}: with none on the way there is no line`);
    await ctx.close();
  }
  /* The results card's coin row: the account's balance, with what the run
     earned, and what waits said as on the way. */
  {
    const { ctx, p } = await open({ url: "/privacy/" });
    const row = await p.evaluate(async () => {
      const k = await import("/assets/js/social/purse-kept.js"), t = await import("/assets/js/fx/tallies.js");
      const out = [];
      const show = (e) => { const d = document.createElement("div"); d.innerHTML = t.talliesHtml({ coins: { ...e, reasons: [] } }); return `${d.querySelector(".results__tally-n").textContent}|${d.querySelector(".results__tally-gain").textContent}`; };
      k.keepPurse(1000, { coming: null });
      out.push(show(k.earnedHere([{ id: "daily:2026-12-01", coins: 10 }, { id: "ach:x", coins: 10 }])));
      k.keepPurse(1000, { coming: { coins: 500, due: new Date(Date.now() + 9e8).toISOString() } });
      out.push(show(k.earnedHere([{ id: "daily:2026-12-01", coins: 10 }, { id: "ach:x", coins: 20 }])));
      out.push(show(k.earnedHere([{ id: "ach:y", coins: 10 }])));
      const p2 = k.keptPurse();
      out.push(`${p2.coins}|${p2.coming.coins}`);
      k.forgetPurse();
      out.push(String(k.earnedHere([{ id: "daily:2026-12-01", coins: 10 }])));
      return out;
    });
    chk(JSON.stringify(row) === '["1,020|+20","1,010|+10, +20 on the way","1,010|+10 on the way","1010|530","null"]', "the results card's coin row counts from the account's balance, and says what arrives later", JSON.stringify(row));
    await ctx.close();
  }
  /* A late addition, with its switch on: a folded profile's kept count
     and the account's own profile are each sent once, after a clean
     sync, and nothing after a sync with a question open. */
  {
    const st = Object.assign(fresh(), { started: true, imported: hoursAgo(72), coins: 300 });
    const { ctx, p, asked } = await open({ state: st, url: "/privacy/" });
    const adds = () => asked.filter((a) => a.startsWith("POST /trade/add")).map((a) => JSON.parse(a.slice(16)));
    /* The page starts it by itself, signed in (account.js). */
    await p.waitForFunction(() => document.documentElement.hasAttribute("data-signed-in"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const sync = (offers = []) => p.evaluate((o) => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { result: { failed: [], offers: o } } })), offers);
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js"), k = await import("/assets/js/social/purse-kept.js");
      m.updateActive((x) => { x.sync = { mode: "account", account: "u-1" }; return x; });
      k.keepPurse(300);
      window.dispatchEvent(new CustomEvent("gt:profile-joined", { detail: { profile: { ...structuredClone(m.getActive()), id: "p-old", sync: undefined } } }));
    });
    await sync([{ id: "x" }]);
    await p.waitForTimeout(3600);
    const early = adds().length;
    await sync();
    await p.waitForTimeout(4200);
    const got = adds();
    await sync();
    await p.waitForTimeout(3600);
    chk(early === 0 && got.length === 2 && got[0].profile === "p-old" && got[1].profile !== "p-old" && got.every((b) => b.earned.length === 40 && Object.keys(b.bought).length === 3) && adds().length === 2,
      "a late addition sends each profile's count once, after a clean sync, a folded one's too", JSON.stringify([early, got.map((b) => b.profile), adds().length]));
    /* Another tab signed somebody else in, and this one has not heard:
       nothing of this person's is sent under the other's sign-in. */
    const other = await p.evaluate(async () => {
      const k = await import("/assets/js/social/purse-kept.js"), s = JSON.parse(localStorage.getItem("tt:session.v1"));
      localStorage.removeItem("tt:trade-added.v1");
      localStorage.setItem("tt:session.v1", JSON.stringify({ ...s, user: { ...s.user, id: "u-2" } }));
      k.keepPurse(300);
      /* Who is signed in, and whose coins the open profile sees: it is in
         the first person's account, so it speaks for nobody here. */
      return [JSON.parse(localStorage.getItem("tt:session.v1")).user.id, k.uid()];
    });
    await sync();
    await p.waitForTimeout(4200);
    chk(other[0] === "u-2" && other[1] === null && adds().length === 2, "and sends nothing once the browser is signed in as somebody else", JSON.stringify([other, adds().length]));
    await ctx.close();
  }
  /* The hand-over by itself, on a page that is not Trades. */
  for (const [name, set, want] of [
    ["one profile, folded, and a clean sync", {}, 1],
    ["a sync with a failure", { failed: [{ id: "x" }] }, 0],
    ["a sync with a question open", { offers: [{ id: "x" }] }, 0],
    ["a profile that is not the account's", { local: true }, 0],
    ["two profiles in the account", { two: true }, 0],
    ["a purse this browser already knows", { kept: true }, 0],
  ]) {
    const { ctx, p, asked, state } = await open({ url: "/privacy/" });
    await p.waitForFunction(() => document.documentElement.hasAttribute("data-signed-in"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1500);
    await p.evaluate(async (o) => {
      const m = await import("/assets/js/profiles.js");
      const sync = o.local ? undefined : { mode: "account", account: "u-1" };
      m.updateActive((x) => { x.sync = sync; return x; });
      if (o.two) { const list = m.getProfiles(); m.saveProfiles([...list, { ...structuredClone(list[0]), id: "p-second", name: "Second", sync }]); }
      if (o.kept) localStorage.setItem("tt:trade-purse", JSON.stringify({ uid: "u-1", coins: 10, at: new Date().toISOString() }));
      window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: false, result: { failed: o.failed || [], offers: o.offers || [] } } }));
    }, set);
    await p.waitForTimeout(4500);
    const starts = asked.filter((x) => x.startsWith("POST /trade/start")).length;
    chk(starts === want && (!want || (state.importBody && Object.keys(state.importBody.bought).length === 3)), `gear and coins ${want ? "go to the account" : "stay here"} after ${name}`, String(starts));
    await ctx.close();
  }
  /* The kept balance: asked for again after a sync once it is old, or
     once coins on their way have come, and drawn where it shows. */
  for (const [name, kept, want] of [
    ["an hour old", { at: hoursAgo(1) }, true],
    ["a minute old", { at: new Date(Date.now() - 60e3).toISOString() }, false],
    ["a minute old with coins due since", { at: new Date(Date.now() - 60e3).toISOString(), coming: { coins: 500, due: new Date(Date.now() - 30e3).toISOString() } }, true],
  ]) {
    const st = Object.assign(fresh(), { started: true, imported: hoursAgo(72), coins: 777 });
    const { ctx, p, asked } = await open({ state: st, url: "/menu/you/" });
    await p.waitForFunction(() => document.documentElement.hasAttribute("data-signed-in"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const got = await p.evaluate(async (k) => {
      const m = await import("/assets/js/profiles.js");
      localStorage.setItem("tt:trade-purse", JSON.stringify({ uid: "u-1", coins: 300, ...k }));
      m.updateActive((x) => { x.sync = { mode: "account", account: "u-1" }; return x; });
      /* This profile's own count has gone (social/late-addition.js). */
      localStorage.setItem("tt:trade-added.v1", JSON.stringify({ "u-1": { done: [m.getActive().id], wait: {} } }));
      window.dispatchEvent(new CustomEvent("gt:synced", { detail: { result: { failed: [], offers: [] } } }));
      await new Promise((ok) => setTimeout(ok, 4500));
      return { kept: JSON.parse(localStorage.getItem("tt:trade-purse")).coins, you: (document.querySelector("[data-you-coins]") || {}).textContent };
    }, kept);
    chk(want ? got.kept !== 300 && got.you === got.kept.toLocaleString("en-US") : got.kept === 300 && got.you === "300", `a kept balance ${name} is ${want ? "the service's again after a sync, and You shows it" : "left as it is"}`, JSON.stringify([got, asked.filter((x) => /trade/.test(x)).map((x) => x.slice(0, 40))]));
    await ctx.close();
  }
  /* Somebody else signed in from another tab while this one counts: no
     count goes out, before the first answer or after it. */
  for (const when of ["before the first answer", "after it"]) {
    const { ctx, p, asked } = await open({ url: "/privacy/" });
    await p.waitForFunction(() => document.documentElement.hasAttribute("data-signed-in"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const other = () => p.evaluate(() => { const s = JSON.parse(localStorage.getItem("tt:session.v1")); s.user = { id: "u-2", handle: "OtherOtter101" }; localStorage.setItem("tt:session.v1", JSON.stringify(s)); });
    if (when === "after it") await p.route(`${API}/trade`, async (r) => { await other(); await r.fallback(); });
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.sync = { mode: "account", account: "u-1" }; return x; }); });
    if (when !== "after it") await other();
    await p.evaluate(() => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { result: { failed: [], offers: [] } } })));
    await p.waitForTimeout(4500);
    const sent = asked.filter((x) => /^(POST|PUT) \/trade/.test(x));
    chk(!sent.length && (when !== "after it" || asked.some((x) => x.startsWith("GET /trade"))), `nothing is counted under another account that signs in ${when}`, JSON.stringify(asked.filter((x) => /trade/.test(x)).map((x) => x.slice(0, 40))));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

/* Release 296 drew the limits as three figures under Your listings; the
   owner took them off the page (December 13, 2026): the limit on
   listings is in How Trades works, and nothing under the list repeats it. */
{
  const page = read("src/you-trading-post.njk");
  chk(!/<dl class="figs"[^>]*aria-label="Limits on listings"/.test(page) && !/Up to \{\{ tradingRules\.cap \}\} at once\./.test(page), "no figures and no sentence of limits under Your listings");
  chk(/Up to " \+ tradingRules\.cap \+ " open at once\./.test(page), "How Trades works names the limit on listings");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
