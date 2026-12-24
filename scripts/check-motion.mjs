#!/usr/bin/env node
/* The Motion switch and the quiet that comes with it (release 431).

   Settings, Accessibility has one switch, Motion. Off, or with the device
   asking for less motion, nothing on the site eases: a global rule makes
   every animation and transition last 0.01 ms. The choice is
   data-motion="off" on <html> and "off" in localStorage["gt:motion"]; a
   line in the head sets the attribute before the first paint. While a
   typing test runs, <body> has the attribute data-running.

   Run at 1440 by 900 and at 390 by 760 (touch), in both themes where it
   is cheap. MOTION_ONLY=B,E runs the chosen parts.

   How D measures, and why: the verdict comes from what STARTED, never
   from what is still running some frames later. Capture listeners on
   the document (put in before the page's own scripts run) take every
   transitionrun, transitionstart and animationstart, and at that moment
   read the declared duration (and iterations) of the animation that
   started, from its own getComputedTiming(). After an action the gate
   waits for the panel to be open or closed (those waits are 15 seconds,
   not budgets), waits two frames, and judges the record. A busy machine
   can make an opening take longer, or a 150 ms animation end before a
   frame is read; it cannot change what started, so it cannot change the
   answer. The real budgets stay: focus within two frames (E), focus back
   within 300 ms (E).

     A. The tokens, in node (no browser; runs without BASE_URL). The
        stylesheets in src/assets/css/partials are read as text. The
        tokens file defines the durations (--t-fast, --t-enter, --t-exit,
        --t-page, --t-count) and the curves (--ease, --ease-exit,
        --ease-spring, the last as a linear() inside @supports), and not
        --t-med, --t-slow, --ease-elastic or --move-near, which nothing
        uses. In every stylesheet but those in OWN, each with its reason,
        every animation and transition that lasts takes its duration from
        a --t- token, or from a time named in the rule (NAMED), and its
        curve from --ease... or linear, and neither it nor a keyframe
        moves a layout property (or "all"). Left out: 0s, 0ms and .01ms,
        and anything in a reduced-motion block or under
        [data-motion="off"].

     B. Nothing new moves during a typing run. On /practice/ the words are
        typed at about 12 keys a second, all but the last three
        characters. From the moment <body> has data-running, every
        transition and animation that starts is recorded (its kind, its
        name, and what it started on). Each distinct one must match the
        ALLOWED list below, which names the feature it belongs to and was
        built from what the site does today: this release adds no motion.
        Anything else fails, with its record printed. And no view
        transition is active during the run.
     D. Off means off. With the device asking for reduced motion, and with
        the switch turned off in Settings (the real way: the page is opened,
        #pref-motion is flipped, and the same browser context goes on to
        the checks, so the head line must set the attribute at
        DOMContentLoaded on the next page), the search
        panel, the picture menu and a header section panel are opened and
        closed, and after each action, two frames later, no animation or
        transition that is still going lasts longer than 1 ms. A whole
        test is typed and its results shown with the same result. As a
        control, with nothing set, opening the search panel does show an
        animation or a transition longer than 1 ms, so the check is not
        passing on a page that never moves.
     E. Focus moves at once. With motion on, "/" puts focus inside the
        search panel within two frames, and Escape takes it out of the
        panel within two frames and closes (or is closing) the panel. The
        picture menu takes focus within two frames, and gives it back to
        the control that opened it within 300 ms of Escape.
     C. The page change (release 451). One rule in the head of every page,
        <style id="gt-page-change" media="(prefers-reduced-motion:
        no-preference)">@view-transition{navigation:auto}</style>, makes
        the browser cross-fade from one page to the next; the Motion switch
        sets its media to "not all" (at once, and in the head of the next
        page), and a device that asks for less motion never matches it. A
        key or a press ends the fade, and a test that is running is never
        faded away from. Run at 390 (touch) and 1440, by real clicks.
        Every duration here is the one DECLARED for the animation, read
        when the page is revealed, never a clock, so a busy machine cannot
        change the answer. The transition checks print SKIP in a browser
        with no pagereveal event or no view transitions; C1 always runs.
          C1. The rule is there with its media, goes to "not all" with the
              switch (on Settings at once, and at DOMContentLoaded on the
              next page) and comes back.
          C2. A click from /lessons/ to another page is a view transition
              whose ::view-transition animations all declare 250 ms or
              less.
          C3. With the device asking for less motion, and with the switch
              off, the same click has pagereveal with no transition.
          C4. Arriving at the typing test, the first key is taken by the
              test, and within two frames of it no ::view-transition
              animation is running (if the fade had already ended, only
              the first half is judged, and the detail says so).
          C5. Leaving a test that is running (data-running) is never a
              transition.
          C6. The page change adds at most 0.02 of layout shift without
              recent input, on the pages C2 arrives at.
          C7. The first frame's cost: five page changes with motion on and
              five with the switch off, at 4 times slower CPU (390), click
              to pagereveal, the medians and their difference printed. It
              is judged only when MOTION_PAGE_ALLOWANCE_MS is set (the
              allowance waits on a reading from a real device,
              plans/motion.md, section 1); otherwise the line is a NOTE.
     K. The key answers at once (plans/motion-2.md, M2). On a words test at
        both widths: the frame after a key, the typed letter already has
        the color it will keep, and a wrong one too, with no transition of
        its own; the cursor slides within a line and is placed, with no
        animation, when the line changes; and on a computer the run's
        buttons above the text are clear from the run's first frame, then
        come when the mouse moves.
     O. One opening, one closing, one dim (plans/motion-2.md, M3). A box in
        the middle of a computer's window (a book's About), a sheet at the
        bottom of a phone (Filters) and search are opened, closed, and
        closed again 90 ms after they open, and read in every frame. The
        dim starts clear and comes up; a sheet is solid from its first
        frame and starts below the edge; a box starts clear; a closing is
        under 300 ms; and one closed early goes from where it was, with no
        jump of its place or its strength. In the stylesheets every dim is
        the one in dialog.css, bar DIMS.
     Q. The menus are one (plans/motion-2.md, M5). On a computer Mode,
        Options, Pinned, New here? and your picture's menu each start clear
        and a little high, and leave as a fade of under 300 ms, in their
        place. Moving between two of the header's panels, the new one is
        whole from its first frame and the old one fades over it. On a
        phone, Settings opened in the picture menu's place leaves the
        sheet's top edge where it was. Settings opened over a page fades the
        page out and never leaves the screen blank; and search on a phone,
        which is the whole screen, comes with its ground.
     T. What changes at once (plans/motion-2.md, M6), with motion on. A
        change of theme starts no transition, so no link keeps the old
        theme's color on the new ground; a search of the lessons, which
        opens every stage together, turns no chevron; and the preview in
        Settings slides its cursor as the typing test does, at the speed
        chosen, by a transform.
     P. Letting go (plans/motion-2.md, M7). On a phone every sheet can be
        pulled down: the library's Filters, a book's About, the test's
        setup, its rules and your picture's menu. It follows the finger and
        its dim goes by the distance; let go early it settles back, and
        nothing is left written on it; let go past the mark it carries on
        down, still solid, and opened again it stands on the screen. One
        that is scrolled down stays put, and so does one whose field is
        under the finger.
     G. The games (plans/motion-2.md, M8). With every frame held up by 90
        ms, as on a slow phone, the round's clock keeps real time within 4
        percent in Fireworks, Keep the Fire and Star Shooter. Typing Race
        shows a whole speed, changed at most five times a second. A round's
        end card rises in, its score counts from its start without being
        shown first, and nothing else on it counts.
     S. The switch. On /settings/accessibility/ it is there, on, with an
        empty note; turning it off sets the attribute and the stored
        value with no reload, the reload keeps it off (and the attribute
        is there at DOMContentLoaded); turning it on removes both. With
        the device asking for less motion the switch is off, disabled,
        and the note says why.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-motion.mjs
          (npm run motion; needs _site served, an OG_SKIP=1 build is
          fine; GT_ACCOUNTS=1 for the build with accounts) */
import { chromium } from "./lib/gate-browser.mjs";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const ONLY = new Set((process.env.MOTION_ONLY || "A,B,C,D,E,G,K,O,P,Q,T,S").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean));
const NOTE = "This device asks for less motion, so motion is off.";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 600) : ""}`);
  return ok;
}
const skip = (label, why) => console.log(`  SKIP  ${label}  ${why}`);
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\nmotion: ${pass} passed, ${fail} failed`); process.exit(1); });

const SIZES = [{ name: "1440", viewport: { width: 1440, height: 900 }, touch: false }, { name: "390", viewport: { width: 390, height: 760 }, touch: true }];
const THEMES = ["light", "dark"];

/* A part or a step never crashes the gate: its error is a FAIL line. */
async function attempt(label, fn) {
  try { return await fn(); } catch (err) { chk(false, `${label}: it could not be checked`, err?.message ?? err); return undefined; }
}
/* One context and page, closed after. */
async function withPage(browser, o, fn) {
  const ctx = await browser.newContext({
    viewport: o.viewport, hasTouch: !!o.touch, isMobile: !!o.touch, serviceWorkers: "block",
    ...(o.reduce ? { reducedMotion: "reduce" } : { reducedMotion: "no-preference" }),
  });
  try {
    if (o.init) await ctx.addInitScript(o.init);
    await ctx.addInitScript(({ theme }) => {
      try { if (theme) localStorage.setItem("tt:theme", theme); } catch {}
      document.addEventListener("DOMContentLoaded", () => { window.__dclMotion = document.documentElement.getAttribute("data-motion"); });
      /* Every start, with the duration declared for it, read when it starts (see D in the header). */
      window.__starts = [];
      const name = (el) => (el instanceof Element ? el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : "") : "?");
      const note = (e, type, what) => {
        let dur = null, iter = null;
        try {
          const t = e.target;
          const list = t && t.getAnimations ? t.getAnimations({ subtree: !!e.pseudoElement }) : [];
          const a = list.find((x) => (type === "transition" ? x.transitionProperty === what : x.animationName === what));
          if (a) { const ct = a.effect.getComputedTiming(); dur = typeof ct.duration === "number" ? ct.duration : parseFloat(ct.duration); iter = ct.iterations; }
        } catch {}
        window.__starts.push({ type, what, on: name(e.target) + (e.pseudoElement || ""), dur, iter });
      };
      document.addEventListener("transitionrun", (e) => note(e, "transition", e.propertyName), true);
      document.addEventListener("transitionstart", (e) => note(e, "transition", e.propertyName), true);
      document.addEventListener("animationstart", (e) => note(e, "animation", e.animationName), true);
    }, { theme: o.theme || "" });
    const p = await ctx.newPage();
    return await fn(p, ctx);
  } finally { await ctx.close().catch(() => {}); }
}
const frames = (p, n = 2) => p.evaluate((n) => new Promise((done) => { const f = (i) => (i ? requestAnimationFrame(() => f(i - 1)) : done()); f(n); }), n);

