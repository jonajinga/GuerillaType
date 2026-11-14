#!/usr/bin/env node
/* The hand guide (viz/hand-guide.js), after the owner's request of
   9 November 2026: "an animated hand guide".

     A. The finger data, for every layout Settings offers and the
        numpad: each finger's resting key exists on the layout and
        belongs to that finger in the layout's own finger map; every
        character on a layout's plain and Shift layers gets the finger
        the finger stats give it (engine/layouts.js fingerForKey), the
        key emulation types it from, a move of at most MAX_REACH key
        widths and two rows, no move at all from its own resting key,
        and, when it takes Shift, the other hand's little finger (the
        same hand's on a one-handed board); space is a thumb; a letter
        the layout cannot type is null. When the guide shows: in the
        lessons that teach the keys by default, every test or none when
        chosen.
     B. In a browser, by its state (data-finger, data-key, data-dx,
        data-dy, data-shift on #tt-hands): lesson 1 shows it with no
        choice made, a timed test does not; the lit finger follows each
        key typed; the finger glides (its transform moves it by its
        offset) and, with reduced motion, stays still and lit; a capital
        lights the Shift pinky; Dvorak and the numpad light their own
        fingers; Always shows it in a timed test and Off hides it in
        lesson 1; the typing keyboard puts it away.
     C. Phones: at 320, 390 and 430 px it fits the width, sits under
        the text, is no taller than 120 px and makes no sideways scroll;
        lesson 1 loads with no layout shift.
     D. Settings and Quick settings: the list with its default, saved,
        found by search; Quick settings offers it.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-hand-guide.mjs
          (npm run hand-guide; needs _site served, an OG_SKIP=1 build is
          fine; without BASE_URL only the node half runs) */

/* Since the quiet redesign (plans/quiet.md, decision 3) a row of Settings
   is a name and a value: what it said under the name is kept in
   util/settings-copy.js, where Search reads it, and the guide explains
   the setting. A check of those words reads them there. */
const SAID = (await import(new URL("../src/assets/js/util/settings-copy.js", import.meta.url).href)).controls;
const said = (id) => String((SAID[id] || {}).hint || "").replace(/<[^>]+>/g, "");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
  return ok;
}
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const L = await import("../src/assets/js/engine/layouts.js");
const H = await import("../src/assets/js/viz/hand-guide.js");
const C = await import("../src/assets/js/engine/course.js");

const NUM = { L_pinky: 1, L_ring: 2, L_middle: 3, L_index: 4, R_index: 5, R_middle: 6, R_ring: 7, R_pinky: 8, L_thumb: 9, R_thumb: 10 };

