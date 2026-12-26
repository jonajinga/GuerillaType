#!/usr/bin/env node
/* check-small-settings: the small settings of 1 November 2026
   (plans/options.md, section 1) do what Settings says they do.

     A. Caps Lock warning: on by default, a status line above the text
        that shows while Caps Lock is on, before a run and during one,
        hides when it goes off, stays empty when turned off, and moves
        nothing.
     B. Readout style: text, bar and corner each render (the bars fill,
        the corner sits at the right end of the line) and none changes
        the height of the line above the text or moves the text.
     C. Recent average: the last runs in the same mode, up to ten,
        beside the timer; nothing when the mode has no run.
     D. Reset settings, behind its confirmation, puts the settings back
        and keeps the runs, presets, result tags and the layout.
     E. Export settings and Import settings round-trip, and a profile
        backup is refused with a sentence that says what to do.
     F. Pace cursor: last run, today's average and the best on a tag
        each set the right target; best and tag leave out a run that set
        no best, and best on a test races that setup's personal best;
        Repeat, with its switch on, races the
        try just finished, once, and with it off does nothing.
     G. How the text looks: smooth line scrolling, the current word,
        flipped colors, colorful words, the typed-letter effects and all
        lines on word tests each apply; colorful words reach 4.5:1 on
        the page and on the current word's band in every theme; reduced
        motion stops the motion; and none of them shifts the layout,
        loading or typing, Settings keeping the first paint told.
     H. On-screen keyboard: next lights the next key and names its
        finger, react lights each pressed key for a moment, static
        lights nothing; the size draws it narrower, from the first paint
        with no layout shift, and stays on the device (sync leaves it).

   Each setting is written the way Settings writes it (profiles.js
   updateActive), and every page load is a real one, so a value that
   shows came back out of the profile.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-small-settings.mjs
          (npm run small-settings; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { confirmOk as pressOk } from "./lib/confirm-ok.mjs";

const BASE = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
const tmp = mkdtempSync(join(tmpdir(), "gt-small-settings-"));

/* A fresh browser: no profile at all, so every default is the site's. */
async function fresh() {
  await page.goto(BASE + "/privacy/");
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, settings = {}, extra = null) {
  if (!page.url().startsWith(BASE)) await page.goto(BASE + "/privacy/");
  await page.evaluate(async ([p, s, x]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => {
      prof.preferences = prof.preferences || {};
      prof.settings = prof.settings || {};
      Object.assign(prof.preferences, p);
      Object.assign(prof.settings, s);
      if (x) Object.assign(prof, x);
      return prof;
    });
  }, [prefs, settings, extra]);
}
const profile = () => page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
async function openPractice(url = "/practice/?mode=words&words=30") {
  await page.goto(BASE + url);
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
}
const textTop = () => page.evaluate(() => Math.round(document.getElementById("tt-text").getBoundingClientRect().top));
const rowBox = () => page.evaluate(() => { const r = document.querySelector(".tt-live-row").getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), right: Math.round(r.right) }; });
/* Layout shifts, as the browser reports them, from here on. */
async function watchShifts() {
  await page.evaluate(() => {
    window.__ls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: false });
  });
}
const shifts = () => page.evaluate(() => window.__ls || 0);
/* A key event that says whether Caps Lock is on, as a real key does. */
const capsKey = (type, on) => page.evaluate(([t, o]) => {
  document.dispatchEvent(new KeyboardEvent(t, { key: "Shift", code: "ShiftLeft", modifierCapsLock: o, bubbles: true, cancelable: true }));
}, [type, on]);
const capsText = () => page.evaluate(() => document.getElementById("tt-caps").textContent.trim());
/* A run record the way session-recorder.js writes one. */
const run = (mode, wpm, acc, extra = {}) => ({ id: "s_" + Math.random().toString(36).slice(2, 10), at: new Date(Date.now() - 60000).toISOString(), mode, wpm, acc, raw: wpm, cons: 80, chars: 100, correctChars: 95, errors: 5, suspect: false, ...extra });
async function confirmOk() {
  await page.waitForSelector("#confirm-modal[open] [data-ok]");
  await pressOk(page, "#confirm-modal [data-ok]");
}
async function settingsReady() {
  await page.waitForFunction(() => (document.getElementById("pref-maxLineWidth-out") || {}).textContent, null, { timeout: 10000 }).catch(() => {});
}

/* ---- A. Caps Lock warning ---- */
console.log("A. Caps Lock warning");
{
  await fresh();
  chk(await page.evaluate(async () => (await import("/assets/js/profiles.js")).newProfile().preferences.capsLockWarning === true), "A. on by default for a new profile");
  await openPractice();
  const el = await page.evaluate(() => { const e = document.getElementById("tt-caps"); return { role: e.getAttribute("role"), empty: e.textContent.trim() === "", inRow: !!e.closest(".tt-live-row") }; });
  chk(el.role === "status" && el.empty && el.inRow, "A. an empty status line in the line above the text", JSON.stringify(el));
  await watchShifts();
  const top0 = await textTop();
  await capsKey("keydown", true);
  chk(await capsText() === "Caps Lock is on", "A. shows before a run while Caps Lock is on", await capsText());
  const vis = await page.evaluate(() => { const e = document.getElementById("tt-caps"); const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== "none" && r.width > 0 && r.height > 0; });
  chk(vis, "A. and can be seen");
  await capsKey("keyup", false);
  chk(await capsText() === "", "A. hides when Caps Lock goes off");
  await page.keyboard.type("th", { delay: 30 });
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "running");
  await capsKey("keydown", true);
  chk(await capsText() === "Caps Lock is on", "A. shows during a run too");
  await capsKey("keydown", false);
  chk(await capsText() === "", "A. and hides again");
  chk(await textTop() === top0 && (await shifts()) === 0, "A. the text never moved", `${top0} -> ${await textTop()}, shift ${await shifts()}`);
  await setPrefs({ capsLockWarning: false });
  await openPractice();
  await capsKey("keydown", true);
  chk(await capsText() === "", "A. turned off in Settings, nothing shows");
  await page.goto(BASE + "/settings/");
  await settingsReady();
  chk(await page.evaluate(() => document.getElementById("pref-capsLockWarning").checked === false), "A. the Settings switch shows it off");
  await setPrefs({ capsLockWarning: true });
}

