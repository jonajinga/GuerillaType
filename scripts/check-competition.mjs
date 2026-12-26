#!/usr/bin/env node
/* A competition in one press (plans/competing.md, sections 4 and 5,
   release 5), in a browser against the account service on this machine,
   with made-up people.

     A. One press on Compete's page makes it and lands on its page: a
        name of two words, five texts and the time left, the maker's row
        with no place and "Not typed", the link copied, one black button
        that reads Start, and nothing running sideways on a phone.
     B. Start leads straight to the first text. The run is posted, its
        card's first action reads Next text, and See the board leads back
        to the competition.
     C. Someone else types the code into Have a code? on Compete's page,
        lands on the same page, and reads Join; the maker has a place and
        points by now. Their run puts them in.
     D. In it, the page marks their row, reads Next text, and has Leave;
        ended, the two stand on cut logs in their own bodies, feet on
        the wood, the first taller, with Again directly under the standings; Leave takes the
        row out and the button reads Join again.
     E. A visitor with the link sees the name and the standings, one
        black button, Join, and Sign in beside it, quiet, which comes back
        to the same competition with the account made. A code that is no
        code is answered in the field's own words.
     F. With no account, whole, in two browsers: one makes it in a press
        and is in it as a guest; the other joins by the code; each plays
        a text and the card says the place; a run the service refuses
        says so on the card; both are in the standings as
        guests; ended, the standings stay, each guest stands as the same
        plain gorilla, and Again makes another.

   BASE_URL on localhost (127.0.0.1 is another site to a cookie).
     BASE_URL=http://localhost:8765 npm run competition */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { localService, signIn } from "./lib/local-service.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B || !existsSync(join(ROOT, "_site", "d", "index.html"))) { console.log("SKIP  competition needs BASE_URL and a build with accounts (GT_ACCOUNTS=1)"); process.exit(0); }
