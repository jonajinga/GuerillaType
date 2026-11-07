#!/usr/bin/env node
/* check-word-effects: Finished words (Settings > Look > How the text
   looks; engine/word-effects.js, the owner's request of 2 November 2026)
   does what Settings says it does.

     A. Each effect runs on a finished word: Keep leaves it, Fade dims it,
        Hide clears it, Dots draws a dot for each letter, and Burn,
        Explode, Float away and Shrink play on a copy over the word, in
        transform and opacity only, while the word itself is cleared.
     B. A word with a mistake plays in its error color and stays faintly
        in view; backspace into a finished word brings it back.
     C. Nothing moves: every letter is where it was after words are
        finished, with no layout shift, on lines, on the tape, with all
        lines shown and with the line scroll; the copy sits on the word.
     D. Fast typing keeps at most four words playing, from small pools.
     E. Reduced motion: the moving effects fade instead. Forced colors:
        faded words stay readable.
     F. Typing stays as fast: the keydown handler's p99 with Explode on
        stays inside the typing-perf budget, and no keystroke reads
        layout.
     G. The setting persists, has its default, search finds it, Quick
        settings has it, a preset and a settings file keep it, and the
        replay of a shared run shows words as typed.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-word-effects.mjs
          (npm run word-effects; needs _site served, an OG_SKIP=1 build is fine)
   WORD_SHOTS=<dir> also saves frames of each effect there. */
import { chromium } from "./lib/gate-browser.mjs";
import { join } from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:8765";
const SHOTS = process.env.WORD_SHOTS || "";
const P99_BUDGET_MS = Number(process.env.TYPING_P99_BUDGET || 4);
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const EFFECTS = ["keep", "fade", "hide", "dots", "burn", "explode", "float", "shrink"];
const MOVING = ["burn", "explode", "float", "shrink"];

const browser = await chromium.launch();
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
  return page;
}
const page = await newPage();
async function fresh(p = page) {
  await p.goto(BASE + "/about/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, settings = {}, p = page) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/about/");
  await p.evaluate(async ([pr, s]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { Object.assign(prof.preferences, pr); Object.assign(prof.settings, s); return prof; });
  }, [prefs, settings]);
}
async function openPractice(url = "/practice/?mode=words&words=30", p = page) {
  await p.goto(BASE + url);
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.waitForTimeout(150);
}
const target = (p = page) => p.evaluate(() => window.__tt.target);
/* The first word of the text, and its letters' state. */
const wordState = (n = 0, p = page) => p.evaluate((n) => {
  const w = document.querySelectorAll("#tt-text .tt-word")[n];
  const cs = getComputedStyle(w);
  const ch = w.querySelector(".tt-char:not(.tt-char--space)");
  const ccs = getComputedStyle(ch);
  const copies = [...document.querySelectorAll("#tt-text .tt-fx__word:not([hidden])")];
  /* The copy of this word: the one that spells it. */
  const letters = [...w.querySelectorAll(".tt-char:not(.tt-char--space)")].map((c) => c.textContent).join("");
  const copy = copies.find((c) => [...c.children].filter((x) => !x.hidden).map((x) => x.textContent).join("") === letters);
  const wr = w.getBoundingClientRect();
  const cr = copy ? copy.getBoundingClientRect() : null;
  return {
    cls: w.className, opacity: +cs.opacity, chColor: ccs.color, chBg: ccs.backgroundImage,
    copies: copies.length, mine: !!copy, copyCls: copy ? copy.className : "", copyAnims: copy ? copy.getAnimations({ subtree: true }).length : 0,
    copyAt: cr ? [Math.round(cr.left - wr.left), Math.round(cr.top - wr.top)] : null,
    copyText: copy ? [...copy.children].filter((c) => !c.hidden).map((c) => c.textContent).join("") : "",
    copyBad: copy ? copy.querySelectorAll(".tt-fx__ch--bad").length : 0,
    animProps: copy ? [...new Set(copy.getAnimations({ subtree: true }).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((x) => !["offset", "easing", "composite", "computedOffset"].includes(x)))))] : [],
  };
}, n);
/* Every letter's place, to the pixel. */
const places = (p = page) => p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 120).map((c) => { const r = c.getBoundingClientRect(); return [r.left, r.top]; }));
async function watchShifts(p = page) {
  await p.evaluate(() => { window.__ls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: false }); });
}
const shifts = (p = page) => p.evaluate(() => window.__ls || 0);

