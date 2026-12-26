#!/usr/bin/env node
/* check-settings-effects: every setting on /settings/ does what its label
   and hint say, on the pages it reaches (the owner's request of
   2 November 2026: "Run through each setting and make sure they are
   working properly").

   Each setting is changed the way a person changes it, on the Settings
   page itself (a switch clicked, a choice picked, a slider moved), and
   the gate checks:

     - the profile holds the value Settings writes;
     - the page the setting reaches shows it: a class or attribute, a
       computed style, what the engine does with the keys typed, the
       sound module's settings and the Web Audio nodes it makes;
     - the Settings page, opened again, still shows it (it persists),
       with its changed marker;
     - the row's own Reset puts it back to the default.

   The settings that Quick settings (More, beside a test) or Test rules
   carry are changed there too, and checked the same way. Last, every
   setting at once survives a reload, stays out of a second profile,
   and comes back on switching to the first.

   Grouped by the categories of the Settings page, so a failure names
   where to look. Three browsers share the categories and the results
   are printed in the page's order; CATEGORY=look (or several, comma
   separated, by the start of each name) runs part of it in one browser,
   and SERIAL=1 runs all of it in one.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-settings-effects.mjs
          (npm run settings-effects; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import { ownKeyboard } from "./lib/own-keyboard.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { openOptions } from "./lib/test-bar.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL || "http://localhost:8765";
const CATEGORIES = ["Typing test", "While you type", "Look", "Sound", "Keyboard", "After a run", "Accessibility", "Quick settings", "Test rules", "Shared result", "Profiles"];

/* Run as three browsers side by side, each a share of the categories,
   and print what they found in the Settings page's order: one browser
   after another took about thirteen minutes. SERIAL=1 runs them in one. */
if (!process.env.CATEGORY && !process.env.SERIAL) {
  const groups = ["typing,sound,access,profiles", "while,keyboard,quick", "look,after,test,shared"];
  const t0 = Date.now();
  const outs = await Promise.all(groups.map((g) => new Promise((done) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, CATEGORY: g } });
    let out = "";
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { out += d; });
    child.on("close", (code) => done({ out, code }));
  })));
  const blocks = new Map();
  let total = [0, 0], stray = [];
  for (const { out, code } of outs) {
    let cur = null;
    for (const line of out.split("\n")) {
      const m = /^(\d+) passed, (\d+) failed/.exec(line);
      if (m) { total[0] += +m[1]; total[1] += +m[2]; cur = null; continue; }
      if (CATEGORIES.includes(line.trim())) { cur = line.trim(); blocks.set(cur, []); continue; }
      if (cur) blocks.get(cur).push(line);
      else if (line.trim()) stray.push(line);
    }
    if (code !== 0 && !/passed, \d+ failed/.test(out)) total[1]++;
  }
  for (const c of CATEGORIES) if (blocks.has(c)) console.log(`\n${c}\n${blocks.get(c).filter((l) => l.trim()).join("\n")}`);
  if (stray.length) console.log("\n" + stray.join("\n"));
  console.log(`\n${total[0]} passed, ${total[1]} failed (${Math.round((Date.now() - t0) / 1000)} s)`);
  process.exit(total[1] ? 1 : 0);
}

const ONLY = (process.env.CATEGORY || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; return ok; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });
const started = Date.now();

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
/* What the sound module asks of Web Audio, and the buzz: every
   oscillator made (its type is set at once, so it can be read back),
   every buffer played, every call to vibrate. */
await ctx.addInitScript(() => {
  window.__gtAudio = { osc: [], buf: 0, vib: 0 };
  const P = window.AudioContext && window.AudioContext.prototype;
  if (P) {
    const co = P.createOscillator;
    P.createOscillator = function () { const o = co.call(this); window.__gtAudio.osc.push(o); return o; };
    const cb = P.createBufferSource;
    P.createBufferSource = function () { window.__gtAudio.buf++; return cb.call(this); };
  }
  try { Object.defineProperty(navigator, "vibrate", { configurable: true, value: () => { window.__gtAudio.vib++; return true; } }); } catch {}
});
const page = await ctx.newPage();
page.on("pageerror", (e) => chk(false, "no uncaught error on the page", `${page.url()}: ${e.message}`));

const WORDS = "/practice/?mode=words&words=25";
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

/* ---------------- the browser ---------------- */

async function fresh() {
  await page.goto(BASE + "/privacy/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  pending = null;
}
const profile = () => page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
/* For a control the case needs alongside the one it checks, written as
   Settings writes it (profiles.js updateActive). */
async function setPrefs(prefs = {}, settings = {}) {
  if (!page.url().startsWith(BASE)) await page.goto(BASE + "/privacy/");
  await page.evaluate(async ([p, s]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((x) => { x.preferences = x.preferences || {}; x.settings = x.settings || {}; Object.assign(x.preferences, p); Object.assign(x.settings, s); return x; });
  }, [prefs, settings]);
}
/* A path into the profile: "p.key" a preference, "s.key" a setting. */
async function valueAt(path) {
  const p = await profile();
  const [g, ...rest] = path.split(".");
  let v = g === "s" ? p.settings : p.preferences;
  for (const k of rest) v = v == null ? undefined : v[k];
  return v;
}
/* Settings wires its controls in a few short tasks after its script
   loads; the count beside Show only changed is written once they all
   are, so nothing is read or pressed before then. */
const settingsReady = () => page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 });
async function openSettings() {
  await page.goto(BASE + "/settings/", { waitUntil: "domcontentloaded" });
  await settingsReady();
  /* Every fold open, as a person opens the one they need. */
  await page.evaluate(() => { for (const d of document.querySelectorAll(".settings details")) d.open = true; });
}
async function openPractice(url = WORDS) {
  await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await page.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 15000 });
}
/* A text of the case's own on the engine the page built from the
   settings, so the keys typed mean one thing. */
const useText = (t) => page.evaluate((t) => { window.__tt.start(t); window.__tt.capture && window.__tt.capture.focus(); }, t);
async function keys(list, delay = 15) {
  for (const k of list) {
    if (k.length > 1 && /^[A-Z]/.test(k)) await page.keyboard.press(k);
    else await page.keyboard.type(k, { delay });
  }
  await page.waitForTimeout(60);
}
const eng = () => page.evaluate(() => {
  const e = window.__tt;
  return { cursor: e.cursor, errors: e.errors, failed: e.failed && e.failed.reason, state: e.host.dataset.state, keys: e.totalKeystrokes };
});
const attr = (sel, a) => page.evaluate(([s, a]) => { const el = document.querySelector(s); return el ? el.getAttribute(a) : null; }, [sel, a]);
const seen = (sel) => page.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el || el.closest("[hidden]")) return false;
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0;
}, sel);
const audio = () => page.evaluate(() => ({ osc: window.__gtAudio.osc.length, types: window.__gtAudio.osc.map((o) => o.type), buf: window.__gtAudio.buf, vib: window.__gtAudio.vib }));
/* The sound module this page loaded (with its build's ?v=), and what
   it was told. */
const soundPrefs = () => page.evaluate(async () => {
  const e = performance.getEntriesByType("resource").find((r) => /\/engine\/sounds\.js/.test(r.name));
  if (!e) return null;
  return (await import(e.name)).getSoundPrefs();
});

/* ---------------- the Settings page, as a person uses it ---------------- */

/* how: { click: true } a switch, { pick: value } a list, { slide: n } a
   slider, { type: text } a box. */
async function change(id, how) {
  const sel = "#" + id;
  await page.waitForSelector(sel, { state: "attached" });
  if (how.alias) {
    /* A control kept under its old id as an alias of another (decision
       2 of plans/quiet.md): on the page, hidden, and still wired. */
    await page.locator(sel).evaluate((el) => el.click());
  } else if (how.click) {
    await page.locator(sel).evaluate((el) => el.closest("label").scrollIntoView({ block: "center" }));
    await page.locator(sel).locator("xpath=..").click();
  } else if ("pick" in how) {
    await page.selectOption(sel, String(how.pick), { force: true });
  } else if ("slide" in how) {
    await page.locator(sel).fill(String(how.slide));
    await page.locator(sel).dispatchEvent("change");
  } else if ("type" in how) {
    await page.locator(sel).fill(String(how.type));
    await page.locator(sel).blur();
  }
  await page.waitForTimeout(60);
}
const controlValue = (id) => page.evaluate((id) => { const el = document.getElementById(id); return el.type === "checkbox" ? el.checked : el.value; }, id);
const rowChanged = (id) => page.evaluate((id) => { const r = document.getElementById(id).closest(".settings__row"); return !!r && r.hasAttribute("data-changed"); }, id);
async function resetRow(id) {
  /* Reset shows in the list of changed settings; pressed here where it
     is, shown or not. */
  await page.evaluate((id) => document.getElementById(id).closest(".settings__row").querySelector(".settings-reset").click(), id);
  await page.waitForTimeout(80);
}

/* The setting changed last, still to be checked on the Settings page
   and reset there: done on the next visit, which a case needs anyway. */
let pending = null;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
async function settle() {
  if (!pending) return;
  const { id, shows, path, def, label } = pending;
  pending = null;
  const now = await controlValue(id);
  chk(same(now, shows) && await rowChanged(id), `${label}: Settings shows it after a reload, marked changed`, `${JSON.stringify(now)}`);
  await resetRow(id);
  const v = await valueAt(path);
  chk(def.some((d) => same(d, v)), `${label}: its Reset puts the default back`, JSON.stringify(v));
}

/* One setting: change it in Settings, check what was stored, check the
   effect (a function returning [ok, detail] or a list of them), and
   leave it for settle(). */
async function setting(label, id, how, { path, value, def = [undefined, null, false, "", "off"], effect, keep = false, before }) {
  await openSettings();
  await settle();
  if (before) await before();
  await change(id, how);
  if (path) {
    const v = await valueAt(path);
    chk(same(v, value), `${label}: Settings saves ${path.slice(2)} = ${JSON.stringify(value)}`, JSON.stringify(v));
  }
  const shows = await controlValue(id);
  if (effect) {
    try {
      const out = await effect();
      const list = Array.isArray(out) && Array.isArray(out[0]) ? out : [out];
      for (const [ok, name, detail] of list) chk(!!ok, `${label}: ${name}`, detail === undefined ? "" : detail);
    } catch (e) {
      chk(false, `${label}: its effect could be checked`, String(e && e.message || e).split("\n")[0]);
    }
  }
  if (!keep) pending = { id, shows, path, def, label };
}

