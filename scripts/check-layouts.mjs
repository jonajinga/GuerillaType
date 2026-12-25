#!/usr/bin/env node
/* The layout registry is complete, and layout emulation types what the
   selected layout says -- and nothing else changes.

   Written with M7b, which turned five drawings into a registry of
   thirty-odd layouts keyed by physical key and added emulation (type
   Dvorak on a QWERTY machine). Two kinds of thing can go wrong and
   neither shows up by looking at a page:

   DATA. A layout row one character short shifts every key after it by
   one cap, silently. A character twice in a layer means some other
   character is missing. A layout id missing from lib/og/labels.js makes
   every share link from that layout lose its layout chip.

   BEHAVIOUR. Emulation sits in the keydown path of the typing surface,
   in front of everything else that path does. So the browser half
   drives real key presses and checks both directions: with emulation on
   the physical key decides, with it off the OS-reported character
   decides, and a Ctrl chord is never swallowed. It also completes a
   Spanish run that contains an accented word, checks that a word
   list's source credit is on its own page and never on the typing
   surface or the results card, and draws the stats heatmap for an ISO layout and a
   Cyrillic one.

   Playwright presses keys as a US keyboard would report them
   (keyboard.press("KeyS") sends key "s", code "KeyS"), which is exactly
   the "QWERTY machine" the feature is for.

   Usage:
     OG_SKIP=1 npm run build
     BASE_URL=http://localhost:8080 node scripts/check-layouts.mjs
     (serve _site at BASE_URL first; SKIP_BROWSER=1 runs the data half) */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const BASE = (process.env.BASE_URL || "http://localhost:8080").replace(/\/$/, "");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};

const { REGISTRY } = await import("../src/assets/js/engine/layout-registry.js");
const L = await import("../src/assets/js/engine/layouts.js");
const { createEmulator, createMismatchDetector } = await import("../src/assets/js/engine/layout-emulation.js");
const { sameIgnoringCase, localeForList } = await import("../src/assets/js/engine/case-fold.js");
const { validate } = await import("../lib/og/validate.js");
const { keyFor } = await import("../src/assets/js/engine/plain-keys.js");
const { readFileSync } = await import("node:fs");
// Resolves its word files off the working directory: run from the repo root.
/* The picker carries every list but the themed ones, which Find a list
   finds (release 614; src/_data/wordlistsPlain.js). */
const PLAIN_COUNT = (await import("../src/_data/wordlistsPlain.js")).default.length;
const PLAIN_GROUPS = (await import("../src/_data/wordlistPlainGroups.js")).default;
const WORDLIST_COUNT = (await import("../src/_data/wordlists.js")).default.length;

const EXPECTED = ["qwerty", "qwerty-uk", "azerty", "qwertz", "spanish", "italian", "abnt2", "nordic", "danish", "norwegian", "polish", "czech", "hungarian", "turkish-q", "russian", "ukrainian", "dvorak", "dvorak-l", "dvorak-r", "dvorak-prog", "colemak", "colemak-dh", "workman", "norman", "halmak", "engram", "graphite", "canary", "gallium", "sturdy", "semimak", "numpad",
  // 2026-11-09: read from xkeyboard-config 2.41 (layout-registry.js says how).
  "us-intl", "canadian-fr", "canadian-multi", "azerty-be", "azerty-afnor", "qwertz-ch", "qwertz-ch-fr", "portuguese", "spanish-latam",
  "icelandic", "estonian", "lithuanian", "slovak", "croatian", "romanian", "turkish-f", "albanian", "esperanto",
  "belarusian", "bulgarian", "bulgarian-phonetic", "serbian", "macedonian", "greek", "arabic", "persian", "urdu", "hebrew",
  "dvorak-uk", "dvorak-es", "svorak", "dvorak-no", "colemak-dh-iso", "bepo", "neo", "bone", "qgmlwy", "qgmlwb"];
/* A layout held back for a later release (HELD_LAYOUTS in
   layout-registry.js; empty since release 29) is not expected. */
{
  const { HELD_LAYOUTS } = await import(new URL("../src/assets/js/engine/layout-registry.js", import.meta.url).href);
  if (HELD_LAYOUTS) for (const id of HELD_LAYOUTS) { const k = EXPECTED.indexOf(id); if (k >= 0) EXPECTED.splice(k, 1); }
}
const WIDTHS = [13, 13, 11, 10];

