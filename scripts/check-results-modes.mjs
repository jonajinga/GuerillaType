#!/usr/bin/env node
/* Every mode's results card names itself and leads on (the owner, December
   22, 2026):

     A. The line over the speed names the thing: who wrote the quote, the
        book and the place in it, the lesson, what the sums were. The name
        of a text of your own is on your card and in nothing it shares.
     B. Mental math shows one typing speed. A lesson not passed is tried
        again. A quote typed with no mistake can be kept, on the first
        screen. The endless runs and the quizzes can be shared.
     C. Two quiet lines at most stand under the figures, the most important
        first, and the others are in Details, under This run.
     D. On a phone the unit stands on the number's line.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-modes */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 400) : ""}`);
};
const { quietLines } = await import("../src/assets/js/util/quiet-lines.js");
if (quietLines) {
  const q = quietLines([[1, ""], [5, "a"], [2, "b"], [4, ""], [3, "c"]], 2);
  chk(q.shown === "bc" && q.rest === "a", "C. the two most important show, in the order they stand in, and the rest are kept", JSON.stringify(q));
} else chk(false, "C. the quiet lines are chosen");
if (!B) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const open = async (init) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  if (init) await p.addInitScript(init);
  return p;
};
const type = async (p, { delay = 60, wrongEvery = 0, most = 400 } = {}) => {
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  const t = (await p.evaluate(() => window.__tt.targetArr.join(""))).slice(0, most);
  let k = 0;
  for (const c of t) {
    if (wrongEvery && ++k % wrongEvery === 0) { await p.keyboard.type(c === "x" ? "q" : "x", { delay }); continue; }
    if (c === "\n") await p.keyboard.press("Enter"); else await p.keyboard.type(c, { delay });
  }
  if (await p.evaluate(() => !window.__tt.finished)) await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  await p.waitForTimeout(300);
};
const card = (p) => p.evaluate(() => {
  const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : ""), q = (s) => document.querySelector(s), r = (e) => e.getBoundingClientRect();
  const num = q("#tt-results .results__title-num"), unit = q("#tt-results .results__title-unit");
  const first = [...document.querySelectorAll("#tt-results > .results__note")].filter((e) => e.checkVisibility());
  return {
    line: t(q("#tt-setup-line")), buttons: [...document.querySelectorAll("#tt-results .results__actions .results__btn-label")].map(t),
    speeds: [...document.querySelectorAll("#tt-results .results__head *")].filter((e) => !e.children.length && /wpm/.test(e.textContent)).length,
    quiet: first.map((e) => e.id), notes: [...document.querySelectorAll("#results-notes-row .results__note")].map((e) => e.id),
    inline: num && unit ? r(unit).top < r(num).bottom - 4 && r(unit).left >= r(num).right - 1 : null, num: t(num), inside: unit ? r(unit).right <= r(q("#tt-results")).right : null,
  };
});
const parts = [
  async () => {
    const p = await open();
    await p.goto(B + "/practice/?mode=quote&quote=short");
    await type(p);
    const c = await card(p);
    const by = await p.evaluate(async () => { const s = (await import("/assets/js/profiles.js")).getActive().sessions[0]; return s && s.mode; });
    chk(by === "quote" && /^Short quote · \S.+/.test(c.line), "A. a quote's card names who wrote it", c.line);
    chk(c.buttons.includes("Add to favorites") && !c.buttons.includes("Practice slow words"), "B. a quote typed with no mistake can be kept from the first screen", c.buttons.join());
    await p.click("#tt-card-favorite");
    const kept = await p.evaluate(() => ({ now: document.querySelector("#tt-card-favorite").textContent.trim(), on: document.querySelector("#tt-card-favorite").getAttribute("aria-pressed"), same: document.querySelector("#tt-quote-marks [data-quote-fav]").getAttribute("aria-pressed") }));
    chk(kept.now === "Favorite" && kept.on === "true" && kept.same === "true", "B. and it is the same favorite as in This quote", JSON.stringify(kept));
    chk(p.errs.length === 0, "a quote: no page errors", p.errs.join("; "));
    await p.goto(B + "/practice/?book=the-prince&chapter=0&page=0");
    await type(p, { most: 160 });
    chk((await card(p)).line === "The Prince · chapter 1, page 1", "A. a book's card names the book and the place in it", (await card(p)).line);
    await p.context().close();
  },
  async () => {
    const p = await open();
    await p.goto(B + "/practice/?lesson=1");
    await type(p, { wrongEvery: 4 });
    const c = await card(p);
    chk(/^Lesson \d+ · \S.+/.test(c.line), "A. a lesson's card names the lesson", c.line);
    chk(c.buttons[0] === "Try again", "B. a lesson not passed is tried again", c.buttons.join());
    await p.goto(B + "/practice/?mode=math&ops=add&size=1&len=n10");
    await type(p, { delay: 200 });
    const m = await card(p);
    chk(m.line === "Mental math · addition, one digit · 10 problems", "A. mental math's card says what the sums were", m.line);
    chk(m.speeds === 1, "B. and gives one typing speed", String(m.speeds));
    chk(p.errs.length === 0, "a lesson and math: no page errors", p.errs.join("; "));
    await p.goto(B + "/practice/?mode=pi");
    await p.waitForSelector("#tt-endless-lines .tt-endless__line", { timeout: 15000 });
    await p.waitForTimeout(400);
    await p.keyboard.type("1415926535", { delay: 60 });
    await p.keyboard.press("End");
    await p.waitForSelector("#tt-seq-card", { timeout: 8000 });
    await p.waitForTimeout(700);
    const pi = await card(p);
    chk(pi.buttons.join() === "Try again,Share this test", "B. pi, whose digits are the same each time, says Try again, and can be shared", pi.buttons.join());
    await p.evaluate(() => { window.ttOpenShareSheet = (o) => { window.__shared = o; }; });
    await p.evaluate(() => { const b = document.getElementById("tt-seq-share"); if (b) b.click(); });
    await p.waitForTimeout(200);
    const sent = await p.evaluate(() => window.__shared && { url: window.__shared.fullUrl, text: window.__shared.text });
    chk(!!sent && /\/practice\/\?mode=pi/.test(sent.url) && /A typing test to try: Pi/.test(sent.text), "B. and what is shared is the test", JSON.stringify(sent));
    await p.context().close();
  },
  async () => {
    /* A goal that is met, a break that is due, and a repeat with its reason. */
    const p = await open();
    await p.goto(B + "/practice/?mode=words&words=25");
    await p.waitForFunction(() => window.__tt);
    await p.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((x) => { x.preferences = { ...(x.preferences || {}), dailyGoal: "runs", dailyGoalRuns: 1 }; return x; }); });
    await type(p, { delay: 75 });
    const one = await card(p);
    chk([...one.quiet, ...one.notes].includes("tt-goal-note"), "C. a goal that is met is said", JSON.stringify([one.quiet, one.notes]));
    chk(one.quiet.length <= 2, "C. two quiet lines at most on the first screen", JSON.stringify([one.quiet, one.notes]));
    chk(one.inline && one.inside, "D. the unit stands on the number's line, inside the card", JSON.stringify(one));
    await p.evaluate(() => window.ttRepeat());
    await type(p, { delay: 75 });
    const again = await card(p);
    chk(again.quiet.length <= 1 && !!(await p.$("#tt-no-best")), "C. the line that says why there is no best is one of the two", JSON.stringify([again.quiet, again.notes]));
    chk(p.errs.length === 0, "quiet lines: no page errors", p.errs.join("; "));
    await p.context().close();
  },
];
await Promise.all(parts.map((f) => f()));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
