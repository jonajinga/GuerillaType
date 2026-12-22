#!/usr/bin/env node
/* Accessibility phase 1 (plans/accessibility.md): the failures that shut
   keyboard users out, found by the survey of 2026-10-15, each held here
   so that it cannot come back.

   A. The home page's sprint took focus on load and its input swallowed
      Tab, and Escape did nothing before a run: a keyboard user could not
      leave without typing the whole sprint (WCAG 2.1.2, Level A). Now
      Escape lets go of the input when no run is going on, and a second
      Tab leaves it (the first still arms Tab-then-Enter restart).
   B. The same on /practice/.
   C. The closed menu drawer kept about twenty invisible controls in the
      Tab order, ahead of the main content on every page. Its successor,
      the phone menu, was a native dialog, and so is your picture's menu,
      which took its place at every width in release 200: nothing in it
      is reachable while it is closed, opening it puts focus on the
      dialog, and closing it returns focus to your picture.
   D. On /practice/ the page sent every key to the typing input, arrows
      included, which broke arrow keys in the header's menus. Only keys
      that type something are sent now, and never from inside an open
      section panel or a dialog. The themes are a grid in Settings now
      (decision 8; plans/options.md, section 5), and arrow keys move
      through it.
   E. The 35 switches in Settings had no accessible name and no visible
      focus; text fields lost their focus ring.
   F. The two file pickers (your texts, Import in Settings) could not be
      reached by keyboard.
   G. Choosing in the profile list reloaded the page on every arrow key
      (WCAG 3.2.2). A Switch button does it now.
   H. The home heading's word changed every four seconds forever, inside
      a live region (WCAG 2.2.2). The home page is now the typing test
      (plans/app.md, decision 13), with no heading that moves: nothing
      on it speaks or changes by itself outside the test.
   I. Shortcuts: ? can be turned off (WCAG 2.1.4); on a Mac, Option+
      letter in the typing surface types instead of navigating. "/" in
      the typing test opens search before the first key (no text begins
      with it) and, with the one-key shortcuts off, starts the run as any
      key does.
   J. The features page no longer claims what the site does not do.
   K. The header's sections are disclosures (navigation.md, section 5):
      Tab stops before the page: skip link, logo, Practice, Compete
      (accounts), Library, Play, Learn, and your picture (release 200:
      Search, Settings and Sign in are in its menu); Enter opens a panel and nothing opens on
      hover; Down opens and moves to the first link (release 407: the first
      step, today's mission in Practice, then the quick title, the chips,
      the rows and the last row); the groups show side by side (M.6,
      back since release 125), and Up, Down, Home and End move through
      the links; Escape closes and
      returns focus to the button; Tab past the last link closes the
      panel and goes on to the next. Your picture at the right opens
      its menu, a dialog, by Space or Enter; Down moves inside it and
      Escape closes it, focus back on the picture; one is open at a time.
   L. During a run, Escape with a panel open closes the panel and the run
      goes on; a second Escape ends the run.
   M. A text's own page (release 487): More opens with Enter and puts
      focus on its first row, the arrows move through the rows, Escape
      closes it and focus goes back to More; Rename takes Enter and
      Escape; Save as lesson is a real switch and Space turns it; the
      contents are links in the Tab order, and Show 60 more is a button.

   Since release 200 the header has Practice, Compete (with accounts),
   Library, Play and Learn, then your picture.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-keyboard-paths.mjs
   (needs _site served; an OG_SKIP=1 build is fine; run with the same
   GT_ACCOUNTS as the build) */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { settled, engineReady } from "./lib/settled.mjs";
import { seedTexts, openText } from "./lib/texts-pages.mjs";

const site = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default;
const ACCOUNTS = site.accounts.enabled;
/* Ask the guide's button, while the guide is shown (src/_data/site.js,
   help; put away on December 15, 2026): with it put away, the header's
   tools are checked without it, so the button must be absent. */
const GUIDE = !!(site.help && site.help.on);

const B = process.env.BASE_URL || "http://localhost:8765";
/* Wait for the state a check is about to read, in place of a fixed
   wait (task/faster-gates); the check still reads and judges it. A
   check that holds that nothing happens keeps its timer. */
const until = (p, fn, arg) => p.waitForFunction(fn, arg, { timeout: 8000 }).catch(() => {});
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

const browser = await chromium.launch();
const fresh = (opts = {}) => browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...opts });
const active = (p) => p.evaluate(() => {
  const a = document.activeElement;
  return a ? { id: a.id || "", tag: a.tagName, inPanel: !!(a.closest && a.closest("#picture-menu")) } : null;
});