const runOn = (name) => !ONLY.length || ONLY.some((o) => name.toLowerCase().startsWith(o));
async function category(name, fn) {
  if (!runOn(name)) return;
  console.log(`\n${name}`);
  await fresh();
  try {
    await fn();
    await openSettings();
    await settle();
  } catch (e) {
    chk(false, `${name}: the category ran to its end`, String(e && e.message || e).split("\n")[0]);
  }
}

/* ======================= Typing test ======================= */
await category("Typing test", async () => {
  await setting("Word list", "set-language", { pick: "de-1k" }, { path: "s.language", value: "de-1k", def: ["en-1k"], effect: async () => {
    await openPractice(WORDS);
    return [await attr("#tt-text", "lang") === "de", "a word test draws from the German list (its words are marked lang=de)", await attr("#tt-text", "lang")];
  } });

  await setting("Stop on error, Word", "pref-stopOnErrorMode", { pick: "word" }, { path: "p.stopOnError", value: "word", def: ["off", false], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["x", "b", " "]);
    const e = await eng();
    return [e.cursor === 2, "the space after a word with a mistake does nothing", JSON.stringify(e)];
  } });
  await setting("Stop on error, Letter", "pref-stopOnErrorMode", { pick: "letter" }, { path: "p.stopOnError", value: "letter", def: ["off", false], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["x"]);
    const e = await eng();
    return [e.cursor === 0 && e.errors === 1, "the cursor waits for the right key", JSON.stringify(e)];
  } });
  await setting("Stop cursor on error, kept as an alias of Stop on error", "pref-stopOnError", { alias: true }, { path: "p.stopOnError", value: "letter", def: ["off", false], effect: async () => {
    const list = [[await controlValue("pref-stopOnErrorMode") === "letter" && await controlValue("set-freedom") === false, "Stop on error and Allow forward typing show the same choice"]];
    await openPractice(); await useText("ab cd"); await keys(["x"]);
    const e = await eng();
    list.push([e.cursor === 0, "the cursor waits for the right key", JSON.stringify(e)]);
    return list;
  } });
  await setting("Allow forward typing past errors, off, kept as an alias of Stop on error", "set-freedom", { alias: true }, { path: "p.stopOnError", value: "letter", def: ["off", false], effect: async () => {
    const list = [[await controlValue("pref-stopOnErrorMode") === "letter" && await controlValue("pref-stopOnError") === true, "the other two controls show Letter"]];
    list.push([await page.evaluate(() => ["pref-stopOnError", "set-freedom"].every((id) => { const el = document.getElementById(id); return el.hidden && el.closest(".settings__row") === document.getElementById("pref-stopOnErrorMode").closest(".settings__row"); })), "both aliases sit hidden in the row of Stop on error"]);
    await openPractice();
    await useText("ab cd"); await keys(["x"]);
    const e = await eng();
    list.push([e.cursor === 0, "the cursor waits for the right key", JSON.stringify(e)]);
    return list;
  } });
  /* An old profile that turned the switch off before Stop on error
     existed: every control agrees with what the cursor does. */
  {
    await openSettings(); await settle();
    await setPrefs({ stopOnError: "off" }, { freedom: false });
    await openSettings();
    chk(await controlValue("set-freedom") === false && await controlValue("pref-stopOnErrorMode") === "letter", "Allow forward typing off in an old profile: Stop on error shows Letter");
    await change("pref-stopOnErrorMode", { pick: "off" });
    const p = await profile();
    chk(p.settings.freedom === true && p.preferences.stopOnError === "off" && await controlValue("set-freedom") === true, "choosing Off there lets the cursor move on again", JSON.stringify([p.settings.freedom, p.preferences.stopOnError]));
  }

  await setting("Indicate typos, Replace", "pref-indicateTypos", { pick: "replace" }, { path: "p.indicateTypos", value: "replace", def: ["below"], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["x"]);
    const r = await page.evaluate(() => { const c = document.querySelector("#tt-text .tt-char"); return { typos: document.getElementById("tt-text").dataset.typos || "", text: c.textContent, bad: c.classList.contains("tt-char--incorrect") }; });
    return [r.typos === "" && r.text === "x" && r.bad, "a wrong key shows what was typed in place of the letter", JSON.stringify(r)];
  } });
  await setting("Indicate typos, Off", "pref-indicateTypos", { pick: "off" }, { path: "p.indicateTypos", value: "off", def: ["below"], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["x"]);
    const r = await page.evaluate(() => { const c = document.querySelector("#tt-text .tt-char"); return { typos: document.getElementById("tt-text").dataset.typos, text: c.textContent, bad: c.classList.contains("tt-char--incorrect"), after: getComputedStyle(c, "::after").content }; });
    return [r.typos === "off" && r.text === "a" && r.bad && (r.after === "none" || r.after === "normal"), "color only: the letter stays and nothing is written under it", JSON.stringify(r)];
  } });
  {
    await openSettings(); await settle();
    await openPractice(); await useText("ab cd"); await keys(["x"]);
    const r = await page.evaluate(() => { const c = document.querySelector("#tt-text .tt-char"); return { typos: document.getElementById("tt-text").dataset.typos, after: getComputedStyle(c, "::after").content }; });
    chk(r.typos === "below" && r.after.includes("x"), "Indicate typos, Below (the default): the letter stays, what was typed shows under it", JSON.stringify(r));
  }
  await setting("Blind mode", "pref-blindMode", { click: true }, { path: "p.blindMode", value: true, effect: async () => {
    await openPractice("/practice/?mode=words&words=10");
    const t = await page.evaluate(() => window.__tt.target);
    await keys(["x" === t[0] ? "z" : "x"]);
    const painted = await page.evaluate(() => document.querySelectorAll("#tt-text .tt-char--incorrect").length);
    await page.keyboard.type(t.slice(1), { delay: 4 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])");
    const acc = await page.evaluate(() => { const m = [...document.querySelectorAll(".results__metric")].find((x) => /accuracy/.test(x.textContent)); return m ? parseFloat(m.querySelector(".results__value").textContent) : null; });
    return [[painted === 0, "a wrong key is painted like a right one", painted], [acc !== null && acc < 100, "and the results card still counts it", acc]];
  } });

  await setting("Confidence mode, On", "pref-confidenceMode", { pick: "on" }, { path: "p.confidenceMode", value: "on", def: ["off"], effect: async () => {
    await openPractice(); await useText("ab cde"); await keys(["a", "b", " ", "Backspace", "c", "x", "Backspace"]);
    const e = await eng();
    return [e.cursor === 4, "backspace stops at the start of the word, and works inside it", JSON.stringify(e)];
  } });
  await setting("Confidence mode, Max", "pref-confidenceMode", { pick: "max" }, { path: "p.confidenceMode", value: "max", def: ["off"], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["a", "x", "Backspace"]);
    const e = await eng();
    return [e.cursor === 2, "no backspace at all", JSON.stringify(e)];
  } });
  await setting("Strict space", "pref-strictSpace", { click: true }, { path: "p.strictSpace", value: true, effect: async () => {
    await openPractice(); await useText("abc de"); await keys(["a", " "]);
    const e = await eng();
    return [e.cursor === 2 && e.errors === 1, "a space inside a word is a mistake on that letter, and the cursor stays in the word", JSON.stringify(e)];
  } });
  {
    await openSettings();
    await settle();
    await setPrefs({ strictSpace: false });
    await openPractice(); await useText("the cat sat"); await keys(["t", "h", "e", "e", " ", "c", "a"]);
    const e = await eng();
    chk(e.cursor === 6 && e.errors === 1, "Strict matching off: a letter too many spoils its own word and the next lines up", JSON.stringify(e));
  }
  await setting("Strict matching", "pref-strictMatching", { click: true }, { path: "p.strictMatching", value: true, effect: async () => {
    await openPractice(); await useText("the cat sat"); await keys(["t", "h", "e", "e", " ", "c", "a"]);
    const e = await eng();
    const word = await page.evaluate(() => document.getElementById("tt-rules-word").textContent);
    return [[e.cursor === 7 && e.errors === 4, "each key is compared with its place, and nothing lines up", JSON.stringify(e)], [word !== "assisted" && word !== "strict", "and the test keeps its level", word]];
  } });

  /* The input extras (plans/options.md, sections 6 and 12;
     check-input-extras has the rest). */
  await setting("Delete on error, Letter", "pref-deleteOnError", { pick: "letter" }, { path: "p.deleteOnError", value: "letter", def: ["off"], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["a", "x"]);
    const e = await eng();
    return [e.cursor === 1 && e.errors === 1, "a wrong key is counted and erased, and the cursor stays", JSON.stringify(e)];
  } });
  await setting("Delete on error, Word", "pref-deleteOnError", { pick: "word" }, { path: "p.deleteOnError", value: "word", def: ["off"], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["a", "x"]);
    const e = await eng();
    return [e.cursor === 0 && e.errors === 1, "a wrong key erases the word typed so far", JSON.stringify(e)];
  } });
  await setting("Opposite-hand Shift", "pref-oppositeShift", { click: true }, { path: "p.oppositeShift", value: true, effect: async () => {
    await openPractice();
    const word = await page.evaluate(() => document.getElementById("tt-rules-word").textContent);
    await useText("Fa Ja");
    await page.keyboard.down("ShiftLeft"); await page.keyboard.press("KeyF"); await page.keyboard.up("ShiftLeft");
    const e = await eng();
    return [[word === "strict", "the rule button says strict", word], [e.cursor === 1 && e.errors === 1, "F with the left Shift is a wrong key", JSON.stringify(e)]];
  } });
  await setting("British spelling", "pref-britishSpelling", { click: true }, { path: "p.britishSpelling", value: true, effect: async () => {
    await openPractice("/practice/?mode=words&words=1000");
    const t = await page.evaluate(() => window.__tt.target.split(" "));
    return [t.includes("favourite") && !t.includes("favorite"), "an English word test is drawn in British spelling (favourite)"];
  } });

  await setting("Difficulty, Expert", "pref-difficulty", { pick: "expert" }, { path: "p.difficulty", value: "expert", def: ["normal"], effect: async () => {
    await openPractice();
    const word = await page.evaluate(() => document.getElementById("tt-rules-word").textContent);
    await useText("ab cd"); await keys(["x", "b", " "]);
    const e = await eng();
    return [[word === "expert", "the rule button says expert", word], [e.failed === "expert" && await attr("#tt-stage", "data-failed") === "expert", "a word left with a mistake fails the run", JSON.stringify(e)]];
  } });
  await setting("Difficulty, Master", "pref-difficulty", { pick: "master" }, { path: "p.difficulty", value: "master", def: ["normal"], effect: async () => {
    await openPractice(); await useText("ab cd"); await keys(["x"]);
    const e = await eng();
    return [e.failed === "master", "the first wrong key fails the run", JSON.stringify(e)];
  } });
  await setting("Minimum speed", "pref-minWpm", { type: 400 }, { path: "p.minWpm", value: 400, def: [0, undefined, null], effect: async () => {
    await openPractice(); await useText("ab cd ef gh ij");
    await page.keyboard.type("ab cd ef ", { delay: 70 }); await page.waitForTimeout(60);
    const e = await eng();
    return [e.failed === "minWpm", "a run under it fails at the end of the third word", JSON.stringify(e)];
  } });
  await setting("Minimum accuracy", "pref-minAcc", { type: 100 }, { path: "p.minAcc", value: 100, def: [0, undefined, null], effect: async () => {
    await openPractice(); await useText("ab cd ef gh ij");
    await keys(["x", "b", " ", "c", "d", " ", "e"]);
    const before = (await eng()).failed;
    await keys(["f", " "]);
    const e = await eng();
    return [before === null && e.failed === "minAcc", "a run under it fails, from the third word on", JSON.stringify([before, e])];
  } });
  await setting("Minimum burst", "pref-minBurst", { type: 400 }, { path: "p.minBurst", value: 400, def: [0, undefined, null], effect: async () => {
    await openPractice(); await useText("ab cd ef");
    await page.keyboard.type("ab ", { delay: 80 }); await page.waitForTimeout(60);
    const e = await eng();
    return [e.failed === "minBurst", "one word typed slower than it fails the run", JSON.stringify(e)];
  } });

  const assist = (label, id, path, text, typed, want) => setting(label, id, { click: true }, { path, value: true, effect: async () => {
    await openPractice();
    const word = await page.evaluate(() => document.getElementById("tt-rules-word").textContent);
    await useText(text); await keys(typed);
    const e = await eng();
    return [[word === "assisted", "the rule button says assisted", word], [want(e), "the engine takes it", JSON.stringify(e)]];
  } });
  await assist("Forgive errors", "pref-forgiveErrors", "p.forgiveErrors", "abc de", ["b"], (e) => e.cursor === 2 && e.errors === 1);
  /* Space skips words was the fifth until every test did what it did. */
  {
    await openSettings();
    await settle();
    await setPrefs({ spaceSkipsWords: true });
    await openPractice();
    const word = await page.evaluate(() => document.getElementById("tt-rules-word").textContent);
    await useText("abc de"); await keys(["a", " "]);
    const e = await eng();
    chk(word !== "assisted" && e.cursor === 4, "Space skips words left on in an old profile helps nothing and marks nothing: every test goes on at a space", JSON.stringify([word, e]));
    await setPrefs({ spaceSkipsWords: false });
  }
  await assist("Ignore capitalization", "pref-ignoreCapitalization", "p.ignoreCapitalization", "abc de", ["A", "B", "C"], (e) => e.cursor === 3 && e.errors === 0);
  await assist("Skip punctuation", "pref-skipPunctuation", "p.skipPunctuation", "a, b", ["a", " "], (e) => e.cursor === 3 && e.errors === 0);
  await assist("Lazy mode", "pref-lazyMode", "p.lazyMode", "été x", ["e", "t", "e"], (e) => e.cursor === 3 && e.errors === 0);

  /* Letter is the stricter rule, and leaves no mistake behind, as Word
     does at the space. */
  {
    await openSettings(); await settle();
    await setPrefs({ stopOnError: "letter", forgiveErrors: true });
    await openPractice(); await useText("abc de"); await keys(["b"]);
    const a = await eng();
    await useText("abc de"); await keys(["a", " "]);
    const b = await eng();
    chk(a.cursor === 0 && b.cursor === 1, "Stop on error, Letter, with Forgive errors: the cursor still waits for the right key", JSON.stringify([a, b]));
    chk(await page.evaluate(() => document.getElementById("tt-rules-word").textContent) === "assisted", "and the run is still assisted, as Settings says of any assist");
    await setPrefs({ stopOnError: "word" });
    await openPractice(); await useText("abc de"); await keys(["b", "c", " "]);
    const w = await eng();
    chk(w.cursor === 3, "Stop on error, Word, with Forgive errors: the forgiven letter is a mistake the space will not leave", JSON.stringify(w));
    await setPrefs({ stopOnError: "off", forgiveErrors: false });
  }

  const restart = (label, pick, key) => setting(label, "pref-quickRestart", { pick }, { path: "p.quickRestart", value: pick, def: ["off"], effect: async () => {
    await openPractice();
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t.slice(0, 4), { delay: 15 });
    await page.keyboard.press(key); await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({ cursor: window.__tt.cursor, state: document.getElementById("tt-stage").dataset.state, card: !document.getElementById("tt-results").hidden }));
    return [r.cursor === 0 && r.state === "ready" && !r.card, `${key} alone starts the test again`, JSON.stringify(r)];
  } });
  await restart("Quick restart, Tab", "tab", "Tab");
  await restart("Quick restart, Esc", "esc", "Escape");
  await restart("Quick restart, Enter", "enter", "Enter");
  {
    await openSettings(); await settle();
    await openPractice();
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t.slice(0, 4), { delay: 15 });
    await page.keyboard.press("Tab"); await page.waitForTimeout(150);
    const armed = await page.evaluate(() => ({ armed: document.getElementById("tt-stage").dataset.restartArmed, cursor: window.__tt.cursor }));
    chk(armed.armed === "true" && armed.cursor === 4, "Quick restart, Off (the default): Tab only asks for Enter", JSON.stringify(armed));
  }
});

