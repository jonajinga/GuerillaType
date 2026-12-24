#!/usr/bin/env node
/* The keys with jobs (keyboards/jobs.js, jobs-keys.js, jobs-run.js;
   plans/keyboards-free.md, release 2). The list and its rules hold without a
   page; in a page, a key given a job does it everywhere, a letter does its
   own only while the hold key is down, nothing but the jobs marked for it acts
   in a run, and typing is never taken.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-key-jobs.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { JOBS, JOB_GROUPS, LAYER_JOBS, MAX_JOBS, KNOBS, cleanKeyJobs, keyJobsOf, withKeyJobs, actsAlone, canHold, isKey, keyTitle, jobsText } from "../src/assets/js/keyboards/jobs.js";
import { readFileSync } from "node:fs";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

console.log("\nThe list");
const runner = readFileSync(new URL("../src/assets/js/keyboards/jobs-run.js", import.meta.url), "utf8"), table = runner.slice(runner.indexOf("const DO = {"), runner.indexOf("export const KNOB"));
chk(Object.keys(JOBS).every((id) => new RegExp(`\\b${id}:`).test(table)), "every job can be done", Object.keys(JOBS).filter((id) => !new RegExp(`\\b${id}:`).test(table)).join());
chk(new Set(Object.values(JOBS).map((j) => j.short)).size === Object.keys(JOBS).length - 0 && Object.values(JOBS).every((j) => j.short.length <= 5), "each has a word of its own, short enough for a cap", Object.values(JOBS).map((j) => j.short).join());
chk(JOB_GROUPS.length === new Set(JOB_GROUPS.map((g) => g[0])).size && Object.values(LAYER_JOBS).flat().every((j) => JOBS[j]), "the groups and the layer name real jobs");
const plain = ["KeyA", "Digit5", "Space", "Enter", "Tab", "Backspace", "Escape", "ArrowLeft", "Home", "Numpad4", "Quote", "IntlBackslash"];
chk(plain.every((c) => isKey(c) && !actsAlone(c) && !canHold(c)), "a key that types, edits or moves never acts on its own and is never held", plain.filter((c) => actsAlone(c)).join());
chk(["F1", "F13", "F24", "ContextMenu", "Pause", "AudioVolumeUp", "MediaPlayPause"].every((c) => actsAlone(c) && canHold(c)), "an F key, Menu, Pause and a media key may");
chk(["ShiftLeft", "ControlRight", "AltRight", "MetaLeft", "Fn", "", null, "<b>", "__proto__"].every((c) => !isKey(c)), "Shift, Control, Alt and what is not a key are never taken");
const dirty = cleanKeyJobs({ keys: { F5: ["loud", "loud", "nothing", "theme", "small", "large", "mute"], ShiftLeft: ["loud"], KeyA: "loud", F6: [] }, hold: "KeyG", knob: "constructor", more: 1 });
chk(JSON.stringify(dirty) === JSON.stringify({ keys: { F5: ["loud", "theme", "small", "large"], F6: [] } }) && MAX_JOBS === 4, "what a profile holds is cleaned: real jobs, each once, four at most", JSON.stringify(dirty));
const p1 = { keyJobs: withKeyJobs({}, "F5", ["loud", "theme"]) }, p2 = { keyJobs: withKeyJobs(p1, "Digit1", []) }, p3 = { keyJobs: withKeyJobs(p2, "Digit1", ["dim"]) };
chk(keyJobsOf(p1).keys.F5.length === 2 && keyJobsOf(p1).keys.Digit1[0] === "dim" && !keyJobsOf(p2).keys.Digit1 && !("Digit1" in p3.keyJobs.keys), "a key's jobs are changed, taken off, and put back as they came");
chk(keyTitle("KeyR") === "R" && keyTitle("KeyR", "p") === "P" && keyTitle("AudioVolumeUp") === "Audio volume up" && jobsText(["loud", "theme"]) === "Volume up, then light or dark" && KNOBS.volume === "Volume", "keys and jobs are named in plain words");

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
await pageModules(ctx);
const p = await ctx.newPage();
p.on("pageerror", (e) => errors.push(e.message));
const prefs = () => p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {});
/* Nothing here waits for a length of time: a job's code loads when the first is done, and on a busy machine that
   takes as long as it takes. until() ends as soon as the page is as it should be; where it never is, the check after
   it says what was found. */