for (const [label, path] of [["A. home", "/"], ["B. /practice/", "/practice/?mode=time&duration=30"]]) {
  console.log(`\n${label}: the typing input can always be left`);
  for (const how of ["Escape", "Tab twice", "Shift+Tab twice, Shift let go between"]) {
    const ctx = await fresh();
    const p = await ctx.newPage();
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForSelector(".tt-char", { timeout: 15000 });
    await engineReady(p);
    await until(p, () => !!document.activeElement && document.activeElement.id === "tt-input");
    const start = await active(p);
    chk(start && start.id === "tt-input", `${label}: the typing input has focus on load (desktop)`, JSON.stringify(start));
    if (how === "Escape") { await p.keyboard.press("Escape"); await p.keyboard.press("Tab"); }
    /* Each press takes Shift down and up again, as a hand does: Shift by
       itself must not undo the first Tab. */
    else if (how.startsWith("Shift")) { await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Shift+Tab"); }
    else { await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); }
    const after = await active(p);
    /* During a test nothing may follow the input: the footer shows only
       once a run is over (release 41d, layout.css), so the second Tab
       leaves the page, which leaves the input as surely. */
    const nothingAfter = await p.evaluate(() => {
      const input = document.getElementById("tt-input");
      /* The run's own line (release 80) keeps its room before a run, unseen: not a stop. */
      const all = [...document.querySelectorAll("a[href], button, input, select, textarea, [tabindex]")].filter((e) => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden");
      return !all.some((e) => e !== input && (input.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    chk(after && after.id !== "tt-input" && (after.tag !== "BODY" || nothingAfter), `${label}: ${how} takes focus out to another control, or out of the page when nothing follows`, JSON.stringify(after));
    const ran = await p.evaluate(() => document.getElementById("tt-stage") && document.getElementById("tt-stage").dataset.state);
    chk(ran !== "running", `${label}: and leaving did not start a run`, String(ran));
    await ctx.close();
  }
}

console.log("\nC. your picture's closed menu is out of the Tab order");
{
  /* Release 200: your picture's menu took the phone menu's place, at
     every width. */
  const ctx = await fresh({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => { const m = document.getElementById("picture-menu"); return m && m.tagName === "DIALOG" && !m.open && !document.getElementById("phone-menu"); }), "the menu is a closed native dialog, and there is no phone menu");
  let inPanel = 0;
  for (let i = 0; i < 40; i++) { await p.keyboard.press("Tab"); const a = await active(p); if (a && a.inPanel) inPanel++; }
  chk(inPanel === 0, "forty Tabs from the top never land inside it", `${inPanel} did`);
  await p.focus("#you-tab");
  await p.keyboard.press("Enter");
  await until(p, () => document.getElementById("picture-menu").open);
  const opened = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id, modal: document.getElementById("picture-menu").matches(":modal") }));
  chk(opened.open && opened.modal, "open, it is a modal dialog", JSON.stringify(opened));
  chk(opened.focus === "picture-menu", "and focus starts on the dialog itself, so no field raises the keyboard", opened.focus);
  await p.keyboard.press("Escape");
  await until(p, () => !document.getElementById("picture-menu").open && document.activeElement.id === "you-tab");
  const closed = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, back: document.activeElement.id === "you-tab" }));
  chk(!closed.open && closed.back, "Escape closes it and focus is back on the You tab (release 400: on a phone in portrait the bar's You tab opens the menu)", JSON.stringify(closed));
  await ctx.close();
}

