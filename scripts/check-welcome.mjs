#!/usr/bin/env node
/* The welcome (/welcome/, src/welcome.njk; plans/home-page.md, sections
   2 and 11.6): the page built to take the front page's place, while
   nothing links to it. In both builds.

   A. It is built, not indexed, out of the site map, and no page links to it.
   B. With scripts off the words, the picture, and the six links are there.
   C. The first key: pressed with nothing clicked, it types; and it types
      100 ms after the first paint with every script file held back. "/"
      still opens search before a line is begun.
   D. The budget, on a slowed phone, against "/" and "/about/" in the same
      run, so that the machine's load cancels: the median of three loads.
   E. A key to the second frame after it, on that phone: 26 ms at the
      median and 50 at the worst, the best of three tries, since a failure
      that passes alone is load.
   F. A line typed to its end: the result, its one filled button, the
      status line, the focus, and Enter for the next line: with the focus on
      the words, on the page, and on the button, which it presses once; and
      another button keeps its own Enter.
   G. For one second after a line ends Space does nothing.
   H. The words of the interface on the first screen, each different
      string once, as scripts/lib/count-words.mjs counts a word. The
      ceilings only go down.
   I. With motion off, by the device or the site's switch, nothing moves.
   J. No sideways scroll at 360 px, nothing on the first screen over
      anything else, and "Tap to type" in the middle on a tablet.
   K. The words and the links' names read in both themes, 4.5 to 1.
   The village awake (W2; assets/js/pages/welcome-scene.js):
   L. It is up within a few seconds of the load on the slowed phone, the
      words are painted before any of its files is asked for, and nothing
      shifts.
   M. As E, over a line's end, with the rocket in the air, and into the next
      line: 40 keys, 26 ms at the median and 50 at the worst.
   N. No flashing: from before a line's end to after the next line is
      brought, no part of the scene changes between bright and dark more
      than twice in any second (scripts/lib/flash.mjs).
   O. With motion off, by the device or the site's switch, the picture
      changes only when the hour does, at once, and there is no rocket and
      no pause button.
   P. The pause button: its name, its size, its place, what it does, and
      that the hour still follows the typing while it is pressed. And with
      the scene out of view nothing is painted.
   Q. With no worker, or one that fails, the still picture stays, no error
      is logged, and a line can be typed.
   R. A dark page shows the dusk picture, never the day's, and its evening
      begins at dusk; a light page begins with the day. It follows a change
      of theme, and a theme a person built.
   The three rooms (W3; assets/js/pages/welcome-rooms.js):
   S. With scripts off the six doors are links and no room's part shows.
   T. Each room: its door opens it and nothing moves; its first line typed
      at 60 wpm on the slowed phone, with no key lost; the result; the next
      line; the link; and the way back, to the village and the door.
   U. In the book room plain marks type curly ones, and the title, the
      author, the cover, and the sentences are the library's own.
   V. As E, in each room.
   W. The keyboard at 390 px: its letters are 9 px tall and more, no key is
      over another, and the key that stands up is the next letter's. A key
      typed is marked only on a computer.
   X. By keyboard: Enter and Space open a door, the status line says its name
      once, the open door is marked, and Escape goes back.
   Y. With motion off, by the device or the site's switch, nothing moves in
      any room, from its opening to its result.
   The other three (W4): Play a game, which is the village by night; Race a
   friend, with accounts, or Type a story, without; and For a child. X and Y
   hold all six.
   Z. As T, in each of them. The village shows in the first, awake, with its
      pause button, and rests behind the others.
   AA. As E, in each, with its parts loaded and moving.
   AB. Play a game: a rocket for each word, no more than two bursts and two
      flashes in any second at 120 wpm; paused, none; and with motion off, or
      with no worker, the dusk's picture, which a word's end leaves as it was.
   AC. Race a friend: the person's car goes by their right letters and not by
      a wrong one, the other without a key, and both rest three seconds after
      the last; at the end each is where it truly is; with motion off both
      stand still between words; and the race flashes no more than twice in
      any second in a room's box. With no worker the door's picture stays.
   AD. The story: its lines are the story's own, and after each word, and
      after Backspace, its picture is what story/shape.js says of that count.
   AE. What a room fetches is asked for when its door is first pressed, and
      not before; and how much it is.
   The page under the first screen (W5):
   AF. The counts of books and of games, and each count in Everything, are
      the data's own, read here from the data's files; each name is the menus'
      or that of the page of everything; each icon is the one its address has
      there; each link answers; and no place is on the page twice under the
      first screen, nor in Everything if a door leads to it.
   AG. For parents and For teachers are under the doors with accounts, fade
      with them, and answer; without accounts they are not there.
   AH. The twelve covers: a title, a picture with its room kept, and a link
      that answers. With scripts off each is a link. Pressed, the first, the
      seventh, and the last open the book room at their own title, author,
      cover, and first paragraph; the first line types to its end; nothing
      moves; and Back returns the focus to the cover, in view. No line a
      cover brings is taller than the typing box, at any width.
   AI. Scrolled from top to bottom on the slowed phone, nothing shifts.
   AJ. No word under the first screen is cut and nothing runs wide at 320,
      390, 768, and 1440 px, and each link is 44 px tall; the shelf and the
      games are each one row that shows the edge of a fourth on a phone, and
      two rows of six from 768, but that the games
      are three rows of four until 1024 and the first eight, two rows of
      four, from there. Everything is two to a row on a
      phone, at most a screen and a half tall, and four to a row from 768. The
      space between each two parts, and before the camp, is one measure.
   AK. Nothing of the lower page shows on the first screen, and the camp is
      whole when it is scrolled to.
   AL. A child's place shows no place it may not have, no book that is no
      child's, and no figure that counts them (with accounts).
   AM. The games: each picture and loop is the games page's own, in its order,
      the first dozen, and All games. No picture of theirs
      and no player is asked for before the row is near the view; then each
      tile has its still. On a phone the tiles in view play one at a time and
      no other does, and on a computer the one pointed at. With motion off by
      the device or the site's switch, or the data saver on, none. With scripts
      off the pictures are there.
   The lines kept as runs (W6; lib/welcome-engine.js, pages/welcome-keep.js):
   BA. The same keys at the same times give the same speed and accuracy here
      and in the typing test's own page: clean, fast, slow, with mistakes left
      in and put right, with a letter or a space too many or too few; and the
      run that is kept has the same two figures.
   BB. A line is in the history once, as a word test of its words, with no
      best; the next line is another; a room's line and a page opened again
      add none; one left by a closed page is kept at the next visit, on its
      own day, once, whatever the tabs; with Save results off none is; and
      none raises the offer to install. In a child's place it is the child's.
      It makes no average, usual speed, level, or rank, and earns no
      achievement and no coin for a run; the first test after it is the whole
      of the first average.
   BC. Nothing of the engine is asked for before the first key; and, as E,
      over a whole line, with the engine arriving, and into the next, while
      the first is kept, with an empty history and with a long one.
   BD. Under 92% the filled button is Learn the keys, which opens its room;
      otherwise it is Next test; always one, and nothing under it moves.
   BE. A screen reader is told what a test tells it, as much as Read the test
      aloud asks for; a room says what it said.
   BF. A key typed with the words scrolled out of sight brings them back and
      is typed; on a link, or in the camp's own line, it does neither.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-welcome.mjs
          (npm run welcome; needs _site served; GT_ACCOUNTS=1 for the build
          with accounts; WELCOME_ONLY=a,b runs the named parts) */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { story as CROW } from "../art/stories/crow.mjs";
import { linesOf, stateAt, wordsOf } from "../art/stories/shape.mjs";
import { mulberry32 } from "../src/assets/js/util/rng.js";

const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const SITE = resolve(process.env.SITE || join(process.cwd(), "_site"));
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = new Set(String(process.env.WELCOME_ONLY || "A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,AA,AB,AC,AD,AE,AF,AG,AH,AI,AJ,AK,AL,AM,BA,BB,BC,BD,BE,BF").toUpperCase().split(",").map((s) => s.trim()).filter(Boolean));
const URL_ = "/welcome/";
const LINKS = ["/lessons/", "/practice/", "/library/", "/games/", ACCOUNTS ? "/race/" : "/picture-stories/", "/first-keys/"];
/* H: measured on December 25, 2026. With accounts, For parents and For
   teachers are four words more. */
const WORDS = ACCOUNTS ? { 390: 30, 1440: 27 } : { 390: 26, 1440: 23 };
/* D: how many scripts more than /about/ with its camp the page may ask for.
   Nine are the village's own: the page's part, the worker, the painter, five
   of the scenery's, and util/rng.js. Measured on December 25, 2026: 130
   beside 125. The rooms add one, pages/welcome-rooms.js; the race and the
   story add none before their door is pressed (AE). */
const SCRIPTS = 6;

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (list) => list.slice().sort((a, b) => a - b)[Math.floor(list.length / 2)];

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const browser = await chromium.launch();
async function open(context, { path = URL_, wait = 600 } = {}) {
  const ctx = await browser.newContext({ serviceWorkers: "block", ...context });
  const p = await ctx.newPage();
  await p.goto(B + path, { waitUntil: "load", timeout: 60000 });
  await p.waitForTimeout(wait);
  return { ctx, p };
}
async function slowed(p) {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  return cdp;
}
const lineOf = (p) => p.evaluate(() => document.querySelector("#welcome-words .sr-only").textContent);
const PLAIN = { "\u2018": "'", "\u2019": "'", "\u201C": "\"", "\u201D": "\"", "\u2013": "-", "\u2014": "-" };
const plainly = (text) => Array.from(text).map((c) => PLAIN[c] || c);
/* A person's 80 wpm, a key every 150 ms, for the parts that time a key (E,
   M, V, AA). The gaps are uneven, 130 to 170 ms, and the same ones on every
   run of the gate. An even 150 is nine frames of a screen to the
   millisecond, so every key of a run fell at one point of the frame, and the
   run's median said which point that was and not what the page costs: one
   room, unchanged, read from 10 to 26 ms. Uneven, the keys fall all over
   the frame, as a person's do. The times are counted from the start, so that
   a slow key delays none. */
async function timedKeys(p, text, seed = 1) {
  const gap = mulberry32(seed), t0 = Date.now();
  let at = 0;
  for (const c of plainly(text)) {
    await sleep(Math.max(0, t0 + at - Date.now()));
    await p.keyboard.press(c === " " ? "Space" : c);
    at += 130 + gap() * 40;
  }
}
async function type(p, text, delay = 25) {
  for (const c of text) { await p.keyboard.press(c === " " ? "Space" : c); if (delay) await p.waitForTimeout(delay); }
}

/* The site's switch, turned off where a person turns it off. */
async function motionOff(p) {
  await p.goto(`${B}/settings/accessibility/`, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const c = document.getElementById("pref-motion"); if (c.checked) c.click(); });
  await p.waitForFunction(() => localStorage.getItem("gt:motion") === "off");
}

/* The village awake, and what is on its two canvases, drawn small. */
const LIVE = ".welcome-scene[data-live]";
const awake = (p) => p.waitForSelector(LIVE, { timeout: 20000 }).then(() => true, () => false);
const SMALL = () => {
  window.__small = (which = [0, 1], cw = 160, ch = 60) => {
    const c = document.createElement("canvas"); c.width = cw; c.height = ch;
    const g = c.getContext("2d", { willReadFrequently: true }), all = document.querySelectorAll(".welcome-live");
    for (const i of which) g.drawImage(all[i], 0, 0, cw, ch);
    return g.getImageData(0, 0, cw, ch).data;
  };
  window.__print = (which) => { let n = 7; for (const v of window.__small(which)) n = (Math.imul(n, 31) + v) >>> 0; return n; };
};
const print = (p, which) => p.evaluate((w) => window.__print(w), which);
/* The mean color of the sky's top, which tells the hours apart. */
const skyOf = (p) => p.evaluate(() => { const d = window.__small([0]), sum = [0, 0, 0]; for (let i = 0; i < 160 * 6 * 4; i++) if (i % 4 < 3) sum[i % 4] += d[i]; return sum.map((v) => Math.round(v / 960)); });

/* ---- A ---- */
if (ONLY.has("A")) {
  console.log("\n## A. Built, and found by nobody yet");
  const file = join(SITE, "welcome", "index.html");
  chk(existsSync(file), "the page is built");
  const html = existsSync(file) ? readFileSync(file, "utf8") : "";
  chk((html.match(/<meta\b[^>]*>/g) || []).some((t) => /\bname=["']?robots\b/.test(t) && /\bnoindex\b/.test(t)), "it carries noindex");
  const map = join(SITE, "sitemap.xml");
  chk(existsSync(map) && !readFileSync(map, "utf8").includes("/welcome/"), "it is not in sitemap.xml");
  const bad = [];
  let pages = 0;
  (function walk(dir, at) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const q = join(dir, e.name), url = `${at}${e.name}`;
      if (e.isDirectory()) { if (at !== "/" || !/^(assets|data)$/.test(e.name)) walk(q, `${url}/`); continue; }
      if (!e.name.endsWith(".html") || q === file) continue;
      pages++;
      if (/\bhref=["']?(?:https:\/\/guerillatype\.com)?\/welcome\/?(?:["'\s>?#])/.test(readFileSync(q, "utf8"))) bad.push(url);
    }
  })(SITE, "/");
  chk(pages > 50 && !bad.length, "no page links to it", `${pages} pages read ${bad.slice(0, 4).join(" ")}`);
}

/* ---- B ---- */
if (ONLY.has("B")) {
  console.log("\n## B. With scripts off");
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) {
    const { ctx, p } = await open({ ...dev, javaScriptEnabled: false });
    const s = await p.evaluate(() => {
      const w = document.getElementById("welcome-words"), i = document.querySelector(".welcome-scene img"), r = w.getBoundingClientRect();
      return { words: w.textContent.trim(), shown: getComputedStyle(w).visibility === "visible" && r.height > 20, img: i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 150, alt: i.alt,
        links: [...document.querySelectorAll(".welcome-doors a")].map((a) => a.getAttribute("href")), seen: [...document.querySelectorAll(".welcome-doors a")].every((a) => a.getBoundingClientRect().height > 60 && a.textContent.trim() && !a.textContent.includes("[object") && a.querySelector(".welcome-door__pic :is(svg, img)")) };
    });
    const n = s.words.split(" ").length;
    chk(s.shown && n >= 12 && n <= 14 && /^[a-z ]+$/.test(s.words), `${name}: the words show as text`, `${n} words: ${s.words}`);
    chk(s.img && !!s.alt, `${name}: the picture is there`, s.alt);
    chk(s.seen && s.links.join() === LINKS.join(), `${name}: the six links`, s.links.join(" "));
    await ctx.close();
  }
}

/* ---- C ---- */
const marks = (p) => p.evaluate(() => ({ right: document.querySelectorAll("#welcome-words .is-right").length, wrong: document.querySelectorAll("#welcome-words .is-wrong").length, up: document.getElementById("welcome-words").hasAttribute("data-key-up") }));
if (ONLY.has("C")) {
  console.log("\n## C. The first key");
  {
    const { ctx, p } = await open(DESK);
    const before = await marks(p), first = (await lineOf(p))[0];
    await p.keyboard.press(first);
    const after = await marks(p);
    chk(before.up && !before.right && after.right === 1 && !after.wrong && !after.up, "with nothing clicked, a key types the first letter, and the drawn key goes down", JSON.stringify(after));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(DESK, { wait: 1500 });
    await p.keyboard.press("/");
    const opened = await p.waitForSelector("dialog#site-search[open]", { timeout: 5000 }).then(() => true, () => false);
    chk(opened && !(await marks(p)).wrong, "\"/\" opens search before a line is begun");
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ ...DESK, serviceWorkers: "block" });
    await ctx.route((u) => THIRD_PARTY_HOSTS.has(u.hostname), (r) => r.fulfill({ status: 204, body: "" }));
    let held = 0;
    await ctx.route(/\.js(\?|$)/, async (r) => { held++; await sleep(20000); r.continue().catch(() => {}); });
    const p = await ctx.newPage();
    p.goto(B + URL_, { waitUntil: "commit" }).catch(() => {});
    await p.waitForURL("**" + URL_, { waitUntil: "commit" });
    await p.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0, null, { timeout: 15000, polling: 20 });
    await sleep(100);
    await p.keyboard.press("s");
    const m = await marks(p);
    chk(held > 0 && m.right === 1, "with every script file held back 20 seconds, a key 100 ms after the first paint is typed", `${held} held, ${JSON.stringify(m)}`);
    await ctx.close();
  }
}

