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
async function finishRun(p) {
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(text, { delay: 25 });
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
    /* More, which holds Share, Details and Edit this card, is one of
       the actions (plans/quiet.md, S8), so it is dimmed with them. */
    moreOpacity: r && r.querySelector("#tt-card-more") ? Number(getComputedStyle(r.querySelector("#tt-card-more").closest(".results__actions")).opacity) : null,
    menuOpen: !!r && !!r.querySelector("#tt-card-menu") && !r.querySelector("#tt-card-menu").hidden,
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

console.log("\nD2. a deliberate press after a pause works at once, not only after 2.5 s");
{
  const { ctx, p } = await openTest();
  await finishRun(p);
  await p.waitForTimeout(1150);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const s = await cardState(p);
  chk(!s.shown && s.state !== "done", "D2. Enter 1.15 s after the last key starts what comes next", JSON.stringify(s));
  await finishRun(p);
  await p.waitForTimeout(1150);
  const box = await p.evaluate(() => {
    const b = document.querySelector("#tt-results .results__actions .btn--primary");
    const r = b && b.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  });
  if (box) await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(300);
  const s2 = await cardState(p);
  chk(!!box && !s2.shown, "D2. and so does a click 1.15 s after the last key", JSON.stringify(s2));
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
  chk(s0.guard && s0.moreOpacity !== null && s0.moreOpacity < 0.9, "F. More, which holds Edit this card, is dimmed while the card is guarded", String(s0.moreOpacity));
  const box = await p.evaluate(() => { const r = document.getElementById("tt-card-more").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(300);
  const s1 = await cardState(p);
  const open = await p.evaluate(() => !!document.querySelector(".gt-panel[open]"));
  chk(s1.shown && !open && !s1.menuOpen, "F. a click on More in that moment does nothing", JSON.stringify({ ...s1, open }));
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

await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