console.log("\nD. arrow keys stay with the header's menus on /practice/, and the theme list is in Settings");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(p);
  /* No wait for the page's own engine: when it starts it takes focus
     only from the body or from the typing area (typing-engine.js,
     focusIsFree), so a panel opened before a slow load has finished
     (the accounts-on build loads more) keeps it. Until 13 November
     2026 the engine pulled focus out of the panel and closed it. */
  await p.focus("#section-button-learn");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  const a = await p.evaluate(() => ({ id: document.activeElement.id, inPanel: !!document.activeElement.closest("#section-panel-learn"), state: document.getElementById("tt-stage").dataset.state }));
  chk(a.inPanel && a.id !== "tt-input", "ArrowDown moves within the open panel, not to the typing input", JSON.stringify(a));
  await p.keyboard.press("a");
  const b = await p.evaluate(() => ({ id: document.activeElement.id, state: document.getElementById("tt-stage").dataset.state }));
  chk(b.id !== "tt-input" && b.state !== "running", "a letter typed in the open panel does not reach the typing input", JSON.stringify(b));
  /* And once the engine has started, the panel is still open and still
     has focus. */
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
  /* The engine's own start can move focus a moment after it is ready:
     still at least the old 300 ms, longer while anything moves. */
  await settled(p, { still: 300 });
  const c = await p.evaluate(() => ({ id: document.activeElement.id, inPanel: !!document.activeElement.closest("#section-panel-learn"), hidden: document.getElementById("section-panel-learn").hidden, engine: !!window.__tt }));
  chk(c.engine && c.inPanel && !c.hidden, "the engine, starting after the panel was opened, leaves focus in the panel", JSON.stringify(c));
  await ctx.close();

  const sctx = await fresh();
  const s = await sctx.newPage();
  await s.goto(B + "/settings/", { waitUntil: "load" });
  // The grid is wired once settings-boot.js has run, after the load event.
  await s.waitForSelector('#theme-grid .theme-card__pick[tabindex="0"]', { timeout: 15000 }).catch(() => {});
  const count = await s.evaluate(() => document.querySelectorAll("#theme-grid .theme-card__pick").length);
  chk(count >= 180, "Settings shows every theme", `${count}`);
  const tabStops = await s.evaluate(() => document.querySelectorAll('#theme-grid .theme-card__pick[tabindex="0"]').length);
  chk(tabStops === 1, "one theme at a time is in the Tab order", `${tabStops}`);
  await s.focus('#theme-grid .theme-card__pick[tabindex="0"]');
  const before = await s.evaluate(() => document.activeElement.closest(".theme-card").dataset.themeId);
  await s.keyboard.press("ArrowRight");
  await until(s, (b) => { const c = document.activeElement && document.activeElement.closest(".theme-card"); return !!c && c.dataset.themeId !== b; }, before);
  const after = await s.evaluate(() => ({ id: (document.activeElement.closest(".theme-card") || {}).dataset?.themeId || null, theme: document.documentElement.getAttribute("data-theme") }));
  chk(after.id && after.id !== before, "arrow keys move through the theme grid", JSON.stringify({ before, ...after }));
  await sctx.close();
  await ctx.close().catch(() => {});
}

console.log("\nE. Settings switches and text fields");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/settings/", { waitUntil: "load" });
  const names = await p.evaluate(() => [...document.querySelectorAll(".toggle input[type=checkbox]")].map((el) => {
    const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
    /* A switch inside its own <label> (the kinds of practice the
       minimums also apply to) is named by that label's words. */
    const name = (ids.map((id) => (document.getElementById(id) || {}).textContent || "").join(" ") || (el.closest("label.settings-check") || {}).textContent || "").trim();
    return { id: el.id || el.name + ":" + el.value, name };
  }));
  const unnamed = names.filter((n) => !n.name);
  chk(names.length >= 35, "the switches are all there", `${names.length}`);
  chk(unnamed.length === 0, "every switch has a name, its visible label", unnamed.map((n) => n.id).join(", "));
  await p.keyboard.press("Tab");
  const ring = await p.evaluate(() => {
    const el = document.getElementById("pref-blindMode") || document.querySelector(".toggle input");
    el.focus();
    const track = el.parentElement.querySelector(".toggle__track");
    return getComputedStyle(track).outlineStyle;
  });
  chk(ring && ring !== "none", "a focused switch shows a ring on its track", ring);
  const field = await p.evaluate(() => {
    const el = document.getElementById("pref-reportFrequency") || document.querySelector("select");
    el.focus();
    return getComputedStyle(el).outlineStyle;
  });
  chk(field && field !== "none", "a focused field keeps its ring", field);
  await ctx.close();
}

console.log("\nF. both file pickers can be reached by keyboard");
for (const [path, sel] of [["/texts/add/", ".uploader__browse"], ["/settings/", "#profile-import-button"]]) {
  const ctx = await fresh();
  const p = await ctx.newPage();
  /* Playwright catches file choosers only once a listener exists, and
     turning that on is asynchronous: registered just before the key
     press, it lost the race now and then. Registered first, never. */
  let choosers = 0;
  p.on("filechooser", () => { choosers++; });
  await p.goto(B + path, { waitUntil: "load" });
  const tag = await p.evaluate((s) => { const el = document.querySelector(s); return el ? el.tagName : null; }, sel);
  chk(tag === "BUTTON", `${path}: the picker is a real button`, String(tag));
  if (tag) {
    /* The button is wired by a module that can arrive after "load" on
       a busy machine: wait for the network to settle first, then give
       the chooser up to four seconds to open. */
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.focus(sel);
    await p.keyboard.press("Enter");
    for (let i = 0; i < 20 && choosers === 0; i++) await p.waitForTimeout(200);
    chk(choosers > 0, `${path}: Enter on it opens the file chooser`, `${choosers}`);
  }
  await ctx.close();
}

