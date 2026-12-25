#!/usr/bin/env node
/* check-speed-units: speed units (plans/options.md, section 4,
   util/speed-unit.js). Five units, wpm the default, chosen in Settings
   and in Quick settings, and every speed shown to the person in it.

     A. The conversions and their rounding, in node: each unit from a
        speed in wpm, the rounding of the results card (shownWhole) for
        wpm, wph with commas, a sentence written in wpm, a stored value
        that is not a unit, the CSV's headers and the histogram's bars.
     B. Sync and backup, in node: the unit travels with the profile and
        the newer choice wins; it is in a profile made today, and a
        settings file carries it.
     C. Settings: the row, its default, its search words, what it saves
        (the profile and the copy the first paint reads), the page's own
        speeds following it at once, and the pace cursor's speed and the
        minimums typed in the unit and kept in wpm.
     D. Quick settings: Live readouts has the five units, and a choice
        is saved and on the readouts at once.
     E. The first paint: practice, stats, Settings, the challenges and
        a game show the unit from the first frame, never wpm first.
     F. A run: the live readout, the results card, its chart and words,
        then stats and history, all in the unit and all agreeing on the
        number; the CSV's headers say the unit; achievements' text.
     G. The share page: in the reader's own unit, and wpm for a new
        visitor, from the same link.
     H. Lessons, challenges and games show their speeds in the unit.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-speed-units.mjs
          (npm run speed-units; without BASE_URL only A and B run) */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { findsSetting } from "./lib/settings-pages.mjs";
import { openChart } from "./lib/test-bar.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const BASE = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; return ok; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); done(); });

const U = await mod("src/assets/js/util/speed-unit.js");
const H = await mod("src/assets/js/stats/history.js");