/* ---- the words of a test, and typing them ---- */
/* The typing page is painted before its engine is there, and a press before
   then finds nothing: on a busy machine that is later than any fixed pause. */
async function engineUp(p) {
  if (!/\/practice\/(\?|$)/.test(p.url())) return;
  await p.waitForFunction(() => !!(window.__tt && window.__tt.renderer), null, { timeout: 15000 });
}
async function openTest(p, count) {
  await p.goto(`${BASE}/practice/?mode=words&words=${count}`, { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  await engineUp(p);
  await p.waitForTimeout(300);
  const text = await p.evaluate(() => {
    const words = [...document.querySelectorAll(".tt-word")].map((w) => [...w.querySelectorAll(".tt-char")].map((c) => c.textContent).join("")).filter((w) => w !== "");
    /* A word's own characters may include its space already; add one only where none is drawn. */
    if (words.length) { const j = words.join(""); return /\s/.test(j) ? j : words.join(" "); }
    const t = window.__tt && window.__tt.targetArr;
    return t ? t.join("") : "";
  });
  await p.click("#tt-stage").catch(() => {});
  /* The space is drawn as one that does not break, and that is no key: sent
     right after another it is dropped, as an echo of it (input-capture.js). */
  return text.replace(/\u00a0/g, " ");
}

/* ---- B. what may start during a run: one entry for each feature that moves today ---- */
const FADE_PROPS = /^(opacity|visibility|transform|translate|filter|background(-color)?|color|border(-color)?|box-shadow|outline(-color)?|fill|stroke|width|height|max-height|margin(-\w+)?|padding(-\w+)?|inset(-\w+)?|top|left|right|bottom)$/;
const ALLOWED = [
  /* The cursor: it blinks, it fades its blink while a key is held, and it glides to the next letter. */
  { what: "cursor blink (tt-blink, tt-blink-fade)", test: (r) => r.type === "animation" && /^tt-blink(-fade)?$/.test(r.name) },
  { what: "cursor glide", test: (r) => r.type === "transition" && /(tt-cursor|tt-caret|tt-cur\b)/.test(r.chain) },
  /* A typed letter: its small glow, and the two steps of an erased one. */
  { what: "typed-letter effects (ttTypedGlow, ttErased1, ttErased2)", test: (r) => r.type === "animation" && /^(ttTypedGlow|ttErased[12])$/.test(r.name) },
  /* A letter's color is not here: it is drawn at once (part K). */
  /* The numbers and the bar under the text. */
  { what: "readouts and progress (#tt-live, .tt-progress)", test: (r) => /(tt-live|tt-progress|tt-readout|tt-stat)/.test(r.chain) && (r.type === "transition" ? FADE_PROPS.test(r.name) : true) },
  /* The header, mode row, caption, test bar, bottom bar and the area under the test (.practice-page__bottom) fading while a run starts and ends. */
  { what: "header, mode row, caption, test bar, bottom bar and the area under the test fading", test: (r) => r.type === "transition" && /(site-header|tt-mode-row|tt-caption|test-bar|tab-bar|practice-page__bottom)/.test(r.chain) && FADE_PROPS.test(r.name) },
  /* The test bar's pause and stop buttons (and the like) arriving when a run starts. */
  { what: "test bar run buttons arriving (tt-run-in)", test: (r) => r.type === "animation" && r.name === "tt-run-in" && /test-bar/.test(r.chain) },
  /* The on-screen keyboard and the hand guide, if shown. */
  { what: "on-screen keyboard and hand guide", test: (r) => /(live-kb|tt-live-keyboard|hand-guide|tt-hands|tt-hand)/.test(r.chain) },
];

function recorder() {
  const sel = (el) => {
    if (!(el instanceof Element)) return String(el && el.nodeName);
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const c = [...el.classList].slice(0, 3);
    return c.length ? s + "." + c.join(".") : s;
  };
  const rec = [];
  window.__motionRec = rec;
  window.__motionOn = false;
  window.__motionVT = [];
  const add = (e, type, name) => {
    if (!window.__motionOn) return;
    const el = e.target;
    const anc = el instanceof Element && el.parentElement ? el.parentElement.closest("[id]") : null;
    const chain = [];
    for (let x = el; x instanceof Element && chain.length < 8; x = x.parentElement) chain.push(sel(x));
    rec.push({ type, name, sel: sel(el), anc: anc ? "#" + anc.id : "", pseudo: e.pseudoElement || "", chain: chain.join(" < ") });
  };
  document.addEventListener("transitionrun", (e) => add(e, "transition", e.propertyName), true);
  document.addEventListener("animationstart", (e) => add(e, "animation", e.animationName), true);
  const tick = () => {
    if (!window.__motionOn && document.body && document.body.hasAttribute("data-running")) window.__motionOn = true;
    if ("activeViewTransition" in document && document.activeViewTransition) window.__motionVT.push(performance.now());
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

async function partB(browser) {
  console.log("B. Nothing new moves during a typing run");
  const seen = new Map();
  for (const sz of SIZES) for (const theme of THEMES) {
    const label = `B. ${sz.name}, ${theme}`;
    await attempt(label, () => withPage(browser, { ...sz, theme }, async (p) => {
      const text = await openTest(p, 25);
      if (!text) { chk(false, `${label}: the words could not be read from the page`); return; }
      await p.evaluate(recorder);
      const run = text.slice(0, Math.max(0, text.length - 3));
      for (let i = 0; i < run.length; i++) {
        await p.keyboard.type(run[i]);
        await p.waitForTimeout(83);
      }
      await frames(p, 3);
      const out = await p.evaluate(() => ({ rec: window.__motionRec, on: window.__motionOn, vt: window.__motionVT.length, hasVT: "activeViewTransition" in document }));
      const distinct = new Map();
      for (const r of out.rec) {
        const k = `${r.type}|${r.name}|${r.sel}|${r.pseudo}`;
        if (!distinct.has(k)) distinct.set(k, { ...r, n: 0 });
        distinct.get(k).n++;
      }
      const bad = [];
      for (const r of distinct.values()) {
        const hit = ALLOWED.find((a) => a.test(r));
        if (hit) { const w = seen.get(hit.what) || new Set(); w.add(`${r.type}:${r.name}`); seen.set(hit.what, w); } else bad.push(r);
      }
      chk(out.on && run.length > 20, `${label}: the run started (body has data-running) and ${run.length} characters were typed`, out.on ? "" : "data-running never appeared");
      chk(bad.length === 0, `${label}: ${distinct.size} distinct transitions and animations started during the run, ${bad.length} not on the allowed list`,
        bad.map((r) => `${r.type} ${r.name} on ${r.sel}${r.pseudo} (in ${r.anc || "no id"}; ${r.n}x)`).join(" || "));
      chk(!out.hasVT || out.vt === 0, `${label}: no view transition is active during the run${out.hasVT ? "" : " (this browser has no activeViewTransition)"}`, out.vt);
    }));
  }
  console.log("  allowed, and what matched each:");
  for (const a of ALLOWED) console.log(`    - ${a.what}: ${seen.has(a.what) ? [...seen.get(a.what)].sort().join(", ") : "(nothing started)"}`);
}

/* ---- D. off means off ---- */
/* The record of starts: forget what came before an action, and after it (two frames on) take what started. */
const resetStarts = (p) => p.evaluate(() => { window.__starts = []; });
const takeStarts = async (p) => { await frames(p, 2); return p.evaluate(() => window.__starts.splice(0)); };
/* The starts whose declared duration is over 1 ms. */
const longOnes = async (p) => (await takeStarts(p)).filter((r) => r.dur > 1).map((r) => `${r.type} ${r.what} ${r.dur}ms${r.iter === Infinity ? " infinite" : ""} on ${r.on}`);
const dialogOpen = (p, css) => p.evaluate((css) => { const d = document.querySelector(css); return !!d && d.hasAttribute("open"); }, css);

async function panelsD(p, sz, label) {
  const check = async (what) => { const l = await longOnes(p); chk(l.length === 0, `${label}: ${what}: nothing that started lasts longer than 1 ms`, l.join("; ")); };
  /* the search panel */
  await attempt(`${label}: search panel`, async () => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    await resetStarts(p);
    await p.keyboard.press("/");
    await p.waitForSelector("dialog.site-search[open]", { timeout: 15000 });
    await check("search panel opened");
    await resetStarts(p);
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.querySelector("dialog.site-search[open]"), null, { timeout: 15000 });
    await check("search panel closed");
  });
  /* the picture menu */
  await attempt(`${label}: picture menu`, async () => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    const opener = sz.touch ? "#you-tab" : "#section-button-you";
    if (!(await p.locator(opener).count()) || !(await p.locator(opener).first().isVisible())) { skip(`${label}: picture menu`, `${opener} is not on this page in this build`); return; }
    await resetStarts(p);
    if (sz.touch) await p.tap(opener); else await p.click(opener);
    await p.waitForSelector("dialog.picture-menu[open]", { timeout: 15000 });
    await check("picture menu opened");
    await resetStarts(p);
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.querySelector("dialog.picture-menu[open]"), null, { timeout: 15000 });
    await check("picture menu closed");
  });
  /* a header section panel, at 1440 */
  if (!sz.touch) await attempt(`${label}: section panel`, async () => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    const btn = p.locator(".section-nav__button").first();
    const panelId = await btn.getAttribute("aria-controls");
    await resetStarts(p);
    /* Opened from the keyboard, with the pointer parked off the header:
       a pointer resting on the button starts the header's own
       open-on-hover timer (nav.js), which on a loaded machine can fire
       after Escape and open the panel again, so the closing was never
       seen (two runs of the release check, December 12, 2026). */
    await p.mouse.move(720, 700);
    await btn.focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction((id) => { const e = document.getElementById(id); return !!e && !e.hidden; }, panelId, { timeout: 15000 });
    await check("section panel opened");
    await resetStarts(p);
    await p.keyboard.press("Escape");
    await p.waitForFunction((id) => { const e = document.getElementById(id); return !e || e.hidden; }, panelId, { timeout: 15000 });
    await check("section panel closed");
  });
  /* a whole test and its results */
  await attempt(`${label}: a test`, async () => {
    const text = await openTest(p, 10);
    if (!text) { chk(false, `${label}: the test's words could not be read`); return; }
    await resetStarts(p);
    for (const ch of text) { await p.keyboard.type(ch); await p.waitForTimeout(60); }
    await p.waitForSelector("#tt-results", { state: "visible", timeout: 15000 });
    await check("a whole test typed, results shown");
  });
}