/* ======================= While you type ======================= */
await category("While you type", async () => {
  /* The readouts show once a run is going. */
  const going = async () => { await openPractice(); await page.keyboard.type("q"); await page.waitForTimeout(120); };
  const readout = (label, id, path, value, a, metric) => setting(label, id, { click: true }, { path, value, def: [false, undefined], effect: async () => {
    await going();
    return [await attr("#tt-live", a) === "true" && await seen(`#tt-live .live-stats__metric--${metric}`), "the readout shows above the text while you type"];
  } });
  await readout("Show live speed", "set-live-wpm", "s.showLiveWPM", true, "data-show-wpm", "wpm");
  await readout("Show live accuracy", "pref-showLiveAccuracy", "p.showLiveAccuracy", true, "data-show-acc", "acc");
  await readout("Show live burst", "pref-showLiveBurst", "p.showLiveBurst", true, "data-show-burst", "burst");
  {
    await openSettings(); await settle();
    await going();
    chk(await attr("#tt-live", "data-show-wpm") === "false" && !(await seen("#tt-live .live-stats__metric--wpm")) && await seen("#tt-live .live-stats__metric--time"), "by default only the time or the words left shows");
  }
  await setting("Recent average", "pref-showAverage", { pick: "both" }, { path: "p.showAverage", value: "both", def: ["off"], before: async () => {
    const at = new Date(Date.now() - 60000).toISOString();
    await page.evaluate(async (at) => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.sessions = [{ id: "s_avg1", at, mode: "words", wpm: 54, acc: 96, raw: 56, cons: 80, chars: 100, correctChars: 96, errors: 4 }]; return p; }); }, at);
  }, effect: async () => {
    await openPractice();
    const v = await page.evaluate(() => (document.querySelector("[data-live='avg']") || {}).textContent || "");
    return [await attr("#tt-live", "data-avg") === "both" && /54\.00\s*wpm/.test(v) && /96%/.test(v), "the average of the mode's runs shows beside the timer", v];
  } });
  for (const [pick, timeText, bar] of [["off", false, false], ["bar", false, true], ["text", true, false]]) {
    await setting(`Timer and progress, ${pick}`, "pref-timerStyle", { pick }, { path: "p.timerStyle", value: pick, def: ["both", undefined], effect: async () => {
      await openPractice("/practice/?mode=time&duration=30");
      await page.keyboard.type("a"); await page.waitForTimeout(120);
      const r = { style: await page.evaluate(() => document.body.dataset.timerStyle), text: await seen("#tt-live .live-stats__metric--time"), bar: await page.evaluate(() => { const f = document.getElementById("tt-progress-fill") || document.getElementById("tt-timer-fill"); const b = f && (f.parentElement || f); return !!b && getComputedStyle(b).display !== "none" && getComputedStyle(b).visibility !== "hidden" && b.getBoundingClientRect().height > 0; }) };
      return [r.style === pick && r.text === timeText && r.bar === bar, `the seconds ${timeText ? "show" : "do not show"}, the bar ${bar ? "shows" : "does not"}`, JSON.stringify(r)];
    } });
  }
  for (const pick of ["bar", "corner"]) {
    await setting(`Readout style, ${pick}`, "pref-liveStyle", { pick }, { path: "p.liveStyle", value: pick, def: ["text"], effect: async () => {
      await openPractice();
      return [await attr("#tt-live", "data-style") === pick, "the readouts take that style"];
    } });
  }
  /* How often speed and accuracy refresh, with both shown: counted
     over the first three lines of a word test. */
  const refreshes = async () => {
    await openPractice("/practice/?mode=words&words=50");
    const t = await page.evaluate(() => window.__tt.target);
    const shots = [];
    for (let i = 0; i < 150 && i < t.length; i++) {
      await page.keyboard.type(i === 2 ? "#" : t[i]);
      if (i % 3 === 2) shots.push(await page.evaluate(() => document.querySelector("[data-live='wpm']").textContent + "/" + document.querySelector("[data-live='acc']").textContent));
    }
    const lines = await page.evaluate(() => { const r = window.__tt.renderer; return new Set(Array.from({ length: window.__tt.cursor }, (_, i) => r.lineTop(i))).size; });
    return { changes: shots.filter((v, i) => i > 0 && v !== shots[i - 1]).length, lines, last: shots[shots.length - 1] };
  };
  await setPrefs({ showLiveAccuracy: true });
  await page.evaluate(async () => (await import("/assets/js/profiles.js")).setLiveSpeed(true));
  {
    await openSettings(); await settle();
    const r = await refreshes();
    chk(r.changes >= 10, "Update speed and accuracy every Word (the default): they refresh word by word", JSON.stringify(r));
  }
  await setting("Update speed and accuracy every Line", "pref-reportFrequency", { pick: "line" }, { path: "p.reportFrequency", value: "line", def: ["word"], effect: async () => {
    const r = await refreshes();
    return [r.changes >= 1 && r.changes <= r.lines, "they refresh once per line", JSON.stringify(r)];
  } });
  await setting("Update speed and accuracy every Page", "pref-reportFrequency", { pick: "page" }, { path: "p.reportFrequency", value: "page", def: ["word"], effect: async () => {
    const r = await refreshes();
    return [r.changes === 0 && r.last === "0.00/100", "they wait for the end of the run", JSON.stringify(r)];
  } });
  await setPrefs({ showLiveAccuracy: false });
  await page.evaluate(async () => (await import("/assets/js/profiles.js")).setLiveSpeed(false));

  await setting("Pace cursor, a speed I choose", "pref-paceCaret", { pick: "custom" }, { path: "p.paceCaret", value: "custom", effect: async () => {
    const row = await seen("#pref-paceCaretWpm-row");
    await change("pref-paceCaretWpm", { type: 120 });
    const stored = await valueAt("p.paceCaretWpm");
    await openPractice();
    const wpm = await page.evaluate(() => (window.__ttPaceCaret ? window.__ttPaceCaret.wpm : 0));
    return [[row, "its speed row shows"], [stored === 120 && wpm === 120, "a second cursor races at 120 wpm", `${stored} ${wpm}`]];
  } });
  /* The profile holds one word test, at 54 wpm (Recent average, above). */
  await setting("Pace cursor, my average", "pref-paceCaret", { pick: "average" }, { path: "p.paceCaret", value: "average", effect: async () => {
    await openPractice();
    const words = await page.evaluate(() => (window.__ttPaceCaret ? Math.round(window.__ttPaceCaret.wpm) : 0));
    await openPractice("/practice/?mode=time&duration=30");
    const none = await page.evaluate(() => (window.__ttPaceCaret ? window.__ttPaceCaret.wpm : 0));
    return [[words === 54, "it races the mean of the mode's runs", words], [none === 40, "with no run to measure in the mode, it moves at 40 wpm", none]];
  } });
  await setting("Pace cursor, a tag", "pref-paceCaret", { pick: "tag" }, { path: "p.paceCaret", value: "tag", effect: async () => {
    const row = await seen("#pref-paceCaretTag-row");
    const opts = await page.evaluate(() => [...document.getElementById("pref-paceCaretTag").options].map((o) => o.value));
    await change("pref-paceCaretTag", { pick: opts[1] });
    return [row && await valueAt("p.paceCaretTag") === opts[1], "its tag row shows, and the tag chosen is saved", opts[1]];
  } });
  await setPrefs({ paceCaretTag: null });
  await setting("Race your last try on Repeat", "pref-paceRepeat", { click: true }, { path: "p.paceRepeat", value: true, effect: async () => {
    await openPractice("/practice/?mode=words&words=5");
    const first = await page.evaluate(() => !window.__ttPaceCaret);
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t, { delay: 45 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-repeat", { timeout: 15000 });
    const tried = Math.round((await profile()).sessions[0].wpm);
    await page.click("#tt-repeat");
    await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.finished);
    const rep = await page.evaluate(() => (window.__ttPaceCaret ? Math.round(window.__ttPaceCaret.wpm) : 0));
    return [first && Math.abs(rep - tried) <= 1, "Repeat races the try just finished", `${rep} vs ${tried}`];
  } });

  /* Test bar (S9): one list where Hide UI and Hide the mode bar were two
     switches; the two old controls are its aliases, hidden in its row. */
  await setting("Test bar, Hidden", "pref-testBar", { pick: "hidden" }, { path: "p.hideUI", value: true, effect: async () => {
    const alias = await page.evaluate(() => ["pref-hideUI", "pref-hideToolbar"].map((id) => { const el = document.getElementById(id); return [el.hidden, el.checked, el.closest(".settings__row") === document.getElementById("pref-testBar").closest(".settings__row")]; }));
    if (!same(alias, [[true, true, true], [true, false, true]])) return [false, "the alias Hide UI is on, hidden in the row of Test bar", JSON.stringify(alias)];
    await openPractice();
    const r = { cls: await page.evaluate(() => document.body.classList.contains("is-hide-ui")), bar: await seen(".mode-bar"), actions: await seen(".test-bar__actions") };
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t.slice(0, 5), { delay: 10 });
    await page.keyboard.press("Escape");
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 5000 }).catch(() => {});
    const card = await seen("#tt-results");
    return [[r.cls && !r.bar && !r.actions, "the whole bar above the text is gone", JSON.stringify(r)], [card, "Esc still ends the test"]];
  } });
  await setting("Test bar, Without the modes", "pref-testBar", { pick: "modes" }, { path: "p.hideToolbar", value: true, effect: async () => {
    await openPractice();
    const r = { bar: await seen(".mode-bar"), restart: await seen("#tt-restart"), sound: await seen("#tt-sound") };
    /* Sound left the bar for your picture's menu in release 200. */
    return [!r.bar && r.restart && !r.sound, "the mode bar goes, Restart stays", JSON.stringify(r)];
  } });
  await setting("Auto-scroll, off", "pref-autoScroll", { click: true }, { path: "p.autoScroll", value: false, def: [true, undefined], effect: async () => {
    await openPractice("/practice/?book=a-christmas-carol&ch=0&page=0");
    return [await page.evaluate(() => window.__tt.renderer.autoScroll === false), "a book page no longer follows the cursor"];
  } });
  const caps = async () => {
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", code: "ShiftLeft", modifierCapsLock: true, bubbles: true })));
    return page.evaluate(() => document.getElementById("tt-caps").textContent.trim());
  };
  {
    await openSettings(); await settle();
    await openPractice();
    chk(await caps() === "Caps Lock is on", "Caps Lock warning (on by default): a line says so while Caps Lock is on");
  }
  await setting("Caps Lock warning, off", "pref-capsLockWarning", { click: true }, { path: "p.capsLockWarning", value: false, def: [true, undefined], effect: async () => {
    await openPractice();
    return [await caps() === "", "nothing shows"];
  } });
  await setting("Show ticker", "pref-showTicker", { click: true }, { path: "p.showTicker", value: true, effect: async () => {
    await openPractice();
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t.slice(0, 3) + "#", { delay: 20 });
    const r = await page.evaluate(() => ({ ok: document.querySelectorAll("#tt-live-ticker .is-ok").length, bad: document.querySelectorAll("#tt-live-ticker .is-bad").length, wpm: document.getElementById("tt-live-ticker-wpm").textContent }));
    return [await seen("#tt-live-ticker") && r.ok === 3 && r.bad === 1 && /wpm/.test(r.wpm), "a strip under the text marks each key, beside the speed", JSON.stringify(r)];
  } });
});

