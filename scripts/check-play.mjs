#!/usr/bin/env node
/* Play (plans/competing.md, release 1): one press from Compete's menu or
   page to a rated text, the P key from a page with no test, and the kind
   it brings.

     A. The build without accounts holds no Play: no link, no key, no row
        in the list of shortcuts, and no word of it in the guide.
     B. With accounts, Play is the first link of Compete's page: one press
        from the phone's bar. The header's panels are one height, and
        Compete's is full, so it is not there; P is.
     C. Signed out, the press starts a medium quote unranked. Signed in,
        a ranked medium quote; after a ranked run of another kind, that
        kind; a text fixed for a day and one quote's own board are not
        remembered; a kind that is no board's id is not followed.
     D. P goes where the link goes, from a page with no test and from a
        results card. It does nothing on a page whose keys belong to a
        test, in a field, over a dialog, with the one-key shortcuts
        turned off, or in a child's place.
     E. The list of shortcuts holds the row, and says when it is off.
     F. Your standing (release 3), first on Compete's page for someone
        signed in: the rating, its place, the season's line, what today
        added, and the league's place with its mark and its move, a link
        to Rating; its room kept from a note of the last visit, so nothing
        moves; beside Play at 1440 and over it on a phone, where the
        fullest state ends above the bar; no line under
        three days of runs; no card with no rating, on a first visit, or
        signed out, when nothing is asked of the service; gone when the
        service cannot be reached.

   No account service is needed: being signed in is a session in the
   browser's storage, and the ranked page is only asked for, not typed.
   Usage: BASE_URL=http://127.0.0.1:PORT npm run play */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("SKIP  play needs BASE_URL, a served build"); process.exit(0); }
const ACCOUNTS = existsSync(join(ROOT, "_site", "menu", "compete", "index.html"));
let passed = 0, failed = 0;
const chk = (ok, what, seen = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}${!ok && seen !== "" ? `: ${typeof seen === "string" ? seen : JSON.stringify(seen)}` : ""}`); };
const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
const RANKED = "/practice/?ranked=quote-medium", PLAIN = "/practice/?mode=quote&quote=medium";

/* Where this build asks for the account service, or "" with no accounts. */
const SERVICE = ACCOUNTS ? ((/<meta[^>]*gt-api[^>]*>/.exec(readFileSync(join(ROOT, "_site", "menu", "compete", "index.html"), "utf8")) || [""])[0].match(/https?:\/\/[^\s"'>]+/) || [""])[0] : "";
const browser = await chromium.launch(), errors = [];
/* A browser of its own: `store` is what its storage holds before any page. */
async function open(path, { store = {}, width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
  /* The account service is not there; a page that asks it is answered at
     once. The address is the build's own: another gate may have a service
     of its own up at it in the same minute, and it would rightly say that
     this gate's stand-in session is nobody's. */
  await ctx.route((u) => /localhost:8791|api\.guerillatype\.com/.test(u.href) || (!!SERVICE && u.href.startsWith(SERVICE)), (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  await ctx.addInitScript((s) => { try { if (!sessionStorage.getItem("gate-play")) { sessionStorage.setItem("gate-play", "1"); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } } catch { /* a page with no storage */ } }, store);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${path}: ${e}`));
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.openShortcuts, null, { timeout: 15000 }).catch(() => {});
  return p;
}
const where = (p) => p.evaluate(() => location.pathname + location.search);
const settle = (p, ms = 500) => p.waitForTimeout(ms);
/* Press a key and say where the page is afterward. */
async function key(p, k, ms = 700) { await p.keyboard.press(k); await settle(p, ms); return where(p); }