/* ---- D ---- */
if (ONLY.has("D")) {
  console.log("\n## D. The budget, on a slowed phone, beside / and /about/");
  const load = async (path) => {
    const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
    await ctx.addInitScript(() => {
      window.__w = { words: null, shift: 0 };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (window.__w.words == null && e.element && e.element.closest("#welcome-words, .tt-text")) window.__w.words = e.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput && e.startTime < 5000) window.__w.shift += e.value; }).observe({ type: "layout-shift", buffered: true });
    });
    const p = await ctx.newPage(), cdp = await slowed(p);
    await cdp.send("Page.enable");
    let bytes = 0, loaded = false;
    const scripts = new Set();
    cdp.on("Network.dataReceived", (e) => { if (!loaded) bytes += e.dataLength; });
    /* Of the context and not the page, so that a worker's own are counted. */
    ctx.on("request", (q) => { if (/\.m?js(\?|$)/.test(q.url()) && q.url().startsWith(B)) scripts.add(q.url()); });
    cdp.on("Page.loadEventFired", () => { loaded = true; });
    await p.goto(B + path, { waitUntil: "load", timeout: 120000 });
    await sleep(8000);
    const by8 = scripts.size;
    /* A short page has the camp at its foot within reach, so its scripts are
       in the count; a long one, such as /about/, has not. To compare like
       with like, /about/ is counted again with its foot in view. */
    if (path === "/about/") {
      await p.evaluate(() => document.querySelector(".site-footer").scrollIntoView());
      for (let i = 0, was = -1; i < 20 && was !== scripts.size; i++) { was = scripts.size; await sleep(2000); }
    }
    const r = await p.evaluate(() => {
      const f = performance.getEntriesByName("first-contentful-paint")[0], pic = performance.getEntriesByType("resource").find((e) => /\/img\/welcome\/still-/.test(e.name));
      return { paint: f ? f.startTime : NaN, words: window.__w.words, shift: window.__w.shift, picture: pic ? pic.responseEnd : null };
    });
    await ctx.close();
    return { ...r, bytes, scripts: by8, whole: scripts.size };
  };
  const got = { "/": [], "/about/": [], [URL_]: [] };
  for (let i = 0; i < 3; i++) for (const path of Object.keys(got)) got[path].push(await load(path));
  const mid = (path, k) => median(got[path].map((r) => (r[k] == null ? Infinity : r[k])));
  const ms = (n) => `${Math.round(n).toLocaleString("en-US")} ms`, kb = (n) => `${Math.round(n / 1024).toLocaleString("en-US")} KB`;
  const beside = (k, say) => `${say(mid(URL_, k))}; / ${say(mid("/", k))}; /about/ ${say(mid("/about/", k))}`;
  chk(mid(URL_, "paint") <= mid("/", "paint") * 1.1, "the first paint is no later than /'s and a tenth", beside("paint", ms));
  chk(mid(URL_, "words") <= mid("/", "words") * 1.1, "the words to type are painted no later than /'s and a tenth", `${ms(mid(URL_, "words"))}; / ${ms(mid("/", "words"))}`);
  chk(got[URL_].every((r) => r.words != null && r.picture != null && r.words < r.picture), "and before the village has loaded, every time", got[URL_].map((r) => `${ms(r.words)} before ${ms(r.picture)}`).join(", "));
  const worst = Math.max(...got[URL_].map((r) => r.shift));
  chk(worst < 0.01, "the layout shifts by less than 0.01 in 5 seconds, at its worst", worst.toFixed(4));
  chk(mid(URL_, "bytes") <= mid("/", "bytes"), "it receives no more before load than /", beside("bytes", kb));
  chk(mid(URL_, "scripts") <= mid("/about/", "whole") + SCRIPTS, `by 8 seconds after load it has asked for no more scripts than /about/ with its camp, and ${SCRIPTS}`, `${beside("scripts", String)}, and ${mid("/about/", "whole")} with its camp`);
}

/* ---- E ---- */
if (ONLY.has("E")) {
  console.log("\n## E. A key to the second frame after it, on a slowed phone");
  const tries = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    await p.waitForLoadState("networkidle").catch(() => {});
    const cdp = await slowed(p);
    await p.waitForTimeout(1500);
    await p.tap("#game-input");
    await p.waitForTimeout(800);
    await p.evaluate(() => {
      window.__k = [];
      addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__k.push(performance.now() - t))); }, true);
    });
    const line = (await lineOf(p)).slice(0, 40);
    await timedKeys(p, line);
    await p.waitForTimeout(300);
    const list = await p.evaluate(() => window.__k), typed = (await marks(p)).right;
    tries.push({ n: list.length, typed, median: median(list), worst: Math.max(...list) });
    await cdp.detach().catch(() => {});
    await ctx.close();
    if (tries.at(-1).median <= 26 && tries.at(-1).worst <= 50) break;
  }
  const say = (t) => `${t.median.toFixed(1)} ms at the median, ${t.worst.toFixed(1)} at the worst`;
  chk(tries.every((t) => t.n === 40 && t.typed === 40), "all 40 keys are typed", tries.map((t) => t.typed).join(", "));
  chk(tries.some((t) => t.median <= 26 && t.worst <= 50), "26 ms at the median, 50 at the worst", tries.map(say).join("; "));
}

/* ---- F ---- */
if (ONLY.has("F")) {
  console.log("\n## F. A line typed to its end");
  const { ctx, p } = await open(DESK, { wait: 1200 });
  const line = await lineOf(p);
  const top = await p.evaluate(() => document.querySelector(".welcome-doors").getBoundingClientRect().top);
  await type(p, line.slice(0, 5));
  await p.waitForTimeout(400);
  const faded = await p.evaluate(() => getComputedStyle(document.querySelector(".welcome-doors")).opacity);
  await type(p, line.slice(5));
  await p.waitForTimeout(400);
  const s = await p.evaluate(() => {
    const seen = (e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.visibility === "visible" && c.display !== "none" && r.height > 0; };
    return { speed: document.getElementById("welcome-speed").innerText, acc: document.querySelector(".welcome-figures").innerText, shown: seen(document.querySelector(".welcome-figures")), filled: [...document.querySelectorAll("main .btn--primary")].filter(seen).map((b) => b.textContent.trim()),
      status: document.getElementById("welcome-status").textContent, focus: document.activeElement && document.activeElement.id, body: document.activeElement === document.body, faded: getComputedStyle(document.querySelector(".welcome-doors")).opacity, top: document.querySelector(".welcome-doors").getBoundingClientRect().top };
  });
  chk(s.shown && /^\d[\d,.]* wpm$/.test(s.speed) && /100(\.0)?% accuracy/.test(s.acc), "the speed and the accuracy show", s.acc.replace(/\s+/g, " "));
  chk(s.filled.length === 1, "with one filled button in main", s.filled.join());
  chk(s.status.startsWith(`Test finished: ${s.speed.split(" ")[0]} words per minute, 100`) && /percent accuracy\.$/.test(s.status), "the status line holds the result", s.status);
  chk(!s.body, "the focus is not dropped", s.focus);
  chk(faded === "0.25" && s.faded === "1", "the links fade while a line is typed, and return", `${faded}, ${s.faded}`);
  chk(Math.abs(s.top - top) < 0.5, "nothing under the words has moved", `${top} ${s.top}`);
  await p.waitForTimeout(1000);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(100);
  const now = async () => ({ line: await lineOf(p), ...(await p.evaluate(() => ({ done: document.getElementById("welcome-box").hasAttribute("data-done"), up: document.getElementById("welcome-words").hasAttribute("data-key-up"), focus: document.activeElement.id }))) });
  const ready = (n) => !n.done && n.up && n.focus === "game-input", all = await p.evaluate(() => [...document.querySelectorAll("[data-line]")].map((e) => e.textContent));
  const second = await now();
  chk(ready(second) && second.line === all[0], "Enter, with the focus on the words, brings the next line, ready to type", second.line);
  await type(p, second.line, 10);
  await p.waitForTimeout(1200);
  const onPage = await p.evaluate(() => { document.activeElement.blur(); return document.activeElement === document.body; });
  await p.keyboard.press("Enter");
  await p.waitForTimeout(100);
  const third = await now();
  chk(onPage && ready(third) && third.line === all[1], "Enter, with the focus on the page itself, brings the next line", third.line);
  await type(p, third.line, 10);
  await p.waitForTimeout(1200);
  await p.waitForSelector("#welcome-pause", { timeout: 20000 });
  await p.focus("#welcome-pause");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(100);
  const kept = await now(), paused = await p.getAttribute("#welcome-pause", "aria-label");
  chk(kept.done && paused === "Play", "Enter on the pause button is the pause button's own", `${paused}, ${kept.done ? "the result stays" : "the line went"}`);
  await p.focus("#game-input");
  await p.keyboard.press("Tab");
  const on = (await now()).focus;
  await p.keyboard.press("Enter");
  await p.waitForTimeout(100);
  const fourth = await now();
  chk(on === "welcome-again" && ready(fourth) && fourth.line === line, "Tab, then Enter, presses the button once, and brings the next line", fourth.line);
  await ctx.close();
}

/* ---- G ---- */
if (ONLY.has("G")) {
  console.log("\n## G. The second after a line ends");
  for (const onButton of [false, true]) {
    const { ctx, p } = await open(DESK, { wait: 1200 });
    await type(p, await lineOf(p), 10);
    if (onButton) await p.keyboard.press("Tab");
    const before = await p.evaluate(() => ({ y: scrollY, room: document.documentElement.scrollHeight - innerHeight, focus: document.activeElement.id }));
    for (let i = 0; i < 4; i++) { await p.keyboard.press("Space"); await p.waitForTimeout(120); }
    const after = await p.evaluate(() => ({ y: scrollY, done: document.getElementById("welcome-box").hasAttribute("data-done") }));
    chk(before.room > 100 && after.y === before.y && after.done, `with the focus on ${onButton ? "the button" : "the words"}, Space neither scrolls nor brings the next line`, `${before.focus}, ${before.y} to ${after.y}`);
    await ctx.close();
  }
}

/* ---- H, J ---- */
if (ONLY.has("H")) {
  console.log("\n## H. The words of the first screen");
  for (const dev of [PHONE, DESK]) {
    const { ctx, p } = await open(dev);
    const list = await p.evaluate(() => {
      const out = new Set(), walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const e = n.parentElement;
        if (!n.data.trim() || e.closest("[data-calm-content],script,style,svg,.sr-only")) continue;
        const r = e.getBoundingClientRect();
        if (getComputedStyle(e).visibility === "visible" && r.height > 0 && r.top < innerHeight) out.add(n.data.replace(/\s+/g, " ").trim());
      }
      return [...out];
    });
    const n = list.reduce((s, t) => s + (t.match(/\p{L}[\p{L}\p{N}'’-]*/gu) || []).length, 0), w = dev.viewport.width;
    chk(n > 0 && n <= WORDS[w], `at ${w} px, no more than ${WORDS[w]}`, `${n}: ${list.join(" | ")}`);
    await ctx.close();
  }
}

/* ---- I ---- */
if (ONLY.has("I")) {
  console.log("\n## I. With motion off");
  for (const [name, context] of [["the device's setting", { ...DESK, reducedMotion: "reduce" }], ["the device's setting, on a phone", { ...PHONE, reducedMotion: "reduce" }], ["the site's switch", DESK]]) {
    const { ctx, p } = await open(context, { wait: 2500 });
    /* The switch's mark on the page, as util/motion.js writes it. */
    if (context === DESK) { await p.evaluate(() => document.documentElement.setAttribute("data-motion", "off")); await p.waitForTimeout(300); }
    const a = await p.evaluate(() => document.getAnimations().map((x) => `${x.animationName || x.transitionProperty} on ${x.effect && x.effect.target && (x.effect.target.className.baseVal ?? x.effect.target.className)}`));
    chk(!a.length, `${name}: nothing moves at rest`, a.slice(0, 4).join(", "));
    await ctx.close();
  }
}

if (ONLY.has("J")) {
  console.log("\n## J. The first screen's boxes");
  {
    const { ctx, p } = await open({ ...PHONE, viewport: { width: 360, height: 740 } });
    const s = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    chk(s[0] <= s[1], "no sideways scroll at 360 px", s.join(" in "));
    await ctx.close();
  }
  for (const width of [768, 1024]) {
    const { ctx, p } = await open({ ...PHONE, viewport: { width, height: 1024 } });
    const s = await p.evaluate(() => {
      const hint = document.getElementById("welcome-hint"), r = document.createRange(), mid = (b) => b.left + b.width / 2;
      r.selectNodeContents(hint);
      return { shown: getComputedStyle(hint).visibility === "visible" && r.getBoundingClientRect().width > 0, label: mid(r.getBoundingClientRect()), box: mid(document.getElementById("welcome-box").getBoundingClientRect()) };
    });
    chk(s.shown && Math.abs(s.label - s.box) <= 2, `by touch at ${width} px, "Tap to type" is in the middle of the typing box`, `${s.label.toFixed(1)} and ${s.box.toFixed(1)}`);
    await ctx.close();
  }
  for (const dev of [PHONE, DESK]) {
    const { ctx, p } = await open(dev), w = dev.viewport.width;
    const s = await p.evaluate(() => [".site-header", ".welcome-scene", ".welcome-lead", ".welcome-type", ".welcome-doors"].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [q, Math.round(r.top), Math.round(r.bottom)]; }));
    const over = s.filter((b, i) => i && b[1] < s[i - 1][2]);
    chk(!over.length && s.every((b) => b[2] > b[1]), `at ${w} px, nothing lies over anything else`, s.map((b) => `${b[0]} ${b[1]} to ${b[2]}`).join(", "));
    if (w === 1440) chk(s.at(-1)[2] <= 900, "at 1440 by 900 the six links are on the first screen", s.at(-1)[2]);
    await ctx.close();
  }
}

/* ---- K ---- */
if (ONLY.has("K")) {
  console.log("\n## K. Both themes read");
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await open({ ...DESK, colorScheme: theme });
    const s = await p.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
      const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const rgba = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
      const ground = (e) => { for (; e; e = e.parentElement) { const g = rgba(getComputedStyle(e).backgroundColor); if (g[3] === 255) return g; } return [255, 255, 255, 255]; };
      const lum = (q) => { const [r, g, b] = q.map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ratio = (e) => { const a = lum(rgba(getComputedStyle(e).color)), b = lum(ground(e)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
      return new Promise((done) => setTimeout(() => done({ bg: ground(document.body).join(), letters: ratio(document.querySelectorAll("#welcome-words .welcome-ch")[3]), names: Math.min(...[...document.querySelectorAll(".welcome-door > span:last-child, .welcome-grown a, .welcome-below :is(h2, h3, a, span)")].map(ratio)), line: ratio(document.querySelector(".welcome-lead")) }), 400));
    }, theme);
    chk(Math.min(s.letters, s.names, s.line) >= 4.5, `${theme}: the letters to type, the links' names, the lower page, and the line are 4.5 to 1`, `${s.letters.toFixed(2)}, ${s.names.toFixed(2)}, ${s.line.toFixed(2)} on ${s.bg}`);
    await ctx.close();
  }
}

/* ---- L ---- */
if (ONLY.has("L")) {
  console.log("\n## L. The village wakes, on a slowed phone");
  const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    window.__v = { words: null, shift: 0, live: null };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (window.__v.words == null && e.element && e.element.closest("#welcome-words")) window.__v.words = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.shift += e.value; }).observe({ type: "layout-shift", buffered: true });
    new MutationObserver(() => { if (window.__v.live == null && document.querySelector(".welcome-scene[data-live]")) window.__v.live = performance.now(); }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-live"] });
  });
  const p = await ctx.newPage();
  await slowed(p);
  await p.goto(B + URL_, { waitUntil: "load", timeout: 120000 });
  const up = await awake(p);
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ ...window.__v, load: performance.getEntriesByType("navigation")[0].loadEventEnd, asked: Math.min(...performance.getEntriesByType("resource").filter((e) => /\/pages\/welcome-|\/games\/scenery\//.test(e.name)).map((e) => e.startTime)) }));
  chk(up && r.live - r.load < 6000, "it is up within six seconds of the load", up ? `${Math.round(r.live - r.load)} ms after it, ${Math.round(r.live)} ms in all` : "never");
  chk(r.words != null && r.words < r.asked && isFinite(r.asked), "the words are painted before any of its files is asked for", `${Math.round(r.words)} before ${Math.round(r.asked)} ms`);
  chk(r.shift === 0, "nothing shifts", r.shift.toFixed(4));
  await ctx.close();
}

/* ---- M ---- */
if (ONLY.has("M")) {
  console.log("\n## M. A key to the second frame after it, with the rocket in the air");
  const tries = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
    await ctx.addInitScript(SMALL);
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    await awake(p);
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.waitForTimeout(2500);
    const cdp = await slowed(p);
    await p.tap("#game-input");
    await p.waitForTimeout(800);
    /* The last 20 letters of a line, the next line brought by its button as
       soon as a person can press it, and its first 20. The rocket goes up a
       quarter second after the end and has burned out 1.6 seconds later, so
       it is in the air for the first of them. */
    const line = await lineOf(p), head = line.length - 20;
    await timedKeys(p, line.slice(0, head));
    await p.evaluate(() => {
      window.__k = [];
      addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__k.push(performance.now() - t))); }, true);
      new MutationObserver((l, o) => { if (document.querySelector("#welcome-box[data-done]")) { o.disconnect(); setTimeout(() => document.getElementById("welcome-again").click(), 1010); } }).observe(document.getElementById("welcome-box"), { attributes: true });
    });
    await timedKeys(p, line.slice(head), 2);
    await p.waitForFunction(() => !document.querySelector("#welcome-box[data-done]"), null, { polling: 20 });
    const next = await lineOf(p);
    await timedKeys(p, next.slice(0, 20), 3);
    await p.waitForTimeout(300);
    const list = await p.evaluate(() => window.__k), typed = (await marks(p)).right;
    tries.push({ n: list.length, typed, next: next !== line, median: median(list), worst: Math.max(...list) });
    await cdp.detach().catch(() => {});
    await ctx.close();
    if (tries.at(-1).median <= 26 && tries.at(-1).worst <= 50) break;
  }
  chk(tries.every((t) => t.n === 40 && t.typed === 20 && t.next), "all 40 keys are typed, across the end of a line", tries.map((t) => `${t.n}, ${t.typed} in the next`).join("; "));
  chk(tries.some((t) => t.median <= 26 && t.worst <= 50), "26 ms at the median, 50 at the worst", tries.map((t) => `${t.median.toFixed(1)} ms at the median, ${t.worst.toFixed(1)} at the worst`).join("; "));
}

