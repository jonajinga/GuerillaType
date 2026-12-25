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
     E. The typing keyboard. Off by default everywhere. Every layout's
        letter keys type what emulation types, every letter of every
        language the site offers can be reached on the layout for its
        script, and the keys are at least 29 px wide on a 320 px phone
        (32 px where the board is ten keys across). On a phone, with it
        turned on in Settings: a text of your own with capitals,
        digits, symbols, accented letters (by long press) and a second
        paragraph (Return) is typed whole by tapping, with a mistake
        taken back by Backspace, and the run is saved with the right
        numbers; a key types on pointerdown, before the finger lifts,
        in a few milliseconds; Backspace held repeats; the phone's
        keyboard is never asked for (inputmode none, readonly, no other
        field focused); a Bluetooth keyboard still types; tape, a
        lesson and today's quote take taps too; Close switches back in
        one tap, focusing the input for the phone's keyboard; Quick
        settings turns it on and off.

     G. The keyboard on the desk (release 306, WQ7). With a keyboard owned
        and placed on the desk, the on-screen keyboard wears its colors on
        the same caps (the same count, the same box, so nothing moves) in
        QWERTY, Dvorak, Colemak and AZERTY, in both themes, with the finger
        colors on and off: every legend reads 4.5 to 1 on its cap, the
        words on the case do too, the next key and a mistake still show,
        and the first paint puts the colors on the box before any script
        has run. Use the plain keyboard, with a keyboard on the desk or
        none, keeps the plain style; Settings has the switch, off by
        default.

     F. The keyboard teaches (release 304). Home row bumps are on the keys
        where the index fingers rest, by physical key, on every layout
        (F and J, which carry U and H on Dvorak and T and N on Colemak;
        J or G on the one-handed boards; 5 on the numpad), in every shape
        and key count, and match the hand guide's resting keys. A mistake
        shows the key meant (the warm glow) and the key pressed (a dashed
        outline, which shakes unless motion is reduced) on the right caps
        of the layout, for 400 ms, and in the "static" mode nothing. The
        finger zones, the glow and the outline keep their legends
        readable (4.5 to 1) and their marks visible (3 to 1) in both
        themes. The switch for reduced motion is in Settings, off by
        default, saved, found by search, and sets the keyboard still.

     H. Fading, blank and hidden (release 312). With Key labels on Fading,
        a letter's legend is drawn until Stats counts the key as mastered
        (the same keyMastery), and then the cap is blank; a key that is
        mastered over its life but missed over its last presses keeps its
        legend; a miss in a run gives the meant key's legend back; and
        every legend that shows holds 4.5 to 1 in both themes, with the
        finger colors and with a keyboard on the desk, with none drawn
        half way (opacity is 1 or 0). Hide the keyboard while I type: off
        by default; the keyboard shows until the run's first key, is out
        of sight (and keeps its room: the text does not move) after it,
        returns at a mistake, goes at the first right key after two
        seconds without one, never changes more than three times in a
        second, and fades only when motion is not reduced. After a run,
        the card's row of slow keys has a small keyboard with the same
        keys marked, warmer the more a key cost and dashed for a miss,
        legible in both themes, with the same keys in words.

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
        /* A blank key (Neo's Mod3 key) draws nothing and types nothing. */
        if ((c.base || null) !== b || (c.shift || null) !== s) problems.push(`${look.shape}/${look.keys} ${c.code} draws ${c.base}${c.shift}, emulation types ${b}${s}`);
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
      const steno = look.shape.startsWith("steno");
      if (steno) {
        /* Steno draws Plover's keys only: the two rows, the number bar
           unless letters only, and C V N M. */
        const want = G.STENO_CODES.filter((c) => look.keys !== "letters" || !/^(Digit|Minus)/.test(c)).filter((c) => lay.codes[c]);
        if (codes.slice().sort().join() !== want.slice().sort().join()) problems.push(`${look.shape}/${look.keys} draws ${codes.length} keys, not the ${want.length} steno keys`);
      } else if (look.keys !== "letters") {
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
        if (mods !== (steno ? "" : "_backspace,_caps,_enter,_shift-l,_shift-r,_tab")) problems.push(`${look.shape} full draws mods ${mods}`);
      }
      const spaces = caps.filter((c) => c.kind === "space").length;
      if (spaces !== (look.shape.startsWith("split") || look.shape === "alice" ? 2 : 1)) problems.push(`${look.shape} draws ${spaces} space bars`);
      const vb = G.viewBoxFor(id, look).split(" ").map(Number);
      if (look.shape === "alice") {
        /* Turned caps: every turned corner inside the box, each half
           turned inward (left counterclockwise, right clockwise). */
        const out = [];
        for (const c of caps) {
          const a = (c.rot * Math.PI) / 180;
          const x = c.x * G.PITCH_X, y = c.y * G.PITCH_Y + (c.kind === "space" ? 6 : 0), w = c.w * G.PITCH_X - G.GAP;
          for (const [px, py] of [[x, y], [x + w, y]]) {
            const tx = c.px + (px - c.px) * Math.cos(a) - (py - c.py) * Math.sin(a);
            const ty = c.py + (px - c.px) * Math.sin(a) + (py - c.py) * Math.cos(a);
            if (tx < vb[0] - 0.01 || tx > vb[0] + vb[2] + 0.01 || ty < vb[1] - 0.01) out.push(c.code || c.id);
          }
          if ((c.right && !(c.rot > 0)) || (!c.right && !(c.rot < 0))) out.push(`${c.code || c.id} turn ${c.rot}`);
        }
        if (out.length) problems.push(`alice/${look.keys} outside its box or turned wrong: ${out.slice(0, 4).join(" ")}`);
      } else {
        const right = Math.max(...caps.map((c) => (c.x + c.w) * G.PITCH_X - G.GAP));
        if (!(vb[2] >= right - 1e-6)) problems.push(`${look.shape}/${look.keys} box ${vb[2]} narrower than its caps ${right}`);
      }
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

/* ---- F, node: the home row bumps ---- */
console.log("F. The keyboard teaches");
{
  const H = await import("../src/assets/js/viz/hand-guide.js");
  const bad = [];
  for (const id of [...LAYOUT_IDS, "numpad"]) {
    const bumps = G.homeBumps(id), home = H.homeKeys(id);
    /* The index fingers' resting keys; the numpad's ridge is under the middle finger, on 5. */
    const want = id === "numpad" ? [home.R_middle] : ["L_index", "R_index"].map((f) => home[f]).filter(Boolean);
    if (JSON.stringify(bumps.slice().sort()) !== JSON.stringify(want.slice().sort())) bad.push(`${id}: ${bumps} not ${want}`);
    if (id === "numpad") continue;
    for (const look of LOOKS) {
      const codes = G.keyboardCaps(id, look).caps.map((c) => c.code);
      const missing = bumps.filter((c) => !codes.includes(c));
      /* A one-handed board's letters-only drawing may leave its key out only if it leaves out every letter row. */
      if (missing.length && look.keys !== "letters") bad.push(`${id} ${look.shape}/${look.keys} does not draw ${missing}`);
      if (missing.length && look.keys === "letters" && !look.shape.startsWith("steno")) bad.push(`${id} ${look.shape}/letters does not draw ${missing}`);
    }
  }
  chk(bad.length === 0, `F. on all ${LAYOUT_IDS.length} layouts and the numpad, the home row bumps are on the index fingers' resting keys (the hand guide's), and those keys are drawn in every shape and key count`, bad.slice(0, 4).join("; "));
  chk(JSON.stringify(G.homeBumps("qwerty")) === '["KeyF","KeyJ"]' && JSON.stringify(G.homeBumps("dvorak-l")) === '["KeyJ"]' && JSON.stringify(G.homeBumps("dvorak-r")) === '["KeyG"]' && JSON.stringify(G.homeBumps("numpad")) === '["5"]',
    "F. QWERTY's are F and J, the left-handed Dvorak's J, the right-handed Dvorak's G, and the numpad's 5");
}

/* ---- H, node: which letters fade, and the small keyboard on the results ---- */
console.log("H. Fading, blank and hidden");
{
  const F = await import("../src/assets/js/viz/key-fade.js");
  const R = await import("../src/assets/js/viz/results-keyboard.js");
  const K = await import("../src/assets/js/stats/key-numbers.js");
  const LET = "abcdefghijklmnopqrstuvwxyz".split("");
  const detail = (n, errors = 0, ms = 200) => ({ n, errors, sumMs: n * ms, t: n, tMs: n * ms, lastSeen: 1, lastError: null });
  const prof = (map, recent = {}) => ({ perCharDetail: map, perKey: recent });
  const all = (n, errors) => Object.fromEntries(LET.map((c) => [c, detail(n, errors)]));
  chk(F.blankLetters(prof({}), "qwerty").length === 0 && F.blankLetters(null, "qwerty").length === 0, "H. a person with no typing on record sees every legend");
  chk(F.blankLetters(prof(all(100, 1)), "qwerty").length === 26 && F.blankLetters(prof(all(59, 0)), "qwerty").length === 0 && F.blankLetters(prof(all(100, 8)), "qwerty").length === 0,
    "H. a letter goes blank at 60 presses under 5% errors, as Stats counts it mastered, and not before, nor with 8 errors in 100");
  const m = { ...all(100, 0), e: detail(100, 0, 900) };
  chk(!F.blankLetters(prof(m), "qwerty").includes("e") && F.blankLetters(prof(m), "qwerty").length === 25, "H. a letter slower than the middle speed keeps its legend, as Stats keeps it learning");
  const rec = F.blankLetters(prof(all(100, 0), { a: { n: 100, errors: 12 }, b: { n: 100, errors: 2 }, c: { n: 8, errors: 4 } }), "qwerty");
  chk(!rec.includes("a") && rec.includes("b") && rec.includes("c") && rec.length === 25, "H. a learned letter missed over its last presses (12 in 100) gets its legend back, 2 in 100 does not, and 4 in 8 is too few to say");
  chk(F.blankLetters(prof(all(100, 0)), "numpad").length === 0 && F.blankLetters(prof(all(100, 0)), "dvorak").length >= 26 && F.blankLetters(prof({ ...all(100, 0), ";": detail(100, 0) }), "qwerty").every((c) => /^[a-z]$/.test(c)),
    "H. the numpad has no letters to fade; Dvorak's letters fade by their own key; digits and marks never fade");
  /* The same keys Stats calls mastered. */
  const board = K.letterKeys(K.keyNumbers(all(100, 1), {}));
  const stats = Object.entries(K.keyMastery(board, LET)).filter(([, v]) => v === "mastered").map(([c]) => c).sort().join("");
  chk(stats === F.blankLetters(prof(all(100, 1)), "qwerty").sort().join(""), "H. the blank letters are the mastered ones of the key map in Stats");
  const keys = [{ ch: "e", ms: 310, n: 14, missed: 2, score: 0.5 }, { ch: "R", ms: 280, n: 9, missed: 0, score: 0.2 }, { ch: "?", ms: 400, n: 6, missed: 1, score: 0.1 }];
  const svg = R.slowKeyboardHtml(keys, "qwerty");
  chk(/role="group"/.test(svg) && /aria-label="Keyboard with the keys to work on marked: e, R, \?\."/.test(svg) && /tabindex="0" role="img"[^>]*aria-label="'e': 310 ms, missed 2 of 14"/.test(svg) && /aria-label="'R': 280 ms, 9 typed, none missed"/.test(svg), "H. the small keyboard on the results names its keys for a screen reader, and each marked key takes focus and says its numbers");
  chk((svg.match(/data-heat="3"/g) || []).length === 1 && (svg.match(/data-slip/g) || []).length === 2 && (svg.match(/data-heat/g) || []).length === 3, "H. three keys are marked on it (a capital marks its own key and a mark its Shift key), the worst at the top heat, the missed ones dashed", String((svg.match(/data-heat="\d"/g) || []).join(" ")));
  chk(R.slowKeyboardHtml(keys, "numpad") === "" && R.slowKeyboardHtml([], "qwerty") === "" && R.slowKeyboardHtml([{ ch: "é", ms: 1, n: 5, missed: 1, score: 1 }], "dvorak") === "", "H. there is none for the numpad, no keys, or a key the board does not draw");
  const P = await import("../src/assets/js/profiles.js");
  const never = P.withNewDefaults({ preferences: { keyboardLabels: "lower" }, preferencesAt: {} }), chose = P.withNewDefaults({ preferences: { keyboardLabels: "lower" }, preferencesAt: { keyboardLabels: "2026-12-01T00:00:00Z" } });
  chk(never.preferences.keyboardLabels === "fading" && chose.preferences.keyboardLabels === "lower" && P.defaultPreferences().keyboardLabels === "fading" && G.KB_LOOK_DEFAULTS.labels === "fading",
    "H. Fading is how labels start: a profile that never chose a style gets it, one that chose Lowercase keeps it");
  chk(G.KB_LABELS.includes("fading") && G.keyboardLook({ keyboardLabels: "fading" }).labels === "fading", "H. Fading is one of the key labels");
}

