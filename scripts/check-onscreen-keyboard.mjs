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
     C. Shape, labels and key count draw as intended: the box is the
        geometry's, a split board has a gap between the hands and a
        space bar for each, a matrix board lines Q, A and Z up, letters
        only has no number row, the full board has its six modifiers;
        lowercase, capitals (Turkish dotless i included), blank, and
        labels that follow the Shift key while it is held; the next
        capital lights the other hand's Shift on the full board.
     D. Settings: three lists with hints and defaults, found by search;
        a choice is saved, drawn on the next test and told to the first
        paint (kv, kl), which then loads with no layout shift; Quick
        settings writes the same fields; the preferences have their
        defaults and odd values are cleaned; sync carries the look and
        keeps the typing keyboard on the device; a settings file carries
        them.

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

/* ---- C. Shape, labels and key count ---- */
console.log("C. Shape, labels and key count");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  const drawn = () => p.evaluate(() => {
    const svg = document.getElementById("tt-live-keyboard-svg");
    const box = (g) => { const r = g.querySelector("rect, path").getBBox(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
    const keys = [...svg.querySelectorAll(".live-kb__key")].map((g) => ({ key: g.dataset.key, code: g.dataset.code || "", hand: g.dataset.hand, kind: [...g.classList].find((c) => c.startsWith("live-kb__key--")), label: (g.querySelector("text") || {}).textContent || "", ...box(g) }));
    const host = document.getElementById("tt-live-keyboard");
    return { vb: svg.getAttribute("viewBox"), keys, shape: host.dataset.shape, labels: host.dataset.labels, n: host.dataset.keys };
  });
  const open = async (look, layout = "qwerty", url = "/practice/?mode=words&words=10") => {
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardShape: look.shape, keyboardLabels: look.labels, keyboardKeys: look.keys }, { layout });
    await p.goto(BASE + url);
    await ready(p);
    await p.waitForTimeout(250);
    return drawn();
  };
  const bad = [];
  for (const shape of G.KB_SHAPES) for (const keys of G.KB_KEYS) {
    const look = { shape, keys, labels: "lower" };
    const d = await open(look);
    const want = G.keyboardCaps("qwerty", look).caps;
    const chars = d.keys.filter((k) => k.code);
    if (d.vb !== G.viewBoxFor("qwerty", look)) bad.push(`${shape}/${keys} box ${d.vb}`);
    if (chars.length !== want.filter((c) => c.kind === "char").length) bad.push(`${shape}/${keys} ${chars.length} caps`);
    if (d.shape !== shape || d.n !== keys) bad.push(`${shape}/${keys} marked ${d.shape}/${d.n}`);
    const at = (code) => chars.find((k) => k.code === code);
    const spaces = d.keys.filter((k) => k.key === "_space");
    if (shape.startsWith("split")) {
      const lRight = Math.max(...chars.filter((k) => k.hand === "left").map((k) => k.x + k.w));
      const rLeftSameRow = (code) => { const k = at(code); return k ? k.x : Infinity; };
      const gap = Math.min(rLeftSameRow("KeyY"), rLeftSameRow("KeyH"), rLeftSameRow("KeyN")) - Math.max(at("KeyT").x + at("KeyT").w, at("KeyG").x + at("KeyG").w, at("KeyB").x + at("KeyB").w);
      if (!(gap >= G.PITCH_X * 0.9) || spaces.length !== 2 || !(lRight > 0)) bad.push(`${shape}/${keys} gap ${gap}, ${spaces.length} space bars`);
    } else if (spaces.length !== 1) bad.push(`${shape} ${spaces.length} space bars`);
    if (shape.includes("matrix")) {
      if (!(Math.abs(at("KeyQ").x - at("KeyA").x) < 0.5 && Math.abs(at("KeyA").x - at("KeyZ").x) < 0.5)) bad.push(`${shape}/${keys} Q A Z not in a column`);
    } else if (!(at("KeyA").x > at("KeyQ").x && at("KeyZ").x > at("KeyA").x)) bad.push(`${shape}/${keys} rows not staggered`);
    if (keys === "letters" && chars.some((k) => /^Digit|Backquote/.test(k.code))) bad.push(`${shape} letters draws the number row`);
    if (keys !== "letters" && !at("Digit1")) bad.push(`${shape}/${keys} has no number row`);
    const mods = d.keys.filter((k) => k.kind === "live-kb__key--mod").map((k) => k.key).sort().join(",");
    if ((keys === "full") !== (mods === "_backspace,_caps,_enter,_shift-l,_shift-r,_tab")) bad.push(`${shape}/${keys} mods ${mods}`);
  }
  chk(bad.length === 0, `C. each of ${G.KB_SHAPES.length} shapes and ${G.KB_KEYS.length} key counts draws as intended (box, caps, gap, columns, rows, modifiers)`, bad.slice(0, 5).join("; "));

  /* Labels. */
  let d = await open({ shape: "staggered", keys: "numbers", labels: "lower" }, "turkish-q");
  const lab = (code) => (d.keys.find((k) => k.code === code) || {}).label;
  chk(lab("KeyI") === "ı" && lab("Quote") === "i" && lab("Digit1") === "1", "C. lowercase labels: each key's own character (Turkish ı and i)", `${lab("KeyI")} ${lab("Quote")}`);
  d = await open({ shape: "staggered", keys: "numbers", labels: "upper" }, "turkish-q");
  chk(lab("KeyI") === "I" && lab("Quote") === "İ" && lab("KeyA") === "A" && lab("Digit1") === "1", "C. capitals: the layout's own Shift letter (ı shows I, i shows İ), digits as they are", `${lab("KeyI")} ${lab("Quote")} ${lab("Digit1")}`);
  d = await open({ shape: "staggered", keys: "numbers", labels: "blank" });
  chk(d.keys.filter((k) => k.code).every((k) => k.label === ""), "C. blank keys: no character on any key");
  const lit = await p.evaluate(() => document.querySelectorAll("#tt-live-keyboard .is-next").length);
  chk(lit >= 1, "C. blank keys still light the next key", String(lit));
  d = await open({ shape: "staggered", keys: "numbers", labels: "shift" });
  const before = await p.evaluate(() => [document.querySelector('#tt-live-keyboard [data-code="KeyA"] text').textContent, document.querySelector('#tt-live-keyboard [data-code="Digit1"] text').textContent]);
  await p.keyboard.down("Shift");
  await p.waitForTimeout(80);
  const held = await p.evaluate(() => [document.querySelector('#tt-live-keyboard [data-code="KeyA"] text').textContent, document.querySelector('#tt-live-keyboard [data-code="Digit1"] text').textContent]);
  await p.keyboard.up("Shift");
  await p.waitForTimeout(80);
  const after = await p.evaluate(() => [document.querySelector('#tt-live-keyboard [data-code="KeyA"] text').textContent, document.querySelector('#tt-live-keyboard [data-code="Digit1"] text').textContent]);
  chk(before.join("") === "a1" && held.join("") === "A!" && after.join("") === "a1", "C. labels that follow Shift: the Shift layer while Shift is held, and back", JSON.stringify({ before, held, after }));
  /* The full board: a capital next lights the other hand's Shift. */
  await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardShape: "staggered", keyboardLabels: "lower", keyboardKeys: "full" }, { layout: "qwerty" });
  await p.evaluate(() => localStorage.setItem("tt:custom-sample", "")); 
  await p.goto(BASE + "/practice/?mode=quote&quote=daily");
  await ready(p);
  await p.waitForTimeout(400);
  const cap = await p.evaluate(() => {
    const eng = window.__tt;
    const ch = eng && eng.targetArr && eng.targetArr[eng.cursor];
    const lit = [...document.querySelectorAll("#tt-live-keyboard .is-next")].map((g) => g.dataset.key + ":" + (g.dataset.hand || ""));
    return { ch, lit };
  });
  const capOk = cap.ch && cap.ch !== cap.ch.toLowerCase()
    ? cap.lit.some((x) => x.startsWith("_shift-")) && cap.lit.length === 2 && cap.lit[0].split(":")[1] !== (cap.lit.find((x) => x.startsWith("_shift-")).startsWith("_shift-l") ? "left" : "right")
    : cap.lit.length >= 1;
  chk(capOk, "C. on the full board, a capital next lights its key and the other hand's Shift", JSON.stringify(cap));
  await ctx.close();
}

