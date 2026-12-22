#!/usr/bin/env node
/* Custom lengths (release 516; the owner, December 13, 2026): the custom
   time field takes hours and minutes as well as seconds ("1h30m",
   "90m", "45s", "2h", and a plain number as seconds), 0 in the custom
   time or word field starts zen, the site's endless practice, ended by
   the person; a time has no upper limit (the owner, December 14, 2026:
   "why the limit at all"); and a value that cannot be read says what happened and
   what to do in the field's own line, never an alert. The rule is one
   module, engine/custom-length.js, read by the test's own Custom field
   (pages/practice-boot.js) and by Custom in a menu (menu-custom.js).

   Node half (always):
     A. Each form is read as the owner wrote it; the bad ones are
        refused as unread; 0 is zen; a time has no upper limit, and a
        length under 5 seconds or over 1,000 words is not ok; each line says what happened and what to do, in the site's
        voice.
     B. Zen is practice: it sets no personal best (engine/test-rules.js,
        noBestReason), and the boards' posting paths name no zen: a
        ranked run and a quote board's run are the only runs posted.
   Browser half (with BASE_URL), in either build:
     C. The test's own Custom field, on a computer: its line under the
        field says what it takes on focus; "1h30m" and Enter starts a
        timed test of 5,400 seconds; "abc" says it cannot be read, in
        the line, with no alert and nothing applied; 0 starts zen, which
        runs with no end until Escape ends it, and its card claims no
        personal best and posts to no board.
     D. The same field on a phone, in the test's sheet: the line is a row
        of its own, wrapped and inside the screen.
     E. Custom in the Practice menu: its line under the field; "10h" opens
        a timed test of 36,000 seconds; "1x" says it cannot be read; 0 in
        Words opens zen.

   Usage: node scripts/check-custom-lengths.mjs                  (node half)
          BASE_URL=http://127.0.0.1:8765 npm run custom-lengths  (both) */
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const read = (p) => readFileSync(join(ROOT, p), "utf8");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const L = await mod("src/assets/js/engine/custom-length.js");