/* ---- B. Readout style ---- */
console.log("B. Readout style");
{
  await fresh();
  await setPrefs({ showLiveAccuracy: true, timerStyle: "both" }, {});
  await page.evaluate(async () => (await import("/assets/js/profiles.js")).setLiveSpeed(true));
  let base = null;
  for (const style of ["text", "bar", "corner"]) {
    await setPrefs({ liveStyle: style });
    await openPractice("/practice/?mode=time&duration=30");
    await watchShifts();
    const top0 = await textTop();
    const row0 = await rowBox();
    await page.keyboard.type(await page.evaluate(() => window.__tt.target.slice(0, 14)), { delay: 40 });
    await page.waitForTimeout(700);
    const st = await page.evaluate(() => {
      const live = document.getElementById("tt-live");
      const bars = Array.from(live.querySelectorAll(".live-stats__bar")).map((b) => getComputedStyle(b).display !== "none" && b.getBoundingClientRect().width > 0);
      const fill = (k) => Number(getComputedStyle(live.querySelector(`.live-stats__metric--${k}`)).getPropertyValue("--fill")) || 0;
      const r = live.getBoundingClientRect();
      return { style: live.dataset.style, bars, time: fill("time"), wpm: fill("wpm"), acc: fill("acc"), pos: getComputedStyle(live).position, right: Math.round(Math.max(...Array.from(live.querySelectorAll(".live-stats__metric")).filter((m) => getComputedStyle(m).display !== "none").map((m) => m.getBoundingClientRect().right))), left: Math.round(r.left), liveRight: Math.round(r.right), acts: (() => { const a = document.querySelector(".tt-live-row .tt-live-acts"); if (!a || getComputedStyle(a).display === "none") return null; const b = [...a.children].filter((c) => getComputedStyle(c).display !== "none").map((c) => c.getBoundingClientRect()); return b.length ? Math.round(Math.min(...b.map((x) => x.left))) : null; })(), vis: getComputedStyle(live).visibility, size: parseFloat(getComputedStyle(live.querySelector(".live-stats__value")).fontSize) };
    });
    const row1 = await rowBox();
    chk(st.style === style && st.vis === "visible", `B. ${style}: the row takes the style and shows during the run`, JSON.stringify(st));
    if (style === "text") {
      chk(st.bars.every((b) => !b), "B. text: no bars");
      base = { h: row0.h, size: st.size };
    }
    if (style === "bar") {
      chk(st.bars.length === 3 && st.bars.every(Boolean), "B. bar: the time, speed, and accuracy bars show", JSON.stringify(st.bars));
      chk(st.time > 0 && st.time < 1 && st.wpm > 0 && st.acc > 0.5, "B. bar: the bars fill (time, speed, accuracy)", `${st.time} ${st.wpm} ${st.acc}`);
    }
    if (style === "corner") {
      /* The line's right end is the row's, or, since release 80 put the
         run's Restart, Pause, End test and sound in this line, the left
         of those buttons: the numbers end at the readouts' own right
         edge, and nothing but the buttons comes after them. */
      const end = st.acts == null ? row1.right : st.acts;
      chk(st.pos !== "absolute" && Math.abs(st.right - st.liveRight) <= 2 && st.liveRight <= end + 2 && end - st.liveRight <= 24, "B. corner: the numbers sit at the right end of the line, in its flow", `${st.right} (readouts end ${st.liveRight}) vs ${end} (row ${row1.right}, buttons from ${st.acts})`);
      chk(base && st.size < base.size, "B. corner: and are smaller than in text", `${st.size} vs ${base && base.size}`);
    }
    chk(row0.h === row1.h && (!base || row1.h === base.h), `B. ${style}: the line above the text keeps its height`, `${row0.h} -> ${row1.h}`);
    chk(await textTop() === top0 && (await shifts()) < 0.001, `B. ${style}: the text never moved`, `${top0} -> ${await textTop()}, shift ${await shifts()}`);
    await page.keyboard.press("Escape");
  }
  await setPrefs({ liveStyle: "text" });
}

