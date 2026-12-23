#!/usr/bin/env node
/* check-workbench: the workbench, free (release K3; plans/keyboards.md,
   "The workbench", "Accessibility" and "Gates").

   Node half (always; reads src/ and, where it says so, the built site):
     A. keyboards/build.js: its seven forms are the seven shapes the
        keyboard draws, a build is cleaned to its allowed values, at most
        six are kept and none twice, an active build that does not exist
        becomes the first, a name is only ever one from the list, and a
        profile with no builds has the one default.
     B. The rule for what a build and the rest come to: where the build
        sets a thing, the build wins; where it does not, the thing
        follows Settings (the shape, what the keyboard lights) or the
        build's board (the keycaps); ink and paper in a build, or Use the
        plain keyboard, keeps the board's colors off.
     C. The changes: a setting patched and taken out, a build copied from
        the one being made with the next name, none past six, a build
        taken out (never the last), and the active one falling to the
        first when its build is deleted.
     D. The files: the page is built the Apple way (the shared title, rows,
        sheet and confirmation), the page is linked from Settings,
        Keyboard and from You, a sentence of the guide tells of it, the
        live keyboard and the typing page draw from the build, and Calm or
        Effects is a setting of the person's that says only what is true.
   Browser half (BASE_URL, after a build):
     E. /keyboard/ opens with no console error, the large title, the
        keyboard drawn, a text equivalent for it, and nothing sideways at
        390 and 1440 px; the parts are closed and each shows its value.
     F. Every control works from the keyboard alone (Tab, Enter, Space),
        has a name, and is 44 px tall; each choice is kept at once in
        preferences.keyboard and drawn: the form, legend size and place,
        Shift marks, the feel and the depth of a press, every light and
        its color and brightness; Undo takes the last back.
     G. The press: a key held goes down by the depth, in the feel's time,
        and comes up; with reduced motion it does not move.
     H. The line to type on: a right key moves on, a wrong key marks.
     I. Builds: a new one is a copy with the next name, six at most, one
        can be picked and one deleted only through the confirmation, the
        last cannot, and every choice survives a reload.
     J. The build under the typing text: Type on it makes it the active
        build and the typing page draws its form, its legends, its feel
        and its light; and the desk's colors give way where the build
        chose ink and paper.
     K. Contrast, in both themes and with every legend size and place, the
        Shift marks and every light at its brightest: each legend holds
        4.5 to 1 against its cap; a light is a ring and never a fill.
     L. Settings, Keyboard has Build your keyboard, which opens the
        workbench.
     M. Parts (release K5): eight rows after the free ones, each a choice
        among the site's own and the parts owned; a part not owned is a
        link to the Supply Depot with its grade and price and is not a
        choice; wearing one writes its id to the build and takes the other
        of its kind out; the caps, case, artisan key and profile show on the
        keyboard and the cable, rest and mat round it; a part no longer
        owned reads as the site's own with its id kept; every legend still
        holds 4.5 to 1 on every colorway in both themes. A part's sheet in
        Your items leads to its row here, and offers no Use this keyboard.

   Usage: node scripts/check-workbench.mjs                      (node half)
          BASE_URL=http://127.0.0.1:8765 npm run workbench      (both) */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { QUARTERS_SHOWN } from "./lib/help-switch.mjs";
const DESK_NOTE = "Unset parts follow the Basecamp tenkeyless.";
const DESK_VOICE = /^Deep, from the board$/;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
const SITE = join(ROOT, "_site");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };
const read = (f) => readFileSync(join(ROOT, f), "utf8");

const B = await import(pathToFileURL(join(ROOT, "src/assets/js/keyboards/build.js")).href);
const FL = await import(pathToFileURL(join(ROOT, "src/assets/js/viz/flash-guard.js")).href);
const geo = read("src/assets/js/viz/keyboard-geometry.js");

