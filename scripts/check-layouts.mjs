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
   Spanish run that contains an accented word, and draws the stats
   heatmap for an ISO layout and a Cyrillic one.

   Playwright presses keys as a US keyboard would report them
   (keyboard.press("KeyS") sends key "s", code "KeyS"), which is exactly
   the "QWERTY machine" the feature is for.

   Usage:
     OG_SKIP=1 npm run build
     BASE_URL=http://localhost:8080 node scripts/check-layouts.mjs
     (serve _site at BASE_URL first; SKIP_BROWSER=1 runs the data half) */
import { chromium } from "playwright";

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
// Resolves its word files off the working directory: run from the repo root.
const WORDLIST_COUNT = (await import("../src/_data/wordlists.js")).default.length;

const EXPECTED = ["qwerty", "qwerty-uk", "azerty", "qwertz", "spanish", "italian", "abnt2", "nordic", "danish", "norwegian", "polish", "czech", "hungarian", "turkish-q", "russian", "ukrainian", "dvorak", "dvorak-l", "dvorak-r", "dvorak-prog", "colemak", "colemak-dh", "workman", "norman", "halmak", "engram", "graphite", "canary", "gallium", "sturdy", "semimak", "numpad"];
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
      for (const c of chars) { if (seen.has(c)) problems.push(`${layer} repeats ${JSON.stringify(c)}`); seen.add(c); }
    });
    if (e.intl) { const c = e.intl[layer === "base" ? 0 : 1]; if (!c || seen.has(c)) problems.push(`${layer} IntlBackslash repeats or is empty`); }
  }
  const built = L.getLayout(e.id);
  const codes = L.ROW_CODES.flat().concat(e.intl ? ["IntlBackslash"] : []);
  const unfingered = codes.filter((c) => !(built.codes[c] && built.codes[c].finger >= 1 && built.codes[c].finger <= 8));
  if (unfingered.length) problems.push(`no finger for ${unfingered.join(" ")}`);
  const untranslated = codes.filter((c) => !L.translateCode(e.id, c, false) || !L.translateCode(e.id, c, true));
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
  await page.waitForFunction(() => document.querySelectorAll(".tt-char").length > 10, null, { timeout: 15000 });
  await page.click("#tt-stage");
  return surfaceText();
};
const done = () => page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "done", null, { timeout: 15000 }).then(() => true, () => false);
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
  const picker = await page.$eval("#tt-wordlist", (s) => ({ n: s.options.length, groups: s.querySelectorAll("optgroup").length, value: s.value, hidden: s.closest("label").hidden }));
  chk(picker.n === WORDLIST_COUNT && picker.n > 60 && picker.groups === 4 && picker.value === "es-1k" && !picker.hidden,
    `the toolbar word-list picker lists all ${WORDLIST_COUNT} registered lists in four groups and shows the current one`, JSON.stringify(picker));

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
    return page.$eval("#set-layout", (s) => ({ n: s.options.length, groups: s.querySelectorAll("optgroup").length, value: s.value, emu: !!document.getElementById("pref-layoutEmulate") }));
  })();
  chk(settingsOpts.n === EXPECTED.length && settingsOpts.groups === L.LAYOUT_FAMILIES.length && settingsOpts.value === "russian" && settingsOpts.emu,
    "Settings offers every layout in family groups, shows the saved one, and has the emulation switch", JSON.stringify(settingsOpts));
  /* C6. Discoverability: every layout and every word list is in the
     generated search index, the search page finds them, and the human
     sitemap lists the language lists and names every layout. */
  const index = await page.evaluate(async (base) => (await fetch(base + "/data/search-pages.json")).json(), BASE);
  const urls = new Set(index.map((p) => p.url));
  const titles = index.map((p) => p.title).join("\n");
  const listsMissing = (await import("../src/_data/wordlists.js")).default.filter((l) => !urls.has(l.permalink)).map((l) => l.id);
  const layoutsMissing = L.LAYOUT_LIST.filter((l) => !titles.includes(l.name + " keyboard layout")).map((l) => l.id);
  chk(listsMissing.length === 0 && layoutsMissing.length === 0, `the search index carries all ${WORDLIST_COUNT} word lists and ${L.LAYOUT_LIST.length} layouts`, [...listsMissing, ...layoutsMissing].slice(0, 5).join(", "));
  await page.goto(`${BASE}/search/?q=Gallium`);
  await page.waitForFunction(() => /Gallium keyboard layout/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
  const found = await page.evaluate(() => /Gallium keyboard layout/.test(document.body.innerText));
  await page.goto(`${BASE}/search/?q=Ukrainian 5k`);
  await page.waitForFunction(() => /Ukrainian 5k word list/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
  const foundList = await page.evaluate(() => /Ukrainian 5k word list/.test(document.body.innerText));
  chk(found && foundList, "the search page finds a layout and a language list by name", `Gallium ${found}, Ukrainian 5k ${foundList}`);
  await page.goto(`${BASE}/sitemap/`);
  const sitemap = await page.evaluate(() => document.body.innerText);
  const sitemapMissing = L.LAYOUT_LIST.filter((l) => !sitemap.includes(l.name)).map((l) => l.id);
  chk(sitemapMissing.length === 0 && /Spanish 1k/.test(sitemap) && /Ukrainian 5k/.test(sitemap), "the human sitemap names every layout and lists the language lists", sitemapMissing.slice(0, 4).join(", "));
  chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 2).join(" | "));
} catch (e) {
  chk(false, "the browser half ran to the end", String(e && e.message || e).split("\n")[0]);
} finally {
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
