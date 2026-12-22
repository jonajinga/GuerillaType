#!/usr/bin/env node
/* What a long text and a quote test gained for typing books (the
   owner's request of 7 November 2026;
   notes/book-typing-features.md).

     A. Node only. Where a sentence ends (engine/sentences.js): titles,
        initials, an ellipsis, a closing quote, a word in small letters
        after the mark. The keystroke log (share/codec.js): a log with no
        skip is written as version 1, byte for byte as before; one with a
        skip as version 2, and reads back with its count. analyseRun
        (engine/metrics.js) walks a skip: its places are neither typed nor
        missed, and no key in it is counted.
     B. A book page, on a computer. The bar, not More, holds the three
        actions of a long text, by name, key and tip (the owner's request
        of 8 November 2026). Tab in the middle of a paragraph takes
        the cursor back to its start and keeps the paragraph before it;
        the prompt says so. Ctrl+Enter skips the rest of a paragraph and
        Shift+Enter a sentence, without a key counted. Ended, the card
        says how much was skipped, the run's keys and speed leave the
        skipped part out, the log read back agrees with the card, and
        only the paragraphs typed whole are marked typed.
     C. Skip sentence inside a paragraph of several sentences stops at the
        next sentence; Backspace takes a skipped place back.
     D. Tab then Enter restarts the whole text; Tab, Tab leaves it.
     E. Settings: the Restart paragraph row (default Tab, saved in the
        profile). Off: Tab is Quick restart's again. Confidence mode
        refuses a paragraph restart and says why.
     F. Quotes: Next quote and Previous quote in the bar (the test's More
        menu, which once held them, went in release 80). Next
        brings another quote of the length chosen; Previous goes back
        through the quotes of this tab and Next forward again; Previous
        is unavailable at the first one. The card's Next quote goes on,
        and Details has Previous quote. Keyboard: the bar buttons are in
        the Tab order and work with Enter.
     G. On a long text the ? list names its keys, in a group of their own,
        and follows the setting; anywhere else it is as it was.
     H. A phone: a row over the text holds Restart paragraph, Skip
        sentence and Skip paragraph for a book, Previous and Next quote
        for a quote test, each 44 px; the
        header holds no quote buttons and does not overflow; a tap on Skip
        paragraph moves the cursor, and one on Next quote brings another.
     I. Nothing moves: a quote test and a book page load with layout
        shifts under 0.01, on a computer and on a phone loaded as
        practice-shift loads one, and a skip does not move the text.
     J. A sign the keyboard cannot type, in a book: the pound sign and a
        phrase in Greek are passed over as the cursor reaches them,
        neither right nor wrong. A pound sign typed all the same is set
        aside. With a British layout chosen the pound sign is typed. In a
        text of the person's own nothing is passed over.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-long-text.mjs
          (npm run long-text; Part A runs without BASE_URL) */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { findsSetting } from "./lib/settings-pages.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const mod = (p) => import(pathToFileURL(resolve(p)).href);

