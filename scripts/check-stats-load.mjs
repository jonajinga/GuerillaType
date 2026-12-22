#!/usr/bin/env node
/* Stats always shows (the owner's report of 8 November 2026: "Sometimes
   stats doesn't load at all and I have to refresh").

   What was wrong: Stats was one module with some forty imports. A
   browser that fails to fetch a module keeps the failure for the life
   of the page, so one file that did not arrive left the Stats dialog
   saying it could not be loaded on every open, and /stats/ itself an
   empty page, until a reload. Now the dialog and the page ask twice,
   under a new address the second time; each chart and report is its own
   part, so a part that fails says so in its own place, with Try again,
   while the rest is drawn; and the service worker gives a failed module
   a second try before the page hears of it (src/sw.njk).

   With a profile of 2,000 runs, put in through the real recorder:
     A. Every way in shows Stats, whole (the report shown at once, the
        others while the browser is idle, release 395): the header's You menu, the
        phone's menu, /stats/ itself, Back and Forward, after a run,
        and open, close and open again; with the processor slowed six
        times and the network slowed.
     B. One file that fails once: Stats itself, a chart, the history
        table, D3. Stats shows, whole, without a reload.
     C. A part that never arrives, or that throws: the rest of Stats
        shows; that part says it could not be drawn, with Try again, and
        Try again draws it once it can.
     D. /stats/ as a page whose module fails twice: a line that says so,
        and a button that loads it again.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run stats-load */
import { chromium, showInPanel } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
if (!B) {
  console.log("check-stats-load: BASE_URL is not set, so there is nothing to check here (it needs a built site served).");
  process.exit(0);
}
const RUNS = 2000;

const b = await chromium.launch();
const errors = [];
async function context(opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...opts });
  return ctx;
}
async function page(ctx) {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  return p;
}

/* A profile of RUNS runs, through the real recorder, as a person who
   typed every day for months would have. */
async function seed(p) {
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(500);
  await p.evaluate(async (RUNS) => {
    const rec = await import("/assets/js/engine/session-recorder.js");
    /* The same copy of the module the recorder reads (its address has
       the build's ?v=), or the references would load into another. */
    const ref = await import("/assets/js/engine/skill-ref.js" + (window.__cssVersion ? "?v=" + window.__cssVersion : ""));
    await Promise.all(["en", "es"].map((l) => ref.loadReference(l)));
    const json = await (await fetch("/data/words/en-1k.json")).json();
    const W = Array.isArray(json) ? json : json.words;
    let seed = 11;
    const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    const RealDate = Date;
    const start = RealDate.now() - RUNS * 3 * 3600e3;
    for (let i = 0; i < RUNS; i++) {
      const at = start + i * 3 * 3600e3;
      globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(at); } static now() { return at; } };
      const text = [];
      for (let w = 0; w < 45; w++) text.push(W[Math.floor(Math.pow(rnd(), 3) * W.length)]);
      const target = text.join(" ");
      const presses = [];
      let prev = null;
      for (const ch of target) { presses.push({ prev, ch, ok: rnd() > 0.03, ms: 110 + rnd() * 150 }); prev = ch; }
      const ms = presses.reduce((a, k) => a + k.ms, 0);
      const wpm = (target.length / 5) / (ms / 60000);
      const lang = ["en-1k", "en-5k", "code-js", "es-1k"][i % 4];
      try {
        rec.recordSession({ mode: i % 7 === 0 ? "words" : "time", duration: 60, wpm, raw: wpm + 3, accuracy: 96, consistency: 70, chars: target.length, correctChars: target.length - 5, errors: 5, lang, skillList: lang, layout: i % 11 === 0 ? "dvorak" : "qwerty", ms, target, erroredCursors: [3, 40, 90], skillPresses: presses, touch: i % 13 === 0, rule: "standard", charStats: { correct: target.length - 5, incorrect: 5, extra: 0, missed: 0 } }, null, { mode: "time", language: lang, layout: "qwerty", duration: 60 });
      } finally { globalThis.Date = RealDate; }
    }
  }, RUNS);
}

