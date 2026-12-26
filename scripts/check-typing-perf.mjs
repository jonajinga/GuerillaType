/* Typing-surface performance + correctness guard.

   Two things are checked, both in a real browser:

   1. CORRECTNESS — after typing N chars the caret must sit on the char
      the engine thinks is current. This is ground truth measured live
      via getBoundingClientRect, so it catches the position cache in
      renderer.js drifting out of sync with the real layout.

   2. LATENCY — how long the keydown handler blocks for. The renderer
      used to call getBoundingClientRect two or three times per press
      right after mutating classes, forcing a synchronous layout on
      every keystroke. Handler time is where that cost landed, so it is
      the number that must not regress.

   A case over its limit is run twice more and judged by the middle of the
   three, all printed. More than five such cases fail the gate
   (lib/second-look.mjs). What is not a time, such as a layout read or the
   cursor's place, must be right in every run.

   Usage:  node scripts/check-typing-perf.mjs
           BASE_URL=http://localhost:8765 node scripts/check-typing-perf.mjs
*/
import { chromium } from "./lib/gate-browser.mjs";
import { SECOND_LOOKS, looksAt, middle } from "./lib/second-look.mjs";

const BASE = process.env.BASE_URL || "http://localhost:8765";

// p99 budget for the keydown handler, in ms. One 120Hz frame is 8.3ms
// and the handler is only part of a frame's work, so 4ms is a deliberately
// tight ceiling that still leaves headroom on slow CI hardware.
const P99_BUDGET_MS = Number(process.env.TYPING_P99_BUDGET || 4);
const TEXT_BUDGET_MS = 10;

/* A picture story (story/player.js): the cursor here, and its time at the end. */
const STORY = "/picture-stories/play/?s=crow", TUNE = "/courses/unit/?c=music&u=1", ROUND = "/courses/unit/?c=music&u=5";

const CASES = [
  { name: "time  (scrolling branch)", url: "/practice/?mode=time&duration=60", type: 90 },
  { name: "words (scrolling branch)", url: "/practice/?mode=words&count=50",   type: 60 },
  { name: "quote (full branch)",      url: "/practice/?mode=quote",            type: 70 },
  { name: "tape  (tape branch)",      url: "/practice/?mode=tape",             type: 50 },
  { name: "zen   (appendText path)",  url: "/practice/?mode=zen",              type: 120 },
  { name: "story (picture answers)",  url: STORY,                              type: 200, open: "#story-go" },
];

const LONG_QUOTE = "/practice/?mode=quote&qid=p-bellamy-with-a-view-to-these-two-ends-the-in";

// The long-passage case is the real regression guard: the old code's cost
// grew with passage length, so a short test would hide a reintroduced bug.
const LONG_CASE = { name: "long passage (500+ chars)", url: "/practice/?mode=words&count=100", type: 300 };

function pct(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}

/* In the page: how far the caret stands from where the next letter is typed.
   That is the letter's own leading edge. The break at the end of a line of
   verse, or of a paragraph, is a character that is typed and not drawn
   (.tt-char--paraspace, display:none): it has no box, and its rect is all
   zeros, which read as a caret hundreds of pixels off (December 22, 2026).
   There the caret belongs just after the last letter drawn before it, and
   is held to that as closely. */
function caretSpot() {
  const caret = document.querySelector(".tt-caret"), cont = document.querySelector(".tt-text");
  const chars = [...document.querySelectorAll(".tt-char")].filter((e) => !e.classList.contains("tt-char--extra"));
  let i = chars.findIndex((e) => !e.classList.contains("tt-char--correct") && !e.classList.contains("tt-char--incorrect"));
  if (i < 0) i = chars.length - 1;
  let at = i;
  while (at > 0 && !chars[at].getClientRects().length) at--;
  const cr = cont.getBoundingClientRect(), box = chars[at].getBoundingClientRect(), ca = caret.getBoundingClientRect();
  return {
    caretX: ca.left - cr.left, charX: (at === i ? box.left : box.right) - cr.left,
    caretY: ca.top - cr.top, charY: box.top - cr.top,
    tape: cont.classList.contains("tt-text--tape"), idx: i, unseen: at !== i,
  };
}

async function runCase(browser, c, { measureLatency = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  try {
    await page.goto(BASE + c.url, { waitUntil: "networkidle" });
    if (c.open) { await page.waitForSelector("#story[data-ready]", { timeout: 10000 }); await page.click(c.open); }
    await page.waitForSelector(".tt-char", { timeout: 10000 });
    await page.click(".tt-stage").catch(() => {});
    await page.waitForTimeout(300);

    if (measureLatency) {
      await page.evaluate(() => {
        window.__hs = [];
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) {
            if (e.name === "keydown") window.__hs.push(e.processingEnd - e.processingStart);
          }
        }).observe({ type: "event", durationThreshold: 0, buffered: true });
      });
    }

    const target = await page.$$eval(".tt-char", els =>
      els.slice(0, 600).map(e => e.classList.contains("tt-char--space") ? " " : e.textContent).join(""));
    for (const ch of target.slice(0, c.type)) {
      await page.keyboard.type(ch, { delay: 6 });
    }
    await page.waitForTimeout(400); // let tape interpolation settle

    const r = { ...await page.evaluate(caretSpot), hs: await page.evaluate(() => window.__hs || []) };
    return { ...r, errors };
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
let pass = 0, fail = 0;

