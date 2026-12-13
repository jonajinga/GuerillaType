#!/usr/bin/env node
/* A typing test a screen reader can follow (plans/accessibility.md,
   phase 2).

   Before this, a screen reader user with focus in the typing input
   heard "Typing input" and nothing more: not the text, not a mistake,
   not the result. The live speed readout sat in a live region that
   changed on every frame, the restart and focus prompts were CSS
   decoration, and the practice page had no heading. a11y/test-reader.js
   now describes the input with the word to type and the next one, and
   speaks what the setting "Read the test aloud" asks for.

     A. The reader's helpers say keys and fingers as a person would.
     B. No prompt lives in CSS, and the live numbers are never spoken.
     C. Settings offers the three levels, each word by default.
   In a browser (BASE_URL and a built _site; skipped, and said so,
   without them):
     D. The practice page's heading and title name the test.
     E. The input is described by the word to type and the next one,
        and the description moves with you.
     F. "Each word": the start, then each new word, and no mistakes.
     G. "Each word, and every mistake" says the mistake and the key.
     H. "Nothing while you type": the start, then silence, then the
        result. The result's heading takes focus.
     I. A run too short to count says so.
     J. A Spanish list marks its words as Spanish.
     K. A lesson's description gives its keys and their fingers.
     L. The restart and focus prompts are in the page, not in CSS.
     M. The home page is the same test (plans/app.md, decision 13),
        read the same way, and the next test is described before its
        first key.
     N. Test rules (1 November 2026): the button's name says the rule
        level it shows, the dialog is named, each group of choices is a
        named group, and every switch, choice and number reads its own
        name.
     O. Level and XP (engine/skill.js): the stats section is a named
        heading that takes focus from the contents, its bars are hidden
        from a screen reader and the sentences beside them say the same,
        and the results card's XP line reads as one sentence after
        another, its bar hidden.
     P. The results card's editor (Settings > After a run > Results
        card, 8 November 2026): every part's switch and arrows are
        named for the part, a move is said in a status line and keeps
        focus with the part, the preview is hidden from a screen reader
        and out of reach, and the card's Edit is a named link.
     R. Short counts: every visible "4/15" has its words, "4 of 15",
        for a screen reader.
     T. A text's own page (release 487): one heading, a named More that
        says it opens, a named switch with its line, progress bars with
        names and values, the numbers with their tooltips in words, the
        place as "4 of 15", and a check that says Typed.
     Q. The house, the inside (WQ10, plans/wq10-phase45.md): the grid
        is a group named "Inside the ..." with a description, each place
        is a named button that opens a dialog, the drawing is hidden
        from a screen reader, Describe the room says whether it is open,
        and the turn buttons are named.

   Usage: node scripts/check-screen-reader.mjs     (npm run screen-reader)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-screen-reader.mjs */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";
import { copyInPlace } from "./lib/settings-copy-source.mjs";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";
import { engineReady } from "./lib/settled.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 220) : ""}`);
}

const reader = await import(pathToFileURL(resolve(ROOT, "src/assets/js/a11y/test-reader.js")).href);

console.log("\nA. keys and fingers, as a person says them");
chk(reader.spokenFinger("L_index") === "left index finger", "L_index is the left index finger", reader.spokenFinger("L_index"));
chk(reader.spokenFinger("R_pinky") === "right pinky finger", "R_pinky is the right pinky finger", reader.spokenFinger("R_pinky"));
chk(reader.spokenFinger("R_thumb") === "right thumb", "R_thumb is the right thumb", reader.spokenFinger("R_thumb"));
chk(reader.spokenKey(" ") === "space" && reader.spokenKey(";") === "semicolon" && reader.spokenKey("f") === "f", "space, semicolon and f are said by name");
chk(reader.readAloudLevel({}) === "words" && reader.readAloudLevel({ readAloud: "shout" }) === "words", "with no setting, or a bad one, each word is read");
chk(reader.readAloudLevel({ readAloud: "results" }) === "results", "a chosen level is kept");

console.log("\nB. no prompt in CSS; the live numbers are silent");
{
  const walk = (d, out = []) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p, out); else if (e.name.endsWith(".css")) out.push(p); } return out; };
  const prompts = [];
  for (const f of walk(resolve(ROOT, "src/assets/css"))) {
    const s = readFileSync(f, "utf8");
    for (const m of s.matchAll(/content\s*:\s*"([^"]{8,})"/g)) if (/[a-z]{3,} [a-z]{2,}/i.test(m[1])) prompts.push(`${f.slice(ROOT.length + 1)}: ${m[1]}`);
  }
  chk(prompts.length === 0, "no sentence is written in a CSS content property", prompts.join(" | "));
  const live = read("src/_includes/partials/practice/live-stats.njk");
  chk(/id="tt-live"[^>]*aria-live="off"/.test(live), "the live speed, accuracy and time are not a live region");
  const kb = read("src/_includes/partials/practice/live-keyboard.njk");
  chk(/id="tt-live-keyboard-finger"[^>]*aria-live="off"/.test(kb), "nor is the on-screen keyboard's finger line, which changes with every key");
}

console.log("\nC. the setting");
{
  /* The list's choices are printed from util/settings-copy.js;
     copyInPlace puts them back, as the page is built. */
  /* The row macro prints a select's choices from settings-copy.js, so
     the source holds no <option>: the built page is read where there is
     one. */
  /* Settings is a page for each group since release 128: all of them. */
  const s = settingsPagesHtml() || copyInPlace(pageSource("src/settings.njk"));
  const sel = (s.match(/<select id="?pref-readAloud[\s">][\s\S]*?<\/select>/) || [""])[0];
  const values = [...sel.matchAll(/value="?([^"\s>]+)/g)].map((m) => m[1]);
  chk(values.join(",") === "words,words-errors,results", "Settings offers the three levels, each word first", values.join(","));
  chk(/"readAloud"/.test(read("src/assets/js/pages/settings-boot.js")), "and saves the choice");
  /* A row is a name and a value (plans/quiet.md, decision 3): the hints
     of Typing test, While you type and Text and cursor are in the guide,
     so no control there is described by one. What is still described is
     described by something on the page: a status line a script fills,
     or a modifier's one line in the picker. */
  const builtSettings = resolve(ROOT, "_site/settings/index.html");
  if (existsSync(builtSettings)) {
    const html = settingsPagesHtml();
    /* The built page is minified: an attribute may have lost its quotes. */
    const ids = new Set([...html.matchAll(/\sid="?([^"\s>]+)/g)].map((m) => m[1]));
    const at = (id) => html.search(new RegExp(`\\sid="?${id}["\\s>]`));
    /* Each category, from its <section> to the next one (the panes no
       longer keep them side by side). Modifiers is a sub-page inside
       Typing test. */
    const section = (id) => { const i = at(id); if (i < 0) return ""; const j = html.indexOf("<section", i + 1); return html.slice(i, j < 0 ? undefined : j); };
    const parts = ["typing-test", "while-you-type", "text-and-cursor"].map(section);
    const mine = parts.join("");
    const refs = [...mine.matchAll(/aria-describedby=(?:"([^"]+)"|([^\s>]+))/g)].flatMap((m) => (m[1] || m[2]).split(/\s+/));
    const dangling = refs.filter((id) => !ids.has(id));
    const hints = refs.filter((id) => /-hint$/.test(id) && !/^pref-mod-/.test(id));
    chk(parts.every(Boolean) && /id="?modifiers[\s"]/.test(mine) && dangling.length === 0, `in the typing settings, every aria-describedby names something on the page (${refs.length})`, dangling.slice(0, 8).join(", "));
    chk(hints.length === 0 && !/class="?field__hint/.test(mine), "and none names a hint: the hints left the page for the guide", hints.slice(0, 8).join(", "));
  } else console.log("  SKIP  no _site/settings/index.html: build first");
}

