#!/usr/bin/env node
/* check-wishlist: the Wishlist (the owner, December 22, 2026). The
   service's own rules are tested in workers/api/test/wishlist.test.ts.

   Node, always:
     A. The rules (engine/wishlist.js): only what the Shop sells, once
        each, fifty at most, nothing owned; adding, removing, moving.
     B. The source: migration 0118, the service's five routes, the switch,
        and that what is on a list is never counted.
   Browser (BASE_URL, either build; the service is answered here):
     C. Add to wishlist in the Shop; the page in your own order, with
        what each still takes; up, down, Remove; the empty page.
     D. With accounts: the list is sent, the switch, Tell me, the count
        behind the i, the public page, and the notice.
   WISHLIST_SHOTS=<dir> saves screenshots. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "../src/assets/js/engine/wishlist.js";
import { faultsOf, readApi, settled, signedPages } from "./lib/signed-page.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, ""), SHOTS = process.env.WISHLIST_SHOTS || "";
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : `  ${String(extra).slice(0, 700)}`}`); ok ? pass++ : fail++; };

console.log("\n## A. The rules");
{
  const l = W.cleanWishes(["frame-brass", "head-boonie", "frame-brass", "frame-flare", "q:desk-mug", "nope", 4]);
  chk(l.join() === "frame-brass,head-boonie", "only what the Shop sells, once each, in order", l.join());
  chk(W.withWish(l, "frame-rope").length === 3 && W.withWish(l, "frame-brass") === l && W.withWish(l, "frame-flare") === l, "a thing goes on the end, once; nothing earned goes on");
  chk(W.moveWish(l, "head-boonie", -1).join() === "head-boonie,frame-brass" && W.moveWish(l, "head-boonie", 1) === l && W.withoutWish(l, "frame-brass").join() === "head-boonie", "one place up or down, never past an end; and off");
  chk(W.wishesOf({ preferences: { wishlist: ["frame-rope", "head-boonie"] }, depot: { bought: { "frame-rope": { at: "2026-12-01T00:00:00Z", price: 50 } } } }).join() === "head-boonie", "a thing you own is off it");
  chk(W.MAX_WISHES === 50 && W.wishesOf(null).length === 0, "fifty at most, and no profile is no list");
}
console.log("\n## B. The source");
{
  const sql = read("workers/api/migrations/0118_wishlists.sql"), src = read("workers/api/src/social/wishlist.ts"), idx = read("workers/api/src/index.ts");
  chk((sql.match(/ON DELETE CASCADE/g) || []).length === 2 && /ADD COLUMN wishes INTEGER NOT NULL DEFAULT 1/.test(sql), "migration 0118: every row goes with its account, and the notices' switch starts on");
  chk(["get", "put", "tell", "shown", "counts"].every((r) => idx.includes(`wishlist.${r}(`)), "five routes");
  chk(/COUNT_FROM = 3/.test(src) && !/handle/.test(src.slice(src.indexOf("export async function counts"), src.indexOf("export async function publicWishlist"))), "counted from three up, and no names");
  chk(/writePreference\("wishlist", list, \{ quiet: true \}\)/.test(read("src/assets/js/social/wishlist-kept.js")), "what is on a list is never counted by the analytics");
  chk(/A wishlist\./.test(read("src/privacy.md")) && existsSync(join(ROOT, "src/_includes/partials/guide/the-wishlist.md")), "the privacy page and the guide tell of it");
}

if (B && existsSync(join(SITE, "index.html"))) {
  const API = readApi(SITE);
  const S = await signedPages({ base: B, api: API, shots: SHOTS });
  const service = (over = {}) => {
    const st = { items: [], shown: true, coins: 220, ...over };
    const trade = () => ({ started: true, coins: st.coins, arriving: [], carried: null, importedAt: "2026-12-01T00:00:00Z", items: [], things: [], listings: st.listings || [], mine: [], offersToMe: [], myOffers: [], trades: [], cap: 10, offerCap: 20, cooldownHours: 0 });
    const view = () => ({ items: st.items, shown: st.shown });
    return { st, answers: {
      "GET /trade": trade, "POST /trade/earn": () => ({ coins: st.coins, credited: 0 }), "GET /wishlist": view, "GET /wishlist/counts": () => ({ counts: { "head-boonie": 12 } }),
      "PUT /wishlist": (b) => { st.items = b.items.map((item) => st.items.find((x) => x.item === item) || { item, tell: true }); return view(); },
      "POST /wishlist/tell": (b) => { st.items.find((x) => x.item === b.item).tell = b.on; return view(); },
      "POST /wishlist/shown": (b) => { st.shown = b.on; return view(); },
      ...(over.answers || {}),
    } };
  };
  const sheet = (p) => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), price: t("[data-item-price]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`).join("|"), state: t("[data-item-state]"), line: t("[data-item-line]"), about: t("[data-item-about]") || d.querySelector("[data-item-about]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => `${b.textContent.trim()}${b.getAttribute("aria-pressed") === "true" ? " on" : ""}`), icons: [...d.querySelectorAll("[data-item-buttons] .btn")].every((b) => b.querySelector("svg")) }; });
  const rows = (p) => p.$$eval(".wish-row", (ls) => ls.map((l) => `${l.id}|${l.querySelector(".wish-row__price").textContent.replace(/\s+/g, " ").trim()}|${l.querySelectorAll(".wish-row__art svg").length}`));
  console.log(`\n## C. In a browser, with accounts ${API ? "on" : "off"}`);
  {
    const { st, answers } = service();
    const { ctx, p, asked, shot } = await S.open({ url: "/you/shop/", answers, profile: { days: 22 } });
    await p.waitForSelector("#item-head-boonie [data-try], .depot-item [data-try]", { timeout: 10000 });
    await p.evaluate(() => { location.hash = "#item-head-boonie"; });
    await p.waitForSelector("#item-head-boonie [data-try]");
    await p.click("#item-head-boonie [data-try]");
    await p.waitForSelector("#item-sheet[open]"); await settled(p); await p.waitForTimeout(300);
    const s0 = await sheet(p);
    chk(s0.buttons.includes("Add to wishlist") && s0.icons, "a thing's card in the Shop has Add to wishlist, and every button its icon", JSON.stringify(s0));
    chk(API ? /12 people wish for this\./.test(s0.about) : !/wish for this/.test(s0.about), API ? "behind the i, how many wish for it" : "without accounts, no count of other people");
    await p.click("#item-sheet [data-act=wish]"); await p.waitForTimeout(200);
    chk((await sheet(p)).buttons.includes("On wishlist on"), "pressed, it says so", JSON.stringify((await sheet(p)).buttons));
    await shot("wish-card-390-light");
    if (API) chk(asked.some((a) => a === 'PUT /wishlist {"items":["head-boonie"]}'), "and the list is sent, whole", asked.join(" | "));
    await p.click("#item-sheet [data-act=wish]"); await p.waitForTimeout(150);
    chk((await sheet(p)).buttons.includes("Add to wishlist"), "pressed again, it is off");
    await ctx.close(); void st;
  }
  const list = ["head-boonie", "effect-planes", "keyboard-form-75", "frame-brass"];
  for (const [width, theme] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]]) {
    const { answers, st } = service({ items: list.map((item) => ({ item, tell: true })) });
    const { ctx, p, asked, shot } = await S.open({ url: "/you/wishlist/", answers, width, theme, profile: { days: 22, preferences: { wishlist: list } } });
    await p.waitForSelector(".wish-row"); await p.waitForFunction(() => [...document.querySelectorAll(".wish-row__art")].every((a) => a.querySelector("svg")), null, { timeout: 8000 }).catch(() => {});
    const r = await rows(p), f = await faultsOf(p, ".wish-page"), tag = `${width} px, ${theme}`;
    chk(r.length === 4 && r[0] === "head-boonie|150|" + r[0].split("|")[2] && r.every((x) => Number(x.split("|")[2]) >= 1) && /^frame-brass\|400 180 more\|/.test(r[3]), `${tag}: your things in your order, drawn, each with its price and what it still takes`, JSON.stringify(r));
    chk(!f.small.length && !f.cut.length && !f.wide, `${tag}: 44 px to press, nothing cut off, no sideways scroll`, JSON.stringify(f));
    const lines = await p.$$eval(".wish-row__name", (es) => es.map((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))));
    chk(lines.every((n) => n <= 2), `${tag}: a name stands on a line or two`, lines.join());
    await shot(`wishlist-${width}-${theme}`);
    if (width === 390 && theme === "light") {
      await p.click('[data-down="head-boonie"]'); await p.waitForTimeout(200);
      const moved = await p.evaluate(() => ({ ids: [...document.querySelectorAll(".wish-row")].map((l) => l.id), focus: document.activeElement.dataset.down, said: document.getElementById("wish-status").textContent }));
      chk(moved.ids.slice(0, 2).join() === "effect-planes,head-boonie" && moved.focus === "head-boonie" && moved.said === "Boonie hat is number 2.", "down moves it one place, keeps the focus, and says where it is", JSON.stringify(moved));
      await p.click('[data-wish="frame-brass"]'); await p.waitForSelector("#item-sheet[open]"); await settled(p); await p.waitForTimeout(200);
      const s = await sheet(p);
      chk(s.name === "Brass frame" && s.ledger === "Price:400|You have:220|You need:180 more" && JSON.stringify(s.buttons) === JSON.stringify(["Earn coins", "Try on", "Remove from wishlist", ...(API ? ["Tell me when listed on"] : [])]), "a thing on it opens the one sheet, with Remove and, with accounts, Tell me when listed", JSON.stringify(s));
      const sf = await faultsOf(p, "#item-sheet");
      chk(!sf.small.length && !sf.cut.length, "its buttons are 44 px and nothing is cut off", JSON.stringify(sf));
      await shot("wish-thing-390-light");
      if (API) {
        await p.click("#item-sheet [data-act=tell]"); await p.waitForTimeout(300);
        chk(st.items.find((x) => x.item === "frame-brass").tell === false && (await sheet(p)).buttons.includes("Tell me when listed"), "Tell me goes off with a press, and the service is told", asked.slice(-1).join());
      }
      await p.click("#item-sheet [data-act=unwish]"); await p.waitForTimeout(250);
      chk((await rows(p)).length === 3 && (await p.evaluate(() => document.getElementById("wish-status").textContent)) === "Removed: Brass frame.", "Remove takes it off, and says so");
      if (API) {
        chk(await p.isVisible("[data-wish-public]") && await p.isChecked("#wish-shown"), "Show on my public page is there, and on to begin with");
        await p.click("label:has(#wish-shown)"); await p.waitForTimeout(250);
        chk(st.shown === false && /yours alone/.test(await p.textContent("#wish-status")), "off, the service is told, and the page says so");
      } else chk(!(await p.$("[data-wish-public]")), "without accounts, no word of a public page");
      for (const id of ["effect-planes", "head-boonie", "keyboard-form-75"]) { await p.click(`[data-wish="${id}"]`); await p.waitForSelector("#item-sheet[open]"); await p.click("#item-sheet [data-act=unwish]"); await p.waitForTimeout(150); }
      chk(await p.isVisible("[data-wish-empty]") && (await p.textContent("[data-wish-empty]")).replace(/\s+/g, " ").trim() .replace("yet.O", "yet. O") === "Nothing here yet. Open the Shop", "empty, it says so and leads to the Shop");
      await shot("wishlist-empty-390-light");
    }
    await ctx.close();
  }
  if (API) {
    console.log("\n## D. What others see, and the notice");
    /* A browser that has never had a list takes the service's. */
    const a = service({ items: [{ item: "head-boonie", tell: false }] });
    const one = await S.open({ url: "/you/wishlist/", answers: a.answers, profile: { days: 5 } });
    await one.p.waitForSelector(".wish-row", { timeout: 5000 }).catch(() => {});
    chk((await rows(one.p)).length === 1 && !one.asked.some((x) => x.startsWith("PUT /wishlist")), "on a new browser, the list the service keeps comes in, and is not sent back empty", one.asked.join(" | "));
    await one.ctx.close();
    const page = { handle: "SwiftHarbor219", since: "2026-11-01", updatedAt: new Date().toISOString(), summary: { show: {} }, verified: {}, badges: [], pic: "m:head:grin:teal", wishlist: [...list, "neck-scarf"] };
    for (const [width, theme] of [[390, "light"], [1440, "dark"]]) {
      const u = await S.open({ url: "/u/SwiftHarbor219", answers: { ...service().answers, "GET /u/SwiftHarbor219": () => page }, width, theme });
      await u.p.waitForSelector("#u-wishlist:not([hidden]) .wish-tile", { timeout: 8000 }).catch(() => {});
      await u.p.waitForTimeout(500);
      const t = await u.p.evaluate(() => ({ n: document.querySelectorAll(".wish-tile").length, first: (document.querySelector(".wish-tile") || {}).textContent, href: (document.querySelector(".wish-tile a") || {}).getAttribute?.("href"), all: (document.getElementById("u-wishlist-all") || {}).textContent }));
      chk(t.n === 4 && /Boonie hat\s*150/.test(t.first.replace(/\s+/g, " ")) && t.href === "/you/shop/#item-head-boonie" && t.all === "All 5", `${width} px: a public page shows the first four, each with its price, and the rest with a press`, JSON.stringify(t));
      const f = await faultsOf(u.p, "#u-wishlist");
      chk(!f.small.length && !f.cut.length && !f.wide, `${width} px: 44 px to press, nothing cut off`, JSON.stringify(f));
      if (SHOTS) { await u.p.evaluate(() => document.getElementById("u-wishlist").scrollIntoView({ block: "center" })); await u.shot(`wish-public-${width}-${theme}`); }
      await u.ctx.close();
    }
    const notice = { id: "N1aaaaaaaaaaaaaa", kind: "wish", from: null, pic: null, at: new Date().toISOString(), seen: false, data: { item: "frame-brass", coins: 320 }, trade: "L7aaaaaaaaaaaaaa", reply: null, canReply: false };
    const prefs = { race: true, reactions: true, runs: true, duels: true, suggestions: true, posts: true, boards: true, trades: true, wishes: true };
    const i = await S.open({ url: "/you/inbox/", answers: { ...service().answers, "GET /inbox": () => ({ notices: [notice], prefs, unseen: 1 }), "POST /inbox/seen": () => ({ ok: true }) } });
    await i.p.waitForSelector("li[data-id=N1aaaaaaaaaaaaaa]", { timeout: 8000 }).catch(() => {});
    const said = (await i.p.textContent("li[data-id=N1aaaaaaaaaaaaaa]").catch(() => "") || "").replace(/\s+/g, " ");
    const at = await i.p.$eval('li[data-id="N1aaaaaaaaaaaaaa"] [data-action="open"]', (e) => e.getAttribute("href")).catch(() => "");
    chk(/From your wishlist, now listed in Trades: Brass frame\./.test(said) && /Wants 320 coins\./.test(said) && at === "/you/trades/#listing-L7aaaaaaaaaaaaaa", "the inbox says which thing is listed and for how much, and leads to the listing", `${said} ${at}`);
    await i.shot("wish-notice-390-light");
    await i.ctx.close();
  }
  chk(!S.errors.length, "no page errors", S.errors.join(" | "));
  await S.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