console.log("the second look — how a time over its limit is judged");
{
  const take = async (list) => { const left = list.slice(); const got = await looksAt(async () => left.shift(), (x) => x > 4); return { runs: got.length, by: middle(got) }; };
  for (const [name, list, runs, by] of [
    ["a time within the limit is run once", [3.9, 9, 9], 1, 3.9],
    ["one stray of three passes", [6.2, 0.9, 1.1], 3, 1.1],
    ["two of three over the limit fail", [4.4, 1.0, 4.5], 3, 4.4],
  ]) {
    const r = await take(list), ok = r.runs === runs && r.by === by;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}  ${JSON.stringify(r)}`);
    ok ? pass++ : fail++;
  }
}

console.log("\ncorrectness — caret vs live glyph position");
for (const c of CASES) {
  try {
    const r = await runCase(browser, c);
    const dx = Math.abs(r.caretX - r.charX);
    const dy = r.caretY - r.charY;
    // Caret is a thin bar at the char's leading edge. 3px covers sub-pixel
    // rounding; Y allows for the caret variants' own em nudges. Tape drives
    // Y through its own interpolator, so only X is meaningful there.
    const ok = dx < 3 && (r.tape || Math.abs(dy) < 12) && r.errors.length === 0;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${c.name}  dx=${dx.toFixed(2)}px dy=${dy.toFixed(2)}px${r.errors.length ? "  errors=" + r.errors.join(" | ") : ""}`);
    ok ? pass++ : fail++;
  } catch (e) {
    console.log(`  FAIL  ${c.name}  ${e.message.split("\n")[0]}`);
    fail++;
  }
}

/* The end of every line of a quote in verse, where the next character is not
   drawn, and the first letter of the line after it. Then the measure itself:
   a caret put somewhere else at such a place must read as astray. */
console.log("\ncorrectness — the end of a line of verse");
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  try {
    await page.goto(`${BASE}/practice/?mode=quote&qid=q-johnson-eternities-before-the-first-born-day-or`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 10000 });
    const { text, breaks } = await page.evaluate(() => {
      const c = [...document.querySelectorAll(".tt-char")];
      return { text: c.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""), breaks: c.flatMap((x, i) => (x.getClientRects().length ? [] : [i])) };
    });
    const off = (r) => Math.abs(r.caretX - r.charX) >= 3 || Math.abs(r.caretY - r.charY) >= 12;
    let typed = 0, places = 0, astray = [], moved = [];
    const go = async (n) => { await page.keyboard.type(text.slice(typed, n), { delay: 6 }); typed = n; await page.waitForTimeout(400); return page.evaluate(caretSpot); };
    for (const b of breaks) {
      const end = await go(b);
      places++;
      if (!end.unseen || off(end)) astray.push(`before ${b}: ${JSON.stringify(end)}`);
      for (const [name, x, y] of [["10 px along", 10, 0], ["the page's left edge", -9999, 0], ["a line down", 0, 40]]) {
        const r = await page.evaluate(([src, dx, dy]) => {
          const c = document.querySelector(".tt-caret"), was = c.style.cssText;
          c.style.transition = "none"; c.style.translate = `${dx === -9999 ? -c.getBoundingClientRect().left : dx}px ${dy}px`;
          const got = new Function(`return (${src})()`)();
          c.style.cssText = was;
          return got;
        }, [caretSpot.toString(), x, y]);
        if (!off(r)) moved.push(`${name} at ${b}`);
      }
      if (b + 1 < text.length - 5) { const next = await go(b + 1); places++; if (next.unseen || off(next)) astray.push(`after ${b}: ${JSON.stringify(next)}`); }
    }
    for (const [ok, name, why] of [
      [breaks.length > 0 && astray.length === 0, `the caret is after the last letter, then on the next line's first (${places} places)`, astray.join(" | ") || "the quote has no such break"],
      [breaks.length > 0 && moved.length === 0, "a caret moved from such a place reads as astray", moved.join(", ")],
    ]) { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : "  " + why.slice(0, 400)}`); ok ? pass++ : fail++; }
  } catch (e) { console.log(`  FAIL  verse  ${e.message.split("\n")[0]}`); fail++; }
  await page.close();
}

console.log("\nlayout reads during typing — the invariant that matters");
/* A wall-clock budget is a weak guard: on fast desktop hardware the old
   getBoundingClientRect-per-keystroke code passes it too. The real
   invariant is structural — a keystroke must not read layout at all.

   The renderer mutates classes/textContent immediately before placing the
   caret, so any rect read in that path forces a synchronous layout. We
   instrument getBoundingClientRect, type N chars, and require the call
   count to stay flat rather than scale with keystrokes. Measurement reads
   (setText, appendText, resize, font swap) are expected and bounded. */
for (const c of [CASES[0], LONG_CASE]) {
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    await page.goto(BASE + c.url, { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 10000 });
    await page.click(".tt-stage").catch(() => {});
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      window.__gbcr = 0;
      const orig = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () {
        window.__gbcr++;
        return orig.apply(this, arguments);
      };
    });

    const target = await page.$$eval(".tt-char", els =>
      els.slice(0, 600).map(e => e.classList.contains("tt-char--space") ? " " : e.textContent).join(""));
    // Reset after the $$eval above, which itself reads rects.
    await page.evaluate(() => { window.__gbcr = 0; });
    for (const ch of target.slice(0, c.type)) await page.keyboard.type(ch, { delay: 4 });
    const reads = await page.evaluate(() => window.__gbcr);

    const perKey = reads / c.type;
    const ok = perKey < 0.5; // was ~2-3/key before the position cache
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${c.name}  keys=${c.type} rect_reads=${reads} (${perKey.toFixed(2)}/key, must be < 0.50)`);
    ok ? pass++ : fail++;
    await page.close();
  } catch (e) {
    console.log(`  FAIL  ${c.name}  ${e.message.split("\n")[0]}`);
    fail++;
  }
}