if (!ACCOUNTS) {
  const p = await open("/guide/keyboard-shortcuts/");
  chk((await p.locator("a[data-play]").count()) === 0, "A. without accounts, no page holds Play");
  chk((await key(p, "p")) === "/guide/keyboard-shortcuts/", "A. without accounts, P goes nowhere");
  await p.evaluate(() => window.openShortcuts());
  chk(!(await p.locator("#shortcuts-overlay dt").allInnerTexts()).some((t) => t.trim() === "P"), "A. without accounts, the list of shortcuts has no P");
  const guide = readFileSync(join(ROOT, "_site", "guide", "keyboard-shortcuts", "index.html"), "utf8");
  chk(!/<code>P<\/code>/.test(guide), "A. without accounts, the guide's table has no P");
  await p.context().close();
} else {
  /* B. The first link, on the page and in the panel. */
  {
    const p = await open("/menu/compete/", { width: 390, height: 844 });
    const first = await p.evaluate(() => { const a = document.querySelector("main [data-menu-contents] a[href]"); const r = a.getBoundingClientRect(); return { play: a.hasAttribute("data-play"), words: a.querySelector(".mc-lead__label").textContent.trim(), h: Math.round(r.height), top: Math.round(r.top), cut: a.scrollWidth > a.clientWidth + 1 }; });
    chk(first.play && first.words === "Play", "B. Play is the first link of Compete's menu on its page", first);
    const links = await p.evaluate(() => [...document.querySelectorAll("main [data-compete-front] a[href]")].filter((a) => a.getClientRects().length).map((a) => (a.querySelector(".mc-lead__label") || a.querySelector(".mc-row__label") || a.querySelector("span") || a).textContent.trim()));
    chk(links.join() === "Play,Race,Sign in to get ranked,Daily 50 words,Weekly hour,Leaderboards,Everything in Compete", "B. signed out, Compete's page is seven links: Play, Race under it, the sign-in line, what is on now, the leaderboards, and Everything in Compete", links);
    chk(first.h >= 44 && first.top < 400 && !first.cut, "B. on a phone it is 44 px tall or more, in the first screen, and not cut", first);
    chk((await p.locator("main a[data-play]").getAttribute("href")) === PLAIN, "C. signed out, Play is a medium quote, unranked");
    await p.locator("main a[data-play]").click();
    await p.waitForURL((u) => u.pathname === "/practice/", { timeout: 15000 }).catch(() => {});
    chk((await where(p)) === PLAIN, "C. signed out, one press starts it", await where(p));
    await p.context().close();
  }
  {
    const p = await open("/menu/compete/", { store: { "tt:session.v1": session() } });
    chk((await p.locator("main a[data-play]").getAttribute("href")) === RANKED, "C. signed in, Play is a ranked medium quote");
    chk((await p.locator("#section-panel-compete a[data-play]").count()) === 0, "B. the header's panel, which is one height with the others, holds no Play: there the key is P");
    /* E. The row in the list. */
    await p.evaluate(() => window.openShortcuts());
    const rows = await p.evaluate(() => [...document.querySelectorAll("#shortcuts-overlay dt")].map((dt) => [dt.textContent.trim(), dt.nextElementSibling.textContent.trim()]));
    chk(rows.some(([k, d]) => k === "P" && d === "Play, a rated text, on a page with no test or game"), "E. the list of shortcuts holds P", rows.filter(([k]) => k === "P"));
    chk((await key(p, "p")) === "/menu/compete/", "D. P does nothing over a dialog");
    await p.keyboard.press("Escape"); await settle(p, 300);
    /* D. In a field. */
    await p.evaluate(() => window.openSearch && window.openSearch()); await settle(p, 600);
    await p.keyboard.type("p"); await settle(p, 300);
    chk((await where(p)) === "/menu/compete/", "D. P types in the search field");
    await p.keyboard.press("Escape"); await settle(p, 300);
    await p.evaluate(() => { const a = document.activeElement; if (a && a.blur) a.blur(); });
    const went = await key(p, "p", 1500);
    chk(went === RANKED, "D. P goes to Play from a page with no test", went);
    await p.context().close();
  }
  /* C. The kind remembered. */
  for (const [board, want, what] of [["time-15", "/practice/?ranked=time-15", "a ranked 15 seconds is remembered"], ["daily", RANKED, "the Daily is not"], ["q-nonesuch", RANKED, "one quote's own board is not"]]) {
    const p = await open(`/practice/?ranked=${board}`, { store: { "tt:session.v1": session() } });
    await settle(p, 2500);
    await p.goto(`${B}/menu/compete/`, { waitUntil: "load" }); await settle(p, 600);
    const href = await p.locator("main a[data-play]").getAttribute("href");
    chk(href === want, `C. ${what}`, href);
    await p.context().close();
  }
  {
    const p = await open("/menu/compete/", { store: { "tt:session.v1": session(), "gt:play": "x\"><b>" } });
    chk((await p.locator("main a[data-play]").getAttribute("href")) === RANKED, "C. a kind that is not a board's id is not followed");
    await p.context().close();
  }
  /* D. Where the keys belong to a test. */
  {
    const p = await open("/", { store: { "tt:session.v1": session() } });
    await p.waitForFunction(() => window.__tt && window.__tt.host && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
    chk((await key(p, "p")) === "/", "D. P on a page with a test goes nowhere: the key is the test's");
    await p.context().close();
  }
  {
    /* The results card: the run is over, so the key is free again. */
    const p = await open("/practice/?mode=words&words=10", { store: { "tt:session.v1": session() } });
    await p.waitForFunction(() => window.__tt && window.__tt.host && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
    for (const ch of Array.from(await p.evaluate(() => String(window.__tt.target)))) { await p.keyboard.type(ch); await p.waitForTimeout(70 + (ch.charCodeAt(0) % 5) * 22); }
    await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 20000 }).catch(() => {});
    await settle(p, 1200);
    const went = await key(p, "p", 1500);
    chk(went === RANKED, "D. P goes to Play from a results card", went);
    await p.context().close();
  }
  {
    const p = await open("/menu/compete/", { store: { "tt:session.v1": session() } });
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, singleKeyShortcutsOff: true }; return x; }); });
    const stays = await key(p, "p");
    await p.evaluate(() => window.openShortcuts());
    const row = await p.evaluate(() => { const dt = [...document.querySelectorAll("#shortcuts-overlay dt")].find((d) => d.textContent.trim() === "P"); return dt ? dt.nextElementSibling.textContent.trim() : ""; });
    chk(stays === "/menu/compete/" && row === "Play, a rated text: turned off", "D, E. with the one-key shortcuts turned off, P does nothing and the list says so", { stays, row });
    await p.context().close();
  }
  /* A page that types without a field keeps its keys: P is asked for there. */
  {
    const p = await open("/first-keys/");
    await p.click('[data-stop="find-amoste"]');
    const began = await p.waitForFunction(() => document.querySelector('[data-state="play"]'), null, { timeout: 15000 }).then(() => true, () => false);
    await p.evaluate(() => { const x = document.activeElement; if (x && x.blur) x.blur(); });
    const at = await key(p, "p", 1200);
    chk(began && at === "/first-keys/", "D. P in a lesson of First keys is the child's", { began, at });
    await p.context().close();
  }
  {
    const p = await open("/games/race-of-two/");
    await p.waitForFunction(() => document.getElementById("duo") && "ready" in document.getElementById("duo").dataset, null, { timeout: 20000 }).catch(() => {});
    await p.click("#duo-go"); await settle(p, 1500);
    const phase = await p.evaluate(() => document.getElementById("duo").dataset.phase), at = await key(p, "p", 1200);
    chk(phase !== "start" && at === "/games/race-of-two/", "D. P in a race of two is the racers'", { phase, at });
    await p.context().close();
  }
  /* Every page typed on keeps its letters, from its start to its end: with
     nothing holding the focus, P and R go nowhere. */
  for (const path of ["/first-keys/", "/games/race-of-two/", "/dispatcher/", "/keyboard/your-hands/", "/welcome/"]) {
    const p = await open(path); await settle(p, 1200);
    const at = [];
    for (const k of ["p", "r"]) { await p.evaluate(() => { const x = document.activeElement; if (x && x.blur) x.blur(); }); at.push(await key(p, k, 900)); }
    chk(at.every((a) => a.startsWith(path)), `D. on ${path} P and R are letters`, at);
    await p.context().close();
  }
  {
    const p = await open("/menu/compete/", { store: { "tt:session.v1": session() } });
    await p.evaluate(() => document.documentElement.setAttribute("data-child", ""));
    chk((await key(p, "p")) === "/menu/compete/", "D. in a child's place P does nothing");
    await p.context().close();
  }
}
/* F. Your standing, first on Compete's page (release 3). The service is a
   stand-in, answered here. */