async function partD(browser) {
  console.log("D. Off means off");
  for (const sz of SIZES) {
    await attempt(`D. ${sz.name}, device`, () => withPage(browser, { ...sz, reduce: true }, (p) => panelsD(p, sz, `D. ${sz.name}, the device asks for less motion`)));
    await attempt(`D. ${sz.name}, switch`, () => withPage(browser, sz, async (p) => {
      await openSettings(p);
      const before = await switchState(p);
      if (!before) { chk(false, `D. ${sz.name}, the switch off: #pref-motion is not on Settings, so it cannot be turned off`); return; }
      await flip(p);
      const mid = await switchState(p);
      chk(!!mid && mid.attr === "off" && !mid.checked, `D. ${sz.name}, the switch is turned off in Settings`, JSON.stringify(mid));
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      const dcl = await p.evaluate(() => window.__dclMotion);
      chk(dcl === "off", `D. ${sz.name}, the switch off: <html> has data-motion="off" at DOMContentLoaded, before first paint`, `saw ${JSON.stringify(dcl)}`);
      await panelsD(p, sz, `D. ${sz.name}, the switch off`);
    }));
  }
  /* the control: with nothing set, something does move */
  await attempt("D. control", () => withPage(browser, SIZES[0], async (p) => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    await resetStarts(p);
    await p.keyboard.press("/");
    await p.waitForSelector("dialog.site-search[open]", { timeout: 15000 });
    /* what started, not what is still running: a slow machine does not change it */
    const l = (await takeStarts(p)).filter((r) => r.dur > 1).map((r) => `${r.what} ${r.dur}ms`);
    chk(l.length > 0, "D. control: with nothing set, opening the search panel starts an animation or transition longer than 1 ms, so the checks above can fail", l.join(", "));
  }));
}

/* ---- K. the key answers at once ---- */
async function partK(browser) {
  console.log("K. The key answers at once");
  for (const sz of SIZES) {
    const label = `K. ${sz.name}`;
    await attempt(label, () => withPage(browser, sz, async (p) => {
      const text = await openTest(p, 50);
      if (!text) { chk(false, `${label}: the words could not be read from the page`); return; }
      /* On each key: the frame after it, and what the cursor does. */
      await p.evaluate(() => {
        window.__keys = [];
        const acts = document.querySelector(".tt-live-acts");
        window.__acts = [];
        const watch = () => {
          if (document.body.hasAttribute("data-running") && acts) window.__acts.push(+getComputedStyle(acts).opacity);
          if (window.__acts.length < 30) requestAnimationFrame(watch);
        };
        requestAnimationFrame(watch);
        document.addEventListener("keydown", () => requestAnimationFrame(() => {
          const chars = [...document.querySelectorAll("#tt-text .tt-char")];
          const i = chars.findIndex((c) => !/tt-char--(correct|incorrect)/.test(c.className));
          const c = chars[i - 1], n = chars[i], caret = document.querySelector("#tt-text .tt-caret");
          if (!c || !n) return;
          window.__keys.push({
            i, cls: c.className, color: getComputedStyle(c).color, own: c.getAnimations().length, el: i - 1,
            line: Math.abs(c.getBoundingClientRect().top - n.getBoundingClientRect().top) > 4,
            slides: caret.getAnimations().filter((a) => a.playState === "running" && a.effect.getKeyframes().some((k) => "transform" in k)).length,
          });
        }), true);
      });
      await p.keyboard.type(text[0]);
      await p.waitForFunction(() => window.__acts.length >= 20, null, { timeout: 15000 });
      if (!sz.touch) {
        const acts = await p.evaluate(() => window.__acts);
        chk(Math.max(...acts) < 0.02, `${label}: the run's buttons are clear from the run's first frame`, `at most ${Math.max(...acts)}`);
        await p.mouse.move(600, 600); await p.mouse.move(640, 620);
        const shown = await p.waitForFunction(() => +getComputedStyle(document.querySelector(".tt-live-acts")).opacity > 0.98, null, { timeout: 5000 }).then(() => true, () => false);
        chk(shown, `${label}: and come when the mouse moves`);
      }
      /* One wrong key, then on over three line ends. */
      let from = 1;
      while (text[from] === " ") await p.keyboard.type(text[from++]);
      await p.keyboard.type(text[from] === "q" ? "z" : "q");
      /* Its own frame, or the next key's look is the only one taken. */
      await p.waitForTimeout(60);
      for (let i = from + 1, lines = 0; i < text.length - 2 && lines < 3; i++) {
        await p.keyboard.type(text[i]);
        await p.waitForTimeout(30);
        if (i % 8 === 0) lines = await p.evaluate(() => window.__keys.filter((k) => k.line).length);
      }
      await p.waitForTimeout(400);
      const { keys, last } = await p.evaluate(() => {
        const chars = [...document.querySelectorAll("#tt-text .tt-char")];
        return { keys: window.__keys, last: window.__keys.map((k) => getComputedStyle(chars[k.el]).color) };
      });
      const late = keys.filter((k, n) => k.own || k.color !== last[n]);
      chk(keys.length > 20 && !late.length, `${label}: each of ${keys.length} typed letters has its color in the frame after its key`, late.length ? `${late.length} late, such as ${JSON.stringify(late[0])}` : "");
      chk(keys.some((k) => /incorrect/.test(k.cls)), `${label}: a wrong letter among them`);
      const ends = keys.filter((k) => k.line), inside = keys.filter((k) => !k.line);
      chk(ends.length >= 3 && ends.every((k) => !k.slides), `${label}: the cursor is placed, not slid, at ${ends.length} line ends`, JSON.stringify(ends.filter((k) => k.slides).slice(0, 2)));
      chk(inside.filter((k) => k.slides).length > inside.length * 0.8, `${label}: and slides from letter to letter within a line`, `${inside.filter((k) => k.slides).length} of ${inside.length}`);
    }));
    /* Extra letters at the end of a word (engine/word-line.js) can push the
       word to the next line, and the cursor with it. */
    await attempt(`${label}, extra letters`, () => withPage(browser, sz, async (p) => {
      const text = await openTest(p, 50);
      if (!text) { chk(false, `${label}: the words could not be read from the page`); return; }
      const look = () => p.evaluate(async () => {
        await new Promise((f) => requestAnimationFrame(() => f()));
        const R = window.__tt.renderer;
        return { y: R._pos[R.cursor * 4 + 1], slides: !!R._glideNow && R._glideNow.a.playState === "running" };
      });
      let pushed = 0, slid = 0, held = 0;
      for (let i = 0; i < text.length - 1 && pushed < 2; i++) {
        if (text[i] === " ") {
          let was = (await look()).y, n = 0;
          for (; n < 6; n++) {
            await p.keyboard.type("q");
            const now = await look();
            held++;
            if (Math.abs(now.y - was) > 4) { pushed++; if (now.slides) slid++; }
            was = now.y;
          }
          for (; n > 0; n--) await p.keyboard.press("Backspace");
        }
        await p.keyboard.type(text[i]);
      }
      chk(pushed >= 2 && !slid, `${label}: when extra letters push a word to the next line, the cursor is placed there and not slid`, JSON.stringify({ held, pushed, slid }));
    }));
  }
}

/* ---- O. one opening, one closing, one dim ---- */
/* Behind these the page is not dimmed: the settings panel is the page, your
   picture's menu hangs from it on a computer, search on a phone is the whole
   screen, and a place's choices in your room leave the room in view. */
const DIMS = [/gt-panel::backdrop/, /picture-menu::backdrop/, /site-search::backdrop/, /quarters-sheet\.is-pop::backdrop/, /^dialog::backdrop/];
const watchDialog = (p, sel, act) => p.evaluate(({ sel, act }) => new Promise((done) => {
  const out = [], t0 = performance.now();
  const d = document.querySelector(sel);
  if (act === "close") d.close(); else d.showModal();
  const early = act === "early" ? performance.now() + 90 : 0;
  let from = null;
  const read = () => {
    const now = performance.now();
    const c = getComputedStyle(d), m = new DOMMatrix(c.transform === "none" ? "" : c.transform);
    out.push({ t: now - t0, open: d.open, seen: c.display !== "none", o: +c.opacity, x: m.m41, y: m.m42, dim: +getComputedStyle(d, "::backdrop").opacity });
    /* Where the fade starts, from its own keyframes: no frame has to be caught. */
    if (early && !from && now > early) {
      const was = { o: +c.opacity, y: m.m42 };
      d.close();
      const k = d.getAnimations().filter((a) => a.transitionProperty === "opacity" && a.effect.getKeyframes().at(-1).opacity === "0")[0];
      from = { was, starts: k ? +k.effect.getKeyframes()[0].opacity : null };
    }
    if (now - t0 < 900) requestAnimationFrame(read); else done({ out, from, h: d.offsetHeight });
  };
  read();
}), { sel, act });
async function partO(browser) {
  console.log("O. One opening, one closing, one dim");
  const css = readdirSync(CSS_DIR, { recursive: true }).map(String).filter((f) => f.endsWith(".css")).map((f) => join(CSS_DIR, f));
  const odd = [];
  for (const f of css) for (const m of stripComments(readFileSync(f, "utf8")).matchAll(/([^{}]*::backdrop[^{}]*)\{([^}]*background[^}]*)\}/g)) {
    const sel = m[1].trim();
    if (!DIMS.some((re) => re.test(sel))) odd.push(`${relative(CSS_DIR, f)}: ${sel}`);
  }
  chk(!odd.length, `O. one dim for every dialog and sheet (components/dialog.css)`, odd.join("; "));
  const CASES = [
    { what: "a box on a computer", sz: SIZES[0], url: "/library/a-christmas-carol/", sel: "dialog.book-about", solid: false },
    { what: "a sheet on a phone", sz: SIZES[1], url: "/library/", sel: "dialog.lc-sheet", solid: true },
    { what: "a dialog on a phone", sz: SIZES[1], url: "/practice/", sel: "dialog.rules-dialog", solid: true },
  ];
  for (const c of CASES) await attempt(`O. ${c.what}`, () => withPage(browser, c.sz, async (p) => {
    const label = `O. ${c.what}`;
    await p.goto(BASE + c.url, { waitUntil: "load" });
    await p.waitForSelector(c.sel, { state: "attached", timeout: 15000 });
    await p.waitForTimeout(300);
    const a = await watchDialog(p, c.sel, "open");
    const f = a.out[0], z = a.out.at(-1);
    chk(f.dim < 0.05 && a.out.some((r) => r.dim > 0.1 && r.dim < 0.9) && z.dim === 1, `${label}: its dim comes up with it`, JSON.stringify([f.dim, z.dim]));
    if (c.solid) chk(a.out.every((r) => r.o === 1) && f.y > a.h * 0.8 && Math.abs(z.y) < 0.5, `${label}: solid from its first frame, it travels from below the edge`, JSON.stringify([f, a.h]));
    else chk(f.o < 0.05 && f.y > 0 && z.o === 1 && Math.abs(z.y) < 0.5, `${label}: it rises a little as it fades in`, JSON.stringify([f, z]));
    const b = await watchDialog(p, c.sel, "close");
    const end = b.out.find((r) => !r.seen);
    chk(!!end && end.t < 300 && b.out.filter((r) => r.seen).every((r) => Math.abs(r.y) < 0.5), `${label}: it leaves as a plain fade, in its place`, end ? `${Math.round(end.t)} ms` : "it never went");
    const e = await watchDialog(p, c.sel, "early");
    const shown = e.out.filter((r) => r.seen && r.o > 0.02), after = shown.filter((r) => !r.open);
    const { was, starts } = e.from || { was: {}, starts: null };
    chk(starts !== null && Math.abs(starts - was.o) < 0.02 && after.length > 2 && after.every((r) => Math.abs(r.y - was.y) < 0.5), `${label}: closed while it opens, it fades from where it is`, JSON.stringify({ was, starts, after: after.map((r) => [+r.o.toFixed(2), Math.round(r.y)]) }));
  }));
}