console.log("\nG. choosing a profile does not reload until Switch is pressed");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const first = m.getActive();
    m.addProfile("Second");
    m.setActiveId(first.id);
  });
  await p.reload({ waitUntil: "load" });
  /* Settings fills in and wires its controls after the module loads
     (the profile list is drawn again then, with Switch off); the
     changed count comes last. */
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  let navigated = false;
  p.on("framenavigated", (f) => { if (f === p.mainFrame()) navigated = true; });
  await p.focus("#profile-select");
  await p.keyboard.press("ArrowDown");
  /* A customizable select (appearance: base-select, release 41d) opens
     its list on an arrow key, as a Mac's does: the next one moves to the
     other profile and Enter chooses it. */
  if (await p.evaluate(() => { try { return document.getElementById("profile-select").matches(":open"); } catch { return false; } })) {
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Enter");
  }
  await p.waitForTimeout(800);
  chk(!navigated, "an arrow key in the list changes nothing by itself");
  chk(await p.evaluate(() => !document.getElementById("profile-switch").disabled), "and Switch is ready");
  await Promise.all([p.waitForNavigation({ timeout: 10000 }).catch(() => null), p.click("#profile-switch")]);
  const name = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().name);
  chk(name === "Second", "Switch makes the chosen profile the open one", name);
  await ctx.close();
}

console.log("\nH. the home page is the test, and nothing on it moves by itself");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/", { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 });
  await p.waitForTimeout(1500);
  const h = await p.evaluate(() => ({
    rotor: !!document.querySelector("[data-hero-rotor], [data-rotor-word]"),
    lives: [...document.querySelectorAll("[aria-live]:not([aria-live='off'])")]
      /* A closed dialog is not drawn, so a live region inside it (the
         Test rules dialog names the rule level as it changes) says
         nothing until the person opens that dialog. */
      .filter((el) => !el.closest("#tt-stage, #toast, #tt-results, dialog:not([open])"))
      .map((el) => el.id || el.className),
    h1: [...document.querySelectorAll("h1")].map((x) => x.textContent.trim()),
    test: !!document.getElementById("tt-stage") && !!document.getElementById("tt-mode-bar"),
  }));
  chk(h.test && !h.rotor, "the home page is the test, with no heading that changes", JSON.stringify(h));
  chk(h.lives.length === 0, "nothing outside the test is a live region", JSON.stringify(h.lives));
  chk(h.h1.length === 1, "one heading, for a screen reader", JSON.stringify(h.h1));
  await ctx.close();
}

console.log("\nI. shortcuts");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.keyboard.press("Shift+Slash");
  await until(p, () => !!(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open));
  chk(await p.evaluate(() => !!(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open)), "? opens the shortcut list by default");
  await p.keyboard.press("Escape");
  await p.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((q) => { q.preferences.singleKeyShortcutsOff = true; return q; }); });
  await p.reload({ waitUntil: "load" });
  await p.keyboard.press("Shift+Slash");
  await p.waitForTimeout(200);
  chk(await p.evaluate(() => !(document.getElementById("shortcuts-overlay") && document.getElementById("shortcuts-overlay").open)), "with the setting on, ? does nothing");
  /* "/" on the typing test (the owner's request of 8 November 2026):
     with the one-key shortcuts off it types, as any key; on, it opens
     search before the first key and types once a run is going. */
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 });
  await p.focus("#tt-input");
  await p.keyboard.press("Slash");
  await p.waitForTimeout(200);
  let sl = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, running: document.body.hasAttribute("data-running") }));
  chk(!sl.open && sl.running, "with the setting on, \"/\" in the typing test opens no search and starts the run", JSON.stringify(sl));
  await p.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((q) => { q.preferences.singleKeyShortcutsOff = false; return q; }); });
  for (const path of ["/", "/practice/?mode=time&duration=30"]) {
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 });
    await p.focus("#tt-input");
    await p.keyboard.press("Slash");
    /* Since release 371 "/" opens the site search itself, in one step
       (from release 200 it opened your picture's menu with a field). */
    await until(p, () => !!document.getElementById("site-search")?.open && /site-search__input/.test((document.activeElement && document.activeElement.className) || ""));
    sl = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open && !document.getElementById("picture-menu").open, running: document.body.hasAttribute("data-running"), focus: document.activeElement && document.activeElement.className }));
    chk(sl.open && !sl.running && /site-search__input/.test(sl.focus || ""), `${path === "/" ? "the home page" : "/practice/"}: "/" in the typing test before the first key opens search, focus in its field, and starts nothing`, JSON.stringify(sl));
    await p.keyboard.press("Escape");
  }
  await ctx.close();

  const mac = await fresh();
  await mac.addInitScript(() => Object.defineProperty(Navigator.prototype, "platform", { get: () => "MacIntel" }));
  const m = await mac.newPage();
  await m.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await m.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(m);
  await m.waitForTimeout(400);
  const before = m.url();
  await m.keyboard.press("Alt+KeyL");
  await m.waitForTimeout(600);
  chk(m.url() === before, "on a Mac, Option+L in the typing surface does not leave the page", m.url());
  await m.evaluate(() => document.activeElement && document.activeElement.blur());
  await Promise.all([m.waitForNavigation({ timeout: 5000 }).catch(() => null), m.keyboard.press("Alt+KeyL")]);
  chk(/\/lessons\//.test(m.url()), "and outside a text field it still goes to Lessons", m.url());
  await mac.close();
}

