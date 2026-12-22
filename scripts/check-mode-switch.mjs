#!/usr/bin/env node
/* A switch to another mode happens once (the owner, December 22, 2026:
   "sometimes when i switch modes it switches then reloads which throws
   users off and interrupts typing").

   Each part switches a test one of the ways a person can, types at once,
   and reads what the page did: every page it opened, every text it drew,
   and which text each key met. After every switch these hold:

     - one page at most is opened (none, for a choice made in the bar or
       the phone's sheet), and it is the one asked for at the end;
     - the text drawn is drawn once;
     - no key is taken by a text that is then replaced: a key meets the new
       text, or no text at all;
     - every key that met the new text is in its run.

   A. The bar on a computer, by mouse and by keyboard, and the sheet on a
      phone, with the new mode's words half a second late; then four
      seconds late, and never.
   B. Two choices, the second before the first one's words are here: the
      last one stays, though the first arrives later.
   C. The ways that open a page: a link (a pin and the results card's
      are the same), a menu's own, a mode of the list that has a page
      load, the random mode, Custom in a menu, Back and Forward, with the
      page or its scripts late.
   D. After a deploy (every part but the plain Back and Forward runs in a
      browser that keeps the page left for Back, as every phone and
      computer does and Playwright alone does not): a page
      of the old build, left by a link, never takes the tab back; Back
      still works; and a run left paused in a hidden tab is still there.
   E. With accounts, signed in, the account's settings not the browser's
      and the service 0.7 s late: the first page, a choice and a link.

   F. The page's own first text, before its scripts are here: it takes keys
      on a plain test, and never on the address of a race or a duel, whose
      words come from the service.

   G. Links between plain tests change in place, with no page load: the
      address, the title, the bar and one more entry in the history, three
      deep, with Back and Forward through them; the phone's sheet over one
      of them; a run that is going when Back is pressed, which Forward
      brings back paused; a page of an older build, which loads the next
      page instead; and addresses that must still load a page.

   The site is served through a small server of the gate's own, which
   holds a reply back and names the build anew for the deploy.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-mode-switch.mjs
          (npm run mode-switch; OG_SKIP=1 is fine. With GT_ACCOUNTS=1 it
          starts the account service on the port of GT_API_ORIGIN, as the
          other account gates do.)
          SWITCH_ONLY=A,D runs the named parts. */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const UP = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = new Set(String(process.env.SWITCH_ONLY || "A,B,C,D,E,F,G").toUpperCase().split(",").map((s) => s.trim()));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "  " + String(detail).slice(0, 700) : ""}`);
}

/* ---- the server ---- */
const swText = await (await fetch(`${UP}/sw.js`)).text();
const BUILD = (/CACHE_VERSION = "([^"]+)"/.exec(swText) || [])[1];
if (!BUILD) { console.error("The build served at BASE_URL has no service worker version."); process.exit(1); }
async function server() {
  const s = { late: () => 0, build: BUILD, change: null };
  const srv = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, UP);
      const wait = s.late(url.pathname) || 0;
      if (wait) await sleep(wait);
      const back = s.build === BUILD ? req.url : req.url.replaceAll(s.build, BUILD);
      const up = await fetch(UP + back, { headers: { accept: req.headers.accept || "*/*" }, redirect: "manual" });
      const type = up.headers.get("content-type") || "";
      let body = Buffer.from(await up.arrayBuffer());
      if (s.build !== BUILD && /html|javascript|css/.test(type)) body = Buffer.from(body.toString("utf8").replaceAll(BUILD, s.build));
      if (s.change) body = s.change(url.pathname, body);
      const head = { "content-type": type, "cache-control": url.search.includes("v=") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate" };
      if (up.headers.get("location")) head.location = up.headers.get("location").replace(UP, "");
      res.writeHead(up.status, head);
      res.end(body);
    } catch { try { res.writeHead(502); res.end(); } catch {} }
  });
  await new Promise((r) => srv.listen(0, r));
  s.at = `http://localhost:${srv.address().port}`;
  s.close = () => { srv.closeAllConnections(); srv.close(); };
  return s;
}

/* ---- what the page says of itself ---- */
const WATCH = () => {
  if (window.__switchWatch) return;
  window.__switchWatch = true;
  const say = (o) => console.debug("SWITCH " + JSON.stringify({ t: performance.timeOrigin + performance.now(), ...o }));
  say({ k: "page", url: location.pathname + location.search });
  /* A letter too many is drawn after its word and is no part of the text
     (plans/slips.md). */
  const words = () => {
    const t = document.getElementById("tt-text");
    return t ? [...t.querySelectorAll(".tt-char:not(.tt-char--extra)")].slice(0, 40).map((c) => c.textContent).join("") : "";
  };
  /* The text a key would meet: on the screen, before or during a run. */
  const shown = () => {
    const t = document.getElementById("tt-text"), st = document.getElementById("tt-stage");
    if (!t || !st || !t.querySelector(".tt-char") || !/^(ready|running)$/.test(st.dataset.state)) return "";
    return getComputedStyle(t).visibility === "visible" && t.getClientRects().length ? words() : "";
  };
  /* A key goes to the test unless something else on the page has it. */
  window.addEventListener("keydown", (e) => {
    const a = document.activeElement;
    if (e.key.length === 1 && (!a || a === document.body || a.id === "tt-input" || a.tagName === "BUTTON")) say({ k: "key", on: shown() });
  }, true);
  const begin = () => {
    const t = document.getElementById("tt-text");
    if (!t) { requestAnimationFrame(begin); return; }
    let last = "";
    const read = () => { const w = words(); if (w && w !== last) say({ k: "text", w }); last = w || last; };
    read();
    new MutationObserver(read).observe(t, { childList: true, subtree: true });
  };
  begin();
};