/* ---- P. letting go ---- */
/* Pull what `at` names down by dy in five steps, let go, and read the sheet in every frame after. */
const pullSheet = (p, sel, dy, { at = "", ms = 350 } = {}) => p.evaluate(({ sel, dy, at, ms }) => new Promise((done) => {
  const d = document.querySelector(sel), el = (at && d.querySelector(at)) || d.querySelector("h2, h3, [data-pm-close]") || d;
  const r = el.getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), y0 = r.top + r.height / 2;
  const fire = (type, y) => { const t = new Touch({ identifier: 3, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { touches: type === "touchend" ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
  const read = () => { const c = getComputedStyle(d); return { open: d.open, seen: c.display !== "none", o: +c.opacity, y: c.transform === "none" ? 0 : new DOMMatrix(c.transform).m42, dim: +(+getComputedStyle(d, "::backdrop").opacity).toFixed(2) }; };
  fire("touchstart", y0);
  let i = 0;
  const step = () => {
    fire("touchmove", y0 + (dy * ++i) / 5);
    if (i < 5) { setTimeout(step, ms / 5); return; }
    setTimeout(() => {
      const held = read(), h = d.offsetHeight, after = [];
      fire("touchend", y0 + dy);
      const t0 = performance.now();
      const watch = () => { after.push(read()); if (performance.now() - t0 < 700) requestAnimationFrame(watch); else done({ held, h, after, left: (d.getAttribute("style") || "") + [...d.attributes].filter((a) => /^data-(pull|settling)/.test(a.name)).map((a) => a.name).join() }); };
      requestAnimationFrame(watch);
    }, 150);
  };
  step();
}), { sel, dy, at, ms });
async function partP(browser) {
  console.log("P. Letting go");
  const SHEETS = [["Filters", "/library/", "dialog.lc-sheet"], ["a book's About", "/library/a-christmas-carol/", "dialog.book-about"], ["the test's rules", "/practice/", "dialog.rules-dialog"], ["the test's setup", "/practice/", "dialog.mode-sheet", "#tt-mode-summary"], ["your picture's menu", "/lessons/", "#picture-menu"]];
  for (const [name, url, sel, opener] of SHEETS) await attempt(`P. ${name}`, () => withPage(browser, SIZES[1], async (p) => {
    const label = `P. ${name}`;
    await p.goto(BASE + url, { waitUntil: "load" });
    await p.waitForSelector(sel, { state: "attached", timeout: 15000 });
    await engineUp(p);
    await p.waitForTimeout(600);
    const open = async () => { if (opener) await p.tap(opener); else await p.evaluate((s) => { document.querySelector(s).showModal(); }, sel); await p.waitForTimeout(450); };
    await open();
    const a = await pullSheet(p, sel, 40);
    chk(Math.abs(a.held.y - 40) < 1 && Math.abs(a.held.dim - (1 - 40 / a.h)) < 0.03, `${label}: follows the finger, and the dim goes by the distance`, JSON.stringify([a.held, a.h]));
    const end = a.after.at(-1);
    chk(end.open && Math.abs(end.y) < 0.5 && end.dim === 1 && !a.left && a.after.some((r) => r.y > 1 && r.y < 39), `${label}: let go early, it settles back and nothing is left on it`, JSON.stringify([end, a.left]));
    const far = Math.min(Math.round(a.h * 0.6), 150);
    const b = await pullSheet(p, sel, far);
    const seen = b.after.filter((r) => r.seen);
    chk(!b.after.at(-1).open && !b.after.at(-1).seen && seen.length > 1 && seen.every((r, i) => r.o === 1 && (i === 0 || r.y >= seen[i - 1].y - 0.5)) && seen.at(-1).y > far + 10 && !b.left, `${label}: let go past the mark, it carries on down, still solid`, JSON.stringify([far, b.h, seen.map((r) => Math.round(r.y)), b.left]));
    await open();
    const back = await p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: innerHeight - r.bottom }; }, sel);
    chk(Math.abs(back.bottom) < 1 && back.top >= 0, `${label}: opened again, it stands on the screen`, JSON.stringify(back));
  }));
  await attempt("P. hands off", () => withPage(browser, SIZES[1], async (p) => {
    await p.goto(`${BASE}/library/a-christmas-carol/`, { waitUntil: "load" });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const d = document.querySelector("dialog.book-about"); d.showModal(); const f = document.createElement("input"); f.id = "p-field"; d.querySelector("h2").after(f); const tall = document.createElement("div"); tall.style.height = "2000px"; d.append(tall); d.scrollTop = 200; return d.scrollTop; });
    await p.waitForTimeout(450);
    const scrolled = await pullSheet(p, "dialog.book-about", 150);
    chk(r > 0 && scrolled.held.y === 0 && scrolled.after.at(-1).open, "P. a sheet scrolled down stays put", JSON.stringify([r, scrolled.held]));
    await p.evaluate(() => { document.querySelector("dialog.book-about").scrollTop = 0; });
    const field = await pullSheet(p, "dialog.book-about", 150, { at: "#p-field" });
    chk(field.held.y === 0 && field.after.at(-1).open, "P. and one stays put while the finger is on a field", JSON.stringify(field.held));
  }));
}

/* ---- Q. the menus are one ---- */
/* Press a control and read an element in every frame of the next 600 ms. */
const pressAndWatch = (p, press, sels) => p.evaluate(({ press, sels }) => new Promise((done) => {
  const btn = [...document.querySelectorAll(press)].find((e) => e.getClientRects().length);
  const out = sels.map(() => []), t0 = performance.now();
  const read = () => {
    sels.forEach((s, i) => {
      const e = document.querySelector(s);
      if (!e) return;
      const c = getComputedStyle(e), m = new DOMMatrix(c.transform === "none" ? "" : c.transform);
      out[i].push({ t: performance.now() - t0, seen: c.display !== "none" && c.visibility !== "hidden", o: +c.opacity, y: m.m42, top: e.getBoundingClientRect().top, z: +c.zIndex || 0 });
    });
    if (performance.now() - t0 < 600) requestAnimationFrame(read); else done(out);
  };
  btn.click();
  requestAnimationFrame(read);
}), { press, sels });
async function partQ(browser) {
  console.log("Q. The menus are one");
  const MENUS = [
    ["Mode", "/practice/", "#tt-mode-pick", "#tt-mode-panel"], ["Options", "/practice/", ".mode-bar__options-btn", "#tt-options-panel"],
    ["Pinned", "/practice/", "#tt-pins-btn", "#tt-pins-menu"], ["New here?", "/", ".tt-welcome__button", ".tt-welcome__menu"],
    ["Your picture", "/lessons/", "#section-button-you", "#picture-menu"],
  ];
  await attempt("Q. 1440", () => withPage(browser, SIZES[0], async (p) => {
    for (const [name, url, btn, menu] of MENUS) await attempt(`Q. ${name}`, async () => {
      await p.goto(BASE + url, { waitUntil: "load" });
      await p.waitForFunction((b) => [...document.querySelectorAll(b)].some((e) => e.getClientRects().length), btn, { timeout: 15000 });
      await engineUp(p);
      await p.waitForTimeout(500);
      const [a] = await pressAndWatch(p, btn, [menu]);
      const on = a.filter((r) => r.seen);
      chk(on.length > 3 && on[0].o < 0.5 && on[0].y < 0 && on.at(-1).o === 1 && Math.abs(on.at(-1).y) < 0.5, `Q. ${name}: starts clear and a little high, and comes to rest`, JSON.stringify([on[0], on.at(-1)]));
      const [b] = await pressAndWatch(p, btn, [menu]);
      const off = b.filter((r) => r.seen);
      chk(off.length > 2 && off.at(-1).t < 300 && off.some((r) => r.o > 0 && r.o < 1) && off.every((r) => r.o < 0.02 || Math.abs(r.y) < 0.5), `Q. ${name}: leaves as a fade, in its place`, `${Math.round(off.at(-1)?.t)} ms`);
    });
    await attempt("Q. the header's panels", async () => {
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      await p.waitForTimeout(400);
      const ids = await p.evaluate(() => [...document.querySelectorAll(".section-nav__button")].filter((b) => document.getElementById(b.getAttribute("aria-controls"))?.classList.contains("section-panel--cols")).slice(0, 2).map((b) => b.getAttribute("aria-controls")));
      const btn = (id) => `.section-nav__button[aria-controls="${id}"]`;
      await pressAndWatch(p, btn(ids[0]), [`#${ids[0]}`]);
      const [was, now] = await pressAndWatch(p, btn(ids[1]), [`#${ids[0]}`, `#${ids[1]}`]);
      const fading = was.filter((r) => r.seen);
      chk(now.every((r) => r.seen && r.o === 1) && fading.length > 2 && fading.at(-1).t < 300 && fading.every((r) => r.z > now[0].z), "Q. from one of the header's panels to another, the ground holds and the old one fades over the new", JSON.stringify([fading[0], now[0]]));
    });
    await attempt("Q. Settings over a page", async () => {
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      await p.waitForFunction(() => typeof window.gtOpenPanel === "function", null, { timeout: 15000 });
      const r = await p.evaluate(() => new Promise((done) => {
        const out = [], t0 = performance.now(), main = document.querySelector("body > main, body > .site-main") || document.querySelector("main");
        const top = main.closest("body > *");
        const read = () => {
          const d = document.querySelector("dialog.gt-panel"), c = getComputedStyle(top);
          if (d && d.open) out.push({ page: c.visibility === "hidden" ? 0 : +c.opacity, panel: +getComputedStyle(d).opacity });
          if (performance.now() - t0 < 700) requestAnimationFrame(read); else done(out);
        };
        window.gtOpenPanel("/settings/", null);
        requestAnimationFrame(read);
      }));
      chk(r.length > 3 && r.every((x) => x.page + x.panel > 0.7) && r.at(-1).page === 0 && r.at(-1).panel === 1, "Q. Settings opened over a page is never a blank screen", JSON.stringify(r.slice(0, 5)));
    });
  }));
  await attempt("Q. 390, search", () => withPage(browser, SIZES[1], async (p) => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForFunction(() => typeof window.openSearch === "function", null, { timeout: 15000 });
    const r = await p.evaluate(() => new Promise((done) => {
      const out = [], t0 = performance.now();
      const read = () => {
        const d = document.querySelector("dialog.site-search");
        if (d && d.open) out.push([+(+getComputedStyle(d).opacity).toFixed(2), +(+getComputedStyle(d, "::backdrop").opacity).toFixed(2)]);
        if (performance.now() - t0 < 900) requestAnimationFrame(read); else done(out);
      };
      window.openSearch();
      requestAnimationFrame(read);
    }));
    chk(r.length > 3 && r.every(([a, b]) => Math.abs(a - b) < 0.1) && r[0][1] < 0.5 && r.at(-1)[1] === 1, "Q. on a phone search comes with its ground, and no blank screen before it", JSON.stringify(r.slice(0, 5)));
  }));
  await attempt("Q. 390", () => withPage(browser, SIZES[1], async (p) => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(500);
    if (!(await p.locator("#you-tab").count())) { skip("Q. 390", "no You tab in this build"); return; }
    await pressAndWatch(p, "#you-tab", ["#picture-menu"]);
    await p.evaluate(() => import("/assets/js/picture-menu-windows.js?v=" + (window.__cssVersion || "")));
    const at = await p.evaluate(() => document.getElementById("picture-menu").getBoundingClientRect().top);
    const [m] = await pressAndWatch(p, "#picture-menu [data-pm-window]", ["#picture-menu"]);
    chk(m.every((r) => r.top <= at + 1), "Q. a window opened in the picture menu's place leaves the sheet's edge where it was", `${Math.round(at)}, then ${[...new Set(m.map((r) => Math.round(r.top)))].join(" ")}`);
  }));
}