console.log("\nJ. the about page claims only what is true");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const text = await p.evaluate(() => document.body.innerText);
  chk(!/Tested with WAVE/i.test(text) && !/44\s*[×x]\s*44/.test(text), "no claim of a WAVE test or of 44-pixel targets everywhere");
  await ctx.close();
}

console.log("\nK. the header's sections are disclosures");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const stops = [];
  /* Practice, Library, Play, Learn (the owner's order since release
     188); with accounts Practice, Compete, Library, Learn, Compete
     standing where Play stood (release 385). Then your picture, the
     header's one tool since release 200: Search, Settings and Sign in
     are in its menu. */
  const SECTIONS = (ACCOUNTS ? ["practice", "compete", "library", "learn"] : ["practice", "library", "play", "learn"]).map((x) => `section-button-${x}`);
  /* From 768 px Search has a button of its own before your picture
     (release 371). */
  /* With accounts, Ask the guide between them (release 380). */
  const ORDER = [...SECTIONS, "header-search", ...(GUIDE ? ["help-fab-button"] : []), "section-button-you"];
  for (let i = 0; i < ORDER.length + 3; i++) {
    await p.keyboard.press("Tab");
    stops.push(await p.evaluate(() => { const a = document.activeElement; return a.id || a.className.split(" ")[0] || a.tagName; }));
  }
  const header = await p.evaluate(() => !!document.activeElement.closest(".site-header, .skip-link"));
  chk(stops.slice(2, ORDER.length + 2).join() === ORDER.join() && !header,
    `${ORDER.length + 2} Tab stops before the page: skip link, logo, Practice, ${ACCOUNTS ? "Compete, Library" : "Library, Play"}, Learn, Search, ${GUIDE ? "Ask the guide, " : ""}your picture`, stops.join(" > "));
  /* With a mouse, resting on a section's name opens its panel, as
     Apple's do (the owner, 22 November 2026); moving off it closes
     it. The keys below work as before. */
  await p.hover("#section-button-library");
  await until(p, () => !document.getElementById("section-panel-library").hidden && document.getElementById("section-button-library").getAttribute("aria-expanded") === "true");
  chk(await p.evaluate(() => !document.getElementById("section-panel-library").hidden && document.getElementById("section-button-library").getAttribute("aria-expanded") === "true"), "resting the mouse on a section opens its panel and says so");
  await p.mouse.move(2, (p.viewportSize() || { height: 800 }).height - 2);
  await until(p, () => document.getElementById("section-panel-library").hidden && document.getElementById("section-button-library").getAttribute("aria-expanded") === "false");
  chk(await p.evaluate(() => document.getElementById("section-panel-library").hidden && document.getElementById("section-button-library").getAttribute("aria-expanded") === "false"), "and moving the mouse off closes it");
  await p.focus("#section-button-practice");
  await p.keyboard.press("Enter");
  chk(await p.evaluate(() => document.getElementById("section-button-practice").getAttribute("aria-expanded") === "true" && !document.getElementById("section-panel-practice").hidden), "Enter opens the panel and says so");
  await p.keyboard.press("Enter");
  chk(await p.evaluate(() => document.getElementById("section-panel-practice").hidden), "Enter again closes it");
  /* Release 407 (the menus' contents, the owner, December 10, 2026): the
     arrow keys walk the panel's links in the page's order (nav.js reads
     .section-panel__link): the first step, today's mission, with its
     count once the browser has written it, so its name is its label; the
     quick choices' title link; the chips, each named by its aria-label;
     the groups' rows; and the last row, Every mode. The expected
     first, second and last come from the data (the label of the first
     step, the quick title, the last row), and the chip after the title
     from the data's first chip. */
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
  const pn = nav.sections.find((x) => x.id === "practice").page.panel;
  const typo = (t) => t.replace(/'/g, "\u2019");
  const r0 = pn.quick.rows[0], c0 = r0.chips[0];
  const wantFirst = typo(pn.first.label), wantSecond = typo(pn.quick.title), wantThird = typo(`${r0.label}, ${c0[0]}${r0.unit && c0[0] !== "Custom" ? " " + r0.unit : ""}`), wantLast = typo((pn.more || pn.last).label);
  const nameOf = () => document.activeElement.querySelector(".mc-lead__label")?.textContent.trim() || document.activeElement.getAttribute("aria-label") || document.activeElement.textContent.trim();
  await p.keyboard.press("ArrowDown");
  const first = await p.evaluate(nameOf);
  chk(first === wantFirst && wantFirst === "Today\u2019s mission", "Down opens it and moves to the first link, the first step", first);
  await p.keyboard.press("End");
  const last = await p.evaluate(nameOf);
  await p.keyboard.press("Home");
  const home = await p.evaluate(nameOf);
  await p.keyboard.press("ArrowDown");
  const second = await p.evaluate(nameOf);
  await p.keyboard.press("ArrowDown");
  const third = await p.evaluate(nameOf);
  chk(last === wantLast && wantLast === "Everything in Practice" && home === wantFirst && second === wantSecond && third === wantThird, "End, Home and Down move inside the panel: Home the first step, Down the quick title, then its first chip, End the last row, Everything in Practice (release 436)", `${last} / ${home} / ${second} / ${third}`);
  await p.keyboard.press("Escape");
  const esc = await p.evaluate(() => ({ hidden: document.getElementById("section-panel-practice").hidden, focus: document.activeElement.id }));
  chk(esc.hidden && esc.focus === "section-button-practice", "Escape closes it and focus returns to its button", JSON.stringify(esc));
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("End");
  await p.keyboard.press("Tab");
  const tabbed = await p.evaluate(() => ({ hidden: document.getElementById("section-panel-practice").hidden, focus: document.activeElement.id }));
  chk(tabbed.hidden && tabbed.focus === (ACCOUNTS ? "section-button-compete" : "section-button-library"), `Tab past the last link closes it and goes on to ${ACCOUNTS ? "Compete" : "Library"}`, JSON.stringify(tabbed));
  chk(await p.evaluate(() => !document.querySelector(".site-header [role=menu], .site-header [role=menuitem], .site-header h2, .site-header h3")), "no ARIA menu and no heading in the header");

  /* Your picture, at the top right: a menu button for a dialog (release
     200), opened by Space or Enter, closed by Escape. */
  await p.focus("#section-button-you");
  await p.keyboard.press("Space");
  await until(p, () => document.getElementById("picture-menu").open);
  const youOpen = await p.evaluate(() => ({ exp: document.getElementById("section-button-you").getAttribute("aria-expanded"), shown: document.getElementById("picture-menu").open, popup: document.getElementById("section-button-you").getAttribute("aria-haspopup") }));
  chk(youOpen.exp === "true" && youOpen.shown && youOpen.popup === "dialog", "Space on your picture opens its menu and says so", JSON.stringify(youOpen));
  await p.keyboard.press("Tab");
  /* The card's picture comes first, a link to Everything in You (the
     owner, December 10, 2026; Your picture from November 29), in both builds since release 367
     (plans/menu-overhaul.md). Signed out with accounts, Down goes on to
     Sign in, which stands in the name's place; then, in both builds, to
     the coin, a link to the Pay book since release 349 (the logbook
     beside it is hidden until there are service points, and Down skips
     what is hidden); then to the search field, and on to Settings. */
  const pic = await p.evaluate(() => ({ href: document.activeElement.getAttribute("href"), name: document.activeElement.getAttribute("aria-label") }));
  chk(pic.href === "/menu/you/" && pic.name === "Everything in You", "Tab reaches the card's picture first, a link named Everything in You", JSON.stringify(pic));
  /* Since release 370 the arrow keys move by what is seen: the card is
     one row, so Right goes from the picture to Sign in (signed out, with
     accounts) and on to the coin; Down from there reaches the search
     field under the card, and Down again Settings, the first of the two
     buttons under it. */
  if (ACCOUNTS) {
    await p.keyboard.press("ArrowRight");
    const si = await p.evaluate(() => ({ id: document.activeElement.id, text: document.activeElement.textContent.trim(), inPanel: !!document.activeElement.closest("#picture-menu") }));
    chk(si.inPanel && si.id === "header-signin" && si.text === "Sign in", "signed out, Right goes on to Sign in, in the name's place", JSON.stringify(si));
  }
  await p.keyboard.press("ArrowRight");
  const coin = await p.evaluate(() => ({ href: document.activeElement.getAttribute("href"), inPanel: !!document.activeElement.closest("#picture-menu") }));
  chk(coin.inPanel && coin.href === "/you/pay/", "Right goes on to the coin, a link to the Pay book", JSON.stringify(coin));
  /* From 768 px Search is the header's (release 371), so under the card
     come Settings and Sound: Down from the coin, at the right, reaches
     Sound, and Left from there Settings. */
  await p.keyboard.press("ArrowDown");
  const fld = await p.evaluate(() => document.activeElement.id);
  await p.keyboard.press("ArrowLeft");
  const youRow = await p.evaluate(() => ({ id: document.activeElement.id, inPanel: !!document.activeElement.closest("#picture-menu") }));
  chk(fld === "pm-sound-open" && youRow.inPanel && youRow.id === "pm-settings-open", "Down from the coin reaches Sound, under it, and Left from there Settings", JSON.stringify({ fld, ...youRow }));
  await p.keyboard.press("End");
  /* Since release 381 the last row offered, signed out, is the last of
     You's groups: Everything in You is the card's picture, and Account
     is not offered. */
  const youEnd = await p.evaluate(() => { const shown = [...document.querySelectorAll("#picture-menu a.pm-row")].filter((a) => a.getClientRects().length); return { href: document.activeElement.getAttribute("href"), last: shown.length ? shown[shown.length - 1].getAttribute("href") : null, inGroups: !!document.activeElement.closest("#picture-menu .pm-groups") }; });
  chk(youEnd.inGroups && youEnd.href === youEnd.last, "End goes to the menu's last row, the last of You's groups (signed out, Account is not offered)", JSON.stringify(youEnd));
  await p.keyboard.press("Escape");
  await until(p, () => !document.getElementById("picture-menu").open);
  const youEsc = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, focus: document.activeElement.id }));
  chk(!youEsc.open && youEsc.focus === "section-button-you", "Escape closes the menu and focus returns to your picture", JSON.stringify(youEsc));
  /* One at a time: opening your menu closes a section's panel. */
  await p.click("#section-button-learn");
  await p.click("#section-button-you");
  const oneAtATime = await p.evaluate(() => [...document.querySelectorAll("[data-section-panel]")].filter((x) => !x.hidden).map((x) => x.id));
  chk(oneAtATime.length === 0 && (await p.evaluate(() => document.getElementById("picture-menu").open)), "opening your menu closes Learn: one at a time", oneAtATime.join());
  await p.keyboard.press("Escape");
  await p.click("#section-button-practice");
  const oneAgain = await p.evaluate(() => [...document.querySelectorAll("[data-section-panel]")].filter((x) => !x.hidden).map((x) => x.id));
  chk(oneAgain.join() === "section-panel-practice", "and Practice opens after it", oneAgain.join());
  await p.keyboard.press("Escape");
  await ctx.close();
}