console.log("\nlayout stability — a test that jumps reads as cheap");
/* CLS during typing must be effectively zero. The char states only change
   colour/decoration/background (none of which reflow), so the realistic
   source is the HUD: tabular-nums equalizes digit WIDTH but not digit
   COUNT, so a wpm climbing 9 -> 10 -> 100 changes its box and nudges
   neighbours in the centred row. live-stats__value reserves 4ch for that. */
for (const c of [CASES[0], CASES[1], CASES[2]]) {
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    await page.goto(BASE + c.url, { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 10000 });
    await page.click(".tt-stage").catch(() => {});
    await page.waitForTimeout(500);
    // Observe AFTER load settles so we measure typing, not first paint.
    await page.evaluate(() => {
      window.__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: false });
    });
    const target = await page.$$eval(".tt-char", (els) =>
      els.slice(0, 400).map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    for (const ch of target.slice(0, c.type)) await page.keyboard.type(ch, { delay: 5 });
    await page.waitForTimeout(500);
    const cls = await page.evaluate(() => window.__cls);
    // 0.1 is Google's "good" threshold; we hold two orders tighter.
    const ok = cls < 0.001;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${c.name}  CLS=${cls.toFixed(5)} (must be < 0.00100)`);
    ok ? pass++ : fail++;
    await page.close();
  } catch (e) {
    console.log(`  FAIL  ${c.name}  ${e.message.split("\n")[0]}`);
    fail++;
  }
}

console.log("\nmusic on — the keypress is as fast with a station playing");
/* plans/music-and-radio.md, section 5. Silence and a station, taken in
   turn three times each, with the piece changing in the middle of the
   run. 420 keys of a quotation that does not end, and the first key left
   out, as the keyboard's cases below have it. A test of 150 keys gave the
   first key, which starts the run, and the last, which draws the results,
   as its "slowest in a hundred", station or no station. The handler's
   slowest in a hundred stays in its budget, and the
   middle key is no more than 0.3 ms slower than in silence. */
{
  const took = { silence: [], station: [] };
  let played = 0;
  for (const kind of ["silence", "station", "silence", "station", "silence", "station"]) {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    try {
      await page.addInitScript(() => { const A = window.Audio; window.Audio = function (...a) { const e = new A(...a); (window.__els = window.__els || []).push(e); return e; }; });
      await page.goto(BASE + "/practice/", { waitUntil: "domcontentloaded" });
      await page.evaluate(async (on) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { q.preferences.bgSound = on ? "st-lofi" : "off"; return q; }); }, kind === "station");
      await page.goto(BASE + LONG_QUOTE, { waitUntil: "load" });
      await page.waitForSelector(".tt-char", { timeout: 10000 });
      if (kind === "station") { await page.click(".bg-float"); await page.waitForFunction(() => (window.__els || []).some((e) => !e.paused && e.currentTime > 0), null, { timeout: 10000 }); }
      await page.click(".tt-stage").catch(() => {});
      await page.waitForTimeout(800);
      await page.evaluate(() => {
        window.__ks = []; let t = 0;
        window.addEventListener("keydown", () => { t = performance.now(); }, true);
        window.addEventListener("keydown", () => { window.__ks.push(performance.now() - t); });
      });
      const text = await page.$$eval(".tt-char", (els) => els.slice(0, 420).map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      await page.keyboard.type(text.slice(0, 210), { delay: 8 });
      if (kind === "station") await page.evaluate(() => window.__els.filter((e) => !e.paused).pop().dispatchEvent(new Event("ended")));
      await page.keyboard.type(text.slice(210), { delay: 8 });
      took[kind].push(await page.evaluate(() => window.__ks));
      if (kind === "station") played += await page.evaluate(() => (window.__els.some((e) => !e.paused) ? 1 : 0));
    } catch (e) { console.log(`  FAIL  ${kind}  ${e.message.split("\n")[0]}`); fail++; }
    await page.close();
  }
  const at = (k, q) => { const s = took[k].map((l) => pct(l.slice(1).sort((a, b) => a - b), q)).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 99; };
  const mid = [at("silence", 0.5), at("station", 0.5)], slow = [at("silence", 0.99), at("station", 0.99)];
  const ok = played === 3 && slow[1] <= P99_BUDGET_MS && mid[1] - mid[0] <= 0.3;
  console.log(`  ${ok ? "PASS" : "FAIL"}  middle ${mid[0].toFixed(2)} ms in silence, ${mid[1].toFixed(2)} with a station; p99 ${slow[0].toFixed(2)} and ${slow[1].toFixed(2)} (budget ${P99_BUDGET_MS}); playing in ${played} of 3`);
  ok ? pass++ : fail++;
}

console.log("\nkeyboard on — the keypress stays fast with the on-screen keyboard showing");
/* Release 304 (plans/keyboards.md, Speed): the keyboard's script runs in
   the key handler only to pass the key on; the marks (the next key, the
   key pressed, a mistake's glow and outline) are drawn in the next frame.
   So with the keyboard on, in each mode that lights keys, with finger
   colors, home row bumps and every fifth key wrong, three things hold
   as they do with it off: the handler's time at the 99th percentile,
   the time of the frame callbacks the page asks for, and the layout
   reads (none per key). The handler's time is read the way the page
   sees it: from the first listener the event reaches (the window, in the
   capture phase) to the last (the window, in the bubble phase), so every
   handler between is in it. The browser's own event timing reports only
   events over 16 ms, which is too coarse to guard 4. */
const pctOf = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
async function runKeyboard(c, prefs, { mistakes = true, desk = "", learned = false, own = [], earn = [] } = {}) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  try {
    await page.goto(BASE + "/practice/", { waitUntil: "domcontentloaded" });
    await page.evaluate(async ({ prefs, desk, learned, own, earn }) => {
      const m = await import("/assets/js/profiles.js");
      const d = desk ? await import("/assets/js/engine/depot.js") : null;
      m.updateActive((pr) => {
        pr.preferences = { ...(pr.preferences || {}), ...prefs };
        /* A keyboard bought and put on the desk (release 306): the skin is worn. */
        if (desk) { const dep = d.depotOf(pr); d.withPurchase(dep, desk, new Date().toISOString(), 50); pr.depot = dep; pr.preferences.quarters = { ...(pr.preferences.quarters || {}), places: { keyboard: desk } }; }
        /* Lights bought in the Supply Depot (release K6). */
        /* Afterglow is earned, not bought (release K8): the achievement is in the profile. */
        if (earn.length) pr.achievements = earn;
        if (own.length) pr.depot = { ...(pr.depot || {}), bought: Object.fromEntries(own.map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 150 }])) };
        /* Every letter learned, as Stats counts it (release 312): the fading keyboard draws them blank. */
        if (learned) { pr.perCharDetail = {}; for (const ch of "abcdefghijklmnopqrstuvwxyz") pr.perCharDetail[ch] = { n: 200, errors: 0, sumMs: 40000, t: 200, tMs: 40000, lastSeen: Date.now(), lastError: null }; }
        return pr;
      });
    }, { prefs, desk, learned, own, earn });
    await page.goto(BASE + c.url, { waitUntil: "networkidle" });
    await page.waitForSelector(".tt-char", { timeout: 10000 });
    await page.click(".tt-stage").catch(() => {});
    await page.waitForTimeout(300);
    const shown = await page.evaluate(() => { const k = document.getElementById("tt-live-keyboard"); return !!k && !k.hidden && k.querySelectorAll(".live-kb__key").length; });
    /* With a keyboard on the desk the skin is on the box before the first key. */
    const skinned = await page.evaluate(() => (document.getElementById("tt-live-keyboard") || document.body).getAttribute("data-skin") || "");
    await page.evaluate(() => {
      window.__hs = []; window.__raf = []; window.__gbcr = 0; window.__kbr = 0; window.__snd = 0; window.__gw = 0;
      /* The glow layer's own writes (release K6): the lights under the caps are drawn in the frame, so they show here as changes. */
      const lyr = document.querySelector("#tt-live-keyboard-svg .live-kb__lights");
      if (lyr) new MutationObserver((l) => { window.__gw += l.length; }).observe(lyr, { subtree: true, attributes: true });
      /* What is alive in a Unique keyboard (release K8): its edge light or its carriage, and how often each is written. */
      window.__aw = 0;
      const al = document.querySelector("#tt-live-keyboard .live-kb__under--alive, #tt-live-keyboard-svg .live-kb__carriage-head");
      if (al) new MutationObserver((l) => { window.__aw += l.length; }).observe(al, { attributes: true });
      /* Nothing is added inside the keyboard or the live numbers by a key: anything added has the browser look again at the whole page (util/write-text.js). */
      window.__added = 0;
      for (const box of document.querySelectorAll("#tt-live-keyboard, #tt-live")) new MutationObserver((l) => { for (const m of l) window.__added += m.addedNodes.length; }).observe(box, { subtree: true, childList: true });
      /* The sounds scheduled (release K4): every source node a key starts. */
      for (const N of [window.AudioBufferSourceNode, window.OscillatorNode]) {
        if (!N) continue;
        const start = N.prototype.start;
        N.prototype.start = function () { window.__snd++; return start.apply(this, arguments); };
      }
      let t0 = 0;
      window.addEventListener("keydown", () => { t0 = performance.now(); }, true);
      window.addEventListener("keydown", () => { window.__hs.push(performance.now() - t0); });
      const frame = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => frame((t) => { const s = performance.now(); cb(t); window.__raf.push(performance.now() - s); });
      const orig = Element.prototype.getBoundingClientRect;
      /* The renderer's own measuring (a font arriving, a resize) reads every glyph once, as the checks above allow; it is not a keypress's, so it is not counted. */
      Element.prototype.getBoundingClientRect = function () {
        const st = new Error().stack || "";
        if (!/_measure/.test(st)) window.__gbcr++;
        if (/live-keyboard|flash-guard/.test(st)) window.__kbr++;
        return orig.apply(this, arguments);
      };
    });
    const target = await page.$$eval(".tt-char", (els) => els.slice(0, 600).map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await page.evaluate(() => { window.__gbcr = 0; window.__kbr = 0; });
    /* Short of the end of the text: the last key ends the run, and the results card is not what is timed here. */
    const sent = target.slice(0, Math.min(c.type, target.length - 5));
    for (let i = 0; i < sent.length; i++) {
      const ch = mistakes && i % 5 === 4 ? (sent[i].toLowerCase() === "q" ? "w" : "q") : sent[i];
      await page.keyboard.type(ch, { delay: 6 });
    }
    /* The reads are counted as the typing ends, before the check below reads rects itself. */
    const typed = await page.evaluate(() => ({ reads: window.__gbcr, kbReads: window.__kbr, hs: window.__hs.slice(), raf: window.__raf.slice(), added: window.__added }));
    await page.waitForTimeout(400);
    const at = await page.evaluate(caretSpot);
    const r = { dx: Math.abs(at.caretX - at.charX), tape: at.tape, marks: await page.evaluate(() => document.querySelectorAll(".live-kb__bump").length) };
    const sounds = await page.evaluate(() => window.__snd);
    const glow = await page.evaluate(() => ({ writes: window.__gw, layer: !!document.querySelector("#tt-live-keyboard-svg .live-kb__lights"), under: !!document.querySelector("#tt-live-keyboard .live-kb__under") }));
    const alive = await page.evaluate(() => ({ writes: window.__aw, el: !!document.querySelector("#tt-live-keyboard .live-kb__under--alive, #tt-live-keyboard-svg .live-kb__carriage-head"), kind: (document.getElementById("tt-live-keyboard") || document.body).dataset.alive || "" }));
    const round = await page.evaluate(() => ({ stage: ["mat", "rest", "cable", "case"].filter((x) => document.querySelector(`#tt-live-keyboard-svg .live-kb__${x}`)).length, shines: document.querySelectorAll("#tt-live-keyboard-svg .live-kb__shine").length }));
    return { ...r, ...round, ...typed, shown, skinned, sounds, glow, alive, errors, keys: sent.length };
  } finally {
    await page.close();
  }
}
/* Enough keys that the 99th percentile is not the single slowest one. The
   first key of a run is left out of the timings: it starts the run (the
   timer, the run's record), which it does with the keyboard off as well. */