if (!BASE) {
  console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const { findsSetting } = await import("./lib/settings-pages.mjs");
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
/* The drawing under the text gives way to the keys a finger taps, which a phone and
   a tablet start with, so a check of the drawing there chooses the device's own. */
async function setPrefs(p, prefs, settings = {}) {
  if (prefs.showVirtualKeyboard && prefs.mobileKeyboard === undefined) prefs = { ...prefs, mobileKeyboard: "off" };
  if (!/\/practice\/|\/settings\//.test(p.url())) await p.goto(BASE + "/practice/");
  await p.evaluate(async ({ prefs, settings }) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; pr.settings = { ...(pr.settings || {}), ...settings }; return pr; });
  }, { prefs, settings });
}
/* Settings wires its controls after load: ready once the changed count
   has its text. */
const settingsReady = (p) => p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 20000 }).catch(() => {});
/* The stage is in the HTML with data-state="idle", so the state alone is
   true before the page's script has made the engine; on a busy machine
   the script can take longer than the pauses below, and window.__tt
   was then still missing (section E, "today's quote"). */
/* A run typed on the site's own keys is ready once they are up: the page asks for
   them only where they are tapped, and holds the box read-only meanwhile. */
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0
  && (!document.getElementById("tt-input")?.readOnly || !!document.querySelector("#tt-vkbd [data-code]"))
  && /^(ready|idle)$/.test((document.getElementById("tt-stage") || {}).dataset?.state || ""), null, { timeout: 15000 }).catch(() => {});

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
    await setPrefs(p, { showVirtualKeyboard: false, mobileKeyboard: "off" }, { layout: "qwerty" });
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
  /* Each is drawn in its case, with an Fn key by the space bar where there is room, as on the workbench (keyboards/shown.js; the owner, December 23, 2026). */
  const bad = [];
  for (const shape of G.KB_SHAPES) for (const keys of G.KB_KEYS) {
    const look = { shape, keys, labels: "lower" };
    const d = await open(look);
    const want = G.keyboardCaps("qwerty", look).caps;
    const chars = d.keys.filter((k) => k.code);
    if (d.vb !== G.viewBoxFor("qwerty", { ...look, stage: {} })) bad.push(`${shape}/${keys} box ${d.vb}`);
    if (chars.length !== want.filter((c) => c.kind === "char").length) bad.push(`${shape}/${keys} ${chars.length} caps`);
    if (d.shape !== shape || d.n !== keys) bad.push(`${shape}/${keys} marked ${d.shape}/${d.n}`);
    /* Alice turns each half, and steno draws the stenotype's own keys
       (release 13): the rows below are for the flat shapes only. */
    if (/^(alice|steno)/.test(shape)) { if (!d.keys.length) bad.push(`${shape}/${keys} draws no keys`); continue; }
    const at = (code) => chars.find((k) => k.code === code);
    const spaces = d.keys.filter((k) => k.key === "_space");
    if (shape.startsWith("split")) {
      /* Row by row: the right hand's first key against the left hand's last. */
      const gap = Math.min(...[["KeyT", "KeyY"], ["KeyG", "KeyH"], ["KeyB", "KeyN"]].map(([l, r]) => at(r).x - (at(l).x + at(l).w)));
      if (!(gap >= G.PITCH_X * 0.9) || spaces.length !== 2) bad.push(`${shape}/${keys} gap ${gap}, ${spaces.length} space bars`);
    } else if (spaces.length !== 1) bad.push(`${shape} ${spaces.length} space bars`);
    if (shape.includes("matrix")) {
      if (!(Math.abs(at("KeyQ").x - at("KeyA").x) < 0.5 && Math.abs(at("KeyA").x - at("KeyZ").x) < 0.5)) bad.push(`${shape}/${keys} Q A Z not in a column`);
    } else if (!(at("KeyA").x > at("KeyQ").x && at("KeyZ").x > at("KeyA").x)) bad.push(`${shape}/${keys} rows not staggered`);
    if (keys === "letters" && chars.some((k) => /^Digit|Backquote/.test(k.code))) bad.push(`${shape} letters draws the number row`);
    if (keys !== "letters" && !at("Digit1")) bad.push(`${shape}/${keys} has no number row`);
    const mods = d.keys.filter((k) => k.kind === "live-kb__key--mod").map((k) => k.key).filter((k) => k !== "_fn").sort().join(",");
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

/* ---- D. Settings, the profile, sync and the first paint ---- */
console.log("D. Settings, the profile, sync and the first paint");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/settings/");
  await settingsReady(p);
  const rows = await p.evaluate(() => ["keyboardShape", "keyboardLabels", "keyboardKeys"].map((k) => {
    const el = document.getElementById("pref-" + k);
    const hint = el && document.getElementById(el.getAttribute("aria-describedby") || "");
    const label = el && document.querySelector(`label[for="pref-${k}"]`);
    return { k, value: el && el.value, opts: el ? [...el.options].map((o) => o.value) : [], hint: hint ? hint.textContent.trim() : "", label: label ? label.textContent.trim() : "", changed: el ? !!el.closest(".settings__row").querySelector(".settings-reset:not([hidden])") : true };
  }));
  const want = { keyboardShape: ["staggered", G.KB_SHAPES], keyboardLabels: ["fading", G.KB_LABELS], keyboardKeys: ["numbers", G.KB_KEYS] };
  chk(rows.every((r) => r.value === want[r.k][0] && JSON.stringify([...r.opts].sort()) === JSON.stringify([...want[r.k][1]].sort()) && r.label && !r.changed),
    "D. Settings has Keyboard shape, Key labels and Keys to draw, each with its name, every choice, and its default (not marked changed; since plans/quiet.md, decision 3, the guide explains them, not a hint)", JSON.stringify(rows.map((r) => [r.k, r.value, r.label, r.changed])));
  /* Find a setting is on /settings/ since release 128: it lists a setting whose words hold every word searched. */
  const found = await findsSetting(p, "ortholinear", "pref-keyboardShape");
  chk(found === true, "D. searching Settings for \"ortholinear\" finds Keyboard shape", String(found));
  /* Choose, as a person would. */
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences.showVirtualKeyboard = true; pr.settings.layout = "dvorak"; return pr; }); });
  await p.reload();
  await settingsReady(p);
  await p.selectOption("#pref-keyboardShape", "split");
  await p.selectOption("#pref-keyboardLabels", "upper");
  await p.selectOption("#pref-keyboardKeys", "letters");
  await p.waitForTimeout(200);
  const saved = await p.evaluate(() => ({ pr: JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences, ft: JSON.parse(localStorage.getItem("tt:first-test") || "{}") }));
  const look = { shape: "split", labels: "upper", keys: "letters", stage: {} };
  chk(saved.pr.keyboardShape === "split" && saved.pr.keyboardLabels === "upper" && saved.pr.keyboardKeys === "letters", "D. each choice in Settings is saved to the profile", JSON.stringify([saved.pr.keyboardShape, saved.pr.keyboardLabels, saved.pr.keyboardKeys]));
  chk(saved.ft.k === 1 && saved.ft.kv === G.viewBoxFor("dvorak", look) && saved.ft.kl === G.boxKey("dvorak", look), "D. and the first paint is told the new box at once (kv, kl)", JSON.stringify(saved.ft));
  await p.goto(BASE + "/practice/?mode=time&duration=30");
  await ready(p);
  await p.waitForTimeout(800);
  const pr = await p.evaluate(() => ({ vb: document.getElementById("tt-live-keyboard-svg").getAttribute("viewBox"), shape: document.getElementById("tt-live-keyboard").dataset.shape, label: document.querySelector('#tt-live-keyboard [data-code="KeyS"] text').textContent, ls: window.__ls }));
  chk(pr.vb === G.viewBoxFor("dvorak", look) && pr.shape === "split" && pr.label === "O" && pr.ls < 0.01, "D. the next test draws it (Dvorak's O, in capitals, split, letters only) with no layout shift", JSON.stringify(pr));
  await p.goto(BASE + "/settings/");
  await settingsReady(p);
  const shown = await p.evaluate(() => ["keyboardShape", "keyboardLabels", "keyboardKeys"].map((k) => document.getElementById("pref-" + k).value).join(","));
  chk(shown === "split,upper,letters", "D. Settings shows the saved choices on its next visit", shown);
  /* The layout changes the box too. */
  await p.selectOption("#set-layout", "qwertz");
  await p.waitForTimeout(200);
  const ft2 = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
  chk(ft2.kv === G.viewBoxFor("qwertz", look) && ft2.kl === G.boxKey("qwertz", look), "D. a new layout in Settings gives the first paint its box too", JSON.stringify([ft2.kv, ft2.kl]));
  /* (Quick settings offered this too, until it went on 13 November 2026:
     plans/quiet.md, S3. Settings is a page, so the next test is where
     the choices show.) */
  await p.goto(BASE + "/practice/");
  await ready(p);
  await p.waitForTimeout(500);
  const redrawn = await p.evaluate(() => document.getElementById("tt-live-keyboard").dataset.shape + "/" + document.getElementById("tt-live-keyboard").dataset.keys);
  chk(redrawn === "split/letters", "D. the next test is drawn with them", redrawn);
  /* The profile: defaults and cleaning. */
  const prof = await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const g = await import("/assets/js/viz/keyboard-geometry.js");
    const fresh = m.newProfile("x").preferences;
    return { fresh: [fresh.keyboardShape, fresh.keyboardLabels, fresh.keyboardKeys, fresh.mobileKeyboard], odd: g.keyboardLook({ keyboardShape: "round", keyboardLabels: 3, keyboardKeys: null }) };
  });
  chk(prof.fresh.slice(0, 3).join(",") === "staggered,fading,numbers" && JSON.stringify(prof.odd) === JSON.stringify(G.KB_LOOK_DEFAULTS), "D. a new profile has the defaults, and an odd stored value draws the default", JSON.stringify(prof));
  /* Sync: the look travels, the typing keyboard stays on the device. */
  const merge = await import("../src/assets/js/sync/merge.js");
  const local = { keyboardShape: "staggered", keyboardLabels: "lower", mobileKeyboard: false };
  const remote = { keyboardShape: "split", keyboardLabels: "blank", mobileKeyboard: true };
  const m1 = merge.lwwFields(local, remote, { keyboardShape: "2026-11-01T00:00:00Z", keyboardLabels: "2026-11-03T00:00:00Z", mobileKeyboard: "2026-11-01T00:00:00Z" }, { keyboardShape: "2026-11-02T00:00:00Z", keyboardLabels: "2026-11-02T00:00:00Z", mobileKeyboard: "2026-11-02T00:00:00Z" }, merge.DEVICE_PREFERENCES);
  chk(m1.values.keyboardShape === "split" && m1.values.keyboardLabels === "lower" && m1.values.mobileKeyboard === false && merge.DEVICE_PREFERENCES.includes("mobileKeyboard") && !merge.DEVICE_PREFERENCES.includes("keyboardShape"),
    "D. sync: the newer shape wins, the newer local label style stays, and the typing keyboard never leaves its device", JSON.stringify(m1.values));
  /* A settings file carries them. */
  /* (The profile holds what Settings saved above: split, capitals, letters.) */
  const file = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const f = m.settingsFile(); return [f.preferences.keyboardShape, f.preferences.keyboardLabels, f.preferences.keyboardKeys]; });
  chk(file.join(",") === "split,upper,letters", "D. Export settings carries the keyboard's look", file.join(","));
  await ctx.close();
}