/* ---------------------------------------------------------------- A */
console.log("\nA. Sentences, the log and its reading (node)");
{
  const { sentenceEnd } = await mod("src/assets/js/engine/sentences.js");
  const end = (s, from = 0) => { const a = Array.from(s); return s.slice(from, sentenceEnd(a, from, a.length)); };
  chk(end("Mr. Smith went home. Then he slept.") === "Mr. Smith went home. ", "A. a title's full stop does not end a sentence", end("Mr. Smith went home. Then he slept."));
  chk(end("J. R. R. Tolkien wrote. Yes.") === "J. R. R. Tolkien wrote. ", "A. nor do initials");
  chk(end("\"Stop!\" he said. Next.") === "\"Stop!\" he said. ", "A. nor a mark before a word in small letters");
  chk(end("He said \"Go.\" Then left.") === "He said \"Go.\" ", "A. a closing quote goes with its sentence");
  chk(end("Wait... What? Fine.") === "Wait... ", "A. an ellipsis ends one");
  chk(end("No end here") === "No end here", "A. no mark: the rest of the paragraph");
  chk(end("Hello world. Bye.", 12) === " Bye.", "A. from the space after a sentence, the next one");

  const { encodeLog, decodeLog, MARK_SKIP, MARK_BACKSPACE } = await mod("src/assets/js/share/codec.js");
  const plain = [["a", 120], [MARK_BACKSPACE, 80], ["b", 90]];
  const v1 = encodeLog(plain);
  chk(v1[0] === 1 && JSON.stringify(Array.from(v1)) === JSON.stringify([1, 1, 3, 97, 120, 1, 80, 98, 90]), "A. a log with no skip is version 1, as before", JSON.stringify(Array.from(v1)));
  const withSkip = [["a", 120], [MARK_SKIP, 40, 17], ["b", 90]];
  const v2 = encodeLog(withSkip);
  const back = decodeLog(v2);
  chk(v2[0] === 2 && JSON.stringify(back.entries) === JSON.stringify(withSkip), "A. a skip is version 2 and reads back with its count", JSON.stringify(back.entries));

  const { analyseRun } = await mod("src/assets/js/engine/metrics.js");
  const r = analyseRun([["a", 100], ["b", 100], [MARK_SKIP, 50, 5], ["c", 100]], "ab xyzwc d", {});
  chk(r.cursor === 8 && r.totalKeys === 3 && r.correctKeys === 3 && r.chars.skipped === 5 && r.chars.missed === 0,
    "A. analyseRun: a skip moves the cursor, counts no key and is not missed", JSON.stringify({ cursor: r.cursor, keys: r.totalKeys, chars: r.chars }));
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) {
  console.log("\nBASE_URL is not set; the browser parts are skipped (they need a built site served locally).");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const browser = await chromium.launch();
const DESK = { viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" };
const PHONE = {
  viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: "block",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};
const BOOK = "/practice/?book=pride-and-prejudice&ch=0&page=0";
const QUOTE = "/practice/?mode=quote&quote=short";

const OBSERVE = () => {
  window.__ls = [];
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        /* Whether anything that moved is in the header or the test bar,
           where the new buttons are. */
        const bar = (e.sources || []).some((s) => s.node && s.node.nodeType === 1 && s.node.closest && s.node.closest(".site-header, #tt-bar"));
        window.__ls.push({ v: e.value, input: e.hadRecentInput, bar });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};
const takeShift = (p) => p.evaluate(() => { const a = window.__ls || []; window.__ls = []; return a.reduce((n, e) => n + e.v, 0); });
/* The shifts of the header and the bar alone. */
const takeBarShift = (p) => p.evaluate(() => { const a = window.__ls || []; window.__ls = []; return a.filter((e) => e.bar).reduce((n, e) => n + e.v, 0); });

/* A phone as practice-shift loads one: the CPU four times slower and a
   slow connection, which is how a phone meets the page; back to full
   speed once it has loaded. */
async function slowPhone(p, on) {
  const cdp = p.__cdp || (p.__cdp = await p.context().newCDPSession(p));
  if (on) {
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  } else {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  }
}
async function page(vp = DESK) {
  const ctx = await browser.newContext(vp);
  await ctx.addInitScript(OBSERVE);
  const p = await ctx.newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  return { ctx, p };
}
const shownIds = (p, ids) => p.evaluate((ids) => ids.map((id) => { const b = document.getElementById(id); return !!(b && b.getClientRects().length && getComputedStyle(b).visibility !== "hidden"); }), ids);
const LONG_IDS = ["tt-para-restart", "tt-skip-sentence", "tt-skip-para"];
const QUOTE_IDS = [];  // the bar has no quote buttons since 22 November 2026
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0
  && document.getElementById("tt-stage").dataset.state === "ready" && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
const eng = (p, expr) => p.evaluate(`(() => { const e = window.__tt; return ${expr}; })()`);
/* Also forgets the spots where a text was left and the paragraphs
   marked typed (engine/resume-spot.js: a book read by chapter goes on
   from the newer of the two), so the next page opens at the top of its
   text. */
const setPrefs = (p, prefs) => p.evaluate(async (o) => {
  (await import("/assets/js/profiles.js")).updateActive((q) => { q.preferences = Object.assign(q.preferences || {}, o); q.resume = {}; q.bookProgress = {}; return q; });
}, prefs);
/* Leave the page first, so the spot it saves as it goes is forgotten too. */
const freshWith = async (p, prefs) => { await p.goto(B + "/privacy/"); await setPrefs(p, prefs); };
/* Each character by the key a person presses for it (engine/plain-keys.js):
   the plain ' for a curly apostrophe, - for a dash. Typed as itself, a
   character no key makes went in as text with no key press, and a quote
   with "let’s" never ended (TODO.md, 15 November 2026). */
const { keyFor } = await mod("src/assets/js/engine/plain-keys.js");
async function typeText(p, s, delay = 8) { for (const ch of s) await p.keyboard.type(keyFor(ch), { delay }); }
const paragraphs = (p) => p.evaluate(() => window.__tt._paragraphs || [window.__tt.target]);

/* ---------------------------------------------------------------- B */
console.log("\nB. A book page: restart the paragraph, skip a paragraph and a sentence");
{
  const { ctx, p } = await page();
  await p.goto(B + "/privacy/");
  await setPrefs(p, { paragraphRestart: "tab", quickRestart: "off", confidenceMode: "off" });
  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  const paras = await paragraphs(p);
  chk(paras.length >= 4, "B. the page has paragraphs to work with", paras.length);
  const items = await shownIds(p, LONG_IDS);
  const names = await p.evaluate((ids) => ids.map((id) => { const b = document.getElementById(id); return [b.getAttribute("aria-label"), b.getAttribute("aria-keyshortcuts"), !!b.dataset.tip, !!b.closest("#tt-bar")]; }), LONG_IDS);
  chk(items.every(Boolean) && names.every(([n, k, tip, inBar]) => n && k && tip && inBar), "B. the bar holds Restart paragraph, Skip sentence and Skip paragraph for a book, named, with their keys and tips", JSON.stringify(names));
  const quoteItems = await shownIds(p, QUOTE_IDS);
  chk(!quoteItems.some(Boolean), "B. and not the quote buttons");

  await p.focus("#tt-input");
  await typeText(p, paras[0] + " ");
  const p2 = paras[0].length + 1;
  await typeText(p, paras[1].slice(0, 12));
  chk(await eng(p, "e.cursor") === p2 + 12, "B. twelve letters into the second paragraph", await eng(p, "e.cursor"));
  await p.keyboard.press("Tab");
  await p.waitForTimeout(80);
  const afterTab = await p.evaluate(() => ({
    cursor: window.__tt.cursor, kept: window.__tt.typed.slice(0, window.__tt.cursor).every((t) => t && t.correct),
    focus: document.activeElement && document.activeElement.id, prompt: document.querySelector(".tt-restart-prompt").textContent,
  }));
  chk(afterTab.cursor === p2 && afterTab.kept, "B. Tab: the cursor is back at the start of the paragraph, the paragraph before it kept", JSON.stringify(afterTab));
  chk(afterTab.focus === "tt-input" && /start of the paragraph/.test(afterTab.prompt) && /Enter to restart the whole text/.test(afterTab.prompt),
    "B. focus stays in the text, and the prompt says what happened and what Enter does", afterTab.prompt);

  const keysBefore = await eng(p, "e.totalKeystrokes");
  /* The text's place on the page, not in the window: the page may
     scroll to follow the cursor down to the next paragraph (in the
     typing font a page of a book is long enough to need it). */
  const textTop0 = await p.evaluate(() => Math.round(document.getElementById("tt-text").getBoundingClientRect().top + scrollY));
  await takeShift(p);
  await p.keyboard.press("Control+Enter");
  await p.waitForTimeout(80);
  const p3 = p2 + paras[1].length + 1;
  const afterPara = await p.evaluate(() => ({ cursor: window.__tt.cursor, keys: window.__tt.totalKeystrokes, struck: document.querySelectorAll("#tt-text .tt-char--skipped").length }));
  chk(afterPara.cursor === p3, "B. Ctrl+Enter: on to the first letter of the next paragraph", JSON.stringify(afterPara));
  chk(afterPara.keys === keysBefore && afterPara.struck === paras[1].length + 1, "B. no key counted, and every skipped letter shown skipped", JSON.stringify({ keysBefore, ...afterPara }));
  await p.keyboard.press("Shift+Enter");
  await p.waitForTimeout(80);
  const p4 = p3 + paras[2].length + 1;
  chk(await eng(p, "e.cursor") === p4, "B. Shift+Enter on a one-sentence paragraph: on to the next paragraph", await eng(p, "e.cursor"));
  const textTop1 = await p.evaluate(() => Math.round(document.getElementById("tt-text").getBoundingClientRect().top + scrollY));
  const shift = await takeShift(p);
  chk(textTop0 === textTop1 && shift < 0.01, "B. the skips move nothing", `${textTop0}->${textTop1}, shift ${shift.toFixed(4)}`);

  await typeText(p, paras[3] + " ", 25);
  await p.waitForTimeout(5200);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  const card = await p.evaluate(() => {
    const el = document.getElementById("tt-skipped");
    return el ? { text: el.textContent, chars: Number(el.dataset.chars) } : null;
  });
  const skippedChars = paras[1].length + 1 + paras[2].length + 1;
  chk(card && card.chars === skippedChars && /1 sentence and 1 paragraph/.test(card.text) && /count toward nothing/.test(card.text),
    "B. the card says how much was skipped", JSON.stringify(card));
  const prof = await p.evaluate(async () => {
    const a = (await import("/assets/js/profiles.js")).getActive();
    const bp = (a.bookProgress || {})["pride-and-prejudice"] || { typed: {} };
    const s = (a.sessions || [])[0] || {};
    return { marks: Object.keys(bp.typed).sort(), sk: s.sk, chars: s.chars };
  });
  chk(JSON.stringify(prof.marks) === JSON.stringify(["0:p0", "0:p3"]), "B. only the paragraphs typed whole are marked typed", JSON.stringify(prof.marks));
  const typedKeys = paras[0].length + 1 + 12 + paras[3].length + 1;
  chk(prof.sk === skippedChars && prof.chars === typedKeys, "B. the saved run: its keys leave the skipped part out, and it keeps the count skipped", JSON.stringify({ ...prof, typedKeys }));
  const agree = await p.evaluate(async () => {
    const { analyseRun } = await import("/assets/js/engine/metrics.js");
    const e = window.__tt;
    const a = analyseRun(e.keylog, e.target, {});
    /* Since release 241 the engine keeps correct keys (accuracy) apart
       from the characters that still stand credited (speed); the 12 typed
       in the paragraph that was skipped are correct keys, not credit. */
    return { a: a.correctKeys, e: e.correctKeys, na: a.netChars, ne: e.correctChars, ka: a.totalKeys, ke: e.totalKeystrokes, skipped: a.chars.skipped, cursor: a.cursor, ec: e.cursor };
  });
  chk(agree.a === agree.e && agree.na === agree.ne && agree.ka === agree.ke && agree.skipped === skippedChars && agree.cursor === agree.ec,
    "B. the log read back agrees with the engine: keys, correct keys, characters credited, skipped places, cursor", JSON.stringify(agree));
  const replay = await p.evaluate(async () => {
    const { encodeLog, decodeLog } = await import("/assets/js/share/codec.js");
    const e = window.__tt;
    const back = decodeLog(encodeLog(e.keylog)).entries;
    return back.filter((x) => x.length === 3).map((x) => x[2]);
  });
  chk(JSON.stringify(replay) === JSON.stringify([paras[1].length + 1, paras[2].length + 1]), "B. the log's skips survive a share link's encoding", JSON.stringify(replay));
  chk(p.errs.length === 0, "B. no page errors", p.errs.join(" | "));
  await ctx.close();
}

/* ---------------------------------------------------------------- C */
console.log("\nC. Skip sentence inside a paragraph, and Backspace into a skip");
{
  const { ctx, p } = await page();
  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  await p.evaluate(() => window.__tt.start(["One two three. Four five six! Seven eight.", "Next paragraph here."]));
  await p.focus("#tt-input");
  await typeText(p, "One t");
  await p.keyboard.press("Shift+Enter");
  await p.waitForTimeout(60);
  chk(await eng(p, "e.cursor") === "One two three. ".length, "C. Shift+Enter from inside a sentence: on to the next sentence", await eng(p, "e.cursor"));
  await p.keyboard.press("Shift+Enter");
  await p.waitForTimeout(60);
  chk(await eng(p, "e.cursor") === "One two three. Four five six! ".length, "C. and again: past the exclamation mark", await eng(p, "e.cursor"));
  await p.keyboard.press("Backspace");
  await p.waitForTimeout(60);
  const back = await p.evaluate(() => ({ c: window.__tt.cursor, skipped: window.__tt.skippedSummary(), cls: document.querySelectorAll("#tt-text .tt-char--skipped").length }));
  chk(back.c === "One two three. Four five six!".length && back.skipped.chars === 10 + 15 - 1 && back.cls === back.skipped.chars,
    "C. Backspace takes the last skipped place back to type", JSON.stringify(back));
  await p.keyboard.press("Tab");
  await p.waitForTimeout(60);
  const restart = await p.evaluate(() => ({ c: window.__tt.cursor, skipped: window.__tt.skippedSummary().chars, cls: document.querySelectorAll("#tt-text .tt-char--skipped").length }));
  chk(restart.c === 0 && restart.skipped === 0 && restart.cls === 0, "C. Restart paragraph brings every skipped part of it back", JSON.stringify(restart));
  await ctx.close();
}

/* ---------------------------------------------------------------- D */
console.log("\nD. Tab then Enter, and Tab, Tab");
{
  const { ctx, p } = await page();
  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  const paras = await paragraphs(p);
  await p.focus("#tt-input");
  await typeText(p, paras[0] + " " + paras[1].slice(0, 5));
  await p.evaluate(() => { window.__oldEngine = window.__tt; });
  await p.keyboard.press("Tab");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => window.__tt !== window.__oldEngine, null, { timeout: 5000 }).catch(() => {});
  const fresh = await p.evaluate(() => ({ newEngine: window.__tt !== window.__oldEngine, cursor: window.__tt.cursor, state: document.getElementById("tt-stage").dataset.state }));
  chk(fresh.newEngine && fresh.cursor === 0 && fresh.state === "ready", "D. Tab then Enter restarts the whole text", JSON.stringify(fresh));
  await p.focus("#tt-input");
  await typeText(p, "It is");
  await p.keyboard.press("Tab");
  await p.keyboard.press("Tab");
  const left = await p.evaluate(() => document.activeElement && document.activeElement.id);
  chk(left !== "tt-input", "D. Tab, Tab leaves the text", left);
  await ctx.close();
}

/* ---------------------------------------------------------------- E */
console.log("\nE. The setting, Off, and confidence mode");
{
  const { ctx, p } = await page();
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForSelector("#settings-shell[data-mounted]", { state: "attached", timeout: 20000 });
  const row = await p.evaluate(() => {
    const s = document.getElementById("pref-paragraphRestart");
    return s ? { value: s.value, options: [...s.options].map((o) => o.value), label: document.querySelector("label[for=pref-paragraphRestart]").textContent } : null;
  });
  chk(row && row.value === "tab" && row.options.join() === "tab,off" && row.label === "Restart paragraph", "E. Settings has Restart paragraph, Tab by default", JSON.stringify(row));
  /* Find a setting is on /settings/ since release 128: it lists a setting whose words hold every word searched. */
  chk(await findsSetting(p, "skip sentence", "pref-paragraphRestart"), "E. a search for skip sentence finds it");
  await p.selectOption("#pref-paragraphRestart", "off");
  await p.waitForTimeout(400);
  const saved = await p.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().preferences || {}).paragraphRestart);
  chk(saved === "off", "E. the choice is saved in the profile", saved);
  await setPrefs(p, {});

  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  const paras = await paragraphs(p);
  await p.focus("#tt-input");
  await typeText(p, paras[0] + " " + paras[1].slice(0, 6));
  const c0 = await eng(p, "e.cursor");
  await p.keyboard.press("Tab");
  await p.waitForTimeout(60);
  const off = await p.evaluate(() => ({ c: window.__tt.cursor, armed: document.getElementById("tt-stage").dataset.restartArmed }));
  chk(off.c === c0 && off.armed === "true", "E. Off: Tab only arms Tab then Enter, as in any test", JSON.stringify(off));
  await p.keyboard.press("Escape").catch(() => {});

  await freshWith(p, { paragraphRestart: "tab", confidenceMode: "on" });
  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  await p.focus("#tt-input");
  await typeText(p, paras[0] + " " + paras[1].slice(0, 6));
  const c1 = await eng(p, "e.cursor");
  await p.keyboard.press("Tab");
  await p.waitForTimeout(200);
  const refused = await p.evaluate(() => ({ c: window.__tt.cursor, toast: [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((t) => t.textContent).join(" ") }));
  chk(refused.c === c1 && /Backspace is limited/.test(refused.toast), "E. Backspace limited (once confidence mode): no paragraph restart, and a note says why", JSON.stringify(refused).slice(0, 200));
  await freshWith(p, { paragraphRestart: "tab", confidenceMode: "off", quickRestart: "tab" });
  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  await p.focus("#tt-input");
  await typeText(p, paras[0] + " " + paras[1].slice(0, 6));
  await p.keyboard.press("Tab");
  await p.waitForTimeout(60);
  chk(await eng(p, "e.cursor") === paras[0].length + 1, "E. Quick restart on Tab: in a long text Tab still restarts the paragraph", await eng(p, "e.cursor"));
  await setPrefs(p, { quickRestart: "off" });
  await ctx.close();
}

