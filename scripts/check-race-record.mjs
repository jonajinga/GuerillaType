/* The record, a ghost of Typing Race (plans/games.md, G15; games/race-record.js,
   race.js, race-look.js; workers/api/src/live/record.ts, whose own tests hold
   who may be raced).

   Node half:
     A. The end card's drawing of a recorded ghost: its own line, slips and
        all, and how far apart the two were, at a win and at a loss.
   Browser half, with BASE_URL, against a stand-in service:
     B. Without accounts nothing of it is on the page, in the guide, on the
        privacy page, or in the search, and its address opens the first ghost.
     C. With accounts the ghost stands where the log's cursor stood at each
        moment, the going back after a slip included, and never goes on past it.
     D. It is named: Recording, the codename and the speed, while racing and
        on the end card; "yours" and "a racer" where that is so; the name is
        written as text; and nothing is cut off at 390 px.
     E. A win and a loss say so, the win is kept under its own key and leaves
        the speed of Your best alone, and nothing is sent to a board.
     F. No record, a refused network and a service that cannot be reached
        each say so on the start screen, with Your best chosen, or the 40 wpm
        ghost before a first win, and the next round starts.
     G. The text just raced is named to the service, so the next is another.
   SHOTS=dir keeps the pictures. */
import { chase } from "../src/assets/js/games/race-look.js";
import { MARK_BACKSPACE, encodeLog, toBase64Url } from "../src/assets/js/share/codec.js";
import { chromium } from "./lib/gate-browser.mjs";