console.log("## A. The registry");
const ids = L.LAYOUT_LIST.map((l) => l.id);
const absent = EXPECTED.filter((id) => !ids.includes(id));
chk(absent.length === 0 && new Set(ids).size === ids.length, `all ${EXPECTED.length} layouts are registered, none twice`, absent.join(", "));
const families = L.LAYOUT_LIST.filter((l) => !L.LAYOUT_FAMILIES.includes(l.family)).map((l) => l.id);
chk(families.length === 0, "every layout belongs to a family the Settings picker groups by", families.join(", "));
for (const e of REGISTRY) {
  const problems = [];
  for (const layer of ["base", "shift"]) {
    const seen = new Set();
    e[layer].forEach((row, ri) => {
      const chars = Array.from(row);
      if (chars.length !== WIDTHS[ri]) problems.push(`${layer} row ${ri} has ${chars.length} keys, not ${WIDTHS[ri]}`);
      /* A blank key ("", a Neo modifier) is not a character; a twin is a
         character the layout puts on two keys on purpose. */
      for (const c of chars) { if (c && seen.has(c) && !(e.twins || "").includes(c)) problems.push(`${layer} repeats ${JSON.stringify(c)}`); seen.add(c); }
    });
    if (e.intl) { const c = e.intl[layer === "base" ? 0 : 1]; if (!c || seen.has(c)) problems.push(`${layer} IntlBackslash repeats or is empty`); }
  }
  const built = L.getLayout(e.id);
  const codes = L.ROW_CODES.flat().concat(e.intl ? ["IntlBackslash"] : []);
  const unfingered = codes.filter((c) => !(built.codes[c] && built.codes[c].finger >= 1 && built.codes[c].finger <= 8));
  if (unfingered.length) problems.push(`no finger for ${unfingered.join(" ")}`);
  const untranslated = codes.filter((c) => !(e.blank || []).includes(c) && (!L.translateCode(e.id, c, false) || !L.translateCode(e.id, c, true)));
  const wrongBlank = (e.blank || []).filter((c) => L.translateCode(e.id, c, false) !== null);
  if (wrongBlank.length) problems.push(`blank keys type something: ${wrongBlank.join(" ")}`);
  if (untranslated.length) problems.push(`no character for ${untranslated.join(" ")}`);
  const drawn = L.layoutRows(e.id).flat().length;
  if (drawn !== codes.length) problems.push(`draws ${drawn} caps for ${codes.length} keys`);
  chk(problems.length === 0, `${e.id}: ${codes.length} keys, two layers, a finger each (${built.form})`, problems.join("; "));
}
const rejected = ids.filter((id) => {
  const v = validate(new URLSearchParams({ v: "1", mode: "time", lang: "en-1k", lay: id, wpm: "60", acc: "97" }));
  return !v || v.lay !== id || !v.layLabel;
});
chk(rejected.length === 0, "share links accept every layout id", rejected.join(", "));
const bogus = validate(new URLSearchParams({ v: "1", mode: "time", lay: "qwertx", wpm: "60", acc: "97" }));
chk(!bogus || !bogus.lay, "and drop an id that is not a layout (the check can fail)");

/* A right-to-left language's own layout types every letter of its list,
   and the marks and digits a test with Punctuation and Numbers adds in
   that language (wordpicker.js, LANG_MARKS). */
{
  const { readFileSync } = await import("node:fs");
  const { LANG_MARKS } = await import("../src/assets/js/engine/wordpicker.js");
  const latin = { comma: ",", question: "?", stop: ".", open: "\"", close: "\"" };
  for (const [lang, lay] of [["ar", "arabic"], ["he", "hebrew"], ["fa", "persian"], ["ur", "urdu"]]) {
    const raw = JSON.parse(readFileSync(new URL(`../src/data/words/${lang}-1k.json`, import.meta.url), "utf8"));
    const words = Array.isArray(raw) ? raw : raw.words;
    const m = LANG_MARKS[lang] || latin;
    const want = new Set([...words.join(""), m.comma, m.question, m.stop, m.open, m.close, "!", ...(m.digits || "0123456789")]);
    const miss = [...want].filter((c) => !L.keyCellFor(c, lay));
    chk(miss.length === 0, `the ${lay} layout types every letter of ${lang}-1k and its test's marks and digits`, miss.join(" "));
  }
}

console.log("\n## B. Fingers, emulation and case rules, as pure functions");
chk(L.fingerForKey("o", "dvorak") === "L_ring" && L.fingerForKey("o", "qwerty") === "R_ring",
  "a finger belongs to the key: Dvorak o is the left ring finger, QWERTY o the right");
chk(L.fingerForKey("é", "qwerty") === "L_middle" && L.fingerForKey("ж", "qwerty") === null && L.fingerForKey("ж", "russian") === "R_pinky",
  "an accented letter borrows its base key; a letter from another script has no finger, and no error");
chk(L.fingerForKey("5", "numpad") === "R_middle" && L.fingerForKey("a", "numpad") === "L_pinky", "the numpad map is unchanged");
const key = (code, o = {}) => ({ code, key: o.key || "x", shiftKey: !!o.shift, ctrlKey: !!o.ctrl, altKey: false, metaKey: false, isComposing: !!o.composing, keyCode: o.keyCode || 65, getModifierState: (m) => !!(o.mods || {})[m] });
const emu = (id) => createEmulator({ getLayoutId: () => id, isEnabled: () => true });
const dv = emu("dvorak");
chk(dv.translate(key("KeyS")) === "o" && dv.translate(key("KeyS", { shift: true })) === "O" && dv.translate(key("KeyS", { mods: { CapsLock: true } })) === "O",
  "Dvorak: physical KeyS is o, with Shift or Caps Lock O");
chk(dv.translate(key("KeyS", { ctrl: true })) === null && dv.translate(key("KeyS", { composing: true })) === null
  && dv.translate(key("", { key: "Unidentified", keyCode: 229 })) === null && dv.translate(key("Space", { key: " " })) === null
  && dv.translate(key("KeyQ", { mods: { AltGraph: true } })) === null && dv.translate(key("Numpad5", { key: "5" })) === null,
  "it stands aside for Ctrl chords, IME composition, a soft keyboard with no code, Space, AltGr and the numpad");
chk(emu("numpad").translate(key("KeyS")) === null && createEmulator({ getLayoutId: () => "dvorak", isEnabled: () => false }).translate(key("KeyS")) === null,
  "and for a partial layout, and when the preference is off");
const es = emu("spanish");
chk(es.translate(key("Quote")) === "" && es.translate(key("KeyA")) === "á" && es.translate(key("Semicolon")) === "ñ",
  "Spanish: the dead acute waits, then lands on the next vowel; ñ is its own key");