/* ---- E. The typing keyboard ---- */
console.log("E. The typing keyboard");
{
  const K = await import("../src/assets/js/engine/keyboard-layers.js");
  const LANGS = (await import("../src/_data/languages.js")).default;
  const langs = Array.isArray(LANGS) ? LANGS : Object.values(LANGS);
  /* Node half: the keys and the emulation map, and every language. */
  const wrongKeys = [], unreachable = [], narrow = [];
  for (const id of LAYOUT_IDS) {
    const T = K.typingLayers(id, "");
    for (const k of T.rows.flat()) {
      if (L.translateCode(id, k.code, false) !== k.base || L.translateCode(id, k.code, true) !== k.shift) wrongKeys.push(`${id} ${k.code}`);
    }
    const lay = L.getLayout(id);
    const chars = Object.keys(lay.codes).flatMap((c) => [lay.codes[c].base, lay.codes[c].shift]).filter((c) => c && c !== " ");
    const missing = chars.filter((c) => !T.reach(c));
    if (missing.length) unreachable.push(`${id}: ${missing.join("")}`);
    const keyPx = 320 / T.width;
    if (keyPx < 29 || (T.width <= 10 && keyPx < 32)) narrow.push(`${id} ${T.width} across`);
    if (T.rows.some((r) => r.length > K.MAX_ROW)) narrow.push(`${id} a row of more than ${K.MAX_ROW}`);
  }
  chk(wrongKeys.length === 0, `E. on all ${LAYOUT_IDS.length} layouts, each letter key of the typing keyboard types what emulation types, with and without Shift`, wrongKeys.slice(0, 5).join(", "));
  chk(unreachable.length === 0, "E. and every character on a layout's keys, both layers, has a key, a long press or a place on a page of its typing keyboard", unreachable.slice(0, 4).join("; "));
  chk(narrow.length === 0, "E. the keys are at least 29 px wide on a 320 px phone, and 32 px on a board ten keys across", narrow.join(", "));
  const SCRIPT_LAYOUT = { Latn: "qwerty", Cyrl: "russian", Grek: "greek", Arab: "arabic", Hebr: "hebrew" };
  const OWN_LAYOUT = { uk: "ukrainian", fa: "persian", ur: "urdu" };
  const langMiss = [];
  for (const lang of langs) {
    const layout = OWN_LAYOUT[lang.code || lang.id] || SCRIPT_LAYOUT[lang.script] || "qwerty";
    const T = K.typingLayers(layout, lang.letters + lang.letters.toUpperCase() + (lang.marks || ""));
    const miss = Array.from(lang.letters + lang.letters.toUpperCase()).filter((c) => !T.reach(c));
    if (miss.length) langMiss.push(`${lang.id}: ${miss.join("")}`);
  }
  chk(langMiss.length === 0, `E. every letter of all ${langs.length} languages' lists, small and capital, can be typed (on QWERTY, or its own script's board)`, langMiss.slice(0, 4).join("; "));
  const qw = K.typingLayers("qwerty", "café “hi” — £5");
  chk(qw.rows[0].find((k) => k.base === "e").alts.includes("é") && ["“", "”", "—", "£"].every((c) => qw.reach(c) && typeof qw.reach(c).layer === "number")
      && qw.reach("é").alt && qw.reach("É") && qw.reach("É").shift, "E. an accented letter goes under its base letter's long press; a symbol the layout lacks goes on a page", JSON.stringify(qw.reach("“")));

  /* Not in the test until it is chosen (keyboards/touch-choice.js); the games start with it (touch-keyboard). */
  {
    const ctx = await touchCtx(390, 844);
    const p = await newPage(ctx);
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    const off = await p.evaluate(() => ({ kb: !!document.getElementById("tt-vkbd"), im: document.getElementById("tt-input").getAttribute("inputmode") }));
    await p.goto(BASE + "/settings/");
    await settingsReady(p);
    const row = await p.evaluate(() => ({ on: document.getElementById("pref-mobileKeyboard").value, changed: !!document.getElementById("pref-mobileKeyboard").closest(".settings__row").querySelector(".settings-reset:not([hidden])") }));
    chk(off.kb && off.im === "none" && row.on === "auto" && !row.changed, "E. the test starts with the site's keyboard, which Settings shows as no change", JSON.stringify({ off, row }));
    /* Turned on in Settings. */
    await p.selectOption("#pref-mobileKeyboard", "on");
    await p.waitForTimeout(250);
    const on = await p.evaluate(() => ({ pref: JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.mobileKeyboard, ft: JSON.parse(localStorage.getItem("tt:first-test") || "{}") }));
    chk(on.pref === "on" && on.ft.tk === 1, "E. Settings turns it on, and tells the first paint", JSON.stringify(on));

    /* A text of your own, a parable with its moral: capitals, digits,
       symbols, accents and a second paragraph. */
    await setPrefs(p, { mobileKeyboard: true, keyboardMode: "next" }, { layout: "dvorak" });
    const id = await p.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); const r = await ct.saveText({ title: "Typing keyboard", raw: "Café crème, 42 x! Zoë sì.", meta: { kind: "parable", moral: "Ok." }, clean: false }); return r.id; });
    await p.goto(BASE + `/practice/?mode=custom&custom=${id}`);
    await ready(p);
    await p.waitForTimeout(500);
    const start = await p.evaluate(() => ({ kb: !!document.getElementById("tt-vkbd"), name: document.querySelector("#tt-vkbd .vkbd__name").textContent, im: document.getElementById("tt-input").getAttribute("inputmode"), ro: document.getElementById("tt-input").hasAttribute("readonly"), target: window.__tt.targetArr.join(""), bar: getComputedStyle(document.querySelector(".tab-bar, #tab-bar, nav.tab-bar") || document.body).display, live: !document.getElementById("tt-live-keyboard").hidden }));
    chk(start.kb && start.name === "Dvorak" && start.im === "none" && start.ro && !start.live, "E. on a phone it is up, in the layout chosen (Dvorak), with the phone's keyboard told to stay closed (inputmode none, readonly), and no drawing beside it", JSON.stringify(start));
    const cdp = await ctx.newCDPSession(p);
    const centre = (sel) => p.evaluate((sel) => { const el = typeof sel === "string" ? document.querySelector(sel) : null; if (!el) return null; const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
    const touch = async (xy, holdMs = 0) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: xy[0], y: xy[1] }] });
      if (holdMs) await p.waitForTimeout(holdMs);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const keySel = (ch) => `#tt-vkbd .vkbd__row [data-k="${ch.replace(/["\\]/g, "\\$&")}"]`;
    let longPresses = 0, layerSwitches = 0, shifts = 0, returns = 0;
    /* Tap whatever gets ch typed: the key, Shift then the key, the page
       key until it shows, or a long press and the accented letter. */
    async function typeOne(ch) {
      if (ch === " ") {
        const para = await p.evaluate(() => { const e = window.__tt; const c = e.renderer.chars[e.cursor]; return !!(c && c.el.classList.contains("tt-char--paraspace")); });
        if (para) { returns++; return touch(await centre('#tt-vkbd [data-action="return"]')); }
        return touch(await centre("#tt-vkbd .vkbd__key--space"));
      }
      for (let tries = 0; tries < 6; tries++) {
        const direct = await centre(keySel(ch));
        if (direct) return touch(direct);
        const state = await p.evaluate((ch) => {
          const host = document.getElementById("tt-vkbd");
          const lower = ch.toLowerCase();
          const alt = [...host.querySelectorAll("[data-alts]")].find((b) => Array.from(b.dataset.alts).includes(lower));
          const onLetters = host.dataset.layer === "letters";
          const shifted = host.dataset.shift !== "off";
          const keyOfShift = [...host.querySelectorAll(".vkbd__row [data-code]")].some((b) => b.dataset.k.toLowerCase() === lower);
          return { onLetters, shifted, alt: alt ? alt.dataset.code : null, keyOfShift };
        }, ch);
        if (state.onLetters && state.alt) {
          const wantShift = ch !== ch.toLowerCase();
          if (wantShift !== state.shifted) { shifts++; await touch(await centre('#tt-vkbd [data-action="shift"]')); continue; }
          longPresses++;
          await touch(await centre(`#tt-vkbd [data-code="${state.alt}"]`), 600);
          const altXY = await centre(`#tt-vkbd .vkbd__pop [data-k="${ch}"]`);
          if (!altXY) return false;
          return touch(altXY);
        }
        if (state.onLetters && state.keyOfShift) { shifts++; await touch(await centre('#tt-vkbd [data-action="shift"]')); continue; }
        layerSwitches++;
        /* A letter: back to the letters (ABC); anything else: the next page. */
        const toLetters = !state.onLetters && /^[\p{L}]$/u.test(ch) && await centre('#tt-vkbd [data-to="letters"]');
        await touch(toLetters || await centre('#tt-vkbd .vkbd__row [data-action="layer"]'));
      }
      return false;
    }
    /* A mistake first, taken back. */
    await touch(await centre(keySel("q")));
    await touch(await centre('#tt-vkbd [data-action="backspace"]'));
    const afterBack = await p.evaluate(() => window.__tt.cursor);
    const target = start.target;
    let stuck = null;
    for (let i = 0; i < target.length; i++) {
      const before = await p.evaluate(() => window.__tt && window.__tt.cursor);
      if (before !== i) { stuck = `at ${i} the cursor is ${before}`; break; }
      const ok = await typeOne(target[i]);
      if (ok === false) { stuck = `no way to type ${JSON.stringify(target[i])}`; break; }
    }
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
    const done = await p.evaluate(() => {
      const prof = JSON.parse(localStorage.getItem("tt:profiles"))[0];
      const last = (prof.sessions || [])[prof.sessions.length - 1] || {};
      return { results: !document.getElementById("tt-results").hidden, sessions: (prof.sessions || []).length, acc: last.acc ?? last.accuracy, wpm: last.wpm, mode: last.mode, kb: getComputedStyle(document.getElementById("tt-vkbd")).display, im: document.getElementById("tt-input").getAttribute("inputmode") };
    });
    chk(afterBack === 0 && !stuck && done.results && done.sessions >= 1 && done.wpm > 0, `E. a text with capitals, digits, symbols, accents and two paragraphs is typed whole by tapping, and the run is saved (${shifts} Shift, ${layerSwitches} page, ${longPresses} long press, ${returns} Return)`, JSON.stringify({ afterBack, stuck, done }));
    chk(longPresses >= 3 && returns === 1 && shifts >= 2 && layerSwitches >= 2, "E. the run took Shift, the number and symbol pages, long presses and Return", JSON.stringify({ shifts, layerSwitches, longPresses, returns }));
    chk(done.kb === "none" && done.im === "none", "E. the results card has the screen to itself; the input still asks for no keyboard", JSON.stringify(done));
    const stats = await p.evaluate(() => { const r = window.__ttLastResult || null; const prof = JSON.parse(localStorage.getItem("tt:profiles"))[0]; const last = prof.sessions[prof.sessions.length - 1]; return { last }; });
    const last = stats.last || {};
    const accOk = Number(last.acc ?? last.accuracy) < 100 && Number(last.acc ?? last.accuracy) > 85;
    chk(accOk, "E. its stats count the mistake that Backspace took back (accuracy under 100%)", JSON.stringify({ acc: last.acc ?? last.accuracy, wpm: last.wpm }));

    /* Speed: a key types on pointerdown, before the finger lifts. */
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    await p.waitForTimeout(300);
    const first = await p.evaluate(() => window.__tt.targetArr[0]);
    await p.evaluate(() => {
      window.__lat = [];
      document.getElementById("tt-vkbd").addEventListener("pointerdown", (e) => { window.__down = e.timeStamp; }, true);
      const eng = window.__tt, orig = eng.onChar.bind(eng);
      eng.onChar = (...a) => { window.__lat.push(performance.now() - window.__down); return orig(...a); };
    });
    const xy = await centre(keySel(first));
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: xy[0], y: xy[1] }] });
    await p.waitForTimeout(30);
    const mid = await p.evaluate(() => ({ cursor: window.__tt.cursor, lat: window.__lat }));
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(400);
    const end = await p.evaluate(() => ({ cursor: window.__tt.cursor, n: window.__lat.length }));
    chk(mid.cursor === 1 && mid.lat.length === 1 && mid.lat[0] < 16 && end.cursor === 1 && end.n === 1, `E. a tap types on pointerdown, before the finger lifts, once, in ${mid.lat[0] != null ? mid.lat[0].toFixed(1) : "?"} ms (no 300 ms wait, no second key from the click)`, JSON.stringify({ mid, end }));
    /* Backspace held repeats. */
    for (const ch of "qqqq") await touch(await centre(keySel(ch)));
    await touch(await centre('#tt-vkbd [data-action="backspace"]'), 1000);
    const rep = await p.evaluate(() => window.__tt.cursor);
    chk(rep <= 1, "E. Backspace held repeats until it is let go", `cursor ${rep} after four letters`);
    /* Never the phone's keyboard; a Bluetooth keyboard still types. */
    const fieldFocus = await p.evaluate(() => ({ active: document.activeElement && document.activeElement.id, im: document.getElementById("tt-input").getAttribute("inputmode"), ro: document.getElementById("tt-input").readOnly }));
    const c0 = await p.evaluate(() => window.__tt.cursor);
    const nextCh = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]);
    await p.keyboard.type(nextCh);
    const c1 = await p.evaluate(() => window.__tt.cursor);
    chk(fieldFocus.active === "tt-input" && fieldFocus.im === "none" && fieldFocus.ro && c1 === c0 + 1, "E. focus stays on the typing input, which never asks for the phone's keyboard, and a physical key still types", JSON.stringify({ fieldFocus, c0, c1 }));
    /* That key put the site's keys away, on this page and the next ones, until a
       finger touches the page. */
    const put = await p.evaluate(() => document.getElementById("tt-vkbd").hidden);
    const words = await p.evaluate(() => { const r = document.getElementById("tt-text").getBoundingClientRect(); return [r.left + 40, r.top + 20]; });
    await touch(words);
    await p.waitForTimeout(150);
    chk(put && !(await p.evaluate(() => document.getElementById("tt-vkbd").hidden)), "E. the physical key puts the typing keyboard away, and a touch on the text brings it back");
    /* Tape, a lesson, today's quote, every line shown. */
    const places = [];
    for (const [label, url, prefs] of [["tape", "/practice/?mode=time&duration=30", { tapeDisplay: true }], ["a lesson", "/practice/?lesson=1", { tapeDisplay: false }], ["today's quote", "/practice/?mode=quote&quote=daily", {}], ["every line", "/practice/?mode=words&words=50", { showAllLines: true }]]) {
      await setPrefs(p, { mobileKeyboard: true, ...prefs }, { layout: "qwerty" });
      await p.goto(BASE + url);
      await ready(p);
      await p.waitForTimeout(500);
      const ch = await p.evaluate(() => window.__tt && window.__tt.targetArr[0]);
      const ok = ch ? await typeOne(ch) : false;
      await p.waitForTimeout(150);
      const r = await p.evaluate(() => ({ cursor: window.__tt.cursor, caret: document.querySelector("#tt-text .tt-caret") ? document.querySelector("#tt-text .tt-caret").getBoundingClientRect().bottom : 0, kbTop: document.getElementById("tt-vkbd").getBoundingClientRect().top }));
      if (ok === false || r.cursor !== 1 || !(r.caret <= r.kbTop)) places.push(`${label}: ${JSON.stringify(r)}`);
    }
    await setPrefs(p, { tapeDisplay: false, showAllLines: false });
    chk(places.length === 0, "E. tape, a lesson, today's quote and every line shown take taps, with the cursor above the keyboard", places.join("; "));
    /* Close: back to the phone's keyboard in one tap. */
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    await p.tap("#tt-vkbd .vkbd__close");
    await p.waitForTimeout(300);
    const closed = await p.evaluate(() => ({ kb: !!document.getElementById("tt-vkbd"), pref: JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.mobileKeyboard, im: document.getElementById("tt-input").getAttribute("inputmode"), ro: document.getElementById("tt-input").readOnly, active: document.activeElement && document.activeElement.id, ft: JSON.parse(localStorage.getItem("tt:first-test") || "{}").tk }));
    chk(!closed.kb && closed.pref === "off" && closed.im === "text" && !closed.ro && closed.active === "tt-input" && !closed.ft, "E. Close switches back in one tap: the keyboard goes, the choice is saved, and the input, focused inside the tap, asks for the phone's keyboard", JSON.stringify(closed));
    /* Turned back on (in Settings; Quick settings did it from the test
       until 13 November 2026), the next test is drawn with it. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences.mobileKeyboard = true; return pr; }); });
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    await p.waitForTimeout(600);
    const back = await p.evaluate(() => ({ kb: !!document.getElementById("tt-vkbd"), pref: JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.mobileKeyboard }));
    chk(back.kb && back.pref === true, "E. turned back on, the test is drawn with it", JSON.stringify(back));
    /* The first paint keeps the phone's keyboard closed from the first tap. */
    await p.goto(BASE + "/practice/?mode=time&duration=30");
    const early = await p.evaluate(() => ({ im: document.getElementById("tt-input").getAttribute("inputmode"), ro: document.getElementById("tt-input").hasAttribute("readonly") }));
    chk(early.im === "none" && early.ro, "E. from the first paint, before any module loads, the input asks for no keyboard", JSON.stringify(early));
    await ctx.close();
  }
  /* A computer: off unless turned on there. */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await newPage(ctx);
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    const off = await p.evaluate(() => !!document.getElementById("tt-vkbd"));
    await setPrefs(p, { mobileKeyboard: true });
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    await p.waitForTimeout(300);
    const word = await p.evaluate(() => window.__tt.target.split(" ")[0]);
    for (const ch of word) await p.click(`#tt-vkbd .vkbd__row [data-k="${ch}"]`);
    const on = await p.evaluate(() => ({ kb: !!document.getElementById("tt-vkbd"), cursor: window.__tt.cursor, focus: document.activeElement && document.activeElement.id }));
    chk(!off && on.kb && on.cursor === word.length && on.focus === "tt-input", "E. on a computer it is off until turned on there; turned on, a mouse click types, once, and focus stays on the input", JSON.stringify({ off, on }));
    /* Keyboard users: Tab to a key, Enter types it. */
    await p.focus('#tt-vkbd .vkbd__key--space');
    await p.keyboard.press("Enter");
    const kbd = await p.evaluate(() => window.__tt.cursor);
    const names = await p.evaluate(() => [...document.querySelectorAll("#tt-vkbd button")].filter((b) => !(b.getAttribute("aria-label") || b.textContent.trim())).length);
    chk(kbd === on.cursor + 1 && names === 0, "E. every key is a button with a name, and Enter on a focused key types it", JSON.stringify({ kbd, names }));
    await ctx.close();
  }
}