/* ── A. the forms ───────────────────────────────────────────────────── */
console.log("\nA. each form, read once for both fields");
{
  const time = (v) => L.readCustomLength("duration", v);
  const words = (v) => L.readCustomLength("words", v);
  const SECONDS = [["1h30m", 5400], ["90m", 5400], ["45s", 45], ["2h", 7200], ["90", 90], ["1h 30m", 5400], ["1H30M", 5400], ["2m30s", 150], [" 45 ", 45], ["1h0m5s", 3605]];
  const got = SECONDS.map(([v]) => (time(v) || {}).n);
  chk(same(got, SECONDS.map(([, n]) => n)) && SECONDS.every(([v]) => time(v).ok && !time(v).zen),
    "a time reads hours, minutes and seconds, a plain number as seconds, with any spaces or case", JSON.stringify(got));
  const BAD_TIME = ["abc", "1x", "m", "h", "30m1h", "1.5h", "-5", "1h30", "5 min", "1:30", "45ss"];
  const badT = BAD_TIME.filter((v) => !(time(v) && time(v).unread && time(v).ok === false));
  chk(badT.length === 0, "a time that is not hours, minutes and seconds in that order is refused as unread, never passed over", JSON.stringify(badT));
  const BAD_WORDS = ["abc", "5s", "1h", "12a", "-3", "2.5", "1,000"];
  const badW = BAD_WORDS.filter((v) => !(words(v) && words(v).unread));
  chk(badW.length === 0 && words("50").n === 50 && words(" 37 ").n === 37 && words("50").ok, "a count is a whole number of words, and anything else is refused as unread", JSON.stringify(badW));
  chk(["0", "00", "0s", "0m", "0h0m"].every((v) => time(v) && time(v).zen && time(v).ok) && words("0").zen && words("0").ok,
    "0 in either field is zen");
  chk(time("") === null && time("  ") === null && words("") === null, "an empty field is nothing typed");
  const out = [time("4"), words("1001")];
  chk(out.every((r) => r && !r.ok && !r.unread) && time("4").value === 5 && words("1001").value === 1000,
    "a time under 5 seconds or more than 1,000 words is read but not ok, and held within the limits", JSON.stringify(out));
  const long = [time("3h"), time("10h"), time("100h"), time("999999")];
  chk(long.every((r) => r && r.ok) && same(long.map((r) => r.value), [10800, 36000, 360000, 999999]),
    "a time has no upper limit: 3h, 10h, 100h and 999999 seconds are each taken as typed", JSON.stringify(long));
  chk(time("99999999999999999999").unread && time("9999999999999999h").unread, "digits past any whole number the browser holds exactly are not a length, and say so");
  chk(same(L.CUSTOM_LIMITS.duration, [5, null]) && same(L.CUSTOM_LIMITS.words, [1, 1000]), "the limits: 5 seconds or more, and 1 to 1,000 words");
  const lines = {
    hintT: L.hintLine("duration"), hintW: L.hintLine("words"),
    unreadT: L.customLine("duration", time("abc")), unreadW: L.customLine("words", words("5s")),
    limitT: L.customLine("duration", time("4")), limitW: L.customLine("words", words("1001")),
    none: L.customLine("duration", null), fine: L.customLine("duration", time("10h")),
  };
  chk(lines.hintT === "Seconds, or a length like 1h30m, 90m or 45s. 0 starts zen, with no end." && lines.hintW === "A number of words. 0 starts zen, with no end.",
    "the line under each field says what it takes, and that 0 starts zen", JSON.stringify([lines.hintT, lines.hintW]));
  chk(/can't be read\. Type /.test(lines.unreadT) && /can't be read\. Type /.test(lines.unreadW) && lines.limitT === "Type a length of 5 seconds or more, or 0 for zen." && lines.limitW === "Type from 1 to 1,000 words, or 0 for zen." && lines.none === lines.limitT && lines.fine === "",
    "an error says what happened and what to type instead", JSON.stringify(lines));
  const all = [lines.hintT, lines.hintW, lines.unreadT, lines.unreadW, lines.limitT, lines.limitW];
  chk(all.every((t) => !/[–—]/.test(t) && !/\bsession\b|\bcustom text\b/i.test(t) && t.length <= 90), "in the site's voice: no dashes, no banned words, each one short line");
}

/* A long run in Stats: the run chart's ticks go past an hour
   (stats/run-detail.js), so a ten-hour run has a few, not hundreds. */
{
  const RD = await mod("src/assets/js/stats/run-detail.js").catch(() => null);
  const ticks = RD && RD.tickSeconds ? RD.tickSeconds(36000, 300) : null;
  chk(!!ticks && ticks.length >= 2 && ticks.length <= 10 && ticks[0] >= 3600, "a ten-hour run's chart has a tick every few hours", JSON.stringify(ticks));
}

