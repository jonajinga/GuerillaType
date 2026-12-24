#!/usr/bin/env node
/* check-gifts: giving a thing to a friend, and secret presents (the owner,
   December 22, 2026). The service's own rules are tested in
   workers/api/test/gifts.test.ts.

   Node, always:
     A. The notes and the figures (engine/gifts.js), what a gift does to
        the profile (engine/depot.js), and that it is never sold back.
     B. The source: migration 0117, the routes, the switch, and that no
        notification names who gave a present.
   The build with accounts off: nothing of gifts in the guide.
   Browser (BASE_URL, accounts on; the service is answered here):
     C. Give to a friend from Your items, Buy for a friend in the Shop and
        Give on a friend's page: who, the question, and what is sent.
     D. The inbox: a present opened, with and without motion, a guess,
        thanks; and Finished in Trades, with Show my name.
   GIFTS_SHOTS=<dir> saves screenshots. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GIFT_NOTES, GET_DAY, GIVE_DAY, isGiftNote, noteText } from "../src/assets/js/engine/gifts.js";
import { cleanTrade, owns, sellable } from "../src/assets/js/engine/depot.js";
import { lineFor } from "../src/assets/js/social/push-rules.js";
import { faultsOf, readApi, settled, signedPages } from "./lib/signed-page.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, ""), SHOTS = process.env.GIFTS_SHOTS || "";
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : `  ${String(extra).slice(0, 700)}`}`); ok ? pass++ : fail++; };

console.log("\n## A. The rules");
{
  chk(GIFT_NOTES[0] === "Enjoy it." && GIFT_NOTES.every((t) => /^[A-Z][A-Za-z ]+\.$/.test(t)) && isGiftNote(0) && !isGiftNote(GIFT_NOTES.length) && !isGiftNote("0") && noteText(99) === "", "what may be said is the site's own short notes, by their place", GIFT_NOTES.join(" "));
  chk(GIVE_DAY === 3 && GET_DAY === 5, "three given a day, five received");
  const p = { depot: { bought: {}, trades: { "gift-abcd-b": { at: "2026-12-20T10:00:00Z", in: ["head-boonie"], out: [], coins: 0, handle: "SwiftHarbor219", gift: "got" } } } };
  chk(owns(p, "head-boonie") && sellable(p, "head-boonie", new Date("2026-12-25")).reason === "gift", "a gift is yours, and is never sold back");
  chk(cleanTrade("gift-abcd-a", { at: "x", out: ["head-boonie"], gift: "given" }).gift === "given" && !("gift" in cleanTrade("abcd", { at: "x", gift: "other" })), "the profile keeps which way a gift went");
}
console.log("\n## B. The source");
{
  const sql = read("workers/api/migrations/0117_gifts.sql"), src = read("workers/api/src/social/gifts.ts"), idx = read("workers/api/src/index.ts");
  chk(/CHECK \(ok = 1\)/.test(sql) && /from_id\s+TEXT REFERENCES users\(id\) ON DELETE SET NULL/.test(sql) && /to_id\s+TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE/.test(sql) && /ADD COLUMN gifts INTEGER NOT NULL DEFAULT 1/.test(sql), "migration 0117: checked as it is written, kept by its receiver, gone with them, and the switch on to begin with");
  chk(/gifts\.give\(/.test(idx) && /gifts\.friends\(/.test(idx) && /gifts\.list\(/.test(idx) && ["open", "guess", "thanks", "name"].every((w) => idx.includes(`"/gifts/:id/${w}"`) && idx.includes(`gifts.${w}(`)), "the routes");
  chk(lineFor({ kind: "gift", data: {} }, "BrassKestrel482") === "A friend gave you a present." && /n\.kind === "gift"\) return null/.test(read("workers/api/src/push/send.ts")), "no notification says who gave a present");
  chk(/env\.DB\.batch\(stmts\)/.test(src) && /AND claim = \?2 AND paid = 0/.test(src), "given in one batch, and received once");
  chk(/\*\*Gifts\.\*\*/.test(read("src/privacy.md")) && existsSync(join(ROOT, "src/_includes/partials/guide/gifts.md")), "the privacy page and the guide tell of it");
}

