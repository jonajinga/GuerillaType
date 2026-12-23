/* Test configuration: the options in Settings -> "Test behavior", the
   two word-test toggles, the results-card practice buttons, the rules
   challenges declare, and word tests built from a custom text.

   Every section proves two things: the option does what it says, and
   the default does something else. A case that would pass with the
   option ignored is not a case, so each one has a control beside it.

     A. Defaults: type past a mistake, leave the word, backspace across
        a boundary, Esc ends and SAVES. (The control for B to K.)
     B. Stop on error: "word" refuses the space until the word is
        right and logs nothing for it, so its keystroke log replays to
        the same numbers through an engine without the setting; an old
        profile's boolean true still means "letter".
     C. Difficulty: expert fails on a word left with an error, master on
        the first wrong key. A failed run shows "Failed: ...", has no
        Share button, and is not a session.
     D. Minimum accuracy, burst and speed fail a run; speed waits for
        the third word.
     E. Confidence mode: "on" stops backspace at the word, "max" has none.
     F. Lazy mode: e is right for an accented e, and only then.
     G. Strict space outranks space-skips-words.
     H. Blind mode paints no error; indicate typos off / below / replace.
     I. Quick restart: Esc restarts WITHOUT saving; Tab and Enter restart
        alone; Repeat brings the identical text back.
     J. Punctuation and numbers toggles change a words test and are
        hidden where they do nothing.
     K. Practice my mistakes builds a run out of the missed word.
     L. Challenges run under their declared rules; the comeback is
        scored on its second half.
     M. Custom text word tests: repeat, random, shuffle, the three
        limits, the filter and its error, and the form on /texts/.
     N. The share mask: old masks decode unchanged, lazy mode travels.
     O. Settings: one card, and the two stop-on-error controls agree.
        Test rules, beside the test, writes the same fields: a switch
        there changes the run as the same switch in Settings does.
     P. What sets a best, and what a test is made of (the owner's
        decisions of 1 November 2026,
        engine/test-rules.js): a test typed to its end sets one; an
        early end, a Repeat, a pause, a timed test left idle for its
        last 5 seconds, a test under 10 words, Practice my mistakes, a
        challenge and zen are saved, carry the reason, and set none,
        and the card says why in a line above the numbers. A
        run keeps its setup, and a word test longer than its list still
        has every word.
     Q. A best for each quote: a counted quote test sets its length's
        best and the quote's own; a Repeat sets the quote's own best
        only, and only when faster; the card says which; an assisted
        run keeps a quote best of its own.

   Profiles are only ever touched through /assets/js/profiles.js, the
   same door the site uses.

   Usage:
     OG_SKIP=1 npm run build
     node scripts/check-test-config.mjs        (or BASE_URL=http://host:port)
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { openOptions } from "./lib/test-bar.mjs";

const TASK = "test-config";
const PORT = Number(process.env.PORT)
  || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("uncaughtException", (err) => {
  console.log(`  FAIL  uncaught error — ${err && err.message ? String(err.message).split("\n").slice(0, 4).join(" | ") : err}`);
  console.log(`\nRUN ABORTED — the counts below are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  process.exit(1);
});

// ---------------------------------------------------------------- server
let BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
let server = null;
if (!BASE) {
  const TYPES = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
  };
  try { await stat(join(ROOT, "practice", "index.html")); } catch {
    console.log("  FAIL  _site is not built — run `OG_SKIP=1 npm run build` first");
    process.exit(1);
  }
  server = createServer(async (req, res) => {
    try {
      const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
      try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); }
      catch { if (!extname(file)) file += ".html"; }
      const body = await readFile(file);
      res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); }
  });
  await new Promise((ok, no) => { server.on("error", no); server.listen(PORT, "127.0.0.1", ok); }).catch((e) => {
    console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
    console.log("\nRUN ABORTED — refusing to share a port with something else.");
    process.exit(1);
  });
  BASE = `http://127.0.0.1:${PORT}`;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));

const WORDS = "/practice/?mode=words&words=10";

/* Open `url` with these preferences / settings on the active profile.
   null resets a key to "absent", which is what an old profile has. */
async function open(url, prefs = {}, settings = {}) {
  if (!page.url().startsWith(BASE)) await page.goto(BASE + "/privacy/");
  await page.evaluate(async ([p, s, keys]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => {
      prof.preferences = prof.preferences || {};
      prof.settings = prof.settings || {};
      for (const k of keys) delete prof.preferences[k];
      prof.settings.punctuation = false; prof.settings.numbers = false;
      Object.assign(prof.preferences, p);
      Object.assign(prof.settings, s);
      return prof;
    });
  }, [prefs, settings, ["stopOnError", "difficulty", "minWpm", "minAcc", "minBurst", "confidenceMode",
    "lazyMode", "strictSpace", "blindMode", "indicateTypos", "quickRestart", "spaceSkipsWords", "forgiveErrors"]]);
  await page.goto(BASE + url);
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
}
const eng = (expr) => page.evaluate(`(() => { const e = window.__tt; return ${expr}; })()`);
const target = () => eng("e.target");
const setText = (t) => page.evaluate((s) => window.__tt.start(s), t);
const sessions = () => page.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().sessions || []).length);
const type = (s, delay = 12) => page.keyboard.type(s, { delay });
const wrongFor = (ch) => (ch === "x" ? "z" : "x");
const state = () => page.getAttribute("#tt-stage", "data-state");
const failedReason = () => page.evaluate(() => { const h = document.getElementById("tt-failed"); return h ? h.dataset.reason + "|" + h.textContent : null; });

/* Waits inside the sections give up after a few seconds and return
   null instead of throwing: when a feature is broken the checks that
   follow say so as FAIL lines. open() above still throws, because a
   practice page that never becomes ready is not a result. */