/* ======================= Look ======================= */
await category("Look", async () => {
  /* The theme grid, one setting with its own Reset. */
  {
    await openSettings();
    await page.evaluate(() => document.querySelector('.theme-card[data-theme-id="nord"] .theme-card__pick').click());
    await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "nord", null, { timeout: 5000 }).catch(() => {});
    chk(await valueAt("p.themePreset") === "nord", "Theme: a card in the grid saves the theme", await valueAt("p.themePreset"));
    await openPractice();
    chk(await attr("html", "data-theme") === "nord", "Theme: the practice page is in it");
    await openSettings();
    chk(await page.evaluate(() => document.getElementById("settings-theme-row").hasAttribute("data-changed")), "Theme: Settings marks it changed after a reload");
    await page.locator("#settings-theme-row .settings-reset").click();
    await page.waitForTimeout(400);
    const now = await attr("html", "data-theme");
    chk(now === "light" || now === "dark", "Theme: its Reset puts on the site's own Light or Dark", now);
  }
  await setting("Follow my system", "pref-themeFollowSystem", { click: true }, { path: "p.themeFollowSystem", value: true, before: () => page.emulateMedia({ colorScheme: "dark" }), effect: async () => {
    await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark", null, { timeout: 3000 }).catch(() => {});
    const a = await attr("html", "data-theme");
    await page.emulateMedia({ colorScheme: "light" });
    await page.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "light", null, { timeout: 3000 }).catch(() => {});
    const b = await attr("html", "data-theme");
    await page.emulateMedia({ colorScheme: null });
    return [a === "dark" && b === "light", "the site switches with the system, and at once", `${a} -> ${b}`];
  } });
  await setting("Random theme after each run, a dark theme", "pref-randomTheme", { pick: "dark" }, { path: "p.randomTheme", value: "dark", effect: async () => {
    await openPractice("/practice/?mode=words&words=10");
    const before = await attr("html", "data-theme");
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t, { delay: 4 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])");
    await page.waitForFunction((b) => document.documentElement.getAttribute("data-theme") !== b, before, { timeout: 5000 }).catch(() => {});
    const r = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), scheme: getComputedStyle(document.documentElement).colorScheme }));
    return [r.theme !== before && r.scheme === "dark", "a saved run puts on another theme, a dark one", `${before} -> ${JSON.stringify(r)}`];
  } });
  await setting("Background picture", "pref-background", { pick: "twilight" }, { path: "p.background", value: "twilight", effect: async () => {
    const rows = await page.evaluate(() => ["background-look", "pref-backgroundDim-row", "pref-backgroundBlur-row"].every((id) => !document.getElementById(id).hidden));
    await openPractice();
    /* The picture is put on once it has loaded, so wait for it here as
       on Stats below rather than reading the page the moment it is ready. */
    await page.waitForFunction(() => document.documentElement.getAttribute("data-backdrop"), null, { timeout: 5000 }).catch(() => {});
    const a = await attr("html", "data-backdrop");
    await page.goto(BASE + "/stats/"); await page.waitForFunction(() => document.documentElement.getAttribute("data-backdrop"), null, { timeout: 5000 }).catch(() => {});
    const b = await attr("html", "data-backdrop");
    return [[rows, "its dimming and blur rows show"], [a === "twilight" && b === "twilight", "it is behind the practice page and the stats page", `${a} ${b}`]];
  } });
  {
    await openSettings(); await settle();
    await setPrefs({ background: "twilight", dailyPicture: false });
    await openSettings();
    const dim0 = await controlValue("pref-backgroundDim");
    const other = await page.evaluate((d) => [...document.getElementById("pref-backgroundDim").options].map((o) => o.value).find((v) => v !== d), dim0);
    const blur0 = await controlValue("pref-backgroundBlur");
    const otherBlur = await page.evaluate((d) => [...document.getElementById("pref-backgroundBlur").options].map((o) => o.value).find((v) => v !== d), blur0);
    /* The picture is put on once it has loaded, and data-backdrop-dim
       with it (backdrop.js): wait for it before reading the two. */
    const applied = () => page.waitForFunction(() => document.documentElement.hasAttribute("data-backdrop-dim"), null, { timeout: 5000 }).catch(() => {});
    await openPractice(); await applied(); const before = await attr("html", "data-backdrop-dim");
    const blurBefore = await attr("html", "data-backdrop-blur");
    await setting("Dimming", "pref-backgroundDim", { pick: other }, { path: "p.backgroundDim", value: other, def: [undefined, null, dim0], effect: async () => {
      await openPractice(); await applied();
      const now = await attr("html", "data-backdrop-dim");
      return [now !== before, "the page color over the picture changes", `${before} -> ${now}`];
    } });
    await setting("Blur", "pref-backgroundBlur", { pick: otherBlur }, { path: "p.backgroundBlur", value: otherBlur, def: [undefined, null, blur0], effect: async () => {
      await openPractice(); await applied();
      const now = await attr("html", "data-backdrop-blur");
      return [now !== blurBefore, "the picture's blur changes", `${blurBefore} -> ${now}`];
    } });
    await openSettings(); await settle();
    await setPrefs({ background: "" });
  }

  await setting("Typing font", "pref-typingFont", { pick: "fira-code" }, { path: "p.typingFont", value: "fira-code", def: ["jetbrains-mono"], effect: async () => {
    await openPractice();
    const r = await page.evaluate(() => ({ id: document.documentElement.getAttribute("data-typing-font-id"), fam: getComputedStyle(document.getElementById("tt-text")).fontFamily }));
    return [r.id === "fira-code" && /Fira Code/.test(r.fam), "the text is set in it", JSON.stringify(r)];
  } });
  await setting("Typing font size", "pref-fontSize", { slide: 2.6 }, { path: "p.fontSize", value: 2.6, def: [null, undefined], effect: async () => {
    await openPractice();
    const r = await page.evaluate(() => ({ fs: getComputedStyle(document.getElementById("tt-text")).fontSize, root: parseFloat(getComputedStyle(document.documentElement).fontSize) }));
    return [Math.abs(parseFloat(r.fs) - 2.6 * r.root) < 0.5, "the text is 2.6 rem", JSON.stringify(r)];
  } });
  await setting("Line width", "pref-maxLineWidth", { slide: 50 }, { path: "p.maxLineWidth", value: 50, def: [null, undefined], effect: async () => {
    await openPractice();
    return [(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--typing-max-width").trim())).startsWith("calc(50 * 0.6 * "), "lines run to 50 characters at most"];
  } });
  await setting("Local font", "pref-typingFontLocal", { type: "Courier New" }, { path: "p.typingFontLocal", value: "Courier New", def: ["", undefined, null], effect: async () => {
    await openPractice();
    const fam = await page.evaluate(() => getComputedStyle(document.getElementById("tt-text")).fontFamily);
    return [/^"?Courier New/.test(fam) && await attr("html", "data-typing-font-id") === "local", "it overrides the picker", fam];
  } });
  for (const pick of ["bar", "bullet"]) {
    await setting(`Whitespace mark, ${pick}`, "pref-whitespaceMark", { pick }, { path: "p.whitespaceMark", value: pick, def: ["none"], effect: async () => {
      await openPractice();
      const r = await page.evaluate(() => { const s = document.querySelector("#tt-text .tt-char--space"); const b = getComputedStyle(s, "::before"); return { ws: document.documentElement.getAttribute("data-whitespace"), display: b.display, content: b.content }; });
      return [r.ws === pick && r.display !== "none" && r.content !== "none", "spaces carry the mark", JSON.stringify(r)];
    } });
  }
  const lookCase = (label, id, key, token, extra) => setting(label, id, { click: true }, { path: "p." + key, value: true, effect: async () => {
    await openPractice();
    const look = (await attr("#tt-stage", "data-look")) || "";
    const list = [[look.split(" ").includes(token), `the stage carries "${token}"`, look]];
    if (extra) list.push(await extra());
    return list;
  } });
  await lookCase("Smooth line scrolling", "pref-smoothLines", "smoothLines", "smooth", async () => [await page.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-text__inner")).transitionDuration) !== "0s", "the lines slide"]);
  /* Highlight is a choice since the input extras (plans/options.md,
     section 12): the current word, and up to three after it. */
  await setting("Highlight, the current word", "pref-highlightWord", { pick: "current" }, { path: "p.highlightWord", value: "current", def: ["off", false], effect: async () => {
    await openPractice();
    const look = (await attr("#tt-stage", "data-look")) || "";
    const r = await page.evaluate(() => { const w = document.querySelector(".tt-word--current"); return w ? getComputedStyle(w).backgroundColor : null; });
    return [[look.split(" ").includes("word"), 'the stage carries "word"', look], [r && r !== "rgba(0, 0, 0, 0)", "the word under the cursor sits on a band", r]];
  } });
  await setting("Highlight, the next two", "pref-highlightWord", { pick: "next2" }, { path: "p.highlightWord", value: "next2", def: ["off", false], effect: async () => {
    await openPractice();
    const r = await page.evaluate(() => {
      const ws = [...document.querySelectorAll("#tt-text .tt-word")];
      const i = ws.findIndex((w) => w.classList.contains("tt-word--current"));
      return ws.slice(i, i + 4).map((w) => getComputedStyle(w).backgroundColor !== "rgba(0, 0, 0, 0)");
    });
    return [same(r, [true, true, true, false]), "the current word and the next two sit on the band, and no more", JSON.stringify(r)];
  } });
  await lookCase("Flip the colors", "pref-flipColors", "flipColors", "flip", async () => {
    const r = await page.evaluate(() => ({ untyped: getComputedStyle(document.querySelector("#tt-text .tt-char:not(.tt-char--correct)")).color, fg: getComputedStyle(document.body).color }));
    return [r.untyped === r.fg, "the text still to type is in the bright text color", JSON.stringify(r)];
  });
  await lookCase("Colorful words", "pref-colorfulWords", "colorfulWords", "colorful", async () => [!!(await page.evaluate(() => document.getElementById("tt-stage").style.getPropertyValue("--tt-colorful"))), "the accent color is worked out for the text"]);
  for (const pick of ["fade", "glow"]) {
    await setting(`Typed letters, ${pick}`, "pref-typedEffect", { pick }, { path: "p.typedEffect", value: pick, def: ["off"], effect: async () => {
      await openPractice();
      return [((await attr("#tt-stage", "data-look")) || "").includes("fx-" + pick), `the stage carries "fx-${pick}"`];
    } });
  }
  await setting("Show all lines in word tests", "pref-showAllLines", { click: true }, { path: "p.showAllLines", value: true, effect: async () => {
    await openPractice("/practice/?mode=words&words=100");
    const all = await page.evaluate(() => document.getElementById("tt-text").classList.contains("tt-text--full"));
    await setPrefs({ tapeDisplay: true });
    await openPractice("/practice/?mode=words&words=100");
    const tape = await page.evaluate(() => document.getElementById("tt-text").className);
    await setPrefs({ tapeDisplay: false });
    return [[all, "a word test shows every line"], [/tt-text--tape/.test(tape) && !/tt-text--full/.test(tape), "on tape it keeps its one line", tape]];
  } });

  const caretOn = async (url) => { await openPractice(url); return page.evaluate(() => document.querySelector("#tt-text .tt-caret").className); };
  for (const pick of ["thin", "thick", "block", "outline", "box", "underline", "dot"]) {
    await setting(`Cursor style, ${pick}`, "set-caret", { pick }, { path: "s.caret", value: pick, def: ["line"], effect: async () => {
      const c = await caretOn(WORDS);
      const list = [[c.includes("tt-caret--" + pick), "the cursor takes that shape", c]];
      /* One of them on the other pages that type, too. */
      if (pick === "block") {
        const other = [await caretOn("/practice/?lesson=1"), await caretOn("/practice/?book=a-christmas-carol&ch=0&page=0"), await caretOn("/")];
        list.push([other.every((x) => x.includes("tt-caret--block")), "on a lesson, a book page and the home page as well", other.join(" | ")]);
      }
      return list;
    } });
  }
  /* The glide is a transform animation on each move (renderer.js, _glide):
     type one letter and read how long the cursor slides, in ms, or "none". */
  const glide = async () => {
    await page.keyboard.type(await page.evaluate(() => window.__tt.target[0]));
    const d = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => ok(document.querySelector("#tt-text .tt-caret").getAnimations().map((a) => a.effect.getTiming().duration)))));
    return d.length ? String(d[0]) : "none";
  };
  {
    await openSettings(); await settle();
    await openPractice();
    const g = await glide();
    chk(g === "80", "Smooth cursor motion (on by default): the cursor glides, fast by default (the owner, December 22, 2026)", g);
    /* The slide adds to the cursor's own transform, so an underline, a dot
       or a wedge stays under the letter while it glides (the owner's
       report of December 16, 2026: it rode at the letter's top). */
    await page.keyboard.type(await page.evaluate(() => window.__tt.target[1]));
    const comp = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => { const a = document.querySelector("#tt-text .tt-caret").getAnimations()[0]; ok(a ? a.effect.composite : "none"); })));
    chk(comp === "add", "the glide is added to the cursor's own transform, never in its place", comp);
  }
  await setting("Smooth cursor motion, off", "set-smooth-caret", { click: true }, { path: "s.smoothCaret", value: false, def: [true, undefined], effect: async () => {
    await openPractice();
    const g = await glide();
    return [g === "none" && await attr("html", "data-caret-smooth") === null, "the cursor jumps", g];
  } });
  for (const [pick, d] of [["medium", "120"], ["slow", "180"]]) {
    await setting(`Cursor glide speed, ${pick}`, "pref-caretSmoothSpeed", { pick }, { path: "p.caretSmoothSpeed", value: pick, def: ["fast", undefined], effect: async () => {
      await openPractice();
      const g = await glide();
      return [g === d, `the glide takes ${d} ms`, g];
    } });
  }
});