/* The quote is one long one, the same each time, and 420 keys of it are
   timed: of a hundred keys the 99th percentile was the slowest key alone,
   and a different case failed on every run (December 22, 2026). */
const KB_CASES = [{ ...CASES[0], type: 300 }, { ...LONG_CASE, name: "words (long passage)" }, { ...CASES[2], url: LONG_QUOTE, type: 420 }];
/* "board" draws a full size board with its number pad, the most keys of any form. */
/* "sound" runs it with Your keyboard as the key sound (release K4): a clicky build on a walnut case, with the sound on at half volume and the release sound on. The keypress costs what it did, and the keys do sound. */
const SOUND_PREFS = { soundTheme: "keyboard", soundVolume: 0.5, soundRelease: true, keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings: { feel: "clicky" } }] } };
/* "skin" runs the same with a keyboard on the desk (release 306): the colors are custom properties on the box, so the keypress costs what it did. */
const LIGHTS = ["next", "react", "skin", "board", "fading", "sound", "ripple", "wave", "afterglow", "daylight", "carriage", "rhythm", "whole"];
/* "whole" is the heaviest build there is (the owner, December 23, 2026: the keyboard under the text is the build, one for one): a full size board with its case, mat, wrist rest and cable, an artisan key, worn caps, the underglow, and Ripple at its fastest. */
const WHOLE = ["form-full", "caps-lavender", "case-walnut", "profile-sculpted", "artisan-banana", "mat-navy", "rest-walnut", "cable-red", "lights-ripple"].map((x) => `keyboard-${x}`);
const WHOLE_PREFS = { keyboardEffects: "effects", capWear: { caps: "keyboard-caps-lavender|keyboard-profile-sculpted", n: Object.fromEntries([..."ETAOINSHRDLU"].map((c) => [`Key${c}`, 9000])) }, keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: WHOLE, settings: { light: { mode: "ripple", brightness: "bright", speed: "fast", color: "amber" }, underglow: "green" } }] } };
/* The cases that needed a second look, by name. */
const again = [];
const ms3 = (list) => (list.length > 1 ? ` (three runs: ${list.map((x) => x.toFixed(2)).join(", ")}; judged by the middle)` : "");
for (const c of KB_CASES) {
  const offLook = () => runKeyboard(c, { showVirtualKeyboard: false }, { mistakes: true }).catch((e) => ({ failed: e.message }));
  const offTime = (o) => (o.hs ? pctOf(o.hs.slice(1), 0.99) : Infinity);
  const offs = await looksAt(offLook, (o) => offTime(o) > TEXT_BUDGET_MS);
  if (offs.length > 1) again.push(`${c.name}, no keyboard`);
  const offAt = middle(offs.map(offTime)), off = offs.find((o) => offTime(o) === offAt);
  /* The text alone, a fifth of its keys wrong, has a ceiling of its own: the keyboard is held only to 1 ms more than the text, so a slow text would raise its own limit. An extra letter took 14 to 22 ms here before it was drawn in room made for it (December 23, 2026), and takes 2 to 4. */
  { const p99 = offAt, bad = offs.find((o) => o.failed), ok = p99 <= TEXT_BUDGET_MS && !bad;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${c.name}, with mistakes, no keyboard: keydown p99=${p99.toFixed(2)} ms (must be <= ${TEXT_BUDGET_MS})${ms3(offs.map(offTime))}${bad ? "  " + bad.failed : ""}`);
    ok ? pass++ : fail++; }
  /* "fading" is the fading keyboard with every letter learned and the hidden board on (release 312): blank caps, and the board out of sight and back at each mistake. */
  /* "ripple" and "wave" are the busiest of the lights of release K6, bought, at their fastest and brightest with the underglow on and Effects on: a ring from every key typed at about 160 keys a second, and every key's glow redrawn 30 times a second. The keypress costs what it did, the frame callbacks stay under 4 ms, and the glow is drawn. */
  for (const lights of LIGHTS) {
    try {
      const board = lights === "board", skin = lights === "skin" || board, fading = lights === "fading", sound = lights === "sound", fx = lights === "ripple" || lights === "wave" || lights === "afterglow", whole = lights === "whole", live = lights === "daylight" || lights === "carriage" || lights === "rhythm";
      const deskId = board ? "keyboard-form-full" : skin ? "keyboard-caps-navy" : sound ? "keyboard-case-walnut" : live ? `keyboard-alive-${lights}` : "";
      const FX_PREFS = { keyboardEffects: "effects", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [`keyboard-lights-${lights}`], settings: { light: { mode: lights, brightness: "bright", speed: "fast", color: "amber", color2: "blue" }, underglow: "green" } }] } };
      const offP99 = off.hs ? pctOf(off.hs.slice(1), 0.99) : 0, offRaf99 = off.raf ? pctOf(off.raf, 0.99) : 0;
      /* 4 ms, or, where the text alone is slower (the quote's full branch, on a key that wraps a line), 1 ms more than the text alone. */
      const limit = Math.max(P99_BUDGET_MS, offP99 + 1), rafLimit = Math.max(P99_BUDGET_MS, offRaf99 + 1);
      const look = async () => {
        const on = await runKeyboard(c, { showVirtualKeyboard: true, keyboardMode: skin || sound ? "react" : fading || fx || live || whole ? "next" : lights, keyboardFingerColors: true, keyboardStill: false, ...(fading ? { keyboardLabels: "fading", keyboardHidden: true } : {}), ...(sound ? SOUND_PREFS : {}), ...(fx ? FX_PREFS : {}), ...(whole ? WHOLE_PREFS : {}), ...(live ? { keyboardEffects: "effects" } : {}) }, { desk: deskId, learned: fading, own: whole ? WHOLE : fx && lights !== "afterglow" ? [`keyboard-lights-${lights}`] : [], earn: lights === "afterglow" ? ["clean-80-100"] : [] });
        const perKey = on.reads / on.keys, perKeyOff = off.reads != null ? off.reads / off.keys : 0;
        const hs = on.hs.slice(1), p99 = pctOf(hs, 0.99), raf99 = pctOf(on.raf, 0.99);
        /* Layout reads: the keyboard adds none. The text's own, with a wrong key now and then, are in the off run too. */
        const readsOk = perKey <= perKeyOff + 0.1 && perKey < 0.5 && on.kbReads === 0;
        const why = [];
        if (!(on.shown > 0 && on.marks >= 2)) why.push("the keyboard was not drawn with its bumps");
        /* a part put in a keyboard's place is that part, on the plain keyboard (keyboards/parts.js) */
        if (deskId && on.skinned !== deskId.replace(/^keyboard-(caps|case)-/, "plain-")) why.push(`the desk keyboard's skin was not on (${on.skinned || "none"})`);
        if (whole && !(on.stage === 4 && on.shines >= 10)) why.push(`the whole build was not drawn (${on.stage} things round the keys, ${on.shines} worn caps)`);
        if (!deskId && !whole && on.skinned) why.push("a skin was on with no keyboard on the desk");
        /* A Unique keyboard on the desk draws its live element, and with Effects on it is written while keys are typed (the carriage and the beat; daylight is still between its minutes). */
        if (live && !(on.alive.el && on.alive.kind === lights && (lights === "daylight" || on.alive.writes > 10))) why.push(`the live element was not drawn or did not move (${JSON.stringify(on.alive)})`);
        if ((fx || whole) && !(on.glow.layer && on.glow.under && on.glow.writes > 20)) why.push(`the glow was not drawn (${JSON.stringify(on.glow)})`);
        /* Each right key starts a handful of nodes (at least two); a key coming up, a few more. */
        if (sound && !(on.sounds >= on.keys * 2)) why.push(`Your keyboard made ${on.sounds} sounds for ${on.keys} keys`);
        if (!sound && on.sounds > 0) why.push(`${on.sounds} sounds with the key sound off`);
        if (!readsOk) why.push(`${perKey.toFixed(2)} layout reads a key, ${perKeyOff.toFixed(2)} with the keyboard off, ${on.kbReads} from the keyboard`);
        if (!(on.added <= on.keys * 0.05)) why.push(`${on.added} pieces added to the keyboard and the live numbers in ${on.keys} keys`);
        if (!(on.dx < 3)) why.push(`caret off by ${on.dx.toFixed(1)}px`);
        if (on.errors.length) why.push(on.errors.join(" | "));
        if (c.url === LONG_QUOTE && on.keys < 400) why.push(`only ${on.keys} keys of the long quote were typed`);
        if (!(hs.length >= on.keys * 0.9)) why.push(`only ${hs.length} key events`);
        return { on, hs, p99, raf99, perKey, perKeyOff, why };
      };
      const looks = await looksAt(look, (l) => !(l.p99 <= limit && l.raf99 <= rafLimit));
      if (looks.length > 1) again.push(`${c.name}, ${lights}`);
      const p99 = middle(looks.map((l) => l.p99)), raf99 = middle(looks.map((l) => l.raf99));
      const { on, hs, perKey, perKeyOff } = looks.find((l) => l.p99 === p99);
      const why = [...new Set(looks.flatMap((l) => l.why))];
      if (!(p99 <= limit)) why.push(`keydown p99 ${p99.toFixed(2)} over ${limit.toFixed(2)}`);
      if (!(raf99 <= rafLimit)) why.push(`frame callbacks p99 ${raf99.toFixed(2)} over ${rafLimit.toFixed(2)}`);
      const ok = why.length === 0;
      console.log(`  ${ok ? "PASS" : "FAIL"}  ${c.name}, keyboard on (${board ? "react, on a full size board, the one with the most keys" : skin ? "react, with a keyboard on the desk" : sound ? "react, Your keyboard sounding, clicky on walnut" : whole ? "the heaviest build: full size, mat, rest, cable, artisan key, wear, ripple and underglow" : fx ? `${lights}, fastest, with Effects and the underglow on` : lights}), ${on.keys} keys: keydown p50=${pctOf(hs, 0.5).toFixed(2)} p99=${p99.toFixed(2)} ms (off: ${off.hs ? `p50=${pctOf(off.hs.slice(1), 0.5).toFixed(2)} p99=${pctOf(off.hs.slice(1), 0.99).toFixed(2)}` : "n/a"}; must be <= ${limit.toFixed(1)})${ms3(looks.map((l) => l.p99))}, frame callbacks p99=${raf99.toFixed(2)} ms${looks.some((l) => l.raf99 > rafLimit) ? ms3(looks.map((l) => l.raf99)) : ""} (off: ${off.raf ? pctOf(off.raf, 0.99).toFixed(2) : "n/a"}), layout reads ${perKey.toFixed(2)}/key (off: ${perKeyOff.toFixed(2)}), caret dx=${on.dx.toFixed(2)}px, ${on.sounds} sound nodes, ${on.shown} caps, ${on.marks} home bumps${why.length ? "  WHY: " + why.join("; ") : ""}`);
      ok ? pass++ : fail++;
    } catch (e) {
      console.log(`  FAIL  ${c.name}, keyboard on (${lights})  ${e.message.split("\n")[0]}`);
      fail++;
    }
  }
}

