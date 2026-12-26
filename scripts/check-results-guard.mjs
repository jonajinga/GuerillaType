#!/usr/bin/env node
/* check-results-guard: the results card arrives gently and cannot be
   pressed by keys or taps that were meant for the text (the owner's
   request of 2 November 2026: the card "pops up fast and is jarring",
   and "sometimes I am typing still when it pops up and I accidentally
   push a button on the card").

   Needs a built site: BASE_URL=http://127.0.0.1:8765 node scripts/check-results-guard.mjs

   A. The card fades in and rises (results-arrive); with reduced motion
      it only fades (results-in).
   B. Right after a run ends, Enter, Space and a letter do nothing: the
      card stays, no new test starts. Its buttons are dimmed.
   C. A click on the card's first button in that moment does nothing.
   D. Once the guard ends the buttons wake, and Enter and a click work.
   E. Keys that keep arriving hold the guard, but never past 2.5 s.
   G. A typist who runs past the end by two or three keys, Enter and
      space among them, keeps the card. Enter pressed after a stop, but
      before the guard ends, acts when it ends.
   H. The card comes soon (plans/motion-2.md, M9): between the last key
      and the card the profiles are parsed at most 30 times, where it was 123;
      the replay store is open before the run ends; and the words' chart
      waits until its section is open.
   F. With any layout of the card (util/results-layout.js): its Edit is
      held and dimmed with the buttons, and with the actions hidden,
      Enter right after the run still does nothing. */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let passed = 0, failed = 0;
function chk(ok, label, detail = "") {
  if (ok) { passed++; console.log(`  PASS  ${label}${detail ? "  " + detail : ""}`); }
  else { failed++; console.log(`  FAIL  ${label}${detail ? "  " + detail : ""}`); }
}

const browser = await chromium.launch();

async function openTest(ctxOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...ctxOpts });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  await p.waitForTimeout(400);
  return { ctx, p };
}

/* Types the whole test fast enough to count and returns once the card
   is showing. */
async function finishRun(p, delay = 25) {
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(text, { delay });
  await p.waitForFunction(() => {
    const r = document.getElementById("tt-results");
    return r && !r.hidden && document.getElementById("tt-stage").dataset.state === "done";
  }, null, { timeout: 15000 });
}

const cardState = (p) => p.evaluate(() => {
  const r = document.getElementById("tt-results");
  const acts = r && r.querySelector(".results__actions");
  return {
    shown: !!r && !r.hidden,
    state: document.getElementById("tt-stage").dataset.state,
    guard: !!r && r.hasAttribute("data-guard"),
    actionsOpacity: acts ? Number(getComputedStyle(acts).opacity) : null,
    detailsOpen: !!r && !!r.querySelector("#tt-results-details") && r.querySelector("#tt-results-details").open,
    sheetOpen: !!document.querySelector("#share-sheet[open]"),
    anim: r ? getComputedStyle(r).animationName : "",
  };
});

console.log("\nA. the card arrives gently");
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  const s = await cardState(p);
  chk(s.anim === "results-arrive", "the card fades in and rises", s.anim);
  await ctx.close();
  const rm = await openTest({ reducedMotion: "reduce" });
  await finishRun(rm.p);
  const s2 = await cardState(rm.p);
  chk(s2.anim === "results-in", "with reduced motion it only fades", s2.anim);
  await rm.ctx.close();
}