/* ======================= Sound ======================= */
await category("Sound", async () => {
  {
    await openPractice();
    await page.keyboard.type("q#"); await page.waitForTimeout(100);
    const a = await audio();
    chk(a.osc === 0 && a.buf === 0, "Sound theme Off (the default): typing makes no sound", JSON.stringify(a));
  }
  await setting("Sound theme, Click", "pref-soundTheme", { pick: "click" }, { path: "p.soundTheme", value: "click", effect: async () => {
    await openPractice();
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t.slice(0, 3), { delay: 20 }); await page.waitForTimeout(80);
    const a = await audio();
    await page.goto(BASE + "/practice/race/"); await page.waitForTimeout(500);
    const g = await soundPrefs();
    return [[a.osc + a.buf >= 3, "each key makes a sound", JSON.stringify(a)], [g && g.theme === "click", "a game plays it too", JSON.stringify(g)]];
  } });
  /* The error sound and the time warning need a sound theme. */
  const withClick = () => setPrefs({ soundTheme: "click" });
  const wrongKeyTypes = async () => {
    await openPractice(); await useText("ab cd");
    await page.keyboard.type("a"); await page.waitForTimeout(40);
    const before = (await audio()).types.length;
    await page.keyboard.type("x"); await page.waitForTimeout(60);
    return (await audio()).types.slice(before);
  };
  {
    await openSettings(); await settle();
    await withClick();
    const t = await wrongKeyTypes();
    chk(t.join() === "sawtooth", "Error sound, Thud (the default): a wrong key thuds", t.join());
  }
  for (const [pick, want] of [["buzz", "sawtooth,square"], ["tick", "triangle"], ["off", ""]]) {
    await setting(`Error sound, ${pick}`, "pref-errorSound", { pick }, { path: "p.errorSound", value: pick, def: ["thud", undefined], before: withClick, effect: async () => {
      const t = await wrongKeyTypes();
      await page.goto(BASE + "/practice/storm/"); await page.waitForTimeout(400);
      const g = await soundPrefs();
      return [[t.join() === want, "a wrong key makes that sound", t.join() || "(none)"], [g && g.errorSound === pick, "and a game knows it", JSON.stringify(g)]];
    } });
  }
  await setting("Volume, 0", "pref-soundVolume", { slide: 0 }, { path: "p.soundVolume", value: 0, def: [0.5], before: withClick, effect: async () => {
    await openPractice();
    await page.keyboard.type("q#"); await page.waitForTimeout(80);
    const a = await audio();
    const games = [];
    for (const g of ["/practice/boss/", "/practice/game/", "/practice/storm/"]) { await page.goto(BASE + g); await page.waitForTimeout(400); games.push((await soundPrefs() || {}).volume); }
    return [[a.osc + a.buf === 0, "silence on the practice page", JSON.stringify(a)], [games.every((v) => v === 0), "and in the games", JSON.stringify(games)]];
  } });
  await setting("Time warning, 5 seconds", "pref-timeWarning", { pick: "5" }, { path: "p.timeWarning", value: "5", def: ["0", undefined], before: withClick, effect: async () => {
    const sines = async () => {
      await openPractice("/practice/?mode=time&duration=15");
      await page.keyboard.type("a"); await page.waitForTimeout(80);
      const before = (await audio()).types.filter((x) => x === "sine").length;
      await page.evaluate(() => { window.__tt.startTs -= 11000; });
      await page.waitForTimeout(300);
      return (await audio()).types.filter((x) => x === "sine").length - before;
    };
    const on = await sines();
    await setPrefs({ soundTheme: "off" });
    const off = await sines();
    return [[on === 2, "a double tick 5 seconds before the end", on], [off === 0, "not with the sound theme Off, as its hint says", off]];
  } });
  await setting("Buzz on a mistake", "pref-haptics", { click: true }, { path: "p.haptics", value: true, effect: async () => {
    await openPractice(); await useText("ab cd");
    await page.keyboard.type("ax"); await page.waitForTimeout(60);
    const v = (await audio()).vib;
    await page.goto(BASE + "/practice/boss/"); await page.waitForTimeout(400);
    const g = await soundPrefs();
    return [[v === 1, "a wrong key buzzes, with the sound off", v], [g && g.haptics === true, "a game buzzes too", JSON.stringify(g)]];
  } });
});

