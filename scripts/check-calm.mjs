#!/usr/bin/env node
/* Calm: the whole site, held to the quiet redesign's standard
   (plans/quiet.md; the owner's decisions of 13 November 2026).

   The other gates each guard one feature. This one guards every kind of
   page for what a feature gate cannot see: how small the things to
   press are, how small the text is, how many words and controls a
   screen asks a person to take in, how tall the page is, and how far
   down a control is. It does not say the site is calm yet. It records
   today's numbers as ceilings, one file for each page in
   scripts/lib/calm/ceilings/, and a number may only go down.

   Every page in scripts/lib/calm/pages.mjs (one address for each kind
   of page) is opened as a new visitor at 390x844 (a phone: touch, a
   mobile viewport) and at 1440x900. What is measured
   (scripts/lib/calm/measure.mjs has the exact rules):

     sideways   how far the page scrolls sideways, in px
     small      controls under 44 by 44 px (a link in a line of text:
                24 px with clear space; a control counts with its label,
                and with the row it is stretched over)
     tiny       pieces of text under 12 px
     words      words of interface: every shown word outside the page's
                content (the text to type, literature, the rows of a
                catalog, an article's body: CONTENT in pages.mjs)
     first      controls in the first screen
     screens    the page's height, in screens
     pace       on a page that grows by design with every release (the
                guide and What's new: grows in pages.mjs), its height
                for each 1,000 words of its content, held in place of
                screens (see "Pages that grow" below)
     tabs       tabs in the phone's bar (at 390 only)
     wrapped    card or row titles that take a second line or are cut off
     counts     counts written as words in a card or row ("4 of 15 tiers")
     twice      the same words, or the same figure and unit, twice in one
                card or row
                (the three card rules, the owner's of 9 December 2026:
                CARD_RULES in measure.mjs says what a card, a row and a
                title are; a failure prints each finding with its rule,
                its selector and its text; literature is exempt)

   and for each thing that opens over a page (a menu, a sheet, a dialog,
   the results card), reached a press at a time and measured by itself:

     depth      how many things were opened, one in another, to reach it
     layers     how many dialogs are open at once when it is

   What must hold:
     A.    The measure itself: a page with known answers
           (scripts/lib/calm/fixture.mjs) is measured first, and every
           count must come out as written there. Then a line of the
           site's own Inter must come out as wide as the font makes it:
           the gate's browser is started with text hinting off
           (BROWSER_ARGS in measure.mjs), so that every Chromium breaks
           a line where a visitor's browser does. Hinted, a few titles
           on each long list wrap differently, and each one moves
           `small` by one.
     B, C. Every page, at 390 and at 1440: no measure above its ceiling.
     D.    Everything that opens: the same, and it is as many levels
           down as pages.mjs says.
     E.    The whole site, outright: no page scrolls sideways; the bar
           holds at most six tabs (five once phase 3 is done:
           MAX_BAR_TABS in pages.mjs); a page marked "final" has no
           small control, no tiny text and nothing deeper than two
           levels; every ceilings file belongs to a page that is
           measured; no page throws an error.
     F.    The menus (release 119, plans/menus.md, answer 4; standard
           11 as restated in release 125): a menu page lists every link
           of its section, two presses from the bar, and it may scroll
           (the owner, 22 November 2026: full-width rows, "Library and
           Play may scroll a little on a phone"), so its height is held
           by its ceiling like any page's and every menu page is
           measured at 390. From src/_data/navigation.js, since release
           407 (the menus' contents; the owner, December 10, 2026: "Too
           many links", a few in the menu and the rest one step away): a
           tab opens its section's page, whose menu is the second press
           (the first step, the quick choices, the rows of its three
           groups and its last row); every other link of the section is
           the third, under Everything in <section>, as are, with
           accounts, the six games Compete leaves to All games (release
           385). You's page lists every link of You's, two presses.
           Nothing is more than three presses from the bar. No group
           page is built or measured any more.
           The list of Settings' groups, /settings/ (release 128), fits
           one phone screen, 390 by 844, without scrolling.

   A value above its ceiling fails, and the line names the page, the
   measure, the value and the ceiling, and under it the worst few
   offenders. A value under its ceiling passes, with a note that the
   ceiling can go down. One measure has a tolerance, because a line of
   text that wraps differently on another machine moves it: `screens`,
   by 0.1. Every other measure is exact.

   Pages that grow. The guide gains lines and What's new an entry with
   nearly every release, by design, so a ceiling in screens failed on
   almost every release until someone raised it. On these two pages
   (grows: true in pages.mjs) the height is held as pace: screens tall
   for each 1,000 words of the page's content (CONTENT in pages.mjs),
   so the ceiling follows the content, and a layout that spends more
   height on the same words still fails. pace only goes down, like
   every other ceiling. Its tolerance is the same tenth of a screen,
   plus 2 percent, since one entry's short lines take a little more
   height for their words than the average (plans/boards.md, "Faster
   release checks"). Every other measure on these pages is held as on
   any other page.

   The same numbers on every run. Text is set unhinted (A, above). A
   page is opened with nothing stored, on the same day (13 November
   2026), with the same words drawn for a test, service workers off,
   the account service answered as unreachable and the hosts
   gate-browser answers answered. It is
   stepped through from top to bottom once, so what it draws late is
   drawn. Then it is measured at rest: the gate holds the clock (see
   "The clock" below), and reads the page until two readings agree.

   CALM_WRITE=1 writes ceilings: it makes the missing ones and lowers
   the ones a page is now under, for the build it is run against. It
   never raises one. To raise a ceiling, edit its file by hand, with the
   owner's word, and say why in the commit.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run calm
          (needs a built site served, an OG_SKIP=1 build is fine; run
          with the same GT_ACCOUNTS as the build)
          CALM_WRITE=1 BASE_URL=... npm run calm     write ceilings
          CALM_WRITE=1 npm run release-check -- --only=calm
                                           both builds' ceilings at once
          npm run calm -- --only=settings,open-options  just these
          npm run calm -- --table          the numbers, as a table
          npm run calm -- --all            every offender, not the worst few
   The last run's numbers and offenders are kept in
   .cache/calm/<build>.json. */
