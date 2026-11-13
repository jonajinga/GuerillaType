#!/usr/bin/env node
/* check-header-panels: the header's sound and theme panels
   (src/assets/js/header-panels.js; TODO.md, section 0b; release 21).

   At 1280 px:
     A. The speaker opens the sound panel: the button says it is open,
        focus moves into the panel, Esc closes it and puts focus back.
        A key sound, its volume, the error sound and the background
        volume chosen there are the profile's preferences, as Settings
        saves them.
     B. The sun or moon opens the theme panel: Light and Dark switch
        sides; Follow my system is the preference; a light theme chosen
        while dark shows is kept for the light side; the search finds a
        theme and puts it on; Random theme after each run is saved; a
        click outside closes it.
   At 390 px:
     C. The phone menu's Sound and Theme open the same panels in a sheet
        that fits the screen, and Close closes it.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-header-panels.mjs */

import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const browser = await chromium.launch();
const errors = [];
const prefs = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences || {}; });

console.log("\n## A. The sound panel");
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", colorScheme: "light" });
const p = await ctx.newPage();
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto(B + "/privacy/", { waitUntil: "load" });
await p.click("#header-sound");
await p.waitForSelector("#header-sound-panel #hp-key", { state: "visible", timeout: 5000 });
let s = await p.evaluate(() => ({ exp: document.getElementById("header-sound").getAttribute("aria-expanded"), focus: document.activeElement.id, label: document.getElementById("header-sound-panel").getAttribute("aria-labelledby"), title: (document.getElementById("hpanel-sound-title") || {}).textContent }));
chk(s.exp === "true" && s.focus === "hp-key" && s.title === "Sound", "the speaker opens the panel and focus moves into it", JSON.stringify(s));
await p.selectOption("#hp-key", "typewriter").catch(async () => { const v = await p.evaluate(() => [...document.querySelectorAll("#hp-key option")].map((o) => o.value).find((v) => v !== "off")); await p.selectOption("#hp-key", v); });
await p.waitForTimeout(150);
await p.selectOption("#hp-err", "tick");
await p.evaluate(() => { const r = document.getElementById("hp-bgvol"); r.disabled = false; r.value = "0.6"; r.dispatchEvent(new Event("change", { bubbles: true })); });
await p.waitForTimeout(200);
let pr = await prefs(p);
chk(pr.soundTheme && pr.soundTheme !== "off" && pr.errorSound === "tick" && pr.bgVolume === 0.6, "its choices are the preferences Settings saves", JSON.stringify({ soundTheme: pr.soundTheme, errorSound: pr.errorSound, bgVolume: pr.bgVolume }));
await p.keyboard.press("Escape");
await p.waitForTimeout(100);
s = await p.evaluate(() => ({ hidden: document.getElementById("header-sound-panel").hidden, exp: document.getElementById("header-sound").getAttribute("aria-expanded"), focus: document.activeElement.id }));
chk(s.hidden && s.exp === "false" && s.focus === "header-sound", "Esc closes it and focus goes back to the speaker", JSON.stringify(s));

console.log("\n## B. The theme panel");
await p.click("#header-theme");
await p.waitForSelector('#header-theme-panel input[name="hp-show"]', { state: "visible", timeout: 5000 });
const fits = await p.evaluate(() => { const r = document.getElementById("header-theme-panel").getBoundingClientRect(); return r.right <= innerWidth && r.left >= 0 && r.bottom <= innerHeight + 1; });
chk(fits, "the panel fits the window");
await p.check('#header-theme-panel input[name="hp-show"][value="dark"]');
await p.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme === "dark", null, { timeout: 5000 }).catch(() => {});
chk(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme) === "dark", "Dark switches to the dark side");
await p.waitForTimeout(150);
const light = await p.evaluate(() => [...document.querySelectorAll("#hp-light option")].map((o) => o.value).find((v) => v && v !== "light"));
await p.selectOption("#hp-light", light);
await p.waitForTimeout(150);
const pair = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:theme-pair") || "{}"));
chk(pair.light && pair.light.theme === light && (await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme)) === "dark", "a light theme chosen while dark shows is kept for the light side", JSON.stringify(pair));
await p.check('#header-theme-panel input[name="hp-show"][value="light"]');
await p.waitForFunction((id) => document.documentElement.getAttribute("data-theme") === id, light, { timeout: 5000 }).catch(() => {});
chk(await p.evaluate(() => document.documentElement.getAttribute("data-theme")) === light, "and Light comes back to it", await p.evaluate(() => document.documentElement.getAttribute("data-theme")));
await p.check("#hp-follow");
await p.waitForTimeout(150);
chk((await prefs(p)).themeFollowSystem === true, "Follow my system is the preference");
await p.uncheck("#hp-follow");
await p.fill("#hp-find", "midnight");
await p.waitForTimeout(200);
await p.waitForTimeout(150);
const found = await p.evaluate(() => ({ hits: [...document.querySelectorAll("[data-hp-pick]")].map((b) => b.dataset.hpPick), count: document.getElementById("hp-find-count").textContent }));
chk(found.hits.includes("midnight") && /^\d+ themes?\.$/.test(found.count), "the search finds a theme and says how many", JSON.stringify(found));
await p.click('[data-hp-pick="midnight"]');
await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "midnight", null, { timeout: 5000 }).catch(() => {});
chk(await p.evaluate(() => document.documentElement.getAttribute("data-theme")) === "midnight", "and puts it on, switching sides");
await p.selectOption("#hp-rnd", "favorites");
await p.waitForTimeout(150);
chk((await prefs(p)).randomTheme === "favorites", "Random theme after each run is saved");
await p.mouse.click(300, 700);
await p.waitForTimeout(100);
chk(await p.evaluate(() => document.getElementById("header-theme-panel").hidden), "a click outside closes it");
const recent = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:theme-recent") || "[]"));
chk(recent[0] === "midnight", "the theme put on leads the recent ones", JSON.stringify(recent));
await ctx.close();

console.log("\n## C. On a phone");
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: true });
  const m = await c.newPage();
  m.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await m.goto(B + "/privacy/", { waitUntil: "load" });
  await m.locator(".tab-bar [data-menu-open], [data-menu-open]:visible").first().click();
  await m.waitForTimeout(400);
  for (const kind of ["sound", "theme"]) {
    await m.click(`[data-panel-sheet="${kind}"]`);
    await m.waitForSelector("#hpanel-sheet[open] .hpanel select", { timeout: 5000 });
    const r = await m.evaluate(() => { const d = document.querySelector("#hpanel-sheet .hpanel").getBoundingClientRect(); return { l: d.left, r: d.right, w: innerWidth, sw: document.documentElement.scrollWidth, t: document.querySelector("#hpanel-sheet").getAttribute("aria-labelledby") }; });
    chk(r.l >= 0 && r.r <= r.w + 0.5 && r.t === `hpanel-${kind}-title`, `${kind}: the sheet fits the screen and is named`, JSON.stringify(r));
    await m.click(".hpanel-sheet__close");
    await m.waitForTimeout(150);
    chk(await m.evaluate(() => !document.querySelector("#hpanel-sheet").open), `${kind}: Close closes it`);
  }
  await c.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
