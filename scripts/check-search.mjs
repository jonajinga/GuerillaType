#!/usr/bin/env node
/* Site search: the field in your picture's menu, the dialog and the /search/
   page (plans/navigation.md, section 12; the owner's request of 1
   November 2026 for a minimal search bar: fewer parts, no outlines, fast
   to type into, results that read cleanly).

   What must hold:
     A. Search in your picture's menu (release 200). The header has no
        Search: at 1440, 1023 and 390 px your picture is its one tool,
        and its menu starts with a search field, Search the site, 44 px
        tall, with its key, /, shown where there is a keyboard. On the
        typing test's page on a phone, typing in that field opens the
        dialog with the letter and focus in its field.
     B. Fast to open and type into. Ctrl+K opens the dialog with focus
        already in the field, so the keys typed straight after it land
        there. "/" opens it on every page whenever no run is going:
        on the practice page before the first key (focus in the text or
        not), while paused and on the results card, and in a game before
        it starts; during a run it types, and in a game being played it is a key of the game.
        With the one-key shortcuts turned off it does nothing; a "/"
        typed in a field is typed.
     C. Quiet. Since the owner's approval of December 11, 2026
        (plans/search.md, section 8) the dialog opens on its groups: Start
        and Places for a new visitor, nothing else; no border round the
        dialog, no ring round the field, no key caps, no clear button.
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
        it, and focus goes back to what opened it.
        "See all results" carries the query to the search page.
     G. Nothing moves. Opening it, typing, the texts arriving and
        closing it shift nothing on the page or in the dialog: the list
        has a fixed height once shown.
     H. On a phone it covers the screen, the field at the top, and its
        height follows the visible part of the screen (a phone keyboard
        shortens it).
     I. The /search/ page. The field has a fill and no border, outline
        or ring; a query in the address fills it; results are grouped
        under a heading per kind with its count, each result an icon, a
        title (the matched words in <b>), a line and, for long texts, an
        excerpt, with no card outline and no "Open" call to action. A
        group opened with Show all stays open when the texts arrive.
        Since the owner's decision of December 11, 2026 (plans/search.md,
        section 8, item 11) the page with nothing typed shows the panel's
        groups, in place of Quick links: a new visitor sees Start and
        Places, as links in lists under headings, no listbox; a seeded
        profile sees Continue with the real title; Recent lists what was
        opened from the page and Clear empties it; a result opened from
        the page is recorded; with no results it says Nothing matches
        with the query in curly quotes and offers Try (Sitemap, Ask the
        guide only with accounts, Contact). At 390 and 1440 every group
        title and title the site writes is on one line, nothing is cut,
        every link and button is 44 by 44 px, and the page does not
        scroll sideways.
     J. No key lost on a slow machine. With the CPU slowed six times,
        "/", Ctrl+K and your picture's field, each used as soon as the
        page shows (before its script has run) on a first visit and a
        later one, then a word typed with no pause: the whole word is in
        the field. On the practice page "/" and Ctrl+K at once do the
        same and the test does not start. Closing with Escape and pressing "/" at
        once opens it again with the whole word (focus had stayed in the
        hidden field, and the keys went there).
     M. Forgiving (plans/search.md, section 4). A table of queries and
        what each must put first, or among the first three, in the
        dialog: a plural ("quotes", "poems"), another word for the same
        thing ("caret"), words in any order ("carol christmas"), a word
        set right ("chirstmas carol", "setings"), which says so in one
        line above the list, `Results for "christmas carol"`, and says
        nothing for a query that matches as typed ("quote"); a lesson or
        a drill ("home row"); the dictionary ("lucid" shows a row of it,
        and not Pellucidar: a match inside a word of a title does not
        count for the texts); and, in the build with accounts only,
        "lead" still finds Leaderboards (the pages do match inside a
        word).
     N. What loads (plans/search.md, section 5). Opening the dialog
        requests the pages (/data/search-pages.json) and nothing of the
        texts; the first key requests the titles (search-titles.json) and
        not the quotes; three letters and a pause of 300 ms request the
        texts; with the browser asking to save data they are not
        requested, a last row, "Search inside the texts", shows, and
        picking it requests them. The pages file is under 40 KB
        compressed and the titles file under 160 KB (read from _site).

     K. The empty panel (release S2). A new visitor: exactly the groups
        Start (Start typing, First lesson, Today's quote) and Places
        (Today, Stats, Settings, Guide), no row highlighted, Enter does
        nothing. With a profile seeded with a spot in a real book, a passed
        lesson and no runs today: Continue shows the book's title and
        author, Next lesson with its title, and Today's mission, each
        opening the right address; a mission done, or every lesson
        passed, leaves its row out. Recent: results opened from the
        dialog are listed newest first, at most three, Clear empties the
        list, with Recent searches off nothing is kept and the key is
        gone; the list is not in the profile and in no request. With no
        results: Nothing matches, and the group Try (Sitemap, Ask the
        guide only with accounts, Contact).
     L. Groups. Every group is role=group named by its title; typing
        shows at most three options a group and twelve in all, the first
        highlighted; Down, Up, Home and End; Left and Right at 1440
        before typing, and none of them at 390.
     O. One line. At 390 and 1440, in the empty panel (new and seeded)
        and for four queries: every group title, Close, See all results
        and every title the site writes is on one line; nothing is cut
        (no ellipsis, no clipping); every option and button is at least
        44 by 44 px; the page does not scroll sideways.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-search.mjs
   (npm run search; needs _site served; an OG_SKIP=1 build is fine; set
   GT_ACCOUNTS=1 when the site served is the build with accounts) */
import { readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { helpOn, QUARTERS_SHOWN } from "./lib/help-switch.mjs";
/* Whether Ask the guide is in this build (src/_data/site.js, help). */
const GUIDE_BUILD = helpOn();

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
/* Search is open, or (release 200) "/" has opened your picture's menu
   with focus in its search field, where the next key opens it. */
const isOpen = (p) => p.evaluate(() => !!document.getElementById("site-search")?.open || (!!document.getElementById("picture-menu")?.open && document.activeElement && document.activeElement.id === "pm-search"));
/* Layout shifts, all of them, input or not: nothing in search may move. */
const SHIFTS = () => {
  window.__shifts = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shifts.push({ v: e.value, srcs: (e.sources || []).map((s) => (s.node && (s.node.className || s.node.nodeName)) || "?") }); }).observe({ type: "layout-shift", buffered: true }); } catch {}
};
const json = (f) => JSON.parse(readFileSync(resolve("_site/data", f), "utf8"));