const B = process.env.BASE_URL;
if (!B) {
  console.log("\n(D to M skipped: no BASE_URL. Serve _site and set BASE_URL to run them.)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const setLevel = (level) => page.evaluate(async (lv) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.readAloud = lv; p.preferences.autoAdvance = Object.assign({}, p.preferences.autoAdvance, { lesson: false, test: false }); return p; });
  }, level);
  const surfaceText = () => page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const sr = () => page.evaluate(() => {
    const input = document.getElementById("tt-input");
    const ids = (input.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    const words = document.querySelector("#tt-stage .tt-sr-words");
    const live = document.querySelector("#tt-stage .tt-sr-live");
    return {
      ids, wordsId: words && words.id,
      words: words ? words.textContent : null,
      wordsLang: words ? [...words.querySelectorAll("[lang]")].map((e) => e.lang) : [],
      live: live ? live.textContent : null,
      liveAttr: live ? `${live.getAttribute("aria-live")}/${live.getAttribute("aria-atomic")}` : "",
      described: ids.map((id) => (document.getElementById(id) || {}).textContent || "").join(" ").replace(/\s+/g, " ").trim(),
    };
  });
  const settle = () => page.waitForTimeout(120);
  /* Wait for what a check is about to read, in place of a fixed wait
     (task/faster-gates); the check still reads and judges it. settle()
     stays where a check holds that nothing is said. */
  const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 8000 }).catch(() => {});
  const liveMatches = (re) => until((src) => new RegExp(src).test((document.querySelector("#tt-stage .tt-sr-live") || {}).textContent || ""), re.source);
  const open = async (path, level) => {
    await page.goto(B + "/", { waitUntil: "load" });
    await setLevel(level);
    await page.goto(B + path, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    /* The early script draws the letters before the engine is up, and
       a key typed then reaches no engine and no live region: wait for
       the engine, as the calm gate does (task/faster-gates; the first
       run of 23 November 2026 read the live region as missing). */
    await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-stage .tt-sr-live"), null, { timeout: 20000 }).catch(() => {});
    await page.click("#tt-stage");
    await settle();
  };
  const words = (t) => t.trim().split(/\s+/);

  console.log("\nD. the heading and title name the test");
  await open("/practice/?mode=time&duration=30", "words");
  const head = await page.evaluate(() => ({ h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()), title: document.title }));
  chk(head.h1.length === 1 && head.h1[0] === "Timed test, 30 seconds", "the page has one h1, \"Timed test, 30 seconds\"", head.h1.join(" | "));
  chk(head.title === "Timed test, 30 seconds | GuerillaType", "and the title says the same", head.title);

  console.log("\nE. the input is described by the word to type and the next");
  const text = await surfaceText();
  const [w1, w2, w3] = words(text);
  let s = await sr();
  chk(s.ids.includes(s.wordsId), "the input's aria-describedby points to the words line", s.ids.join(" "));
  chk(s.words === `Type: ${w1}. Next: ${w2}.`, "before the first key it names the first word and the next", JSON.stringify(s.words));
  chk(s.liveAttr === "polite/true", "the spoken line is a polite, whole-line live region", s.liveAttr);
  chk(s.live === "", "and says nothing before the run starts", JSON.stringify(s.live));

  console.log("\nF. \"Each word\": the start, each word, no mistakes");
  await page.keyboard.type(w1[0], { delay: 40 });
  await settle();
  s = await sr();
  chk(s.live === "Started. Timed test, 30 seconds.", "the first key says the test has started", JSON.stringify(s.live));
  await page.keyboard.type(w1.slice(1) + " ", { delay: 40 });
  await settle();
  s = await sr();
  chk(s.words === `Type: ${w2}. Next: ${w3}.`, "past the first word, the line names the second and third", JSON.stringify(s.words));
  chk(s.live === w2, "and the second word is spoken", JSON.stringify(s.live));
  await page.keyboard.type(w2[0] === "q" ? "z" : "q", { delay: 40 });
  await settle();
  s = await sr();
  chk(s.live === w2, "a mistake is not spoken at this level", JSON.stringify(s.live));
  const speedQuiet = await page.evaluate(() => {
    const v = document.querySelector('#tt-live [data-live="wpm"]');
    for (let e = v; e; e = e.parentElement) { const a = e.getAttribute && e.getAttribute("aria-live"); if (a && a !== "off") return false; }
    return true;
  });
  chk(speedQuiet, "the live speed is in no spoken region");

  console.log("\nG. \"Each word, and every mistake\"");
  await open("/practice/?mode=time&duration=30", "words-errors");
  const gText = await surfaceText();
  const g1 = words(gText)[0];
  await page.keyboard.type(g1[0], { delay: 40 });
  const wrong = g1[1] === "q" ? "z" : "q";
  await page.keyboard.type(wrong, { delay: 40 });
  await settle();
  s = await sr();
  chk(s.live === `Mistake. Expected ${g1[1]}.`, "a wrong key is spoken with the key that was wanted", JSON.stringify(s.live));

  console.log("\nH. \"Nothing while you type\", then the result");
  await open("/practice/?mode=words&words=10", "results");
  const hText = await surfaceText();
  await page.keyboard.type(hText.slice(0, 1), { delay: 40 });
  await settle();
  s = await sr();
  chk(s.live === "Started. Word count test, 10 words.", "the start is still said", JSON.stringify(s.live));
  const firstSpace = hText.indexOf(" ");
  await page.keyboard.type(hText.slice(1, firstSpace + 2), { delay: 60 });
  await settle();
  s = await sr();
  chk(s.live === "Started. Word count test, 10 words.", "the next word is not spoken", JSON.stringify(s.live));
  chk(s.words.startsWith(`Type: ${words(hText)[1]}.`), "though the description still moves", JSON.stringify(s.words));
  await page.keyboard.type(hText.slice(firstSpace + 2), { delay: 110 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await liveMatches(/^Test finished: /);
  await until(() => document.activeElement && document.activeElement.tagName === "H2");
  s = await sr();
  chk(/^Test finished: \d+\.\d\d words per minute, \d+ percent accuracy\.$/.test(s.live || ""), "the end says the speed and accuracy in words", JSON.stringify(s.live));
  const focus = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, cls: a && a.className, text: a && a.textContent.trim() }; });
  chk(focus.tag === "H2" && /results__heading/.test(focus.cls), "the results card's heading takes focus", `${focus.tag} ${focus.text}`);

  console.log("\nI. a run too short to count");
  await open("/practice/?mode=time&duration=30", "words");
  await page.keyboard.type((await surfaceText()).slice(0, 3), { delay: 60 });
  await page.keyboard.press("Escape");
  await liveMatches(/^Test ended\./);
  s = await sr();
  chk(s.live === "Test ended. Too short to count, so it was not saved.", "says it was too short and not saved", JSON.stringify(s.live));

  console.log("\nJ. a Spanish list is marked as Spanish");
  await open("/practice/?mode=time&duration=30&lang=es-1k", "words");
  const langs = await page.evaluate(() => ({ text: document.getElementById("tt-text").getAttribute("lang") }));
  s = await sr();
  chk(langs.text === "es", "the text carries lang=\"es\"", langs.text);
  chk(s.wordsLang.length === 2 && s.wordsLang.every((l) => l === "es"), "and so do the two words in the description", s.wordsLang.join(","));
  await open("/practice/?mode=time&duration=30", "words");
  const enLang = await page.evaluate(() => document.getElementById("tt-text").getAttribute("lang"));
  s = await sr();
  chk(enLang === null && s.wordsLang.length === 0, "an English list adds no lang of its own", String(enLang));

  console.log("\nK. a lesson says its keys and their fingers");
  await open("/practice/?lesson=1", "words");
  s = await sr();
  const lessonHead = await page.evaluate(() => ({ h1: document.getElementById("tt-heading").textContent, title: document.title }));
  chk(s.ids[0] === "tt-lesson-header", "the input is described first by the lesson's header", s.ids.join(" "));
  chk(/^Lesson \d+: /.test(lessonHead.h1) && lessonHead.title.startsWith(lessonHead.h1), "the heading and title name the lesson", `${lessonHead.h1} / ${lessonHead.title}`);
  chk(/\b(left|right) (index|middle|ring|pinky) finger\b/.test(s.described), "the description names the fingers for the lesson's keys", s.described.slice(0, 200));
  chk(/Type: \S+\./.test(s.described), "and then the word to type", s.described.slice(-80));

  console.log("\nL. the prompts are in the page");
  await open("/practice/?mode=time&duration=30", "words");
  await page.keyboard.type((await surfaceText()).slice(0, 4), { delay: 60 });
  await page.keyboard.press("Tab");
  await until(() => /^Press Enter/.test((document.querySelector("#tt-stage .tt-restart-prompt") || {}).textContent || ""));
  const armed = await page.evaluate(() => {
    const p = document.querySelector("#tt-stage .tt-restart-prompt");
    const st = document.getElementById("tt-stage");
    const pseudo = [getComputedStyle(st, "::before").content, getComputedStyle(st, "::after").content];
    return { text: p ? p.textContent : null, role: p && p.getAttribute("role"), shown: p ? getComputedStyle(p).display !== "none" : false, pseudo };
  });
  chk(armed.text === "Press Enter to restart, Tab to leave, or any other key to carry on." && armed.role === "status" && armed.shown, "Tab during a run shows the restart prompt as text in a status line", JSON.stringify(armed.text));
  chk(armed.pseudo.every((c) => c === "none" || c === "normal" || c === '""'), "the stage draws no prompt of its own", armed.pseudo.join(" "));
  await page.keyboard.press("x");
  await until(() => (document.querySelector("#tt-stage .tt-restart-prompt") || {}).textContent === "");
  const disarmed = await page.evaluate(() => document.querySelector("#tt-stage .tt-restart-prompt").textContent);
  chk(disarmed === "", "another key clears it", JSON.stringify(disarmed));
  await page.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
  await engineReady(page);
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await until(() => { const p = document.querySelector("#tt-stage .tt-focus-prompt"); return !!p && getComputedStyle(p).display !== "none" && p.textContent.trim() !== ""; });
  const unfocused = await page.evaluate(() => {
    const p = document.querySelector("#tt-stage .tt-focus-prompt");
    return p ? { visible: getComputedStyle(p).display !== "none" ? p.textContent.trim() : "" } : null;
  });
  chk(unfocused && unfocused.visible === "Click or press a key to start", "out of focus, the stage says how to start, in text", unfocused && unfocused.visible);

  console.log("\nM. the home page's test");
  await page.goto(B + "/", { waitUntil: "load" });
  await setLevel("words");
  await page.goto(B + "/", { waitUntil: "load" });
  await page.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 });
  await page.click("#tt-stage");
  await settle();
  const homeText = await surfaceText();
  const [h1w, h2w] = words(homeText);
  s = await sr();
  chk(s.ids.includes(s.wordsId) && s.words === `Type: ${h1w}. Next: ${h2w}.`, "the input is described by the first word and the next", JSON.stringify(s.words));
  await page.keyboard.type(h1w + " ", { delay: 50 });
  await until((w) => (document.querySelector("#tt-stage .tt-sr-live") || {}).textContent === w, h2w);
  s = await sr();
  chk(s.live === h2w, "the second word is spoken as you reach it", JSON.stringify(s.live));
  await page.keyboard.press("Escape");
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
  await liveMatches(/^Test (finished|ended)/);
  s = await sr();
  chk(/^Test (finished: \d+ words per minute, \d+ percent accuracy|ended\. Too short to count, so it was not saved)\.$/.test(s.live || ""), "the end of the run is said, with the card on screen", JSON.stringify(s.live));
  const again = await page.$("#tt-results .results__actions .btn--primary");
  chk(!!again, "the card has a button for the next test");
  if (again) {
    await again.click();
    await until((old) => { const t = [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""); const w = (document.querySelector("#tt-stage .tt-sr-words") || {}).textContent || ""; return t && t !== old && w.startsWith("Type: " + t.split(" ")[0] + "."); }, homeText);
    const t2 = await surfaceText();
    s = await sr();
    chk(t2 !== homeText && s.words === `Type: ${words(t2)[0]}. Next: ${words(t2)[1]}.`, "the next test is described before its first key", JSON.stringify(s.words));
  }

  console.log("\nN. Test rules, as a screen reader meets it");
  {
    await page.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    await engineReady(page);
    /* The rules are a row of Options (plans/quiet.md, S5): a button that
       says whether its panel is open, and names the word list. */
    const options = page.getByRole("button", { name: /^Options/ });
    chk(await options.count() === 1 && await options.getAttribute("aria-expanded") === "false", "Options is a button that says its panel is closed");
    await options.click();
    chk(await options.getAttribute("aria-expanded") === "true" && await page.getByRole("switch", { name: "Punctuation" }).count() === 1 && await page.getByRole("switch", { name: "Numbers" }).count() === 1 && await page.getByRole("combobox", { name: "Word list" }).count() === 1,
      "open, it says so, and holds two named switches and the named word list");
    const button = page.getByRole("button", { name: "Test rules: standard" });
    chk(await button.count() === 1 && await button.getAttribute("aria-haspopup") === "dialog", "the rules row is named for what it shows, and says it opens a dialog");
    await button.click();
    const dialog = page.getByRole("dialog", { name: "Test rules" });
    chk(await dialog.count() === 1 && await dialog.isVisible(), "the dialog it opens is named Test rules");
    const desc = await page.evaluate(() => { const d = document.getElementById("tt-rules-dialog"); return (document.getElementById(d.getAttribute("aria-describedby")) || {}).textContent || ""; });
    chk(/^No assists, at Normal difficulty\.$/.test(desc.replace(/\s+/g, " ").trim()), "and is described by the level in force", desc.trim());
    /* The five levels are one named group of radios (plans/quiet.md,
       S7); the rules behind them are in Settings, which Customize opens. */
    chk(await dialog.getByRole("group", { name: "Level", exact: true }).count() === 1, "the levels are one named group");
    const named = [];
    for (const name of ["Standard", /^Assisted/, "Strict", "Expert", "Master"]) named.push([String(name), await dialog.getByRole("radio", { name }).count()]);
    chk(named.every(([, n]) => n === 1), "each of the five levels reads its own name", JSON.stringify(named.filter(([, n]) => n !== 1)));
    chk(await dialog.getByRole("radio", { name: "Standard" }).isChecked() && await dialog.getByRole("radio", { name: /^Assisted/ }).isDisabled(), "Standard is the one chosen, and Assisted cannot be chosen with no assist on");
    const custom = dialog.getByRole("link", { name: "Customize" });
    chk(await custom.count() === 1 && (await custom.getAttribute("href")) === "/settings/#typing-test", "Customize is a link to Typing test in Settings");
    const wired = await page.evaluate(() => [...document.querySelectorAll("#tt-rules-dialog [aria-describedby]")].length);
    chk(wired === 0, "no control in it is described by a hint: the hints are in the guide", wired);
    chk(await dialog.getByRole("button", { name: "Close" }).count() === 1, "and Close is a named button");
    await page.keyboard.press("Escape");
  }

  console.log("\nO. Level and XP, as a screen reader meets them");
  {
    const t = Math.floor(Date.now() / 60000);
    const skill = { tracks: { "qwerty|keyboard": { pace: [1000, 10, 0, 300000, 1000, t], keys: {}, bg: {}, runs: [5, 80, t], at: t, lang: "en", cur: { x: 7400, w: 61.2, l: 13, p: [6120, 600, 280, 400], at: t } } }, days: {}, peak: 13 };
    await page.goto(B + "/stats/#level", { waitUntil: "domcontentloaded" });
    await page.evaluate(async (sk) => {
      const prof = await import("/assets/js/profiles.js");
      prof.updateActive((x) => { x.lifetime = { ...(x.lifetime || {}), sessions: 1 }; x.sessions = [{ id: "s_sr", at: new Date().toISOString(), mode: "time", wpm: 61, acc: 97, chars: 300, ms: 60000, layout: "qwerty" }]; x.skill = sk; return x; });
    }, skill);
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("level").dataset.state === "ready", null, { timeout: 15000 });
    const h = page.getByRole("heading", { name: "Level and XP", level: 3 });   // a part of the Progress report since 13 November 2026 (plans/quiet.md, T7)
    chk(await h.count() === 1 && await h.getAttribute("tabindex") === "-1", "the section has a named heading that can take focus from the contents");
    const sec = await page.evaluate(() => {
      const root = document.getElementById("level");
      const bars = [...root.querySelectorAll(".xp-meter")];
      return { bars: bars.length, hidden: bars.every((b) => b.getAttribute("aria-hidden") === "true"), text: root.innerText.replace(/\s+/g, " ") };
    });
    chk(sec.bars === 1 && sec.hidden, "the level's bar is hidden from a screen reader", JSON.stringify(sec.bars));
    chk(/Level 13 61\.20 wpm measured speed on everyday English, mistakes included, on QWERTY \(US\)\. Level 13 is 60 up to 65 wpm; 3\.80 wpm to level 14\. 7,400 XP:/.test(sec.text), "and read in order, the sentences say what the bar shows", sec.text.slice(0, 200));
    const { xpResultHtml } = await import(pathToFileURL(resolve(ROOT, "src/assets/js/stats/xp-view.js")).href);
    const html = xpResultHtml({ track: "qwerty|keyboard", fed: true, provisional: false, xp: 7400, change: -60, level: 13, levelBefore: 13, wpm: 61.2, reason: "This run was 9% slower than your usual pace.", parts: [6120, 600, 280, 400] });
    chk(/<span class="xp-meter" aria-hidden="true">/.test(html) && /XP 7,400, down 60\.<\/span> <span class="results__xp-why">This run was 9% slower than your usual pace\.<\/span> <span class="results__xp-level">Level 13 on QWERTY \(US\): 60 up to 65 wpm\.<\/span>/.test(html),
      "the results card's XP line is sentences, each ending in a full stop, and its bar is hidden", html.slice(0, 160));
  }

  console.log("\nP. the results card's editor");
  {
    await page.goto(B + "/settings/#results-card", { waitUntil: "load" });
    await page.waitForSelector("#card-preview .results--preview .results__title", { timeout: 15000 });
    const ed = await page.evaluate(() => {
      const named = (el) => {
        const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
        return ids.length ? ids.map((id) => document.getElementById(id).textContent).join(" ").replace(/\s+/g, " ").trim() : (el.getAttribute("aria-label") || "");
      };
      const rows = [...document.querySelectorAll("#card-parts > .card-part")];
      const preview = document.getElementById("card-preview");
      return {
        list: document.getElementById("card-parts").tagName,
        listName: named(document.getElementById("card-parts")),
        switches: rows.map((r) => named(r.querySelector("input[type=checkbox]"))),
        arrows: rows.map((r) => [...r.querySelectorAll(".card-part__btn")].map((b) => b.getAttribute("aria-label")).join(" / ")),
        grips: rows.every((r) => r.querySelector(".card-part__grip").getAttribute("aria-hidden") === "true"),
        previewHidden: preview.getAttribute("aria-hidden") === "true" && preview.hasAttribute("inert"),
        previewIds: preview.querySelectorAll("[id]").length,
        status: document.getElementById("card-editor-status").getAttribute("role"),
        heads: [1, 2, 3, 4].map((n) => document.querySelector(`label[for="pref-cardHead${n}"]`).textContent.replace(/\s+/g, " ").trim()),
      };
    });
    chk(ed.list === "OL" && ed.listName === "Parts", "the parts are an ordered list named Parts", JSON.stringify([ed.list, ed.listName]));
    chk(ed.switches.length === 10 && ed.switches.every((n) => / on the results card$/.test(n)), "each part's switch is named for the part on the results card", JSON.stringify(ed.switches.slice(0, 3)));
    chk(ed.arrows.every((a) => /^Move .+ up \/ Move .+ down$/.test(a)) && ed.grips, "each part has two named arrows; the drag handle is hidden", JSON.stringify(ed.arrows.slice(0, 2)));
    chk(ed.previewHidden && ed.previewIds === 0, "the preview is hidden from a screen reader, out of reach, and names nothing", JSON.stringify([ed.previewHidden, ed.previewIds]));
    chk(ed.status === "status" && /^First number in the results card['’]s top row$/.test(ed.heads[0]), "moves are said in a status line; the top row's lists say where they are", JSON.stringify(ed.heads[0]));
    await page.focus('#card-parts .card-part[data-part="xp"] [data-move="1"]');
    await page.keyboard.press("Enter");
    await page.waitForTimeout(250);
    const mv = await page.evaluate(() => ({ status: document.getElementById("card-editor-status").textContent, focus: document.activeElement.getAttribute("aria-label"), preset: document.getElementById("pref-resultsCard").value }));
    chk(/^XP change, \d+ of 10(, hidden)?\.$/.test(mv.status) && mv.focus === "Move XP change down" && mv.preset === "custom", "Move XP change down: said in the status line, focus stays on the arrow, the layout is Custom", JSON.stringify(mv));
    await open("/practice/?mode=words&words=10", "results");
    const t = await surfaceText();
    await page.keyboard.type(t, { delay: 90 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    /* The card's More is a menu button; its menu holds Share this test
       (release 45: a word test is one a link can set up) and Edit this
       card (plans/quiet.md, S8). Share is a button of its own beside Next
       test, and More about this run opens Details (the board's card,
       plans/apple-sitewide.md, phase 3). */
    chk(await page.getByRole("button", { name: "Share", exact: true }).and(page.locator("#tt-results .results__actions > #tt-share")).count() === 1, "the card's Share is a button named Share, beside Next test");
    const more = page.getByRole("button", { name: "More", exact: true }).and(page.locator("#tt-card-more"));
    chk(await more.count() === 1 && await more.getAttribute("aria-haspopup") === "menu" && await more.getAttribute("aria-expanded") === "false", "the card's More is a button that says it opens a menu, closed");
    await more.click();
    const menu = page.getByRole("menu", { name: "More" }).and(page.locator("#tt-card-menu"));
    const edit = menu.getByRole("menuitem", { name: "Edit this card" });
    chk(await menu.count() === 1 && await menu.getByRole("menuitem").count() === 2 && await menu.getByRole("menuitem", { name: "Share this test" }).count() === 1 && await edit.count() === 1 && (await edit.getAttribute("href")) === "/settings/#results-card", "its menu is named More and holds two items, Share this test and Edit this card; Edit this card leads to the card's layout in Settings");
  }

  console.log("\nQ. the house, the inside (the page that is the whole window)");
  {
    /* a person with the Bungalow, a stove, a lantern, a mug, a shelf, a dog, and a hammock not placed, so there is a thing to carry */
    await page.goto(B + "/privacy/", { waitUntil: "load" });
    await page.evaluate(async () => {
      const m = await import("/assets/js/profiles.js"), ids = ["q:step-1", "q:step-2", "q:step-3", "q:floor-stove", "q:light-lantern", "q:desk-mug", "q:shelf-bamboo", "q:floor-hammock", "q:animal-dog"];
      m.updateActive((x) => {
        const at = new Date(Date.now() - 864e5).toISOString();
        x.sessions = [{ id: "s1", at, mode: "time", wpm: 40, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 120000, layout: "qwerty" }];
        x.lifetime = { sessions: 1 };
        x.depot = { bought: Object.fromEntries(ids.map((id) => [id, { at, price: 50 }])), banked: {}, drops: {} };
        x.preferences = { ...(x.preferences || {}), quarters: { places: { floor: "floor-stove", light: "light-lantern", desk: "desk-mug", shelf: "shelf-bamboo", pet: "animal-dog" } } };
        return x;
      });
    });
    await page.goto(B + "/you/quarters/#inside", { waitUntil: "load" });
    /* the room (plans/world.md, phase 2): one control a reader enters, role application, named for the house and
       described by its help line; its own live region says where the gorilla is, what is beside, and what Arrange does;
       a key pressed outside it is not taken */
    await page.waitForSelector(".qworld canvas", { timeout: 15000 }).catch(() => {});
    await page.waitForFunction(() => { const r = document.querySelector("[data-quarters-look-open]"); return r && !r.hidden; }, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(800);
    const info = await page.evaluate(() => {
      const r = document.querySelector(".qworld"), help = r && document.getElementById(r.getAttribute("aria-describedby"));
      const live = r && r.parentElement.querySelector("[aria-live]");
      return { role: r && r.getAttribute("role"), name: r && r.getAttribute("aria-label"), tab: r && r.tabIndex, help: help ? help.textContent : "", live: live ? live.getAttribute("aria-live") : "",
        canvasHidden: !!r && r.querySelector("canvas").getAttribute("aria-hidden") === "true", apps: document.querySelectorAll('[role="application"]').length };
    });
    chk(info.role === "application" && /^Inside the .+/.test(info.name || "") && info.tab === 0, "the room is one control in the Tab order, an application named \"Inside the ...\"", JSON.stringify([info.role, info.name, info.tab]));
    chk(info.apps === 1, "the room is the only role=application: the controls are real buttons outside it", info.apps);
    chk(/Arrow keys or WASD walk/.test(info.help) && /Escape leaves the room/.test(info.help), "the room is described by its help line: how to walk, pick up and leave", info.help);
    chk(info.live === "polite" && info.canvasHidden, "the room has a polite live region of its own, and its picture is hidden from a screen reader", JSON.stringify(info));
    const said = () => page.evaluate(() => { const r = document.querySelector(".qworld"), l = r && r.parentElement.querySelector("[aria-live]"); return l ? l.textContent : ""; });
    const onLeave = () => page.evaluate(() => !!document.activeElement && document.activeElement.matches("[data-quarters-leave]"));

    /* the way out, first: the skip link, then Leave, then the stage, then the other controls (plans/world-town.md, "Focus and screen readers") */
    const leave = page.getByRole("link", { name: "Leave", exact: true });
    chk(await leave.count() === 1 && /^\/.+/.test(await leave.getAttribute("href")), "Leave is a link named Leave, to the page the person came from or to You", await leave.getAttribute("href"));
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    const tabs = [];
    for (let n = 0; n < 3; n++) { await page.keyboard.press("Tab"); tabs.push(await page.evaluate(() => { const a = document.activeElement; return a.classList.contains("skip-link") ? "skip" : a.matches("[data-quarters-leave]") ? "leave" : a.classList.contains("qworld") ? "stage" : a.id || a.tagName; })); }
    chk(tabs.join() === "skip,leave,stage", "the Tab order is the skip link, Leave, then the stage", tabs.join());
    await page.focus(".qworld");
    await page.waitForTimeout(300);
    const at = await said();
    chk(/\S/.test(at), "entering the room says where the gorilla is", at);
    let beside = "";
    for (let n = 0; n < 12 && !/Beside/i.test(beside); n++) {
      const k = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"][n % 4];
      await page.keyboard.down(k); await page.waitForTimeout(220 + 50 * n); await page.keyboard.up(k); await page.waitForTimeout(200);
      beside = await said();
    }
    chk(/Beside/i.test(beside), "walking, the room says what is beside", beside);

    /* no caption over the room (release 396, the owner, December 10, 2026): the words the room says are in the live regions alone */
    const cap = await page.evaluate(() => { const st = document.getElementById("quarters-status"), room = document.querySelector(".qworld"), live = room && room.parentElement.querySelector("[aria-live]"); const words = [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && e.getClientRects().length && !e.closest(".visually-hidden") && /Beside the/.test(e.textContent)).length; return { caption: !!document.querySelector("[data-quarters-caption]"), shown: words, live: live ? live.textContent : "", liveHidden: !!live && live.classList.contains("visually-hidden"), statusRole: st.getAttribute("role"), statusLive: st.getAttribute("aria-live"), statusHidden: st.classList.contains("visually-hidden") }; });
    chk(!cap.caption && cap.shown === 0 && cap.live === beside && cap.liveHidden, "no caption shows what the room said; the same words are in the room's visually hidden live region", JSON.stringify(cap));
    chk(cap.statusRole === "status" && cap.statusLive === "polite" && cap.statusHidden, "the page's own words (#quarters-status) stay a polite live region for a screen reader");

    /* More: a button that says it opens a menu, with the rest of the page's controls as named rows */
    const moreBtn = page.locator("#quarters-more"), moreMenu = page.locator("#quarters-more-menu");
    chk(await page.getByRole("button", { name: "More", exact: true }).count() === 1 && await moreBtn.getAttribute("aria-expanded") === "false" && await moreBtn.getAttribute("aria-controls") === "quarters-more-menu" && await moreMenu.getAttribute("aria-label") === "More", "More is a button that says it opens a menu named More, closed");
    await moreBtn.click();
    const rowsAll = await moreMenu.getByRole("button").evaluateAll((els) => els.filter((e) => e.getClientRects().length).map((e) => (e.getAttribute("aria-label") || e.textContent).trim()));
    chk(await moreBtn.getAttribute("aria-expanded") === "true" && JSON.stringify(rowsAll.slice(0, 7)) === JSON.stringify(["Arrange", "Look around", rowsAll[2], "Turn left", "Turn right", "List view", "How quarters work"]) && /^Room: /.test(rowsAll[2]), "its rows are named: Arrange, Look around, the room, Turn left, Turn right, List view, How quarters work", rowsAll.join(" | "));
    /* Arrange is a toggle row, off; pressed, it is on and the Cache row shows */
    const arrange = moreMenu.locator("[data-world-arrange]");
    chk(await arrange.count() === 1 && await arrange.getAttribute("aria-pressed") === "false", "Arrange is a toggle, off");
    await arrange.click();
    chk(await arrange.getAttribute("aria-pressed") === "true", "and on, once pressed");
    await moreBtn.click();
    const cache = page.locator("[data-world-cache]");
    chk(await cache.count() === 1 && await cache.isVisible() && await cache.getAttribute("aria-haspopup") === "dialog", "while arranging, the Cache is a row that says it opens a dialog");

    /* Escape, in order (plans/world-town.md, section 5): 1. a sheet or a menu closes, the focus back where it was; 2. a thing carried is put back; 3. the focus moves to Leave, and the page stays */
    await page.keyboard.press("Escape");
    chk(await moreMenu.isHidden() && await page.evaluate(() => document.activeElement && document.activeElement.id === "quarters-more"), "Escape, step 1: an open menu closes and the focus returns to More");
    await moreBtn.click();
    await cache.click();
    await page.waitForSelector("#qcache-title", { state: "visible", timeout: 3000 }).catch(() => {});
    const sheetOpen = await page.evaluate(() => !!document.querySelector(".qcache[open]"));
    await page.keyboard.press("Escape");
    chk(sheetOpen && await page.evaluate(() => !document.querySelector(".qcache[open]")) && await page.evaluate(() => location.pathname) === "/you/quarters/", "Escape, step 1: an open sheet (the Cache) closes");
    await moreBtn.click();
    await cache.click();
    await page.waitForSelector("[data-take]", { state: "visible", timeout: 3000 }).catch(() => {});
    await page.locator("[data-take]").first().click();
    await page.waitForTimeout(300);
    chk(/Took the .* out of the Cache/.test(await said()), "a thing is carried (taken out of the Cache)", await said());
    chk(await page.evaluate(() => !!document.querySelector("[data-world-set]") && !document.querySelector("[data-world-set]").hidden && !document.querySelector(".qworld").contains(document.querySelector("[data-world-set]"))), "the Turn, Set down and Put back buttons show while it is carried, outside the room's element");
    await page.keyboard.press("Escape");
    chk(/back in the Cache|Put the .* back/.test(await said()) && !(await onLeave()), "Escape, step 2: the thing carried is put back, and the focus does not move", await said());
    await page.keyboard.press("Escape");
    chk(await onLeave() && await page.evaluate(() => location.pathname) === "/you/quarters/", "Escape, step 3: the focus moves to Leave, and the page is still the quarters");
    await page.keyboard.press("Escape");
    chk(await onLeave() && await page.evaluate(() => location.pathname) === "/you/quarters/", "a further Escape changes nothing: it never leaves the page by itself");

    /* Look around: L, or its row in More, lists what is in the room with where each stands; choosing one walks there; Escape closes it */
    await page.focus(".qworld");
    await page.keyboard.press("l");
    const pick = page.locator("#quarters-pick");
    await pick.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
    const looks = await pick.getByRole("button").evaluateAll((els) => els.map((e) => e.textContent.trim()));
    chk(await pick.isVisible() && await pick.getAttribute("aria-label") === "Look around" && looks.length >= 2 && looks.every((t) => /^.+, (by the (north|south|east|west) wall|in the (north|south)-(east|west) corner|in the middle|on the (north|south|east|west) wall|on the desk)$/.test(t)), "L opens Look around: each thing in the room with where it stands", looks.join(" | "));
    await page.keyboard.press("Escape");
    chk(await pick.isHidden() && await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("qworld")), "Escape closes Look around and the focus goes back to the room");
    await moreBtn.click();
    await moreMenu.locator("[data-quarters-look-open]").click();
    await pick.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
    await page.keyboard.press("Escape");
    chk(await pick.isHidden() && await page.evaluate(() => document.activeElement && document.activeElement.id === "quarters-more"), "opened from More, Escape closes it and the focus returns to More");
    await page.focus(".qworld");
    await page.keyboard.press("l");
    await pick.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
    const target = looks.find((t) => /^Stove/i.test(t)) || looks[looks.length - 1];
    const before2 = await said();
    await pick.getByRole("button", { name: target, exact: true }).click();
    chk(await pick.isHidden(), "choosing a thing closes the menu");
    let there = "";
    for (let n = 0; n < 40 && !/^Beside the /.test(there); n++) { await page.waitForTimeout(250); there = await said(); }
    const name = target.split(",")[0].toLowerCase();
    chk(new RegExp(`Beside the ${name.replace(/[^a-z ]/g, ".")}`, "i").test(there) || /^Beside the /.test(there), "and the gorilla walks to the free square beside it, and the room says so", `${target} then ${before2} then ${there}`);

    /* Describe the room is the last row of the Room menu: a button a reader finds by name in the open menu, saying whether
       the description is shown, and pointing at it */
    await moreBtn.click();
    await moreMenu.locator("[data-quarters-room-open]").click();
    const menuEl = page.locator("#quarters-pick");
    chk(await menuEl.getAttribute("role") === "group" && await menuEl.getAttribute("aria-label") === "Room", "the Room row opens a group named Room");
    const dbtn = menuEl.getByRole("button", { name: "Describe the room", exact: true });
    const roomRows = await menuEl.getByRole("button").evaluateAll((els) => els.map((e) => e.textContent.trim()));
    chk(await dbtn.count() === 1 && roomRows[roomRows.length - 1] === "Describe the room", "in the open menu, Describe the room is a button and the last one", roomRows.join());
    chk(await dbtn.getAttribute("aria-expanded") === "false" && await dbtn.getAttribute("aria-controls") === "quarters-describe" && await page.locator("#quarters-describe").isHidden(), "Describe the room says it is closed, and names what it shows", await dbtn.getAttribute("aria-expanded"));
    await dbtn.click();
    chk(await dbtn.getAttribute("aria-expanded") === "true" && await page.locator("#quarters-describe").isVisible(), "and open, once pressed");
    await page.keyboard.press("Escape");
    await moreBtn.click();
    chk(await page.getByRole("button", { name: "Turn left", exact: true }).count() === 1 && await page.getByRole("button", { name: "Turn right", exact: true }).count() === 1 && await page.getByRole("button", { name: /^Room: / }).count() === 1, "the turn buttons and the Room row are named");
    await page.keyboard.press("Escape");
    /* a key pressed outside the room is not taken by it */
    /* a walk to a thing chosen in Look around may still be under way: wait for what the room says to hold still for a second */
    for (let still = 0, last = await said(), n = 0; still < 5 && n < 60; n++) { await page.waitForTimeout(200); const now = await said(); still = now === last ? still + 1 : 0; last = now; }
    const before = await said();
    await page.evaluate(() => document.querySelector(".qworld").blur());
    await page.keyboard.press("e"); await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(200);
    { const after = await said(); chk(after === before, "a key pressed outside the room is not taken by it", JSON.stringify([before, after])); }
  }

  /* R. Short counts (the declutter, December 9, 2026). The site writes
     a count as "4/15". A screen reader would say "4 slash 15", so each
     one is aria-hidden and has a twin, visually hidden, in full words
     ("4 of 15 minutes", util/short-count.js). The page is scanned for
     every visible text that is only a short count: each must sit in an
     aria-hidden element whose parent holds a visually hidden twin with
     "of" in it, whose numbers are the same. */
  console.log("\nR. a short count has its words for a screen reader");
  {
    const rctx = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    const rp = await rctx.newPage();
    const scan = () => rp.evaluate(() => {
      const out = { found: 0, bare: [] };
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const t = n.nodeValue.trim();
        const m = /^(\d[\d,]*)\/(\d[\d,]*)$/.exec(t);
        const el = n.parentElement;
        if (!m || !el || el.closest("script, style, template, [hidden], .visually-hidden") || !el.checkVisibility()) continue;
        out.found++;
        const hid = el.closest('[aria-hidden="true"]');
        const twin = hid && hid.parentElement ? [...hid.parentElement.querySelectorAll(".visually-hidden")].map((x) => x.textContent) : [];
        const said = twin.find((x) => new RegExp(`(^|[^\\d,])${m[1]} of ${m[2]}([^\\d,]|$)`).test(x));
        if (!said) out.bare.push(`${t} in ${el.className || el.tagName}`);
      }
      return out;
    });
    let total = 0;
    for (const path of ["/you/missions/", "/you/depot/", "/stats/#progress", "/you/quarters/", "/settings/after-a-run/"]) {
      await rp.goto(B + path, { waitUntil: "load" });
      await rp.waitForTimeout(1200);
      const r = await scan();
      total += r.found;
      chk(r.bare.length === 0, `${path}: every visible short count has its words for a screen reader (${r.found} found)`, r.bare.slice(0, 4).join(" | "));
    }
    chk(total >= 3, "the scan finds short counts to judge (a count that vanished would pass for nothing)", total);
    await rctx.close();
  }

  console.log("\nS. the green (the first place of the town)");
  {
    await page.evaluate(() => { try { localStorage.removeItem("gt:world-at"); } catch {} });
    await page.goto(B + "/town/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    const stage = page.locator(".qworld");
    chk(await stage.getAttribute("role") === "application" && await stage.getAttribute("aria-label") === "The green" && await page.locator('[role="application"]').count() === 1, "the green's stage alone is an application, named The green");
    const desc = await page.evaluate(() => { const id = document.querySelector(".qworld").getAttribute("aria-describedby"), d = id && document.getElementById(id); return d ? d.textContent : ""; });
    chk(/walk/.test(desc) && /Enter/.test(desc) && /L looks around/.test(desc), "its description says how to walk, Enter and L", desc);
    const arrive = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^The green\. Your quarters/.test(arrive) && /Enter goes in/.test(arrive), "arriving, the polite region names the place and the door beside the gorilla", arrive);
    /* the door into the quarters, and back out of the room's own door */
    await stage.focus();
    await Promise.all([page.waitForURL(/\/you\/quarters\/#inside$/, { timeout: 15000 }).catch(() => {}), page.keyboard.press("Enter")]);
    chk(/\/you\/quarters\/#inside$/.test(page.url()), "Enter at your lot's door opens your quarters, inside", page.url());
    await page.waitForSelector("[data-quarters-out]:not([hidden])", { timeout: 30000 }).catch(() => {});
    await Promise.all([page.waitForURL(/\/town\/$/, { timeout: 15000 }).catch(() => {}), page.locator("[data-quarters-out]").click()]);
    chk(/\/town\/$/.test(page.url()), "Step outside, having come in from the green, goes back to the green", page.url());
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    const back = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/Your quarters/.test(back), "the green opens at your lot's door again, and says so", back);
    /* Places */
    const pb = page.locator("#town-places-btn"), pm = page.locator("#town-places");
    chk(await page.getByRole("button", { name: "Places", exact: true }).count() === 1 && await pb.getAttribute("aria-expanded") === "false" && await pm.getAttribute("aria-label") === "Places", "Places is a button that says it opens a menu named Places, closed");
    await pb.click();
    const rows = await pm.locator(".more-menu__item").allTextContents();
    chk(rows.length <= 6 && JSON.stringify(rows.map((r) => r.trim())) === JSON.stringify(["Your quarters", "The green", "Supply Depot", "Guerilla Central", "The Cache", "Trading Post"]), "its rows, at most six: Your quarters, The green, Supply Depot, Guerilla Central, The Cache, Trading Post", rows.join(" | "));
    const letter = async (k) => { await page.keyboard.press(k); return page.evaluate(() => document.activeElement.textContent.trim()); };
    const g1 = await letter("g"), g2 = await letter("g"), c1 = await letter("c");
    chk(g1 === "The green" && g2 === "Guerilla Central" && c1 === "The Cache", "a letter moves to the next row it begins (a leading The or Your aside): G to the green, G again to Guerilla Central, C to the Cache", `${g1}, ${g2}, ${c1}`);
    await page.keyboard.press("Escape");
    chk(await pm.isHidden() && await page.evaluate(() => document.activeElement && document.activeElement.id === "town-places-btn"), "Escape closes Places and the focus returns to it");
    /* Look around */
    await stage.focus();
    await page.keyboard.press("l");
    const look = await page.locator("[data-town-pick] .more-menu__item").allTextContents();
    chk(look.length >= 6 && look.some((x) => /^Supply Depot, to the /.test(x)) && look.some((x) => /^Your quarters, beside you$/.test(x)), "L opens Look around: each spot, with the way to it from the gorilla", look.join(" | "));
    await page.keyboard.press("Escape");
    /* the stall, true in each build */
    await pb.click();
    await pm.locator('[data-place="trading-post"]').click();
    await page.waitForTimeout(600);
    const stall = await page.evaluate(() => ({ url: location.pathname, said: document.getElementById("town-status").textContent }));
    if (process.env.GT_ACCOUNTS === "1") chk(stall.url === "/town/trading-post/", "with accounts, Trading Post in Places enters the Trading Post's hall", stall.url);
    else chk(stall.url === "/town/" && stall.said === "Trading Post. Trading needs an account, which this site does not offer.", "without accounts, Trading Post in Places goes to the shuttered stall, and its sign is read", JSON.stringify(stall));
  }

  console.log("\nT. the Supply Depot's hall (phase 4)");
  {
    await page.goto(B + "/town/depot/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    const stage = page.locator(".qworld");
    chk(await stage.getAttribute("aria-label") === "Supply Depot" && await page.locator('[role="application"]').count() === 1, "the hall's stage alone is an application, named Supply Depot");
    const arrive = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^Supply Depot: 19 stands, the counter, and the showroom\. Door to the green\. Enter goes out\.$/.test(arrive), "arriving, the polite region names the hall, what it holds, and the door beside the gorilla", arrive);
    /* Look around lists the stands, the counter and the showroom's things */
    await stage.focus();
    await page.keyboard.press("l");
    const look = (await page.locator("[data-town-pick] .more-menu__item").allTextContents()).map((x) => x.trim());
    chk(look.length >= 40 && look[0] === "Door to the green, beside you" && look.some((x) => /^Head, to the /.test(x)) && look.some((x) => /^Kinds and styles, to the /.test(x)) && look.some((x) => /^Counter, to the /.test(x)), "L opens Look around: the door, the counter, each stand and each thing of the showroom, with the way to it", `${look.length}: ${look.slice(0, 4).join(" | ")}`);
    await page.locator('[data-look="head"]').click();
    await page.waitForFunction(() => /^Head\. \d+ on sale\. Enter opens it\.$/.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    const atHead = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^Head\. \d+ on sale\. Enter opens it\.$/.test(atHead), "walking up to a stand, the polite region says its name and how many things it has on sale", atHead);
    /* Enter opens the one sheet on the stand's stock; a card shows the item with Back; Back returns to the card; Escape closes */
    await page.keyboard.press("Enter");
    await page.waitForSelector("#item-sheet[open]", { timeout: 15000 }).catch(() => {});
    const sheet = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.id, cards: document.querySelectorAll("[data-stock-item]").length, search: document.querySelector("[data-stock-search]").getAttribute("aria-label"), grade: document.querySelector("label[for=stock-grade]") && document.querySelector("label[for=stock-grade]").textContent.trim() }));
    chk(sheet.title === "Head" && sheet.focus === "item-sheet-title" && sheet.cards > 0 && sheet.search === "Find by name" && sheet.grade.startsWith("Grade"), "Enter opens the sheet on the stand's cards, the focus on its title, with a search field and a labeled Grade filter", JSON.stringify(sheet));
    const first = page.locator("[data-stock-item]").first(), key = await first.getAttribute("data-stock-item");
    await first.focus(); await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
    const item = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, back: !document.querySelector("[data-item-back]").hidden, dialogs: document.querySelectorAll("dialog[open]").length }));
    chk(item.title !== "Head" && item.back && item.dialogs === 1, "a card shows the item in the same sheet, with Back, and no second sheet opens", JSON.stringify(item));
    await page.locator("[data-item-back]").click();
    const again = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.dataset.stockItem }));
    chk(again.title === "Head" && again.focus === key, "Back returns to the stand's cards, the focus on the card pressed", JSON.stringify(again));
    await page.keyboard.press("Escape");
    const closed = await page.evaluate(() => ({ open: !!document.querySelector("dialog[open]"), stage: !!(document.activeElement && document.activeElement.classList.contains("qworld")) }));
    chk(!closed.open && closed.stage, "Escape closes the sheet, and the focus returns to the stage", JSON.stringify(closed));
    /* a thing of the showroom: its name, grade and price, and Enter opens it alone */
    await page.keyboard.press("l");
    await page.locator('[data-look="show-0"]').click();
    await page.waitForFunction(() => /Enter opens it\.$/.test(document.getElementById("town-status").textContent) && !/^Head/.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    const show = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^[A-Z][^.]*\. (Standard|Rare|Unique)\. ([\d,]+ coins|Yours already)\. Enter opens it\.$/.test(show), "walking up to a thing of the showroom says its name, its grade and its price", show);
    await page.keyboard.press("Enter");
    await page.waitForSelector("#item-sheet[open]", { timeout: 15000 }).catch(() => {});
    const alone = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, back: !document.querySelector("[data-item-back]").hidden }));
    chk(show.startsWith(alone.title + ".") && !alone.back, "Enter opens that thing's view, with no stand behind it", JSON.stringify(alone));
    await page.keyboard.press("Escape");
  }

  console.log("\nU. Guerilla Central (phase 5a)");
  {
    /* the green's door to Central enters it on the same page, and Back returns to the green at that door */
    await page.goto(B + "/town/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    await page.evaluate(() => { window.__samePage = 1; });
    await page.locator("#town-places-btn").click();
    await page.locator('#town-places [data-place="central"]').click();
    await page.waitForFunction(() => document.documentElement.dataset.townPlace === "central" && document.querySelector(".qworld[data-world-drawn]"), null, { timeout: 30000 }).catch(() => {});
    const inside = await page.evaluate(() => ({ same: window.__samePage === 1, path: location.pathname, title: document.title, said: document.getElementById("town-status").textContent }));
    chk(inside.same && inside.path === "/town/central/" && /^Guerilla Central \|/.test(inside.title) && /^Guerilla Central: the mission board and the map room\. Door to the green\. Enter goes out\.$/.test(inside.said), "Guerilla Central in Places enters it on the same page, with its address and title, and the polite region names it and the door", JSON.stringify(inside));
    await page.goBack();
    await page.waitForFunction(() => document.documentElement.dataset.townPlace === "green" && document.querySelector(".qworld[data-world-drawn]"), null, { timeout: 30000 }).catch(() => {});
    const out = await page.evaluate(() => ({ same: window.__samePage === 1, path: location.pathname, said: document.getElementById("town-status").textContent }));
    chk(out.same && out.path === "/town/" && /Guerilla Central/.test(out.said), "Back returns to the green at Central's door, and says so", JSON.stringify(out));

    await page.goto(B + "/town/central/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    const stage = page.locator(".qworld");
    chk(await stage.getAttribute("aria-label") === "Guerilla Central" && await page.locator('[role="application"]').count() === 1, "Central's stage alone is an application, named Guerilla Central");
    await stage.focus();
    await page.keyboard.press("l");
    const look = (await page.locator("[data-town-pick] .more-menu__item").allTextContents()).map((x) => x.trim());
    chk(look.length === 3 && look[0] === "Door to the green, beside you" && /^Mission board, to the /.test(look[1]) && /^Map room, to the /.test(look[2]), "L opens Look around: the door, the mission board and the map room, with the way to each", look.join(" | "));
    await page.locator('[data-look="board"]').click();
    await page.waitForFunction(() => /^Mission board\./.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    const board = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^Mission board\. (Today: [A-Z][^]*\.( \d+ of \d+ done\.)?|Today's mission is done\.) Enter opens Missions\.$/.test(board), "walking up to the board says today's mission in a sentence", board);
    await page.keyboard.press("Enter");
    await page.waitForSelector("#item-sheet[open] [data-missions]", { timeout: 15000 }).catch(() => {});
    await page.waitForFunction(() => document.querySelector('#item-sheet [data-missions-tasks="daily"] > li'), null, { timeout: 15000 }).catch(() => {});
    const sheet = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.id, dialogs: document.querySelectorAll("dialog[open]").length, today: document.querySelectorAll('#item-sheet [data-missions-tasks="daily"] > li a[href]').length, heads: [...document.querySelectorAll("#item-sheet [data-missions] h2")].filter((h) => h.offsetParent).map((h) => h.textContent.trim()) }));
    chk(sheet.title === "Missions" && sheet.focus === "item-sheet-title" && sheet.dialogs === 1 && sheet.today > 0 && sheet.heads.includes("Today") && sheet.heads.some((h) => /^This week.s campaign$/.test(h)), "Enter opens the one sheet on Missions, the focus on its title: today's tasks, each a link to where it is done, and the campaign", JSON.stringify(sheet));
    await page.keyboard.press("Escape");
    const closed = await page.evaluate(() => ({ open: !!document.querySelector("dialog[open]"), stage: !!(document.activeElement && document.activeElement.classList.contains("qworld")) }));
    chk(!closed.open && closed.stage, "Escape closes the sheet, and the focus returns to the stage", JSON.stringify(closed));
    await page.keyboard.press("l");
    await page.locator('[data-look="map"]').click();
    await page.waitForFunction(() => /^Map room\./.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    const map = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^Map room\. (This week's campaign|Operation [A-Z][a-z ]+): (all seven|\d of 7) days done\. Enter opens it\.$/.test(map), "walking up to the map room says the week's campaign and the days done", map);
    await page.keyboard.press("Enter");
    await page.waitForSelector("#item-sheet[open]", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const room = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, heads: [...document.querySelectorAll("#item-sheet [data-missions] h2")].filter((h) => h.offsetParent).map((h) => h.textContent.trim()), challenges: [...document.querySelectorAll("#item-sheet a[href='/challenges/']")].filter((a) => a.offsetParent).length }));
    chk(room.title === "Map room" && room.heads.length === 1 && /^This week.s campaign$/.test(room.heads[0]) && room.challenges === 1, "Enter opens the sheet on the week's campaign alone, with a link to the challenges", JSON.stringify(room));
    await page.keyboard.press("Escape");
  }

  console.log("\nV. the Cache (phase 5b)");
  {
    /* the green's door to the Cache enters it on the same page, and Back returns to the green at that door */
    await page.goto(B + "/town/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    await page.evaluate(() => { window.__samePage = 1; });
    await page.locator("#town-places-btn").click();
    await page.locator('#town-places [data-place="cache"]').click();
    await page.waitForFunction(() => document.documentElement.dataset.townPlace === "cache" && document.querySelector(".qworld[data-world-drawn]"), null, { timeout: 30000 }).catch(() => {});
    const inside = await page.evaluate(() => ({ same: window.__samePage === 1, path: location.pathname, title: document.title, said: document.getElementById("town-status").textContent }));
    chk(inside.same && inside.path === "/town/cache/" && /^The Cache \|/.test(inside.title) && inside.said === "The Cache: your gear, keyboards, and things for your quarters. Door to the green. Enter goes out.", "The Cache in Places enters it on the same page, with its address and title, and the polite region names it and the door", JSON.stringify(inside));
    await page.goBack();
    await page.waitForFunction(() => document.documentElement.dataset.townPlace === "green" && document.querySelector(".qworld[data-world-drawn]"), null, { timeout: 30000 }).catch(() => {});
    const out = await page.evaluate(() => ({ same: window.__samePage === 1, path: location.pathname, said: document.getElementById("town-status").textContent }));
    chk(out.same && out.path === "/town/" && /The Cache/.test(out.said), "Back returns to the green at the Cache's door, and says so", JSON.stringify(out));

    await page.goto(B + "/town/cache/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    const stage = page.locator(".qworld");
    chk(await stage.getAttribute("aria-label") === "The Cache" && await page.locator('[role="application"]').count() === 1, "the Cache's stage alone is an application, named The Cache");
    await stage.focus();
    await page.keyboard.press("l");
    const look = (await page.locator("[data-town-pick] .more-menu__item").allTextContents()).map((x) => x.trim());
    chk(look.length >= 4 && look[0] === "Door to the green, beside you" && ["Gear", "Keyboards", "Quarters"].every((n) => look.some((x) => x.startsWith(`${n}, to the `))), "L opens Look around: the door and the Cache's three parts, Gear, Keyboards, and Quarters, with the way to each", look.join(" | "));
    await page.locator('[data-look="gear"]').click();
    await page.waitForFunction(() => /^Gear\./.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    const gear = await page.evaluate(() => document.getElementById("town-status").textContent);
    chk(/^Gear\. (\d[\d,]* owned|Nothing yet)\. Enter opens it\.$/.test(gear), "walking up to a part says its name and how many things of yours it holds", gear);
    await page.keyboard.press("Enter");
    await page.waitForSelector("#item-sheet[open] [data-cache]", { timeout: 15000 }).catch(() => {});
    const sheet = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.id, dialogs: document.querySelectorAll("dialog[open]").length, sheets: document.querySelectorAll("#item-sheet").length, part: (document.querySelector('#item-sheet [data-part][aria-pressed="true"]') || {}).dataset?.part }));
    chk(sheet.title === "Your cache" && sheet.focus === "item-sheet-title" && sheet.dialogs === 1 && sheet.sheets === 1 && sheet.part === "you", "Enter opens the one sheet on your cache at its part, the focus on its title, and no second sheet on the page", JSON.stringify(sheet));
    await page.keyboard.press("Escape");
    const closed = await page.evaluate(() => ({ open: !!document.querySelector("dialog[open]"), stage: !!(document.activeElement && document.activeElement.classList.contains("qworld")) }));
    chk(!closed.open && closed.stage, "Escape closes the sheet, and the focus returns to the stage", JSON.stringify(closed));
    await page.keyboard.press("l");
    await page.locator('[data-look="keyboards"]').click();
    await page.waitForFunction(() => /^Keyboards\./.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
    await page.keyboard.press("Enter");
    await page.waitForSelector("#item-sheet[open] [data-cache]", { timeout: 15000 }).catch(() => {});
    const kb = await page.evaluate(() => (document.querySelector('#item-sheet [data-part][aria-pressed="true"]') || {}).dataset?.part);
    chk(kb === "keyboards", "the keyboard shelf opens the sheet at Keyboards", kb);
    await page.keyboard.press("Escape");
  }

  console.log("\nW. the Trading Post (phase 5b)");
  {
    /* with accounts, a hall whose counter opens the Trading Post; without, the green at the shuttered stall, whose sign says why */
    await page.goto(B + "/town/trading-post/", { waitUntil: "load" });
    await page.waitForSelector(".qworld[data-world-drawn]", { timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.dataset.townReady === "1", null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(300);
    const at = await page.evaluate(() => ({ place: document.documentElement.dataset.townPlace, label: document.querySelector(".qworld").getAttribute("aria-label"), said: document.getElementById("town-status").textContent }));
    if (process.env.GT_ACCOUNTS === "1") {
      chk(at.place === "trading-post" && at.label === "Trading Post" && at.said === "Trading Post: the counter. Door to the green. Enter goes out.", "with accounts, /town/trading-post/ opens the hall, its stage named Trading Post, and the polite region names it and the door", JSON.stringify(at));
      await page.locator(".qworld").focus();
      await page.keyboard.press("l");
      await page.locator('[data-look="counter"]').click();
      await page.waitForFunction(() => /^Counter\./.test(document.getElementById("town-status").textContent), null, { timeout: 30000 }).catch(() => {});
      chk(await page.evaluate(() => document.getElementById("town-status").textContent) === "Counter. Enter opens the Trading Post.", "walking up to the counter says it opens the Trading Post");
      await page.keyboard.press("Enter");
      await page.waitForSelector("#item-sheet[open] [data-trading]", { timeout: 15000 }).catch(() => {});
      const sh = await page.evaluate(() => ({ title: document.getElementById("item-sheet-title").textContent, focus: document.activeElement && document.activeElement.id, signIn: !!document.querySelector("#item-sheet #account-signed-out:not([hidden]) a[href='/you/account/']") }));
      chk(sh.title === "Trading Post" && sh.focus === "item-sheet-title" && sh.signIn, "Enter opens the one sheet on the Trading Post, the focus on its title; signed out, its one Sign in row", JSON.stringify(sh));
      await page.keyboard.press("Escape");
    } else {
      chk(at.place === "green" && at.label === "The green" && at.said === "Trading Post. Trading needs an account, which this site does not offer.", "without accounts, /town/trading-post/ opens the green at the shuttered stall, and its sign is read", JSON.stringify(at));
    }
  }

  console.log("\nT. a text's own page, for a screen reader");
  {
    const tctx = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    const tp = await tctx.newPage();
    await tp.goto(B + "/license/", { waitUntil: "load" });
    await tp.evaluate(() => { localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")); });
    const { seedTexts, openText } = await import("./lib/texts-pages.mjs");
    const ps = (w) => Array.from({ length: 7 }, (_, i) => `${w} one two three ${i}.`);
    await seedTexts(tp, [{ id: "c_sr", title: "Reader text", chapters: [{ title: "First", paragraphs: ps("A") }, { title: "Second", paragraphs: ps("B") }] }]);
    await tp.evaluate(async () => {
      const { updateActive } = await import("/assets/js/profiles.js");
      const at = "2026-12-10T09:00:00.000Z";
      updateActive((p) => { p.bookProgress = { ["custom:c_sr"]: { typed: Object.fromEntries([...Array.from({ length: 7 }, (_, i) => `0:p${i}`), "1:p0", "1:p1"].map((k) => [k, { wpm: 40, acc: 99, at }])), lastChapter: 0, lastPage: 0 } }; return p; });
    });
    await openText(tp, B, "c_sr");
    const t = await tp.evaluate(() => ({
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
      mains: document.querySelectorAll("main").length,
      more: { name: document.getElementById("tp-more").getAttribute("aria-label"), exp: document.getElementById("tp-more").getAttribute("aria-expanded"), ctl: document.getElementById("tp-more").getAttribute("aria-controls") },
      sw: { role: document.getElementById("tp-lesson").getAttribute("role"), checked: document.getElementById("tp-lesson").getAttribute("aria-checked"), by: document.getElementById("tp-lesson").getAttribute("aria-describedby"), label: document.getElementById("tp-lesson").textContent.trim() },
      swDesc: document.getElementById("tp-lesson-sub").textContent.trim(),
      bars: [...document.querySelectorAll('[role="progressbar"]')].map((b) => ({ name: b.getAttribute("aria-label"), now: b.getAttribute("aria-valuenow"), text: b.getAttribute("aria-valuetext") })),
      cards: [...document.querySelectorAll("#tp-typing .work-typing__card")].map((c) => ({ dt: c.querySelector("dt").textContent, tip: c.getAttribute("data-tip"), said: [...c.querySelectorAll(".visually-hidden")].map((x) => x.textContent).join(" ") })),
      line: document.getElementById("tp-line").textContent.replace(/\s+/g, " ").trim(),
      lineHidden: !!document.querySelector('#tp-line [aria-hidden="true"]'),
      unnamedLinks: [...document.querySelectorAll("#tp-rows a")].filter((a) => !a.textContent.trim()).length,
      check: document.querySelector("#tp-rows .tp-row__done")?.textContent.trim(),
      checkSvgHidden: document.querySelector("#tp-rows .tp-row__done svg")?.getAttribute("aria-hidden"),
      current: document.querySelectorAll('#tp-rows a[aria-current="true"]').length,
    }));
    chk(t.h1.length === 1 && t.h1[0] === "Reader text" && t.mains === 1, "T. one heading, the text's title, in one main", JSON.stringify(t.h1));
    chk(t.more.name === "More" && t.more.exp === "false" && t.more.ctl === "tp-menu", "T. More is named, closed, and says what it controls", JSON.stringify(t.more));
    chk(t.sw.role === "switch" && t.sw.checked === "false" && t.sw.by === "tp-lesson-sub" && /^Save as lesson/.test(t.sw.label) && /Lessons/.test(t.swDesc), "T. Save as lesson is a switch, off, described by its line", JSON.stringify(t.sw));
    chk(t.bars.length >= 2 && t.bars.every((b) => b.name && b.now !== null && b.text), "T. every progress bar has a name, a value and its words", JSON.stringify(t.bars));
    chk(t.cards.length === 4 && t.cards.every((c) => c.tip && c.said.includes(c.tip)), "T. each of the four numbers has its tooltip as words for a screen reader too", JSON.stringify(t.cards.map((c) => c.dt)));
    chk(/Chapter (\d)\/2\1 of 2/.test(t.line) && t.lineHidden, "T. the place reads \"n of 2\" to a screen reader, and n/2 to the eye", t.line);
    chk(t.unnamedLinks === 0, "T. every row of the contents is a named link");
    chk(t.check === "Typed" && t.checkSvgHidden === "true", "T. a check says Typed, and its picture is hidden", JSON.stringify([t.check, t.checkSvgHidden]));
    chk(t.current === 1, "T. one row is the current one (aria-current)");
    await tctx.close();
  }

  chk(errors.length === 0, "no script errors on the way", errors.slice(0, 3).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