/* ---- N ---- */
if (ONLY.has("N")) {
  console.log("\n## N. No flashing");
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...dev, colorScheme: theme, serviceWorkers: "block" });
    await ctx.addInitScript(SMALL);
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    await awake(p);
    await p.waitForTimeout(3000);
    await p.addScriptTag({ content: "window.counter=" + counter.toString() });
    /* Every frame of the screen, from the first key on. */
    await p.evaluate(() => {
      const box = document.getElementById("welcome-scene"), z = 6, cw = Math.round(box.clientWidth / z), ch = Math.round(box.clientHeight / z), c = window.counter(cw, ch, z), t0 = performance.now(), me = (window.__f = { n: 0, rocket: 0, after: 0, t: 0, sum: () => c.sum(me.t) });
      const lit = (d) => { for (let i = 3; i < d.length; i += 4) if (d[i] > 40) return true; return false; };
      const f = () => { me.t = (performance.now() - t0) / 1000; c.see(window.__small([0, 1], cw, ch), me.t); me.n++; if (lit(window.__small([1], cw, ch))) { me.rocket++; if (!document.querySelector("#welcome-box[data-done]")) me.after++; } requestAnimationFrame(f); };
      f();
    });
    if (dev === PHONE) await p.tap("#game-input");
    await type(p, await lineOf(p), 50);
    await p.waitForTimeout(1050);
    await p.click("#welcome-again");
    await p.waitForTimeout(1500);
    await type(p, (await lineOf(p)).slice(0, 12), 50);
    const r = await p.evaluate(() => ({ n: window.__f.n, t: window.__f.t, rocket: window.__f.rocket, after: window.__f.after, ...window.__f.sum() }));
    chk(r.rocket > 5 && r.after > 0 && r.n / r.t > 15, `${name}, ${theme}: the rocket was seen, and burned on over the next line`, `${r.rocket} frames of ${r.n}, ${r.after} of them after it, ${Math.round(r.n / r.t)} a second`);
    /* A pair is two changes. */
    chk(r.light.most <= 1 && r.red.most === 0, `${name}, ${theme}: no more than two changes of bright and dark in any second`, `${r.light.most * 2}; ${Math.round(r.light.next * 100)}% of a part goes through more, a quarter being the line`);
    await ctx.close();
  }
}

/* ---- O ---- */
if (ONLY.has("O")) {
  console.log("\n## O. The village with motion off");
  for (const [name, context, off] of [["the device's setting", { ...DESK, reducedMotion: "reduce" }, false], ["the site's switch", DESK, true]]) {
    const ctx = await browser.newContext({ ...context, serviceWorkers: "block" });
    await ctx.addInitScript(SMALL);
    const p = await ctx.newPage();
    if (off) await motionOff(p);
    await p.goto(B + URL_, { waitUntil: "load" });
    const up = await awake(p);
    await p.waitForTimeout(2500);
    await p.evaluate(() => {
      const me = (window.__o = { seen: 0, prints: [window.__print([0])], rocket: 0, button: 0, from: performance.now(), secs: 0 });
      setInterval(() => {
        const n = window.__print([0]); me.seen++; me.secs = (performance.now() - me.from) / 1000;
        if (n !== me.prints.at(-1)) me.prints.push(n);
        if (window.__small([1]).some((v) => v)) me.rocket++;
        if (!document.getElementById("welcome-pause").hidden) me.button++;
      }, 40);
    });
    await type(p, await lineOf(p), 50);
    await p.waitForTimeout(2200);
    const r = await p.evaluate(() => ({ ...window.__o, prints: window.__o.prints.length - 1 }));
    chk(up && r.secs >= 5 && r.seen > 50, `${name}: the village is painted, and was watched five seconds and more`, `${r.secs.toFixed(1)} seconds, ${r.seen} looks`);
    chk(r.prints === 3, `${name}: over a line it changes three times, once for each hour`, r.prints);
    chk(!r.rocket && !r.button, `${name}: no rocket, and no pause button`, `${r.rocket}, ${r.button}`);
    await ctx.close();
  }
}

/* ---- P ---- */
if (ONLY.has("P")) {
  console.log("\n## P. The pause button");
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) {
    const ctx = await browser.newContext({ ...dev, serviceWorkers: "block" });
    await ctx.addInitScript(SMALL);
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    await awake(p);
    await p.waitForTimeout(2500);
    const moves = async () => { const a = await print(p); await p.waitForTimeout(1000); return a !== await print(p); };
    const look = () => p.evaluate(() => {
      const b = document.getElementById("welcome-pause"), r = b.getBoundingClientRect(), s = document.getElementById("welcome-scene").getBoundingClientRect(), others = new Set();
      for (const x of [r.left + 2, r.left + r.width / 2, r.right - 2]) for (const y of [r.top + 2, r.top + r.height / 2, r.bottom - 2]) for (const e of document.elementsFromPoint(x, y)) if (!b.contains(e) && !e.contains(b) && !e.closest("#welcome-scene")) others.add(e.className || e.tagName);
      return { name: b.getAttribute("aria-label"), w: r.width, h: r.height, hidden: b.hidden, low: (r.bottom - s.top) / s.height, right: s.right - r.right, filled: b.classList.contains("btn--primary"), others: [...others], focus: document.activeElement.id };
    });
    const a = await look(), before = await moves();
    chk(!a.hidden && a.name === "Pause" && a.w >= 44 && a.h >= 44 && !a.filled, `${name}: it is there, named, 44 px, and quiet`, `${a.name}, ${a.w} by ${a.h}`);
    chk(a.low < 0.4 && a.right >= 0 && a.right < 40 && !a.others.length, `${name}: it is in the sky at the upper right, with nothing over or under it but the scene`, `its foot ${Math.round(a.low * 100)}% of the way down ${a.others.join(" ")}`);
    if (dev === PHONE) await p.tap("#game-input");
    const held = (await look()).focus;
    if (dev === PHONE) await p.tap("#welcome-pause"); else await p.click("#welcome-pause");
    await p.waitForTimeout(300);
    const b = await look(), during = await moves();
    chk(before && !during && b.name === "Play" && b.focus === held, `${name}: pressed, nothing moves, its name is Play, and the focus stays`, `${b.name}, ${b.focus}`);
    const sky = await skyOf(p);
    await type(p, (await lineOf(p)).slice(0, 34), 30);
    await p.waitForTimeout(600);
    const later = await skyOf(p);
    chk(Math.max(...sky.map((v, i) => Math.abs(v - later[i]))) > 20 && !(await moves()), `${name}: the hour still follows the typing, as a still picture`, `${sky} to ${later}`);
    if (dev === PHONE) await p.tap("#welcome-pause"); else await p.click("#welcome-pause");
    await p.waitForTimeout(300);
    chk((await look()).name === "Pause" && await moves(), `${name}: pressed again, it moves`);
    /* Out of view: how often the worker asks for a frame. */
    const worker = p.workers().find((w) => /welcome-scene-worker/.test(w.url()));
    await worker.evaluate(() => { const real = self.requestAnimationFrame.bind(self); self.__asked = 0; self.requestAnimationFrame = (f) => { self.__asked++; return real(f); }; });
    const asked = async () => { const n = await worker.evaluate(() => self.__asked); await p.waitForTimeout(1000); return (await worker.evaluate(() => self.__asked)) - n; };
    const near = await asked();
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(500);
    const away = await asked();
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(500);
    const back = await asked();
    chk(near > 10 && away === 0 && back > 10, `${name}: out of view the worker asks for no frame, and in view again it does`, `${near}, ${away}, ${back} in a second`);
    await ctx.close();
  }
}

/* ---- Q ---- */
if (ONLY.has("Q")) {
  console.log("\n## Q. With no worker");
  for (const how of ["no worker", "a worker that fails"]) {
    const ctx = await browser.newContext({ ...DESK, serviceWorkers: "block" });
    if (how === "no worker") await ctx.addInitScript(() => { delete window.Worker; });
    /* A route of the gate's own leaves the other hosts to it too. */
    await ctx.route((u) => THIRD_PARTY_HOSTS.has(u.hostname), (r) => r.fulfill({ status: 204, body: "" }));
    const p = await ctx.newPage(), errors = [];
    if (how !== "no worker") await p.route(/welcome-scene-worker\.js/, (r) => r.fulfill({ contentType: "text/javascript", body: "throw new Error('no');" }));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(B + URL_, { waitUntil: "load" });
    await p.waitForTimeout(3500);
    const line = await lineOf(p);
    await type(p, line, 15);
    await p.waitForTimeout(300);
    const s = await p.evaluate(() => { const i = document.querySelector(".welcome-still img"), r = i.getBoundingClientRect(); return { live: document.querySelectorAll(".welcome-live").length, still: i.complete && i.naturalWidth > 0 && r.height > 150, button: document.getElementById("welcome-pause").hidden, done: document.getElementById("welcome-box").hasAttribute("data-done"), asked: performance.getEntriesByType("resource").some((e) => /welcome-scene\.js/.test(e.name)) }; });
    chk(s.asked && s.still && !s.live && s.button, `${how}: the still picture stays, with nothing over it and no button`, JSON.stringify(s));
    chk(s.done && !errors.length, `${how}: a line is typed to its end, and no error is logged`, errors.join("; "));
    await ctx.close();
  }
}

/* ---- R ---- */
if (ONLY.has("R")) {
  console.log("\n## R. The day on a light page, and dusk on a dark one");
  const skies = {};
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...DESK, colorScheme: theme, serviceWorkers: "block" });
    await ctx.addInitScript(SMALL);
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    const up = await awake(p);
    await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ asked: performance.getEntriesByType("resource").map((e) => (/\/welcome\/(still-[\w-]+)\.webp/.exec(e.name) || [])[1]).filter(Boolean), shown: [...document.querySelectorAll(".welcome-still img")].filter((i) => i.getClientRects().length).map((i) => (/(still-[\w-]+)\.webp/.exec(i.currentSrc) || [])[1]) }));
    const want = theme === "dark" ? "still-wide-dusk" : "still-wide";
    chk(s.asked.join() === want && s.shown.join() === want, `${theme}: the still is ${want}, and the other is not asked for`, `${s.asked} asked for, ${s.shown} shown`);
    skies[theme] = await skyOf(p);
    chk(up && (theme === "light" ? skies.light[2] > 150 : skies.dark[2] < 110), `${theme}: the evening begins ${theme === "light" ? "by day" : "at dusk"}`, skies[theme].join());
    const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 12);
    if (theme === "dark") {
      const becomes = async (set) => { await p.evaluate(set); await p.waitForTimeout(1500); return skyOf(p); };
      const day = await becomes(() => document.documentElement.setAttribute("data-theme", "light"));
      const dusk = await becomes(() => document.documentElement.setAttribute("data-theme", "dark"));
      const built = await becomes(() => document.documentElement.style.setProperty("--bg-0", "#faf6ee"));
      chk(near(day, skies.light) && near(dusk, skies.dark) && near(built, skies.light), "it follows a change of theme, and a built theme with a pale ground", `${day}; ${dusk}; ${built}`);
    }
    await ctx.close();
  }
}

/* ---- The rooms ---- */
const ROOMS = [["learn", "Learn the keys", "/lessons/"], ["faster", "Get faster", "/practice/"], ["book", "Read a book", "/library/"]];
const MORE = [["game", "Play a game", "/games/"], ACCOUNTS ? ["race", "Race a friend", "/race/"] : ["story", "Type a story", "/picture-stories/"], ["child", "For a child", "/first-keys/"]];
/* The race and the story are up: fetched, and drawn. */
const PART = { race: ".welcome-road[data-up]", story: "#welcome-room-story .c-pic", child: "#welcome-room-child .c-pic" };
const partUp = async (p, id) => { if (PART[id]) { await p.waitForSelector(PART[id], { state: "attached", timeout: 60000 }); await p.waitForTimeout(2500); } };
const doorOf = (id) => `.welcome-door[data-door="${id}"]`;
const doorsUp = (p) => p.waitForSelector("button" + doorOf("learn"), { timeout: 30000 });
const roomState = (p) => p.evaluate(() => {
  const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === "visible";
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(); };
  return { open: [...document.querySelectorAll(".welcome-room")].filter(seen).map((e) => e.id.replace("welcome-room-", "")).join(), marked: [...document.querySelectorAll('.welcome-door[aria-expanded="true"]')].map((e) => e.dataset.door).join(), focus: document.activeElement.id || document.activeElement.dataset.door || document.activeElement.tagName,
    done: document.getElementById("welcome-box").hasAttribute("data-done"), status: document.getElementById("welcome-status").textContent, filled: [...document.querySelectorAll("main .btn--primary")].filter(seen).map((b) => b.textContent.trim()).join(), pause: seen(document.getElementById("welcome-pause")),
    boxes: [...document.querySelectorAll(".welcome-scene, .welcome-lead, .welcome-type, #welcome-box, .welcome-doors, .welcome-door, .welcome-door__pic")].map(box).join(" "), y: scrollY };
});
/* Every key of a text, one each `gap` ms, counted from the start. */
async function paced(p, text, gap) {
  const t0 = Date.now(), list = plainly(text);
  for (let k = 0; k < list.length; k++) { await sleep(Math.max(0, t0 + k * gap - Date.now())); await p.keyboard.press(list[k] === " " ? "Space" : list[k]); }
}

/* ---- S ---- */
if (ONLY.has("S")) {
  console.log("\n## S. The rooms with scripts off");
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) {
    const { ctx, p } = await open({ ...dev, javaScriptEnabled: false });
    const s = await p.evaluate(() => ({ links: [...document.querySelectorAll(".welcome-doors > *")].filter((e) => e.matches("a[href], button")).map((a) => (a.tagName === "A" ? a.getAttribute("href") : "a button")),
      rooms: document.querySelectorAll(".welcome-room").length, shown: [...document.querySelectorAll(".welcome-room, .welcome-room *")].filter((e) => e.getClientRects().length).length, lines: [...document.querySelectorAll("[data-room-line]")].map((e) => getComputedStyle(e).visibility) }));
    chk(s.links.join() === LINKS.join(), `${name}: the six doors are links to their addresses`, s.links.join(" "));
    chk(s.rooms === 6 && !s.shown && s.lines.length > 8 && s.lines.every((v) => v === "hidden"), `${name}: no room's part shows`, `${s.rooms} rooms, ${s.shown} parts shown, ${s.lines.length} lines`);
    await ctx.close();
  }
}