/* ---------------------------------------------------------------- A */
console.log("\nA. Search in your picture's menu");
{
  /* Release 200 (the owner's design of November 28, 2026): Search left
     the header for a field at the top of your picture's menu, at every
     width; what is typed there goes on into this dialog. */
  for (const [w, h, touch] of [[1440, 900, false], [1023, 800, false], [768, 900, false], [390, 844, true], [700, 360, true]]) {
    /* Release 400: a phone in portrait (390 by 844) has the bar, and the
       header's tools there are Search (and Ask the guide with accounts),
       not your picture; a phone on its side (700 by 360: at 844 wide the header has Search as from 768 px) has no bar, and
       its header and menu are as they were. */
    const side = touch && h < 500;
    const c = touch ? await phone({ viewport: { width: w, height: h } }) : await desk(w, h);
    const q = await c.newPage(); watch(q, `A ${w}`);
    await q.goto(B + "/privacy/", { waitUntil: "load" });
    await q.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
    /* Release 371: from 768 px Search is a button in the header, and the
       menu's own Search is not shown; below, the menu's is. */
    const hdr = await q.evaluate(() => [...document.querySelectorAll(".site-header__tools > *")].filter((e) => e.getClientRects().length).map((e) => e.id).join());
    /* Ask the guide (accounts only) stands between Search and your picture where both show. */
    const hdrN = hdr.replace(/(^|,)(?!header-search(,|$)|section-button-you(,|$))[^,]+/g, "$1ask");
    const hdrOk = side ? /^(ask,)?section-button-you$/.test(hdrN) : touch ? /^header-search(,ask)?$/.test(hdrN) : /^header-search(,ask)?,section-button-you$/.test(hdrN);
    /* With the guide put away (src/_data/site.js, help), there is no such tool. */
    if (!GUIDE_BUILD) chk(!/ask/.test(hdrN) && !(await q.evaluate(() => !!document.getElementById("help-fab-button"))), `at ${w} px: no Ask the guide button, while the guide is put away`, hdr);
    chk(hdrOk, `at ${w} px: ${side ? "no Search in the header, whose tool is your picture" : touch ? "(release 400) Search is in the header in place of your picture, which the bar's You tab holds" : "Search is in the header, before your picture"}`, hdr);
    if (touch && !side) {
      /* The header's Search opens the site search with focus in its field; Escape returns focus to it. */
      await q.tap("#header-search");
      await q.waitForTimeout(250);
      const viaHeader = await q.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, focus: document.activeElement.className }));
      await q.keyboard.press("Escape");
      await q.waitForTimeout(250);
      const backTo = await q.evaluate(() => document.activeElement.id);
      chk(viaHeader.open && /site-search__input/.test(viaHeader.focus), `at ${w} px: (release 400) the header's Search opens the site search, focus in its field`, JSON.stringify(viaHeader));
      chk(backTo === "header-search", `at ${w} px: Escape from the search returns focus to the header's Search`, backTo);
      /* The menu opens from the bar's You tab and shows no second Search. */
      await q.tap("#you-tab");
      await q.waitForTimeout(300);
      const inMenu = await q.evaluate(() => ({ open: document.getElementById("picture-menu").open, exp: document.getElementById("you-tab").getAttribute("aria-expanded"), search: document.getElementById("pm-search").getClientRects().length > 0 }));
      chk(inMenu.open && inMenu.exp === "true" && !inMenu.search, `at ${w} px: (release 400) the menu opens from the bar's You tab and shows no second Search`, JSON.stringify(inMenu));
      await q.keyboard.press("Escape");
      const back = await q.waitForFunction(() => document.activeElement && document.activeElement.id === "you-tab", null, { timeout: 3000 }).then(() => "you-tab").catch(() => q.evaluate(() => document.activeElement.id));
      chk(back === "you-tab", `at ${w} px: Escape from the menu returns focus to the You tab`, back);
      await q.goto(B + "/practice/", { waitUntil: "load" });
      await q.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 });
      const onTest = await q.evaluate(() => ({ pic: document.getElementById("section-button-you").getClientRects().length, search: document.getElementById("header-search").getClientRects().length, bar: !!document.querySelector(".site-header #tt-bar") }));
      chk(onTest.pic === 0 && onTest.search > 0 && onTest.bar, "on the typing test's page the header's row holds the test's controls and Search (release 400)", JSON.stringify(onTest));
      await q.tap("#header-search");
      await q.keyboard.type("a");
      await q.waitForTimeout(300);
      const fromHdr = await q.evaluate(() => ({ open: document.getElementById("site-search").open, value: document.querySelector(".site-search__input").value, focus: document.activeElement.className, menu: document.getElementById("picture-menu").open }));
      chk(fromHdr.open && fromHdr.value === "a" && !fromHdr.menu && /site-search__input/.test(fromHdr.focus), "on the test's page, the header's Search opens it, and a letter typed lands in its field (release 400)", JSON.stringify(fromHdr));
      await c.close();
      continue;
    }
    if (!touch) {
      await q.click("#header-search");
      await q.waitForTimeout(250);
      const viaHeader = await q.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, focus: document.activeElement.className }));
      await q.keyboard.press("Escape");
      await q.waitForTimeout(200);
      await q.click("#section-button-you");
      await q.waitForTimeout(300);
      const inMenu = await q.evaluate(() => document.getElementById("pm-search").getClientRects().length > 0);
      chk(viaHeader.open && /site-search__input/.test(viaHeader.focus) && !inMenu, `at ${w} px: the header's Search opens the site search, and the menu shows no second Search`, JSON.stringify({ ...viaHeader, inMenu }));
      await c.close();
      continue;
    }
    if (touch) await q.tap("#section-button-you"); else await q.click("#section-button-you");
    await q.waitForTimeout(300);
    const f = await q.evaluate(() => {
      const i = document.getElementById("pm-search");
      const r = i.getBoundingClientRect();
      const k = i.querySelector(".pm-search__key");
      /* A button drawn as a field since release 371: its name is its
         words, and a press opens the search itself. */
      return { name: i.querySelector(".pm-search__label").textContent.trim(), type: i.tagName === "BUTTON" ? i.type : i.tagName, keys: i.getAttribute("aria-keyshortcuts"), icon: i.querySelectorAll("svg").length, h: Math.round(r.height), key: k && getComputedStyle(k).display !== "none" ? k.textContent.trim() : "", first: [...document.querySelectorAll("#picture-menu .pm__inner > *")].filter((e) => e.getClientRects().length).map((e) => e.className.split(" ")[0]).filter((c) => c !== "pm__top" && c !== "pm-card")[0] };
    });
    chk(f.name === "Search the site" && f.type === "button" && f.keys === "/" && f.icon === 1 && f.h >= 44 && f.first === "pm-search" && (touch ? f.key === "" : f.key === "/"), `at ${w} px: the menu starts with Search, a button named Search the site, 44 px tall, with its icon${touch ? "" : ", showing its key, /"}`, JSON.stringify(f));
    {
      /* One press, one surface (release 371): the search is open with
         focus in its field before anything is typed, and the menu is
         closed. */
      if (touch) await q.tap("#pm-search"); else await q.click("#pm-search");
      await q.waitForTimeout(250);
      const one = await q.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, menu: document.getElementById("picture-menu").open, focus: document.activeElement.className, dialogs: document.querySelectorAll("dialog[open]").length }));
      chk(one.open && !one.menu && /site-search__input/.test(one.focus) && one.dialogs === 1, `at ${w} px: a press on it opens the search at once, focus in its field, with the menu closed`, JSON.stringify(one));
      await q.keyboard.press("Escape");
      await q.waitForTimeout(200);
      const backTo = await q.evaluate(() => document.activeElement.id);
      chk(backTo === "section-button-you", `at ${w} px: Escape there returns focus to your picture`, backTo);
    }
    if (touch) {
      await q.goto(B + "/practice/", { waitUntil: "load" });
      await q.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 });
      const onTest = await q.evaluate(() => ({ pic: document.getElementById("section-button-you").getClientRects().length, bar: !!document.querySelector(".site-header #tt-bar") }));
      chk(onTest.pic > 0 && onTest.bar, "on the typing test's page on a phone on its side the header's row holds the test's controls and your picture", JSON.stringify(onTest));
      await q.tap("#section-button-you");
      await q.waitForTimeout(250);
      await q.tap("#pm-search");
      await q.keyboard.type("a");
      await q.waitForTimeout(300);
      const fromMenu = await q.evaluate(() => ({ open: document.getElementById("site-search").open, value: document.querySelector(".site-search__input").value, focus: document.activeElement.className, menu: document.getElementById("picture-menu").open }));
      chk(fromMenu.open && fromMenu.value === "a" && !fromMenu.menu && /site-search__input/.test(fromMenu.focus), "on the test's page, the menu's Search opens it, and a letter typed lands in its field", JSON.stringify(fromMenu));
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

  /* A "/" typed into a field on the page is typed. Every build has the
     field of Add a text. The contact page has its own only in a build
     that names a message service (GT_API_ORIGIN; src/_data/site.js):
     without one it says that it has no form, and shows no field. */
  const typesSlash = async (path, name) => {
    await p.goto(B + path, { waitUntil: "load" });
    const f = await p.$("main textarea:visible");
    if (!f) return chk(false, `${name} has a text area to type in`);
    await f.focus();
    await p.keyboard.type("a/b");
    return chk(!(await isOpen(p)) && (await f.inputValue()).endsWith("a/b"), `a "/" typed in a field of ${name} is typed, and opens nothing`);
  };
  await typesSlash("/texts/add/", "Add a text");
  await p.goto(B + "/contact/?about=problem", { waitUntil: "load" });
  if (await p.$("#contact-form")) await typesSlash("/contact/?about=problem", "the contact page");
  else chk(/no contact form/.test(await p.textContent("main")) && !(await p.$("main textarea")), "the contact page, in a build with no message service, says it has no form and shows no field");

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
  t = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, running: document.body.hasAttribute("data-running"), cursor: window.__tt.cursor, keys: window.__tt.totalKeystrokes, last: (window.__tt.keylog.at(-1) || [])[0] }));
  /* Asked of the run's own log, not of the cursor: after a first word of
     three letters the "/" stands where the space belongs, is held as an extra
     letter (engine/word-line.js), and the cursor stays. */
  chk(!t.open && t.running && t.keys === 4 && t.last === "/" && t.cursor >= 3, "during a run \"/\" is typed into the test, and opens nothing", JSON.stringify(t));
  /* Pause, past the guard against a tap that bled from typing. */
  await p.waitForTimeout(600);
  await p.evaluate(() => window.ttPause && window.ttPause());
  await p.waitForTimeout(150);
  const paused = await p.evaluate(() => document.body.hasAttribute("data-paused"));
  /* Where the run stood before the key: 3 or 4, by the first word's length. */
  const held = await p.evaluate(() => ({ cursor: window.__tt.cursor, keys: window.__tt.totalKeystrokes }));
  await p.focus("#tt-input");
  await p.keyboard.press("Slash");
  await p.waitForTimeout(150);
  t = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open || document.activeElement.id === "pm-search", cursor: window.__tt.cursor, keys: window.__tt.totalKeystrokes }));
  chk(paused && t.open && t.cursor === held.cursor && t.keys === held.keys, "paused, \"/\" opens it, and types nothing", JSON.stringify({ paused, held, ...t }));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(150);
  chk(await isOpen(p), "Ctrl+K opens it there");
  await p.keyboard.press("Escape");
  await p.evaluate(() => window.ttFinish ? window.ttFinish() : document.querySelector("[data-tt-stop]")?.click());
  await p.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "done", null, { timeout: 8000 }).catch(() => {});
  /* A key within a second of the last one typed is typing past the end, and
     no shortcut (shortcuts.js, TYPING_ON_MS). */
  await p.waitForTimeout(1100);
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
  const g = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open || !!document.getElementById("picture-menu")?.open, running: document.body.hasAttribute("data-running"), state: window.__ttGame && window.__ttGame.state }));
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
  /* Ctrl K from your picture, so closing has a button to go back to. */
  await p.focus("#section-button-you");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(250);
  const empty = await p.evaluate(() => {
    const d = document.getElementById("site-search");
    const vis = (el) => !!el && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0 && !el.closest("[hidden]");
    const field = d.querySelector(".site-search__input");
    const fs = getComputedStyle(field);
    const dc = getComputedStyle(d);
    const shown = [...d.querySelectorAll("a, button, input, kbd, p, [role=listbox]")].filter(vis).filter((el) => !el.classList.contains("sr-only")).map((el) => el.className || el.tagName);
    const groups = [...d.querySelectorAll("[role=group]")].map((g) => document.getElementById(g.getAttribute("aria-labelledby")).textContent);
    return {
      groups,
      shown, kbd: d.querySelectorAll("kbd").length, dialogBorder: dc.borderTopWidth,
      field: { border: fs.borderTopWidth, outline: fs.outlineStyle, shadow: fs.boxShadow, bg: fs.backgroundColor },
      underline: getComputedStyle(d.querySelector(".site-search__head")).boxShadow,
      height: Math.round(d.getBoundingClientRect().height),
    };
  });
  chk(JSON.stringify(empty.groups) === '["Start","Places"]' && empty.shown.some((c) => /site-search__input/.test(c)) && empty.shown.some((c) => /site-search__close/.test(c)) && !empty.shown.some((c) => /site-search__(note|none|see-all)/.test(c)), "C. before anything is typed: the field, Close and the groups Start and Places, nothing else", JSON.stringify({ groups: empty.groups, shown: empty.shown.filter((c) => !/site-search__(row|text)/.test(c)) }));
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
  chk(combo.role === "combobox" && combo.lbRole === "listbox" && combo.expanded === "true" && combo.auto === "list" && !!combo.label, "D. the field is a named combobox naming its listbox, expanded while the panel lists its rows", JSON.stringify(combo));

  await p.keyboard.type("love", { delay: 30 });
  await p.waitForTimeout(1500);
  const list = await p.evaluate(() => {
    const i = document.querySelector(".site-search__input");
    const opts = [...document.querySelectorAll("#site-search [role=option]")];
    return {
      expanded: i.getAttribute("aria-expanded"), active: i.getAttribute("aria-activedescendant"),
      selected: opts.filter((o) => o.getAttribute("aria-selected") === "true").map((o) => o.id),
      tabbable: opts.filter((o) => o.tabIndex >= 0).length, n: opts.length,
      rows: opts.slice(0, 3).map((o) => [o.querySelector(".site-search__title")?.textContent, o.querySelector(".site-search__sub")?.textContent, o.querySelector(".site-search__text").children.length]),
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
  chk(!after.open && after.focus === "section-button-you", "F. Escape closes it and focus is back on what opened it, your picture", JSON.stringify({ open: after.open, focus: after.focus }));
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
  await p.waitForFunction(() => [...document.querySelectorAll("#site-search .site-search__sub")].some((s) => /^Fable/.test(s.textContent)), null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(1600);
  const late = await p.evaluate(() => ({ h: Math.round(document.getElementById("site-search").getBoundingClientRect().height), kinds: [...document.querySelectorAll("#site-search .site-search__sub")].map((s) => s.textContent.split(" · ")[0]), shifts: window.__shifts }));
  chk(h1 === late.h && late.kinds.includes("Fable"), "G. results arriving late (the fables, held back) leave the dialog's height as it was", JSON.stringify({ before: h1, after: late.h, kinds: [...new Set(late.kinds)] }));
  chk(late.shifts.length === 0, "G. and shift nothing", JSON.stringify(late.shifts.slice(0, 3)));
  await p.unroute("**/data/parables.json");

  /* F. Close, and a click on the dimmed page. */
  await p.click(".site-search__close");
  await p.waitForTimeout(150);
  chk(!(await isOpen(p)), "F. Close closes it");
  await p.focus("#section-button-you");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(150);
  await p.mouse.click(20, 880);
  await p.waitForTimeout(150);
  const outside = await p.evaluate(() => ({ open: document.getElementById("site-search").open, focus: document.activeElement && document.activeElement.id }));
  chk(!outside.open && outside.focus === "section-button-you", "F. a click on the dimmed page closes it, focus back on your picture", JSON.stringify(outside));

  /* D. Enter opens the highlighted result. "Privacy" alone now finds
     Settings' Privacy section first (release 11), so the query names
     the page. */
  await p.keyboard.press("Control+KeyK");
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
  /* Without accounts the games are Play's; with them Compete holds the
     games as its last group and there is no Play (release 386), which
     the page says by having a Compete section in its header. */
  const SECTION = await p.evaluate(() => (document.querySelector('.section-nav__item[data-section="play"]') ? "Play" : "Compete"));
  chk(games.every((g) => g.sub === SECTION), `E. the games page and the games the menus name say ${SECTION}, the section they are in`, JSON.stringify(games));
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
    /* 16: Number pad joined in release 217, Word ladder in release 263, and Proverbs and Riddles left for the Library's lists in release 215. */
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
  await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
  /* Release 400: on a phone in portrait the header's Search opens it. */
  await p.tap("#header-search");
  await p.waitForTimeout(250);
  await p.keyboard.type("p");
  await p.waitForTimeout(250);
  const full = await p.evaluate(() => { const r = document.getElementById("site-search").getBoundingClientRect(); const f = document.querySelector(".site-search__input").getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), fieldTop: Math.round(f.top), focus: document.activeElement.className }; });
  chk(full.top === 0 && full.left === 0 && full.w === 390 && full.h === 844 && full.fieldTop < 56 && /site-search__input/.test(full.focus), "it covers the screen, the field at the top with focus", JSON.stringify(full));
  await p.keyboard.type("oem");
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
    await p.waitForFunction(() => document.querySelector('.search-group[data-kind="Quote"]'), null, { timeout: 15000 }).catch(() => {});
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
        quoteRow: (() => { const q = [...document.querySelectorAll(".search-group")].find((g) => /Quotes/.test(g.textContent)); const a = q && q.querySelector(".search-result__text"); return a ? [...a.children].map((c) => c.className) : null; })(),
        icon: !!document.querySelector(".search-result > svg.icon"),
        bold: document.querySelectorAll(".search-result__title b").length,
        poemRow: (() => { const q = [...document.querySelectorAll(".search-group")].find((g) => /^Poems/.test(g.querySelector("h2").textContent.trim())); const a = q && q.querySelector(".search-result__text"); return a ? [...a.children].map((c) => c.className) : null; })(),
        summary: document.getElementById("search-page-summary").textContent,
        total: res.length,
      };
    });
    chk(r.value === "frost" && r.focus, `${label}: a query in the address fills the field, with focus in it`, JSON.stringify({ value: r.value, focus: r.focus }));
    chk(r.field.fill !== "rgba(0, 0, 0, 0)" && r.field.border === "0px" && r.field.inputBorder === "0px" && r.field.outline === "none" && r.field.shadow === "none", `${label}: the field is a fill with no border, outline or ring`, JSON.stringify(r.field));
    chk(/2px/.test(r.underline), `${label}: its focus is a line under it`, r.underline);
    /* A group draws its first 50, and Show all says how many it holds
       (owner, 16 November 2026: search was slow). */
    chk(r.groups.length >= 2 && r.groups.every((g) => g.n > 0 && (g.count === g.n ? !g.more : g.n === 50 && g.more === `Show all ${g.count.toLocaleString("en-US")}`)) && r.groups.map((g) => g.title).every((t) => ["Actions", "Settings", "Pages", "Authors", "Quotes", "Books", "Stories", "Speeches", "Poems", "Songs", "Encyclopedia articles", "Rhymes", "Tongue twisters", "Self-talk", "Facts", "Letters", "Myths", "Fables", "Idioms", "Dictionary"].includes(t)), `${label}: grouped under a heading per kind, each with its count`, JSON.stringify(r.groups));
    chk(r.cardBorder === "0px" && r.cta === 0, `${label}: no outlined cards, no kind label in each row, no "Open" call to action`, JSON.stringify({ border: r.cardBorder, cta: r.cta }));
    chk(JSON.stringify(r.quoteRow) === '["search-result__title","search-result__sub"]', `${label}: a quote is its words, then its author and work`, JSON.stringify(r.quoteRow));
    chk(!r.poemRow || JSON.stringify(r.poemRow) === '["search-result__title","search-result__sub","search-result__excerpt"]', `${label}: a poem adds a short excerpt`, JSON.stringify(r.poemRow));
    chk(r.icon && r.bold > 0, `${label}: each result has its icon, and the matched words of a title are in <b>`, JSON.stringify({ icon: r.icon, bold: r.bold }));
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
    /* The texts' groups come when they are in; a click before would be
       drawn over by them. */
    await p.waitForSelector('.search-group[data-kind="Quote"]', { timeout: 15000 }).catch(() => {});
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
  /* As soon as the page shows: your picture is drawn, the page's
     modules may not have run yet. */
  const shown = async (p, path) => {
    await p.goto(B + path, { waitUntil: "commit" });
    await p.waitForSelector("#section-button-you", { state: "visible", timeout: 15000 });
  };
  const box = (p) => p.waitForFunction(() => document.getElementById("site-search")?.open, null, { timeout: 15000 }).catch(() => {})
    .then(() => p.waitForTimeout(300))
    .then(() => p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, value: document.querySelector(".site-search__input")?.value ?? null, focus: document.activeElement && document.activeElement.className })));
  /* Since release 200 a press on your picture before the page's script
     has run opens its menu once the script arrives (layouts/base.njk);
     the word is then typed into its field, which passes it on. */
  const ways = [["\"/\"", (p) => p.keyboard.press("Slash")], ["Ctrl+K", (p) => p.keyboard.press("Control+KeyK")], ["the header's Search button", async (p) => {
    /* From 768 px Search is a button in the header (release 371), taken
       from the first frame by the early script (layouts/base.njk). */
    await p.click("#header-search", { noWaitAfter: true });
  }]];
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
    const first = await p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 2).map((e) => e.textContent).join("").replace(/\u00a0/g, " "));
    await p.keyboard.type(first + "/");
    await p.waitForFunction(() => window.__tt && window.__tt.totalKeystrokes >= 3, null, { timeout: 20000 }).catch(() => {});
    const r = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open, keys: window.__tt && window.__tt.totalKeystrokes, last: window.__tt && (window.__tt.keylog.at(-1) || [])[0], running: document.body.hasAttribute("data-running") }));
    chk(!r.open && r.keys === 3 && r.last === "/" && r.running, "a first visit to the practice page: two letters as it shows, then \"/\": the run has all three, and search stays shut", JSON.stringify(r));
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