const seen = (sel, o) => page.waitForSelector(sel, { timeout: 6000, ...(o || {}) }).catch(() => null);
const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 6000 }).catch(() => null);
const card = () => seen("#tt-results:not([hidden]):not([data-guard])");

// ================================================================== A
console.log("\nA. defaults (the control)");
await open(WORDS);
{
  const t = await target();
  const w1 = t.split(" ")[0];
  const before = await sessions();
  await type(wrongFor(w1[0]) + w1.slice(1));
  chk(await eng("e.cursor") === w1.length && await eng("e.errors") === 1, "A. a wrong key advances the caret and counts one error");
  await type(" ");
  chk(await eng("e.cursor") === w1.length + 1, "A. space leaves a word with a mistake in it");
  chk(await eng("e.failed") === null && await state() === "running", "A. and nothing fails");
  await page.keyboard.press("Backspace"); await page.keyboard.press("Backspace");
  chk(await eng("e.cursor") === w1.length - 1, "A. backspace crosses back into the previous word");
  /* Enough typing for the run to count when Esc ends it: 20 keystrokes
     and 5 seconds (typing-engine.js MIN_COUNTED_KEYS, MIN_COUNTED_MS). */
  await type(t.slice(w1.length - 1, w1.length + 23), 240);
  await page.keyboard.press("Escape");
  await card();
  chk(await sessions() === before + 1, "A. Esc ends the run and saves a session");
  chk(await failedReason() === null && !!(await page.$("#tt-share")), "A. the card has no Failed line and has a Share button");
}

// ================================================================== B
console.log("\nB. stop on error");
await open(WORDS, { stopOnError: "word" });
{
  const t = await target();
  const w1 = t.split(" ")[0];
  await type(wrongFor(w1[0]) + w1.slice(1));
  chk(await eng("e.cursor") === w1.length, "B. word: wrong letters can be typed past");
  const logged = await eng("e.keylog.length"), keys = await eng("e.totalKeystrokes");
  await type(" ");
  chk(await eng("e.cursor") === w1.length, "B. word: the space is refused while the word is wrong");
  chk(await eng("e.keylog.length") === logged && await eng("e.totalKeystrokes") === keys,
    "B. word: a refused space is not logged or counted (so a replay needs no setting for it)");
  for (let i = 0; i < w1.length; i++) await page.keyboard.press("Backspace");
  await type(w1 + " ");
  chk(await eng("e.cursor") === w1.length + 1, "B. word: once the word is right the space goes through");
  /* The claim the share mask rests on: this run's keystroke log, fed
     to a plain engine that has never heard of "word", lands on the same
     numbers. If a refused key were ever logged this is where it shows. */
  await type(t.slice(w1.length + 1));
  await card();
  const same = await page.evaluate(async () => {
    const { TypingEngine } = await import("/assets/js/engine/typing-engine.js");
    const c = await import("/assets/js/share/codec.js");
    const live = window.__tt;
    const host = document.createElement("div"), textEl = document.createElement("div");
    host.appendChild(textEl); host.style.cssText = "position:absolute;left:-9999px"; document.body.appendChild(host);
    let clock = 1000;
    const plain = new TypingEngine({ host, textEl, inputEl: null, capture: false, mode: "words", now: () => clock, lineUp: c.linesUp(live.keylog) });
    plain.start(live.target);
    for (const [op, dt] of c.withoutRule(live.keylog)) {
      clock += dt;
      if (op === c.MARK_BACKSPACE) plain.onBackspace(false);
      else if (op === c.MARK_WORD_BACKSPACE) plain.onBackspace(true);
      else if (op !== c.MARK_PAUSE && op !== c.MARK_END) plain.onChar(op);
    }
    const out = [[live.correctChars, plain.correctChars], [live.errors, plain.errors], [live.totalKeystrokes, plain.totalKeystrokes], [live.cursor, plain.cursor]];
    host.remove();
    return out;
  });
  chk(same.every(([a, b]) => a === b) && same[1][0] >= 1, "B. word: the log replays to the same numbers through a plain engine (no mask bit needed)", JSON.stringify(same));
}
await open(WORDS, { stopOnError: true });
{
  const t = await target();
  await type(wrongFor(t[0]));
  chk(await eng("e.cursor") === 0 && await eng("e.errors") === 1, "B. an old profile's boolean true is still letter mode: the caret waits");
}

// ================================================================== C
console.log("\nC. difficulty and the failed run");
await open(WORDS, { difficulty: "expert" });
{
  const t = await target();
  const w1 = t.split(" ")[0];
  const before = await sessions();
  const life = await page.evaluate(async () => JSON.stringify((await import("/assets/js/profiles.js")).getActive().lifetime));
  await type(wrongFor(w1[0]) + w1.slice(1));
  chk(await state() === "running", "C. expert: a wrong key alone does not fail");
  await type(" ");
  await card();
  const fr = await failedReason();
  chk(!!fr && fr.startsWith("expert|Failed:"), "C. expert: leaving the word fails the run and the card says why", String(fr));
  chk(await sessions() === before, "C. a failed run is not recorded as a session");
  chk(life === await page.evaluate(async () => JSON.stringify((await import("/assets/js/profiles.js")).getActive().lifetime)),
    "C. and it moves no lifetime number or best");
  chk(!(await page.$("#tt-share")), "C. a failed run has no Share button");
  chk(!!(await page.$("#tt-repeat")), "C. but it can be repeated");
}
await open(WORDS, { difficulty: "master" });
{
  const t = await target();
  await type(t[0] + wrongFor(t[1]));
  await card();
  chk(String(await failedReason()).startsWith("master|"), "C. master: the first wrong key fails the run");
}