const COMPUTER = { viewport: { width: 1280, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const TIME = "/practice/?mode=time&duration=30";
/* A browser that keeps a page for Back, as a visitor's does; and the
   gates' usual one, which loads it again, as a browser short of memory
   does. */
const keeping = await chromium.launch({ ignoreDefaultArgs: ["--disable-back-forward-cache"] });
const browser = await chromium.launch();

async function open(s, { device = COMPUTER, from = TIME, worker = "block", storageState, br = keeping } = {}) {
  const ctx = await br.newContext({ ...device, serviceWorkers: worker, ...(storageState ? { storageState } : {}) });
  const p = await ctx.newPage();
  const log = [];
  p.on("console", (m) => { const t = m.text(); if (t.startsWith("SWITCH ")) log.push(JSON.parse(t.slice(7))); });
  await p.addInitScript(WATCH);
  if (from) await ready(p, s, from);
  return { ctx, p, log };
}
async function ready(p, s, path) {
  await p.goto(s.at + path, { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
  await p.waitForTimeout(400);
}
async function type(p, n) {
  for (let i = 0; i < n; i++) { await p.keyboard.press("etaoinshrdlu"[i % 12]).catch(() => {}); await sleep(65); }
}
/* What a switch did, from its moment on. */
async function said(p, log, since) {
  /* On a slow machine the page's script may still be on its way, with the
     keys kept for it; it types them as it starts. */
  await p.waitForFunction(() => window.__tt, null, { timeout: 30000 }).then(() => p.waitForTimeout(300)).catch(() => {});
  const end = await p.evaluate(() => ({ url: location.pathname + location.search, mode: window.__tt && window.__tt.mode, typed: window.__tt ? window.__tt.totalKeystrokes : 0 })).catch((e) => ({ error: String(e).slice(0, 120) }));
  await sleep(50);
  const l = log.filter((x) => x.t >= since).sort((a, b) => a.t - b.t);
  const texts = l.filter((x) => x.k === "text").map((x) => x.w);
  const last = texts[texts.length - 1] || "";
  const keys = l.filter((x) => x.k === "key" && x.on);
  return { ...end, pages: l.filter((x) => x.k === "page").length, texts: texts.length, met: keys.filter((x) => x.on === last).length, lost: keys.filter((x) => x.on !== last).length };
}
async function once(name, s, { late, go, pages = 0, mode, url, keys = 14, wait = 900, words = true, before, ...opts }) {
  const o = await open(s, opts);
  try {
    if (before) await before(o.p, o);
    s.late = late || (() => 0);
    const since = Date.now() - 1;
    await go(o.p, o);
    await type(o.p, keys);
    await o.p.waitForTimeout(wait);
    const r = await said(o.p, o.log, since);
    const said1 = JSON.stringify(r);
    chk(!r.error && r.pages === pages && (!mode || r.mode === mode) && (!url || url.test(r.url)), `${name}: ${pages ? "one page is opened" : "no page is opened"}, and it is the one asked for`, said1);
    if (words) chk(r.texts === 1, `${name}: the text is drawn once`, said1);
    else chk(r.texts === 0, `${name}: no text is drawn under the run that has lines of its own`, said1);
    chk(r.lost === 0, `${name}: no key is taken by a text that is replaced`, said1);
    if (words) chk(r.typed === r.met, `${name}: every key the new text met is in its run`, said1);
  } catch (e) { chk(false, `${name}: ran`, e && e.message); }
  s.late = () => 0;
  await o.ctx.close();
}
/* Parts of a list at once, each with a server of its own, so one's late
   replies are not another's. */
async function all(jobs, lanes = 3) {
  const q = [...jobs];
  await Promise.all(Array.from({ length: lanes }, async () => {
    const s = await server();
    while (q.length) await q.shift()(s);
    s.close();
  }));
}

const lateWords = (p) => (/^\/data\//.test(p) ? 500 : 0);
const lateScripts = (p) => (/^\/assets\/js\//.test(p) ? 120 : 0);
const bar = (id) => async (p) => { await p.click("#tt-mode-pick"); await p.click(`#tt-mode-panel [data-mode-row="${id}"]`); };
const byKeys = (id) => async (p) => {
  await p.focus("#tt-mode-pick");
  await p.keyboard.press("ArrowDown");
  await p.focus(`#tt-mode-panel [data-mode-row="${id}"]`);
  await p.keyboard.press("Enter");
};
const sheet = (id) => async (p) => {
  await p.tap("#tt-mode-summary");
  await p.waitForSelector("#tt-mode-sheet[open]");
  await p.tap("#tt-mode-sheet #tt-mode-pick");
  await p.waitForTimeout(400);
  await p.tap(`#tt-mode-page [data-mode-row="${id}"]`);
};
const link = (href) => (p) => p.evaluate((h) => { const a = document.createElement("a"); a.href = h; a.textContent = "a test"; document.querySelector("main").append(a); a.click(); }, href);

/* ---- A ---- */
if (ONLY.has("A")) {
  console.log("\nA. a choice in the bar and in the sheet, its words late");
  await all([
    ...["quote", "dialogue", "dictionary"].map((m) => (s) => once(`${m}, in the bar`, s, { go: bar(m), late: lateWords, mode: m, wait: 1800 })),
    (s) => once("words, in the bar", s, { go: bar("words"), late: lateWords, mode: "words", wait: 1200 }),
    (s) => once("zen from a quote, in the bar", s, { from: "/practice/?mode=quote&quote=short", go: bar("zen"), late: lateWords, mode: "zen", wait: 1200 }),
    (s) => once("quote, by the keyboard", s, { go: byKeys("quote"), late: lateWords, mode: "quote", wait: 1800 }),
    (s) => once("quote, on a phone", s, { device: PHONE, go: sheet("quote"), late: lateWords, mode: "quote", wait: 1800 }),
    (s) => once("words, on a phone", s, { device: PHONE, go: sheet("words"), late: lateWords, mode: "words", wait: 1200 }),
    async (s) => {
      /* Four seconds late: the page says so, and the clock waits for the
         first key on the new text. */
      const o = await open(s);
      const see = () => o.p.evaluate(() => ({ hint: document.getElementById("tt-hint").textContent.trim(), text: getComputedStyle(document.getElementById("tt-text")).visibility, state: document.getElementById("tt-stage").dataset.state, tall: Math.round(document.getElementById("tt-text").getBoundingClientRect().height), top: Math.round(document.getElementById("tt-bar").getBoundingClientRect().top) }));
      const was = await see();
      s.late = (p) => (/^\/data\/quotes/.test(p) ? 4200 : 0);
      await bar("quote")(o.p);
      await type(o.p, 5);
      const early = await see();
      await o.p.waitForTimeout(3000);
      const slow = await see();
      await o.p.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
      const here = { ...(await see()), begun: await o.p.evaluate(() => window.__tt.startTs || window.__tt.totalKeystrokes) };
      chk(early.text === "hidden" && early.tall === was.tall && early.top === was.top, "the old text goes and its room stays", JSON.stringify({ was, early }));
      chk(/slow to arrive/.test(slow.hint), "a text more than three seconds late: the page says so", JSON.stringify(slow));
      chk(here.text === "visible" && here.hint === "" && here.begun === 0, "and the text comes, the line goes, and the clock has not begun", JSON.stringify(here));
      s.late = () => 0;
      await o.ctx.close();
    },
    async (s) => {
      const o = await open(s);
      await o.ctx.route(/\/data\/quotes/, (r) => r.abort());
      await byKeys("quote")(o.p);
      await o.p.waitForTimeout(3600);
      const r = await o.p.evaluate(() => { const h = document.getElementById("tt-hint"), a = document.activeElement; return { says: h.textContent.trim(), seen: getComputedStyle(h).visibility === "visible" && h.getClientRects().length > 0, focus: a && a !== document.body ? a.id || a.className : "" }; });
      chk(/did not load/.test(r.says) && r.seen && r.focus === "tt-mode-pick", "a text that cannot be fetched: the page says so and what to do, and the keyboard stays on the bar", JSON.stringify(r));
      await o.ctx.unroute(/\/data\/quotes/);
      await bar("words")(o.p);
      await o.p.waitForTimeout(500);
      await type(o.p, 5);
      const next = await o.p.evaluate(() => ({ mode: window.__tt.mode, typed: window.__tt.totalKeystrokes, hint: document.getElementById("tt-hint").textContent.trim() }));
      chk(next.mode === "words" && next.typed === 5 && !next.hint, "and another choice starts as ever", JSON.stringify(next));
      await o.ctx.close();
    },
    (s) => once("pi, in the bar", s, { go: bar("pi"), late: lateScripts, url: /mode=pi/, words: false }),
  ]);
}

/* ---- B ---- */
if (ONLY.has("B")) {
  console.log("\nB. two choices, the first one's words later than the second's");
  const lateQuote = (p) => (/^\/data\/quotes/.test(p) ? 900 : 0);
  await all([
    (s) => once("quote, then words", s, { go: async (p) => { await bar("quote")(p); await bar("words")(p); }, late: lateQuote, mode: "words", keys: 18, wait: 1200 }),
    (s) => once("quote, then pi", s, { go: async (p) => { await bar("quote")(p); await bar("pi")(p); }, late: lateQuote, url: /mode=pi/, words: false, keys: 18, wait: 1200 }),
    async (s) => {
      /* What the late quote says of itself does not land on the words. */
      const o = await open(s);
      s.late = lateQuote;
      await bar("quote")(o.p); await bar("words")(o.p);
      await o.p.waitForTimeout(2000);
      const r = await o.p.evaluate(() => { const c = document.getElementById("tt-caption"); return { caption: c && !c.hidden ? c.textContent.trim() : "", kind: document.getElementById("tt-text").dataset.kind || "", name: document.getElementById("tt-mode-pick-name").textContent.trim(), title: document.title }; });
      chk(r.name === "Words" && !r.kind && /word/i.test(r.title), "quote, then words: the bar, the title and the text are the words'", JSON.stringify(r));
      await o.ctx.close();
    },
  ]);
}

/* ---- C ---- */
if (ONLY.has("C")) {
  console.log("\nC. the ways that open a page, the scripts late");
  const W = "/practice/?mode=words&words=25";
  await all([
    (s) => once("a link to words", s, { go: link(W), late: lateScripts, pages: 0, mode: "words", wait: 1800 }),
    (s) => once("a link to a quote", s, { go: link("/practice/?mode=quote&quote=medium"), late: lateScripts, pages: 0, mode: "quote", wait: 1800 }),
    (s) => once("a link, its page late", s, { go: link(W), late: (p) => (p === "/practice/" ? 700 : 0), pages: 0, mode: "words", wait: 1500 }),
    (s) => once("a menu's own link", s, { go: async (p) => { await p.click("#section-button-practice"); await p.click('#section-panel-practice a[href="/practice/?mode=words&words=50"]'); }, late: lateScripts, pages: 0, mode: "words", wait: 1800 }),
    (s) => once("mental math, in the bar", s, { go: bar("math"), late: (p) => (p === "/practice/" ? 500 : 0), pages: 1, mode: "math", wait: 1800 }),
    (s) => once("mental math, on a phone", s, { device: PHONE, go: sheet("math"), late: (p) => (p === "/practice/" ? 500 : 0), pages: 1, mode: "math", wait: 1800 }),
    async (s) => {
      /* The moment the sheet closes, before the history has settled and the
         page is asked for: a key pressed then met the old test. */
      const o = await open(s, { device: PHONE });
      s.late = (p) => (p === "/practice/" ? 1500 : 0);
      await o.p.evaluate(() => { document.getElementById("tt-mode-sheet").addEventListener("close", () => { console.debug("SWITCH " + JSON.stringify({ t: 0, k: "shut", see: getComputedStyle(document.getElementById("tt-text")).visibility, takes: window.__tt._ignoreUntil !== 0 && !!window.__tt._ignoreUntil })); }); });
      await sheet("math")(o.p);
      await sleep(600);
      const shut = o.log.find((x) => x.k === "shut");
      chk(shut && shut.see === "hidden" && shut.takes, "mental math, on a phone: the old test takes no key from the moment the sheet closes", JSON.stringify(shut));
      await o.ctx.close();
    },
    (s) => once("the random mode", s, { go: (p) => p.evaluate(() => { window.ttRandomMode(); }), late: (p) => (p === "/practice/" ? 400 : 0), pages: 1, wait: 2200 }),
    (s) => once("Custom in a menu, 45 seconds", s, { go: link("/practice/?mode=time&custom=duration&length=45"), late: lateScripts, pages: 1, mode: "time", url: /duration=45/, keys: 24, wait: 1800 }),
    (s) => once("Custom in a menu, 40 words", s, { go: link("/practice/?mode=words&custom=words&length=40"), pages: 1, mode: "words", url: /words=40/, keys: 24, wait: 1500 }),
    (s) => once("Custom written by hand, 1m30s", s, { go: link("/practice/?mode=time&custom=duration&length=1m30s"), pages: 1, mode: "time", url: /duration=90/, keys: 24, wait: 1500 }),
    async (s) => {
      const o = await open(s);
      s.late = (p) => (p === "/practice/" ? 8000 : 0);
      await o.p.evaluate((href) => {
        const now = (at) => console.debug("SWITCH " + JSON.stringify({ t: 0, k: "held", at, see: getComputedStyle(document.getElementById("tt-text")).visibility, state: document.getElementById("tt-stage").dataset.state, takes: window.__tt._ignoreUntil }));
        setTimeout(() => {
          const a = document.createElement("a"); a.href = href; document.querySelector("main").append(a); a.click(); now(0);
          document.getElementById("tt-input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); now(1);
        }, 100);
      }, "/practice/?lesson=1");
      await sleep(800);
      const [first, then] = o.log.filter((x) => x.k === "held");
      chk(first && first.see === "hidden" && then && then.see === "visible" && then.takes === 0 && then.state === "ready", "Escape, which stops a page on its way, gives the test back at once and does not end it", JSON.stringify({ first, then }));
      await o.ctx.close();
    },
    (s) => once("Custom in a menu, 0", s, { go: link("/practice/?mode=time&custom=duration&length=0"), pages: 1, mode: "zen", url: /mode=zen/, keys: 24, wait: 1500 }),
    (s) => once("Back", s, { br: browser, before: (p) => ready(p, s, W), go: (p) => p.goBack({ waitUntil: "commit" }), late: lateScripts, pages: 1, mode: "time", wait: 1800 }),
    (s) => once("Forward", s, { br: browser, before: async (p) => { await ready(p, s, W); await p.goBack({ waitUntil: "load" }); await p.waitForTimeout(600); }, go: (p) => p.goForward({ waitUntil: "commit" }), late: lateScripts, pages: 1, mode: "words", wait: 1800 }),
    async (s) => {
      /* A link that leads nowhere gives the test back. */
      const o = await open(s);
      s.late = (p) => (p === "/practice/" ? 14000 : 0);
      /* The page reads itself: Playwright waits for a navigation under
         way before it answers. */
      await o.p.evaluate((href) => {
        const now = (at) => console.debug("SWITCH " + JSON.stringify({ t: 0, k: "held", at, see: getComputedStyle(document.getElementById("tt-text")).visibility, takes: window.__tt._ignoreUntil }));
        setTimeout(() => { const a = document.createElement("a"); a.href = href; document.querySelector("main").append(a); a.click(); now(0); }, 100);
        setTimeout(() => now(11), 11000);
      }, "/practice/?lesson=1");
      await sleep(11600);
      const [first, then] = o.log.filter((x) => x.k === "held");
      chk(first && first.see === "hidden" && first.takes !== 0 && then && then.see === "visible" && then.takes === 0, "a link whose page never comes gives the test back after ten seconds", JSON.stringify({ first, then }));
      await o.ctx.close();
    },
  ], 4);
}

/* ---- D ---- */
if (ONLY.has("D")) {
  console.log("\nD. just after a deploy, a page of the old build open");
  const deployed = async (s, device, path) => {
    s.build = BUILD;
    const o = await open(s, { device, worker: "allow" });
    if (path) await o.p.goto(s.at + path, { waitUntil: "load" });
    await o.p.evaluate(() => navigator.serviceWorker.ready);
    await o.p.waitForTimeout(800);
    await o.p.reload({ waitUntil: "load" });
    await o.p.waitForTimeout(800);
    s.build = "f" + Math.random().toString(16).slice(2, 10);
    /* What coming back to the tab does. */
    await o.p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
    const over = await o.p.waitForFunction(async (b) => { const k = (await caches.keys()).filter((x) => x.startsWith("gt-shell-")); return k.length === 1 && k[0] === "gt-shell-" + b; }, s.build, { timeout: 20000, polling: 200 }).then(() => true, () => false);
    await o.p.waitForTimeout(800);
    return { ...o, over };
  };
  await all([[COMPUTER, "a computer"], [PHONE, "a phone"]].map(([device, name]) => async (s) => {
    const { ctx, p, log, over } = await deployed(s, device);
    chk(over, `${name}: the new build's worker takes over the open page`);
    const since = Date.now() - 1;
    await link("/practice/?mode=words&words=25")(p);
    await p.waitForTimeout(400);
    if (device === PHONE) await p.tap("#tt-text").catch(() => {});
    await type(p, 20);
    await p.waitForTimeout(1500);
    const r = await said(p, log, since);
    chk(r.pages === 1 && r.mode === "words", `${name}: a link to another mode opens it, and the page left does not take the tab back`, JSON.stringify(r));
    chk(r.texts === 1 && r.lost === 0 && r.typed === r.met, `${name}: every key typed at once is in the run`, JSON.stringify(r));
    await p.goBack({ waitUntil: "commit" }).catch(() => {});
    await p.waitForTimeout(1800);
    const b = await said(p, log, since);
    const kept = await p.evaluate(() => (performance.getEntriesByType("navigation")[0] || {}).type);
    chk(/duration=30/.test(b.url || "") && kept !== "back_forward" && b.pages === 1, `${name}: Back brings the page left as it was, loaded no second time`, JSON.stringify({ ...b, kept }));
    const live = await p.evaluate(() => getComputedStyle(document.getElementById("tt-text")).visibility);
    chk(live === "visible", `${name}: and its text is on the screen`, live);
    await ctx.close();
  }).concat(async (s) => {
    /* Words in a form, on a page of the old build left in another tab. */
    const { ctx, p, log } = await deployed(s, COMPUTER, "/contact/");
    await p.evaluate(() => { const f = document.createElement("textarea"); f.id = "gate-field"; document.querySelector("main").append(f); });
    await p.fill("#gate-field", "half a letter");
    const since = Date.now();
    await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
    await p.waitForTimeout(2500);
    const words = await p.evaluate(() => (document.getElementById("gate-field") || {}).value || "");
    chk(words === "half a letter" && !log.some((x) => x.k === "page" && x.t >= since), "words typed in a form are kept while its tab is hidden", words);
    await ctx.close();
  }, async (s) => {
    const { ctx, p, log } = await deployed(s, COMPUTER);
    await type(p, 6);
    const since = Date.now();
    /* Another tab for two seconds and a half, then back. */
    const view = (v) => p.evaluate((x) => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => x }); document.dispatchEvent(new Event("visibilitychange")); }, v).catch(() => {});
    await view("hidden");
    await p.waitForTimeout(2500);
    await view("visible");
    await type(p, 4);
    const r = await said(p, log, since);
    chk(r.pages === 0 && r.typed === 10, "a run left paused in a hidden tab goes on from where it was", JSON.stringify(r));
    await ctx.close();
  }), 3);
}

/* ---- F ---- */
if (ONLY.has("F")) {
  console.log("\nF. the page's own first text, its scripts not here yet");
  await all([["", true], ...["ranked", "duel", "grouprace", "bracket", "relay", "open", "dailyduel", "live"].map((k) => [`${k}=abc`, false])].map(([q, takes]) => async (s) => {
    const o = await open(s, { from: null });
    await o.ctx.route((u) => u.pathname.startsWith("/assets/js/"), (r) => r.abort());
    await o.p.goto(`${s.at}/practice/${q ? `?${q}` : ""}`, { waitUntil: "load" });
    await type(o.p, 6);
    const r = await o.p.evaluate(() => ({ kept: !!window.__ttEarlyTyped, marks: document.querySelectorAll(".tt-char--correct, .tt-char--incorrect").length }));
    chk(takes ? r.kept : !r.kept && r.marks === 0, takes ? "a plain test keeps the keys typed before its scripts are here" : `${q.split("=")[0]}: no key is taken and no letter marked`, JSON.stringify(r));
    await o.ctx.close();
  }));
}

/* ---- G ---- */
if (ONLY.has("G")) {
  console.log("\nG. from one test to another with no page load");
  const at = (p) => p.evaluate(() => ({ url: location.pathname + location.search, mode: window.__tt && window.__tt.mode, title: document.title, name: document.getElementById("tt-mode-pick-name").textContent.trim(), state: document.getElementById("tt-stage").dataset.state, typed: window.__tt ? window.__tt.totalKeystrokes : 0, paused: !!(window.__tt && window.__tt._pauseAt), rows: history.length, said: (document.getElementById("tt-test-said") || {}).textContent || "" }));
  const settle = (p, mode) => p.waitForFunction((m) => window.__tt && window.__tt.mode === m && !window.__tt._destroyed && document.getElementById("tt-stage").dataset.state === "ready", mode, { timeout: 15000 }).then(() => p.waitForTimeout(250), () => {});
  const pages = (log, since) => log.filter((x) => x.k === "page" && x.t >= since).length;
  const STEPS = [["time", TIME, "Time", /30 seconds/], ["words", "/practice/?mode=words&words=25", "Words", /25/], ["quote", "/practice/?mode=quote&quote=short", "Quote", /[Qq]uote/], ["zen", "/practice/?mode=zen", "Zen", /[Zz]en/]];
  const right = (r, i) => r.mode === STEPS[i][0] && r.url === STEPS[i][1] && r.name === STEPS[i][2] && STEPS[i][3].test(r.title);
  await all([
    ...[[COMPUTER, "a computer"], [PHONE, "a phone"]].map(([device, name]) => async (s) => {
      const { ctx, p, log } = await open(s, { device });
      const since = Date.now() - 1, first = await at(p), bad = [];
      for (const i of [1, 2, 3]) { await link(STEPS[i][1])(p); await settle(p, STEPS[i][0]); const r = await at(p); if (!right(r, i) || r.rows !== first.rows + i || !r.said) bad.push(["link", i, r]); }
      for (const i of [2, 1, 0]) { await p.goBack({ waitUntil: "commit" }).catch(() => {}); await settle(p, STEPS[i][0]); const r = await at(p); if (!right(r, i)) bad.push(["back", i, r]); }
      for (const i of [1, 2, 3]) { await p.goForward({ waitUntil: "commit" }).catch(() => {}); await settle(p, STEPS[i][0]); const r = await at(p); if (!right(r, i)) bad.push(["forward", i, r]); }
      chk(!bad.length, `${name}: three links, three Backs and three Forwards, each with its test, address, title and bar`, JSON.stringify(bad));
      chk(pages(log, since) === 0, `${name}: and no page was loaded`, pages(log, since));
      const texts = log.filter((x) => x.k === "text" && x.t >= since).length;
      chk(texts === 9, `${name}: each drew its text once`, texts);
      await ctx.close();
    }),
    ...["back", "forward"].map((way) => (s) => once(`${way}, in place, its words late`, s, {
      before: async (p) => { await link(way === "back" ? "/practice/?mode=quote&quote=short" : "/practice/?mode=words&words=25")(p); await settle(p, way === "back" ? "quote" : "words"); await link("/practice/?mode=quote&quote=medium")(p); await settle(p, "quote"); if (way === "forward") { await p.goBack({ waitUntil: "commit" }); await settle(p, "words"); } },
      go: (p) => (way === "back" ? p.goBack({ waitUntil: "commit" }) : p.goForward({ waitUntil: "commit" })), late: lateWords, mode: "quote", url: way === "back" ? /quote=short/ : /quote=medium/, wait: 1800,
    })),
    async (s) => {
      const { ctx, p, log } = await open(s, { device: PHONE });
      const since = Date.now() - 1;
      await link(STEPS[1][1])(p); await settle(p, "words");
      await p.tap("#tt-mode-summary"); await p.waitForSelector("#tt-mode-sheet[open]"); await p.waitForTimeout(300);
      await p.goBack({ waitUntil: "commit" }).catch(() => {}); await p.waitForTimeout(500);
      const shut = { ...(await at(p)), open: await p.evaluate(() => document.getElementById("tt-mode-sheet").open) };
      await p.goBack({ waitUntil: "commit" }).catch(() => {}); await settle(p, "time");
      const back = await at(p);
      chk(!shut.open && right(shut, 1) && right(back, 0) && pages(log, since) === 0, "a phone: Back closes the sheet and keeps the test, and the next Back goes to the test before", JSON.stringify({ shut, back }));
      await link(STEPS[1][1])(p); await settle(p, "words"); await sheet("zen")(p); await settle(p, "zen");
      await p.goBack({ waitUntil: "commit" }).catch(() => {}); await settle(p, "time");
      chk(right(await at(p), 0), "a phone: a choice in the sheet stays one entry, and Back passes it", JSON.stringify(await at(p)));
      await ctx.close();
    },
    async (s) => {
      const { ctx, p, log } = await open(s);
      await link(STEPS[1][1])(p); await settle(p, "words");
      await type(p, 6);
      const since = Date.now() - 1;
      await p.goBack({ waitUntil: "commit" }).catch(() => {}); await p.waitForTimeout(700);
      const gone = await at(p);
      chk(right(gone, 0) && !gone.typed && pages(log, since) === 0, "Back during a run goes back at once", JSON.stringify(gone));
      const words = log.filter((x) => x.k === "text" && x.t < since).pop().w;
      await p.goForward({ waitUntil: "commit" }).catch(() => {}); await p.waitForTimeout(900);
      const back = { ...(await at(p)), words: await p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 40).map((c) => c.textContent).join("")) };
      chk(back.mode === "words" && back.url === STEPS[1][1] && back.typed === 6 && back.paused && back.words === words, "and Forward brings the run back as it was, paused", JSON.stringify({ back, words }));
      await type(p, 3);
      const on = await at(p);
      chk(on.typed === 9 && !on.paused && on.state === "running", "the next key carries on with it", JSON.stringify(on));
      await ctx.close();
    },
    ...[false, true].map((on) => async (s) => {
      /* A run with slips in it, by today's rule and by the one that lines up
         at each space (engine/word-line.js, LINES_UP), whose log begins with
         a mark that is no key: Forward brings back every entry of it. */
      let turned = 0;
      if (on) s.change = (path, body) => {
        if (path !== "/assets/js/engine/word-line.js") return body;
        const was = body.toString("utf8"), now = was.replace(/\bLINES_UP\s*=\s*(false|!1)/, "LINES_UP=true").replace(/((?:const|let|var|,)\s*)(\w+)=!1(?=[\s\S]*\b\2 as LINES_UP\b)/, "$1$2=true");
        if (now !== was) turned++;
        return Buffer.from(now);
      };
      const { ctx, p, log } = await open(s);
      await link(STEPS[1][1])(p); await settle(p, "words");
      const text = await p.evaluate(() => window.__tt.target);
      const [a, b, c] = text.split(" ");
      const wrong = (ch) => (ch === "x" ? "z" : "x");
      const keys = [...a, wrong(a[0]), " ", ...b.slice(0, -1), " ", wrong(c[0]), "Backspace", ...c];
      for (const k of keys) { await p.keyboard.press(k === " " ? "Space" : k); await sleep(45); }
      const run = () => p.evaluate(() => { const e = window.__tt; return { log: e.keylog.map((x) => x[0]), mark: e.keylog[0][0] === "\u0006", cursor: e.cursor, keys: e.totalKeystrokes, right: e.correctKeys, wrong: e.errors, words: e.target.slice(0, 60), shown: [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 40).map((x) => x.textContent + (/incorrect/.test(x.className) ? "!" : /--correct/.test(x.className) ? "." : "")).join("") }; });
      const was = await run();
      await p.goBack({ waitUntil: "commit" }).catch(() => {}); await settle(p, "time");
      await p.goForward({ waitUntil: "commit" }).catch(() => {}); await p.waitForTimeout(900);
      const now = await run();
      chk((!on || turned > 0) && was.mark === on && was.keys >= keys.length - 1 && JSON.stringify(now) === JSON.stringify(was), `${on ? "with typing that lines up at each space" : "by the rule of today"}: Forward brings back a run with slips, entry for entry`, JSON.stringify({ turned, was, now }));
      s.change = null;
      await ctx.close();
    }),
    async (s) => {
      /* The tracker, stood in for: written to its description, since its
         own code cannot be read from here. It wraps the history, drops the
         query, and sends an address that differs from the last. */
      const o = await open(s, { from: null });
      await o.p.addInitScript(() => {
        const sent = JSON.parse(sessionStorage.getItem("gate:views") || "[]");
        const now = () => location.origin + location.pathname;
        let last = now();
        const view = () => { sent.push(last); sessionStorage.setItem("gate:views", JSON.stringify(sent)); };
        for (const k of ["pushState", "replaceState"]) { const was = history[k]; history[k] = function (...a) { was.apply(this, a); if (now() !== last) { last = now(); view(); } }; }
        window.umami = { track: (name) => { if (name === undefined) view(); } };
        view();
      });
      await ready(o.p, s, TIME);
      const views = () => o.p.evaluate(() => JSON.parse(sessionStorage.getItem("gate:views")));
      const n = [(await views()).length];
      await link(STEPS[1][1])(o.p); await settle(o.p, "words"); n.push((await views()).length);
      await bar("quote")(o.p); await settle(o.p, "quote"); n.push((await views()).length);
      await link("/practice/?lesson=1")(o.p); await o.p.waitForTimeout(2500); n.push((await views()).length);
      const all = await views();
      chk(n.join() === "1,2,2,3" && new Set(all).size === 1, "a link in place is one page view, a choice in the bar is none, a link that loads a page is one, all of one address", JSON.stringify({ n, all }));
      await o.p.evaluate(() => localStorage.setItem("tt:count-visits", "0"));
      await ready(o.p, s, TIME);
      const m = (await views()).length;
      await link(STEPS[1][1])(o.p); await settle(o.p, "words");
      chk((await views()).length === m, "and none with Count my visits off", String((await views()).length - m));
      await o.ctx.close();
    },
    (s) => once("a link pressed during a run", s, { before: (p) => type(p, 5), go: link(STEPS[1][1]), pages: 1, mode: "words", wait: 1500 }),
    ...[["a lesson", "/practice/?lesson=1", /lesson=1/], ["a name the page does not know", "/practice/?mode=words&words=25&from=quote", /from=quote/], ["mental math", "/practice/?mode=math", /mode=math/], ["a shared setup", "/practice/?mode=words&words=10&shared=1", /words=10/]].map(([name, href, url]) => (s) => once(`${name}, by a link`, s, { go: link(href), pages: 1, url, wait: 1500 })),
    async (s) => {
      /* After a deploy. */
      s.build = BUILD;
      const o = await open(s, { worker: "allow" });
      await o.p.evaluate(() => navigator.serviceWorker.ready); await o.p.waitForTimeout(800);
      await o.p.reload({ waitUntil: "load" }); await o.p.waitForTimeout(800);
      await link(STEPS[1][1])(o.p); await settle(o.p, "words");
      s.build = "f" + Math.random().toString(16).slice(2, 10);
      await o.p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
      await o.p.waitForFunction(() => window.__gtOldBuild === true, null, { timeout: 20000 }).catch(() => {});
      const since = Date.now() - 1;
      await o.p.goBack({ waitUntil: "commit" }).catch(() => {}); await o.p.waitForTimeout(400); await settle(o.p, "time");
      const r = { ...(await at(o.p)), pages: pages(o.log, since), build: await o.p.evaluate(() => String(window.__cssVersion)) };
      chk(right(r, 0) && r.pages === 1 && r.build === s.build, "after a deploy, Back to a test changed in place loads its page, of the new build", JSON.stringify(r));
      await o.ctx.close();
      s.build = BUILD;
    },
  ], 4);
}

/* ---- E ---- */
if (ONLY.has("E") && ACCOUNTS) {
  console.log("\nE. signed in, the account's settings not the browser's, the service late");
  const API = (process.env.GT_API_ORIGIN || "").replace(/\/$/, "");
  const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
  if (!API) chk(false, "GT_API_ORIGIN names the account service");
  else if (!existsSync(WRANGLER)) { console.error("workers/api/node_modules is missing. Run: npm --prefix workers/api ci"); process.exit(1); }
  else {
    const s = await server();
    const dir = mkdtempSync(join(tmpdir(), "gt-api-"));
    const env = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, cwd = join(ROOT, "workers", "api");
    const mig = spawnSync(process.execPath, [WRANGLER, "d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", dir], { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env });
    if (mig.status !== 0) { console.error("Could not apply the local D1 migrations:\n" + mig.stdout + mig.stderr); process.exit(1); }
    const at = new URL(API);
    let apiLog = "";
    const api = spawn(process.execPath, [WRANGLER, "dev", "--port", at.port || "80", "--persist-to", dir, "--local-upstream", at.host, "--upstream-protocol", "http",
      "--var", `APP_ORIGIN:${s.at}`, "--var", "STATE_SECRET:local-gate-state-secret-0123456789", "--var", "DEV_LINKS:1", "--show-interactive-dev-session=false"], { cwd, env });
    for (const o of [api.stdout, api.stderr]) o.on("data", (d) => { apiLog += d; });
    const stop = () => { try { api.kill("SIGTERM"); } catch {} try { rmSync(dir, { recursive: true, force: true }); } catch {} };
    process.on("exit", stop);
    let up = false;
    for (let i = 0; i < 120 && !up; i++) { try { const r = await fetch(`${API}/health`); up = r.ok; await r.text(); } catch {} if (!up) await sleep(500); }
    if (!up) { stop(); console.error(`The local Worker did not come up on ${API}.\n${apiLog.slice(-1500)}`); process.exit(1); }

    /* Two browsers on one account. The first then changes its settings and
       sends them; the second, as it is kept here, still has the old. */
    const email = `gate-switch-${Date.now()}@example.com`;
    const synced = (p) => p.waitForFunction(() => { const b = document.getElementById("sync-now"), t = document.getElementById("sync-status"); return b && !b.disabled && /Synced at|up to date/.test(t.textContent) && !localStorage.getItem("tt:sync-dirty"); }, null, { timeout: 25000 });
    const signIn = async () => {
      const o = await open(s, { from: null });
      await o.p.addInitScript(() => { try { localStorage.setItem("tt:age13", "yes"); } catch {} });
      await o.p.goto(s.at + "/you/account/", { waitUntil: "load" });
      const body = await o.p.evaluate(async ([x, e]) => (await fetch(x + "/auth/email", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, redirect: "/you/account/" }) })).json(), [API, email]);
      await o.p.goto(body.devLink, { waitUntil: "load" });
      await Promise.all([o.p.waitForURL((u) => u.origin === s.at, { timeout: 20000 }), o.p.click("button[type=submit]")]);
      await synced(o.p);
      return o;
    };
    const change = (p, set) => p.evaluate(async (x) => { (await import("/assets/js/profiles.js")).updateActive((q) => { q.settings = { ...(q.settings || {}), ...x }; return q; }); }, set);
    const one = await signIn();
    await change(one.p, { caret: "underline" });
    await one.p.reload({ waitUntil: "load" });
    await synced(one.p);
    const two = await signIn();
    const signed = await two.ctx.storageState();
    await two.ctx.close();
    await sleep(50);
    await change(one.p, { punctuation: true, numbers: true, caret: "block" });
    await one.p.reload({ waitUntil: "load" });
    await synced(one.p);
    await one.ctx.close();

    /* Four browsers at once, on the one address the service answers. A
       context that routes answers the third-party hosts for itself. */
    s.late = lateWords;
    const asked = [];
    const run = (name, { first, ...opts }) => once(name, { at: s.at }, { storageState: signed, from: null, keys: 40, wait: 1500, ...opts, before: async (p, o) => {
      await o.ctx.route((u) => THIRD_PARTY_HOSTS.has(u.hostname), (r) => r.fulfill({ status: 204, body: "" }));
      await o.ctx.route((u) => u.origin === API, async (r) => { asked.push(r.request().url()); await sleep(700); r.continue().catch(() => {}); });
      /* On a test, and into the switch before the service has answered. */
      if (first) { await p.goto(s.at + TIME, { waitUntil: "load" }); await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }); }
    } });
    await Promise.all([
      run("signed in, the first page", { go: (p) => p.goto(s.at + TIME, { waitUntil: "commit" }), pages: 1, mode: "time" }),
      run("signed in, a choice in the bar", { first: true, go: bar("words"), mode: "words" }),
      run("signed in, a link", { first: true, go: link("/practice/?mode=words&words=50"), mode: "words" }),
      run("signed in, a choice on a phone", { first: true, device: PHONE, go: sheet("quote"), mode: "quote" }),
    ]);
    s.late = () => 0;
    chk(asked.length > 0, "the account service was asked while they typed", asked.length);
    /* And no setting is lost: the account's are here for the next page. */
    const n = await open(s, { storageState: signed });
    const kept = () => n.p.evaluate(() => { const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null"), p = JSON.parse(localStorage.getItem("tt:profiles") || "[]").find((x) => x.id === id); return p ? [p.settings.punctuation, p.settings.numbers, p.settings.caret].join() : ""; });
    await n.p.waitForFunction(() => /"caret":"block"/.test(localStorage.getItem("tt:profiles") || ""), null, { timeout: 15000 }).catch(() => {});
    await ready(n.p, s, TIME);
    const got = await kept(), was = JSON.stringify(signed).includes('underline');
    chk(was && got === "true,true,block", "the settings changed elsewhere are here for the next page", JSON.stringify({ was, got }));
    await n.ctx.close();
    stop();
    s.close();
  }
}

await browser.close();
await keeping.close();
console.log(`\nmode-switch: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
