#!/usr/bin/env node
/* check-presets: presets of the whole set of settings (release 518; the
   owner, December 13, 2026).

     N. Node: a name is 1 to 24 characters; a profile's presets are
        cleaned, each name once with no regard to capitals, at most 8;
        sync settles the list item by item, by name, capped at 8; Reset
        settings keeps the presets.
     S. Settings, Profile and data, Presets: the name field, Save these
        settings, and the plain note that a preset does not change when
        the settings change later. Saving keeps the look, the sound and
        the test's settings, and not your tags or Save results.
     L. Changing settings later leaves the preset as it was.
     A. Apply, one press, puts its settings back (the page reloads with a
        note) and leaves your tags and Save results alone.
     R. Saving again under the same name, in other capitals, replaces it;
        a ninth is refused, and so is a name of 25 characters; Delete
        takes one away. The lettered presets are still one line to Pinned.
     W. At 360 px a 24-character name wraps, never cut off.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-presets.mjs */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };
const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

console.log("\nN. the rules, in node");
{
  /* setting-presets.js imports profiles.js, which reads localStorage
     only when called; the pure parts are tested here. */
  globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const m = await import("../src/assets/js/setting-presets.js");
  chk(m.cleanPresetName("  Night   drills ") === "Night drills", "a name is trimmed, its spaces made one");
  chk(m.cleanPresetName("a".repeat(24)) === "a".repeat(24) && m.cleanPresetName("a".repeat(25)) === "", "24 characters are kept, 25 refused");
  chk(m.cleanPresetName("<b>") === "" && m.cleanPresetName("") === "", "markup and an empty name are refused");
  const p = { preferences: { settingPresets: [
    { name: "Night", at: "x", settings: {}, preferences: { theme: "a" } },
    { name: "night", at: "y", settings: {}, preferences: {} },
    { name: "", settings: {}, preferences: {} },
    { name: "Bad", settings: null, preferences: {} },
    ...Array.from({ length: 10 }, (_, i) => ({ name: "P" + i, settings: {}, preferences: {} })),
  ] } };
  const got = m.settingPresetsOf(p);
  chk(got.length === 8 && got[0].name === "Night" && !got.some((x) => x.name === "night" || x.name === "Bad"), "a profile's presets: each name once, whole ones only, at most 8", got.map((x) => x.name).join());
  const { KEYED_LISTS } = await import("../src/assets/js/engine/keyed-lists.js");
  const spec = KEYED_LISTS["preferences.settingPresets"];
  chk(!!spec && spec.pref === "settingPresets" && spec.key({ name: " Night " }) === "night", "sync settles presets item by item, by name with no regard to capitals");
  chk(/path === "preferences\.settingPresets" \? SETTING_PRESETS_MAX/.test(read("src/assets/js/sync/merge.js")) && /const SETTING_PRESETS_MAX = 8;/.test(read("src/assets/js/sync/merge.js")), "and caps the list at 8");
  const prof = read("src/assets/js/profiles.js");
  chk(/"settingPresets"\]/.test(prof), "Reset settings keeps the presets");
  chk(/LEAVE_OUT_OF_FILE = \[[^\]]*"settingPresets"\]/.test(prof), "a settings file does not carry the presets");
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) {
  console.log(`\n${pass} passed, ${fail} failed   (the browser half needs BASE_URL)`);
  process.exit(fail ? 1 : 0);
}
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
const profileOf = () => page.evaluate(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  let id = null;
  try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
  return ps.find((x) => x && x.id === id) || ps[0] || null;
});
const setPrefs = (prefs, settings = {}) => page.evaluate(async ([pr, se]) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((p) => { p.preferences = { ...(p.preferences || {}), ...pr }; p.settings = { ...(p.settings || {}), ...se }; return p; });
}, [prefs, settings]);
const URL_ = "/settings/profile-and-data/";
async function open() {
  await page.goto(B + URL_, { waitUntil: "load" });
  await page.waitForSelector("#setting-preset-name", { state: "visible", timeout: 10000 });
}
const say = () => page.textContent("#setting-presets-status");

console.log("\nS. save a preset");
await page.goto(B + "/", { waitUntil: "load" });
await setPrefs({ themePreset: "dracula", soundTheme: "typewriter", runTags: ["tired"], ownTags: ["~Left hand"], saveResults: false }, { punctuation: true, caret: "block" });
await open();
const note = await page.textContent("#setting-presets-note");
chk(/A preset does not change when your settings change later\./.test(note), "a plain note says a preset does not change when the settings change later", note);
await page.fill("#setting-preset-name", "Night drills");
await page.click("#setting-preset-save");
chk(/Night drills is saved: 1 of 8\./.test(await say()), "Save these settings keeps it, and says so", await say());
let pr = (await profileOf()).preferences.settingPresets;
const rec = pr && pr[0];
chk(rec && rec.name === "Night drills" && /^\d{4}-/.test(rec.at), "the preset is in the profile, named and stamped", JSON.stringify(rec && { name: rec.name, at: rec.at }));
chk(rec && rec.preferences.themePreset === "dracula" && rec.preferences.soundTheme === "typewriter" && rec.settings.punctuation === true && rec.settings.caret === "block", "it holds the look, the sound and the test's settings", JSON.stringify(rec && { t: rec.preferences.themePreset, s: rec.preferences.soundTheme, p: rec.settings.punctuation, c: rec.settings.caret }));
chk(rec && !("runTags" in rec.preferences) && !("ownTags" in rec.preferences) && !("saveResults" in rec.preferences) && !("settingPresets" in rec.preferences), "and not your tags, Save results, or the presets themselves", Object.keys(rec ? rec.preferences : {}).filter((k) => /Tags|save|Presets/.test(k)).join());
chk((await page.$$eval("#setting-presets .setting-preset__name", (e) => e.map((x) => x.textContent))).join() === "Night drills", "it is listed, with Apply and Delete");