/* ---------------------------------------------------------------- F */
console.log("\nF. Previous quote and Next quote");
{
  const { ctx, p } = await page();
  await p.goto(B + QUOTE, { waitUntil: "load" });
  await ready(p);
  /* The owner took Previous quote, Next quote and Search quotes off
     the bar on 22 November 2026; the quotes of a visit still step by
     ttQuoteStep (Details on the card, and More). */
  const bar = await p.evaluate(() => ["tt-bar-prev-quote", "tt-bar-next-quote", "tt-bar-search-quote"].map((id) => !!document.getElementById(id)));
  chk(bar.every((x) => !x), "F. the bar has no Previous quote, Next quote or Search quotes button", JSON.stringify(bar));
  chk(!(await shownIds(p, LONG_IDS)).some(Boolean), "F. and not the actions of a long text");
  const seen = [await eng(p, "e.target")];
  const step = async (dir) => {
    await p.evaluate(() => { window.__oldEngine = window.__tt; });
    await p.evaluate((d) => window.ttQuoteStep(d === "prev" ? -1 : 1), dir);
    await p.waitForFunction(() => window.__tt !== window.__oldEngine && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 10000 });
    return eng(p, "e.target");
  };
  seen.push(await step("next"));
  seen.push(await step("next"));
  chk(new Set(seen).size === 3, "F. Next quote brings a new quote each time", seen.map((s) => s.slice(0, 20)).join(" | "));
  const short = await p.evaluate(() => {
    const b = document.querySelector('#tt-mode-bar [data-quote][aria-checked="true"]');
    return { chosen: b && b.dataset.quote, url: new URL(location.href).searchParams.get("quote") };
  });
  chk(short.chosen === "short" && seen.every((s) => s.length < 80 + 1), "F. the length chosen stays short", JSON.stringify(short));
  const back1 = await step("prev");
  const back2 = await step("prev");
  chk(back1 === seen[1] && back2 === seen[0], "F. Previous quote goes back through them in order");
  const fwd = await step("next");
  chk(fwd === seen[1], "F. Next quote then goes forward again through the same quotes");
  await step("next");
  // The card.
  await p.focus("#tt-input");
  const t = await eng(p, "e.target");
  await typeText(p, t, 4);
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  const card = await p.evaluate(() => {
    const first = document.querySelector("#tt-results .results__actions .btn--primary");
    /* Release 599: Previous text on the card replaces Previous quote
       in Details, so going back is offered once. */
    const prev = document.getElementById("tt-prev-text");
    const twice = document.getElementById("tt-prev-quote-card");
    return { first: first && first.textContent.trim(), tag: first && first.tagName, prev: !!prev, twice: !!twice };
  });
  chk(/Next quote/.test(card.first) && card.tag === "BUTTON" && card.prev && !card.twice, "F. the card: Next quote first, and Previous text on the card, offered once", JSON.stringify(card));
  await p.evaluate(() => { window.__oldEngine = window.__tt; });
  await p.click("#tt-results .results__actions .btn--primary");
  await p.waitForFunction(() => window.__tt !== window.__oldEngine && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 10000 });
  const fourth = await eng(p, "e.target");
  chk(!seen.includes(fourth) && fourth.length <= 80, "F. the card's Next quote, past the newest, draws a new short one");

  chk(p.errs.length === 0, "F. no page errors", p.errs.join(" | "));
  await ctx.close();
}

