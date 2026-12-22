#!/usr/bin/env node
/* check-exchange: the gift exchange, Secret Santa in December (the owner,
   December 22, 2026). The service's own rules (the draw, the coins, the
   day, leaving, a block, too few people, two openings at once) are tested
   in workers/api/test/exchanges.test.ts.

   Node, always:
     A. The name, the figures and the draw (engine/exchange.js).
     B. The source: migration 0121, the routes, the sweep, and that nobody
        is told who another person has.
   The build with accounts off: no page, and no word of it in the guide.
   Browser (BASE_URL, accounts on; the service is answered here), light and
   dark, 390 and 1440 px:
     C. Starting one, an invitation, waiting, your person, a present
        chosen, the day, leaving, and the notices.
   EXCHANGE_SHOTS=<dir> saves screenshots. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as X from "../src/assets/js/engine/exchange.js";
import { lineFor } from "../src/assets/js/social/push-rules.js";
import { faultsOf, readApi, settled, signedPages } from "./lib/signed-page.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, ""), SHOTS = process.env.EXCHANGE_SHOTS || "";
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : `  ${String(extra).slice(0, 700)}`}`); ok ? pass++ : fail++; };

console.log("\n## A. The rules");
{
  chk(X.nameFor(X.opensAt("2026-12-24")) === "Secret Santa" && X.nameFor(X.opensAt("2027-03-14")) === "Gift exchange", "Secret Santa in December, Gift exchange the rest of the year");
  chk(X.MIN_INVITED === 3 && X.MAX_INVITED === 20 && X.MIN_PEOPLE === 3 && X.isDay("2026-12-24") && !X.isDay("2026-02-30") && !X.isDay("12/24/2026"), "3 to 20 friends, three people or more, and a real day");
  const ids = Array.from({ length: 9 }, (_, i) => `p${i}`), m = X.drawNames(ids);
  let at = "p0", steps = 0;
  do { at = m.get(at); steps++; } while (at !== "p0" && steps < 20);
  chk(steps === 9, "the names make one circle, so nobody has themselves", String(steps));
}
console.log("\n## B. The source");
{
  const sql = read("workers/api/migrations/0121_exchanges.sql"), src = read("workers/api/src/social/exchanges.ts"), idx = read("workers/api/src/index.ts");
  chk(/CREATE TABLE IF NOT EXISTS exchanges /.test(sql) && /CREATE TABLE IF NOT EXISTS exchange_people /.test(sql) && /user_id\s+TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE/.test(sql), "migration 0121: a person's row goes with their account");
  chk(["list", "start", "get", "join", "leave", "draw", "choose"].every((r) => idx.includes(`exchanges.${r}`)) && /sweepExchanges\(env, runsAt\)/.test(read("workers/api/src/sweep.ts")), "the routes, and the hourly sweep that draws and opens");
  chk(/keepApart\(env, user\.id, target\)/.test(read("workers/api/src/social/routes.ts")) && /leaveAll\(env, user\.id\)/.test(read("workers/api/src/auth/routes.ts")), "a block and a deleted account are both seen to");
  const people = src.slice(src.indexOf("people: people.filter"), src.indexOf("ready: people.filter"));
  chk(people.length > 40 && !/gives_to|item/.test(people), "what the page is told of the others says nothing of whom they have, or what they chose", people);
  chk(["invite", "drawn", "moved", "open", "off"].every((w) => / (is|are|have|invites) /.test(lineFor({ kind: "exchange", data: { what: w, name: "Secret Santa" } }, "SwiftHarbor219"))) && !/SwiftHarbor219/.test(lineFor({ kind: "exchange", data: { what: "moved" } }, null)), "the notices: an invitation names its sender, and the rest name nobody");
  chk(/\*\*A gift exchange\.\*\*/.test(read("src/privacy.md")) && existsSync(join(ROOT, "src/_includes/partials/guide/gift-exchange.md")), "the privacy page and the guide tell of it");
}
const API = existsSync(join(SITE, "index.html")) ? readApi(SITE) : null;
if (existsSync(join(SITE, "index.html")) && !API) {
  console.log("\n## The build, with accounts off");
  chk(!existsSync(join(SITE, "you/exchange/index.html")) && !/Secret Santa/.test(readFileSync(join(SITE, "you/items/index.html"), "utf8")), "no page, and no row to it");
}
if (B && API) {
  console.log("\n## C. In a browser, against a stand-in service");
  const S = await signedPages({ base: B, api: API, shots: SHOTS });
  const person = (handle, pic, joined = true) => ({ handle, pic, joined });
  const P = [person("SwiftHarbor219", "m:head:grin:teal"), person("MossyHeron107", "m:head:grin:teal:orangutan"), person("PatientTundra606", "m:head:original:own"), person("CopperLynx563", "m:head:grin:teal:chimpanzee")];
  const base = { id: "E1aaaaaaaa", name: "Secret Santa", most: 150, opensAt: "2026-12-24T12:00:00.000Z", mine: false, joined: true, by: P[0], people: P, ready: 0, count: 5, state: "open" };
  const states = {
    invited: { ...base, joined: false, people: P.map((p, i) => ({ ...p, joined: i < 2 })) },
    waiting: { ...base, mine: true, by: null, people: P.map((p, i) => ({ ...p, joined: i < 2 })) },
    person: { ...base, state: "drawn", to: { ...P[3], wishlist: ["head-boonie", "effect-planes", "keyboard-form-75", "neck-xmas-scarf"] }, present: null },
    wrapped: { ...base, state: "drawn", ready: 4, to: { ...P[3], wishlist: [] }, present: { item: "head-boonie", source: "shop", note: 0 } },
    opened: { ...base, state: "done", got: { id: "G9aaaaaa", secret: false, opened: true, item: "neck-xmas-scarf", note: 0, from: "SwiftHarbor219", guessed: 0, thanked: false, canGuess: false, paid: 0 }, gave: { item: "head-boonie", to: "CopperLynx563", chosen: false, price: 150 }, gifts: [{ item: "head-boonie", to: "CopperLynx563", from: "QuietOtter214", pic: P[3].pic }, { item: "neck-tags", to: "MossyHeron107", from: "CopperLynx563", pic: P[1].pic }, { item: "effect-planes", to: "SwiftHarbor219", from: "PatientTundra606", pic: P[0].pic }, { item: "frame-rope", to: "PatientTundra606", from: "MossyHeron107", pic: P[2].pic }] },
    off: { ...base, state: "off" },
  };
  function service(first) {
    const st = { now: first, coins: 620 };
    const trade = () => ({ started: true, coins: st.coins, arriving: [], carried: null, importedAt: "2026-12-01T00:00:00Z", items: [], things: [], listings: [], mine: [], offersToMe: [], myOffers: [], trades: [], cap: 10, offerCap: 20, cooldownHours: 0 });
    return { st, answers: {
      "GET /trade": trade, "POST /trade/earn": () => ({ coins: st.coins, credited: 0 }), "GET /wishlist/counts": () => ({ counts: {} }),
      "GET /exchanges": () => ({ exchanges: st.now ? [{ id: st.now.id, name: st.now.name, state: st.now.state, opensAt: st.now.opensAt, joined: st.now.joined }] : [] }),
      "GET /exchanges/E1aaaaaaaa": () => (st.now ? st.now : { status: 404, body: { error: "not_found", message: "That exchange is no longer here." } }),
      "GET /gifts/friends": () => ({ friends: [...P.map(({ handle, pic }) => ({ handle, pic, wished: false, why: "" })), { handle: "RedFox111", pic: null, wished: false, why: "Gifts are off" }] }),
      "POST /exchanges": () => { st.now = states.waiting; st.coins -= 150; return st.now; },
      "POST /exchanges/E1aaaaaaaa/join": () => { st.now = { ...states.invited, joined: true }; st.coins -= 150; return st.now; },
      "POST /exchanges/E1aaaaaaaa/draw": () => { st.now = states.person; return st.now; },
      "POST /exchanges/E1aaaaaaaa/give": (b) => { st.now = { ...states.wrapped, present: { item: b.item, source: b.from, note: b.note } }; return { ...st.now, trade: trade() }; },
      "POST /exchanges/E1aaaaaaaa/leave": () => { st.now = null; st.coins = 620; return { ok: true }; },
    } };
  }
  /* The words in reading order, one space between one piece and the next. */
  const page = (p) => p.evaluate(() => {
    const words = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) if (w.currentNode.parentElement.checkVisibility()) out.push(w.currentNode.data); return out.join(" ").replace(/\s+/g, " ").trim(); };
    return { title: document.getElementById("you-title").textContent.trim(), text: words(document.querySelector("[data-exchange-body]")), said: document.getElementById("exchange-status").textContent, does: [...document.querySelectorAll("[data-exchange-body] [data-do]")].map((b) => b.textContent.trim()) };
  });
  const sheet = (p) => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), price: t("[data-item-price]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`).join("|"), line: t("[data-item-line]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()) }; });
  const drawn = (p) => p.waitForFunction(() => !document.querySelector("[data-exchange-body] [data-face]") && [...document.querySelectorAll("[data-exchange-body] .wish-tile__art, [data-exchange-body] .exchange-thing")].every((e) => e.querySelector("svg")), null, { timeout: 8000 }).catch(() => {});
  const WANT = {
    invited: [/SwiftHarbor219 invites you\. Opens December 24 5 people 150 set aside until then/, ["Join", "No thanks"]],
    waiting: [/Waiting for answers Opens December 24 3 of 5 are in/, ["Draw the names", "Leave"]],
    person: [/You give to CopperLynx563 Only you know Opens December 24/, ["More from the Shop", "From your items", "Leave"]],
    wrapped: [/Your present to CopperLynx563 is wrapped\. Boonie hat Opens December 24 4 of 5 presents are in/, ["Change it", "Leave"]],
    opened: [/For you, from SwiftHarbor219 Holiday scarf\. Enjoy it\..*You chose nothing, so CopperLynx563 was given the Boonie hat, for 150/, ["See it"]],
    off: [/It is off What you set aside is back with you\./, ["Done"]],
  };
  for (const [width, theme] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]]) for (const [name, [text, does]] of Object.entries(WANT)) {
    const { answers } = service(states[name]);
    const { ctx, p, shot } = await S.open({ url: "/you/exchange/#E1aaaaaaaa", answers, width, theme, still: name === "opened" });
    await p.waitForSelector("[data-exchange-body] .act-grid", { timeout: 8000 }).catch(() => {});
    await drawn(p); await p.waitForTimeout(250);
    const v = await page(p), f = await faultsOf(p, "[data-exchange]"), tag = `${name}, ${width} px, ${theme}`;
    chk(v.title === "Secret Santa" && text.test(v.text) && JSON.stringify(v.does) === JSON.stringify(does), `${tag}: what it says, and what can be done`, JSON.stringify(v));
    chk(v.text && !f.small.length && !f.cut.length && !f.wide, `${tag}: 44 px to press, nothing cut off, no sideways scroll`, JSON.stringify(f));
    await shot(`exchange-${name}-${width}-${theme}`);
    await ctx.close();
  }
  {
    /* From nothing to a present, in one page. */
    const { answers, st } = service(null);
    const { ctx, p, asked, shot } = await S.open({ url: "/you/exchange/", answers });
    await p.waitForSelector("[data-do=start]"); await p.click("[data-do=start]"); await p.waitForSelector("#item-sheet [data-friends]"); await settled(p);
    await shot("exchange-start-390-light");
    const f = await faultsOf(p, "#item-sheet");
    chk(!f.small.length && !f.cut.length, "starting one: 44 px to press, nothing cut off", JSON.stringify(f));
    await p.click("#item-sheet [data-act=send]"); await p.waitForTimeout(150);
    chk((await sheet(p)).line === "Choose 3 friends or more." && !asked.some((a) => a === "POST /exchanges" || a.startsWith("POST /exchanges ")), "with too few friends it says so, and asks for nothing", JSON.stringify(await sheet(p)));
    await p.click("#item-sheet [data-friends]"); await p.waitForSelector("#item-sheet .gift-friend input"); await settled(p); await p.waitForTimeout(200);
    for (const b of (await p.$$("#item-sheet .gift-friend input")).slice(0, 3)) await b.check();
    chk((await sheet(p)).buttons.join() === "Invite 3" && (await p.$$("#item-sheet .gift-friend[data-off]")).length === 1, "friends are ticked, and one who cannot be asked is marked", JSON.stringify(await sheet(p)));
    await shot("exchange-friends-390-light");
    await p.click("#item-sheet [data-act=ok]"); await p.waitForSelector("#item-sheet [data-more-coins]"); await p.click("#item-sheet [data-more-coins]"); await p.click("#item-sheet [data-less]");
    const day = await p.$eval("#item-sheet [data-opens]", (e) => e.value);
    await p.click("#item-sheet [data-act=send]"); await p.waitForTimeout(500);
    chk(asked.some((a) => a === `POST /exchanges {"friends":["SwiftHarbor219","MossyHeron107","PatientTundra606"],"most":150,"opens":"${day}"}`) && /Waiting for answers/.test((await page(p)).text) && (await p.evaluate(() => location.hash)) === "#E1aaaaaaaa", "the invitations go, and the page waits for answers", asked.slice(-3).join(" | "));
    await p.click("[data-do=draw]"); await p.waitForSelector("[data-pick]"); await drawn(p);
    await p.click('[data-pick="head-boonie"]'); await p.waitForSelector("#item-sheet[open] [data-act=wrap]"); await settled(p); await p.waitForTimeout(200);
    const s = await sheet(p);
    chk(s.name === "Boonie hat for CopperLynx563?" && s.ledger === "Price:150|You set aside:150|Comes back:0" && JSON.stringify(s.buttons) === '["Wrap it","Cancel"]', "a present from their wishlist, with a ledger of its price, what you set aside and what comes back", JSON.stringify(s));
    await shot("exchange-pick-390-light");
    await p.selectOption("#item-sheet [data-gift-note]", "0"); await p.click("#item-sheet [data-act=wrap]"); await p.waitForTimeout(500);
    chk(asked.some((a) => a === 'POST /exchanges/E1aaaaaaaa/give {"item":"head-boonie","from":"shop","note":0}') && /is wrapped\. Boonie hat/.test((await page(p)).text) && !(await sheet(p)).open, "wrapped, with its note", asked.slice(-2).join(" | "));
    await p.click("[data-do=change]"); await p.click("[data-do=shop]"); await p.waitForSelector("#item-sheet [data-pick-one]"); await settled(p); await p.waitForTimeout(500);
    const prices = await p.$$eval("#item-sheet [data-pick-one]", (bs) => bs.map((b) => Number(b.querySelector("b").textContent.replace(/,/g, ""))));
    chk(prices.length > 20 && prices.every((c) => c <= 150), "the Shop's things within the most to spend, and no dearer", `${prices.length} ${Math.max(...prices)}`);
    await shot("exchange-shop-390-light");
    await p.keyboard.press("Escape"); await p.waitForTimeout(150);
    await p.click("[data-do=leave]"); await p.waitForSelector("#item-sheet [data-act=out]"); await settled(p);
    chk((await sheet(p)).name === "Leave the Secret Santa?" && !asked.some((a) => /leave/.test(a)), "leaving is asked once");
    await shot("exchange-leave-390-light");
    await p.click("#item-sheet [data-act=out]"); await p.waitForTimeout(500);
    chk(asked.some((a) => /\/leave/.test(a)) && /are back/.test((await page(p)).said) && (await page(p)).does.join() === "Start one", "and then everything is back", JSON.stringify(await page(p)));
    await ctx.close(); void st;
  }
  {
    const { answers } = service(states.invited);
    const { ctx, p, asked } = await S.open({ url: "/you/exchange/", answers });
    await p.waitForSelector("[data-exchange-body] a.glist__row"); await p.click("[data-exchange-body] a.glist__row"); await p.waitForSelector("[data-do=join]"); await p.click("[data-do=join]"); await p.waitForTimeout(600);
    chk(asked.some((a) => /\/join/.test(a)) && (await page(p)).said === "You are in. 150 coins are set aside.", "an invitation is answered from the list of them", JSON.stringify(await page(p)));
    await ctx.close();
    const prefs = { race: true, reactions: true, runs: true, duels: true, suggestions: true, posts: true, boards: true, trades: true, wishes: true, gifts: true };
    const note = (id, what, from) => ({ id, kind: "exchange", from, pic: null, at: new Date().toISOString(), seen: false, data: { what, name: "Secret Santa" }, exchange: "E1aaaaaaaa", reply: null, canReply: false });
    const i = await S.open({ url: "/you/inbox/", answers: { ...answers, "GET /inbox": () => ({ notices: [note("N1aaaaaaaaaaaaaa", "invite", "SwiftHarbor219"), note("N2aaaaaaaaaaaaaa", "moved", null), note("N3aaaaaaaaaaaaaa", "off", null)], prefs, unseen: 3 }), "POST /inbox/seen": () => ({ ok: true }) } });
    await i.p.waitForSelector("li[data-id=N3aaaaaaaaaaaaaa]", { timeout: 8000 }).catch(() => {});
    const t = await i.p.$$eval("li[data-kind=exchange]", (ls) => ls.map((l) => `${l.querySelector(".inbox__line").textContent} ${(l.querySelector("[data-action=open]") || { getAttribute: () => "" }).getAttribute("href")}`));
    chk(t.length === 3 && /SwiftHarbor219 invites you to a Secret Santa\. \/you\/exchange\/#E1aaaaaaaa/.test(t[0]) && /The names changed/.test(t[1]) && /is off/.test(t[2]) && !/#E1/.test(t[2]), "the inbox: an invitation to answer, a name that changed, and one that is off", JSON.stringify(t));
    await i.ctx.close();
    const out = await S.open({ url: "/you/exchange/", signedIn: false });
    chk(await out.p.isVisible("#account-signed-out") && !(await out.p.isVisible("#account-signed-in")), "signed out, the way to sign in, and nothing else");
    await out.ctx.close();
  }
  chk(!S.errors.length, "no page errors", S.errors.join(" | "));
  await S.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