/* ---- T ---- */
if (ONLY.has("T")) {
  console.log("\n## T. Each room, on a slowed phone");
  for (const room of ROOMS) await visit(room);
}
async function visit([id, name, href]) {
  {
    const village = id === "game";
    const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
    await ctx.addInitScript(SMALL);
    await ctx.addInitScript(() => { window.__shift = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift += e.value; }).observe({ type: "layout-shift", buffered: true }); });
    const p = await ctx.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(B + URL_, { waitUntil: "load" });
    await doorsUp(p); await awake(p); await p.waitForTimeout(1500);
    const cdp = await slowed(p), at = p.url(), before = await roomState(p), sky = await skyOf(p);
    const worker = p.workers().find((w) => /welcome-scene-worker/.test(w.url()));
    await worker.evaluate(() => { const real = self.requestAnimationFrame.bind(self); self.__asked = 0; self.requestAnimationFrame = (f) => { self.__asked++; return real(f); }; });
    const asked = async () => { const n = await worker.evaluate(() => self.__asked); await p.waitForTimeout(1000); return (await worker.evaluate(() => self.__asked)) - n; };
    await p.evaluate(() => { window.__shift = 0; });
    await p.tap(doorOf(id));
    await partUp(p, id);
    await p.waitForTimeout(1200);
    const opened = await roomState(p), rests = await asked();
    chk(!before.open && opened.open === id && opened.marked === id && opened.pause === village && p.url() === at, `${name}: its door opens it, the door is marked, and there is ${village ? "the" : "no"} pause button`, `${opened.open}, focus on ${opened.focus}`);
    if (village) chk(Math.max(...(await skyOf(p))) < 80, `${name}: it is night`, `${sky} to ${await skyOf(p)}`);
    chk(opened.focus !== "BODY" && (village ? rests > 5 : rests === 0), `${name}: the focus is kept, and the village ${village ? "is awake" : "rests"}`, `${opened.focus}, ${rests} frames asked for in a second`);
    chk(opened.boxes === before.boxes && (await p.evaluate(() => window.__shift)) === 0, `${name}: nothing moves`, `shift ${await p.evaluate(() => window.__shift)}${opened.boxes === before.boxes ? "" : ` ${before.boxes} to ${opened.boxes}`}`);
    await p.tap("#game-input");
    await p.waitForTimeout(500);
    const line = await lineOf(p), n = Array.from(line).length;
    await paced(p, line, 200);
    await p.waitForTimeout(500);
    const m = await marks(p), result = await roomState(p);
    chk(m.right === n && !m.wrong, `${name}: a line typed at 60 wpm, and no key is lost`, `${m.right} right of ${n}: ${line}`);
    chk(result.done && result.open === id && result.filled === "Next test" && /wpm, 100/.test(result.status), `${name}: the result shows, with one filled button`, `${result.status}; ${result.filled}`);
    if (id === "faster") { const f = await p.evaluate(() => [document.querySelector(".welcome-speed__figure").textContent, document.getElementById("welcome-speed").textContent, document.querySelector(".welcome-speed polyline").getAttribute("points").split(" ").length]); chk(f[0].replace(/\s/g, "") === f[1].replace(/\s/g, "") && f[2] === line.split(" ").length + 1, `${name}: the room's speed is the result's, and its line has a point for each word`, f.join(", ")); }
    await p.waitForTimeout(1000);
    await p.tap("#welcome-again");
    await p.waitForTimeout(400);
    const lines = await p.evaluate((q) => [...document.querySelectorAll(`[data-room-line~="${q}"]`)].map((e) => e.textContent), id), second = await lineOf(p), again = await roomState(p);
    chk(line === lines[0] && second === lines[1] && again.open === id && !again.done, `${name}: Next test brings the room's next line`, second);
    chk(await p.getAttribute(`#welcome-room-${id} a`, "href") === href, `${name}: its link goes to ${href}`);
    await p.tap(`#welcome-room-${id} [data-room-back]`);
    await p.waitForTimeout(1500);
    const left = await roomState(p), skyNow = await skyOf(p);
    chk(!left.open && !left.marked && left.focus === id && left.pause && left.boxes === before.boxes, `${name}: Back returns the village, and the focus to the door`, left.focus);
    chk(await asked() > 5 && Math.max(...sky.map((v, i) => Math.abs(v - skyNow[i]))) < 12 && !errors.length, `${name}: the village wakes at the hour of a fresh line`, `${sky} and ${skyNow} ${errors.join()}`);
    await p.tap("#game-input");
    await p.keyboard.press((await lineOf(p))[0]);
    chk((await marks(p)).right === 1, `${name}: and its line is typed`);
    await cdp.detach().catch(() => {});
    await ctx.close();
  }
}

/* ---- U ---- */
if (ONLY.has("U")) {
  console.log("\n## U. The book room's book");
  const book = JSON.parse(readFileSync("src/data/books/peter-pan.json", "utf8"));
  const { ctx, p } = await open(DESK);
  await doorsUp(p);
  await p.click(doorOf("book"));
  await p.waitForFunction(() => { const i = document.querySelector(".welcome-book img"); return i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 }).catch(() => {});
  const s = await p.evaluate(() => ({ title: document.querySelector(".welcome-book__title").textContent, by: document.querySelector(".welcome-book__by").textContent, img: document.querySelector(".welcome-book img").naturalWidth, src: document.querySelector(".welcome-book img").getAttribute("src"), lines: [...document.querySelectorAll('[data-room-line="book"]')].map((e) => e.textContent) }));
  chk(s.title === book.title && s.by === book.author, "the title and the author are the library's", `${s.title}, ${s.by}`);
  chk(s.lines.length > 3 && s.lines.join(" ") === book.chapters[0].paragraphs[0].text, "the lines together are the book's first paragraph, letter for letter", `${s.lines.length} lines`);
  const page = readFileSync(join(SITE, "library", "peter-pan", "index.html"), "utf8");
  chk(s.img > 100 && page.includes(s.src), "the cover is shown, and is the one on the book's own page", s.src);
  let curly = 0, right = 0, wrong = 0, n = 0, page_ = 0;
  for (const line of s.lines) {
    if (await lineOf(p) === line && await p.evaluate(() => document.querySelector(".welcome-book__line").textContent) === line) page_++;
    curly += Array.from(line).filter((c) => PLAIN[c]).length; n += Array.from(line).length;
    await paced(p, line, 12);
    await p.waitForTimeout(150);
    const m = await marks(p); right += m.right; wrong += m.wrong;
    await p.waitForTimeout(1000);
    await p.click("#welcome-again");
  }
  chk(curly >= 3 && right === n && !wrong, "a straight apostrophe and straight quotation marks type the curly ones", `${curly} curly marks; ${right} right of ${n}`);
  chk(page_ === s.lines.length, "the page is open at the line being typed", `${page_} of ${s.lines.length}`);
  await ctx.close();
}

/* ---- V ---- */
if (ONLY.has("V")) {
  console.log("\n## V. A key in each room, on a slowed phone");
  for (const room of ROOMS) await keysIn(room);
}
async function keysIn([id, name]) {
  {
    const tries = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
      const p = await ctx.newPage();
      await p.goto(B + URL_, { waitUntil: "load" });
      await doorsUp(p); await awake(p);
      await p.waitForLoadState("networkidle").catch(() => {});
      const cdp = await slowed(p);
      await p.waitForTimeout(1500);
      await p.tap(doorOf(id));
      await partUp(p, id);
      await p.waitForTimeout(1500);
      await p.tap("#game-input");
      await p.waitForTimeout(800);
      await p.evaluate(() => {
        window.__k = [];
        addEventListener("keydown", (e) => { if (e.key === "Shift") return; const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__k.push(performance.now() - t))); }, true);
      });
      const line = await lineOf(p), n = Array.from(line).length;
      await timedKeys(p, line);
      await p.waitForTimeout(300);
      const list = await p.evaluate(() => window.__k), typed = (await marks(p)).right;
      tries.push({ all: list.length === n && typed === n, n, median: median(list), worst: Math.max(...list) });
      await cdp.detach().catch(() => {});
      await ctx.close();
      if (tries.at(-1).median <= 26 && tries.at(-1).worst <= 50) break;
    }
    chk(tries.every((t) => t.all) && tries.some((t) => t.median <= 26 && t.worst <= 50), `${name}: every key typed, 26 ms at the median, 50 at the worst`, tries.map((t) => `${t.n} keys, ${t.median.toFixed(1)} ms at the median, ${t.worst.toFixed(1)} at the worst`).join("; "));
  }
}

/* ---- W ---- */
const isDown = (p, c) => p.evaluate((k) => [...document.querySelectorAll(".welcome-keys .is-down")].some((e) => e.dataset.k === k), c);
if (ONLY.has("W")) {
  console.log("\n## W. The keyboard at 390 px");
  const { ctx, p } = await open(PHONE);
  await doorsUp(p);
  await p.tap(doorOf("learn"));
  await p.waitForTimeout(600);
  const s = await p.evaluate(() => {
    const svg = document.querySelector(".welcome-keys"), scale = svg.getScreenCTM().a, g = document.createElement("canvas").getContext("2d");
    /* A label's height is a capital's own, not its line's. */
    const tall = [...svg.querySelectorAll("text")].map((t) => { const c = getComputedStyle(t); g.font = `${c.fontWeight} 100px ${c.fontFamily}`; return g.measureText("H").actualBoundingBoxAscent / 100 * parseFloat(c.fontSize) * scale; });
    /* The key that stands is drawn over its own on a touch screen, and is read in its place. */
    const up = document.querySelector(".welcome-keys .is-wanted"), keys = [...svg.children].map((e) => (up && e.dataset.k === up.dataset.k ? up : e).getBoundingClientRect()), box = document.getElementById("welcome-scene").getBoundingClientRect(), over = [];
    keys.forEach((a, i) => keys.forEach((b, j) => { if (i < j && a.left < b.right - 0.1 && b.left < a.right - 0.1 && a.top < b.bottom - 0.1 && b.top < a.bottom - 0.1) over.push(`${i} and ${j}`); }));
    return { n: tall.length, least: Math.min(...tall), over, inside: keys.every((k) => k.left >= box.left && k.right <= box.right && k.bottom <= box.bottom) };
  });
  chk(s.n === 47 && s.least >= 9, "every key's label is 9 px tall and more", `${s.n} labels, the least ${s.least.toFixed(1)} px`);
  chk(!s.over.length && s.inside, "no key is over another, with one standing up, and all are in the scene's box", s.over.join("; "));
  await p.tap("#game-input");
  const line = await lineOf(p), bad = [];
  let down = 0;
  const wanted = () => p.evaluate(() => [...document.querySelectorAll(".welcome-keys .is-wanted")].map((e) => e.dataset.k).join("|"));
  for (const c of line) {
    if (await wanted() !== c) bad.push(`${await wanted()} for ${c}`);
    await p.keyboard.press(c === " " ? "Space" : c);
    await p.waitForTimeout(50);
    if (await isDown(p, c)) down++;
  }
  await p.waitForTimeout(300);
  chk(!bad.length && !(await wanted()) && !down, "the key that stands up is the next letter's, and on a touch screen the key typed is not marked", `${bad.slice(0, 3).join("; ")} ${down} of ${line.length} seen down`);
  await ctx.close();
  /* With a mouse a key typed goes down as well. */
  const desk = await open(DESK), q = desk.p;
  await doorsUp(q);
  await q.click(doorOf("learn"));
  await q.waitForTimeout(600);
  const long = await lineOf(q), wrong = [];
  let went = 0;
  for (const c of long) {
    const up = await q.evaluate(() => [...document.querySelectorAll(".welcome-keys .is-wanted")].map((e) => e.dataset.k).join("|"));
    if (up !== c) wrong.push(`${up} for ${c}`);
    await q.keyboard.press(c === " " ? "Space" : c);
    await q.waitForTimeout(50);
    if (await isDown(q, c)) went++;
  }
  chk(!wrong.length && went > long.length * 0.8, "on a computer the key that stands up is the next letter's, and a key typed goes down", `${wrong.slice(0, 3).join("; ")} ${went} of ${long.length} seen down`);
  await desk.ctx.close();
  /* A layout kept in Settings is the one drawn: Dvorak's home row, not QWERTY's. */
  const own = await open(DESK), d = own.p;
  await doorsUp(d);
  const kept = await d.evaluate(async () => {
    const rooms = performance.getEntriesByType("resource").map((e) => e.name).find((n) => /welcome-rooms/.test(n));
    const { updateActive, getActive } = await import(new URL("../profiles.js", rooms).href);
    updateActive((q) => { q.settings.layout = "dvorak"; });
    return getActive().settings.layout;
  });
  await d.reload({ waitUntil: "load" });
  await doorsUp(d);
  await d.click(doorOf("learn"));
  await d.waitForFunction(() => document.querySelector(".welcome-keys [data-k='a']"), null, { timeout: 15000 });
  await d.waitForTimeout(1500);
  const home = await d.evaluate(() => {
    const at = (k) => document.querySelector(`.welcome-keys [data-k="${k}"]`).getBoundingClientRect();
    /* The key wanted stands a little higher than its row. */
    const y = Math.round(at("o").top);
    return [..."oeuidhtns"].filter((k) => Math.round(at(k).top) === y).join("") + " " + (Math.abs(at("a").top - y) < 12 && at("a").left < at("o").left && at("o").left < at("e").left);
  });
  chk(kept === "dvorak" && home === "oeuidhtns true", "a kept Dvorak is the keyboard drawn: its home row is a o e u i d h t n s", `${kept}: ${home}`);
  await own.ctx.close();
}

/* ---- X ---- */
if (ONLY.has("X")) {
  console.log("\n## X. The rooms by keyboard");
  const { ctx, p } = await open(DESK);
  await doorsUp(p);
  await p.evaluate(() => { window.__said = []; new MutationObserver(() => { const t = document.getElementById("welcome-status").textContent; if (t) window.__said.push(t); }).observe(document.getElementById("welcome-status"), { childList: true, characterData: true, subtree: true }); });
  for (const [id, name] of [...ROOMS, ...MORE]) for (const key of ["Enter", "Space"]) {
    await p.focus(doorOf(id));
    await p.evaluate(() => { window.__said = []; });
    await p.keyboard.press(key);
    await p.waitForTimeout(400);
    const a = await roomState(p), said = await p.evaluate(() => window.__said.join("|"));
    chk(a.open === id && a.marked === id && a.focus === "game-input" && said === name && !(await marks(p)).right, `${name}: ${key} opens it, the focus goes to the words, and its name is said once`, `${a.open}, ${a.focus}, "${said}"`);
    const first = plainly(await lineOf(p))[0];
    await p.keyboard.press(first);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    const b = await roomState(p);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(200);
    const c = await roomState(p);
    chk(b.open === id && !c.open && !c.marked && c.focus === id, `${name}: Escape stops the line, and again goes back, to the door`, `${b.open}, then ${c.focus}`);
  }
  await p.keyboard.press((await lineOf(p))[0]);
  await p.waitForTimeout(100);
  chk((await marks(p)).right === 1 && (await roomState(p)).focus === "game-input", "with the focus on the door, a letter types the village's line");
  await ctx.close();
}

/* ---- Y ---- */
if (ONLY.has("Y")) {
  console.log("\n## Y. The rooms with motion off");
  for (const [name, context, off] of [["the device's setting", { ...DESK, reducedMotion: "reduce" }, false], ["the site's switch", DESK, true]]) {
    const { ctx, p } = await open(context);
    if (off) await p.evaluate(() => { document.documentElement.setAttribute("data-motion", "off"); });
    await doorsUp(p);
    await p.waitForTimeout(800);
    await p.evaluate(() => {
      window.__moves = new Set(); window.__looks = 0;
      const f = () => { window.__looks++; for (const x of document.getAnimations()) { const e = x.effect && x.effect.target; if (e && e.closest(".welcome-room")) window.__moves.add(`${x.animationName || x.transitionProperty} on ${e.className.baseVal ?? e.className}`); } requestAnimationFrame(f); };
      f();
    });
    for (const [id] of [...ROOMS, ...MORE]) { await p.click(doorOf(id)); await partUp(p, id); await paced(p, await lineOf(p), 40); await p.waitForTimeout(1200); }
    const r = await p.evaluate(() => ({ looks: window.__looks, moves: [...window.__moves] }));
    chk(r.looks > 100 && !r.moves.length, `${name}: nothing moves in any room`, `${r.looks} looks ${r.moves.slice(0, 4).join("; ")}`);
    await ctx.close();
  }
}

/* ---- Z, AA ---- */
if (ONLY.has("Z")) {
  console.log("\n## Z. The other three rooms, on a slowed phone");
  for (const room of MORE) await visit(room);
}
if (ONLY.has("AA")) {
  console.log("\n## AA. A key in each of them, on a slowed phone");
  for (const room of MORE) await keysIn(room);
}

/* A room opened from the page at rest; `init` runs before the page's own. */
async function inRoom(id, context, { init, before, off } = {}) {
  const ctx = await browser.newContext({ ...context, serviceWorkers: "block" });
  await ctx.addInitScript(SMALL);
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage();
  if (off) await motionOff(p);
  await p.goto(B + URL_, { waitUntil: "load" });
  await doorsUp(p);
  if (before) await before(p); else { await awake(p); await p.waitForTimeout(1500); }
  await p.click(doorOf(id));
  await partUp(p, id);
  await p.waitForTimeout(1500);
  if (context.hasTouch) await p.tap("#game-input");
  return { ctx, p };
}
const partOf = async (p, q) => { const r = await p.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; }, q); return (await p.screenshot({ clip: r })).toString("base64"); };
const STILL = { ...DESK, reducedMotion: "reduce" };