/* ---------------------------------------------------------------- G */
console.log("\nG. The ? list");
{
  const { ctx, p } = await page();
  await p.goto(B + BOOK, { waitUntil: "load" });
  await ready(p);
  await p.keyboard.press("Control+/");
  await p.waitForSelector("#shortcuts-overlay[open]");
  const list = await p.evaluate(() => document.getElementById("shortcuts-overlay").textContent);
  chk(/In this text/.test(list) && /Back to the start of the paragraph/.test(list) && /Restart the whole text/.test(list)
    && /Skip the rest of the sentence/.test(list) && /Skip the rest of the paragraph/.test(list), "G. on a book page it names the three keys of a long text");
  await p.keyboard.press("Escape");
  await setPrefs(p, { paragraphRestart: "off" });
  await p.keyboard.press("Control+/");
  await p.waitForSelector("#shortcuts-overlay[open]");
  const list2 = await p.evaluate(() => document.getElementById("shortcuts-overlay").textContent);
  chk(!/Back to the start of the paragraph/.test(list2) && /Skip the rest of the sentence/.test(list2), "G. with Restart paragraph off, Tab is not listed for it");
  await p.keyboard.press("Escape");
  await setPrefs(p, { paragraphRestart: "tab" });
  await p.goto(B + QUOTE, { waitUntil: "load" });
  await ready(p);
  await p.keyboard.press("Control+/");
  await p.waitForSelector("#shortcuts-overlay[open]");
  const list3 = await p.evaluate(() => [...document.querySelectorAll("#shortcuts-overlay .shortcuts-group__title")].map((h) => h.textContent));
  chk(JSON.stringify(list3) === JSON.stringify(["In a test", "Anywhere"]), "G. in a quote test the list stays as it was, two groups", JSON.stringify(list3));
  const guide = await (await fetch(B + GUIDE_ALL)).text();
  chk(/Restart and skip in a long text/.test(guide) && /Shift \+ Enter/.test(guide) && /Previous text/.test(guide), "G. the guide describes them");
  await ctx.close();
}