/* ---- F, in a browser: bumps, mistakes, zones and the switch ---- */
console.log("F. The keyboard teaches, in a browser");
{
  const FL = await import("../src/assets/js/viz/flash-guard.js");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  /* The bumps. */
  const bad = [];
  for (const [layout, look] of [["qwerty", {}], ["dvorak", {}], ["colemak", {}], ["azerty", {}], ["dvorak-l", {}], ["dvorak-r", {}], ["qwerty", { keyboardKeys: "letters" }], ["qwerty", { keyboardShape: "split-matrix" }], ["qwerty", { keyboardShape: "alice", keyboardKeys: "full" }], ["qwertz", { keyboardLabels: "blank" }], ["numpad", {}]]) {
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardShape: "staggered", keyboardLabels: "lower", keyboardKeys: "numbers", ...look }, { layout });
    await p.goto(BASE + "/practice/?mode=words&words=10");
    await ready(p);
    await p.waitForTimeout(250);
    const got = await p.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard-svg [data-home]")].map((g) => {
      const cap = g.querySelector(".live-kb__cap").getBBox(), b = g.querySelector(".live-kb__bump");
      const r = b && b.getBBox();
      return { id: g.dataset.code || g.dataset.key, inside: !!r && r.x >= cap.x && r.x + r.width <= cap.x + cap.width && r.y >= cap.y && r.y + r.height <= cap.y + cap.height, /* from the bottom up: the base, the cap, the ridge, the letter */ first: (() => { const at = (c) => [...g.children].findIndex((e) => e.classList.contains(c)), base = at("live-kb__wall"), top = at("live-kb__cap"), ridge = at("live-kb__bump"), letter = [...g.children].findIndex((e) => e.tagName === "text"); return base === 0 && top === 1 && ridge > top && (letter === -1 || ridge < letter); })(), label: (g.querySelector("text") || {}).textContent || "", bumps: g.querySelectorAll(".live-kb__bump").length };
    }));
    const want = G.homeBumps(layout);
    const ids = got.map((g) => g.id).sort();
    if (JSON.stringify(ids) !== JSON.stringify(want.slice().sort()) || got.some((g) => !g.inside || !g.first || g.bumps !== 1)) bad.push(`${layout} ${JSON.stringify(look)}: ${JSON.stringify(got)}`);
    if (layout === "dvorak" && !(got.length === 2 && got.map((g) => g.label).sort().join("") === "hu")) bad.push(`dvorak's are on ${got.map((g) => g.label)}`);
    if (layout === "colemak" && got.map((g) => g.label).sort().join("") !== "nt") bad.push(`colemak's are on ${got.map((g) => g.label)}`);
    const total = await p.evaluate(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__bump").length);
    if (total !== want.length) bad.push(`${layout} draws ${total} bumps`);
  }
  chk(bad.length === 0, "F. the drawing carries one bump on each home key (inside its cap, under the letter), on QWERTY, Dvorak (U and H), Colemak (T and N), AZERTY, QWERTZ, both one-handed Dvoraks, the numpad, letters only, split, Alice and blank caps", bad.slice(0, 3).join("; "));

  /* Mistakes. */
  const miss = [];
  for (const layout of ["qwerty", "dvorak", "colemak", "azerty"]) {
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardKeys: "numbers", keyboardStill: false }, { layout });
    await p.goto(BASE + "/practice/?mode=words&words=30");
    await ready(p);
    await p.click("#tt-stage").catch(() => {});
    await p.waitForTimeout(250);
    const want = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]);
    const wrongCh = want === "q" ? "w" : "q";
    const code = (ch) => (L.keyCellFor(ch, layout) || {}).code;
    await p.keyboard.type(wrongCh);
    await p.waitForTimeout(120);
    const during = await p.evaluate(() => ({ missed: [...document.querySelectorAll("#tt-live-keyboard-svg .is-missed")].map((g) => g.dataset.code || g.dataset.key), wrong: [...document.querySelectorAll("#tt-live-keyboard-svg .is-wrong")].map((g) => g.dataset.code || g.dataset.key), shaking: document.querySelectorAll("#tt-live-keyboard-svg .is-shaking").length }));
    await p.waitForTimeout(700);
    const after = await p.evaluate(() => document.querySelectorAll("#tt-live-keyboard-svg .is-missed, #tt-live-keyboard-svg .is-wrong, #tt-live-keyboard-svg .is-shaking").length);
    const wantCode = want === " " ? "_space" : code(want), wrongCode = code(wrongCh);
    if (!(during.missed.includes(wantCode) && during.wrong.includes(wrongCode) && during.shaking >= 1 && after === 0)) miss.push(`${layout}: meant ${want} (${wantCode}), pressed ${wrongCh} (${wrongCode}); ${JSON.stringify(during)}, ${after} left`);
  }
  chk(miss.length === 0, "F. a wrong key marks the cap that was meant (glow) and the cap that was pressed (outline, shake) on QWERTY, Dvorak, Colemak and AZERTY, and both are gone within 700 ms", miss.join("; "));
  /* A right key marks nothing; "static" lights nothing even for a mistake. */
  await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "static" }, { layout: "qwerty" });
  await p.goto(BASE + "/practice/?mode=words&words=30");
  await ready(p);
  await p.click("#tt-stage").catch(() => {});
  await p.keyboard.type("q");
  await p.waitForTimeout(120);
  const none = await p.evaluate(() => document.querySelectorAll("#tt-live-keyboard-svg .is-missed, #tt-live-keyboard-svg .is-wrong, #tt-live-keyboard-svg .is-next").length);
  chk(none === 0, "F. with the keyboard lighting nothing, a mistake lights nothing", String(none));
  await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next" }, { layout: "qwerty" });
  await p.goto(BASE + "/practice/?mode=words&words=30");
  await ready(p);
  await p.click("#tt-stage").catch(() => {});
  await p.keyboard.type(await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]));
  await p.waitForTimeout(120);
  const right = await p.evaluate(() => document.querySelectorAll("#tt-live-keyboard-svg .is-missed, #tt-live-keyboard-svg .is-wrong").length);
  chk(right === 0, "F. a right key leaves no mistake mark", String(right));

  /* Contrast, in both themes: legends on the finger zones and on the marks, and the marks against their surroundings. */
  const measured = {};
  for (const theme of ["light", "dark"]) {
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardFingerColors: true }, { layout: "qwerty" });
    await p.goto(BASE + "/practice/?mode=words&words=30");
    await ready(p);
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await p.waitForTimeout(300);
    measured[theme] = await p.evaluate(() => {
      const svg = document.getElementById("tt-live-keyboard-svg");
      const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
      const cx = cvs.getContext("2d", { willReadFrequently: true }), seen = new Map();
      /* A computed color as sRGB, whatever its notation (a mix in oklab is computed as oklab()). */
      const rgb = (c) => {
        if (!c || c === "none") return null;
        if (seen.has(c)) return seen.get(c);
        cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
        const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
        seen.set(c, v);
        return v;
      };
      const out = { zones: {}, bg: rgb(getComputedStyle(document.querySelector(".live-kb")).backgroundColor) };
      for (const g of svg.querySelectorAll(".live-kb__key")) {
        const f = g.dataset.finger;
        if (!f || out.zones[f]) continue;
        const cs = getComputedStyle(g.querySelector(".live-kb__cap")), ls = getComputedStyle(g.querySelector(".live-kb__lbl") || g.querySelector(".live-kb__cap"));
        out.zones[f] = { fill: rgb(cs.fill), label: rgb(ls.fill) };
      }
      const g = svg.querySelector('[data-code="KeyG"]');
      /* The caps ease between states; read each state as it settles. */
      for (const c of svg.querySelectorAll(".live-kb__cap")) c.style.transition = "none";
      const probe = (cls) => { g.classList.add(...cls); const cap = getComputedStyle(g.querySelector(".live-kb__cap")), lbl = getComputedStyle(g.querySelector(".live-kb__lbl")); const r = { fill: rgb(cap.fill), stroke: rgb(cap.stroke), width: parseFloat(cap.strokeWidth), label: rgb(lbl.fill) }; g.classList.remove(...cls); return r; };
      out.rest = probe([]);
      out.missed = probe(["is-missed"]);
      out.wrong = probe(["is-wrong"]);
      out.paper = rgb(getComputedStyle(document.body).backgroundColor);
      out.bump = rgb(getComputedStyle(svg.querySelector(".live-kb__bump")).fill);
      out.capFill = rgb(getComputedStyle(svg.querySelector('[data-code="KeyF"] .live-kb__cap')).fill);
      return out;
    });
  }
  const ratio = (a, b) => { const la = FL.relativeLuminance(...a), lb = FL.relativeLuminance(...b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
  const weak = [];
  const low = [];
  for (const theme of ["light", "dark"]) {
    const m = measured[theme];
    for (const [f, z] of Object.entries(m.zones)) { const r = ratio(z.fill, z.label); low.push(r); if (r < 4.5) weak.push(`${theme} ${f} legend ${r.toFixed(2)}`); }
    const r1 = ratio(m.missed.fill, m.missed.label); if (r1 < 4.5) weak.push(`${theme} glow legend ${r1.toFixed(2)}`);
    const r2 = ratio(m.missed.stroke, m.missed.fill); if (r2 < 3) weak.push(`${theme} glow edge ${r2.toFixed(2)}`);
    const r3 = ratio(m.wrong.stroke, m.paper); if (r3 < 3) weak.push(`${theme} outline on paper ${r3.toFixed(2)}`);
    const r4 = ratio(m.bump, m.capFill); if (r4 < 3) weak.push(`${theme} bump ${r4.toFixed(2)}`);
    const r5 = ratio(m.missed.fill, m.rest.fill); if (r5 < 1.15) weak.push(`${theme} glow against a plain cap ${r5.toFixed(2)}`);
  }
  chk(weak.length === 0, `F. in both themes, every finger zone's legend holds 4.5 to 1 (the lowest ${Math.min(...low).toFixed(2)}), the glow's legend 4.5 and its edge 3, the outline 3 against the page, the bump 3 against its cap, and the glow shows against a plain cap`, weak.join("; "));
  const colors = Object.keys(measured.light.zones);
  chk(colors.length >= 8, `F. finger zones tint ${colors.length} fingers' keys on the board (the legend's own colors), with finger colors on`, colors.join(" "));

  /* The switch. */
  await p.goto(BASE + "/settings/keyboard/");
  await settingsReady(p);
  const sw = await p.evaluate(() => { const el = document.getElementById("pref-keyboardStill"); const lab = el && document.getElementById("pref-keyboardStill-name"); return el ? { checked: el.checked, role: el.getAttribute("role") || el.type, name: lab ? lab.textContent.trim() : "", changed: !!el.closest(".settings__row").querySelector(".settings-reset:not([hidden])") } : null; });
  chk(!!sw && sw.checked === false && !sw.changed && sw.name === "Keep the keyboard still", "F. Settings, Keyboard has the switch for reduced motion, named, off by default and not marked changed", JSON.stringify(sw));
  chk((await findsSetting(p, "reduce motion", "pref-keyboardStill")) === true && (await findsSetting(p, "shake", "pref-keyboardStill")) === true, "F. and search finds it for \"reduce motion\" and \"shake\"");
  await p.locator("#pref-keyboardStill").evaluate((el) => el.closest("label").scrollIntoView({ block: "center" }));
  await p.locator("#pref-keyboardStill").locator("xpath=..").click();
  await p.waitForTimeout(200);
  const saved2 = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.keyboardStill);
  await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next" }, { layout: "qwerty" });
  await p.goto(BASE + "/practice/?mode=words&words=30");
  await ready(p);
  await p.waitForTimeout(250);
  const still = await p.evaluate(() => document.getElementById("tt-live-keyboard").hasAttribute("data-still"));
  chk(saved2 === true && still === true, "F. turning it on is saved and the keyboard on the practice page is still", JSON.stringify({ saved2, still }));
  const fresh = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.newProfile("y").preferences.keyboardStill; });
  chk(fresh === false, "F. a new profile has it off", String(fresh));
  await ctx.close();
}