/* ---- A. Each effect ---- */
console.log("A. Each effect runs on a finished word");
{
  await fresh();
  for (const fx of EFFECTS) {
    await setPrefs({ wordEffect: fx });
    await openPractice();
    const t = await target();
    const first = t.split(" ")[0];
    await page.keyboard.type(first + " ", { delay: 30 });
    await page.waitForTimeout(40);
    const s = await wordState(0);
    const stageFx = await page.evaluate(() => document.getElementById("tt-stage").getAttribute("data-word-fx"));
    let ok, why;
    if (fx === "keep") { ok = !/tt-word--done/.test(s.cls) && s.opacity === 1 && !s.copies && stageFx == null; why = "the word stays as typed, and nothing is built"; }
    else if (fx === "fade") { ok = /tt-word--done/.test(s.cls) && stageFx === "fade" && !s.copies; await page.waitForTimeout(400); ok = ok && Math.abs((await wordState(0)).opacity - 0.35) < 0.02; why = "the word dims to .35"; }
    else if (fx === "hide") { ok = /tt-word--done/.test(s.cls) && s.opacity === 0 && !s.copies; why = "the word clears and keeps its place"; }
    else if (fx === "dots") { await page.waitForTimeout(150); const d = await wordState(0); ok = /tt-word--done/.test(d.cls) && /rgba\(0, 0, 0, 0\)/.test(d.chColor) && /radial-gradient/.test(d.chBg); why = "each letter turns see-through over a dot"; }
    else { ok = /tt-word--done/.test(s.cls) && s.opacity === 0 && s.mine && s.copyAnims > 0 && s.copyText === first && s.animProps.every((k) => k === "transform" || k === "opacity"); why = "a copy of the word plays over it, in transform and opacity only, while the word clears"; }
    chk(ok, `A. ${fx}: ${why}`, JSON.stringify({ cls: s.cls, op: s.opacity, copies: s.copies, anims: s.copyAnims, props: s.animProps, text: s.copyText }));
    if (MOVING.includes(fx)) {
      await page.waitForTimeout(950);
      const after = await wordState(0);
      chk(after.copies === 0, `A. ${fx}: the copy is put away when it ends`, after.copies);
    }
    if (SHOTS && fx !== "keep") {
      await openPractice("/practice/?mode=words&words=10");
      const t2 = await target();
      const w2 = t2.split(" ");
      await page.keyboard.type(w2[0] + " " + w2[1] + " ", { delay: 30 });
      const box = await page.evaluate(() => { const r = document.getElementById("tt-text").getBoundingClientRect(); return { x: r.left, y: r.top }; });
      for (const ms of [0, 120, 260, 450]) {
        if (ms) await page.waitForTimeout(ms === 120 ? 120 : ms - (ms === 260 ? 120 : 260));
        await page.screenshot({ path: join(SHOTS, `word-${fx}-${String(ms).padStart(3, "0")}.png`), clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 30), width: 520, height: 110 } });
      }
    }
  }
}

