#!/usr/bin/env node
/* check-header-panels: what the header's tools hold since the quiet
   redesign (plans/quiet.md, N6): Search and You, and in You's panel the
   rows that took the place of the Settings, Sound and Theme buttons.
   The Sound and Theme panels of release 21 are gone; everything they
   offered is in Settings, which the panel's links open.

   At 1280 px:
     A. The header's tools are Search and You and nothing else; the old
        buttons and their panels are not in the page.
     B. You's panel: its groups and their links, then Settings, Sound,
        Sound settings, Dark theme and Look settings (Settings after the
        groups, always in view, since release 119). Every row in view is
        at least 44 px tall, and the panel fits the window.
     C. Dark theme is a switch: one press changes sides and says so,
        the panel stays open with focus on the switch, and each side
        keeps its theme. Escape closes the panel and focus returns to
        You; a click outside closes it.
     D. Sound is a switch on the preference soundMuted
        (util/sound-switch.js, which nav.js works on every
        [data-sound-switch]): a press turns every sound off or on and
        loses none of the sounds chosen.
     E. Sound settings and Look settings open Settings over the page at
        Sound and at the themes.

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
const scheme = (p) => p.evaluate(() => (getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light"));

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", colorScheme: "light" });
const p = await ctx.newPage();
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.goto(B + "/privacy/", { waitUntil: "load" });

console.log("\n## A. The header's tools");
const tools = await p.evaluate(() => ({
  shown: [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length > 0).map((e) => e.id || (e.querySelector("[data-section-button]") || {}).id || e.className),
  old: ["header-sound-panel", "header-theme-panel", "hpanel-sheet", "header-signin"].filter((id) => document.getElementById(id)),
  pops: document.querySelectorAll("[data-header-pop], .hpanel, [data-header-link]").length,
}));
chk(tools.shown.join() === "header-search,section-button-you", "Search and You, and nothing else", tools.shown.join(" "));
chk(tools.old.length === 0 && tools.pops === 0, "no Settings, Sound or Theme button, and no panel of theirs", JSON.stringify(tools));

console.log("\n## B. You's panel");
await p.click("#section-button-you");
await p.waitForSelector("#section-panel-you:not([hidden])", { timeout: 5000 });
const panel = await p.evaluate(() => {
  const el = document.getElementById("section-panel-you");
  const r = el.getBoundingClientRect();
  const rows = [...el.querySelectorAll(".section-panel__link")].filter((e) => e.getClientRects().length > 0);
  return {
    links: [...el.querySelectorAll(".section-panel__groups .section-panel__link")].map((a) => a.textContent.trim()),
    tools: [...el.querySelectorAll(".section-panel__list--tools .section-panel__link")].map((e) => `${e.getAttribute("role") || "link"}:${e.textContent.trim()}:${e.getAttribute("href") || ""}`),
    short: rows.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()),
    fits: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.bottom <= innerHeight + 1,
    named: el.querySelector(".section-panel__list--tools").getAttribute("aria-label"),
    tracks: el.querySelectorAll('[role="switch"] > .switch__track').length,
  };
});
/* Your collections, a page of its own under You since 14 November 2026
   (plans/quiet.md, section 7, answer 4), comes before Settings. */
/* With accounts on, the Inbox (release 35) comes first and the account's
   rows (Books together, Friends, Your public page, Account) come later,
   so the six are checked in their order among the rest. Release 76
   put Achievements before Highlights and notes, in Your progress. */
{
  const five = ["Stats", "Personal bests", "Achievements", "Highlights and notes", "Your collections"];
  chk(panel.links.filter((l) => five.includes(l)).join() === five.join() && !panel.links.includes("Settings"), "its groups' links, Your collections among them, and Settings not among them", panel.links.join(", "));
}
chk(panel.tools.join() === "link:Settings:/settings/,switch:Sound:,link:Sound settings:/settings/#sound,switch:Dark theme:,link:Look settings:/settings/#theme" && panel.tracks === 2 && panel.named === "Settings, sound and theme",
  "then Settings, Sound, Sound settings, Dark theme and Look settings", JSON.stringify(panel.tools));
chk(panel.short.length === 0 && panel.fits, "every row is at least 44 px tall and the panel fits the window", JSON.stringify({ short: panel.short, fits: panel.fits }));

