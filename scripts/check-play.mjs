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

const browser = await chromium.launch(), errors = [];
/* A browser of its own: `store` is what its storage holds before any page. */
async function open(path, { store = {}, width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
  /* The account service is not there; a page that asks it is answered at once. */
  await ctx.route(/localhost:8791|api\.guerillatype\.com/, (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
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
    const first = await p.evaluate(() => { const a = document.querySelector("main a[href]:not(.page-title__back)"); const r = a.getBoundingClientRect(); return { play: a.hasAttribute("data-play"), words: a.querySelector(".mc-lead__label").textContent.trim(), h: Math.round(r.height), top: Math.round(r.top), cut: a.scrollWidth > a.clientWidth + 1 }; });
    chk(first.play && first.words === "Play", "B. Play is the first link of Compete's page", first);
    chk((await p.locator('main a[href="/ranked/"]').count()) === 0 && (await p.locator("main .mc-start").getAttribute("aria-label")) === "Ranked runs", "B. it stands where the link to Ranked runs stood, and the choices keep that name for a screen reader");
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
  {
    const p = await open("/menu/compete/", { store: { "tt:session.v1": session() } });
    await p.evaluate(() => document.documentElement.setAttribute("data-child", ""));
    chk((await key(p, "p")) === "/menu/compete/", "D. in a child's place P does nothing");
    await p.context().close();
  }
}
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