/* ---- A ---- */
console.log("\nA. The data");
const shapes = [...geo.match(/export const KB_SHAPES = \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
chk(JSON.stringify(shapes) === JSON.stringify(B.FORMS), "the seven forms are the seven shapes the keyboard draws", `${shapes} | ${B.FORMS}`);
chk(B.BUILDS_MAX === 6, "six builds at most");
const messy = {
  active: "gone",
  builds: [
    { id: "a1", name: "Sprint", parts: ["x"], settings: { form: "split", feel: "clicky", depth: "sideways", keycaps: "ink", legend: { size: "large", position: "nowhere", shifted: true }, light: { mode: "steady", color: "pink", brightness: "bright" }, evil: 1 } },
    { id: "a1", name: "Sprint", settings: {} },
    { id: "BAD ID", name: "Evening" },
    { id: "a2", name: "<script>", settings: null },
    ...Array.from({ length: 8 }, (_, i) => ({ id: "z" + i, name: "Evening" })),
  ],
};
const cl = B.cleanKeyboard(messy);
chk(cl && cl.builds.length === 6 && new Set(cl.builds.map((b) => b.id)).size === 6, "at most six builds are kept, none twice, and an id that is not one is dropped", JSON.stringify(cl && cl.builds.map((b) => b.id)));
chk(cl && cl.active === cl.builds[0].id, "an active build that does not exist becomes the first");
chk(cl && cl.builds.every((b) => B.BUILD_NAMES.includes(b.name)) && new Set(cl.builds.map((b) => b.name)).size === cl.builds.length, "every name is one from the list, and no two builds share one (a name is never typed)", JSON.stringify(cl && cl.builds.map((b) => b.name)));
const first = cl && cl.builds[0].settings;
chk(first && first.form === "split" && first.feel === "clicky" && first.keycaps === "ink" && first.depth === undefined && !("evil" in first) && first.legend.size === "large" && first.legend.position === undefined && first.legend.shifted === true && first.light.mode === "steady" && first.light.color === undefined && first.light.brightness === "bright", "a build keeps its allowed values and drops the rest", JSON.stringify(first));
chk(B.cleanKeyboard(null) === null && B.cleanKeyboard({ builds: [] }) === null && B.cleanKeyboard("x") === null, "no builds is no keyboard, which reads as the default one");
const d = B.buildsOf({});
chk(d.builds.length === 1 && d.active === d.builds[0].id && JSON.stringify(d.builds[0].settings) === "{}", "a profile with none has the one default build, which sets nothing");
chk(B.nextName([{ name: "Everyday" }]) === B.BUILD_NAMES[1] && new Set(B.BUILD_NAMES).size === B.BUILD_NAMES.length && B.BUILD_NAMES.length >= B.BUILDS_MAX && B.BUILD_NAMES.every((n) => /^[A-Z][A-Za-z -]{2,19}$/.test(n)), "the names are a list of plain words, enough for six");

/* ---- B ---- */
console.log("\nB. A build, Settings and the desk");
const plain = B.resolveBuild({});
chk(plain.form === "staggered" && plain.feel === "linear" && plain.depth === "normal" && plain.legend.size === "medium" && plain.legend.position === "center" && plain.legend.shifted === false && plain.light.mode === "next" && plain.keycaps === "", "a build that sets nothing is the keyboard as it was", JSON.stringify(plain));
const fol = B.resolveBuild({ keyboardShape: "alice", keyboardMode: "react" });
chk(fol.form === "alice" && fol.light.mode === "press" && B.resolveBuild({ keyboardMode: "static" }).light.mode === "off", "what a build leaves unset follows Settings: the shape, and what the keyboard lights");
const won = B.resolveBuild({ keyboardShape: "alice", keyboardMode: "react", keyboard: { active: "k", builds: [{ id: "k", name: "Sprint", settings: { form: "steno", light: { mode: "steady" } } }] } });
chk(won.form === "steno" && won.light.mode === "steady" && won.formSet, "what a build sets, the build wins");
chk(B.keepsPlain({}) === false && B.keepsPlain({ plainKeyboard: true }) === true && B.keepsPlain({ keyboard: { active: "k", builds: [{ id: "k", name: "Sprint", settings: { keycaps: "ink" } }] } }) === true && B.keepsPlain({ keyboard: { active: "k", builds: [{ id: "k", name: "Sprint", settings: {} }] } }) === false, "ink and paper in the build, or Use the plain keyboard, keeps the desk's colors off; nothing set leaves the desk in charge");
const soldB = { keyboard: { active: "k", builds: [{ id: "k", name: "Sprint", parts: ["keyboard-lights-ripple"], settings: { light: { mode: "ripple", speed: "fast", color2: "amber" }, underglow: "blue" } }] } };
chk(B.resolveBuild(soldB).light.mode === "ripple" && B.resolveBuild(soldB, undefined, { values: {} }).light.mode === "steady" && B.resolveBuild(soldB, undefined, { values: { lights: "ripple" } }).light.mode === "ripple" && B.resolveBuild(soldB, undefined, { values: { lights: "wave" } }).light.mode === "steady", "a sold light shows only while the build wears it and it is owned; otherwise it is the site's own Steady");
chk(B.resolveBuild(soldB).light.speed === "fast" && B.resolveBuild(soldB).light.color2 === "amber" && B.resolveBuild(soldB).underglow === "blue" && B.resolveBuild({}).underglow === "" && B.resolveBuild({}).light.speed === "medium", "speed, a second color and the underglow are a build's, and the underglow is off to begin with");
chk(["ripple", "wave", "cycle"].every((m) => B.SOLD_LIGHTS.includes(m)) && B.SOLD_LIGHTS.length === 3 && ["breathing", "zones", "heat", "steady", "press", "trail", "next"].every((m) => B.LIGHT_MODES.includes(m) && !B.SOLD_LIGHTS.includes(m)), "Ripple, Wave and Color cycle are sold; Breathing, Finger zones, Heat and the calm lights are free");
chk(B.CALM_LIGHTS.join() === "off,steady,press,trail,next,zones,heat" && B.LIGHT_MODES.every((m) => B.CALM_LIGHTS.includes(m) || ["ripple", "wave", "breathing", "cycle", "afterglow"].includes(m)), "Calm allows Steady, Glow on press, Trail, Next key, Finger zones and Heat, and rests Ripple, Wave, Breathing and Color cycle on Steady");
const look = B.buildLook({ keyboardShape: "alice" }, { shape: "alice", labels: "fading", keys: "numbers" });
chk(look.shape === "alice" && look.labels === "fading" && look.shifted === false && look.position === "center", "the look the keyboard is drawn in keeps Settings' labels and keys");

/* ---- C ---- */
console.log("\nC. The changes");
let kb = B.withSetting(undefined, "b1", { form: "split", legend: { size: "large" }, light: { mode: "press" } });
chk(kb && kb.builds.length === 1 && kb.builds[0].settings.form === "split" && kb.builds[0].settings.legend.size === "large", "a first change makes the one build and sets the part");
kb = B.withSetting(kb, "b1", { form: null, legend: { size: null, shifted: true } });
chk(kb.builds[0].settings.form === undefined && kb.builds[0].settings.legend.size === undefined && kb.builds[0].settings.legend.shifted === true, "a part is taken out with null, and the rest stay");
let made = B.withNewBuild(kb, "b1");
chk(made && made.kb.builds.length === 2 && made.kb.builds[1].name === B.BUILD_NAMES[1] && JSON.stringify(made.kb.builds[1].settings) === JSON.stringify(kb.builds[0].settings) && made.kb.builds[1].id !== "b1", "a new build is a copy of the one being made, with the next name on the list");
for (let i = 0; i < 4; i++) made = B.withNewBuild(made.kb, "b1");
chk(made && made.kb.builds.length === 6 && B.withNewBuild(made.kb, "b1") === null, "six builds, and not a seventh");
const six = made.kb;
const act = B.withActive(six, six.builds[3].id);
chk(act.active === six.builds[3].id && B.withActive(six, "nope").active === six.active, "one is picked to type on, and one that is not there is not");
const gone = B.withoutBuild(act, six.builds[3].id);
chk(gone && gone.builds.length === 5 && gone.active === gone.builds[0].id, "deleting the build in use puts the first in its place");
chk(B.withoutBuild(B.cleanKeyboard({ active: "b1", builds: [six.builds[0]] }), "b1") === null, "the last build cannot be deleted");

/* ---- D ---- */
console.log("\nD. The files");
const page = read("src/keyboard.njk");
chk(/partials\/apple\.njk/.test(page) && /apple\.title\(/.test(page) && /apple\.rows\(/.test(page) && /apple\.sheet\(/.test(page) && !/apple\.confirm\(/.test(page), "the page is built from the Apple way's shared title, rows and sheet, and the question before a delete takes the list's place in that sheet, so no sheet opens another");
chk(!/class="[^"]*\bchip/.test(page) && !/[—–]/.test(page.replace(/\{#[\s\S]*?#\}/g, "")), "no chips and no em or en dash in the page's words");
const setk = read("src/_includes/partials/settings/keyboard.njk");
chk(/href: "\/keyboard\/"/.test(setk) && /pref-keyboardEffects/.test(setk), "Settings, Keyboard has the way to the workbench, and Lights while you type (Calm or Effects)");
const nav = read("src/_data/navigation.js");
chk(/href: "\/keyboard\/"/.test(nav), "You's menu lists the workbench");
chk(/Build your keyboard/.test(read("src/_includes/partials/guide/on-screen-keyboard.md")), "the guide tells of the workbench");
const lk = read("src/assets/js/viz/live-keyboard.js"), pb = read("src/assets/js/pages/practice-boot.js");
chk(/export function setKeyboardBuild/.test(lk) && /showBuild\(who, \{ layout \}\)/.test(pb) && /showBuild\(who, \{ bench: true,/.test(read("src/assets/js/pages/keyboard-page.js")) && ![pb, read("src/assets/js/pages/keyboard-page.js")].some((s) => /\bmountLiveKeyboard\(/.test(s)), "one function draws the active build for the workbench and the typing page (keyboards/shown.js)");
const cp = read("src/assets/js/util/settings-copy.js");
const prof = read("src/assets/js/profiles.js");
/* Reset's list of what it keeps holds the keyboard; your tags (release
   517) follow it in the list, so the keyboard need not be the last. */
chk(/keyboardEffects: "effects"/.test(prof) && /preferences: \[[^\]]*"quarters", "keyboard"[,\]]/.test(prof), "a reset leaves the builds alone, and Effects is the default for lights while you type");
chk(existsSync(join(ROOT, "src/changelog/release-313.md")), "What's new has the release's entry");
chk(/id="wb-desk-note"/.test(page) && /desk-build\.js/.test(read("src/assets/js/pages/keyboard-page.js")) && /worn\.desk/.test(read("src/assets/js/keyboards/build.js")), "a partner keyboard's voice and lights reach a build through the one rule, build then board then plain (release K9)");
chk(existsSync(join(ROOT, "scripts/lib/calm/ceilings/keyboard.json")), "the page has a ceiling in calm");
chk(/guard\.start\(capId\(cap\)/.test(lk) && /litOn\(key, "pressed", "is-pressed"\)/.test(lk), "the lights still ask the flash guard before a key lights");

if (!BASE) {
  console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
if (!existsSync(join(SITE, "keyboard", "index.html"))) { console.log("  FAIL  the workbench is built"); process.exit(1); }

/* ---- the browser ---- */
const { chromium, THIRD_PARTY_HOSTS } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const p = await ctx.newPage();
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  p.on("pageerror", (e) => errors.push(String(e)));
  return p;
};
const prefsOf = (p) => p.evaluate(() => { const r = JSON.parse(localStorage.getItem("tt:profiles") || "null"); return (r && r[0] && r[0].preferences) || {}; });
const kbOf = async (p) => (await prefsOf(p)).keyboard;
const setPrefs = (p, prefs) => p.evaluate(async (prefs) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; return pr; });
}, prefs);
const open = async (p, id) => { const d = p.locator(`#wb-part-${id}`); if (!(await d.evaluate((e) => e.open))) await d.locator("summary").click(); await p.waitForTimeout(60); };
const settled = (p) => p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20 && document.querySelector("#wb-part-board [data-body] button"), null, { timeout: 15000 });
const ROWS = ["board", "case", "keycaps", "legends", "keys", "lights", "voice", "extras", "feel"];
/* A choice is a tile or a row that says its kind and its value (data-k). */
const tile = (kind, v) => `#wb-rows [data-k="${kind}:${v}"]`;
const attr = (p, sel, a) => p.evaluate(([s, a]) => { const e = document.querySelector(s); return e ? e.getAttribute(a) : null; }, [sel, a]);
const kbStyle = (p, name) => p.evaluate((n) => document.getElementById("tt-live-keyboard").style.getPropertyValue(n), name);

let p = await newPage();
const goto = async () => { await p.goto(BASE + "/keyboard/"); await settled(p); };
await p.goto(BASE + "/keyboard/");
await p.evaluate(() => localStorage.clear());
await goto();

/* ---- E ---- */
console.log("\nE. The page");
const e1 = await p.evaluate(() => ({
  h1: document.querySelector("h1") && document.querySelector("h1").textContent.trim(),
  title: !!document.querySelector("header.ap-title"),
  caps: document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length,
  role: document.getElementById("tt-live-keyboard-svg").getAttribute("role"),
  desc: document.getElementById("wb-describe").textContent,
  labelled: document.getElementById("tt-live-keyboard-svg").getAttribute("aria-labelledby"),
  open: [...document.querySelectorAll("details[data-part]")].map((d) => d.open),
  values: [...document.querySelectorAll("details[data-part] [data-value]")].map((v) => v.textContent.trim()),
  name: document.getElementById("wb-name-text").textContent.trim(),
}));
chk(e1.h1 === "Workbench" && e1.title, "E. the large title, in the shared part", JSON.stringify(e1.h1));
chk(e1.caps > 40 && e1.role === "img" && e1.labelled === "wb-describe" && /staggered form/i.test(e1.desc) && /linear switches/.test(e1.desc), "E. the keyboard is drawn, and a picture to a screen reader with a sentence that says which build it is", e1.desc);
chk(e1.open.every((o) => !o) && e1.open.length === 9 && e1.values.every((v) => v.length > 1), "E. nine rows, closed, each with its value at the right", JSON.stringify(e1.values));
chk(e1.name === "Everyday", "E. one build to start, named from the list", e1.name);
for (const w of [390, 1440]) {
  await p.setViewportSize({ width: w, height: 900 });
  await p.waitForTimeout(120);
  const o = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  chk(o.sw <= o.cw, `E. nothing scrolls sideways at ${w} px`, JSON.stringify(o));
}
await p.setViewportSize({ width: 1440, height: 900 });

/* ---- F ---- */
console.log("\nF. Every control, by keyboard, kept at once");
/* Tab from the title reaches the parts, a row opens with Enter, a choice
   is made with Space. */
await p.locator('label[for="wb-show-kb"]').click();
chk((await prefsOf(p)).showVirtualKeyboard === true, "F. the switch puts the keyboard under the typing text");
await p.locator("#wb-title").evaluate((e) => { e.setAttribute("tabindex", "-1"); e.focus(); });
let reached = [];
for (let i = 0; i < 20; i++) {
  await p.keyboard.press("Tab");
  const id = await p.evaluate(() => { const a = document.activeElement; return a ? (a.id || (a.closest("summary") ? "summary" : a.tagName)) : ""; });
  reached.push(id);
}
chk(reached.includes("wb-name") && reached.includes("wb-type") && reached.filter((x) => x === "summary").length === 9, "F. Tab reaches the build's name, the button and the parts", reached.join(" "));
await p.locator("#wb-part-board summary").focus();
await p.keyboard.press("Enter");
chk(await p.locator("#wb-part-board").evaluate((e) => e.open), "F. Enter opens a part's row in place");
await p.locator('#wb-part-board [data-v="split"]').focus();
await p.keyboard.press("Space");
await p.waitForTimeout(100);
let k = await kbOf(p);
chk(k && k.builds[0].settings.form === "split" && (await p.locator("#wb-part-board [data-value]").textContent()).trim() === "Split", "F. Space chooses a form, kept at once and shown in the row", JSON.stringify(k));
const vb1 = await attr(p, "#tt-live-keyboard-svg", "viewBox");
await p.locator('#wb-part-board [data-v="staggered"]').click();
await p.waitForTimeout(100);
const vb2 = await attr(p, "#tt-live-keyboard-svg", "viewBox");
chk(vb1 !== vb2, "F. the keyboard is drawn again in the form", `${vb1} | ${vb2}`);
for (const f of ["split", "matrix", "split-matrix", "alice", "steno", "steno-matrix", "staggered"]) {
  await p.locator(`#wb-part-board [data-v="${f}"]`).click();
  await p.waitForTimeout(40);
}
chk((await kbOf(p)).builds[0].settings.form === "staggered" && (await p.locator("#tt-live-keyboard-svg .live-kb__key").count()) > 40, "F. all seven forms draw");

await open(p, "legends");
await p.locator('#wb-part-legends [data-v="large"]').click();
chk((await attr(p, "#tt-live-keyboard", "data-legend-size")) === "large" && (await kbOf(p)).builds[0].settings.legend.size === "large", "F. legend size: large");
await p.locator('#wb-part-legends [data-v="top-left"]').click();
await p.waitForTimeout(60);
const anchor = await p.evaluate(() => document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"] .live-kb__lbl').getAttribute("text-anchor"));
chk(anchor === "start", "F. legend position: top left draws the legend in the corner", anchor);
await p.locator('#wb-part-legends [data-v="front"]').click();
await p.waitForTimeout(60);
const frontY = await p.evaluate(() => { const g = document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"]'), c = g.querySelector(".live-kb__cap"); return (+g.querySelector(".live-kb__lbl").getAttribute("y") - +c.getAttribute("y")) / +c.getAttribute("height"); });
chk(frontY > 0.7 && frontY < 0.9, "F. legend position: front edge draws the legend low on the cap", String(frontY));
const marks0 = await p.locator("#tt-live-keyboard-svg .live-kb__shifted").count();
await p.locator("#wb-shifted").focus();
await p.keyboard.press("Space");
await p.waitForTimeout(80);
const marks1 = await p.locator("#tt-live-keyboard-svg .live-kb__shifted").count();
chk(marks0 === 0 && marks1 >= 10 && (await kbOf(p)).builds[0].settings.legend.shifted === true, "F. Shift marks: none, then one on each key that has a second character", `${marks0} ${marks1}`);
await p.locator('#wb-part-legends [data-v="center"]').click();
await p.locator('#wb-part-legends [data-v="medium"]').click();

await open(p, "feel");
await p.locator('#wb-part-feel [data-v="clicky"]').click();
chk((await attr(p, "#tt-live-keyboard", "data-feel")) === "clicky" && (await kbStyle(p, "--kb-down")) === "45ms" && (await kbStyle(p, "--kb-up")) === "150ms", "F. feel: clicky goes down in 45 ms and up in 150");
await p.locator('#wb-part-feel [data-v="tactile"]').click();
chk((await kbStyle(p, "--kb-down")) === "70ms" && (await kbStyle(p, "--kb-up")) === "130ms", "F. feel: tactile 70 and 130");
await p.locator('#wb-part-feel [data-v="linear"]').click();
chk((await kbStyle(p, "--kb-down")) === "60ms" && (await kbStyle(p, "--kb-up")) === "120ms", "F. feel: linear 60 and 120");
await p.locator('#wb-part-feel [data-v="deep"]').click();
chk((await kbStyle(p, "--kb-travel")) === "5px", "F. depth: deep");
await p.locator('#wb-part-feel [data-v="shallow"]').click();
chk((await kbStyle(p, "--kb-travel")) === "2px", "F. depth: shallow");
await p.locator('#wb-part-feel [data-v="normal"]').click();

await open(p, "lights");
/* The free lights are kept at once; Ripple, Wave and Color cycle are sold, and not owned here, so they are only tried (section N). */
const lightModes = ["off", "steady", "press", "trail", "breathing", "zones", "heat", "next"];
const seen = [];
for (const m of lightModes) {
  await p.locator(`#wb-part-lights [data-v="${m}"]`).click();
  await p.waitForTimeout(50);
  seen.push(await attr(p, "#tt-live-keyboard", "data-light"));
}
chk(JSON.stringify(seen) === JSON.stringify(lightModes), "F. each of the free lights is set on the keyboard", seen.join());
await p.locator('#wb-part-lights [data-v="steady"]').click();
const ring = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"] .live-kb__cap')); return { w: parseFloat(c.strokeWidth), o: parseFloat(c.strokeOpacity), fill: c.fill }; });
const plainFill = await p.evaluate(() => { const h = document.querySelector("#tt-live-keyboard"); h.dataset.light = "off"; const f = getComputedStyle(document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"] .live-kb__cap')).fill; h.dataset.light = "steady"; return f; });
chk(ring.w >= 2 && ring.o > 0 && ring.fill === plainFill, "F. steady is a ring around each cap and never a fill", JSON.stringify(ring) + plainFill);
const swatchCount = await p.locator("#wb-part-lights .wb-swatch").count();
chk(swatchCount === 6, "F. six round swatches for the light's color", String(swatchCount));
const sw = await p.locator("#wb-part-lights .wb-swatch").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute("aria-label"), Math.round(r.width), Math.round(r.height), e.getAttribute("aria-pressed")]; }));
chk(sw.every((s) => s[0] && s[1] >= 44 && s[2] >= 44) && sw.filter((s) => s[3] === "true").length === 1, "F. each swatch is a 44 px target with its name, and one is chosen", JSON.stringify(sw));
await p.locator('#wb-part-lights .wb-swatch[data-v="amber"]').focus();
await p.keyboard.press("Enter");
chk((await kbStyle(p, "--kb-light")) === "#d9a21b" && (await kbOf(p)).builds[0].settings.light.color === "amber", "F. a swatch chooses the color by keyboard");
await p.locator('#wb-part-lights [data-v="bright"]').click();
chk((await kbStyle(p, "--kb-glow")) === "1", "F. brightness");
await p.locator('#wb-part-lights [data-v="dim"]').click();
chk((await kbStyle(p, "--kb-glow")) === "0.45", "F. brightness: dim");
/* A light that rings nothing has no color to choose. */
await p.locator('#wb-part-lights [data-v="next"]').click();
chk((await p.locator("#wb-part-lights .wb-swatch").count()) === 0, "F. Next key has no color to choose");

/* Every control has a name, and is 44 px tall. */
for (const id of ROWS) await open(p, id);
const targets = await p.evaluate(() => [...document.querySelectorAll(".workbench button, .workbench a, .workbench summary, .workbench input")].filter((e) => e.getClientRects().length && !e.closest("dialog") && !e.closest("[hidden]")).map((e) => {
  const r = (e.closest("label") || e).getBoundingClientRect();
  const name = e.getAttribute("aria-label") || (e.labels && e.labels[0] && e.labels[0].textContent.trim()) || e.textContent.trim() || (e.getAttribute("aria-labelledby") && document.getElementById(e.getAttribute("aria-labelledby")).textContent.trim());
  return { name: String(name || "").slice(0, 30), h: Math.round(r.height), w: Math.round(r.width), tag: e.tagName, inline: !!e.closest(".glist__footnote, .info-btn") };
}));
const short = targets.filter((t) => !t.name || (t.h < 44 && !t.inline));
chk(targets.length > 30 && short.length === 0, `F. all ${targets.length} controls have a name and are 44 px tall`, JSON.stringify(short));
const idle = await p.locator(".wb-choice[aria-pressed], .seg__opt[aria-pressed], .wb-swatch[aria-pressed]").count();
chk(idle > 25, `F. every choice says whether it is chosen (${idle} buttons with aria-pressed)`);

/* Undo. */
const before = (await kbOf(p)).builds[0].settings.light.mode;
await p.locator('#wb-part-lights [data-v="trail"]').click();
chk(!(await p.locator("#wb-undo").isHidden()), "F. Undo shows once something is changed");
await p.locator("#wb-undo").click();
await p.waitForTimeout(80);
chk((await kbOf(p)).builds[0].settings.light.mode === before && (await attr(p, "#tt-live-keyboard", "data-light")) === before, "F. Undo takes the last change back, in the keyboard and in what is kept");

/* ---- G ---- */
console.log("\nG. The press");
await p.locator('#wb-part-lights [data-v="press"]').click();
await p.locator('#wb-part-feel [data-v="deep"]').click();
await p.locator("#wb-try-input").focus();
await p.keyboard.down("KeyT");
await p.waitForTimeout(50);
const lit = await p.evaluate(() => document.querySelector('#tt-live-keyboard-svg [data-code="KeyT"]').classList.contains("is-pressed"));
await p.waitForTimeout(150);
const down = await p.evaluate(() => { const g = document.querySelector('#tt-live-keyboard-svg [data-code="KeyT"]'); return { cls: g.classList.contains("is-down"), tr: getComputedStyle(g.querySelector(".live-kb__cap")).transform }; });
chk(down.cls && /matrix\(1, 0, 0, 1, 0, 5\)/.test(down.tr), "G. a key held is down by the build's depth (5 units for deep)", JSON.stringify(down));
await p.keyboard.up("KeyT");
await p.waitForTimeout(350);
const up = await p.evaluate(() => { const g = document.querySelector('#tt-live-keyboard-svg [data-code="KeyT"]'); return { cls: g.classList.contains("is-down"), tr: getComputedStyle(g.querySelector(".live-kb__cap")).transform }; });
chk(!up.cls && (up.tr === "none" || /matrix\(1, 0, 0, 1, 0, 0\)/.test(up.tr)), "G. and comes up when it is let go", JSON.stringify(up));
chk(lit === true, "G. Glow on press lights the key that is down");
await p.close();
p = await newPage({ reducedMotion: "reduce" });
await p.goto(BASE + "/keyboard/");
await setPrefs(p, { keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings: { depth: "deep" } }] } });
await goto();
await p.locator("#wb-try-input").focus();
await p.keyboard.down("KeyT");
await p.waitForTimeout(200);
const still = await p.evaluate(() => { const g = document.querySelector('#tt-live-keyboard-svg [data-code="KeyT"]'); return { cls: g.classList.contains("is-down"), tr: getComputedStyle(g.querySelector(".live-kb__cap")).transform }; });
await p.keyboard.up("KeyT");
chk(still.tr === "none" || /matrix\(1, 0, 0, 1, 0, 0\)/.test(still.tr), "G. with reduced motion a key does not move", JSON.stringify(still));

/* ---- H ---- */
console.log("\nH. The line to type on");
await p.close();
p = await newPage();
await p.goto(BASE + "/keyboard/");
await p.evaluate(() => localStorage.clear());
await goto();
await p.locator("#wb-try-input").focus();
const line = await p.evaluate(() => document.getElementById("wb-line").textContent);
const next0 = await p.evaluate(() => document.querySelector("#tt-live-keyboard-svg .is-next") && document.querySelector("#tt-live-keyboard-svg .is-next").dataset.key);
await p.keyboard.type(line.slice(0, 3));
const done = await p.evaluate(() => document.querySelector("#wb-line .is-done").textContent);
chk(done === line.slice(0, 3) && next0, "H. a right key moves along the line, and the next key is marked", `${done} / ${next0}`);
await p.keyboard.press("q");
await p.waitForTimeout(60);
const wrong = await p.evaluate(() => ({ wrong: !!document.querySelector("#tt-live-keyboard-svg .is-wrong"), missed: !!document.querySelector("#tt-live-keyboard-svg .is-missed"), done: document.querySelector("#wb-line .is-done").textContent }));
chk(wrong.wrong && wrong.missed && wrong.done === line.slice(0, 3), "H. a wrong key marks the key pressed and the key meant, and does not move on", JSON.stringify(wrong));

/* ---- I ---- */
console.log("\nI. Builds");
await p.locator("#wb-name").click();
await p.waitForSelector("#wb-builds[open]");
chk((await p.locator("#wb-builds-list li").count()) === 1 && await p.locator("#wb-delete").isDisabled(), "I. the sheet lists one build, and the last cannot be deleted");
await p.locator("#wb-new").click();
await p.waitForTimeout(100);
let k2 = await kbOf(p);
chk(k2.builds.length === 2 && k2.builds[1].name === B.BUILD_NAMES[1] && (await p.locator("#wb-name-text").textContent()) === B.BUILD_NAMES[1], "I. New build makes a copy with the next name and works on it", JSON.stringify(k2.builds.map((b) => b.name)));
await open(p, "feel");
await p.locator('#wb-part-feel [data-v="clicky"]').click();
for (let i = 0; i < 4; i++) { await p.locator("#wb-name").click(); await p.locator("#wb-new").click(); await p.waitForTimeout(60); }
k2 = await kbOf(p);
chk(k2.builds.length === 6 && new Set(k2.builds.map((b) => b.name)).size === 6, "I. six builds, each with its own name");
await p.locator("#wb-name").click();
chk(await p.locator("#wb-new").isDisabled() && /six builds/i.test(await p.locator("#wb-builds-note").textContent()), "I. at six, New build is off and says why");
await p.locator("#wb-builds-list .wb-build-row").first().locator("button.glist__row").click();
await p.waitForTimeout(80);
chk((await p.locator("#wb-name-text").textContent()) === k2.builds[0].name && (await attr(p, "#tt-live-keyboard", "data-feel")) === "linear", "I. picking a build works on it and draws it (the first is linear, the copies clicky)");
/* A name comes from the site's list, so nothing typed can show on a public page. */
await p.locator("#wb-name").click();
await p.locator("#wb-rename").click();
const names = await p.evaluate(() => ({ list: [...document.querySelectorAll("#wb-names-list button")].map((b) => b.textContent.trim()), main: document.getElementById("wb-builds-main").hidden, fields: document.querySelectorAll("#wb-builds input, #wb-builds textarea").length }));
const taken = k2.builds.slice(1).map((b) => b.name);
chk(names.main && names.fields === 0 && names.list.length >= 8 && names.list.every((x) => B.BUILD_NAMES.includes(x)) && !taken.some((x) => names.list.includes(x)), "I. Rename lists the site's names, less those of the other builds, and has no field to type in", JSON.stringify(names));
const newName = names.list.find((x) => x !== k2.builds[0].name);
await p.locator("#wb-names-list button", { hasText: newName }).first().click();
await p.waitForTimeout(80);
chk((await kbOf(p)).builds[0].name === newName && (await p.locator("#wb-name-text").textContent()) === newName && (await kbOf(p)).builds[0].id === k2.builds[0].id, "I. the name chosen is the build's, and the build is the same one", newName);
/* Start over: the plain keyboard again, and Undo brings it all back. */
await open(p, "feel");
await p.locator('#wb-part-feel [data-v="tactile"]').click();
const full0 = JSON.stringify((await kbOf(p)).builds[0]);
await p.locator("#wb-name").click();
await p.locator("#wb-over").click();
await p.waitForTimeout(80);
const over = (await kbOf(p)).builds[0];
chk(over.name === newName && Object.keys(over.settings).length === 0 && (await attr(p, "#tt-live-keyboard", "data-feel")) === "linear", "I. Start over makes the build the plain keyboard again and keeps its name", JSON.stringify(over));
await p.locator("#wb-undo").click();
await p.waitForTimeout(80);
chk(JSON.stringify((await kbOf(p)).builds[0]) === full0, "I. and Undo brings it back as it was", JSON.stringify((await kbOf(p)).builds[0]));
/* Delete asks in the same sheet. */
const last = k2.builds[5];
await p.locator("#wb-name").click();
await p.locator("#wb-builds-list button").nth(5).click();
await p.waitForTimeout(80);
const askGone = async () => { await p.locator("#wb-name").click(); await p.locator("#wb-delete").click(); };
await askGone();
const q1 = await p.evaluate(() => ({ line: document.getElementById("wb-ask-line").textContent, focus: document.activeElement && document.activeElement.id, dialogs: document.querySelectorAll("dialog[open]").length, main: document.getElementById("wb-builds-main").hidden }));
chk(q1.line.startsWith(`Delete ${last.name}?`) && /gone for good/.test(q1.line) && q1.focus === "wb-ask-line" && q1.dialogs === 1 && q1.main, "I. Delete asks first, in the same sheet, and the question has the focus", JSON.stringify(q1));
await p.locator("#wb-ask [data-wb-back]").click();
chk((await kbOf(p)).builds.length === 6 && await p.locator("#wb-builds-main").isVisible(), "I. Keep it keeps it, and the list is back");
await p.locator("#wb-builds .sheet__close, #wb-builds [data-closes]").first().click();
await askGone();
await p.locator("#wb-delete-yes").click();
await p.waitForTimeout(100);
k2 = await kbOf(p);
chk(k2.builds.length === 5 && !k2.builds.some((b) => b.id === last.id), "I. Delete takes it out for good");
await p.reload();
await settled(p);
chk((await kbOf(p)).builds.length === 5 && (await p.locator("#wb-name-text").textContent()).length > 2, "I. the builds survive a reload");

/* ---- J ---- */
console.log("\nJ. Under the typing text");
await p.evaluate(() => localStorage.clear());
await p.goto(BASE + "/keyboard/");
await settled(p);
await open(p, "board");
await p.locator('#wb-part-board [data-v="matrix"]').click();
await open(p, "feel");
await p.locator('#wb-part-feel [data-v="clicky"]').click();
await open(p, "legends");
await p.locator('#wb-part-legends [data-v="large"]').click();
await open(p, "lights");
await p.locator('#wb-part-lights [data-v="trail"]').click();
/* Pressed once with the way out held, to read what it writes down for the first paint. */
await p.locator("#wb-type").evaluate((a) => a.addEventListener("click", (e) => e.preventDefault(), { once: true }));
await p.locator("#wb-type").click();
const ftBefore = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
await p.locator("#wb-type").click();
await p.waitForURL(/\/practice\//);
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 15000 });
const pr = await prefsOf(p);
chk(pr.showVirtualKeyboard === true && pr.keyboard.active === pr.keyboard.builds[0].id, "J. Type on it makes the build the one in use, puts the keyboard on and goes to Practice", JSON.stringify(pr.keyboard.active));
const under = await p.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); return { hidden: h.hidden, feel: h.dataset.feel, light: h.dataset.light, size: h.dataset.legendSize, rows: new Set([...h.querySelectorAll(".live-kb__key")].map((g) => g.querySelector(".live-kb__cap").getAttribute("y"))).size, down: h.style.getPropertyValue("--kb-down") }; });
/* The box written down here is the one the typing page draws: the workbench itself also draws the mat and the rest round it. */
const boxes = { before: ftBefore.kv, drawn: await attr(p, "#tt-live-keyboard-svg", "viewBox") };
chk(typeof boxes.before === "string" && boxes.before === boxes.drawn, "J. the first paint's box, written down by the workbench, is the box the typing page draws", JSON.stringify(boxes));
chk(!under.hidden && under.feel === "clicky" && under.light === "trail" && under.size === "large" && under.down === "45ms", "J. the typing page draws its feel, light and legend size", JSON.stringify(under));
const shape = await p.evaluate(() => { const svg = document.getElementById("tt-live-keyboard-svg"); const xs = [...svg.querySelectorAll('[data-code="KeyQ"],[data-code="KeyA"]')].map((g) => +g.querySelector(".live-kb__cap").getAttribute("x")); return xs; });
chk(shape.length === 2 && shape[0] === shape[1], "J. and its form (straight columns: Q and A line up)", JSON.stringify(shape));
await p.keyboard.down("a");
await p.waitForTimeout(120);
const typed = await p.evaluate(() => !!document.querySelector("#tt-live-keyboard-svg .is-pressed, #tt-live-keyboard-svg .is-down"));
await p.keyboard.up("a");
chk(typed, "J. a key typed on the typing page lights and presses the keyboard");
/* The desk gives way to the build. */
const wants = await p.evaluate(async () => {
  const m = await import("/assets/js/keyboards/skin.js");
  const mk = (preferences) => ({ preferences });
  return {
    none: m.wantsPlain(mk({})),
    plain: m.wantsPlain(mk({ plainKeyboard: true })),
    ink: m.wantsPlain(mk({ keyboard: { active: "k", builds: [{ id: "k", name: "Sprint", parts: [], settings: { keycaps: "ink" } }] } })),
    free: m.wantsPlain(mk({ keyboard: { active: "k", builds: [{ id: "k", name: "Sprint", parts: [], settings: { form: "split" } }] } })),
  };
});
chk(wants.none === false && wants.plain === true && wants.ink === true && wants.free === false, "J. the desk keyboard's colors give way where the build chose ink and paper, and stay where it did not", JSON.stringify(wants));
await p.evaluate(() => localStorage.setItem("tt:kb-skin", JSON.stringify({ v: 3, id: "kb-x", vars: { "--kbs-a": "#fff" } })));
await setPrefs(p, { keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings: { keycaps: "ink" } }] } });
await p.goto(BASE + "/practice/");
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 15000 });
const skinAfter = await p.evaluate(() => ({ attr: document.getElementById("tt-live-keyboard").getAttribute("data-skin"), kept: localStorage.getItem("tt:kb-skin") }));
chk(skinAfter.attr === null && skinAfter.kept === null, "J. a kept desk skin is dropped when the build says ink and paper", JSON.stringify(skinAfter));

