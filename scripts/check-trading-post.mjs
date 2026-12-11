#!/usr/bin/env node
/* check-trading-post: the Trading Post (plans/guerrilla-theme.md, "The
   Trading Post"; plans/boards.md, "The Trading Post";
   engine/trading-post.js, social/trade-sync.js, panels/trading-post.js,
   the Worker's src/social/trading-post.ts and migration 0065).
   The service's own rules (the import, credits, purchases, a fair trade,
   an item not owned, the swap all or nothing, the cooldown, the cap,
   friends only, an id outside the catalog) are tested in workers/api/test/trading-
   post.test.ts.

   Node, always:
     A. The rules: 5 listings, 24 hours, 1 to 10,000 coins, Everyone the
        default; only catalog items tradable, the berets too; the one import keeps only
        Standard items and credits from the calendar, at the table's
        reward; a later credit only from the day before the import; a
        Unique number reads "14 of 250"; the profile's trades decide
        what is owned, add their coins, and fold as a union.
     B. The account service: migration 0065's tables, each gone with its
        account, the swap's guard (trade_log.ok CHECK (ok = 1)) written
        first in the swap's one batch, purses never below zero, the
        routes, the dispatch kind and its notification group.
     C. The site's source: the panel's markup (partials/town/panels.njk) built only with accounts, its row in
        You's Gear group with accounts only, the shared parts, the
        guide's section and the privacy paragraph only with accounts,
        What's new's entry about accounts, and no dash in their words.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no panel, no row, and no word of the Trading Post in
        the guide, the privacy page or What's new. Accounts on: all of
        them.
     The town (plans/world-town.md, phase 5b): /town/trading-post/ in
        both builds. Accounts off: the green at the shuttered stall, its
        sign's sentence, and no hall or its help. Accounts on: the hall
        and its help, and no shuttered sign.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself, with page.route):
     E. Opened at /town/trading-post/#counter (and #list-<item>). Signed out: the Sign in row and nothing asked. Signed in, first
        visit: the import sends this browser's count, once; the tiles,
        the open listings with codename and rank, Slot and Grade; a
        listing's sheet, Take it and the confirmation, then the trade in
        the profile; an offer to you with Take it, Counter and Decline,
        and a counter sent; a new listing, Everyone by default; rows of
        44 px or more, no text cut off, no horizontal scroll, and the
        page in Dark. TRADING_SHOTS=<dir> saves the owner's screenshots.
        In the town's hall: the counter says it opens the Trading Post,
        and opens it in the one sheet, signed in, with the listings; a
        listing shows in the same sheet with Back, and Back returns to
        the Trading Post, the focus on the listing.

   Usage: node scripts/check-trading-post.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-trading-post.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "../src/assets/js/engine/trading-post.js";
import * as D from "../src/assets/js/engine/depot.js";
import { KIND_GROUP, lineFor } from "../src/assets/js/social/push-rules.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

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
/* The Trading Post panel's markup: its template in the town's panels file, built only with accounts (it was a page,
   src/you-trading-post.njk, until its address redirected to /town/trading-post/). */
const tradingPanels = read("src/_includes/partials/town/panels.njk");
const tradingTemplate = () => { const a = tradingPanels.indexOf('<template data-panel="/town/trading-post/">'); return a < 0 ? "" : tradingPanels.slice(a, tradingPanels.lastIndexOf("</template>")); };
const squash = (s) => s.replace(/\s+/g, " ");
const DASH = /[–—]/;