console.log("\n## C. Dark theme");
let t = await p.evaluate(() => document.getElementById("header-theme").getAttribute("aria-checked"));
chk(t === "false" && (await scheme(p)) === "light", "off on the light side", t);
await p.click("#header-theme");
await p.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme === "dark", null, { timeout: 5000 }).catch(() => {});
let s = await p.evaluate(() => ({ on: document.getElementById("header-theme").getAttribute("aria-checked"), open: !document.getElementById("section-panel-you").hidden, focus: document.activeElement.id, theme: document.documentElement.getAttribute("data-theme") }));
chk(s.on === "true" && (await scheme(p)) === "dark" && s.open && s.focus === "header-theme", "one press switches to the dark side and says so; the panel stays open, focus on the switch", JSON.stringify(s));
await p.click("#header-theme");
await p.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme !== "dark", null, { timeout: 5000 }).catch(() => {});
s = await p.evaluate(() => ({ on: document.getElementById("header-theme").getAttribute("aria-checked"), theme: document.documentElement.getAttribute("data-theme") }));
chk(s.on === "false" && s.theme === "light", "and one more comes back to the light side's theme", JSON.stringify(s));
await p.keyboard.press("Escape");
s = await p.evaluate(() => ({ hidden: document.getElementById("section-panel-you").hidden, exp: document.getElementById("section-button-you").getAttribute("aria-expanded"), focus: document.activeElement.id }));
chk(s.hidden && s.exp === "false" && s.focus === "section-button-you", "Escape closes the panel and focus goes back to You", JSON.stringify(s));
await p.click("#section-button-you");
await p.mouse.click(300, 700);
await p.waitForTimeout(100);
chk(await p.evaluate(() => document.getElementById("section-panel-you").hidden), "a click outside closes it");

console.log("\n## D. Sound");
/* A profile with a key sound chosen, so there is something to hear. */
await p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); m.writePreference("soundTheme", "click"); m.writePreference("bgSound", "off"); });
await p.reload({ waitUntil: "load" });
await p.click("#section-button-you");
await p.waitForFunction(() => document.getElementById("header-sound").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
chk(await p.evaluate(() => document.getElementById("header-sound").getAttribute("aria-checked")) === "true", "on, with a key sound chosen");
await p.click("#header-sound");
await p.waitForFunction(() => document.getElementById("header-sound").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
let pr = await prefs(p);
s = await p.evaluate(() => ({ on: document.getElementById("header-sound").getAttribute("aria-checked"), open: !document.getElementById("section-panel-you").hidden }));
chk(s.on === "false" && pr.soundMuted === true && pr.soundTheme === "click" && s.open, "one press turns every sound off, keeps the key sound chosen, and leaves the panel open", JSON.stringify({ s, soundMuted: pr.soundMuted, soundTheme: pr.soundTheme }));
await p.click("#header-sound");
await p.waitForFunction(() => document.getElementById("header-sound").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
pr = await prefs(p);
chk(pr.soundMuted !== true && pr.soundTheme === "click", "and one more turns them on again, as they were", JSON.stringify({ soundMuted: pr.soundMuted, soundTheme: pr.soundTheme }));

console.log("\n## E. The links to Settings");
/* Each opens its group's page in the dialog since release 125: Sound's
   page itself, and Look's at its theme. */
for (const [name, hash, inside, at] of [["Sound settings", "#sound", "#pref-soundTheme", "/settings/sound/"], ["Look settings", "#theme", "#theme-grid", "/settings/look/#theme"]]) {
  if (await p.evaluate(() => document.getElementById("section-panel-you").hidden)) await p.click("#section-button-you");
  await p.click(`#section-panel-you a[href="/settings/${hash}"]`);
  await p.waitForSelector("#gt-panel[open][data-panel='settings'][data-ready]", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(400);
  s = await p.evaluate((inside) => ({ open: !!document.querySelector("#gt-panel[open][data-panel='settings']"), at: location.pathname + location.hash, has: !!document.querySelector(`#gt-panel ${inside}`), panel: document.getElementById("section-panel-you").hidden }), inside);
  chk(s.open && s.at === at && s.has && s.panel, `${name} opens Settings over the page at ${at}, and the panel closes`, JSON.stringify(s));
  await p.keyboard.press("Escape");
  await p.waitForSelector("#gt-panel[open]", { state: "detached", timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(200);
}
await ctx.close();

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