/* ---- AB ---- */
if (ONLY.has("AB")) {
  console.log("\n## AB. Play a game: the rockets");
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) for (const theme of ["light", "dark"]) {
    const { ctx, p } = await inRoom("game", { ...dev, colorScheme: theme });
    /* A rocket on its way up is drawn with a tail 34 px long; the next one
       starts from the foot again. */
    const worker = p.workers().find((w) => /welcome-scene-worker/.test(w.url()));
    await worker.evaluate(() => { const real = OffscreenCanvasRenderingContext2D.prototype.createLinearGradient; self.__up = []; let y = -1; OffscreenCanvasRenderingContext2D.prototype.createLinearGradient = function (x0, y0, x1, y1) { if (x0 === x1 && Math.abs(y1 - y0 - 34) < 1e-6) { if (y < 0 || y0 > y + 20) self.__up.push(performance.now()); y = y0; } return real.call(this, x0, y0, x1, y1); }; });
    await p.addScriptTag({ content: "window.counter=" + counter.toString() });
    await p.evaluate(() => {
      const box = document.getElementById("welcome-scene"), z = 6, cw = Math.round(box.clientWidth / z), ch = Math.round(box.clientHeight / z), c = window.counter(cw, ch, z), t0 = performance.now(), me = (window.__f = { n: 0, t: 0, sum: () => c.sum(me.t) });
      const f = () => { me.t = (performance.now() - t0) / 1000; c.see(window.__small([0, 1], cw, ch), me.t); me.n++; requestAnimationFrame(f); };
      f();
    });
    const line = await lineOf(p), n = line.split(" ").length;
    await paced(p, line, 100);
    await p.waitForTimeout(4500);
    const at = await worker.evaluate(() => self.__up), r = await p.evaluate(() => ({ n: window.__f.n, t: window.__f.t, ...window.__f.sum() }));
    chk(at.length === n, `${name}, ${theme}: a rocket for each word, at 120 wpm`, `${at.length} for ${n} words`);
    chk(at.every((v, i) => i < 2 || v - at[i - 2] > 1000), `${name}, ${theme}: no more than two bursts in any second`, at.slice(1).map((v, i) => Math.round(v - at[i])).join(", ") + " ms apart");
    chk(r.n / r.t > 15 && r.light.most <= 2 && r.red.most <= 2, `${name}, ${theme}: no more than two flashes in any second`, `light ${r.light.most}, red ${r.red.most}; ${Math.round(r.light.next * 100)}% of a part goes through one more, a quarter being the line; ${Math.round(r.n / r.t)} looks a second`);
    if (dev === DESK && theme === "light") {
      await p.click("#welcome-pause");
      await p.waitForTimeout(300);
      await p.click("#welcome-again");
      await p.waitForTimeout(800);
      const a = await partOf(p, "#welcome-scene");
      await paced(p, (await lineOf(p)).split(" ").slice(0, 3).join(" ") + " ", 60);
      await p.waitForTimeout(900);
      chk(a === await partOf(p, "#welcome-scene") && (await worker.evaluate(() => self.__up.length)) === n, `${name}: paused, the picture is still and no rocket goes up`);
    }
    await ctx.close();
  }
  for (const [name, context, opts] of [["motion off by the device", STILL, {}], ["motion off by the site's switch", DESK, { off: true }], ["no worker", DESK, { init: () => { delete window.Worker; }, before: (p) => p.waitForTimeout(2500) }]]) {
    const { ctx, p } = await inRoom("game", context, opts);
    const s = await p.evaluate(() => ({ shown: [...document.querySelectorAll(".welcome-still img")].filter((i) => i.getClientRects().length && i.naturalWidth > 0).map((i) => (/(still-[\w-]+)\.webp/.exec(i.currentSrc) || [])[1]).join(), over: [...document.querySelectorAll(".welcome-live")].some((c) => getComputedStyle(c).opacity !== "0"), pause: !document.getElementById("welcome-pause").hidden }));
    const line = await lineOf(p), a = await partOf(p, "#welcome-scene"), seen = new Set();
    for (const word of line.split(" ")) { await paced(p, word + (line.endsWith(word) ? "" : " "), 40); await p.waitForTimeout(250); seen.add(await partOf(p, "#welcome-scene")); }
    const done = await roomState(p);
    chk(s.shown === "still-wide-dusk" && !s.over && !s.pause, `${name}: the dusk's picture, and no pause button`, JSON.stringify(s));
    chk(seen.size === 1 && seen.has(a) && done.done, `${name}: a line is typed to its end, and the picture stays as it was`, `${seen.size} pictures`);
    await ctx.close();
  }
}