console.log("\n## A. The rules");
{
  chk(T.LISTING_CAP === 5 && T.COOLDOWN_HOURS === 24 && T.OFFER_CAP === 10 && T.MAX_COINS === 10000 && T.DEFAULT_AUDIENCE === "everyone", "5 listings, 24 hours, 10 offers, 1 to 10,000 coins, Everyone the default");
  chk(["beret", "owner-beret", "head-beret", "Beret"].every((id) => !T.tradable(id)) && T.tradable("frame-rope") && T.tradable("head-beret-olive") && !T.tradable("nothing"), "a catalog item is tradable, the berets too; an id outside the catalog is not");
  chk(JSON.stringify(T.cleanTerms({ item: "neck-tags" })) === '{"item":"neck-tags"}' && JSON.stringify(T.cleanTerms({ coins: 30 })) === '{"coins":30}'
    && [{ coins: 0 }, { coins: 10001 }, { coins: 2.5 }, { item: "owner-beret" }, { item: "neck-tags", coins: 3 }, null].every((t) => T.cleanTerms(t) === null), "terms are one item or 1 to 10,000 coins, never both, never an item outside the catalog");
  const now = Date.parse("2026-11-24T12:00:00Z");
  const plan = T.importPlan({
    bought: { "frame-rope": { at: "2026-11-20T00:00:00Z" }, "frame-brass": { at: "2026-11-20T00:00:00Z" }, "owner-beret": {}, "neck-tags": { at: "2030-01-01T00:00:00Z" } },
    earned: ["daily:2026-11-20", "daily:2026-11-20", "weekly:2026-11-16", "daily:2099-01-01", "daily:2001-05-05", "bonus:2026"],
    drops: { "2026-11-21": { n: 12 }, "2026-11-22": { n: 99 } },
  }, now);
  chk(JSON.stringify(plan.items.map((i) => i.id)) === '["frame-rope","frame-brass","neck-tags"]' && plan.items[2].at === new Date(now).toISOString(), "the import keeps the items the Depot sells (every grade but Revolutionary, the brass frame Unique), never an id outside the catalog, and no purchase after now", JSON.stringify(plan.items));
  chk(plan.earned === 10 + 50 + 12 && plan.spent === 50 + 400 + 50 && plan.coins === 0 && plan.credits.length === 3, "each mission once at the table's reward, a drop of 5 to 25, nothing in the future or before 2025; coins never below zero", JSON.stringify(plan));
  /* Your quarters (engine/quarters.js): what they cost is spent before
     the coins carry over, at the tables' price, so the service starts
     from the coins the device showed; nothing of them is an item. */
  const qp = T.importPlan({ bought: { "q:step-2": { at: "2026-11-20T00:00:00Z", price: 1 }, "q:shelf-brass": { at: "2026-11-20T00:00:00Z" }, "q:nothing": {}, "frame-rope": { at: "2026-11-20T00:00:00Z" } }, earned: Array.from({ length: 50 }, (_, k) => `daily:${new Date(Date.UTC(2026, 9, 1 + k)).toISOString().slice(0, 10)}`) }, now);
  const qProfile = { depot: { bought: { "q:step-2": { at: "2026-11-20T00:00:00Z", price: 1 }, "q:shelf-brass": { at: "2026-11-20T00:00:00Z", price: 150 }, "frame-rope": { at: "2026-11-20T00:00:00Z", price: 50 } }, banked: Object.fromEntries(Array.from({ length: 50 }, (_, k) => [`daily:${new Date(Date.UTC(2026, 9, 1 + k)).toISOString().slice(0, 10)}`, 1])), drops: {} } };
  const devBal = D.ledgerOf(qProfile, new Date(now)).balance;
  chk(qp.spent === 250 + 150 + 50 && qp.coins === 500 - 450 && qp.coins === devBal && JSON.stringify(qp.items.map((i) => i.id)) === '["frame-rope"]' && qp.quarters.length === 2,
    "the import counts your quarters' steps and things as spent, at the tables' price, so the coins carried over are the device's", JSON.stringify({ spent: qp.spent, coins: qp.coins, devBal }));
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
  /* Release 246: a trade's coins arrive three days later, and a new
     account's import arrives as it ages. */
  chk(T.HOLD_DAYS === 3 && T.HOLD_MS === 3 * 86400000 && T.arrivesText(new Date(now + 3 * 86400000).toISOString(), now) === "Arrives in 3 days"
    && T.arrivesText(new Date(now + 3600000).toISOString(), now) === "Arrives in 1 day" && T.arrivesText(new Date(now - 1).toISOString(), now) === "",
  "a trade's coins arrive in 3 days, said as Arrives in N days");
  chk(T.importAllowance(0) === 1000 && T.importAllowance(86400000 * 2.5) === 1500 && T.IMPORT_START_COINS === 1000 && T.IMPORT_DAY_COINS === 250, "a new account's import: 1,000 at first, 250 more each day");
  chk(T.numberText(14, 250) === "14 of 250" && T.numberText(null, 250) === "" && T.numberText(300, 250) === "", "a Unique item's number reads 14 of 250, and nothing without one");
  chk(T.ready("2026-11-23T11:00:00Z", now) && !T.ready("2026-11-23T13:00:00Z", now) && T.cooldownText("2026-11-24T10:00:00Z", now) === "Just received. It can be traded in 22 hours.", "the cooldown, in hours");
  chk(T.dispatchText("offer", "Scout BrassKestrel482", "frame-rope") === "Scout BrassKestrel482 made an offer for your Rope frame."
    && T.dispatchText("counter", "Scout BrassKestrel482", "frame-rope") === "Scout BrassKestrel482 countered your offer for the Rope frame."
    && T.dispatchText("done", "", "frame-rope") === "Your trade with Someone for the Rope frame is done.", "the dispatches' words");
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
  chk(/refreshFromService\(\)/.test(read("src/assets/js/panels/depot-stock.js")) && /refreshFromService\(\)/.test(read("src/assets/js/panels/cache.js")) && /visibilitychange/.test(read("src/assets/js/panels/cache.js")), "the Depot's stock asks the service when it opens, and Your cache when it opens and when it comes back into view");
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
  chk(sw === "ALTER TABLE inbox_prefs ADD COLUMN trades INTEGER NOT NULL DEFAULT 1;", "migration 0066 adds the Trading Post switch, on, and nothing else");
  chk((src.match(/await putNotice\(/g) || []).length === 1 && (src.match(/await tradeNotice\(/g) || []).length === 4 && /if \(!\(await prefsOf\(env, to\)\)\.trades\) return;/.test(src), "every trade dispatch waits on its recipient's switch");
  chk(/data-inbox-pref="trades"/.test(read("src/you-inbox.njk")) && /turn off Trading Post under What can reach you/.test(read("src/privacy.md")), "the inbox has the switch, and the privacy page says how to turn it off");
  chk(/importPlan\(body, nowMs\)/.test(src) && /if \(await purseOf\(env, user\.id\)\) return json\(await view/.test(src), "the import is the shared rule's, once");
  chk(/creditOf\("mission", id, \{ from, nowMs \}\)/.test(src) && /forSale\(it, new Date\(nowMs\)\)/.test(src), "a credit and a purchase are checked by the shared rules");
  chk(/audience = 'everyone' OR \(SELECT COUNT\(\*\) FROM follows/.test(src) && /NOT EXISTS \(SELECT 1 FROM blocks/.test(src), "a listing is seen by everyone, or by friends only, never across a block");
  const idx = read("workers/api/src/index.ts");
  chk(['pathname === "/trade") return tradingPost.get', 'pathname === "/trade/start") return tradingPost.start', 'pathname === "/trade/earn"', 'pathname === "/trade/buy"', 'pathname === "/trade/listings") return tradingPost.list', '"/trade/listings/:id/offer"', '"/trade/offers/:id/:answer"'].every((s) => idx.includes(s)), "the routes");
  chk(/"owner_friend", "trade"[,\]]/.test(read("workers/api/src/social/inbox.ts")) && KIND_GROUP.trade === "asks", "a dispatch kind, trade, in the group Asks and friend requests");
  chk(lineFor({ kind: "trade", data: { what: "offer", item: "frame-rope" } }, "BrassKestrel482") === "BrassKestrel482 made an offer on your listing."
    && lineFor({ kind: "trade", data: { what: "done" } }, null) === "Your trade with another trader is done." && !/Rope|coin/i.test(lineFor({ kind: "trade", data: { what: "counter", item: "frame-rope" } }, "X-1")),
  "a notification says who and what, never the item or the coins");
  chk(existsSync(join(ROOT, "workers/api/test/trading-post.test.ts")), "the service's tests are there");
  /* Release 246: the coins a trade brings wait in trade_arrivals, in the
     swap's one batch, and never go straight to the purse. */
  chk(/INSERT INTO trade_arrivals/.test(swap) && !/SET coins = coins \+/.test(swap) && /HOLD_MS/.test(swap), "a trade's coins set out for the purse and arrive three days later");
  chk(/importAllowance\(await ageOf\(env, user\.id, nowMs\)\)/.test(src) && /await settle\(env, user\.id\)/.test(src), "the import is capped by the account's age, and what is due arrives before every route");
}

console.log("\n## C. The site's source");
{
  const nav = read("src/_data/navigation.js");
  const supply = nav.slice(nav.indexOf('id: "gear"'), nav.indexOf("/* The account, with accounts only. */"));
  chk(/\.\.\.\(ACCOUNTS \? \[\{ label: "Trading Post", href: "\/town\/trading-post\/"/.test(supply), "a row in You's Gear group (release 188; Play's Supply group before it), with accounts only");
  const page = tradingTemplate();
  chk(page.length > 500 && /\n\{%- if site\.accounts\.enabled %\}\n<template data-panel="\/town\/trading-post\/">/.test(tradingPanels) && /<\/template>\n\{%- endif %\}\s*$/.test(tradingPanels), "the panel's markup is built only with accounts");
  chk(/you\.title\("Trading Post"/.test(page) && /apple\.tiles\(/.test(page) && /apple\.sheet\("trading-new"/.test(page) && /apple\.confirm\("trading-confirm"/.test(page) && /apple\.empty\(/.test(page) && /you\.signedOut\(/.test(page),
    "the shared parts: the large title, tiles, the new-listing sheet, the confirmation, the empty state, and Sign in");
  /* Release 246: the page says the rule in a sentence, and lists the coins on the way. */
  chk(/Coins you receive in a trade arrive \{\{ tradingRules\.holdDays \}\} days later, and until then they cannot be spent or traded\./.test(page) && /data-trading-way-rows/.test(page) && /arrivesText\(/.test(read("src/assets/js/panels/trading-post.js")),
    "the page explains that a trade's coins arrive 3 days later, and shows each with Arrives in N days");
  chk(/value="everyone" checked/.test(page) && /value="friends"/.test(page), "a new listing is for Everyone unless Friends only is chosen");
  chk(/data-trading/.test(page) && /file: "trading-post"/.test(read("src/assets/js/pages/town-page.js")) && /definePanel\(\{ page: "\/town\/trading-post\/"/.test(read("src/assets/js/panels/trading-post.js")), "mounted by the town's page, in its sheet, from this template");
  const guide = read("src/_includes/partials/guide/supply-depot.md");
  const sec = guide.slice(guide.indexOf("## Trading Post"));
  chk(/\{% if site\.accounts\.enabled %\}\n## Trading Post/.test(guide) && /\{% endif %\}\s*$/.test(sec), "the guide's section, only with accounts");
  chk(new RegExp(`Coins you receive in a trade arrive ${T.HOLD_DAYS} days later`).test(sec) && /1,000 of those coins at first and 250 more/.test(sec), "the guide says when a trade's coins arrive, and how a new account's import arrives");
  chk(/ever sold for money/.test(sec) && /friends only/.test(sec) && !/beret/i.test(sec) && /24 hours/.test(sec) && /5 listings/.test(sec) && !DASH.test(sec), "and it says how it works, with the rules' own numbers, without a dash");
  const priv = read("src/privacy.md");
  const para = (priv.match(/\*\*The Trading Post\.\*\*[^\n]+/) || [""])[0];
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
  const page = join(SITE, "town/trading-post/index.html");
  const panelIn = (h) => /<template[^>]*data-panel="?\/town\/trading-post\/"?/.test(h);
  if (!API) {
    chk(!panelIn(existsSync(page) ? site("town/trading-post/index.html") : ""), "no Trading Post panel in the town");
    chk(!/trading-post/.test(play) && !/Trading Post/.test(guide + priv + changes), "no row, and no word of it in the guide, the privacy page or What's new");
  } else {
    chk(existsSync(page) && panelIn(site("town/trading-post/index.html")), "the town's Trading Post carries its panel's template");
    const html = existsSync(page) ? site("town/trading-post/index.html") : "";
    /* the panel's template alone: the town page holds more than one panel, each with ids of its own */
    let start = html.search(/<template[^>]*data-panel="?\/town\/trading-post\//), depth = 0, end = start;
    for (const m of start < 0 ? [] : html.slice(start).matchAll(/<template\b|<\/template>/g)) { depth += m[0] === "</template>" ? -1 : 1; end = start + m.index + m[0].length; if (depth === 0) break; }
    const ids = [...html.slice(Math.max(start, 0), end).matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
    const panelHtml = html.slice(Math.max(start, 0), end);
    chk(!/undefined|\[object/.test(panelHtml) && new RegExp(`arrive ${T.HOLD_DAYS} days later`).test(panelHtml) && new RegExp(`of ${T.LISTING_CAP} open`).test(panelHtml), "the built panel's numbers are filled in from the rules (the limits, the days a trade's coins take), none left blank or undefined");
    chk(ids.length === new Set(ids).size, "no id twice in the page, the panel's template included", ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(" "));
    chk(/href="?\/town\/trading-post\/"?/.test(play), "You's page lists it in Gear");
    chk(/Trading Post/.test(guide) && /The Trading Post\./.test(priv) && /The Trading Post/.test(changes), "the guide, the privacy page and What's new say how it works");
  }
  /* the town's Trading Post: a hall with accounts; without them, the green at the shuttered stall, whose sign says why */
  const town = join(SITE, "town/trading-post/index.html");
  const th = existsSync(town) ? site("town/trading-post/index.html") : "";
  const shut = /data-town-stall="?shut"?>Trading Post\. Trading needs an account, which this site does not offer\.</.test(th);
  if (!API) chk(!!th && shut && /data-town="?green"?[\s>]/.test(th) && !/How the Trading Post works|trading-hall-help/.test(th), "the town's Trading Post is the green at the shuttered stall, its sign saying why, with no hall", th ? "" : "not built");
  else chk(!!th && !shut && /data-town="?trading-post"?[\s>]/.test(th) && /How the Trading Post works/.test(th) && /data-town-stall="?open"?[\s>]/.test(th), "the town's Trading Post is its hall, with its help, and no shuttered sign", th ? "" : "not built");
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
    /* Release 246: one trade's coins on the way, due in two days. */
    arriving: [{ coins: 40, due: new Date(Date.now() + 2 * 86400e3 - 60e3).toISOString(), trade: "T0yyyyyyyyyyyyyy" }],
    items: [],
    listings: [
      { id: "L1aaaaaaaaaaaaaa", item: "head-cap", serial: null, want: { coins: 40 }, audience: "everyone", at: hoursAgo(5), handle: "BrassKestrel482", rankNo: 4, offered: null },
      { id: "L2bbbbbbbbbbbbbb", item: "neck-scarf", serial: null, want: { item: "frame-rope" }, audience: "everyone", at: hoursAgo(8), handle: "MossyHeron107", rankNo: 7, offered: null },
      { id: "L3cccccccccccccc", item: "band-jade", serial: null, want: { coins: 120 }, audience: "friends", at: hoursAgo(20), handle: "CopperLynx563", rankNo: 2, offered: null },
      { id: "L4dddddddddddddd", item: "look-mustache-handlebar", serial: null, want: { coins: 300 }, audience: "everyone", at: hoursAgo(30), handle: "SilentOrca902", rankNo: 11, offered: null },
    ],
    mine: [], offersToMe: [], myOffers: [], trades: [],
  });
  const viewOf = (s) => (s.started ? { started: true, cap: 5, offerCap: 10, cooldownHours: 24, coins: s.coins, holdDays: 3, arriving: s.arriving || [], carried: null, importedAt: s.imported, items: s.items, things: s.things || [], listings: s.listings, mine: s.mine, offersToMe: s.offersToMe, myOffers: s.myOffers, trades: s.trades, version: 1 } : { started: false, cap: 5, offerCap: 10, cooldownHours: 24, version: 1 });

  async function open({ signedIn = true, width = 390, theme = "light", state = fresh(), url = "/town/trading-post/#counter" } = {}) {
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
    /* the town opens the Trading Post's sheet from the address's fragment */
    if (url.startsWith("/town/") && /#(counter|list-|offer-|out-)/.test(url)) {
      await p.waitForFunction(() => document.documentElement.dataset.townReady === "1", null, { timeout: 30000 }).catch(() => {});
      await p.waitForSelector("#item-sheet[open] [data-trading]", { timeout: 15000 }).catch(() => {});
    }
    await p.waitForTimeout(700);
    return { ctx, p, asked, state };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false }); };
  /* Rows of 44 px or more, no text cut off, nothing wider than the window. */
  const layout = (p) => p.evaluate(() => {
    const small = [...document.querySelectorAll(".trading-page button, .trading-page a, .trading-page select, dialog[open] button, dialog[open] select, dialog[open] input:not([type=radio])")]
      .filter((el) => el.offsetParent && el.getBoundingClientRect().height < 44 && !el.closest(".page-title__back, .ap-tile, .glist__footnote, p"))
      .map((el) => `${el.tagName}#${el.id || el.className} ${Math.round(el.getBoundingClientRect().height)}`);
    const cut = [...document.querySelectorAll(".trading-row .glist__label, .trading-row__name, .glist__sub, .trading-facts dd")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.slice(0, 30));
    return { small, cut, wide: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });

  {
    const { ctx, p, asked } = await open({ signedIn: false });
    chk(await vis(p, "#account-signed-out") && !(await vis(p, "#trading-tiles")), "signed out: the Sign in row, and nothing of the Trading Post");
    chk(!asked.length, "and nothing asked of the service", asked.join(" | "));
    await ctx.close();
  }
  /* The town's hall (plans/world-town.md, phase 5b): its counter opens the Trading Post in the one sheet, and a listing shows in
     the same sheet with Back to the Trading Post. */
  {
    const { ctx, p } = await open({ width: 1440, url: "/town/trading-post/" });
    await p.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 }).catch(() => {});
    await p.waitForFunction(() => document.documentElement.dataset.townReady === "1", null, { timeout: 30000 }).catch(() => {});
    const arrive = await txt(p, "#town-status");
    chk(/^Trading Post: the counter\. Door to the green\. Enter goes out\.$/.test(arrive) && await p.evaluate(() => document.documentElement.dataset.townPlace === "trading-post" && /^Trading Post \|/.test(document.title)), "the town's Trading Post opens in its hall, at its door, and says so", arrive);
    await p.locator(".qworld").focus();
    await p.keyboard.press("l");
    const look = (await p.locator("[data-town-pick] .more-menu__item").allTextContents()).map((x) => x.trim());
    chk(look.length === 2 && look[0] === "Door to the green, beside you" && /^Counter, to the /.test(look[1]), "Look around lists the door and the counter", look.join(" | "));
    await p.locator('[data-look="counter"]').click();
    await p.waitForFunction(() => /^Counter\./.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    chk(await txt(p, "#town-status") === "Counter. Enter opens the Trading Post.", "walking up to the counter says it opens the Trading Post", await txt(p, "#town-status"));
    await p.keyboard.press("Enter");
    await p.waitForSelector("#item-sheet[open] [data-trading-list] .trading-row", { timeout: 15000 }).catch(() => {});
    const sh = await p.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.id, rows: document.querySelectorAll("#item-sheet [data-trading-list] .trading-row").length, sheets: document.querySelectorAll("#item-sheet").length, signedIn: !document.querySelector("#item-sheet #account-signed-in").hidden, dialogs: document.querySelectorAll("dialog[open]").length }));
    chk(sh.title === "Trading Post" && sh.focus === "item-sheet-title" && sh.rows === 4 && sh.sheets === 1 && sh.signedIn && sh.dialogs === 1, "Enter opens the one sheet on the Trading Post, signed in, with the open listings, and no second sheet on the page", JSON.stringify(sh));
    await p.locator('#item-sheet [data-listing="L1aaaaaaaaaaaaaa"]').click();
    await p.waitForTimeout(400);
    const item = await p.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, back: !document.querySelector("[data-item-back]").hidden, dialogs: document.querySelectorAll("dialog[open]").length, panel: !document.querySelector("[data-town-panel]").hidden }));
    chk(item.title === "Field cap" && item.back && item.dialogs === 1 && !item.panel, "a listing shows in the same sheet, with Back", JSON.stringify(item));
    await p.locator("[data-item-back]").click();
    const again = await p.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.dataset.listing }));
    chk(again.title === "Trading Post" && again.focus === "L1aaaaaaaaaaaaaa", "Back returns to the Trading Post, the focus on the listing", JSON.stringify(again));
    await p.keyboard.press("Escape");
    chk(await p.evaluate(() => !document.querySelector("dialog[open]") && document.activeElement.classList.contains("qworld")), "Escape closes the sheet, and the focus returns to the stage");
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
      chk(await p.evaluate(() => { const g = document.getElementById("trading-way"); const r = g && g.querySelector("[data-trading-way-rows] li"); return !!g && !g.hidden && !!r && /40/.test(r.textContent) && /From a trade/.test(r.textContent) && /Arrives in 2 days/.test(r.textContent); }),
        "Coins on the way: a trade's coins, with Arrives in 2 days");
      chk((await txt(p, "[data-trading-coins]")) === String(state.coins) && (await txt(p, "[data-trading-open]")) === "0" && (await txt(p, "[data-trading-to-me-count]")) === "1", "the tiles: the service's coins, listings, offers to you");
      const rows = await p.$$eval("[data-trading-list] .trading-row", (bs) => bs.map((b) => b.querySelector(".trading-row__name").textContent + " / " + [...b.querySelectorAll(".glist__sub")].map((s) => s.textContent.replace(/\s+/g, " ").trim()).join(" / ")));
      chk(rows.length === 4 && /^Field cap \/ Wants 40 \/ .+ BrassKestrel482$/.test(rows[0] || ""), "each listing: the item, what is wanted, the trader's rank and codename", JSON.stringify(rows));
      chk(await p.$$eval("[data-trading-list] .trading-row", (bs) => bs.every((b) => b.querySelector(".depot-grade svg") && b.querySelector(".rank-tag svg"))), "with its grade mark and the rank's insignia");
      /* Release 201 (the owner, 28 November 2026): an amount of coins shows the drawing, named GuerillaCoin, and not the word. */
      chk(await p.$$eval("[data-trading-list] .trading-row .depot-price", (ps) => ps.length > 0 && ps.every((x) => x.querySelector('svg[role="img"][aria-label="GuerillaCoin"]') && !/GuerillaCoin/.test(x.textContent))) && await p.$eval(".trading-tiles", (t) => !!t.querySelector('svg[role="img"][aria-label="GuerillaCoin"]')), "an amount of coins is the coin drawing and the number, named GuerillaCoin, never the word");
      await p.selectOption("#trading-grade", "rare");
      chk((await p.$$("[data-trading-list] .trading-row")).length === 1, "Grade filters the list (Rare: one)");
      await p.selectOption("#trading-grade", "all");
      await p.selectOption("#trading-slot", "neck");
      chk((await p.$$("[data-trading-list] .trading-row")).length === 1, "Slot filters the list (At the neck: one)");
      await p.selectOption("#trading-slot", "all");
    }
    const got = await layout(p);
    chk(!got.small.length && !got.cut.length && !got.wide, `${tag}: rows and buttons of 44 px or more, no text cut off, no sideways scroll`, JSON.stringify(got));
    if (theme === "dark") {
      const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      chk(/rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/.test(bg), `${tag}: the page in Dark`, bg);
    }
    await shot(p, `trading-list-${width}-${theme}`);
    /* A listing's sheet. */
    await p.click('[data-listing="L1aaaaaaaaaaaaaa"]');
    await p.waitForSelector("#item-sheet[open]");
    /* Measured once the sheet has finished opening: mid-animation its
       buttons are drawn a little smaller than they are. */
    await p.waitForFunction(() => { const d = document.querySelector("#item-sheet"); return !!d && d.getAnimations({ subtree: true }).every((a) => a.playState !== "running" && a.playState !== "pending"); }, null, { timeout: 5000 }).catch(() => {});
    const sheetNow = () => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), price: t("[data-item-price]"), coin: !!d.querySelector("[data-item-price] svg.coin"), where: t("[data-item-where]"), state: t("[data-item-state]"), line: t("[data-item-line]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((b) => b.textContent.trim()) }; });
    if (width === 390 && theme === "light") {
      const sh = await sheetNow();
      chk(sh.name === "Field cap" && sh.meta === "Standard" && sh.price === "40" && sh.coin && /^Goes on your head\./.test(sh.where) && sh.state === "Not yours yet" && /^.+ BrassKestrel482 lists this, for 40 GuerillaCoin\.$/.test(sh.line), "a listing opens the one sheet: the item, its grade, what is wanted as the price with the coin, where it goes, its state, the trader", JSON.stringify(sh));
      chk(JSON.stringify(sh.buttons) === '["Take it","Offer"]' && !sh.links.length, "Take it and Offer, two equal buttons", JSON.stringify(sh));
    }
    const sheetSmall = (await layout(p)).small;
    chk(!sheetSmall.length, `${tag}: the sheet's buttons are 44 px or more`, JSON.stringify(sheetSmall));
    await shot(p, `trading-listing-${width}-${theme}`);
    if (width === 390 && theme === "light") {
      await p.click("#item-sheet [data-act='take']");
      await p.waitForSelector("#trading-confirm[open]");
      chk(/^You give 40 GuerillaCoin and get the Field cap, from .+ BrassKestrel482\.$/.test(await txt(p, "#trading-confirm-line")), "Take it asks once more: both sides confirm", await txt(p, "#trading-confirm-line"));
      await p.click("#trading-confirm-yes");
      await p.waitForTimeout(500);
      chk(asked.includes('POST /trade/listings/L1aaaaaaaaaaaaaa/offer {"give":{"coins":40}}'), "and then sends the listing's own terms", asked.slice(-2).join(" | "));
      chk((await txt(p, "#trading-status")) === "Traded. The Field cap is in your cache.", "the trade is said");
      const owned = await p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ownedIds((await import("/assets/js/profiles.js")).getActive()).sort());
      chk(owned.includes("head-cap"), "and the profile keeps the trade, so Your cache shows it", JSON.stringify(owned));
    } else {
      /* Back to the Trading Post: in town the listing shares the panel's sheet, and Escape would close them both. */
      await p.locator("[data-item-back]").click();
    }
    /* An offer to you. */
    await p.click('[data-offer="O1wwwwwwwwwwwwww"]');
    await p.waitForSelector("#item-sheet[open]");
    if (width === 390 && theme === "light") {
      const of = await sheetNow();
      chk(/^.+ MossyHeron107 offers Olive drab bandana for your Dog tags\.$/.test(of.line), "an offer to you says who offers what for which item, in the same sheet", of.line);
      chk(JSON.stringify(of.buttons) === '["Take it","Decline"]' && JSON.stringify(of.links) === '["Counter"]' && of.state === "An offer to you", "Take it and Decline as the two buttons, and Counter as a plain link under them", JSON.stringify(of));
    }
    await shot(p, `trading-offer-${width}-${theme}`);
    if (width === 390 && theme === "light") {
      await p.click("#item-sheet [data-act='counter']");
      await p.fill("#trading-counter-coins", "75");
      await p.click('#trading-counter-form button[type="submit"]');
      await p.waitForTimeout(400);
      chk(asked.includes('POST /trade/offers/O1wwwwwwwwwwwwww/counter {"ask":{"coins":75}}') && /Counter sent: you ask 75 GuerillaCoin\./.test(await txt(p, "#trading-status")), "a counter, once, with coins", asked.slice(-1).join(""));
      /* A new listing. */
      await p.click("#trading-new-open");
      await p.waitForSelector("#trading-new[open]");
      const opts = await p.$$eval("#trading-new-item option", (os) => os.map((o) => `${o.value}${o.disabled ? " (wait)" : ""}`));
      chk(opts.includes("face-paint-olive (wait)") && opts.includes("frame-rope"), "an item just received waits its cooldown", JSON.stringify(opts));
      chk(await p.isChecked('#trading-new-form input[value="everyone"]'), "Everyone is the default");
      await p.selectOption("#trading-new-item", "frame-rope");
      await p.check('#trading-new-form input[value="friends"]');
      await p.click('#trading-new-form button[type="submit"]');
      await p.waitForTimeout(400);
      chk(asked.some((a) => a === 'POST /trade/listings {"item":"frame-rope","want":{"coins":50},"audience":"friends"}'), "List it sends the item, the coins wanted and Friends only", asked.slice(-1).join(""));
      chk((await txt(p, "[data-trading-open]")) === "1" && /Friends only/.test(await txt(p, "[data-trading-mine-rows]")), "and Your listings shows it");
    }
    await ctx.close();
  }
  /* Release 302 (WQ5): a quarters thing in the Trading Post. */
  {
    const st = fresh();
    st.started = true; st.imported = hoursAgo(72); st.coins = 300;
    st.listings = [{ id: "L5eeeeeeeeeeeeee", item: "q:shelf-brass", serial: null, want: { coins: 80 }, audience: "everyone", at: hoursAgo(3), handle: "BrassKestrel482", rankNo: 4, offered: null }, ...st.listings.slice(0, 1)];
    st.things = [{ key: "q:desk-mug", gotAt: hoursAgo(48), readyAt: "", how: "buy", listed: null }];
    const { ctx, p, asked } = await open({ state: st, url: "/town/trading-post/#list-q:desk-mug" });
    await p.waitForSelector("#trading-new[open]", { timeout: 5000 }).catch(() => {});
    const pre = await p.evaluate(() => { const sel = document.getElementById("trading-new-item"); return { value: sel.value, text: [...sel.options].map((o) => `${o.value}|${o.textContent}`) }; });
    chk(pre.value === "q:desk-mug" && pre.text.includes("q:desk-mug|Tin mug"), "List on the Trading Post from the sheet (#list-q:desk-mug) opens the new listing with that thing chosen", JSON.stringify(pre));
    chk(await p.evaluate(() => [...document.querySelectorAll("#trading-new-want option")].some((o) => o.value === "q:shelf-brass" && o.textContent === "Brass rail shelf") && ![...document.querySelectorAll("#trading-new-want option")].some((o) => /^q:(kind|step|style)-/.test(o.value) || o.value === "q:frame-wood")), "a listing may want a quarters thing, and never a kind, a step or a style");
    await p.check('#trading-new-form input[value="coins"]').catch(() => {});
    await p.fill("#trading-new-coins", "70");
    await p.click('#trading-new-form button[type="submit"]');
    await p.waitForTimeout(400);
    chk(asked.some((a) => a === 'POST /trade/listings {"item":"q:desk-mug","want":{"coins":70},"audience":"everyone"}'), "List it sends the quarters thing's key", asked.slice(-1).join(""));
    chk(/Tin mug/.test(await txt(p, "[data-trading-mine-rows]")), "and Your listings names it", await txt(p, "[data-trading-mine-rows]"));
    await p.waitForSelector("[data-trading-list] .trading-row .trading-row__art svg", { timeout: 8000 }).catch(() => {});
    const rows = await p.$$eval("[data-trading-list] .trading-row", (bs) => bs.map((b) => `${b.querySelector(".trading-row__name").textContent}|${b.querySelectorAll(".trading-row__art svg").length}|${(b.querySelector(".depot-grade") || {}).textContent || ""}`));
    chk(rows.length === 2 && rows[0] === "Brass rail shelf|1|Rare", "a listing of a quarters thing shows its name, its drawing and its grade", JSON.stringify(rows));
    await p.selectOption("#trading-slot", "q-furniture");
    chk((await p.$$("[data-trading-list] .trading-row")).length === 1, "the Quarters group in Slot filters to quarters things (Furniture: one)");
    await p.selectOption("#trading-slot", "head");
    chk((await p.$$("[data-trading-list] .trading-row")).length === 1, "and Head shows only the gear");
    await p.selectOption("#trading-slot", "all");
    await p.click('[data-listing="L5eeeeeeeeeeeeee"]');
    await p.waitForSelector("#item-sheet[open]");
    await p.waitForSelector("#item-sheet [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
    const sh = await p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { name: t("#item-sheet-title"), meta: t("[data-item-meta]"), price: t("[data-item-price]"), where: t("[data-item-where]"), state: t("[data-item-state]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), svg: d.querySelectorAll("[data-item-pic] svg").length }; });
    chk(sh.name === "Brass rail shelf" && sh.meta === "Rare" && sh.price === "80" && sh.where === "For the trophy shelf place." && sh.state === "Not yours yet" && JSON.stringify(sh.buttons) === '["Take it","Offer"]' && sh.svg === 1, "a quarters thing's listing opens the one sheet: its name, grade, price, where it goes, and its drawing", JSON.stringify(sh));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

/* Release 296: the limits are three figures, each named for what it counts. */
{
  const page = tradingTemplate();
  const figs = (page.match(/<dl class="figs"[^>]*>[\s\S]*?<\/dl>/) || [""])[0];
  chk(/aria-label="Limits on listings"/.test(figs) && (figs.match(/<div><dt>/g) || []).length === 3 && /\{\{ tradingRules\.cap \}\}/.test(figs) && /\{\{ tradingRules\.cooldownHours \}\}/.test(figs) && /\{\{ tradingRules\.holdDays \}\}/.test(figs), "the Trading Post's limits are three figures, from the rules and not typed in");
  chk(!/Up to \{\{ tradingRules\.cap \}\} at once\./.test(page), "and no longer a sentence under Your listings");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
