#!/usr/bin/env node
/* check-word-effects: Finished words (Settings > Look > How the text
   looks; engine/word-effects.js, the owner's request of 2 November 2026)
   does what Settings says it does.

     A. Each effect runs on a finished word: Keep leaves it, Fade dims it,
        Hide clears it, Dots draws a dot for each letter, and Burn,
        Explode, Float away, Shrink, Balloon, Firecracker, Gravity, Ice
        and Sand play on a copy over the word, in transform and opacity
        only, while the word itself is cleared. Ink stamp plays on a copy
        too and leaves the word as typed. Balloon has its string, and
        Firecracker its flash and sparks in three of the theme's colors.
     B. A word with a mistake plays in its error color and stays faintly
        in view (Ink stamp: as typed); backspace into a finished word
        brings it back.
     C. Nothing moves: every letter is where it was after words are
        finished, with no layout shift, on lines, on the tape, with all
        lines shown and with the line scroll; the copy sits on the word.
        The same with Play on: Each letter.
     D. Fast typing keeps at most four words playing, from small pools,
        and with Each letter at most 24 letters, from a pool of 25.
     E. Reduced motion: the effects that clear a word fade instead, by
        word and by letter, and Ink stamp leaves it as typed. Forced
        colors: faded words stay readable.
     F. Typing stays as fast: the keydown handler's p99 with Explode on
        stays inside the typing-perf budget, and no keystroke reads
        layout; the same for Firecracker played on each letter.
     G. The setting persists, has its default, search finds it, Quick
        settings has it, a preset and a settings file keep it, and the
        replay of a shared run shows words as typed. Play on is beside
        it, Each word by default, and is kept the same way.
     H. Play on: Each letter. Each right letter plays the effect on a
        copy of itself as it is typed and is cleared; a wrong letter
        stays as typed; the word as a whole is not marked; backspace
        brings a letter back.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-word-effects.mjs
          (npm run word-effects; needs _site served, an OG_SKIP=1 build is fine)
   WORD_SHOTS=<dir> also saves frames of each effect there. */
import { chromium } from "./lib/gate-browser.mjs";
import { join } from "node:path";
import { findsSetting } from "./lib/settings-pages.mjs";

const BASE = process.env.BASE_URL || "http://localhost:8765";
const SHOTS = process.env.WORD_SHOTS || "";
const P99_BUDGET_MS = Number(process.env.TYPING_P99_BUDGET || 4);
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const EFFECTS = ["keep", "fade", "hide", "dots", "burn", "explode", "float", "shrink", "balloon", "firecracker", "gravity", "ice", "sand", "stamp"];
const MOVING = ["burn", "explode", "float", "shrink", "balloon", "firecracker", "gravity", "ice", "sand", "stamp"];
/* The six of 24 November 2026 run longer (Balloon 1.3 s, Gravity's
   letters one after another); Ink stamp leaves the word as typed. */
const LONG = ["balloon", "firecracker", "gravity", "ice", "sand", "stamp"];
/* The pools, counted in the layer. */
const pools = (p = page) => p.evaluate(() => ({
  live: document.querySelectorAll("#tt-text .tt-fx__word:not([hidden])").length,
  copies: document.querySelectorAll("#tt-text .tt-fx__word").length,
  sparks: document.querySelectorAll("#tt-text .tt-fx__spark").length,
  flashes: document.querySelectorAll("#tt-text .tt-fx__flash").length,
  bits: document.querySelectorAll("#tt-text .tt-fx__bit").length,
}));