console.log("\na picture story — the picture never waits inside the keypress");
/* The whole story (story/player.js, story/scene.js), typed twice, with every
   seventh key wrong and its sounds on. A word done changes the picture in the
   frame after the key, so the keydown is held to the same 4 ms, the frame
   callbacks to the same, and the layout reads to none for a key. A unit of Music
   is held to the same, since each of its words starts a string of a tune
   (story/tune.js): it is typed once, for after it comes its check. The last
   lines of the unit with a round start up to three voices with one word. */
for (const [name, url, buttons, last] of [["picture story", STORY, ["#story-go", "#story-again"], "end"], ["unit with a tune", TUNE, ["#story-go"], "study"], ["unit with a round, three voices to a word", ROUND, ["#story-go"], "study"]]) {
  const look = async () => {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    try {
      await page.goto(BASE + url, { waitUntil: "networkidle" });
      await page.waitForSelector("#story[data-ready]", { timeout: 10000 });
      await page.evaluate(() => {
        window.__hs = []; window.__raf = []; window.__gbcr = 0; window.__sets = 0;
        new MutationObserver((l) => { window.__sets += l.length; }).observe(document.querySelector("#story-picture svg"), { attributes: true });
        let t0 = 0;
        window.addEventListener("keydown", () => { t0 = performance.now(); }, true);
        window.addEventListener("keydown", () => { window.__hs.push(performance.now() - t0); });
        const frame = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb) => frame((t) => { const b = performance.now(); cb(t); window.__raf.push(performance.now() - b); });
        const orig = Element.prototype.getBoundingClientRect;
        Element.prototype.getBoundingClientRect = function () { if (!/_measure/.test(new Error().stack || "")) window.__gbcr++; return orig.apply(this, arguments); };
      });
      const hs = [], raf = [];
      let keys = 0, reads = 0, sets = 0;
      for (const button of buttons) {
        await page.click(button);
        await page.waitForSelector("#story-text .tt-char", { timeout: 10000 });
        await page.waitForTimeout(300);
        const text = await page.$$eval("#story-text .tt-char", (els) => els.map((e) => (/tt-char--(para)?space/.test(e.className) ? " " : e.textContent)).join(""));
        await page.evaluate(() => { window.__hs = []; window.__raf = []; window.__gbcr = 0; window.__sets = 0; });
        for (let i = 0; i < text.length - 1; i++) {
          if (i % 7 === 6) { await page.keyboard.type("#", { delay: 6 }); keys++; }
          await page.keyboard.type(text[i], { delay: 6 });
          keys++;
        }
        const r = await page.evaluate(() => ({ hs: window.__hs, raf: window.__raf, reads: window.__gbcr, sets: window.__sets }));
        hs.push(...r.hs.slice(1)); raf.push(...r.raf); reads += r.reads; sets += r.sets;
        /* The last key ends the story, and is not what is timed. */
        await page.keyboard.type(text[text.length - 1]);
        await page.waitForSelector(`#story[data-state=${last}]`, { timeout: 10000 });
      }
      return { p50: pctOf(hs, 0.5), p99: pctOf(hs, 0.99), raf99: pctOf(raf, 0.99), keys, timed: hs.length, reads: reads / keys, sets, errors };
    } finally { await page.close(); }
  };
  try {
    const looks = await looksAt(look, (l) => !(l.p99 <= P99_BUDGET_MS && l.raf99 <= P99_BUDGET_MS));
    if (looks.length > 1) again.push(name);
    const p99 = middle(looks.map((l) => l.p99)), raf99 = middle(looks.map((l) => l.raf99)), r = looks[0];
    const why = [];
    if (!(p99 <= P99_BUDGET_MS)) why.push(`keydown p99 ${p99.toFixed(2)} over ${P99_BUDGET_MS}`);
    if (!(raf99 <= P99_BUDGET_MS)) why.push(`frame callbacks p99 ${raf99.toFixed(2)} over ${P99_BUDGET_MS}`);
    if (looks.some((l) => l.reads >= 0.5)) why.push("the layout was read for a key");
    if (looks.some((l) => l.keys < 400 || l.timed < l.keys * 0.9)) why.push(`only ${r.timed} keys were timed`);
    if (looks.some((l) => l.sets < 30 * buttons.length)) why.push("the picture did not follow the words");
    why.push(...looks.flatMap((l) => l.errors));
    const ok = !why.length;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}, ${r.keys} keys: keydown p50=${r.p50.toFixed(2)} p99=${p99.toFixed(2)} ms (must be <= ${P99_BUDGET_MS})${ms3(looks.map((l) => l.p99))}, frame callbacks p99=${raf99.toFixed(2)} ms, layout reads ${r.reads.toFixed(2)}/key, ${r.sets} changes to the picture${ok ? "" : "  WHY: " + why.join("; ")}`);
    ok ? pass++ : fail++;
  } catch (e) { console.log(`  FAIL  ${name}  ${e.message.split("\n")[0]}`); fail++; }
}

{
  const cases = KB_CASES.length * (LIGHTS.length + 1) + 3, ok = again.length <= SECOND_LOOKS;
  console.log(`\nsecond looks\n  ${ok ? "PASS" : "FAIL"}  ${again.length} of ${cases} cases needed one (at most ${SECOND_LOOKS})${again.length ? `: ${again.join("; ")}` : ""}${ok ? "" : ". That many is no stray: something is slower, or the machine is not quiet."}`);
  ok ? pass++ : fail++;
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