/* ---- K ---- */
console.log("\nK. Contrast");
const ratio = (a, b) => { const la = FL.relativeLuminance(...a), lb = FL.relativeLuminance(...b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
const weak = [];
let worst = 21, count = 0;
const combos = [];
for (const size of B.LEGEND_SIZES) for (const position of B.LEGEND_POSITIONS) combos.push({ legend: { size, position, shifted: true }, light: { mode: "steady", color: "ink", brightness: "bright" } });
for (const color of B.LIGHT_COLORS) for (const mode of ["steady", "press", "trail"]) combos.push({ legend: { size: "medium", position: "center", shifted: true }, light: { mode, color, brightness: "bright" } });
for (const theme of ["light", "dark"]) {
  for (const settings of combos) {
    await p.evaluate(({ settings }) => localStorage.removeItem("tt:kb-skin") || 0, { settings });
    await setPrefs(p, { showVirtualKeyboard: true, keyboardFingerColors: true, keyboardLabels: "lower", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings }] } });
    await p.goto(BASE + "/keyboard/");
    await settled(p);
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await p.waitForTimeout(60);
    const m = await p.evaluate(() => {
      const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
      const cx = cvs.getContext("2d", { willReadFrequently: true });
      const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
      for (const c of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__cap")) c.style.transition = "none";
      const out = [];
      for (const g of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key--char")) {
        const cap = getComputedStyle(g.querySelector(".live-kb__cap")).fill;
        for (const t of g.querySelectorAll(".live-kb__lbl, .live-kb__shifted")) out.push([rgb(cap), rgb(getComputedStyle(t).fill), t.textContent]);
      }
      return out;
    });
    for (const [cap, ink, t] of m) { const r = ratio(cap, ink); count++; worst = Math.min(worst, r); if (r < 4.5) weak.push(`${theme} ${JSON.stringify(settings.legend)} ${settings.light.mode}/${settings.light.color} "${t}" ${r.toFixed(2)}`); }
  }
}
chk(weak.length === 0 && count > 1000, `K. ${count} legends and Shift marks, in both themes, every size and place, with every light at its brightest, hold 4.5 to 1 (the lowest ${worst.toFixed(2)})`, weak.slice(0, 5).join("; "));