// ================================================================== D
console.log("\nD. minimums");
await open(WORDS, { minAcc: 99 });
{
  const ws = (await target()).split(" ");
  await type(wrongFor(ws[0][0]) + ws[0].slice(1) + " " + ws[1] + " ");
  chk(await state() === "running", "D. accuracy: two words of grace");
  await type(ws[2] + " ");
  await card();
  chk(String(await failedReason()).startsWith("minAcc|"), "D. accuracy under the minimum fails at the third word", String(await failedReason()));
}
await open(WORDS, { minBurst: 390 });
{
  const ws = (await target()).split(" ");
  await type(ws[0] + " ", 60);
  await card();
  chk(String(await failedReason()).startsWith("minBurst|"), "D. burst: one slow word fails the run");
}
await open(WORDS, { minWpm: 390 });
{
  const ws = (await target()).split(" ");
  await type(ws[0] + " " + ws[1] + " ", 60);
  chk(await state() === "running", "D. speed: not judged before the third word");
  await type(ws[2] + " ", 60);
  await card();
  chk(String(await failedReason()).startsWith("minWpm|"), "D. speed under the minimum fails at the third word");
}

// ================================================================== E
console.log("\nE. confidence mode");
for (const [mode, want, label] of [["on", (n) => n + 1, "stops at the start of the word"], ["max", (n) => n + 2, "does nothing at all"]]) {
  await open(WORDS, { confidenceMode: mode });
  const ws = (await target()).split(" ");
  await type(ws[0] + " " + ws[1][0]);
  await page.keyboard.press("Backspace"); await page.keyboard.press("Backspace"); await page.keyboard.press("Backspace");
  chk(await eng("e.cursor") === want(ws[0].length), `E. ${mode}: backspace ${label}`, `cursor=${await eng("e.cursor")}`);
}

// ================================================================== F
console.log("\nF. lazy mode");
for (const lazy of [false, true]) {
  await open(WORDS, { lazyMode: lazy });
  await setText("café olé fin");
  const before = await sessions();
  await type("cafe ole fin");
  await card();
  const errs = await eng("e.errors");
  chk(lazy ? errs === 0 : errs === 2, lazy ? "F. on: plain e is right for an accented e" : "F. off: plain e against an accented e is a mistake", `errors=${errs}`);
  if (lazy) {
    const mask = await page.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().sessions[0].link || {}).prefs);
    chk(await sessions() === before + 1 && (mask & 32) === 32, "N. a lazy-mode run is recorded with the lazy bit in its share mask", `mask=${mask}`);
  }
}

// ================================================================== G
console.log("\nG. strict space");
for (const strict of [false, true]) {
  await open(WORDS, { strictSpace: strict });
  await setText("alpha beta gamma");
  await type("al ");
  const cur = await eng("e.cursor");
  chk(strict ? cur === 3 : cur === 6, strict ? "G. on: a space mid-word is a mistake on that letter, no jump" : "G. off: the space goes on to the next word", `cursor=${cur}`);
}

// ================================================================== H
console.log("\nH. blind mode and indicate typos");
for (const [prefs, label] of [[{}, "default"], [{ blindMode: true }, "blind"], [{ indicateTypos: "off" }, "off"], [{ indicateTypos: "below" }, "below"], [{ indicateTypos: "replace" }, "replace"]]) {
  await open(WORDS, prefs);
  await setText("hello there");
  await type("x");
  const got = await page.evaluate(() => {
    const el = document.querySelectorAll("#tt-text .tt-char")[0];
    return { text: el.textContent, bad: el.classList.contains("tt-char--incorrect"), typed: el.dataset.typed || "",
      after: getComputedStyle(el, "::after").content, errors: window.__tt.errors };
  });
  if (label === "default") chk(got.bad && got.text === "h" && got.after.includes("x"), "H. default (below, since 1 November 2026): the letter stays and the typed key shows under it", JSON.stringify(got));
  if (label === "replace") chk(got.bad && got.text === "x", "H. replace: the wrong key is painted in place of the letter", JSON.stringify(got));
  if (label === "blind") chk(!got.bad && got.text === "h" && got.errors === 1, "H. blind: nothing is painted wrong, and the error is still counted", JSON.stringify(got));
  if (label === "off") chk(got.bad && got.text === "h" && !got.after.includes("x"), "H. typos off: the letter stays, colour only", JSON.stringify(got));
  if (label === "below") chk(got.bad && got.text === "h" && got.after.includes("x"), "H. typos below: the letter stays and the typed key hangs under it", JSON.stringify(got));
}