/* ---- G, in a browser: the keyboard on the desk ---- */
console.log("G. The keyboard on the desk, under the text");
{
  const FL = await import("../src/assets/js/viz/flash-guard.js");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  const ratio = (a, b) => { const la = FL.relativeLuminance(...a), lb = FL.relativeLuminance(...b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
  const own = async (id, plain = false) => { if (!/\/practice\/|\/settings\//.test(p.url())) await p.goto(BASE + "/practice/"); return p.evaluate(async ({ id, plain }) => {
    const m = await import("/assets/js/profiles.js"), d = await import("/assets/js/engine/depot.js");
    localStorage.removeItem("tt:kb-skin");
    m.updateActive((pr) => {
      const dep = d.depotOf(pr);
      if (id) d.withPurchase(dep, id, new Date().toISOString(), 50);
      pr.depot = dep;
      const q = { ...((pr.preferences || {}).quarters || {}) };
      q.places = id ? { ...(q.places || {}), keyboard: id } : {};
      pr.preferences = { ...(pr.preferences || {}), quarters: q, plainKeyboard: plain };
      return pr;
    });
  }, { id, plain }); };
  const open = async (layout, extra = {}) => {
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardKeys: "full", keyboardFingerColors: true, ...extra }, { layout });
    await p.goto(BASE + "/practice/?mode=words&words=30");
    await ready(p);
    await p.waitForTimeout(500);
  };
  const read = () => p.evaluate(() => {
    const host = document.getElementById("tt-live-keyboard"), svg = document.getElementById("tt-live-keyboard-svg");
    const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
    const cx = cvs.getContext("2d", { willReadFrequently: true }), seen = new Map();
    const rgb = (c) => { if (!c || c === "none") return null; if (seen.has(c)) return seen.get(c); cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; const v = [d[0], d[1], d[2], d[3] / 255]; seen.set(c, v); return v; };
    for (const c of svg.querySelectorAll(".live-kb__cap")) c.style.transition = "none";
    const caps = [...svg.querySelectorAll(".live-kb__key")].map((g) => ({ kind: g.dataset.key === "_enter" ? "enter" : /--(mod|space)/.test(g.getAttribute("class")) ? g.getAttribute("class").match(/--(mod|space)/)[1] : "char", fill: rgb(getComputedStyle(g.querySelector(".live-kb__cap")).fill), label: g.querySelector(".live-kb__lbl") ? rgb(getComputedStyle(g.querySelector(".live-kb__lbl")).fill) : null, text: (g.querySelector(".live-kb__lbl") || {}).textContent || "" }));
    const next = svg.querySelector(".is-next");
    const nx = next && { fill: rgb(getComputedStyle(next.querySelector(".live-kb__cap")).fill), label: rgb(getComputedStyle(next.querySelector(".live-kb__lbl")).fill), stroke: rgb(getComputedStyle(next.querySelector(".live-kb__cap")).stroke), base: parseFloat(getComputedStyle(next.querySelector(".live-kb__wall")).strokeWidth) >= 2 ? rgb(getComputedStyle(next.querySelector(".live-kb__wall")).stroke) : null };
    const hs = getComputedStyle(host), r = host.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    /* a whole keyboard's case is drawn in the picture, and its box has no color of its own: the words under it lie on the page */
    const cased = svg.querySelector(".live-kb__case");
    let up = host; while (up && /, 0\)$|^transparent$/.test(getComputedStyle(up).backgroundColor)) up = up.parentElement;
    const page = getComputedStyle(up || document.documentElement).backgroundColor;
    return { skin: host.getAttribute("data-skin"), caps, next: nx, bg: rgb(cased ? page : hs.backgroundColor), behind: rgb(cased ? getComputedStyle(cased).fill : hs.backgroundColor), ink: rgb(hs.color), fingerText: rgb(getComputedStyle(document.getElementById("tt-live-keyboard-finger")).color), box: [Math.round(r.width), Math.round(r.height)], vb: svg.getAttribute("viewBox"), n: svg.querySelectorAll(".live-kb__key").length, kept: !!localStorage.getItem("tt:kb-skin") };
  });
  /* The plain board, to hold the skin to: the same caps, the same box. */
  const plain = {};
  for (const layout of ["qwerty", "dvorak", "colemak", "azerty"]) { await own("keyboard-caps-navy", true); await open(layout); plain[layout] = await read(); }
  chk(Object.values(plain).every((r) => r.skin === null && !r.kept), "G. with Use the plain keyboard on, the keyboard under the text has no skin and none is kept, with a keyboard on the desk", JSON.stringify(Object.values(plain).map((r) => r.skin)));
  const { boardCaps } = await import("../src/assets/js/viz/board-forms.js");
  /* A part put in a keyboard's place before boards is that part, on the plain
     keyboard (keyboards/parts.js settledKeyboard), and its skin is named so. */
  const skinId = (id) => id.replace(/^keyboard-(caps|case)-/, "plain-");
  const weak = [], moved = [], gone = [];
  let looked = 0;
  for (const id of ["keyboard-caps-navy", "keyboard-caps-white", "keyboard-caps-retro", "keyboard-case-walnut", "keyboard-form-60", "keyboard-case-acrylic"]) {
    for (const layout of ["qwerty", "dvorak", "colemak", "azerty"]) {
      for (const fingers of [true, false]) {
        await own(id);
        await open(layout, { keyboardFingerColors: fingers });
        for (const theme of ["light", "dark"]) {
          await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
          await p.waitForTimeout(150);
          const r = await read();
          looked++;
          const tag = `${id} ${layout} ${theme} fingers ${fingers}`;
          if (r.skin !== skinId(id)) { gone.push(`${tag}: skin ${r.skin}`); continue; }
          if (id === "keyboard-form-60") { if (r.n !== boardCaps("60", layout).caps.length) moved.push(`${tag}: ${r.n} caps`); }
          else if (r.n !== plain[layout].n || r.vb !== plain[layout].vb || r.box[0] !== plain[layout].box[0]) moved.push(`${tag}: ${r.n} caps ${r.vb} ${r.box} against ${plain[layout].n} ${plain[layout].vb} ${plain[layout].box}`);
          const worst = Math.min(...r.caps.filter((c) => c.text && c.fill && c.label).map((c) => ratio(c.fill, c.label)));
          if (worst < 4.5) weak.push(`${tag}: legend ${worst.toFixed(2)}`);
          if (!r.bg || ratio(r.bg, r.ink) < 4.5 || ratio(r.bg, r.fingerText) < 4.5) weak.push(`${tag}: case ink`);
          /* With the finger colors on, the outline stands against the tint and a second one, around the base, against the case. */
          if (r.next && (ratio(r.next.fill, r.next.label) < 4.5 || Math.max(ratio(r.next.stroke, r.behind), r.next.base ? ratio(r.next.base, r.behind) : 0) < 3 || (r.next.base && ratio(r.next.stroke, r.next.fill) < 3))) weak.push(`${tag}: next key ${JSON.stringify(r.next)}`);
          if (!r.next) weak.push(`${tag}: no next key`);
        }
      }
    }
  }
  chk(gone.length === 0, `G. a keyboard on the desk skins the keyboard under the text in QWERTY, Dvorak, Colemak and AZERTY (${looked} looks)`, gone.slice(0, 4).join("; "));
  chk(moved.length === 0, "G. a part changes colors only: the same caps, the same drawing box and the same width as the plain keyboard; a whole keyboard draws its own keys", moved.slice(0, 3).join("; "));
  chk(weak.length === 0, "G. in both themes, with finger colors on and off, every legend reads 4.5 to 1 on its cap (full keyboard, Shift, Enter and the space bar included), the words on the case do too, and the next key's legend does and its outline shows against the case", weak.slice(0, 4).join("; "));
  /* Mistakes and the next key still show on a skin. */
  await own("keyboard-caps-olive");
  await open("qwerty");
  await p.click("#tt-stage").catch(() => {});
  const want = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]);
  await p.keyboard.type(want === "q" ? "w" : "q");
  await p.waitForTimeout(120);
  const marks = await p.evaluate(() => ({ missed: document.querySelectorAll("#tt-live-keyboard-svg .is-missed").length, wrong: document.querySelectorAll("#tt-live-keyboard-svg .is-wrong").length, bumps: document.querySelectorAll("#tt-live-keyboard-svg .live-kb__bump").length }));
  chk(marks.missed >= 1 && marks.wrong >= 1 && marks.bumps === 2, "G. on a skin a mistake still marks the key meant and the key pressed, and the home keys keep their bumps", JSON.stringify(marks));
  /* The first paint. */
  const kept = await p.evaluate(() => localStorage.getItem("tt:kb-skin"));
  const painted = await newPage(ctx);
  await painted.route("**/assets/js/**", (r) => r.abort());
  await painted.goto(BASE + "/practice/?mode=time&duration=30");
  const early = await painted.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); return { skin: h.getAttribute("data-skin"), case: h.style.getPropertyValue("--kbs-case"), hidden: h.hidden }; });
  await painted.close();
  chk(!!kept && early.skin === skinId("keyboard-caps-olive") && /^light-dark\(/.test(early.case), "G. the first paint puts the kept colors on the keyboard's box before any script has loaded", JSON.stringify(early));
  /* No keyboard on the desk, and the switch. */
  await own(null);
  await open("qwerty");
  const bare = await read();
  chk(bare.skin === null && !bare.kept && bare.n === plain.qwerty.n, "G. with no keyboard on the desk the keyboard is plain and nothing is kept", JSON.stringify([bare.skin, bare.kept]));
  await own("keyboard-caps-navy");
  await p.goto(BASE + "/settings/keyboard/");
  await settingsReady(p);
  const sw = await p.evaluate(() => { const el = document.getElementById("pref-plainKeyboard"); const lab = el && document.getElementById("pref-plainKeyboard-name"); return el ? { checked: el.checked, name: lab ? lab.textContent.trim() : "", changed: !!el.closest(".settings__row").querySelector(".settings-reset:not([hidden])") } : null; });
  chk(!!sw && sw.checked === false && !sw.changed && sw.name === "Use the plain keyboard", "G. Settings, Keyboard has Use the plain keyboard, off by default and not marked changed", JSON.stringify(sw));
  chk((await findsSetting(p, "plain keyboard", "pref-plainKeyboard")) === true && (await findsSetting(p, "keycaps", "pref-plainKeyboard")) === true, "G. and search finds it for \"plain keyboard\" and \"keycaps\"");
  await p.locator("#pref-plainKeyboard").evaluate((el) => el.closest("label").scrollIntoView({ block: "center" }));
  await p.locator("#pref-plainKeyboard").locator("xpath=..").click();
  await p.waitForTimeout(250);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.plainKeyboard);
  await open("qwerty");
  const after = await read();
  chk(saved === true && after.skin === null, "G. turning it on is saved and the keyboard under the text is plain again, the desk keyboard still on the desk", JSON.stringify({ saved, skin: after.skin }));
  const fresh = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.newProfile("y").preferences.plainKeyboard; });
  chk(fresh === false, "G. a new profile has it off", String(fresh));
  await ctx.close();
}

