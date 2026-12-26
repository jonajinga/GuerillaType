#!/usr/bin/env node
/* check-combinations: every display option on at once, and a few
   realistic subsets, still fit (the owner's report of 1 November 2026:
   "Gotta test out the different options when they are on all at the
   same time. Sometimes that results in overflow and squished
   elements.").

   For each combination of settings, at 320, 360, 390 and 768 px (a
   phone or tablet held upright: touch, a mobile viewport) and at 1024
   and 1440 px (a computer), in a dark theme and, for the two broadest
   combinations, a light one, on a word test, a timed test, today's
   quote, a long passage of dialogue (release 82), a book page and the
   first lesson (with the hand guide), with a
   run going, Caps Lock on, and then the
   results card:

     - the page never scrolls sideways;
     - every readout and control is inside the viewport and not cut off
       by a box that hides its overflow;
     - no readout wraps onto a second line of its own;
     - no two readouts or controls overlap, and nothing covers the
       letter being typed, which is on screen;
     - on a touch screen every button is at least 44 px each way;
     - the text and the line above it do not move as the run starts,
       and a second visit loads with no layout shift.

   The combinations cover: live time, speed, accuracy and burst; each
   readout style (text, bar, corner); the recent average (speed,
   accuracy, both); tape and the three-line window; all lines; the
   current word, flipped and colorful text, typed-letter effects and
   smooth lines; the on-screen keyboard in each mode at its smallest and
   largest; the Caps Lock warning; the pace cursor; the ticker; Hide UI
   and Hide the mode bar, on and off; and in every "everything", the
   text layout at its widest (justify, the large indent, the most line
   height, paragraph and letter spacing) with the typing font for long
   texts.

   The busiest cases, and each failing one, are photographed into
   /tmp/combo-shots/ (the first sixty), for a person to look at.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-combinations.mjs
          (npm run combinations; needs _site served, an OG_SKIP=1 build is fine)
          COMBO_QUICK=1 runs one test and the dark theme only. */