console.log("\nL. during a run, Escape closes an open panel first");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  /* The page's own engine, not only the early script's drawing. */
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
  await until(p, () => document.activeElement && document.activeElement.id === "tt-input");
  await p.keyboard.type("the", { delay: 60 });
  await until(p, () => document.getElementById("tt-stage").dataset.state === "running");
  const running = await p.evaluate(() => document.getElementById("tt-stage").dataset.state);
  chk(running === "running", "typing starts the run", running);
  /* The header fades while a run goes (release 80, H.3); a hand reaching
     for it with the mouse brings it back first. */
  await p.mouse.move(400, 300);
  await p.mouse.move(420, 30);
  await p.waitForTimeout(250);
  await p.click("#section-button-learn");
  await until(p, () => !document.getElementById("section-panel-learn").hidden);
  chk(await p.evaluate(() => !document.getElementById("section-panel-learn").hidden && document.getElementById("tt-stage").dataset.state === "running"), "a panel opens by click mid-run, and the run goes on");
  await p.keyboard.press("Escape");
  await until(p, () => document.getElementById("section-panel-learn").hidden);
  const one = await p.evaluate(() => ({ hidden: document.getElementById("section-panel-learn").hidden, state: document.getElementById("tt-stage").dataset.state }));
  chk(one.hidden && one.state === "running", "the first Escape closes the panel and the run goes on", JSON.stringify(one));
  await p.keyboard.press("Escape");
  await until(p, () => document.getElementById("tt-stage").dataset.state !== "running");
  const two = await p.evaluate(() => document.getElementById("tt-stage").dataset.state);
  chk(two !== "running", "the second Escape ends the run", two);
  await ctx.close();
}