/* ---- C. Recent average ---- */
console.log("C. Recent average");
{
  await fresh();
  const runs = [];
  for (let i = 0; i < 12; i++) runs.push(run("words", 40 + i * 2, 90 + (i % 3)));
  runs.push(run("time", 99, 99));
  await setPrefs({ showAverage: "both" }, {}, { sessions: runs });
  await openPractice("/practice/?mode=words&words=25");
  const ten = runs.filter((r) => r.mode === "words").slice(0, 10);
  /* A speed to two places, rounded once (release 257). */
  const wpm = (Math.round(Math.round(ten.reduce((a, r) => a + r.wpm, 0) / 10 * 100 * 1e6) / 1e6) / 100).toFixed(2);
  /* Accuracy is shown rounded down everywhere (release 241, util/number-look.js). */
  const acc = Math.floor(ten.reduce((a, r) => a + r.acc, 0) / 10 + 1e-6);
  const read = () => page.evaluate(() => { const l = document.getElementById("tt-live"); return { show: l.dataset.showAvg, empty: l.dataset.avgEmpty, v: l.querySelector("[data-live='avg']").textContent, l: l.querySelector("[data-live-label='avg']").textContent }; });
  let r = await read();
  chk(r.show === "true" && r.v === `${wpm} wpm · ${acc}%` && r.l === "last 10", "C. both: the last ten word tests, speed and accuracy, as one readout", JSON.stringify(r) + ` want ${wpm} wpm · ${acc}%`);
  await page.keyboard.type("a", { delay: 30 });
  await page.waitForTimeout(200);
  const shown = await page.evaluate(() => { const m = document.querySelector("#tt-live .live-stats__metric--avg"); return getComputedStyle(m).display !== "none" && getComputedStyle(m).visibility === "visible"; });
  chk(shown, "C. it shows beside the timer during the run");
  await page.keyboard.press("Escape");
  await setPrefs({ showAverage: "speed" });
  await openPractice("/practice/?mode=time&duration=15");
  r = await read();
  chk(r.v === "99.00 wpm" && r.l === "last run", "C. speed, in a mode with one run: that run, said as one", JSON.stringify(r));
  await setPrefs({ showAverage: "acc" });
  await openPractice("/practice/?mode=zen");
  r = await read();
  const hidden = await page.evaluate(() => getComputedStyle(document.querySelector("#tt-live .live-stats__metric--avg")).visibility === "hidden");
  chk(hidden && r.empty === "true", "C. a mode with no runs shows nothing (its room is kept, unseen)", JSON.stringify(r));
  await setPrefs({ showAverage: "off" });
  await openPractice("/practice/?mode=words&words=25");
  chk((await read()).show === "false", "C. off shows nothing");
}

/* ---- D. Reset settings ---- */
console.log("D. Reset settings");
{
  await fresh();
  const runs = [run("words", 50, 95), run("time", 60, 97)];
  await setPrefs(
    { liveStyle: "bar", showAverage: "both", capsLockWarning: false, timerStyle: "off", paceCaret: "custom", paceCaretWpm: 90, autoAdvance: { time: true, quote: true }, physicalKeyboard: true, layoutEmulate: true, customThemes: [{ id: "t1", name: "Mine", tokens: { "--bg-0": "#101010" } }] },
    { layout: "dvorak", caret: "block", language: "en-5k" },
    { sessions: runs, presets: { A: { at: new Date().toISOString(), practice: "time-30", auto: false, settings: { caret: "block" }, preferences: {} } }, tagDefs: { tired: { on: false, at: new Date().toISOString() } } },
  );
  await page.goto(BASE + "/settings/");
  await settingsReady();
  await page.click("#reset-settings");
  await page.waitForSelector("#confirm-modal[open]");
  await page.click("#confirm-modal [data-cancel]");
  await page.waitForTimeout(200);
  chk((await profile()).preferences.liveStyle === "bar", "D. Cancel changes nothing");
  await page.click("#reset-settings");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), confirmOk()]);
  await settingsReady();
  const p = await profile();
  const pr = p.preferences, se = p.settings;
  chk(pr.liveStyle === "text" && pr.showAverage === "off" && pr.capsLockWarning === true, "D. the new settings are back to their defaults", JSON.stringify([pr.liveStyle, pr.showAverage, pr.capsLockWarning]));
  chk(pr.timerStyle === null && pr.paceCaret === null && pr.paceCaretWpm === null, "D. a setting with no stored default is written as not chosen (null), so the reset syncs", JSON.stringify([pr.timerStyle, pr.paceCaret, pr.paceCaretWpm]));
  chk(pr.autoAdvance && pr.autoAdvance.time === false && pr.autoAdvance.quote === false, "D. each auto-advance switch is turned off, not dropped", JSON.stringify(pr.autoAdvance));
  chk(se.caret === "line" && se.language === "en-1k", "D. the Practice settings are back", JSON.stringify([se.caret, se.language]));
  chk(se.layout === "dvorak" && pr.layoutEmulate === true && pr.physicalKeyboard === true, "D. the keyboard layout, emulation and the physical keyboard answer stay", JSON.stringify([se.layout, pr.layoutEmulate, pr.physicalKeyboard]));
  chk(p.sessions.length === 2 && p.presets && p.presets.A && p.tagDefs && p.tagDefs.tired && Array.isArray(pr.customThemes) && pr.customThemes.length === 1, "D. runs, presets, result tags, and saved themes stay");
  chk(!!(p.preferencesAt && p.preferencesAt.timerStyle && p.settingsAt && p.settingsAt.caret), "D. every reset setting is stamped, so sync carries the reset");
  const ui = await page.evaluate(() => ({ style: document.getElementById("pref-liveStyle").value, caps: document.getElementById("pref-capsLockWarning").checked, toast: document.body.innerText.includes("Every setting is back to its default.") }));
  chk(ui.style === "text" && ui.caps === true, "D. the page shows the defaults", JSON.stringify(ui));
  chk(ui.toast, "D. and says what happened");
}