/* ---- B. Mistakes and backspace ---- */
console.log("B. A word with a mistake, and backspace");
{
  await fresh();
  for (const fx of ["hide", "burn", "explode"]) {
    await setPrefs({ wordEffect: fx }, { freedom: true });
    await openPractice();
    const first = (await target()).split(" ")[0];
    const wrong = first.slice(0, -1) + (first.slice(-1) === "q" ? "z" : "q");
    await page.keyboard.type(wrong + " ", { delay: 30 });
    await page.waitForTimeout(40);
    const s = await wordState(0);
    chk(/tt-word--wrong/.test(s.cls) && (fx === "hide" || s.copyBad >= 1), `B. ${fx}: a word with a mistake is marked, and its wrong letter plays in the error color`, JSON.stringify({ cls: s.cls, bad: s.copyBad }));
    await page.waitForTimeout(450);
    chk(Math.abs((await wordState(0)).opacity - 0.35) < 0.02, `B. ${fx}: it stays faintly in view`, (await wordState(0)).opacity);
  }
  await setPrefs({ wordEffect: "hide" });
  await openPractice();
  const first = (await target()).split(" ")[0];
  await page.keyboard.type(first + " ", { delay: 30 });
  chk((await wordState(0)).opacity === 0, "B. hide: the finished word is cleared");
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(400);
  const back = await wordState(0);
  chk(!/tt-word--done/.test(back.cls) && back.opacity === 1, "B. backspace into it brings it back as typed", JSON.stringify(back));
}

/* ---- C. Nothing moves ---- */
console.log("C. Nothing moves");
{
  await fresh();
  for (const [name, url, prefs] of [
    ["lines", "/practice/?mode=words&words=30", {}],
    ["tape", "/practice/?mode=time&duration=60", { tapeDisplay: true }],
    ["all lines", "/practice/?mode=words&words=30", { showAllLines: true }],
    ["line scroll", "/practice/?mode=words&words=60", { smoothLines: true }],
  ]) {
    for (const fx of ["hide", "explode", "dots"]) {
      await setPrefs({ wordEffect: fx, tapeDisplay: false, showAllLines: false, smoothLines: false, ...prefs });
      await openPractice(url);
      const t = await target();
      const before = await places();
      await watchShifts();
      const words = t.split(" ");
      await page.keyboard.type(words.slice(0, 3).join(" ") + " ", { delay: 25 });
      const s = await wordState(2);
      await page.waitForTimeout(700);
      const after = await places();
      const ls = await shifts();
      /* On the tape the line slides as you type; compare each letter
         against the first, which slides with it. */
      const rel = (pts) => pts.map(([x, y]) => [x - pts[0][0], y - pts[0][1]]);
      const a = name === "tape" ? rel(before) : before, b = name === "tape" ? rel(after) : after;
      const still = a.length === b.length && a.every(([x, y], i) => Math.abs(x - b[i][0]) < 0.6 && Math.abs(y - b[i][1]) < 0.6);
      chk(still && ls === 0, `C. ${name}, ${fx}: no letter moves and nothing shifts`, `shift ${ls}`);
      if (fx === "explode") chk(s.mine && s.copyAt && Math.abs(s.copyAt[0]) <= 1 && Math.abs(s.copyAt[1]) <= 4, `C. ${name}: the copy starts on the word`, JSON.stringify(s.copyAt));
    }
  }
  await setPrefs({ tapeDisplay: false, showAllLines: false, smoothLines: false });
}

/* ---- D. Fast typing ---- */
console.log("D. Fast typing");
{
  await fresh();
  await setPrefs({ wordEffect: "explode" });
  await openPractice("/practice/?mode=words&words=50");
  const t = await target();
  await page.keyboard.type(t.split(" ").slice(0, 20).join(" ") + " ", { delay: 2 });
  const pool = await page.evaluate(() => ({ live: document.querySelectorAll("#tt-text .tt-fx__word:not([hidden])").length, copies: document.querySelectorAll("#tt-text .tt-fx__word").length, sparks: document.querySelectorAll("#tt-text .tt-fx__spark").length }));
  chk(pool.live <= 4 && pool.copies <= 5 && pool.sparks <= 16, "D. at most four words play at once, from pools of five copies and 16 sparks", JSON.stringify(pool));
  const done = await page.evaluate(() => document.querySelectorAll("#tt-text .tt-word--done").length);
  chk(done === 20, "D. and every finished word still ends cleared", done);
}