/* ======================= Keyboard ======================= */
await category("Keyboard", async () => {
  await setPrefs({ showVirtualKeyboard: true });
  await setting("Keyboard layout", "set-layout", { pick: "dvorak" }, { path: "s.layout", value: "dvorak", def: ["qwerty"], effect: async () => {
    await openPractice();
    const live = await page.evaluate(() => { const k = document.querySelector('#tt-live-keyboard [data-code="KeyS"]'); return k && k.dataset.key; });
    await page.goto(BASE + "/stats/"); await page.waitForFunction(() => document.querySelector("#kb-svg text"), null, { timeout: 8000 }).catch(() => {});
    const heat = await page.evaluate(() => [...document.querySelectorAll("#kb-svg text")].map((x) => x.textContent).join(""));
    return [[live === "o", "the on-screen keyboard puts o on the S key", live], [heat.includes("',.pyfg"), "the stats heatmap is drawn in it", heat.slice(0, 30)]];
  } });
  await setting("Emulate this layout", "pref-layoutEmulate", { click: true }, { path: "p.layoutEmulate", value: true, before: () => setPrefs({}, { layout: "dvorak" }), effect: async () => {
    await openPractice(); await useText("oeu");
    for (const k of ["KeyS", "KeyD", "KeyF"]) await page.keyboard.press(k);
    const r = await page.evaluate(() => ({ typed: window.__tt.typed.map((t) => t && t.ch).join(""), errors: window.__tt.errors }));
    return [r.typed === "oeu" && r.errors === 0, "the S, D and F keys type Dvorak's o, e and u", JSON.stringify(r)];
  } });
  await setPrefs({ showVirtualKeyboard: false }, { layout: "qwerty" });
  await setting("On-screen keyboard", "pref-showVirtualKeyboard", { click: true }, { path: "p.showVirtualKeyboard", value: true, effect: async () => {
    const out = [];
    for (const url of [WORDS, "/practice/?lesson=1", "/practice/?book=a-christmas-carol&ch=0&page=0"]) {
      await openPractice(url);
      out.push(await seen("#tt-live-keyboard"));
    }
    return [out.every(Boolean), "a keyboard under the text on a test, a lesson and a book page", JSON.stringify(out)];
  } });
  const withKeyboard = () => setPrefs({ showVirtualKeyboard: true });
  const lit = async () => {
    await openPractice(); await useText("abc");
    await page.keyboard.type("a"); await page.waitForTimeout(60);
    return page.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); return { next: [...h.querySelectorAll(".is-next")].map((k) => k.dataset.key).join(), pressed: [...h.querySelectorAll(".is-pressed")].map((k) => k.dataset.key).join(), finger: (document.getElementById("tt-live-keyboard-finger") || {}).textContent || "" }; });
  };
  {
    await openSettings(); await settle();
    await withKeyboard();
    const r = await lit();
    chk(r.next === "b" && r.pressed === "" && r.finger !== "", "What the keyboard lights, the next key (the default): the next key and its finger", JSON.stringify(r));
  }
  await setting("What the keyboard lights, each key pressed", "pref-keyboardMode", { pick: "react" }, { path: "p.keyboardMode", value: "react", def: ["next"], before: withKeyboard, effect: async () => {
    const r = await lit();
    return [r.next === "" && r.pressed === "a", "the key just pressed lights", JSON.stringify(r)];
  } });
  await setting("What the keyboard lights, nothing", "pref-keyboardMode", { pick: "static" }, { path: "p.keyboardMode", value: "static", def: ["next"], before: withKeyboard, effect: async () => {
    const r = await lit();
    return [r.next === "" && r.pressed === "", "nothing lights", JSON.stringify(r)];
  } });
  await setting("Keyboard size", "pref-keyboardSize", { slide: 60 }, { path: "p.keyboardSize", value: 0.6, def: [1], before: withKeyboard, effect: async () => {
    await openPractice();
    const r = await page.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); const s = h.querySelector("svg"); return { scale: h.style.getPropertyValue("--kb-scale"), w: Math.round(s.getBoundingClientRect().width), host: Math.round(h.getBoundingClientRect().width) }; });
    return [r.scale.trim() === "0.6" && r.w < r.host * 0.75, "the keyboard is drawn at 60% of its width", JSON.stringify(r)];
  } });
  await setting("Color-code keyboard by finger, off", "pref-keyboardFingerColors", { click: true }, { path: "p.keyboardFingerColors", value: false, def: [true], before: withKeyboard, effect: async () => {
    await openPractice();
    return [await attr("html", "data-finger-colors") === null && !(await seen(".live-kb__legend")), "no finger tints and no legend"];
  } });
  await setting("Keep the keyboard still, on", "pref-keyboardStill", { click: true }, { path: "p.keyboardStill", value: true, before: withKeyboard, effect: async () => {
    await openPractice();
    return [await page.evaluate(() => document.getElementById("tt-live-keyboard").hasAttribute("data-still")), "the keyboard is marked still, so a mistake shows without a shake"];
  } });
  await setting("Hide the keyboard while I type, on", "pref-keyboardHidden", { click: true }, { path: "p.keyboardHidden", value: true, before: withKeyboard, effect: async () => {
    await openPractice(); await useText("abc");
    const before = await attr("#tt-live-keyboard", "data-veil");
    await page.keyboard.type("a"); await page.waitForTimeout(100);
    const during = await attr("#tt-live-keyboard", "data-veil");
    return [before === null && during === "hidden", "the keyboard shows until the first key, then goes out of sight", JSON.stringify({ before, during })];
  } });

  await setting("Use the plain keyboard, on", "pref-plainKeyboard", { click: true }, { path: "p.plainKeyboard", value: true, before: withKeyboard, effect: async () => {
    await openPractice();
    return [!(await attr("#tt-live-keyboard", "data-skin")), "the keyboard under the text wears no skin"];
  } });

  /* The two settings of this device, on a phone. */
  await setting("This device has a physical keyboard", "pref-physicalKeyboard", { click: true }, { path: "p.physicalKeyboard", value: true, effect: async () => {
    const store = await page.evaluate(() => localStorage.getItem("tt:profiles"));
    const phone = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, userAgent: PHONE_UA, serviceWorkers: "block" });
    const p = await phone.newPage();
    const look = async (raw) => {
      await p.goto(BASE + "/privacy/"); await p.evaluate((raw) => { localStorage.clear(); if (raw) localStorage.setItem("tt:profiles", raw); }, raw);
      await ownKeyboard(phone, BASE);
      await p.goto(BASE + WORDS); await p.waitForFunction(() => window.__tt && window.__tt.target);
      await p.waitForTimeout(200);
      return p.evaluate(() => ({ waiting: document.getElementById("tt-stage").dataset.mobileWaiting || "", focus: document.activeElement && document.activeElement.id }));
    };
    const off = await look(null);
    const on = await look(store);
    await phone.close();
    return [off.waiting === "true" && on.waiting === "" && on.focus === "tt-input", "a phone takes keys at once, without waiting for a tap", JSON.stringify([off, on])];
  } });
  {
    await openSettings(); await settle();
    chk(await controlValue("pref-mobileKeyboard") === "auto" && !(await rowChanged("pref-mobileKeyboard")), "Typing keyboard starts at the site's in games, as the games and the practice page have it");
  }
  await setting("Typing keyboard", "pref-mobileKeyboard", { pick: "on" }, { path: "p.mobileKeyboard", value: "on", def: ["auto"], effect: async () => {
    const store = await page.evaluate(() => localStorage.getItem("tt:profiles"));
    const phone = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, userAgent: PHONE_UA, serviceWorkers: "block" });
    const p = await phone.newPage();
    await p.goto(BASE + "/privacy/"); await p.evaluate((raw) => { localStorage.clear(); localStorage.setItem("tt:profiles", raw); }, store);
    await p.goto(BASE + WORDS); await p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-vkbd [data-code]"), null, { timeout: 15000 }).catch(() => {});
    const upright = await p.evaluate(() => { const v = document.getElementById("tt-vkbd"); return !!v && v.getBoundingClientRect().height > 100 && document.getElementById("tt-input").readOnly; });
    /* The typing keyboard (onscreen-keyboard) is drawn at every width,
       so on its side and on a tablet it is still there to type on, and
       a tap on the key it lights types that letter. */
    const typesAt = async (width, height) => {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(250);
      const before = await p.evaluate(() => window.__tt.cursor);
      const shown = await p.evaluate(() => { const v = document.getElementById("tt-vkbd"); if (!v) return null; const r = v.getBoundingClientRect(); return { h: Math.round(r.height), bottom: Math.round(r.bottom), vh: innerHeight, ro: document.getElementById("tt-input").readOnly }; });
      if (shown && shown.h > 0) await p.tap("#tt-vkbd .vkbd__key.is-next");
      await p.waitForTimeout(150);
      const after = await p.evaluate(() => window.__tt.cursor);
      return { shown, typed: after === before + 1 };
    };
    const side = await typesAt(900, 400);
    const tablet = await typesAt(820, 1180);
    await phone.close();
    const ok = (x) => !!x.shown && x.shown.h > 0 && x.shown.bottom <= x.shown.vh + 1 && x.shown.ro && x.typed;
    return [[upright, "a phone gets the built-in keyboard, and its own stays down"],
      [ok(side), "turned on its side, the built-in keyboard is still drawn, and a tap on it types", JSON.stringify(side)],
      [ok(tablet), "on a tablet the built-in keyboard is drawn, and a tap on it types", JSON.stringify(tablet)]];
  } });
});