console.log("\nM. a text's own page, by keyboard");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/license/", { waitUntil: "load" });
  await p.evaluate(() => { localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")); });
  const paras = Array.from({ length: 400 }, (_, i) => `Paragraph ${i} of a plain text.`);
  await seedTexts(p, [{ id: "c_kbd", title: "Keyboard text", chapters: [{ title: "Full text", paragraphs: paras }] }]);
  await openText(p, B, "c_kbd");
  await p.focus("#tp-more");
  await p.keyboard.press("Enter");
  const open = await p.evaluate(() => ({ hidden: document.getElementById("tp-menu").hidden, expanded: document.getElementById("tp-more").getAttribute("aria-expanded"), inMenu: !!document.activeElement.closest("#tp-menu"), first: document.activeElement.textContent.trim() }));
  chk(!open.hidden && open.expanded === "true" && open.inMenu, "Enter on More opens it and puts focus in its rows", JSON.stringify(open));
  await p.keyboard.press("ArrowDown");
  const second = await p.evaluate(() => document.activeElement.textContent.trim());
  chk(second !== open.first, "Down moves to the next row", `${open.first} -> ${second}`);
  await p.keyboard.press("Escape");
  const closed = await p.evaluate(() => ({ hidden: document.getElementById("tp-menu").hidden, id: document.activeElement.id }));
  chk(closed.hidden && closed.id === "tp-more", "Escape closes it, and focus goes back to More", JSON.stringify(closed));
  await p.focus("#tp-more");
  await p.keyboard.press("Enter");
  await p.evaluate(() => document.querySelector('#tp-menu [data-action="rename"]').focus());
  await p.keyboard.press("Enter");
  chk(await p.evaluate(() => document.activeElement.id === "tp-rename-field"), "Rename opens its field, with focus in it");
  await p.keyboard.press("Escape");
  chk(await p.evaluate(() => document.getElementById("tp-rename").hidden && document.activeElement.id === "tp-more"), "Escape closes it, focus back on More");
  await p.focus("#tp-lesson");
  chk(await p.evaluate(() => document.getElementById("tp-lesson").tagName === "BUTTON" && document.getElementById("tp-lesson").getAttribute("role") === "switch"), "Save as lesson is a button with the role switch");
  await p.keyboard.press("Space");
  chk(await p.evaluate(() => document.getElementById("tp-lesson").getAttribute("aria-checked") === "true"), "Space turns it on");
  await p.keyboard.press("Space");
  chk(await p.evaluate(() => document.getElementById("tp-lesson").getAttribute("aria-checked") === "false"), "and off");
  const tabbable = await p.evaluate(() => [...document.querySelectorAll("#tp-rows a")].every((a) => a.tabIndex >= 0) && document.querySelectorAll("#tp-rows a").length === 60);
  chk(tabbable, "the first 60 rows of the contents are links in the Tab order");
  await p.focus("#tp-show-more");
  await p.keyboard.press("Enter");
  chk(await p.evaluate(() => document.querySelectorAll("#tp-rows a").length === 67), "Show more is a button, and Enter adds rows");
  await ctx.close();
}

console.log("\nN. the focus ring is for the keyboard, and a click or a tap leaves none");
{
  const ctx = await fresh();
  const p = await ctx.newPage();
  await p.goto(B + "/games/", { waitUntil: "load" });
  /* Can the ring round whatever holds focus be seen? */
  const seen = () => p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !/^(transparent|rgba\(.*, 0\))$/.test(s.outlineColor); });
  /* focusVisible: true is the case some browsers make of any focus a
     script moves, which is how the ring outlived a click. */
  const put = (sel) => p.evaluate((q) => document.querySelector(q).focus({ focusVisible: true }), sel);
  const link = ".site-footer__stamp a, .site-footer a";
  await p.mouse.click(5, 300);
  await put(link);
  chk(!(await seen()), "after a click, a control a script focuses shows no ring");
  await p.keyboard.press("a");
  await put(link);
  chk(!(await seen()), "nor after a letter is typed");
  await p.keyboard.press("Tab");
  chk(await seen(), "Tab shows it");
  await p.goto(B + "/drills/", { waitUntil: "load" });
  await put(link);
  chk(await seen(), "and it goes on showing on the next page");
  await p.mouse.click(5, 300);
  await put(link);
  chk(!(await seen()), "until the next click");
  await p.keyboard.press("ArrowDown");
  chk(await seen(), "an arrow key shows it too, on what already has focus");
  await p.mouse.click(5, 300);
  await p.goto(B + "/library/", { waitUntil: "load" });
  await put('main input[type="search"], main input[type="text"], main input:not([type])');
  chk(await seen(), "a field to write in keeps its ring after a click");
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