/* What the Stats on screen shows, in the dialog when it is open. */
const look = (p) => p.evaluate(() => {
  const d = document.getElementById("gt-panel");
  const inDialog = !!(d && d.open);
  const root = inDialog ? d : document;
  const q = (s) => root.querySelector(s);
  return {
    inDialog, ready: d ? d.dataset.ready || "" : "",
    status: (q(".gt-panel__status") || {}).textContent || "",
    runs: (q('[data-tile="sessions"]') || {}).textContent || "",
    level: (q('#level [data-xp="level"]') || {}).textContent || "",
    levelState: q("#level") ? q("#level").dataset.state || "" : "",
    history: (q("#history-root [data-history-count]") || {}).textContent || "",
    ach: q("#achievements-grid") ? q("#achievements-grid").childElementCount : 0,
    keys: q("#kb-svg") ? q("#kb-svg").childElementCount : 0,
    games: (q("#game-stats-root") || {}).textContent || "",
    parts: [...root.querySelectorAll("[data-part-error]")].map((e) => e.closest("section") ? e.closest("section").id : "?"),
  };
});
const whole = (v, runs) => v.runs === String(runs) && /^\d+$/.test(v.level.replace(/,/g, "")) && v.levelState === "ready" && /runs/.test(v.history) && v.ach > 10 && v.keys > 0 && v.games === "" && !v.parts.length && !v.status;
/* Stats draws the report shown first and the others while the browser
   is idle (release 395), so whole is waited for, up to 30 seconds. */
const waitWhole = (p, runs, t = 30000) => p.waitForFunction((runs) => {
  const d = document.getElementById("gt-panel");
  const root = d && d.open ? d : document;
  const q = (s) => root.querySelector(s);
  return /runs/.test((q("#history-root [data-history-count]") || {}).textContent || "") && (q("#achievements-grid") ? q("#achievements-grid").childElementCount : 0) > 10 && (q("#kb-svg") ? q("#kb-svg").childElementCount : 0) > 0;
}, runs, { timeout: t }).catch(() => {});
const waitDialog = (p, t = 60000) => p.waitForFunction(() => { const d = document.getElementById("gt-panel"); return d && d.open && (d.dataset.ready === "true" || d.dataset.failed === "true"); }, null, { timeout: t }).catch(() => {});
const waitLevel = (p, t = 60000) => p.waitForFunction(() => { const d = document.getElementById("gt-panel"); const root = d && d.open ? d : document; const s = root.querySelector("#level"); return s && s.dataset.state && s.dataset.state !== "loading"; }, null, { timeout: t }).catch(() => {});
/* Your picture's menu (release 200), opened again if a slowed page had
   not wired it yet. */
async function openFromMenu(p) {
  const link = '#picture-menu a.pm-row[href="/stats/"]';
  for (let k = 0; k < 4; k++) {
    if (!(await p.evaluate(() => document.getElementById("picture-menu").open))) await p.click("#section-button-you");
    if (await p.waitForSelector(link, { state: "visible", timeout: 6000 }).then(() => true, () => false)) break;
  }
  await p.click(link);
  await waitDialog(p);
  await waitLevel(p);
  await waitWhole(p);
}