chk(es.translate(key("Quote")) === "" && es.translate(key("KeyT")) === "´t" && es.translate(key("Quote")) === "" && es.translate(key("Space", { key: " " })) === "´",
  "a dead key followed by a consonant types both, followed by Space types the accent");
chk(L.translateCode("turkish-q", "KeyI", false) === "ı" && L.translateCode("turkish-q", "KeyI", true) === "I" && L.translateCode("turkish-q", "Quote", true) === "İ",
  "Turkish Q keeps its two i's apart in both layers");

/* Keys corrected by the 2026-10-06 verification against xkeyboard-config
   2.45, Microsoft's KBDxx tables and the layout authors' pages. Each
   line pins one correction so it cannot drift back. */
const T = (id, code, shift) => L.translateCode(id, code, shift);
chk(T("gallium", "KeyU", false) === "f" && T("gallium", "KeyH", false) === "y" && T("gallium", "KeyM", false) === "p"
  && T("gallium", "KeyY", false) === "j" && T("gallium", "KeyU", true) === "F" && T("gallium", "KeyN", false) === "k",
  "Gallium is the row-stagger arrangement: KeyU f, KeyH y, KeyM p (author diagram)");
chk(T("azerty", "Backquote", false) === "²" && T("azerty", "Backquote", true) === "~",
  "AZERTY Shift+² is ~ as in xkb fr(basic), not ³ (Windows has nothing there)");
const cz = emu("czech");
chk(cz.translate(key("Backquote", { shift: true })) === "" && cz.translate(key("KeyU")) === "ů" && T("czech", "Backquote", true) === "°",
  "Czech: the ring on Shift+; is a dead key, ° then u types ů");
const tr = emu("turkish-q");
chk(tr.translate(key("Digit3", { shift: true })) === "" && tr.translate(key("KeyA")) === "â"
  && tr.translate(key("Digit3", { shift: true })) === "" && tr.translate(key("Space", { key: " " })) === "^",
  "Turkish Q: Shift+3 is a dead circumflex (Windows), ^ then a is â, ^ then Space is ^");
chk(T("russian", "IntlBackslash", false) === "\\" && T("russian", "IntlBackslash", true) === "/" && L.getLayout("russian").form === "ansi",
  "Russian honours the 102-key board's extra key (\\ and /, Windows KBDRU) without turning the drawing ISO");
chk(T("ukrainian", "IntlBackslash", false) === "ґ" && T("ukrainian", "Backslash", false) === "ґ" && T("ukrainian", "Backquote", true) === "₴",
  "Ukrainian: ґ on the Backslash key (xkb) and on the 102-key extra key (Windows Enhanced), ₴ on Shift+'");
chk(L.LAYOUT_LIST.find((l) => l.id === "colemak-dh").name === "Colemak-DH (ANSI)" && T("colemak-dh", "KeyB", false) === "z" && T("colemak-dh", "KeyZ", false) === "x",
  "Colemak-DH is labelled as the ANSI variant it is (z on the B key)");
const esDead = emu("spanish");
chk(esDead.translate(key("Quote")) === "" && esDead.translate(key("Backspace", { key: "Backspace" })) === "" && esDead.translate(key("KeyA")) === "a"
  && esDead.translate(key("Quote")) === "" && esDead.translate(key("Escape", { key: "Escape" })) === null && esDead.translate(key("KeyA")) === "a"
  && esDead.translate(key("Backspace", { key: "Backspace" })) === null,
  "Backspace or Escape after a dead key cancels the accent; Backspace with nothing pending is not the emulator's");
/* Review findings, 2026-10-08. A word rewind (Ctrl, Alt or Cmd with
   Backspace) used to leave the accent pending because the modifier
   check returned first, and a Backspace that lives on another key
   (Caps Lock under Colemak or caps:backspace: key "Backspace", code
   "CapsLock") was missed because the cancel tested the code. The
   rewind must still happen (null), the remapped Backspace must cancel
   only (""), and in every case the next KeyQ types a plain q. */
const kmod = (code, o = {}) => ({ ...key(code, o), altKey: !!o.alt, metaKey: !!o.meta });
for (const [label, mod] of [["Ctrl", { ctrl: true }], ["Alt", { alt: true }], ["Cmd", { meta: true }]]) {
  const e1 = emu("spanish");
  const a = e1.translate(key("Quote"));
  const b = e1.translate(kmod("Backspace", { key: "Backspace", ...mod }));
  const c = e1.translate(key("KeyQ"));
  chk(a === "" && b === null && c === "q", `${label}+Backspace after a dead key drops the accent and still rewinds the word`, JSON.stringify([a, b, c]));
}
{
  const e2 = emu("spanish");
  const a = e2.translate(key("Quote"));
  const b = e2.translate(key("CapsLock", { key: "Backspace" }));
  const c = e2.translate(key("KeyA"));
  chk(a === "" && b === "" && c === "a", "a Backspace on the Caps Lock key cancels a pending accent like the real one", JSON.stringify([a, b, c]));
}
chk(localeForList("tr-1k") === "tr" && localeForList("en-1k") === undefined && localeForList("code-js") === undefined,
  "only a Turkish list asks for Turkish case rules");
chk(sameIgnoringCase("I", "ı", "tr") && sameIgnoringCase("İ", "i", "tr") && !sameIgnoringCase("I", "i", "tr") && sameIgnoringCase("I", "i") && !sameIgnoringCase("a", "b"),
  "ignore-capitalisation folds I with dotless ı and İ with i in Turkish, and I with i everywhere else");