/* ---- A. The finger data ---- */
console.log("A. Every layout's fingers, homes and reaches");
{
  const ids = L.LAYOUT_LIST.map((l) => l.id);
  chk(ids.length >= 32 && ids.includes("numpad"), `${ids.length - 1} layouts and the numpad are checked`, ids.length);
  for (const id of ids) {
    const problems = [];
    const home = H.homeKeys(id);
    if (id === "numpad") {
      for (const [f, ch] of Object.entries(home)) {
        const t = H.handTarget(ch, "numpad");
        if (!t || t.finger !== f || t.dx !== 0 || t.dy !== 0) problems.push(`home ${ch} for ${f}: ${JSON.stringify(t)}`);
      }
      for (const k of L.NUMPAD_KEYS) {
        const t = H.handTarget(k.ch, "numpad");
        const want = L.fingerForKey(k.ch, "numpad");
        if (!t || t.finger !== want) problems.push(`${JSON.stringify(k.ch)} gives ${t && t.finger}, the stats say ${want}`);
        else if (t.hand !== "right" || Math.abs(t.dx) > H.MAX_REACH || Math.abs(t.dy) > 2) problems.push(`${JSON.stringify(k.ch)} moves ${t.dx},${t.dy} with the ${t.hand} hand`);
      }
      chk(problems.length === 0, "numpad: the right hand rests on 4 5 6 and Plus, the thumb on 0, and every key gets its finger", problems.slice(0, 4).join("; "));
      continue;
    }
    const lay = L.getLayout(id);
    for (const [f, code] of Object.entries(home)) {
      const k = lay.codes[code];
      if (!k) { problems.push(`${f} rests on ${code}, which the layout lacks`); continue; }
      if (k.finger !== NUM[f]) problems.push(`${f} rests on ${code}, which the layout gives to finger ${k.finger}`);
      const t = H.handTarget(k.base, id);
      if (!t || t.finger !== f || t.dx !== 0 || t.dy !== 0) problems.push(`its own key ${k.base} moves it: ${JSON.stringify(t)}`);
    }
    const sides = new Set(Object.values(lay.codes).map((k) => (k.finger <= 4 ? "L" : "R")));
    for (const [code, k] of Object.entries(lay.codes)) {
      for (const layer of ["base", "shift"]) {
        const ch = k[layer];
        if (!ch) continue;
        const t = H.handTarget(ch, id);
        const want = L.fingerForKey(ch, id);
        if (!t) { problems.push(`${ch} (${code}) has no target`); continue; }
        if (t.finger !== want) problems.push(`${ch} gives ${t.finger}, the stats say ${want}`);
        /* The key it reaches is the key that types it, unless the
           character is also on an earlier key (a digit on AZERTY). */
        const cell = L.keyCellFor(ch, id);
        if (t.code !== cell.code) problems.push(`${ch} reaches ${t.code}, the layout types it from ${cell.code}`);
        if (Math.abs(t.dx) > H.MAX_REACH || t.dy < -2 || t.dy > 1) problems.push(`${ch} moves ${t.dx},${t.dy}`);
        const isCap = /^\p{L}$/u.test(ch) && ch !== ch.toLowerCase();
        const kk = lay.codes[cell.code] || lay.extra[cell.code];
        const needsShift = ch !== kk.base && (ch === kk.shift || isCap);
        if (needsShift !== !!t.shift) problems.push(`${ch}: Shift ${needsShift ? "wanted" : "not wanted"}, got ${JSON.stringify(t.shift)}`);
        if (t.shift) {
          const want2 = sides.size === 1 ? `${t.finger[0]}_pinky` : t.finger[0] === "L" ? "R_pinky" : "L_pinky";
          if (t.shift.finger !== want2) problems.push(`${ch} holds Shift with ${t.shift.finger}, not ${want2}`);
        }
      }
    }
    const sp = H.handTarget(" ", id);
    if (!sp || !/_thumb$/.test(sp.finger)) problems.push(`space gives ${sp && sp.finger}`);
    chk(problems.length === 0, `${id}: homes, fingers, reaches and Shift agree with the layout's finger map`, problems.slice(0, 4).join("; "));
  }
  chk(H.handTarget("ж", "qwerty") === null && H.handTarget("ж", "russian") !== null, "a letter the layout cannot type has no target (Cyrillic on QWERTY), and has one on its own layout");
  const e = H.handTarget("é", "qwerty");
  chk(e && e.finger === "L_middle" && e.code === "KeyE", "an accented letter is reached through its base letter's key", JSON.stringify(e));
  const t = H.handTarget("t", "qwerty"), g5 = H.handTarget("5", "qwerty"), z = H.handTarget("z", "qwerty");
  chk(t.dx === 0.75 && t.dy === -1 && g5.dy === -2 && z.dy === 1, "T is up a row and right of F, 5 two rows up, Z a row down", `${t.dx},${t.dy} ${g5.dy} ${z.dy}`);
  const o = H.handTarget("o", "dvorak");
  chk(o.finger === "L_ring" && o.dx === 0 && o.dy === 0, "on Dvorak, o is the left ring finger's resting key", JSON.stringify(o));
  const F = H.handTarget("F", "qwerty");
  chk(F.shift && F.shift.finger === "R_pinky", "a capital F lights the right little finger for Shift", JSON.stringify(F.shift));
  chk(H.handGuideOf(undefined) === "lessons" && H.handGuideOf("on") === "on" && H.handGuideOf("x") === "lessons", "the choice defaults to the lessons that teach the keys, and odd values read as that");
  chk(H.handGuideWanted(undefined, { mode: "lesson", lessonId: 1 }) && !H.handGuideWanted(undefined, { mode: "lesson", lessonId: 150 })
    && !H.handGuideWanted(undefined, { mode: "time" }) && H.handGuideWanted("on", { mode: "time" }) && !H.handGuideWanted("off", { mode: "lesson", lessonId: 1 }),
  "by default it shows in lesson 1 and not in lesson 150 or a timed test; Always and Off overrule that");
  const stages = C.STAGES.filter((s) => C.HAND_GUIDE_CHIPS.includes(s.chip)).map((s) => s.label);
  chk(stages.length === 6 && C.handGuideLesson(301) && C.handGuideLesson(336) && C.handGuideLesson(185) && !C.handGuideLesson(16), "the lessons that teach the keys are the course's first six stages", stages.join(" | "));
}

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed (no BASE_URL: the browser half was skipped)`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
/* Held for release 17 (src/_data/held.js): until then, a first lesson
   has no hands, no room kept for them, and Quick settings no row. */
{
  const { pathToFileURL: toUrl } = await import("node:url");
  const held = (await import(toUrl(new URL("../src/_data/held.js", import.meta.url).pathname).href)).default;
  if (!held.handGuide) {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(BASE + "/practice/?mode=lesson&lesson=1", { waitUntil: "networkidle" });
    chk(await p.evaluate(() => !document.getElementById("tt-hands")), "held: a first lesson has no hand guide box");
    const setHtml = await (await fetch(BASE + "/settings/")).text();
    chk(!/pref-handGuide/.test(setHtml), "held: Settings offers no Hand guide");
    chk(errs.length === 0, "held: no page errors", errs.join(" "));
    await browser.close();
    console.log(`\n${pass} passed, ${fail} failed (the hand guide is held back; its browser checks wait for release 17)`);
    process.exit(fail ? 1 : 0);
  }
}
const errors = [];
async function newPage(ctx) {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    window.__ls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
  });
  return p;
}
async function setPrefs(p, prefs, settings = {}) {
  if (!/\/practice\/|\/settings\//.test(p.url())) await p.goto(BASE + "/practice/");
  await p.evaluate(async ({ prefs, settings }) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; pr.settings = { ...(pr.settings || {}), ...settings }; return pr; });
  }, { prefs, settings });
}
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0
  && /^(ready|idle)$/.test((document.getElementById("tt-stage") || {}).dataset?.state || ""), null, { timeout: 15000 }).catch(() => {});
const state = (p) => p.evaluate(() => {
  const h = document.getElementById("tt-hands");
  if (!h) return null;
  const eng = window.__tt;
  const lit = h.querySelector(".hand__finger.is-next");
  return {
    shown: !h.hidden && h.getBoundingClientRect().height > 0,
    finger: h.dataset.finger || "", key: h.dataset.key || "", dx: h.dataset.dx, dy: h.dataset.dy, shift: h.dataset.shift || "",
    motion: h.dataset.motion || "", lit: lit ? lit.dataset.finger : "",
    next: eng && eng.targetArr ? eng.targetArr[eng.cursor] : null,
    transform: lit ? getComputedStyle(lit).transform : "",
  };
});

/* The hands as they light a given key: the drawing's own module on the
   page, as practice-boot.js loaded it (the same address, so the same
   instance), told the key. */
const letterState = async (p, ch) => {
  await p.evaluate(async (c) => {
    const src = [...document.querySelectorAll('link[rel="modulepreload"], script[type="module"]')].map((e) => e.href || e.src).find((u) => /hand-guide/.test(u || "")) || "/assets/js/viz/hand-guide.js";
    const m = await import(src);
    m.handGuideNext(c);
  }, ch);
  await p.waitForTimeout(50);
  return state(p);
};
const capitalState = async (p) => {
  const s = await letterState(p, "F");
  return s && { ...s, shiftLit: await p.$eval('#tt-hands .hand__finger[data-finger="R_pinky"]', (e) => e.classList.contains("is-shift")) };
};

/* ---- B. In a browser ---- */
console.log("B. The hands on the practice page");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/practice/?lesson=1");
  await ready(p);
  await p.waitForTimeout(500);
  let s = await state(p);
  chk(s && s.shown, "lesson 1 shows the hands with nothing chosen", JSON.stringify(s));
  const want = H.handTarget(s.next, "qwerty");
  chk(s.finger === (want && want.finger) && s.lit === s.finger && s.key === s.next, "the lit finger is the one for the first key", `${JSON.stringify(s.next)} ${s.finger} ${want && want.finger}`);
  /* Type the lesson's first few keys; the finger follows each. */
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const ch = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]);
    await p.keyboard.type(ch);
    await p.waitForTimeout(120);
    s = await state(p);
    const t = H.handTarget(s.next, "qwerty");
    seen.push(`${JSON.stringify(s.next)}:${s.finger}`);
    if (!t || s.finger !== t.finger || s.key !== s.next || String(t.dx) !== s.dx || String(t.dy) !== s.dy) { chk(false, "the lit finger follows each key typed", seen.join(" ")); break; }
    if (i === 5) chk(true, "the lit finger follows each key typed, with its move across and up or down", seen.join(" "));
  }
  /* The glide: the lit finger is moved by its offset once the
     animation ends (24 units a key across, 16 a row; mirrored on the
     right hand). */
  await p.waitForTimeout(500);
  s = await state(p);
  const m = /matrix\(([^)]+)\)/.exec(s.transform || "");
  const [tx, ty] = m ? m[1].split(",").slice(4).map(Number) : [0, 0];
  const t = H.handTarget(s.next, "qwerty");
  const ex = (s.finger[0] === "R" ? -t.dx : t.dx) * 24, ey = t.dy * 16;
  chk(s.motion === "move" && Math.abs(tx - ex) < 0.5 && Math.abs(ty - ey) < 0.5, "the finger glides to its key and waits there", `${s.transform} want ${ex},${ey}`);
  await p.keyboard.press("Escape");
  await ctx.close();

  /* Reduced motion: lit, and still. */
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const p2 = await newPage(ctx2);
  await setPrefs(p2, { handGuide: "on" });
  await p2.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p2);
  let found = null;
  for (let i = 0; i < 12; i++) {
    s = await state(p2);
    const tt = H.handTarget(s.next, "qwerty");
    if (tt && (tt.dx || tt.dy)) { found = s; break; }
    const ch = await p2.evaluate(() => window.__tt.targetArr[window.__tt.cursor]);
    await p2.keyboard.type(ch);
    await p2.waitForTimeout(100);
  }
  chk(found && found.motion === "still" && found.lit === found.finger && (found.transform === "none" || /matrix\(1, 0, 0, 1, 0, 0\)/.test(found.transform)), "with reduced motion the finger is lit and does not move", JSON.stringify(found));
  await ctx2.close();

  const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p3 = await newPage(ctx3);
  await p3.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p3);
  await p3.waitForTimeout(300);
  s = await state(p3);
  chk(s && !s.shown, "a timed test shows no hands with nothing chosen");
  await setPrefs(p3, { handGuide: "on" });
  await p3.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p3);
  await p3.waitForTimeout(300);
  s = await state(p3);
  chk(s && s.shown && s.finger === (H.handTarget(s.next, "qwerty") || {}).finger, "In every test shows them in a timed test", JSON.stringify(s));
  /* The results card takes the hands' place (the owner's report of 13
     November 2026): a ten-word run to its end, then the card. */
  await p3.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p3);
  {
    const t = await p3.evaluate(() => window.__tt.target);
    await p3.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    await p3.keyboard.type(t, { delay: 70 });
    await p3.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 15000 }).catch(() => {});
    s = await state(p3);
    chk(s && !s.shown, "the hands go when the results card shows", JSON.stringify(s));
    /* Each letter its own shape: no ligature joins two (same report). */
    const lig = await p3.evaluate(() => { const cs = getComputedStyle(document.getElementById("tt-text")); return `${cs.fontVariantLigatures}|${cs.fontFeatureSettings}`; });
    chk(/^none\|/.test(lig) && /"liga" 0/.test(lig) && /"calt" 0/.test(lig), "the typing text draws no ligatures", lig);
  }
  /* A capital, told to the drawing as the page tells it a key. */
  await p3.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p3);
  s = await capitalState(p3);
  chk(s && s.finger === "L_index" && s.shift === "R_pinky" && s.shiftLit, "a capital F lights the left index finger and the right little finger for Shift", JSON.stringify(s));
  /* Dvorak and the numpad. */
  await setPrefs(p3, { handGuide: "on" }, { layout: "dvorak" });
  await p3.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p3);
  s = await letterState(p3, "o");
  chk(s.finger === "L_ring" && s.dx === "0" && s.dy === "0", "on Dvorak, o lights the left ring finger at rest", JSON.stringify(s));
  await setPrefs(p3, { handGuide: "on" }, { layout: "numpad" });
  await p3.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p3);
  s = await letterState(p3, "9");
  const only = await p3.$eval("#tt-hands", (h) => h.dataset.only || "");
  chk(s.finger === "R_ring" && s.dy === "-1" && only === "right", "on the numpad, 9 is the right ring finger, up a row, and the left hand is faint", `${JSON.stringify(s)} ${only}`);
  /* Off hides it in lesson 1. */
  await setPrefs(p3, { handGuide: "off" }, { layout: "qwerty" });
  await p3.goto(BASE + "/practice/?lesson=1");
  await ready(p3);
  await p3.waitForTimeout(300);
  s = await state(p3);
  chk(s && !s.shown, "Off hides the hands in lesson 1");
  /* The typing keyboard puts them away. */
  await setPrefs(p3, { handGuide: "on", mobileKeyboard: true });
  await p3.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p3);
  await p3.waitForTimeout(300);
  s = await state(p3);
  chk(s && !s.shown && await p3.$("#tt-vkbd") !== null, "the hands step aside for the typing keyboard");
  await ctx3.close();
}

/* ---- C. Phones ---- */
console.log("C. Phones");
{
  const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
  for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: PHONE_UA });
    const p = await newPage(ctx);
    await p.goto(BASE + "/practice/?lesson=1");
    await ready(p);
    await p.waitForTimeout(700);
    const m = await p.evaluate(() => {
      const hd = document.getElementById("tt-hands").getBoundingClientRect();
      const tx = document.getElementById("tt-text").getBoundingClientRect();
      return { left: hd.left, right: hd.right, top: hd.top, height: hd.height, textBottom: tx.bottom, sw: document.documentElement.scrollWidth, ls: window.__ls };
    });
    chk(m.height > 30 && m.height <= 120 && m.left >= 0 && m.right <= w && m.top >= m.textBottom - 1 && m.sw <= w && m.ls <= 0.01,
      `${w} px: the hands fit, under the text, at most 120 px tall, with no sideways scroll or layout shift`, JSON.stringify(m));
    await ctx.close();
  }
}

/* ---- D. Settings and Quick settings ---- */
console.log("D. Settings");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/settings/");
  await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent !== undefined, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(800);
  const row = await p.evaluate(() => {
    const s = document.getElementById("pref-handGuide");
    return s ? { value: s.value, options: [...s.options].map((o) => o.value), hint: "", group: s.closest(".settings-group").id } : null;
  });
  if (row) row.hint = said("pref-handGuide");
  chk(row && row.value === "lessons" && row.options.join() === "lessons,on,off" && /reduced motion/.test(row.hint) && row.group === "on-screen-keyboard",
    "Settings > Keyboard > On-screen keyboard has Hand guide, on the lessons at first, with a hint", JSON.stringify(row));
  await p.selectOption("#pref-handGuide", "on");
  await p.waitForTimeout(200);
  const saved = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences.handGuide; });
  const ft = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}").hg || "");
  chk(saved === "on" && ft === "on", "a choice is saved, and told to the next first paint", `${saved} ${ft}`);
  await p.fill("#settings-search", "hands");
  await p.waitForTimeout(400);
  const found = await p.evaluate(() => { const r = document.getElementById("pref-handGuide").closest(".settings__row"); return !!r && !r.hidden && r.offsetParent !== null; });
  chk(found, "searching for hands finds it");
  await p.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p);
  await p.click("#tt-more");
  await p.click("#tt-qs-keyboard");
  await p.waitForTimeout(150);
  const ids = await p.evaluate(() => [...document.querySelectorAll("#tt-qs-keyboard-list [data-qs-id]")].map((b) => b.dataset.qsId));
  await p.click('[data-qs-id="hands:off"]');
  await p.waitForTimeout(150);
  const viaQuick = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.handGuide);
  const qs = ["hands:lessons", "hands:on", "hands:off"].every((id) => ids.includes(id)) && viaQuick === "off";
  chk(qs, "Quick settings offers the hand guide beside the on-screen keyboard, and saves the same field", `${ids.join(" ")} ${viaQuick}`);
  await p.keyboard.press("Escape");
  await ctx.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