let passed = 0, failed = 0;
const chk = (ok, what, more = "") => { ok ? passed++ : failed++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !more ? "" : `: ${more}`}`); };

const service = await localService(ROOT, B, ["LIVE_ON:1"]);
const browser = await chromium.launch();
const open = async (o = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"], ...o }), p = await ctx.newPage();
  /* The page behind a code is served by the site's own function
     (functions/d); a plain server has only /d/, so it is given that. */
  await ctx.route(new RegExp(`^${B.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/d/[^/?]+/?(\\?.*)?$`), (r) => r.continue({ url: `${B}/d/` }));
  return p;
};
const surface = (p) => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim());
/* As a person types: gaps spread about their middle and lean long (the
   site's check on a run's timing rightly refuses an even band). */
async function typeIt(p, mid) {
  /* The run's own text is in once its panel ("Starting…") is put away. */
  await p.waitForFunction(() => { const w = document.querySelector("#tt-ranked"); return w && w.hidden && document.querySelectorAll("#tt-text .tt-char").length > 20; }, null, { timeout: 30000 });
  const t = await surface(p), s = 0.45;
  await p.click(".tt-stage").catch(() => {});
  const bell = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  for (const ch of t) await p.keyboard.type(ch, { delay: Math.max(25, Math.min(4 * mid, Math.round(mid * Math.exp(s * bell() - s * s / 2)))) });
  await p.waitForSelector("#tt-ranked-verdict[data-accepted]", { timeout: 30000 }).catch(async (e) => {
    const at = await p.evaluate(() => ({ state: (document.querySelector(".tt-stage") || {}).dataset && document.querySelector(".tt-stage").dataset.state, verdict: (document.querySelector("#tt-ranked-verdict") || {}).outerHTML || "", panel: (document.querySelector("#tt-ranked") || {}).textContent || "", wrong: document.querySelectorAll("#tt-text .tt-char--wrong, #tt-text .is-wrong").length, left: document.querySelectorAll("#tt-text .tt-char").length }));
    throw new Error(`${e.message.split("\n")[0]} ${JSON.stringify(at).slice(0, 700)} text: ${t.slice(0, 120)}`);
  });
}
const card = (p) => p.evaluate(() => {
  const v = document.querySelector("#tt-ranked-verdict"), first = document.querySelector(".results__actions .btn--primary .results__btn-label"), b = document.querySelector("#tt-ranked-board");
  return { accepted: v && v.dataset.accepted, said: v ? v.textContent.trim() : "", first: first ? first.textContent.trim() : "", board: b ? b.getAttribute("href") : "" };
});
const page = (p) => p.evaluate(() => {
  const vis = (e) => !!e && !e.hidden && e.getClientRects().length > 0;
  const rows = [...document.querySelectorAll("#od-comp > li")].map((li) => ({
    handle: li.dataset.handle, place: li.querySelector(".od-comp__place").textContent, sub: li.querySelector(".plist__sub").textContent,
    points: (li.querySelector(".od-comp__points") || {}).textContent || "", you: li.hasAttribute("aria-current"),
  }));
  const join = document.querySelector("#od-join");
  return {
    title: document.querySelector("#od-title").textContent, lede: document.querySelector("#od-lede").textContent, rows,
    button: vis(join) ? join.textContent.trim() : "", href: join.getAttribute("href"),
    black: [...document.querySelectorAll("main .btn--primary")].filter(vis).length,
    share: vis(document.querySelector("#od-share-btn")), copy: vis(document.querySelector("#od-copy")), qr: !!document.querySelector("#od-qr svg"),
    leave: vis(document.querySelector("#od-comp-leave")), status: document.querySelector("#od-status").textContent,
    sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
});
const settled = (p) => p.waitForFunction(() => { const c = document.querySelector("#od-card"); return c && !c.hidden; }, null, { timeout: 20000 });

try {
  /* A. One press. */
  const A = await open();
  const a = await signIn(A, B, service.api, "comp-a@example.com");
  await A.goto(`${B}/menu/compete/`, { waitUntil: "load" });
  const front = await A.evaluate(() => {
    const vis = (e) => !!e && e.getClientRects().length > 0;
    const make = document.querySelector("[data-compete-make]"), play = document.querySelector("[data-compete-front] [data-play]"), code = document.querySelector("#cf-code");
    return { make: vis(make), code: vis(code), label: (document.querySelector("label[for='cf-code']") || {}).textContent, under: vis(make) && vis(play) && make.getBoundingClientRect().top > play.getBoundingClientRect().bottom, said: make ? make.textContent.trim() : "" };
  });
  chk(front.make && front.said === "Make a competition" && front.under, "signed in, Compete's page has Make a competition under Play", JSON.stringify(front));
  chk(front.code && front.label === "Have a code?", "and the field Have a code?", JSON.stringify(front));
  await Promise.all([A.waitForURL(/\/d\/[A-Z0-9]{4}-[A-Z0-9]{4}/, { timeout: 20000 }), A.click("[data-compete-make]")]);
  const code = decodeURIComponent(new URL(A.url()).pathname.split("/")[2]);
  await settled(A);
  let v = await page(A);
  chk(/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(v.title), "one press makes it and lands on its page, under a name of two words", v.title);
  chk(/^5 texts\. Ends in (23 h \d+ min|1 d 0 h)\.$/.test(v.lede), "which says five texts and the time left", v.lede);
  chk(v.rows.length === 1 && v.rows[0].handle === a.handle && v.rows[0].place === "" && v.rows[0].sub === "Not typed" && v.rows[0].points === "" && v.rows[0].you, "the maker is in it, with no place, Not typed, and no points", JSON.stringify(v.rows));
  chk(v.button === "Start" && v.black === 1, "one black button, and it reads Start", JSON.stringify([v.button, v.black]));
  chk(v.share && v.copy && v.qr, "the link is ready: share, copy, and a code to scan");
  chk(v.status === "Link copied." && (await A.evaluate(() => navigator.clipboard.readText())) === `${B}/d/${code}`, "and was copied in the press that made it", v.status);
  chk(!v.sideways, "nothing runs sideways on a phone");
  const oneLine = await A.evaluate(() => { const s = document.querySelector("#od-comp .plist__sub"); return s.getClientRects().length === 1 && s.scrollWidth <= s.clientWidth; });
  chk(oneLine, "Not typed stands on one line, whole");

  /* B. Start, the first text, and its card. */
  await Promise.all([A.waitForURL(/\/practice\/\?ranked=q-[a-z0-9-]+&comp=/, { timeout: 20000 }), A.click("#od-join")]);
  chk(new URL(A.url()).searchParams.get("comp") === code, "Start leads straight to the first text");
  await typeIt(A, 105);
  let c = await card(A);
  chk(c.accepted === "1", "the run is posted", c.said);
  chk(c.first === "Next text", "the card's first action reads Next text", c.first);
  chk(c.board === `/d/${encodeURIComponent(code)}`, "and See the board leads back to the competition", c.board);
  await Promise.all([A.waitForURL((u) => /ranked=q-/.test(u.search) && !u.search.includes(v.href.split("ranked=")[1].split("&")[0]), { timeout: 20000 }), A.click(".results__actions .btn--primary")]);
  chk(new URL(A.url()).searchParams.get("comp") === code, "Next text goes to another text of it");

  /* C. Someone else, by the code. */
  const F = await open({ viewport: { width: 1440, height: 900 } });
  const f = await signIn(F, B, service.api, "comp-b@example.com");
  await F.goto(`${B}/menu/compete/`, { waitUntil: "load" });
  await F.fill("#cf-code", "nonsense");
  await F.click("[data-compete-code] button[type=submit]");
  await F.waitForFunction(() => document.querySelector("#cf-code-status").textContent.length > 0, null, { timeout: 10000 });
  chk(/code/.test(await F.textContent("#cf-code-status")) && /\/menu\/compete\/$/.test(F.url()), "a code that is no code is answered under the field");
  await F.fill("#cf-code", code.toLowerCase().replace("-", " "));
  await Promise.all([F.waitForURL(new RegExp(`/d/${code}`), { timeout: 20000 }), F.click("[data-compete-code] button[type=submit]")]);
  await settled(F);
  v = await page(F);
  chk(v.title.length > 0 && v.button === "Join" && v.black === 1 && !v.leave, "the code typed into Have a code? lands on the same page, which reads Join", JSON.stringify([v.title, v.button, v.black]));
  chk(v.rows.length === 1 && v.rows[0].handle === a.handle && v.rows[0].place === "1" && v.rows[0].sub === "1 of 5" && /^[\d,]+\.\d points$/.test(v.rows[0].points) && !v.rows[0].you, "the maker has a place and points by now", JSON.stringify(v.rows));
  await Promise.all([F.waitForURL(/\/practice\/\?ranked=q-/, { timeout: 20000 }), F.click("#od-join")]);
  await typeIt(F, 135);
  c = await card(F);
  chk(c.accepted === "1" && c.first === "Next text", "their run is posted, and puts them in", JSON.stringify(c));

  /* D. In it: their row, Next text, Leave. */
  await F.goto(`${B}/d/${code}`, { waitUntil: "load" });
  await settled(F);
  v = await page(F);
  chk(v.rows.length === 2 && v.rows.map((r) => r.handle).join() === [a.handle, f.handle].join() && v.rows[1].you && v.rows[1].place === "2", "the page lists both by points and marks their own row", JSON.stringify(v.rows));
  chk(v.button === "Next text" && v.leave && v.black === 1, "reads Next text, and has Leave", JSON.stringify([v.button, v.leave, v.black]));
  /* The stand, when it has ended (the service's own answer with its day
     over): the two stand on their steps in their own bodies, second at
     the left and first at the right of it and taller, the figures on the
     steps say who won, a screen reader is told nothing twice, and Again
     stands directly under the standings. */
  await F.route(`${service.api}/codes/${code}`, async (r) => {
    const res = await r.fetch(), body = await res.json();
    await r.fulfill({ response: res, json: { ...body, open: false, endsAt: new Date(Date.now() - 60000).toISOString() } });
  });
  await F.goto(`${B}/d/${code}`, { waitUntil: "load" });
  await settled(F);
  await F.waitForFunction(() => document.querySelectorAll(".od-stand .person-body svg").length === 2, null, { timeout: 15000 }).catch(() => {});
  const st = await F.evaluate(() => {
    const box = document.querySelector(".od-stand"), list = document.querySelector("#od-comp"), again = document.querySelector("#od-join");
    if (!box) return null;
    const cols = [...box.querySelectorAll(".od-stand__col")].map((c) => { const b = c.querySelector(".person-body"), q = c.getBoundingClientRect(); return { step: c.dataset.step, name: c.querySelector(".od-stand__log .od-stand__name").textContent, n: c.querySelector(".od-stand__n").textContent, body: !!b.querySelector("svg"), h: Math.round(b.getBoundingClientRect().height), left: Math.round(q.left), stepH: Math.round(c.querySelector(".od-stand__log").getBoundingClientRect().height), feet: Math.round(b.getBoundingClientRect().bottom - c.querySelector(".od-stand__log").getBoundingClientRect().top), shade: !!c.querySelector(".od-stand__shade"), still: getComputedStyle(c).animationName === "none" }; });
    return { cols, hidden: box.getAttribute("aria-hidden"), over: box.getBoundingClientRect().bottom <= list.getBoundingClientRect().top + 1, againUnder: again.getBoundingClientRect().top >= list.getBoundingClientRect().bottom && again.getBoundingClientRect().top - list.getBoundingClientRect().bottom < 40, text: again.textContent.trim(), sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  chk(!!st && st.cols.length === 2 && st.cols.map((x) => x.step).join() === "2,1" && st.cols[1].name === a.handle && st.cols[0].name === f.handle && st.cols[0].left < st.cols[1].left, "ended, the two stand on steps: second at the left, first beside it", JSON.stringify(st && st.cols));
  chk(!!st && st.cols.every((x) => x.body && x.h >= 110) && st.cols[1].h > st.cols[0].h && st.cols[1].stepH > st.cols[0].stepH && st.cols.map((x) => x.n).join() === "2,1", "each in their own body, no smaller than 110 px, the first taller and on the taller step, and the figure on the step says the place", JSON.stringify(st && st.cols));
  chk(!!st && st.cols.every((x) => x.feet >= 0 && x.feet <= 14 && x.shade), "their feet are on the cut face of the log, over a cast shadow, and nobody floats", JSON.stringify(st && st.cols.map((x) => x.feet)));
  const brk = await F.evaluate(() => [...document.querySelectorAll("#od-comp .plist__name .codename")].map((c) => [c.textContent, [...c.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent)]));
  chk(brk.length === 2 && brk.every(([whole, bits]) => bits.join("") === whole && bits.length > 1 && bits.every((b) => /^[A-Z][a-z]+$|^[0-9]+$/.test(b))), "a codename in the standings may break only where its words meet and before its figures", JSON.stringify(brk));
  chk(!!st && st.hidden === "true" && st.over && st.againUnder && st.text === "Again" && !st.sideways, "the stand is a picture over the standings, said to nobody twice, and Again stands directly under the standings", JSON.stringify(st && { hidden: st.hidden, over: st.over, againUnder: st.againUnder, text: st.text }));
  await F.unroute(`${service.api}/codes/${code}`);
  await F.goto(`${B}/d/${code}`, { waitUntil: "load" });
  await settled(F);
  await Promise.all([F.waitForNavigation({ waitUntil: "load", timeout: 20000 }), F.click("#od-comp-leave")]);
  await settled(F);
  v = await page(F);
  chk(v.rows.length === 1 && v.button === "Join" && !v.leave, "Leave takes the row out, and the button reads Join again", JSON.stringify([v.rows.length, v.button]));

  /* E. A visitor with the link. */
  const V = await open();
  await V.goto(`${B}/d/${code}`, { waitUntil: "load" });
  await settled(V);
  v = await page(V);
  const back = `/you/account/?from=${encodeURIComponent(`/d/${code}`)}`;
  chk(v.title.length > 0 && v.rows.length === 1 && !v.leave && !v.sideways, "a visitor with the link sees its name and standings", JSON.stringify([v.title, v.rows.length]));
  const quiet = await V.evaluate(() => { const q = document.querySelector("#od-comp-signin"); return { shown: !!q && q.getClientRects().length > 0, href: q && q.getAttribute("href"), text: q && q.textContent.trim(), black: q && q.classList.contains("btn--primary") }; });
  chk(v.button === "Join" && /\/practice\/\?ranked=q-/.test(v.href) && v.black === 1, "the one black button reads Join, and leads to the text", JSON.stringify([v.button, v.href, v.black]));
  chk(quiet.shown && quiet.text === "Sign in" && quiet.href === back && !quiet.black, "and Sign in stands beside it, quiet, to the account page with the way back", JSON.stringify(quiet));
  await V.goto(`${B}/menu/compete/`, { waitUntil: "load" });
  const out = await V.evaluate(() => { const vis = (e) => !!e && e.getClientRects().length > 0; return { make: vis(document.querySelector("[data-compete-make]")), code: vis(document.querySelector("#cf-code")) }; });
  chk(out.make && out.code, "and on Compete's page has the field and Make a competition", JSON.stringify(out));
  await V.goto(`${B}/d/${code}`, { waitUntil: "load" });
  await settled(V);
  /* The walk: signed out, the code, an account made, back on the
     competition, Join. The account page asks for the link with the way
     back it was given; the local service hands the link over. */
  await Promise.all([V.waitForURL(/\/you\/account\/\?from=/, { timeout: 20000 }), V.click("#od-comp-signin")]);
  const from = await V.evaluate(async () => (await import("/assets/js/pages/account-panel.js")).returnPath());
  chk(from === `/d/${code}`, "the account page keeps the way back", String(from));
  const { devLink } = await V.evaluate(async ([api, r]) => (await fetch(`${api}/auth/email`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "comp-v@example.com", redirect: r, token: "" }) })).json(), [service.api, from]);
  await V.goto(devLink, { waitUntil: "load" });
  await Promise.all([V.waitForURL(new RegExp(`/d/${code}`), { timeout: 20000 }), V.click("button[type=submit]")]);
  /* The service sends the browser back to /d/<code>?auth=ok. A plain
     server has no page there, and the stand-in above is not asked for an
     address reached by a redirect, so the gate opens it once more. */
  chk(new URL(V.url()).pathname === `/d/${code}` && new URL(V.url()).searchParams.get("auth") === "ok", "signing in lands on the competition's own address", V.url());
  await V.goto(V.url(), { waitUntil: "load" });
  await V.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 }).catch(async (e) => {
    throw new Error(`${e.message.split("\n")[0]} at ${V.url()}: ${JSON.stringify(await V.evaluate(() => ({ title: (document.querySelector("#od-title") || {}).textContent, button: (document.querySelector("#od-join") || {}).textContent, loading: !(document.querySelector("#od-loading") || {}).hidden, h1: (document.querySelector("h1") || {}).textContent })))}`);
  });
  await settled(V);
  v = await page(V);
  chk(v.button === "Join" && /\/practice\/\?ranked=q-/.test(v.href) && v.black === 1, "with the account made, the visitor is back on the competition, and the button reads Join", JSON.stringify([v.button, v.href]));

  /* F. With no account, whole: made, joined by the code, played,
     refused once, and ended. Two browsers, neither signed in. */
  const G = await open(), H = await open({ viewport: { width: 1440, height: 900 } });
  await G.goto(`${B}/menu/compete/`, { waitUntil: "load" });
  await Promise.all([G.waitForURL(/\/d\/[A-Z0-9]{4}-[A-Z0-9]{4}/, { timeout: 20000 }), G.click("[data-compete-make]")]);
  const code2 = decodeURIComponent(new URL(G.url()).pathname.split("/")[2]);
  await settled(G);
  v = await page(G);
  chk(v.rows.length === 1 && v.rows[0].you && v.rows[0].sub === "Guest · Not typed" && v.rows[0].place === "" && /^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/.test(v.rows[0].handle), "a visitor makes one in a press, and is in it as a guest under a codename", JSON.stringify(v.rows));
  chk(v.button === "Start" && v.black === 1 && !v.leave && v.share && v.status === "Link copied.", "its one black button reads Start, and the link was copied", JSON.stringify([v.button, v.black, v.leave, v.status]));
  await Promise.all([G.waitForURL(/\/practice\/\?ranked=q-/, { timeout: 20000 }), G.click("#od-join")]);
  await typeIt(G, 120);
  c = await card(G);
  chk(c.accepted === "1" && /^1st of 1\.$/.test(c.said) && c.first === "Next text" && c.board === `/d/${encodeURIComponent(code2)}`, "the guest's run is counted: the card says the place, Next text, and leads back", JSON.stringify(c));

  await H.goto(`${B}/menu/compete/`, { waitUntil: "load" });
  await H.fill("#cf-code", code2);
  await Promise.all([H.waitForURL(new RegExp(`/d/${code2}`), { timeout: 20000 }), H.click("[data-compete-code] button[type=submit]")]);
  await settled(H);
  v = await page(H);
  chk(v.button === "Join" && v.rows.length === 1 && !v.rows[0].you && v.rows[0].sub === "Guest · 1 of 5" && v.rows[0].place === "1", "a second visitor joins by the code, and sees the first as a guest with a place", JSON.stringify([v.button, v.rows]));
  await Promise.all([H.waitForURL(/\/practice\/\?ranked=q-/, { timeout: 20000 }), H.click("#od-join")]);
  await typeIt(H, 150);
  c = await card(H);
  chk(c.accepted === "1" && /^(1st|2nd) of 2\.$/.test(c.said), "the second guest's run is counted among the two", JSON.stringify(c));
  /* Refused once, by the service: the next text is typed honestly, and
     its note reaches the service spoiled, as one that is not this run's
     would. The card says so, and the standings do not move. */
  await H.route(`${service.api}/comp/${code2}/guest-run`, async (r) => {
    const sent = JSON.parse(r.request().postData() || "{}");
    await r.continue({ postData: JSON.stringify({ ...sent, note: String(sent.note).slice(0, -3) + "AAA" }) });
  });
  await Promise.all([H.waitForURL((u) => /ranked=q-/.test(u.search), { timeout: 20000 }), H.click(".results__actions .btn--primary")]);
  await typeIt(H, 140);
  c = await card(H);
  chk(c.accepted === "0" && /^Not posted\. .*ticket was not accepted/.test(c.said), "a run the service refuses says so on the card, and what to do", JSON.stringify(c));
  await H.unroute(`${service.api}/comp/${code2}/guest-run`);
  await H.goto(`${B}/d/${code2}`, { waitUntil: "load" });
  await settled(H);
  v = await page(H);
  chk(v.rows.length === 2 && v.rows.every((r) => /^Guest · 1 of 5$/.test(r.sub)) && v.rows.filter((r) => r.you).length === 1 && v.button === "Next text", "both guests are in the standings with one text each, the viewer's row marked", JSON.stringify(v.rows));
  /* Ended: the service's own answer with its day over. */
  await H.route(`${service.api}/codes/${code2}`, async (r) => {
    const res = await r.fetch(), body = await res.json();
    await r.fulfill({ response: res, json: { ...body, open: false, endsAt: new Date(Date.now() - 60000).toISOString() } });
  });
  await H.goto(`${B}/d/${code2}`, { waitUntil: "load" });
  await settled(H);
  v = await page(H);
  chk(v.lede === "It has closed." && v.rows.length === 2 && v.button === "Again" && v.black === 1 && !v.share, "ended, the standings stay, and the one button reads Again", JSON.stringify([v.lede, v.rows.length, v.button, v.black, v.share]));
  await H.waitForFunction(() => document.querySelectorAll(".od-stand .person-body svg").length === 2, null, { timeout: 15000 }).catch(() => {});
  const gs = await H.evaluate(() => [...document.querySelectorAll(".od-stand__col")].map((c) => ({ step: c.dataset.step, body: !!c.querySelector(".person-body svg"), round: !!c.querySelector(".od-stand .disc"), look: (c.querySelector(".person-body svg") || { outerHTML: "" }).outerHTML.replace(/id="[^"]*"|url\(#[^)]*\)|href="#[^"]*"/g, "") })));
  chk(gs.length === 2 && gs.every((x) => x.body && !x.round) && gs[0].look === gs[1].look, "and on the stand each guest stands as the same plain gorilla, with no round", JSON.stringify(gs.map((x) => [x.step, x.body, x.round, x.look.length])));
  await H.unroute(`${service.api}/codes/${code2}`);
  await Promise.all([H.waitForURL((u) => /\/d\/[A-Z0-9]{4}-[A-Z0-9]{4}/.test(u.pathname) && !u.pathname.includes(code2), { timeout: 20000 }), H.click("#od-join")]);
  await H.goto(H.url(), { waitUntil: "load" });
  await settled(H);
  v = await page(H);
  chk(v.button === "Start" && v.rows.length === 1 && v.rows[0].you, "Again makes another, with its maker in it", JSON.stringify([v.button, v.rows]));
} catch (e) {
  chk(false, "the gate ran to its end", String((e && e.stack) || e).slice(0, 600));
} finally {
  await browser.close();
  service.stop();
}
console.log(`\ncompetition: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