let fired = 0;
const watch = createMismatchDetector({ getLayoutId: () => "dvorak", onMismatch: () => fired++ });
for (const c of "sdfghjklsdfg") watch(key("Key" + c.toUpperCase(), { key: c }));
let quiet = 0;
const calm = createMismatchDetector({ getLayoutId: () => "qwerty", onMismatch: () => quiet++ });
for (const c of "sdfghjklsdfg") calm(key("Key" + c.toUpperCase(), { key: c }));
chk(fired === 1 && quiet === 0, "the mismatch hint fires once for QWERTY keys under a Dvorak setting, never when they agree");

if (process.env.SKIP_BROWSER) {
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

console.log("\n## C. In a browser");
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e.message || e)));

/* Preferences are written through the site's own profiles module: the
   storage key is that module's business, not this gate's. */
const configure = async (settings, preferences) => {
  /* From a quiet page: the practice page reacts to a profile change
     under its feet, and a navigation mid-evaluate loses the write. */
  await page.goto(`${BASE}/settings/`, { waitUntil: "networkidle" });
  await page.evaluate(async ([s, p]) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((prof) => {
    Object.assign(prof.settings, s);
    prof.preferences = Object.assign(prof.preferences || {}, { physicalKeyboard: true }, p);
    return prof;
  });
  }, [settings, preferences]);
};
const surfaceText = () => page.$$eval(".tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
const openRun = async (query) => {
  await page.goto(`${BASE}/practice/?${query}`);
  /* The words show before the engine has come, and a key typed then is not
     marked until it has (check-early-paint.mjs holds those keys). */
  await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelectorAll(".tt-char").length > 10, null, { timeout: 15000 });
  await page.click("#tt-stage");
  return surfaceText();
};
const done = () => page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "done", null, { timeout: 15000 }).then(() => true, () => false);
/* Text on the practice page, outside the results card, that would be a
   source credit: the old line's element, or any visible words naming a
   list's source or its licence. innerText skips what is hidden. */
const surfaceCredit = () => page.evaluate(() => {
  const root = document.querySelector(".practice-page") || document.body;
  const res = document.getElementById("tt-results");
  const shown = res && !res.hidden;
  if (res) res.hidden = true;
  const text = root.innerText;
  if (res) res.hidden = !shown;
  const hit = (text.match(/[^\n]*(Tatoeba|wordfreq|FrequencyWords|CC BY|licensed)[^\n]*/) || [""])[0];
  return { quiet: !document.getElementById("tt-list-credit") && !hit, hit };
});
/* The source, in Run log on the results card, once the card is armed. */
const cardCredit = async () => {
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
  return page.evaluate(() => {
    const row = document.getElementById("results-source-row");
    if (!row) return null;
    const more = row.querySelector("a[data-credit-more]");
    return { text: row.textContent.replace(/\s+/g, " ").trim(), more: more ? more.getAttribute("href") : "",
      inDetails: !!row.closest("#tt-results details.results__details"),
      deed: !!row.querySelector('a[href="https://creativecommons.org/licenses/by/2.0/fr/"]:not([rel~="license"])'),
      sa: !!row.querySelector('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]:not([rel~="license"])') };
  });
};
/* Types the text as a US QWERTY keyboard would; a character it has no
   key for arrives as composed text, after input-capture.js's 50 ms
   double-fire guard. */
const typeAll = async (text) => {
  for (const ch of text) {
    let stroke = null;
    try { stroke = /[\x00-\x7F]/.test(ch) ? strokeFor(ch, "qwerty") : null; } catch {}
    if (stroke) { await page.keyboard.press(stroke); continue; }
    await page.waitForTimeout(70);
    await page.keyboard.insertText(ch);
  }
};
/* The physical key (and Shift) that produces `ch` on a layout. */
const strokeFor = (ch, layout) => {
  if (ch === " ") return "Space";
  const cell = L.keyCellFor(ch, layout);
  const shifted = L.translateCode(layout, cell.code, false) !== ch;
  return (shifted ? "Shift+" : "") + cell.code;
};