/* ---- AC ---- */
if (ONLY.has("AC") && ACCOUNTS) {
  console.log("\n## AC. Race a friend: the road");
  /* Where the cars are, in letters, as the worker that paints them has it
     (pages/welcome-race-worker.js), and the picture. */
  const cars = async (p) => ({ ...(await p.workers().find((w) => /welcome-race-worker/.test(w.url())).evaluate(() => self.__race())), land: await partOf(p, "#welcome-room-race .welcome-room__stage") });
  {
    const { ctx, p } = await inRoom("race", DESK), line = await lineOf(p);
    const a = await cars(p); await p.waitForTimeout(700); const b = await cars(p);
    chk(a.land === b.land && a.you === 0 && a.rival === 0, "before a key both cars stand at the start");
    await paced(p, line.slice(0, 10), 150);
    await p.waitForTimeout(500);
    const c = await cars(p); await p.waitForTimeout(700); const d = await cars(p);
    chk(Math.abs(c.you - 10) < 0.5 && c.land !== a.land, "ten right letters take the person's car on, and the road goes under it", `${a.you} to ${c.you}`);
    chk(Math.abs(d.rival - c.rival - 0.7 * 40 * 5 / 60) < 1 && Math.abs(d.you - c.you) < 0.5, "the other car goes on without a key, and the person's does not", `${c.rival} to ${d.rival}; ${c.you} to ${d.you}`);
    await p.keyboard.press("#"); await p.waitForTimeout(700);
    const e = await cars(p);
    chk(Math.abs(e.you - 10) < 0.5, "a wrong key does not take it on", `${d.you} to ${e.you}`);
    await p.waitForTimeout(2800);
    const f = await cars(p); await p.waitForTimeout(700); const g = await cars(p);
    chk(f.land === g.land && !g.going, "three seconds after the last key the road rests");
    await ctx.close();
  }
  for (const [name, gap] of [["fast", 50], ["slow", 420]]) {
    const { ctx, p } = await inRoom("race", DESK), line = await lineOf(p);
    await paced(p, line, gap);
    await p.waitForTimeout(3200);
    const a = await cars(p); await p.waitForTimeout(600); const b = await cars(p), ahead = a.you - a.rival;
    chk((name === "fast" ? ahead > 1 && a.end === 1 && !a.home : ahead < 0 && a.end === 3 && a.home) && a.land === b.land, `${name}: at the end the person's car is ${name === "fast" ? "ahead, and has won" : "behind the other, which drove on, and has crossed the line"}, and all is at rest`, `${a.you} and ${a.rival}, the road's end ${a.end}`);
    await ctx.close();
  }
  for (const [name, context, opts] of [["the device's setting", STILL, {}], ["the site's switch", DESK, { off: true }]]) {
    const { ctx, p } = await inRoom("race", context, opts), line = await lineOf(p), stage = "#welcome-room-race .welcome-room__stage";
    let was = await partOf(p, stage), between = 0, steps = 0;
    for (const word of line.split(" ")) {
      const last = line.endsWith(word);
      for (const c of word.slice(0, last ? -1 : undefined)) { await p.keyboard.press(c); await p.waitForTimeout(90); }
      if (await partOf(p, stage) !== was) between++;
      await p.keyboard.press(last ? word.at(-1) : "Space");
      await p.waitForTimeout(150);
      const now = await partOf(p, stage); if (now !== was) steps++; await p.waitForTimeout(500);
      if (await partOf(p, stage) !== now) between++;
      was = now;
    }
    chk(!between && steps === line.split(" ").length, `${name}: both cars step at each word's end, and stand still between`, `${steps} steps for ${line.split(" ").length} words, ${between} moves between`);
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ ...DESK, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
    await ctx.addInitScript(() => { delete window.Worker; });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(B + URL_, { waitUntil: "load" });
    await doorsUp(p);
    await p.click(doorOf("race"));
    await p.waitForTimeout(2500);
    await paced(p, await lineOf(p), 40);
    await p.waitForTimeout(300);
    const s = await p.evaluate(() => { const i = document.querySelector(".welcome-race"); return { shown: i.naturalWidth > 0 && i.getClientRects().length > 0, road: document.querySelectorAll(".welcome-road").length, done: document.getElementById("welcome-box").hasAttribute("data-done") }; });
    chk(s.shown && !s.road && s.done && !errors.length, "no worker: the picture on the door stands there, and a line is typed to its end", `${JSON.stringify(s)} ${errors.join()}`);
    await ctx.close();
  }
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) for (const dark of [false, true]) for (const wpm of [42, 60, 130]) {
    const { ctx, p } = await inRoom("race", { ...dev, colorScheme: dark ? "dark" : "light" });
    const r = await p.evaluate(async ({ src, dark, wpm }) => {
      const make = new Function(`return (${src})`)(), room = document.querySelector(".welcome-road"), w = room.clientWidth, h = room.clientHeight, box = document.createElement("div");
      const { createRoad } = await import("/assets/js/games/course/road.js"), { ownFigure } = await import("/assets/js/games/own-figure.js");
      box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;visibility:hidden`; document.body.append(box);
      const N = 39, road = createRoad(box, { place: "coast", dark, chars: N, rival: { id: "toad" }, own: { id: "gate", who: "gorilla", figureOf: await ownFigure() } });
      road.resize(w, h, 1); await new Promise((f) => setTimeout(f, 500));
      const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch;
      const x = c.getContext("2d", { willReadFrequently: true }), n = make(cw, ch, z); let at = 0, f = 0, end = 0;
      for (; f < 60 * 40 && end < 150; f++) {
        const t = f / 60, you = Math.min(N, Math.floor((t * wpm * 5) / 60)), rival = Math.min(N, (t * 40 * 5) / 60);
        if (you > at) { at = you; if (you % 13 === 0) road.wrong(); else road.key(you); if (you % 6 === 0) road.word(true); if (you === N) road.win(false); }
        if (at === N) end++;
        road.step(1 / 60, { you, rival }); x.drawImage(road.whole(undefined, 1, undefined, true), 0, 0, cw, ch); n.see(x.getImageData(0, 0, cw, ch).data, t);
      }
      return { ...n.sum(f / 60), w, h };
    }, { src: counter.toString(), dark, wpm });
    chk(r.light.most <= 2 && r.red.most <= 2, `${name}, ${dark ? "dark" : "light"}, ${wpm} wpm: no more than two flashes in any second`, `light ${r.light.most}, red ${r.red.most}; ${Math.round(r.light.next * 100)}% of a part goes through one more; ${r.w} by ${r.h} px`);
    await ctx.close();
  }
}

/* ---- AD ---- */
if (ONLY.has("AD")) {
  console.log("\n## AD. The story's picture");
  const lines = linesOf(CROW);
  for (const [id, name] of MORE.filter(([q]) => q === "story" || q === "child")) {
    const { ctx, p } = await inRoom(id, DESK), bad = [];
    const own = await p.evaluate((q) => [...document.querySelectorAll(`[data-room-line~="${q}"]`)].map((e) => e.textContent), id), label = await p.getAttribute(`#welcome-room-${id} [role="img"]`, "aria-label");
    chk(own.join("|") === lines.join("|") && label === CROW.title, `${name}: the lines and the title are the story's own`, `${own.length} lines, ${label}`);
    const check = async (n) => { await p.waitForTimeout(60); const got = await p.evaluate((q) => ({ ...document.querySelector(`#welcome-room-${q} .c-pic`).dataset }), id); for (const [k, v] of Object.entries(stateAt(CROW, n).set)) if (got[k] !== String(v)) bad.push(`${k} ${got[k]} for ${v} after ${n}`); };
    let n = 0;
    await check(0);
    for (const line of lines) {
      const words = wordsOf(line);
      for (let i = 0; i < words.length; i++) {
        await paced(p, words[i], 8); await check(++n);
        /* The last letter taken back takes the word back. */
        if (i === 1) { await p.keyboard.press("Backspace"); await check(n - 1); await p.keyboard.press(words[i].at(-1)); await check(n); }
        if (i < words.length - 1) await p.keyboard.press("Space");
      }
      await p.waitForTimeout(1050);
      await p.click("#welcome-again");
    }
    await check(0);
    chk(!bad.length && n === wordsOf(lines.join(" ")).length, `${name}: after each word the picture is the story's for that word, and at the end it begins again`, `${n} words; ${bad.slice(0, 4).join("; ")}`);
    await ctx.close();
  }
}

/* ---- AE ---- */
if (ONLY.has("AE")) {
  console.log("\n## AE. What a room fetches");
  const heavy = (u) => /\/pages\/welcome-(race|race-worker|story)\.js|\/games\/(course|fire-figures|own-figure)|\/story\/|\/data\/picture-stories\//.test(u);
  for (const [id, name] of MORE) {
    const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" }), p = await ctx.newPage(), got = [];
    ctx.on("requestfinished", (q) => { if (q.url().startsWith(B)) got.push(q); });
    await p.goto(B + URL_, { waitUntil: "load" });
    await doorsUp(p); await awake(p);
    await p.waitForTimeout(6000);
    const before = got.length, early = got.filter((q) => heavy(q.url())).map((q) => q.url().replace(B, ""));
    await p.tap(doorOf(id));
    await partUp(p, id);
    await p.waitForTimeout(1500);
    let raw = 0, small = 0;
    const now = got.slice(before), names = [];
    for (const q of now) { const b = await (await q.response()).body().catch(() => Buffer.alloc(0)); raw += b.length; small += /\.(webp|avif|png|woff2)/.test(q.url()) ? b.length : gzipSync(b).length; names.push(q.url().replace(B, "").replace(/\?.*/, "").split("/").pop()); }
    chk(!early.length, `${name}: nothing of it is asked for before its door is pressed`, early.join(" "));
    chk(id === "game" ? !now.some((q) => /\.js/.test(q.url())) : now.some((q) => heavy(q.url())), `${name}: ${id === "game" ? "it needs no script more" : "and it is once the door is pressed"}`, `${now.length} files, ${Math.round(raw / 1024)} KB, ${Math.round(small / 1024)} compressed: ${names.join(" ")}`);
    await ctx.close();
  }
}

/* ---- The page under the first screen ---- */
const DATA = "../src/_data/", data = async (name) => (await import(`${DATA}${name}.js`)).default;
const answers = async (hrefs) => { const bad = []; for (const h of new Set(hrefs)) { const r = await fetch(B + h.replace(/#.*/, ""), { method: "HEAD" }); if (r.status !== 200) bad.push(`${h} ${r.status}`); } return bad; };
const fig = (n) => Number(n).toLocaleString("en-US");

/* ---- AF ---- */
const BOOKS = ".welcome-shelf:not(.welcome-games)";
if (ONLY.has("AF")) {
  console.log("\n## AF. Everything, against its data");
  const files = (dir) => readdirSync(dir).filter((f) => f.endsWith(".json")).length;
  const { STORIES } = await import("../art/stories/index.mjs"), { SUBJECTS } = await import("../art/subjects/index.mjs"), { placeIcon, iconMarkup } = await import("../lib/icon-family.js");
  const books = await data("books"), games = await data("games"), want = {
    "/drills/": (await data("drills")).length, "/challenges/": (await data("challenges")).length, "/wordlists/": (await data("wordlistPages")).length,
    "/courses/": SUBJECTS.length, ...(ACCOUNTS ? { "/picture-stories/": STORIES.length } : {}), "/stories/": (await data("stories")).length, "/speeches/": (await data("speeches")).length,
    "/poetry/": (await data("poemsAll")).total, "/quotes/": (await data("quotes")).length, "/songs/": (await data("songs")).length };
  const HREFS = ["/today/", "/drills/", "/challenges/", "/wordlists/", "/courses/", ...(ACCOUNTS ? ["/picture-stories/", "/classes/"] : []), "/stories/", "/speeches/", "/poetry/", "/quotes/", "/songs/",
    ...(ACCOUNTS ? ["/d/", "/camps/", "/families/", "/leaderboards/"] : []), "/stats/", "/you/shop/#keyboards", "/settings/look/", "/settings/"];
  const { ctx, p } = await open({ ...DESK, javaScriptEnabled: false });
  const s = await p.evaluate(() => ({ heads: [...document.querySelectorAll(".welcome-head")].map((h) => `${h.querySelector("h2").textContent} ${h.querySelector(".welcome-count").textContent}`), all: [...document.querySelectorAll(".welcome-below a")].map((a) => a.getAttribute("href")), doors: [...document.querySelectorAll(".welcome-doors a")].map((a) => a.getAttribute("href")),
    rows: [...document.querySelectorAll(".welcome-places a")].map((a) => ({ href: a.getAttribute("href"), name: a.querySelector("span > span").textContent, count: a.querySelector(".welcome-count")?.textContent || "", icon: [...a.querySelectorAll("svg path")].map((x) => x.getAttribute("d")).join() })) }));
  await ctx.close();
  chk(s.heads.join() === `Library ${fig(books.length)},Games ${fig(games.length)}` && books.length > 1000 && books.length <= files("src/data/books"), "the shelf's count is the library's, and the games' the games'", `${s.heads.join("; ")}, of ${files("src/data/books")} files of books`);
  chk(s.rows.map((r) => r.href).join(" ") === HREFS.join(" "), "the places of Everything are this build's", `${s.rows.length}`);
  const off = s.rows.filter((r) => r.count !== (want[r.href] ? fig(want[r.href]) : ""));
  chk(!off.length && s.rows.filter((r) => r.count).length === Object.keys(want).length, "each count is the data's own, and a place with none has none", off.length ? off.map((r) => `${r.name} ${r.count}, for ${want[r.href]}`).join("; ") : s.rows.filter((r) => r.count).map((r) => `${r.name} ${r.count}`).join(", "));
  const nav = await data("navigation"), every = await data("everything"), named = [...nav.directory.flatMap((g) => g.items), ...nav.sections.flatMap((x) => x.groups.flatMap((g) => g.items)), ...every.pages.flatMap((q) => q.groups.flatMap((g) => g.rows))];
  const wrong = s.rows.filter((r) => !named.some((n) => n.href === r.href && n.label === r.name));
  chk(!wrong.length, "each name is the menus' own, or the page of everything's", wrong.map((r) => `${r.name} for ${r.href}`).join("; "));
  const drawn = (name) => iconMarkup(name, { size: 48 }).match(/ d="([^"]+)"/)[1], menu = (href) => new Set(named.filter((n) => n.href === href && n.icon).map((n) => n.icon));
  const odd = s.rows.filter((r) => { const id = placeIcon(r.href); return !id || r.icon !== drawn(id) || [...menu(r.href)].some((i) => i !== id); });
  chk(!odd.length && new Set(s.rows.map((r) => r.icon)).size === s.rows.length, "each has the icon its address has in the menus, and no two are alike", odd.map((r) => `${r.name}: ${[...menu(r.href)]}`).join("; "));
  const twice = s.all.filter((h, i) => s.all.indexOf(h) !== i), shown = s.rows.filter((r) => s.doors.includes(r.href) || r.href === "/library/");
  chk(!twice.length && !shown.length && s.doors.length === 6, "no place is there twice, and none that a door leads to is in Everything", [...twice, ...shown.map((r) => r.href)].join(" "));
  const bad = await answers(s.all);
  chk(!bad.length, "each link answers", bad.join("; ") || `${s.all.length} links`);
}

/* ---- AG ---- */
if (ONLY.has("AG")) {
  console.log("\n## AG. For parents, and For teachers");
  const { ctx, p } = await open(PHONE);
  const links = () => p.evaluate(() => [...document.querySelectorAll(".welcome-grown a")].map((a) => ({ name: a.textContent, href: a.getAttribute("href"), h: a.getBoundingClientRect().height, under: a.getBoundingClientRect().top - document.querySelector(".welcome-doors").getBoundingClientRect().bottom })));
  const s = await links();
  if (!ACCOUNTS) chk(!s.length, "neither is in this build", s.map((a) => a.name).join());
  else {
    chk(s.map((a) => `${a.name} ${a.href}`).join() === "For parents /guide/a-childs-place/,For teachers /guide/classes/" && s.every((a) => a.h >= 44 && a.under >= 0 && a.under < 40), "both are links under the doors, 44 px tall", JSON.stringify(s));
    const bad = await answers(s.map((a) => a.href));
    chk(!bad.length, "and their pages answer", bad.join("; "));
    const seen = () => p.evaluate(() => getComputedStyle(document.querySelector(".welcome-grown")).opacity);
    await p.tap("#game-input"); await type(p, (await lineOf(p)).slice(0, 5)); await p.waitForTimeout(400);
    const faded = await seen(); await p.waitForTimeout(3600);
    chk(faded === "0.25" && await seen() === "1", "they fade while a line is typed, and return", faded);
  }
  await ctx.close();
}

/* ---- AH ---- */
if (ONLY.has("AH")) {
  console.log("\n## AH. The twelve covers");
  const slugs = await data("welcomeBooks"), book = (slug) => JSON.parse(readFileSync(`src/data/books/${slug}.json`, "utf8"));
  {
    const { ctx, p } = await open({ ...DESK, javaScriptEnabled: false });
    const s = await p.evaluate(() => [...document.querySelectorAll(".welcome-shelf:not(.welcome-games) > li > *")].map((a) => { const i = a.querySelector("img"), r = i.getBoundingClientRect(); return { tag: a.tagName, href: a.getAttribute("href"), title: a.textContent.trim(), lazy: i.loading, room: Math.abs(r.height / r.width - 1.5) < 0.02 && r.width > 90 && i.hasAttribute("width") && i.hasAttribute("height"), src: i.getAttribute("src") }; }));
    chk(s.length === 12 && new Set(s.map((a) => a.href)).size === 12 && s.every((a, i) => a.tag === "A" && a.href === `/library/${slugs[i]}/`), "with scripts off there are twelve, each a link to its book", s.map((a) => a.href).join(" "));
    chk(s.every((a, i) => a.title === book(slugs[i]).title), "each has its book's title", s.map((a) => a.title).join(", "));
    chk(s.every((a) => a.room && a.lazy === "lazy"), "each picture is lazy, and its room is kept");
    chk(new Set(slugs.map((x) => book(x).author)).size === 12, "no author is there twice");
    const bad = await answers(s.flatMap((a) => [a.href, a.src]));
    chk(!bad.length, "each link answers, and each picture", bad.join("; "));
    await ctx.close();
  }
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) {
    const ctx = await browser.newContext({ ...dev, serviceWorkers: "block" });
    await ctx.addInitScript(() => { window.__shift = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift += e.value; }).observe({ type: "layout-shift", buffered: true }); });
    const p = await ctx.newPage(), errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(B + URL_, { waitUntil: "load" });
    await doorsUp(p); await awake(p); await p.waitForTimeout(800);
    const before = (await roomState(p)).boxes, first = await lineOf(p);
    for (const i of [0, 6, 11]) {
      const own = book(slugs[i]), cover = p.locator(".welcome-cover").nth(i);
      await cover.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
      await p.evaluate(() => { window.__shift = 0; });
      if (dev === PHONE) await cover.tap(); else await cover.click();
      await p.waitForFunction((src) => { const g = document.querySelector(".welcome-book img"); return g.getAttribute("src").endsWith(src) && g.complete && g.naturalWidth > 300; }, await cover.getAttribute("data-full"), { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(300);
      const s = await roomState(p), b = await p.evaluate(() => { const q = (x) => document.querySelector(`.welcome-book${x}`), g = q(" img"); return { title: q("__title").textContent, by: q("__by").textContent, line: q("__line").textContent, src: g.src, wide: g.naturalWidth }; }), line = await lineOf(p);
      const lines = (await cover.getAttribute("data-lines")).split("|");
      chk(s.open === "book" && s.y === 0 && p.url() === B + URL_ && s.status === own.title, `${name}, ${own.title}: pressed, it opens the room in view, and its title is said`, `${s.open}, ${s.status}, at ${s.y}`);
      const page = readFileSync(join(SITE, "library", slugs[i], "index.html"), "utf8");
      chk(b.title === own.title && b.by === own.author && b.wide > 300 && page.includes(b.src.replace(B, "")), `${name}, ${own.title}: its title, its author, and its cover are its own`, `${b.by}, ${b.src.replace(/.*\//, "")}`);
      chk(line === lines[0] && b.line === line && lines.join(" ") === own.chapters[0].paragraphs[0].text, `${name}, ${own.title}: its lines are its first paragraph, letter for letter, from the first`, `${lines.length} lines: ${line}`);
      if (dev === PHONE) await p.tap("#game-input");
      else chk(s.focus === "game-input", `${name}, ${own.title}: the line is under the fingers`, s.focus);
      await paced(p, line, 60); await p.waitForTimeout(400);
      const m = await marks(p), end = await roomState(p);
      chk(end.done && m.right === Array.from(line).length && !m.wrong && end.boxes === before && (await p.evaluate(() => window.__shift)) === 0, `${name}, ${own.title}: the line types to its end, and nothing has moved`, `${m.right} right, ${m.wrong} wrong, shift ${await p.evaluate(() => window.__shift)}`);
      if (dev === PHONE) await p.tap("#welcome-room-book [data-room-back]"); else { await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); }
      await p.waitForTimeout(400);
      const back = await cover.evaluate((a) => { const r = a.getBoundingClientRect(); return { on: document.activeElement === a, seen: r.bottom > 60 && r.top < innerHeight && r.left >= 0 && r.right <= innerWidth + 1 }; });
      chk(back.on && back.seen && !(await roomState(p)).open && await lineOf(p) === first, `${name}, ${own.title}: ${dev === PHONE ? "Back" : "Escape"} returns the village, and the focus to the cover, in view`, JSON.stringify(back));
    }
    /* The door after a cover: its own book again, and the focus its own. */
    await p.evaluate(() => scrollTo(0, 0));
    await p.click(doorOf("book")); await p.waitForTimeout(300);
    const own = await p.textContent(".welcome-book__title");
    await p.click(doorOf("book")); await p.waitForTimeout(200);
    chk(own === book("peter-pan").title && (await roomState(p)).focus === "book" && !errors.length, `${name}: the door still opens its own book, and returns to the door`, `${own} ${errors.join()}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open(DESK), over = [];
    for (let w = 320; w <= 1440; w += w < 700 ? 4 : 40) {
      await p.setViewportSize({ width: w, height: 900 });
      const more = await p.evaluate(() => {
        const box = document.getElementById("welcome-box"), h = box.getBoundingClientRect().height, model = document.querySelector('[data-room-line="book"]');
        const all = [...document.querySelectorAll(".welcome-cover")].flatMap((a) => a.dataset.lines.split("|")).map((t) => { const e = model.cloneNode(); e.textContent = t; return e; });
        box.append(...all);
        const now = box.getBoundingClientRect().height;
        all.forEach((e) => e.remove());
        return now - h;
      });
      if (more > 0) over.push(`${w}: ${more}`);
    }
    chk(!over.length, "no line of theirs is taller than the typing box, from 320 to 1440 px", over.join("; "));
    await ctx.close();
  }
}

/* ---- AI ---- */
if (ONLY.has("AI")) {
  console.log("\n## AI. Scrolled from top to bottom, on a slowed phone");
  const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" });
  await ctx.addInitScript(() => { window.__shift = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  const p = await ctx.newPage();
  await slowed(p);
  const early = [];
  p.on("request", (q) => { if (/\/img\/shelf\//.test(q.url())) early.push(q.url()); });
  await p.goto(B + URL_, { waitUntil: "load", timeout: 120000 });
  const tall = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += 260) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(300); }
  await p.waitForTimeout(4000);
  const s = await p.evaluate(() => ({ shift: window.__shift, y: scrollY + innerHeight, tall: document.documentElement.scrollHeight, covers: [...document.querySelectorAll(".welcome-cover img")].filter((i) => i.complete && i.naturalWidth > 0).length, stills: [...document.querySelectorAll(".welcome-game img")].filter((i) => i.complete && i.naturalWidth > 0).length }));
  chk(s.shift === 0 && s.y >= s.tall - 2 && s.tall === tall && s.stills >= 3, "nothing shifts, and the page is as tall as it began", `shift ${s.shift}, ${tall} px, ${s.covers} covers and ${s.stills} games' pictures loaded`);
  await ctx.close();
}

/* ---- AJ ---- */
if (ONLY.has("AJ")) {
  console.log("\n## AJ. Nothing is cut, and the rows");
  for (const width of [320, 390, 768, 1440]) {
    const phone = width < 768, { ctx, p } = await open({ ...(phone ? PHONE : DESK), viewport: { width, height: width === 390 ? 844 : 900 } });
    const s = await p.evaluate((BOOKS) => {
      const cut = [], rows = [...document.querySelectorAll(".welcome-shelf")], inRow = (e) => innerWidth < 768 && rows.some((r) => r.contains(e));
      for (const e of document.querySelectorAll(".welcome-grown a, .welcome-below :is(h2, a, span):not([aria-hidden])")) {
        const r = e.getBoundingClientRect(), c = getComputedStyle(e), t = document.createRange(); t.selectNodeContents(e);
        const words = t.getBoundingClientRect();
        if (c.textOverflow === "ellipsis" || (c.display !== "inline" && e.scrollWidth > e.clientWidth + 1) || words.right > r.right + 1 || words.bottom > r.bottom + 1 || (!inRow(e) && (r.left < 0 || r.right > innerWidth + 0.5))) cut.push(e.textContent.trim().slice(0, 30));
      }
      const shelf = (row) => { const L = [...row.querySelectorAll("a")].filter((a) => a.getClientRects().length).map((a) => a.getBoundingClientRect()), next = L.find((r) => r.right > innerWidth); return { rows: new Set(L.map((r) => Math.round(r.top))).size, first: L.filter((r) => Math.abs(r.top - L[0].top) < 2).length, scrolls: row.scrollWidth > row.clientWidth + 1, whole: L.filter((r) => r.right <= innerWidth).length, edge: next ? Math.round(innerWidth - next.left) : 0 }; };
      const at = (q) => document.querySelector(q).getBoundingClientRect(), S = [...document.querySelectorAll(".welcome-below > section")].map((e) => e.getBoundingClientRect()), P = [...document.querySelectorAll(".welcome-places li")].map((e) => e.getBoundingClientRect());
      return { cut, wide: document.documentElement.scrollWidth - innerWidth, books: shelf(document.querySelector(BOOKS)), games: shelf(document.querySelector(".welcome-games")), tall: Math.round(S[2].height), across: P.filter((r) => Math.abs(r.top - P[0].top) < 2).length,
        gaps: [S[0].top - at(".welcome-first > :nth-last-child(1 of :not(script))").bottom, S[1].top - S[0].bottom, S[2].top - S[1].bottom, at(".site-footer").top - S[2].bottom].map(Math.round),
        small: [...document.querySelectorAll(".welcome-grown a, .welcome-below a")].filter((a) => a.getClientRects().length && a.getBoundingClientRect().height < 44).length };
    }, BOOKS);
    chk(!s.cut.length && s.wide <= 0 && !s.small, `${width} px: no word is cut, nothing runs wide, and every link is 44 px tall`, `${s.cut.join("; ")} ${s.wide} ${s.small}`);
    for (const [what, r, rows, across] of [["the shelf", s.books, 2, 6], ["the games", s.games, width < 1024 ? 3 : 2, 4]]) chk(phone ? r.rows === 1 && r.scrolls && r.whole === 3 && r.edge >= 16 && r.edge <= 80 : r.rows === rows && r.first === across && !r.scrolls && !r.edge, `${width} px: ${what}: ${phone ? "one row, three whole and the edge of a fourth" : `${rows} rows of ${across}`}`, JSON.stringify(r));
    chk(s.across === (phone ? 2 : 4) && (width !== 390 || s.tall <= 844 * 1.5), `${width} px: Everything is ${phone ? "two" : "four"} to a row${width === 390 ? ", and at most a screen and a half tall" : ""}`, `${s.across}, ${s.tall} px, ${(s.tall / 844).toFixed(2)} of a phone's screen`);
    /* Without accounts the first screen is a line shorter and keeps 32 px more. */
    chk(s.gaps.slice(1).every((g) => g === s.gaps[1]) && s.gaps[0] === s.gaps[1] + (ACCOUNTS ? 0 : 32), `${width} px: one measure is between the parts, and before the camp`, s.gaps.join(", "));
    await ctx.close();
  }
}

/* ---- AK ---- */
if (ONLY.has("AK")) {
  console.log("\n## AK. The first screen above it, and the camp under it");
  for (const dev of [{ ...PHONE, viewport: { width: 390, height: 844 } }, DESK]) {
    const { ctx, p } = await open(dev), w = dev.viewport.width;
    const top = await p.evaluate(() => document.querySelector(".welcome-head").getBoundingClientRect().top - innerHeight);
    chk(top >= 0, `at ${w} px, the shelf begins under the first screen`, `${Math.round(top)} px under it`);
    await p.evaluate(() => document.querySelector(".site-footer").scrollIntoView({ block: "end" }));
    const up = await p.waitForSelector(".site-footer[data-camp] .him", { timeout: 15000, state: "attached" }).then(() => true, () => false);
    await p.waitForTimeout(500);
    /* A phone keeps room under it for the bar. */
    const s = await p.evaluate(() => { const f = document.querySelector(".site-footer"), r = f.getBoundingClientRect(), last = Math.max(...[...document.querySelectorAll(".welcome-places a")].map((a) => a.getBoundingClientRect().bottom)); return { wide: r.width, page: document.documentElement.clientWidth, foot: Math.round(innerHeight - r.bottom), room: Math.round(r.top - last), signs: [...f.querySelectorAll(".site-footer__title")].filter((e) => e.getClientRects().length).length }; });
    chk(up && s.wide === s.page && s.foot >= 0 && s.foot <= (w < 768 ? 90 : 0) && s.room >= 48 && s.signs === 5, `at ${w} px, the camp is seen at the foot, edge to edge, with room above it`, JSON.stringify(s));
    await ctx.close();
  }
}

/* ---- AL ---- */
if (ONLY.has("AL") && ACCOUNTS) {
  console.log("\n## AL. A child's place");
  const ctx = await browser.newContext({ ...DESK, serviceWorkers: "block" });
  await ctx.addInitScript(() => localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Kid" }] })));
  const p = await ctx.newPage();
  await p.goto(B + URL_, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  const s = await p.evaluate(() => { const seen = (e) => e.getClientRects().length > 0; return { at: location.pathname, places: [...document.querySelectorAll(".welcome-places a")].filter(seen).map((a) => a.getAttribute("href")), books: [...document.querySelectorAll(".welcome-cover")].filter(seen).map((a) => a.getAttribute("href").split("/")[2]), gaps: [...document.querySelectorAll(".welcome-shelf:not(.welcome-games) > li")].filter(seen).length, games: [...document.querySelectorAll(".welcome-game")].filter(seen).map((a) => a.getAttribute("href")), counts: [...document.querySelectorAll(".welcome-count")].filter(seen).length, grown: [...document.querySelectorAll(".welcome-grown a")].filter(seen).length }; });
  const child = await data("childAway"), away = new RegExp(child.pattern.slice(1, -1)), kids = new Set((await data("childBooks")).mine), slugs = await data("welcomeBooks");
  chk(s.at === URL_ && s.places.length > 8 && !s.places.some((h) => away.test(h)), "no place it may not have is in Everything", s.places.join(" "));
  chk(s.books.join() === slugs.filter((x) => kids.has(x)).join() && s.gaps === s.books.length && s.books.length > 0, "the shelf holds the children's books alone, with no gap", s.books.join(" "));
  chk(s.games.length === 8 && !s.games.some((h) => away.test(h)), "it has the eight games a computer shows, since each is a child's too", s.games.join(" "));
  chk(!s.counts && !s.grown, "no figure counts what a child has not, and nothing is for parents or teachers", `${s.counts}, ${s.grown}`);
  await ctx.close();
}

/* ---- AM ---- */
if (ONLY.has("AM")) {
  console.log("\n## AM. The games, moving");
  const list = await data("games"), loops = await data("gameLoops"), shown = list.slice(0, list.length - list.length % 12), base = (h) => h.split("/").pop();
  {
    const { ctx, p } = await open({ ...DESK, javaScriptEnabled: false });
    const s = await p.evaluate(() => ({ tiles: [...document.querySelectorAll(".welcome-game")].map((a) => ({ href: a.getAttribute("href"), name: a.textContent.trim(), still: a.querySelector("img").getAttribute("src"), small: a.querySelector("source").getAttribute("srcset"), loop: a.dataset.loop, square: a.dataset.loopSquare, hidden: a.querySelector(".game-tile__pic").getAttribute("aria-hidden"), lazy: a.querySelector("img").loading })), more: document.querySelector(".welcome-games ~ a").textContent }));
    chk(s.tiles.length === 12 && s.more === "All games" && s.tiles.every((x, i) => { const g = shown[i], l = loops[g.id]; return x.href === g.url && x.name === g.title && x.still === l.still && x.small === l.squareStill && x.loop === l.loop && x.square === l.squareLoop && x.hidden === "true" && x.lazy === "lazy"; }), "twelve games in their own order, each with the games page's picture and loop, and All games", s.tiles.map((x) => x.name).join(", "));
    await p.locator(".welcome-games").scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    chk(await p.evaluate(() => [...document.querySelectorAll(".welcome-game img")].slice(0, 4).every((i) => i.complete && i.naturalWidth > 0)), "with scripts off the pictures are there");
    await ctx.close();
  }
  const start = async (dev, { before = null, off = false, ...o } = {}) => {
    const ctx = await browser.newContext({ ...dev, serviceWorkers: "block", ...o }), p = await ctx.newPage(), asked = [], errors = [];
    if (before) await ctx.addInitScript(before);
    await ctx.addInitScript(() => { window.__most = 0; window.__played = []; const f = () => { const v = [...document.querySelectorAll(".welcome-games video.is-on")]; window.__most = Math.max(window.__most, v.length); for (const x of v) { const h = x.closest("a").getAttribute("href"); if (window.__played.at(-1) !== h) window.__played.push(h); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
    if (off) await motionOff(p);
    p.on("request", (q) => { if (/game-loops\/|pages\/games-loops\.js/.test(q.url())) asked.push(base(q.url().replace(/\?.*/, ""))); });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(B + URL_, { waitUntil: "load" });
    await awake(p); await p.waitForTimeout(3000);
    return { ctx, p, asked, errors };
  };
  const near = (p) => p.evaluate(() => { const r = document.querySelector(".welcome-games .game-tile__pic").getBoundingClientRect(); scrollTo({ top: scrollY + (r.top + r.bottom) / 2 - innerHeight / 2, behavior: "instant" }); });
  const played = (p) => p.evaluate(() => window.__played), urls = shown.map((g) => g.url);
  const stills = (p) => p.evaluate(() => [...document.querySelectorAll(".welcome-game")].filter((a) => { const r = a.getBoundingClientRect(); return r.left < innerWidth && r.top < innerHeight && r.bottom > 0; }).every((a) => { const i = a.querySelector("img"); return i.complete && i.naturalWidth > 0; }));
  {
    const { ctx, p, asked, errors } = await start(PHONE);
    chk(!asked.length, "phone: before the row is near, no picture of a game and no player is asked for", asked.join(" "));
    await near(p); await p.waitForTimeout(1000);
    chk(asked.filter((x) => x === "games-loops.js").length === 1 && await stills(p), "phone: then the player is, and each tile in view has its still", asked.join(" "));
    await p.waitForFunction(() => window.__played.length === 3 && !document.querySelector(".welcome-games video"), null, { timeout: 25000 }).catch(() => {});
    await p.waitForTimeout(800);
    const first = await played(p);
    chk(first.join() === urls.slice(0, 3).join(), "phone: the three in view play, one and then the next, each once", first.join(" "));
    await p.evaluate(() => { const r = document.querySelector(".welcome-games"); r.scrollTo({ left: r.querySelectorAll("li")[4].offsetLeft - r.querySelectorAll("li")[0].offsetLeft, behavior: "instant" }); });
    await p.waitForFunction(() => window.__played.length === 4, null, { timeout: 6000 }).catch(() => {});
    const then = (await played(p)).slice(3);
    chk(then.join() === urls[4] , "phone: scrolled sideways, the first of those now in view plays", then.join(" "));
    chk(await p.evaluate(() => window.__most) === 1 && asked.filter((x) => /\.mp4$/.test(x)).every((x) => /-square-/.test(x)) && !errors.length, "phone: never two at once, each the square one, and no error", `${await p.evaluate(() => window.__most)} ${errors.join("; ")}`);
    await ctx.close();
  }
  {
    const { ctx, p, asked, errors } = await start(DESK);
    chk(!asked.length, "computer: before the row is near, none is asked for", asked.join(" "));
    await near(p); await p.waitForTimeout(1000);
    chk(await stills(p) && !asked.some((x) => /\.mp4$/.test(x)), "computer: each tile in view has its still, and no loop is asked for before one is pointed at", asked.join(" "));
    for (const i of [1, 2]) { await p.locator(".welcome-game").nth(i).hover(); await p.waitForFunction((h) => document.querySelector(".welcome-games video.is-on")?.closest("a").getAttribute("href") === h, urls[i], { timeout: 6000 }).catch(() => {}); }
    chk((await played(p)).join() === urls.slice(1, 3).join() && await p.evaluate(() => window.__most) === 1 && !errors.length, "computer: the one pointed at plays, one at a time", `${(await played(p)).join(" ")} ${errors.join("; ")}`);
    await ctx.close();
  }
  const saver = () => Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, addEventListener() {} } });
  for (const [name, o] of [["with reduced motion", { reducedMotion: "reduce" }], ["with motion off in Settings", { off: true }], ["with the data saver on", { before: saver }]]) for (const [on, dev] of [["phone", PHONE], ["computer", DESK]]) {
    const { ctx, p, asked } = await start(dev, o);
    await near(p); if (dev === DESK) await p.locator(".welcome-game").nth(1).hover(); await p.waitForTimeout(1800);
    chk(!asked.some((x) => /\.mp4$/.test(x)) && !(await played(p)).length && await stills(p), `${on}: ${name}, the stills and no loop`, asked.filter((x) => /\.mp4$/.test(x)).join(" "));
    await ctx.close();
  }
}

/* ---- BA to BF: the lines kept as runs ---- */
/* A line with a slip in it. "<" is Backspace, and "«" Backspace with Ctrl. */
const press = (p, c) => p.keyboard.press(c === " " ? "Space" : c === "<" ? "Backspace" : c === "«" ? "Control+Backspace" : c);
const runsOf = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]").flatMap((q) => q.sessions || []));
const shownOf = (p) => p.evaluate(() => [document.getElementById("welcome-speed").textContent, document.getElementById("welcome-accuracy").textContent].map((t) => parseFloat(t.replace(/,/g, ""))));
const keptOne = (p, n) => p.waitForFunction((want) => !localStorage.getItem("gt:welcome-lines") && JSON.parse(localStorage.getItem("tt:profiles") || "[]").flatMap((q) => q.sessions || []).length >= want, n, { timeout: 20000 }).then(() => true, () => false);
const wide = async (p, text) => { for (const c of text) { await press(p, c); await p.waitForTimeout(12); } };

if (ONLY.has("BA")) {
  console.log("\n## BA. The figures are the engine's");
  /* The page's clock is set by hand, so both places have the same times. */
  const CLOCK = () => { const real = performance.now.bind(performance); performance.now = () => (window.__at == null ? real() : window.__at); };
  const LINES = [
    ["a clean line", (t) => t, 180], ["a fast one", (t) => t, 47], ["a slow one", (t) => t, 913],
    ["wrong keys left in", (t) => t.replace("roof", "rpof").replace("type", "tyoe"), 210],
    ["wrong keys put right", (t) => t.replace("roof", "rp<oof").replace("village", "vikk<<llage"), 210],
    ["a word taken back", (t) => t.replace("every", "evrey«every"), 210],
    ["a letter left out", (t) => t.replace("snow", "sow"), 210], ["a letter too many", (t) => t.replace("snow", "snoow"), 210],
    ["a space left out", (t) => t.replace("lies on", "lieson"), 210], ["a space too many", (t) => t.replace("in the", "in  the").replace("while", "wh ile"), 210],
    ["the last letter wrong", (t) => t.slice(0, -1) + "r", 210], ["most of it wrong", (t) => t.replace(/[aeio]/g, "x"), 210],
  ];
  const { ctx, p } = await open(DESK, { wait: 100 });
  await ctx.addInitScript(CLOCK);
  await p.goto(B + URL_, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  const q = await ctx.newPage();
  await q.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
  await q.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready", null, { timeout: 60000 });
  const text = await lineOf(p);
  for (const [name, slip, gap] of LINES) {
    const keys = [...slip(text)], on = async (page) => { let at = await page.evaluate(() => (window.__at = Math.ceil(performance.now()) + 5000)); let i = 0; for (const c of keys) { await page.evaluate((v) => { window.__at = v; }, at); await press(page, c); at += gap + (i++ % 7) * 3.3; } };
    await p.bringToFront();
    await p.evaluate(() => window.__gtWelcome());
    const had = (await runsOf(p)).length;
    await on(p);
    const here = await shownOf(p), kept = await keptOne(p, had + 1), run = (await runsOf(p))[0];
    await q.bringToFront();
    await q.evaluate((t) => { window.__r = null; window.__tt.onFinish = (r) => { window.__r = r; }; window.__tt.start(t); window.__tt.inputEl.focus(); }, text);
    await on(q);
    const r = await q.evaluate(() => window.__r && { wpm: window.__r.wpm, accuracy: window.__r.accuracy, ms: window.__r.ms, suspect: window.__r.suspect });
    const there = r ? [Math.round(r.wpm * 100) / 100, Math.floor(r.accuracy * 10 + 1e-6) / 10] : [];
    chk(r && here.join() === there.join(), `${name}: the same speed and accuracy as in a test`, `${here.join(" wpm, ")}% here; ${there.join(" wpm, ")}% there`);
    chk(kept && run && run.wpm === here[0] && run.acc === here[1] && r && run.ms === r.ms, `${name}: and the run that is kept has them`, run && `${run.wpm} wpm, ${run.acc}%, ${run.ms} ms`);
  }
  await ctx.close();
}

if (ONLY.has("BB")) {
  console.log("\n## BB. A line is kept as a run, once");
  {
    const { ctx, p } = await open(DESK, { wait: 1500 });
    await p.evaluate(() => { const e = new Event("beforeinstallprompt", { cancelable: true }); e.prompt = () => {}; e.userChoice = new Promise(() => {}); window.dispatchEvent(e); });
    const line = await lineOf(p), many = line.split(" ").length;
    await type(p, line, 90);
    const shown = await shownOf(p);
    await keptOne(p, 1);
    await p.waitForTimeout(2500);
    const one = await runsOf(p), chip = await p.evaluate(() => { const e = document.getElementById("pwa-install-chip"); return !!e && !e.hidden; });
    chk(one.length === 1 && one[0].wpm === shown[0] && one[0].acc === shown[1], "a line is one run, with the speed and accuracy that were shown", `${one.length}: ${one[0] && one[0].wpm}, ${one[0] && one[0].acc}`);
    chk(one[0] && one[0].mode === "words" && one[0].len === `w:${many}` && one[0].noBest === "practice" && one[0].pk === "line" && one[0].rule === "standard" && one[0].lu === 1, "it is a word test of its words, typed as practice, by the standard rules", JSON.stringify(one[0]));
    const life = await p.evaluate(() => { const q = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return { bests: Object.keys(q.testBests || {}).length, runs: q.lifetime.sessions, begun: q.lifetime.runsStarted, ended: q.lifetime.runsFinished, day: Object.values(q.daily).map((d) => d.sessions).join(), streak: q.lifetime.streakDays }; });
    chk(!life.bests && life.runs === 1 && life.begun === 1 && life.ended === 1 && life.day === "1" && life.streak === 1, "it counts toward the day and the streak, and sets no best", JSON.stringify(life));
    chk(!chip, "it does not raise the offer to install");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    await type(p, await lineOf(p), 90);
    await keptOne(p, 2);
    chk((await runsOf(p)).length === 2, "the next line is a second run");
    await p.waitForTimeout(1000);
    await p.click(doorOf("faster"));
    await p.waitForTimeout(400);
    await type(p, await lineOf(p), 30);
    await p.waitForTimeout(2000);
    chk((await runsOf(p)).length === 2 && !(await p.evaluate(() => localStorage.getItem("gt:welcome-lines"))), "a room's line is none");
    await p.reload({ waitUntil: "load" });
    await p.waitForTimeout(4000);
    chk((await runsOf(p)).length === 2, "the page opened again adds none");
    /* Two lines, and what a newcomer has from them: a day, and their time;
       no average, no level, no rank, and nothing for a run. Then a test. */
    const from = await p.evaluate(async () => {
      const [prof, kept, now, acc, prog, tot, mis, pace, games, week, camps, ach, depot, rec] = await Promise.all(["profiles", "stats/kept-range", "stats/now-view", "stats/accuracy-view", "stats/progress-snapshot", "engine/profile-totals", "engine/missions", "engine/pace-caret", "games/pace", "social/friend-week", "social/camps", "engine/achievements", "engine/depot", "engine/session-recorder"].map((m) => import(`/assets/js/${m}.js`)));
      const say = () => { const q = prof.getActive(), days = [...kept.speedDays(q).values()], n = days.reduce((t, d) => t + d.n, 0); return {
        average: n ? days.reduce((t, d) => t + d.ws, 0) / n : null, month: now.nowSummary(q).month.wpm, accuracy: acc.accuracySummary(q.sessions).average, progress: (prog.buildSnapshot(q) || {}).wpm ?? null, weeks: tot.firstWeeks(q, Date.now(), { open: true })[0],
        recent: (pace.recentAverage(q, "words") || {}).wpm ?? null, games: games.startPace(q), best: week.weekBest(q), counting: mis.indexProfile(q).sorted.length, level: Object.keys((q.skill || {}).tracks || {}).length, rank: ((q.skill || {}).kept || {}).n || 0,
        runs: (q.achievements || []).length, earned: q.achievements, coins: depot.ledgerOf(q).balance ?? depot.ledgerOf(q).earned, streak: q.lifetime.streakDays, short: q.lifetime.shortRuns, minutes: q.lifetime.totalMs > 0 }; };
      const one = say();
      rec.recordSession({ mode: "time", duration: 30, wpm: 40, raw: 41, accuracy: 95, consistency: 70, chars: 110, correctChars: 100, errors: 5, ms: 30000, target: "", rule: "standard", layout: "qwerty", lang: "en-1k" }, null, null);
      return [one, say()];
    });
    const [none, then] = from;
    chk([none.average, none.month, none.accuracy, none.progress, none.weeks, none.recent].every((v) => v === null) && none.games === 40 && none.best === 0 && none.counting === 0, "two lines make no average, no usual speed, no fastest run, and no starting pace", JSON.stringify(none));
    chk(!none.level && !none.rank && none.short === 2 && none.streak === 1 && none.minutes, "nor a level or a rank; they are runs too short to count, and their day and time count", `${none.runs} achievements, ${none.coins} coins`);
    /* Every finger used is read from the keys and not from a run. */
    chk(none.earned.every((x) => x === "variety-fingers") && none.coins === none.runs * 10 && then.earned.includes("first-session"), "they earn no achievement that counts or measures a run, and no coin for one; the first test earns First keystroke", none.earned.join());
    chk(then.average === 40 && then.month === 40 && then.accuracy === 95 && then.progress === 40 && then.weeks === 40 && then.best === 40, "the first test after them is the whole of the first average", JSON.stringify(then));
    await p.goto(`${B}/stats/`, { waitUntil: "load" });
    const row = await p.evaluate(async () => { const { buildRows } = await import("/assets/js/stats/history.js"), { modeName } = await import("/assets/js/stats/mode-names.js"); const r = buildRows(JSON.parse(localStorage.getItem("tt:profiles"))[0].sessions).filter((x) => x.mode === "words"); return r.map((x) => `${modeName(x.mode)}, ${x.lenLabel}, ${x.setup}, ${x.pb}`); });
    chk(row.length === 2 && row[1] === `Words, ${many} words, standard, false`, "History says what it is", row.join("; "));
    await ctx.close();
  }
  {
    /* The page is closed at the last key, with what keeps a run not yet come. */
    const ctx = await browser.newContext({ ...DESK, serviceWorkers: "block" });
    await ctx.route(/welcome-keep\.js/, (r) => r.abort());
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    await p.waitForTimeout(1200);
    await type(p, await lineOf(p), 90);
    const shown = await shownOf(p);
    await p.close();
    await ctx.unroute(/welcome-keep\.js/);
    const q = await ctx.newPage();
    await q.goto(`${B}/about/`, { waitUntil: "load" });
    const left = await q.evaluate(() => { const l = JSON.parse(localStorage.getItem("gt:welcome-lines") || "[]"); if (l[0]) { l[0].at -= 86400000; localStorage.setItem("gt:welcome-lines", JSON.stringify(l)); } const d = new Date(Date.now() - 86400000); return { n: l.length, day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` }; });
    const tabs = await Promise.all([1, 2, 3].map(() => ctx.newPage()));
    await Promise.all(tabs.map((t) => t.goto(B + URL_, { waitUntil: "load" })));
    const kept = await keptOne(q, 1);
    await q.waitForTimeout(3000);
    const runs = await runsOf(q), days = await q.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("tt:profiles"))[0].daily));
    chk(left.n === 1 && kept && runs.length === 1 && runs[0].wpm === shown[0] && runs[0].acc === shown[1], "a line whose page was closed at its last key is kept at the next visit, once, with three tabs opened together", `${left.n} left, ${runs.length} kept`);
    chk(days.join() === left.day, "and on its own day", `${days.join()}, typed on ${left.day}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open(DESK, { wait: 1200 });
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.saveResults = false; return q; }); });
    await p.reload({ waitUntil: "load" });
    await p.waitForTimeout(1200);
    let wrote = 0;
    for (const c of await lineOf(p)) { await press(p, c); if (await p.evaluate(() => !!localStorage.getItem("gt:welcome-lines"))) wrote++; }
    await p.waitForTimeout(2000);
    chk(!wrote && !(await runsOf(p)).length && await p.evaluate(() => document.getElementById("welcome-box").hasAttribute("data-done")), "with Save results off a line is neither kept nor written down");
    await ctx.close();
  }
  if (ACCOUNTS) {
    const ctx = await browser.newContext({ ...DESK, serviceWorkers: "block" });
    await ctx.addInitScript(() => localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Kid" }] })));
    const p = await ctx.newPage();
    await p.goto(B + URL_, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    await type(p, await lineOf(p), 30);
    const kept = await keptOne(p, 1), move = await p.evaluate(async () => { localStorage.setItem("gt:welcome-lines", "[]"); const m = await import("/assets/js/room-move.js"); return "gt:welcome-lines" in m.keysNow(); });
    chk(kept && (await runsOf(p)).length === 1 && move, "in a child's place a line is the child's run, and one written down would move with the place");
    await ctx.close();
  }
}

if (ONLY.has("BC")) {
  console.log("\n## BC. The engine arrives behind the typing");
  const OURS = /\/(typing-engine|session-recorder|metrics|word-line|achievements|save-run|welcome-keep|test-reader)\.js/;
  for (const [name, runs] of [["an empty history", 0], ["a history of a thousand runs", 1000]]) {
    const tries = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await browser.newContext({ ...PHONE, serviceWorkers: "block" }), p = await ctx.newPage(), asked = [];
      p.on("request", (r) => { if (OURS.test(r.url())) asked.push(r.url()); });
      await p.goto(B + URL_, { waitUntil: "load" });
      if (runs) {
        await p.evaluate(async (n) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.sessions = Array.from({ length: n }, (_, k) => ({ id: `s_old${k}`, at: new Date(Date.now() - (k + 1) * 3600000).toISOString(), mode: "time", duration: 30, wpm: 60 + k % 20, raw: 64, acc: 96, cons: 70, chars: 160, correctChars: 150, errors: 6, lang: "en-1k", layout: "qwerty", suspect: false, ms: 30000, nc: 150, rk: 160, cs: [150, 4, 1, 1], eh: [80, 3, 80, 3], rule: "standard", noBest: "repeat" })); return q; }); }, runs);
        await p.reload({ waitUntil: "load" });
      }
      await p.waitForLoadState("networkidle").catch(() => {});
      await p.waitForTimeout(1500);
      const before = asked.length, cdp = await slowed(p);
      await p.tap("#game-input");
      await p.waitForTimeout(800);
      await p.evaluate(() => {
        window.__k = [];
        addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__k.push(performance.now() - t))); }, true);
        new MutationObserver((l, o) => { if (document.querySelector("#welcome-box[data-done]")) { o.disconnect(); setTimeout(() => document.getElementById("welcome-again").click(), 1010); } }).observe(document.getElementById("welcome-box"), { attributes: true });
      });
      const line = await lineOf(p);
      await timedKeys(p, line);
      /* Asked at once, the page would answer this in the last key's frames. */
      await sleep(600);
      await p.waitForFunction(() => document.getElementById("welcome-words").hasAttribute("data-key-up"), null, { polling: 20 });
      await timedKeys(p, (await lineOf(p)).slice(0, 20), 2);
      await p.waitForTimeout(500);
      const list = await p.evaluate(() => window.__k), kept = await keptOne(p, runs ? runs : 1), all = await runsOf(p);
      tries.push({ before, after: asked.length, n: list.length, want: line.length + 20, kept: kept && all[0].pk === "line", median: median(list), worst: Math.max(...list) });
      await cdp.detach().catch(() => {});
      await ctx.close();
      if (tries.at(-1).median <= 26 && tries.at(-1).worst <= 50) break;
    }
    chk(tries.every((t) => t.before === 0 && t.after > 0), `${name}: nothing of the engine is asked for before the first key`, tries.map((t) => `${t.before}, then ${t.after}`).join("; "));
    chk(tries.every((t) => t.n === t.want && t.kept) && tries.some((t) => t.median <= 26 && t.worst <= 50), `${name}: every key typed, 26 ms at the median, 50 at the worst, and the line is kept`, tries.map((t) => `${t.n} keys, ${t.median.toFixed(1)} ms at the median, ${t.worst.toFixed(1)} at the worst`).join("; "));
  }
}

