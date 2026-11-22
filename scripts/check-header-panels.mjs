#!/usr/bin/env node
/* check-header-panels: what the header's tools hold since the quiet
   redesign (plans/quiet.md, N6): Search and You and, since release 125
   (the owner, 22 November 2026), Settings as an icon button between
   them again; and in You's panel the rows that took the place of the
   Sound and Theme buttons.
   The Sound and Theme panels of release 21 are gone; everything they
   offered is in Settings, which the panel's links open.

   At 1280 px:
     A. The header's tools are Search, Settings and You (and, with
        accounts, signed out, Sign in) and nothing else; Settings is a
        plain link to /settings/; the old Sound and Theme buttons and
        their panels are not in the page.
     B. You's panel: its groups side by side and their links, then
        Sound, Sound settings, Dark theme and Look settings. Every row in
        view is at least 44 px tall, and the panel fits the window.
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
     F. The sections' panels, the Apple way (the owner's decision of 22
        November 2026, the design board in plans/boards.md): each is as
        wide as the window, right under the header; its large places
        come first, in the data's order, each at least 22 px, then every
        other link in small type, each a 44 px target, plain text with no
        icon, chevron or fill; and the whole panel shows, with nothing
        to scroll, at 1280 by 720 and 1440 by 900.
     G. The section names, the Apple way (the owner, 22 November 2026:
        "Apple only requires hover to open header navlinks ... drop the
        underlines and arrows"): plain words with no arrow and no
        underline, the current section in semibold. With a mouse,
        resting on a name opens its panel after a short delay and says
        so; moving to the next name switches at once; a diagonal move
        down into the panel keeps it open; leaving both closes it; a
        click on a name the pointer opened keeps it open; and You opens
        on a click only.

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
  shown: [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length > 0).map((e) => e.id || (e.querySelector("[data-section-button]") || {}).id || e.className).filter((id) => id !== "header-signin"),
  old: ["header-sound-panel", "header-theme-panel", "hpanel-sheet"].filter((id) => document.getElementById(id)),
  pops: document.querySelectorAll("[data-header-pop], .hpanel").length,
  settings: (() => { const e = document.getElementById("header-settings"); return e ? [e.tagName, e.getAttribute("href"), e.getAttribute("aria-label"), !!e.querySelector("svg.icon")].join(":") : ""; })(),
}));
chk(tools.shown.join() === "header-search,header-settings,section-button-you" && tools.settings === "A:/settings/:Settings:true", "Search, Settings (a link with its icon) and You, and nothing else", tools.shown.join(" ") + " " + tools.settings);
chk(tools.old.length === 0 && tools.pops === 0, "no Sound or Theme button, and no panel of theirs", JSON.stringify(tools));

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
   put Achievements before Highlights and notes, in Your progress; the
   menu review of 22 November 2026 moved Highlights and notes into
   Yours, after Your collections. */
{
  const five = ["Stats", "Personal bests", "Achievements", "Your collections", "Highlights and notes"];
  chk(panel.links.filter((l) => five.includes(l)).join() === five.join() && !panel.links.includes("Settings"), "its groups' links, Your collections among them, and Settings not among them", panel.links.join(", "));
}
chk(panel.tools.join() === "switch:Sound:,link:Sound settings:/settings/#sound,switch:Dark theme:,link:Look settings:/settings/#theme" && panel.tracks === 2 && panel.named === "Sound and theme",
  "then Sound, Sound settings, Dark theme and Look settings", JSON.stringify(panel.tools));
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
/* Each opens its group's page in the dialog since release 128: Sound's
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

console.log("\n## F. The sections' panels");
{
  const { pathToFileURL } = await import("node:url");
  const { resolve } = await import("node:path");
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
  const curly = (t) => t.replace(/'/g, "\u2019");
  for (const [w, h] of [[1280, 720], [1440, 900]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    const q = await c.newPage();
    q.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await q.goto(B + "/privacy/", { waitUntil: "load" });
    const bad = [];
    let n = 0;
    for (const s of nav.barSections) {
      await q.click(`#section-button-${s.id}`);
      await q.waitForSelector(`#section-panel-${s.id}:not([hidden])`, { timeout: 5000 });
      await q.waitForTimeout(250);
      const got = await q.evaluate((id) => {
        const el = document.getElementById(`section-panel-${id}`);
        const r = el.getBoundingClientRect();
        const head = document.getElementById("site-header").getBoundingClientRect();
        const links = [...el.querySelectorAll(".section-panel__link")].filter((a) => a.getClientRects().length).map((a) => {
          const b = a.getBoundingClientRect();
          const cs = getComputedStyle(a);
          const range = document.createRange(); range.selectNodeContents(a);
          return { label: a.textContent.trim(), big: !!a.closest(".section-panel__row--big"), px: parseFloat(cs.fontSize), h: b.height, lines: range.getClientRects().length,
            fill: getComputedStyle(a.closest("li")).backgroundColor, extra: a.querySelectorAll("svg, img").length, right: b.right, bottom: b.bottom };
        });
        return { left: r.left, right: r.right, width: document.documentElement.clientWidth, top: r.top, headBottom: head.bottom, bottom: r.bottom, h: innerHeight, scrolls: el.scrollHeight - el.clientHeight, links };
      }, s.id);
      const want = s.page.panel.lead.items.map((i) => curly(i.label));
      const bigs = got.links.filter((l) => l.big);
      const problems = [];
      if (!(Math.abs(got.left) < 1 && Math.abs(got.right - got.width) < 1 && got.top >= got.headBottom - 1 && got.top <= got.headBottom + 2)) problems.push(`placed ${JSON.stringify([got.left, got.right, got.top, got.headBottom])}`);
      if (!(got.bottom <= got.h && got.scrolls <= 0 && got.links.every((l) => l.bottom <= got.h && l.right <= got.width))) problems.push(`does not fit: ends at ${Math.round(got.bottom)} of ${got.h}, scrolls ${got.scrolls}`);
      if (!(JSON.stringify(bigs.map((l) => l.label)) === JSON.stringify(want) && got.links.slice(0, want.length).every((l) => l.big))) problems.push(`large places ${JSON.stringify(bigs.map((l) => l.label))}`);
      if (!bigs.every((l) => l.px >= 22 && l.h >= 43.5)) problems.push(`a large place under 22 px or 44 px: ${JSON.stringify(bigs.map((l) => [l.px, l.h]))}`);
      if (!got.links.filter((l) => !l.big).every((l) => l.px < 22 && l.h >= 43.5)) problems.push("a small link too large, or under 44 px");
      if (!got.links.every((l) => l.lines === 1 && l.extra === 0 && /rgba\(0, 0, 0, 0\)|transparent/.test(l.fill))) problems.push("a link wraps, or carries an icon or a fill");
      if (problems.length) bad.push(`${s.id}: ${problems.join("; ")}`);
      n++;
      await q.keyboard.press("Escape");
      await q.waitForTimeout(80);
    }
    chk(n === nav.barSections.length && bad.length === 0, `at ${w}x${h}, each section's panel spans the window under the header, leads with its large places (22 px or more) and fits with nothing to scroll`, bad.join(" | "));
    await c.close();
  }
}

console.log("\n## G. The section names, and hover");
{
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const q = await c.newPage();
  q.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await q.goto(B + "/poetry/", { waitUntil: "load" });
  const look = await q.evaluate(() => [...document.querySelectorAll(".section-nav__button")].map((b) => {
    const after = getComputedStyle(b, "::after");
    return { id: b.id, icons: b.querySelectorAll("svg").length, line: after.content !== "none" && after.content !== "normal" && parseFloat(after.height) > 0, deco: getComputedStyle(b).textDecorationLine, weight: getComputedStyle(b).fontWeight, current: b.getAttribute("aria-current") === "true", w: b.getBoundingClientRect().width };
  }));
  chk(look.length >= 4 && look.every((b) => b.icons === 0 && !b.line && b.deco === "none"), "the section names have no arrow and no underline", JSON.stringify(look));
  chk(look.filter((b) => b.current).map((b) => b.id).join() === "section-button-library" && look.every((b) => (b.current ? Number(b.weight) >= 600 : Number(b.weight) < 600)), "the current section (Library, on Poetry) is in semibold, the others are not", JSON.stringify(look.map((b) => [b.id, b.weight])));
  const state = () => q.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-section-panel]")].map((el) => [el.id.replace("section-panel-", ""), !el.hidden && document.getElementById(el.id.replace("panel", "button")).getAttribute("aria-expanded") === "true"])));
  const shown = (st) => Object.keys(st).filter((k) => st[k]).join();
  await q.hover("#section-button-practice");
  await q.waitForTimeout(40);
  const early = await state();
  await q.waitForTimeout(300);
  const rest = await state();
  chk(shown(early) === "" && shown(rest) === "practice", "resting on Practice opens its panel after a short delay, and says so", JSON.stringify({ early: shown(early), rest: shown(rest) }));
  await q.hover("#section-button-learn");
  await q.waitForTimeout(30);
  chk(shown(await state()) === "learn", "moving to Learn switches to its panel at once");
  const box = await q.locator("#section-button-learn").boundingBox();
  await q.mouse.move(box.x + box.width / 2 + 200, box.y + box.height / 2 + 300, { steps: 20 });
  await q.waitForTimeout(400);
  chk(shown(await state()) === "learn", "a diagonal move down into the panel keeps it open");
  await q.mouse.move(700, 880);
  await q.waitForTimeout(80);
  const grace = await state();
  await q.waitForTimeout(450);
  chk(shown(grace) === "learn" && shown(await state()) === "", "leaving the name and the panel closes it, after a short grace", JSON.stringify(grace));
  await q.hover("#section-button-library");
  await q.waitForTimeout(300);
  await q.click("#section-button-library");
  await q.waitForTimeout(100);
  chk(shown(await state()) === "library", "a click on a name the pointer opened keeps its panel open");
  await q.mouse.move(700, 880);
  await q.waitForTimeout(500);
  await q.hover("#section-button-you");
  await q.waitForTimeout(400);
  chk(shown(await state()) === "", "You opens on a click only");
  await c.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