/* ---- M ---- */
console.log("\nM. Parts");
const own = (pg, ids) => pg.evaluate(async (ids) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((pr) => { pr.depot = { ...(pr.depot || {}), bought: Object.fromEntries(ids.map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }])) }; return pr; });
}, ids);
const KINDS = ["keycaps", "case", "profile", "artisan", "cable", "rest", "mat", "voice"];
const ALL_PARTS = {
  keycaps: "keyboard-caps-olive", case: "keyboard-case-walnut", profile: "keyboard-profile-sculpted", artisan: "keyboard-artisan-gorilla",
  cable: "keyboard-cable-red", rest: "keyboard-rest-walnut", mat: "keyboard-mat-navy", voice: "keyboard-voice-deep",
};
await p.evaluate(() => localStorage.clear());
await p.goto(BASE + "/keyboard/");
await settled(p);
for (const id of ROWS) await open(p, id);
const tilesOf = (kind) => p.evaluate((kind) => [...document.querySelectorAll(`#wb-rows .wb-choice[data-k^="${kind}:"]`)].map((b) => ({ v: b.dataset.v, un: b.hasAttribute("data-unowned"), tag: b.tagName, text: b.textContent.replace(/\s+/g, " ").trim(), label: b.getAttribute("aria-label"), on: b.getAttribute("aria-pressed"), h: Math.round(b.getBoundingClientRect().height) })), kind);
const none = {};
for (const id of KINDS) none[id] = await tilesOf(id);
const more = (id) => none[id].filter((c) => c.un);
chk(more("case").length === 6 && more("keycaps").length === 9 && more("profile").length === 2 && more("voice").length === 3 && more("mat").length === 4 && more("artisan").length === 4 && more("cable").length === 4 && more("rest").length === 2, "M. with nothing owned, every part is listed as a choice to try", JSON.stringify(Object.fromEntries(KINDS.map((k) => [k, more(k).length]))));
const walnut = none.case.find((l) => /walnut/i.test(l.text));
chk(walnut && walnut.tag === "BUTTON" && /400/.test(walnut.text) && /Walnut with dovetails\. 400 GuerillaCoin/.test(walnut.label), "M. a part not owned shows its price, and says it to a screen reader", JSON.stringify(walnut));
chk(KINDS.every((k) => none[k].every((l) => l.h >= 44)), "M. every choice is at least 44 px tall");
chk([none.keycaps, none.case, none.voice].map((l) => l.filter((c) => !c.un).map((c) => `${c.label}|${c.on}`).join()).join(" ") === "Ink and paper. In use|true No case. In use|true The feel's own. In use|true", "M. the site's own is the first choice, free and in use", JSON.stringify(none.case[0]));

/* Trying: it shows and can be heard, and nothing of it is kept. */
{
  const raw = () => p.evaluate(() => localStorage.getItem("tt:profiles"));
  const was = await raw();
  await p.locator(tile("keycaps", "keyboard-caps-olive")).click();
  await p.waitForFunction(() => document.getElementById("tt-live-keyboard").getAttribute("data-skin"), null, { timeout: 5000 }).catch(() => {});
  const t1 = await p.evaluate(() => ({ skin: document.getElementById("tt-live-keyboard").getAttribute("data-skin"), box: !document.getElementById("wb-trying").hidden, line: document.getElementById("wb-trying-line").textContent, buy: document.getElementById("wb-buy").hidden, earn: document.getElementById("wb-earn").hidden, on: document.querySelector('#wb-rows [data-k="keycaps:keyboard-caps-olive"]').getAttribute("aria-pressed"), row: document.querySelector("#wb-part-keycaps [data-value]").textContent, describe: document.getElementById("wb-describe").textContent, status: document.getElementById("wb-status").textContent }));
  chk(t1.skin && t1.box && t1.line === "Trying the olive and sand keycaps. 50 coins. You need 50 more." && t1.buy && !t1.earn && t1.on === "true" && t1.row === "Ink and paper" && /Trying the olive and sand keycaps/.test(t1.describe) && /nothing is saved/.test(t1.status), "M. a part not owned can be tried: it shows on the keyboard, under one line with its price and what is missing, and the row still says what the build wears", JSON.stringify(t1));
  chk((await raw()) === was, "M. and nothing of the trial is written to the profile");
  await p.locator("#wb-putback").click();
  await p.waitForFunction(() => !document.getElementById("tt-live-keyboard").getAttribute("data-skin"), null, { timeout: 5000 }).catch(() => {});
  chk((await attr(p, "#tt-live-keyboard", "data-skin")) === null && await p.locator("#wb-trying").isHidden() && (await raw()) === was && await p.evaluate((q) => document.activeElement === document.querySelector(q), tile("keycaps", "ink")), "M. Put back ends it and puts the focus on what the build has");
  /* A trial ends when a choice of the same kind is made, and stays when another kind changes. */
  await p.locator(tile("case", "keyboard-case-walnut")).click();
  await p.locator('#wb-part-legends [data-v="large"]').click();
  const kept = await kbOf(p);
  chk(await p.locator("#wb-trying").isVisible() && kept.builds[0].settings.legend.size === "large" && kept.builds[0].parts.length === 0, "M. another change is kept while a part is tried, and the part is not", JSON.stringify(kept));
  await p.locator(tile("case", "own")).click();
  chk(await p.locator("#wb-trying").isHidden() && (await kbOf(p)).builds[0].parts.length === 0, "M. choosing what is yours of the same kind ends the trial");
  /* Type on it never takes a trial to a test. */
  await p.locator(tile("board", "keyboard-form-split")).click();
  await p.locator("#wb-type").evaluate((a) => a.addEventListener("click", (e) => e.preventDefault(), { once: true }));
  await p.locator("#wb-type").click();
  chk((await kbOf(p)).builds[0].parts.length === 0 && !((await prefsOf(p)).quarters || {}).places, "M. Type on it leaves the trial behind");
  /* With the coins, Buy buys it once and puts it on. Coins come from what a person has done, so the achievements are written down. */
  await p.goto(BASE + "/keyboard/");
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js"), { ACHIEVEMENT_IDS } = await import("/assets/js/engine/achievement-ids.js");
    m.updateActive((pr) => { pr.achievements = ACHIEVEMENT_IDS.slice(0, 30); return pr; });
  });
  await goto();
  await open(p, "extras");
  await p.locator(tile("cable", "keyboard-cable-red")).click();
  await p.waitForTimeout(150);
  const had = await p.evaluate(async () => (await import("/assets/js/social/my-keyboard.js")).coinsNow());
  const t2 = await p.evaluate(() => ({ buy: document.getElementById("wb-buy").hidden ? "" : document.getElementById("wb-buy").textContent, line: document.getElementById("wb-trying-line").textContent }));
  chk(had >= 50 && /^Buy for \d+$/.test(t2.buy) && !/You need/.test(t2.line), "M. with the coins, the line has Buy with its price", JSON.stringify([had, t2]));
  await p.locator("#wb-buy").click();
  await p.waitForFunction(() => document.getElementById("wb-trying").hidden, null, { timeout: 10000 }).catch(() => {});
  const got = await p.evaluate(async () => { const pr = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return { bought: Object.keys((pr.depot || {}).bought || {}), parts: pr.preferences.keyboard.builds[0].parts, coins: (await import("/assets/js/social/my-keyboard.js")).coinsNow(), status: document.getElementById("wb-status").textContent, focus: document.activeElement && document.activeElement.dataset.k }; });
  chk(got.bought.join() === "keyboard-cable-red" && got.parts.includes("keyboard-cable-red") && got.coins === had - Number(t2.buy.replace(/\D/g, "")) && /^Bought the red cable\./.test(got.status) && got.focus === "cable:keyboard-cable-red", "M. Buy takes the price once, puts the part on the build and says so", JSON.stringify([had, got]));
}