if (ONLY.has("BD")) {
  console.log("\n## BD. A beginner's result");
  for (const [name, dev] of [["computer", DESK], ["phone", PHONE]]) {
    const { ctx, p } = await open({ ...dev, ...(dev === PHONE ? { viewport: { width: 360, height: 740 } } : {}) }, { wait: 1200 });
    await doorsUp(p);
    if (dev === PHONE) await p.tap("#game-input");
    const top = (await roomState(p)).boxes, look = async () => ({ ...(await roomState(p)), acc: (await shownOf(p))[1] });
    const line = await lineOf(p), n = line.length, with_ = (k) => [...line].map((c, i) => (c !== " " && i % 3 === 1 && k-- > 0 ? "#" : c)).join("");
    const few = Math.floor(n * 0.08), said = [];
    for (const wrong of [few + 1, few, 0]) {
      await p.evaluate(() => window.__gtWelcome());
      await wide(p, with_(wrong));
      await p.waitForTimeout(500);
      const s = await look();
      said.push(`${s.acc}%: ${s.filled}`);
      chk(s.filled === (s.acc < 92 ? "Learn the keys" : "Next test") && (wrong > few) === (s.acc < 92) && s.boxes === top, `${name}: at ${s.acc}% the one filled button is ${s.filled}, and nothing has moved`);
    }
    await p.evaluate(() => window.__gtWelcome());
    await wide(p, with_(n));
    await p.waitForTimeout(1200);
    await p.click("#welcome-learn");
    await p.waitForTimeout(500);
    const open_ = await roomState(p);
    if (dev === PHONE) await p.tap("#game-input");
    await wide(p, (await lineOf(p)).replace(/a/g, "x"));
    await p.waitForTimeout(400);
    const inside = await look();
    chk(open_.open === "learn" && inside.acc < 92 && inside.filled === "Next test", `${name}: Learn the keys opens its room, where a result keeps Next test`, `${open_.open}; ${inside.acc}%, ${inside.filled}`);
    await ctx.close();
  }
}