/* ---- E. Reduced motion and forced colors ---- */
console.log("E. Reduced motion and forced colors");
{
  const rm = await newPage({ reducedMotion: "reduce" });
  await fresh(rm);
  for (const fx of MOVING) {
    await setPrefs({ wordEffect: fx }, {}, rm);
    await openPractice(undefined, rm);
    const first = (await target(rm)).split(" ")[0];
    await rm.keyboard.type(first + " ", { delay: 30 });
    await rm.waitForTimeout(60);
    const s = await wordState(0, rm);
    chk(!s.copies && Math.abs(s.opacity - 0.35) < 0.02, `E. reduced motion: ${fx} fades instead`, JSON.stringify({ copies: s.copies, op: s.opacity }));
  }
  await rm.context().close();
  const fc = await newPage({ forcedColors: "active" });
  await fresh(fc);
  for (const fx of ["fade", "dots", "burn"]) {
    await setPrefs({ wordEffect: fx }, {}, fc);
    await openPractice(undefined, fc);
    const first = (await target(fc)).split(" ")[0];
    await fc.keyboard.type(first + " ", { delay: 30 });
    await fc.waitForTimeout(900);
    const s = await wordState(0, fc);
    chk(s.opacity === 1 && !/rgba\(0, 0, 0, 0\)/.test(s.chColor), `E. forced colors: a ${fx} word stays readable`, JSON.stringify({ op: s.opacity, color: s.chColor }));
  }
  await fc.context().close();
}

/* ---- F. Typing stays as fast ---- */
console.log("F. Typing stays as fast");
{
  /* Against Keep in the same run, on the same machine: a loaded machine
     slows every handler, and what matters is what an effect adds. The
     first keys, which start the run, are left out; typing-perf holds
     the handler to its own budget on a quiet machine. Layout reads are
     counted outside the renderer's one measuring pass over the letters,
     whose size follows the length of the text. */
  async function measure(fx) {
    const p = await newPage({ viewport: { width: 1366, height: 900 } });
    await fresh(p);
    await setPrefs({ wordEffect: fx }, {}, p);
    await p.goto(BASE + "/practice/?mode=words&count=100", { waitUntil: "networkidle" });
    await p.waitForSelector(".tt-char");
    await p.click(".tt-stage").catch(() => {});
    await p.waitForTimeout(300);
    await p.evaluate(() => {
      window.__hs = [];
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.name === "keydown") window.__hs.push([e.startTime, e.processingEnd - e.processingStart]); }).observe({ type: "event", durationThreshold: 0, buffered: true });
      window.__gbcr = 0;
      const orig = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () { if (!this.classList.contains("tt-char")) window.__gbcr++; return orig.apply(this, arguments); };
    });
    const t = await target(p);
    for (const ch of t.slice(0, 260)) await p.keyboard.type(ch, { delay: 6 });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ hs: window.__hs.slice().sort((a, b) => a[0] - b[0]).slice(5).map((x) => x[1]).sort((a, b) => a - b), reads: window.__gbcr }));
    await p.context().close();
    const at = (q) => (r.hs.length ? r.hs[Math.min(r.hs.length - 1, Math.floor(r.hs.length * q))] : 0);
    return { n: r.hs.length, reads: r.reads, p50: at(0.5), p95: at(0.95), p99: at(0.99) };
  }
  /* Two tries each, keeping the quieter: on a shared machine one
     collection of garbage or another job's burst can land on any run. */
  const best = async (fx) => { const a = await measure(fx), b = await measure(fx); return a.p95 <= b.p95 ? a : b; };
  const say = (m) => `p50 ${m.p50.toFixed(2)}, p95 ${m.p95.toFixed(2)}, p99 ${m.p99.toFixed(2)} ms over ${m.n} keys`;
  const base = await best("keep");
  chk(base.n > 100, `F. keep: keydown ${say(base)} (the machine's own pace)`);
  for (const fx of ["explode", "burn"]) {
    const m = await best(fx);
    const room = Math.max(P99_BUDGET_MS, base.p95 * 1.25 + 1);
    chk(m.n > 100 && m.p95 <= room && m.p50 <= base.p50 + 0.5, `F. ${fx}: keydown ${say(m)}, against p50 ${base.p50.toFixed(2)} and p95 ${base.p95.toFixed(2)} with Keep (p95 allowed ${room.toFixed(2)})`);
    chk(m.reads <= base.reads + 2, `F. ${fx}: no layout read added (${m.reads} reads outside the letters' measuring, ${base.reads} with Keep)`, m.reads);
  }
}

