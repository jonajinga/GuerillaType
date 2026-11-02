#!/usr/bin/env node
/* The on-screen keyboard, after the owner's request of 2 November 2026:
   "right now I can turn on the on screen keyboard feature but on mobile
   it doesn't show ... It would be cool to also show the different
   dvorak keyboards like this as well ... I also wonder if we can build
   custom keyboards users can opt to use instead of their system
   keyboards".

     A. Every layout's drawing matches its emulation map. For each layout
        Settings offers, in every shape and key count, each drawn cap
        carries the characters layout emulation types for its physical
        key (translateCode, unshifted and with Shift), no cap is drawn
        twice or on top of another, and the full board draws every key
        the layout defines (the 102-key boards' extra key of Russian and
        Ukrainian excepted, which belongs to another board). The numpad
        draws its sixteen keys. In a browser, the drawn SVG holds the
        same characters, for a sample of layouts.
     B. Phones and tablets. With the keyboard on, it shows at 320, 360,
        390 and 430 px wide, upright and sideways, and on tablets: inside
        the width, under the text (never over it), with no sideways
        scroll and no layout shift on load; and when the phone's own
        keyboard takes the bottom of the screen the text does not move.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-onscreen-keyboard.mjs
          (npm run onscreen-keyboard; needs _site served, an OG_SKIP=1
          build is fine; without BASE_URL only the node half runs) */

const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
  return ok;
}
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const L = await import("../src/assets/js/engine/layouts.js");
const G = await import("../src/assets/js/viz/keyboard-geometry.js");

const LAYOUT_IDS = L.LAYOUT_LIST.map((l) => l.id).filter((id) => id !== "numpad");
const LOOKS = [];
for (const shape of G.KB_SHAPES) for (const keys of G.KB_KEYS) LOOKS.push({ shape, keys, labels: "lower" });

/* ---- A. The drawings and the emulation map ---- */
console.log("A. Every layout's drawing matches its emulation map");
{
  const overlap = (a, b) => a.x < b.x + b.w - 1e-9 && b.x < a.x + a.w - 1e-9 && a.y < b.y + b.h - 1e-9 && b.y < a.y + a.h - 1e-9;
  for (const id of LAYOUT_IDS) {
    const lay = L.getLayout(id);
    const problems = [];
    for (const look of LOOKS) {
      const { caps } = G.keyboardCaps(id, look);
      const chars = caps.filter((c) => c.kind === "char");
      for (const c of chars) {
        const b = L.translateCode(id, c.code, false), s = L.translateCode(id, c.code, true);
        if (c.base !== b || c.shift !== s) problems.push(`${look.shape}/${look.keys} ${c.code} draws ${c.base}${c.shift}, emulation types ${b}${s}`);
      }
      const codes = chars.map((c) => c.code);
      if (new Set(codes).size !== codes.length) problems.push(`${look.shape}/${look.keys} draws a key twice`);
      for (let i = 0; i < caps.length; i++) for (let j = i + 1; j < caps.length; j++) {
        /* The tall ISO Enter's lower half is narrower by its notch. */
        const a = caps[i], bb = caps[j];
        if (!overlap(a, bb)) continue;
        const notched = [a, bb].find((k) => k.notch);
        const other = notched === a ? bb : a;
        if (notched && other.y === notched.y + 1 && other.x + other.w <= notched.x + notched.notch + 1e-9) continue;
        problems.push(`${look.shape}/${look.keys} ${a.id} overlaps ${bb.id}`);
      }
      if (look.keys !== "letters") {
        const want = Object.keys(lay.codes).concat(lay.extra.IntlRo ? ["IntlRo"] : []);
        const missing = want.filter((c) => !codes.includes(c));
        if (missing.length) problems.push(`${look.shape}/${look.keys} leaves out ${missing.join(" ")}`);
      } else {
        /* Letters only: every key with a letter on it, nothing from the number row. */
        const letterCodes = Object.keys(lay.codes).filter((c) => lay.codes[c].row > 0 && /^\p{L}$/u.test(lay.codes[c].base));
        const missing = letterCodes.filter((c) => !codes.includes(c));
        if (missing.length) problems.push(`letters leaves out ${missing.join(" ")}`);
        if (chars.some((c) => lay.codes[c.code] && lay.codes[c.code].row === 0)) problems.push("letters draws the number row");
      }
      if (look.keys === "full") {
        const mods = caps.filter((c) => c.kind === "mod").map((c) => c.id).sort().join(",");
        if (mods !== "_backspace,_caps,_enter,_shift-l,_shift-r,_tab") problems.push(`${look.shape} full draws mods ${mods}`);
      }
      const spaces = caps.filter((c) => c.kind === "space").length;
      if (spaces !== (look.shape.startsWith("split") ? 2 : 1)) problems.push(`${look.shape} draws ${spaces} space bars`);
      const vb = G.viewBoxFor(id, look).split(" ").map(Number);
      const right = Math.max(...caps.map((c) => (c.x + c.w) * G.PITCH_X - G.GAP));
      if (!(vb[2] >= right - 1e-6)) problems.push(`${look.shape}/${look.keys} box ${vb[2]} narrower than its caps ${right}`);
    }
    chk(problems.length === 0, `${id}: drawn as emulation types it, in ${LOOKS.length} shapes and key counts`, problems.slice(0, 4).join("; "));
  }
  const def = G.viewBoxFor("qwerty", G.KB_LOOK_DEFAULTS);
  chk(def === "0 0 1015 328" && G.viewBoxFor("qwertz", G.KB_LOOK_DEFAULTS) === "0 0 962.5 328" && G.boxKey("qwerty", G.KB_LOOK_DEFAULTS) === "qwerty",
    "the default board keeps the box a browser may already have stored (tt:first-test kv), and its key (kl) is still the layout", def);
  const abnt = G.keyboardCaps("abnt2", G.KB_LOOK_DEFAULTS).caps.find((c) => c.code === "IntlRo");
  chk(!!abnt && abnt.base === "/" && abnt.shift === "?", "ABNT2's thirteenth bottom-row key is drawn, with / and ?", JSON.stringify(abnt && [abnt.base, abnt.shift]));
  const one = (id, keys) => G.keyboardCaps(id, { ...G.KB_LOOK_DEFAULTS, keys }).caps.filter((c) => c.kind === "char").map((c) => c.base).join("");
  const dvl = one("dvorak-l", "letters"), dvlFull = one("dvorak-l", "numbers"), dvr = one("dvorak-r", "letters");
  chk(/^;qbyurso/.test(dvl) && /kcdtheaz/.test(dvl) && /pfmlj/.test(dvlFull) && /orsuyb/.test(dvr) && /zaehtdck/.test(dvr),
    "the one-handed Dvoraks draw their own arrangement, letters on the number row included in the board with it", `${dvl} | ${dvr}`);
  chk(G.viewBoxFor("numpad") === "0 0 282 308", "the numpad keeps its own box");
}