await p.evaluate(() => localStorage.clear());
await p.goto(BASE + "/keyboard/");
await own(p, Object.values(ALL_PARTS));
await p.goto(BASE + "/keyboard/");
await settled(p);
for (const id of ROWS) await open(p, id);
for (const id of KINDS) {
  await p.locator(tile(id, ALL_PARTS[id])).click();
  await p.waitForTimeout(40);
}
const k1 = await kbOf(p);
chk(k1 && JSON.stringify(k1.builds[0].parts.slice().sort()) === JSON.stringify(Object.values(ALL_PARTS).slice().sort()), "M. choosing an owned part writes its id into the build, one of each kind", JSON.stringify(k1 && k1.builds[0].parts));
await p.waitForTimeout(300);
const wornNow = await p.evaluate(() => {
  const h = document.getElementById("tt-live-keyboard"), svg = document.getElementById("tt-live-keyboard-svg"), bq = svg.querySelector('[data-code="Backquote"]');
  return {
    values: [...document.querySelectorAll("details[data-part] [data-value]")].map((v) => v.textContent.trim()),
    skin: h.getAttribute("data-skin"), caseVar: h.style.getPropertyValue("--kbs-case"), profile: h.dataset.profile,
    walls: svg.querySelectorAll(".live-kb__wall").length, tops: svg.querySelectorAll(".live-kb__top--scoop").length, fronts: ["Digit1", "KeyQ", "KeyA", "KeyZ"].map((c) => { const k = svg.querySelector(`[data-code="${c}"]`), w = k.querySelector(".live-kb__wall"), t = k.querySelector(".live-kb__cap"); return +w.getAttribute("y") + +w.getAttribute("height") - +t.getAttribute("y") - +t.getAttribute("height"); }), caps: svg.querySelectorAll(".live-kb__cap").length,
    artisan: !!(bq && bq.querySelector(".live-kb__artisan svg, .live-kb__artisan path, .live-kb__artisan circle")), artisanKey: bq && bq.getAttribute("data-artisan"),
    face: bq && bq.querySelector(".live-kb__artisan svg") ? [...bq.querySelectorAll(".live-kb__artisan [data-part]")].map((e) => `${e.getAttribute("data-part")} ${e.getAttribute("d")} ${e.getAttribute("fill")}`).join("|") : "",
    cable: !!svg.querySelector(".live-kb__cable"), rest: !!svg.querySelector(".live-kb__rest"), mat: !!svg.querySelector(".live-kb__mat"), matColor: h.style.getPropertyValue("--kb-mat"),
    desc: document.getElementById("wb-describe").textContent,
  };
});
chk(wornNow.values.join("|") === "Plain|Walnut with dovetails|Olive and sand, sculpted|Medium, center|Your picture on Escape|Next key|Deep|Red cable, walnut rest, navy mat|Linear, normal", "M. each row shows the part worn at its right", JSON.stringify(wornNow.values));
chk(!!wornNow.skin && /light-dark/.test(wornNow.caseVar), "M. the keycaps and case show on the keyboard as colors", JSON.stringify([wornNow.skin, wornNow.caseVar]));
chk(wornNow.profile === "sculpted" && wornNow.walls === wornNow.caps && wornNow.tops > 40 && wornNow.fronts.every((v, i, a) => v > 0 && (!i || v < a[i - 1])), "M. the profile shapes the caps: each stands on a base, tilted by its row, with a scooped top", JSON.stringify([wornNow.profile, wornNow.walls, wornNow.caps, wornNow.tops, wornNow.fronts]));
chk(wornNow.artisan && wornNow.artisanKey === "gorilla", "M. the artisan key is drawn on the key in Escape's place", JSON.stringify([wornNow.artisan, wornNow.artisanKey]));
/* The key is the header's picture, part for part: the same face and the same bandana. */
const myFace = await p.evaluate(async () => {
  const [{ myPicture }, { parsePicture, markSvg }] = await Promise.all([import("/assets/js/social/my-picture.js"), import("/assets/js/og/picture.js")]);
  const box = document.createElement("div");
  box.innerHTML = markSvg({ ...parsePicture(myPicture()), cut: "head", size: 48 });
  return [...box.querySelectorAll("[data-part]")].map((e) => `${e.getAttribute("data-part")} ${e.getAttribute("d")} ${e.getAttribute("fill")}`).join("|");
});
chk(myFace.length > 1000 && wornNow.face === myFace, "M. the picture on the key is the person's own, the same drawing as the header's", JSON.stringify([wornNow.face.length, myFace.length]));
chk(wornNow.cable && wornNow.rest && wornNow.mat && /#2F4A78/i.test(wornNow.matColor), "M. the cable, the wrist rest and the mat are drawn round the keyboard", JSON.stringify([wornNow.cable, wornNow.rest, wornNow.mat, wornNow.matColor]));
chk(/parts: /.test(wornNow.desc) && /mat navy/.test(wornNow.desc), "M. the text equivalent names the parts", wornNow.desc);
const bumps = await p.evaluate(async () => {
  const m = await import("/assets/js/keyboards/voice.js");
  return m.voiceOf();
});
chk(bumps.material === "wood" && bumps.tone === "deep", "M. the case of the build and its voice reach the sound", JSON.stringify(bumps));
/* the typing page draws them under the text, from the active build */
await p.goto(BASE + "/practice/");
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 15000 });
await p.waitForTimeout(400);
await setPrefs(p, { showVirtualKeyboard: true });
await p.goto(BASE + "/practice/");
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 15000 });
/* the keycaps are drawn a moment after the text: waited for, then read */
await p.waitForFunction(() => { const h = document.getElementById("tt-live-keyboard"); return h && h.hasAttribute("data-skin") && h.querySelector(".live-kb__artisan"); }, null, { timeout: 10000 }).catch(() => {});
await p.waitForTimeout(500);
const under3 = await p.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); return { hidden: h.hidden, profile: h.dataset.profile, skin: h.getAttribute("data-skin"), artisan: !!h.querySelector(".live-kb__artisan"), artisanKey: h.querySelector('[data-code="Backquote"]') && h.querySelector('[data-code="Backquote"]').getAttribute("data-artisan"), kept: JSON.parse(localStorage.getItem("tt:kb-skin") || "null") }; });
chk(!under3.hidden && under3.profile === "sculpted" && /walnut/.test(under3.skin || "") && under3.artisanKey === "gorilla" && under3.kept && under3.kept.v === 3 && under3.kept.artisan === "gorilla", "M. the typing page wears the build's keycaps, case, artisan key and profile, and keeps the skin for the first paint", JSON.stringify(under3));
/* Settings, Use the plain keyboard, turns the colors off */
await setPrefs(p, { plainKeyboard: true });
await p.goto(BASE + "/practice/");
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 15000 });
await p.waitForTimeout(400);
const plainOn = await p.evaluate(() => ({ skin: document.getElementById("tt-live-keyboard").getAttribute("data-skin"), artisan: !!document.querySelector(".live-kb__artisan") }));
chk(plainOn.skin === null && plainOn.artisan === false, "M. Use the plain keyboard in Settings turns the parts' colors and artisan key off", JSON.stringify(plainOn));
await setPrefs(p, { plainKeyboard: false });

/* The motion (December 2026): the plain keyboard's keys stand on a base and
   sink into it by less than it shows; a tap inside one frame is seen and
   never sticks; a new part's colors cross the keyboard from left to right,
   another board's keys come up in place, and nothing at all moves on the first
   drawing or with less motion asked for. */
for (const reducedMotion of ["no-preference", "reduce"]) {
  const still = reducedMotion === "reduce", c = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion }), q = await c.newPage();
  await q.goto(BASE + "/privacy/");
  await q.evaluate(async () => {
    const m = await import("/assets/js/profiles.js"), at = "2026-12-01T00:00:00.000Z", own = ["keyboard-form-tkl", "keyboard-caps-olive", "keyboard-caps-navy"];
    m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ["keyboard-caps-olive"], settings: { depth: "deep" } }] } }; x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at, price: 50 }])) }; return x; });
  });
  await q.goto(BASE + "/keyboard/");
  await q.waitForFunction(() => { const h = document.getElementById("tt-live-keyboard"); return h && h.hasAttribute("data-skin") && document.querySelector('.wb-choice[data-k="keycaps:keyboard-caps-navy"]'); }, null, { timeout: 15000 });
  await q.waitForTimeout(600); // the first colors have settled
  const m = await q.evaluate(async () => {
    const h = document.getElementById("tt-live-keyboard"), frame = () => new Promise(requestAnimationFrame);
    const key = (code) => h.querySelector(`[data-code="${code}"]`), first = h.getAttribute("data-dressing");
    const wall = key("KeyG").querySelector(".live-kb__wall"), cap = key("KeyG").querySelector(".live-kb__cap");
    const shows = +wall.getAttribute("y") + +wall.getAttribute("height") - +cap.getAttribute("y") - +cap.getAttribute("height");
    const travel = parseFloat(h.style.getPropertyValue("--kb-travel"));
    for (const t of ["keydown", "keyup"]) document.dispatchEvent(new KeyboardEvent(t, { code: "KeyG", key: "g", bubbles: true }));
    const tap = []; for (let i = 0; i < 4; i++) { await frame(); tap.push(key("KeyG").classList.contains("is-down")); }
    const watch = async (k) => {
      const left = "Backquote", right = "Backslash", at = {}, kinds = new Set(), places = new Set(), was = { l: getComputedStyle(key(left).querySelector(".live-kb__cap")).fill, r: getComputedStyle(key(right).querySelector(".live-kb__cap")).fill };
      document.querySelector(`.wb-choice[data-k="${k}"]`).click();
      const t0 = performance.now();
      while (performance.now() - t0 < 900) {
        await frame();
        if (h.getAttribute("data-dressing")) kinds.add(h.getAttribute("data-dressing"));
        const l = key(left), r = key(right); if (!l || !r) continue;
        places.add(Math.round(l.getBoundingClientRect().left));
        if (at.l === undefined && getComputedStyle(l.querySelector(".live-kb__cap")).fill !== was.l) at.l = performance.now() - t0;
        if (at.r === undefined && getComputedStyle(r.querySelector(".live-kb__cap")).fill !== was.r) at.r = performance.now() - t0;
      }
      return { kinds: [...kinds], places: places.size, l: at.l, r: at.r, after: h.getAttribute("data-dressing") };
    };
    return { first, shows, travel, tap, colors: await watch("keycaps:keyboard-caps-navy"), board: await watch("board:keyboard-form-tkl") };
  });
  const how = still ? "with less motion" : "with motion";
  chk(m.first === null && m.shows > m.travel, `M. ${how}: the keyboard is still when it is first drawn, and a deep press is shorter than the base it sinks into`, JSON.stringify([m.first, m.shows, m.travel]));
  chk(m.tap[0] === true && m.tap[3] === false, `M. ${how}: a tap inside one frame is seen, and the key comes up`, JSON.stringify(m.tap));
  chk(still ? !m.colors.kinds.length && !m.board.kinds.length && m.board.places <= 2 && Math.abs(m.colors.r - m.colors.l) < 60 : m.colors.kinds.join() === "colors" && m.colors.r - m.colors.l > 80 && m.board.places > 4,
    `M. ${how}: ${still ? "a new part and a new board are simply there" : "new colors cross the keyboard from left to right, and a new board's keys go to their new places"}`, JSON.stringify([m.colors, m.board]));
  chk(m.colors.after === null && m.board.after === null, `M. ${how}: and nothing is left moving`, JSON.stringify([m.colors.after, m.board.after]));
  await c.close();
}