/* ------------------------------------------------------------------ */
console.log("\nA. every way in shows Stats, whole");
const ctx = await context();
const p = await page(ctx);
await seed(p);
const runs = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().lifetime.sessions);
chk(runs === RUNS, `a profile of ${RUNS.toLocaleString("en-US")} runs, through the real recorder`, runs);
const cdp = await ctx.newCDPSession(p);
for (const [label, cpu, net] of [["at full speed", 1, false], ["with the processor six times slower", 6, false], ["with the processor four times slower and a slow network", 4, true]]) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  if (net) { await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 300, downloadThroughput: 150000, uploadThroughput: 50000 }); }
  await p.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(300);
  await openFromMenu(p);
  let v = await look(p);
  chk(v.inDialog && whole(v, runs), `${label}: the You menu's Stats, over the practice page`, JSON.stringify(v));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await openFromMenu(p);
  v = await look(p);
  chk(v.inDialog && whole(v, runs), `${label}: closed and opened again at once`, JSON.stringify(v));
  await p.goBack();
  await p.waitForTimeout(400);
  await p.goForward();
  await waitDialog(p);
  await waitLevel(p);
  await waitWhole(p);
  v = await look(p);
  chk(v.inDialog && whole(v, runs), `${label}: Back, then Forward`, JSON.stringify(v));
  await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
  await waitLevel(p);
  await p.waitForFunction(() => document.querySelector("#history-root [data-history-count]"), null, { timeout: 60000 }).catch(() => {});
  v = await look(p);
  chk(!v.inDialog && whole(v, runs), `${label}: /stats/ as a page`, JSON.stringify(v));
  if (net) { await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); }
}
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
{
  /* After a run: the recorder writes, then Stats opens over the page. */
  await p.goto(B + "/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(300);
  await p.evaluate(async () => {
    const rec = await import("/assets/js/engine/session-recorder.js");
    const presses = [...("the quick brown fox jumps over the lazy dog ".repeat(8))].map((ch, i, a) => ({ prev: i ? a[i - 1] : null, ch, ok: true, ms: 150 }));
    rec.recordSession({ mode: "time", duration: 60, wpm: 80, raw: 80, accuracy: 100, consistency: 80, chars: presses.length, correctChars: presses.length, errors: 0, lang: "en-1k", skillList: "en-1k", layout: "qwerty", ms: 54000, target: "the quick brown fox", skillPresses: presses, rule: "standard" }, null);
  });
  await openFromMenu(p);
  const v = await look(p);
  chk(v.inDialog && whole(v, runs + 1), "after a run, from the home page: the new run is counted", JSON.stringify(v));
  await p.keyboard.press("Escape");
}
{
  const phone = await context({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  const q = await page(phone);
  await q.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await q.waitForTimeout(400);
  /* Since release 200 You's links are in your picture's menu: your
     picture, then its Stats row, which opens Stats over the page. */
  await q.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
  /* On a phone in portrait the bar's You tab opens the menu (release 400); the header's picture is not shown there. */
  await q.click("#you-tab");
  await q.waitForSelector("#picture-menu[open]", { timeout: 8000 });
  await q.click('#picture-menu a.pm-row[href="/stats/"]');
  await waitDialog(q);
  await waitLevel(q);
  await waitWhole(q);
  const v = await look(q);
  chk(v.inDialog && whole(v, runs + 1), "on a phone, your picture, then its Stats row", JSON.stringify(v));
  await phone.close();
}

/* ------------------------------------------------------------------ */
console.log("\nB. one file that fails once");
const state = await ctx.storageState();
for (const [label, path] of [
  ["Stats' own module", "/assets/js/pages/stats-boot.js"],
  ["a chart's module", "/assets/js/stats/viz-trend-d3.js"],
  ["the history table's module", "/assets/js/stats/history.js"],
  ["the Level and measured speed part", "/assets/js/stats/skill-view.js"],
  ["D3", "/assets/vendor/d3-7.9.0/d3.js"],
]) {
  for (const how of ["dialog", "page"]) {
    const c = await context({ storageState: state });
    const q = await page(c);
    let failed = 0;
    await q.route("**/*", (route) => {
      const u = new URL(route.request().url());
      if (u.pathname === path && failed < 1) { failed++; return route.abort("connectionreset"); }
      return route.continue();
    });
    if (how === "dialog") {
      await q.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
      await q.waitForTimeout(400);
      await openFromMenu(q);
    } else {
      await q.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
      await waitLevel(q);
    }
    await q.waitForFunction(() => document.querySelector("#history-root [data-history-count]") && document.querySelector("#kb-svg") && document.querySelector("#kb-svg").childElementCount > 0, null, { timeout: 30000 }).catch(() => {});
    const v = await look(q);
    chk(failed === 1 && whole(v, runs + 1) && v.inDialog === (how === "dialog"), `${label} fails once: Stats ${how === "dialog" ? "over the page" : "as a page"} shows whole, with no reload`, JSON.stringify({ failed, ...v }));
    await c.close();
  }
}

/* ------------------------------------------------------------------ */
console.log("\nC. a part that never arrives, or throws");
{
  const c = await context({ storageState: state });
  const q = await page(c);
  let block = true;
  await q.route("**/assets/js/stats/viz-month.js*", (route) => (block ? route.abort("connectionreset") : route.continue()));
  /* Games (stats/games-view.js, since 8 November 2026) is a part too. */
  await q.route("**/assets/js/stats/games-view.js*", (route) => (block ? route.abort("connectionreset") : route.continue()));
  /* A part whose code arrives and throws: the lessons (Keys at a glance
     was this part until it became the keyboard's mastery, release 255). */
  await q.route("**/assets/js/stats/viz-lesson-trends.js*", (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: "export function renderLessonTrends() { throw new Error('a part that meets data it does not expect'); }" }));
  await q.goto(B + "/practice/", { waitUntil: "domcontentloaded" });
  await q.waitForTimeout(400);
  await openFromMenu(q);
  await q.waitForTimeout(800);
  const v = await look(q);
  const others = { ...v, parts: [], games: "" };
  chk(whole(others, runs + 1), "the rest of Stats shows", JSON.stringify(v));
  const notes = await q.evaluate(() => [...document.querySelectorAll("#gt-panel [data-part-error]")].map((e) => ({ text: e.textContent, section: (e.closest("section") || {}).id, button: !!e.querySelector("button") })));
  chk(notes.length === 3 && notes.every((n) => /^This part of Stats could not be drawn\. Try again$/.test(n.text) && n.button) && notes.some((n) => n.section === "game-stats"), "each part that failed says so in its own section, with Try again, Games among them", JSON.stringify(notes));
  const perkeyNote = await q.evaluate(() => { const svg = document.querySelector("#gt-panel #contrib-month"); const sec = svg && svg.closest(".stats-section, .stats-category"); return !!(sec && sec.querySelector("[data-part-error]")); });
  chk(perkeyNote, "the note is beside the chart that is missing");
  block = false;
  await q.evaluate(() => { const svg = document.querySelector("#gt-panel #contrib-month"); const sec = svg.closest(".stats-section, .stats-category"); sec.querySelector("[data-part-error] button").click(); });
  await q.waitForFunction(() => { const svg = document.querySelector("#gt-panel #contrib-month"); return svg && svg.childElementCount > 0; }, null, { timeout: 15000 }).catch(() => {});
  const after = await q.evaluate(() => { const svg = document.querySelector("#gt-panel #contrib-month"); const sec = svg.closest(".stats-section, .stats-category"); return { drawn: svg.childElementCount, note: !!sec.querySelector("[data-part-error]") }; });
  chk(after.drawn > 0 && !after.note, "Try again draws it once its code arrives, under a new address", JSON.stringify(after));
  await q.evaluate(() => document.querySelector("#gt-panel #game-stats [data-part-error] button").click());
  await q.waitForFunction(() => !document.querySelector("#gt-panel #game-stats [data-part-error]"), null, { timeout: 15000 }).catch(() => {});
  const games = await q.evaluate(() => ({ text: document.querySelector("#gt-panel #game-stats-root").textContent, note: !!document.querySelector("#gt-panel #game-stats [data-part-error]") }));
  chk(games.text === "" && !games.note, "and Games, too, once its code arrives, and with no game played it stays empty (the report's row is left out)", JSON.stringify(games));
  await c.close();
}

/* ------------------------------------------------------------------ */
console.log("\nD. /stats/ as a page whose module fails twice");
{
  const c = await context({ storageState: state });
  const q = await page(c);
  /* Every request for it fails until the line shows: the page's first
     try and its second, and the page's preload of it (release 395),
     which would otherwise take one of the failures. */
  let down = true;
  await q.route("**/assets/js/pages/stats-boot.js*", (route) => (down ? route.abort("connectionreset") : route.continue()));
  await q.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
  await q.waitForSelector("[data-stats-failed]", { timeout: 20000 }).catch(() => {});
  down = false;
  const v = await q.evaluate(() => { const e = document.querySelector("[data-stats-failed]"); return e ? { text: e.textContent, button: !!e.querySelector("button") } : null; });
  chk(!!v && /^Stats did not load, because part of it did not arrive\. Check your connection, then Try again$/.test(v.text) && v.button, "a line says so, with a button that loads it again", JSON.stringify(v));
  await Promise.all([q.waitForLoadState("domcontentloaded"), q.click("[data-stats-failed] button")]);
  await q.waitForFunction(() => document.getElementById("level") && document.getElementById("level").dataset.state === "ready", null, { timeout: 30000 }).catch(() => {});
  await waitWhole(q);
  const w = await look(q);
  chk(whole(w, runs + 1), "and the button brings Stats back", JSON.stringify(w));
  await c.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