let passed = 0, failed = 0;
const chk = (ok, what, seen = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}${!ok && seen !== "" ? `: ${seen}` : ""}`); };

/* A run a person could have typed: `gap` ms a key, and a slip put right
   after every twentieth letter. */
const TEXT = "It is not that I'm so smart; it's just that I stay with problems longer. Try again.";
function keysOf(text, gap) {
  const out = [];
  [...text].forEach((c, i) => {
    if (i && i % 20 === 0) out.push(["x", gap], [MARK_BACKSPACE, gap * 2]);
    out.push([c, i ? gap + (i % 3) * 10 : 0]);
  });
  return out;
}
const typed = (text, gap) => toBase64Url(encodeLog(keysOf(text, gap), { quantum: 1 }));
/* Where that run's cursor stood at `ms`, worked out here from its keys. */
function stood(text, gap, ms) {
  let t = 0, at = 0;
  for (const [key, wait] of keysOf(text, gap)) { t += wait; if (t > ms) break; at += key === MARK_BACKSPACE ? -1 : 1; }
  return at;
}

{
  const N = 100, run = Array.from({ length: 101 }, (_, i) => [i * 100, i > 49 && i < 55 ? 44 : i]);
  const mine = (ms) => Array.from({ length: 100 }, (_, i) => [((i + 1) * ms) / 100, i + 1]);
  const won = chase({ places: mine(8000), ms: 8000, N, ghost: run, rival: "the record", won: true });
  chk(won.line === "2.0 seconds ahead" && won.say === "Your place in the race and the record's, start to end. You finished 2.0 seconds ahead of the record.", "A. a win over a recorded ghost", won.say);
  const lost = chase({ places: mine(20000).slice(0, 50), ms: 10000, N, ghost: run, rival: "the record" });
  chk(lost.line === "50 characters behind" && lost.say.endsWith("You were 50 characters behind the record at the end."), "A. a loss to one", lost.say);
  chk(won.ghost.some(([, y], i) => i && y < won.ghost[i - 1][1]) && won.ghost.every(([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1) && won.ghost.at(-1)[1] === 0.8, "A. the ghost's line is its own, with its going back, inside the drawing", JSON.stringify(won.ghost.slice(-3)));
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log(`\n${passed} passed, ${failed} failed (no BASE_URL: the browser half was not run)`); process.exit(failed ? 1 : 0); }
const html = await (await fetch(`${B}/practice/race/`)).text();
const tagOf = (/<meta[^>]*gt-api[^>]*>/.exec(html) || [""])[0];
const API = ((/content="?([^"\s>]+)/.exec(tagOf) || [])[1] || "").replace(/\/$/, "");
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
const VIEWS = [{ name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, { name: "computer", viewport: { width: 1440, height: 900 } }];
const guide = await (await fetch(`${B}/guide/typing-race/`)).text(), privacy = await (await fetch(`${B}/privacy/`)).text(), found = await (await fetch(`${B}/data/search-pages.json`).catch(() => ({ text: () => "" }))).text();

async function open(view, { extra = {}, answer = null, path = "/practice/race/?mode=record", scheme = "light" } = {}) {
  const ctx = await browser.newContext({ ...view, deviceScaleFactor: process.env.SHOTS ? 2 : 1, serviceWorkers: "block", colorScheme: scheme });
  const p = await ctx.newPage();
  p.errors = []; p.asked = []; p.sent = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  if (API) await p.route(`${API}/**`, async (rt) => {
    const rq = rt.request(), path_ = new URL(rq.url()).pathname;
    const headers = { "Access-Control-Allow-Origin": new URL(B).origin, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" };
    if (rq.method() === "OPTIONS") return rt.fulfill({ status: 204, headers });
    if (path_ !== "/live/record") { p.sent.push(`${rq.method()} ${path_}`); return rt.fulfill({ status: 401, headers, contentType: "application/json", body: `{"error":"unauthenticated"}` }); }
    p.asked.push(JSON.parse(rq.postData() || "{}"));
    const a = typeof answer === "function" ? answer(p.asked.length) : answer;
    if (a === "gone") return rt.abort();
    return rt.fulfill({ status: a.status || 200, headers, contentType: "application/json", body: JSON.stringify(a.body) });
  });
  await p.goto(`${B}/practice/race/`, { waitUntil: "load" });
  await p.evaluate(async (more) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { Object.assign(x, more); return x; }); }, extra);
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 10000 });
  return { ctx, p };
}
const press = (p, view, sel) => (view.hasTouch ? p.tap(sel) : p.click(sel));
const state = (p, s, ms = 20000) => p.waitForFunction((x) => window.__ttGame.state === x, s, { timeout: ms }).then(() => true, () => false);
const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
const shot = async (p, name) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${name}.png` }); };
const record = (gap, more = {}) => ({ body: { key: "t0000000a", text: TEXT, rec: { handle: "BrassKestrel482", wpm: 96.41, ms: 9000, log: typed(TEXT, gap), mine: false, ...more } } });
/* Every word on the screen whole: no box narrower than its text. */
const cut = (p, sel) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (e.scrollWidth > e.clientWidth + 1 || r.left < -1 || r.right > innerWidth + 1); }).map((e) => e.textContent.trim().slice(0, 50)), sel);