/* ── A ── */
console.log("A. conversions and rounding");
{
  chk(JSON.stringify(U.SPEED_UNITS) === JSON.stringify(["wpm", "cpm", "wps", "cps", "wph"]), "A. five units, wpm first", U.SPEED_UNITS.join(","));
  /* Release 257 (the owner, December 1, 2026: "Show exact speeds to two
     decimal places"): converted from the exact value, rounded once. */
  const cases = [
    [54.3, "wpm", "54.30 wpm"], [54.3, "cpm", "271.50 cpm"], [54.3, "wps", "0.91 wps"], [54.3, "cps", "4.53 cps"], [54.3, "wph", "3,258.00 wph"],
    [39.47, "wpm", "39.47 wpm"], [39.47, "cpm", "197.35 cpm"], [39.47, "wps", "0.66 wps"], [39.47, "wph", "2,368.20 wph"],
    [60, "wph", "3,600.00 wph"], [60, "cps", "5.00 cps"], [0, "cps", "0.00 cps"], [39.4, "wpm", "39.40 wpm"], [39.465, "wpm", "39.47 wpm"], [250, "cpm", "1,250.00 cpm"],
  ];
  for (const [w, u, want] of cases) chk(U.speedText(w, u, 2) === want, `A. ${w} wpm in ${u} is ${want}`, U.speedText(w, u, 2));
  chk(U.speedText(39.47, "wpm") === "39.47 wpm", "A. 39.47 wpm shows as 39.47, never 40: rounded once, not to a tenth and then whole", U.speedText(39.47, "wpm"));
  /* Show decimals off: whole numbers, rounded once from the exact value. */
  const whole = [[39.47, "wpm", "39 wpm"], [39.5, "wpm", "40 wpm"], [39.47, "cpm", "197 cpm"], [39.47, "wph", "2,368 wph"], [54.45, "wpm", "54 wpm"], [189.47, "wpm", "189 wpm"]];
  for (const [w, u, want] of whole) chk(U.speedText(w, u, 0) === want, `A. Show decimals off: ${w} wpm in ${u} is ${want}`, U.speedText(w, u, 0));
  chk(U.speedPlacesOf({}) === 2 && U.speedPlacesOf({ showDecimals: true }) === 2 && U.speedPlacesOf({ showDecimals: false }) === 0, "A. Show decimals is on unless turned off: two places, or whole");
  chk(U.speedPlaces() === 2, "A. with nothing stored, a speed shows two places");
  /* A rule's speed (a goal, a rank's start) has no zeros after the point. */
  chk(U.ruleText(30) === "30 wpm" && U.ruleText(90, "wps") === "1.5 wps" && U.ruleText(35, "cps") === "2.92 cps" && U.ruleText(50, "cpm") === "250 cpm", "A. a rule's speed: 30 wpm, 1.5 wps, 2.92 cps", [U.ruleText(90, "wps"), U.ruleText(35, "cps")].join(", "));
  chk(U.speedUnitOf("mph") === "wpm" && U.speedUnitOf(undefined) === "wpm" && U.speedUnitOf("cps") === "cps", "A. a stored value that is not a unit reads as wpm");
  chk(U.speedUnit({ preferences: { speedUnit: "kph" } }) === "wpm" && U.speedUnit({ preferences: { speedUnit: "wph" } }) === "wph", "A. a profile's unit is read tolerantly");
  chk(U.inUnit("Hit 50 wpm in a test.", "cpm") === "Hit 250 cpm in a test.", "A. a sentence in wpm, in cpm", U.inUnit("Hit 50 wpm in a test.", "cpm"));
  chk(U.inUnit("Three runs in a row at 90+ wpm and 95+ accuracy.", "wps") === "Three runs in a row at 1.5+ wps and 95+ accuracy.", "A. 90+ wpm keeps its plus", U.inUnit("Three runs in a row at 90+ wpm and 95+ accuracy.", "wps"));
  chk(U.inUnit("Hit 50 wpm.", "wpm") === "Hit 50 wpm.", "A. and wpm leaves a sentence alone");
  chk(U.fromUnit(300, "cpm") === 60 && U.inputWpm(1.1, "wps") === 66 && U.inputWpm(3600, "wph") === 60, "A. a speed typed in a unit is kept in wpm");
  /* A board entry keeps its wpm to the hundredth (release 250), and shows all of it, converted before it is rounded. */
  chk(U.speedText(83.84, "wpm", 2) === "83.84 wpm" && U.speedText(83.8, "wpm", 2) === "83.80 wpm" && U.speedText(83.84, "cpm", 2) === "419.20 cpm" && U.speedText(83.84, "wps", 2) === "1.40 wps" && U.speedText(83.84, "wph", 2) === "5,030.40 wph",
    "A. a board's run shows its stored speed, converted, to two places", ["wpm", "cpm", "wps", "cps", "wph"].map((u) => U.speedText(83.84, u, 2)).join(", "));
  /* A run saved since release 241 shows its exact speed from its characters and time; an older one its tenth. */
  chk(Math.abs(U.runWpm({ wpm: 39.5, nc: 3947, ms: 1200000 }) - 39.47) < 1e-9 && U.runWpm({ wpm: 39.4 }) === 39.4 && U.speedText(U.runWpm({ wpm: 39.4 }), "wpm", 2) === "39.40 wpm", "A. history: a new run's exact speed, an old run's tenth to two places (39.40)");

  /* One helper (release 257): every speed shown goes through
     util/speed-figure.js speedFigure; nothing rounds a speed by hand
     on its way to the page. The scan, like release 241's for accuracy:
     a rounding written straight before a unit ("...toFixed(1)} wpm",
     "Math.round(w)} wpm"), a speed's toFixed, or a Math.round of a
     speed, unless it is one of the few that are not shown (a board's
     score, a bucket for counting, a check, a stored record). */
  {
    const { readdirSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const files = [];
    const walk = (d) => { for (const f of readdirSync(d)) { const q = join(d, f); if (f === "vendor" || f === "node_modules") continue; if (statSync(q).isDirectory()) walk(q); else if (/\.(js|njk)$/.test(q)) files.push(q); } };
    for (const d of ["src", "lib/og", "functions"]) walk(resolve(ROOT, d));
    const HELPERS = new Set(["src/assets/js/util/speed-figure.js", "lib/og/speed-figure.js", "src/assets/js/util/speed-unit.js"]);
    const BEFORE_UNIT = /(?:Math\.(?:round|floor|ceil)\((?:[^()]|\([^()]*\))*\)(?:\s*\/\s*\d+)?|\.toFixed\(\d\))\s*\)?\s*\}?\s*(?:wpm|cpm|wps|cps|wph)\b/;
    const SPEED_FIXED = /\b\w*(?:wpm|Wpm|WPM|speed|Speed|burst|Burst)\w*\s*\)?\s*\.toFixed\(/;
    const SPEED_ROUND = /Math\.(?:round|floor|ceil)\(\s*(?:\(?\s*)?[\w.]*(?:wpm|Wpm|speed|Speed|burst)\w*(?:\s*\|\|\s*0)?\s*\)/;
    /* Not shown as a speed: each says what it is. */
    const NOT_SHOWN = [
      ["src/assets/js/analytics.js", "Math.round(wpm || 0)"],                       // a bucket for counting
      ["src/assets/js/pages/practice-boot.js", "Math.max(0, Math.round(wpm || 0))"], // the same bucket
      ["src/assets/js/pages/practice-boot.js", "Math.round(repeatWpm)"],             // the pace cursor's speed
      ["src/assets/js/pages/practice-boot.js", "const wpm = Math.round(result.wpm || 0);"], // the finish event's bucket
      ["src/assets/js/games/race.js", "score: Math.round(speed)"],                   // a board's score, kept whole
      ["src/assets/js/lb/percentile.js", "Math.floor(wpm)"],                         // a band to count in
      ["src/assets/js/share/replay.js", "Math.round(sharedWpm)"],                    // the check of a replayed run
      ["src/assets/js/share/replay.js", "wpm: this.result ? Math.round(this.result.wpm) : null"], // state for the gates
      ["src/assets/js/share/ghost.js", "wpm: Math.round(this.result.wpm)"],          // state for the gates
      ["src/assets/js/share/ghost.js", "wpm: Math.round(this.sharerResult.wpm)"],    // state for the gates
      ["src/_includes/partials/corpus/detail-actions.njk", "if (Math.round(done.wpm || 0))"], // whether there is one
      ["src/assets/js/reader/reader.js", "t && Math.round(t.wpm || 0) ?"],           // whether there is one
      ["src/assets/js/games/game-check.js", "points = Math.round(speed)"],                       // a race's score as the board keeps it, judged and never shown
    ];
    const bad = [];
    for (const f of files) {
      const rel = f.slice(ROOT.length + 1);
      if (HELPERS.has(rel)) continue;
      readFileSync(f, "utf8").split("\n").forEach((line, i) => {
        if (BEFORE_UNIT.test(line) || SPEED_FIXED.test(line)) bad.push(`${rel}:${i + 1}`);
        else if (SPEED_ROUND.test(line) && !NOT_SHOWN.some(([nf, snip]) => nf === rel && line.includes(snip))) bad.push(`${rel}:${i + 1}`);
      });
    }
    chk(bad.length === 0, "A. no speed is rounded by hand: every one goes through speedFigure", bad.join(", "));
    /* lib/og's copy, for the link previews, is the same letter for letter. */
    const tail = (rel) => { const t = readFileSync(resolve(ROOT, rel), "utf8"); return t.slice(t.indexOf("\nconst group")); };
    chk(tail("src/assets/js/util/speed-figure.js") === tail("lib/og/speed-figure.js"), "A. lib/og/speed-figure.js is util/speed-figure.js, letter for letter");
    /* The first paint's copy of a rule's speed agrees with ruleText. */
    const base = readFileSync(resolve(ROOT, "src/_includes/layouts/base.njk"), "utf8");
    chk(/tt:speed-whole/.test(base) && /\.toFixed\(2\)\.replace\(\/\\\.\?0\+\$\/, ""\)/.test(base), "A. the first paint writes a rule's speed as ruleText does, and reads Show decimals");
  }

  const rows = H.buildRows([
    { at: "2026-01-01T00:00:00Z", id: "a", mode: "time", wpm: 54.3, raw: 60.2, acc: 97 },
    { at: "2026-01-02T00:00:00Z", id: "b", mode: "time", wpm: 80.1, raw: 85, acc: 95 },
  ]);
  const head = (u) => H.toCsv(rows, u).split("\r\n")[0].split(",");
  chk(head("wpm")[8] === "wpm" && head("wpm")[9] === "raw", "A. CSV: the speed columns are wpm and raw by default", head("wpm").slice(8, 10).join(","));
  for (const u of ["cpm", "wps", "cps", "wph"]) chk(head(u)[8] === u && head(u)[9] === `raw_${u}`, `A. CSV in ${u}: the headers say ${u}`, head(u).slice(8, 10).join(","));
  const line = H.toCsv(rows, "cps").split("\r\n")[1].split(",");
  chk(Number(line[8]) === 4.525 && Number(line[9]) === 5.017, "A. CSV in cps: the numbers are converted", line.slice(8, 10).join(","));
  chk(H.toCsv(rows).split("\r\n")[1].split(",")[8] === "54.3", "A. CSV in wpm: the number is the run's own, as before");
  const hw = H.histogram(rows, "wps"), hc = H.histogram(rows, "cpm");
  chk(hw.width === 0.1 && hw.bins.reduce((n, b) => n + b.n, 0) === 2 && hw.bins.length >= 6, "A. the histogram's bars are round widths in the unit (wps)", JSON.stringify(hw.bins.map((b) => b.from)));
  chk(hc.width === 25 && hc.bins.every((b) => b.from % 25 === 0), "A. and in cpm", JSON.stringify(hc.bins.map((b) => b.from)));
  chk(H.histogram(rows).width === 5, "A. and in wpm as before");
}

