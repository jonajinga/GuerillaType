#!/usr/bin/env node
/* check-small-settings: the small settings of 1 November 2026
   (plans/parity.md, section 1) do what Settings says they do.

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
        each set the right target; Repeat, with its switch on, races the
        try just finished, once, and with it off does nothing.

   Each setting is written the way Settings writes it (profiles.js
   updateActive), and every page load is a real one, so a value that
   shows came back out of the profile.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-small-settings.mjs
          (npm run small-settings; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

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
  await page.goto(BASE + "/about/");
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, settings = {}, extra = null) {
  if (!page.url().startsWith(BASE)) await page.goto(BASE + "/about/");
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
  await page.click("#confirm-modal [data-ok]");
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
      return { style: live.dataset.style, bars, time: fill("time"), wpm: fill("wpm"), acc: fill("acc"), pos: getComputedStyle(live).position, right: Math.round(r.right), left: Math.round(r.left), vis: getComputedStyle(live).visibility, size: parseFloat(getComputedStyle(live.querySelector(".live-stats__value")).fontSize) };
    });
    const row1 = await rowBox();
    chk(st.style === style && st.vis === "visible", `B. ${style}: the row takes the style and shows during the run`, JSON.stringify(st));
    if (style === "text") {
      chk(st.bars.every((b) => !b), "B. text: no bars");
      base = { h: row0.h, size: st.size };
    }
    if (style === "bar") {
      chk(st.bars.length === 3 && st.bars.every(Boolean), "B. bar: the time, speed and accuracy bars show", JSON.stringify(st.bars));
      chk(st.time > 0 && st.time < 1 && st.wpm > 0 && st.acc > 0.5, "B. bar: the bars fill (time, speed, accuracy)", `${st.time} ${st.wpm} ${st.acc}`);
    }
    if (style === "corner") {
      chk(st.pos === "absolute" && Math.abs(st.right - row1.right) <= 2, "B. corner: the numbers sit at the right end of the line", `${st.right} vs ${row1.right}`);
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
  const wpm = Math.round(ten.reduce((a, r) => a + r.wpm, 0) / 10);
  const acc = Math.round(ten.reduce((a, r) => a + r.acc, 0) / 10);
  const read = () => page.evaluate(() => { const l = document.getElementById("tt-live"); return { show: l.dataset.showAvg, v: l.querySelector("[data-live='avg']").textContent, l: l.querySelector("[data-live-label='avg']").textContent }; });
  let r = await read();
  chk(r.show === "true" && r.v === `${wpm} · ${acc}%` && r.l === "last 10 runs", "C. both: the last ten word tests, speed and accuracy", JSON.stringify(r) + ` want ${wpm} · ${acc}%`);
  await page.keyboard.type("a", { delay: 30 });
  await page.waitForTimeout(200);
  const shown = await page.evaluate(() => { const m = document.querySelector("#tt-live .live-stats__metric--avg"); return getComputedStyle(m).display !== "none" && getComputedStyle(m).visibility === "visible"; });
  chk(shown, "C. it shows beside the timer during the run");
  await page.keyboard.press("Escape");
  await setPrefs({ showAverage: "speed" });
  await openPractice("/practice/?mode=time&duration=15");
  r = await read();
  chk(r.v === "99" && r.l === "wpm, last run", "C. speed, in a mode with one run: that run, said as one", JSON.stringify(r));
  await setPrefs({ showAverage: "acc" });
  await openPractice("/practice/?mode=zen");
  r = await read();
  chk(r.show === "false", "C. a mode with no runs shows nothing", JSON.stringify(r));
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
  chk(p.sessions.length === 2 && p.presets && p.presets.A && p.tagDefs && p.tagDefs.tired && Array.isArray(pr.customThemes) && pr.customThemes.length === 1, "D. runs, presets, result tags and saved themes stay");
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

  /* Repeat. */
  const typeAll = async () => {
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t, { delay: 45 });
    await page.waitForSelector("#tt-results:not([hidden]) #tt-repeat", { timeout: 15000 });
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
  await page.keyboard.press("Escape");
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 });
  await page.evaluate(() => window.ttRestart());
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.finished);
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
  const ui = await page.evaluate(() => ({ row: !document.getElementById("pref-paceCaretTag-row").hidden, n: document.getElementById("pref-paceCaretTag").options.length, v: document.getElementById("pref-paceCaretTag").value }));
  chk(ui.row && ui.n === 24 && ui.v === "tired", "F. Settings: the tag row shows for the tag choice, with every result tag, on the chosen one", JSON.stringify(ui));
  await page.selectOption("#pref-paceCaret", "last");
  chk(await page.evaluate(() => document.getElementById("pref-paceCaretTag-row").hidden) && (await profile()).preferences.paceCaret === "last", "F. Settings: another choice hides it and is saved");
  await page.click("label:has(#pref-paceRepeat)");
  await page.waitForTimeout(100);
  chk((await profile()).preferences.paceRepeat === true, "F. Settings: the Repeat switch is saved");
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