const API = existsSync(join(SITE, "index.html")) ? readApi(SITE) : null;
if (existsSync(join(SITE, "index.html")) && !API) {
  console.log("\n## The build, with accounts off");
  const g = join(SITE, "guide/all/index.html");
  chk(!existsSync(g) || !/Give to a friend/.test(readFileSync(g, "utf8")), "no word of giving in the guide");
}
if (B && API) {
  const S = await signedPages({ base: B, api: API, shots: SHOTS });
  const now = new Date().toISOString();
  const FRIENDS = [{ handle: "SwiftHarbor219", pic: "m:head:grin:teal", wished: true, why: "" }, { handle: "PatientTundra606", pic: "m:head:original:own", wished: false, why: "" }, { handle: "MossyHeron107", pic: "m:head:grin:teal:orangutan", wished: false, why: "Has one" }, { handle: "CopperLynx563", pic: "m:head:grin:teal:chimpanzee", wished: false, why: "Gifts are off" }];
  const prefs = { race: true, reactions: true, runs: true, duels: true, suggestions: true, posts: true, boards: true, trades: true, wishes: true, gifts: true };
  function service(over = {}) {
    const st = { coins: 620, items: (over.own || []).map((id) => ({ id, serial: null, gotAt: "2026-12-10T00:00:00Z", readyAt: "", how: "buy", listed: null })), trades: over.trades || [], refuse: null };
    const trade = () => ({ started: true, coins: st.coins, arriving: [], carried: null, importedAt: "2026-12-01T00:00:00Z", items: st.items, things: [], listings: [], mine: [], offersToMe: [], myOffers: [], trades: st.trades, cap: 10, offerCap: 20, cooldownHours: 0 });
    return { st, trade, answers: {
      "GET /trade": trade, "POST /trade/earn": () => ({ coins: st.coins, credited: 0 }), "GET /wishlist": () => ({ items: [], shown: true }), "GET /wishlist/counts": () => ({ counts: {} }),
      "GET /gifts/friends": () => ({ friends: over.friends || FRIENDS }),
      "POST /gifts": (b) => {
        if (st.refuse) return { status: 409, body: st.refuse };
        if (b.from === "shop") st.coins -= 150; else st.items = st.items.filter((x) => x.id !== b.item);
        st.trades = [{ id: "gift-G1aaaaaa-a", at: now, handle: b.to, in: [], out: b.from === "shop" ? [] : [b.item], coins: b.from === "shop" ? -150 : 0, gift: "given", gid: "G1aaaaaa", item: b.item, secret: !!b.secret, named: !b.secret, opened: false }, ...st.trades];
        return { ...trade(), given: "G1aaaaaa" };
      },
      ...(over.answers ? over.answers(st, trade) : {}),
    } };
  }
  const sheet = (p) => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), price: t("[data-item-price]"), ledger: [...d.querySelectorAll("[data-item-ledger]:not([hidden]) .ledger__row")].map((r) => `${r.querySelector("dt").textContent}:${r.querySelector("dd").textContent.trim()}`).join("|"), state: t("[data-item-state]"), line: t("[data-item-line]"), friends: [...d.querySelectorAll(".gift-friend")].map((f) => `${f.tagName === "BUTTON" ? "" : "off "}${f.querySelector(".glist__label").textContent}${f.querySelector(".gift-wished") ? " wished" : ""}`), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), present: !!d.querySelector(".present"), lid: (() => { const l = d.querySelector(".present__lid"); return !!l && getComputedStyle(l).display !== "none"; })() }; });
  const fine = async (p, what) => { const f = await faultsOf(p, "#item-sheet"); chk(!f.small.length && !f.cut.length, `${what}: 44 px to press, and nothing cut off`, JSON.stringify(f)); };

  console.log("\n## C. Giving");
  for (const [width, theme] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]]) {
    const tag = `${width} px, ${theme}`, { answers, st } = service({ own: ["head-boonie", "frame-rope"] });
    const { ctx, p, asked, shot } = await S.open({ url: "/you/items/", answers, width, theme, profile: { own: ["head-boonie", "frame-rope"] } });
    await p.waitForSelector('[data-more="head-boonie"]'); await p.click('[data-more="head-boonie"]'); await p.waitForSelector("#item-sheet[open]"); await settled(p);
    const s0 = await sheet(p);
    if (width === 390 && theme === "light") chk(JSON.stringify(s0.buttons) === '["Wear it","Give to a friend","Sell for 75","List in Trades"]', "a thing you own: Wear it, Give to a friend, Sell, List in Trades", JSON.stringify(s0));
    await fine(p, `${tag}, a thing you own`); await shot(`give-1-${width}-${theme}`);
    await p.click("#item-sheet [data-act=gift]"); await p.waitForSelector("#item-sheet .gift-friend"); await settled(p); await p.waitForTimeout(300);
    const s1 = await sheet(p);
    chk(s1.name === "Give the Boonie hat" && JSON.stringify(s1.friends) === '["SwiftHarbor219 wished","PatientTundra606","off MossyHeron107Has one","off CopperLynx563Gifts are off"]', `${tag}: your friends, the one who wishes for it first, and why one cannot be given it before any press`, JSON.stringify(s1.friends));
    await fine(p, `${tag}, the friends`); await shot(`give-2-${width}-${theme}`);
    await p.click("#item-sheet button.gift-friend"); await p.waitForSelector("[data-gift-note]"); await settled(p); await p.waitForTimeout(400);
    const s2 = await sheet(p);
    chk(s2.name === "Give it to SwiftHarbor219?" && s2.line === "This cannot be undone." && JSON.stringify(s2.buttons) === '["Give it","Cancel"]' && !asked.some((a) => a.startsWith("POST /gifts")), `${tag}: asked once, plainly, and nothing is sent yet`, JSON.stringify(s2));
    await fine(p, `${tag}, the question`); await shot(`give-3-${width}-${theme}`);
    if (width === 390) {
      await p.selectOption("[data-gift-note]", "0");
      if (theme === "dark") { await p.click("label:has([data-gift-secret])"); await p.waitForTimeout(300); chk((await sheet(p)).present, "sent secretly, the thing is shown wrapped"); await shot("secret-1-390-dark"); }
      await p.click("#item-sheet [data-act=give]"); await p.waitForFunction(() => /Given|on its way/.test(document.getElementById("item-sheet-title").textContent), null, { timeout: 5000 }).catch(() => {});
      const s3 = await sheet(p), want = `POST /gifts {"to":"SwiftHarbor219","item":"head-boonie","from":"mine","note":0,"secret":${theme === "dark"}}`;
      chk(asked.filter((a) => a.startsWith("POST /gifts")).join() === want, `${tag}: given once, with the note`, asked.filter((a) => /gifts/.test(a)).join(" | "));
      chk(theme === "dark" ? s3.name === "It is on its way" && /secret friend/.test(s3.line) : s3.name === "Given to SwiftHarbor219", `${tag}: and it says so`, JSON.stringify(s3));
      await shot(`given-${width}-${theme}`);
      await p.click("#item-sheet [data-act=done]"); await p.waitForTimeout(200);
      chk(!(await p.$('[data-more="head-boonie"]')), `${tag}: it leaves your items`);
    }
    await ctx.close(); void st;
  }
  {
    const { answers, st } = service();
    const { ctx, p, asked, shot } = await S.open({ url: "/you/shop/", answers });
    await p.waitForSelector(".depot-item [data-try]"); await p.waitForTimeout(600);
    await p.evaluate(() => { location.hash = "#item-head-boonie"; }); await p.waitForSelector("#item-head-boonie [data-try]"); await p.click("#item-head-boonie [data-try]"); await p.waitForSelector("#item-sheet[open]"); await settled(p);
    chk(JSON.stringify((await sheet(p)).buttons) === '["Buy","Try on","Add to wishlist"]' && !(await p.isVisible("#item-sheet [data-act=gift]")), "in the Shop: Buy, Try on and Add to wishlist, and Buy for a friend out of sight", JSON.stringify((await sheet(p)).buttons));
    await shot("card-shop-390-light");
    await p.click("#item-sheet [data-item-info]");
    chk(await p.$eval("#item-sheet [data-item-about] [data-act=gift]", (b) => b.textContent.trim() === "Buy for a friend" && b.getBoundingClientRect().height >= 44), "behind the i: Buy for a friend, a 44 px target");
    await shot("card-shop-i-390-light");
    await p.click("#item-sheet [data-act=gift]"); await p.waitForSelector("#item-sheet button.gift-friend"); await p.click("#item-sheet button.gift-friend"); await p.waitForSelector("[data-gift-note]"); await settled(p); await p.waitForTimeout(300);
    const s = await sheet(p);
    chk(s.name === "Buy it for SwiftHarbor219?" && s.ledger === "Price:150|You have:620|Left after:470" && s.buttons[0] === "Buy and give", "the question says the price and the coins left after", JSON.stringify(s));
    await shot("give-4-390-light");
    st.refuse = { error: "give_day", message: "You can give 3 things a day. Try again in 5 hours." };
    await p.click("#item-sheet [data-act=give]"); await p.waitForTimeout(400);
    chk((await sheet(p)).line === "You can give 3 things a day. Try again in 5 hours." && (await sheet(p)).open, "a refusal is said in the sheet, in the service's own words", JSON.stringify(await sheet(p)));
    await p.click("#item-sheet [data-act=close]");
    st.refuse = null;
    await p.click("#item-head-boonie [data-try]"); await p.waitForSelector("#item-sheet[open]"); await p.click("#item-sheet [data-item-info]"); await p.waitForSelector("#item-sheet [data-act=gift]"); await p.click("#item-sheet [data-act=gift]"); await p.waitForSelector("#item-sheet button.gift-friend"); await p.click("#item-sheet button.gift-friend"); await p.waitForSelector("[data-gift-note]"); await p.click("#item-sheet [data-act=give]"); await p.waitForTimeout(500); await p.click("#item-sheet [data-act=done]"); await p.waitForTimeout(400);
    chk(asked.some((a) => a.includes('"from":"shop"')) && (await p.textContent("[data-depot-balance]")) === "470" && !!(await p.$("#item-head-boonie")), "bought and given: the coins go down, and it stays on the shelf for you", await p.textContent("[data-depot-balance]"));
    await ctx.close();
    const none = await S.open({ url: "/you/items/", answers: service({ own: ["head-boonie"], friends: [] }).answers, profile: { own: ["head-boonie"] } });
    await none.p.click('[data-more="head-boonie"]'); await none.p.click("#item-sheet [data-act=gift]"); await none.p.waitForFunction(() => /no friends here/.test(document.querySelector("#item-sheet")?.textContent || ""), null, { timeout: 8000 }).catch(() => {});
    const e = await sheet(none.p);
    chk(/no friends here yet/.test(e.line) && e.buttons[0] === "Find friends", "with no friends yet, it says so and leads to finding one", JSON.stringify(e));
    await none.ctx.close();
    const page = { handle: "SwiftHarbor219", since: "2026-11-01", updatedAt: now, summary: { show: {} }, verified: {}, badges: [], pic: "m:head:grin:teal", wishlist: ["head-boonie", "frame-brass"] };
    for (const friend of [true, false]) {
      const u = await S.open({ url: "/u/SwiftHarbor219", answers: { ...service().answers, "GET /u/SwiftHarbor219": () => page, "GET /friends": () => ({ friends: friend ? [{ handle: "SwiftHarbor219" }] : [], following: [], followers: [], asks: [] }), "GET /friends/SwiftHarbor219": () => ({ state: friend ? "friends" : "none" }), "GET /follows/SwiftHarbor219": () => ({ following: friend, followedBy: friend }) } });
      await u.p.waitForSelector(".wish-tile", { timeout: 8000 }).catch(() => {});
      await u.p.evaluate((f) => { const b = document.getElementById("u-follow"); b.dataset.friendState = f ? "friends" : "none"; b.hidden = false; }, friend); await u.p.waitForTimeout(400);
      const give = await u.p.$$("[data-give]");
      chk(give.length === (friend ? 2 : 0), friend ? "on a friend's page, Give stands under each thing they wish for" : "anyone else sees the list, and no Give", String(give.length));
      if (friend && give.length) {
        await u.p.evaluate(() => document.getElementById("u-wishlist").scrollIntoView({ block: "center" })); await u.shot("wish-friend-390-light");
        await give[0].click(); await u.p.waitForSelector("[data-gift-note]"); await settled(u.p);
        chk((await sheet(u.p)).name === "Buy it for SwiftHarbor219?", "and goes straight to the question", JSON.stringify(await sheet(u.p)));
      }
      await u.ctx.close();
    }
  }

  console.log("\n## D. Receiving");
  const notice = (gift) => ({ id: "N1aaaaaaaaaaaaaa", kind: "gift", from: gift.from, pic: gift.from ? "m:head:grin:teal" : null, at: now, seen: false, data: {}, gift, reply: null, canReply: false });
  for (const still of [false, true]) {
    const g = { id: "G2aaaaaa", secret: true, opened: false, item: null, note: null, from: null, guessed: 0, thanked: false, canGuess: false, paid: 0, at: now };
    const { answers, trade, st } = service({ answers: (s, t) => ({
      "GET /inbox": () => ({ notices: [notice(g)], prefs, unseen: 1 }), "POST /inbox/seen": () => ({ ok: true }),
      "POST /gifts/G2aaaaaa/open": () => { Object.assign(g, { opened: true, item: "head-boonie", note: 0, canGuess: true }); s.trades = [{ id: "gift-G2aaaaaa-b", at: now, handle: null, in: ["head-boonie"], out: [], coins: 0, gift: "got" }]; return { gift: { ...g }, trade: t() }; },
      "POST /gifts/G2aaaaaa/guess": (b) => { const ok = b.handle === "PatientTundra606"; Object.assign(g, { guessed: ok ? 1 : 2, canGuess: false, from: ok ? b.handle : null }); return { gift: { ...g } }; },
      "POST /gifts/G2aaaaaa/thanks": () => { g.thanked = true; return { gift: { ...g } }; },
    }) });
    void trade; void st;
    const { ctx, p, asked, shot } = await S.open({ url: "/you/inbox/", answers, still, theme: still ? "dark" : "light" });
    await p.waitForSelector("li[data-id=N1aaaaaaaaaaaaaa]", { timeout: 8000 }).catch(() => {});
    const li = "li[data-id=N1aaaaaaaaaaaaaa]", said = ((await p.textContent(li)) || "").replace(/\s+/g, " ");
    chk(/A secret friend ?sent you a present\./i.test(said) && (await p.$$(`${li} .present`)).length === 1 && !/Boonie/.test(said), "a secret present says who it is not, and nothing of what is inside", said);
    if (!(await p.isVisible(`${li} [data-action=gift]`))) await p.click(`${li} [aria-expanded]`).catch(() => {});
    await shot(`secret-2-390-${still ? "dark" : "light"}`);
    await p.click(`${li} [data-action=gift]`); await p.waitForSelector("#item-sheet .present__thing", { state: "attached", timeout: 5000 });
    if (!still) { await p.waitForTimeout(350); await shot("secret-3-opening"); await p.waitForTimeout(900); } else await p.waitForTimeout(80);
    const o = await sheet(p);
    chk(o.name === "Boonie hat" && o.state === "From a secret friend" && o.line === "Enjoy it." && !o.lid && JSON.stringify(o.buttons) === '["Wear it","Say thank you","Guess who"]', still ? "for a person who asks for less motion it is simply open, at once" : "opened: the lid goes, the thing rises, the note, and what to do", JSON.stringify(o));
    await fine(p, "the opened present"); await shot(`secret-4-390-${still ? "dark" : "light"}`);
    await p.click("#item-sheet [data-act=wear]"); await p.waitForTimeout(400);
    chk((await p.evaluate(async () => (await import("/assets/js/social/my-outfit.js")).myWorn())).includes("head-boonie"), "Wear it puts it on");
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    if (!(await p.isVisible(`${li} [data-action=gift]`))) await p.click(`${li} [aria-expanded]`).catch(() => {});
    await p.click(`${li} [data-action=gift]`); await p.waitForSelector("#item-sheet [data-act=guess]"); await p.click("#item-sheet [data-act=guess]"); await p.waitForSelector("#item-sheet button.gift-friend"); await settled(p); await p.waitForTimeout(200);
    const q = await sheet(p);
    chk(q.name === "Who was it?" && q.state === "You have one guess." && q.friends.length === 4, "one guess, of your friends", JSON.stringify(q));
    await shot(`secret-5-390-${still ? "dark" : "light"}`);
    await p.click(`#item-sheet button.gift-friend:nth-child(1) >> nth=${still ? 0 : 1}`); await p.waitForTimeout(500);
    const w = await sheet(p);
    chk(still ? /That was not them\./.test(w.line) && w.state === "From a secret friend" && !w.buttons.includes("Guess who") : w.name === "You guessed it" && w.state === "PatientTundra606", still ? "a wrong guess ends it, and names nobody" : "a right guess shows the name", JSON.stringify(w));
    await shot(`secret-6-390-${still ? "dark" : "light"}`);
    await p.click("#item-sheet [data-act=thanks]"); await p.waitForTimeout(300);
    chk(asked.filter((a) => /thanks/.test(a)).length === 1 && /thanks are sent/.test((await sheet(p)).line), "thanks go once", JSON.stringify(await sheet(p)));
    await ctx.close();
  }
  {
    const trades = [{ id: "gift-G3aaaaaa-a", at: now, handle: "SwiftHarbor219", in: [], out: ["head-boonie"], coins: 0, gift: "given", gid: "G3aaaaaa", item: "head-boonie", secret: true, named: false, opened: true }, { id: "gift-G4aaaaaa-b", at: now, handle: "PatientTundra606", in: ["frame-rope"], out: [], coins: 0, gift: "got", gid: "G4aaaaaa", item: "frame-rope" }];
    const { answers } = service({ trades, answers: () => ({ "POST /gifts/G3aaaaaa/name": () => ({ given: { id: "G3aaaaaa", secret: true, named: true, opened: true, item: "head-boonie", to: "SwiftHarbor219", at: now } }) }) });
    const { ctx, p, asked, shot } = await S.open({ url: "/you/trades/", answers });
    await p.waitForFunction(() => document.querySelector("[data-trading-done-rows]")?.textContent.trim(), null, { timeout: 8000 }).catch(() => {}); await p.click('[data-yours="done"]');
    const t = ((await p.textContent("[data-trading-done-rows]")) || "").replace(/\s+/g, " ");
    chk(/Gave the boonie hat ?SwiftHarbor219, /.test(t) && /Was given the rope frame ?PatientTundra606, /.test(t), "Finished keeps a quiet line for each gift, given and received", t);
    await shot("give-7-390-light");
    await p.click("[data-gift]"); await p.waitForSelector("#item-sheet[open]"); await settled(p); await p.waitForTimeout(200);
    const s = await sheet(p);
    chk(s.state === "SwiftHarbor219 opened it." && JSON.stringify(s.buttons) === '["Show my name","Stay secret"]', "a secret one you gave says whether it was opened, and lets you show your name", JSON.stringify(s));
    await shot("secret-7-390-light");
    await p.click("#item-sheet [data-act=name]"); await p.waitForTimeout(300);
    chk(asked.some((a) => a.startsWith("POST /gifts/G3aaaaaa/name")) && (await sheet(p)).line === "They know it was you.", "and then they know", JSON.stringify(await sheet(p)));
    await ctx.close();
    const i = await S.open({ url: "/you/inbox/#inbox-gifts", answers: { ...service().answers, "GET /inbox": () => ({ notices: [], prefs, unseen: 0 }), "PUT /inbox/prefs": (b) => ({ prefs: { ...prefs, ...b } }) } });
    await i.p.waitForTimeout(700);
    chk(await i.p.isChecked("#inbox-gifts"), "Let friends give me things is in What can reach you, on to begin with");
    await i.shot("give-6-390-light");
    await i.ctx.close();
    const out = await S.open({ url: "/you/items/", signedIn: false, profile: { own: ["head-boonie"] } });
    await out.p.click('[data-more="head-boonie"]'); await out.p.waitForSelector("#item-sheet[open]");
    chk(!(await sheet(out.p)).buttons.some((b) => /friend/.test(b)), "signed out, there is no Give");
    await out.ctx.close();
  }
  chk(!S.errors.length, "no page errors", S.errors.join(" | "));
  await S.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
