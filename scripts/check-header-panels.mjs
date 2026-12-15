#!/usr/bin/env node
/* check-header-panels: what the header holds since release 200 (the
   owner's design of November 28, 2026, "Your picture opens what is
   yours"): the sections in a row and, at the right, your picture alone.
   Search, the Settings gear, Sound, Dark theme and Sign in are in your
   picture's menu, which check-picture-menu checks (its windows hold the
   Sound and Theme settings the old You panel's switches held).

   At 1280 px:
     A. The header's tools are your picture and nothing else; no Search,
        Settings, Sound or Theme button, and no panel of theirs, is in
        the page.
     F. The sections' panels (release 407, the menus' contents, the
        owner, December 10, 2026; plans/menu-overhaul.md, sections 13
        to 15): each is as wide as the window, right under the header;
        it opens with its first step or its quick choices where the
        data gives them (navigation.js, `first` and `quick`); every link
        is at least 44 px tall and wide and at most 64 px tall; the
        whole panel shows, with nothing to scroll and the page not
        scrolling sideways, at 1280 by 720 and 1440 by 900.
     G. The section names, the Apple way (the owner, 22 November 2026:
        "Apple only requires hover to open header navlinks ... drop the
        underlines and arrows"): plain words with no arrow and no
        underline, the current section in semibold. With a mouse,
        resting on a name opens its panel after a short delay and says
        so; moving to the next name switches at once; a diagonal move
        down into the panel keeps it open; leaving both closes it; a
        click on a name the pointer opened keeps it open; and your
        picture opens its menu on a click only.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-header-panels.mjs */

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

/* With accounts, Ask the guide stands between Search and your picture (release 380). */
const ACCOUNTS = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default.accounts.enabled;
/* And only while the guide is shown (src/_data/site.js, help; put away on
   December 15, 2026): with it put away, the row must not have it. */
const GUIDE = !!(await import(pathToFileURL(resolve("src/_data/site.js")).href)).default.help.on;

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
  shown: [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length > 0).map((e) => e.id || e.className),
  search: (() => { const e = document.getElementById("header-search"); if (!e) return null; const r = e.getBoundingClientRect(); return { shown: e.getClientRects().length > 0, tag: e.tagName, name: e.getAttribute("aria-label"), keys: e.getAttribute("aria-keyshortcuts"), w: Math.round(r.width), h: Math.round(r.height), svgs: e.querySelectorAll("svg").length, text: e.textContent.trim(),
    label: (e.querySelector(".header-search__label") || { textContent: "" }).textContent.trim(), key: (e.querySelector(".header-search__key") || { textContent: "" }).textContent.trim(),
    labelHidden: !!e.querySelector(".header-search__label[aria-hidden='true']"), keyHidden: !!e.querySelector(".header-search__key[aria-hidden='true']") }; })(),
  old: ["header-sound-panel", "header-theme-panel", "hpanel-sheet", "header-settings", "header-sound", "header-theme", "header-menu", "section-panel-you"].filter((id) => document.getElementById(id)),
  pops: document.querySelectorAll("[data-header-pop], .hpanel").length,
}));
/* Release 371 (plans/menu-overhaul.md, approved December 9, 2026):
   from 768 px Search has a button of its own before your picture. */
chk(tools.shown.join() === (GUIDE ? "header-search,header-guide,section-button-you" : "header-search,section-button-you"), `Search, ${GUIDE ? "Ask the guide (release 380), " : ""}then your picture, and nothing else (release 371; your picture alone from release 200)`, tools.shown.join(" "));
/* Release 400: from 1024 px Search is a field, about 210 px wide, with its
   icon, the word Search and its key, /; its name is still Search. */