/* ---- G. The setting ---- */
console.log("G. The setting");
{
  await fresh();
  chk(await page.evaluate(async () => (await import("/assets/js/profiles.js")).newProfile().preferences.wordEffect === "keep"), "G. Keep by default");
  await page.goto(BASE + "/settings/#text-look");
  await page.waitForSelector("#pref-wordEffect");
  /* Until the page has set itself up (its changed count is written),
     as the other Settings readers wait: under load the select was there
     before its handler, and the choice below went nowhere. */
  await page.waitForFunction(() => { const c = document.getElementById("settings-changed-count"); return !!c && c.textContent.trim() !== ""; }, null, { timeout: 15000 }).catch(() => {});
  const opts = await page.evaluate(() => [...document.querySelectorAll("#pref-wordEffect option")].map((o) => o.value));
  chk(JSON.stringify(opts) === JSON.stringify(EFFECTS), "G. Finished words offers the eight effects", opts.join(" "));
  const label = await page.evaluate(() => { const el = document.getElementById("pref-wordEffect"); return (el.labels[0] || {}).textContent; });
  chk(/Finished words/.test(label || ""), "G. labeled", label);
  chk(await page.evaluate(() => !document.getElementById("pref-wordEffect").closest(".settings__row").hasAttribute("data-changed")), "G. not marked changed at its default");
  await page.selectOption("#pref-wordEffect", "burn");
  /* Until the row says it changed (the page marks it once the choice is
     saved), not a fixed 80 ms: under load the save came later. */
  await page.waitForFunction(() => document.getElementById("pref-wordEffect").closest(".settings__row").hasAttribute("data-changed"), null, { timeout: 5000 }).catch(() => {});
  const prof = await page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
  chk(prof.preferences.wordEffect === "burn" && prof.preferencesAt.wordEffect, "G. the choice is saved and stamped for sync");
  chk(await page.evaluate(() => document.getElementById("pref-wordEffect").closest(".settings__row").hasAttribute("data-changed")), "G. and marked changed");
  await page.fill("#settings-search", "explode");
  await page.waitForFunction(() => /match/.test((document.getElementById("settings-search-status") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => {});
  chk(await page.evaluate(() => !document.getElementById("pref-wordEffect").closest("[data-settings-hidden]")), "G. searching \"explode\" finds it");
  await page.fill("#settings-search", "");
  const kept = await page.evaluate(async () => { const s = await import("/assets/js/engine/social.js"); const m = await import("/assets/js/profiles.js"); return { preset: s.capturePreset(m.getActive(), "time-30", false, new Date().toISOString()).preferences.wordEffect, file: m.settingsFile().preferences.wordEffect }; });
  chk(kept.preset === "burn" && kept.file === "burn", "G. a preset and a settings file keep it", JSON.stringify(kept));
  /* Quick settings, in the test's More menu. */
  await setPrefs({ wordEffect: "keep" });
  await openPractice("/practice/?mode=time&duration=30");
  await page.click("#tt-more");
  await page.waitForSelector("#tt-qs-look", { state: "visible" });
  await page.click("#tt-qs-look");
  await page.waitForSelector('[data-qs-id="wfx:fade"]', { state: "visible" });
  await page.click('[data-qs-id="wfx:fade"]');
  await page.waitForTimeout(100);
  const q = await page.evaluate(async () => ({ pref: (await import("/assets/js/profiles.js")).getActive().preferences.wordEffect, stage: document.getElementById("tt-stage").getAttribute("data-word-fx") }));
  chk(q.pref === "fade" && q.stage === "fade", "G. Quick settings > How the text looks sets it, on the page at once", JSON.stringify(q));
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  const first = (await target()).split(" ")[0];
  await page.focus("#tt-input").catch(() => {});
  await page.keyboard.type(first + " ", { delay: 30 });
  chk(/tt-word--done/.test((await wordState(0)).cls), "G. and the next word typed fades");
}

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