/* ---- E. Export and import ---- */
console.log("E. Export and import settings");
{
  await fresh();
  await setPrefs({ liveStyle: "corner", showAverage: "speed", capsLockWarning: false, timerStyle: "text", customThemes: [{ id: "t1", name: "Mine", tokens: { "--bg-0": "#101010" } }], theme: "custom:t1" }, { caret: "dot", language: "en-10k" }, { sessions: [run("words", 70, 98)] });
  await page.goto(BASE + "/settings/");
  await settingsReady();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#settings-export")]);
  const file = join(tmp, "settings.json");
  await dl.saveAs(file);
  const data = JSON.parse(readFileSync(file, "utf8"));
  chk(/^guerillatype-settings-\d{4}-\d{2}-\d{2}\.json$/.test(dl.suggestedFilename()), "E. the file is named for the site and the day", dl.suggestedFilename());
  chk(data.kind === "guerillatype-settings" && data.preferences.liveStyle === "corner" && data.settings.caret === "dot" && data.preferences.capsLockWarning === false, "E. it holds the settings", JSON.stringify({ kind: data.kind, ls: data.preferences.liveStyle }));
  chk(!("sessions" in data) && !("customThemes" in data.preferences) && !("theme" in data.preferences), "E. and no runs, no saved themes, no pointer to one", Object.keys(data).join(","));
  /* Change everything, then load the file back. */
  await setPrefs({ liveStyle: "bar", showAverage: "off", capsLockWarning: true, timerStyle: "both" }, { caret: "line", language: "en-1k" });
  await page.goto(BASE + "/settings/");
  await settingsReady();
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.setInputFiles("#settings-import", file)]);
  await settingsReady();
  const p = await profile();
  chk(p.preferences.liveStyle === "corner" && p.preferences.showAverage === "speed" && p.preferences.capsLockWarning === false && p.preferences.timerStyle === "text", "E. import puts the file's preferences back", JSON.stringify([p.preferences.liveStyle, p.preferences.showAverage, p.preferences.capsLockWarning, p.preferences.timerStyle]));
  chk(p.settings.caret === "dot" && p.settings.language === "en-10k", "E. and its settings", JSON.stringify([p.settings.caret, p.settings.language]));
  chk(p.sessions.length === 1 && p.preferences.customThemes.length === 1 && p.preferences.theme === "custom:t1", "E. runs, saved themes and the chosen built theme are untouched");
  chk(await page.evaluate(() => document.getElementById("pref-liveStyle").value === "corner" && /Loaded \d+ settings from the file\./.test(document.body.innerText)), "E. the page shows them and says how many were loaded");
  /* A profile backup is not a settings file. */
  const backup = join(tmp, "backup.json");
  writeFileSync(backup, JSON.stringify({ version: 6, profiles: [] }));
  await page.setInputFiles("#settings-import", backup);
  await page.waitForTimeout(400);
  chk(await page.evaluate(() => /This is a profile backup, not a settings file\. Load it with Import JSON, above\./.test(document.body.innerText)), "E. a profile backup is refused, with what to do instead");
  const junk = join(tmp, "junk.json");
  writeFileSync(junk, "{ not json");
  await page.setInputFiles("#settings-import", junk);
  await page.waitForTimeout(400);
  chk(await page.evaluate(() => /This is not a GuerillaType settings file\. Choose a file saved with Export settings\./.test(document.body.innerText)), "E. so is a file that is not one");
  /* Values a setting cannot hold are left out, whatever the file says. */
  const bad = join(tmp, "bad.json");
  writeFileSync(bad, JSON.stringify({ kind: "guerillatype-settings", version: 1, settings: { caret: "block" }, preferences: { liveStyle: "bar", "bad key": 1, huge: "x".repeat(500), nested: { a: { b: 1 } } } }));
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.setInputFiles("#settings-import", bad)]);
  const q = await profile();
  chk(q.preferences.liveStyle === "bar" && q.settings.caret === "block" && !("bad key" in q.preferences) && !("huge" in q.preferences) && !("nested" in q.preferences), "E. only values a setting can hold are read");
}

