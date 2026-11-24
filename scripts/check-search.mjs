#!/usr/bin/env node
/* Site search: the header's Search, the dialog it opens and the /search/
   page (plans/navigation.md, section 12; the owner's request of 1
   November 2026 for a minimal search bar: fewer parts, no outlines, fast
   to type into, results that read cleanly).

   What must hold:
     A. The header's Search. From 1024 px a field-like button: one fill
        holding the icon, "Search" and the shortcut, with the field's
        boundary line in a light theme (none in a dark one), no outline
        and no key cap drawn round the shortcut. From 768 to
        1023 px an icon button at least 44 by 44, named Search. On a
        phone the same icon button, before the Menu button (plans/
        quiet.md, decision 5), except on the typing test's page, where
        the test's controls take the header's row: there Search is in
        the Menu, whose row sits on a fill with no border (the test's
        More menu held it too until release 80).
     B. Fast to open and type into. Ctrl+K opens the dialog with focus
        already in the field, so the keys typed straight after it land
        there. "/" opens it on every page whenever no run is going:
        on the practice page before the first key (focus in the text or
        not), while paused and on the results card, and in a game before
        it starts; during a run it types, and in a game being played it is a key of the game.
        With the one-key shortcuts turned off it does nothing; a "/"
        typed in a field is typed.
     C. Quiet. Until something is typed the dialog is the field and its
        Close button, nothing else; no border round the dialog, no
        outline or ring round the field (its focus is a line under it),
        no key caps, no clear button inside the field.
     D. A combobox over a listbox. The field is role=combobox naming the
        list in aria-controls; aria-expanded says whether there are
        results; Up and Down move aria-activedescendant and the one
        option marked aria-selected; options are out of the Tab order;
        Enter opens the highlighted result. A status says how many
        results there are once typing pauses.
     E. Every kind of result. For a word taken from the data, a page, a
        quote, a book, a poem, an idiom and a fable each come up, each
        with a title and one line saying what it is, and each opens its
        own page, which was built. The games say Learn, the section the
        menus put them in since 1 November.
     F. Closing. Escape, Close and a click on the dimmed page each close
        it, and focus goes back to the Search button that opened it.
        "See all results" carries the query to the search page.
     G. Nothing moves. Opening it, typing, the texts arriving and
        closing it shift nothing on the page or in the dialog: the list
        has a fixed height once shown.
     H. On a phone it covers the screen, the field at the top, and its
        height follows the visible part of the screen (a phone keyboard
        shortens it).
     I. The /search/ page. The field has a fill and no border, outline
        or ring; a query in the address fills it; results are grouped
        under a heading per kind with its count; a result is a title, a
        line and, for long texts, an excerpt, with no card outline and
        no "Open" call to action. Empty, it lists every page once and
        says how many.
     J. No key lost on a slow machine. With the CPU slowed six times,
        "/", Ctrl+K and the header's Search, each used as soon as the
        page shows (before its script has run) on a first visit and a
        later one, then a word typed with no pause: the whole word is in
        the field. On the practice page "/" and Ctrl+K at once do the
        same and the test does not start. Closing with Escape and pressing "/" at
        once opens it again with the whole word (focus had stayed in the
        hidden field, and the keys went there).

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-search.mjs
   (npm run search; needs _site served; an OG_SKIP=1 build is fine) */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 260) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection: ${e?.message ?? e}`);
  console.log("\nRUN ABORTED, the counts below are partial.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
});

const browser = await chromium.launch();
const errors = [];
const desk = (w = 1440, h = 900, extra = {}) => browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", ...extra });
const phone = (extra = {}) => browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block", ...extra });
const watch = (p, label) => p.on("pageerror", (e) => errors.push(`${label}: ${String(e).slice(0, 160)}`));
const isOpen = (p) => p.evaluate(() => !!document.getElementById("site-search")?.open);
/* Layout shifts, all of them, input or not: nothing in search may move. */
const SHIFTS = () => {
  window.__shifts = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shifts.push({ v: e.value, srcs: (e.sources || []).map((s) => (s.node && (s.node.className || s.node.nodeName)) || "?") }); }).observe({ type: "layout-shift", buffered: true }); } catch {}
};
const json = (f) => JSON.parse(readFileSync(resolve("_site/data", f), "utf8"));

/* ---------------------------------------------------------------- A */
console.log("\nA. the header's Search");
{
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "A");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const s = await p.evaluate(() => {
    const b = document.getElementById("header-search");
    const cs = getComputedStyle(b);
    const key = b.querySelector(".header-search__key");
    const kc = getComputedStyle(key);
    const r = b.getBoundingClientRect();
    return {
      name: b.getAttribute("aria-label"), w: r.width, h: r.height, fill: cs.backgroundColor,
      border: cs.borderTopWidth, outline: cs.outlineStyle, shadow: cs.boxShadow, borderColor: cs.borderTopColor,
      rule: (() => { const t = document.createElement("i"); t.style.color = "var(--rule)"; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; })(),
      label: b.querySelector(".header-search__label").textContent.trim(), labelShown: getComputedStyle(b.querySelector(".header-search__label")).display !== "none",
      key: key.textContent.trim(), keyShown: kc.display !== "none", keyFill: kc.backgroundColor, keyBorder: kc.borderTopWidth, keyShadow: kc.boxShadow,
      icon: !!b.querySelector("svg.icon--search"),
    };
  });
  /* An icon at every width since 13 November 2026 (the owner's
     request); the tip names the shortcut. */
  chk(s.icon && !s.labelShown && !s.keyShown && s.border === "0px", "at 1440 px: the icon alone, with no field drawn", JSON.stringify({ label: s.labelShown, key: s.keyShown, border: s.border }));
  chk(s.name === "Search" && s.h >= 44, "named Search, 44 px tall", JSON.stringify({ name: s.name, h: s.h }));
  await ctx.close();

  for (const [w, h, touch] of [[1023, 800, false], [390, 844, true]]) {
    const c = touch ? await phone() : await desk(w, h);
    const q = await c.newPage(); watch(q, `A ${w}`);
    await q.goto(B + "/privacy/", { waitUntil: "load" });
    const t = await q.evaluate(() => {
      const b = document.getElementById("header-search");
      const r = b.getBoundingClientRect();
      const vis = (el) => getComputedStyle(el).display !== "none";
      return { w: Math.round(r.width), h: Math.round(r.height), label: vis(b.querySelector(".header-search__label")), key: vis(b.querySelector(".header-search__key")), border: getComputedStyle(b).borderTopWidth };
    });
    /* A phone's header holds Search beside Menu since the quiet
       redesign (plans/quiet.md, decision 5), and Settings between them
       since release 125 (the owner, 22 November 2026); on the test's
       page the test's controls take their place, and both are in the
       Menu. */
    if (touch) chk(!t.label && !t.key && t.w >= 44 && t.h >= 44, `at ${w} px: Search is an icon button in the header, at least 44 by 44`, JSON.stringify(t));
    else chk(!t.label && !t.key && t.w >= 44 && t.h >= 44 && t.border === "0px", `at ${w} px: an icon button, at least 44 by 44`, JSON.stringify(t));
    if (touch) {
      const order = await q.evaluate(() => [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length > 0).map((e) => e.id));
      /* Since release 151 your picture, a link to You, takes Settings'
         place on a phone (Settings stays on You and in the Menu). */
      chk(order.join() === "header-search,header-you,header-menu", "on a phone the header's tools are Search, your picture, then Menu (release 151)", order.join());
      await q.click("#header-menu");
      await q.waitForTimeout(200);
      const row = await q.evaluate(() => { const b = document.querySelector("[data-menu-search]"); const cs = getComputedStyle(b); return { border: cs.borderTopWidth, fill: getComputedStyle(b.closest(".glist__rows")).backgroundColor, h: Math.round(b.getBoundingClientRect().height) }; });
      chk(row.border === "0px" && row.fill !== "rgba(0, 0, 0, 0)" && row.h >= 48, "the phone menu's Search row sits on a fill, with no border", JSON.stringify(row));
      // On the test's page Search is in the Menu (release 80: no More).
      await q.goto(B + "/practice/", { waitUntil: "load" });
      // The menu opens once the page's script is running.
      await q.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 });
      const onTest = await q.evaluate(() => ({ search: document.getElementById("header-search").getClientRects().length, menu: document.getElementById("header-menu").getClientRects().length, bar: !!document.querySelector(".site-header #tt-bar") }));
      chk(onTest.search === 0 && onTest.menu > 0 && onTest.bar, "on the typing test's page the header's row holds the test's controls and Menu, and no Search", JSON.stringify(onTest));
      await q.tap("#header-menu");
      await q.waitForTimeout(250);
      await q.tap("[data-menu-search]");
      await q.waitForTimeout(300);
      const fromMore = await q.evaluate(() => ({ open: document.getElementById("site-search").open, focus: document.activeElement.className }));
      chk(fromMore.open && /site-search__input/.test(fromMore.focus), "on the test's page, Search in the Menu opens it, with focus in the field", JSON.stringify(fromMore));
    }
    await c.close();
  }
}

/* ---------------------------------------------------------------- B */
console.log("\nB. fast to open and type into");
{
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "B");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.keyboard.press("Control+KeyK");
  await p.keyboard.type("colemak");
  const typed = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, value: document.querySelector(".site-search__input")?.value, focus: document.activeElement && document.activeElement.className }));
  chk(typed.open && typed.value === "colemak" && /site-search__input/.test(typed.focus), "Ctrl+K opens it with focus in the field: keys typed at once land there", JSON.stringify(typed));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  await p.keyboard.press("Slash");
  await p.keyboard.type("frost");
  const slash = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, value: document.querySelector(".site-search__input")?.value }));
  chk(slash.open && slash.value === "frost", "\"/\" opens it on a page without a typing test, and is not typed into it", JSON.stringify(slash));
  await p.keyboard.press("Escape");

  /* A "/" typed into a field on the page is typed. */
  await p.goto(B + "/contact/?about=problem", { waitUntil: "load" });
  const f = await p.$("main textarea:visible");
  if (f) {
    await f.focus();
    await p.keyboard.type("a/b");
    chk(!(await isOpen(p)) && (await f.inputValue()).endsWith("a/b"), "a \"/\" typed in a field is typed, and opens nothing");
  } else chk(false, "the contact page has a text area to type in");

  /* The typing test (the owner's request of 8 November 2026): no text
     begins with "/", so it opens search whenever no run is going, focus
     in the text or not; during a run it types. */
  await p.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 });
  await p.focus("#tt-input");
  await p.keyboard.press("Slash");
  await p.keyboard.type("frost");
  await p.waitForTimeout(150);
  let t = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, value: document.querySelector(".site-search__input")?.value, running: document.body.hasAttribute("data-running"), cursor: window.__tt.cursor }));
  chk(t.open && t.value === "frost" && !t.running && t.cursor === 0, "on the practice page, before the first key, \"/\" opens it with focus in the text, and the test does not start", JSON.stringify(t));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  chk(await isOpen(p), "and with focus off the text");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  await p.focus("#tt-input");
  const first = await p.evaluate(() => window.__tt.targetArr.slice(0, 3).join(""));
  await p.keyboard.type(first);
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  t = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, running: document.body.hasAttribute("data-running"), cursor: window.__tt.cursor, typed: window.__tt.typed.slice(0, 4).map((x) => x && x.ch).join("") }));
  chk(!t.open && t.running && t.cursor === 4 && t.typed.endsWith("/"), "during a run \"/\" is typed into the test, and opens nothing", JSON.stringify(t));
  /* Pause, past the guard against a tap that bled from typing. */
  await p.waitForTimeout(600);
  await p.evaluate(() => window.ttPause && window.ttPause());
  await p.waitForTimeout(150);
  const paused = await p.evaluate(() => document.body.hasAttribute("data-paused"));
  await p.focus("#tt-input");
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  t = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, cursor: window.__tt.cursor }));
  chk(paused && t.open && t.cursor === 4, "paused, \"/\" opens it, and types nothing", JSON.stringify({ paused, ...t }));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(150);
  chk(await isOpen(p), "Ctrl+K opens it there");
  await p.keyboard.press("Escape");
  await p.evaluate(() => window.ttFinish ? window.ttFinish() : document.querySelector("[data-tt-stop]")?.click());
  await p.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "done", null, { timeout: 8000 }).catch(() => {});
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  chk(await isOpen(p), "and on the results card", await p.evaluate(() => document.getElementById("tt-stage").dataset.state));
  await p.keyboard.press("Escape");

  await p.goto(B + "/practice/race/", { waitUntil: "load" });
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  chk(await isOpen(p), "in a game before it starts, \"/\" opens it");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  await p.click("#game-start, .game-start, [data-game-start]").catch(() => {});
  /* The games' shell (games/shell.js) counts down before a round:
     "/" is a key of the round once it is being played. */
  await p.waitForFunction(() => window.__ttGame && window.__ttGame.state === "play", null, { timeout: 15000 }).catch(() => {});
  await p.focus("#game-input").catch(() => {});
  /* A key the word does not want is counted and not typed (the guide,
     Games), so the key is seen in the round's count of keys. */
  const keysOf = () => p.evaluate(() => { const s = window.__ttGame ? window.__ttGame.snapshot() : {}; return (s.right || 0) + (s.wrong || 0); });
  const k0 = await keysOf();
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  const g = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, running: document.body.hasAttribute("data-running"), state: window.__ttGame && window.__ttGame.state }));
  g.keys = (await keysOf()) - k0;
  chk(g.running && !g.open && g.state === "play" && g.keys === 1, "and while it is going, \"/\" is a key of the game", JSON.stringify(g));

  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate(async () => { (await import("/assets/js/profiles.js")).updateActive((q) => { q.preferences.singleKeyShortcutsOff = true; return q; }); });
  await p.reload({ waitUntil: "load" });
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  chk(!(await isOpen(p)), "with the one-key shortcuts turned off, \"/\" does nothing (WCAG 2.1.4)");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(150);
  chk(await isOpen(p), "and Ctrl+K still opens it");
  await ctx.close();
}

/* ------------------------------------------------------------- C to G */
console.log("\nC. quiet; D. a combobox over a listbox; F. closing; G. nothing moves");
{
  const ctx = await desk();
  await ctx.addInitScript(SHIFTS);
  const p = await ctx.newPage(); watch(p, "C");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.waitForTimeout(400);
  await p.evaluate(() => { window.__shifts = []; });
  await p.click("#header-search");
  await p.waitForTimeout(250);
  const empty = await p.evaluate(() => {
    const d = document.getElementById("site-search");
    const vis = (el) => !!el && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0 && !el.closest("[hidden]");
    const field = d.querySelector(".site-search__input");
    const fs = getComputedStyle(field);
    const dc = getComputedStyle(d);
    const shown = [...d.querySelectorAll("a, button, input, kbd, p, [role=listbox]")].filter(vis).filter((el) => !el.classList.contains("sr-only")).map((el) => el.className || el.tagName);
    return {
      shown, kbd: d.querySelectorAll("kbd").length, dialogBorder: dc.borderTopWidth,
      field: { border: fs.borderTopWidth, outline: fs.outlineStyle, shadow: fs.boxShadow, bg: fs.backgroundColor },
      underline: getComputedStyle(d.querySelector(".site-search__head")).boxShadow,
      height: Math.round(d.getBoundingClientRect().height),
    };
  });
  chk(empty.shown.length === 2 && empty.shown.some((c) => /site-search__input/.test(c)) && empty.shown.some((c) => /site-search__close/.test(c)), "C. before anything is typed: the field and Close, nothing else", JSON.stringify(empty.shown));
  chk(empty.kbd === 0 && empty.dialogBorder === "0px", "C. no key caps and no border round the dialog", JSON.stringify({ kbd: empty.kbd, border: empty.dialogBorder }));
  chk(empty.field.border === "0px" && empty.field.outline === "none" && empty.field.shadow === "none" && empty.field.bg === "rgba(0, 0, 0, 0)", "C. no border, outline or ring round the field", JSON.stringify(empty.field));
  chk(/2px/.test(empty.underline), "C. its focus is a 2 px line under it", empty.underline);
  /* A pseudo-element's computed display cannot be read, so the rule is
     read from the stylesheet. */
  const noCancel = await p.evaluate(async () => {
    const css = await (await fetch([...document.styleSheets].map((s) => s.href).find((h) => h && h.includes("global.css")))).text();
    return /\.site-search__input::-webkit-search-cancel-button\{display:none\}/.test(css);
  });
  chk(noCancel, "C. no clear button inside the field beside Close");

  const combo = await p.evaluate(() => {
    const i = document.querySelector(".site-search__input");
    const lb = document.getElementById(i.getAttribute("aria-controls"));
    return { role: i.getAttribute("role"), lbRole: lb && lb.getAttribute("role"), expanded: i.getAttribute("aria-expanded"), auto: i.getAttribute("aria-autocomplete"), label: i.getAttribute("aria-label") };
  });
  chk(combo.role === "combobox" && combo.lbRole === "listbox" && combo.expanded === "false" && combo.auto === "list" && !!combo.label, "D. the field is a named combobox naming its listbox, collapsed while empty", JSON.stringify(combo));

  await p.keyboard.type("love", { delay: 30 });
  await p.waitForTimeout(1500);
  const list = await p.evaluate(() => {
    const i = document.querySelector(".site-search__input");
    const opts = [...document.querySelectorAll("#site-search [role=option]")];
    return {
      expanded: i.getAttribute("aria-expanded"), active: i.getAttribute("aria-activedescendant"),
      selected: opts.filter((o) => o.getAttribute("aria-selected") === "true").map((o) => o.id),
      tabbable: opts.filter((o) => o.tabIndex >= 0).length, n: opts.length,
      rows: opts.slice(0, 3).map((o) => [o.querySelector(".site-search__title")?.textContent, o.querySelector(".site-search__sub")?.textContent, o.children.length]),
      status: document.querySelector("#site-search [role=status]").textContent,
      height: Math.round(document.getElementById("site-search").getBoundingClientRect().height),
    };
  });
  chk(list.n > 0 && list.n <= 12 && list.expanded === "true", "D. results: at most twelve, and the combobox says it is expanded", `${list.n} results`);
  chk(list.active === "site-search-opt-0" && JSON.stringify(list.selected) === '["site-search-opt-0"]', "D. the first is highlighted, by aria-activedescendant and aria-selected", JSON.stringify({ active: list.active, selected: list.selected }));
  chk(list.tabbable === 0, "D. options are out of the Tab order (focus stays in the field)", String(list.tabbable));
  chk(list.rows.every((r) => r[0] && r[1] && r[2] === 2), "E. each result is a title and one line", JSON.stringify(list.rows));
  chk(/^\d+ results?$/.test(list.status), "D. a status says how many results once typing pauses", JSON.stringify(list.status));
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  const moved = await p.evaluate(() => ({ active: document.querySelector(".site-search__input").getAttribute("aria-activedescendant"), selected: [...document.querySelectorAll("#site-search [aria-selected=true]")].map((o) => o.id), focus: document.activeElement.className }));
  chk(moved.active === "site-search-opt-2" && JSON.stringify(moved.selected) === '["site-search-opt-2"]' && /site-search__input/.test(moved.focus), "D. Down moves the highlight, focus staying in the field", JSON.stringify(moved));
  await p.keyboard.press("ArrowUp");
  const up = await p.evaluate(() => document.querySelector(".site-search__input").getAttribute("aria-activedescendant"));
  chk(up === "site-search-opt-1", "D. Up moves it back", up);
  const seeAll = await p.$eval(".site-search__see-all", (a) => a.getAttribute("href"));
  chk(seeAll === "/search/?q=love", "F. See all results carries the query to the search page", seeAll);

  /* G. Typing and the texts arriving moved nothing; nor does closing. */
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  const after = await p.evaluate(() => ({ open: document.getElementById("site-search").open, focus: document.activeElement && document.activeElement.id, shifts: window.__shifts }));
  chk(!after.open && after.focus === "header-search", "F. Escape closes it and focus is back on Search", JSON.stringify({ open: after.open, focus: after.focus }));
  chk(after.shifts.length === 0, "G. opening, typing, the results arriving and closing shifted nothing", JSON.stringify(after.shifts.slice(0, 3)));

  /* G. A first search on a fresh page, typed before the texts have
     arrived: the list keeps its height when they do. */
  await p.route("**/data/parables.json", async (r) => { await new Promise((res) => setTimeout(res, 900)); r.continue(); });
  await p.goto(B + "/terms/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  await p.evaluate(() => { window.__shifts = []; });
  await p.keyboard.press("Control+KeyK");
  await p.keyboard.type("fox");
  await p.waitForTimeout(100);
  const h1 = await p.evaluate(() => Math.round(document.getElementById("site-search").getBoundingClientRect().height));
  await p.waitForTimeout(1600);
  const late = await p.evaluate(() => ({ h: Math.round(document.getElementById("site-search").getBoundingClientRect().height), kinds: [...document.querySelectorAll("#site-search .site-search__sub")].map((s) => s.textContent.split(" · ")[0]), shifts: window.__shifts }));
  chk(h1 === late.h && late.kinds.includes("Fable"), "G. results arriving late (the fables, held back) leave the dialog's height as it was", JSON.stringify({ before: h1, after: late.h, kinds: [...new Set(late.kinds)] }));
  chk(late.shifts.length === 0, "G. and shift nothing", JSON.stringify(late.shifts.slice(0, 3)));
  await p.unroute("**/data/parables.json");

  /* F. Close, and a click on the dimmed page. */
  await p.click(".site-search__close");
  await p.waitForTimeout(150);
  chk(!(await isOpen(p)), "F. Close closes it");
  await p.click("#header-search");
  await p.waitForTimeout(150);
  await p.mouse.click(20, 880);
  await p.waitForTimeout(150);
  const outside = await p.evaluate(() => ({ open: document.getElementById("site-search").open, focus: document.activeElement && document.activeElement.id }));
  chk(!outside.open && outside.focus === "header-search", "F. a click on the dimmed page closes it, focus back on Search", JSON.stringify(outside));

  /* D. Enter opens the highlighted result. "Privacy" alone now finds
     Settings' Privacy section first (release 11), so the query names
     the page. */
  await p.click("#header-search");
  await p.keyboard.type("privacy policy");
  await p.waitForTimeout(400);
  await Promise.all([p.waitForURL(/\/privacy\/$/, { timeout: 8000 }).catch(() => {}), p.keyboard.press("Enter")]);
  chk(/\/privacy\/$/.test(p.url()), "D. Enter opens the highlighted result", p.url());
  await ctx.close();
}

/* ---------------------------------------------------------------- E */
console.log("\nE. every kind of result, each opening its own page");
{
  const pick = (list, f) => list.find(f) || list[0];
  const quote = pick(json("quotes.json"), (q) => q.text.length > 30 && q.text.length < 90);
  const book = pick(json("library.json"), (b) => /christmas/i.test(b.title));
  const poem = pick(json("poetry.json"), (x) => x.title.length > 8);
  const idiom = pick(json("idioms.json"), (x) => x.text.split(" ").length >= 3);
  const fable = pick(json("parables.json"), (x) => x.title.length > 12);
  const story = pick(json("stories.json"), (x) => /magi/i.test(x.title));
  const speech = pick(json("speeches.json"), (x) => /gettysburg/i.test(x.title));
  const CASES = [
    ["Page", "short stories", "/stories/"],
    ["Quote", quote.text.split(" ").slice(0, 5).join(" "), `/read/?quote=${quote.id}`],
    ["Book", book.title, `/library/${book.slug}/`],
    ["Poem", poem.title, `/poetry/${poem.id}/`],
    ["Idiom", idiom.text, `/idioms/${idiom.id}/`],
    ["Fable", fable.title, `/parables/${fable.id}/`],
    ["Story", story.title, `/stories/${story.slug}/`],
    ["Speech", speech.title, `/speeches/${speech.slug}/`],
  ];
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "E");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate(() => window.openSearch());
  await p.waitForTimeout(1200);
  /* The texts' results come from the worker a moment after the pages:
     wait for the one each case expects (never a fixed time). */
  const rowFor = (url) => p.waitForFunction((u) => [...document.querySelectorAll("#site-search [role=option]")].some((a) => a.getAttribute("href") === u), url, { timeout: 8000 }).catch(() => {});
  for (const [kind, q, url] of CASES) {
    await p.fill(".site-search__input", q);
    await rowFor(url);
    const rows = await p.$$eval("#site-search [role=option]", (els) => els.map((a) => ({ href: a.getAttribute("href"), sub: a.querySelector(".site-search__sub")?.textContent || "", title: a.querySelector(".site-search__title")?.textContent || "" })));
    const hit = rows.find((r) => r.href === url);
    const said = hit && (kind === "Page" ? hit.sub === "Library" : hit.sub.startsWith(kind));
    chk(!!hit && said && existsSync(resolve("_site" + url.split("?")[0], "index.html")), `E. a ${kind.toLowerCase()} ("${q.slice(0, 30)}") comes up, says what it is, and opens its built page`, hit ? JSON.stringify(hit) : JSON.stringify(rows.slice(0, 3)));
  }
  /* A loose match finds a title with a letter missing; a long text needs
     the words as typed (no more hundreds of matches for one name). */
  await p.fill(".site-search__input", "chrstmas carol");
  await p.waitForFunction(() => [...document.querySelectorAll("#site-search [role=option] .site-search__title")].some((e) => /Christmas Carol/.test(e.textContent)), null, { timeout: 8000 }).catch(() => {});
  const loose = await p.$$eval("#site-search [role=option] .site-search__title", (els) => els.map((e) => e.textContent));
  chk(loose.some((t) => /Christmas Carol/.test(t)), "E. a title still comes up with a letter missing", JSON.stringify(loose.slice(0, 3)));
  /* The games are in Play since release 119 (plans/menus.md, answer 2;
     in Learn from 1 November until then), and search names the section
     the menus put them in. */
  const games = [];
  for (const [q, url] of [["all games", "/games/"], ["catch the word", "/practice/game/"], ["typing race", "/practice/race/"]]) {
    await p.fill(".site-search__input", q);
    await p.waitForTimeout(250);
    const rows = await p.$$eval("#site-search [role=option]", (els) => els.map((a) => ({ href: a.getAttribute("href"), sub: a.querySelector(".site-search__sub")?.textContent || "" })));
    games.push((rows.find((r) => r.href === url) || { href: url, sub: "missing" }));
  }
  chk(games.every((g) => g.sub === "Play"), "E. the games page and the games the menus name say Play, the section they are in", JSON.stringify(games));
  /* Release 185 (art/more-modes/plan.md, decision 16): search finds
     each mode the Practice menu names by its name, opening it in the
     typing test, under Practice. */
  {
    const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
    const modes = nav.sections.find((s) => s.id === "practice").groups.flatMap((g) => g.items).filter((i) => /^\/practice\/\?mode=[a-z0-9]+$/.test(i.href) && !/mode=(quote|dialogue)\b/.test(i.href));
    const lost = [];
    for (const m of modes) {
      await p.fill(".site-search__input", m.label.toLowerCase());
      await p.waitForFunction((u) => [...document.querySelectorAll("#site-search [role=option]")].some((a) => a.getAttribute("href") === u), m.href, { timeout: 4000 }).catch(() => {});
      const rows = await p.$$eval("#site-search [role=option]", (els) => els.map((a) => ({ href: a.getAttribute("href"), title: a.querySelector(".site-search__title")?.textContent || "", sub: a.querySelector(".site-search__sub")?.textContent || "" })));
      const hit = rows.find((r) => r.href === m.href);
      if (!hit || hit.title !== m.label || hit.sub !== "Practice") lost.push(`${m.label}: ${hit ? JSON.stringify(hit) : "not found"}`);
    }
    chk(modes.length === 16 && lost.length === 0, `E. each of the ${modes.length} modes the Practice menu names comes up by its name, says Practice, and opens the mode (release 185)`, lost.join(" | "));
  }
  await ctx.close();
}

/* ---------------------------------------------------------------- H */
console.log("\nH. on a phone");
{
  const ctx = await phone();
  await ctx.addInitScript(() => {
    const real = window.visualViewport;
    const fake = new EventTarget();
    window.__vvH = null;
    Object.defineProperty(fake, "height", { get: () => (window.__vvH == null ? real.height : window.__vvH) });
    Object.defineProperty(fake, "width", { get: () => real.width });
    Object.defineProperty(fake, "scale", { get: () => 1 });
    Object.defineProperty(fake, "offsetTop", { get: () => 0 });
    Object.defineProperty(window, "visualViewport", { get: () => fake });
    window.__setVV = (h) => { window.__vvH = h; fake.dispatchEvent(new Event("resize")); };
  });
  const p = await ctx.newPage(); watch(p, "H");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.tap("#header-menu");
  await p.waitForTimeout(200);
  await p.tap("[data-menu-search]");
  await p.waitForTimeout(250);
  const full = await p.evaluate(() => { const r = document.getElementById("site-search").getBoundingClientRect(); const f = document.querySelector(".site-search__input").getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), fieldTop: Math.round(f.top), focus: document.activeElement.className }; });
  chk(full.top === 0 && full.left === 0 && full.w === 390 && full.h === 844 && full.fieldTop < 56 && /site-search__input/.test(full.focus), "it covers the screen, the field at the top with focus", JSON.stringify(full));
  await p.keyboard.type("poem");
  await p.evaluate(() => window.__setVV(480));
  await p.waitForTimeout(150);
  const kb = await p.evaluate(() => { const d = document.getElementById("site-search").getBoundingClientRect(); const foot = document.querySelector(".site-search__foot").getBoundingClientRect(); return { h: Math.round(d.height), footBottom: Math.round(foot.bottom) }; });
  chk(kb.h === 480 && kb.footBottom <= 480, "with a phone keyboard open its height follows the visible part, so the list ends above it", JSON.stringify(kb));
  await p.tap(".site-search__close");
  await p.waitForTimeout(150);
  const closed = await p.evaluate(() => ({ open: document.getElementById("site-search").open, vh: document.documentElement.style.getPropertyValue("--search-vh") }));
  chk(!closed.open && !closed.vh, "Close shuts it and lets go of the height", JSON.stringify(closed));
  await ctx.close();
}

/* ---------------------------------------------------------------- I */
console.log("\nI. the search page");
{
  for (const [label, mk] of [["1440", () => desk()], ["390", () => phone()]]) {
    const ctx = await mk();
    const p = await ctx.newPage(); watch(p, `I ${label}`);
    await p.goto(B + "/search/?q=frost", { waitUntil: "load" });
    await p.waitForFunction(() => document.querySelectorAll(".search-group").length > 1, null, { timeout: 15000 }).catch(() => {});
    const r = await p.evaluate(() => {
      const i = document.getElementById("search-page-input");
      const f = i.closest(".search-page__field");
      const ic = getComputedStyle(i), fc = getComputedStyle(f);
      const groups = [...document.querySelectorAll(".search-group")].map((g) => ({ title: g.querySelector(".search-group__title").firstChild.textContent.trim(), count: Number(g.querySelector(".search-group__count").textContent), n: g.querySelectorAll(".search-result").length, more: (g.querySelector(".search-group__more") || {}).textContent || "" }));
      const res = [...document.querySelectorAll(".search-result")];
      const rc = res[0] ? getComputedStyle(res[0]) : null;
      return {
        value: i.value, focus: document.activeElement === i,
        field: { fill: fc.backgroundColor, border: fc.borderTopWidth, inputBorder: ic.borderTopWidth, outline: ic.outlineStyle, shadow: ic.boxShadow },
        underline: fc.boxShadow, groups,
        cardBorder: rc && rc.borderTopWidth, cta: document.querySelectorAll(".search-result__cta, .search-result__kind").length,
        quoteRow: (() => { const q = [...document.querySelectorAll(".search-group")].find((g) => /Quotes/.test(g.textContent)); const a = q && q.querySelector(".search-result"); return a ? [...a.children].map((c) => c.className) : null; })(),
        poemRow: (() => { const q = [...document.querySelectorAll(".search-group")].find((g) => /^Poems/.test(g.querySelector("h2").textContent.trim())); const a = q && q.querySelector(".search-result"); return a ? [...a.children].map((c) => c.className) : null; })(),
        summary: document.getElementById("search-page-summary").textContent,
        total: res.length,
      };
    });
    chk(r.value === "frost" && r.focus, `${label}: a query in the address fills the field, with focus in it`, JSON.stringify({ value: r.value, focus: r.focus }));
    chk(r.field.fill !== "rgba(0, 0, 0, 0)" && r.field.border === "0px" && r.field.inputBorder === "0px" && r.field.outline === "none" && r.field.shadow === "none", `${label}: the field is a fill with no border, outline or ring`, JSON.stringify(r.field));
    chk(/2px/.test(r.underline), `${label}: its focus is a line under it`, r.underline);
    /* A group draws its first 50, and Show all says how many it holds
       (owner, 16 November 2026: search was slow). */
    chk(r.groups.length >= 2 && r.groups.every((g) => g.n > 0 && (g.count === g.n ? !g.more : g.n === 50 && g.more === `Show all ${g.count.toLocaleString("en-US")}`)) && r.groups.map((g) => g.title).every((t) => ["Pages", "Authors", "Quotes", "Books", "Stories", "Speeches", "Poems", "Songs", "Rhymes", "Tongue twisters", "Self-talk", "Facts", "Fables", "Idioms"].includes(t)), `${label}: grouped under a heading per kind, each with its count`, JSON.stringify(r.groups));
    chk(r.cardBorder === "0px" && r.cta === 0, `${label}: no outlined cards, no kind label in each row, no "Open" call to action`, JSON.stringify({ border: r.cardBorder, cta: r.cta }));
    chk(JSON.stringify(r.quoteRow) === '["search-result__title","search-result__sub"]', `${label}: a quote is its words, then its author and work`, JSON.stringify(r.quoteRow));
    chk(!r.poemRow || JSON.stringify(r.poemRow) === '["search-result__title","search-result__sub","search-result__excerpt"]', `${label}: a poem adds a short excerpt`, JSON.stringify(r.poemRow));
    const all = r.groups.reduce((n, g) => n + g.count, 0);
    chk(r.summary === `${all} ${all === 1 ? "result" : "results"} for "frost"`, `${label}: the summary counts every result, as the headings do`, JSON.stringify(r.summary));
    await ctx.close();
  }
  {
    /* A short query matches thousands: each group draws its first 50,
       and Show all draws the rest, focus on the first new one. */
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, "I many");
    await p.goto(B + "/search/?q=the", { waitUntil: "load" });
    await p.waitForSelector(".search-group__more", { timeout: 15000 }).catch(() => {});
    const before = await p.evaluate(() => { const g = document.querySelector(".search-group__more").closest(".search-group"); return { n: g.querySelectorAll(".search-result").length, count: Number(g.querySelector(".search-group__count").textContent), id: g.getAttribute("aria-labelledby") }; }).catch(() => null);
    chk(before && before.n === 50 && before.count > 50, "I. a big group draws its first 50, its heading counting them all", JSON.stringify(before));
    if (before) {
      await p.click(".search-group__more");
      /* The rest of a kind of text comes from the worker: wait for it. */
      await p.waitForFunction(({ id, count }) => document.querySelector(`[aria-labelledby="${id}"]`).querySelectorAll(".search-result").length === count, before, { timeout: 8000 }).catch(() => {});
      const after = await p.evaluate((id) => { const g = document.querySelector(`[aria-labelledby="${id}"]`); const items = g.querySelectorAll(".search-result"); return { n: items.length, more: !!g.querySelector(".search-group__more"), focus: document.activeElement === items[50] }; }, before.id);
      chk(after.n === before.count && !after.more && after.focus, "I. Show all draws the rest, and focus goes to the first new one", JSON.stringify(after));
    }
    await ctx.close();
  }
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "I empty");
  await p.goto(B + "/search/?q=zzqxv", { waitUntil: "load" });
  await p.waitForTimeout(1500);
  const none = await p.evaluate(() => document.getElementById("search-page-results").textContent.trim());
  chk(/^Nothing matches "zzqxv"\. Try another word, or look through the site map\.$/.test(none), "a search with no results says so and what to do next", JSON.stringify(none));
  await ctx.close();
}

/* ---------------------------------------------------------------- J */
console.log("\nJ. no key lost on a slow machine");
{
  /* A context with the CPU slowed, as a busy computer or a cheap phone
     is. A later visit has the page's files in the HTTP cache. */
  const slow = async (path, later) => {
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, `J ${path}`);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    if (later) await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  };
  /* As soon as the page shows: the header's Search is drawn, the
     page's modules may not have run yet. */
  const shown = async (p, path) => {
    await p.goto(B + path, { waitUntil: "commit" });
    await p.waitForSelector("#header-search", { state: "visible", timeout: 15000 });
  };
  const box = (p) => p.waitForFunction(() => document.getElementById("site-search")?.open, null, { timeout: 15000 }).catch(() => {})
    .then(() => p.waitForTimeout(300))
    .then(() => p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, value: document.querySelector(".site-search__input")?.value ?? null, focus: document.activeElement && document.activeElement.className })));
  const ways = [["\"/\"", (p) => p.keyboard.press("Slash")], ["Ctrl+K", (p) => p.keyboard.press("Control+KeyK")], ["the header's Search", (p) => p.click("#header-search", { noWaitAfter: true })]];
  for (const later of [false, true]) {
    for (const [name, open] of ways) {
      const { ctx, p } = await slow("/privacy/", later);
      await shown(p, "/privacy/");
      await open(p);
      await p.keyboard.type("frost");
      const r = await box(p);
      chk(r.open && r.value === "frost" && /site-search__input/.test(r.focus), `${later ? "a later" : "a first"} visit: ${name} as the page shows, then "frost" with no pause: the whole word is in the field`, JSON.stringify(r));
      await ctx.close();
    }
    for (const [name, open] of ways.slice(0, 2)) {
      const { ctx, p } = await slow("/practice/", later);
      await shown(p, "/practice/");
      await open(p);
      await p.keyboard.type("frost");
      const r = await box(p);
      const test = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), typed: (document.getElementById("tt-input") || {}).value || "" }));
      chk(r.open && r.value === "frost" && !test.running && !test.typed, `${later ? "a later" : "a first"} visit to the practice page: ${name} as it shows, then "frost": the word is in the field and the test has not started`, JSON.stringify({ ...r, ...test }));
      await ctx.close();
    }
  }
  /* A run begun before the page's script has run: "/" after its first
     keys is typed, as in any run. */
  {
    const { ctx, p } = await slow("/practice/", false);
    await shown(p, "/practice/");
    await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    const first = await p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 2).map((e) => e.textContent).join(""));
    await p.keyboard.type(first + "/");
    await p.waitForFunction(() => window.__tt && window.__tt.cursor >= 3, null, { timeout: 20000 }).catch(() => {});
    const r = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, cursor: window.__tt && window.__tt.cursor, running: document.body.hasAttribute("data-running") }));
    chk(!r.open && r.cursor === 3 && r.running, "a first visit to the practice page: two letters as it shows, then \"/\": the run has all three, and search stays shut", JSON.stringify(r));
    await ctx.close();
  }
  /* Closed with Escape (it was opened with nothing focused, so there is
     nothing to give focus back to), then "/" at once. */
  for (let i = 0; i < 3; i++) {
    const { ctx, p } = await slow("/privacy/", false);
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.keyboard.press("Control+KeyK");
    await p.keyboard.type("colemak");
    await p.keyboard.press("Escape");
    await p.keyboard.press("Slash");
    await p.keyboard.type("frost");
    const r = await box(p);
    chk(r.open && r.value === "frost", `closed with Escape and "/" pressed at once (try ${i + 1}): open again with the whole word`, JSON.stringify(r));
    await ctx.close();
  }
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