/* a part sold away reads as the site's own, and its id stays */
const withoutCaps = Object.values(ALL_PARTS).filter((id) => id !== ALL_PARTS.keycaps && id !== ALL_PARTS.voice);
await own(p, withoutCaps);
await p.goto(BASE + "/keyboard/");
await settled(p);
const sold = await p.evaluate(async () => ({
  caps: document.querySelector("#wb-part-keycaps [data-value]").textContent.trim(),
  voice: document.querySelector("#wb-part-voice [data-value]").textContent.trim(),
  case: document.querySelector("#wb-part-case [data-value]").textContent.trim(),
  parts: JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.keyboard.builds[0].parts,
  tone: (await (await import("/assets/js/keyboards/voice.js")).voiceOf()).tone,
}));
chk(sold.caps === "Ink and paper, sculpted" && sold.voice === "The feel's own" && sold.case === "Walnut with dovetails" && sold.parts.includes(ALL_PARTS.keycaps) && sold.parts.includes(ALL_PARTS.voice) && sold.tone === "", "M. a part sold or traded away reads as the site's own, and its id stays in the build", JSON.stringify(sold));
await own(p, Object.values(ALL_PARTS));
await p.goto(BASE + "/keyboard/");
await settled(p);
chk((await p.locator("#wb-part-keycaps [data-value]").textContent()).trim() === "Olive and sand, sculpted", "M. buying it again wears it again");
await open(p, "keycaps");
await p.locator('#wb-part-keycaps [data-v="ink"]').click();
const k3 = await kbOf(p);
chk(k3.builds[0].parts.includes(ALL_PARTS.keycaps) === false && k3.builds[0].settings.keycaps === "ink", "M. the site's own ink and paper takes the set of keycaps out", JSON.stringify(k3.builds[0]));
await p.locator('#wb-part-keycaps [data-v="keyboard-caps-olive"]').click();
chk((await kbOf(p)).builds[0].settings.keycaps === undefined, "M. a set of keycaps takes the build's ink and paper out");
await open(p, "case");
await p.locator(tile("case", "own")).click();
chk(!(await kbOf(p)).builds[0].parts.includes(ALL_PARTS.case), "M. the site's own takes a part out");

/* A part's own sheet in Your items: a part is not a keyboard, so it leads
   here, to its row, and never offers Use this keyboard. A whole keyboard
   does. One put in a keyboard's place while parts still offered that can
   be taken back out. */
{
  const board = "keyboard-form-60", mat = ALL_PARTS.mat, caps = ALL_PARTS.keycaps;
  await own(p, [board, mat, caps]);
  await setPrefs(p, { quarters: { places: { keyboard: caps } }, keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings: {} }] } });
  /* With accounts on, Your items asks the account service for the partner keyboards; there is no service here, so it is answered with none. */
  await p.route("**/keyboards/partners", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true" }, body: JSON.stringify({ keyboards: [] }) }));
  /* A page that answers one request answers the outside hosts too (lib/gate-browser.mjs). */
  await p.route((u) => THIRD_PARTY_HOSTS.has(u.hostname), (r) => r.fulfill({ status: 200, contentType: r.request().resourceType() === "stylesheet" ? "text/css" : "text/javascript", headers: { "access-control-allow-origin": "*" }, body: "" }));
  const sheetOf = async (id) => {
    /* a load of its own each time: a change of the hash alone would leave the last sheet open */
    await p.goto("about:blank");
    await p.goto(BASE + "/you/items/");
    await p.locator(`[data-keyboard="${id}"]`).click();
    await p.waitForTimeout(120);
    const r = await p.evaluate(() => ({ text: document.getElementById("item-sheet").innerText, bs: [...document.querySelectorAll("[data-item-buttons] > *")].map((b) => ({ t: b.textContent.trim(), href: b.getAttribute("href"), h: Math.round(b.getBoundingClientRect().height) })) }));
    return r;
  };
  const m1 = await sheetOf(mat);
  /* The way to use it comes first; what else the one card offers is to part with it (social/item-sheet.js). */
  const keepsTo = (x) => x.bs.length > 0 && x.bs.slice(1).every((b) => /^(Give to a friend|Sell for \d+|List in Trades)$/.test(b.t) && b.h >= 44);
  chk(keepsTo(m1) && m1.bs[0].t === "Fit it on the workbench" && m1.bs[0].href === "/keyboard/#wb-part-mat" && m1.bs[0].h >= 44 && !/On your keyboard/.test(m1.text) && !/Use this keyboard|Use it/.test(m1.text), "M. a part's sheet in Your items leads to its row on the workbench and never offers Use this keyboard", JSON.stringify(m1));
  await p.locator("[data-item-buttons] > a").first().click();
  await settled(p);
  await p.waitForFunction(() => document.activeElement === document.querySelector("#wb-part-extras summary"), null, { timeout: 5000 }).catch(() => {});
  chk(await p.evaluate(() => document.getElementById("wb-part-extras").open && document.activeElement === document.querySelector("#wb-part-extras summary")), "M. the way there opens the row the part is in and puts the focus on it");
  await p.locator(tile("mat", mat)).click();
  const m2 = await sheetOf(mat);
  chk(keepsTo(m2) && m2.bs[0].t === "Open the workbench" && /On your keyboard/.test(m2.text), "M. a part the build wears says it is on your keyboard", JSON.stringify(m2));
  const b1 = await sheetOf(board);
  chk(keepsTo(b1) && (QUARTERS_SHOWN ? b1.bs[0].t === "Put on your desk" : b1.bs[0].t === "Use it"), "M. a whole keyboard still offers to be used", JSON.stringify(b1));
  const c1 = await sheetOf(caps);
  chk(keepsTo(c1) && c1.bs[0].t === "Open the workbench" && /On your keyboard/.test(c1.text), "M. a part put in a keyboard's place before boards is that part, fitted", JSON.stringify(c1));
  chk(!((await prefsOf(p)).quarters.places || {}).keyboard && (await kbOf(p)).builds[0].parts.includes(caps) && (await kbOf(p)).builds[0].parts.includes(mat), "M. and the first change kept it in the build and cleared the old place", JSON.stringify(await prefsOf(p).then((x) => [x.quarters, x.keyboard])));
  /* Use it: a build that has made choices is left as it is, and the board gets a build of its own, in use. */
  await sheetOf(board);
  await p.locator('[data-item-buttons] [data-act="place"]').click();
  await p.waitForTimeout(100);
  const k2 = await kbOf(p), act = k2.builds.find((x) => x.id === k2.active);
  chk(k2.builds.length === 2 && act.parts.join() === board && k2.builds[0].parts.includes(mat) && (await prefsOf(p)).quarters.places.keyboard === board, "M. Use it puts the board on a build of its own, in use, and leaves the build before it alone", JSON.stringify(k2));
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  chk((await p.locator("#wb-part-board [data-value]").textContent()).trim() === "60 percent", "M. and the workbench opens on it, with its board in the first row");
  await open(p, "board");
  const rows = await p.evaluate(() => ({ mine: [...document.querySelectorAll("#wb-part-board [aria-label='Your boards'] .wb-choice")].map((b) => `${b.dataset.v}|${b.getAttribute("aria-pressed")}`), shop: document.querySelectorAll("#wb-part-board [data-unowned]").length }));
  chk(rows.mine.join() === `plain|false,${board}|true` && rows.shop === 10, "M. the Board row offers the plain keyboard and the boards you own, and the other ten to try", JSON.stringify(rows));
  await p.locator('#wb-part-board [data-v="plain"]').click();
  chk((await kbOf(p)).builds.find((x) => x.id === k2.active).parts.join() === "board-plain" && !(await prefsOf(p)).quarters.places.keyboard, "M. the plain keyboard chosen on purpose is kept as a choice, and the old place is cleared with it");
  await p.locator("#wb-undo").click();
  chk((await kbOf(p)).builds.find((x) => x.id === k2.active).parts.join() === board && (await prefsOf(p)).quarters.places.keyboard === board, "M. Undo puts both back");
  await setPrefs(p, { quarters: {} });
}

/* contrast, on every colorway the person can own, in both themes */
const CAPS = ["olive", "navy", "retro", "white", "bumble", "matcha", "lavender", "carbon"].map((c) => "keyboard-caps-" + c);
await own(p, CAPS);
const weakParts = [];
let countParts = 0, worstParts = 21;
for (const theme of ["light", "dark"]) for (const id of CAPS) {
  await setPrefs(p, { showVirtualKeyboard: true, plainKeyboard: false, keyboardFingerColors: true, keyboardLabels: "lower", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [id, ALL_PARTS.case, ALL_PARTS.profile], settings: {} }] } });
  await p.evaluate(() => localStorage.removeItem("tt:kb-skin"));
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  await p.waitForTimeout(250);
  const m = await p.evaluate(() => {
    const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
    const cx = cvs.getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
    for (const c of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__cap")) c.style.transition = "none";
    const out = [];
    for (const g of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key--char")) {
      const cap = getComputedStyle(g.querySelector(".live-kb__cap")).fill;
      for (const t of g.querySelectorAll(".live-kb__lbl")) out.push([rgb(cap), rgb(getComputedStyle(t).fill), t.textContent]);
    }
    return out;
  });
  for (const [cap, ink, t] of m) { const r = ratio(cap, ink); countParts++; worstParts = Math.min(worstParts, r); if (r < 4.5) weakParts.push(`${theme} ${id} "${t}" ${r.toFixed(2)}`); }
}
chk(weakParts.length === 0 && countParts > 700, `M. ${countParts} legends on every colorway of keycaps, with a case and a profile, in both themes, hold 4.5 to 1 (the lowest ${worstParts.toFixed(2)})`, weakParts.slice(0, 5).join("; "));