/* ── B ── */
console.log("\nB. sync and backup");
{
  const P = await mod("src/assets/js/profiles.js");
  const M = await mod("src/assets/js/sync/merge.js");
  const fresh = P.newProfile("Default");
  chk(fresh.preferences.speedUnit === "wpm", "B. a new profile is in wpm", String(fresh.preferences.speedUnit));
  chk(!M.DEVICE_PREFERENCES.includes("speedUnit"), "B. the unit is not kept to one device: it syncs");
  const L = { ...fresh, preferences: { ...fresh.preferences, speedUnit: "wpm" }, preferencesAt: { speedUnit: "2026-10-01T00:00:00.000Z" } };
  const R = { ...fresh, preferences: { ...fresh.preferences, speedUnit: "cps" }, preferencesAt: { speedUnit: "2026-10-05T00:00:00.000Z" } };
  const merged = M.mergeRemote(L, [M.toBlob(R, "devR", "2026-10-06T00:00:00.000Z")], { deviceId: "devL" });
  chk(merged.preferences.speedUnit === "cps", "B. the unit chosen last, on another device, wins", String(merged.preferences.speedUnit));
  const back = M.mergeRemote({ ...R, preferencesAt: { speedUnit: "2026-10-01T00:00:00.000Z" } }, [M.toBlob({ ...L, preferencesAt: { speedUnit: "2026-10-09T00:00:00.000Z" } }, "devR", "2026-10-10T00:00:00.000Z")], { deviceId: "devL" });
  chk(back.preferences.speedUnit === "wpm", "B. and going back to wpm syncs too", String(back.preferences.speedUnit));
  const file = P.settingsFile({ ...fresh, preferences: { ...fresh.preferences, speedUnit: "wph" } });
  chk(file && file.preferences && file.preferences.speedUnit === "wph", "B. a settings file carries the unit", JSON.stringify(file && file.preferences && file.preferences.speedUnit));
}