const until = (fn, arg) => p.waitForFunction(fn, arg, { timeout: 15000 }).then(() => true, () => false);
const kept = (key, want) => until(async ([k, w]) => { const v = ((await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {})[k]; return typeof w === "number" ? Math.abs(v - w) < 0.001 : v === w; }, [key, want]);
/* The line that says what was done comes last, when every job of the key is over. */
const says = (words) => until((w) => { const t = document.getElementById("toast"); return !!t && !t.hidden && t.textContent.trim() === w; }, words);
/* The keys' map is read again in the page's first quiet moment after a save, and quiet moments come in turn. */
const mapRead = () => p.evaluate(() => new Promise((go) => requestIdleCallback(() => go())));
const setJobs = async (keyJobs, more = {}) => { await p.evaluate(async ([k, m]) => { const x = await import(__mod("/assets/js/profiles.js")); x.updateActive((q) => { q.preferences = { ...(q.preferences || {}), ...m, keyJobs: k }; return q; }); }, [keyJobs, more]); await mapRead(); };
const toastText = () => p.evaluate(() => { const t = document.getElementById("toast"); return t && !t.hidden ? t.textContent.trim() : ""; });
/* A key the test's own keyboard may not know, as the browser sends it. */
const raw = (code, type = "keydown", repeat = false) => p.evaluate(([c, t, r]) => !(document.activeElement || document.body).dispatchEvent(new KeyboardEvent(t, { code: c, key: c, bubbles: true, cancelable: true, repeat: r })), [code, type, repeat]);

console.log("\nOn any page");
await p.goto(`${BASE}/stats/`, { waitUntil: "load" });
await setJobs({ keys: { F13: ["loud", "small"], F14: ["again"], F15: ["mute"] }, hold: "ContextMenu" }, { soundVolume: 0.5, soundTheme: "click" });
chk(await raw("F13"), "a key with a job is taken from the browser");
await says("Volume: 60 percent, text size: 1.7.");
let q = await prefs(), t = await toastText();
chk(Math.abs(q.soundVolume - 0.6) < 0.001 && Math.abs(q.fontSize - 1.7) < 0.001, "its two jobs are done, one after the other", JSON.stringify([q.soundVolume, q.fontSize]));
chk(t === "Volume: 60 percent, text size: 1.7.", "and one line says what was done", t);
await raw("F13", "keydown", true); await says("Volume: 70 percent, text size: 1.6.");
chk(Math.abs((await prefs()).soundVolume - 0.7) < 0.001, "held down, a job that goes by steps goes on");
/* The next key's line comes after anything this one would have done. */
await raw("F15", "keydown", true); await raw("F14"); await says("There is no test to repeat yet.");
chk((await toastText()) === "There is no test to repeat yet.", "a job that cannot be done here says so", await toastText());
chk((await prefs()).soundMuted !== true, "and one that does not is done once");
chk(!(await raw("F16")) && !(await raw("KeyT")), "a key with no job, and a letter, are left alone");
/* The paper is <html>'s when a picture lies behind the page. */
const theme = () => p.evaluate(() => getComputedStyle(document.documentElement.hasAttribute("data-backdrop") ? document.documentElement : document.body).backgroundColor);
const paper = (w) => { const r = document.documentElement; return getComputedStyle(r.hasAttribute("data-backdrop") ? r : document.body).backgroundColor !== w && !document.getAnimations().some((a) => a instanceof CSSTransition && [r, document.body].includes(a.effect.target)); };
const was = await theme();
await raw("ContextMenu"); await raw("KeyT"); await raw("ContextMenu", "keyup"); await until(paper, was);
chk((await theme()) !== was, "with the hold key down a letter does its job");
const now = await theme();
chk(!(await raw("KeyT")) && (await theme()) === now, "and once it is up the letter is a letter again");
await p.evaluate(() => window.openShortcuts());
const list = await p.locator("#shortcuts-overlay").textContent();
chk(/Your keys/.test(list) && /Volume up, then smaller text/.test(list) && /Menu/.test(list), "the list of shortcuts shows the person's own keys", list.slice(-400));

console.log("\nIn a test");
await setJobs({ keys: { F13: ["loud"], F14: ["theme"] }, hold: "ContextMenu" }, { soundVolume: 0.5 });
await p.goto(`${BASE}/practice/`, { waitUntil: "load" });
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 20000 });
await mapRead();
const typeSome = async (n) => { for (let i = 0; i < n; i++) { const ch = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]); await p.keyboard.type(ch); } };
await typeSome(6);
const at = await p.evaluate(() => ({ run: document.body.hasAttribute("data-running"), c: window.__tt.cursor }));
const bg = await theme();
/* The volume last: once it has turned, anything the others would have done is done. */
await raw("F14"); await raw("ContextMenu"); await raw("KeyT"); await raw("KeyP"); await raw("ContextMenu", "keyup"); await raw("F13"); await kept("soundVolume", 0.6);
const then = await p.evaluate(() => ({ run: document.body.hasAttribute("data-running"), c: window.__tt.cursor, path: location.pathname }));
chk(at.run && then.run && then.c === at.c && then.path === "/practice/" && (await theme()) === bg, "in a run a job that would disturb it is not done, and nothing is typed", JSON.stringify([at, then]));
chk(Math.abs((await prefs()).soundVolume - 0.6) < 0.001, "the volume may still be turned", String((await prefs()).soundVolume));
await typeSome(3);
chk((await p.evaluate(() => window.__tt.cursor)) === at.c + 3, "and typing goes on as it was");
await setJobs({ keys: { F13: ["fresh"] } });
const words = await p.evaluate(() => window.__tt.targetArr.slice(0, 40).join(""));
await raw("F13"); await until((w) => window.__tt.targetArr.length > 0 && window.__tt.targetArr.slice(0, 40).join("") !== w, words);
chk((await p.evaluate(() => window.__tt.targetArr.slice(0, 40).join(""))) !== words, "a key given New test starts one, in a run too");