import { chromium } from "./lib/gate-browser.mjs";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:8765";
const QUICK = !!process.env.COMBO_QUICK;
const SHOTS = "/tmp/combo-shots";
mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0, shots = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 400) : ""}`); ok ? pass++ : fail++; return ok; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const VIEWPORTS = [
  { name: "320", viewport: { width: 320, height: 640 }, touch: true },
  { name: "360", viewport: { width: 360, height: 740 }, touch: true },
  { name: "390", viewport: { width: 390, height: 844 }, touch: true },
  { name: "768", viewport: { width: 768, height: 1024 }, touch: true },
  { name: "1024", viewport: { width: 1024, height: 768 }, touch: false },
  { name: "1440", viewport: { width: 1440, height: 900 }, touch: false },
];
const TESTS = [
  ["words", "/practice/?mode=words&words=10", "words"],
  ["time", "/practice/?mode=time&duration=30", "time"],
  ["quote", "/practice/?mode=quote&quote=daily", "quote"],
  /* Dialogue (release 82): a long passage, one line to each speech. */
  ["dialogue", "/practice/?mode=dialogue&dialogue=long", "dialogue"],
  /* Dictionary (release 90): a long entry, one line; and a word test on
     one of the dictionary's word lists, Long words. */
  ["dictionary", "/practice/?mode=dictionary&dictionary=long", "dictionary"],
  ["long words", "/practice/?mode=words&words=10&lang=en-long", "words"],
  /* English, every word (release 90): the largest list, 0.76 MB, drawn
     at random, its words up to 14 letters. */
  ["every word", "/practice/?mode=words&words=10&lang=en-every", "words"],
  ["book", "/practice/?book=pride-and-prejudice&ch=0&page=0", "book"],
  /* The first lesson shows the hand guide (release 17) under the text,
     with or without the on-screen keyboard. */
  ["lesson", "/practice/?lesson=1", "lesson"],
].slice(0, QUICK ? 1 : 9);
/* COMBO_ONLY="390,everything, text" narrows the run to the cases whose
   label holds every comma-separated part, for looking into one. */
const ONLY = (process.env.COMBO_ONLY || "").split(",").map((x) => x.trim()).filter(Boolean);

const READOUTS = { showLiveAccuracy: true, showLiveBurst: true, timerStyle: "both" };
const NO_READOUTS = { showLiveAccuracy: false, showLiveBurst: false, timerStyle: "both", showAverage: "off" };
const LOOKS = { smoothLines: true, highlightWord: true, flipColors: true, colorfulWords: true, typedEffect: "glow" };
const NO_LOOKS = { smoothLines: false, highlightWord: false, flipColors: false, colorfulWords: false, typedEffect: "off", showAllLines: false };
/* Text layout (look.js applyTextLayout), at the far end of each slider,
   and the typing font for long texts: on in every "everything". */
const LAYOUT = { textJustify: true, textIndent: 3, lineHeight: 2.4, paraGap: 3, letterSpacing: 0.25, readingFont: "typing" };
const AIDS = { showTicker: true, paceCaret: "custom", paceCaretWpm: 60, capsLockWarning: true };
const NO_AIDS = { showTicker: false, paceCaret: "off", showVirtualKeyboard: false, capsLockWarning: true };
const COMBOS = [
  { name: "everything, text", speed: true, light: true, prefs: { ...READOUTS, ...LAYOUT, liveStyle: "text", showAverage: "both", ...LOOKS, showAllLines: true, tapeDisplay: true, ...AIDS, showVirtualKeyboard: true, keyboardMode: "react", keyboardSize: 0.5, hideUI: true, hideToolbar: true } },
  { name: "everything, bar", speed: true, prefs: { ...READOUTS, ...LAYOUT, liveStyle: "bar", showAverage: "speed", ...LOOKS, showAllLines: true, tapeDisplay: true, ...AIDS, showVirtualKeyboard: true, keyboardMode: "next", keyboardSize: 1, hideUI: false, hideToolbar: true } },
  { name: "everything, corner", speed: true, prefs: { ...READOUTS, ...LAYOUT, liveStyle: "corner", showAverage: "acc", ...LOOKS, showAllLines: true, tapeDisplay: true, ...AIDS, showVirtualKeyboard: true, keyboardMode: "static", keyboardSize: 0.5, hideUI: false, hideToolbar: false } },
  { name: "everything but tape", speed: true, light: true, prefs: { ...READOUTS, ...LAYOUT, liveStyle: "text", showAverage: "both", ...LOOKS, showAllLines: true, tapeDisplay: false, ...AIDS, showVirtualKeyboard: true, keyboardMode: "next", keyboardSize: 1, hideUI: false, hideToolbar: false } },
  { name: "readouts only", speed: true, prefs: { ...READOUTS, liveStyle: "bar", showAverage: "both", ...NO_LOOKS, tapeDisplay: false, ...NO_AIDS, hideUI: false, hideToolbar: false } },
  { name: "looks only", speed: false, prefs: { ...NO_READOUTS, liveStyle: "text", ...LOOKS, showAllLines: true, tapeDisplay: false, ...AIDS, showVirtualKeyboard: true, keyboardMode: "react", keyboardSize: 1, hideUI: false, hideToolbar: false } },
];

/* Ten recorded runs in each mode, so the recent average has something
   to show, with two-digit speeds and accuracy. */
const RUNS = [];
for (const mode of ["words", "time", "quote", "book"]) {
  for (let i = 0; i < 10; i++) RUNS.push({ id: `s_${mode}${i}`, at: new Date(Date.now() - (i + 1) * 60000).toISOString(), mode, wpm: 50 + i, acc: 84 + i % 5, raw: 55, cons: 80, chars: 100, correctChars: 95, errors: 5, suspect: false });
}

/* Every layout shift since the page began. */
const OBSERVE = () => {
  window.__ls = [];
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__ls.push({ v: e.value, input: e.hadRecentInput, src: (e.sources || []).map((s) => (s.node && s.node.id ? "#" + s.node.id : s.node && s.node.className ? "." + String(s.node.className).split(" ")[0] : "?") + ` ${Math.round(s.previousRect.y)}->${Math.round(s.currentRect.y)}`).slice(0, 3).join(", ") });
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

/* What is on screen, measured in the page: every check below reads it. */
const MEASURE = () => {
  const vis = (el) => {
    if (!el || !el.isConnected) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
      /* What a closed <details> holds is not drawn (the browser skips its
         layout and reports stale boxes that overlap). Since the card's
         sections were made closed by default (December 7, 2026, the quiet
         pass; kept in release 350) the words and the More buttons sit in
         closed sections, so only the summary of a closed <details> counts. */
      if (e.tagName === "DETAILS" && !e.open) {
        const sum = el.closest("summary");
        if (!sum || sum.parentElement !== e) return false;
      }
    }
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  };
  const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const name = (el) => (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : el.tagName.toLowerCase()) + (el.textContent ? ` "${el.textContent.replace(/\s+/g, " ").trim().slice(0, 24)}"` : "");
  /* Lines a piece of text runs over: rects that share vertical space
     are one line. */
  const lines = (el) => {
    const rects = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim() || !vis(n.parentElement)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.width > 0.5) rects.push([r.top, r.bottom]);
    }
    rects.sort((a, b) => a[0] - b[0]);
    let n = 0, end = -Infinity;
    for (const [t, b] of rects) { if (t >= end - 1) { n++; end = b; } else end = Math.max(end, b); }
    return n;
  };
  const clippedBy = (el) => {
    const r = el.getBoundingClientRect();
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
      const p = a.getBoundingClientRect();
      if (r.left < p.left - 1 || r.right > p.right + 1 || r.top < p.top - 1 || r.bottom > p.bottom + 1) return name(a);
    }
    return null;
  };
  const W = innerWidth, H = innerHeight;
  const touch = document.documentElement.getAttribute("data-touch") === "true";
  const out = { W, H, scrollW: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), items: [], buttons: [], line: null };
  /* What reaches past the window, for the message when the page scrolls sideways. */
  if (out.scrollW > W + 0.5) out.over = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 0.5 && e.getClientRects().length).slice(0, 4).map((e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}.${String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(" ")[0]} ${Math.round(e.getBoundingClientRect().left)}..${Math.round(e.getBoundingClientRect().right)} "${(e.textContent || "").trim().slice(0, 24)}"`);
  const add = (el, kind) => { if (vis(el)) out.items.push({ el, kind }); };
  document.querySelectorAll("#tt-live .live-stats__metric").forEach((e) => add(e, "readout"));
  const caps = document.getElementById("tt-caps");
  if (caps && caps.textContent.trim()) add(caps, "caps");
  add(document.querySelector(".tt-live-end"), "control");
  document.querySelectorAll("#tt-bar button, #tt-bar select, #tt-bar a").forEach((e) => add(e, "control"));
  add(document.getElementById("tt-live-keyboard"), "aid");
  add(document.getElementById("tt-hands"), "aid");
  add(document.getElementById("tt-live-ticker"), "aid");
  add(document.getElementById("tt-caption"), "aid");
  add(document.getElementById("tt-font-notice"), "aid");
  add(document.getElementById("tt-text"), "text");
  const results = document.getElementById("tt-results");
  if (results && vis(results)) results.querySelectorAll("button, a.btn, a.results__btn, [role=button]").forEach((e) => add(e, "result"));
  const contains = (a, b) => a.contains(b) || b.contains(a);
  /* In the header, which stays put while the page scrolls under it. */
  const pinned = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") return true; } return false; };
  out.items = out.items.map(({ el, kind }) => ({ el, kind, name: name(el), box: box(el), pinned: pinned(el), lines: kind === "readout" || kind === "caps" ? lines(el) : 1, clip: kind === "text" ? null : clippedBy(el) }));
  out.overlaps = [];
  for (let i = 0; i < out.items.length; i++) for (let j = i + 1; j < out.items.length; j++) {
    const a = out.items[i], b = out.items[j];
    if (contains(a.el, b.el)) continue;
    /* A long text scrolled under the header, as any page scrolls under
       it, is not an overlap; the letter being typed is checked apart. */
    if (a.pinned !== b.pinned && scrollY > 0) continue;
    const x = Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l), y = Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t);
    if (x > 1 && y > 1) out.overlaps.push(`${a.name} / ${b.name} (${Math.round(x)}x${Math.round(y)})`);
  }
  if (touch) {
    document.querySelectorAll(".practice-page button, #tt-bar button, .practice-page a.btn").forEach((b) => {
      if (!vis(b) || b.closest("[data-touch=compact]") || b.matches("[data-touch=compact]")) return;
      const r = b.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.buttons.push(`${name(b)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
  }
  const e = window.__tt;
  const ch = e && e.renderer && e.renderer.chars && (e.renderer.chars[e.cursor] || e.renderer.chars[e.renderer.chars.length - 1]);
  if (ch && vis(document.getElementById("tt-text"))) {
    const r = ch.el.getBoundingClientRect();
    const cx = r.left + Math.max(1, r.width / 2), cy = r.top + r.height / 2;
    const at = cx >= 0 && cx <= W && cy >= 0 && cy <= H ? document.elementFromPoint(cx, cy) : null;
    out.line = { on: cx >= 0 && cx <= W && cy >= 0 && cy <= H, top: at ? !!at.closest("#tt-text") : false, at: at ? name(at) : "off screen" };
  }
  for (const it of out.items) { delete it.el; }
  return out;
};
const POS = () => {
  const r = (id) => { const e = document.getElementById(id) || document.querySelector(id); if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top + scrollY), h: Math.round(b.height) }; };
  return { text: r("tt-text"), row: r(".tt-live-row"), live: r("tt-live"), kb: r("tt-live-keyboard"), hands: r("tt-hands") };
};

async function setUp(page, combo, theme) {
  await page.goto(BASE + "/privacy/");
  await page.evaluate(async ([prefs, speed, theme, runs]) => {
    /* The drawing under the text, which a phone shows with its own keyboard. */
    localStorage.setItem("tt:first-test", JSON.stringify({ tk: 0 }));
    localStorage.setItem("tt:theme", theme);
    const m = await import("/assets/js/profiles.js");
    m.updateActive((p) => {
      p.preferences = { ...(p.preferences || {}), mobileKeyboard: "off", ...prefs, themePreset: "" };
      p.settings = { ...(p.settings || {}), punctuation: false, numbers: false };
      p.sessions = runs;
      return p;
    });
    m.setLiveSpeed(speed);
  }, [combo.prefs, combo.speed, theme, RUNS]);
}
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char") && !/^Loading/.test((document.getElementById("tt-hint") || {}).textContent || ""), null, { timeout: 30000 });

const fails = [];
async function shot(page, label) {
  if (shots >= 60) return;
  shots++;
  const file = `${SHOTS}/${String(shots).padStart(2, "0")}-${label.replace(/[^a-z0-9]+/gi, "-").slice(0, 90)}.png`;
  await page.screenshot({ path: file, fullPage: false }).catch(() => {});
}

/* One case: the settings are already stored in this browser. */
async function runCase(page, vp, combo, theme, test) {
  const [tname, url] = test;
  const label = `${vp.name}px ${theme} ${combo.name} ${tname}`;
  if (ONLY.length && !ONLY.every((x) => label.includes(x))) return;
  const problems = [];
  /* First visit brings the first-paint record up to date, as any visit
     does; the second is the one measured. */
  await page.goto(BASE + url, { waitUntil: "load" });
  await ready(page);
  await page.goto(BASE + url, { waitUntil: "load" });
  await ready(page);
  await page.waitForTimeout(900);
  const load = await page.evaluate(() => { const a = window.__ls || []; window.__ls = []; return a; });
  const loadShift = load.filter((e) => !e.input).reduce((n, e) => n + e.v, 0);
  if (loadShift >= 0.01) problems.push(`loading shifts ${loadShift.toFixed(4)}: ${load.filter((e) => !e.input).map((e) => e.src).join(" | ")}`);
  /* Near the top of the text, where a person would: the middle of a
     long page is below the screen, and reaching for it would scroll. */
  if (vp.touch) await page.tap("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
  else await page.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
  const before = await page.evaluate(POS);
  const target = await page.evaluate(() => window.__tt.target);
  /* Three right keys and a wrong one, so the numbers change both ways:
     the speed climbs, the accuracy drops from 100%. */
  /* The wrong key falls on a letter: on a space it is an extra letter,
     which may rightly push its word onto the next line. */
  const at = target[3] === " " ? 4 : 3;
  await page.keyboard.type(target.slice(0, at), { delay: 50 });
  await page.keyboard.type(target[at] === "q" ? "z" : "q", { delay: 50 });
  await page.waitForTimeout(450);
  const after = await page.evaluate(POS);
  for (const k of ["text", "row", "live", "kb", "hands"]) {
    if (before[k] && after[k] && (before[k].t !== after[k].t || before[k].h !== after[k].h)) problems.push(`the run start moved ${k}: ${JSON.stringify(before[k])} -> ${JSON.stringify(after[k])}`);
  }
  const m = await page.evaluate(MEASURE);
  checkMeasure(m, problems, "during the run", vp);
  /* The most crowded cases, photographed whether they pass or not. */
  const crowded = /^everything/.test(combo.name) && ["320", "390", "1024"].includes(vp.name) && theme === "dark" && tname !== "book";
  if (crowded) await shot(page, label + " busiest");
  if (combo.speed && !m.items.some((i) => i.kind === "readout" && /metric--wpm/.test(i.name))) problems.push("during the run: the speed readout is not shown");
  if (!m.items.some((i) => i.kind === "readout" && /metric--time/.test(i.name))) problems.push("during the run: the time readout is not shown");
  /* Caps Lock on, as a real key reports it: the warning shows, moves
     nothing, and covers nothing. */
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", code: "ShiftLeft", modifierCapsLock: true, bubbles: true })));
  await page.waitForTimeout(150);
  const capsAfter = await page.evaluate(POS);
  if (capsAfter.text.t !== after.text.t || capsAfter.row.h !== after.row.h) problems.push(`the Caps Lock warning moved the text or its line ${JSON.stringify([after.text, after.row])} -> ${JSON.stringify([capsAfter.text, capsAfter.row])}`);
  const mc = await page.evaluate(MEASURE);
  checkMeasure(mc, problems, "with Caps Lock on", vp);
  if (!mc.items.some((i) => i.kind === "caps")) problems.push("with Caps Lock on: the warning is not shown");
  if (problems.length) await shot(page, label + " run");
  /* The results card. */
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", code: "ShiftLeft", modifierCapsLock: false, bubbles: true })));
  await page.keyboard.press("Escape");
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  const r = await page.evaluate(MEASURE);
  const n0 = problems.length;
  checkMeasure(r, problems, "on the results card", vp);
  if (problems.length > n0) await shot(page, label + " card");
  chk(problems.length === 0, label, problems.join(" || "));
  if (problems.length) fails.push(label);
}
function checkMeasure(m, problems, when, vp) {
  if (m.scrollW > m.W + 0.5) problems.push(`${when}: the page scrolls sideways (${m.scrollW} > ${m.W})${m.over ? " by " + m.over.join("; ") : ""}`);
  for (const it of m.items) {
    if (it.kind !== "text" && (it.box.l < -0.5 || it.box.r > m.W + 0.5)) problems.push(`${when}: ${it.name} runs off the screen (${Math.round(it.box.l)}..${Math.round(it.box.r)} of ${m.W})`);
    if (it.clip) problems.push(`${when}: ${it.name} is cut off by ${it.clip}`);
    if (it.lines > 1) problems.push(`${when}: ${it.name} wraps onto ${it.lines} lines`);
  }
  for (const o of m.overlaps) problems.push(`${when}: overlap ${o}`);
  for (const b of m.buttons) problems.push(`${when}: a button under 44 px: ${b}`);
  if (m.line && (!m.line.on || !m.line.top)) problems.push(`${when}: the letter being typed is ${m.line.on ? "covered by " + m.line.at : "off screen"}`);
}

const browser = await chromium.launch();
/* Three viewports at a time: with nine tests (release 90 brought it to
   nine) two at a time ran past release-check's 15 minutes on a loaded
   machine. Each case waits on fixed pauses and page loads, not on the
   processor, so a third runs beside the others for little more. */
const CONC = Math.max(1, Number(process.env.COMBO_CONCURRENCY || 3));
const jobs = [];
for (const vp of VIEWPORTS) {
  jobs.push(async () => {
    const ctx = await browser.newContext(vp.touch
      ? { viewport: vp.viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: PHONE_UA }
      : { viewport: vp.viewport });
    await ctx.addInitScript(OBSERVE);
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    for (const theme of QUICK ? ["dark"] : ["dark", "light"]) {
      await page.emulateMedia({ colorScheme: theme });
      for (const combo of COMBOS) {
        if (theme === "light" && !combo.light) continue;
        await setUp(page, combo, theme);
        for (const test of TESTS) await runCase(page, vp, combo, theme, test);
      }
    }
    chk(errs.length === 0, `${vp.name}px: no page errors`, errs.join(" | "));
    await ctx.close();
  });
}
const running = new Set();
for (const job of jobs) {
  const p = job().finally(() => running.delete(p));
  running.add(p);
  if (running.size >= CONC) await Promise.race(running);
}
await Promise.all(running);
await browser.close();
if (fails.length) console.log(`\nFailing cases (${fails.length}); screenshots of the first ${shots} in ${SHOTS}/`);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