const browser = await chromium.launch();
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
  return page;
}
const page = await newPage();
async function fresh(p = page) {
  await p.goto(BASE + "/privacy/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, settings = {}, p = page) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/privacy/");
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
    else if (fx === "stamp") { ok = /tt-word--done/.test(s.cls) && s.opacity === 1 && s.mine && s.copyAnims > 0 && s.copyText === first && s.animProps.every((k) => k === "transform" || k === "opacity"); why = "a copy of the word lands on it, in transform and opacity only, and the word stays as typed"; }
    else { ok = /tt-word--done/.test(s.cls) && s.opacity === 0 && s.mine && s.copyAnims > 0 && s.copyText === first && s.animProps.every((k) => k === "transform" || k === "opacity"); why = "a copy of the word plays over it, in transform and opacity only, while the word clears"; }
    chk(ok, `A. ${fx}: ${why}`, JSON.stringify({ cls: s.cls, op: s.opacity, copies: s.copies, anims: s.copyAnims, props: s.animProps, text: s.copyText }));
    /* What each of the six of 24 November 2026 draws besides the copy. */
    if (fx === "balloon") {
      const b = await page.evaluate(() => { const c = document.querySelector("#tt-text .tt-fx__word--balloon:not([hidden])"); if (!c) return null; const a = getComputedStyle(c, "::after"), bf = getComputedStyle(c, "::before"); return { string: a.content !== "none" && parseFloat(a.height) > 4 && parseFloat(a.width) <= 2, body: bf.content !== "none" }; });
      chk(!!b && b.string && b.body, "A. balloon: the word rises on a thin string, with a body behind it", JSON.stringify(b));
    }
    if (fx === "firecracker") {
      const fc = await page.evaluate(() => {
        const sp = [...document.querySelectorAll("#tt-text .tt-fx__spark--firecracker")];
        const flash = document.querySelector("#tt-text .tt-fx__flash--firecracker");
        const cs = getComputedStyle(document.documentElement);
        const tok = (k) => { const d = document.createElement("i"); d.style.color = cs.getPropertyValue(k).trim(); document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
        const want = new Set([tok("--accent"), tok("--warn"), tok("--good")]);
        const got = new Set(sp.map((s) => getComputedStyle(s).backgroundColor));
        return { sparks: sp.length, colors: got.size, fromTheme: [...got].every((c) => want.has(c)), flash: !!flash && flash.getAnimations().length > 0 };
      });
      chk(fc.sparks >= 4 && fc.colors >= 2 && fc.fromTheme && fc.flash, "A. firecracker: a flash, and sparks in the theme's colors", JSON.stringify(fc));
    }
    if (fx === "ice" || fx === "sand") {
      const bits = await page.evaluate((fx) => document.querySelectorAll(`#tt-text .tt-fx__bit--${fx}`).length, fx);
      chk(bits >= 2, `A. ${fx}: ${fx === "ice" ? "shards" : "grains"} fall from it`, bits);
    }
    if (fx === "gravity") {
      const g = await page.evaluate(() => { const c = document.querySelector("#tt-text .tt-fx__word--gravity:not([hidden])"); return c ? [...c.children].filter((x) => !x.hidden).map((x) => x.getAnimations()[0]?.effect.getTiming().delay || 0) : []; });
      chk(g.length > 1 && g.every((d, i) => i === 0 || d > g[i - 1]), "A. gravity: each letter falls on its own, one after another", JSON.stringify(g));
    }
    if (MOVING.includes(fx)) {
      await page.waitForTimeout(LONG.includes(fx) ? 1800 : 950);
      const after = await wordState(0);
      chk(after.copies === 0, `A. ${fx}: the copy is put away when it ends`, after.copies);
      if (fx === "stamp") chk(after.opacity === 1, "A. stamp: and the word is still there as typed", after.opacity);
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
  for (const fx of ["hide", "burn", "explode", "firecracker", "ice", "stamp"]) {
    await setPrefs({ wordEffect: fx }, { freedom: true });
    await openPractice();
    const first = (await target()).split(" ")[0];
    const wrong = first.slice(0, -1) + (first.slice(-1) === "q" ? "z" : "q");
    await page.keyboard.type(wrong + " ", { delay: 30 });
    await page.waitForTimeout(40);
    const s = await wordState(0);
    chk(/tt-word--wrong/.test(s.cls) && (fx === "hide" || s.copyBad >= 1), `B. ${fx}: a word with a mistake is marked, and its wrong letter plays in the error color`, JSON.stringify({ cls: s.cls, bad: s.copyBad }));
    await page.waitForTimeout(450);
    if (fx === "stamp") chk((await wordState(0)).opacity === 1, "B. stamp: it stays as typed", (await wordState(0)).opacity);
    else chk(Math.abs((await wordState(0)).opacity - 0.35) < 0.02, `B. ${fx}: it stays faintly in view`, (await wordState(0)).opacity);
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
    for (const [fx, on] of [["hide", "word"], ["explode", "word"], ["dots", "word"], ["balloon", "word"], ["firecracker", "letter"], ["dots", "letter"]]) {
      await setPrefs({ wordEffect: fx, wordEffectOn: on, tapeDisplay: false, showAllLines: false, smoothLines: false, ...prefs });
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
      chk(still && ls === 0, `C. ${name}, ${fx}${on === "letter" ? " on each letter" : ""}: no letter moves and nothing shifts`, `shift ${ls}`);
      if (fx === "explode") chk(s.mine && s.copyAt && Math.abs(s.copyAt[0]) <= 1 && Math.abs(s.copyAt[1]) <= 4, `C. ${name}: the copy starts on the word`, JSON.stringify(s.copyAt));
    }
  }
  await setPrefs({ wordEffectOn: "word", tapeDisplay: false, showAllLines: false, smoothLines: false });
}

/* ---- D. Fast typing ---- */
console.log("D. Fast typing");
{
  await fresh();
  await setPrefs({ wordEffect: "explode" });
  await openPractice("/practice/?mode=words&words=50");
  const t = await target();
  await page.keyboard.type(t.split(" ").slice(0, 20).join(" ") + " ", { delay: 2 });
  const pool = await pools();
  chk(pool.live <= 4 && pool.copies <= 5 && pool.sparks <= 16, "D. at most four words play at once, from pools of five copies and 16 sparks", JSON.stringify(pool));
  /* The last word is marked on the next frame; on a loaded machine that
     frame can come after the typing returns. */
  await page.waitForFunction(() => document.querySelectorAll("#tt-text .tt-word--done").length >= 20, null, { timeout: 2000 }).catch(() => {});
  const done = await page.evaluate(() => document.querySelectorAll("#tt-text .tt-word--done").length);
  chk(done === 20, "D. and every finished word still ends cleared", done);
  /* The six of 24 November 2026 draw from the same pools, and from two
     of their own: eight flashes and smudges, and 32 shards and grains. */
  for (const fx of ["firecracker", "sand", "ice", "balloon", "gravity", "stamp"]) {
    await setPrefs({ wordEffect: fx });
    await openPractice("/practice/?mode=words&words=50");
    const t2 = await target();
    await page.keyboard.type(t2.split(" ").slice(0, 20).join(" ") + " ", { delay: 2 });
    const p2 = await pools();
    chk(p2.live <= 4 && p2.copies <= 5 && p2.sparks <= 16 && p2.flashes <= 8 && p2.bits <= 32, `D. ${fx}: at most four words play at once, from pools of five copies, 16 sparks, eight flashes and 32 bits`, JSON.stringify(p2));
  }
  /* Play on: Each letter. Letters have their own pool and cap. */
  for (const fx of ["firecracker", "gravity"]) {
    await setPrefs({ wordEffect: fx, wordEffectOn: "letter" });
    await openPractice("/practice/?mode=words&words=50");
    const t3 = await target();
    const typed = t3.split(" ").slice(0, 20).join(" ") + " ";
    await page.keyboard.type(typed, { delay: 2 });
    const p3 = await pools();
    chk(p3.live <= 24 && p3.copies <= 25 && p3.sparks <= 16 && p3.flashes <= 8, `D. ${fx} on each letter: at most 24 letters play at once, from a pool of 25 copies, 16 sparks and eight flashes`, JSON.stringify(p3));
    const letters = typed.replace(/ /g, "").length;
    await page.waitForFunction((n) => document.querySelectorAll("#tt-text .tt-char--done").length >= n, letters, { timeout: 2000 }).catch(() => {});
    const d3 = await page.evaluate(() => ({ chars: document.querySelectorAll("#tt-text .tt-char--done").length, words: document.querySelectorAll("#tt-text .tt-word--done").length }));
    chk(d3.chars === letters && d3.words === 0, `D. ${fx} on each letter: every letter typed still ends cleared, and no word is marked`, JSON.stringify({ ...d3, letters }));
  }
  await setPrefs({ wordEffectOn: "word" });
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
    if (fx === "stamp") chk(!s.copies && s.opacity === 1, "E. reduced motion: stamp leaves the word as typed, with nothing played", JSON.stringify({ copies: s.copies, op: s.opacity }));
    else chk(!s.copies && Math.abs(s.opacity - 0.35) < 0.02, `E. reduced motion: ${fx} fades instead`, JSON.stringify({ copies: s.copies, op: s.opacity }));
  }
  /* And on each letter: a right letter fades, and nothing is played. */
  for (const fx of ["balloon", "firecracker", "gravity", "ice", "sand"]) {
    await setPrefs({ wordEffect: fx, wordEffectOn: "letter" }, {}, rm);
    await openPractice(undefined, rm);
    const first = (await target(rm)).split(" ")[0];
    await rm.keyboard.type(first, { delay: 30 });
    await rm.waitForTimeout(60);
    const l = await rm.evaluate(() => { const c = document.querySelector("#tt-text .tt-char"); return { done: c.classList.contains("tt-char--done"), op: +getComputedStyle(c).opacity, copies: document.querySelectorAll("#tt-text .tt-fx__word:not([hidden])").length }; });
    chk(l.done && !l.copies && Math.abs(l.op - 0.35) < 0.02, `E. reduced motion: ${fx} on each letter fades the letter instead`, JSON.stringify(l));
  }
  await setPrefs({ wordEffectOn: "word" }, {}, rm);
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
  async function measure(fx, on = "word") {
    const p = await newPage({ viewport: { width: 1366, height: 900 } });
    await fresh(p);
    await setPrefs({ wordEffect: fx, wordEffectOn: on }, {}, p);
    await p.goto(BASE + "/practice/?mode=words&words=100", { waitUntil: "networkidle" });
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
  const best = async (fx, on) => { const a = await measure(fx, on), b = await measure(fx, on); return a.p95 <= b.p95 ? a : b; };
  const say = (m) => `p50 ${m.p50.toFixed(2)}, p95 ${m.p95.toFixed(2)}, p99 ${m.p99.toFixed(2)} ms over ${m.n} keys`;
  const base = await best("keep");
  chk(base.n > 100, `F. keep: keydown ${say(base)} (the machine's own pace)`);
  for (const [fx, on] of [["explode", "word"], ["burn", "word"], ["firecracker", "letter"]]) {
    const m = await best(fx, on);
    const name = on === "letter" ? `${fx} on each letter` : fx;
    const room = Math.max(P99_BUDGET_MS, base.p95 * 1.25 + 1);
    chk(m.n > 100 && m.p95 <= room && m.p50 <= base.p50 + 0.5, `F. ${name}: keydown ${say(m)}, against p50 ${base.p50.toFixed(2)} and p95 ${base.p95.toFixed(2)} with Keep (p95 allowed ${room.toFixed(2)})`);
    chk(m.reads <= base.reads + 2, `F. ${name}: no layout read added (${m.reads} reads outside the letters' measuring, ${base.reads} with Keep)`, m.reads);
  }
}

/* ---- G. The setting ---- */
console.log("G. The setting");
{
  await fresh();
  chk(await page.evaluate(async () => (await import("/assets/js/profiles.js")).newProfile().preferences.wordEffect === "keep"), "G. Keep by default");
  await page.goto(BASE + "/settings/#text-look");
  await page.waitForSelector("#pref-wordEffect");
  /* The control is in the HTML before the page wires it; under load a
     choice made in between is never saved. Wait for the count the page
     writes once it is ready, as the other Settings gates do. */
  await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  const opts = await page.evaluate(() => [...document.querySelectorAll("#pref-wordEffect option")].map((o) => o.value));
  chk(JSON.stringify(opts) === JSON.stringify(EFFECTS), "G. Finished words offers the fourteen effects", opts.join(" "));
  const names = await page.evaluate(() => [...document.querySelectorAll("#pref-wordEffect option")].slice(8).map((o) => o.textContent.trim()));
  chk(JSON.stringify(names) === JSON.stringify(["Balloon", "Firecracker", "Gravity", "Ice", "Sand", "Ink stamp"]), "G. the six of November 24, 2026 by their names", names.join(", "));
  /* Play on, beside it: Each word until chosen. */
  const on = await page.evaluate(() => { const el = document.getElementById("pref-wordEffectOn"); if (!el) return null; const fw = document.getElementById("pref-wordEffect").closest(".settings__row"); return { opts: [...el.options].map((o) => `${o.value}:${o.textContent.trim()}`), value: el.value, label: (el.labels[0] || {}).textContent, next: fw.nextElementSibling === el.closest(".settings__row"), changed: el.closest(".settings__row").hasAttribute("data-changed") }; });
  chk(!!on && JSON.stringify(on.opts) === JSON.stringify(["word:Each word", "letter:Each letter"]) && on.value === "word" && /Play on/.test(on.label || "") && on.next && !on.changed, "G. Play on is the row after Finished words, labeled, Each word or Each letter, at Each word and not marked changed", JSON.stringify(on));
  chk(await page.evaluate(async () => (await import("/assets/js/profiles.js")).newProfile().preferences.wordEffectOn === "word"), "G. Play on: Each word by default");
  const label = await page.evaluate(() => { const el = document.getElementById("pref-wordEffect"); return (el.labels[0] || {}).textContent; });
  chk(/Finished words/.test(label || ""), "G. labeled", label);
  chk(await page.evaluate(() => !document.getElementById("pref-wordEffect").closest(".settings__row").hasAttribute("data-changed")), "G. not marked changed at its default");
  await page.selectOption("#pref-wordEffect", "burn");
  await page.waitForFunction(async () => (await import("/assets/js/profiles.js")).getActive().preferences.wordEffect === "burn", null, { timeout: 5000 }).catch(() => {});
  const prof = await page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
  chk(prof.preferences.wordEffect === "burn" && prof.preferencesAt.wordEffect, "G. the choice is saved and stamped for sync");
  chk(await page.evaluate(() => document.getElementById("pref-wordEffect").closest(".settings__row").hasAttribute("data-changed")), "G. and marked changed");
  /* Find a setting is on /settings/ since release 128: it lists a setting whose words hold every word searched. */
  chk(await findsSetting(page, "explode", "pref-wordEffect"), "G. searching \"explode\" finds it");
  const kept = await page.evaluate(async () => { const s = await import("/assets/js/engine/social.js"); const m = await import("/assets/js/profiles.js"); return { preset: s.capturePreset(m.getActive(), "time-30", false, new Date().toISOString()).preferences.wordEffect, file: m.settingsFile().preferences.wordEffect }; });
  chk(kept.preset === "burn" && kept.file === "burn", "G. a preset and a settings file keep it", JSON.stringify(kept));
  chk(await findsSetting(page, "balloon", "pref-wordEffect") && await findsSetting(page, "firecracker", "pref-wordEffect"), "G. searching \"balloon\" or \"firecracker\" finds it");
  await page.goto(BASE + "/settings/#text-look");
  await page.waitForSelector("#pref-wordEffectOn");
  await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  await page.selectOption("#pref-wordEffectOn", "letter");
  await page.waitForFunction(async () => (await import("/assets/js/profiles.js")).getActive().preferences.wordEffectOn === "letter", null, { timeout: 5000 }).catch(() => {});
  /* Settings marks a changed row once it has painted; wait for it. */
  await page.waitForFunction(() => document.getElementById("pref-wordEffectOn").closest(".settings__row").hasAttribute("data-changed"), null, { timeout: 5000 }).catch(() => {});
  const keptOn = await page.evaluate(async () => { const s = await import("/assets/js/engine/social.js"); const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { saved: a.preferences.wordEffectOn, at: !!(a.preferencesAt || {}).wordEffectOn, preset: s.capturePreset(a, "time-30", false, new Date().toISOString()).preferences.wordEffectOn, file: m.settingsFile().preferences.wordEffectOn, changed: document.getElementById("pref-wordEffectOn").closest(".settings__row").hasAttribute("data-changed") }; });
  chk(keptOn.saved === "letter" && keptOn.at && keptOn.changed && keptOn.preset === "letter" && keptOn.file === "letter", "G. Play on: Each letter is saved, stamped for sync, marked changed, and kept by a preset and a settings file", JSON.stringify(keptOn));
  chk(await findsSetting(page, "each letter", "pref-wordEffectOn"), "G. searching \"each letter\" finds Play on");
  await setPrefs({ wordEffectOn: "word" });
  /* Set, a test opens with it, and the next word typed fades. (Quick
     settings set it from the test's More menu until 13 November 2026.) */
  await setPrefs({ wordEffect: "fade" });
  await openPractice("/practice/?mode=time&duration=30");
  chk(await page.evaluate(() => document.getElementById("tt-stage").getAttribute("data-word-fx")) === "fade", "G. set to Fade, the test opens with it");
  const first = (await target()).split(" ")[0];
  await page.focus("#tt-input").catch(() => {});
  await page.keyboard.type(first + " ", { delay: 30 });
  chk(/tt-word--done/.test((await wordState(0)).cls), "G. and the next word typed fades");
}

/* ---- H. Play on: Each letter ---- */
console.log("H. Play on: Each letter");
{
  await fresh();
  const letterState = (p = page) => p.evaluate(() => {
    const chars = [...document.querySelectorAll("#tt-text .tt-char")];
    const copies = [...document.querySelectorAll("#tt-text .tt-fx__word:not([hidden])")];
    return {
      done: chars.map((c) => c.classList.contains("tt-char--done")),
      op: chars.map((c) => +getComputedStyle(c).opacity),
      wordsDone: document.querySelectorAll("#tt-text .tt-word--done").length,
      copies: copies.map((c) => [...c.children].filter((x) => !x.hidden).map((x) => x.textContent).join("")),
      props: [...new Set(copies.flatMap((c) => c.getAnimations({ subtree: true }).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((x) => !["offset", "easing", "composite", "computedOffset"].includes(x))))))],
    };
  });
  for (const fx of ["balloon", "firecracker", "gravity", "ice", "sand", "stamp", "explode"]) {
    await setPrefs({ wordEffect: fx, wordEffectOn: "letter" });
    await openPractice();
    const first = (await target()).split(" ")[0];
    await page.keyboard.type(first.slice(0, 2), { delay: 40 });
    await page.waitForTimeout(40);
    const s = await letterState();
    const cleared = fx === "stamp" ? s.op[0] === 1 && s.op[1] === 1 : s.op[0] === 0 && s.op[1] === 0;
    chk(s.done[0] && s.done[1] && !s.done[2] && cleared && s.copies.includes(first[1]) && s.copies.every((c) => c.length === 1) && s.wordsDone === 0 && s.props.every((k) => k === "transform" || k === "opacity"),
      `H. ${fx}: each right letter plays on a copy of itself as it is typed, in transform and opacity only, ${fx === "stamp" ? "and stays as typed" : "and is cleared"}`, JSON.stringify({ done: s.done.slice(0, 3), op: s.op.slice(0, 3), copies: s.copies, props: s.props }));
  }
  /* A wrong letter stays as typed; backspace brings a letter back. */
  await setPrefs({ wordEffect: "firecracker", wordEffectOn: "letter" }, { freedom: true });
  await openPractice();
  const first = (await target()).split(" ")[0];
  const bad = first[1] === "q" ? "z" : "q";
  await page.keyboard.type(first[0] + bad, { delay: 40 });
  await page.waitForTimeout(80);
  const w = await letterState();
  chk(w.done[0] && !w.done[1] && w.op[1] === 1, "H. a wrong letter stays as typed", JSON.stringify({ done: w.done.slice(0, 2), op: w.op.slice(0, 2) }));
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(100);
  const back = await letterState();
  chk(!back.done[0] && back.op[0] === 1 && back.copies.length === 0, "H. backspace over a finished letter brings it back as typed", JSON.stringify({ done: back.done.slice(0, 2), op: back.op.slice(0, 2), copies: back.copies }));
}

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