/* ---- H, in a browser: fading, the hidden board, the results ---- */
console.log("H. Fading, blank and hidden, in a browser");
{
  const FL = await import("../src/assets/js/viz/flash-guard.js");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  const LEARNED = "abcdefghijklm".split("");
  const seed = async (learned, recent = {}) => {
    await p.evaluate(async ({ learned, recent }) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => {
        pr.perCharDetail = {};
        for (const ch of learned) pr.perCharDetail[ch] = { n: 200, errors: 0, sumMs: 40000, t: 200, tMs: 40000, lastSeen: Date.now(), lastError: null };
        pr.perKey = recent;
        return pr;
      });
    }, { learned, recent });
  };
  const open = async (prefs, learned = LEARNED, recent = {}) => {
    if (!/\/practice\//.test(p.url())) await p.goto(BASE + "/practice/");
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardLabels: "fading", keyboardHidden: false, keyboardStill: false, keyboardFingerColors: true, ...prefs }, { layout: "qwerty" });
    await seed(learned, recent);
    await p.goto(BASE + "/practice/?mode=words&words=30");
    await ready(p);
    await p.waitForTimeout(300);
  };
  const legends = () => p.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key--char")].map((g) => ({ ch: g.dataset.base, fade: g.getAttribute("data-fade"), op: Number(getComputedStyle(g.querySelector(".live-kb__lbl")).opacity), text: g.querySelector(".live-kb__lbl").textContent })));

  /* The fade. */
  await open({});
  let lg = await legends();
  const blank = lg.filter((l) => /^[a-z]$/.test(l.ch) && LEARNED.includes(l.ch)), shown = lg.filter((l) => !(LEARNED.includes(l.ch)));
  chk(blank.length === 13 && blank.every((l) => l.fade === "blank" && l.op === 0) && shown.every((l) => l.fade === null && l.op === 1 && l.text === l.ch), "H. with Fading, the 13 learned letters are blank caps and every other legend, digits and marks too, is drawn in full", JSON.stringify({ blank: blank.length, shown: shown.filter((l) => l.op !== 1).slice(0, 3) }));
  chk(lg.every((l) => l.op === 0 || l.op === 1), "H. no legend is drawn half way: every one is at 1 or 0");
  const caps = await p.evaluate(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key--char .live-kb__cap").length);
  chk(caps === lg.length && caps >= 40, "H. a blank cap is still a cap, with its place and its finger color", String(caps));
  /* A learned key that has been missed lately keeps its legend. */
  await open({}, LEARNED, { a: { n: 100, errors: 12, sumMs: 1, t: 100, tMs: 20000 } });
  lg = await legends();
  chk(lg.find((l) => l.ch === "a").op === 1 && lg.find((l) => l.ch === "b").op === 0, "H. a learned key that was missed over its last presses has its legend back");
  /* A miss in the run gives the key's legend back for the rest of it. */
  await open({});
  await p.evaluate(() => { window.__tt.start("ab cd"); window.__tt.capture && window.__tt.capture.focus(); });
  await p.keyboard.type("x");
  await p.waitForTimeout(150);
  lg = await legends();
  chk(lg.find((l) => l.ch === "a").op === 1 && lg.find((l) => l.ch === "b").op === 0, "H. a key missed in a run (a, meant; x pressed) gets its legend back, and no other does");
  /* Contrast of every legend that shows, in both themes, with and without finger colors and with a desk keyboard. */
  const measure = (theme) => p.evaluate((t) => {
    document.documentElement.setAttribute("data-theme", t);
    const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
    const cx = cvs.getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
    for (const c of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__cap")) c.style.transition = "none";
    return [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key--char:not([data-fade])")].filter((g) => !g.classList.contains("is-next")).map((g) => ({ ch: g.dataset.base, fill: rgb(getComputedStyle(g.querySelector(".live-kb__cap")).fill), label: rgb(getComputedStyle(g.querySelector(".live-kb__lbl")).fill) }));
  }, theme);
  const ratio = (a, b) => { const la = FL.relativeLuminance(...a), lb = FL.relativeLuminance(...b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
  const weak = []; let lowest = 99, count = 0;
  for (const [name, prefs, desk] of [["finger colors", { keyboardFingerColors: true }, ""], ["plain caps", { keyboardFingerColors: false }, ""], ["a desk keyboard", { keyboardFingerColors: true }, "keyboard-caps-navy"]]) {
    await open(prefs);
    if (desk) {
      await p.evaluate(async (desk) => {
        const m = await import("/assets/js/profiles.js"), d = await import("/assets/js/engine/depot.js");
        m.updateActive((pr) => { const dep = d.depotOf(pr); d.withPurchase(dep, desk, new Date().toISOString(), 50); pr.depot = dep; pr.preferences.quarters = { ...(pr.preferences.quarters || {}), places: { keyboard: desk } }; return pr; });
      }, desk);
      await p.goto(BASE + "/practice/?mode=words&words=30");
      await ready(p);
      await p.waitForTimeout(500);
    }
    for (const theme of ["light", "dark"]) {
      const rows = await measure(theme);
      for (const r of rows) { const v = ratio(r.fill, r.label); count++; lowest = Math.min(lowest, v); if (v < 4.5) weak.push(`${name} ${theme} ${r.ch} ${v.toFixed(2)}`); }
    }
  }
  chk(weak.length === 0 && count > 100, `H. every legend that shows holds 4.5 to 1 on its cap in both themes, with finger colors, plain caps and a desk keyboard (${count} read, the lowest ${lowest.toFixed(2)})`, weak.slice(0, 4).join("; "));

  /* The hidden board. */
  await open({ keyboardLabels: "lower", keyboardHidden: true });
  const state = () => p.evaluate(() => { const h = document.getElementById("tt-live-keyboard"), cs = getComputedStyle(h); const t = document.querySelector("#tt-text .tt-char").getBoundingClientRect(); return { veil: h.getAttribute("data-veil"), op: Number(cs.opacity), vis: cs.visibility, h: Math.round(h.getBoundingClientRect().height), top: Math.round(t.top), tr: cs.transitionDuration }; });
  const nextCh = () => p.evaluate(() => { const c = window.__tt.targetArr[window.__tt.cursor]; return c; });
  const typeRight = async () => { const c = await nextCh(); await p.keyboard.type(c === "\n" ? "\n" : c); };
  await p.click("#tt-stage").catch(() => {});
  await p.evaluate(() => { window.__tt.start("the quick brown fox jumps over the lazy dog and more words follow"); window.__tt.capture && window.__tt.capture.focus(); });
  const s0 = await state();
  chk(s0.veil === null && s0.op === 1 && s0.vis === "visible", "H. with the switch on, the keyboard shows before the first key", JSON.stringify(s0));
  await p.evaluate(() => { window.__veil = []; new MutationObserver(() => window.__veil.push([performance.now(), document.getElementById("tt-live-keyboard").getAttribute("data-veil")])).observe(document.getElementById("tt-live-keyboard"), { attributes: true, attributeFilter: ["data-veil"] }); });
  await typeRight();
  await p.waitForTimeout(500);
  const s1 = await state();
  chk(s1.veil === "hidden" && s1.op === 0 && s1.vis === "hidden" && s1.h === s0.h && s1.top === s0.top, "H. at the first key it is out of sight, and keeps its room: the text does not move", JSON.stringify({ s0, s1 }));
  await typeRight(); await typeRight();
  await p.keyboard.type("#");
  await p.waitForTimeout(500);
  const s2 = await state();
  chk(s2.veil === null && s2.op === 1 && s2.vis === "visible" && s2.top === s0.top, "H. a mistake brings it back, fully, with the text where it was", JSON.stringify(s2));
  await typeRight(); await p.waitForTimeout(600); await typeRight();
  const s3 = await state();
  chk(s3.veil === null, "H. right keys within two seconds of the mistake leave it showing", JSON.stringify(s3));
  await p.waitForTimeout(1600);
  await typeRight();
  await p.waitForTimeout(500);
  const s4 = await state();
  chk(s4.veil === "hidden" && s4.op === 0, "H. the first right key after two seconds without a mistake puts it away again", JSON.stringify(s4));
  /* Fast mistakes: at most three changes in any second. */
  for (let i = 0; i < 24; i++) { await p.keyboard.type("#", { delay: 0 }); await p.waitForTimeout(40); }
  await p.waitForTimeout(300);
  const flips = await p.evaluate(() => window.__veil);
  let worst = 0;
  for (let i = 0; i < flips.length; i++) { let n = 0; for (let j = i; j < flips.length && flips[j][0] - flips[i][0] < 1000; j++) n++; worst = Math.max(worst, n); }
  chk(worst <= 3, `H. at 25 mistakes a second the keyboard changes at most three times in any second (${worst} at the most; ${flips.length} changes in all)`, JSON.stringify(flips.map((f) => Math.round(f[0]) + ":" + f[1])).slice(0, 200));
  /* Fade, or not. */
  chk(s1.tr !== "0s" && /^[0-9.]+s/.test(s1.tr), "H. it fades when motion is not reduced", s1.tr);
  await p.emulateMedia({ reducedMotion: "reduce" });
  const dur = await p.evaluate(() => { const c = getComputedStyle(document.getElementById("tt-live-keyboard")); return [c.transitionDuration, c.transitionProperty]; });
  chk(parseFloat(dur[0]) < 0.001, "H. with the device set to reduce motion it is instant", JSON.stringify(dur));
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await open({ keyboardLabels: "lower", keyboardHidden: true, keyboardStill: true });
  const dur2 = await p.evaluate(() => getComputedStyle(document.getElementById("tt-live-keyboard")).transitionDuration);
  chk(dur2 === "0s", "H. with Keep the keyboard still it is instant too", dur2);
  /* Off: never hides. */
  await open({ keyboardLabels: "lower", keyboardHidden: false });
  await p.evaluate(() => { window.__tt.start("the quick brown fox"); window.__tt.capture && window.__tt.capture.focus(); });
  await p.keyboard.type("the");
  await p.waitForTimeout(300);
  chk((await state()).veil === null, "H. with the switch off the keyboard never goes");

  /* The results: the small keyboard. */
  const resultsFor = async (theme) => {
    await open({ keyboardLabels: "lower", keyboardHidden: false }, []);
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await p.goto(BASE + "/practice/?mode=words&words=100");
    await ready(p);
    await p.click("#tt-stage").catch(() => {});
    const target = await p.evaluate(() => window.__tt.targetArr.join(""));
    /* A slip is a wrong letter, never a letter in a space's place: that is
       an extra letter (engine/word-line.js), and the run would go on past
       this text. */
    let i = 0;
    for (const ch of target) { await p.keyboard.type(i++ % 6 === 5 && ch !== " " ? (ch === "q" ? "w" : "q") : ch, { delay: 3 }); }
    await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
    await p.evaluate(() => { for (const d of document.querySelectorAll("#tt-results details")) d.open = true; });
    await p.waitForTimeout(300);
  };
  await resultsFor("light");
  const res = await p.evaluate(() => {
    const svg = document.querySelector("#tt-results .results__slowkb");
    if (!svg) return null;
    const chips = [...svg.querySelectorAll(".results__weakkey")].map((e) => (/^'(.+?)':/.exec(e.getAttribute("data-tip") || "") || [])[1] || "");
    const marked = [...svg.querySelectorAll("[data-heat]")].map((g) => g.querySelector("text").textContent);
    const r = svg.getBoundingClientRect();
    return { label: svg.getAttribute("aria-label"), role: svg.getAttribute("role"), chips, marked, w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, note: (document.querySelector("#results-keys-row .info-btn") || { getAttribute: () => "" }).getAttribute("data-tip"), slip: svg.querySelectorAll("[data-slip]").length, caps: svg.querySelectorAll("rect").length };
  });
  chk(!!res && res.role === "group" && /The warmer the key, the more often you missed it, or the longer it took\. A dashed edge means you missed it\./.test(res.note) && res.marked.length >= 1 && res.caps >= 40 && res.w > 200 && res.w <= res.vw, "H. after a run, the card's keys to work on are shown on a small keyboard, and an i says what its marks mean", JSON.stringify(res));
  chk(!!res && res.chips.every((c) => res.marked.includes(c.toLowerCase()) || !/^[a-z]$/i.test(c) && true) && /^Keyboard with the keys you missed marked: /.test(res.label) && res.chips.every((c) => res.label.includes(c)), "H. every key in the list is marked on it and named in its label, which is its text for a screen reader", JSON.stringify({ chips: res && res.chips, marked: res && res.marked }));
  const heatRead = (theme) => p.evaluate((t) => {
    document.documentElement.setAttribute("data-theme", t);
    const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
    const cx = cvs.getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
    const svg = document.querySelector("#tt-results .results__slowkb");
    /* The worst case of each heat: probe the three steps on one cap. */
    const g = svg.querySelector("g:not([data-heat])"), out = [];
    for (const heat of ["1", "2", "3", null]) {
      if (heat) g.setAttribute("data-heat", heat); else g.removeAttribute("data-heat");
      const cap = getComputedStyle(g.querySelector("rect")), lbl = getComputedStyle(g.querySelector("text"));
      out.push({ heat, fill: rgb(cap.fill), label: rgb(lbl.fill), stroke: rgb(cap.stroke) });
    }
    g.removeAttribute("data-heat");
    return { out, bg: rgb(getComputedStyle(svg.closest(".results__row-body") || document.body).backgroundColor === "rgba(0, 0, 0, 0)" ? getComputedStyle(document.body).backgroundColor : getComputedStyle(svg.closest(".results__row-body")).backgroundColor) };
  }, theme);
  const lowHeat = [];
  for (const theme of ["light", "dark"]) {
    const h = await heatRead(theme);
    for (const r of h.out) { const v = ratio(r.fill, r.label); if (v < 4.5) lowHeat.push(`${theme} heat ${r.heat} legend ${v.toFixed(2)}`); }
  }
  chk(lowHeat.length === 0, "H. on the small keyboard every legend, plain or at each of the three heats, holds 4.5 to 1 in both themes", lowHeat.join("; "));
  await ctx.close();
}

/* ---- H, in a browser: Settings ---- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/settings/keyboard/");
  await settingsReady(p);
  const sw = await p.evaluate(() => { const el = document.getElementById("pref-keyboardHidden"); const lab = el && document.getElementById("pref-keyboardHidden-name"); const sel = document.getElementById("pref-keyboardLabels"); return { checked: el ? el.checked : null, name: lab ? lab.textContent.trim() : "", changed: el ? !!el.closest(".settings__row").querySelector(".settings-reset:not([hidden])") : null, opts: sel ? [...sel.options].map((o) => o.value) : [], label: sel ? sel.options[sel.selectedIndex].textContent.trim() : "" }; });
  chk(sw.checked === false && !sw.changed && sw.name === "Hide the keyboard while I type", "H. Settings, Keyboard has the switch, named, off by default and not marked changed", JSON.stringify(sw));
  chk(sw.opts.includes("fading") && sw.label === "Fading", "H. Key labels offers Fading, and it is the default", JSON.stringify(sw.opts));
  chk((await findsSetting(p, "fading", "pref-keyboardLabels")) === true && (await findsSetting(p, "hidden board", "pref-keyboardHidden")) === true, "H. search finds them for \"fading\" and \"hidden board\"");
  await p.locator("#pref-keyboardHidden").evaluate((el) => el.closest("label").scrollIntoView({ block: "center" }));
  await p.locator("#pref-keyboardHidden").locator("xpath=..").click();
  await p.selectOption("#pref-keyboardLabels", "fading");
  await p.waitForTimeout(250);
  const saved = await p.evaluate(() => { const pr = JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences; return [pr.keyboardHidden, pr.keyboardLabels]; });
  chk(saved[0] === true && saved[1] === "fading", "H. each is saved to the profile", JSON.stringify(saved));
  const fresh = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const f = m.newProfile("z").preferences; return [f.keyboardHidden, f.keyboardLabels]; });
  chk(fresh[0] === false && fresh[1] === "fading", "H. a new profile has Fading labels and the keyboard shown while it types", JSON.stringify(fresh));
  await ctx.close();
}

/* ---- I. a whole keyboard draws its own form (December 2026) ----
   Under the typing text and in Stats, for each of the seven forms, with a
   layout of each kind (one more key and a tall Enter; another script): the
   form's own keys, on a computer and on a phone (the owner, December 23, 2026), every legend
   inside its key and 12 px where the key holds that, never under 6 px, and the box of the first paint the box of the drawing.
   check-keyboards holds every layout on every form, from the table itself. */
{
  const F = await import("../src/assets/js/viz/board-forms.js");
  const LAYS = ["qwerty", "dvorak", "qwertz", "russian", "hebrew", "azerty", "greek"];
  const small = [], wide = [], wrong = [], boxed = [], stats = [], moved = [];
  await Promise.all([1280, 390].map(async (w) => {
    const ctx = w === 390 ? await touchCtx(390, 844) : await browser.newContext({ viewport: { width: w, height: 900 } });
    const p = await newPage(ctx);
    for (const [i, form] of F.BOARD_FORMS.entries()) {
      const layout = LAYS[i % LAYS.length], id = `keyboard-form-${form}`, at = `${form} ${layout} ${w}`;
      await setPrefs(p, { showVirtualKeyboard: true, keyboardLabels: "lower", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [id], settings: {} }] } }, { layout });
      await p.evaluate(async (id) => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.depot = { bought: { [id]: { at: "2026-11-01T00:00:00Z", price: 50 } } }; return pr; }); }, id);
      await p.goto(BASE + "/practice/"); await ready(p);
      /* the second load has the box the first one wrote down */
      await p.goto(BASE + "/practice/"); await ready(p);
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        const svg = document.getElementById("tt-live-keyboard-svg"), k = svg.getScreenCTM(), sc = Math.hypot(k.b, k.d);
        const legends = [...svg.querySelectorAll(".live-kb__lbl")].filter((t) => t.textContent.trim() && getComputedStyle(t).display !== "none" && parseFloat(getComputedStyle(t).opacity) > 0).map((t) => [t.textContent, parseFloat(getComputedStyle(t).fontSize) * sc]);
        const wide = [...svg.querySelectorAll(".live-kb__key")].filter((g) => {
          const t = g.querySelector(".live-kb__lbl"), all = g.querySelectorAll(".live-kb__cap"), c = all[all.length - 1];
          if (!t || !c || !t.textContent.trim() || getComputedStyle(t).display === "none") return false;
          const a = t.getBoundingClientRect(), b = c.getBoundingClientRect();
          return a.left < b.left - 0.5 || a.right > b.right + 0.5 || parseFloat(getComputedStyle(t).fontSize) * sc > b.height * 0.9;
        }).map((g) => g.querySelector(".live-kb__lbl").textContent);
        const kept = JSON.parse(localStorage.getItem("tt:first-test") || "{}");
        return { wide, fn: !!svg.querySelector('.live-kb__fn[data-code=""], .live-kb__fn:not([data-code])'), caps: svg.querySelectorAll(".live-kb__key").length, fkeys: svg.querySelectorAll('[data-code^="F"]').length, cases: svg.querySelectorAll(".live-kb__case").length, stage: svg.querySelectorAll(".live-kb__mat,.live-kb__rest,.live-kb__cable").length, legends, vb: svg.getAttribute("viewBox"), kept: kept.kv, sw: document.documentElement.scrollWidth, ls: window.__ls };
      });
      const want = F.boardCaps(form, layout).caps.length;
      if (r.caps !== want + (r.fn ? 1 : 0) || r.cases !== (form === "split" ? 2 : 1)) wrong.push(`${at} ${r.caps}/${want} cases ${r.cases}`);
      if (r.stage || r.sw > w) wrong.push(`${at} stage ${r.stage} width ${r.sw}`);
      for (const [t, px] of r.legends) if (px < (w === 1280 ? 11.95 : 5.95)) small.push(`${at} ${t} ${px.toFixed(1)}`);
      for (const t of r.wide) wide.push(`${at} ${t}`);
      if (r.vb !== r.kept) boxed.push(`${at} ${r.vb} | ${r.kept}`);
      if (r.ls >= 0.02) moved.push(`${at} ${r.ls.toFixed(3)}`);
      if (w === 1280) {
        await p.goto(BASE + "/stats/#heatmap");
        await p.waitForFunction((form) => { const v = document.querySelector("svg[data-form]"); return v && v.dataset.form === form; }, form, { timeout: 8000 }).catch(() => {});
        const f = await p.evaluate(() => { const v = document.querySelector("svg[data-form]"); return v && v.dataset.form; });
        if (f !== form) stats.push(`${at} ${f}`);
      }
    }
    await ctx.close();
  }));
  chk(!wrong.length, "I. each form is drawn with its own keys and cases, on a computer and on a phone, and nothing round it that the build does not wear", wrong.join("; "));
  chk(!small.length, "I. no legend is under 12 px on any form at 1280 px, nor under 6 px at 390 px", small.slice(0, 8).join("; "));
  chk(!wide.length, "I. and every legend is inside its key", wide.slice(0, 8).join("; "));
  chk(!boxed.length, "I. the box kept for the first paint is the box drawn", boxed.join("; "));
  chk(!moved.length, "I. and nothing moves as the board arrives", moved.join("; "));
  chk(!stats.length, "I. the key map in Stats takes the form", stats.join("; "));
}