/* ---- N ---- */
console.log("\nN. Lights, all of them (release K6)");
{
  const LIGHTS_FREE = ["off", "steady", "press", "trail", "breathing", "zones", "heat", "next"];
  await p.evaluate(() => localStorage.clear());
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  await open(p, "lights");
  /* A sold light not owned is a choice to try, with its price. */
  const rows = await p.evaluate(() => [...document.querySelectorAll("#wb-part-lights .wb-choice")].map((a) => ({ v: a.dataset.v, un: a.hasAttribute("data-unowned"), text: a.textContent.replace(/\s+/g, " ").trim(), label: a.getAttribute("aria-label"), h: Math.round(a.getBoundingClientRect().height) })));
  const earned = rows.filter((r) => r.v === "afterglow"), sale = rows.filter((r) => r.un && r.v !== "afterglow");
  chk(earned.length === 1 && earned[0].un && /Earned/.test(earned[0].text) && !/GuerillaCoin/.test(earned[0].label), "N. Afterglow, not earned, is listed with how it is earned and no price", JSON.stringify(earned));
  chk(sale.length === 3 && sale.map((r) => r.v).join() === "ripple,wave,cycle" && sale.every((r) => /150 GuerillaCoin/.test(r.label) && r.h >= 44), "N. Ripple, Wave and Color cycle, not owned, show their price", JSON.stringify(sale));
  chk(rows.filter((r) => !r.un).map((r) => r.v).join() === LIGHTS_FREE.join(), "N. and the free lights are free: off, steady, press, trail, breathing, zones, heat, next");
  await p.locator('#wb-part-lights [data-v="ripple"]').first().click();
  await p.waitForTimeout(80);
  chk((await attr(p, "#tt-live-keyboard", "data-light")) === "ripple" && await p.locator("#wb-trying").isVisible() && !(await kbOf(p)), "N. a light not owned plays while it is tried, and is not kept");
  /* Owned, one is a choice that wears its part. */
  await own(p, ["keyboard-lights-ripple", "keyboard-lights-wave", "keyboard-lights-cycle"]);
  await p.reload(); await settled(p); await open(p, "lights");
  await p.locator('#wb-part-lights .wb-choice[data-v="ripple"]').click();
  let k = await kbOf(p);
  chk(k.builds[0].settings.light.mode === "ripple" && k.builds[0].parts.includes("keyboard-lights-ripple") && (await attr(p, "#tt-live-keyboard", "data-light")) === "ripple" && (await p.locator("#wb-part-lights [data-value]").count()) >= 0, "N. choosing an owned Ripple sets the mode and wears the part, in one change", JSON.stringify(k.builds[0]));
  chk((await p.locator("#wb-part-lights .live-kb__x, #wb-part-lights .wb-swatch").count()) >= 6 && (await p.locator('#wb-part-lights .seg[aria-label="Speed"] .seg__opt').count()) === 3, "N. Ripple has a color and a speed (slow, medium, fast)");
  await p.locator('#wb-part-lights .seg[aria-label="Speed"] [data-v="slow"]').click();
  chk((await kbOf(p)).builds[0].settings.light.speed === "slow", "N. the speed is kept");
  await p.locator('#wb-part-lights [data-v="wave"]').first().click();
  chk((await p.locator('#wb-part-lights .wb-field[aria-label="First color"]').count()) === 1 && (await p.locator('#wb-part-lights .wb-field[aria-label="Second color"] .wb-swatch').count()) === 6, "N. Wave has two colors to choose");
  await p.locator('#wb-part-lights .wb-field[aria-label="Second color"] [data-v="amber"]').click();
  chk((await kbOf(p)).builds[0].settings.light.color2 === "amber", "N. the second color is kept");
  chk((await p.locator("#tt-live-keyboard-svg .live-kb__lights .live-kb__glow").count()) > 40, "N. the glow is a layer of soft shapes under the caps");
  /* Each glow sits under its cap and is never over 45 percent. */
  await p.waitForTimeout(300);
  const glow = await p.evaluate(() => {
    const svg = document.getElementById("tt-live-keyboard-svg"), layer = svg.querySelector(".live-kb__lights");
    const ops = [...layer.querySelectorAll(".live-kb__glow")].map((g) => parseFloat(g.style.fillOpacity) || 0);
    return { first: !!(layer.compareDocumentPosition(svg.querySelector(".live-kb__cap")) & Node.DOCUMENT_POSITION_FOLLOWING) && [...layer.parentNode.children].slice(0, [...layer.parentNode.children].indexOf(layer)).every((e) => !e.querySelector(".live-kb__cap")), max: Math.max(...ops), caps: svg.querySelectorAll(".live-kb__cap").length };
  });
  chk(glow.first && glow.max > 0 && glow.max <= 0.451, "N. the layer lies under every cap and no glow is over 45 percent", JSON.stringify(glow));
  /* Sold away, the build reads as Steady and keeps its id. */
  await own(p, []);
  await p.reload(); await settled(p);
  k = await kbOf(p);
  chk(k.builds[0].settings.light.mode === "wave" && (await attr(p, "#tt-live-keyboard", "data-light")) === "steady", "N. a light sold away reads as Steady, and the build keeps its choice", JSON.stringify(k.builds[0].settings.light));
  await own(p, ["keyboard-lights-wave"]);
  await p.reload(); await settled(p);
  chk((await attr(p, "#tt-live-keyboard", "data-light")) === "wave", "N. and is worn again when bought back");
  /* The underglow. */
  await open(p, "lights");
  chk((await p.locator("#tt-live-keyboard .live-kb__under").count()) === 0 && (await p.locator("#wb-under").isChecked()) === false, "N. the underglow is off to begin with");
  await p.locator('label[for="wb-under"]').click();
  await p.waitForTimeout(200);
  const ug = await p.evaluate(() => { const u = document.querySelector("#tt-live-keyboard .live-kb__under"); const cs = u && getComputedStyle(u); return u ? { d: cs.display, o: parseFloat(cs.opacity) } : null; });
  chk(ug && ug.d !== "none" && ug.o > 0 && ug.o <= 0.451 && (await kbOf(p)).builds[0].settings.underglow === "accent", "N. turning it on draws an edge light behind the board, at most 45 percent", JSON.stringify(ug));
  await p.locator('#wb-part-lights .wb-field[aria-label="Underglow color"] [data-v="blue"]').click();
  chk((await kbOf(p)).builds[0].settings.underglow === "blue", "N. its color is a free choice of the light colors");
  /* The Fn layer. */
  const fnKey = await p.evaluate(() => { const g = document.querySelector("#tt-live-keyboard-svg .live-kb__fn"); const sp = document.querySelector('#tt-live-keyboard-svg [data-key="_space"] .live-kb__cap'); return g ? { text: g.textContent.trim(), left: +g.querySelector("rect").getAttribute("x") < +sp.getAttribute("x"), sameRow: g.querySelector("rect").getAttribute("y") === sp.getAttribute("y") } : null; });
  chk(fnKey && fnKey.text === "Fn" && fnKey.left && fnKey.sameRow, "N. the keyboard draws a key called Fn on the bottom row, left of the space bar", JSON.stringify(fnKey));
  chk((await attr(p, "#tt-live-keyboard", "data-fn")) === null, "N. the number row shows its own legends to begin with");
  await p.locator("#tt-live-keyboard-svg .live-kb__fn").scrollIntoViewIfNeeded();
  const box = await p.locator("#tt-live-keyboard-svg .live-kb__fn").boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(80);
  const held = await p.evaluate(() => ({ on: document.getElementById("tt-live-keyboard").dataset.fn, legends: [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__fnlbl")].map((t) => t.textContent) }));
  await p.mouse.up();
  await p.waitForTimeout(80);
  chk(held.on === "on" && held.legends.slice(0, 8).join() === "Dim,Lit,Prev,Next,Soft,Loud,Off,On" && held.legends.length === 21 && (await attr(p, "#tt-live-keyboard", "data-fn")) === null, "N. holding Fn shows the jobs of the keys, the settings on the number row first, and letting go takes them away", JSON.stringify(held));
  /* The switch shows them too, and then the keys act. */
  await open(p, "keys");
  await p.locator('label[for="wb-fn"]').click();
  chk((await attr(p, "#tt-live-keyboard", "data-fn")) === "on", "N. the workbench's switch shows the layer");
  const fnText = () => p.evaluate(() => {
    const out = [];
    const strip = document.getElementById("wb-fn-strip");
    const sh = strip && !strip.hidden && getComputedStyle(strip).display !== "none";
    if (sh) out.push({ what: "strip", px: parseFloat(getComputedStyle(strip).fontSize), text: strip.textContent });
    for (const t of document.querySelectorAll("#tt-live-keyboard-svg .live-kb__fnlbl")) {
      if (parseFloat(getComputedStyle(t).opacity) < 0.5) continue;
      const m = t.getScreenCTM(); out.push({ what: "legend " + t.textContent, px: parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.b, m.d) : 1) });
    }
    return { strip: !!sh, out };
  });
  for (const w of [390, 1280]) {
    await p.setViewportSize({ width: w, height: 900 });
    await p.waitForTimeout(250);
    const t = await fnText();
    chk(t.strip && /1 Dim, 2 Lit, 3 Prev, 4 Next, 5 Soft, 6 Loud, 7 Off, 8 On/.test(t.out[0].text) && t.out.every((x) => x.px >= 11.95), `N. at ${w} px the shown Fn text is all at least 12 px, and a strip names the keys`, JSON.stringify(t.out.filter((x) => x.px < 11.95)));
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.locator('#wb-part-lights .seg[aria-label="Brightness"] [data-v="medium"]').click();
  await p.locator('#tt-live-keyboard-svg [data-code="Digit2"]').click();
  chk((await kbOf(p)).builds[0].settings.light.brightness === "bright", "N. clicking the key with 2's second legend turns the light up, at once");
  await p.keyboard.press("Digit1");
  await p.keyboard.press("Digit1");
  chk((await kbOf(p)).builds[0].settings.light.brightness === "dim" && (await p.locator("#wb-try-input").inputValue()) === "", "N. pressing 1 turns it down (to Dim and no lower), and types nothing");
  const before = (await kbOf(p)).builds[0].settings.light.mode;
  await p.keyboard.press("Digit4");
  const after1 = (await kbOf(p)).builds[0].settings.light.mode;
  await p.keyboard.press("Digit3");
  chk(before === "wave" && after1 !== before && (await kbOf(p)).builds[0].settings.light.mode === before, "N. 4 steps to the next light and 3 back", `${before} ${after1}`);
  await p.keyboard.press("Digit6");
  await p.keyboard.press("Digit6");
  const v1 = (await prefsOf(p)).soundVolume;
  await p.keyboard.press("Digit5");
  const v2 = (await prefsOf(p)).soundVolume;
  chk(Math.abs(v1 - 0.7) < 0.011 && Math.abs(v2 - 0.6) < 0.011, "N. 6 turns the volume up and 5 down, by a tenth", `${v1} ${v2}`);
  await p.keyboard.press("Digit7");
  chk((await prefsOf(p)).soundMuted === true, "N. 7 turns the sound off");
  await p.keyboard.press("Digit8");
  await p.waitForTimeout(200);
  chk((await prefsOf(p)).soundMuted !== true, "N. 8 turns it on");
  await p.locator('label[for="wb-fn"]').click();
  await p.keyboard.press("Digit1");
  chk((await p.locator("#wb-fn-strip").isHidden()), "N. the strip is hidden with the layer");
  chk((await attr(p, "#tt-live-keyboard", "data-fn")) === null && (await kbOf(p)).builds[0].settings.light.brightness === "dim", "N. with the layer hidden, a number key does nothing to the settings");
  /* The knob belongs to a 75 percent keyboard on the desk. */
  chk((await p.locator(".live-kb__knob").count()) === 0, "N. with no 75 percent keyboard on the desk, there is no knob");
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.depot = { ...(pr.depot || {}), bought: { ...((pr.depot || {}).bought || {}), "keyboard-form-75": { at: "2026-11-01T00:00:00Z", price: 150 } } }; pr.preferences = { ...(pr.preferences || {}), soundVolume: 0.5, quarters: { ...((pr.preferences || {}).quarters || {}), places: { keyboard: "keyboard-form-75" } } }; return pr; });
  });
  await p.reload(); await settled(p);
  await p.waitForSelector(".live-kb__knob", { timeout: 8000 }).catch(() => {});
  const kn = await p.evaluate(() => { const n = document.querySelector(".live-kb__knob"); if (!n) return null; const r = n.getBoundingClientRect(); return { role: n.getAttribute("role"), label: n.getAttribute("aria-label"), now: n.getAttribute("aria-valuenow"), text: n.getAttribute("aria-valuetext"), tab: n.getAttribute("tabindex"), w: Math.round(r.width), h: Math.round(r.height) }; });
  chk(kn && kn.role === "slider" && kn.label === "Volume" && kn.now === "50" && kn.text === "50 percent" && kn.tab === "0" && kn.w >= 44 && kn.h >= 44, "N. with a 75 percent keyboard on the desk the knob is a slider to a screen reader, 44 px, and says its value", JSON.stringify(kn));
  await p.locator(".live-kb__knob").focus();
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("ArrowRight");
  chk(Math.abs((await prefsOf(p)).soundVolume - 0.6) < 0.011 && (await attr(p, ".live-kb__knob", "aria-valuenow")) === "60", "N. the arrow keys turn the volume, five percent a press");
  await p.keyboard.press("Home");
  chk((await prefsOf(p)).soundVolume === 0 && (await attr(p, ".live-kb__knob", "aria-valuetext")) === "0 percent", "N. Home is the lowest");
  await p.evaluate(() => window.scrollTo(0, 0));
  const kb = await p.locator(".live-kb__knob").boundingBox();
  await p.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2);
  await p.mouse.down();
  await p.mouse.move(kb.x + kb.width / 2 + 30, kb.y + kb.height / 2, { steps: 4 });
  await p.mouse.up();
  const dragged = (await prefsOf(p)).soundVolume;
  chk(dragged > 0.6 && dragged < 0.85, "N. dragging the knob around turns the volume", String(dragged));
  /* The typing page has them too (the owner, December 23, 2026), and a pointer opens no job in a run (keyboard-one-for-one presses it there). */
  const ctl = read("src/assets/js/keyboards/controls.js");
  chk(/import\("\.\.\/keyboards\/controls\.js"\)/.test(read("src/assets/js/pages/practice-boot.js")) && /mountFnLayer/.test(ctl) && /mountKnob/.test(ctl) && /busy: running/.test(ctl) && !/fn-layer\.js"/.test(read("src/assets/js/viz/live-keyboard.js")), "N. the typing page has the Fn layer and the knob, loaded after the keyboard is drawn, and opens no job by a pointer in a run");
}