if (!BASE) { console.log("\n(no BASE_URL: the browser checks were skipped)"); done(); }

/* Through the gates' own browser, which lays out every group of Settings (lib/gate-browser.mjs). */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const B = BASE;

/* A context whose every page records, at each frame until the page has
   loaded, any speed label that does not show the unit stored for the
   first paint: a flash of wpm. */
async function context(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...opts });
  await ctx.addInitScript(() => {
    window.__flash = [];
    window.__frames = 0;
    let unit = "wpm";
    try { unit = localStorage.getItem("tt:speed-unit") || "wpm"; } catch {}
    const look = () => {
      window.__frames++;
      for (const el of document.querySelectorAll("[data-speed-unit]")) {
        if (el.textContent.trim() !== unit) window.__flash.push(`${el.closest("[id]") ? el.closest("[id]").id : el.parentElement.className}: ${el.textContent.trim()}`);
      }
      for (const el of document.querySelectorAll("[data-speed-wpm]")) {
        if (unit !== "wpm" && / wpm$/.test(el.textContent.trim())) window.__flash.push(`speed: ${el.textContent.trim()}`);
      }
      if (document.readyState === "loading" || window.__frames < 3) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => chk(false, "no uncaught error on the page", `${p.url()}: ${e.message}`));
  return { ctx, p };
}
const setUnit = (p, unit) => p.evaluate(async (u) => {
  const m = await import("/assets/js/util/pref-write.js");
  m.writePreference("speedUnit", u);
}, unit);
/* Wait until the open profile's preferences hold what a change should
   have saved, in place of a fixed wait (task/faster-gates). The check
   that follows still reads and judges them. */
const saved = (p, want) => p.waitForFunction((want) => {
  try {
    const pr = JSON.parse(localStorage.getItem("tt:profiles") || "[]").find((x) => x.id === JSON.parse(localStorage.getItem("tt:active-profile")));
    return !!pr && Object.entries(want).every(([k, v]) => (pr.preferences || {})[k] === v);
  } catch { return false; }
}, want, { timeout: 5000 }).catch(() => {});
const prof = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]").find((x) => x.id === JSON.parse(localStorage.getItem("tt:active-profile"))) || null);
async function settingsReady(p) {
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 });
}
async function practiceReady(p, url = "/practice/?mode=words&words=10") {
  await p.goto(B + url, { waitUntil: "load" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
}
/* Ten words at 75 ms a key or slower, well under the flag: six seconds at
   least, since a run under five has no chart. */
async function typeRun(p) {
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const seen = [];
  for (let i = 0; i < t.length; i++) {
    await p.keyboard.type(t[i], { delay: Math.max(75, Math.ceil(6000 / t.length)) });
    if (i === Math.floor(t.length / 2)) seen.push(await p.evaluate(() => ({ v: document.querySelector("#tt-live [data-live='wpm']").textContent, l: document.querySelector("#tt-live .live-stats__metric--wpm .live-stats__label").textContent })));
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await openChart(p);
  await p.waitForTimeout(400);
  return seen[0];
}

/* ── C ── */
console.log("\nC. Settings");
{
  const { ctx, p } = await context();
  await p.goto(B + "/privacy/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await settingsReady(p);
  const row = await p.evaluate(() => {
    const s = document.getElementById("pref-speedUnit");
    return s && { value: s.value, options: [...s.options].map((o) => o.value), label: document.querySelector('label[for="pref-speedUnit"]').textContent.trim(), hint: (document.getElementById("pref-speedUnit-hint") || {}).textContent || "" };
  });
  chk(row && row.label === "Speed unit" && row.value === "wpm", "C. a Speed unit row, wpm by default", JSON.stringify(row && { label: row.label, value: row.value }));
  chk(row && JSON.stringify(row.options) === JSON.stringify(U.SPEED_UNITS), "C. with the five units", row && row.options.join(","));
  /* A row is a name and a value (plans/quiet.md, decision 3): the
     explanation is the guide's, not a hint under the row. */
  const guideUnit = (readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../src/_includes/partials/guide/while-you-type-settings.md"), "utf8").match(/\*\*\[Speed unit\]\([^)]*\)\*\*[^\n]*/) || [""])[0];
  chk(row && row.hint === "" && /a new unit changes nothing recorded/.test(guideUnit), "C. the guide says a new unit changes nothing recorded, and the row has no hint", guideUnit.slice(0, 80));
  /* Find a setting is on /settings/ since release 128: it lists a setting whose words hold every word searched. */
  chk(await findsSetting(p, "characters per second", "pref-speedUnit"), "C. a search for 'characters per second' finds it");
  chk(await findsSetting(p, "cpm", "pref-speedUnit"), "C. and one for 'cpm'");
  await p.selectOption("#pref-paceCaret", "custom");
  await p.selectOption("#pref-speedUnit", "cpm");
  await saved(p, { speedUnit: "cpm" });
  await p.waitForFunction(() => /\(cpm\)$/.test(document.querySelector('label[for="pref-paceCaretWpm"]').textContent.trim()) && document.getElementById("pref-paceCaretWpm").value === "300", null, { timeout: 5000 }).catch(() => {});
  let pr = await prof(p);
  chk(pr.preferences.speedUnit === "cpm", "C. choosing cpm saves it to the profile", pr.preferences.speedUnit);
  chk(await p.evaluate(() => localStorage.getItem("tt:speed-unit")) === "cpm", "C. and to the copy the first paint reads");
  const shown = await p.evaluate(() => ({
    pace: document.querySelector('label[for="pref-paceCaretWpm"]').textContent.trim(),
    paceVal: document.getElementById("pref-paceCaretWpm").value,
    paceMax: document.getElementById("pref-paceCaretWpm").max,
    minLabel: document.querySelector('label[for="pref-minWpm"]').textContent.trim(),
    hint40: [...document.querySelectorAll("[data-speed-wpm='40']")].map((e) => e.textContent).join("|"),
    changed: [...document.querySelectorAll(".settings-reset:not([hidden])")].map((b) => b.textContent).join("|"),
  }));
  chk(shown.pace === "Pace cursor speed (cpm)" && shown.minLabel === "Minimum speed (cpm)", "C. the speed fields are labeled in cpm at once", `${shown.pace} / ${shown.minLabel}`);
  chk(shown.paceVal === "300" && shown.paceMax === "1500", "C. the pace cursor's 60 wpm shows as 300 cpm, up to 1500", `${shown.paceVal} of ${shown.paceMax}`);
  chk(shown.hint40 === "", "C. no hint on the page names a speed: the hints are in the guide", shown.hint40);
  chk(/Speed unit/.test(shown.changed) && !/Pace cursor speed/.test(shown.changed), "C. the unit counts as changed; the pace speed, still 60 wpm, does not", shown.changed);
  await p.fill("#pref-paceCaretWpm", "350");
  await p.dispatchEvent("#pref-paceCaretWpm", "change");
  await p.fill("#pref-minWpm", "200");
  await p.dispatchEvent("#pref-minWpm", "change");
  await saved(p, { paceCaretWpm: 70, minWpm: 40 });
  pr = await prof(p);
  chk(pr.preferences.paceCaretWpm === 70 && pr.preferences.minWpm === 40, "C. 350 cpm and 200 cpm typed are kept as 70 and 40 wpm", JSON.stringify([pr.preferences.paceCaretWpm, pr.preferences.minWpm]));
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.selectOption("#pref-speedUnit", "wps");
  await p.waitForFunction(() => document.getElementById("pref-paceCaretWpm").step === "0.1" && document.getElementById("pref-paceCaretWpm").value === "1.2", null, { timeout: 5000 }).catch(() => {});
  const wps = await p.evaluate(() => ({ pace: document.getElementById("pref-paceCaretWpm").value, step: document.getElementById("pref-paceCaretWpm").step, min: document.getElementById("pref-minWpm").value }));
  chk(wps.pace === "1.2" && wps.min === "0.7" && wps.step === "0.1", "C. in wps the same speeds show as 1.2 and 0.7, by tenths", JSON.stringify(wps));
  await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 });
  chk(await p.evaluate(() => document.getElementById("pref-speedUnit").value) === "wps", "C. the choice is there after a reload");
  const flash = await p.evaluate(() => window.__flash);
  chk(!flash.length, "E. Settings: no speed label shows wpm at any frame of the load", flash.slice(0, 3).join("; "));
  /* Reset puts it back. */
  await p.evaluate(() => { const b = document.getElementById("pref-speedUnit").closest(".settings__row").querySelector(".settings-reset"); if (b) b.click(); });
  await saved(p, { speedUnit: "wpm" });
  await p.waitForFunction(() => localStorage.getItem("tt:speed-unit") === null, null, { timeout: 5000 }).catch(() => {});
  pr = await prof(p);
  chk(pr.preferences.speedUnit === "wpm" && pr.preferences.paceCaretWpm === 70, "C. Reset puts the unit back to wpm, and the speeds are as kept", JSON.stringify([pr.preferences.speedUnit, pr.preferences.paceCaretWpm]));
  chk(await p.evaluate(() => localStorage.getItem("tt:speed-unit")) === null, "C. wpm stores no copy for the first paint");
  await ctx.close();
}

/* ── D ── was Quick settings, which offered the five units under Live
   readouts until it went on 13 November 2026 (plans/quiet.md, S3). ── */

/* ── E, F, G, H in cps, one browser ── */
console.log("\nE, F. a run in cps");
let sharedQuery = "";
{
  const { ctx, p } = await context();
  await p.goto(B + "/privacy/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await p.reload();
  await setUnit(p, "cps");
  await p.evaluate(async () => {
    const m = await import("/assets/js/util/pref-write.js");
    m.writeLiveSpeed(true);
    m.writePreference("showLiveBurst", true);
  });
  await practiceReady(p);
  const first = await p.evaluate(() => ({ flash: window.__flash, label: document.querySelector("#tt-live .live-stats__metric--wpm .live-stats__label").textContent, reserve: document.querySelector("#tt-live [data-live='wpm']").getAttribute("data-reserve") }));
  chk(!first.flash.length, "E. practice: no speed label shows wpm at any frame of the load", first.flash.slice(0, 3).join("; "));
  chk(first.label === "cps" && first.reserve === "00.00", "E. practice: the live readout is labeled cps, with room for 00.00", JSON.stringify(first));
  const live = await typeRun(p);
  chk(live && live.l === "cps" && /^\d+\.\d\d$/.test(live.v), "F. while typing, the live speed is in cps, to two places", JSON.stringify(live));
  const card = await p.evaluate(() => ({
    num: document.querySelector("#tt-results .results__title-num").textContent.trim(),
    unit: document.querySelector("#tt-results .results__title-unit").textContent.trim(),
    legend: (document.querySelector("#results-speed .run-detail__key--wpm") || {}).textContent || "",
    word: (document.querySelector("#results-words .run-words__word") || { dataset: {} }).dataset.detail || "",
    raw: [...document.querySelectorAll("#tt-results .results__metric")].map((m) => m.textContent.replace(/\s+/g, " ").trim()).find((t) => /raw$/.test(t)) || "",
  }));
  const pr = await prof(p);
  const s = pr.sessions[0];
  /* The run's exact speed, from its characters and time, never the record's tenth (release 257). */
  chk(card.unit === "cps" && s.nc != null && card.num === U.speedValue(U.runWpm(s), "cps"), "F. the results card: the speed in cps, the run's exact speed converted", `${card.num} ${card.unit} for ${U.runWpm(s)} wpm (kept as ${s.wpm})`);
  /* The card's numbers carry no tips since the quiet redesign: each
     shows its name (plans/quiet.md, decision 3; the results card of 13
     November 2026). What a unit measures is said where it is chosen,
     Settings' Speed unit, and in the guide. */
  const told = await p.evaluate(async (guideUrl) => {
    /* While you type's page holds it since release 128. */
    const doc = new DOMParser().parseFromString(await (await fetch("/settings/while-you-type/")).text(), "text/html");
    const opt = doc.querySelector('#pref-speedUnit option[value="cps"]');
    const guide = await (await fetch(guideUrl)).text();
    return { option: opt ? opt.textContent.trim() : null, guide: /cps \(characters per second\)/.test(guide) };
  }, GUIDE_ALL);
  chk(told.option === "cps: characters per second" && told.guide, "F. what the unit measures is said where it is chosen, and in the guide", JSON.stringify(told));
  /* The raw tile carries the unit before "raw" since release 283
     ("12.37 cps raw"). */
  chk(card.raw.replace(/\s/g, "") === `${U.speedValue(U.runRaw(s), "cps")}cpsraw`, "F. raw is in cps too", card.raw);
  chk(card.legend === "cps" && / cps\b/.test(card.word), "F. the speed chart's legend and each word's speed are in cps", `${card.legend} / ${card.word}`);
  chk(Number.isFinite(s.wpm) && s.wpm > 20 && pr.preferences.speedUnit === "cps", "F. the run is kept in wpm underneath", String(s.wpm));
  sharedQuery = await p.evaluate(async (id) => {
    const m = await import("/assets/js/share/session-link.js");
    const ps = JSON.parse(localStorage.getItem("tt:profiles"));
    const s = ps.flatMap((x) => x.sessions || []).find((x) => x.id === id);
    const q = m.queryForSession(s);
    return q ? q.query : "";
  }, s.id);
  chk(!!sharedQuery, "G. the run has a share link");

  /* Stats and history. */
  /* History is in the Runs and bests report (plans/quiet.md, T1). */
  await p.goto(B + "/stats/#history", { waitUntil: "load" });
  await p.waitForSelector("#history-root [data-history-table] tbody tr", { timeout: 20000 });
  await p.waitForTimeout(800);
  const st = await p.evaluate(() => ({
    flash: window.__flash,
    tileLabel: document.querySelector('[data-tile="bestWpm"]').previousElementSibling.textContent.trim(),
    tile: document.querySelector('[data-tile="bestWpm"]').textContent.trim(),
    histHead: (document.querySelector('#history-root th[data-col="wpm"]') || {}).textContent || "",
    histCell: (document.querySelector("#history-root .history__wpm") || {}).textContent || "",
    histCap: (document.querySelector("#history-root .history__histogram .chart__title") || {}).textContent || "",
    /* The day's runs (the recent runs' list became it). */
    recent: (document.querySelector(".day-run__wpm strong") || {}).textContent || "",
    recentUnit: ((document.querySelector(".day-run__wpm") || {}).textContent || "").replace(/^[\d.,]+\s*/, "").trim(),
    best: (document.querySelector(".mode-best__wpm") || {}).textContent || "",
    /* Release 353: the speed ladder is one card, its next tier named and counted in the reader's unit. */
    ach: (((document.querySelector('.lad[data-ladder="wpm"] .lad__nexttext') || {}).textContent || "") + " " + ((document.querySelector('.lad[data-ladder="wpm"] .lad__next .visually-hidden') || {}).textContent || "")).replace(/\s+/g, " ").trim(),
    achName: ((document.querySelector('.lad[data-ladder="wpm"] .lad__nexttext') || {}).textContent || "").trim(),
    trendTick: [...document.querySelectorAll("#trend-svg text, svg[data-trend] text")].map((t) => t.textContent).slice(0, 3).join("|"),
  }));
  chk(!st.flash.length, "E. stats: no speed label shows wpm at any frame of the load", st.flash.slice(0, 3).join("; "));
  chk(st.tileLabel === "Best cps" && st.tile === card.num, "F. stats: the best tile is in cps and agrees with the card", `${st.tileLabel} ${st.tile} / card ${card.num}`);
  chk(st.histHead === "cps" && st.histCell === card.num, "F. history: the column is cps and the run's number agrees with the card", `${st.histHead} ${st.histCell}`);
  chk(/^cps distribution/.test(st.histCap), "F. history: the histogram is of cps", st.histCap);
  /* The recent runs' list is gone (release 255); a day's runs show when a day is opened, and agree when they do. */
  chk(!st.recent || (st.recent === card.num && st.recentUnit === "cps"), "F. a day's runs, where shown: the same number, in cps", `${st.recent} ${st.recentUnit}`);
  chk(st.best === `${card.num}cps`, "F. personal bests: in cps, the same number", st.best);
  chk(/^Next: [\d.]+ cps [\d.]+ of [\d.]+ cps$/.test(st.ach) && !/\bwpm\b/.test(st.ach) && /^Next: [\d.]+ cps$/.test(st.achName), "F. achievements state their speeds in cps (the speed ladder's next tier and its progress)", `${st.ach} / ${st.achName}`);
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 10000 }), p.click("#history-root [data-history-csv]")]);
  const csv = readFileSync(await dl.path(), "utf8").split("\r\n");
  const head = csv[0].split(","), row = csv[1].split(",");
  chk(head[8] === "cps" && head[9] === "raw_cps", "F. the CSV's headers say cps", head.slice(8, 10).join(","));
  chk(Math.abs(Number(row[8]) - U.toUnit(U.runWpm(s), "cps")) < 0.001 && U.speedValue(U.fromUnit(Number(row[8]), "cps"), "cps") === card.num, "F. and its number is the run's, in cps, agreeing with the card", row[8]);

  /* A best on the edge (release 460): 500 characters in 30,798 ms is
     194.8178 wpm, 16.2348 cps, so the card reads 16.23; its lifetime
     best keeps the hundredth, 194.82 wpm, which is 16.235 cps, a 5 at
     the third decimal, and would read 16.24. The tile shows the exact
     best, as the card does, and never the hundredth. */
  {
    const edgeWpm = (500 / 5) / (30798 / 60000);
    await p.evaluate(() => {
      const all = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const me = all.find((x) => x.id === JSON.parse(localStorage.getItem("tt:active-profile")));
      for (const [k, b] of Object.entries(me.testBests || {})) if (!k.startsWith("qid:")) Object.assign(b, { wpm: 194.82, nc: 500, ms: 30798 });
      me.lifetime.bestTestWpm = 194.82;
      localStorage.setItem("tt:profiles", JSON.stringify(all));
    });
    await p.goto(B + "/stats/", { waitUntil: "load" });
    /* The page is built with a 0 in the tile, so the wait is for another. */
    await p.waitForFunction(() => /[1-9]/.test((document.querySelector('[data-tile="bestWpm"]') || {}).textContent || ""), null, { timeout: 20000 });
    const edge = await p.evaluate(() => document.querySelector('[data-tile="bestWpm"]').textContent.trim());
    chk(U.speedValue(edgeWpm, "cps") === "16.23" && edge === "16.23", "F. a best of 16.2348 cps beside a lifetime best of 16.235 cps reads 16.23 on the tile, as on its card, never 16.24", `${edge} / card ${U.speedValue(edgeWpm, "cps")}`);
  }

  /* The share page, in this reader's unit. */
  await p.goto(B + "/r/?" + sharedQuery, { waitUntil: "load" });
  await p.waitForSelector("#tt-shared:not([hidden])", { timeout: 10000 });
  const r1 = await p.evaluate(() => ({ num: document.querySelector('[data-r="wpm"]').textContent, unit: document.querySelector("#tt-shared .results__title-unit").textContent, unit2: document.querySelector('[data-r="wpm2"]').nextElementSibling.textContent, flash: window.__flash }));
  /* The link carries the speed as a whole wpm (share/result-link.js). */
  const linkWpm = Number(new URLSearchParams(sharedQuery).get("wpm"));
  chk(r1.unit === "cps" && r1.unit2 === "cps" && r1.num === U.speedValue(linkWpm, "cps") && !r1.flash.length, "G. the share page shows the run in the reader's unit, cps, from the first frame", JSON.stringify({ ...r1, linkWpm }));

  /* Lessons, challenges and games. */
  await p.goto(B + "/practice/?lesson=1", { waitUntil: "load" });
  await p.waitForFunction(() => /Pass at/.test((document.querySelector(".tt-lesson-rule") || document.body).textContent), null, { timeout: 10000 }).catch(() => {});
  const lessonRule = await p.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.children.length === 0 && /^Pass at/.test(x.textContent.trim())); return e ? e.textContent.trim() : ""; });
  /* Each lesson carries its own pass mark since release 247 (L.pass). */
  const pass1 = await p.evaluate(async () => (await (await fetch("/data/lessons/1.json")).json()).pass);
  chk(!!pass1 && lessonRule === `Pass at ${U.ruleText(pass1.wpm, "cps")} and ${pass1.acc}% accuracy.`, "H. a lesson's pass mark is shown in cps", `${lessonRule} ${JSON.stringify(pass1)}`);
  await p.goto(B + "/challenges/", { waitUntil: "load" });
  /* Each challenge is a tier of a ladder (8 November 2026): its goal is
     on the tier's mark, and the ladder's line says "the tier's speed"
     where one tier's line said its number. */
  const ch = await p.evaluate(() => ({ flash: window.__flash, goals: [...document.querySelectorAll(".ch-tier [data-speed-wpm]")].map((e) => e.getAttribute("data-speed-wpm") + "=" + e.textContent), blurbs: [...document.querySelectorAll(".challenge-row__blurb")].map((e) => e.textContent) }));
  chk(!ch.flash.length, "E. challenges: no speed shows wpm at any frame of the load", ch.flash.slice(0, 3).join("; "));
  const wrongGoals = ch.goals.filter((g) => { const [w, t] = g.split("="); return t !== U.ruleText(Number(w), "cps"); });
  chk(ch.goals.length > 100 && !wrongGoals.length, "H. challenges: each tier's goal in cps", `${ch.goals.length} tiers; ${ch.goals.slice(0, 2).join(", ")}${wrongGoals.length ? "; wrong: " + wrongGoals.slice(0, 3).join(", ") : ""}`);
  const wpmBlurbs = ch.blurbs.filter((b) => /\bwpm\b/.test(b) || (/\d\s*(?:cps|cpm|wps|wph)\b/.test(b) && !/\bcps\b/.test(b)));
  chk(ch.blurbs.length > 100 && !wpmBlurbs.length, "H. challenges: no ladder's line gives a speed in wpm", wpmBlurbs[0] || `${ch.blurbs.length} lines`);
  await p.goto(B + "/practice/?challenge=sprint", { waitUntil: "load" });
  await p.waitForFunction(() => /Goal:/.test(document.body.textContent), null, { timeout: 10000 }).catch(() => {});
  const goal = await p.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.children.length === 0 && /^Goal:/.test(x.textContent.trim())); return e ? e.textContent.trim() : ""; });
  chk(/^Goal: \d+(\.\d\d?)? cps/.test(goal), "H. a challenge's goal above its text is in cps", goal);
  await p.goto(B + "/practice/race/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  /* The games' shell (games/shell.js): each ghost's speed on its mode's
     tab, which carries the mode and its best (the quiet sweep). */
  const race = await p.evaluate(() => ({ flash: window.__flash, easy: document.querySelector('[data-gx-mode="easy"] .gx-mode__label').textContent.trim(), best: document.querySelector('[data-gx-mode="easy"] [data-gx-best]').textContent.trim() }));
  chk(!race.flash.length, "E. a game: no speed shows wpm at any frame of the load", race.flash.slice(0, 3).join("; "));
  chk(race.easy === U.ruleText(40, "cps") && race.best === "", "H. a game's ghost speeds are in cps", JSON.stringify(race));
  await ctx.close();
}