/* ---- F. Pace cursor ---- */
console.log("F. Pace cursor");
{
  const day = 86400000;
  const ago = (ms) => new Date(Date.now() - ms).toISOString();
  const runs = [
    run("words", 70, 97, { at: ago(60000), tags: ["focused"] }),
    run("words", 50, 95, { at: ago(120000) }),
    run("words", 60, 96, { at: ago(180000), tags: ["tired"] }),
    run("words", 95, 99, { at: ago(3 * day), tags: ["focused"] }),
    run("words", 120, 99, { at: ago(4 * day), tags: ["tired"], suspect: true }),
    run("time", 150, 99, { at: ago(60000), tags: ["focused"] }),
  ];
  await fresh();
  await setPrefs({}, {}, { sessions: runs });
  const target = async (prefs) => {
    await setPrefs({ paceCaret: "off", paceCaretTag: null, paceRepeat: false, ...prefs });
    await openPractice("/practice/?mode=words&words=25");
    return page.evaluate(() => (window.__ttPaceCaret ? window.__ttPaceCaret.wpm : 0));
  };
  chk(await target({ paceCaret: "last" }) === 70, "F. last: the newest run in this mode (70)");
  /* Today, by this machine's clock: the three runs of the last few
     minutes, unless the gate runs just after midnight. */
  const todayWant = await page.evaluate((rs) => {
    const d = (x) => { const t = new Date(x); return `${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`; };
    const now = d(Date.now());
    const today = rs.filter((r) => r.mode === "words" && !r.suspect && d(r.at) === now);
    return today.length ? Math.round(today.reduce((a, r) => a + r.wpm, 0) / today.length) : 40;
  }, runs);
  chk(await target({ paceCaret: "today" }) === todayWant, `F. today: the mean of today's runs in this mode (${todayWant})`);
  chk(await target({ paceCaret: "tag", paceCaretTag: "focused" }) === 95, "F. tag: the best run in this mode with the tag (95, not the 150 of a timed test)");
  chk(await target({ paceCaret: "tag", paceCaretTag: "tired" }) === 60, "F. tag: a suspect run is left out (60, not 120)");
  chk(await target({ paceCaret: "tag", paceCaretTag: "travel" }) === 40, "F. tag: no run with the tag, 40 wpm");
  chk(await target({ paceCaret: "best" }) === 95 && await target({ paceCaret: "average" }) === 69, "F. best and average still work (95, 69)");
  /* "Best" and "tag" are bests (engine/test-rules.js): a run that set
     no best, here one ended early, is left out of both; and "best" on a
     test races the personal best of the very setup about to be typed
     (profile.testBests) when there is one. */
  await setPrefs({}, {}, { sessions: [run("words", 140, 99, { at: ago(30000), tags: ["focused"], noBest: "early" }), ...runs] });
  chk(await target({ paceCaret: "tag", paceCaretTag: "focused" }) === 95 && await target({ paceCaret: "best" }) === 95, "F. best and tag leave out a run that set no best (95, not the 140 of a test ended early)");
  await setPrefs({}, {}, { testBests: { "words:25|en-1k|-|standard|qwerty": { wpm: 88, acc: 98, at: ago(day), id: "s_tb" }, "words:50|en-1k|-|standard|qwerty": { wpm: 111, acc: 98, at: ago(day), id: "s_tb2" } } });
  const tbWpm = async () => { await setPrefs({ paceCaret: "best", paceCaretTag: null, paceRepeat: false }); await openPractice("/practice/?mode=words&words=25&lang=en-1k"); return page.evaluate(() => (window.__ttPaceCaret ? window.__ttPaceCaret.wpm : 0)); };
  chk(await tbWpm() === 88, "F. best on a test races that setup's personal best (88, not 111 for 50 words or 95 of any run)");
  await setPrefs({}, {}, { testBests: {}, sessions: runs });

  /* Repeat. */
  const typeAll = async () => {
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t, { delay: 45 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-repeat", { timeout: 15000 });
  };
  await setPrefs({ paceCaret: "off", paceRepeat: true });
  await openPractice("/practice/?mode=words&words=5");
  chk(await page.evaluate(() => !window.__ttPaceCaret), "F. repeat: no pace cursor on a first try with the pace cursor off");
  await typeAll();
  const tried = Math.round((await profile()).sessions[0].wpm);
  await page.click("#tt-repeat");
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.finished);
  const rep = await page.evaluate(() => (window.__ttPaceCaret ? window.__ttPaceCaret.wpm : 0));
  chk(Math.abs(rep - tried) <= 1, `F. repeat: the pace cursor races the try just finished (${rep} vs ${tried})`);
  /* Escape does nothing on a test no key has reached (release 639), so the
     next test is asked for from here. */
  await page.evaluate(() => { window.__tt.wasRepeat = true; window.ttRestart(); });
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.wasRepeat && !window.__tt.finished);
  chk(await page.evaluate(() => !window.__ttPaceCaret), "F. repeat: once only; the next test has the usual target (none)");
  await setPrefs({ paceCaret: "custom", paceCaretWpm: 33, paceRepeat: false });
  await openPractice("/practice/?mode=words&words=5");
  await typeAll();
  await page.click("#tt-repeat");
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.finished);
  chk(await page.evaluate(() => window.__ttPaceCaret && window.__ttPaceCaret.wpm) === 33, "F. repeat with the switch off: the usual target (33)");

  /* Settings. */
  await setPrefs({ paceCaret: "tag", paceCaretTag: "tired" });
  await page.goto(BASE + "/settings/");
  await settingsReady();
  const ui = await page.evaluate(() => ({ row: getComputedStyle(document.getElementById("pref-paceCaretTag-row")).display !== "none", n: document.getElementById("pref-paceCaretTag").options.length, v: document.getElementById("pref-paceCaretTag").value }));
  chk(ui.row && ui.n === 24 && ui.v === "tired", "F. Settings: the tag row shows for the tag choice, with every result tag, on the chosen one", JSON.stringify(ui));
  await page.selectOption("#pref-paceCaret", "last");
  chk(await page.evaluate(() => getComputedStyle(document.getElementById("pref-paceCaretTag-row")).display === "none" && getComputedStyle(document.getElementById("pref-paceCaretWpm-row")).display === "none") && (await profile()).preferences.paceCaret === "last", "F. Settings: another choice hides it (and the speed row, which only a chosen speed needs) and is saved");
  await page.click("label:has(#pref-paceRepeat)");
  await page.waitForTimeout(100);
  chk((await profile()).preferences.paceRepeat === true, "F. Settings: the Repeat switch is saved");
}

