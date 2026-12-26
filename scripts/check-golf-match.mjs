#!/usr/bin/env node
/* A golf match by a link (plans/golf-match.md, release G1), in a browser
   against the account service on this machine, with made-up people.

     A. Make a match, on Typing Golf's start screen, makes it in one press:
        its page, the link copied, one black button that reads Start, and
        nothing running sideways on a phone.
     B. The maker's round is sent when it ends, and the card says how it
        went, with Share the link.
     C. A second person reads who has finished and no strokes. Their holes
        are the same, the maker's ball lies on each, and the plate counts
        both over the holes played. A card that cannot be sent is kept, and
        sent by the button.
     D. A guest, in the middle of a hole, leaves; Resume goes on at the same
        key with the same strokes. Nothing of the guest is in the match until
        Send my card.
     E. Four balls and four names at 390 and 1440, in both themes, with the
        longest codename the site can make: nothing runs over or is cut, and
        no two balls lie on each other.
     F. The end card: the same sizes, the order, the places, a level match.
     G. Full: a fifth person is offered another match. Again makes one, with
        other holes, and tells those who played. Ask friends asks one. Your
        matches lists them.

   BASE_URL on localhost (127.0.0.1 is another site to a cookie).
     BASE_URL=http://localhost:8765 npm run golf-match
   GOLF_SHOTS=<folder> keeps a picture of each size. */
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { localService, signIn } from "./lib/local-service.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), B = (process.env.BASE_URL || "").replace(/\/$/, ""), SHOTS = process.env.GOLF_SHOTS || "";
if (!B || !existsSync(join(ROOT, "_site", "d", "index.html"))) { console.log("SKIP  golf-match needs BASE_URL and a build with accounts (GT_ACCOUNTS=1)"); process.exit(0); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const chk = (ok, what, more = "") => { ok ? passed++ : failed++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !more ? "" : `: ${typeof more === "string" ? more : JSON.stringify(more)}`}`); };
const LONGEST = "WanderingMeridian999";

const service = await localService(ROOT, B, []), browser = await chromium.launch(), errors = [];
const open = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"] }), p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  /* The page behind a code is served by the site's own function (functions/d). */
  await ctx.route(new RegExp(`^${B.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/d/[^/?]+/?(\\?.*)?$`), (r) => r.continue({ url: `${B}/d/` }));
  return p;
};
const now = (p) => p.evaluate(() => window.__ttGame.snapshot());
const playing = (p, hole) => p.waitForFunction((h) => { const s = window.__ttGame && window.__ttGame.snapshot(); return s && s.state === "play" && !s.between && s.text && (h == null || s.hole === h); }, hole, { timeout: 30000 });
/* As uneven as a hand. `slips` wrong keys, each put right by the right key. */
async function hole(p, slips = 0, upTo = Infinity) {
  await playing(p); const s = await now(p); let i = 0;
  for (const c of [...s.text].slice(s.pos, upTo)) { if (i < slips) await p.keyboard.type("#"); await p.keyboard.type(c); await p.waitForTimeout([60, 95, 45, 120, 70, 50, 130][i++ % 7]); }
  return s;
}
async function round(p, slips, from = 0) { const texts = []; for (let h = from; h < 9; h++) { await playing(p, h); texts.push((await hole(p, slips[h] || 0)).text); } return texts; }
const page = async (p, code) => { await p.goto(`${B}/d/${code}`, { waitUntil: "load" }); await p.waitForFunction(() => { const c = document.querySelector("#od-card"); return c && !c.hidden; }, null, { timeout: 20000 }); await p.waitForTimeout(500); };
const start = async (p) => { await p.click("#od-join"); await p.waitForURL(/typing-golf\/\?match=/, { timeout: 20000 }); await playing(p); };
const look = (p) => p.evaluate(() => {
  const vis = (e) => !!e && !e.hidden && e.getClientRects().length > 0, end = document.querySelector(".gm-end");
  return {
    title: (document.querySelector("#od-title") || {}).textContent, button: vis(document.querySelector("#od-join")) ? document.querySelector("#od-join").textContent.trim() : "",
    black: [...document.querySelectorAll("main .btn--primary")].filter(vis).map((b) => b.textContent.trim()), who: [...document.querySelectorAll("#od-who > li")].map((li) => [li.dataset.handle, li.querySelector(".plist__sub").textContent]),
    line: end ? end.querySelector(".gm-end__line").textContent : "", say: end ? end.querySelector(".gm-end__say").textContent : "", status: (document.querySelector("#od-status") || {}).textContent || "",
    rows: [...document.querySelectorAll(".gm-card tbody tr")].map((r) => [r.querySelector("th").textContent.trim(), [...r.querySelectorAll("td")].map((d) => d.textContent)]),
    sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
});
const ended = (p, button) => p.waitForFunction((b) => { const e = document.querySelector("[data-gm-go]"); return e && !e.disabled && e.textContent === b; }, button, { timeout: 30000 });
const sizes = async (p, name, test) => { for (const [w, h] of [[390, 844], [1440, 900]]) for (const t of ["light", "dark"]) { await p.setViewportSize({ width: w, height: h }); await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.waitForTimeout(700); await test(`${w}, ${t}`); if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}-${w}-${t}.png`) }); } await p.setViewportSize({ width: 390, height: 844 }); };
/* What runs out of its own box, by more than a pixel. */
const spills = (p, box, parts) => p.evaluate(([b, q]) => { const o = document.querySelector(b).getBoundingClientRect(); return [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < o.left - 1 || r.right > o.right + 1 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline"); }).map((e) => e.textContent.slice(0, 30)); }, [box, parts]);

try {
  /* A. */
  const [A, C, D] = [await open(), await open(), await open()], who = [];
  for (const [i, p] of [A, C, D].entries()) who.push((await signIn(p, B, service.api, `golf-${i}@example.com`)).handle);
  await A.goto(`${B}/practice/typing-golf/`, { waitUntil: "load" });
  await A.waitForSelector("#gx-match[data-wired]", { timeout: 15000 });
  chk(await A.evaluate(() => !document.querySelector("#gx-matches").getClientRects().length), "with no match, the start screen has no list of them");
  await Promise.all([A.waitForURL(/\/d\/[A-Z0-9]{4}-[A-Z0-9]{4}/, { timeout: 20000 }), A.click("#gx-match")]);
  const code = decodeURIComponent(new URL(A.url()).pathname.split("/")[2]);
  await page(A, code);
  let v = await look(A);
  chk(v.title === "Typing Golf" && v.black.join() === "Start" && !v.sideways, "one press makes a match and opens its page, with Start its one black button", v);
  chk(v.status === "Link copied." && (await A.evaluate(() => navigator.clipboard.readText())) === `${B}/d/${code}`, "and copies its link", v.status);

  /* B. */
  await start(A);
  const texts = await round(A, [0, 0, 1, 0, 1, 2, 0, 0, 1]);
  await ended(A, "Share the link");
  v = await look(A);
  chk(v.line === "5 over par" && v.rows.length === 1 && v.rows[0][0] === "You" && v.rows[0][1].join() === "E,E,+1,E,+1,+2,E,E,+1,+5" && v.black.join() === "Share the link", "the maker's round is sent, and its card says how it went", v);

  /* C. */
  await page(C, code);
  v = await look(C);
  chk(JSON.stringify(v.who) === JSON.stringify([[who[0], "Finished"]]) && !v.rows.length && !/over par|\+\d/.test(await C.textContent("#od-card")), "somebody who has not played reads who has finished, and no strokes", v);
  await start(C);
  const first = await C.evaluate(() => ({ balls: document.querySelectorAll(".gm-ball").length, plate: [...document.querySelectorAll(".gm-others li")].map((l) => l.textContent) }));
  chk(first.balls === 1 && first.plate.join() === `YouEven,${who[0]}Even`, "the maker's ball lies on the first hole, and the plate starts both at even", first);
  let cut = true;
  await C.route(/\/golf\/[^/]+\/card$/, (r) => (cut ? r.abort() : r.continue()));
  const seen = [];
  for (let h = 0; h < 9; h++) { await playing(C, h); if (h === 6) seen.push(await C.$$eval(".gm-others b", (b) => b.map((x) => x.textContent))); seen.push((await hole(C, [1, 0, 0, 0, 0, 0, 0, 1, 0][h])).text); }
  chk(seen.filter((x) => typeof x === "string").join("|") === texts.join("|"), "the nine holes are the same nine");
  chk(JSON.stringify(seen.find(Array.isArray)) === JSON.stringify(["+1", "+4"]), "the plate counts both over the holes played so far", seen.find(Array.isArray));
  await ended(C, "Send my card");
  v = await look(C);
  chk(/could not be reached/.test(v.say) && v.line === "You lead by 3 strokes", "a card that cannot be sent says so, and the round still shows", v);
  await page(C, code); await ended(C, "Send my card");
  cut = false; await C.click("[data-gm-go]"); await ended(C, "Again");
  v = await look(C);
  chk(v.line === "You lead by 3 strokes" && v.rows.map((r) => r[0]).join() === `You,${who[0]}` && !v.say, "it is kept, and sent later from the match's page", v);
  await page(D, code); await start(D); await round(D, [0, 0, 2, 1, 0, 0, 0, 3, 1]); await ended(D, "Again");
  v = await look(D);
  chk(v.line === `${who[1]} leads by 3 strokes` && v.rows[2][0] === "You", "a third is told who leads", v);

  /* D. */
  const G = await open();
  await page(G, code);
  chk((await look(G)).black.join() === "Start" && await G.isVisible("#od-comp-signin"), "a visitor may start as a guest, or sign in");
  await start(G);
  for (let h = 0; h < 5; h++) { await playing(G, h); await hole(G, h === 1 ? 1 : 0); }
  await playing(G, 5); await hole(G, 1, 6); await G.keyboard.type("#");
  const was = await now(G);
  await G.click("#game-pause"); await G.waitForTimeout(300);
  chk(!(await G.isVisible("#gx-restart")), "a match's round has no Restart");
  await Promise.all([G.waitForURL(/\/d\//, { timeout: 15000 }), G.click("#gx-quit")]); await page(G, code);
  v = await look(G);
  chk(v.button === "Resume" && v.who.length === 3, "End round leaves it waiting: the page reads Resume, and the guest is not in the match", v);
  await start(G);
  const is = await now(G);
  chk(["hole", "pos", "error", "strokes", "over"].every((k) => was[k] === is[k]) && was.card.length === is.card.length, "and it goes on at the same key, with the same strokes and the same slip", [was, is].map((s) => [s.hole, s.pos, s.error, s.strokes, s.over]));

  /* E. */
  await G.$$eval(".gm-others li span", (l, n) => { l[1].innerHTML = n; l[2].innerHTML = n; }, LONGEST.replace(/([a-z])(?=[A-Z0-9])/g, "$1<wbr>"));
  chk(await G.$$eval(".gm-others li span", (l) => l.slice(1).every((x) => x.querySelectorAll("wbr").length === 2)), "a codename may wrap between its words, and nowhere is it cut");
  await sizes(G, "hole", async (at) => {
    const balls = await G.$$eval(".gm-ball", (l) => l.map((b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
    const apart = Math.min(...balls.flatMap((a, i) => balls.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));
    const spill = await spills(G, ".gm-others", ".gm-others span, .gm-others b"), clear = await G.$$eval(".gm-others li", (l) => l.every((x) => x.children[1].getBoundingClientRect().right <= x.children[2].getBoundingClientRect().left + 0.5));
    chk(balls.length === 3 && apart >= 12 && !spill.length && clear, `three others' balls apart, and four names whole, at ${at}`, [balls.length, apart, spill, clear]);
  });
  await round(G, [0, 0, 0, 0, 0, 0, 0, 0, 0], 5);
  await ended(G, "Send my card");
  v = await look(G);
  chk(/^The match will show your strokes and your codename, [A-Za-z]+\d+\.$/.test(v.say), "a guest is told what the match will show before it is sent", v.say);
  await page(A, code); chk((await look(A)).rows.length === 3, "and until then the guest is not in it");
  await G.focus("[data-gm-go]"); await G.click("[data-gm-go]"); await ended(G, "Again");

  /* F. */
  v = await look(G);
  chk(v.rows.length === 4 && v.rows.map((r) => r[1][9]).join() === "+2,+3,+5,+7" && v.line === `${who[1]} won by 1 stroke`, "with four in, the card stands in order and somebody has won", v);
  await G.$$eval(".gm-card__who > span", (l, n) => { l[0].textContent = n; }, LONGEST);
  await sizes(G, "end", async (at) => {
    const s = await spills(G, ".gm-card", ".gm-card th, .gm-card td"), painted = await G.$eval(".gm-end__green", (c) => { const g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4000) seen.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); return seen.size; });
    chk(!s.length && painted > 20 && !(await look(G)).sideways, `the green is painted and the card whole at ${at}`, [s, painted]);
  });

  /* G. */
  const H = await open();
  await page(H, code); v = await look(H);
  chk(v.button === "Make a match" && v.status === "Four people have played this match.", "a fifth is told that it is full, and offered another", v);
  await page(A, code);
  await Promise.all([A.waitForURL((u) => /\/d\//.test(u.pathname) && !u.pathname.includes(code), { timeout: 20000 }), A.click("[data-gm-go]")]);
  const next = decodeURIComponent(new URL(A.url()).pathname.split("/")[2]);
  await C.goto(`${B}/you/inbox/`, { waitUntil: "load" }); await C.waitForSelector(`a[href="/d/${next}"]`, { timeout: 15000, state: "attached" });
  chk(new RegExp(`asks you to a golf match`, "i").test(await C.textContent("main")), "Again makes another match, and tells those who played");
  await start(A); chk((await now(A)).holes.join("|") !== texts.join("|"), "with other holes");
  const befriend = (p, h) => p.evaluate(async ([api, x]) => (await fetch(`${api}/friends/${x}`, { method: "POST", credentials: "include" })).status, [service.api, h]);
  await befriend(A, who[2]); await befriend(D, who[0]);
  await page(A, next); await A.waitForSelector("#od-ask:not([hidden])", { timeout: 10000 }); await A.click("#od-ask"); await A.click(`#ask-friends-list [data-handle="${who[2]}"]`);
  await A.waitForFunction(() => /has been asked/.test(document.querySelector("#ask-friends-status").textContent), null, { timeout: 10000 }).catch(() => {});
  chk((await A.textContent("#ask-friends-status")) === `${who[2]} has been asked.`, "Ask friends asks one", await A.textContent("#ask-friends-status"));
  await A.goto(`${B}/practice/typing-golf/`, { waitUntil: "load" }); await A.waitForSelector("#gx-matches li", { timeout: 10000 });
  const mine = await A.$$eval("#gx-matches a", (l) => l.map((a) => [a.getAttribute("href"), a.textContent]));
  chk(mine.length === 2 && mine[0][0] === `/d/${next}` && mine[1][1].includes(who[1]), "Your matches lists both, the newest first", mine);
  chk(!errors.length, "no page error", errors.slice(0, 4));
} catch (e) { failed++; console.log(`  FAIL  the check stopped: ${String((e && e.stack) || e).slice(0, 700)}`); if (SHOTS) for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: join(SHOTS, `stopped-${Date.now()}.png`) }).catch(() => {}); }
await browser.close(); service.stop();
console.log(`\ngolf-match: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