/* ---- T. what changes at once ---- */
async function partT(browser) {
  console.log("T. What changes at once");
  await attempt("T. the theme", () => withPage(browser, SIZES[0], async (p) => {
    await p.goto(`${BASE}/library/`, { waitUntil: "load" });
    await p.waitForFunction(() => typeof window.setTheme === "function", null, { timeout: 15000 });
    await p.waitForTimeout(500);
    for (const theme of ["dark", "light"]) {
      await resetStarts(p);
      await p.evaluate((t) => window.setTheme(t), theme);
      const s = await takeStarts(p);
      const now = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
      chk(now === theme && !s.length, `T. a change of theme (to ${theme}) starts no transition`, `${s.length}${s.length ? `, such as ${s[0].what} on ${s[0].on}` : ""}`);
    }
    await p.waitForTimeout(200);
    chk(await p.evaluate(() => !document.querySelector("[data-no-ease]")), "T. and motion is allowed again after it");
  }));
  await attempt("T. the lessons", () => withPage(browser, SIZES[0], async (p) => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForSelector("[data-lc-q]", { state: "visible", timeout: 15000 });
    await p.waitForTimeout(500);
    const before = await p.evaluate(() => document.querySelectorAll("details[data-lc-group][open]").length);
    await resetStarts(p);
    await p.fill("[data-lc-q]", "home");
    await p.waitForFunction((n) => document.querySelectorAll("details[data-lc-group][open]").length > n, before, { timeout: 15000 });
    const s = (await takeStarts(p)).filter((r) => /icon|chevron|summary/.test(r.on));
    chk(!s.length, "T. a search that opens every stage of the lessons turns no chevron", `${s.length}`);
  }));
  await attempt("T. the preview", () => withPage(browser, SIZES[0], async (p) => {
    await p.goto(`${BASE}/settings/while-you-type/`, { waitUntil: "load" });
    await p.waitForSelector(".settings-preview__play", { state: "visible", timeout: 15000 });
    await p.waitForSelector(".settings-preview__text .tt-caret", { state: "attached", timeout: 15000 });
    await p.waitForTimeout(500);
    /* An error in a frame is told, or the page would be waited for without end. */
    const r = await p.evaluate(() => new Promise((done, fail) => {
      window.addEventListener("error", (e) => fail(new Error(e.message)), { once: true });
      const seen = new Set(), t0 = performance.now(), c = document.querySelector(".settings-preview__text .tt-caret");
      document.querySelector(".settings-preview__play").click();
      const read = () => {
        for (const a of c.getAnimations()) if (a.effect.getKeyframes().some((k) => "transform" in k)) seen.add(a.effect.getTiming().duration); else if (a.transitionProperty) seen.add(a.transitionProperty);
        if (performance.now() - t0 < 2000) requestAnimationFrame(read); else done([...seen]);
      };
      requestAnimationFrame(read);
    }));
    chk(r.length === 1 && r[0] === 80, "T. the preview's cursor slides by a transform, in the 80 ms of Fast", JSON.stringify(r));
  }));
}

/* ---- G. the games ---- */
async function partG(browser) {
  console.log("G. The games");
  const play = async (p, slug) => {
    await p.goto(`${BASE}/practice/${slug}/`, { waitUntil: "load" });
    await p.waitForSelector(".gx-start__go", { state: "visible", timeout: 15000 });
    await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 });
    await p.click(".gx-start__go");
    await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 15000 });
  };
  await Promise.all(["fireworks", "keep-the-fire", "star-shooter"].map((slug) => attempt(`G. ${slug}`, () => withPage(browser, SIZES[0], async (p) => {
    await play(p, slug);
    const r = await p.evaluate(() => new Promise((done) => {
      const ms = () => window.__ttGame.snapshot().gameMs;
      /* Begun and ended on a frame of the game's own, so no part of a frame is counted. */
      const t0 = performance.now(), g0 = ms();
      let n = 0;
      const hold = () => {
        const t = performance.now();
        n++;
        if (t - t0 > 3000) { done({ ratio: (ms() - g0) / (t - t0), frames: n, state: window.__ttGame.state }); return; }
        while (performance.now() - t < 90) { /* a slow phone */ }
        requestAnimationFrame(hold);
      };
      requestAnimationFrame(hold);
    }));
    chk(r.state === "play" && r.frames < 40 && Math.abs(r.ratio - 1) < 0.04, `G. ${slug}: with every frame held up, the round's clock keeps real time`, JSON.stringify(r));
  }))));
  await attempt("G. race", () => withPage(browser, SIZES[0], async (p) => {
    await p.addInitScript(() => { window.__ttCountUp = true; });
    await play(p, "race");
    const seen = p.evaluate(() => new Promise((done) => {
      const out = [], t0 = performance.now();
      const read = () => { const v = document.querySelector('[data-hud="speed"] [data-hud-value]').textContent; if (v !== out.at(-1)) out.push(v); if (performance.now() - t0 < 3000) requestAnimationFrame(read); else done(out); };
      read();
    }));
    const text = await p.evaluate(() => window.__ttGame.snapshot().text || "");
    await p.keyboard.type(text.slice(0, 30), { delay: 90 });
    const s = await seen;
    chk(s.length > 3 && s.length <= 16 && s.every((v) => /^\d+ /.test(v)), "G. Typing Race shows a whole speed, changed at most five times a second", s.join(", "));
    /* The round is ended from its pause menu, and its card read from the first frame. */
    await p.evaluate(() => {
      window.__end = [];
      const read = () => { const e = document.querySelector(".gx-end"), b = e && e.querySelector(".gx-end__big"); if (e && !e.hidden && b) window.__end.push({ n: b.textContent.trim(), o: +getComputedStyle(e).opacity, rows: [...e.querySelectorAll("dd")].map((d) => d.textContent).join("|") }); if (window.__end.length < 120) requestAnimationFrame(read); };
      requestAnimationFrame(read);
    });
    await p.keyboard.press("Escape");
    await p.click("#gx-quit");
    await p.waitForFunction(() => window.__end.length > 60, null, { timeout: 15000 });
    const e = await p.evaluate(() => window.__end), v = e.map((x) => parseFloat(x.n.replace(/,/g, "")));
    chk(e[0].o < 0.5 && e.at(-1).o === 1, "G. the end card rises in", `${e[0].o}`);
    chk(v[0] < v.at(-1) * 0.5 && v.every((x, i) => !i || x >= v[i - 1]) && new Set(e.map((x) => x.rows)).size <= 2 && !/\b0(\.00?)?%/.test(e[0].rows), "G. its score counts from its start, and nothing else does", JSON.stringify([e[0], e.at(-1)]));
  }));
}

/* ---- E. focus moves at once ---- */
/* The page's own measure: from the key's event, two frames, then what has focus. */
const armFocus = (p, key, inside, closedCss) => p.evaluate(({ key, inside, closedCss }) => {
  window.__focusAfter = null;
  /* "/" is taken by the page before any later listener sees it, so the opening is measured from the dialog's open attribute. */
  const once = (e) => {
    if (e && e.key !== key) return;
    document.removeEventListener("keydown", once, true);
    if (mo) mo.disconnect();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const d = document.querySelector(inside);
      const ae = document.activeElement;
      window.__focusAfter = { inside: !!(d && ae && d.contains(ae)), ae: ae ? ae.tagName.toLowerCase() + (ae.id ? "#" + ae.id : "") : "none", open: !!d && d.hasAttribute("open"), closing: !!d && (d.hasAttribute("data-closing") || d.classList.contains("is-closing") || d.classList.contains("closing")) };
    }));
  };
  let mo = null;
  if (key === "/") {
    /* the panel may be built on first use, so the whole page is watched */
    mo = new MutationObserver(() => { const d0 = document.querySelector(inside); if (d0 && d0.hasAttribute("open")) once(null); });
    mo.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
  } else document.addEventListener("keydown", once, true);
}, { key, inside, closedCss });