/* ---- O ---- */
console.log("\nO. The showcase (release K7)");
{
  await p.evaluate(() => localStorage.clear());
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  chk(await p.locator("#wb-play-row").isHidden(), "O. with no run whose keystrokes are kept, there is no Play my best run");
  /* A finished run and its keystrokes, as the typing page leaves them. */
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.sessions = [{ id: "s_k7a", at: new Date().toISOString(), mode: "time", duration: 15, wpm: 70, raw: 71, acc: 98 }, { id: "s_k7b", at: new Date().toISOString(), mode: "time", duration: 15, wpm: 90, raw: 91, acc: 97 }]; return pr; });
    const rs = await import("/assets/js/engine/replay-store.js");
    await rs.save({ id: "s_k7a", keylog: [["n", 0], ["o", 80]], textHash: "a", prefs: 0 });
  });
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  await p.waitForSelector("#wb-play-row:not([hidden])", { timeout: 8000 });
  chk((await p.locator("#wb-play-value").textContent()).includes("70"), "O. Play my best run offers the fastest run whose keystrokes are kept (70, not the 90 whose are gone)", await p.locator("#wb-play-value").textContent());
  await p.evaluate(async () => { const rs = await import("/assets/js/engine/replay-store.js"); await rs.save({ id: "s_k7b", keylog: [["h", 0], ["i", 90], [" ", 80], ["Y", 70], ["o", 60], ["u", 60]], textHash: "b", prefs: 0 }); });
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  await p.waitForSelector("#wb-play-row:not([hidden])", { timeout: 8000 });
  chk((await p.locator("#wb-play-value").textContent()).includes("90"), "O. and the 90 once its keystrokes are kept", await p.locator("#wb-play-value").textContent());
  await p.evaluate(() => {
    window.__marks = new Set();
    new MutationObserver((ms) => { for (const m of ms) { const c = m.target.classList; if (c && (c.contains("is-pressed") || c.contains("is-down"))) window.__marks.add(m.target.dataset.key); } })
      .observe(document.getElementById("tt-live-keyboard-svg"), { attributes: true, attributeFilter: ["class"], subtree: true });
  });
  await p.click("#wb-play");
  await p.waitForFunction(() => document.getElementById("wb-status").textContent === "Done.", null, { timeout: 15000 });
  const showed = await p.evaluate(() => ({ typed: document.getElementById("wb-typed").textContent, marks: [...window.__marks].join(","), name: document.getElementById("wb-play-name").textContent, pressed: document.getElementById("wb-play").getAttribute("aria-pressed") }));
  chk(showed.typed === "hi You", "O. Play my best run types the run out", showed.typed);
  chk(["h", "i", "y", "o", "u"].every((k) => showed.marks.split(",").includes(k)) && showed.marks.split(",").includes("_space"), "O. and presses its keys on the drawing, the capital on its own key and the space bar", showed.marks);
  chk(showed.name === "Play my best run" && showed.pressed === "false", "O. then it is Play my best run again", JSON.stringify(showed));

  /* Save a picture: a PNG of the keyboard as drawn, named for the build. */
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 15000 }), (async () => { await p.click("#wb-name"); await p.click("#wb-save"); })()]);
  const bytes = readFileSync(await dl.path());
  chk(dl.suggestedFilename() === "guerillatype-keyboard-everyday.png", "O. Save a picture saves a file named for the build", dl.suggestedFilename());
  chk(bytes.length > 4000 && bytes.slice(0, 8).toString("hex") === "89504e470d0a1a0a", "O. a PNG, with something drawn in it", String(bytes.length));
  const w = bytes.readUInt32BE(16), hgt = bytes.readUInt32BE(20);
  chk(w >= 1400 && hgt > 300 && w / hgt > 2, "O. at twice the drawing's size", `${w}x${hgt}`);
  const svgText = await p.evaluate(async () => (await import("/assets/js/keyboards/picture.js")).pictureSvg(document.getElementById("tt-live-keyboard"), document.getElementById("tt-live-keyboard-svg")));
  chk(/viewBox="-\d+ -\d+ /.test(svgText) && !/class="live-kb__/.test(svgText) && /fill:\s*rgb/.test(svgText), "O. it is the same SVG with the colors the page resolved written into it, and no stylesheet needed", svgText.slice(0, 160));
  chk(await p.evaluate(() => !document.getElementById("tt-live-keyboard").hasAttribute("data-snap") && !!document.querySelector("#tt-live-keyboard-svg .live-kb__key.is-next")), "O. and the page is as it was after: the next key still marked, nothing left set");
  chk(!/keyboards\/(showcase|picture|local-best)/.test(read("src/assets/js/pages/practice-boot.js") + read("src/assets/js/viz/live-keyboard.js")), "O. the typing page loads none of it");
}

/* ---- K8 ---- */
console.log("\nK8. Earned parts and the live keyboards (release 326)");
{
  await p.evaluate(() => localStorage.clear());
  await p.goto(BASE + "/keyboard/");
  await settled(p);
  await open(p, "lights");
  const row = await p.evaluate(() => { const a = document.querySelector('#wb-part-lights [data-v="afterglow"]'); return a ? { tag: a.tagName, text: a.textContent.replace(/\s+/g, " ").trim(), label: a.getAttribute("aria-label") } : null; });
  chk(row && /Earned/.test(row.text) && !/GuerillaCoin/.test(row.label), "K8. Afterglow, not earned, says how it is earned and has no price", JSON.stringify(row));
  const live = await p.evaluate(async () => (await import("/assets/js/keyboards/build.js")).PART_LIGHTS.join());
  chk(/afterglow/.test(live), "K8. Afterglow is a light a build may wear", live);
}

/* ---- K9 ---- */
console.log("\nK9. A partner keyboard on the desk lends its voice and lights (release K9)");
{
  /* Only the made-up maker of art/keyboards/partners is used here. */
  const fx = JSON.parse(read("art/keyboards/partners/example-keyworks-basecamp.json"));
  const html = readFileSync(join(SITE, "keyboard", "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const cm = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = (cm && (cm[1] ?? cm[2] ?? cm[3]) || "").replace(/\/$/, "") || null;
  chk(/id="?wb-desk-note"?[^>]*\bhidden\b/.test(html) && !/Example Keyworks|Basecamp/.test(html), "K9. the page has one hidden line for it, and no partner's name in the built page");
  const asked = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const q = await ctx.newPage();
  q.on("console", (m) => { if (m.type() === "error" && !/net::ERR|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  q.on("pageerror", (e) => errors.push(String(e)));
  q.on("request", (r) => { if (/keyboards\/partners/.test(r.url())) asked.push(r.url()); });
  if (API) {
    const cors = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    await q.route(`${API}/**`, async (r) => {
      const u = new URL(r.request().url());
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      if (u.pathname === "/keyboards/partners") return r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ keyboards: [{ ...fx, case: { ...fx.case, glow: "violet" }, lights: { mode: "wave", color: "blue", color2: "violet", brightness: "bright", speed: "fast" }, sale: undefined }] }) });
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: "{}" });
    });
  }
  await q.goto(BASE + "/keyboard/");
  await q.evaluate(() => localStorage.clear());
  await q.evaluate((id) => {
    const raw = JSON.parse(localStorage.getItem("tt:profiles") || "null");
    const now = new Date().toISOString();
    const set = async () => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), quarters: { places: { keyboard: id } } }; pr.depot = { ...(pr.depot || {}), bought: { ...((pr.depot && pr.depot.bought) || {}), [id]: { at: now, price: 150 } } }; return pr; });
    };
    return set();
  }, fx.id);
  await q.goto(BASE + "/keyboard/");
  await q.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20 && document.querySelector("#wb-part-board [data-body] button"), null, { timeout: 15000 });
  if (!API) {
    await q.waitForTimeout(400);
    chk(asked.length === 0 && await q.locator("#wb-desk-note").isHidden(), "K9. with accounts off, nothing is asked and the line stays hidden");
  } else {
    await q.waitForSelector("#wb-desk-note:not([hidden])", { timeout: 10000 }).catch(() => {});
    const note = await q.locator("#wb-desk-note").textContent();
    chk(asked.length >= 1 && note === DESK_NOTE, "K9. the workbench says in one short line that what the build leaves unset follows the keyboard on the desk (which parts is lentWords, in check-keyboards)", note);
    const lit = await q.evaluate(() => ({ value: document.querySelector('#wb-part-lights [data-value]').textContent.trim(), voice: document.querySelector('#wb-part-voice [data-value]').textContent.trim(), describe: document.getElementById("wb-describe").textContent }));
    chk(lit.value === "Wave" && DESK_VOICE.test(lit.voice) && /lights: wave, blue and violet, bright, fast/.test(lit.describe) && /underglow: violet/.test(lit.describe), "K9. Wave plays though it is not bought, the voice shows as the desk's, and the text equivalent says so", JSON.stringify(lit));
    await open(q, "lights");
    const rows = await q.evaluate(() => ({ wave: (document.querySelector('#wb-part-lights [data-v="wave"]') || {}).tagName, waveOn: (document.querySelector('#wb-part-lights [data-v="wave"]') || document.body).getAttribute("aria-pressed"), ripple: document.querySelector('#wb-part-lights [data-v="ripple"]').hasAttribute("data-unowned") }));
    chk(rows.wave === "BUTTON" && rows.waveOn === "true" && rows.ripple === true, "K9. Wave is a choice marked as chosen; Ripple, which the keyboard does not name, still has its price", JSON.stringify(rows));
    await q.locator('#wb-part-lights [data-v="steady"]').click();
    const own = await q.evaluate(async () => { const m = await import("/assets/js/keyboards/build.js"); const pr = JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences; return { mode: pr.keyboard.builds[0].settings.light.mode, r: m.resolveBuild(pr).light.mode }; });
    chk(own.mode === "steady", "K9. a light the build chooses wins over the desk's", JSON.stringify(own));
    chk(await q.locator("#wb-desk-note").textContent().then((t) => t === DESK_NOTE) && !(await q.locator("#wb-desk-note").isHidden()), "K9. and the line stays while the build still leaves something unset");
    await q.locator('#wb-part-lights [data-v="wave"]').click().catch(() => {});
    const back = await q.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences.keyboard.builds[0].settings.light || {});
    chk(back.mode === undefined, "K9. choosing the desk keyboard's light again hands the choice back to the desk", JSON.stringify(back));
    await q.evaluate((id) => import("/assets/js/profiles.js").then((m) => m.updateActive((pr) => { pr.preferences = { ...pr.preferences, plainKeyboard: true }; return pr; })), fx.id);
    await q.goto(BASE + "/keyboard/");
    await q.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 15000 });
    await q.waitForTimeout(500);
    chk(await q.locator("#wb-desk-note").isHidden(), "K9. with Use the plain keyboard on, the desk lends nothing and the line is hidden");
  }
  await ctx.close();
}

/* ---- L ---- */
console.log("\nL. Settings");
await p.evaluate(() => localStorage.clear());
await p.goto(BASE + "/settings/keyboard/");
await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 20000 }).catch(() => {});
const link = await p.evaluate(() => { const a = document.getElementById("kb-workbench-open"); return a ? { href: a.getAttribute("href"), text: a.textContent.trim() } : null; });
chk(link && link.href === "/keyboard/" && link.text === "Build your keyboard", "L. Settings, Keyboard has Build your keyboard, which goes to the workbench", JSON.stringify(link));
const eff = await p.evaluate(() => { const e = document.getElementById("pref-keyboardEffects"); return e ? { v: e.value, opts: [...e.options].map((o) => o.value) } : null; });
chk(eff && eff.v === "effects" && eff.opts.join() === "calm,effects", "L. Settings has Lights while you type, Effects to begin with, and Calm", JSON.stringify(eff));
await p.goto(BASE + "/keyboard/");
await settled(p);
chk((await p.locator('.workbench a[href="/settings/keyboard/"]').count()) >= 1, "L. the workbench links back to Settings, Keyboard");

chk(errors.length === 0, "no console error on any page", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