chk(!!tools.search && tools.search.tag === "BUTTON" && tools.search.name === "Search" && tools.search.keys === "/" && tools.search.w >= 190 && tools.search.w <= 230 && tools.search.h >= 44 && tools.search.svgs === 1 && tools.search.label === "Search" && tools.search.key === "/" && tools.search.labelHidden && tools.search.keyHidden, "Search is a field about 210 px wide and a 44 px target, with its icon, the word Search and its key, /, named Search (release 400)", JSON.stringify(tools.search));
{
  await p.click("#header-search");
  await p.waitForFunction(() => !!document.getElementById("site-search")?.open, null, { timeout: 5000 }).catch(() => {});
  const o = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, menu: document.getElementById("picture-menu").open, focus: document.activeElement.className }));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  const backTo = await p.evaluate(() => document.activeElement.id);
  chk(o.open && !o.menu && /site-search__input/.test(o.focus) && backTo === "header-search", "a press opens the site search, focus in its field, and Escape returns focus to the button", JSON.stringify({ ...o, backTo }));
  await p.focus("#header-search");
  await p.keyboard.press("Tab");
  const next = await p.evaluate(() => document.activeElement.id);
  chk(next === (GUIDE ? "help-fab-button" : "section-button-you"), `Tab goes from Search to ${GUIDE ? "Ask the guide" : "your picture"}`, next);
  if (ACCOUNTS) {
    await p.keyboard.press("Tab");
    const after = await p.evaluate(() => document.activeElement.id);
    chk(after === "section-button-you", "and on to your picture", after);
  }
}
chk(tools.old.length === 0 && tools.pops === 0, "no Settings, Sound or Theme button, and no panel of theirs", JSON.stringify(tools));
await ctx.close();

console.log("\n## F. The sections' panels");
{
  const { pathToFileURL } = await import("node:url");
  const { resolve } = await import("node:path");
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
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
          return { label: a.textContent.trim(), first: a.matches("[data-menu-first]") ? a.getAttribute("data-menu-first") : "", start: !!a.closest(".mc-start"), w: b.width, h: b.height, right: b.right, bottom: b.bottom };
        });
        return { left: r.left, right: r.right, width: document.documentElement.clientWidth, top: r.top, headBottom: head.bottom, bottom: r.bottom, h: innerHeight, scrolls: el.scrollHeight - el.clientHeight, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, links };
      }, s.id);
      /* Release 407: where the data gives a first step or quick choices, the
         panel opens with them: its first link is the first step, or else
         the quick choices' title or first choice. */
      const problems = [];
      if (!(Math.abs(got.left) < 1 && Math.abs(got.right - got.width) < 1 && got.top >= got.headBottom - 1 && got.top <= got.headBottom + 2)) problems.push(`placed ${JSON.stringify([got.left, got.right, got.top, got.headBottom])}`);
      if (!(got.bottom <= got.h && got.scrolls <= 0 && got.links.every((l) => l.bottom <= got.h && l.right <= got.width))) problems.push(`does not fit: ends at ${Math.round(got.bottom)} of ${got.h}, scrolls ${got.scrolls}`);
      if (!got.links.length || !got.links.every((l) => l.h >= 43.5 && l.w >= 43.5 && l.h <= 64.5)) problems.push(`a link under 44 px tall or wide, or over 64 px tall: ${JSON.stringify(got.links.filter((l) => !(l.h >= 43.5 && l.w >= 43.5 && l.h <= 64.5)).map((l) => [l.label, Math.round(l.w), Math.round(l.h)]))}`);
      if (got.sideways > 0) problems.push(`the page scrolls sideways by ${got.sideways} px`);
      const sec = nav.sections.find((x) => x.id === s.id);
      const want = sec.page.panel;
      if (want.first && got.links[0]?.first !== want.first.id) problems.push(`opens with ${JSON.stringify(got.links[0])}, not the first step ${want.first.id}`);
      else if (!want.first && want.quick && !got.links[0]?.start) problems.push(`opens with ${JSON.stringify(got.links[0])}, not the quick choices`);
      if (want.quick && !got.links.some((l) => l.start)) problems.push("no quick choice shows");
      if (problems.length) bad.push(`${s.id}: ${problems.join("; ")}`);
      n++;
      await q.keyboard.press("Escape");
      await q.waitForTimeout(80);
    }
    chk(n === nav.barSections.length && bad.length === 0, `at ${w}x${h}, each section's panel spans the window under the header, opens with its first step or quick choices where the data gives them, has every link 44 to 64 px tall and at least 44 px wide, and fits with nothing to scroll, the page not scrolling sideways`, bad.join(" | "));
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
  await q.mouse.move(box.x + box.width / 2 + 200, box.y + box.height / 2 + 120, { steps: 20 });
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
  chk(shown(await state()) === "" && !(await q.evaluate(() => document.getElementById("picture-menu").open)), "your picture opens its menu on a click only");
  await c.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
