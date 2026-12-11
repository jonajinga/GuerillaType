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

const BASE = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const ONLY = new Set((process.env.MOTION_ONLY || "B,D,E,S").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean));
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
/* After two frames: every animation or transition still going that lasts longer than 1 ms. */
const longOnes = (p) => p.evaluate(() => new Promise((done) => {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const out = [];
    for (const a of document.getAnimations()) {
      let t; try { t = a.effect.getComputedTiming(); } catch { continue; }
      if (a.playState === "finished" || a.playState === "idle") continue;
      const d = typeof t.duration === "number" ? t.duration : parseFloat(t.duration);
      if (!(d > 1)) continue;
      const el = a.effect.target;
      out.push(`${a.transitionProperty ? "transition " + a.transitionProperty : "animation " + (a.animationName || a.id || "?")} ${d}ms ${t.iterations === Infinity ? "infinite " : ""}${a.playState} on ${el ? el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : "") : "?"}`);
    }
    done(out);
  }));
}));
const dialogOpen = (p, css) => p.evaluate((css) => { const d = document.querySelector(css); return !!d && d.hasAttribute("open"); }, css);

async function panelsD(p, sz, label) {
  const check = async (what) => { const l = await longOnes(p); chk(l.length === 0, `${label}: ${what}: nothing longer than 1 ms is going two frames later`, l.join("; ")); };
  /* the search panel */
  await attempt(`${label}: search panel`, async () => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    await p.keyboard.press("/");
    await p.waitForSelector("dialog.site-search[open]", { timeout: 4000 });
    await check("search panel opened");
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.querySelector("dialog.site-search[open]"), null, { timeout: 4000 });
    await check("search panel closed");
  });
  /* the picture menu */
  await attempt(`${label}: picture menu`, async () => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    const opener = sz.touch ? "#you-tab" : "#section-button-you";
    if (!(await p.locator(opener).count()) || !(await p.locator(opener).first().isVisible())) { skip(`${label}: picture menu`, `${opener} is not on this page in this build`); return; }
    if (sz.touch) await p.tap(opener); else await p.click(opener);
    await p.waitForSelector("dialog.picture-menu[open]", { timeout: 4000 });
    await check("picture menu opened");
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.querySelector("dialog.picture-menu[open]"), null, { timeout: 4000 });
    await check("picture menu closed");
  });
  /* a header section panel, at 1440 */
  if (!sz.touch) await attempt(`${label}: section panel`, async () => {
    await p.goto(`${BASE}/lessons/`, { waitUntil: "load" });
    await p.waitForTimeout(400);
    const btn = p.locator(".section-nav__button").first();
    const panelId = await btn.getAttribute("aria-controls");
    await btn.click();
    await p.waitForFunction((id) => { const e = document.getElementById(id); return !!e && !e.hidden; }, panelId, { timeout: 4000 });
    await check("section panel opened");
    await p.keyboard.press("Escape");
    await p.waitForFunction((id) => { const e = document.getElementById(id); return !e || e.hidden; }, panelId, { timeout: 4000 });
    await check("section panel closed");
  });
  /* a whole test and its results */
  await attempt(`${label}: a test`, async () => {
    const text = await openTest(p, 10);
    if (!text) { chk(false, `${label}: the test's words could not be read`); return; }
    for (const ch of text) { await p.keyboard.type(ch); await p.waitForTimeout(60); }
    await p.waitForSelector("#tt-results", { state: "visible", timeout: 10000 });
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
    await p.keyboard.press("/");
    await p.waitForSelector("dialog.site-search[open]", { timeout: 4000 });
    /* read at once and a frame later: an opening is short */
    const l = await p.evaluate(() => new Promise((done) => requestAnimationFrame(() => {
      const out = [];
      for (const a of document.getAnimations()) { let t; try { t = a.effect.getComputedTiming(); } catch { continue; } if (typeof t.duration === "number" && t.duration > 1) out.push(a.transitionProperty || a.animationName || "?"); }
      done(out);
    })));
    chk(l.length > 0, "D. control: with nothing set, opening the search panel does show an animation or transition longer than 1 ms, so the checks above can fail", l.join(", "));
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
      await p.waitForFunction(() => window.__focusAfter, null, { timeout: 3000 }).catch(() => {});
      const a = await p.evaluate(() => window.__focusAfter);
      chk(!!a && a.inside, `${label}: "/" puts focus inside the search panel within two frames`, JSON.stringify(a));
      await p.waitForTimeout(300);
      await armFocus(p, "Escape", "dialog.site-search", "");
      await p.keyboard.press("Escape");
      await p.waitForFunction(() => window.__focusAfter, null, { timeout: 3000 }).catch(() => {});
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
      await p.waitForFunction(() => window.__focusAfter, null, { timeout: 3000 }).catch(() => {});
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
  await p.waitForSelector("#pref-motion", { state: "attached", timeout: 5000 }).catch(() => {});
}
async function flip(p) {
  const el = p.locator("#pref-motion");
  await el.evaluate((e) => (e.closest("label") || e).scrollIntoView({ block: "center" }));
  const lab = p.locator("#pref-motion").locator("xpath=ancestor-or-self::label[1]");
  if (await lab.count()) await lab.first().click({ timeout: 4000 }); else await el.click({ force: true, timeout: 4000 });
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
    await p.waitForSelector("#pref-motion", { state: "attached", timeout: 8000 }).catch(() => {});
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

/* ---- run ---- */
const browser = await chromium.launch();
try {
  for (const [id, fn] of [["B", partB], ["D", partD], ["E", partE], ["S", partS]]) {
    if (!ONLY.has(id)) continue;
    await attempt(`${id}. part`, () => fn(browser));
  }
} finally {
  await browser.close().catch(() => {});
}
console.log(`\nmotion: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