console.log("\nB to D. keys and taps meant for the text do not press the card");
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  const s0 = await cardState(p);
  chk(s0.guard, "B. the card is guarded as it appears");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Space");
  await p.keyboard.press("a");
  await p.waitForTimeout(150);
  const s1 = await cardState(p);
  chk(s1.shown && s1.state === "done", "B. Enter, Space and a letter right after the run leave the card where it is", JSON.stringify(s1));
  chk(s1.actionsOpacity !== null && s1.actionsOpacity < 0.9, "B. its buttons are dimmed while it is guarded", String(s1.actionsOpacity));
  const box = await p.evaluate(() => {
    const b = document.querySelector("#tt-results .results__actions .btn--primary");
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  if (box) await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(150);
  const s2 = await cardState(p);
  chk(!!box && s2.shown && s2.state === "done", "C. a click on the first button in that moment does nothing", JSON.stringify(s2));
  await p.waitForTimeout(2600);
  const s3 = await cardState(p);
  chk(!s3.guard && s3.actionsOpacity === 1, "D. the guard ends and the buttons wake", JSON.stringify(s3));
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  const s4 = await cardState(p);
  chk(!s4.shown && s4.state !== "done", "D. then Enter starts what comes next", JSON.stringify(s4));
  await finishRun(p);
  await p.waitForTimeout(2600);
  const box2 = await p.evaluate(() => {
    const b = document.querySelector("#tt-results .results__actions .btn--primary");
    const r = b && b.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  });
  if (box2) await p.mouse.click(box2.x, box2.y);
  await p.waitForTimeout(400);
  const s5 = await cardState(p);
  chk(!!box2 && !s5.shown, "D. and a click on the first button works", JSON.stringify(s5));
  await ctx.close();
}

console.log("\nD2. a deliberate press after a pause works at once");
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  await p.waitForTimeout(650);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const s = await cardState(p);
  chk(!s.shown && s.state !== "done", "D2. Enter 0.65 s after the last key starts what comes next", JSON.stringify(s));
  await finishRun(p);
  await p.waitForTimeout(650);
  const box = await p.evaluate(() => {
    const b = document.querySelector("#tt-results .results__actions .btn--primary");
    const r = b && b.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  });
  if (box) await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(300);
  const s2 = await cardState(p);
  chk(!!box && !s2.shown, "D2. and so does a click 0.65 s after the last key", JSON.stringify(s2));
  await ctx.close();
}

console.log("\nE. keys that keep coming hold the guard, up to 2.5 s");
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  const t0 = Date.now();
  let at1500 = null;
  while (Date.now() - t0 < 2300) {
    await p.keyboard.press("x");
    await p.waitForTimeout(250);
    if (at1500 === null && Date.now() - t0 >= 1500) at1500 = await cardState(p);
  }
  chk(at1500 && at1500.guard && at1500.shown, "E. still guarded at 1.5 s while keys keep coming", JSON.stringify(at1500));
  await p.waitForTimeout(700);
  const after = await cardState(p);
  chk(!after.guard && after.shown, "E. and released by 2.5 s even so", JSON.stringify(after));
  await ctx.close();
}

console.log("\nF. any layout keeps the guard");
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  const s0 = await cardState(p);
  chk(s0.guard && s0.actionsOpacity !== null && s0.actionsOpacity < 0.9, "F. Share is dimmed with the other actions while the card is guarded", String(s0.actionsOpacity));
  const box = await p.evaluate(() => { const r = document.getElementById("tt-share").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(300);
  const s1 = await cardState(p);
  const open = await p.evaluate(() => !!document.querySelector(".gt-panel[open]"));
  chk(s1.shown && !open && !s1.sheetOpen && !s1.detailsOpen, "F. a click on Share in that moment does nothing", JSON.stringify({ ...s1, open }));
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences.resultsCard = "custom"; pr.preferences.cardParts = ["actions:off", "chart", "details"]; return pr; });
  });
  await p.waitForTimeout(2600);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  await finishRun(p);
  const s2 = await cardState(p);
  await p.keyboard.press("Enter");
  await p.keyboard.press("Space");
  await p.waitForTimeout(150);
  const s3 = await cardState(p);
  chk(s2.guard && s3.shown && s3.state === "done", "F. with the actions hidden, Enter right after the run leaves the card where it is", JSON.stringify(s3));
  await p.waitForTimeout(2600);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  const s4 = await cardState(p);
  chk(!s4.shown && s4.state !== "done", "F. and once it wakes, Enter starts what comes next", JSON.stringify(s4));
  await ctx.close();
}

/* A person who types past the end, at the pace of the text, and a person
   who has stopped and presses Enter (plans/motion-2.md, question 3). The
   keys are timed in the page, so a busy machine cannot stretch them. */