if (!API) {
  const { ctx, p } = await open(VIEWS[0]);
  const s = await p.evaluate(() => ({ mode: window.__ttGame.mode, words: document.getElementById("gx-start").textContent }));
  chk(s.mode === "easy" && !/record/i.test(s.words.replace(/personal/gi, "")) && !html.includes("race-record"), "B. without accounts the page has no such ghost, and its address opens the first", s.mode);
  chk(!/The record/.test(guide) && !/<strong>The record\.<\/strong>/.test(privacy) && !/mode=record/.test(found), "B. nor do the guide, the privacy page and the search name it");
  chk(p.errors.length === 0, "B. no page error", p.errors.join(" | "));
  await ctx.close();
} else {
  chk(/The record/.test(guide) && /<strong>The record\.<\/strong>/.test(privacy), "B. with accounts the guide and the privacy page speak of it");
  const slow = record(260);
  for (const view of VIEWS) for (const scheme of ["light", "dark"]) {
    const tag = `${view.name}, ${scheme}`;
    const wins = { gameStats: { byMode: { "race-easy": { highScore: 45, rounds: 1, wins: 1 } } } };
    const { ctx, p } = await open(view, { answer: slow, extra: wins, scheme });
    await shot(p, `start-${view.name}-${scheme}`);
    await press(p, view, "#game-start");
    chk(await state(p, "play"), `C. ${tag}: the race begins`);
    /* The ghost against the log, over the start of the race. */
    const seen = [];
    for (let i = 0; i < 14; i++) { const s = await snap(p); seen.push([s.gameMs, s.ghostAt]); if (i < 9) await p.keyboard.type(TEXT[i]); await p.waitForTimeout(450); }
    const off = seen.filter(([t, at]) => at !== stood(TEXT, 260, t));
    chk(off.length === 0 && seen.at(-1)[1] > 12, `C. ${tag}: the ghost stands where the recording's cursor stood`, JSON.stringify(off.slice(0, 4)));
    const note = await p.evaluate(() => ({ text: document.querySelector(".gx-race__note").textContent, icon: !!document.querySelector(".gx-race__note svg"), other: window.__ttGame.snapshot().rival }));
    chk(note.text === "Recording: BrassKestrel482, 96.41 wpm" && note.icon && note.other === "the record", `D. ${tag}: the recording is named, with its speed`, JSON.stringify(note));
    const cuts = await cut(p, ".gx-race__note, .gx-stat__value, .gx-stat__label");
    chk(cuts.length === 0, `D. ${tag}: nothing is cut off while racing`, cuts.join(" | "));
    await shot(p, `race-${view.name}-${scheme}`);
    for (const c of TEXT.slice(9)) await p.keyboard.type(c);
    chk(await state(p, "end"), `E. ${tag}: the last letter ends it`);
    const e = await p.evaluate(async () => {
      const { getActive } = await import("/assets/js/profiles.js"), { bestWin } = await import("/assets/js/games/race.js");
      const by = getActive().gameStats.byMode;
      return { title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, who: document.querySelector(".gx-chase__who--ghost").textContent, whose: document.querySelector(".gx-race__whose").textContent, say: document.querySelector(".gx-chase__svg").getAttribute("aria-label"), kept: by["race-record"], best: bestWin(), board: (document.getElementById("gx-end-board") || {}).textContent || "" };
    });
    chk(/New personal best|You beat the record/.test(e.title) && e.kept && e.kept.wins === 1 && e.kept.highScore > 0, `E. ${tag}: the win is kept under a key of its own`, JSON.stringify(e.kept));
    chk(e.best === 45, `E. ${tag}: and leaves the speed of Your best alone`, String(e.best));
    chk(/The record96\.41 wpm/.test(e.stats) && e.whose === "Recording: BrassKestrel482" && e.who === "The record" && /ahead of the record/.test(e.say), `D. ${tag}: the end card names the recording`, `${e.stats} ${e.whose} ${e.who} ${e.say}`);
    chk((await cut(p, ".gx-end__stat dd, .gx-end__title, .gx-strip__cap span, .gx-race__whose")).length === 0, `D. ${tag}: nothing is cut off on the end card`);
    chk(e.board === "" && !p.sent.some((x) => /\/lb\//.test(x)), `E. ${tag}: nothing is posted`, p.sent.join(" "));
    await p.waitForTimeout(1200);
    await shot(p, `end-${view.name}-${scheme}`);
    const go = await p.evaluate(() => { const r = document.getElementById("gx-again").getBoundingClientRect(); const bar = document.querySelector(".tab-bar"); const b = bar && getComputedStyle(bar).display !== "none" ? bar.getBoundingClientRect() : null; return r.bottom <= (b && b.height ? b.top : innerHeight); });
    chk(go, `E. ${tag}: Play again is on the first screen`);
    /* G: once more, and the text just raced is named. */
    await press(p, view, "#gx-again");
    await state(p, "count");
    chk(p.asked.length === 2 && !p.asked[0].not && JSON.stringify(p.asked[1].not) === '["t0000000a"]', `G. ${tag}: the next asks for another text`, JSON.stringify(p.asked));
    chk(p.errors.length === 0, `C. ${tag}: no page error`, p.errors.join(" | "));
    await ctx.close();
  }
  /* Six ghosts on the narrowest phone. */
  {
    const { ctx, p } = await open({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }, { answer: slow });
    await p.click('[data-gx-fold="gx-modes"]');
    const bad = await cut(p, ".gx-mode, .gx-mode__label");
    chk(bad.length === 0 && (await p.evaluate(() => document.documentElement.scrollWidth)) <= 320, "D. at 320 px every speed's picture holds its words", bad.join(" | "));
    await shot(p, "start-320");
    await ctx.close();
  }
  /* A loss, and the names that are not a codename. */
  for (const [more, name] of [[{ mine: true }, "yours"], [{ handle: null }, "a racer"], [{ handle: "<b>Odd</b>" }, "<b>Odd</b>"]]) {
    const { ctx, p } = await open(VIEWS[1], { answer: record(25, more) });
    await press(p, VIEWS[1], "#game-start");
    await state(p, "play");
    const note = await p.evaluate(() => document.querySelector(".gx-race__note").textContent);
    await p.keyboard.type(TEXT.slice(0, 12), { delay: 20 });
    await state(p, "end");
    const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, whose: document.querySelector(".gx-race__whose").textContent }));
    chk(note.includes(`Recording: ${name},`) && e.title === "The record stands" && e.stats.includes("96.41 wpm") && e.whose === `Recording: ${name}`, `D. a loss to a run that is ${name}`, `${note} / ${e.title} / ${e.stats}`);
    await ctx.close();
  }
  /* No race to give. */
  const none = { body: { key: null, text: null, rec: null } }, won = { gameStats: { byMode: { "race-easy": { highScore: 45, rounds: 1, wins: 1 } } } };
  for (const [what, answer, extra, mode, line] of [
    ["no record", none, won, "best", "No text has a record to race just now. Your best is chosen instead."],
    ["no record and no win yet", none, {}, "easy", "No text has a record to race just now. The toad is chosen instead."],
    ["a network at its limit", { status: 429, body: { error: "guest_limit", message: "x" } }, won, "best", "This network has raced the record as often as it may today without an account. Your best is chosen instead."],
    ["no answer", "gone", won, "best", "The record could not be reached. Your best is chosen instead."],
    ["a log that cannot be played", record(200, { log: "AAAA" }), won, "best", "The record could not be reached. Your best is chosen instead."],
  ]) for (const view of VIEWS) {
    const { ctx, p } = await open(view, { answer, extra });
    await press(p, view, "#game-start");
    await p.waitForFunction(() => !document.getElementById("gx-mode-line").hidden, null, { timeout: 12000 }).catch(() => {});
    const s = await p.evaluate(() => ({ state: window.__ttGame.state, mode: window.__ttGame.mode, line: document.getElementById("gx-mode-line").textContent, start: !document.getElementById("gx-start").hidden && document.getElementById("gx-arena").hidden, lock: document.documentElement.classList.contains("gx-lock"), focus: document.activeElement.id, ready: !document.getElementById("game-start").disabled }));
    chk(s.state === "start" && s.start && !s.lock && s.mode === mode && s.line === line && s.focus === "game-start" && s.ready, `F. ${what} (${view.name}): the start screen says so, and another ghost is chosen`, JSON.stringify(s));
    if (what === "no record") await shot(p, `none-${view.name}`);
    await press(p, view, "#game-start");
    chk(await state(p, "play") && (await snap(p)).ghostWpm === (mode === "best" ? 45 : 40), `F. ${what} (${view.name}): and it starts`);
    chk(p.errors.length === 0, `F. ${what} (${view.name}): no page error`, p.errors.join(" | "));
    await ctx.close();
  }
}
await browser.close();
console.log(`\n${passed} passed, ${failed} failed (${API ? "with" : "without"} accounts)`);
process.exit(failed ? 1 : 0);