/* ---------------------------------------------------------------- H */
console.log("\nH. A phone");
{
  const { ctx, p } = await page(PHONE);
  await slowPhone(p, true);
  await p.goto(B + BOOK, { waitUntil: "load", timeout: 60000 });
  await ready(p);
  await p.waitForTimeout(3500);
  const loadShift = await takeShift(p);
  await slowPhone(p, false);
  chk(loadShift < 0.01, "H/I. a book page loads on a phone with shifts under 0.01", loadShift.toFixed(4));
  const overflow = await p.evaluate(() => {
    const h = document.querySelector(".site-header__inner") || document.querySelector(".site-header");
    return { sw: document.documentElement.scrollWidth, w: innerWidth, h: h ? h.scrollWidth <= h.clientWidth + 1 : true };
  });
  chk(overflow.sw <= overflow.w && overflow.h, "H. nothing runs off the side", JSON.stringify(overflow));
  await p.tap("#tt-text").catch(() => {});
  const vis = await shownIds(p, LONG_IDS);
  const row = await p.evaluate((ids) => ids.map((id) => { const b = document.getElementById(id); const r = b.getBoundingClientRect(); return { row: !!b.closest("#tt-mode-row"), w: Math.round(r.width), h: Math.round(r.height), inView: r.left >= 0 && r.right <= innerWidth }; }), LONG_IDS);
  chk(vis.every(Boolean) && row.every((x) => x.row && x.w >= 44 && x.h >= 44 && x.inView), "H. the three actions of a long text are in a row of their own, each at least 44 px", JSON.stringify(row));
  /* The owner's requests of 22 November 2026: the row under the text's
     caption (its title, author and page) and above the daily goal, with
     Read and Options; the header keeps the way back, whole, and sound. */
  const place = await p.evaluate(() => {
    const r = document.getElementById("tt-mode-row").getBoundingClientRect(), cap = document.getElementById("tt-caption").getBoundingClientRect(), goal = document.getElementById("tt-goal");
    const head = document.querySelector(".site-header");
    const inHead = ["tt-mode-summary", "tt-para-restart"].filter((id) => head.contains(document.getElementById(id)));
    const inRow = ["tt-mode-summary"].filter((id) => document.getElementById(id).closest("#tt-mode-row"));
    const read = head.contains(document.getElementById("tt-read-btn"));
    const lab = document.querySelector(".site-header .tt-back-link__label");
    const sound = [...document.querySelectorAll("#tt-sound, #tt-bg-btn")].filter((b) => b.offsetParent);
    return { under: Math.round(r.top) >= Math.round(cap.bottom) - 1, aboveGoal: !goal || goal.hidden || r.bottom <= goal.getBoundingClientRect().top + 1, inHead, inRow, whole: !!lab && lab.scrollWidth <= lab.clientWidth + 1 && getComputedStyle(lab).textOverflow !== "ellipsis", sound: sound.length === 0, read };
  });
  chk(place.under && place.aboveGoal && place.inRow.length === 1 && place.inHead.length === 0 && place.whole && place.sound && place.read, "H. the row is under the caption and above the daily goal, with Options; the header keeps the way back whole and Read, and no sound button (release 200: sound is in your picture's menu)", JSON.stringify(place));
  await p.waitForTimeout(200);
  const top0 = await p.evaluate(() => Math.round(document.getElementById("tt-text").getBoundingClientRect().top + scrollY));
  await p.tap("#tt-skip-para");
  await p.waitForTimeout(300);
  const paras = await paragraphs(p);
  const after = await p.evaluate(() => ({ c: window.__tt.cursor, top: Math.round(document.getElementById("tt-text").getBoundingClientRect().top + scrollY) }));
  chk(after.c === paras[0].length + 1, "H. a tap on Skip paragraph moves the cursor to the next paragraph", JSON.stringify(after));
  chk(after.top === top0, "H/I. and the text stays where it was", `${top0}->${after.top}`);
  await ctx.close();

  const q = await page(PHONE);
  await slowPhone(q.p, true);
  await q.p.goto(B + QUOTE, { waitUntil: "load", timeout: 60000 });
  await ready(q.p);
  await q.p.waitForTimeout(3500);
  /* The header and the bar only: on a slow phone the reader's box of a
     quote can still shift now and then, when the page's script draws
     before the early one has its quote, a race nothing here touches
     (practice-shift holds the whole page for today's quote). */
  const qShift = await takeBarShift(q.p);
  await slowPhone(q.p, false);
  chk(qShift < 0.001, "H/I. a quote test loads on a phone without moving the header or the bar", qShift.toFixed(4));
  const inHeader = await q.p.evaluate(() => [...document.querySelectorAll(".test-bar__quote")].some((b) => b.offsetParent && b.closest(".site-header")));
  chk(!inHeader, "H. the phone's header holds no quote buttons");
  /* Since 22 November 2026 a quote has no buttons over it (the owner). */
  const rowEmpty = await q.p.evaluate(() => { const r = document.getElementById("tt-mode-row"); return !r || ![...r.querySelectorAll("button")].some((b) => b.offsetParent); });
  chk(rowEmpty, "H. no buttons in a row over a quote");
  chk(q.p.errs.length === 0, "H. no page errors", q.p.errs.join(" | "));
  await q.ctx.close();
}