/* ── G: a new visitor ── */
console.log("\nG. a new visitor");
{
  const { ctx, p } = await context();
  await p.goto(B + "/r/?" + sharedQuery, { waitUntil: "load" });
  await p.waitForSelector("#tt-shared:not([hidden])", { timeout: 10000 });
  const r = await p.evaluate(() => ({ num: document.querySelector('[data-r="wpm"]').textContent, unit: document.querySelector("#tt-shared .results__title-unit").textContent }));
  const w = Number(new URLSearchParams(sharedQuery).get("wpm"));
  chk(r.unit === "wpm" && r.num === U.speedValue(w, "wpm"), "G. the same link shows wpm to a new visitor", JSON.stringify(r));
  await ctx.close();
}

/* ── the inline copy of the rounding ── */
console.log("\nE. the first paint's copy of the rounding");
{
  const { ctx, p } = await context();
  await p.goto(B + "/privacy/");
  for (const u of ["cpm", "wps", "cps", "wph"]) {
    await p.evaluate((u) => localStorage.setItem("tt:speed-unit", u), u);
    await p.reload({ waitUntil: "load" });
    const vals = [0, 5, 18, 54.3, 54.45, 60, 99.95, 189.47, 250];
    const got = await p.evaluate((vals) => vals.map((v) => window.__gtSpeed(v)), vals);
    const want = vals.map((v) => U.ruleText(v, u));
    chk(JSON.stringify(got) === JSON.stringify(want), `E. __gtSpeed agrees with ruleText in ${u}`, got.join(", "));
  }
  await ctx.close();
}

await browser.close();
done();