try {
  // C1. Emulation on, Dvorak selected: the physical key decides.
  await configure({ layout: "dvorak" }, { layoutEmulate: true });
  let text = await openRun("mode=words&words=10");
  for (const ch of text) await page.keyboard.press(strokeFor(ch, "dvorak"));
  chk(await done(), "emulation on + Dvorak: a ten-word run completes by pressing the Dvorak positions on a QWERTY keyboard", text.slice(0, 30));

  text = await openRun("mode=words&words=10");
  await page.keyboard.press(strokeFor(text[0], "qwerty"));
  const firstWrong = await page.$eval(".tt-char", (e) => e.className);
  const coincide = strokeFor(text[0], "qwerty") === strokeFor(text[0], "dvorak");
  chk(coincide || /incorrect|wrong|error|bad/.test(firstWrong), "and the QWERTY position of the same letter is now a mistake", `"${text[0]}" -> ${firstWrong}`);

  // C2. A probe on the real capture module: KeyS types exactly "o".
  const probe = async (emulate) => {
    await page.evaluate(async (on) => {
      const cap = await import("/assets/js/engine/input-capture.js");
      const emuMod = await import("/assets/js/engine/layout-emulation.js");
      document.getElementById("m7b-probe")?.remove();
      const host = document.createElement("div");
      const input = document.createElement("input");
      host.id = "m7b-probe"; host.appendChild(input); document.body.appendChild(host);
      window.__typed = [];
      cap.attachInput(input, host, {
        onChar: (c) => window.__typed.push(c),
        emulateKey: on ? emuMod.createEmulator({ getLayoutId: () => "dvorak", isEnabled: () => true }).translate : null,
      });
      input.focus();
    }, emulate);
    await page.keyboard.press("KeyS");
    await page.keyboard.press("Shift+KeyS");
    return page.evaluate(() => window.__typed.join(""));
  };
  await page.goto(`${BASE}/practice/?mode=words&words=10`);
  await page.waitForFunction(() => document.querySelectorAll(".tt-char").length > 10);
  const on = await probe(true);
  chk(on === "oO", "emulation on: physical KeyS types o, Shift+KeyS types O", JSON.stringify(on));
  const off = await probe(false);
  chk(off === "sS", "emulation off: the same key types what the OS reports", JSON.stringify(off));

  /* C2b. The dead-key cancel through input-capture.js itself, which is
     where a word rewind is decided, and detach(): a capture that has
     been detached hears nothing. The second is what stops a replaced
     typing engine from typing alongside its successor (see
     scripts/check-engine-restart.mjs for the page-level version). */
  const rewind = await page.evaluate(async () => {
    const cap = await import("/assets/js/engine/input-capture.js");
    const emuMod = await import("/assets/js/engine/layout-emulation.js");
    document.getElementById("m7b-probe")?.remove();
    const host = document.createElement("div");
    const input = document.createElement("input");
    host.id = "m7b-probe"; host.appendChild(input); document.body.appendChild(host);
    window.__typed = [];
    window.__cap = cap.attachInput(input, host, {
      onChar: (c) => window.__typed.push(c),
      onBackspace: (word) => window.__typed.push(word ? "<WORD-BS>" : "<BS>"),
      emulateKey: emuMod.createEmulator({ getLayoutId: () => "spanish", isEnabled: () => true }).translate,
    });
    input.focus();
    return typeof window.__cap.detach;
  });
  await page.keyboard.press("Quote");
  await page.keyboard.press("Control+Backspace");
  await page.keyboard.press("KeyQ");
  const rewound = await page.evaluate(() => window.__typed.slice());
  chk(JSON.stringify(rewound) === JSON.stringify(["<WORD-BS>", "q"]), "through input-capture: dead key, Ctrl+Backspace, q rewinds the word and types a plain q", JSON.stringify(rewound));
  await page.evaluate(() => { window.__typed = []; window.__cap.detach(); document.querySelector("#m7b-probe input").focus(); });
  await page.keyboard.press("KeyQ");
  await page.keyboard.press("Backspace");
  const afterDetach = await page.evaluate(() => window.__typed.length);
  chk(rewind === "function" && afterDetach === 0, "a detached capture hears no key at all", `detach ${rewind}, ${afterDetach} events after detach`);
  await page.evaluate(() => document.getElementById("m7b-probe")?.remove());

  // C3. Ctrl+K still opens search while emulating, and types nothing.
  text = await openRun("mode=words&words=10");
  await page.evaluate(() => { window.__opened = 0; const o = window.openSearch; window.openSearch = () => { window.__opened++; return o && o(); }; });
  await page.keyboard.press("Control+KeyK");
  const opened = await page.evaluate(() => window.__opened);
  chk(opened === 1, "Ctrl+K still opens search with emulation on", `openSearch called ${opened}x`);

  // C4. Emulation off: OS characters, and a Spanish run with an accent.
  await configure({ layout: "qwerty" }, { layoutEmulate: false });
  text = await openRun("mode=words&words=10");
  for (const ch of text) await page.keyboard.press(strokeFor(ch, "qwerty"));
  chk(await done(), "emulation off: a ten-word run completes with the keys the OS reports");

  let accented = "";
  for (let i = 0; i < 6 && !accented; i++) {
    text = await openRun("mode=words&words=50&lang=es-1k");
    accented = (text.split(" ").find((w) => /[^\x00-\x7F]/.test(w))) || "";
  }
  chk(!!accented, "a Spanish (es-1k) run puts an accented word on the surface", accented);
  const esSurface = await surfaceCredit();
  /* ASCII goes in as key presses. An accented letter cannot: this
     browser's keyboard is a US one and has no such key. It arrives the
     way a composing keyboard delivers it, as inserted text, after the
     pause input-capture.js needs to tell that apart from the echo of a
     key press (its 50 ms double-fire guard). */
  for (const ch of text) {
    if (/[\x00-\x7F]/.test(ch)) { await page.keyboard.press(strokeFor(ch, "qwerty")); continue; }
    await page.waitForTimeout(70);
    await page.keyboard.insertText(ch);
  }
  chk(await done(), "and the run can be completed, accents included");
  /* The first option is Find a list (plans/word-lists.md, phase 2),
     which opens a search and is never a list. */
  const picker = await page.$eval("#tt-wordlist", (s) => ({ n: s.querySelectorAll("optgroup option").length, find: s.options[0] && s.options[0].hasAttribute("data-find") && s.options[0].value === "", groups: [...s.querySelectorAll("optgroup")].map((g) => g.label), value: s.value, hidden: s.closest("label").hidden }));
  chk(picker.n === PLAIN_COUNT && picker.n > 60 && picker.find && picker.groups.join("|") === PLAIN_GROUPS.join("|") && picker.value === "es-1k" && !picker.hidden,
    `the toolbar word-list picker opens with Find a list, lists all ${PLAIN_COUNT} lists that are not themed in their ${PLAIN_GROUPS.length} groups, in order, and shows the current one`, JSON.stringify(picker));
  /* A list's credit (the owner's request of 7 November 2026): nothing
     about the source shows on the page while its words are typed, and
     the results card's Details names it, with the licence deed, and
     links the list's own page (notes/credit-placement.md). A code list
     needs no credit and gets none. */
  const esCard = await cardCredit();
  const runFor = async (lang) => {
    const words = await openRun(`mode=words&words=10&lang=${lang}`);
    const surface = await surfaceCredit();
    await typeAll(words);
    const finished = await done();
    return { surface, finished, card: await cardCredit() };
  };
  const en = await runFor("en-1k");
  const en20 = await runFor("en-20k");
  const code = await runFor("code-js");
  const surfaces = { es: esSurface, en: en.surface, en20: en20.surface, code: code.surface };
  chk(Object.values(surfaces).every((v) => v && v.quiet),
    "no credit shows on the practice page while a list's words are typed (Spanish 1k, English 1k and 20k, a code list)", JSON.stringify(surfaces));
  chk(en.finished && en20.finished && code.finished, "the English 1k, English 20k and code runs complete");
  chk(esCard === null && en.card === null && en20.card === null && code.card === null,
    "the card carries no word-list credit (December 8, 2026: each list's page and /license/ credit it; check-word-lists pins those)",
    JSON.stringify({ es: esCard, en: en.card, en20: en20.card, code: code.card }).slice(0, 600));

  /* A parable's moral taken from another edition, or written for the
     site, says whose it is in the same place: on the card's Details,
     never on the typing screen (the owner's request of 7 November 2026:
     credits off the typing screen). The shortest of each kind is typed
     to its end with the plain keys (engine/plain-keys.js). */
  const fables = JSON.parse(readFileSync("src/data/parables.json", "utf8"));
  const shortest = (list) => list.sort((x, y) => (x.text + (x.moral || "")).length - (y.text + (y.moral || "")).length)[0];
  const moralRuns = {};
  for (const [kind, fable] of [["lent", shortest(fables.filter((f) => f.moralSource))], ["none", shortest(fables.filter((f) => !f.moral))]]) {
    await page.goto(`${BASE}/practice/?mode=parable&pid=${encodeURIComponent(fable.id)}`);
    await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelectorAll(".tt-char").length > 10, null, { timeout: 15000 });
    const surface = await page.evaluate(() => {
      const root = document.querySelector(".practice-page") || document.body;
      const res = document.getElementById("tt-results");
      const shown = res && !res.hidden;
      if (res) res.hidden = true;
      const text = root.innerText;
      if (res) res.hidden = !shown;
      return (text.match(/[^\n]*(Moral from|Moral written|written for this site)[^\n]*/) || [""])[0];
    });
    await page.click("#tt-stage");
    const target = await page.evaluate(() => window.__tt.target);
    for (const ch of target) {
      if (ch === "\n") { await page.keyboard.press("Enter"); continue; }
      await typeAll(keyFor(ch, true));
    }
    const finished = await done();
    moralRuns[kind] = { id: fable.id, source: fable.moralSource, surface, finished, card: await cardCredit() };
  }
  chk(!moralRuns.lent.surface && !moralRuns.none.surface && moralRuns.lent.finished && moralRuns.none.finished,
    "a parable's moral credit is not on the typing screen, and a fable with no moral types to its end", JSON.stringify(moralRuns).slice(0, 500));
  chk(!!moralRuns.lent.card && moralRuns.lent.card.inDetails && moralRuns.lent.card.text.includes(`Moral from ${moralRuns.lent.source}.`)
    && !(moralRuns.none.card && /Moral/.test(moralRuns.none.card.text || "")),
    "the card's Details names the edition a borrowed moral is from, and says nothing of a moral for a fable with none", JSON.stringify({ lent: moralRuns.lent.card, none: moralRuns.none.card }).slice(0, 500));

  // C5. The heatmap draws for an ISO layout and for Russian.
  for (const [id, caps, probeCh] of [["qwertz", 48, "ü"], ["russian", 47, "ж"]]) {
    await configure({ layout: id }, {});
    await page.goto(`${BASE}/stats/`);
    await page.waitForFunction(() => document.querySelectorAll("#kb-svg .kb__key").length > 40, null, { timeout: 15000 }).catch(() => {});
    const drawn = await page.$$eval("#kb-svg .kb__key[data-code]", (els) => els.map((e) => e.getAttribute("data-ch")));
    chk(drawn.length === caps && drawn.includes(probeCh), `the stats heatmap draws ${id}: ${caps} caps including ${probeCh}`, `${drawn.length} caps`);
  }
  const settingsOpts = await (async () => {
    await page.goto(`${BASE}/settings/`);
    // Settings wires its controls after load; the count is filled last.
    await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
    return page.$eval("#set-layout", (s) => ({ n: s.options.length, groups: s.querySelectorAll("optgroup").length, value: s.value, emu: !!document.getElementById("pref-layoutEmulate") }));
  })();
  chk(settingsOpts.n === EXPECTED.length && settingsOpts.groups === L.LAYOUT_FAMILIES.length && settingsOpts.value === "russian" && settingsOpts.emu,
    "Settings offers every layout in family groups, shows the saved one, and has the emulation switch", JSON.stringify(settingsOpts));
  /* C6. Discoverability: every layout and every word list is in the
     generated search index, the search page finds them, and the human
     sitemap lists the language lists and names every layout. */
  const index = (await page.evaluate(async (base) => (await fetch(base + "/data/search-pages.json")).json(), BASE)).pages;
  const urls = new Set(index.map((p) => p.url));
  /* Exact titles, not a substring of all titles joined: "Programmer
     Dvorak keyboard layout" contains "Dvorak keyboard layout", so a
     missing Dvorak entry used to pass (review, 2026-10-08). */
  const titles = new Set(index.map((p) => p.title));
  const listsMissing = (await import("../src/_data/wordlists.js")).default.filter((l) => !urls.has(l.permalink)).map((l) => l.id);
  const layoutsMissing = L.LAYOUT_LIST.filter((l) => !titles.has(l.name + " keyboard layout")).map((l) => l.id);
  chk(listsMissing.length === 0 && layoutsMissing.length === 0, `the search index carries all ${WORDLIST_COUNT} word lists and ${L.LAYOUT_LIST.length} layouts`, [...listsMissing, ...layoutsMissing].slice(0, 5).join(", "));
  /* The ranking rules from the same review. Word lists share the
     hand-written entries' section, so "code" still opens with the
     curated code lists and Code mode instead of only the twelve newer
     ones; layouts are "Keyboard layout", not "Settings", so a query for
     settings is not thirty-two rows that open one select; and every
     per-layout entry but one is an alias, so a search for a layout lists
     that destination once. */
  /* The navigation's own entries (nav: true, src/_data/navigation.js)
     carry their menu's section, Practice, Learn, Library, Play, You or
     More, in both builds since release 119, when Play took Compete's
     place in the bar; the rule here is about the generated lists and
     layouts. */
  /* A game the menu does not link (src/search-pages.njk) is under
     Play, where the menu has the games. */
  const gen = index.filter((p) => !p.nav && !p.game && p.url !== "/settings/#set-layout" && /^\/wordlists\/[^/]+\/$/.test(p.url) && / word list$/.test(p.title));
  const lay = index.filter((p) => p.url === "/settings/#set-layout");
  const navSections = new Set(index.filter((p) => p.nav).map((p) => p.section));
  /* The sections are the menus' own, for the build that is served
     (src/_data/navigation.js reads GT_ACCOUNTS when it loads): since
     release 407 the build with accounts has Compete and no Play, and
     the build without has Play and no Compete. A fixed list here failed
     with accounts from that release on. */
  const accounts = await (await fetch(BASE + "/")).text().then((h) => /name="?gt-api"?/.test(h));
  process.env.GT_ACCOUNTS = accounts ? "1" : "";
  const navData = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href + `?accounts=${accounts ? 1 : 0}`)).default;
  const SECTIONS = [...new Set(navData.searchIndex.map((n) => n.section))];
  chk([...navSections].every((x) => SECTIONS.includes(x)) && navSections.size === SECTIONS.length && navSections.has("Compete") === accounts,
    "the navigation's entries carry the menus' sections", [...navSections].join(", "));
  chk(gen.every((p) => p.section === "Library") && lay.every((p) => p.section === "Keyboard layout")
    && lay.filter((p) => !p.alias).length === 1,
    "generated word lists rank with the hand-written ones (Library); layouts are one page plus aliases, not Settings",
    JSON.stringify({ sections: [...new Set(index.map((p) => p.section))], nonAlias: lay.filter((p) => !p.alias).map((p) => p.title) }));
  /* Read as the results' text, not as what is drawn: a group is drawn
     only when it is near the screen (content-visibility), so for one
     frame after each redraw its rows are in the page and not yet in
     innerText, and the page redraws as the pages, the commands, the
     titles and the texts arrive. */
  const inResults = (re) => page.evaluate((src) => new RegExp(src).test((document.getElementById("search-page-results") || document.body).textContent), re.source);
  await page.goto(`${BASE}/search/?q=Gallium`);
  await page.waitForFunction(() => /Gallium keyboard layout/.test(document.getElementById("search-page-results").textContent), null, { timeout: 15000 }).catch(() => {});
  const found = await inResults(/Gallium keyboard layout/);
  await page.goto(`${BASE}/search/?q=Ukrainian 5k`);
  await page.waitForFunction(() => /Ukrainian 5k word list/.test(document.getElementById("search-page-results").textContent), null, { timeout: 15000 }).catch(() => {});
  const foundList = await inResults(/Ukrainian 5k word list/);
  chk(found && foundList, "the search page finds a layout and a language list by name", `Gallium ${found}, Ukrainian 5k ${foundList}`);
  /* /search/ with nothing typed shows the panel's groups, no results and
     no count (the owner's decision of December 11, 2026, plans/search.md,
     section 8, item 11, replacing the answer of 14 November 2026), so the
     per-layout aliases cannot be counted there; a query for a layout
     still finds it by name, above. */
  await page.goto(`${BASE}/search/`);
  await page.waitForSelector("#search-page-results .search-panel__group", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const browse = await page.evaluate(() => ({
    said: document.getElementById("search-page-summary").textContent.trim(),
    cards: document.querySelectorAll(".search-result").length,
    groups: document.querySelectorAll("#search-page-results .search-panel__group").length,
  }));
  chk(browse.said === "" && browse.cards === 0 && browse.groups >= 2,
    "/search/ with nothing typed shows the panel's groups, lists no results and counts nothing", JSON.stringify(browse));
  /* A same-page result from the palette (any layout, while on
     /settings/) closes the palette, lands the picker below the sticky
     header and puts focus on it. It used to leave the dialog open with
     the picker hidden under the header behind it. */
  const fromPalette = async (how) => {
    await page.goto(`${BASE}/settings/`, { waitUntil: "networkidle" });
    await page.evaluate(() => window.openSearch());
    await page.fill(".site-search__input", "colemak");
    await page.waitForFunction(() => /Colemak keyboard layout/.test(document.querySelector(".site-search__results").innerText), null, { timeout: 15000 });
    /* The command line's "Keyboard layout: Colemak" comes first and
       would choose the layout (check-command-line); the page result is
       reached with Down, as a person reaches it. */
    if (how === "enter") {
      await page.waitForFunction(() => document.querySelector("#site-search [data-cmd]"), null, { timeout: 15000 }).catch(() => {});
      for (let i = 0; i < 12; i++) {
        const t = await page.evaluate(() => { const id = document.querySelector(".site-search__input").getAttribute("aria-activedescendant"); const r = id && document.getElementById(id); return r ? r.querySelector(".site-search__title").textContent : ""; });
        if (t === "Colemak keyboard layout") break;
        await page.keyboard.press("ArrowDown");
      }
      await page.keyboard.press("Enter");
    }
    else await page.click(".site-search__row >> text=Colemak keyboard layout");
    await page.waitForTimeout(300);
    return page.evaluate(() => ({
      open: document.getElementById("site-search").open,
      focused: document.activeElement && document.activeElement.id,
      below: document.getElementById("set-layout").getBoundingClientRect().top >= document.querySelector(".site-header").getBoundingClientRect().bottom,
    }));
  };
  for (const how of ["enter", "click"]) {
    const r = await fromPalette(how);
    chk(!r.open && r.focused === "set-layout" && r.below, `a layout result picked by ${how} on /settings/ closes the palette and lands on the picker, clear of the header`, JSON.stringify(r));
  }
  /* "code" still finds the hand-written code lists and Code mode ahead
     of the generated ones. Since release 413 the palette shows three
     rows a group (plans/search.md, S2), so it cannot hold all four: no
     generated list ("Code: Go word list") may stand in it before a
     hand-written one, and the search page, which lists every page, must
     show all four before the first generated list. The Morse code
     modifier (release 16) and Morse code's own row (release 185) also
     answer "code". */
  await page.evaluate(() => window.openSearch());
  await page.fill(".site-search__input", "code");
  await page.waitForTimeout(800);
  await page.fill(".site-search__input", "cod");
  await page.fill(".site-search__input", "code");
  const codeRows = await page.$$eval(".site-search__row .site-search__title", (els) => els.map((e) => e.textContent));
  const HAND = ["Code: JavaScript", "Code: Python", "Code: HTML", "Code mode"];
  const firstMade = codeRows.findIndex((t) => / word list$/.test(t));
  chk(HAND.some((t) => codeRows.includes(t)) && (firstMade === -1 || HAND.every((t) => codeRows.indexOf(t) !== -1 && codeRows.indexOf(t) < firstMade)),
    "\"code\" in the palette shows hand-written code lists, and no generated list before them", JSON.stringify(codeRows.slice(0, 12)));
  await page.keyboard.press("Escape");
  {
    const sp = await page.context().newPage();
    await sp.goto(BASE + "/search/?q=code", { waitUntil: "load" });
    await sp.waitForSelector('.search-group[data-kind="Page"] .search-result__title', { timeout: 8000 }).catch(() => {});
    const rows = await sp.$$eval('.search-group[data-kind="Page"] .search-result__title', (els) => els.map((e) => e.textContent));
    const made = rows.findIndex((t) => / word list$/.test(t));
    chk(HAND.every((t) => rows.indexOf(t) !== -1 && (made === -1 || rows.indexOf(t) < made)),
      "\"code\" on the search page lists JavaScript, Python, HTML and Code mode before the generated lists", JSON.stringify(rows.slice(0, 12)));
    await sp.close();
  }
  await page.goto(`${BASE}/sitemap/`);
  /* Read only the layouts item, and compare names exactly. The whole
     page's text already contains "Italian", "Danish", "Ukrainian" and
     "Numpad" from the word lists and drills, so a substring test of the
     page could not see a layout dropped from the item. */
  const sm = await page.evaluate(() => {
    /* The names are marked in the item (src/sitemap-human.njk), read
       whether or not its section is open. */
    const a = document.querySelector('main a[href="/settings/keyboard/#set-layout"]');
    const li = a && a.closest("li");
    const names = li && li.querySelector("[data-layout-names]");
    const tail = names ? names.textContent.replace(/\s+/g, " ").trim() : "";
    const links = Array.from(document.querySelectorAll("main a[href^='/wordlists/']")).map((x) => x.getAttribute("href"));
    return { names: tail ? tail.split(/, (?![^(]*\))/).map((n) => n.trim()) : [], links };
  });
  const smNames = new Set(sm.names);
  const sitemapMissing = L.LAYOUT_LIST.filter((l) => !smNames.has(l.name)).map((l) => l.id);
  chk(sitemapMissing.length === 0 && sm.names.length === L.LAYOUT_LIST.length, "the human sitemap's layouts item names every layout, exactly", `${sm.names.length} names; missing ${sitemapMissing.slice(0, 4).join(", ")}`);
  const smLinks = new Set(sm.links);
  const smListsMissing = (await import("../src/_data/wordlists.js")).default.filter((l) => !smLinks.has(l.permalink)).map((l) => l.id);
  chk(smListsMissing.length === 0, `the human sitemap links all ${WORDLIST_COUNT} word-list pages`, smListsMissing.slice(0, 6).join(", "));
  chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 2).join(" | "));
} catch (e) {
  chk(false, "the browser half ran to the end", String(e && e.message || e).split("\n")[0]);
} finally {
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