/* ---- G. How the text looks ---- */
console.log("G. How the text looks");
{
  const LOOK_OFF = { smoothLines: false, highlightWord: false, flipColors: false, colorfulWords: false, typedEffect: "off", showAllLines: false };
  /* Every layout shift since the page began, input or not. */
  await page.addInitScript(() => {
    window.__lsAll = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lsAll += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
  });
  /* Open a test twice: the first visit brings tt:first-test up to date,
     as any visit does; the second is measured. */
  async function openLook(prefs, url = "/practice/?mode=words&words=60") {
    await setPrefs({ ...LOOK_OFF, ...prefs });
    await openPractice(url);
    await openPractice(url);
    await page.waitForTimeout(400);
  }
  const color = (sel) => page.evaluate((q) => { const e = document.querySelector(q); return e ? getComputedStyle(e).color : ""; }, sel);
  const token = (k) => page.evaluate((v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim(), k);
  /* A theme color as the browser draws it, for comparing with a computed one. */
  const asRgb = (v) => page.evaluate((c) => { const x = document.createElement("canvas").getContext("2d"); x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]}, ${d[1]}, ${d[2]})`; }, v);
  const typeRight = async (n) => { const t = await page.evaluate(() => window.__tt.target); await page.keyboard.type(t.slice(0, n), { delay: 35 }); await page.waitForTimeout(450); };

  await fresh();
  /* Off: nothing on the stage. */
  await openLook({});
  chk(await page.evaluate(() => !document.getElementById("tt-stage").hasAttribute("data-look") && !document.querySelector(".tt-word--current") && !document.getElementById("tt-text").classList.contains("tt-text--full")), "G. all off: no tokens, no marked word, three lines");

  /* Smooth line scrolling. */
  await openLook({ smoothLines: true });
  const sm = await page.evaluate(() => ({ look: document.getElementById("tt-stage").dataset.look, dur: getComputedStyle(document.querySelector("#tt-text .tt-text__inner")).transitionDuration, prop: getComputedStyle(document.querySelector("#tt-text .tt-text__inner")).transitionProperty }));
  /* The fade is a mask on the still layer around the lines (release 432), so only the transform eases; nothing moves the mask. */
const smDur = sm.dur.split(",").map((x) => x.trim()), smProp = sm.prop.split(",").map((x) => x.trim());
chk(sm.look === "smooth" && smDur.length === smProp.length && smDur.every((x) => x === "0.15s") && smProp.includes("transform") && !smProp.includes("mask-position"), "G. smooth: the line window slides (a transform transition), under a fade that stays still", JSON.stringify(sm));
  const before = await page.evaluate(() => document.querySelector("#tt-text .tt-text__inner").style.transform);
  await page.evaluate(() => { const e = window.__tt; for (let i = 0; i < 160 && i < e.target.length; i++) e.onChar(e.target[i]); });
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => document.querySelector("#tt-text .tt-text__inner").style.transform);
  chk(before === "" && /translateY\(-/.test(after), "G. smooth: and still moves up a line as the cursor wraps", `${before} -> ${after}`);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const smr = await page.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-text__inner")).transitionDuration);
  chk(parseFloat(smr) <= 0.0001, "G. smooth: reduced motion, no slide", smr);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  /* The current word. */
  await openLook({ highlightWord: true });
  const w0 = await page.evaluate(() => { const c = document.querySelectorAll("#tt-text .tt-word--current"); return { n: c.length, first: c[0] === document.querySelector("#tt-text .tt-word") }; });
  chk(w0.n === 1 && w0.first, "G. word: the first word is marked, and only it", JSON.stringify(w0));
  const firstWord = await page.evaluate(() => window.__tt.target.split(" ")[0]);
  await page.keyboard.type(firstWord + " ", { delay: 35 });
  await page.waitForTimeout(250);
  const w1 = await page.evaluate(() => { const c = document.querySelectorAll("#tt-text .tt-word--current"); return { n: c.length, second: c[0] === document.querySelectorAll("#tt-text .tt-word")[1], bg: c[0] && getComputedStyle(c[0]).backgroundColor }; });
  chk(w1.n === 1 && w1.second, "G. word: after a space the mark moves to the next word", JSON.stringify(w1));
  chk(w1.bg === await asRgb(await token("--bg-2")), "G. word: on the raised surface's color", `${w1.bg}`);
  chk(await color("#tt-text .tt-word--current .tt-char:not(.tt-char--correct)") === await asRgb(await token("--fg-0")), "G. word: its letters in the text color");

  /* Flipped colors. */
  await openLook({ flipColors: true });
  await typeRight(3);
  chk(await color("#tt-text .tt-char--correct") === await asRgb(await token("--fg-2")) && await color("#tt-text .tt-char:not(.tt-char--correct)") === await asRgb(await token("--fg-0")), "G. flip: typed letters dim, letters to type bright");

  /* Typed-letter effects. */
  await openLook({ typedEffect: "fade" });
  chk(await page.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-char")).transitionDuration) === "0.35s", "G. fade: each letter eases into its color (0.35s)");
  await openLook({ typedEffect: "glow" });
  await page.keyboard.type(await page.evaluate(() => window.__tt.target[0]), { delay: 20 });
  chk(await page.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-char--correct")).animationName) === "ttTypedGlow", "G. glow: a right letter glows");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLook({ typedEffect: "glow" });
  await page.keyboard.type(await page.evaluate(() => window.__tt.target[0]), { delay: 20 });
  chk(await page.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-char--correct")).animationName) === "none", "G. glow: reduced motion, no glow");
  await page.emulateMedia({ reducedMotion: "no-preference" });

  /* All lines. */
  await openLook({ showAllLines: true });
  const al = await page.evaluate(() => { const t = document.getElementById("tt-text"); const lh = parseFloat(getComputedStyle(t).lineHeight); return { full: t.classList.contains("tt-text--full"), lines: Math.round(t.getBoundingClientRect().height / lh) }; });
  chk(al.full && al.lines > 3, "G. all lines: a 60-word test shows every line", JSON.stringify(al));
  await openPractice("/practice/?mode=time&duration=30");
  chk(await page.evaluate(() => !document.getElementById("tt-text").classList.contains("tt-text--full")), "G. all lines: a timed test keeps its three lines");

  /* Colorful words, in every theme. */
  await openLook({ colorfulWords: true, highlightWord: true });
  await page.addStyleTag({ content: ".tt-char{transition:none!important}" });
  await typeRight((await page.evaluate(() => window.__tt.target.indexOf(" "))) + 3);
  /* Every theme the site has. Only Light and Dark are in global.css; the
     rest are loaded first, as the site loads each before putting it on
     (util/theme-css.js, window.loadThemeCss). */
  const themes = (await import("../src/_data/themes.js")).default.map((t) => t.id);
  const loadedThemes = await page.evaluate((ids) => Promise.all(ids.map((id) => window.loadThemeCss ? window.loadThemeCss(id) : true)), themes);
  chk(loadedThemes.every(Boolean), "G. colorful: every theme's colors load", `${loadedThemes.filter(Boolean).length} of ${themes.length}`);
  const res = await page.evaluate(async (ids) => {
    const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { x.clearRect(0, 0, 1, 1); x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
    const L = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const ratio = (a, b) => { const p = L(a), q = L(b); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
    const root = document.documentElement, out = { worst: 99, worstId: "", accentKept: 0, n: 0, bad: [] };
    const typed = document.querySelector("#tt-text .tt-word:not(.tt-word--current) .tt-char--correct") || document.querySelector("#tt-text .tt-char--correct");
    for (const id of ids) {
      root.setAttribute("data-theme", id);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const cs = getComputedStyle(root);
      const c = rgb(getComputedStyle(typed).color);
      const r0 = ratio(c, rgb(cs.getPropertyValue("--bg-0").trim())), r2 = ratio(c, rgb(cs.getPropertyValue("--bg-2").trim()));
      const r = Math.min(r0, r2);
      out.n++;
      if (r < out.worst) { out.worst = r; out.worstId = id; }
      if (r < 4.49) out.bad.push(`${id}:${r.toFixed(2)}`);
      if (rgb(cs.getPropertyValue("--accent").trim()).join() === c.join()) out.accentKept++;
    }
    return out;
  }, themes);
  chk(res.n >= 180 && res.bad.length === 0, `G. colorful: typed text reaches 4.5:1 on the page and the band in all ${res.n} themes (worst ${res.worst.toFixed(2)}, ${res.worstId})`, res.bad.join(" "));
  chk(res.accentKept >= 10, `G. colorful: and is the accent itself wherever that reads (${res.accentKept} themes)`);
  const inWord = await page.evaluate(() => { const a = document.querySelector("#tt-text .tt-word--current .tt-char--correct"); const b = document.querySelector("#tt-text .tt-word:not(.tt-word--current) .tt-char--correct"); return a && b ? [getComputedStyle(a).color, getComputedStyle(b).color] : null; });
  chk(!inWord || inWord[0] === inWord[1], "G. colorful: the same color inside the current word", JSON.stringify(inWord));

  /* No shift: everything on, a words test loaded and typed into, with
     all lines; then a timed test that slides. */
  const ALL = { smoothLines: true, highlightWord: true, flipColors: true, colorfulWords: true, typedEffect: "glow", showAllLines: true };
  for (const url of ["/practice/?mode=words&words=60", "/practice/?mode=time&duration=30"]) {
    await openLook(ALL, url);
    const load = await page.evaluate(() => window.__lsAll);
    const top0 = await textTop();
    await typeRight(40);
    chk(load < 0.01 && await textTop() === top0, `G. everything on, ${url.includes("words") ? "a word test with all lines" : "a timed test"}: no layout shift loading or typing`, `load ${load.toFixed(4)}, top ${top0} -> ${await textTop()}`);
  }
  /* Settings keeps the first paint told. */
  await setPrefs(LOOK_OFF);
  await page.goto(BASE + "/settings/");
  await settingsReady();
  await page.click("label:has(#pref-showAllLines)");
  await page.click("label:has(#pref-flipColors)");
  await page.waitForTimeout(200);
  const ft = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
  chk(ft.a === 1 && ft.v === "flip", "G. a change in Settings reaches the first paint at once", JSON.stringify(ft));
  await page.goto(BASE + "/practice/?mode=words&words=60");
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  await page.waitForTimeout(600);
  chk(await page.evaluate(() => window.__lsAll) < 0.01, "G. so the very next test loads with no layout shift", String(await page.evaluate(() => window.__lsAll)));
  await setPrefs(LOOK_OFF);
}

/* ---- H. On-screen keyboard ---- */
console.log("H. On-screen keyboard");
{
  const KB = { showVirtualKeyboard: true, keyboardMode: "next", keyboardSize: 1 };
  /* Every cap that is lit while the keys are typed, and how it is lit. */
  const watchKeys = () => page.evaluate(() => {
    window.__lit = { next: new Set(), pressed: new Set() };
    new MutationObserver((ms) => { for (const m of ms) { const g = m.target; if (!g.classList) continue; if (g.classList.contains("is-next")) window.__lit.next.add(g.dataset.key); if (g.classList.contains("is-pressed")) window.__lit.pressed.add(g.dataset.key); } })
      .observe(document.getElementById("tt-live-keyboard-svg"), { attributes: true, attributeFilter: ["class"], subtree: true });
  });
  const lit = () => page.evaluate(() => ({ next: Array.from(window.__lit.next), pressed: Array.from(window.__lit.pressed), nowNext: document.querySelectorAll("#tt-live-keyboard .is-next").length, nowPressed: document.querySelectorAll("#tt-live-keyboard .is-pressed").length, finger: document.getElementById("tt-live-keyboard-finger").textContent.trim(), mode: document.getElementById("tt-live-keyboard").dataset.mode }));
  await fresh();

  await setPrefs({ ...KB });
  await openPractice("/practice/?mode=words&words=25");
  await watchKeys();
  let first = await page.evaluate(() => window.__tt.target.slice(0, 3));
  await page.keyboard.type(first, { delay: 60 });
  await page.waitForTimeout(250);
  let r = await lit();
  chk(r.mode === "next" && r.nowNext === 1 && /^Use .+ for /.test(r.finger) && r.pressed.length === 0, "H. next: the next key is lit and its finger named; nothing lights on a press", JSON.stringify(r));

  await setPrefs({ ...KB, keyboardMode: "react" });
  await openPractice("/practice/?mode=words&words=25");
  await watchKeys();
  first = await page.evaluate(() => window.__tt.target.slice(0, 3));
  await page.keyboard.type(first + " ", { delay: 60 });
  r = await lit();
  /* A two-letter first word ("or") makes the third key typed a space,
     whose cap is named _space. */
  const want = Array.from(first.toLowerCase(), (c) => (c === " " ? "_space" : c));
  chk(r.mode === "react" && want.every((c) => r.pressed.includes(c)) && r.pressed.includes("_space"), "H. react: each pressed key lights, the space bar too", JSON.stringify(r.pressed) + " want " + want.join(" "));
  chk(r.next.length === 0 && r.nowNext === 0 && r.finger === "", "H. react: the next key is never lit and no finger is named", JSON.stringify(r));
  await page.waitForTimeout(400);
  chk((await lit()).nowPressed === 0, "H. react: a lit key goes dark again in a moment");
  /* A key typed into another field is not the test's. */
  await page.evaluate(() => { const i = document.createElement("input"); i.id = "gt-other"; document.body.append(i); i.focus(); });
  await watchKeys();
  await page.keyboard.type("q", { delay: 30 });
  chk((await lit()).pressed.length === 0, "H. react: a key typed into another field lights nothing");

  await setPrefs({ ...KB, keyboardMode: "static" });
  await openPractice("/practice/?mode=words&words=25");
  await watchKeys();
  first = await page.evaluate(() => window.__tt.target.slice(0, 3));
  await page.keyboard.type(first, { delay: 60 });
  await page.waitForTimeout(250);
  r = await lit();
  chk(r.mode === "static" && r.next.length === 0 && r.pressed.length === 0 && r.nowNext === 0 && r.finger === "", "H. static: nothing lights and no finger is named", JSON.stringify(r));

  /* Size. */
  await page.addInitScript(() => {
    window.__lsKb = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lsKb += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
  });
  const width = () => page.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); const s = document.getElementById("tt-live-keyboard-svg"); const cs = getComputedStyle(h); const inner = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return { svg: s.getBoundingClientRect().width, inner, h: Math.round(h.getBoundingClientRect().height) }; });
  await setPrefs({ ...KB, keyboardSize: 1 });
  await openPractice("/practice/?mode=words&words=25");
  const full = await width();
  await setPrefs({ ...KB, keyboardSize: 0.6 });
  await openPractice("/practice/?mode=words&words=25");
  await openPractice("/practice/?mode=words&words=25");
  await page.waitForTimeout(400);
  const small = await width();
  chk(Math.abs(small.svg / small.inner - 0.6) < 0.02 && Math.abs(full.svg / full.inner - 1) < 0.02, "H. size: 60% draws the keyboard at 60% of its full width", `${(small.svg / small.inner).toFixed(3)} vs ${(full.svg / full.inner).toFixed(3)}`);
  chk(small.h < full.h, "H. size: and shorter", `${small.h} vs ${full.h}`);
  chk(await page.evaluate(() => window.__lsKb) < 0.01, "H. size: the page loads with no layout shift", String(await page.evaluate(() => window.__lsKb)));
  chk(await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}").z) === 0.6, "H. size: the first paint is told");
  /* Settings. */
  await page.goto(BASE + "/settings/");
  await settingsReady();
  const ui = await page.evaluate(() => ({ v: document.getElementById("pref-keyboardSize").value, out: document.getElementById("pref-keyboardSize-out").textContent, mode: document.getElementById("pref-keyboardMode").value }));
  chk(ui.v === "60" && ui.out === "60%" && ui.mode === "next", "H. Settings shows the size as a percent, and the mode", JSON.stringify(ui));
  await page.fill("#pref-keyboardSize", "80");
  await page.dispatchEvent("#pref-keyboardSize", "change");
  await page.selectOption("#pref-keyboardMode", "react");
  const pk = await profile();
  chk(pk.preferences.keyboardSize === 0.8 && pk.preferences.keyboardMode === "react" && JSON.parse(await page.evaluate(() => localStorage.getItem("tt:first-test"))).z === 0.8, "H. Settings saves both, and tells the first paint", JSON.stringify([pk.preferences.keyboardSize, pk.preferences.keyboardMode]));
  /* Sync keeps the size on the device; the mode travels. */
  const dev = await page.evaluate(async () => { const m = await import("/assets/js/sync/merge.js"); return { size: m.DEVICE_PREFERENCES.includes("keyboardSize"), mode: m.DEVICE_PREFERENCES.includes("keyboardMode") }; });
  chk(dev.size && !dev.mode, "H. sync leaves the size on this device and carries the mode", JSON.stringify(dev));
  /* Presets carry both. */
  const pre = await page.evaluate(async () => { const s = await import("/assets/js/engine/social.js"); return ["keyboardMode", "keyboardSize", "capsLockWarning", "liveStyle", "showAverage", "paceCaretTag", "paceRepeat", "smoothLines", "highlightWord", "flipColors", "colorfulWords", "typedEffect", "showAllLines"].filter((k) => !s.PRESET_PREFERENCES.includes(k)); });
  chk(pre.length === 0, "H. presets hold every new setting", pre.join(","));
  await setPrefs({ showVirtualKeyboard: false, keyboardMode: "next", keyboardSize: 1 });
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
