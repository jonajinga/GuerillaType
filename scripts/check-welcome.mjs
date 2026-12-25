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
      status line, the focus, and Tab then Enter for the next line.
   G. For one second after a line ends Space does nothing.
   H. The words of the interface on the first screen, each different
      string once, as scripts/lib/count-words.mjs counts a word. The
      ceilings only go down.
   I. With motion off, by the device or the site's switch, nothing moves.
   J. No sideways scroll at 360 px, and nothing on the first screen over
      anything else.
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

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-welcome.mjs
          (npm run welcome; needs _site served; GT_ACCOUNTS=1 for the build
          with accounts; WELCOME_ONLY=a,b runs the named parts) */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const SITE = resolve(process.env.SITE || join(process.cwd(), "_site"));
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = new Set(String(process.env.WELCOME_ONLY || "A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R").toUpperCase().split(",").map((s) => s.trim()).filter(Boolean));
const URL_ = "/welcome/";
const LINKS = ["/lessons/", "/practice/", "/library/", "/games/", ACCOUNTS ? "/race/" : "/picture-stories/", "/first-keys/"];
/* H: measured on December 25, 2026. */
const WORDS = { 390: 26, 1440: 23 };
/* D: how many scripts more than /about/ with its camp the page may ask for.
   Nine are the village's own: the page's part, the worker, the painter, five
   of the scenery's, and util/rng.js. Measured on December 25, 2026: 130
   beside 125. */
const SCRIPTS = 5;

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
async function type(p, text, delay = 25) {
  for (const c of text) { await p.keyboard.press(c === " " ? "Space" : c); if (delay) await p.waitForTimeout(delay); }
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
        links: [...document.querySelectorAll(".welcome-doors a")].map((a) => a.getAttribute("href")), seen: [...document.querySelectorAll(".welcome-doors a")].every((a) => a.getBoundingClientRect().height > 60 && a.textContent.trim()) };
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
    /* 80 wpm is a key every 150 ms, counted from the start so that a slow key delays none. */
    const t0 = Date.now();
    for (let k = 0; k < line.length; k++) { await sleep(Math.max(0, t0 + k * 150 - Date.now())); await p.keyboard.press(line[k] === " " ? "Space" : line[k]); }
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
  chk(s.status.startsWith(s.speed) && /accuracy$/.test(s.status), "the status line holds the result", s.status);
  chk(!s.body, "the focus is not dropped", s.focus);
  chk(faded === "0.25" && s.faded === "1", "the links fade while a line is typed, and return", `${faded}, ${s.faded}`);
  chk(Math.abs(s.top - top) < 0.5, "nothing under the words has moved", `${top} ${s.top}`);
  await p.waitForTimeout(1000);
  await p.keyboard.press("Enter");
  chk(await p.evaluate(() => document.getElementById("welcome-box").hasAttribute("data-done")), "Enter alone does nothing");
  await p.keyboard.press("Tab");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(100);
  const second = await lineOf(p), n = await p.evaluate(() => ({ done: document.getElementById("welcome-box").hasAttribute("data-done"), up: document.getElementById("welcome-words").hasAttribute("data-key-up"), focus: document.activeElement.id }));
  chk(!n.done && n.up && n.focus === "game-input" && second !== line, "Tab, then Enter, brings the next line, ready to type", second);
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
      return new Promise((done) => setTimeout(() => done({ bg: ground(document.body).join(), letters: ratio(document.querySelectorAll("#welcome-words .welcome-ch")[3]), names: Math.min(...[...document.querySelectorAll(".welcome-door > span:last-child")].map(ratio)), line: ratio(document.querySelector(".welcome-lead")) }), 400));
    }, theme);
    chk(Math.min(s.letters, s.names, s.line) >= 4.5, `${theme}: the letters to type, the links' names, and the line are 4.5 to 1`, `${s.letters.toFixed(2)}, ${s.names.toFixed(2)}, ${s.line.toFixed(2)} on ${s.bg}`);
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
    const run = async (text) => { const t0 = Date.now(); for (let k = 0; k < text.length; k++) { await sleep(Math.max(0, t0 + k * 150 - Date.now())); await p.keyboard.press(text[k] === " " ? "Space" : text[k]); } };
    await run(line.slice(0, head));
    await p.evaluate(() => {
      window.__k = [];
      addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__k.push(performance.now() - t))); }, true);
      new MutationObserver((l, o) => { if (document.querySelector("#welcome-box[data-done]")) { o.disconnect(); setTimeout(() => document.getElementById("welcome-again").click(), 1010); } }).observe(document.getElementById("welcome-box"), { attributes: true });
    });
    await run(line.slice(head));
    await p.waitForFunction(() => !document.querySelector("#welcome-box[data-done]"), null, { polling: 20 });
    const next = await lineOf(p);
    await run(next.slice(0, 20));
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
    if (off) {
      await p.goto(`${B}/settings/accessibility/`, { waitUntil: "load" });
      await p.waitForTimeout(1500);
      await p.evaluate(() => { const c = document.getElementById("pref-motion"); if (c.checked) c.click(); });
      await p.waitForFunction(() => localStorage.getItem("gt:motion") === "off");
    }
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

await browser.close();
console.log(`\nwelcome: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