const keysAfter = (p, keys) => p.evaluate((keys) => new Promise((done) => {
  const t0 = performance.now(), shown = () => { const r = document.getElementById("tt-results"); return !r.hidden; };
  const out = { left: null };
  const watch = () => {
    const now = performance.now() - t0;
    if (out.left === null && !shown()) out.left = Math.round(now);
    if (now < 1600) requestAnimationFrame(watch); else done(out);
  };
  requestAnimationFrame(watch);
  for (const [key, at] of keys) setTimeout(() => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })), at);
}), keys);
console.log("\nG. a typist who overruns the text keeps the card; one who stops and presses Enter goes on");
await Promise.all([
  ["a letter, a space and Enter, 90 ms apart", [["t", 60], [" ", 150], ["Enter", 240]]],
  ["Enter and then a letter", [["Enter", 220], ["t", 330]]],
  ["a slower typist: a space, Enter and a letter, 230 ms apart", [[" ", 60], ["Enter", 290], ["h", 520]], 150],
].map(async ([what, keys, delay]) => {
  const { ctx, p } = await openTest();
  await finishRun(p, delay);
  const r = await keysAfter(p, keys);
  chk(r.left === null, `G. ${what}: the card stays`, JSON.stringify(r));
  await ctx.close();
}));
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  const r = await keysAfter(p, [["Enter", 260]]);
  chk(r.left !== null && r.left >= 260 && r.left < 900, "G. Enter 0.26 s after the card is kept, and acts when the wait ends", JSON.stringify(r));
  await ctx.close();
}

/* Past the guard's 2.5 s: a letter of a word is still no shortcut (P, R,
   A, / and ?), until a second has gone by with nothing typed. Timed in
   the page, for the same reason. */
for (const how of ["types on", "stops first"]) {
  const { ctx, p } = await openTest();
  await finishRun(p);
  const r = await p.evaluate((stops) => new Promise((done) => {
    const at = location.href, open = () => !!document.querySelector("dialog[open]");
    const press = (key) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    const word = "carpet repair "; let i = 0;
    const id = setInterval(() => {
      press(word[i++ % word.length]);
      if (i < 36) return;
      clearInterval(id);
      setTimeout(() => { press("?"); setTimeout(() => done({ stayed: location.href === at && !document.getElementById("tt-results").hidden, list: open() }), 300); }, stops ? 1300 : 100);
    }, 100);
  }), how === "stops first").catch((e) => ({ gone: String(e).slice(0, 80) }));
  chk(r.stayed && r.list === (how === "stops first"), `G. a person who ${how === "types on" ? "types on for 3.6 s keeps the card, and a ? in it opens no list" : "stops for a second has the shortcuts again"}`, JSON.stringify(r));
  await ctx.close();
}

console.log("\nH. what stands between the last key and the card");
{
  const { ctx, p } = await openTest();
  /* A run first, so that there are profiles to read. */
  await finishRun(p);
  await p.waitForTimeout(700);
  /* Long enough to have a chart, which a run under five seconds has not. */
  await p.goto(B + "/practice/?mode=words&words=25", { waitUntil: "load" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    const w = window.__end = { parses: 0, opens: 0, opensAtEnd: null, counting: false };
    const parse = JSON.parse, open = IDBFactory.prototype.open;
    JSON.parse = function (text, ...rest) {
      if (w.counting && typeof text === "string" && text.length > 1000 && text === localStorage.getItem("tt:profiles")) w.parses++;
      return parse.call(this, text, ...rest);
    };
    IDBFactory.prototype.open = function (...a) { w.opens++; return open.apply(this, a); };
    /* Every key begins the count again, so the last one stands. */
    window.addEventListener("keydown", () => { if (!document.getElementById("tt-results").hidden) return; w.counting = true; w.parses = 0; w.opensAtEnd = w.opens; }, true);
    new MutationObserver(() => { if (!document.getElementById("tt-results").hidden) w.counting = false; }).observe(document.getElementById("tt-results"), { attributes: true, attributeFilter: ["hidden"] });
  });
  await finishRun(p, 45);
  const end = await p.evaluate(() => window.__end);
  chk(end.parses > 0 && end.parses <= 30, "H. the profiles are parsed at most 30 times", JSON.stringify(end));
  chk(end.opensAtEnd > 0 && end.opens === end.opensAtEnd, "H. the replay store was opened during the run, not after it", JSON.stringify(end));
  await p.waitForTimeout(900);
  const chart = () => p.evaluate(() => document.querySelectorAll("#results-speed .run-detail__chart svg > *").length);
  const closed = await chart();
  await p.evaluate(() => { const d = document.getElementById("tt-results-details"); d.open = true; d.querySelector("#results-sec-chart").open = true; });
  await p.waitForSelector("#results-speed .run-detail__chart svg path", { state: "attached", timeout: 8000 }).catch(() => {});
  const opened = await chart();
  chk(closed === 0 && opened > 4, "H. the chart is drawn when its section opens", `${closed} parts, then ${opened}`);
  await ctx.close();
}

await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