/* ---------------------------------------------------------------- M */
console.log("\nM. forgiving");
{
  const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "M");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate(() => window.openSearch());
  const read = () => p.evaluate(() => ({
    rows: [...document.querySelectorAll("#site-search [role=option]")].map((a) => ({ title: a.querySelector(".site-search__title")?.textContent || "", sub: a.querySelector(".site-search__sub")?.textContent || "" })),
    note: (() => { const n = document.querySelector("#site-search .site-search__note"); return n && !n.hidden ? n.textContent : ""; })(),
    status: document.querySelector("#site-search [role=status]").textContent,
  }));
  /* Types the query, waits for what is wanted to show (never a fixed
     time), then reads the list. `wanted` is checked in the page. */
  const find = async (q, wanted) => {
    await p.fill(".site-search__input", q);
    await p.waitForFunction(([w]) => {
      const rows = [...document.querySelectorAll("#site-search [role=option]")].map((a) => ({ title: a.querySelector(".site-search__title")?.textContent || "", sub: a.querySelector(".site-search__sub")?.textContent || "" }));
      const n = document.querySelector("#site-search .site-search__note");
      return new Function("rows", "note", `return (${w})(rows, note)`)(rows, n && !n.hidden ? n.textContent : "");
    }, [wanted], { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(250);
    /* The status line follows once typing pauses. */
    await p.waitForFunction(() => document.querySelector("#site-search [role=status]").textContent !== "", null, { timeout: 4000 }).catch(() => {});
    return read();
  };
  const top3 = (r) => r.rows.slice(0, 3).map((x) => x.title);
  /* Another word for the same thing: "caret" is the cursor. A setting's
     name is in the command line's index (/data/commands.json). */
  const cursorHere = (() => { try { return json("commands.json").rows.some((r) => /^Cursor/i.test(r.name || "")); } catch { return false; } })();
  const CASES = [
    ["quotes", "(rows) => rows.slice(0, 3).some((x) => /^Quote(s| mode)$/.test(x.title))", (r) => top3(r).some((t) => /^Quote(s| mode)$/.test(t)), "Quote mode or Quotes among the first three"],
    /* The command line's own rows (a setting named for poems) rank above
       any page, as they always have; Poetry is the first place. */
    ["poems", "(rows) => rows.some((x) => x.title === 'Poetry')", (r) => { const first = r.rows.find((x) => !/^Settings?\b/.test(x.sub)); return !!first && first.title === "Poetry"; }, "Poetry first among the places (settings named for poems come before)"],
    ["caret", "(rows) => rows.slice(0, 3).some((x) => /^Cursor/.test(x.title))", (r) => top3(r).some((t) => /^Cursor/.test(t)), "a result starting Cursor among the first three" + (cursorHere ? "" : " (this build's commands name no Cursor setting)")],
    ["dashboard", "(rows) => rows.slice(0, 3).some((x) => /^(Your )?stats$/i.test(x.title))", (r) => top3(r).some((t) => /^(Your )?stats$/i.test(t)), "Stats among the first three"],
    ["carol christmas", "(rows) => rows.slice(0, 3).some((x) => x.title === 'A Christmas Carol')", (r) => top3(r).includes("A Christmas Carol"), "A Christmas Carol among the first three"],
    /* What a newcomer asks (src/_data/searchAsks.js), each with its page
       first; and a page's own name puts that page above a setting. */
    ...[["learn to type", "Lessons"], ["how to type", "Lessons"], ["typing lessons", "Lessons"], ["typing games", "All games"], ["is it free", "Free"], ["what is wpm", "Words the site uses"], ["games", "All games"], ["lessons", "Lessons"], ["settings", "Settings"]]
      .map(([q, title]) => [q, `(rows) => rows.length && rows[0].title === ${JSON.stringify(title)}`, (r) => top3(r)[0] === title, `${title} first`]),
    /* A question's small words are left out when the whole finds nothing. */
    ["what is a pangram", "(rows) => rows.slice(0, 3).some((x) => /Pangram/.test(x.title))", (r) => top3(r).some((t) => /Pangram/.test(t)), "a pangram among the first three"],
    ["home row", "(rows) => rows.some((x) => /^(Lesson|Drill)/.test(x.sub))", (r) => r.rows.some((x) => /^(Lesson|Drill)/.test(x.sub)), "a lesson or a drill"],
  ];
  for (const [q, want, ok, label] of CASES) {
    const r = await find(q, want);
    chk(ok(r) && !r.note, `M. "${q}" finds ${label}, with no note`, JSON.stringify({ top: top3(r), sub: r.rows.slice(0, 3).map((x) => x.sub), note: r.note }));
  }
  for (const [q, title, fixedTo] of [["chirstmas carol", "A Christmas Carol", "christmas carol"], ["setings", "Settings", "settings"], ["frankenstien", "Frankenstein", "frankenstein"]]) {
    const r = await find(q, `(rows, note) => !!note && rows.slice(0, 3).some((x) => x.title === ${JSON.stringify(title)})`);
    await p.waitForFunction(() => { const n = document.querySelector("#site-search .site-search__note"); return !n.hidden && document.querySelector("#site-search [role=status]").textContent === n.textContent; }, null, { timeout: 4000 }).catch(() => {});
    r.status = (await read()).status;
    chk(top3(r).includes(title) && r.note === `Results for “${fixedTo}”` && r.status === r.note, `M. "${q}" shows ${title} among the first three, and says “Results for ${fixedTo}”`, JSON.stringify({ top: top3(r), note: r.note, status: r.status }));
  }
  {
    const r = await find("lucid", "(rows) => rows.some((x) => /^Dictionary/.test(x.sub.replace(/\\s+/g, ' ')))");
    chk(r.rows.some((x) => /^Dictionary · /.test(x.sub)) && !r.rows.some((x) => x.title === "Pellucidar"), "M. \"lucid\" shows a Dictionary row, and no row titled Pellucidar (a match inside a word of a short title does not count for the texts)", JSON.stringify(r.rows.slice(0, 4)));
  }
  {
    const r = await find("quote", "(rows) => rows.length > 0");
    await p.waitForTimeout(600);
    const again = await read();
    chk(r.rows.length > 0 && !r.note && !again.note, "M. \"quote\" matches as typed, and shows no note", JSON.stringify({ note: again.note, n: again.rows.length }));
  }
  if (ACCOUNTS) {
    const r = await find("lead", "(rows) => rows.some((x) => x.title === 'Leaderboards')");
    chk(r.rows.some((x) => x.title === "Leaderboards"), "M. \"lead\" still finds Leaderboards (the pages match inside a word)", JSON.stringify(r.rows.slice(0, 4)));
  } else console.log("  SKIP  M. \"lead\" finds Leaderboards (the build without accounts has none; set GT_ACCOUNTS=1 for the other)");
  await ctx.close();
}

/* ---------------------------------------------------------------- N */
console.log("\nN. what loads");
{
  const logged = async (ctx) => {
    const reqs = [];
    ctx.on("request", (r) => { try { reqs.push(new URL(r.url()).pathname); } catch {} });
    return reqs;
  };
  const has = (reqs, name) => reqs.some((u) => u.endsWith("/" + name));
  {
    const ctx = await desk();
    const reqs = await logged(ctx);
    const p = await ctx.newPage(); watch(p, "N");
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.waitForTimeout(500);
    reqs.length = 0;
    await p.keyboard.press("Control+KeyK");
    await p.waitForFunction(() => document.getElementById("site-search")?.open, null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1000);
    chk(has(reqs, "search-pages.json") && !["search-titles.json", "quotes-list.json", "library.json"].some((f) => has(reqs, f)), "N. opening the dialog requests the pages and none of the titles, the quotes or the library", JSON.stringify(reqs.filter((u) => /\/data\//.test(u))));
    await p.keyboard.type("f");
    await p.waitForTimeout(1000);
    chk(has(reqs, "search-titles.json") && !has(reqs, "quotes-list.json"), "N. one letter requests the titles and not the quotes", JSON.stringify(reqs.filter((u) => /\/data\//.test(u))));
    await p.keyboard.type("ox");
    await p.waitForTimeout(600);
    await p.waitForFunction(() => performance.getEntriesByType("resource").length >= 0, null).catch(() => {});
    const waited = Date.now();
    while (!has(reqs, "quotes-list.json") && Date.now() - waited < 3000) await p.waitForTimeout(100);
    chk(has(reqs, "quotes-list.json") && has(reqs, "library.json"), "N. three letters and a pause of 600 ms request the texts", JSON.stringify(reqs.filter((u) => /\/data\//.test(u)).slice(-4)));
    await ctx.close();
  }
  {
    /* The browser asks to save data. */
    const ctx = await desk();
    await ctx.addInitScript(() => { try { Object.defineProperty(navigator, "connection", { get: () => ({ saveData: true, effectiveType: "3g" }) }); } catch {} });
    const reqs = await logged(ctx);
    const p = await ctx.newPage(); watch(p, "N save-data");
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.keyboard.press("Control+KeyK");
    await p.keyboard.type("fox");
    await p.waitForFunction(() => [...document.querySelectorAll("#site-search .site-search__title")].some((e) => e.textContent === "Search inside the texts"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(700);
    const row = await p.evaluate(() => {
      const rows = [...document.querySelectorAll("#site-search [role=option]")];
      const r = rows.find((a) => a.querySelector(".site-search__title")?.textContent === "Search inside the texts");
      return { found: !!r, last: !!r && rows[rows.length - 1] === r, sub: r ? r.querySelector(".site-search__sub") !== null : null, command: !!r && r.hasAttribute("data-cmd") };
    });
    chk(!has(reqs, "quotes-list.json"), "N. with data saving on, three letters and a pause do not request the texts", JSON.stringify(reqs.filter((u) => /\/data\//.test(u))));
    chk(row.found && row.last && row.sub === false && row.command, "N. and the last row is \"Search inside the texts\", a row like a command with no line under it", JSON.stringify(row));
    await p.click("#site-search [data-cmd=\"search-texts\"]");
    const t0 = Date.now();
    while (!has(reqs, "quotes-list.json") && Date.now() - t0 < 5000) await p.waitForTimeout(100);
    const open = await p.evaluate(() => !!document.getElementById("site-search").open);
    chk(has(reqs, "quotes-list.json") && open, "N. picking it requests the texts, and the dialog stays open", JSON.stringify({ open }));
    await p.waitForFunction(() => ![...document.querySelectorAll("#site-search .site-search__title")].some((e) => e.textContent === "Search inside the texts"), null, { timeout: 15000 }).catch(() => {});
    const gone = await p.evaluate(() => ![...document.querySelectorAll("#site-search .site-search__title")].some((e) => e.textContent === "Search inside the texts"));
    chk(gone, "N. and the row is gone once they are in");
    await ctx.close();
  }
  {
    const gz = (f) => { const p = resolve("_site/data", f); return existsSync(p) ? gzipSync(readFileSync(p)).length : null; };
    const pages = gz("search-pages.json"), titles = gz("search-titles.json");
    if (pages == null || titles == null) console.log("  SKIP  N. the sizes of the two files (no _site/data here; run from the repository root after a build)");
    else {
      chk(pages < 40 * 1024, `N. /data/search-pages.json is under 40 KB with gzip`, `${(pages / 1024).toFixed(1)} KB`);
      chk(titles < 160 * 1024, `N. /data/search-titles.json is under 160 KB with gzip`, `${(titles / 1024).toFixed(1)} KB`);
    }
  }
}

/* ---------------------------------------------------------------- K */
console.log("\nK. the empty panel");
const ACCOUNTS_BUILD = process.env.GT_ACCOUNTS === "1";
/* Ask the guide is offered only while it is shown (src/_data/site.js,
   help; put away on December 15, 2026). */
const ASK = GUIDE_BUILD;
/* The panel's groups as the page draws them. */
const groupsOf = (p) => p.evaluate(() => [...document.querySelectorAll("#site-search [role=group]")].map((g) => ({
  title: (document.getElementById(g.getAttribute("aria-labelledby")) || {}).textContent,
  rows: [...g.querySelectorAll("[role=option]")].map((o) => ({ title: o.querySelector(".site-search__title").textContent, sub: o.querySelector(".site-search__sub") ? o.querySelector(".site-search__sub").textContent : null, href: o.getAttribute("href"), cmd: o.getAttribute("data-cmd") })),
})));
const openPanel = async (p) => {
  await p.evaluate(() => window.openSearch());
  await p.waitForSelector("#site-search [role=group]", { timeout: 8000 });
  await p.waitForTimeout(600);
};
const closePanel = async (p) => { await p.keyboard.press("Escape"); await p.waitForTimeout(150); };
/* A profile seeded the way the app keeps it. */
const seedProfile = (p, o) => p.evaluate(async (o) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((q) => {
    if (o.resume) q.resume = o.resume;
    if (o.passed) q.lessonBests = o.passed;
    if (o.banked) { q.depot = q.depot || {}; q.depot.banked = o.banked; }
    return q;
  });
}, o);
const order = json("course-order.json");
const searchData = json("search-pages.json");
const pagesFile = searchData.pages;
{
  /* O. The four places were renamed on December 11, 2026 (Shop, Your
     items, Your room, Trades): the old names still find them, in the
     pages' own words and in the table of other words. */
  const at = (url) => pagesFile.find((x) => x.url === url) || {};
  const words = (x) => `${x.title || ""} ${x.keywords || ""}`.toLowerCase();
  const syn = (from, to) => (searchData.synonyms || []).some((s) => s[0] === from && s[1] === to);
  chk(at("/you/shop/").title === "Shop" && /supply depot/.test(words(at("/you/shop/"))) && /\bdepot\b/.test(words(at("/you/shop/"))) && /\bstore\b/.test(words(at("/you/shop/"))), "O. Shop is found by Supply Depot, depot and store", words(at("/you/shop/")).slice(0, 80));
  chk(at("/you/items/").title === "Your items" && /your cache/.test(words(at("/you/items/"))) && /inventory/.test(words(at("/you/items/"))), "O. Your items is found by cache, your cache and inventory", words(at("/you/items/")).slice(0, 80));
  /* Your room is in the search only while site.quarters.shown is on (put away on December 20, 2026). */
  if (QUARTERS_SHOWN) chk(at("/you/room/").title === "Your room" && /your quarters/.test(words(at("/you/room/"))), "O. Your room is found by quarters and your quarters", words(at("/you/room/")).slice(0, 80));
  else chk(!pagesFile.some((x) => x.url === "/you/room/" || /^your room$/i.test(x.title || "")) && !syn("quarters", "room") && !syn("your quarters", "your room"), "O. with Your room put away, the search lists no room and has no word for one");
  const tr = at("/you/trades/");
  chk(!tr.url || (tr.title === "Trades" && /trading post/.test(words(tr)) && /\btrade\b/.test(words(tr))), "O. Trades, where the build has it, is found by Trading Post and trade", words(tr).slice(0, 80));
  {
    const asks = searchData.asks || {}, urls = new Set(searchData.pages.map((p) => p.url));
    const lost = Object.keys(asks).filter((u) => !urls.has(u)), all = Object.values(asks).flat();
    const twice = all.filter((a, i) => all.indexOf(a) !== i), shape = all.filter((a) => a !== a.toLowerCase().trim() || /[?!.,]/.test(a));
    chk(all.length > 20 && !lost.length && !twice.length && !shape.length, "O. every phrase a newcomer types leads to one page, which is in the index", JSON.stringify({ lost, twice, shape }));
  }
  chk(syn("supply depot", "shop") && syn("depot", "shop") && syn("store", "shop") && syn("cache", "items") && syn("your cache", "your items") && syn("inventory", "your items") && (!QUARTERS_SHOWN || (syn("quarters", "room") && syn("your quarters", "your room"))), "O. the table of other words has the old names of Shop and Your items, and of Your room while it is shown");
  chk(pagesFile.every((x) => !/^\/you\/(depot|cache|quarters|trading-post)\//.test(x.url)), "O. no search entry opens an old address");
}
const lessonName = (id) => (pagesFile.find((x) => x.url === `/practice/?lesson=${id}` && /^(Lesson|Drill|Challenge)$/.test(x.sub || "")) || pagesFile.find((x) => x.url === `/practice/?lesson=${id}`) || {}).title;
const books = json("library.json");
const book = books.find((b) => /christmas carol/i.test(b.title) && b.author) || books.find((b) => b.author && /^[a-z0-9-]+$/.test(b.slug));
const nowIso = () => new Date().toISOString();
{
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "K new");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await openPanel(p);
  const g = await groupsOf(p);
  chk(JSON.stringify(g.map((x) => x.title)) === '["Start","Places"]', "K. a new visitor sees exactly the groups Start and Places", JSON.stringify(g.map((x) => x.title)));
  chk(JSON.stringify(g[0] && g[0].rows.map((r) => r.title)) === JSON.stringify(["Start typing", "First lesson", "Today's quote"]) && g[0].rows[0].href === "/" && g[0].rows[1].href === `/practice/?lesson=${order[0]}` && g[0].rows[1].sub === lessonName(order[0]) && g[0].rows[2].href === "/practice/?mode=quote&quote=daily", "K. Start: Start typing, First lesson (its title under it) and Today's quote, each opening the right address", JSON.stringify(g[0] && g[0].rows));
  chk(/^30 seconds$/.test(g[0].rows[0].sub || ""), "K. Start typing says the person's own test, 30 seconds for a new visitor", g[0].rows[0].sub);
  chk(JSON.stringify(g[1] && g[1].rows.map((r) => [r.title, r.href])) === JSON.stringify([["Today", "/today/"], ["Stats", "/stats/"], ["Settings", "/settings/"], ["Guide", "/guide/"]]), "K. Places: Today, Stats, Settings, Guide", JSON.stringify(g[1] && g[1].rows));
  const idle = await p.evaluate(() => ({ active: document.querySelector(".site-search__input").hasAttribute("aria-activedescendant"), selected: document.querySelectorAll("#site-search [aria-selected=true]").length }));
  chk(!idle.active && idle.selected === 0, "K. before typing no row is highlighted and aria-activedescendant is absent", JSON.stringify(idle));
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  chk(await p.evaluate(() => document.getElementById("site-search").open) && p.url().endsWith("/privacy/"), "K. Enter in the empty field does nothing");
  await p.keyboard.press("ArrowDown");
  const down = await p.evaluate(() => document.querySelector(".site-search__input").getAttribute("aria-activedescendant"));
  chk(down === "site-search-opt-0", "K. Down goes to the first row", down);
  await p.keyboard.press("Escape");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(400);
  await p.keyboard.press("ArrowUp");
  const up = await p.evaluate(() => ({ a: document.querySelector(".site-search__input").getAttribute("aria-activedescendant"), n: document.querySelectorAll("#site-search [role=option]").length }));
  chk(up.a === `site-search-opt-${up.n - 1}`, "K. Up goes to the last row", JSON.stringify(up));
  await ctx.close();
}
{
  /* A profile with a spot in a real book, a passed lesson and no runs today. */
  const ctx = await desk();
  const reqs = [];
  ctx.on("request", (r) => { reqs.push(decodeURIComponent(r.url()) + " " + (r.postData() || "")); });
  const p = await ctx.newPage(); watch(p, "K seeded");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await seedProfile(p, { resume: { [`b:${book.slug}:0:p1`]: { at: nowIso(), offset: 120, len: 4000 }, "b:custom:abc:s:0": { at: new Date(Date.now() + 1000).toISOString(), offset: 5, len: 90 } }, passed: { [order[0]]: { wpm: 30, acc: 96, at: nowIso() } } });
  await openPanel(p);
  await p.waitForFunction((t) => [...document.querySelectorAll("#site-search .site-search__title")].some((e) => e.textContent === t), book.title, { timeout: 8000 }).catch(() => {});
  await p.waitForFunction(() => [...document.querySelectorAll("#site-search [role=group]")][0]?.querySelectorAll(".site-search__sub:not(:empty)").length >= 2, null, { timeout: 8000 }).catch(() => {});
  let g = await groupsOf(p);
  const cont = g.find((x) => x.title === "Continue");
  chk(g.map((x) => x.title).join() === "Continue,Start,Places", "K. with a spot, a passed lesson and no runs today the groups are Continue, Start and Places", g.map((x) => x.title).join());
  chk(!!cont && cont.rows[0].title === book.title && cont.rows[0].sub === `Continue · ${book.author}` && cont.rows[0].href === `/library/${encodeURIComponent(book.slug)}/`, "K. Continue: the book's real title, \"Continue · author\", opening its page", JSON.stringify(cont && cont.rows[0]));
  chk(!!cont && cont.rows[1].title === "Next lesson" && cont.rows[1].sub === lessonName(order[1]) && cont.rows[1].href === `/practice/?lesson=${order[1]}`, "K. Next lesson: the first lesson not passed, with its title", JSON.stringify(cont && cont.rows[1]));
  chk(!!cont && cont.rows[2] && cont.rows[2].title === "Today's mission" && !!cont.rows[2].sub && cont.rows[2].sub.length > 10 && !!cont.rows[2].href && !!cont.rows[2].href.startsWith("/"), "K. Today's mission: its own sentence under it, opening where its first task is done", JSON.stringify(cont && cont.rows[2]));
  chk(!g.find((x) => x.title === "Start").rows.some((r) => r.title === "First lesson"), "K. a passed lesson takes First lesson out of Start");
  await closePanel(p);
  /* A mission done: its row goes. */
  const dailyId = await p.evaluate(async () => { const m = await import("/assets/js/engine/missions.js"); const pr = await import("/assets/js/profiles.js"); return m.missionsNow(pr.getActive(), new Date()).daily.id; });
  await seedProfile(p, { banked: { [dailyId]: true } });
  await openPanel(p);
  await p.waitForTimeout(400);
  g = await groupsOf(p);
  chk(!JSON.stringify(g).includes("Today's mission") && JSON.stringify(g).includes("Next lesson"), "K. with the mission done its row is out", dailyId);
  await closePanel(p);
  await seedProfile(p, { passed: Object.fromEntries(order.map((id) => [id, { wpm: 30, acc: 96, at: nowIso() }])) });
  await openPanel(p);
  await p.waitForTimeout(400);
  g = await groupsOf(p);
  chk(!JSON.stringify(g).includes("Next lesson") && !JSON.stringify(g).includes("First lesson"), "K. with every lesson passed there is no Next lesson row");
  await closePanel(p);
  await ctx.close();
}
{
  /* Recent. */
  const ctx = await desk();
  const reqs = [];
  ctx.on("request", (r) => { reqs.push(decodeURIComponent(r.url()) + " " + (r.postData() || "")); });
  const p = await ctx.newPage(); watch(p, "K recent");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const openFirst = async (q) => {
    await p.evaluate(() => window.openSearch());
    await p.fill(".site-search__input", q);
    await p.waitForTimeout(900);
    const sel = await p.evaluate(() => { const o = document.querySelector("#site-search [aria-selected=true]"); return o && !o.hasAttribute("data-cmd") ? { title: o.querySelector(".site-search__title").textContent, sub: o.querySelector(".site-search__sub") ? o.querySelector(".site-search__sub").textContent : "", href: o.getAttribute("href") } : null; });
    if (!sel) return null;
    await Promise.all([p.waitForURL((u) => u.pathname + u.search + u.hash === sel.href || u.pathname === sel.href.split("?")[0].split("#")[0], { timeout: 8000 }).catch(() => {}), p.keyboard.press("Enter")]);
    await p.waitForTimeout(600);
    await p.waitForLoadState("load");
    return sel;
  };
  const recent = async () => { await p.evaluate(() => window.openSearch()); await p.waitForSelector("#site-search [role=group]"); await p.waitForTimeout(400); const g = (await groupsOf(p)).find((x) => x.title === "Recent"); await closePanel(p); return g ? g.rows : null; };
  chk((await recent()) === null, "K. no Recent group until something has been opened");
  const a = await openFirst("short stories");
  const b = await openFirst("privacy policy");
  let r = await recent();
  chk(!!a && !!b && r && r.length === 3 && r[0].title === b.title && r[0].sub === (b.sub || null) && r[0].href === b.href && r[1].title === a.title && r[1].href === a.href && r[2].cmd === "clear-recent" && r[2].title === "Clear recent searches", "K. two results opened from the dialog are listed newest first, then Clear recent searches", JSON.stringify({ a, b, r }));
  const c = await openFirst("poetry");
  const d = await openFirst("terms of use");
  r = await recent();
  chk(!!c && !!d && r && r.length === 4 && r.slice(0, 3).map((x) => x.href).join() === [d.href, c.href, b.href].join() , "K. a fourth pushes the oldest out: three are kept", JSON.stringify(r && r.map((x) => x.href)));
  await openFirst("privacy policy");
  r = await recent();
  chk(r && r[0].href === b.href && r.slice(0, 3).filter((x) => x.href === b.href).length === 1, "K. opening the same address again moves it to the front", JSON.stringify(r && r.map((x) => x.href)));
  const stored = await p.evaluate(() => ({ recent: localStorage.getItem("gt:search-recent"), profiles: localStorage.getItem("tt:profiles") || "" }));
  chk(!!stored.recent && !stored.profiles.includes(b.title + '"') && !stored.profiles.includes("gt:search-recent") && !stored.profiles.includes("search-recent"), "K. gt:search-recent is not inside tt:profiles", stored.recent);
  chk(!reqs.some((u) => [a, b, c, d].some((x) => u.includes(x.title))), "K. no request made carries a recorded title", reqs.filter((u) => [a, b, c, d].some((x) => u.includes(x.title))).join(" | "));
  /* Clear. */
  await p.evaluate(() => window.openSearch());
  await p.waitForSelector("#site-search [role=group]");
  await p.waitForTimeout(300);
  await p.click('#site-search [data-cmd="clear-recent"]');
  await p.waitForTimeout(300);
  const cleared = await p.evaluate(() => ({ open: document.getElementById("site-search").open, focus: document.activeElement.className, key: localStorage.getItem("gt:search-recent"), groups: [...document.querySelectorAll("#site-search [role=group]")].map((g) => document.getElementById(g.getAttribute("aria-labelledby")).textContent), active: document.querySelector(".site-search__input").hasAttribute("aria-activedescendant") }));
  chk(cleared.open && /site-search__input/.test(cleared.focus) && !cleared.key && !cleared.groups.includes("Recent") && !cleared.active, "K. Clear recent searches empties the list and redraws the panel, focus kept in the field", JSON.stringify(cleared));
  await closePanel(p);
  /* Off: nothing kept, the key gone. */
  await openFirst("privacy policy");
  const had = await p.evaluate(() => localStorage.getItem("gt:search-recent"));
  await p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); await m.writePreference("recentSearches", false); });
  const gone = await p.evaluate(() => localStorage.getItem("gt:search-recent"));
  chk(!!had && gone === null, "K. turning Recent searches off removes the stored list at once", JSON.stringify({ had: !!had, gone }));
  await openFirst("short stories");
  const off = await p.evaluate(() => localStorage.getItem("gt:search-recent"));
  r = await recent();
  chk(off === null && r === null, "K. with it off nothing is recorded and no Recent group shows", JSON.stringify({ off, r }));
  await ctx.close();
}
{
  /* No results. */
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "K none");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate(() => window.openSearch());
  await p.fill(".site-search__input", "zzqxv");
  await p.waitForFunction(() => /^Nothing matches/.test(document.querySelector("#site-search .site-search__none").textContent), null, { timeout: 15000 }).catch(() => {});
  const n = await p.evaluate(() => ({ none: document.querySelector("#site-search .site-search__none").textContent, hidden: document.querySelector("#site-search .site-search__none").hidden, sel: document.querySelectorAll("#site-search [aria-selected=true]").length, active: document.querySelector(".site-search__input").hasAttribute("aria-activedescendant") }));
  const g = await groupsOf(p);
  chk(n.none === "Nothing matches “zzqxv”." && !n.hidden, "K. no results: the sentence says Nothing matches with the query in curly quotes", n.none);
  const want = ["Sitemap", ...(ASK ? ["Ask the guide"] : []), "Contact"];
  chk(g.length === 1 && g[0].title === "Try" && JSON.stringify(g[0].rows.map((x) => x.title)) === JSON.stringify(want), `K. and one group, Try: ${want.join(", ")} (Ask the guide only in the build with accounts)`, JSON.stringify(g));
  chk(g[0].rows[0].href === "/sitemap/" && g[0].rows.at(-1).href === "/contact/" && (!ASK || g[0].rows[1].sub === "About “zzqxv”"), "K. Sitemap opens the site map, Contact the contact page, Ask the guide says About the query", JSON.stringify(g[0].rows));
  chk(n.sel === 0 && !n.active, "K. none of them is highlighted at first");
  await p.keyboard.press("ArrowDown");
  const dn = await p.evaluate(() => document.querySelector(".site-search__input").getAttribute("aria-activedescendant"));
  chk(dn === "site-search-opt-0", "K. the arrows reach them", dn);
  if (ASK) {
    await p.keyboard.press("ArrowDown");
    const asked = [];
    p.on("request", (r) => { if (/\/help\/|guide/i.test(r.url()) && r.method() !== "GET") asked.push(r.url()); });
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => !!document.querySelector(".help-panel__input") && document.querySelector(".help-panel__input").value !== "", null, { timeout: 8000 }).catch(() => {});
    const gd = await p.evaluate(() => ({ value: (document.querySelector(".help-panel__input") || {}).value, turns: document.querySelectorAll(".help-panel__log > *").length }));
    chk(gd.value === "zzqxv" && gd.turns === 0 && asked.length === 0, "K. Ask the guide opens the box with the words in its field, not sent", JSON.stringify({ ...gd, asked }));
  }
  await ctx.close();
}

/* ------------------------------------------------ I, the empty page */
console.log("\nI. the search page, nothing typed (the owner's decision of December 11, 2026)");
{
  /* The page's groups: sections with a heading and a list, links and buttons. */
  const pageGroups = (p) => p.evaluate(() => [...document.querySelectorAll("#search-page-results .search-panel__group")].map((g) => ({
    tag: g.tagName, title: g.querySelector("h2") && g.querySelector("h2").textContent, named: g.getAttribute("aria-labelledby") === (g.querySelector("h2") || {}).id,
    rows: [...g.querySelectorAll("li > .site-search__row")].map((o) => ({ tag: o.tagName, title: o.querySelector(".site-search__title").textContent, sub: o.querySelector(".site-search__sub") ? o.querySelector(".site-search__sub").textContent : null, href: o.getAttribute("href") })),
  })));
  const openEmpty = async (p) => {
    await p.goto(B + "/search/", { waitUntil: "load" });
    await p.waitForSelector("#search-page-results .search-panel__group", { timeout: 8000 });
    await p.waitForTimeout(600);
  };
  {
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, "I panel new");
    await openEmpty(p);
    const g = await pageGroups(p);
    chk(JSON.stringify(g.map((x) => x.title)) === '["Start","Places"]' && g.every((x) => x.tag === "SECTION" && x.named), "I. a new visitor sees the groups Start and Places, each a section named by its heading", JSON.stringify(g.map((x) => [x.tag, x.title])));
    chk(JSON.stringify(g[0] && g[0].rows.map((r) => r.title)) === JSON.stringify(["Start typing", "First lesson", "Today's quote"]) && g[0].rows.every((r) => r.tag === "A") && g[0].rows[1].href === `/practice/?lesson=${order[0]}` && g[0].rows[1].sub === lessonName(order[0]), "I. Start: Start typing, First lesson and Today's quote, as links", JSON.stringify(g[0] && g[0].rows));
    chk(JSON.stringify(g[1] && g[1].rows.map((r) => [r.tag, r.title, r.href])) === JSON.stringify([["A", "Today", "/today/"], ["A", "Stats", "/stats/"], ["A", "Settings", "/settings/"], ["A", "Guide", "/guide/"]]), "I. Places: Today, Stats, Settings, Guide, as links", JSON.stringify(g[1] && g[1].rows));
    const roles = await p.evaluate(() => ({ list: document.querySelectorAll("#search-page-results [role=listbox], #search-page-results [role=option]").length, quick: !!document.getElementById("search-quick"), quickText: /Quick links/.test(document.body.textContent), summary: document.getElementById("search-page-summary").textContent, results: document.querySelectorAll(".search-result").length }));
    chk(roles.list === 0 && !roles.quick && !roles.quickText && roles.summary === "" && roles.results === 0, "I. the groups are no listbox, Quick links are gone, and nothing is counted", JSON.stringify(roles));
    await p.keyboard.press("Tab");
    const tab = await p.evaluate(() => ({ tag: document.activeElement.tagName, href: document.activeElement.getAttribute("href"), group: !!document.activeElement.closest(".search-panel__group") }));
    chk(tab.tag === "A" && tab.href === "/" && tab.group, "I. Tab from the field reaches the first row", JSON.stringify(tab));
    await ctx.close();
  }
  {
    /* A seeded profile: Continue with the real title. */
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, "I panel seeded");
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await seedProfile(p, { resume: { [`b:${book.slug}:0:p1`]: { at: nowIso(), offset: 120, len: 4000 } }, passed: { [order[0]]: { wpm: 30, acc: 96, at: nowIso() } } });
    await openEmpty(p);
    await p.waitForFunction((t) => [...document.querySelectorAll("#search-page-results .site-search__title")].some((e) => e.textContent === t), book.title, { timeout: 8000 }).catch(() => {});
    const g = await pageGroups(p);
    const cont = g.find((x) => x.title === "Continue");
    chk(!!cont && g.map((x) => x.title).join() === "Continue,Start,Places" && cont.rows[0].title === book.title && cont.rows[0].sub === `Continue · ${book.author}` && cont.rows[0].href === `/library/${encodeURIComponent(book.slug)}/` && cont.rows[1].title === "Next lesson" && cont.rows[1].sub === lessonName(order[1]), "I. a seeded profile sees Continue with the book's real title and the next lesson", JSON.stringify(cont));
    await ctx.close();
  }
  {
    /* Recent: a result opened from the page is recorded; Clear empties it. */
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, "I recent");
    await p.goto(B + "/search/?q=privacy%20policy", { waitUntil: "load" });
    await p.waitForSelector('.search-group[data-kind="Page"] a.search-result', { timeout: 15000 });
    const first = await p.evaluate(() => { const a = document.querySelector('.search-group[data-kind="Page"] a.search-result'); return { title: a.querySelector(".search-result__title").textContent, href: a.getAttribute("href") }; });
    await Promise.all([p.waitForURL((u) => u.pathname + u.search + u.hash === first.href || u.pathname === first.href.split("?")[0].split("#")[0], { timeout: 8000 }).catch(() => {}), p.click('.search-group[data-kind="Page"] a.search-result')]);
    await p.waitForLoadState("load");
    const kept = await p.evaluate(() => JSON.parse(localStorage.getItem("gt:search-recent") || "[]"));
    chk(kept.length === 1 && kept[0].url === first.href && kept[0].title === first.title, "I. a result opened from the page is recorded in Recent", JSON.stringify({ first, kept }));
    await openEmpty(p);
    let g = await pageGroups(p);
    const rec = g.find((x) => x.title === "Recent");
    chk(!!rec && rec.rows.length === 2 && rec.rows[0].title === first.title && rec.rows[0].href === first.href && rec.rows[1].tag === "BUTTON" && rec.rows[1].title === "Clear recent searches", "I. Recent lists what was opened from the page, then the button Clear recent searches", JSON.stringify(rec));
    await p.click("#search-page-results button.site-search__row--cmd");
    await p.waitForTimeout(300);
    g = await pageGroups(p);
    const left = await p.evaluate(() => ({ key: localStorage.getItem("gt:search-recent"), focus: document.activeElement.id }));
    chk(!g.some((x) => x.title === "Recent") && !left.key && left.focus === "search-page-input", "I. Clear recent searches empties the list and the group, focus in the field", JSON.stringify({ left, groups: g.map((x) => x.title) }));
    /* With Recent off nothing is recorded. */
    await p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); await m.writePreference("recentSearches", false); });
    await p.goto(B + "/search/?q=privacy%20policy", { waitUntil: "load" });
    await p.waitForSelector('.search-group[data-kind="Page"] a.search-result', { timeout: 15000 });
    await Promise.all([p.waitForLoadState("load").catch(() => {}), p.click('.search-group[data-kind="Page"] a.search-result')]);
    await p.waitForTimeout(600);
    chk(await p.evaluate(() => localStorage.getItem("gt:search-recent")) === null, "I. with Recent searches off a result opened from the page is not recorded");
    await ctx.close();
  }
  {
    /* No results. */
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, "I none");
    await p.goto(B + "/search/?q=zzqxv", { waitUntil: "load" });
    await p.waitForSelector(".search-nothing", { timeout: 15000 }).catch(() => {});
    const n = await p.evaluate(() => ({ sentence: (document.querySelector(".search-nothing .search-page__empty") || {}).textContent, rows: [...document.querySelectorAll(".search-nothing .site-search__row")].map((o) => ({ tag: o.tagName, title: o.querySelector(".site-search__title").textContent, sub: (o.querySelector(".site-search__sub") || {}).textContent, href: o.getAttribute("href") })), heading: (document.querySelector(".search-nothing h2") || {}).textContent, summary: document.getElementById("search-page-summary").textContent }));
    chk(n.sentence === "Nothing matches “zzqxv”." && n.heading === "Try", "I. no results: the sentence says Nothing matches with the query in curly quotes, and the group Try follows", JSON.stringify(n));
    const want = ["Sitemap", ...(ASK ? ["Ask the guide"] : []), "Contact"];
    chk(JSON.stringify(n.rows.map((r) => r.title)) === JSON.stringify(want) && n.rows[0].tag === "A" && n.rows[0].href === "/sitemap/" && n.rows.at(-1).tag === "A" && n.rows.at(-1).href === "/contact/" && (!ASK || (n.rows[1].tag === "BUTTON" && n.rows[1].sub === "About “zzqxv”")), `I. Try: ${want.join(", ")} (Ask the guide, a button, only in the build with accounts)`, JSON.stringify(n.rows));
    if (ASK) {
      await p.click(".search-nothing button.site-search__row");
      await p.waitForFunction(() => !!document.querySelector(".help-panel__input") && document.querySelector(".help-panel__input").value !== "", null, { timeout: 8000 }).catch(() => {});
      const gd = await p.evaluate(() => ({ value: (document.querySelector(".help-panel__input") || {}).value, turns: document.querySelectorAll(".help-panel__log > *").length }));
      chk(gd.value === "zzqxv" && gd.turns === 0, "I. Ask the guide opens the box with the words in its field, not sent", JSON.stringify(gd));
    }
    await ctx.close();
  }
  {
    /* Show all pressed before the texts arrive stays open when they do. */
    const ctx = await desk();
    const p = await ctx.newPage(); watch(p, "I show all");
    await p.goto(B + "/search/", { waitUntil: "load" });
    await p.waitForSelector("#search-page-results .search-panel__group", { timeout: 8000 });
    await p.evaluate(() => {
      window.__pressed = null;
      const out = document.getElementById("search-page-results");
      new MutationObserver((_, o) => {
        const b = out.querySelector('.search-group[data-kind="Page"] .search-group__more');
        if (!b) return;
        o.disconnect();
        const g = b.closest(".search-group");
        b.click();
        window.__pressed = { count: Number(g.querySelector(".search-group__count").textContent), n: g.querySelectorAll(".search-result").length, texts: !!out.querySelector('.search-group[data-kind="Quote"]') };
      }).observe(out, { childList: true, subtree: true });
    });
    await p.fill("#search-page-input", "key");
    await p.waitForSelector('.search-group[data-kind="Quote"], .search-group[data-kind="Book"], .search-group[data-kind="Poem"]', { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const g = document.querySelector('.search-group[data-kind="Page"]'); return { pressed: window.__pressed, n: g ? g.querySelectorAll(".search-result").length : -1, more: g ? !!g.querySelector(".search-group__more") : null, texts: document.querySelectorAll(".search-group").length }; });
    chk(!!r.pressed && !r.pressed.texts && r.pressed.count > 50 && r.n === r.pressed.count && !r.more && r.texts >= 2, "I. Show all pressed at once after typing three letters is still open after the texts arrive", JSON.stringify(r));
    await ctx.close();
  }
  {
    /* One line, nothing cut, 44 px, no sideways scroll, in both widths. */
    const measure = (p) => p.evaluate(() => {
      const out = document.getElementById("search-page-results");
      const vis = (e) => e.getClientRects().length > 0;
      const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top / 6))).size; };
      const wrapped = [];
      for (const e of out.querySelectorAll(".search-panel__title")) if (vis(e) && lines(e) > 1) wrapped.push(e.textContent);
      for (const g of out.querySelectorAll(".search-panel__group")) {
        const name = g.querySelector("h2").textContent;
        g.querySelectorAll(".site-search__row").forEach((o) => {
          const t = o.querySelector(".site-search__title");
          const own = name === "Recent" || (name === "Continue" && /^\/(library|poetry|parables)\//.test(o.getAttribute("href") || ""));
          if (!own && lines(t) > 1) wrapped.push(t.textContent);
        });
      }
      const cut = [];
      for (const e of out.querySelectorAll("*")) {
        const s = getComputedStyle(e);
        if (s.textOverflow === "ellipsis") cut.push("ellipsis " + e.className);
        if (e.matches(".site-search__row, .site-search__text, .site-search__title, .site-search__sub, .search-panel__title") && vis(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && s.overflow !== "visible") cut.push("clip " + e.className);
      }
      const small = [...out.querySelectorAll(".search-panel a, .search-panel button, .search-nothing a, .search-nothing button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map((e) => e.className + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height));
      const panel = out.querySelector(".search-panel");
      return { wrapped, cut, small, side: document.documentElement.scrollWidth - document.documentElement.clientWidth, cols: panel ? getComputedStyle(panel).gridTemplateColumns.split(" ").length : 0, rows: out.querySelectorAll(".site-search__row").length };
    });
    for (const [label, mk, cols] of [["1440", () => desk(), 2], ["390", () => phone(), 1]]) {
      for (const seeded of [false, true]) {
        const ctx = await mk();
        const p = await ctx.newPage(); watch(p, `I one line ${label}`);
        await p.goto(B + "/privacy/", { waitUntil: "load" });
        if (seeded) await seedProfile(p, { resume: { [`b:${book.slug}:0:p1`]: { at: nowIso(), offset: 120, len: 4000 } }, passed: { [order[0]]: { wpm: 30, acc: 96, at: nowIso() } } });
        await openEmpty(p);
        await p.waitForFunction(() => !document.querySelector("#search-page-results .site-search__sub:empty"), null, { timeout: 8000 }).catch(() => {});
        const m = await measure(p);
        chk(m.rows > 0 && m.wrapped.length === 0 && m.cut.length === 0 && m.small.length === 0 && m.side <= 0 && m.cols === cols, `I. ${label}, the empty page (${seeded ? "seeded" : "new visitor"}): one line each, nothing cut, every link and button 44 px, no sideways scroll, ${cols} column${cols > 1 ? "s" : ""}`, JSON.stringify(m));
        await ctx.close();
      }
    }
  }
}

/* ---------------------------------------------------------------- L */
console.log("\nL. groups");
{
  const ctx = await desk();
  const p = await ctx.newPage(); watch(p, "L");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate(() => window.openSearch());
  const read = () => p.evaluate(() => {
    const gs = [...document.querySelectorAll("#site-search [role=group]")];
    return {
      groups: gs.map((g) => ({ title: (document.getElementById(g.getAttribute("aria-labelledby")) || {}).textContent, n: g.querySelectorAll("[role=option]").length })),
      total: document.querySelectorAll("#site-search [role=option]").length,
      outside: [...document.querySelectorAll("#site-search [role=option]")].filter((o) => !o.closest("[role=group]")).length,
      first: document.querySelector("#site-search [role=option]")?.getAttribute("aria-selected"),
      active: document.querySelector(".site-search__input").getAttribute("aria-activedescendant"),
      selected: [...document.querySelectorAll("#site-search [aria-selected=true]")].map((o) => o.id),
    };
  });
  for (const q of ["quote", "dark", "home row", "the"]) {
    await p.fill(".site-search__input", q);
    await p.waitForTimeout(1600);
    const r = await read();
    const names = r.groups.map((g) => g.title);
    const fixedOrder = ["Actions", "Settings", "Pages", "Guide", "Lessons", "Library", "Games", "Dictionary"];
    chk(r.groups.length > 0 && r.groups.every((g) => g.title && g.n >= 1 && g.n <= 3) && r.total <= 12 && r.outside === 0 && names.every((n) => fixedOrder.includes(n)), `L. "${q}": groups named by their titles, at most 3 options each and 12 in all`, JSON.stringify(r.groups));
    chk(r.first === "true" && r.active === "site-search-opt-0" && r.selected.length === 1, `L. "${q}": the first option of the first group is the selected one`, JSON.stringify({ active: r.active, selected: r.selected }));
  }
  await p.fill(".site-search__input", "quote");
  await p.waitForTimeout(1400);
  const act = () => p.evaluate(() => document.querySelector(".site-search__input").getAttribute("aria-activedescendant"));
  const total = (await read()).total;
  await p.keyboard.press("Home");
  const caret = await p.evaluate(() => document.querySelector(".site-search__input").selectionStart);
  chk(caret === 0 && (await act()) === "site-search-opt-0", "L. Home, before a row is chosen, moves the text cursor and not the list", caret);
  await p.keyboard.press("End");
  const caret2 = await p.evaluate(() => document.querySelector(".site-search__input").selectionStart);
  chk(caret2 === 5 && (await act()) === "site-search-opt-0", "L. and so does End", caret2);
  await p.keyboard.press("ArrowDown");
  chk((await act()) === "site-search-opt-1", "L. Down goes to the next row, across groups", await act());
  await p.keyboard.press("End");
  chk((await act()) === `site-search-opt-${total - 1}`, "L. End, with a row chosen, goes to the last row", await act());
  await p.keyboard.press("ArrowDown");
  chk((await act()) === "site-search-opt-0", "L. Down from the last wraps to the first", await act());
  await p.keyboard.press("ArrowUp");
  chk((await act()) === `site-search-opt-${total - 1}`, "L. Up from the first wraps to the last", await act());
  await p.keyboard.press("Home");
  chk((await act()) === "site-search-opt-0", "L. Home goes to the first row", await act());
  /* Left and Right, before typing, at 1440. */
  await p.fill(".site-search__input", "");
  await p.waitForTimeout(400);
  await p.keyboard.press("ArrowRight");
  const col = () => p.evaluate(() => { const o = document.querySelector("#site-search [aria-selected=true]"); return o ? { col: o.dataset.col, title: o.querySelector(".site-search__title").textContent } : null; });
  const right = await col();
  await p.keyboard.press("ArrowLeft");
  const left = await col();
  chk(right && right.col === "1" && left && left.col === "0", "L. at 1440 Right goes to the right column and Left back to the left, before typing", JSON.stringify({ right, left }));
  await p.keyboard.press("End");
  const end = await act();
  await p.keyboard.press("Home");
  chk(end === `site-search-opt-${(await p.evaluate(() => document.querySelectorAll("#site-search [role=option]").length)) - 1}` && (await act()) === "site-search-opt-0", "L. Home and End go to the first and last row of the empty panel");
  await ctx.close();
  const ph = await phone();
  const q = await ph.newPage(); watch(q, "L 390");
  await q.goto(B + "/privacy/", { waitUntil: "load" });
  await q.evaluate(() => window.openSearch());
  await q.waitForSelector("#site-search [role=group]");
  await q.waitForTimeout(500);
  await q.keyboard.press("ArrowRight");
  await q.keyboard.press("ArrowLeft");
  const none = await q.evaluate(() => ({ sel: document.querySelectorAll("#site-search [aria-selected=true]").length, cols: getComputedStyle(document.querySelector(".site-search__cols")).display }));
  chk(none.sel === 0 && none.cols === "block", "L. at 390 the panel is one column and Left and Right do nothing", JSON.stringify(none));
  await ph.close();
}

/* ---------------------------------------------------------------- O */
console.log("\nO. one line");
{
  const measure = (p) => p.evaluate(() => {
    const d = document.getElementById("site-search");
    const vis = (e) => e.getClientRects().length > 0 && !e.closest("[hidden]");
    const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top / 6))).size; };
    const wrapped = [];
    for (const e of d.querySelectorAll(".site-search__group-title, .site-search__close, .site-search__see-all")) if (vis(e) && lines(e) > 1) wrapped.push(e.textContent);
    for (const g of d.querySelectorAll("[role=group]")) {
      const name = document.getElementById(g.getAttribute("aria-labelledby")).textContent;
      /* A text's own title, and a setting's own name (a choice such as "Random picture after each run: A dark picture"), are names: they wrap onto another line and are never cut. */
      if (name === "Library" || name === "Dictionary" || name === "Recent" || name === "Actions" || name === "Settings") continue;
      g.querySelectorAll("[role=option]").forEach((o, i) => {
        const t = o.querySelector(".site-search__title");
        const own = name === "Continue" && /^\/(library|poetry|parables)\//.test(o.getAttribute("href") || "");
        if (!own && vis(t) && lines(t) > 1) wrapped.push(t.textContent);
      });
    }
    const cut = [];
    for (const e of d.querySelectorAll("*")) {
      const s = getComputedStyle(e);
      if (s.textOverflow === "ellipsis") cut.push("ellipsis " + e.className);
      if (e.matches(".site-search__row, .site-search__text, .site-search__title, .site-search__sub, .site-search__group-title, .site-search__close") && vis(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && s.overflow !== "visible") cut.push("clip " + e.className);
    }
    const small = [...d.querySelectorAll("[role=option], button, .site-search__see-all")].filter((e) => vis(e)).filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map((e) => e.className + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height));
    const res = d.querySelector(".site-search__results");
    return { wrapped, cut, small, side: document.documentElement.scrollWidth - document.documentElement.clientWidth, inner: res.scrollWidth - res.clientWidth, rows: d.querySelectorAll("[role=option]").length };
  });
  for (const [label, mk] of [["1440", () => desk()], ["390", () => phone()]]) {
    for (const seeded of [false, true]) {
      const ctx = await mk();
      const p = await ctx.newPage(); watch(p, `O ${label}`);
      await p.goto(B + "/privacy/", { waitUntil: "load" });
      if (seeded) await seedProfile(p, { resume: { [`b:${book.slug}:0:p1`]: { at: nowIso(), offset: 120, len: 4000 } }, passed: { [order[0]]: { wpm: 30, acc: 96, at: nowIso() } } });
      await p.evaluate(() => window.openSearch());
      await p.waitForSelector("#site-search [role=group]");
      await p.waitForFunction(() => !document.querySelector("#site-search .site-search__sub:empty"), null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(500);
      let m = await measure(p);
      chk(m.wrapped.length === 0 && m.cut.length === 0 && m.small.length === 0 && m.side <= 0 && m.inner <= 0, `O. ${label}, the empty panel (${seeded ? "seeded" : "new visitor"}): one line each, nothing cut, every option 44 px, no sideways scroll`, JSON.stringify(m));
      const qs = seeded ? [] : ["quote", "dark", "home row", "zzqxv"];
      for (const q of qs) {
        await p.fill(".site-search__input", q);
        if (q === "zzqxv") await p.waitForFunction(() => /^Nothing matches/.test(document.querySelector("#site-search .site-search__none").textContent), null, { timeout: 15000 }).catch(() => {});
        else await p.waitForTimeout(1600);
        m = await measure(p);
        chk(m.rows > 0 && m.wrapped.length === 0 && m.cut.length === 0 && m.small.length === 0 && m.side <= 0 && m.inner <= 0, `O. ${label}, "${q}": one line each, nothing cut, every option 44 px, no sideways scroll`, JSON.stringify(m));
      }
      await ctx.close();
    }
  }
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