async function partE(browser) {
  console.log("E. Focus moves at once");
  for (const sz of SIZES) {
    const label = `E. ${sz.name}`;
    await attempt(`${label}, search`, () => withPage(browser, sz, async (p) => {
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      await p.waitForTimeout(500);
      await armFocus(p, "/", "dialog.site-search", "");
      await p.keyboard.press("/");
      await p.waitForFunction(() => window.__focusAfter, null, { timeout: 15000 }).catch(() => {});
      const a = await p.evaluate(() => window.__focusAfter);
      chk(!!a && a.inside, `${label}: "/" puts focus inside the search panel within two frames`, JSON.stringify(a));
      await p.waitForTimeout(300);
      await armFocus(p, "Escape", "dialog.site-search", "");
      await p.keyboard.press("Escape");
      await p.waitForFunction(() => window.__focusAfter, null, { timeout: 15000 }).catch(() => {});
      const b = await p.evaluate(() => window.__focusAfter);
      chk(!!b && !b.inside && (!b.open || b.closing), `${label}: Escape takes focus out of the search panel and closes it (or it is closing) within two frames`, JSON.stringify(b));
    }));
    await attempt(`${label}, picture menu`, () => withPage(browser, sz, async (p) => {
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      await p.waitForTimeout(500);
      const opener = sz.touch ? "#you-tab" : "#section-button-you";
      if (!(await p.locator(opener).count()) || !(await p.locator(opener).first().isVisible())) { skip(`${label}: picture menu`, `${opener} is not on this page in this build`); return; }
      await p.evaluate(({ opener }) => {
        window.__focusAfter = null;
        const el = document.querySelector(opener);
        const once = () => { el.removeEventListener("click", once, true); requestAnimationFrame(() => requestAnimationFrame(() => { const d = document.querySelector("dialog.picture-menu"); window.__focusAfter = { inside: !!(d && d.contains(document.activeElement)), ae: document.activeElement ? document.activeElement.tagName.toLowerCase() + (document.activeElement.id ? "#" + document.activeElement.id : "") : "none", open: !!d && d.hasAttribute("open") }; })); };
        el.addEventListener("click", once, true);
      }, { opener });
      if (sz.touch) await p.tap(opener); else await p.click(opener);
      await p.waitForFunction(() => window.__focusAfter, null, { timeout: 15000 }).catch(() => {});
      const a = await p.evaluate(() => window.__focusAfter);
      chk(!!a && a.open && a.inside, `${label}: the picture menu takes focus within two frames of opening`, JSON.stringify(a));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(300);
      const back = await p.evaluate(({ opener }) => { const el = document.querySelector(opener); return { ok: !!el && (document.activeElement === el || el.contains(document.activeElement)), ae: document.activeElement ? document.activeElement.tagName.toLowerCase() + (document.activeElement.id ? "#" + document.activeElement.id : "") : "none", open: !!document.querySelector("dialog.picture-menu[open]") }; }, { opener });
      chk(back.ok && !back.open, `${label}: within 300 ms of Escape the menu is closed and focus is back on ${opener}`, JSON.stringify(back));
    }));
  }
}

/* ---- S. the switch ---- */
const switchState = (p) => p.evaluate(() => {
  const el = document.getElementById("pref-motion");
  const note = document.getElementById("pref-motion-note");
  if (!el) return null;
  const checked = el.type === "checkbox" ? el.checked : el.getAttribute("aria-checked") === "true";
  const disabled = !!el.disabled || el.getAttribute("aria-disabled") === "true";
  let stored = null; try { stored = localStorage.getItem("gt:motion"); } catch {}
  return { checked, disabled, note: note ? note.textContent.trim() : null, noteShown: !!(note && note.getClientRects().length), tip: (el && (el.closest("label") || el).getAttribute("title")) || "", describedby: (el && el.getAttribute("aria-describedby")) || "", attr: document.documentElement.getAttribute("data-motion"), stored };
});
async function openSettings(p) {
  await p.goto(`${BASE}/settings/accessibility/`, { waitUntil: "load" });
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForSelector("#pref-motion", { state: "attached", timeout: 15000 }).catch(() => {});
}
async function flip(p) {
  const el = p.locator("#pref-motion");
  await el.evaluate((e) => (e.closest("label") || e).scrollIntoView({ block: "center" }));
  const lab = p.locator("#pref-motion").locator("xpath=ancestor-or-self::label[1]");
  if (await lab.count()) await lab.first().click({ timeout: 15000 }); else await el.click({ force: true, timeout: 15000 });
  await p.waitForTimeout(250);
}

async function partS(browser) {
  console.log("S. The switch itself");
  await attempt("S. normal", () => withPage(browser, SIZES[0], async (p) => {
    await openSettings(p);
    const s0 = await switchState(p);
    chk(!!s0 && s0.checked && !s0.disabled && s0.attr === null, "S. #pref-motion is there, on, and the page has no data-motion", JSON.stringify(s0));
    chk(!!s0 && s0.note === "", "S. #pref-motion-note is empty when the switch is free", JSON.stringify(s0 && s0.note));
    if (!s0) return;
    await flip(p);
    const s1 = await switchState(p);
    chk(!!s1 && !s1.checked && s1.attr === "off" && s1.stored === "off", "S. turning it off sets data-motion=\"off\" and gt:motion=\"off\" without a reload", JSON.stringify(s1));
    await p.reload({ waitUntil: "load" });
    const dcl = await p.evaluate(() => window.__dclMotion);
    await p.waitForSelector("#pref-motion", { state: "attached", timeout: 15000 }).catch(() => {});
    /* Settings fills its switches in from a module of its own, which may
       land just after load. */
    await p.waitForFunction(() => !document.getElementById("pref-motion").checked, null, { timeout: 5000 }).catch(() => {});
    const s2 = await switchState(p);
    chk(dcl === "off" && !!s2 && !s2.checked && s2.attr === "off" && s2.stored === "off", "S. the reload keeps it off, and the attribute is there at DOMContentLoaded", JSON.stringify({ dcl, s2 }));
    await flip(p);
    const s3 = await switchState(p);
    chk(!!s3 && s3.checked && s3.attr === null && s3.stored === null, "S. turning it on removes the attribute and the stored value", JSON.stringify(s3));
  }));
  await attempt("S. device", () => withPage(browser, { ...SIZES[0], reduce: true }, async (p) => {
    await openSettings(p);
    const s = await switchState(p);
    chk(!!s && !s.checked && s.disabled && s.note === NOTE && !s.noteShown && s.tip === NOTE && s.describedby === "pref-motion-note", "S. with the device asking for less motion, the switch shows off and is disabled; why is its tooltip and its description, and no sentence shows on the page", JSON.stringify(s));
  }));
}

/* ---- C. the page change ---- */
/* In every document: what its pagereveal saw, the declared durations of the ::view-transition animations, the layout shifts, the click's time. */
const VT_INIT = () => {
  window.__vt = { revealed: false, vt: null, settled: false, dur: [], at: 0, lat: null, err: "" };
  window.__ls = [];
  const pseudoAnims = () => {
    const seen = new Set(), out = [];
    for (const a of [...document.getAnimations(), ...(document.documentElement.getAnimations ? document.documentElement.getAnimations({ subtree: true }) : [])]) {
      if (seen.has(a)) continue; seen.add(a);
      const pe = a.effect && a.effect.pseudoElement;
      if (pe && String(pe).startsWith("::view-transition")) out.push(a);
    }
    return out;
  };
  window.__vtAnims = pseudoAnims;
  document.addEventListener("click", () => { try { sessionStorage.setItem("__clickAt", String(Date.now())); } catch {} }, true);
  document.addEventListener("DOMContentLoaded", () => { const e = document.getElementById("gt-page-change"); window.__dclPC = e ? e.media : null; });
  addEventListener("pagereveal", (e) => {
    const v = window.__vt, t = e.viewTransition;
    v.revealed = true; v.at = Date.now(); v.vt = !!t;
    try { const c = Number(sessionStorage.getItem("__clickAt")); v.lat = c ? v.at - c : null; } catch {}
    if (!t) { v.settled = true; return; }
    t.ready.then(() => {
      for (const a of pseudoAnims()) { let d = null; try { const ct = a.effect.getComputedTiming(); d = typeof ct.duration === "number" ? ct.duration : parseFloat(ct.duration); } catch {} v.dur.push({ pe: String(a.effect.pseudoElement), d }); }
      v.settled = true;
    }).catch((x) => { v.err = String(x && x.name || x); v.settled = true; });
    t.finished.then(() => { window.__vtDone = performance.now(); }, () => { window.__vtDone = performance.now(); });
  });
  try {
    new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__ls.push({ v: e.value, input: e.hadRecentInput }); }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};
const canVT = (p) => p.evaluate(() => "onpagereveal" in window && typeof CSS !== "undefined" && CSS.supports("view-transition-name", "x"));
/* A same-origin link on this page, other than the page itself, for a click (1440). */
const pickLink = (p, re) => p.evaluate((re) => {
  const rx = re ? new RegExp(re) : null;
  for (const a of document.querySelectorAll("main a[href^='/'], .site-header a[href^='/']")) {
    const h = a.getAttribute("href");
    if (h.startsWith("//") || h.startsWith("/#") || a.target === "_blank" || a.hasAttribute("download")) continue;
    const u = new URL(h, location.href);
    if (u.pathname === location.pathname) continue;
    if (rx && !rx.test(u.pathname)) continue;
    const r = a.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || getComputedStyle(a).visibility === "hidden") continue;
    return h;
  }
  return null;
}, re ? re.source : "");
/* The click that changes the page: the bottom bar's tab at 390, a link at 1440. null when there is nothing to press. */
async function pressToGo(p, sz, tab, linkRe) {
  p.on("dialog", (d) => d.accept().catch(() => {}));
  const before = await p.evaluate(() => performance.timeOrigin);
  if (sz.touch) {
    const sel = `.tab-bar [data-tab="${tab}"]`;
    if (!(await p.locator(sel).count())) return null;
    await p.tap(sel);
  } else {
    const h = await pickLink(p, linkRe);
    if (!h) return null;
    await p.locator(`:is(main, .site-header) a[href="${h}"]`).first().click({ timeout: 15000 });
  }
  await p.waitForFunction((t) => performance.timeOrigin !== t, before, { timeout: 15000 });
  await p.waitForFunction(() => !!window.__vt && window.__vt.revealed, null, { timeout: 15000 });
  return true;
}
/* A link followed where it stands, whether or not it is on screen: a
   running test puts the header and the bar away, and a phone's tabs
   lead to menus, so parts C4 and C5 follow a link by its own click. It
   is the same navigation a press makes. */
async function followLink(p, re) {
  p.on("dialog", (d) => d.accept().catch(() => {}));
  const before = await p.evaluate(() => performance.timeOrigin);
  const href = await p.evaluate((src) => {
    const re = new RegExp(src);
    for (const a of document.querySelectorAll("a[href]")) {
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname || a.target || a.hasAttribute("download")) continue;
      if (re.test(u.pathname)) { a.click(); return u.pathname; }
    }
    return null;
  }, re.source);
  if (!href) return null;
  await p.waitForFunction((t) => performance.timeOrigin !== t, before, { timeout: 15000 });
  await p.waitForFunction(() => !!window.__vt && window.__vt.revealed, null, { timeout: 15000 });
  return href;
}
const settledVT = async (p) => { await p.waitForFunction(() => window.__vt && window.__vt.settled, null, { timeout: 15000 }).catch(() => {}); return p.evaluate(() => window.__vt); };
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : NaN; };
/* The switch turned off in Settings, as a visitor does. */
async function turnOff(p, label) {
  await openSettings(p);
  if (!(await switchState(p))) { chk(false, `${label}: #pref-motion is not on Settings, so it cannot be turned off`); return false; }
  await flip(p);
  const s = await switchState(p);
  chk(!!s && s.attr === "off", `${label}: the switch is turned off in Settings`, JSON.stringify(s));
  return !!s && s.attr === "off";
}