if (!BASE) {
  console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("playwright");
const browser = await chromium.launch();
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const ANDROID_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const touchCtx = (w, h, ua = PHONE_UA) => browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: ua });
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
const ready = (p) => p.waitForSelector('#tt-stage[data-state="ready"], #tt-stage[data-state="idle"]', { timeout: 15000 }).catch(() => {});

/* ---- A, in a browser: the SVG says what the geometry says ---- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  const bad = [];
  for (const id of ["dvorak", "dvorak-prog", "azerty", "qwertz", "abnt2", "russian", "turkish-q", "colemak-dh"]) {
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next" }, { layout: id });
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    await p.waitForTimeout(300);
    const drawn = await p.$$eval("#tt-live-keyboard-svg [data-code]", (els) => els.map((g) => [g.dataset.code, g.dataset.base, g.dataset.shift, g.querySelector("text") ? g.querySelector("text").textContent : ""]));
    const wrong = drawn.filter(([code, b, s, t]) => L.translateCode(id, code, false) !== b || L.translateCode(id, code, true) !== s || t !== b);
    const n = Object.keys(L.getLayout(id).codes).length + (L.getLayout(id).extra.IntlRo ? 1 : 0);
    if (wrong.length || drawn.length !== n) bad.push(`${id}: ${drawn.length}/${n} caps, ${wrong.slice(0, 3).map((w) => w.join("")).join(" ")}`);
  }
  chk(bad.length === 0, "A. on the practice page, Dvorak, Programmer Dvorak, AZERTY, QWERTZ, ABNT2, Russian, Turkish Q and Colemak-DH draw every key with emulation's characters", bad.join("; "));
  await ctx.close();
}

/* ---- B. Phones and tablets ---- */
console.log("B. Phones and tablets");
{
  const SIZES = [[320, 568], [360, 740], [390, 844], [430, 932], [568, 320], [740, 360], [844, 390], [932, 430], [768, 1024], [1024, 768], [820, 1180]];
  for (const [w, h] of SIZES) {
    const ctx = await touchCtx(w, h, w === 360 || w === 740 ? ANDROID_UA : PHONE_UA);
    const p = await newPage(ctx);
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardSize: 1 }, { layout: "qwerty" });
    const out = [];
    for (const url of ["/practice/?mode=time&duration=30", "/practice/?mode=words&words=25"]) {
      await p.goto(BASE + url);
      await ready(p);
      await p.waitForTimeout(400);
      await p.goto(BASE + url);   // the second visit, with the first paint told
      await ready(p);
      await p.waitForTimeout(700);
      const r = await p.evaluate(() => {
        const kb = document.getElementById("tt-live-keyboard");
        const k = kb.getBoundingClientRect(), t = document.getElementById("tt-text").getBoundingClientRect();
        const lit = document.querySelectorAll("#tt-live-keyboard .is-next").length;
        return { shown: !kb.hidden && getComputedStyle(kb).display !== "none" && k.height > 40, kb: [k.left, k.right, k.top, k.bottom], text: [t.top, t.bottom], vw: innerWidth, sw: document.documentElement.scrollWidth, ls: window.__ls, lit };
      });
      out.push(r);
    }
    const ok = out.every((r) => r.shown && r.kb[0] >= -0.5 && r.kb[1] <= r.vw + 0.5 && r.kb[2] >= r.text[1] - 0.5 && r.sw <= r.vw && r.ls < 0.01 && r.lit >= 1);
    chk(ok, `B. ${w}x${h}${w > h ? " (sideways)" : ""}: the keyboard shows under the text, inside the width, the next key lit, no layout shift`, ok ? `${Math.round(out[0].kb[1] - out[0].kb[0])}px wide, ${Math.round(out[0].kb[3] - out[0].kb[2])}px tall` : JSON.stringify(out));
    /* Sideways, the drawing keeps under half the screen's height. */
    if (w > h && h < 540) {
      const svgH = await p.evaluate(() => document.getElementById("tt-live-keyboard-svg").getBoundingClientRect().height);
      chk(svgH <= h * 0.42 + 1, `B. ${w}x${h}: the drawing keeps to 42% of the height`, `${Math.round(svgH)}px`);
    }
    await ctx.close();
  }
  /* The phone's own keyboard: a tap on the text focuses the input, and
     the screen it leaves is the top part. The drawing is under the text,
     so the text sits where it sits with the keyboard off, and does not
     move when the screen shrinks; upright, the first line is still on
     the screen that is left. (Sideways, a phone's keyboard leaves about
     150 px, and the browser scrolls the input into that, keyboard drawn
     or not.) */
  for (const [w, h] of [[390, 844], [320, 568], [844, 390]]) {
    const ctx = await touchCtx(w, h);
    const p = await newPage(ctx);
    const firstLine = () => p.evaluate(() => document.querySelector("#tt-text .tt-char").getBoundingClientRect().top + scrollY);
    await setPrefs(p, { showVirtualKeyboard: false }, { layout: "qwerty" });
    await p.goto(BASE + "/practice/?mode=time&duration=30");
    await ready(p);
    const off = await firstLine();
    await setPrefs(p, { showVirtualKeyboard: true }, { layout: "qwerty" });
    await p.goto(BASE + "/practice/?mode=time&duration=30");
    await ready(p);
    await p.waitForTimeout(400);
    const before = await firstLine();
    await p.tap("#tt-text");
    await p.setViewportSize({ width: w, height: Math.round(h * (w > h ? 0.45 : 0.55)) });
    await p.waitForTimeout(400);
    const after = await p.evaluate(() => ({ top: document.querySelector("#tt-text .tt-char").getBoundingClientRect().top, abs: document.querySelector("#tt-text .tt-char").getBoundingClientRect().top + scrollY, focused: document.activeElement && document.activeElement.id, vh: innerHeight }));
    const onScreen = w > h || (after.top >= 0 && after.top < after.vh - 20);
    chk(Math.abs(before - off) < 1 && Math.abs(after.abs - before) < 1 && onScreen && after.focused === "tt-input",
      `B. ${w}x${h}: the drawing does not move the text, nor does the phone's keyboard rising${w > h ? "" : ", and the first line stays on screen"}`, JSON.stringify({ off, before, ...after }));
    await ctx.close();
  }
}

chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