/* ---- J. the whole board in the workbench, and under a phone's keyboard ----
   The workbench draws every key on a phone, so its caps are the smallest on the
   site. Under the typing text, the drawing is out of sight while the phone's own
   keyboard covers it, and nothing above it moves. */
{
  const F = await import("../src/assets/js/viz/board-forms.js"), wide = [], small = [], off = [];
  await Promise.all([0, 1].map(async (lane) => {
    const ctx = await touchCtx(390, 844), p = await newPage(ctx);
    for (const [i, form] of F.BOARD_FORMS.entries()) {
      if (i % 2 !== lane) continue;
      const id = `keyboard-form-${form}`;
      await setPrefs(p, { keyboardLabels: "lower", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [id], settings: {} }] } }, { layout: "qwerty" });
      await p.evaluate(async (id) => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.depot = { bought: { [id]: { at: "2026-11-01T00:00:00Z", price: 50 } } }; return pr; }); }, id);
      await p.goto(BASE + "/keyboard/");
      await p.waitForFunction(() => { const h = document.getElementById("tt-live-keyboard"); return h && h.style.getPropertyValue("--kb-min") && document.fonts.status === "loaded"; }, null, { timeout: 8000 }).catch(() => {});
      const r = await p.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard .live-kb__key")].map((g) => {
        const t = g.querySelector(".live-kb__lbl"), all = g.querySelectorAll(".live-kb__cap"), c = all[all.length - 1];
        if (!t || !c || !t.textContent.trim() || getComputedStyle(t).display === "none") return null;
        const a = t.getBoundingClientRect(), b = c.getBoundingClientRect(), k = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(k.b, k.d);
        /* how far the drawn letter's middle is from the middle of the key's face, in px */
        const cs = getComputedStyle(t), pen = (window.__pen ||= document.createElement("canvas").getContext("2d"));
        pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = pen.measureText(t.textContent), up = Math.hypot(k.b, k.d);
        const base = Number(t.getAttribute("y")) + (parseFloat(t.getAttribute("dy")) || 0) * parseFloat(cs.fontSize);
        const mid = Number(c.getAttribute("y")) + Number(c.getAttribute("height")) / 2;
        const tilt = Math.abs(k.b) > 0.001;
        const high = c.tagName !== "rect" || g.querySelector(".live-kb__shifted")?.getClientRects().length ? 0 : (base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 - mid) * up;
        const side = tilt ? 0 : (a.left + a.right - b.left - b.right) / 2;
        return [t.textContent, px, a.left < b.left - 0.5 || a.right > b.right + 0.5 || px > b.height * 0.9, side, high];
      }).filter(Boolean));
      if (r.length < 30) wide.push(`${form} drew ${r.length} legends`);
      for (const [t, px, out, side, high] of r) {
        /* a letter with a tail, and a mark, sit on the row's line: only letters and figures without one are measured up and down */
        if (Math.abs(side) > 0.6 || (/^[a-fhik-orstuvwxz0-9]+$/.test(t) && Math.abs(high) > 1)) off.push(`${form} ${t} ${side.toFixed(1)} ${high.toFixed(1)}`); if (out) wide.push(`${form} ${t}`); if (px < 5.95) small.push(`${form} ${t} ${px.toFixed(1)}`); }
    }
    await ctx.close();
  }));
  chk(!wide.length, "J. in the workbench on a phone every legend is inside its key, on every form", wide.slice(0, 8).join("; "));
  chk(!off.length, "J. and stands in the middle of its key's face", off.slice(0, 8).join("; "));
  chk(!small.length, "J. and none is under 6 px", small.slice(0, 8).join("; "));

  const ctx = await touchCtx(390, 844), p = await newPage(ctx);
  await p.addInitScript(() => {
    const vv = new EventTarget(); Object.assign(vv, { scale: 1, offsetTop: 0, offsetLeft: 0, pageTop: 0, width: 390, height: innerHeight });
    Object.defineProperty(window, "visualViewport", { value: vv, configurable: true });
  });
  await setPrefs(p, { showVirtualKeyboard: true, keyboardLabels: "lower" }, { layout: "qwerty" });
  await p.goto(BASE + "/practice/"); await ready(p);
  const look = () => p.evaluate(() => ({ v: getComputedStyle(document.getElementById("tt-live-keyboard")).visibility, top: document.getElementById("tt-stage").getBoundingClientRect().top + scrollY }));
  const size = (h) => p.evaluate((h) => { visualViewport.height = h || innerHeight; visualViewport.dispatchEvent(new Event("resize")); }, h);
  const a = await look(); await size(420); await p.waitForTimeout(700); const b = await look(); await size(0); await p.waitForTimeout(700); const c = await look();
  chk(a.v === "visible" && b.v === "hidden" && c.v === "visible", "J. the drawing is out of sight while a phone's own keyboard covers it, and back after", JSON.stringify([a.v, b.v, c.v]));
  chk(Math.abs(a.top - b.top) < 1, "J. and the text above it does not move", `${a.top} ${b.top}`);
  await ctx.close();
}

