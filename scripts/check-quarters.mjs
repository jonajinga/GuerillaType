/* Your quarters (plans/quarters.md, phase Q1).

   Node:
     A. The drawings in the site are the approved ones: the art copy,
        the catalog and the tokens are current (scripts/quarters-art.mjs).
     B. The rules (engine/quarters.js): the steps and their prices, a
        step needs coins and its achievements, asking twice builds or
        buys once, the Depot's ledger counts every quarters purchase at
        the table's price, places hold only what is owned and belongs
        there, sync keeps every purchase from either device.
     C. The build: the page, its menu row, its help in both builds.
   Browser (BASE_URL), in the build served there, accounts on or off:
     D. /you/quarters/ in light and dark at 390 and 1280 px: no console
        error, the room drawn and named, Build the Hut works and stays.
     E. The Supply Depot sells quarters beside the gear, a section a
        place, the kinds and the styles; a thing bought there is placed in the
        room through its row's sheet, from the keyboard, and the room's
        name says so; Escape gives the focus back to the row.
     F. Reduced motion: nothing in a drawing moves.
     G. At 360 px every row, label, button and caption is one line.

   Run: node scripts/check-quarters.mjs
        BASE_URL=http://127.0.0.1:8880 node scripts/check-quarters.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../src/assets/js/engine/quarters.js";
import * as D from "../src/assets/js/engine/depot.js";
import { mergeDepot } from "../src/assets/js/engine/depot.js";
import { expected } from "./quarters-art.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let fails = 0, passes = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (ok) passes++; else fails++;
};

/* ---------------------------------------------------------------- A */
console.log("\n## A. The drawings and the catalog");
const files = await expected();
const stale = Object.entries(files).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
chk(!stale.length, "the site's drawing code, catalog and tokens are art/quarters's own, current (node scripts/quarters-art.mjs)", stale.join(", "));
/* The copy is checked current above, so its source draws the same. */
const I = await import("../art/quarters/items.mjs").catch((e) => ({ err: e }));
chk(!I.err && Q.THINGS.every((t) => I.ITEMS.some((it) => it.id === t.id && it.place === t.place)), "every thing on sale has its drawing, in its place", I.err);
chk(Q.THINGS.length >= 50 && Q.THINGS.every((t) => ["standard", "rare", "unique"].includes(t.grade)), `Standard, Rare and Unique things, all sold (D1): ${Q.THINGS.length}`);
chk(!Q.THINGS.some((t) => t.id === "desk-lamp"), "the desk lamp comes with the desk and is not sold (the owner, November 28, 2026)");
chk(!Q.THINGS.some((t) => /beret/i.test(t.id + t.name)), "no beret among quarters things");
const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/quarters-art.css"), "utf8");
chk(/prefers-reduced-motion:reduce\)\{\.qart \*\{animation:none!important\}/.test(css), "the drawings' motion stops when the device asks for less");
chk(/\.qart\{--q-ink:var\(--fg-0\);--q-paper:var\(--bg-0\)/.test(css) && /\[data-theme="dark"\]/.test(css), "ink and paper are the theme's, and a dark theme takes the dark tones");

/* ---------------------------------------------------------------- B */
console.log("\n## B. The rules");
const NOW = new Date(2026, 10, 23, 15);
const day = (n) => { const d = new Date(2026, 10, 23 - n, 10); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function practice(days = 21) {
  const p = { id: "p1", preferences: {}, daily: {}, sessions: [], achievements: [], lifetime: { sessions: 0 } };
  for (let n = days; n >= 0; n--) {
    p.daily[day(n)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
    for (let k = 0; k < 6; k++) p.sessions.unshift({ id: `s${n}_${k}`, at: new Date(2026, 10, 23 - n, 10, k).toISOString(), mode: "time", wpm: 60 + k, acc: 97, chars: 300 });
  }
  p.lifetime.sessions = p.sessions.length;
  return p;
}
const fresh = { id: "p0", preferences: {}, daily: {}, sessions: [] };
chk(Q.stepOf(fresh) === 0 && Q.nextOf(fresh, 10000) === null, "no step before the first run");
const P = practice();
chk(Q.stepOf(P) === 1, "the Tent from the first run (decision 2)");
chk(Q.STEPS.map((s) => s.coins).join() === "0,250,1000,3000,8000" && Q.STEPS.map((s) => s.trophies).join() === "1,3,4,6,8" && Q.STEPS.map((s) => s.books).join() === "3,8,14,22,30", "the steps' coins, trophies and books are the board's (decisions 2 and 4)");
const bal = D.ledgerOf(P, NOW).balance;
chk(bal >= 250, `three weeks of missions earn enough for the Hut (${bal})`);
chk(Q.build(P, bal, NOW).reason === "needs", "the Hut needs Ten days of practice, not coins alone");
const P1 = { ...P, achievements: ["days-10"] };
const b1 = Q.build(P1, bal, NOW);
chk(b1.ok && Q.stepOf(b1.profile) === 2 && D.ledgerOf(b1.profile, NOW).balance === bal - 250, "Build the Hut: 250 coins spent once, step 2");
chk(Q.build(b1.profile, D.ledgerOf(b1.profile, NOW).balance, NOW).reason === "needs", "the Bungalow waits for its practice");
chk(Q.build({ ...P, achievements: ["days-10"] }, 100, NOW).reason === "short", "too few coins: nothing is built");
const t = Q.THINGS.find((x) => x.grade === "rare");
const r1 = Q.buyThing(b1.profile, t.id, D.ledgerOf(b1.profile, NOW).balance, NOW);
const r2 = Q.buyThing(r1.profile, t.id, D.ledgerOf(r1.profile, NOW).balance, NOW);
chk(r1.ok && r2.ok && r2.reason === "owned" && D.ledgerOf(r2.profile, NOW).balance === bal - 250 - 150, "a Rare thing costs 150, and asking twice buys once");
const tamper = { ...r2.profile, depot: { ...r2.profile.depot, bought: { ...r2.profile.depot.bought, [`q:${t.id}`]: { at: "x", price: 1 } } } };
chk(D.ledgerOf(tamper, NOW).balance === bal - 400, "the price is always the table's, never the profile's");
chk(D.ownedIds(r2.profile).every((id) => !id.startsWith("q:")) && !D.ownedIds(r2.profile).length, "quarters things are not gear: the Cache and the Trading Post never see them");
const placed = { ...r2.profile, preferences: { quarters: Q.setPlace(r2.profile, t.place, t.id) } };
chk(Q.placesOf(placed)[t.place] === t.id, "a thing you own stands in its place");
const other = Q.THINGS.find((x) => x.place !== t.place);
chk(Q.setPlace(placed, t.place, other.id) === null && Q.setPlace(placed, other.place, other.id) === null, "a thing stands only in its own place, and only once owned");
chk(!Q.placesOf({ ...placed, preferences: { quarters: { places: { [other.place]: other.id } } } })[other.place], "a place naming a thing not owned shows nothing");
const A = r2.profile.depot, Bdev = { bought: { "q:step-2": { at: "2026-11-20T00:00:00.000Z", price: 250 }, "q:floor-rug-red": { at: "2026-11-21T00:00:00.000Z", price: 50 } } };
const m = mergeDepot(A, Bdev);
chk(m.bought[`q:${t.id}`] && m.bought["q:floor-rug-red"] && m.bought["q:step-2"].at === "2026-11-20T00:00:00.000Z", "sync keeps every purchase from either device, the earlier kept");
chk(Q.typedOn(P, day(0)) && !Q.typedOn(P, "2026-01-01"), "the lamp knows a day you typed");
/* Q2: kinds and styles (decisions 49 to 58). */
chk(Q.KINDS.length === 13 && Q.KINDS.filter((k) => k.grade === "rare").map((k) => k.id).sort().join() === "boat,desert,mountain,tree" && Q.KINDS.filter((k) => k.grade === "unique").length === 6
  && Q.KINDS.filter((k) => k.grade === "revolutionary").map((k) => `${k.id}:${k.earn}`).sort().join() === "airship:wpm-100,sub:streak-365" && Q.KINDS.every((k) => k.steps.length === 5), "thirteen kinds, five steps each, at the grades of decision 53, the Airship and the Submarine earned");
chk(Q.STYLES.length === 12 && Q.STYLES.every((s) => s.step >= 1 && s.step <= 5) && Q.STYLES.find((s) => s.id === "style-lighthouse-hq").earn === "days-250", "twelve styles of the field quarters' steps (decision 57)");
const K0 = { ...b1.profile, preferences: { quarters: { kind: "tree" } } };
chk(Q.kindOf(K0).id === "field" && Q.kindOf({ ...K0, achievements: ["wpm-100"], preferences: { quarters: { kind: "airship" } } }).id === "airship", "a kind not had shows the field quarters; an earned one is yours");
const balK = D.ledgerOf(b1.profile, NOW).balance;
const kb1 = Q.buyLook(b1.profile, "kind-tree", balK, NOW), kb2 = Q.buyLook(kb1.profile, "kind-tree", balK - 150, NOW);
chk(kb1.ok && kb2.reason === "owned" && D.ledgerOf(kb2.profile, NOW).balance === balK - 150 && Q.buyLook(b1.profile, "kind-airship", 9999, NOW).reason === "not-sold", "a Rare kind costs 150 once; a Revolutionary one is never sold");
const lived = { ...kb2.profile, preferences: { quarters: Q.setKind(kb2.profile, "tree") } };
chk(Q.kindOf(lived).id === "tree" && Q.stepOf(lived) === Q.stepOf(kb2.profile), "changing kind keeps every step (decision 50)");
const sb = Q.buyLook(kb2.profile, "style-treehut", 999, NOW);
const styled = { ...sb.profile, preferences: { quarters: Q.setStyle(sb.profile, 2, "style-treehut") } };
chk(sb.ok && Q.styleOf(styled, 2).id === "style-treehut" && Q.setStyle(sb.profile, 3, "style-treehut") === null && Q.styleOf({ ...styled, preferences: { quarters: { ...styled.preferences.quarters, kind: "tree" } } }, 2) === null, "a style is for its own step of the field quarters only");
chk(Q.OUTSIDE.map((p) => p.id).join() === "door,roof,yard" && Q.THINGS.some((t) => t.place === "door") && Q.THINGS.some((t) => t.id === "roof-gorilla" && t.place === "roof" && t.grade === "unique"), "Door, Roof and Yard are sold, the gorilla vane among them now that the master mark is in the site (release 194)");
const kitSite = readFileSync(join(ROOT, "src/assets/js/quarters/art/kit.js"), "utf8");
chk(/markSvg as SITE_MARK/.test(kitSite) && !/phase0\/mark/.test(kitSite), "the site's vane cuts the site's own mark (lib/og/picture.js markSvg), not the art's file");
const qp2 = (await import("../src/assets/js/engine/trading-post.js")).importPlan({ bought: { "q:kind-tree": {}, "q:style-treehut": {} } });
chk(qp2.spent === 150 + 50, "the Trading Post's import counts a kind and a style as spent too");
const qpage = readFileSync(join(ROOT, "src/assets/js/pages/quarters-page.js"), "utf8");
const dpage = readFileSync(join(ROOT, "src/assets/js/pages/depot-page.js"), "utf8");
const dq = readFileSync(join(ROOT, "src/assets/js/pages/depot-quarters.js"), "utf8");
chk(/keptPurse\(\)/.test(qpage) && /buyQuartersHere\(`\$\{PREFIX\}step-/.test(qpage) && /buyQuartersHere\(PREFIX \+ e\.key\)/.test(dq) && !/wait for a later release/.test(qpage + dpage),
  "while the Trading Post keeps an account's coins, a step, a kind, a style and a thing are bought through the account service (Q2b)");
/* The Depot sells everything for quarters beside the gear (the owner,
   November 29, 2026); Your quarters builds a step and buys nothing else,
   and the price is only ever the tables'. */
chk(!/buyQuartersLook|buyQuartersThing|data-buy-look/.test(qpage) && /buyQuartersLook/.test(dq) && /buyQuartersThing/.test(dq) && /priceOfKey\(PREFIX \+ e\.key\)/.test(dq) && !/PRICES\[/.test(dq + qpage),
  "things, kinds and styles are bought in the Depot alone, at the tables' price; Your quarters builds the steps");
const kb = { ...r2.profile, preferences: { quarters: { places: { keyboard: "kb-test" } } } };
chk(!Q.placesOf(kb, []).keyboard && Q.placesOf(kb, ["kb-test"]).keyboard === "kb-test" && Q.setPlace(kb, "keyboard", "kb-other", ["kb-test"]) === null, "the Keyboard place holds only a keyboard owned in the Depot (the owner, November 28, 2026)");

/* Q2b: your quarters on your public page (decisions 10, 11, 19, 26). */
const QP = await import("../src/assets/js/engine/quarters-public.js");
const PS = await import("../src/assets/js/engine/public-summary.js");
const pubP = { ...styled, lifetime: { sessions: 4, lastDay: "2026-11-28" }, preferences: { ...styled.preferences, quarters: { ...styled.preferences.quarters, places: { shelf: "shelf-brass", floor: "nope" } } } };
const part = QP.quartersPart(pubP);
chk(part && part.step === Q.stepOf(pubP) && part.kind === "field" && part.style === "style-treehut" && part.day === "2026-11-28" && Object.values(part.places).every((id) => typeof id === "string" && Q.thingById(id)), "the public part is the step, the kind, the style, what stands in each place and the days, as ids", JSON.stringify(part));
chk(QP.quartersPart({ preferences: {} }) === null && PS.SHOW_PARTS.includes("quarters") && PS.showOf({}).quarters === true, "no part before the tent; Show my quarters is a part, on from the start");
const sumOn = QP.withQuarters(PS.buildSummary(pubP), pubP), sumOff = QP.withQuarters(PS.buildSummary({ ...pubP, preferences: { ...pubP.preferences, publicShow: { quarters: false } } }), pubP);
chk(sumOn.quarters && !("quarters" in sumOff) && !("quarters" in PS.buildSummary(pubP)), "sent only while Show my quarters is on, and added by sync/publish.js, not by the summary every page loads");
chk(/withQuarters\(buildSummary\(p, now\), p\)/.test(readFileSync(join(ROOT, "src/assets/js/sync/publish.js"), "utf8")) && !/quarters/.test(readFileSync(join(ROOT, "src/assets/js/engine/public-summary.js"), "utf8").split("\n").filter((l) => /^import/.test(l)).join()), "the publisher adds the part; public-summary.js imports nothing of the quarters");
const youPageSrc = readFileSync(join(ROOT, "src/you-page.njk"), "utf8"), privacySrc = readFileSync(join(ROOT, "src/privacy.md"), "utf8");
chk(/Show my quarters<\/span><span class="switch"><input type="checkbox" data-pub-part="quarters">/.test(youPageSrc) && /Show my quarters, on Your public page, turns the room off/.test(privacySrc), "Your public page has the switch, and the privacy page says how to turn it off");
const routesTs = readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8"), tpTs = readFileSync(join(ROOT, "workers/api/src/social/trading-post.ts"), "utf8");
const mig74 = existsSync(join(ROOT, "workers/api/migrations/0074_trade_quarters.sql")) ? readFileSync(join(ROOT, "workers/api/migrations/0074_trade_quarters.sql"), "utf8") : "";
chk(/"quarters"\] as const/.test(routesTs) && /cleanQuarters/.test(routesTs) && /CREATE TABLE IF NOT EXISTS trade_quarters/.test(mig74) && !/DROP|ALTER/i.test(mig74.replace(/--.*$/gm, "")) && /export async function buyQuarters/.test(tpTs), "the account service checks the part, and learns quarters purchases in migration 0074 (additive)");

/* ---------------------------------------------------------------- C */
const built = existsSync(join(SITE, "you/quarters/index.html"));
let API = null;
if (existsSync(join(SITE, "index.html"))) {
  console.log("\n## C. The build");
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const mm = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  API = mm ? (mm[1] ?? mm[2] ?? mm[3]).replace(/\/$/, "") : null;
  chk(built, "Your quarters is built, at /you/quarters/");
  const unq = (s) => s.replace(/="([^"\s>]*)"/g, "=$1");
  const you = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  chk(/aria-labelledby=section-group-gear>[\s\S]*?href=\/you\/depot\/[\s\S]*?href=\/you\/cache\/[\s\S]*?href=\/you\/quarters\/[\s\S]*?Your quarters/.test(you), "You's Gear group lists Your quarters after the Supply Depot and Your cache");
  if (built) {
    const page = readFileSync(join(SITE, "you/quarters/index.html"), "utf8");
    chk(API ? /reach your other devices with your profile/.test(page) && !/stay in this browser/.test(page) : /stay in this browser/.test(page) && !/Signed in/.test(page), "the help's line about other devices only with accounts");
    if (API && existsSync(join(SITE, "u/index.html"))) {
      const u = readFileSync(join(SITE, "u/index.html"), "utf8");
      chk(/data-u-part="?quarters/.test(u) && /id="?u-quarters-art/.test(u) && /Trophy shelf/.test(u) && /Library shelf/.test(u) && existsSync(join(SITE, "assets/js/quarters/public-room.js")), "with accounts, a public page has the room, the trophy shelf and the library shelf, drawn by quarters/public-room.js");
    }
    chk(/quarters-page\.js/.test(page) && existsSync(join(SITE, "assets/js/quarters/art/room.js")) && existsSync(join(SITE, "assets/js/og/outfit.js")), "the page's script and the drawing code are served");
  }
}

/* ---------------------------------------------------------------- D-G */
if (B && built) {
  console.log(`\n## D to G. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  async function seed(p, { own = [], achievements = ["days-10"] } = {}) {
    await p.evaluate(async ({ own, achievements }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      m.updateActive((x) => {
        x.daily = {}; x.sessions = [];
        for (let n = 21; n >= 0; n--) {
          const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9);
          x.daily[f.localDayIso(d)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
          for (let k = 0; k < 6; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(Math.min(d.getTime() + k * 60000, now.getTime() - 60000 * (k + 1))).toISOString(), mode: "time", wpm: 40 + k, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 120000, layout: "qwerty" });
        }
        x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
        x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length };
        x.achievements = achievements;
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: {} };
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", quarters: { places: {} } };
        return x;
      });
    }, { own, achievements });
  }
  async function open(path, { width = 390, theme = "light", reduced = false, seedWith = {}, reseed = true } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
    await ctx.addInitScript((th) => { try { localStorage.setItem("tt:theme", th); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errors.push(`${path}: console: ${c.text().slice(0, 200)}`); });
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    if (reseed) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await seed(p, seedWith);
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }
  const stepText = (p) => p.locator("[data-quarters-step]").textContent();

  /* D. The page, light and dark, phone and computer. */
  for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
    const where = `${theme}, ${width} px`;
    const { ctx, p } = await open("/you/quarters/", { width, theme });
    await p.waitForSelector(".quarters-room__svg", { timeout: 10000 }).catch(() => {});
    const label = await p.locator(".quarters-room__svg").getAttribute("aria-label").catch(() => "");
    chk(/^Your quarters, the Tent\./.test(label || ""), `${where}: the room is drawn and named`, label);
    chk((await stepText(p)) === "Step 1 of 5: Tent", `${where}: its step under it`);
    chk(await p.locator(".quarters-outside__svg").count() === 1, `${where}: the quarters from outside`);
    const rows = await p.locator("[data-quarters-places] button").count();
    chk(rows === 9, `${where}: the nine places of the room, the desk's Keyboard among them`, rows);
    chk(await p.locator("[data-quarters-outside-list] button").count() === 5 && await p.locator('[data-look="kind"]').count() === 1, `${where}: outside, the Kind, Outside, Door, Roof and Yard rows`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    chk(over <= 0, `${where}: nothing runs off the page sideways`, over);
    if (theme === "light" && width === 390) {
      const build = p.locator("[data-quarters-build]");
      chk(!(await build.isDisabled()), "Build the Hut is ready: coins and Ten days of practice");
      await build.click();
      await p.waitForTimeout(150);
      chk((await stepText(p)) === "Step 2 of 5: Hut" && /^Built: the Hut\./.test(await p.locator("#quarters-status").textContent()), "Build the Hut: step 2, and the page says so");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector(".quarters-room__svg");
      chk((await stepText(p)) === "Step 2 of 5: Hut", "the Hut stays after a reload");
      chk(await p.locator(".quarters-room__svg svg").count() >= 1, "your own picture hangs on the wall from the Hut up");
      /* Q2: buy a kind and live in it. */
      await p.locator('[data-look="kind"]').click();
      await p.waitForTimeout(100);
      chk(await p.locator("#quarters-look[open]").count() === 1 && await p.locator('#quarters-look input[value="field"]:checked').count() === 1 && /Earned with Triple digits/.test(await p.locator("#quarters-look").textContent()), "the Kind row opens every kind: the field quarters yours, the Airship earned");
      const kinds = await p.evaluate(() => [...document.querySelectorAll("#quarters-look .quarters-look")].map((r) => {
        const l = r.querySelector(".glist__label"), cs = getComputedStyle(l);
        return { art: !!r.querySelector(".quarters-look__art svg path"), cut: cs.textOverflow === "ellipsis" || l.scrollWidth > l.clientWidth + 1 };
      }));
      chk(kinds.length === Q.KINDS.length && kinds.every((k) => k.art && !k.cut), "each kind in the sheet has a drawing of it and its whole name", JSON.stringify(kinds.filter((k) => !k.art || k.cut)));
      chk(await p.locator('#quarters-look a[href="/you/depot/#depot-sec-q-kind"]').count() === Q.KINDS.filter((k) => k.grade !== "free" && !k.earn).length, "a kind you do not own leads to the Supply Depot, which sells it");
      await p.keyboard.press("Escape");
      /* Q2 in the Depot: buy a kind there, and live in it. */
      await p.goto(`${B}/you/depot/#depot-sec-q-kind`, { waitUntil: "load" });
      await p.waitForSelector("#depot-sec-q-kind[open] #item-q-kind-tree .depot-item__art svg", { timeout: 15000 }).catch(() => {});
      chk(await p.locator("#item-q-kind-tree .depot-item__art svg").count() === 1, "the Depot's Kinds section opens from the link and draws each kind");
      await p.locator('[data-buy-q="kind-tree"]').click();
      await p.locator("#depot-q-confirm-buy").click();
      await p.waitForTimeout(150);
      chk(/^Bought: Treehouse village\./.test(await p.locator("#depot-status").textContent()), "buy the Treehouse village in the Depot", await p.locator("#depot-status").textContent());
      await p.goto(`${B}/you/quarters/`, { waitUntil: "load" });
      await p.waitForSelector(".quarters-room__svg");
      chk((await stepText(p)) === "Step 2 of 5: Tree hut", "the Hut becomes the Tree hut, every step kept");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector(".quarters-room__svg");
      chk((await stepText(p)) === "Step 2 of 5: Tree hut" && /Tree hut/.test(await p.locator(".quarters-outside__svg").getAttribute("aria-label")), "the kind stays, inside and out");
    }
    await ctx.close();
  }

  /* E. Buy in the Depot, then place it, from the keyboard. */
  {
    const { ctx, p } = await open("/you/depot/", { width: 390 });
    await p.waitForSelector("[data-depot-quarters] .depot-sec", { timeout: 10000 }).catch(() => {});
    const heads = await p.evaluate(() => ({ group: (document.getElementById("depot-quarters-h") || {}).textContent, secs: [...document.querySelectorAll("[data-depot-quarters] .depot-sec__title")].map((h) => h.textContent), state: [...document.querySelectorAll("[data-depot-quarters] .depot-sec__state")].map((h) => h.textContent), sheet: !!document.getElementById("depot-quarters") }));
    const places = [...Q.PLACES, ...Q.OUTSIDE].filter((pl) => Q.THINGS.some((t) => t.place === pl.id)).map((pl) => pl.name);
    chk(heads.group === "Quarters" && JSON.stringify(heads.secs) === JSON.stringify(["Kinds", "Styles", ...places]) && !heads.sheet, "the Supply Depot sells quarters under Quarters, beside the Gear: Kinds, Styles and a section a place, with no sheet of their own", JSON.stringify(heads));
    const sold = Q.THINGS.filter((t) => t.place === "shelf").length;
    chk(heads.state[2] === `${sold} on sale`, "each section counts what is on sale in it, from the data", heads.state[2]);
    for (const sec of ["shelf", "roof"]) await p.click(`#depot-sec-q-${sec} > summary`);
    await p.waitForSelector("#item-q-shelf-bamboo .depot-item__art svg", { timeout: 15000 }).catch(() => {});
    await p.waitForSelector("#item-q-roof-gorilla .depot-item__art svg", { timeout: 15000 }).catch(() => {});
    chk(await p.locator("#item-q-shelf-bamboo .depot-item__art svg").count() === 1, "each quarters card draws its thing as its section opens");
    chk(await p.locator("#item-q-roof-gorilla .depot-item__art svg mask").count() >= 1 && await p.locator('[data-buy-q="roof-gorilla"]').count() === 1, "the gorilla weather vane is sold, cut from the site's own mark");
    const before = Number((await p.locator("[data-depot-balance]").textContent()).replace(/,/g, ""));
    await p.locator('[data-buy-q="shelf-bamboo"]').click();
    await p.waitForSelector("#depot-q-confirm [data-depot-q-confirm-art] svg", { timeout: 5000 }).catch(() => {});
    chk(/^Standard\. For the trophy shelf place\./.test(await p.locator("#depot-q-confirm-meta").textContent()) && await p.locator("#depot-q-confirm [data-depot-q-confirm-art] svg").count() === 1, "Buy asks once more, with the thing drawn larger and its grade");
    await p.locator("#depot-q-confirm-buy").click();
    await p.waitForTimeout(150);
    const after = Number((await p.locator("[data-depot-balance]").textContent()).replace(/,/g, ""));
    chk(after === before - 50 && /^Bought: bamboo shelf\./.test(await p.locator("#depot-status").textContent()) && await p.locator("#item-q-shelf-bamboo[data-owned]").count() === 1, "buying the Bamboo shelf spends 50 and marks it owned", `${before} ${after}`);
    await p.goto(`${B}/you/quarters/`, { waitUntil: "load" });
    await p.waitForSelector(".quarters-room__svg");
    const row = p.locator('[data-place="shelf"]');
    await row.focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    chk(await p.locator("#quarters-sheet[open]").count() === 1, "Enter on the Trophy shelf row opens its sheet");
    const radio = p.locator('#quarters-sheet input[value="shelf-bamboo"]');
    chk(await radio.count() === 1, "the sheet offers the shelf you own");
    await radio.focus();
    await p.keyboard.press("Space");
    await p.waitForTimeout(150);
    const lab = await p.locator(".quarters-room__svg").getAttribute("aria-label");
    chk(/In it: bamboo shelf\./.test(lab) && (await p.locator('[data-place="shelf"] .glist__value').textContent()) === "Bamboo shelf", "placed: the room and the row say so", lab);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.dataset.place === "shelf"), "Escape gives the focus back to the row");
    /* Every control has a name a screen reader can say. */
    const unnamed = await p.evaluate(() => [...document.querySelectorAll("main button, main a, main input")].filter((e) => e.offsetParent || e.closest("dialog[open]")).filter((e) => {
      const n = (e.getAttribute("aria-label") || (e.labels && e.labels[0] && e.labels[0].textContent) || e.textContent || "").trim();
      return !n;
    }).map((e) => e.outerHTML.slice(0, 80)));
    chk(!unnamed.length, "every control on the page has a name", unnamed.join(" | "));
    await ctx.close();
  }

  /* F. Reduced motion. */
  {
    const { ctx, p } = await open("/you/quarters/", { width: 1280, reduced: true, seedWith: { own: ["q:wall-pennants", "q:floor-stove"] } });
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-quarters.js"); m.placeThing("wall", "wall-pennants"); m.placeThing("floor", "floor-stove"); });
    await p.waitForTimeout(200);
    const moving = await p.evaluate(() => [...document.querySelectorAll(".qart *")].filter((e) => getComputedStyle(e).animationName !== "none").length);
    const loops = await p.evaluate(() => document.querySelectorAll(".qart .sway, .qart .flicker").length);
    chk(loops > 0 && moving === 0, `with reduced motion nothing moves (${loops} looping parts drawn, ${moving} moving)`);
    await ctx.close();
  }

  /* G. One line at 360 px. */
  {
    const { ctx, p } = await open("/you/quarters/", { width: 360, seedWith: { own: ["q:wall-wheel"] } });
    await p.waitForSelector(".quarters-room__svg");
    const wrapped = await p.evaluate(() => {
      const els = [...document.querySelectorAll("main .glist__label, main .glist__value, main .btn, main figcaption, main .you-title, main h1, main h2")].filter((e) => e.offsetParent);
      /* The lines of an element's text: its text nodes' boxes, a new
         line wherever one starts more than half a line below the last. */
      return els.filter((e) => {
        const fs = parseFloat(getComputedStyle(e).fontSize) || 16;
        const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        const tops = [];
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
          if (!n.textContent.trim()) continue;
          const r = document.createRange(); r.selectNodeContents(n);
          for (const x of r.getClientRects()) if (x.width > 1) tops.push(x.top);
        }
        tops.sort((a, b) => a - b);
        return tops.some((t, i) => i && t - tops[i - 1] > fs * 0.5);
      }).map((e) => e.textContent.trim().slice(0, 60));
    });
    chk(!wrapped.length, "at 360 px every label, value, button and caption is one line", wrapped.join(" | "));
    await ctx.close();
  }

  chk(!errors.length, "no page or console errors", errors.slice(0, 5).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks D to G are skipped)");

console.log(`\n${fails ? "FAIL" : "PASS"}: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