console.log("\nOn the workbench");
await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" });
/* Ready once the drawn keys carry their jobs and the rows are filled. */
await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__fnlbl").length > 5 && document.getElementById("wb-job-key"), null, { timeout: 20000 });
await p.click('details[data-part="keys"] > summary');
await p.locator('#tt-live-keyboard-svg [data-code="KeyG"]').click();
chk((await p.inputValue("#wb-job-key")) === "KeyG", "a press on a drawn key chooses it");
await p.selectOption("#wb-job-0", "stats");
chk((await prefs()).keyJobs.keys.KeyG.join() === "stats" && (await p.locator("#wb-status").textContent()) === "G: Stats.", "and its job is kept", JSON.stringify((await prefs()).keyJobs));
await p.click("#wb-hold-press"); await p.keyboard.press("KeyH");
chk(/needed for typing/.test(await p.locator("#wb-status").textContent()) && !(await prefs()).keyJobs.hold, "a letter cannot be the key to hold");
await raw("F20"); await until(async () => !!((await import(__mod("/assets/js/profiles.js"))).getActive().preferences.keyJobs || {}).hold); await mapRead();
chk((await prefs()).keyJobs.hold === "F20", "a key that types nothing can");
await raw("F20");
chk((await p.getAttribute("#tt-live-keyboard", "data-fn")) === "on" && (await p.locator('#tt-live-keyboard-svg [data-code="KeyG"] .live-kb__fnlbl').textContent()) === "Stats", "held, it shows the jobs on the drawn keys");
await raw("F20", "keyup");
chk((await p.getAttribute("#tt-live-keyboard", "data-fn")) === null, "and let go, the letters");
await p.click('label[for="wb-fn"]');
await p.click('details[data-part="board"] > summary');
/* A key that is taken for its job goes no further than the listener that took it, so one heard here was not taken. */
await p.evaluate(() => addEventListener("keydown", (e) => { window.__heard = e.code; }));
await p.focus("#wb-layout"); await p.keyboard.press("KeyN"); await until(() => window.__heard === "KeyN");
chk((await p.evaluate(() => window.__heard)) === "KeyN" && new URL(p.url()).pathname === "/keyboard/", "with the jobs shown, a letter pressed in a list is the list's");
const targets = await p.evaluate(() => [...document.querySelectorAll("#wb-part-keys select, #wb-part-keys button.btn")].filter((e) => e.getBoundingClientRect().height && e.getBoundingClientRect().height < 43.9).map((e) => e.id));
chk(!targets.length, "every control there is 44 px tall", targets.join());
/* The closed row says what is set under it: the key and its job, or how many. */
for (const width of [320, 1280]) {
  await p.setViewportSize({ width, height: 900 });
  for (const [saved, more, want] of [
    [{}, {}, /^None$/],
    [{ keys: { F9: ["loud"] } }, {}, /^F9: volume up$/],
    [{ keys: { F9: ["loud", "theme"] } }, {}, /^F9: 2 jobs$/],
    [{ keys: { F9: ["loud"], F8: ["soft"], KeyG: ["stats"] } }, {}, /^3 keys with a job$/],
    [{ keys: { KeyN: [] } }, {}, /^1 key with no job$/],
    [{ keys: { KeyG: ["stats"] }, hold: "ContextMenu" }, { pad: { knobs: { "0:21": "volume" }, pads: {} } }, /^G: stats, hold Menu, a pad of knobs$/],
  ]) {
    await setJobs(saved, { pad: { knobs: {}, pads: {} }, ...more });
    await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" });
    await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 });
    const row = () => p.evaluate(() => { const d = document.getElementById("wb-part-keys"), v = d.querySelector("[data-value]"), r = v.getBoundingClientRect(); return { open: d.open, text: v.textContent.trim(), whole: v.scrollWidth <= v.clientWidth + 1 && r.left >= 0 && r.right <= innerWidth, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    await until((w) => new RegExp(w).test(document.querySelector("#wb-part-keys [data-value]").textContent.trim()), want.source);
    const r = await row();
    chk(!r.open && want.test(r.text) && r.whole && r.wide, `the closed row names what is set, at ${width} px: ${want.source.replace(/[\^$]/g, "")}`, JSON.stringify(r));
  }
}
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