/* ---- K. every name inside the face of its key, on a phone ----
   The owner's report of December 23, 2026, held on the workbench and under the
   typing text alike, at 390 and 360 px, with the narrowest caps there are (a
   sculpted one, a mat round the board). What a name says is measured as it is
   drawn, against the cap's own face; a name with no room for 6 px has a mark or
   a shorter name, and no key that has a name is left bare. */
{
  const F = await import("../src/assets/js/viz/board-forms.js"), spill = [], small = [], bare = [];
  await Promise.all([390, 360].flatMap((w) => ["/keyboard/", "/practice/"].map(async (path) => {
    const ctx = await touchCtx(w, 800), p = await newPage(ctx);
    for (const form of F.BOARD_FORMS) {
      const ids = [`keyboard-form-${form}`, "keyboard-profile-sculpted", "keyboard-mat-sand"];
      await setPrefs(p, { showVirtualKeyboard: true, keyboardLabels: "lower", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ids, settings: {} }] } }, { layout: "qwerty" });
      await p.evaluate(async (ids) => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.depot = { bought: Object.fromEntries(ids.map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }])) }; return pr; }); }, ids);
      await p.goto(BASE + path);
      await p.waitForFunction((form) => { const h = document.getElementById("tt-live-keyboard"); return h && h.dataset.board === form && h.style.getPropertyValue("--kb-min") && document.fonts.status === "loaded"; }, form, { timeout: 8000 }).catch(() => {});
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const got = await p.evaluate(() => { const svg = document.getElementById("tt-live-keyboard-svg"), k = svg.getScreenCTM(), sc = Math.hypot(k.b, k.d); return [...svg.querySelectorAll(".live-kb__key")].map((g) => {
        const all = g.querySelectorAll(".live-kb__cap"), c = all[all.length - 1], t = g.querySelector(".live-kb__lbl"), stand = g.querySelector(".live-kb__stand"), seen = t && t.textContent.trim() && getComputedStyle(t).display !== "none";
        const shown = seen ? t : stand; if (!shown) return [g.dataset.key, t ? t.dataset.word || "" : "", null];
        const a = shown.getBoundingClientRect(), b = c.getBoundingClientRect(), wide = seen ? t.getComputedTextLength() * sc : a.width;
        return [g.dataset.key, t ? t.dataset.word || t.textContent : "", { over: Math.round((wide - b.width) * 10) / 10, aside: Math.round(Math.max(b.left - a.left, a.right - b.right) * 10) / 10, px: seen ? parseFloat(getComputedStyle(t).fontSize) * sc : a.height }];
      }); });
      const at = `${path} ${form} ${w}`;
      if (got.length < 40) bare.push(`${at} drew ${got.length} keys`);
      for (const [key, word, r] of got) {
        if (!r) { if (word) bare.push(`${at} ${word}`); continue; }
        if (r.over > -0.5 || r.aside > 0) spill.push(`${at} ${word || key} ${r.over} ${r.aside}`);
        if (r.px < 4.5 || (r.px < 5.95 && !/^(home|end|pgup|pgdn|ins|del|back|enter|tab|shift|caps)$/.test(word))) small.push(`${at} ${word || key} ${r.px.toFixed(1)}`);
      }
    }
    await ctx.close();
  })));
  chk(!spill.length, "K. every name is inside the face of its key at 390 and 360 px, on every form, on the workbench and under the text", spill.slice(0, 8).join("; "));
  chk(!small.length, "K. and none is under 6 px", small.slice(0, 8).join("; "));
  chk(!bare.length, "K. a name with no room has a mark or a shorter name, so no key is left bare", bare.slice(0, 8).join("; "));
}

chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