if (ACCOUNTS) {
  const API = ((/<meta[^>]*gt-api[^>]*>/.exec(readFileSync(join(ROOT, "_site", "menu", "compete", "index.html"), "utf8")) || [""])[0].match(/https?:\/\/[^\s"'>]+/) || [""])[0];
  const cors = { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS" };
  const today = new Date().toISOString().slice(0, 10);
  const RATING = { season: "2026-Q4", current: true, points: 1161, runs: 26, full: 250, place: 7, of: 13, placeText: "7th of 13", kinds: [], best: [], line: [["2026-12-01", 400], ["2026-12-09", 870], ["2026-12-20", 1110], [today, 1161]], public: true };
  const LEAGUES = { signedIn: true, on: true, level: "foothill", moved: null, board: { members: 13, listed: true, entries: [{ rank: 3, handle: "SwiftHeron", points: 80 }, { rank: 4, handle: "QuietOtter", points: 71, move: "up", me: true }] } };
  async function stand({ signedIn = true, rating = RATING, wait = 0, down = false, width = 390, note = "line" } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
    const asked = [];
    await ctx.route(`${API}/**`, async (r) => {
      const req = r.request(), u = new URL(req.url());
      asked.push(u.pathname);
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      if (down) return r.abort();
      const json = (body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) }).catch(() => {});
      if (u.pathname === "/rating/me") { await new Promise((ok) => setTimeout(ok, wait)); return json(rating); }
      if (u.pathname === "/leagues") return json(LEAGUES);
      return json({ error: "not_found", message: "No such endpoint." }, 404);
    });
    /* The note of the last visit, as pages/compete-stand.js leaves it. */
    if (signedIn) await ctx.addInitScript(([v, n]) => { try { if (!sessionStorage.getItem("gate-stand")) { sessionStorage.setItem("gate-stand", "1"); localStorage.setItem("tt:session.v1", v); if (n) localStorage.setItem("gt:stand", JSON.stringify({ id: "u-1", kind: n })); } } catch { /* none */ } }, [session(), note]);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`stand: ${e}`));
    await p.goto(`${B}/menu/compete/`, { waitUntil: "load" });
    const read = () => p.evaluate(() => {
      const c = document.querySelector("[data-compete-stand]"), m = document.querySelector("main a[data-play]"), r = c.getBoundingClientRect(), pr = m.getBoundingClientRect(), chart = c.querySelector("[data-stand-line]");
      const firstRow = document.querySelector("main .cf-run .mc-row__label").getBoundingClientRect();
      return { shown: c.checkVisibility({ visibilityProperty: true }), room: Math.round(r.height), top: Math.round(r.top + scrollY), w: Math.round(r.width), text: c.innerText.replace(/\s+/g, " ").trim(),
        line: chart.querySelector("polyline").getAttribute("points").split(" ").filter(Boolean).length, lineShown: !chart.hidden, dot: Math.round(chart.querySelector(".cp-stand__dot").getBoundingClientRect().width), base: chart.querySelector("line").getAttribute("y1"), ground: chart.querySelector("polygon").getAttribute("points").split(" ").filter(Boolean).length,
        mark: !!c.querySelector("[data-stand-league] svg"), move: [...c.querySelectorAll("[data-stand-move]")].filter((e) => !e.hidden).map((e) => e.dataset.standMove + ":" + e.textContent.trim()).join(),
        play: Math.round(pr.top + scrollY), playH: Math.round(pr.height), playW: Math.round(pr.width), edge: Math.round(c.querySelector(".cp-stand__label").getBoundingClientRect().left - firstRow.left),
        /* Where the page's last row ends and the phone's bar begins, with the page at its top. */
        end: Math.round(document.querySelector("main .mc-all").getBoundingClientRect().bottom + scrollY), bar: (() => { const t = document.querySelector(".tab-bar"); return t && t.getClientRects().length ? Math.round(t.getBoundingClientRect().top) : 0; })(),
        rows: [...document.querySelectorAll("main .cf-run")].filter((e) => e.getClientRects().length).length, low: Math.min(...[...document.querySelectorAll("main .mc-row, main .mc-all, main .mc-lead")].filter((e) => e.getClientRects().length).map((e) => Math.round(e.getBoundingClientRect().height))),
        href: c.getAttribute("href"), note: localStorage.getItem("gt:stand"), wide: document.documentElement.scrollWidth > innerWidth, cut: [...c.querySelectorAll("*")].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" && !e.closest(".visually-hidden")) };
    });
    return { p, ctx, asked, read };
  }
  const filled = (p) => p.waitForFunction(() => !document.querySelector("[data-compete-stand]").hidden, null, { timeout: 8000 }).catch(() => {});
  for (const width of [320, 390, 1440]) {
    const { p, ctx, read } = await stand({ wait: 900, width });
    await p.waitForTimeout(300);
    const a = await read();
    await filled(p);
    const b = await read();
    chk(b.shown && b.text === "Your rating this season 1,161 7th of 13 Today +51 Foothill league 4th Moves up" && b.href === "/rating/", `F. at ${width} px, signed in, the card says the rating, its place, what today added, and the league's place, and leads to Rating`, b);
    chk(b.line === 4 && b.lineShown && b.dot >= 6 && b.ground === 6 && Number(b.base) > 30, `F. at ${width} px, the season's line is drawn, a point for each day, with a dot at today, its ground, and a rule where the season began`, b);
    chk(b.mark && b.move === "up:Moves up", `F. at ${width} px, the league has its mark, and an arrow named Moves up where the place stands to move`, b);
    chk(!a.shown && a.room === b.room && a.play === b.play && a.top === b.top && !b.wide && !b.cut, `F. at ${width} px, its room is kept before the answer, so Play does not move, and nothing is cut`, [a, b]);
    chk(Math.abs(b.edge) <= 3, `F. at ${width} px, the card's words start where the rows under it start`, b.edge);
    if (width === 1440) chk(b.play === b.top && Math.abs(b.playH - b.room) <= 1 && b.w > b.playW * 1.8 && b.w < b.playW * 2.2, "F. at 1440 px the card and Play stand on one row, the card two thirds and Play one third and as tall", b);
    else chk(b.play >= b.top + b.room, `F. at ${width} px Play stands under the card`, b);
    /* The fullest state a person can have: a rating with its season's
       line, what today added, and a league, and every row of On now. */
    if (width === 390) chk(b.rows === 4 && b.bar > 0 && b.end <= b.bar && b.low >= 44, "F. at 390 by 844, the fullest state ends above the bar: the line, today's gain, the league, and all four rows of On now, with no row under 44 px", { end: b.end, bar: b.bar, rows: b.rows, low: b.low });
    await ctx.close();
  }
  {
    const { p, ctx, read } = await stand({ note: "plain", rating: { ...RATING, line: RATING.line.slice(-2) } });
    await filled(p);
    const b = await read();
    chk(b.shown && !b.lineShown && b.text.startsWith("Your rating this season 1,161 7th of 13"), "F. with fewer than three days of runs no line is drawn, and the card is the shorter for it", b);
    await ctx.close();
  }
  {
    const { p, ctx, read } = await stand({ note: "" });
    await p.waitForTimeout(1500);
    const b = await read();
    chk(!b.shown && b.room === 0 && JSON.parse(b.note || "{}").kind === "line", "F. on a first visit with a rating nothing arrives late: no card yet, and the note is left for the next visit", b);
    await p.reload({ waitUntil: "load" }); await filled(p);
    chk((await read()).shown, "F. and the next visit has the card");
    await ctx.close();
  }
  {
    const { p, ctx, read } = await stand({ note: "", rating: { ...RATING, points: 0, place: null, placeText: "", line: [] } });
    await p.waitForTimeout(1500);
    const b = await read();
    chk(!b.shown && b.room === 0 && !b.note, "F. with no rating yet there is no card and no room for one: Play is first", b);
    await ctx.close();
  }
  {
    const { p, ctx, asked, read } = await stand({ signedIn: false });
    await p.waitForTimeout(1200);
    const b = await read();
    chk(!b.shown && b.room === 0 && asked.length === 0, "F. signed out there is no card, no room for one, and nothing is asked of the service", { b, asked });
    await ctx.close();
  }
  {
    const { p, ctx, read } = await stand({ down: true });
    await p.waitForTimeout(2500);
    const b = await read();
    chk(!b.shown && b.room === 0, "F. when the service cannot be reached the card gives its room back", b);
    await ctx.close();
  }
}
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