async function partC(browser) {
  console.log("C. The page change");
  /* C1: the rule, and the switch */
  await attempt("C1", () => withPage(browser, { ...SIZES[0], init: VT_INIT }, async (p) => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    const rule = await p.evaluate(() => { const e = document.getElementById("gt-page-change"); return e ? { media: e.media, text: e.textContent.replace(/\s+/g, "") } : null; });
    chk(!!rule && rule.media === "(prefers-reduced-motion: no-preference)" && /@view-transition\{navigation:auto\}/.test(rule.text), "C1. /lessons/ has #gt-page-change with media (prefers-reduced-motion: no-preference) and @view-transition{navigation:auto}", JSON.stringify(rule));
    if (!rule) return;
    await openSettings(p);
    await flip(p);
    const off = await p.evaluate(() => ({ media: document.getElementById("gt-page-change")?.media, attr: document.documentElement.getAttribute("data-motion") }));
    chk(off.attr === "off" && off.media === "not all", "C1. turning the switch off sets its media to \"not all\" on the Settings page at once", JSON.stringify(off));
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    const next = await p.evaluate(() => window.__dclPC);
    chk(next === "not all", "C1. and at DOMContentLoaded on the next page", JSON.stringify(next));
    await openSettings(p);
    await flip(p);
    const on = await p.evaluate(() => document.getElementById("gt-page-change")?.media);
    chk(on === "(prefers-reduced-motion: no-preference)", "C1. turning it on restores the media", JSON.stringify(on));
  }));

  for (const sz of SIZES) {
    const L = `C. ${sz.name}`;
    /* C2 and C6: a click is a short transition, and shifts nothing */
    await attempt(`${L}, C2`, () => withPage(browser, { ...sz, init: VT_INIT }, async (p) => {
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      if (!(await canVT(p))) { skip(`${L}: C2 to C7`, "this browser has no pagereveal event or view transitions"); return; }
      await p.waitForTimeout(500);
      const went = await pressToGo(p, sz, "library", null);
      if (!went) { skip(`${L}: C2`, "no link or tab to press was found"); return; }
      const v = await settledVT(p);
      const longest = Math.max(0, ...v.dur.map((x) => x.d || 0));
      chk(v.vt === true && v.dur.length > 0 && v.dur.every((x) => x.d !== null && x.d <= 250), `${L}: C2. a click to another page is a view transition whose animations declare at most 250 ms (${v.dur.length} animations, longest ${longest} ms)`, JSON.stringify({ vt: v.vt, err: v.err, dur: v.dur.slice(0, 6) }));
      await p.waitForTimeout(1500);
      const ls = await p.evaluate(() => window.__ls);
      const sum = ls.filter((x) => !x.input).reduce((a, x) => a + x.v, 0);
      chk(sum <= 0.02, `${L}: C6. the page it arrives at shifts ${sum.toFixed(4)} without recent input (at most 0.02)`, JSON.stringify(ls.slice(0, 4)));
    }));
    /* C3: off means no transition */
    for (const how of ["the device asks for less motion", "the switch is off"]) {
      await attempt(`${L}, C3 ${how}`, () => withPage(browser, { ...sz, init: VT_INIT, reduce: how !== "the switch is off" }, async (p) => {
        if (how === "the switch is off" && !(await turnOff(p, `${L}: C3`))) return;
        await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
        if (!(await canVT(p))) { skip(`${L}: C3 (${how})`, "this browser has no pagereveal event or view transitions"); return; }
        await p.waitForTimeout(500);
        const went = await pressToGo(p, sz, "library", null);
        if (!went) { skip(`${L}: C3 (${how})`, "no link or tab to press was found"); return; }
        const v = await settledVT(p);
        chk(v.revealed && v.vt === false, `${L}: C3. when ${how}, the page change has pagereveal with no view transition`, JSON.stringify({ revealed: v.revealed, vt: v.vt }));
      }));
    }
    /* C4: a key on arrival */
    await attempt(`${L}, C4`, () => withPage(browser, { ...sz, init: VT_INIT }, async (p) => {
      await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
      if (!(await canVT(p))) { skip(`${L}: C4`, "this browser has no pagereveal event or view transitions"); return; }
      await p.waitForTimeout(500);
      const went = await followLink(p, /^\/(practice\/)?$/);
      if (!went) { skip(`${L}: C4`, "no link to the typing test was found"); return; }
      await p.waitForSelector(".tt-char", { state: "attached", timeout: 15000 });
      await p.waitForFunction(() => /^(ready|idle)$/.test((document.getElementById("tt-stage") || {}).dataset?.state || ""), null, { timeout: 15000 }).catch(() => {});
      const first = await p.evaluate(() => { const c = document.querySelector(".tt-word .tt-char") || document.querySelector(".tt-char"); return c ? c.textContent : ""; });
      const done0 = await p.evaluate(() => window.__vtDone !== undefined);
      await p.evaluate(() => {
        window.__afterKey = null;
        document.addEventListener("keydown", () => requestAnimationFrame(() => requestAnimationFrame(() => {
          window.__afterKey = { running: window.__vtAnims().filter((a) => a.playState === "running").length };
        })), { capture: true, once: true });
      });
      await p.keyboard.type(first === "" ? "a" : first);
      await p.waitForFunction(() => window.__afterKey, null, { timeout: 15000 }).catch(() => {});
      const taken = await p.waitForFunction(() => document.body.hasAttribute("data-running") || /typed|correct|incorrect/.test((document.querySelector(".tt-char") || {}).className || ""), null, { timeout: 5000 }).then(() => true, () => false);
      const ak = await p.evaluate(() => window.__afterKey);
      const note = done0 ? " (the fade had already ended before the key, so only \"taken by the test\" is judged)" : "";
      chk(taken && (done0 || (!!ak && ak.running === 0)), `${L}: C4. the first key on arrival is taken by the test, and no view transition is running two frames after it${note}`, JSON.stringify({ taken, afterKey: ak, endedBeforeKey: done0 }));
    }));
    /* C5: never away from a running test */
    await attempt(`${L}, C5`, () => withPage(browser, { ...sz, init: VT_INIT }, async (p) => {
      const text = await openTest(p, 25);
      if (!(await canVT(p))) { skip(`${L}: C5`, "this browser has no pagereveal event or view transitions"); return; }
      if (!text) { chk(false, `${L}: C5. the test's words could not be read`); return; }
      for (const ch of text.slice(0, 5)) { await p.keyboard.type(ch); await p.waitForTimeout(83); }
      const running = await p.evaluate(() => document.body.hasAttribute("data-running"));
      chk(running, `${L}: C5. the test is running (data-running) before the page is left`);
      const went = await followLink(p, /^\/lessons\/$/);
      if (!went) { skip(`${L}: C5`, "no link to follow was found"); return; }
      const v = await settledVT(p);
      chk(v.revealed && v.vt === false, `${L}: C5. leaving a running test has pagereveal with no view transition`, JSON.stringify({ revealed: v.revealed, vt: v.vt, to: went }));
    }));
    /* C5's control: the same link from the same page with no test
       running is a view transition, so C5 is the running test's doing. */
    await attempt(`${L}, C5 control`, () => withPage(browser, { ...sz, init: VT_INIT }, async (p) => {
      await openTest(p, 25);
      if (!(await canVT(p))) return;
      const went = await followLink(p, /^\/lessons\/$/);
      if (!went) { skip(`${L}: C5 control`, "no link to follow was found"); return; }
      const v = await settledVT(p);
      chk(v.revealed && v.vt === true, `${L}: C5. control: the same link with no test running is a view transition`, JSON.stringify({ revealed: v.revealed, vt: v.vt, to: went }));
    }));
  }

  /* C7: the first frame's cost */
  await attempt("C7", async () => {
    const reads = {};
    for (const how of ["on", "off"]) {
      await attempt(`C7 ${how}`, () => withPage(browser, { ...SIZES[1], init: VT_INIT }, async (p) => {
        if (how === "off" && !(await turnOff(p, "C7"))) return;
        await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
        if (!(await canVT(p))) { skip("C7", "this browser has no pagereveal event or view transitions"); return; }
        const cdp = await p.context().newCDPSession(p);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        const lat = [];
        for (let i = 0; i < 5; i++) {
          await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
          await p.waitForTimeout(400);
          if (!(await pressToGo(p, SIZES[1], "library", null))) break;
          const v = await settledVT(p);
          if (v.lat !== null) lat.push(v.lat);
        }
        reads[how] = lat;
      }));
    }
    if (!reads.on || !reads.off || reads.on.length < 5 || reads.off.length < 5) { if (reads.on || reads.off) chk(false, "C7. five page changes were not read in each case", JSON.stringify(reads)); return; }
    const a = median(reads.on), b = median(reads.off), diff = a - b;
    const line = `click to pagereveal at 4x slower CPU, 390: motion on ${a} ms (median of ${reads.on.join(", ")}), switch off ${b} ms (median of ${reads.off.join(", ")}), difference ${diff} ms`;
    const allowance = process.env.MOTION_PAGE_ALLOWANCE_MS;
    if (allowance !== undefined && allowance !== "") chk(diff <= Number(allowance), `C7. ${line}; allowance ${allowance} ms`);
    else console.log(`  NOTE  C7. ${line}. No allowance is set: it waits on a reading from a real device (plans/motion.md, section 1).`);
  });
}

/* ---- A. the tokens, in node ---- */
const CSS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../src/assets/css");
const PARTIALS = join(CSS_DIR, "partials");
/* Every stylesheet is read. These keep their own times, each for its reason. */
const OWN = {
  "tokens.css": "it defines the set",
  "pages/modifiers.css": "the test modifiers that sway and spin the text are the challenge",
  "pages/quarters-art.css": "pictures that move", "pages/quarters.css": "the room's sky, a drawn scene",
  "pages/game.css": "the games are drawn scenes", "pages/game-boss.css": "the games are drawn scenes", "pages/together.css": "the games are drawn scenes",
  "pages/live-aids.css": "the on-screen keyboard has times of its own, one for a key going down and one for it coming up",
  "pages/tapped-keys.css": "the same keyboard's times, on the one tapped on a phone",
};
/* A time outside the set has a name in the rule that uses it, and only these: a
   rhythm (the cursor's blink), a time to read by, and the step between two
   places a script writes. */
const NAMED = /var\(--(blink|read|step)(,[^)]*)?\)/;
const LAYOUT = /^(all|width|height|top|left|right|bottom|margin(-[\w-]+)?|padding(-[\w-]+)?|inset(-[\w-]+)?|font-size|(max|min)-(width|height))$/;