/* ── B. zen sets no best and posts to no board ───────────────────────── */
console.log("\nB. zen is practice: no personal best, no board");
{
  const R = await mod("src/assets/js/engine/test-rules.js");
  chk(!R.TEST_MODES.has("zen") && R.noBestReason({ mode: "zen", duration: 0, wpm: 80, acc: 98 }) === "practice",
    "a zen run is practice, so it never sets a personal best", R.noBestReason({ mode: "zen" }));
  /* A run is posted by pages/ranked-run.js (a ranked run, and a test on
     the main page that qualifies for a board, pages/qualifying-run.js)
     or by a quote's board, and by nothing the custom fields load. */
  const posters = ["src/assets/js/pages/ranked-run.js", "src/assets/js/lb/quote-board.js"];
  const lbApi = read("src/assets/js/net/lb-api.js");
  const callers = ["src/assets/js/pages/practice-boot.js", "src/assets/js/menu-custom.js", "src/assets/js/engine/custom-length.js"].filter((p) => /\bsubmitRun\b|\/lb\/submit/.test(read(p)));
  chk(/export const submitRun/.test(lbApi) && posters.every((p) => /submitRun/.test(read(p))) && callers.length === 0,
    "a run reaches a board only through a ranked run, a qualifying test or a quote's board, and neither the typing page nor the custom fields post one themselves", JSON.stringify(callers));
  const Q = await mod("src/assets/js/lb/qualifying.js");
  const plain = { plain: true, language: "en-1k", layout: "qwerty", engine: {}, mods: [] };
  chk(Q.qualifyingBoard({ ...plain, mode: "time", duration: 60 }) !== null && Q.qualifyingBoard({ ...plain, mode: "zen" }) === null && Q.qualifyingBoard({ ...plain, mode: "zen", duration: 60, words: 25 }) === null,
    "a zen run never qualifies for a board, though the same setup as a 60-second test does");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/read\.zen\) \{ inp\.value = ""; applyChoice\(\{ mode: "zen" \}/.test(boot) && /asked && asked\.zen\) \{ applyChoice\(\{ mode: "zen" \}/.test(boot) && /read\.zen \? "\/practice\/\?mode=zen"/.test(read("src/assets/js/menu-custom.js")),
    "0 opens the site's own zen, as the mode list does, from the test's field, from an address and from the menu: no second endless kind");
  chk(!/alert\(/.test(read("src/assets/js/menu-custom.js")) && !/alert\(/.test(read("src/assets/js/engine/custom-length.js")), "no alert anywhere in the custom fields");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (C to E) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ── the browser ────────────────────────────────────────────────────── */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const dialogs = [];
async function fresh(opts) {
  const ctx = await browser.newContext({ serviceWorkers: "block", ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
  page.on("dialog", (d) => { dialogs.push(d.message()); d.dismiss().catch(() => {}); });
  return { ctx, page };
}
const ready = (page) => page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char") && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
const q = (page) => page.evaluate(() => Object.fromEntries(new URLSearchParams(location.search)));
const lineOf = (page, kind) => page.evaluate((kind) => {
  const l = document.getElementById(`tt-custom-line-${kind}`), inp = document.querySelector(`.mode-bar__custom[data-custom="${kind}"]`);
  if (!l) return null;
  const r = l.getBoundingClientRect(), s = getComputedStyle(l);
  return { text: l.textContent, shown: !l.hidden && !!l.getClientRects().length, invalid: inp.getAttribute("aria-invalid"), described: (inp.getAttribute("aria-describedby") || "").includes(l.id),
    left: Math.round(r.left), right: Math.round(r.right), W: innerWidth, clipped: s.textOverflow === "ellipsis" || l.scrollWidth > l.clientWidth + 1, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}, kind);

/* ── C. the test's own field, on a computer ────────────────────────── */
console.log("\nC. the test's Custom field");
{
  const { ctx, page } = await fresh({ viewport: { width: 1280, height: 900 } });
  await page.goto(B + "/practice/?mode=time&duration=30");
  await ready(page);
  const field = '.mode-bar__custom[data-custom="duration"]';
  await page.click(field);
  const hint = await lineOf(page, "duration");
  chk(hint && hint.shown && hint.text === L.hintLine("duration") && hint.described && hint.invalid === null && !hint.clipped && hint.left >= 0 && hint.right <= hint.W && hint.sideways <= 0,
    "on focus, one line under the field says what it takes, inside the screen and not cut off", JSON.stringify(hint));
  await page.fill(field, "1h30m");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => new URLSearchParams(location.search).get("duration") === "5400", null, { timeout: 10000 }).catch(() => {});
  await ready(page);
  const t1 = { ...(await q(page)), field: await page.inputValue(field), line: await lineOf(page, "duration") };
  chk(t1.mode === "time" && t1.duration === "5400" && t1.field === "5400" && !t1.line.shown, "1h30m and Enter: a timed test of 5,400 seconds, and the line goes", JSON.stringify(t1));
  await page.click(field);
  await page.fill(field, "abc");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const bad = { ...(await lineOf(page, "duration")), q: await q(page), focus: await page.evaluate((f) => document.activeElement === document.querySelector(f), field) };
  chk(bad.shown && bad.text === L.unreadLine("duration") && bad.invalid === "true" && bad.q.duration === "5400" && bad.focus && dialogs.length === 0,
    "abc and Enter: the line says it can't be read and what to type, the field stays, nothing is applied, and no alert", JSON.stringify(bad));
  await page.keyboard.type("x");
  const typing = await lineOf(page, "duration");
  chk(typing.text === L.hintLine("duration") && typing.invalid === null, "typing again puts the hint back", JSON.stringify(typing));
  await page.fill(field, "0");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => new URLSearchParams(location.search).get("mode") === "zen", null, { timeout: 10000 }).catch(() => {});
  await ready(page);
  const zen = await page.evaluate(() => ({ mode: new URLSearchParams(location.search).get("mode"), engine: window.__tt && window.__tt.mode, bar: document.getElementById("tt-mode-bar").dataset.mode }));
  chk(zen.mode === "zen" && zen.engine === "zen" && zen.bar === "zen", "0 and Enter in the time field: zen", JSON.stringify(zen));
  /* Type for longer than a short run, then wait past where a test of any
     length a word or a clock could set would be over: zen runs on. */
  const before = await page.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().sessions || []).length);
  const words = (await page.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : String(window.__tt.target)))).slice(0, 40);
  await page.focus("#tt-input").catch(() => {});
  await page.keyboard.type(words, { delay: 140 });
  await page.waitForTimeout(1200);
  const running = await page.evaluate(() => ({ state: document.getElementById("tt-stage").dataset.state, card: !document.getElementById("tt-results").hidden }));
  chk(running.state === "running" && !running.card, "zen runs with no end: after 40 characters and 7 seconds it is still going", JSON.stringify(running));
  await page.keyboard.press("Escape");
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 10000 }).catch(() => {});
  const end = await page.evaluate(async () => {
    const runs = (await import("/assets/js/profiles.js")).getActive().sessions || [];
    const card = document.getElementById("tt-results");
    return { card: !card.hidden, best: /New personal best|Your first result/.test(card.textContent), posted: /Posted to|on the board/i.test(card.textContent), runs: runs.length, mode: runs[0] && runs[0].mode, pb: runs[0] && (runs[0].pb || runs[0].newBest || false), noBest: runs[0] && runs[0].noBest };
  });
  chk(end.card && end.runs === before + 1 && end.mode === "zen" && !end.best && !end.pb && !end.posted,
    "Escape ends it: the run is saved as zen, and claims no personal best and no board", JSON.stringify(end));
  await ctx.close();
}