import { ROOMS_ON } from "./lib/rooms-switch.mjs";
import { settled } from "./lib/settled.mjs";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { resolve, dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { get as httpGet } from "node:http";
import { chromium, settingsAsBuilt, keyCardAsBuilt } from "./lib/gate-browser.mjs";
/* Settings is measured as a visitor has it: one group at a time. */
settingsAsBuilt();
keyCardAsBuilt();
import { PAGES, STATES, CONTENT, BAR, MAX_BAR_TABS, MAX_DEPTH, MENU_PAGE, MAX_PRESSES, ONE_SCREEN_PAGE, MAX_MENU_SCREENS } from "./lib/calm/pages.mjs";
import { CARD_RULES, SIZES, BASE_SIZES, DAY, BROWSER_ARGS, SAME_DICE, SAME_DAY, LATER, measureInPage, scrollThrough, nextFrame, watchNetwork, measureAtRest } from "./lib/calm/measure.mjs";
import { FIXTURE, EXPECT, TEXT, textFixture } from "./lib/calm/fixture.mjs";
import { SEEDS } from "./lib/calm/seeds.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/* release-check runs the accounts-on build's gates in a copy of the tree
   (.cache/release-check/accounts). The ceilings are read from, and
   written to, the tree the copy was made from, so a CALM_WRITE=1 run
   through release-check lands in the files git tracks. */
const HOME = /[\\/]\.cache[\\/]release-check[\\/]accounts$/.test(ROOT) ? resolve(ROOT, "..", "..", "..") : ROOT;
const CEILINGS = join(HOME, "scripts", "lib", "calm", "ceilings");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const WRITE = process.env.CALM_WRITE === "1";
/* CALM_RAISE="<the owner's decision>" with CALM_WRITE=1 also raises a
   ceiling a page is over, to what it measures. A ceiling only goes down
   on its own; a rise needs a decision of the owner's, recorded in
   plans/quiet.md and named here and in the commit. It never lets a page
   go deeper than the standard's two levels. First used on 14 November
   2026, when the owner chose to raise the ceilings the quiet redesign
   exceeds by design. */
const RAISE = WRITE ? (process.env.CALM_RAISE || "").trim() : "";
const JOBS = Math.max(1, Number(process.env.CALM_JOBS) || 4);
const args = process.argv.slice(2);
const flag = (name) => { const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`)); return !a ? undefined : a.includes("=") ? a.slice(a.indexOf("=") + 1) : true; };
for (const a of args) if (!/^--(only=.+|table|all)$/.test(a)) { console.error(`calm: unknown option ${a}. See the top of scripts/check-calm.mjs.`); process.exit(2); }
const ONLY = typeof flag("only") === "string" ? flag("only").split(",").map((s) => s.trim()).filter(Boolean) : null;
const TABLE = !!flag("table"), ALL = !!flag("all");
const WORST = ALL ? 10000 : 6;

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x) : ""}`); ok ? pass++ : fail++; return ok; };
const note = (n) => console.log(`  NOTE  ${n}`);
function stop(message) {
  console.log(`  FAIL  ${message}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  console.log(`\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
}
process.on("unhandledRejection", (e) => stop(`unhandled rejection — ${e?.message ?? e}`));

/* ── the measures ─────────────────────────────────────────────────── */
/* [its name in a ceilings file, what a failure calls it, where it is
   kept: at every size, on the phone only, or for a thing that opens] */
const MEASURES = [
  ["sideways", "px of sideways scroll", "all"],
  ["small", "controls under 44 px", "all"],
  ["tiny", "pieces of text under 12 px", "all"],
  ["words", "words of interface", "all"],
  ["first", "controls in the first screen", "all"],
  ["screens", "screens tall", "all"],
  ["pace", "screens tall for each 1,000 words of content", "grows"],
  /* The card rules (the owner, 9 December 2026; CARD_RULES in
     measure.mjs): findings, each printed with its page, rule, text and
     selector when a page goes over. */
  ["wrapped", "card or row titles that wrap or are cut off", "all"],
  ["counts", 'counts written as words in a card or row ("4 of 15 tiers")', "all"],
  ["twice", "words or figures said twice in one card or row", "all"],
  ["tabs", "tabs in the bar", "phone"],
  ["depth", "levels down", "opens"],
  ["layers", "dialogs open at once", "opens"],
];
/* The one measure that is not exact from machine to machine: a
   paragraph that wraps a line sooner or later moves a long page by a
   tenth of a screen. */
const TOLERANCE = { screens: 0.1 };
/* pace (a page that grows): the same tenth of a screen, in its unit,
   and 2 percent of the ceiling for the mix of short and long lines a
   new entry brings. */
const toleranceOf = (task, key, ceiling) => key === "pace"
  ? 0.1 / Math.max(task.m.contentWords / 1000, 0.001) + 0.02 * ceiling
  : (TOLERANCE[key] || 0);
const keysFor = (task) => MEASURES.filter(([k, , where]) =>
  (where === "all" && !(k === "screens" && task.grows && !task.state)) ||
  (where === "grows" && task.grows && !task.state) ||
  (where === "phone" && task.size === "390" && !task.state) || (where === "opens" && task.state)).map(([k]) => k);
const CALLED = Object.fromEntries(MEASURES.map(([k, w]) => [k, w]));

/* ── which build is this ──────────────────────────────────────────── */
const site = (await import(pathToFileURL(join(ROOT, "src", "_data", "site.js")).href)).default;
const BUILD = site.accounts.enabled ? "on" : "off";
/* node:http, not fetch (release-check says why: an unread fetch body on
   a socket the server closes can kill Node 22). */
const fetchText = (url) => new Promise((ok) => {
  const req = httpGet(url, { timeout: 15000 }, (res) => { let s = ""; res.setEncoding("utf8"); res.on("data", (d) => (s += d)); res.on("end", () => ok({ status: res.statusCode, body: s })); });
  req.on("error", (e) => ok({ status: 0, body: "", error: e.message }));
  req.on("timeout", () => { req.destroy(); ok({ status: 0, body: "", error: "timed out" }); });
});
console.log(`calm: the accounts-${BUILD} build at ${B}${WRITE ? ", writing ceilings" : ""}`);
const home = await fetchText(`${B}/`);
if (home.status !== 200) stop(`${B}/ did not answer (${home.error || home.status}). Serve a built site and set BASE_URL.`);
/* A build with accounts on names the account service on every page
   (layouts/base.njk, <meta name="gt-api">; the build's minifier may drop
   the quotes and put the attributes in another order). */
const apiTag = (/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i.exec(home.body) || [""])[0];
const API = ((/\bcontent=["']?([^"'\s>]+)/i.exec(apiTag) || [])[1] || "").replace(/\/$/, "") || null;
if (!!API !== (BUILD === "on")) {
  stop(`the site at ${B} was built with accounts ${API ? "on" : "off"}, and this run has GT_ACCOUNTS ${BUILD === "on" ? "set to 1" : "unset"}. Run with the same GT_ACCOUNTS as the build: each build has its own ceilings.`);
}

/* ── the ceilings ─────────────────────────────────────────────────── */
const fileOf = (slug) => join(CEILINGS, `${slug}.json`);
function readCeilings(slug) {
  try { return JSON.parse(readFileSync(fileOf(slug), "utf8")); } catch (e) {
    if (e.code === "ENOENT") return null;
    throw new Error(`${relative(HOME, fileOf(slug))} is not JSON: ${e.message}`);
  }
}
/* One size to a line, so a change to a ceiling is a change to one line. */
function ceilingsText(data) {
  const lines = ["{"];
  const head = Object.entries(data).filter(([k]) => k !== "off" && k !== "on");
  const builds = ["off", "on"].filter((b) => data[b]);
  head.forEach(([k, v], i) => lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)}${i < head.length - 1 || builds.length ? "," : ""}`));
  builds.forEach((b, i) => {
    lines.push(`  ${JSON.stringify(b)}: {`);
    const sizes = Object.keys(data[b]).sort((x, y) => Number(x) - Number(y));
    sizes.forEach((s, j) => {
      const inner = Object.entries(data[b][s]).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ");
      lines.push(`    ${JSON.stringify(s)}: { ${inner} }${j < sizes.length - 1 ? "," : ""}`);
    });
    lines.push(`  }${i < builds.length - 1 ? "," : ""}`);
  });
  lines.push("}");
  return lines.join("\n") + "\n";
}
/* Both builds' runs may write at once (release-check runs them side by
   side): one at a time, each reading a file again before it writes its
   own half of it. */
function withLock(fn) {
  mkdirSync(CEILINGS, { recursive: true });
  const lock = join(CEILINGS, ".lock");
  for (let i = 0; ; i++) {
    try { mkdirSync(lock); break; } catch (e) {
      if (e.code !== "EEXIST") throw e;
      try { if (Date.now() - statSync(lock).mtimeMs > 30000) rmSync(lock, { recursive: true, force: true }); } catch {}
      if (i > 400) throw new Error(`${relative(HOME, lock)} is held by another run; remove it if none is running`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
  try { return fn(); } finally { rmSync(lock, { recursive: true, force: true }); }
}

/* ── opening a page ───────────────────────────────────────────────── */
const browser = await chromium.launch({ args: BROWSER_ARGS });
console.log(`measured in Chromium ${browser.version()}`);
const pageErrors = [];

/* The clock. Every page opens at the same instant (DAY). Some things on
   a page come or go by a timer (a note that leaves after four seconds,
   a text marked as read a second after its end is seen), so a page
   measured a little sooner on one run and a little later on the next
   would give two answers. Each is measured at rest instead: as it
   stands ten minutes on, with the timers due by then run and the
   seconds after them played out.

   For a page, and for a thing opened by a press, the clock is the
   browser's own and only its timers are brought forward (LATER in
   measure.mjs): frames stay frames, so the page's scroll code runs in
   a visitor's order. Where the gate types a test, the clock is
   Playwright's, which can be stopped between keys, so the test is
   typed at the same speed on any machine. (Not everywhere: that clock
   makes a frame a timer, and a page that sets one thing both from a
   frame and from what it watches then ends up either way.) */
const AT = (minutes) => new Date(Date.parse(DAY) + minutes * 60000);
async function rest(page, quiet, typed) {
  await quiet();
  if (typed) await page.clock.pauseAt(AT(10));
  /* Twice: what the timers asked the network for, and what its answers set going. */
  for (let i = 0; i < 2; i++) {
    if (typed) await page.clock.runFor(1500);
    else await page.evaluate(() => window.__calmLater());
    await page.evaluate(nextFrame);
    await quiet();
  }
}

async function open(task) {
  const ctx = await browser.newContext({ ...SIZES[task.size], serviceWorkers: "block", reducedMotion: "reduce", colorScheme: "light", locale: "en-US", timezoneId: "UTC" });
  await ctx.addInitScript(SAME_DICE);
  if (task.typed) await ctx.clock.install({ time: AT(0) });
  else { await ctx.addInitScript(SAME_DAY); await ctx.addInitScript(LATER); }
  const page = await ctx.newPage();
  page.on("pageerror", (e) => pageErrors.push(`${task.label}: ${String(e).slice(0, 160)}`));
  if (API) {
    /* The account service, unreachable: the same on every run, whether
       or not another gate has a local one up on that port. By the
       DevTools protocol, as gate-browser answers its hosts, so the page
       keeps its HTTP cache. */
    const cdp = await ctx.newCDPSession(page);
    cdp.on("Fetch.requestPaused", (e) => { cdp.send("Fetch.failRequest", { requestId: e.requestId, errorReason: "ConnectionRefused" }).catch(() => {}); });
    await cdp.send("Fetch.enable", { patterns: [{ urlPattern: `${API}/*` }] });
  }
  const quiet = watchNetwork(page);
  const lost = [];
  page.on("requestfailed", (r) => { if (r.resourceType() === "font" && !/ABORTED/.test((r.failure() || {}).errorText || "")) lost.push(r.url().replace(/^.*\/|\?.*$/g, "")); });
  /* A page that is shown with something on it (Achievements, Missions):
     the profile is written first, in the page's own storage. */
  if (task.seed) {
    await page.goto(B + "/privacy/", { waitUntil: "load", timeout: 45000 });
    await page.evaluate(SEEDS[task.seed].run, SEEDS[task.seed].arg);
  }
  const res = await page.goto(B + task.url, { waitUntil: "load", timeout: 45000 });
  if (!res || res.status() !== 200) throw new Error(`${task.url} answered ${res ? res.status() : "nothing"}: is the page still built? (scripts/lib/calm/pages.mjs)`);
  if (task.test) {
    /* The page's own engine on its text, not only the early script's drawing of it. */
    await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
    await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char") && !/^Loading/.test((document.getElementById("tt-hint") || {}).textContent || ""), null, { timeout: 20000 });
  }
  /* A page drawn from the profile it was seeded with: wait for its rows. */
  if (task.wait) await page.waitForSelector(task.wait, { timeout: 20000 });
  await quiet();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  /* A test's bar fills in after its text: a quiz's choices come with
     its questions, so Capitals at 390 once measured short (release 186).
     Wait for the bar to stop moving; a typed task's clock is stopped, so
     it is left as it is. */
  if ((task.test || task.url.startsWith("/practice/")) && !task.typed) await settled(page, { boxes: "#site-header, main, #tt-text, #tt-bar, #tt-mode-bar" });
  return { ctx, page, quiet, lost };
}

const press = (page, task, sel) => (SIZES[task.size].hasTouch ? page.tap(sel, { timeout: 8000 }) : page.click(sel, { timeout: 8000 }));

/* Ten words, typed at the same pace on any machine: the clock is
   stopped and moved on 75 ms a key (160 wpm, under the speed the engine
   questions), so the card that follows has the same speed, the same
   chart and the same lines each time (check-results-card types the same
   test in real time). */
async function typeTheTest(page) {
  const text = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await page.clock.pauseAt(AT(3));
  await page.focus("#tt-input");
  for (const ch of text) { await page.keyboard.type(ch); await page.clock.runFor(75); }
  await page.clock.runFor(2000);
  await page.clock.resume();
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
}

async function measure(task) {
  const { ctx, page, quiet, lost } = await open(task);
  try {
    let depth = 0;
    for (const step of task.steps || []) {
      if (step.comes) { await page.waitForSelector(step.comes, { state: "visible", timeout: 8000 }); depth += 1; }
      else if (step.run) await typeTheTest(page);
      else {
        /* A key (Ctrl K for search) where `key` is set, else a press. A
           step that `closes` what was opened before it (All settings in
           your picture's menu closes the window and the menu as Settings
           opens over the page) stands that many levels higher. */
        if (step.key) await page.keyboard.press(step.key); else await press(page, task, step.press);
        await page.waitForSelector(step.opens, { state: "visible", timeout: 8000 });
        depth += 1 - (step.closes || 0);
      }
      await quiet(200);
    }
    await page.evaluate(scrollThrough, task.land ? { scope: task.scope || null, land: true } : task.scope || null);
    await rest(page, quiet, task.typed);
    if (task.steady) await page.evaluate((m) => { for (const [sel, text] of Object.entries(m)) for (const el of document.querySelectorAll(sel)) el.textContent = text; }, task.steady);
    /* A font whose request failed (a crowded machine) leaves the text in
       the fallback for good: the results card's speed is then 22 px
       shorter, and a fifth row of Details comes into view (December 22,
       2026). Such a page is not the page: it is opened once more, and a
       font that fails twice is reported. */
    if (lost.length) throw new Error(`a font did not load: ${lost.join(", ")}`);
    const m = await measureAtRest(page, { content: CONTENT, cardRules: CARD_RULES, bar: BAR, scope: task.scope || null, keep: WORST });
    if (m.error) throw new Error(m.error);
    if (task.state) m.depth = depth;
    if (task.grows) {
      /* The words of the page's content (CONTENT in pages.mjs) that are
         shown, each counted once, in its outermost content element. */
      m.contentWords = await page.evaluate((content) => {
        const sel = content.join(",");
        let n = 0;
        for (const el of document.querySelectorAll(sel)) {
          if (el.parentElement && el.parentElement.closest(sel)) continue;
          if (!el.getClientRects().length) continue;
          n += (el.innerText.match(/\S+/g) || []).length;
        }
        return n;
      }, CONTENT);
      if (!m.contentWords) throw new Error(`${task.url} shows no words of content to hold its height against (CONTENT in pages.mjs)`);
      m.pace = Math.round((m.screens / (m.contentWords / 1000)) * 1000) / 1000;
    }
    return m;
  } finally { await ctx.close().catch(() => {}); }
}

/* ── A. the measure itself ────────────────────────────────────────── */
console.log("\nA. the measure, on a page with known answers");
let measureIsSound = false;
{
  const ctx = await browser.newContext({ ...SIZES[1440] });
  const page = await ctx.newPage();
  await page.setContent(FIXTURE);
  const m = await page.evaluate(measureInPage, { content: CONTENT, cardRules: CARD_RULES, bar: BAR });
  await ctx.close();
  const got = { ...m, controls: m.seen ? m.seen.controls : undefined, badGrids: (m.badGrids || []).length, badLists: (m.badLists || []).length };
  const off = Object.keys(EXPECT).filter((k) => got[k] !== EXPECT[k]);
  measureIsSound = chk(off.length === 0, `scripts/lib/calm/fixture.mjs reads as written: ${Object.entries(EXPECT).map(([k, v]) => `${k} ${v}`).join(", ")}`,
    off.map((k) => `${k} came out ${got[k]}, not ${EXPECT[k]}`).join("; "));
}
/* Layers (release 370): a dialog inside another is one layer with it
   only when it takes the outer's place. Three small pages prove the
   rule both ways, so it cannot loosen: the inner one in the outer's
   place (the outer's rows hidden, its Close left) is 1; the same two
   with one of the outer's rows still shown and usable is 2; and two
   dialogs side by side are 2. */
{
  const ctx = await browser.newContext({ ...SIZES[390] });
  const page = await ctx.newPage();
  const doc = (rows, nested) => `<!doctype html><title>layers</title><dialog id="outer"><button aria-label="Close">x</button><div id="rows"${rows ? "" : " hidden"}><a href="#a">A row of the outer</a></div>${nested ? '<dialog id="inner"><button>Inside</button></dialog>' : ""}</dialog>${nested ? "" : '<dialog id="inner"><button>Inside</button></dialog>'}`;
  const layersOf = async (rows, nested) => {
    await page.setContent(doc(rows, nested));
    await page.evaluate((nested) => { document.getElementById("outer").showModal(); const i = document.getElementById("inner"); if (nested) i.show(); else i.showModal(); }, nested);
    return (await page.evaluate(measureInPage, { content: CONTENT, cardRules: CARD_RULES, bar: BAR })).layers;
  };
  const inPlace = await layersOf(false, true), bothUsable = await layersOf(true, true), stacked = await layersOf(true, false);
  await ctx.close();
  measureIsSound = chk(inPlace === 1 && bothUsable === 2 && stacked === 2, "layers: a dialog in another's place is one layer; the same two with the outer still usable are two; two stacked are two",
    `in place ${inPlace}, both usable ${bothUsable}, stacked ${stacked}`) && measureIsSound;
}
/* And the browser sets text as wide as the font says (fixture.mjs, TEXT):
   where a line breaks decides how tall a title is, so a browser that
   rounds each letter to a pixel gives other numbers on every long page. */
{
  const ctx = await browser.newContext({ ...SIZES[1440] });
  const page = await ctx.newPage();
  await page.setContent(textFixture(readFileSync(join(ROOT, TEXT.font)).toString("base64")));
  const w = await page.evaluate(async (px) => {
    await document.fonts.load(`500 ${px}px "Calm Inter"`);
    await document.fonts.ready;
    return document.fonts.check(`500 ${px}px "Calm Inter"`) ? document.getElementById("line").getBoundingClientRect().width : null;
  }, TEXT.px);
  await ctx.close();
  const ok = w !== null && Math.abs(w - TEXT.width) <= TEXT.within;
  measureIsSound = chk(ok, `a line of the site's Inter is as wide as the font makes it: "${TEXT.line}" at ${TEXT.px} px, ${TEXT.width} px`,
    ok ? "" : w === null ? `${TEXT.font} did not load` : `it came out ${Math.round(w * 100) / 100} px in Chromium ${browser.version()}: this browser sets text another way, so lines break elsewhere and the ceilings do not apply (scripts/lib/calm/measure.mjs, BROWSER_ARGS)`) && measureIsSound;
}

/* ── the work ─────────────────────────────────────────────────────── */
const tasks = [];
const brief = (url) => (url.length > 44 ? `${url.slice(0, 43)}…` : url);
for (const p of PAGES) {
  if (!p.builds.includes(BUILD) || (ONLY && !ONLY.includes(p.slug))) continue;
  for (const size of BASE_SIZES) tasks.push({ slug: p.slug, url: p.url, size, seed: p.seed || null, wait: p.wait || null, land: !!p.land, test: !!p.test, grows: !!p.grows, steady: p.steady || null, label: `${brief(p.url)} at ${size}`, shown: p.url });
}
for (const s of STATES) {
  if (!s.builds.includes(BUILD) || (ONLY && !ONLY.includes(s.slug))) continue;
  for (const [size, how] of Object.entries(s.at)) {
    tasks.push({ slug: s.slug, url: s.url, size, test: !!s.test, state: true, steps: how.steps, declared: how.depth, scope: how.scope || s.scope,
      typed: how.steps.some((x) => x.run), label: `${s.name} at ${size}`, shown: s.name });
  }
}
if (ONLY) for (const slug of ONLY) if (!tasks.some((t) => t.slug === slug)) stop(`--only: nothing named ${slug} is measured in this build (scripts/lib/calm/pages.mjs).`);

const t0 = Date.now();
{
  /* The tests that are typed take longest, so they start first. */
  const queue = [...tasks].sort((a, b) => Number(!!b.typed) - Number(!!a.typed));
  const lane = async () => {
    for (let task = queue.shift(); task; task = queue.shift()) {
      const t = Date.now();
      try { task.m = await measure(task); } catch {
        /* Once more: a page that timed out on a busy machine. */
        try { task.m = await measure(task); task.again = true; } catch (e) { task.error = String(e.message || e).split("\n")[0]; }
      }
      task.ms = Date.now() - t;
    }
  };
  await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, lane));
}
/* The site's keyboard has a ceiling of its own, which only goes down. */
const KEYBOARD = JSON.parse(readFileSync(join(HOME, "scripts", "lib", "calm", "keyboard-ceiling.json"), "utf8"));
const boards = [];
if (!ONLY) for (const size of Object.keys(KEYBOARD.share)) for (const [where, url, start] of [["on a test", "/practice/?mode=words&words=25"], ["on a lesson", "/practice/?lesson=1"], ["in a game", "/practice/race/", "#game-start"]]) {
  const [width, height] = size.split("x").map(Number), ctx = await browser.newContext({ ...SIZES[390], viewport: { width, height }, serviceWorkers: "block", reducedMotion: "reduce" });
  try {
    const page = await ctx.newPage(); await page.goto(B + url, { waitUntil: "load" });
    if (start) { await page.waitForFunction(() => window.__ttGame); await page.tap(start); await page.waitForFunction(() => window.__ttGame.state === "play"); await page.evaluate(() => document.getElementById("game-pause").click()); }
    await page.waitForSelector("aside.vkbd [data-code]"); await page.waitForTimeout(500);
    const read = async () => (await page.evaluate(measureInPage, { content: CONTENT, cardRules: CARD_RULES, bar: BAR })).keyboard;
    const k = await read();
    await page.evaluate(() => { const b = document.createElement("button"); b.className = "vkbd__tool"; b.id = "fourth"; b.textContent = "More"; document.querySelector("aside.vkbd .vkbd__tools").append(b); });
    const more = await read();
    await page.evaluate(() => { document.getElementById("fourth").remove(); const b = document.createElement("a"); b.href = "/guide/"; b.textContent = "Guide"; document.querySelector("aside.vkbd").prepend(b); });
    boards.push({ where, size, ...k, fourth: more.controls === k.controls + 1 && more.words === k.words + 1, stowed: (await read()).foreign.length === 1 });
  } catch (e) { boards.push({ where, size, error: String(e.message || e).split("\n")[0], foreign: [] }); }
  await ctx.close();
}
await browser.close();
const took = Date.now() - t0;

/* ── judging ──────────────────────────────────────────────────────── */
const files = new Map();
for (const slug of new Set(tasks.map((t) => t.slug))) files.set(slug, readCeilings(slug));
const worstLines = (task, key) => {
  const w = task.m.worst[key];
  if (key === "wrapped" || key === "counts" || key === "twice") return (task.m.found[key] || []).map((o) => `${o.name}  "${o.text}"${o.why ? `  (${o.why})` : ""}`);
  if (!w || !w.length) return [];
  const like = (o) => (o.n > 1 ? ` (${o.n} like it)` : "");
  if (key === "small") return w.map((o) => `${o.name}${like(o)}  ${o.w}x${o.h}${o.text ? `  "${o.text}"` : ""}${o.why || ""}`);
  if (key === "tiny") return w.map((o) => `${o.name}${like(o)}  ${o.px}px  "${o.text}"`);
  if (key === "words") return w.map((o) => `${o.name}  ${o.n} words`);
  if (key === "first") return w.map((o) => `${o.name}  ${o.n} controls`);
  return [];
};
const notes = { made: 0, lowered: 0, canLower: 0, raised: 0 };
const wanted = new Map();    // slug -> [[size, key, value]] to write
function judge(task) {
  if (task.error) { chk(false, `${task.label}: could not be measured`, task.error); return; }
  if (task.m.badGrids && task.m.badGrids.length) { chk(false, `${task.label}: a grid that does not count once`, `${task.m.badGrids.join(", ")}: it needs role group or grid, a name, two members or more, and exactly one in the Tab order`); return; }
  if (task.m.badLists && task.m.badLists.length) { chk(false, `${task.label}: a day's list that does not count once`, `${task.m.badLists.join(", ")}: it needs to be a list with a name, and in each item one title that opens it, a heading, in the Tab order`); return; }
  const file = files.get(task.slug);
  const kept = file && file[BUILD] && file[BUILD][task.size];
  const over = [], under = [], missing = [];
  for (const key of keysFor(task)) {
    const value = task.m[key];
    const ceiling = kept ? kept[key] : undefined;
    if (typeof ceiling !== "number") { missing.push(key); continue; }
    if (value > ceiling + toleranceOf(task, key, ceiling) + 1e-9) over.push([key, value, ceiling]);
    else if (value < ceiling - 1e-9) under.push([key, value, ceiling]);
  }
  const want = (key, value, raised = false) => { if (!wanted.has(task.slug)) wanted.set(task.slug, []); wanted.get(task.slug).push([task.size, key, value, raised]); };
  if (missing.length) {
    if (WRITE) { for (const key of missing) want(key, task.m[key]); notes.made += missing.length; }
    else chk(false, `${task.label}: no ceiling yet for ${missing.join(", ")}`, `run with CALM_WRITE=1 in this build, and commit ${relative(HOME, fileOf(task.slug))}`);
  }
  for (const [key, value, ceiling] of over) {
    if (RAISE && !(key === "depth" && value > MAX_DEPTH)) { want(key, value, true); notes.raised++; note(`${task.label}: ${CALLED[key]}: ${ceiling} RAISED to ${value} (${RAISE})`); continue; }
    chk(false, `${task.label}: ${CALLED[key]}: ${value}, and the ceiling is ${ceiling}`, key === "depth" ? `(the standard is ${MAX_DEPTH})` : key === "pace" ? `(${task.m.screens} screens for ${task.m.contentWords} words of content: the layout takes more height for its words than before)` : "");
    for (const line of worstLines(task, key)) console.log(`          ${line}`);
  }
  for (const [key, value, ceiling] of under) {
    if (WRITE) { want(key, value); notes.lowered++; note(`${task.label}: ${CALLED[key]}: ${ceiling} lowered to ${value}`); }
    else { notes.canLower++; note(`${task.label}: ${CALLED[key]}: ${value}, under its ceiling of ${ceiling}`); }
  }
  if (!over.length && !(missing.length && !WRITE)) {
    chk(true, task.label, `${keysFor(task).map((k) => `${k} ${task.m[k]}`).join("  ")}${task.grows ? `  (${task.m.screens} screens, ${task.m.contentWords} words of content)` : ""}${task.again ? "  (measured on a second try)" : ""}`);
    if (ALL) for (const key of ["small", "tiny"]) for (const line of worstLines(task, key)) console.log(`          ${key}: ${line}`);
  }
}
const section = (title, list) => { if (!list.length) return; console.log(`\n${title}`); for (const t of list) judge(t); };
section("B. every page at 390x844", tasks.filter((t) => !t.state && t.size === "390"));
section("C. every page at 1440x900", tasks.filter((t) => !t.state && t.size === "1440"));
section("D. everything that opens over a page", tasks.filter((t) => t.state));

console.log("\nE. the whole site");
{
  const measured = tasks.filter((t) => t.m);
  /* The site's keyboard, wherever it stands, and by hand at two sizes of phone. */
  const over = (k) => k.controls > KEYBOARD.controls || k.words > KEYBOARD.words || k.foreign.length;
  const with_ = measured.filter((t) => t.m.keyboard && t.m.keyboard.share > 0);
  if (!ONLY || with_.length) chk((ONLY || with_.length >= 5) && !with_.some((t) => over(t.m.keyboard)), `the bar of the site's keyboard has at most ${KEYBOARD.controls} controls and ${KEYBOARD.words} words, and holds nothing of a page (${with_.length} pages)`, with_.filter((t) => over(t.m.keyboard)).map((t) => `${t.label}: ${JSON.stringify(t.m.keyboard)}`).join("; "));
  if (!ONLY) for (const k of boards) chk(!k.error && !over(k) && k.share > 0 && k.share <= KEYBOARD.share[k.size] + 0.002 && k.fourth && k.stowed, `the keyboard ${k.where} at ${k.size}: ${k.controls} controls, ${k.words} words, and ${k.share} of the screen (${KEYBOARD.share[k.size]} at most); one control more, or one of the page's put into it, is found`, JSON.stringify(k));
  const side = measured.filter((t) => t.m.sideways > 0);
  chk(side.length === 0, "no page scrolls sideways", side.map((t) => `${t.label}: ${t.m.sideways}px`).join("; "));
  const phones = measured.filter((t) => !t.state && t.size === "390");
  if (phones.length) {
    const many = phones.filter((t) => t.m.tabs > MAX_BAR_TABS);
    chk(many.length === 0, `the phone's bar holds at most ${MAX_BAR_TABS} tabs`, many.length ? many.map((t) => `${t.shown}: ${t.m.tabs}`).join("; ") : `${Math.max(...phones.map((t) => t.m.tabs))} today`);
    const none = phones.filter((t) => t.m.tabs === 0);
    chk(none.length === 0, "and it is found on every page (BAR in pages.mjs names it)", none.map((t) => t.shown).join("; "));
  }
  const opened = measured.filter((t) => t.state);
  if (opened.length) {
    const wrong = opened.filter((t) => t.m.depth !== t.declared);
    chk(wrong.length === 0, "everything that opens is as many levels down as pages.mjs says", wrong.map((t) => `${t.label}: ${t.m.depth}, declared ${t.declared}`).join("; "));
    const deep = opened.filter((t) => t.m.depth > MAX_DEPTH);
    if (deep.length) note(`deeper than the standard's ${MAX_DEPTH} levels today, and held where it is: ${deep.map((t) => `${t.label} (${t.m.depth})`).join("; ")}`);
  }
  /* A page that is done meets the standard itself, not only its ceiling. */
  const finals = measured.filter((t) => (files.get(t.slug) || {}).final === true);
  const unfinished = finals.filter((t) => t.m.small > 0 || t.m.tiny > 0 || t.m.sideways > 0 || (t.state && t.m.depth > MAX_DEPTH));
  chk(unfinished.length === 0, `a page marked final has no small control, no tiny text and nothing deeper than ${MAX_DEPTH} levels (${new Set(finals.map((t) => t.slug)).size} marked)`,
    unfinished.map((t) => `${t.label}: small ${t.m.small}, tiny ${t.m.tiny}${t.state ? `, depth ${t.m.depth}` : ""}`).join("; "));
  if (!ONLY) {
    /* Play together keeps its ceilings while rooms are closed and the page
       is not built (rooms-switch.mjs). */
    const known = new Set([...PAGES, ...STATES, ...(ROOMS_ON ? [] : [{ slug: "together" }])].map((p) => p.slug));
    const stray = existsSync(CEILINGS) ? readdirSync(CEILINGS).filter((f) => f.endsWith(".json") && !known.has(f.slice(0, -5))) : [];
    chk(stray.length === 0, "every ceilings file belongs to a page that is measured", stray.join(", "));
  }
  chk(pageErrors.length === 0, "no page threw an error while it was measured", [...new Set(pageErrors)].slice(0, 3).join(" | "));
}

console.log("\nF. the menus");
{
  /* Every menu page measured at 390, where it may scroll (standard 11
     since release 125): its height is its ceiling's to hold. */
  const menus = tasks.filter((t) => t.m && !t.state && !t.seed && t.size === "390" && MENU_PAGE.test(t.url));
  const menuPages = PAGES.filter((p) => p.builds.includes(BUILD) && !p.seed && MENU_PAGE.test(p.url));
  if (!ONLY || menus.length) chk(menus.length === menuPages.length && menus.length > 0, `every menu page is measured at 390, and may scroll (${menus.length} measured: ${menus.map((t) => `${t.url} ${t.m.screens}`).join(", ")} screens)`, menuPages.filter((p) => !menus.some((t) => t.url === p.url)).map((p) => p.url).join(" "));
  /* The list of Settings' groups fits one phone screen (release 128). */
  const one = tasks.filter((t) => t.m && !t.state && t.size === "390" && ONE_SCREEN_PAGE.test(t.url));
  if (!ONLY || one.length) chk(one.length > 0 && one.every((t) => t.m.screens <= MAX_MENU_SCREENS), `the list of Settings' groups fits one phone screen (${one.map((t) => `${t.url} ${t.m.screens}`).join(", ")})`);
  /* From the data, as the build has it: the tab (1), then a link of the
     section's menu (2), or Everything in <section> and then any other
     link of the section (3). You's page lists every link of You's (2),
     and Play's page, where there is one, is its menu and nothing more. */
  const nav = (await import(pathToFileURL(join(ROOT, "src", "_data", "navigation.js")).href)).default;
  const MAX_REST_PRESSES = MAX_PRESSES + 1;
  const menuOf = (sec) => {
    const pn = sec.page.panel || {};
    return [
      ...(pn.first ? [pn.first.href] : []),
      ...(pn.quick ? [...(pn.quick.href ? [pn.quick.href] : []), ...pn.quick.rows.flatMap((r) => r.chips.map((c) => c[1]))] : []),
      ...(pn.blocks || []).flatMap((blk) => blk.items.map((i) => i.href)),
      ...(pn.last && pn.last.href !== sec.page.href ? [pn.last.href] : []),
    ];
  };
  const presses = new Map();
  const sectionMenus = [];
  for (const sec of nav.sectionPages) {
    /* The page a tab opens is itself one press (Games, without accounts). */
    presses.set(sec.page.href, 1);
    if (sec.id === "you") { for (const i of sec.page.links) presses.set(i.href, MAX_PRESSES); continue; }
    if (sec.everything) for (const i of sec.page.links) if (!presses.has(i.href)) presses.set(i.href, MAX_REST_PRESSES);
    const menu = menuOf(sec);
    sectionMenus.push([sec.id, menu.length]);
    for (const href of menu) presses.set(href, MAX_PRESSES);
  }
  chk(sectionMenus.length > 0 && sectionMenus.every(([, n]) => n >= 3 && n <= 28),
    `every section's page but You's opens with a menu, whose links are ${MAX_PRESSES} presses from the bar (${sectionMenus.map(([id, n]) => `${id} ${n}`).join(", ")})`);
  const all = nav.sections.flatMap((s) => s.groups.flatMap((g) => g.items));
  /* One named exception (release 385; the owner's approval of the
     medium menu, December 10, 2026): with accounts the games are
     Compete's last group, which names Missions, the first two games and
     All games. The six games after those are three presses from the
     bar (Compete, All games, the game); the site's search reaches each
     in one step, and check-menu-coverage holds that each is on Games.
     They are exactly the items marked searchOnly, and exactly the games
     of src/_data/games.js after the first two (without accounts, those
     past the fourth row of either block of Play's menu, which are the
     games after the eighth); nothing else may be
     farther than two presses. */
  const games = (await import(pathToFileURL(join(ROOT, "src", "_data", "games.js")).href)).default;
  /* Who is typing? is a row of Families, for making a child's place, and
     the first of your picture's menu once there is one. */
  const viaGames = all.filter((i) => i.searchOnly && i.href !== "/who/");
  presses.set("/who/", 3);
  const sixGames = BUILD === "on" ? games.slice(2).map((g) => g.url) : games.slice(8).map((g) => g.url);
  const gamesHeld = !viaGames.length || presses.get("/games/") <= 2;
  /* Camps, Classes, and Families: one press past Together, which took the
     place of their three rows (the owner, December 23, 2026), as the
     games are one past All games. */
  const viaTogether = BUILD === "on" ? ["/camps/", "/classes/", "/families/"] : [];
  const kindsHeld = !viaTogether.length || presses.get("/together/") <= 2;
  chk(JSON.stringify(viaGames.map((i) => i.href)) === JSON.stringify([...sixGames, ...viaTogether]) && gamesHeld && kindsHeld,
    `the links search alone names in a menu are ${sixGames.length ? `the games the menu leaves to All games, which is two presses away at most (${sixGames.length})` : "none"}${viaTogether.length ? ", and the three kinds of group on Together" : ""} (release 385)`, viaGames.map((i) => i.href).join(" "));
  for (const i of viaGames) presses.set(i.href, 3);
  const far = all.filter((i) => !(presses.get(i.href) <= MAX_REST_PRESSES));
  const at = (n) => all.filter((i) => presses.get(i.href) === n).length;
  chk(far.length === 0 && all.length > 30, `nothing in the navigation is more than ${MAX_REST_PRESSES} presses from the bar: of ${all.length} links, ${at(MAX_PRESSES)} are ${MAX_PRESSES} presses away and ${at(MAX_REST_PRESSES)} are ${MAX_REST_PRESSES}, under Everything or All games`, far.map((i) => i.href).join(" "));
  /* A seeded page is a second look at a page with something in it
     (menu-you-ribbons), not another menu page. */
  const measured = PAGES.filter((p) => p.builds.includes(BUILD) && !p.seed).map((p) => p.url).filter((u) => MENU_PAGE.test(u));
  chk(!("groupPages" in nav) && JSON.stringify(measured.sort()) === JSON.stringify(nav.menuPages.map((s) => s.page.href).sort()) && nav.sectionPages.filter((s) => s.page.own).every((s) => PAGES.some((p) => p.url === s.page.href)),
    `the menu pages measured are the section pages, and no group page (${measured.length})`, measured.join(" "));
}

/* ── writing ──────────────────────────────────────────────────────── */
if (WRITE && wanted.size && !measureIsSound) {
  chk(false, "no ceilings written: the measure did not read its fixture as written (A), so its numbers cannot be kept");
} else if (WRITE && wanted.size) {
  withLock(() => {
    for (const [slug, changes] of wanted) {
      const task = tasks.find((t) => t.slug === slug);
      const data = readCeilings(slug) || (task.state ? { opens: task.shown, page: task.url, final: false } : { page: task.url, final: false });
      data[BUILD] = data[BUILD] || {};
      for (const [size, key, value, raised] of changes) {
        const row = (data[BUILD][size] = data[BUILD][size] || {});
        /* Never up: only a missing ceiling, or a lower one, or a raise
           the owner decided (CALM_RAISE), which was printed above. */
        if (typeof row[key] !== "number" || value < row[key] || raised) row[key] = value;
      }
      /* The measures in the order they are listed above. */
      for (const size of Object.keys(data[BUILD])) {
        const row = data[BUILD][size];
        data[BUILD][size] = Object.fromEntries([...MEASURES.map(([k]) => k).filter((k) => k in row), ...Object.keys(row).filter((k) => !(k in CALLED))].map((k) => [k, row[k]]));
      }
      const tmp = `${fileOf(slug)}.${process.pid}.tmp`;
      writeFileSync(tmp, ceilingsText(data));
      renameSync(tmp, fileOf(slug));
    }
  });
}

/* ── the last run, kept ───────────────────────────────────────────── */
try {
  const dir = join(HOME, ".cache", "calm");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${BUILD}.json`), JSON.stringify({ build: BUILD, base: B, day: DAY, seconds: Math.round(took / 1000),
    results: tasks.map(({ slug, url, size, label, state, m, error, ms }) => ({ slug, url, size, label, state: !!state, ms, error, ...(m || {}) })) }, null, 1));
} catch { /* a tree that cannot be written to: the run still counts */ }

if (TABLE) {
  const cell = (t, k) => (t && t.m ? String(t.m[k]) : "-");
  const rows = [...new Set(tasks.map((t) => t.slug))].map((slug) => {
    const a = tasks.find((t) => t.slug === slug && t.size === "390"), b = tasks.find((t) => t.slug === slug && t.size === "1440");
    const one = a || b;
    return [one.state ? one.shown : one.url.replace(/\?.*$/, (q) => (q.length > 18 ? `${q.slice(0, 17)}…` : q)),
      ...["small", "tiny", "words", "first", "screens"].flatMap((k) => [cell(a, k), cell(b, k)])];
  });
  const head = ["page", "small 390", "1440", "tiny 390", "1440", "words 390", "1440", "first 390", "1440", "screens 390", "1440"];
  const width = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  console.log(`\nThe numbers, accounts ${BUILD}`);
  for (const r of [head, ...rows]) console.log("  " + r.map((c, i) => (i ? c.padStart(width[i]) : c.padEnd(width[i]))).join("  "));
}

console.log("");
if (WRITE) console.log(`ceilings: ${notes.made} made, ${notes.lowered} lowered, ${notes.raised} raised, in ${relative(HOME, CEILINGS)} (accounts ${BUILD}). Commit them with the change that earned them.`);
else if (notes.canLower) console.log(`${notes.canLower} ${notes.canLower === 1 ? "ceiling" : "ceilings"} can go down: run again with CALM_WRITE=1 in this build, and commit the files.`);
console.log(`${tasks.length} measurements in ${Math.round(took / 1000)} s`);
console.log(`\n${pass} passed, ${fail} failed`);
if (fail && !WRITE) console.log("A page over its ceiling: a ceiling only goes down, and a contributor never raises one. Make the page no busier than before, or say in your pull request what you added and why, and the maintainer decides (docs/rules.md, \"Calm pages\").");
/* Leave only when the last line is out: into a pipe, leaving at once lost
   the FAIL lines. */
process.stdout.write("", () => process.exit(fail ? 1 : 0));
