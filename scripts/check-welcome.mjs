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

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-welcome.mjs
          (npm run welcome; needs _site served; GT_ACCOUNTS=1 for the build
          with accounts; WELCOME_ONLY=a,b runs the named parts) */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const SITE = resolve(process.env.SITE || join(process.cwd(), "_site"));
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = new Set(String(process.env.WELCOME_ONLY || "A,B,C,D,E,F,G,H,I,J,K").toUpperCase().split(",").map((s) => s.trim()).filter(Boolean));
const URL_ = "/welcome/";
const LINKS = ["/lessons/", "/practice/", "/library/", "/games/", ACCOUNTS ? "/race/" : "/picture-stories/", "/first-keys/"];
/* H: measured on December 25, 2026. */
const WORDS = { 390: 26, 1440: 23 };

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
    cdp.on("Network.requestWillBeSent", (e) => { if (/\.m?js(\?|$)/.test(e.request.url) && e.request.url.startsWith(B)) scripts.add(e.request.url); });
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
  chk(mid(URL_, "scripts") <= mid("/about/", "whole") + 2, "by 8 seconds after load it has asked for no more scripts than /about/ with its camp, and two", `${beside("scripts", String)}, and ${mid("/about/", "whole")} with its camp`);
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

await browser.close();
console.log(`\nwelcome: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