/* ======================= After a run ======================= */
await category("After a run", async () => {
  await page.evaluate(() => localStorage.setItem("tt:custom-texts", JSON.stringify([{ id: "c_set", title: "Settings text", createdAt: new Date().toISOString(), bytes: 40, lastSeg: 0, segments: ["One two three.", "Four five six."], meta: null }])));
  const MODES = {
    time: "/practice/?mode=time&duration=30", words: WORDS, quote: "/practice/?mode=quote", adaptive: "/practice/?mode=adaptive",
    custom: "/practice/?mode=custom&custom=c_set&seg=0", book: "/practice/?book=a-christmas-carol&ch=0&page=0", lesson: "/practice/?lesson=1",
    drill: "/practice/?drill=home-row", challenge: "/practice/?mode=words&words=50&challenge=word-50",
    idiom: "/practice/?mode=idiom&iid=id-acid-test&from=idiom", poem: "/practice/?mode=poem&pid=p-blake-tyger&from=poem", parable: "/practice/?mode=parable&pid=p-aesop-ant-grasshopper&from=parable",
  };
  const item = () => page.evaluate(() => { const b = document.getElementById("tt-autoadvance"); return b && !b.hidden ? b.getAttribute("aria-checked") : null; });
  for (const [k, url] of Object.entries(MODES)) {
    await setting(`Auto-advance, ${k}`, `pref-autoAdvance-${k}`, { click: true }, { path: `p.autoAdvance.${k}`, value: true, def: [false, undefined], effect: async () => {
      await openPractice(url);
      const on = await item();
      await openPractice(k === "words" ? MODES.time : WORDS);
      const other = await item();
      return [on === "true" && other === "false", "Auto-advance in Options is on for that mode, and for no other", `${on} ${other}`];
    } });
  }
  await setting("Auto-advance, word tests, at the end of a run", "pref-autoAdvance-words", { click: true }, { path: "p.autoAdvance.words", value: true, def: [false, undefined], effect: async () => {
    await openPractice("/practice/?mode=words&words=10");
    const t = await page.evaluate(() => window.__tt.target);
    /* At a human speed: a run over 285 wpm is flagged and shows its card. */
    await page.keyboard.type(t, { delay: 60 });
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => ({ card: !document.getElementById("tt-results").hidden, state: document.getElementById("tt-stage").dataset.state, fresh: window.__tt.cursor === 0 }));
    const saved = (await profile()).sessions.length;
    return [!r.card && r.state === "ready" && r.fresh && saved === 1, "no results card: the next test is up, and the run was saved", JSON.stringify({ ...r, saved })];
  } });
  /* Result tags: the ones chosen here are the ones a results card offers. */
  {
    await openSettings(); await settle();
    await page.waitForSelector("#tag-picker .tag-row", { timeout: 8000 });
    const on = await page.evaluate(() => document.querySelector("#tag-picker .tag-row[aria-pressed='true']").dataset.tag);
    const off = await page.evaluate(() => document.querySelector("#tag-picker .tag-row[aria-pressed='false']").dataset.tag);
    await page.click(`#tag-picker .tag-row[data-tag="${on}"]`);
    await page.click(`#tag-picker .tag-row[data-tag="${off}"]`);
    await page.waitForTimeout(120);
    const defs = (await profile()).tagDefs || {};
    chk(defs[on] && defs[on].on === false && defs[off] && defs[off].on === true, "Result tags: a tag switched on and one switched off are saved", JSON.stringify(defs));
    await openPractice("/practice/?mode=words&words=10");
    const t = await page.evaluate(() => window.__tt.target);
    await page.keyboard.type(t, { delay: 4 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-run-tags [data-tag]", { state: "attached", timeout: 8000 }).catch(() => {});
    const offered = await page.evaluate(() => [...document.querySelectorAll("#tt-run-tags [data-tag]")].map((b) => b.dataset.tag));
    chk(offered.includes(off) && !offered.includes(on), "Result tags: the results card offers the tags chosen, and not the one switched off", offered.join(","));
  }
});

/* ======================= Accessibility ======================= */
await category("Accessibility", async () => {
  let said = [];
  await page.exposeFunction("__gtSaid", (t) => said.push(t));
  const spoken = async (typed) => {
    await openPractice(); await useText("abc def ghi jkl");
    said = [];
    await page.evaluate(() => { const l = document.querySelector(".tt-sr-live"); new MutationObserver(() => { if (l.textContent) window.__gtSaid(l.textContent); }).observe(l, { childList: true, subtree: true, characterData: true }); });
    for (const k of typed) { await page.keyboard.type(k); await page.waitForTimeout(70); }
    await page.waitForTimeout(150);
    return said;
  };
  {
    const said = await spoken(["a", "b", "c", " "]);
    chk(said.includes("def") && !said.some((s) => /wrong|mistake|typed/i.test(s)), "Read the test aloud, each word (the default): the next word is said", JSON.stringify(said));
  }
  await setting("Read the test aloud, each word and every mistake", "pref-readAloud", { pick: "words-errors" }, { path: "p.readAloud", value: "words-errors", def: ["words", undefined], effect: async () => {
    const said = await spoken(["a", "x"]);
    return [said.length > 0 && said.some((s) => s !== "abc" && s !== "def"), "a mistake is said", JSON.stringify(said)];
  } });
  await setting("Read the test aloud, nothing while you type", "pref-readAloud", { pick: "results" }, { path: "p.readAloud", value: "results", def: ["words", undefined], effect: async () => {
    const said = await spoken(["a", "b", "c", " ", "x"]);
    return [said.length > 0 && said.every((t) => /^Started\./.test(t)), "only the start is said, no word and no mistake", JSON.stringify(said)];
  } });
  const shortcutsOpen = async () => {
    await page.goto(BASE + "/privacy/"); await page.waitForTimeout(200);
    await page.keyboard.press("?"); await page.waitForTimeout(250);
    const open = await page.evaluate(() => [...document.querySelectorAll("dialog")].some((d) => d.open));
    await page.keyboard.press("Escape");
    return open;
  };
  {
    await openSettings(); await settle();
    chk(await shortcutsOpen(), "One-key shortcuts on (the default): ? opens the list of shortcuts");
  }
  await setting("Turn off the one-key shortcuts", "pref-singleKeyShortcutsOff", { click: true }, { path: "p.singleKeyShortcutsOff", value: true, effect: async () => [!(await shortcutsOpen()), "? does nothing"] });
});

/* (A category for Quick settings stood here: the same settings, chosen
   in More beside a test. Quick settings went on 13 November 2026,
   plans/quiet.md, S3; Settings is the one place each is changed.) */

/* ======================= Test rules ======================= */
/* The dialog beside a test offers the five levels as one choice (plans/
   quiet.md, S7). A level writes the rules behind it into the fields
   Settings writes, and the next test runs under them. */
await category("Test rules", async () => {
  async function level(name, before) {
    await fresh();
    if (before) await setPrefs(before);
    await openPractice();
    await openOptions(page);
    await page.click("#tt-rules"); await page.waitForSelector("#tt-rules-dialog[open]");
    await page.locator(`#tt-rules-form input[name="level"][value="${name}"]`).locator("xpath=ancestor::label[1]").click();
    await page.click("#tt-rules-close");
    await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.running);
    await page.waitForTimeout(150);
  }
  const cases = [
    ["Expert", "expert", null, "p.difficulty", "expert", "pref-difficulty", "e.difficulty"],
    ["Master", "master", null, "p.difficulty", "master", "pref-difficulty", "e.difficulty"],
    ["Strict", "strict", null, "p.oppositeShift", true, "pref-oppositeShift", "e.oppositeShift"],
    ["Standard, from Master", "standard", { difficulty: "master" }, "p.difficulty", "normal", "pref-difficulty", "e.difficulty"],
    ["Standard, from Assisted", "standard", { forgiveErrors: true }, "p.forgiveErrors", false, "pref-forgiveErrors", "!e.forgiveErrors"],
  ];
  for (const [label, name, before, path, value, control, field] of cases) {
    await level(name, before);
    const v = await valueAt(path);
    chk(same(v, value), `${label}: Test rules saves ${path.slice(2)} = ${JSON.stringify(value)}`, JSON.stringify(v));
    const got = await page.evaluate((f) => { const e = window.__tt; return f.startsWith("!") ? !e[f.slice(3)] : e[f.slice(2)]; }, field);
    chk(got === value || got === true || (value === "normal" && !got) || (value === false && got === true), `${label}: the next test runs under it`, JSON.stringify(got));
    const word = await page.evaluate(() => document.getElementById("tt-rules-word").textContent);
    chk(word === name, `${label}: the bar names the level`, word);
    await openSettings();
    const shown = await controlValue(control);
    chk(same(shown, typeof value === "boolean" ? value : String(value)), `${label}: Settings shows it`, JSON.stringify(shown));
  }
});