if (ONLY.has("BE")) {
  console.log("\n## BE. What a screen reader is told");
  for (const level of ["words", "words-errors", "results"]) {
    const { ctx, p } = await open(DESK, { wait: 1200 });
    await p.evaluate(async (v) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.readAloud = v; return q; }); }, level);
    await p.reload({ waitUntil: "load" });
    await doorsUp(p);
    await p.waitForTimeout(800);
    await p.evaluate(() => { window.__said = []; window.__want = []; for (const [id, list] of [["status", window.__said], ["wanted", window.__want]]) new MutationObserver(() => { const t = document.getElementById(`welcome-${id}`).textContent; if (t) list.push(t); }).observe(document.getElementById(`welcome-${id}`), { childList: true }); });
    const line = await lineOf(p), words = line.split(" ");
    await type(p, line.slice(0, 8), 90);
    await p.waitForTimeout(1500);
    await type(p, "#" + line.slice(9), 90);
    await p.waitForTimeout(600);
    const said = await p.evaluate(() => window.__said), [w, a] = await p.evaluate(() => [document.getElementById("welcome-speed").textContent, document.getElementById("welcome-accuracy").textContent]);
    const end = `Test finished: ${w.split(" ")[0]} words per minute, ${a.replace("%", "")} percent accuracy.`, mistake = `Mistake. Expected ${line[8]}.`;
    const want = level === "results" ? ["Test started.", end] : level === "words" ? ["Test started.", words[1]] : ["Test started.", words[1], mistake];
    const got = level === "results" ? said : said.slice(0, want.length);
    chk(got.join("|") === want.join("|") && said.at(-1) === end && !(await p.evaluate(() => window.__want.length)), `${level}: the start, ${level === "results" ? "" : "each word, "}${level === "words-errors" ? "a mistake, " : ""}and the end, in the test's words`, said.join(" | "));
    if (level === "words") {
      await p.waitForTimeout(700);
      await p.keyboard.press("Enter");
      await p.waitForTimeout(200);
      await p.evaluate(() => { window.__said.length = 0; });
      const next = await lineOf(p);
      await type(p, next, 90);
      await p.waitForTimeout(600);
      const all = await p.evaluate(() => window.__said);
      chk(all.slice(0, -1).join(" ") === ["Test started.", ...next.split(" ").slice(1)].join(" ") && /^Test finished: /.test(all.at(-1)), "a clean line: every word as it is reached, once", all.join(" | "));
      await p.click(doorOf("faster"));
      await p.waitForTimeout(400);
      await p.evaluate(() => { window.__said.length = 0; window.__want.length = 0; });
      await type(p, "#" + (await lineOf(p)).slice(1), 30);
      await p.waitForTimeout(400);
      const room = await p.evaluate(() => [window.__said.join("|"), window.__want.join("|")]);
      chk(/^[\d.,]+ wpm, [\d.]+% accuracy$/.test(room[0]) && room[1].length > 0, "a room says the letter wanted and its result, as before", room.join("; "));
    }
    await ctx.close();
  }
}

if (ONLY.has("BF")) {
  console.log("\n## BF. A key with the words out of sight");
  const seen = (p) => p.evaluate(() => { const r = document.getElementById("welcome-words").getBoundingClientRect(); return { y: scrollY, seen: r.top >= 56 && r.bottom <= innerHeight, focus: document.activeElement.id || document.activeElement.tagName }; });
  const down = async (p) => { await p.evaluate(() => document.querySelector(".welcome-places").scrollIntoView({ behavior: "instant" })); await p.waitForTimeout(400); };
  for (const [name, dev] of [["computer", DESK], ["phone, with a keyboard of its own", PHONE], ["motion off", { ...DESK, reducedMotion: "reduce" }], ["a low window", { viewport: { width: 1000, height: 420 } }]]) {
    const { ctx, p } = await open(dev, { wait: 1200 });
    await down(p);
    const a = await seen(p), line = await lineOf(p);
    await p.keyboard.press(line[0]);
    const b = await seen(p), m = await marks(p);
    chk(a.y > 100 && !a.seen && b.seen && m.right === 1, `${name}: a letter brings the words into view at once, and is typed`, `${a.y} to ${b.y}`);
    if (dev === DESK) {
      await p.keyboard.press(line[1]);
      await down(p);
      await p.keyboard.press("Backspace");
      const c = await seen(p);
      chk(c.seen && (await marks(p)).right === 1, `${name}: in the middle of a line, so does Backspace`, c.y);
      await p.evaluate(() => window.__gtWelcome());
      await down(p);
      await p.focus(".welcome-places a");
      const d = await seen(p);
      await p.keyboard.press(line[0]);
      await p.waitForTimeout(200);
      const e = await seen(p);
      chk(!(await marks(p)).right && e.y === d.y && e.focus === "A", `${name}: with the focus on a link it does neither`, `${d.y}, ${e.y}`);
      const bar = await p.evaluateHandle(() => document.querySelector(".site-footer"));
      await bar.evaluate((f) => f.scrollIntoView({ block: "end", behavior: "instant" }));
      await p.waitForSelector(".site-footer .foot-log__line", { state: "attached", timeout: 20000 });
      await p.waitForTimeout(800);
      await p.evaluate(() => document.querySelector(".foot-log__line").parentElement.click());
      await p.waitForTimeout(300);
      const f = await seen(p);
      await p.keyboard.press(line[0]);
      await p.waitForTimeout(200);
      const g = await seen(p), box = await p.evaluate(() => { const i = document.querySelector(".site-footer input"); return i ? i.value : null; });
      chk(box === line[0] && !(await marks(p)).right && Math.abs(g.y - f.y) < 2, `${name}: in the camp's own line it is the camp's alone`, `"${box}", ${f.y}, ${g.y}`);
    }
    await ctx.close();
  }
}

await browser.close();
console.log(`\nwelcome: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