/* ── D. the same field in the phone's sheet ─────────────────────────── */
console.log("\nD. on a phone, in the test's sheet");
{
  const { ctx, page } = await fresh({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
  await page.goto(B + "/practice/?mode=words&words=25");
  await ready(page);
  await page.tap("#tt-mode-summary");
  await page.waitForFunction(() => document.getElementById("tt-mode-sheet").open, null, { timeout: 5000 }).catch(() => {});
  const field = '.mode-bar__custom[data-custom="words"]';
  await page.tap(field);
  const hint = await lineOf(page, "words");
  chk(hint && hint.shown && hint.text === L.hintLine("words") && !hint.clipped && hint.left >= 0 && hint.right <= hint.W && hint.sideways <= 0,
    "the line is a row of its own under the lengths, wrapped inside the screen", JSON.stringify(hint));
  await page.fill(field, "5s");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const bad = await lineOf(page, "words");
  chk(bad.shown && bad.text === L.unreadLine("words") && bad.invalid === "true" && !bad.clipped && bad.right <= bad.W && dialogs.length === 0,
    "5s in the word field: it can't be read, said in the line", JSON.stringify(bad));
  await page.fill(field, "0");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => new URLSearchParams(location.search).get("mode") === "zen", null, { timeout: 10000 }).catch(() => {});
  chk((await q(page)).mode === "zen", "0 in the word field: zen", JSON.stringify(await q(page)));
  await ctx.close();
}

/* ── E. Custom in the Practice menu ─────────────────────────────────── */
console.log("\nE. Custom in the Practice menu");
{
  const scope = "main .mc--page";
  const openCustom = async (page, kind) => {
    await page.goto(B + "/menu/practice/", { waitUntil: "load" });
    await page.tap(`${scope} a.mc-pick[data-custom="${kind}"]`);
    await page.waitForSelector(`${scope} .mc-custom input`, { state: "visible", timeout: 8000 }).catch(() => {});
  };
  const form = (page) => page.evaluate((scope) => {
    const f = document.querySelector(`${scope} .mc-custom`);
    if (!f) return null;
    const h = f.querySelector(".mc-custom__hint"), l = f.querySelector(".mc-custom__limit"), i = f.querySelector("input");
    return { hint: h ? h.textContent : null, hintShown: !!h && !!h.getClientRects().length, limit: l.textContent, limitShown: !!l.getClientRects().length, invalid: i.getAttribute("aria-invalid"), keypad: i.inputMode, max: i.maxLength,
      right: Math.round(Math.max(h.getBoundingClientRect().right, l.getBoundingClientRect().right)), W: innerWidth, path: location.pathname };
  }, scope);
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await openCustom(page, "duration");
  const opened = await form(page);
  chk(opened && opened.hintShown && opened.hint === L.hintLine("duration") && !opened.limitShown && opened.keypad === "text" && opened.max >= 10 && opened.right <= opened.W,
    "Time's Custom: one line under the field says what it takes, with the full keyboard for h, m and s", JSON.stringify(opened));
  await page.fill(`${scope} .mc-custom input`, "1x");
  await page.tap(`${scope} .mc-custom__start`);
  await page.waitForTimeout(250);
  const bad = await form(page);
  chk(bad.limitShown && bad.limit === L.unreadLine("duration") && !bad.hintShown && bad.invalid === "true" && bad.path === "/menu/practice/" && dialogs.length === 0,
    "1x: the error line takes the hint's place, and nothing starts", JSON.stringify(bad));
  await page.fill(`${scope} .mc-custom input`, "10h");
  await page.tap(`${scope} .mc-custom__start`);
  await page.waitForURL(/\/practice\//, { timeout: 15000 }).catch(() => {});
  await page.waitForFunction(() => new URLSearchParams(location.search).get("duration") === "36000", null, { timeout: 20000 }).catch(() => {});
  await ready(page);
  const ten = { ...(await q(page)), engine: await page.evaluate(() => window.__tt && window.__tt.duration) };
  chk(ten.mode === "time" && ten.duration === "36000" && ten.engine === 36000000, "10h and Start: a timed test of 36,000 seconds, with no upper limit", JSON.stringify(ten));
  await openCustom(page, "words");
  const w = await form(page);
  chk(w && w.hint === L.hintLine("words") && w.keypad === "numeric", "Words' Custom: its own line, and the number keypad", JSON.stringify(w));
  await page.fill(`${scope} .mc-custom input`, "0");
  await page.tap(`${scope} .mc-custom__start`);
  await page.waitForURL(/\/practice\//, { timeout: 15000 }).catch(() => {});
  await ready(page);
  const zen = await page.evaluate(() => ({ mode: new URLSearchParams(location.search).get("mode"), engine: window.__tt && window.__tt.mode }));
  chk(zen.mode === "zen" && zen.engine === "zen", "0 and Start in Words: zen", JSON.stringify(zen));
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.join(" | "));
chk(dialogs.length === 0, "no alert or other dialog", dialogs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