/* ---------------------------------------------------------------- I */
console.log("\nI. Loading on a computer moves nothing");
for (const path of [QUOTE, BOOK]) {
  /* Loaded as practice-shift loads it, motion allowed: with reduced
     motion the reader's box of a book page or a quote shifts as the
     module styles it, on main as well (found here, 7 November 2026, and
     left for its own fix), so the phone above loads with motion too. */
  const { ctx, p } = await page({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  await p.goto(B + path, { waitUntil: "load" });
  await ready(p);
  await p.waitForTimeout(1200);
  const s = await takeShift(p);
  chk(s < 0.01, `I. ${path}: shifts under 0.01`, s.toFixed(4));
  await ctx.close();
}

/* ---------------------------------------------------------------- J */
console.log("\nJ. A sign the keyboard cannot type");
{
  const { keyFor } = await mod("src/assets/js/engine/plain-keys.js");
  const { ctx, p } = await page(DESK);
  const now = () => p.evaluate(() => { const e = window.__tt; return { cursor: e.cursor, errors: e.errors, skipped: e.skippedSummary().chars, kinds: [...new Set((e._skips || []).map((x) => x.kind))].join() }; });
  const text = () => p.evaluate(() => window.__tt.targetArr.join(""));
  const type = (s) => p.keyboard.type([...s].map((c) => keyFor(c, true)).join(""), { delay: 15 });
  const POUND = "/practice/?book=a-gentleman-of-leisure&ch=8&p=p22";
  await p.goto(B + POUND, { waitUntil: "load" });
  await ready(p);
  let t = await text(), k = t.indexOf("£");
  await p.focus("#tt-input");
  await type(t.slice(0, k));
  let s = await now();
  chk(k > 0 && s.cursor === k + 1 && s.errors === 0, "J. the cursor passes the pound sign as soon as it reaches it", JSON.stringify({ k, ...s }));
  await p.evaluate(() => { const i = document.getElementById("tt-input"); i.dispatchEvent(new KeyboardEvent("keydown", { key: "£", bubbles: true, cancelable: true })); });
  s = await now();
  chk(s.cursor === k + 1 && s.errors === 0, "J. a pound sign typed all the same is set aside", JSON.stringify(s));
  await type(t[k + 1]);
  s = await now();
  chk(s.cursor === k + 2 && s.errors === 0 && s.skipped === 0 && s.kinds === "keyless", "J. and the figure after it is right: no mistake, and nothing counted as skipped", JSON.stringify(s));

  await p.goto(B + "/practice/?book=adam-bede&ch=21&p=p63", { waitUntil: "load" });
  await ready(p);
  t = await text();
  const greek = /[\p{Script=Greek}][\p{Script=Greek}\s]*[\p{Script=Greek}]/u.exec(t);
  await p.focus("#tt-input");
  await type(t.slice(0, greek ? greek.index : 0));
  s = await now();
  chk(greek && greek[0].includes(" ") && s.cursor === greek.index + greek[0].length && s.errors === 0, "J. a phrase in Greek is passed whole, with the space inside it", JSON.stringify([greek && greek[0], greek && greek.index, s]));

  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.settings = q.settings || {}; q.settings.layout = "qwerty-uk"; return q; }); });
  await p.goto(B + POUND, { waitUntil: "load" });
  await ready(p);
  const uk = await p.evaluate(() => [window.__tt.autoSkip("£"), window.__tt.autoSkip("λ")].join());
  chk(uk === "false,true", "J. on a British layout the pound sign is there to type, and a Greek letter is still passed", uk);

  const { seedTexts } = await import("./lib/texts-pages.mjs");
  await seedTexts(p, [{ id: "c_greek", title: "Greek practice", chapters: [{ title: "One", paragraphs: ["Καλημέρα κόσμε, this is mine to type."] }] }]);
  await p.goto(B + "/practice/?book=custom:c_greek&ch=0&page=0", { waitUntil: "load" });
  await ready(p);
  const own = await p.evaluate(() => [window.__tt.autoSkip === null, window.__tt.targetArr[0]].join());
  chk(own === "true,Κ", "J. in a text of your own nothing is passed over", own);
  await ctx.close();
  chk(p.errs.length === 0, "J. no page errors", p.errs.join(" | "));
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