/* Comments out, line breaks kept, so a line number is the file's. */
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
/* Rules with their at-rule context and declarations: { selector, ctx: [prelude...], decls: [{ prop, value, line }] }. Nested rules join their selectors. */
function parseCss(text) {
  const css = stripComments(text);
  const rules = [];
  const lineAt = (i) => css.slice(0, i).split("\n").length;
  /* the end of a statement or block: first top-level ; { or } from i */
  const scan = (src, i) => {
    let paren = 0, q = "";
    for (; i < src.length; i++) {
      const c = src[i];
      if (q) { if (c === "\\") i++; else if (c === q) q = ""; continue; }
      if (c === '"' || c === "'") q = c;
      else if (c === "(") paren++;
      else if (c === ")") paren = Math.max(0, paren - 1);
      else if (!paren && (c === ";" || c === "{" || c === "}")) return i;
    }
    return src.length;
  };
  const close = (src, i) => { /* i is just past a "{" */
    let depth = 1, q = "";
    for (; i < src.length; i++) {
      const c = src[i];
      if (q) { if (c === "\\") i++; else if (c === q) q = ""; continue; }
      if (c === '"' || c === "'") q = c;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) return i;
    }
    return src.length;
  };
  const SKIP = /^@(-\w+-)?(keyframes|font-face|property|counter-style|page|font-feature-values)/;
  function body(from, to, ctx, sel, rule) {
    let i = from;
    while (i < to) {
      const end = Math.min(scan(css, i), to);
      const stmt = css.slice(i, end);
      const c = css[end];
      if (c === "{" && end < to) {
        const stop = close(css, end + 1);
        const prelude = stmt.trim();
        if (SKIP.test(prelude)) { /* a picture's or a font's own timing */ }
        else if (prelude.startsWith("@")) body(end + 1, stop, [...ctx, prelude], sel, null);
        else {
          const full = sel ? prelude.split(",").map((a) => sel.split(",").map((b) => (a.includes("&") ? a.replace(/&/g, b.trim()) : `${b.trim()} ${a.trim()}`)).join(", ")).join(", ") : prelude;
          const r = { selector: full.replace(/\s+/g, " ").trim(), ctx, decls: [] };
          rules.push(r);
          body(end + 1, stop, ctx, full, r);
        }
        i = stop + 1;
      } else {
        const m = /^\s*([\w-]+)\s*:([\s\S]*)$/.exec(stmt);
        if (m && rule) rule.decls.push({ prop: m[1].toLowerCase(), value: m[2].trim().replace(/\s+/g, " "), line: lineAt(i + stmt.search(/\S|$/)) });
        i = end + 1;
      }
    }
  }
  body(0, css.length, [], "", null);
  return rules;
}
const splitTop = (v) => { /* a value's top-level commas */
  const out = []; let depth = 0, cur = "";
  for (const c of v) { if (c === "(") depth++; if (c === ")") depth--; if (c === "," && !depth) { out.push(cur.trim()); cur = ""; } else cur += c; }
  out.push(cur.trim());
  return out.filter((x) => x !== "");
};
const TIME = /(?<![\w.-])(\d*\.?\d+)(ms|s)\b/g;
const times = (item) => [...item.replace(/var\([^)]*\)/g, " ").matchAll(TIME)].map((m) => Number(m[1]) * (m[2] === "s" ? 1000 : 1));
const NOCURVE = (item) => {
  const bare = item.replace(/var\([^)]*\)/g, " ");
  const m = /(cubic-bezier\(|steps\(|linear\(|step-start|step-end|(?<![\w-])(ease-in-out|ease-in|ease-out|ease)(?![\w-]))/.exec(bare);
  return m ? m[1] : "";
};
/* What is wrong in one declaration, or nothing. */
function faults(d) {
  const out = [];
  const isDur = d.prop === "animation-duration" || d.prop === "transition-duration";
  const isShort = d.prop === "animation" || d.prop === "transition";
  const isCurve = d.prop === "animation-timing-function" || d.prop === "transition-timing-function";
  if (isShort || isDur) for (const item of splitTop(d.value)) {
    if (/^(none|initial|inherit|unset|revert)$/.test(item)) continue;
    if (NAMED.test(item)) continue;
    const t = times(item);
    const usesToken = /var\(\s*--t-/.test(item);
    if (!usesToken && t.length && t[0] > 0.01) out.push(`duration ${t[0]}ms is a literal, not a var(--t-...) token  [${item}]`);
    if (isShort && !usesToken && !t.length && /var\(/.test(item.replace(/var\(\s*--ease[^)]*\)/g, ""))) out.push(`duration comes from no --t- token  [${item}]`);
  }
  if (isShort || isCurve) for (const item of splitTop(d.value)) {
    if (isCurve && /^var\(\s*--ease/.test(item)) continue;
    if (isCurve && /^linear$/.test(item)) continue;
    /* The blink is a rhythm, and its curve is part of it. */
    if (/var\(--blink/.test(item)) continue;
    if (d.prop === "transition" && /var\(\s*--t-/.test(item) && !/var\(\s*--[a-z-]*ease|linear|allow-discrete|\b0s\b|^none$/.test(item)) out.push(`no curve is given, so it is the browser's own  [${item}]`);
    const bad = isCurve ? (/^var\(\s*--ease|^linear$/.test(item) ? "" : item) : NOCURVE(item);
    if (bad) out.push(`curve ${bad} is not var(--ease...) or linear  [${item}]`);
  }
  if (d.prop === "transition" || d.prop === "transition-property") for (const item of splitTop(d.value)) {
    const props = d.prop === "transition-property" ? [item] : item.replace(/var\([^)]*\)/g, " ").replace(TIME, " ").split(/\s+/).filter((w) => /^[a-z-]+$/.test(w));
    for (const w of props) if (LAYOUT.test(w)) out.push(`animates ${w}, a layout property  [${item}]`);
  }
  return out;
}
const quiet = (r) => r.ctx.some((c) => /prefers-reduced-motion\s*:\s*reduce/.test(c)) || /\[data-motion=("?)off\1\]/.test(r.selector);

function partA() {
  console.log("A. The tokens (stylesheets, no browser)");
  const read = (p) => readFileSync(p, "utf8");
  const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : /\.css$/.test(n) ? [p] : []; });
  let tokens = "";
  try { tokens = read(join(PARTIALS, "tokens.css")); } catch (err) { chk(false, "A. tokens.css can be read", err.message); return; }
  const rules = parseCss(tokens);
  const defined = new Set(rules.flatMap((r) => r.decls.map((d) => d.prop)));
  const want = ["--t-fast", "--t-enter", "--t-exit", "--t-page", "--t-count", "--ease", "--ease-exit", "--ease-spring"];
  const missing = want.filter((n) => !defined.has(n));
  chk(missing.length === 0, "A. tokens.css defines --t-fast, --t-enter, --t-exit, --t-page, --t-count, --ease, --ease-exit and --ease-spring", missing.join(" "));
  const spring = rules.some((r) => r.ctx.some((c) => /^@supports/.test(c)) && r.decls.some((d) => d.prop === "--ease-spring" && /linear\(/.test(d.value)));
  chk(spring, "A. --ease-spring has a linear( value inside an @supports block");
  const old = [];
  for (const file of walk(CSS_DIR)) {
    const lines = read(file).split("\n");
    lines.forEach((l, i) => { if (/--(t-(med|slow)|ease-elastic|move-near)\b/.test(stripComments(l))) old.push(`${relative(CSS_DIR, file)}:${i + 1}  ${l.trim().slice(0, 240)}`); });
  }
  chk(old.length === 0, `A. --t-med, --t-slow, --ease-elastic and --move-near are not defined and no stylesheet uses them (${old.length} found)`, old.length ? "listed below" : "");
  for (const l of old) console.log(`        ${l}`);
  /* The page change's rule (release 451). */
  try {
    const base = parseCss(read(join(PARTIALS, "base.css")));
    const vt = base.find((r) => /::view-transition-old\(root\)/.test(r.selector) && /::view-transition-new\(root\)/.test(r.selector));
    const val = (r, p) => (r && r.decls.find((d) => d.prop === p) || {}).value;
    chk(!!vt && val(vt, "animation-duration") === "var(--t-page)" && val(vt, "animation-timing-function") === "var(--ease)", "A. base.css: ::view-transition-old(root) and -new(root) take their duration from var(--t-page) and their curve from var(--ease)", JSON.stringify(vt && vt.decls));
    const top = base.find((r) => r.selector === "::view-transition");
    chk(!!top && val(top, "pointer-events") === "none", "A. base.css: ::view-transition has pointer-events:none, so presses go through to the page");
    const njk = read(resolve(CSS_DIR, "../../_includes/layouts/base.njk"));
    chk(/<style id="gt-page-change" media="\(prefers-reduced-motion: no-preference\)">\s*@view-transition\s*\{\s*navigation\s*:\s*auto\s*\}\s*<\/style>/.test(njk), "A. layouts/base.njk has the gt-page-change style element, with media (prefers-reduced-motion: no-preference)");
  } catch (err) { chk(false, "A. the page change's rule could not be read", err.message); }
  const every = walk(PARTIALS).map((f) => relative(PARTIALS, f).replace(/\\/g, "/")).sort();
  const gone = Object.keys(OWN).filter((f) => !every.includes(f));
  chk(!gone.length, "A. every stylesheet with times of its own is there", gone.join(", "));
  let timed = 0;
  const wrong = [];
  for (const rel of every) {
    if (OWN[rel]) continue;
    let text;
    try { text = read(join(PARTIALS, rel)); } catch (err) { chk(false, `A. ${rel} can be read`, err.message); continue; }
    const found = [];
    let seen = 0;
    for (const r of parseCss(text)) {
      if (quiet(r)) continue;
      const frame = r.ctx.find((c) => /^@keyframes/.test(c)) || (/^@keyframes/.test(r.selector) ? r.selector : "");
      for (const d of r.decls) {
        /* What a keyframe moves is not the layout either. */
        if (frame && LAYOUT.test(d.prop)) found.push(`${rel}:${d.line}  ${frame} { ${d.prop} }  =>  a keyframe moves the layout`);
        if (!/^(animation|transition)(-duration|-timing-function|-property)?$/.test(d.prop)) continue;
        seen++;
        for (const f of faults(d)) found.push(`${rel}:${d.line}  ${r.selector} { ${d.prop}: ${d.value} }  =>  ${f}`);
      }
    }
    timed += seen;
    wrong.push(...found);
  }
  chk(timed > 80 && !wrong.length, `A. ${every.length - Object.keys(OWN).length} stylesheets, ${timed} animation and transition declarations: each from the tokens, no curve of its own, no layout property (${wrong.length} faults)`, wrong.length ? "listed below" : "");
  for (const l of wrong) console.log(`        ${l}`);
}

/* ---- run ---- */
if (ONLY.has("A")) attempt("A. part", async () => partA());
const BROWSER_PARTS = [["B", partB], ["C", partC], ["D", partD], ["E", partE], ["G", partG], ["K", partK], ["O", partO], ["P", partP], ["Q", partQ], ["T", partT], ["S", partS]].filter(([id]) => ONLY.has(id));
if (BROWSER_PARTS.length && !process.env.BASE_URL) console.log("\n(no BASE_URL: the browser parts are skipped)");
else if (BROWSER_PARTS.length) {
  const browser = await chromium.launch();
  try {
    for (const [id, fn] of BROWSER_PARTS) await attempt(`${id}. part`, () => fn(browser));
  } finally {
    await browser.close().catch(() => {});
  }
}
console.log(`\nmotion: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