/* ======================= Shared result ======================= */
/* Type this test, on a shared result: a test of the viewer's own, in
   the viewer's settings. */
await category("Shared result", async () => {
  await openPractice("/practice/?mode=words&words=10");
  const t = await page.evaluate(() => window.__tt.target);
  await page.keyboard.type(t, { delay: 60 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])");
  await page.waitForFunction(() => (document.getElementById("tt-share").getAttribute("data-share-url") || "").includes("#"), null, { timeout: 10000 });
  const url = (await page.evaluate(() => document.getElementById("tt-share").getAttribute("data-share-url"))).replace(/^https?:\/\/[^/]+/, BASE);
  await openSettings();
  for (const [id, how] of [["set-caret", { pick: "block" }], ["pref-indicateTypos", { pick: "replace" }], ["pref-highlightWord", { pick: "current" }], ["pref-flipColors", { click: true }], ["pref-soundTheme", { pick: "click" }], ["pref-errorSound", { pick: "buzz" }], ["pref-typingFont", { pick: "fira-code" }], ["pref-whitespaceMark", { pick: "bar" }]]) await change(id, how);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__ttReplay && window.__ttReplay.ready, null, { timeout: 15000 });
  await page.click("#tt-type-this");
  await page.waitForSelector("#tt-ghost-input", { timeout: 10000 });
  await page.focus("#tt-ghost-input");
  const gt = await page.evaluate(() => document.querySelector("[data-ghost-surface]").textContent.replace(/\s+/g, " ").trim());
  await page.keyboard.type(gt[0], { delay: 30 });
  await page.keyboard.type(gt[1] === "q" ? "z" : "q", { delay: 30 });
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => {
    const s = document.querySelector("[data-ghost-surface]");
    const st = document.querySelector("[data-ghost-stage]");
    const bad = s.querySelector(".tt-char--incorrect");
    return { caret: (s.querySelector(".tt-caret") || {}).className || "", typos: s.dataset.typos || "", bad: bad ? bad.textContent : null, look: st.getAttribute("data-look") || "", word: !!s.querySelector(".tt-word--current"), font: document.documentElement.getAttribute("data-typing-font-id"), ws: document.documentElement.getAttribute("data-whitespace") };
  });
  const a = await audio();
  chk(r.caret.includes("tt-caret--block"), "Type this test: your cursor style", r.caret);
  chk(r.typos === "" && r.bad && r.bad !== gt[1], "Type this test: your typo display (Replace shows the key typed)", JSON.stringify(r));
  chk(r.look.includes("word") && r.look.includes("flip") && r.word, "Type this test: how the text looks, the current word highlighted", r.look);
  chk(r.font === "fira-code" && r.ws === "bar", "Type this test: your typing font and whitespace mark", `${r.font} ${r.ws}`);
  chk(a.osc + a.buf >= 1 && a.types.includes("square"), "Type this test: your key sound, and the buzz error sound on the wrong key", JSON.stringify(a));
});

/* ======================= Profiles ======================= */
/* Every setting at once: it survives a reload, stays out of a new
   profile, and comes back on switching to the first. */
await category("Profiles", async () => {
  await openSettings();
  const all = [
    ["set-language", { pick: "de-1k" }], ["pref-stopOnErrorMode", { pick: "word" }], ["pref-indicateTypos", { pick: "off" }], ["pref-blindMode", { click: true }],
    ["pref-confidenceMode", { pick: "on" }], ["pref-strictSpace", { click: true }], ["pref-difficulty", { pick: "expert" }], ["pref-minWpm", { type: 20 }],
    ["pref-minAcc", { type: 50 }], ["pref-minBurst", { type: 10 }], ["pref-forgiveErrors", { click: true }], ["pref-ignoreCapitalization", { click: true }],
    ["pref-skipPunctuation", { click: true }], ["pref-lazyMode", { click: true }], ["pref-quickRestart", { pick: "tab" }], ["set-live-wpm", { click: true }],
    ["pref-showLiveAccuracy", { click: true }], ["pref-showLiveBurst", { click: true }], ["pref-showAverage", { pick: "acc" }], ["pref-timerStyle", { pick: "bar" }],
    ["pref-liveStyle", { pick: "bar" }], ["pref-reportFrequency", { pick: "line" }], ["pref-paceCaret", { pick: "best" }], ["pref-paceRepeat", { click: true }],
    ["pref-testBar", { pick: "modes" }], ["pref-autoScroll", { click: true }], ["pref-capsLockWarning", { click: true }], ["pref-showTicker", { click: true }],
    /* Not Follow my system: it would rightly put the light side on over
       Nord, which is dark, and the theme is part of what is compared. */
    ["pref-randomTheme", { pick: "light" }], ["pref-typingFont", { pick: "roboto-mono" }], ["pref-fontSize", { slide: 2.2 }],
    ["pref-maxLineWidth", { slide: 80 }], ["pref-whitespaceMark", { pick: "bar" }], ["pref-smoothLines", { click: true }], ["pref-highlightWord", { pick: "next" }],
    ["pref-flipColors", { click: true }], ["pref-colorfulWords", { click: true }], ["pref-typedEffect", { pick: "fade" }], ["pref-showAllLines", { click: true }],
    ["set-caret", { pick: "block" }], ["set-smooth-caret", { click: true }], ["pref-caretSmoothSpeed", { pick: "medium" }], ["pref-soundTheme", { pick: "pop" }],
    ["pref-errorSound", { pick: "tick" }], ["pref-soundVolume", { slide: 80 }], ["pref-timeWarning", { pick: "10" }], ["pref-haptics", { click: true }],
    ["pref-showVirtualKeyboard", { click: true }], ["pref-keyboardMode", { pick: "react" }], ["pref-keyboardSize", { slide: 70 }], ["pref-keyboardFingerColors", { click: true }],
    ["pref-mobileKeyboard", { pick: "on" }], ["pref-autoAdvance-quote", { click: true }], ["pref-readAloud", { pick: "results" }], ["pref-singleKeyShortcutsOff", { click: true }],
    ["pref-background", { pick: "twilight" }],
  ];
  for (const [id, how] of all) await change(id, how);
  await page.evaluate(() => document.querySelector('.theme-card[data-theme-id="nord"] .theme-card__pick').click());
  await page.waitForTimeout(400);
  const want = {};
  for (const [id] of all) want[id] = await controlValue(id);
  await openSettings();
  const lost = [];
  for (const [id] of all) if (!same(await controlValue(id), want[id])) lost.push(id);
  chk(lost.length === 0, `all ${all.length} settings and the theme show again after a reload`, lost.join(", "));
  const changedCount = await page.evaluate(() => document.querySelectorAll(".settings__row[data-changed]").length);
  chk(changedCount >= all.length, "and each is marked changed", changedCount);
  /* This profile has a background picture: read the page once it is on. */
  await openPractice(); await page.waitForFunction(() => document.documentElement.hasAttribute("data-backdrop"), null, { timeout: 5000 }).catch(() => {});
  const mine = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), caret: document.querySelector("#tt-text .tt-caret").className, look: document.getElementById("tt-stage").dataset.look || "", bg: document.documentElement.getAttribute("data-backdrop") }));

  /* A second profile, made on the Settings page. */
  await openSettings();
  await page.click("#profile-add");
  await page.waitForSelector("dialog[open] input");
  /* The name field has the focus the moment the dialog is open: it used
     to take it 30 ms later, and an Enter pressed in between went to the
     Close button, so no profile was made and this gate timed out. */
  chk(await page.evaluate(() => (document.activeElement || {}).id === "prompt-modal-input"), "the new profile's name field has the focus as soon as its dialog opens");
  /* Creating the profile reloads the page. Wait for that navigation
     itself: waitForLoadState alone is satisfied by the page already
     loaded, and the checks below then ran on the old page, or left it
     before the profile was made. */
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.keyboard.press("Enter")]);
  await settingsReady();
  const leaked = await page.evaluate(() => [...document.querySelectorAll(".settings__row[data-changed]")].map((r) => (r.querySelector("input, select") || {}).id));
  chk(leaked.length === 0, "a new profile shows every setting at its default", leaked.join(", "));
  await openPractice();
  const other = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), caret: document.querySelector("#tt-text .tt-caret").className, look: document.getElementById("tt-stage").dataset.look || "", bg: document.documentElement.getAttribute("data-backdrop") }));
  chk(other.theme !== "nord" && other.caret.includes("tt-caret--line") && other.look === "" && !other.bg, "and its practice page has none of the first profile's look, its theme included", JSON.stringify(other));

  /* Back to the first. */
  await openSettings();
  const firstId = await page.evaluate(() => document.getElementById("profile-select").options[0].value);
  await page.selectOption("#profile-select", firstId);
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#profile-switch")]);
  await openPractice(); await page.waitForFunction(() => document.documentElement.hasAttribute("data-backdrop"), null, { timeout: 5000 }).catch(() => {});
  const back = await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), caret: document.querySelector("#tt-text .tt-caret").className, look: document.getElementById("tt-stage").dataset.look || "", bg: document.documentElement.getAttribute("data-backdrop") }));
  chk(same(back, mine), "switching back brings the first profile's settings back", JSON.stringify(back));
});

await browser.close();
console.log(`\n${pass} passed, ${fail} failed (${Math.round((Date.now() - started) / 1000)} s)`);
process.exit(fail ? 1 : 0);
