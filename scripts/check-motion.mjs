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
        --t-page) and the curves (--ease, --ease-exit, --ease-spring, the
        last as a linear() inside @supports), and not --t-med or --t-slow,
        which nothing uses. In the interface files (INTERFACE below)
        every animation and transition that lasts takes its duration from
        a --t- token and its curve from --ease..., linear or nothing,
        none animates a layout property (or "all"), with these left out:
        0s, 0ms and .01ms, anything in a reduced-motion block or under
        [data-motion="off"], and the EXEMPT list (selector, reason).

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
const ONLY = new Set((process.env.MOTION_ONLY || "A,B,D,E,S").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean));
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
async function openTest(p, count) {
  await p.goto(`${BASE}/practice/?mode=words&words=${count}`, { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  await p.waitForTimeout(300);
  const text = await p.evaluate(() => {
    const words = [...document.querySelectorAll(".tt-word")].map((w) => [...w.querySelectorAll(".tt-char")].map((c) => c.textContent).join("")).filter((w) => w !== "");
    /* A word's own characters may include its space already; add one only where none is drawn. */
    if (words.length) { const j = words.join(""); return /\s/.test(j) ? j : words.join(" "); }
    const t = window.__tt && window.__tt.targetArr;
    return t ? t.join("") : "";
  });
  await p.click("#tt-stage").catch(() => {});
  return text;
}

/* ---- B. what may start during a run: one entry for each feature that moves today ---- */
const FADE_PROPS = /^(opacity|visibility|transform|translate|filter|background(-color)?|color|border(-color)?|box-shadow|outline(-color)?|fill|stroke|width|height|max-height|margin(-\w+)?|padding(-\w+)?|inset(-\w+)?|top|left|right|bottom)$/;
const ALLOWED = [
  /* The cursor: it blinks, it fades its blink while a key is held, and it glides to the next letter. */
  { what: "cursor blink (tt-blink, tt-blink-fade)", test: (r) => r.type === "animation" && /^tt-blink(-fade)?$/.test(r.name) },
  { what: "cursor glide", test: (r) => r.type === "transition" && /(tt-cursor|tt-caret|tt-cur\b)/.test(r.chain) },
  /* A typed letter: its small glow, and the two steps of an erased one. */
  { what: "typed-letter effects (ttTypedGlow, ttErased1, ttErased2)", test: (r) => r.type === "animation" && /^(ttTypedGlow|ttErased[12])$/.test(r.name) },
  { what: "typed letters taking their color (correct, wrong, current)", test: (r) => r.type === "transition" && /\btt-(char|word)\b/.test(r.sel) && FADE_PROPS.test(r.name) },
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
    await btn.click();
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

/* ---- A. the tokens, in node ---- */
const CSS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../src/assets/css");
const PARTIALS = join(CSS_DIR, "partials");
/* The interface files: panels, sheets, search, toasts, modals, navigation and the results card. */
const INTERFACE = ["components/sheet.css", "components/panel.css", "components/site-search.css", "components/toast.css", "components/info-modal.css", "components/share-sheet.css", "navigation.css", "pages/results-card.css"];
/* Things in those files that keep their own timing: { sel: part of a selector, why }. Empty until the owner of the stylesheets says what stays. */
const EXEMPT = [];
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
    const t = times(item);
    const usesToken = /var\(\s*--t-/.test(item);
    if (!usesToken && t.length && t[0] > 0.01) out.push(`duration ${t[0]}ms is a literal, not a var(--t-...) token  [${item}]`);
    if (isShort && !usesToken && !t.length && /var\(/.test(item.replace(/var\(\s*--ease[^)]*\)/g, ""))) out.push(`duration comes from no --t- token  [${item}]`);
  }
  if (isShort || isCurve) for (const item of splitTop(d.value)) {
    if (isCurve && /^var\(\s*--ease/.test(item)) continue;
    if (isCurve && /^linear$/.test(item)) continue;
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
  const want = ["--t-fast", "--t-enter", "--t-exit", "--t-page", "--ease", "--ease-exit", "--ease-spring"];
  const missing = want.filter((n) => !defined.has(n));
  chk(missing.length === 0, "A. tokens.css defines --t-fast, --t-enter, --t-exit, --t-page, --ease, --ease-exit and --ease-spring", missing.join(" "));
  const spring = rules.some((r) => r.ctx.some((c) => /^@supports/.test(c)) && r.decls.some((d) => d.prop === "--ease-spring" && /linear\(/.test(d.value)));
  chk(spring, "A. --ease-spring has a linear( value inside an @supports block");
  const old = [];
  for (const file of walk(CSS_DIR)) {
    const lines = read(file).split("\n");
    lines.forEach((l, i) => { if (/--t-(med|slow)\b/.test(stripComments(l))) old.push(`${relative(CSS_DIR, file)}:${i + 1}  ${l.trim().slice(0, 240)}`); });
  }
  chk(old.length === 0, `A. --t-med and --t-slow are not defined and no stylesheet uses them (${old.length} found)`, old.length ? "listed below" : "");
  for (const l of old) console.log(`        ${l}`);
  for (const rel of INTERFACE) {
    let text;
    try { text = read(join(PARTIALS, rel)); } catch (err) { chk(false, `A. ${rel} can be read`, err.message); continue; }
    const found = [];
    let seen = 0;
    for (const r of parseCss(text)) {
      if (quiet(r)) continue;
      const ex = EXEMPT.find((e) => r.selector.includes(e.sel));
      if (ex) continue;
      for (const d of r.decls) {
        if (!/^(animation|transition)(-duration|-timing-function|-property)?$/.test(d.prop)) continue;
        seen++;
        for (const f of faults(d)) found.push(`${rel}:${d.line}  ${r.selector} { ${d.prop}: ${d.value} }  =>  ${f}`);
      }
    }
    chk(found.length === 0, `A. ${rel}: ${seen} animation and transition declarations, each from the tokens, no curve of its own, no layout property (${found.length} faults)`, found.length ? "listed below" : "");
    for (const l of found) console.log(`        ${l}`);
  }
}

/* ---- run ---- */
if (ONLY.has("A")) attempt("A. part", async () => partA());
const BROWSER_PARTS = [["B", partB], ["D", partD], ["E", partE], ["S", partS]].filter(([id]) => ONLY.has(id));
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