console.log("\nL. later changes leave it alone");
await setPrefs({ themePreset: "paper", soundTheme: "off", runTags: [], saveResults: true }, { punctuation: false, caret: "line" });
pr = (await profileOf()).preferences.settingPresets;
chk(pr[0].preferences.themePreset === "dracula" && pr[0].settings.punctuation === true && pr[0].at === rec.at, "the preset is as it was saved", JSON.stringify({ t: pr[0].preferences.themePreset, p: pr[0].settings.punctuation }));

console.log("\nA. apply");
await open();
await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click('#setting-presets [data-apply="Night drills"]')]);
await page.waitForFunction(() => [...document.querySelectorAll(".toast")].some((t) => /Applied/.test(t.textContent)), null, { timeout: 8000 }).catch(() => {});
const toastText = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" "));
chk(/Applied Night drills\./.test(toastText), "Apply puts it back in one press, and the page says so", toastText);
const pA = await profileOf();
chk(pA.preferences.themePreset === "dracula" && pA.preferences.soundTheme === "typewriter" && pA.settings.punctuation === true && pA.settings.caret === "block", "the look, the sound and the test's settings are the preset's", JSON.stringify({ t: pA.preferences.themePreset, s: pA.preferences.soundTheme, p: pA.settings.punctuation, c: pA.settings.caret }));
chk(JSON.stringify(pA.preferences.runTags) === "[]" && pA.preferences.saveResults === true, "and your tags and Save results stay as they were", JSON.stringify({ r: pA.preferences.runTags, s: pA.preferences.saveResults }));
chk(await page.evaluate(() => document.documentElement.getAttribute("data-theme") || localStorage.getItem("tt:theme")) === "dracula", "the page paints in the preset's theme");

console.log("\nR. replace, refuse, delete");
await open();
await setPrefs({ themePreset: "nord" });
await page.fill("#setting-preset-name", "night DRILLS");
await page.click("#setting-preset-save");
await page.waitForFunction(() => /now holds your settings/.test(document.getElementById("setting-presets-status").textContent), null, { timeout: 5000 }).catch(() => {});
pr = (await profileOf()).preferences.settingPresets;
chk(pr.length === 1 && pr[0].preferences.themePreset === "nord" && /now holds your settings/.test(await say()), "saving under the same name, in other capitals, replaces it", JSON.stringify(pr.map((x) => x.name)));
for (let i = 2; i <= 8; i++) { await page.fill("#setting-preset-name", "Preset " + i); await page.click("#setting-preset-save"); }
await page.fill("#setting-preset-name", "One too many");
await page.click("#setting-preset-save");
chk(/up to 8 presets/.test(await say()) && (await profileOf()).preferences.settingPresets.length === 8, "a ninth is refused, with the reason", await say());
await page.evaluate(() => { const i = document.getElementById("setting-preset-name"); i.removeAttribute("maxlength"); i.value = "x".repeat(25); });
await page.click("#setting-preset-save");
chk(/1 to 24/.test(await say()), "a 25-character name is refused", await say());
await page.click('#setting-presets [data-delete="Preset 8"]');
chk((await profileOf()).preferences.settingPresets.length === 7 && /Preset 8 is deleted\./.test(await say()), "Delete takes one away");
const line = await page.evaluate(() => { const a = document.querySelector("#presets a#presets-pinned"); return a ? [a.textContent.trim(), a.getAttribute("href")] : null; });
chk(line && /Presets from before are pins/.test(line[0]) && line[1] === "/you/pinned/", "the lettered presets are one line to Pinned", JSON.stringify(line));

console.log("\nW. a long name wraps");
await page.setViewportSize({ width: 360, height: 800 });
await page.fill("#setting-preset-name", "W".repeat(24));
await page.click("#setting-preset-save");
await page.waitForTimeout(200);
const w = await page.evaluate(() => {
  const rows = [...document.querySelectorAll("#setting-presets .setting-preset__name")];
  return { bad: rows.filter((n) => n.scrollWidth > n.clientWidth + 1 || n.getBoundingClientRect().right > innerWidth + 1 || getComputedStyle(n).textOverflow === "ellipsis").map((n) => n.textContent), docw: document.documentElement.scrollWidth, vw: innerWidth };
});
chk(w.bad.length === 0 && w.docw <= w.vw, "every name is whole at 360 px, and the page no wider", JSON.stringify(w));

chk(errs.length === 0, "no page errors", errs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
