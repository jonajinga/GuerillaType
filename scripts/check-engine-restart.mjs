#!/usr/bin/env node
/* One typing engine at a time on the practice page.

   Found by the layouts review (2026-10-08), but older than M7b: the
   practice page builds a fresh TypingEngine for every run -- Tab then
   Enter, the Restart button, a new word list from the toolbar picker,
   auto-advance -- on the same #tt-input and the same stage, and
   engine/input-capture.js never removed a listener. Every replaced
   engine went on hearing every keystroke. It started running against
   its OWN old text on the first key of the new run, and when that text
   or its clock ran out it called onFinish, which saved a second session
   beside the real one (the review measured 145 wpm at 4% accuracy).
   With layout emulation on, each stale engine also kept its own pending
   dead key.

   The fix is TypingEngine.destroy() (detach the capture, stop the
   clock, release the renderer), called by practice-boot.js before it
   builds the next engine. This gate drives the three ways in and
   checks the two things a person would notice:

     A. Tab then Enter on a fresh surface, then type the whole new run:
        exactly one session is saved, and it is the good one.
     B. A timed run after Tab then Enter: the clock ends it once, so
        one session, not two.
     C. A new list from the toolbar picker, then a few keys: only the
        current engine receives them.

   Every section also counts which engine instances received a
   character, by wrapping onChar on the prototype of the page's own
   engine (window.__tt), so every engine the page has built, old or new,
   reports in. One instance, and it must be the live one.

   Usage:
     OG_SKIP=1 npm run build
     BASE_URL=http://localhost:8765 node scripts/check-engine-restart.mjs
     (serve _site at BASE_URL first) */
import { chromium } from "./lib/gate-browser.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { openOptions } from "./lib/test-bar.mjs";

const BASE = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e.message || e)));

const surfaceText = () => page.$$eval(".tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
const sessions = () => page.evaluate(async () => {
  const m = await import("/assets/js/profiles.js");
  const p = m.getActive();
  return (p && p.sessions ? p.sessions : []).map((s) => ({ wpm: Math.round(s.wpm || 0), acc: Math.round(s.accuracy ?? s.acc ?? 0) }));
});
/* Open a run on a clean profile, wait for its text, and wrap onChar so
   the page reports which engines receive characters from here on. */
const openRun = async (query) => {
  await page.goto(`${BASE}/practice/?${query}`);
  await page.evaluate(() => { try { localStorage.clear(); } catch {} });
  await page.goto(`${BASE}/practice/?${query}`);
  await page.waitForFunction(() => document.querySelectorAll(".tt-char").length > 10 && window.__tt, null, { timeout: 15000 });
  /* The prototype of the page's own engine, not an import of the
     module: the build versions every import (?v=...), so a bare import
     here would be a second copy of the class that no engine uses. */
  await page.evaluate(() => {
    const proto = Object.getPrototypeOf(window.__tt);
    window.__receivers = new Set();
    if (!proto.__wrapped) {
      const orig = proto.onChar;
      proto.onChar = function (...a) { window.__receivers && window.__receivers.add(this); return orig.apply(this, a); };
      proto.__wrapped = true;
    }
  });
  await page.click("#tt-stage");
};
const receivers = () => page.evaluate(() => ({ n: window.__receivers.size, live: window.__receivers.has(window.__tt) }));
const restartChord = async () => {
  const before = await page.evaluate(() => { window.__ttBefore = window.__tt; return window.__tt; });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  /* The new engine, not the old one still "ready" on its untouched
     text: on a busy machine the new run is built a moment later, and
     keys typed before it went to the engine about to be replaced. */
  await page.waitForFunction(() => window.__tt && window.__tt !== window.__ttBefore && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 });
  await page.waitForFunction(() => document.querySelectorAll(".tt-char").length > 10, null, { timeout: 15000 });
  return before;
};
const done = () => page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "done", null, { timeout: 30000 }).then(() => true, () => false);

try {
  console.log("## A. Tab then Enter, then the whole new run");
  await openRun("mode=words&words=10&lang=en-1k");
  const first = await surfaceText();
  await restartChord();
  const replaced = await page.evaluate(() => window.__tt);
  const text = await surfaceText();
  chk(!!replaced && text.length > 10, "the chord built a new run", `${JSON.stringify(first.slice(0, 20))} -> ${JSON.stringify(text.slice(0, 20))}`);
  await page.waitForTimeout(150);
  await page.keyboard.type(text, { delay: 15 });
  chk(await done(), "the new run completes");
  await page.waitForTimeout(600);
  const a = await sessions();
  chk(a.length === 1, "exactly one session is saved", JSON.stringify(a));
  chk(a.length >= 1 && a.every((s) => s.acc >= 90), "and it is the clean run, not a stale engine's", JSON.stringify(a));
  const ra = await receivers();
  chk(ra.n === 1 && ra.live, "only the live engine received the keystrokes", JSON.stringify(ra));

  console.log("\n## B. A timed run after Tab then Enter ends once");
  await openRun("mode=time&duration=15&lang=en-1k");
  await restartChord();
  const tText = await surfaceText();
  await page.waitForTimeout(150);
  await page.keyboard.type(tText.slice(0, 30), { delay: 20 });
  chk(await done(), "the 15-second run ends on its clock");
  await page.waitForTimeout(2500);
  const b = await sessions();
  chk(b.length === 1, "one session, not one per engine", JSON.stringify(b));
  const rb = await receivers();
  chk(rb.n === 1 && rb.live, "only the live engine received the keystrokes", JSON.stringify(rb));

  console.log("\n## C. A new word list from the toolbar picker");
  await openRun("mode=words&words=25&lang=en-1k");
  await openOptions(page);
  await page.selectOption("#tt-wordlist", "en-5k");
  await page.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && document.getElementById("tt-wordlist").value === "en-5k", null, { timeout: 15000 });
  await page.waitForTimeout(300);
  await page.click("#tt-stage");
  const cText = await surfaceText();
  await page.keyboard.type(cText.slice(0, 5), { delay: 20 });
  const rc = await receivers();
  const running = await page.evaluate(() => window.__tt.totalKeystrokes);
  chk(rc.n === 1 && rc.live && running === 5, "five keys reach the new engine and no other", JSON.stringify({ ...rc, keys: running }));

  chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 2).join(" | "));
} catch (e) {
  chk(false, "the gate ran to the end", String(e && e.message || e).split("\n")[0]);
} finally {
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