// ================================================================== I
console.log("\nI. quick restart and repeat");
await open(WORDS, { quickRestart: "esc" });
{
  const before = await sessions();
  const t = await target();
  await type(t.slice(0, 5));
  await page.keyboard.press("Escape");
  await until((old) => window.__tt && window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", t);
  chk(await page.isHidden("#tt-results"), "I. esc: the run restarts instead of ending");
  await page.waitForTimeout(300);
  chk(await sessions() === before, "I. esc: and no session is saved for the abandoned run");
}
await open(WORDS);
{
  await type((await target()).slice(0, 3));
  await page.keyboard.press("Tab");
  chk(await state() === "running" && await page.getAttribute("#tt-stage", "data-restart-armed") === "true", "I. default: Tab only arms the chord");
}
for (const [mode, key] of [["tab", "Tab"], ["enter", "Enter"]]) {
  await open(WORDS, { quickRestart: mode });
  const t = await target();
  await type(t.slice(0, 3));
  await page.keyboard.press(key);
  await until((old) => window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", t);
  chk(await eng("e.cursor") === 0, `I. ${mode}: ${key} alone restarts`);
}
await open(WORDS);
{
  const t = await target();
  await type(t);
  await seen("#tt-repeat");
  await page.click("#tt-repeat");
  await seen('#tt-stage[data-state="ready"]');
  chk(await target() === t, "I. Repeat brings back the identical text");
  await page.evaluate(() => window.ttRestart());
  await until((old) => window.__tt.target !== old, t);
  chk(true, "I. while an ordinary restart draws new text");
}

// ================================================================== J
console.log("\nJ. punctuation and numbers");
await open("/practice/?mode=words&words=100");
{
  const plain = await target();
  chk(/^[a-z ]+$/.test(plain), "J. default: a words test is lower-case words and nothing else");
  await openOptions(page);
  chk(await page.isVisible("#tt-punct") && await page.isVisible("#tt-nums"), "J. both switches are in the test bar's Options for a words test");
  await page.click("#tt-punct");
  await until((old) => window.__tt.target !== old, plain);
  const p = await target();
  chk(/^[A-Z"]/.test(p) && /[.?!]$/.test(p) && p.includes(",") && p.split(" ").length === 100,
    "J. punctuation: capitals, commas, a closing mark, and still 100 words", p.slice(0, 60));
  await page.click("#tt-nums");
  await until((old) => window.__tt.target !== old, p);
  chk(/\d/.test(await target()), "J. numbers: digits appear");
  chk(await page.getAttribute("#tt-punct", "aria-checked") === "true", "J. the switch shows as on");
}
await open("/practice/?mode=quote");
await openOptions(page);
chk(await page.isHidden("#tt-punct") && await page.isHidden("#tt-nums"), "J. the switches are hidden for a quote, where they do nothing");

// ================================================================== K
console.log("\nK. practice my mistakes");
await open(WORDS);
{
  const ws = (await target()).split(" ");
  await type(ws.slice(0, 3).join(" ") + " " + wrongFor(ws[3][0]));
  await page.keyboard.press("Backspace");
  await type(ws.slice(3).join(" "));
  await seen("#tt-practice-missed");
  await page.click("#tt-practice-missed");
  await until((old) => window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", ws.join(" "));
  const drill = (await target()).split(" ");
  chk(drill.length >= 12 && drill.every((w) => w === ws[3]), "K. the new run is made of the missed word and nothing else", drill.slice(0, 4).join(" "));
}

// ================================================================== L
console.log("\nL. challenges honour their rules");
await open("/practice/?challenge=stop-on-error");
chk(await eng("e.freedom") === false, "L. stop-on-error runs with the caret stopped, whatever Settings says");
await open("/practice/?challenge=no-backspace");
{
  await type((await target()).slice(0, 2));
  await page.keyboard.press("Backspace");
  chk(await eng("e.confidenceMode") === "max" && await eng("e.cursor") === 2, "L. no-backspace runs with backspace disabled");
}
await open("/practice/?challenge=comeback");
chk(await eng("e.splitAt") === 0.5, "L. comeback asks the engine to split the run at half time");
{
  const r = await page.evaluate(async () => {
    const m = await import("/assets/js/engine/challenge-runner.js");
    const goal = { wpm: 60, acc: 96 }, rules = { scoreFrom: 0.5 };
    return [
      m.evaluateGoal(goal, { wpm: 80, accuracy: 99, afterSplit: { wpm: 40, accuracy: 99 } }, rules).passed,
      m.evaluateGoal(goal, { wpm: 45, accuracy: 90, afterSplit: { wpm: 70, accuracy: 98 } }, rules).passed,
      m.evaluateGoal(goal, { wpm: 80, accuracy: 99, afterSplit: null }, rules).passed,
      m.evaluateGoal(goal, { wpm: 80, accuracy: 99, failed: { reason: "master" } }).passed,
    ];
  });
  chk(r[0] === false && r[1] === true, "L. comeback is scored on the second half, not the whole run", JSON.stringify(r));
  chk(r[2] === false && r[3] === false, "L. a run with no second half, or a failed run, clears nothing");
}

// ================================================================== M
console.log("\nM. custom text word tests");
{
  const r = await page.evaluate(async () => {
    const m = await import("/assets/js/engine/custom-text.js");
    const segs = ["a b c", "d e"];
    const sh = m.buildPlayText(segs, { mode: "shuffle", limit: { kind: "sections", n: 2 } }).text.split(" ");
    return {
      repeat: m.buildPlayText(segs, { mode: "repeat", limit: { kind: "words", n: 7 } }).text,
      shuffle: sh.slice().sort().join(""),
      random: m.buildPlayText(segs, { mode: "random", limit: { kind: "words", n: 30 } }).text.split(" "),
      sections: m.buildPlayText(segs, { mode: "repeat", limit: { kind: "sections", n: 1 } }).text,
      time: m.buildPlayText(segs, { mode: "repeat", limit: { kind: "time", n: 20 } }).timeSec,
      filter: m.buildPlayText(segs, { mode: "repeat", limit: { kind: "words", n: 4 }, filter: "^[ae]$" }).text,
      bad: m.buildPlayText(segs, { mode: "repeat", filter: "(" }).error,
      none: m.buildPlayText(segs, { mode: "repeat", filter: "zzz" }).words,
    };
  });
  chk(r.repeat === "a b c d e a b", "M. repeat: in order, looping", r.repeat);
  chk(r.shuffle === "abcde", "M. shuffle: every word exactly once", r.shuffle);
  chk(r.random.length === 30 && r.random.every((w) => "abcde".includes(w)), "M. random: the asked number of words, all from the text");
  chk(r.sections === "a b c" && r.time === 20, "M. limits: by sections takes the first n; by time hands the clock to the engine");
  chk(r.filter === "a e a e" && r.none === 0, "M. filter: only matching words are used", r.filter);
  chk(typeof r.bad === "string" && /not a valid pattern/.test(r.bad) && !/regular expression/i.test(r.bad), "M. an invalid pattern is reported plainly, not thrown", String(r.bad));
}
/* Since release 191 a first visit to Your texts stores nothing, so the
   form is tried on a text saved here. */
await page.evaluate(async () => {
  const ct = await import("/assets/js/engine/custom-text.js");
  await ct.saveText({ title: "Word test", raw: "The quick brown fox jumps over the lazy dog. A small cat naps while every eager otter swims under seven bridges. Many happy rabbits gather fresh clover beside quiet water, and later they rest." });
});
await page.goto(BASE + "/texts/");
{
  /* Word test is a row of Ways to type on the text's own page (release 491). */
  await seen(".saved-item__link", { timeout: 15000 });
  await page.click(".saved-item__link");
  await seen("#tp-way-words", { timeout: 15000 });
  await page.click("#tp-way-words");
  await page.fill('[data-play="filter"]', "(");
  await page.click('[data-play="start"]');
  await seen('[data-play="error"]:not([hidden])');
  chk(/not a valid pattern/.test(await page.textContent('[data-play="error"]')) && page.url().includes("/texts/text/"),
    "M. the form shows the error for an invalid pattern and goes nowhere");
  await page.fill('[data-play="filter"]', "^[A-Za-z]{4,}$");
  await page.selectOption('[data-play="mode"]', "shuffle");
  await page.fill('[data-play="n"]', "15");
  await page.click('[data-play="start"]');
  await page.waitForURL(/cm=1/);
  await until(() => window.__tt && window.__tt.target && window.__tt.target.split(" ").length === 15);
  const ws = (await target()).split(" ");
  chk(ws.every((w) => /^[A-Za-z]{4,}$/.test(w)), "M. the run is 15 words of the text, every one matching the filter", ws.slice(0, 5).join(" "));
  chk(!page.url().includes("%5E") && !page.url().includes("^"), "M. the filter is not in the practice URL");
  chk(await eng("e.mode") === "custom", "M. and it is still a custom-text run as far as privacy rules go");
}

// ================================================================== N
console.log("\nN. the share mask");
{
  const r = await page.evaluate(async () => {
    const c = await import("/assets/js/share/codec.js");
    return { old: c.prefsFromMask(21), word: c.prefsMask({ stopOnError: "word" }), off: c.prefsMask({ stopOnError: "off" }),
      letter: c.prefsMask({ stopOnError: "letter" }), bool: c.prefsMask({ stopOnError: true }),
      wide: c.prefsMask({ lazyMode: true, strictSpace: true }), n: c.PREF_BITS.length };
  });
  chk(r.old.stopOnError && r.old.forgiveErrors && r.old.skipPunctuation && !r.old.spaceSkipsWords && r.old.lazyMode === false && r.old.strictSpace === false,
    "N. a mask from before this change decodes to the same five answers, new settings off");
  chk(r.word === 0 && r.off === 0 && r.letter === 1 && r.bool === 1, "N. stop on error is the bit for letter only (word and off are not)", JSON.stringify(r));
  chk(r.wide === 96 && r.n === 8, "N. lazy mode and strict space are bits 32 and 64; eight settings in all, quick end off the eighth (release 11)");
}

// ================================================================== O
console.log("\nO. settings");
await open(WORDS, { stopOnError: true });
await page.goto(BASE + "/settings/");
/* Settings fills in and wires its controls after the module loads;
   the changed count comes last. */
await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
{
  await seen("#test-behaviour");
  /* Since the settings redesign of 1 November 2026 the old Test behavior
     card is the Typing test category: its rules are groups in it, and
     the card's address, #test-behaviour, is its Mistakes group, so the
     guide's links still land on Stop on error. */
  chk(await page.$$eval("#typing-test h2", (h) => h.length === 1 && h[0].textContent.trim() === "Typing test")
    && await page.$$eval("#typing-test #test-behaviour #pref-stopOnErrorMode, #typing-test #pref-difficulty, #typing-test #pref-minAcc", (els) => els.length === 3),
    "O. one Typing test category holds the test rules, and #test-behaviour is in it");
  chk(await page.inputValue("#pref-stopOnErrorMode") === "letter" && await page.isChecked("#pref-stopOnError"),
    "O. an old boolean true shows as Letter in the select and as on in the old switch");
  await page.selectOption("#pref-stopOnErrorMode", "word");
  await page.selectOption("#pref-difficulty", "expert");
  await page.fill("#pref-minAcc", "95");
  await page.dispatchEvent("#pref-minAcc", "change");
  const p = await page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences);
  chk(p.stopOnError === "word" && p.difficulty === "expert" && p.minAcc === 95, "O. the controls write the profile", JSON.stringify([p.stopOnError, p.difficulty, p.minAcc]));
  chk(!(await page.isChecked("#pref-stopOnError")), "O. and the old switch follows the select (word is not letter)");
}
/* Settings opened over the test (Customize, in Test rules, opens it at
   Typing test): the same fields, the same runs. The rules have one
   home, so they are set there (plans/quiet.md, S7). */
await open(WORDS);
{
  await openOptions(page);
  await page.click("#tt-rules");
  await seen("#tt-rules-dialog[open]");
  await page.click("#tt-rules-customize");
  await page.waitForSelector("dialog[open] #pref-stopOnErrorMode", { state: "attached", timeout: 15000 });
  await page.waitForFunction(() => !!document.querySelector("dialog[open] #settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  await page.selectOption("dialog[open] #pref-stopOnErrorMode", "letter", { force: true });
  await page.selectOption("dialog[open] #pref-confidenceMode", "max", { force: true });
  await page.keyboard.press("Escape");
  await until(() => window.__tt && window.__tt.freedom === false);
  const p = await page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences);
  chk(p.stopOnError === "letter" && p.confidenceMode === "max", "O. Settings, opened from Test rules over the test, writes the fields, and the test takes them when it closes", JSON.stringify([p.stopOnError, p.confidenceMode]));
  const t = await target();
  await type(wrongFor(t[0]));
  chk(await eng("e.cursor") === 0 && await eng("e.errors") === 1, "O. letter, chosen there: the caret waits for the right key, as in B");
  await type(t[0] + t[1]);
  await page.keyboard.press("Backspace");
  chk(await eng("e.confidenceMode") === "max" && await eng("e.cursor") === 2, "O. no backspace, chosen there: backspace does nothing, as in E");
}

// ================================================================== P
console.log("\nP. what sets a best");
{
  /* A fresh profile, so the first run's best is this section's. Keys
     at 75 ms, about 160 wpm: a run typed faster than 285 wpm is flagged
     and sets no best for that reason alone. */
  await page.goto(BASE + "/privacy/");
  await page.evaluate(() => localStorage.clear());
  const SLOW = 75;
  const lastRun = () => page.evaluate(async () => {
    const s = ((await import("/assets/js/profiles.js")).getActive().sessions || [])[0];
    return s ? { id: s.id, mode: s.mode, noBest: s.noBest || null } : null;
  });
  const bests = () => page.evaluate(async () => {
    const p = (await import("/assets/js/profiles.js")).getActive();
    const lt = p.lifetime || {};
    return JSON.stringify({ tests: p.testBests || null, modes: p.modeBests || null, best: lt.bestTestWpm || lt.bestWpm || 0 });
  });
  const line = () => page.evaluate(() => {
    const el = document.getElementById("tt-no-best");
    return el ? `${el.dataset.reason}|${el.textContent.trim()}` : null;
  });
  const badge = () => page.evaluate(() => { const b = document.querySelector("#tt-results .results__pr"); return b ? b.textContent.trim() : ""; });
  const settle = async () => { await card(); await page.waitForTimeout(150); };

  // A test typed to its end sets a best: the control.
  await open(WORDS);
  let t = await target();
  let ws = t.split(" ");
  await type(ws.slice(0, 3).join(" ") + " " + wrongFor(ws[3][0]), SLOW);
  await page.keyboard.press("Backspace");
  await type(ws.slice(3).join(" "), SLOW);
  await settle();
  let r = await lastRun();
  chk(!!r && r.mode === "words" && r.noBest === null, "P. a 10-word test typed to its end counts", JSON.stringify(r));
  chk(await badge() === "Your first result", "P. and the card says it is the first result of its setup", await badge());
  chk(await line() === null && !(await page.$("#tt-results .results__sub")), "P. with no line above the numbers: a run that counts needs none");
  const set = await bests();
  chk(set !== JSON.stringify({ tests: null, modes: null, best: 0 }) && JSON.parse(set).best > 0, "P. and the profile holds the best", set);

  // Practice my mistakes: practice, though it runs as a word test.
  await seen("#tt-practice-missed");
  await page.click("#tt-practice-missed");
  await until((old) => window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", t);
  await type(await target(), SLOW);
  await settle();
  r = await lastRun();
  chk(!!r && r.mode === "words" && r.noBest === "practice", "P. Practice my mistakes is saved as practice", JSON.stringify(r));
  chk(await line() === null && await badge() === "" && await bests() === set, "P. it sets no best, and the card keeps its own words", await line());

  // Repeat: the same words again.
  await open(WORDS);
  t = await target();
  await type(t, SLOW);
  await settle();
  const afterFresh = await bests();
  await seen("#tt-repeat");
  await page.click("#tt-repeat");
  await seen('#tt-stage[data-state="ready"]');
  chk(await target() === t, "P. Repeat brings back the same words");
  await type(t, 40);
  await settle();
  r = await lastRun();
  chk(!!r && r.noBest === "repeat", "P. a Repeat is saved and marked as the same words again", JSON.stringify(r));
  chk(await bests() === afterFresh && await badge() === "", "P. it sets no best, however fast", await bests());
  chk(/^repeat\|Saved\. The same words again, so this run sets no best\. Start a new test to set one\.$/.test(String(await line())), "P. and the card says why, and what to do", await line());

  // An early end: saved at 20 keys and 5 seconds, as before, with no best.
  await open("/practice/?mode=time&duration=30");
  let before = await sessions();
  let bb = await bests();
  await type((await target()).slice(0, 26), 240);
  await page.keyboard.press("Escape");
  await settle();
  r = await lastRun();
  chk(await sessions() === before + 1 && !!r && r.noBest === "early", "P. a test ended early after 26 keys and 6 seconds is saved, marked as ended early", JSON.stringify(r));
  chk(await bests() === bb && await badge() === "", "P. it sets no best, not even for its length", await bests());
  chk(/^early\|Saved\. Ended early, so this run sets no best\. Finish a test to set one\.$/.test(String(await line())), "P. and the card says why", await line());

  // A pause.
  await open(WORDS);
  t = await target();
  ws = t.split(" ");
  bb = await bests();
  await type(ws[0] + " ", SLOW);
  await page.waitForTimeout(600);
  await page.evaluate(() => window.ttPause());
  await page.waitForTimeout(400);
  const paused = await eng("!!e._pauseAt");
  await type(ws.slice(1).join(" "), SLOW);
  await settle();
  r = await lastRun();
  chk(paused && !!r && r.noBest === "paused", "P. a test paused on the way is saved, marked as paused", JSON.stringify({ paused, r }));
  chk(await bests() === bb && /^paused\|Saved\. Paused, so this run sets no best\./.test(String(await line())), "P. it sets no best, and the card says why", await line());

  // Idle at the end of a timed test.
  await open("/practice/?mode=time&duration=15");
  bb = await bests();
  await type((await target()).split(" ").slice(0, 4).join(" ") + " ", SLOW);
  await seen("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
  await page.waitForTimeout(200);
  r = await lastRun();
  const idle = String(await line());
  const quiet = Number((/last (\d+) seconds/.exec(idle) || [])[1]);
  chk(!!r && r.noBest === "idle", "P. a timed test with no key in its last 5 seconds is saved, marked as idle", JSON.stringify(r));
  chk(await bests() === bb && /^idle\|Saved\. No key in the last \d+ seconds, so this run sets no best\./.test(idle) && quiet >= 5 && quiet <= 15, "P. it sets no best, and the card shows how long the keyboard was quiet", idle);

  // Under the floor: fewer than 10 words.
  await open("/practice/?mode=words&words=7");
  bb = await bests();
  await type(await target(), SLOW);
  await settle();
  r = await lastRun();
  chk(!!r && r.noBest === "short" && await bests() === bb, "P. a 7-word test typed to its end sets no best", JSON.stringify(r));
  chk(/^short\|Saved\. Fewer than 10 words, so this run sets no best\. Choose 10 words or more to set one\.$/.test(String(await line())), "P. and the card says what length would", await line());
  const rules = await page.evaluate(async () => {
    const m = await import("/assets/js/engine/test-rules.js");
    return [m.noBestReason({ mode: "time", duration: 10 }), m.noBestReason({ mode: "time", duration: 15 }), m.noBestReason({ mode: "quote", target: "Brief." }), m.noBestReason({ mode: "zen" })];
  });
  chk(JSON.stringify(rules) === JSON.stringify(["short", null, null, "practice"]), "P. the floor: 15 seconds for a timed test, none for a quote; zen is practice", JSON.stringify(rules));

  // A challenge is practice, whatever kind of run it is.
  await open("/practice/?challenge=numbers-alphabet");
  bb = await bests();
  await type(await target(), SLOW);
  await settle();
  r = await lastRun();
  chk(!!r && r.mode === "words" && r.noBest === "practice" && await bests() === bb && await line() === null, "P. a challenge typed to its end sets no test best", JSON.stringify(r));

  // The setup, kept with the run and said on the card.
  await open(WORDS, { forgiveErrors: true }, { punctuation: true });
  await type(await target(), SLOW);
  await settle();
  const kept = await page.evaluate(async () => { const s = ((await import("/assets/js/profiles.js")).getActive().sessions || [])[0] || {}; return { extras: s.extras || null, rule: s.rule || null }; });
  chk(kept.extras === "p" && kept.rule === "assisted", "P. a run keeps its extras and its rule level", JSON.stringify(kept));
  chk(await page.textContent("#tt-setup-line") === "10 words · English 1k · punctuation · assisted", "P. and the card says its setup in words", await page.textContent("#tt-setup-line"));
  await open(WORDS, { difficulty: "expert" });
  await type(await target(), SLOW);
  await settle();
  chk(await page.textContent("#tt-setup-line") === "10 words · English 1k · expert", "P. a harder rule level is said too", await page.textContent("#tt-setup-line"));

  // A word test longer than its list still gets every word it asks for.
  // English 1k holds 1,000 words since 2026-11-02 (824 before), so the test asks for 1,500.
  await open("/practice/?mode=words&words=1500");
  const long = (await target()).split(" ");
  const kinds = new Set(long).size;
  chk(long.length === 1500 && kinds < 1500 && long.every((w, i) => i === 0 || w !== long[i - 1]),
    "P. a 1,500-word test on English 1k, a shorter list, has all 1,500 words, the list shuffled again, never a word twice in a row", `${long.length} words, ${kinds} different`);
  chk(await page.textContent('#tt-live [data-live="time"]') === "1500", "P. and the counter says 1,500 words left", await page.textContent('#tt-live [data-live="time"]'));

  // Zen: practice by its mode, and nothing extra stored on the run.
  await open("/practice/?mode=zen");
  bb = await bests();
  await type((await target()).slice(0, 26), 240);
  await page.keyboard.press("Escape");
  await settle();
  r = await lastRun();
  chk(!!r && r.mode === "zen" && r.noBest === null && await bests() === bb && await line() === null, "P. zen is saved as practice and sets no best", JSON.stringify(r));
}

// ================================================================== Q
console.log("\nQ. a best for each quote");
{
  await page.goto(BASE + "/privacy/");
  await page.evaluate(() => localStorage.clear());
  const QUOTE = "/practice/?mode=quote&qid=q-emerson-friend";
  const QKEY = "qid:q-emerson-friend|standard|qwerty";
  const LKEY = "quote:short|-|-|standard|qwerty";
  const tb = () => page.evaluate(async () => JSON.parse(JSON.stringify((await import("/assets/js/profiles.js")).getActive().testBests || {})));
  const lastRun = () => page.evaluate(async () => {
    const s = ((await import("/assets/js/profiles.js")).getActive().sessions || [])[0];
    return s ? { mode: s.mode, wpm: s.wpm, noBest: s.noBest || null } : null;
  });
  const note = () => page.evaluate(() => {
    const el = document.getElementById("tt-quote-best");
    return el ? `${el.dataset.new}|${el.textContent.trim()}` : null;
  });
  const noBestLine = () => page.evaluate(() => { const el = document.getElementById("tt-no-best"); return el ? `${el.dataset.reason}|${el.textContent.trim()}` : null; });
  const settle = async () => { await card(); await page.waitForTimeout(150); };

  // A counted quote test: both bests.
  await open(QUOTE);
  const t = await target();
  chk(t === "The only way to have a friend is to be one.", "Q. the quote is pinned by its id", t);
  await type(t, 75);
  await settle();
  let b = await tb();
  let r = await lastRun();
  chk(!!b[LKEY] && !!b[QKEY] && b[QKEY].wpm === r.wpm && b[LKEY].wpm === r.wpm, "Q. a counted quote test sets its length's best and the quote's own", JSON.stringify(Object.keys(b)));
  chk(b[QKEY] && b[QKEY].t === "The only way to have a..." && b[QKEY].by === "Ralph Waldo Emerson", "Q. the quote's best keeps its first words and its author", JSON.stringify(b[QKEY]));
  /* The card shows the speed it measured, to two places (release 257); the
     record keeps one decimal, so the two can differ by up to 0.05. */
  const shown1 = await page.evaluate(() => (document.querySelector(".results__title-num") || {}).textContent || "");
  chk(await note() === `true|A new best on this quote: ${shown1} wpm.` && /^\d+\.\d\d$/.test(shown1) && Math.abs(Number(shown1) - r.wpm) <= 0.05, "Q. the card says it is a new best on this quote, to two places", `${await note()} / ${shown1}`);
  const first = b;

  // A Repeat, faster (60 ms a key, about 200 wpm, under the 285 wpm
  // that flags a run): the quote's own best moves, its length's does not.
  await seen("#tt-repeat");
  await page.click("#tt-repeat");
  await seen('#tt-stage[data-state="ready"]');
  await type(t, 60);
  await settle();
  b = await tb();
  r = await lastRun();
  chk(!!r && r.noBest === "repeat", "Q. a Repeat of the quote is marked as the same words again", JSON.stringify(r));
  const lifetime = await page.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive().lifetime || {}).bestTestWpm || 0);
  chk(JSON.stringify(b[LKEY]) === JSON.stringify(first[LKEY]) && lifetime === first[LKEY].wpm, "Q. it sets no best for the quote's length, nor the lifetime best", JSON.stringify([b[LKEY], lifetime]));
  chk(b[QKEY] && b[QKEY].wpm === r.wpm && r.wpm > first[QKEY].wpm, "Q. but it does set the quote's own best, being faster", `${first[QKEY] && first[QKEY].wpm} -> ${b[QKEY] && b[QKEY].wpm}`);
  /* The card's own speed, not the record's: the record keeps one
     decimal (189.5) and the card rounds the speed it measured (189.47),
     so rounding the record again can land one higher. */
  const shown = await page.evaluate(() => (document.querySelector(".results__title-num") || {}).textContent || "");
  chk(await note() === `true|A new best on this quote: ${shown} wpm.` && Math.abs(Number(shown) - r.wpm) <= 0.5, "Q. and the card says so, with the card's speed", `${await note()} / ${shown}`);
  chk(await noBestLine() === "repeat|Saved. The same quote again, so this run sets no best for its length. It still counts for this quote's own best.", "Q. the no-best line says which best a Repeat still counts for", await noBestLine());
  const fast = b[QKEY];

  // A slower Repeat: nothing moves, and the card names the best to beat.
  await page.click("#tt-repeat");
  await seen('#tt-stage[data-state="ready"]');
  await type(t, 110);
  await settle();
  b = await tb();
  chk(JSON.stringify(b[QKEY]) === JSON.stringify(fast), "Q. a slower Repeat leaves the quote's best alone", JSON.stringify(b[QKEY]));
  const beat = /^false\|Your best on this quote: (\d+\.\d\d) wpm\.$/.exec(await note());
  chk(!!beat && Math.abs(Number(beat[1]) - fast.wpm) <= 0.05, "Q. and the card names the best to beat, to two places", `${await note()} / stored ${fast.wpm}`);

  // An assisted run: the same quote keeps a best of its own under those rules.
  await open(QUOTE, { forgiveErrors: true });
  await type(t, 110);
  await settle();
  b = await tb();
  chk(!!b["qid:q-emerson-friend|assisted|qwerty"] && JSON.stringify(b[QKEY]) === JSON.stringify(fast), "Q. an assisted run sets the quote's assisted best and leaves the standard one", JSON.stringify(Object.keys(b)));

  // Not a quote of the site's, or not counted: no quote best.
  const keys = await page.evaluate(async () => {
    const m = await import("/assets/js/engine/test-rules.js");
    return [
      m.quoteBestKey({ id: "q-emerson-friend", rule: "expert", layout: "colemak" }),
      m.quoteBestKey({ id: "two words" }), m.quoteBestKey({ id: "a|b" }), m.quoteBestKey({ id: "" }),
      JSON.stringify(m.parseQuoteKey("qid:q-emerson-friend|standard|qwerty")),
      m.parseTestKey("qid:q-emerson-friend|standard|qwerty"), m.parseQuoteKey("quote:short|-|-|standard|qwerty"),
      m.countsForQuoteBest({ mode: "quote" }, "repeat"), m.countsForQuoteBest({ mode: "quote" }, "early"),
      m.countsForQuoteBest({ mode: "quote", suspect: true }, null), m.countsForQuoteBest({ mode: "words" }, null),
    ];
  });
  chk(JSON.stringify(keys) === JSON.stringify([
    "qid:q-emerson-friend|expert|colemak", null, null, null,
    JSON.stringify({ id: "q-emerson-friend", rule: "standard", layout: "qwerty" }),
    null, null, true, false, false, false,
  ]), "Q. the key: one id, one rule level, one layout; an early end, a flagged run or a word test sets no quote best", JSON.stringify(keys));
}

await browser.close();
if (server) server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