/* ---- D. Settings, Quick settings, the profile, sync and the first paint ---- */
console.log("D. Settings, Quick settings, the profile, sync and the first paint");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/settings/");
  await p.waitForFunction(() => (document.getElementById("pref-maxLineWidth-out") || {}).textContent, null, { timeout: 15000 }).catch(() => {});
  const rows = await p.evaluate(() => ["keyboardShape", "keyboardLabels", "keyboardKeys"].map((k) => {
    const el = document.getElementById("pref-" + k);
    const hint = el && document.getElementById(el.getAttribute("aria-describedby") || "");
    const label = el && document.querySelector(`label[for="pref-${k}"]`);
    return { k, value: el && el.value, opts: el ? [...el.options].map((o) => o.value) : [], hint: hint ? hint.textContent.trim() : "", label: label ? label.textContent.trim() : "", changed: el ? !!el.closest(".settings__row").querySelector(".settings-reset:not([hidden])") : true };
  }));
  const want = { keyboardShape: ["staggered", G.KB_SHAPES], keyboardLabels: ["lower", G.KB_LABELS], keyboardKeys: ["numbers", G.KB_KEYS] };
  chk(rows.every((r) => r.value === want[r.k][0] && JSON.stringify([...r.opts].sort()) === JSON.stringify([...want[r.k][1]].sort()) && r.hint.length > 20 && r.label && !r.changed),
    "D. Settings has Keyboard shape, Key labels and Keys to draw, each with a hint, every choice, and its default (not marked changed)", JSON.stringify(rows.map((r) => [r.k, r.value, r.label, r.changed])));
  const found = await p.evaluate(async () => {
    const box = document.querySelector("#settings-search, input[type=search]");
    if (!box) return "no search box";
    box.value = "ortholinear";
    box.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 300));
    const row = document.getElementById("pref-keyboardShape").closest(".settings__row");
    const shown = row && row.offsetParent !== null;
    box.value = "";
    box.dispatchEvent(new Event("input", { bubbles: true }));
    return shown;
  });
  chk(found === true, "D. searching Settings for \"ortholinear\" finds Keyboard shape", String(found));
  /* Choose, as a person would. */
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences.showVirtualKeyboard = true; pr.settings.layout = "dvorak"; return pr; }); });
  await p.reload();
  await p.waitForFunction(() => (document.getElementById("pref-maxLineWidth-out") || {}).textContent, null, { timeout: 15000 }).catch(() => {});
  await p.selectOption("#pref-keyboardShape", "split");
  await p.selectOption("#pref-keyboardLabels", "upper");
  await p.selectOption("#pref-keyboardKeys", "letters");
  await p.waitForTimeout(200);
  const saved = await p.evaluate(() => ({ pr: JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences, ft: JSON.parse(localStorage.getItem("tt:first-test") || "{}") }));
  const look = { shape: "split", labels: "upper", keys: "letters" };
  chk(saved.pr.keyboardShape === "split" && saved.pr.keyboardLabels === "upper" && saved.pr.keyboardKeys === "letters", "D. each choice in Settings is saved to the profile", JSON.stringify([saved.pr.keyboardShape, saved.pr.keyboardLabels, saved.pr.keyboardKeys]));
  chk(saved.ft.k === 1 && saved.ft.kv === G.viewBoxFor("dvorak", look) && saved.ft.kl === G.boxKey("dvorak", look), "D. and the first paint is told the new box at once (kv, kl)", JSON.stringify(saved.ft));
  await p.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p);
  await p.waitForTimeout(800);
  const pr = await p.evaluate(() => ({ vb: document.getElementById("tt-live-keyboard-svg").getAttribute("viewBox"), shape: document.getElementById("tt-live-keyboard").dataset.shape, label: document.querySelector('#tt-live-keyboard [data-code="KeyS"] text').textContent, ls: window.__ls }));
  chk(pr.vb === G.viewBoxFor("dvorak", look) && pr.shape === "split" && pr.label === "O" && pr.ls < 0.01, "D. the next test draws it (Dvorak's O, in capitals, split, letters only) with no layout shift", JSON.stringify(pr));
  await p.goto(BASE + "/settings/");
  await p.waitForFunction(() => (document.getElementById("pref-maxLineWidth-out") || {}).textContent, null, { timeout: 15000 }).catch(() => {});
  const shown = await p.evaluate(() => ["keyboardShape", "keyboardLabels", "keyboardKeys"].map((k) => document.getElementById("pref-" + k).value).join(","));
  chk(shown === "split,upper,letters", "D. Settings shows the saved choices on its next visit", shown);
  /* The layout changes the box too. */
  await p.selectOption("#set-layout", "qwertz");
  await p.waitForTimeout(200);
  const ft2 = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
  chk(ft2.kv === G.viewBoxFor("qwertz", look) && ft2.kl === G.boxKey("qwertz", look), "D. a new layout in Settings gives the first paint its box too", JSON.stringify([ft2.kv, ft2.kl]));
  /* Quick settings. */
  await p.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p);
  await p.click("#tt-more");
  await p.click("#tt-qs-keyboard");
  await p.waitForTimeout(150);
  const qs = await p.evaluate(() => [...document.querySelectorAll("#tt-qs-keyboard-list [data-qs-id]")].map((b) => b.dataset.qsId));
  const wantQs = [...G.KB_SHAPES.map((v) => "shape:" + v), ...G.KB_LABELS.map((v) => "labels:" + v), ...G.KB_KEYS.map((v) => "keys:" + v)];
  chk(wantQs.every((id) => qs.includes(id)), "D. Quick settings' On-screen keyboard list has every shape, label style and key count", qs.join(" "));
  for (const id of ["shape:matrix", "labels:shift", "keys:full"]) { await p.click(`[data-qs-id="${id}"]`); await p.waitForTimeout(120); }
  const viaQuick = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences);
  chk(viaQuick.keyboardShape === "matrix" && viaQuick.keyboardLabels === "shift" && viaQuick.keyboardKeys === "full", "D. Quick settings writes the very fields Settings writes, with the same values", JSON.stringify([viaQuick.keyboardShape, viaQuick.keyboardLabels, viaQuick.keyboardKeys]));
  const checked = await p.evaluate(() => ["shape:matrix", "labels:shift", "keys:full"].map((id) => document.querySelector(`[data-qs-id="${id}"]`).getAttribute("aria-checked")).join(","));
  chk(checked === "true,true,true", "D. and shows them chosen", checked);
  await p.keyboard.press("Escape");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(500);
  const redrawn = await p.evaluate(() => document.getElementById("tt-live-keyboard").dataset.shape + "/" + document.getElementById("tt-live-keyboard").dataset.keys);
  chk(redrawn === "matrix/full", "D. once the menu closes, the test is drawn with them", redrawn);
  /* The profile: defaults and cleaning. */
  const prof = await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const g = await import("/assets/js/viz/keyboard-geometry.js");
    const fresh = m.newProfile("x").preferences;
    return { fresh: [fresh.keyboardShape, fresh.keyboardLabels, fresh.keyboardKeys, fresh.mobileKeyboard], odd: g.keyboardLook({ keyboardShape: "round", keyboardLabels: 3, keyboardKeys: null }) };
  });
  chk(prof.fresh.slice(0, 3).join(",") === "staggered,lower,numbers" && JSON.stringify(prof.odd) === JSON.stringify(G.KB_LOOK_DEFAULTS), "D. a new profile has the defaults, and an odd stored value draws the default", JSON.stringify(prof));
  /* Sync: the look travels, the typing keyboard stays on the device. */
  const merge = await import("../src/assets/js/sync/merge.js");
  const local = { keyboardShape: "staggered", keyboardLabels: "lower", mobileKeyboard: false };
  const remote = { keyboardShape: "split", keyboardLabels: "blank", mobileKeyboard: true };
  const m1 = merge.lwwFields(local, remote, { keyboardShape: "2026-11-01T00:00:00Z", keyboardLabels: "2026-11-03T00:00:00Z", mobileKeyboard: "2026-11-01T00:00:00Z" }, { keyboardShape: "2026-11-02T00:00:00Z", keyboardLabels: "2026-11-02T00:00:00Z", mobileKeyboard: "2026-11-02T00:00:00Z" }, merge.DEVICE_PREFERENCES);
  chk(m1.values.keyboardShape === "split" && m1.values.keyboardLabels === "lower" && m1.values.mobileKeyboard === false && merge.DEVICE_PREFERENCES.includes("mobileKeyboard") && !merge.DEVICE_PREFERENCES.includes("keyboardShape"),
    "D. sync: the newer shape wins, the newer local label style stays, and the typing keyboard never leaves its device", JSON.stringify(m1.values));
  /* A settings file carries them. */
  const file = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const f = m.settingsFile(); return [f.preferences.keyboardShape, f.preferences.keyboardLabels, f.preferences.keyboardKeys]; });
  chk(file.join(",") === "matrix,shift,full", "D. Export settings carries the keyboard's look", file.join(","));
  await ctx.close();
}

chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
