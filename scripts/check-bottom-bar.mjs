#!/usr/bin/env node
/* The bottom bar on phones, your picture's menu there, and the header while a
   test runs (plans/quiet.md, decisions 5 and 6, N4, N5 and N7;
   plans/navigation.md, section 7; the owner's decisions 9, 36 and 40
   of 31 October in plans/app.md).

   What must hold:
     A. Where it shows. On phones in portrait (390x844, 360x740) the bar
        is there with its tabs, icons alone, named for a screen reader: Practice, Compete (with accounts), Library,
        Play and Learn (the owner's order of November 28, 2026, release 188; release 125, the owner's decisions of
        22 November 2026: You's links went into the phone menu, and Play
        and Compete are two tabs); each is a plain link to its section's
        page, at least 48 by 48 (keys, Release 712; 56 before), and the tabs share the width. Since
        release 400 (the owner, December 10, 2026) there is a fifth tab,
        You, a button that opens the menu, and the bar is a capsule inset
        from the window's sides, so the tabs share the bar's inner width.
        It is never
        there at 768 px and wider (768x1024, 1024x768, 1440x900), in
        landscape (844x390, 740x360, 667x375, 568x320) or at 400% zoom
        (320x256). With the bar showing, the header's tools are Search, a
        44 px button named Search, and with accounts Ask the guide, and
        your picture is the bar's last tab, a button named You that opens
        your menu (release 400; before it, your picture was the header's
        one tool from release 200). Without the bar under 768 px the
        header's tools are Ask the guide (with accounts) and your picture
        (the owner's design of November 28, 2026); Menu, the Settings gear
        and Sign in are in that menu. From
        768 px the header also holds the sections (Play and, with
        accounts, Compete among them).
     B. The current tab. The right one is marked on a sample of
        addresses, "page" on the section's own page (/menu/learn/) and
        "true" on every other page of the section; pages about the site
        mark none, and nor does an old group page's address (release 125:
        it redirects to its section's page). Pages of yours (Stats,
        Settings, Highlights, and with accounts Teams and Camps) mark the
        You tab (release 400). The games mark Play since
        release 119 (Learn's from 1 November until then). With accounts
        on, the leaderboards, a ranked run, the weekly hour and your
        rival mark Compete, groups and teams Learn (release 125), and the
        site totals Library (release 76, N.1); letter and adaptive
        practice mark Learn (N.2).
     C. When it steps aside, at once: a focused text field (the typing
        input, a form field), a visual viewport under 80% of the window
        (a phone keyboard), a run in progress (and it stays away if the
        text loses focus mid-run), the tap-to-type keyboard, an open
        dialog (your picture's menu, search), and printing. It comes back
        with a short slide, and with none when reduced motion is asked.
     D. Living with it. The page's last line can be scrolled clear of
        it; the toast lifts above it; the back-to-top button gives way;
        no unread dot or inbox line is left since the inbox went (8
        November 2026); its CSS pads
        the bottom by env(safe-area-inset-bottom) (read from the
        stylesheet: a headless browser has no inset).
     E. Pressing a tab goes to its section's page, from anywhere in the
        section; on that page it scrolls to the top. The You tab (your
        picture on a phone without the bar) opens its menu, says it is
        expanded while it is open, and gets focus back on close.
     F. The header while typing (the owner's request of 1 November
        2026: it never moves as a run begins; and of 17 November 2026,
        release 80, H.3: from 768 px it fades with the test bar). At
        1440x900 it and the test bar, which is in the page, fade by
        opacity alone at the first key and come back together on a
        mouse move and when the run ends, and the text never moves. On a 390x844 phone the test bar is in the
        header's row; tapping the text and typing moves neither the
        header nor the text, and the bar stays in its place, in the
        header, which goes faint while the run goes (the Apple way,
        family H) and is whole again when it ends.
     G. The run mark is shared: a game sets body[data-running] while it
        runs, which hides the bar, and clears it when it ends.
     H. No tab opens a sheet (decision 6). The page holds no sheet for a
        tab; a press on Library opens /menu/library/, where the tab is
        the current page, and one Back returns; a press before the
        page's script has run does the same. A history entry left by an
        old sheet ({ gtSheet }) is ignored, with no error.
     I. Your picture's menu on a phone (release 200; it took the phone
        menu's place): one modal dialog named You, focus on the dialog.
        It holds You's groups (Progress, People with accounts, Gear; Yours, People and Gear until release 367),
        and, signed out with accounts, Sign in in its card; every
        row at least 48 px. In its Sound window Sound turns every sound
        off and on again with one press each, the sounds chosen kept;
        turned on with none chosen it chooses Click. Dark in its
        Settings window changes the theme. Where the bar does not show
        (740x360) it lists the sections first, each to its section's
        page; with the bar they are not shown. Typing in its search
        field opens the search in its place.
     J. The keys answer at once (December 23, 2026). A key is wholly down
        in the first frame after the finger lands, and stays so at least
        80 ms however quick the tap; it lights in that same frame, and
        the old one goes out, and both hold until the page is there;
        a finger that slides off, or a touch the browser takes for a
        scroll, lets it up and opens nothing; nothing opens before the
        finger lifts; You goes down and opens its menu; Back gives a kept
        page its own key again; Enter and Space do as a finger does; and
        less motion means no transition.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-bottom-bar.mjs
   (npm run bottom-bar; run with the same GT_ACCOUNTS as the build) */
import { ownKeyboard } from "./lib/own-keyboard.mjs";
import { GAME_SOUNDS } from "../src/assets/js/games/sounds-on.js";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { settled, engineReady } from "./lib/settled.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";
import { blankScript } from "./lib/hold-script.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 240) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
});

const site = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default;
const ACCOUNTS = site.accounts.enabled;
/* Ask the guide's button, while the guide is shown (src/_data/site.js,
   help; put away on December 15, 2026): with it put away, the header's
   tools are checked without it, so the button must be absent. */
const GUIDE = !!(site.help && site.help.on);
const browser = await chromium.launch();
const errors = [];
const phoneCtx = (w = 390, h = 844, extra = {}) => browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block", ...extra });
const barState = (p) => p.evaluate(() => {
  const bar = document.getElementById("tab-bar");
  if (!bar) return { exists: false, shown: false };
  const r = bar.getBoundingClientRect();
  const cs = getComputedStyle(bar);
  return { exists: true, shown: cs.display !== "none" && r.height > 0, hide: bar.dataset.hide || "", top: r.top, height: r.height };
});
/* Wait for the state a check is about to read, in place of a fixed
   wait (task/faster-gates); the check still reads and judges it. A check
   that holds that something stays as it was keeps its timer, or waits
   for the page to stop moving (settled) at least as long as before. */
const until = (p, fn, arg) => p.waitForFunction(fn, arg, { timeout: 8000 }).catch(() => {});
const barIs = (p, shown, hide = null) => until(p, ([shown, hide]) => {
  const bar = document.getElementById("tab-bar");
  if (!bar) return false;
  const on = getComputedStyle(bar).display !== "none" && bar.getBoundingClientRect().height > 0;
  return on === shown && (!hide || new RegExp(hide).test(bar.dataset.hide || ""));
}, [shown, hide]);
const watch = (p, label) => p.on("pageerror", (e) => errors.push(`${label}: ${String(e).slice(0, 160)}`));

/* ---------------------------------------------------------------- A */
console.log("\nA. where the bar shows");
for (const [w, h] of [[390, 844], [360, 740]]) {
  const ctx = await phoneCtx(w, h);
  const p = await ctx.newPage(); watch(p, `${w}x${h}`);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const st = await barState(p);
  const tabs = await p.$$eval("#tab-bar .tab-bar__tab", (els) => els.map((t) => {
    const r = t.getBoundingClientRect();
    return { label: t.querySelector(".tab-bar__label").textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), tag: t.tagName, href: t.getAttribute("href") };
  }));
  chk(st.shown, `${w}x${h}: the bar shows on a phone in portrait`);
  /* The owner's order, November 28, 2026 (release 188): Practice, Compete
  (with accounts), Library, Play, Learn. Since release 385 (the owner,
  December 10, 2026) Compete stands where Play stood with accounts and
  holds the games, so there is no Play tab there; without accounts Play
  stays. Four tabs in either build. */
  const NAMES = ACCOUNTS ? "Practice,Compete,Library,Learn" : "Practice,Library,Play,Learn";
  /* Each tab opens its section's page: /menu/<section>/, and for Play
     Games itself, which is Play's page since release 375
     (plans/menu-overhaul.md, section 10). */
  const HREFS = NAMES.split(",").map((n) => (n === "Play" ? "/games/" : `/menu/${n.toLowerCase()}/`)).join();
  /* Release 400: five tabs, the four sections and You last. */
  chk(tabs.map((t) => t.label).join() === NAMES + ",You", `${w}x${h}: five tabs with their names (${ACCOUNTS ? "Compete where Play stood" : "Play among them"}), and You last (release 400)`, tabs.map((t) => t.label).join(", "));
  /* The bar is a plate of keys inset from the window (release 400): the tabs
     share its inner width, not the window's. Measured, not assumed. */
  const inner = await p.evaluate(() => { const b = document.getElementById("tab-bar"), cs = getComputedStyle(b), r = b.getBoundingClientRect(); return { w: r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth), gap: parseFloat(cs.columnGap) || 0, left: Math.round(r.left), right: Math.round(innerWidth - r.right), tabs: b.dataset.tabs }; });
  chk(tabs.every((t) => t.w >= 48 && t.h >= 48) && Math.max(...tabs.map((t) => t.w)) - Math.min(...tabs.map((t) => t.w)) <= 1 && tabs.reduce((a, t) => a + t.w, 0) >= inner.w - inner.gap * (tabs.length - 1) - tabs.length && tabs.reduce((a, t) => a + t.w, 0) <= inner.w + 1 && inner.tabs === "5", `${w}x${h}: every tab is at least 48 by 48, and they share the bar's inner width (Release 712)`, tabs.map((t) => `${t.w}x${t.h}`).join(" ") + " " + JSON.stringify(inner));
  /* Icons alone (the owner, December 23, 2026): no word is drawn, each
     icon stands inside its key, and each key still says its name. */
  const bare = await p.evaluate(() => [...document.querySelectorAll("#tab-bar .tab-bar__tab")].map((t) => {
    const l = t.querySelector(".tab-bar__label").getBoundingClientRect(), k = t.getBoundingClientRect();
    const pic = [...t.querySelectorAll(".tab-bar__icon svg, .tab-bar__icon .you-disc")].map((e) => e.getBoundingClientRect()).find((b) => b.width > 0);
    return { drawn: l.width > 1.5 || l.height > 1.5, icon: pic ? Math.round(pic.width) : 0, inside: !!pic && pic.left >= k.left && pic.right <= k.right && pic.top >= k.top && pic.bottom <= k.bottom, mid: !!pic && Math.abs((pic.left + pic.right) / 2 - (k.left + k.right) / 2) <= 1 && Math.abs((pic.top + pic.bottom) / 2 - (k.top + k.bottom) / 2) <= 1 };
  }));
  chk(bare.every((t) => !t.drawn && t.icon >= 26 && t.inside && t.mid), `${w}x${h}: icons alone, each at least 26 px and in the middle of its key`, JSON.stringify(bare));
  const said = [];
  for (const n of [...NAMES.split(","), "You"]) if (await p.locator("#tab-bar").getByRole(n === "You" ? "button" : "link", { name: n, exact: true }).count() !== 1) said.push(n);
  chk(said.length === 0, `${w}x${h}: a screen reader hears each key's name`, said.join(", "));
  const youTab = await p.evaluate(() => { const t = document.getElementById("you-tab"); return t && { tag: t.tagName, last: t === document.querySelector("#tab-bar .tab-bar__tab:last-child"), popup: t.getAttribute("aria-haspopup"), controls: t.getAttribute("aria-controls"), exp: t.getAttribute("aria-expanded"), data: t.dataset.tab, name: t.querySelector(".tab-bar__label").textContent.trim() }; });
  chk(tabs.slice(0, 4).every((t) => t.tag === "A") && tabs.slice(0, 4).map((t) => t.href).join() === HREFS && !!youTab && youTab.tag === "BUTTON" && youTab.last && youTab.popup === "dialog" && youTab.controls === "picture-menu" && youTab.exp === "false" && youTab.data === "you" && youTab.name === "You", `${w}x${h}: the first four tabs are plain links to their sections' pages, and the fifth is the You button (release 400)`, tabs.map((t) => `${t.tag} ${t.href}`).join(", ") + " " + JSON.stringify(youTab));
  const landmark = await p.evaluate(() => { const b = document.getElementById("tab-bar"); return b.tagName === "NAV" && b.getAttribute("aria-label") === "Primary"; });
  chk(landmark, `${w}x${h}: it is the Primary navigation landmark`);
  /* Release 400 (the owner, December 10, 2026): with the bar showing, the
     header's tools are Search, a 44 px icon button named Search, and with
     accounts Ask the guide; your picture is not shown there (it is in
     the page, hidden) and is the bar's last tab, You. Menu, the gear and
     Sign in are still gone from the header (release 200). */
  const pic = await p.evaluate((GUIDE) => {
    const b = document.getElementById("section-button-you");
    const r = b.getBoundingClientRect();
    const tools = [...b.closest(".site-header__tools").children].filter((c) => c.getClientRects().length > 0);
    const s = document.getElementById("header-search");
    const sr = s.getBoundingClientRect();
    /* With accounts, Ask the guide stands after Search (release 400). */
    return { w: Math.round(sr.width), h: Math.round(sr.height), only: tools.map((c) => c.id).join() === (GUIDE ? "header-search,header-guide" : "header-search"), name: s.getAttribute("aria-label"), tag: s.tagName, picShown: b.getClientRects().length > 0, picInPage: !!b,
      gone: ["header-menu", "header-you", "header-settings", "header-signin"].filter((id) => { const e = document.getElementById(id); return e && e.closest(".site-header"); }), wide: document.documentElement.scrollWidth > window.innerWidth };
  }, GUIDE);
  chk(pic.w >= 44 && pic.h >= 44 && pic.only && pic.name === "Search" && pic.tag === "BUTTON" && !pic.picShown && pic.picInPage && pic.gone.length === 0 && !pic.wide, `${w}x${h}: the header's tools are Search, a 44 px button named Search${GUIDE ? ", and Ask the guide" : ""}, your picture is not shown there (it is the You tab), and the page does not scroll sideways (release 400)`, JSON.stringify(pic));
  await ctx.close();
}
for (const [w, h, touch] of [[768, 1024, true], [1024, 768, false], [1440, 900, false], [844, 390, true], [740, 360, true], [667, 375, true], [568, 320, true], [320, 256, true]]) {
  const ctx = touch ? await phoneCtx(w, h) : await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  const p = await ctx.newPage(); watch(p, `${w}x${h}`);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const st = await barState(p);
  chk(!st.shown, `${w}x${h}: no bar`);
  if (w < 768) {
    const tools = await p.evaluate(() => [...document.querySelectorAll(".site-header__tools > *")].filter((c) => c.getClientRects().length > 0).map((c) => c.id));
    chk(tools.join() === (GUIDE ? "header-guide,section-button-you" : "section-button-you"), `${w}x${h}: the header's tools are ${GUIDE ? "Ask the guide, then your picture" : "your picture alone"}`, JSON.stringify(tools));
  } else {
    const sections = await p.evaluate(() => [...document.querySelectorAll("[data-section-button]")].filter((b) => b.offsetParent !== null).length);
    chk(sections === 4, `${w}x${h}: the header holds the four sections, ${ACCOUNTS ? "Compete among them and no Play (release 385)" : "Play among them"}`, sections);
    /* From 768 px Search has a button before your picture (release 371). */
    const shownTools = await p.evaluate(() => [...document.querySelectorAll(".site-header__tools > *")].filter((c) => c.getClientRects().length > 0).map((c) => c.id));
    /* With accounts, Ask the guide between them (release 380). */
    chk(shownTools.join() === (GUIDE ? "header-search,header-guide,section-button-you" : "header-search,section-button-you"), `${w}x${h}: the header's tools are Search, ${GUIDE ? "Ask the guide, " : ""}then your picture`, JSON.stringify(shownTools));
    const fits = await p.evaluate(() => { const h = document.querySelector(".site-header__inner"), kids = [...h.querySelectorAll(".site-brand, .section-nav__button, .site-header__tools > *")].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect()); let over = 0; for (let i = 1; i < kids.length; i++) over = Math.max(over, kids[i - 1].right - kids[i].left); return { over: Math.round(over), wide: document.documentElement.scrollWidth - innerWidth }; });
    chk(fits.over <= 0 && fits.wide <= 0, `${w}x${h}: the mark, the sections, Search and your picture sit side by side with no overlap`, JSON.stringify(fits));
    const tools = await p.evaluate(() => ["section-button-you"].map((id) => {
      const e = document.getElementById(id);
      const r = e && e.getBoundingClientRect();
      /* "At the top right": the last of the header's tools, nothing after
         it in the header, which ends on the page's column (alignment,
         --frame-pad), not on the window's edge. */
      const tools = e && e.closest(".site-header__tools");
      const last = !!tools && [...tools.children].filter((c) => c.getClientRects().length > 0).pop().contains(e);
      return e && e.getClientRects().length > 0 ? { id, w: Math.round(r.width), h: Math.round(r.height), right: Math.round(document.documentElement.clientWidth - r.right), last, name: e.getAttribute("aria-label"), href: e.getAttribute("href"), icon: !!e.querySelector("svg.icon") } : { id, shown: false };
    }));
    const shown = await p.evaluate(() => [...document.querySelectorAll(".site-header__tools > *")].filter((c) => c.getClientRects().length > 0).length);
    chk(tools.every((t) => t.w >= 44 && t.h >= 44 && t.icon) && tools[0].name === "You" && tools[0].last && shown === (GUIDE ? 3 : 2),
      `${w}x${h}: your picture is a 44 px button at the top right, the last of the header's two tools, after Search (release 371; the only tool from release 200)`, JSON.stringify({ tools, shown }));
  }
  await ctx.close();
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the current tab");
{
  const books = readdirSync(resolve("_site/library"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const stories = readdirSync(resolve("_site/stories"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const GAMES_TAB = ACCOUNTS ? "compete" : "play";
  const SAMPLE = [
    ["/menu/practice/", "practice", "page"], ["/menu/learn/", "learn", "page"], ["/menu/library/", "library", "page"], ["/menu/you/", "you", "true"],
    ["/", "practice", "true"], ["/practice/", "practice", "true"], ["/endurance/", "practice", "true"], ["/dictation/", "practice", "true"], ["/practice/?mode=quote&quote=daily", "practice", "true"],
    /* The games mark Play, and Games is Play's page; with accounts they
       mark Compete, whose last group they are (release 385), and Games
       is a page of Compete's like any other. */
    ["/texts/", "practice", "true"], ["/texts/add/", "practice", "true"], ["/texts/text/", "practice", "true"], ["/games/", GAMES_TAB, ACCOUNTS ? "true" : "page"], ["/practice/race/", GAMES_TAB, "true"], ["/practice/storm/", GAMES_TAB, "true"], ["/practice/star-shooter/", GAMES_TAB, "true"], ["/practice/ciphers/", GAMES_TAB, "true"],
    ["/lessons/", "learn", "true"], ["/practice/?lesson=1", "learn", "true"], ["/drills/", "learn", "true"],
    ["/practice/?drill=home-row", "learn", "true"], ["/practice/?mode=letters", "learn", "true"], ["/practice/?mode=adaptive", "learn", "true"], ["/challenges/", "learn", "true"], ["/practice/?mode=time&duration=60&challenge=sprint", "learn", "true"],
    ["/library/", "library", "true"], [`/library/${books[0]}/`, "library", "true"], ["/quotes/", "library", "true"],
    ["/idioms/", "library", "true"], ["/parables/", "library", "true"], ["/wikipedia/", "library", "true"], ["/wordlists/", "library", "true"],
    ["/stories/", "library", "true"], [`/stories/${stories[0]}/`, "library", "true"],
    ["/speeches/", "library", "true"], ["/speeches/gettysburg-address/", "library", "true"],
    ["/poetry/", "library", "true"], ["/wordlists/en-1k/", "library", "true"],
    ["/first-lines/", "library", "true"],
    /* The Dictionary mode is the Library's since 22 November 2026. */
    ["/practice/?mode=dictionary", "library", "true"],
    /* The dictionary, A to Z (release 214). */
    ["/library/dictionary/", "library", "true"],
    ["/stats/", "you", "true"], ["/settings/", "you", "true"], ["/highlights/", "you", "true"],
    ["/guide/", null, null], [GUIDE_ALL, null, null], ["/privacy/", null, null],
  ];
  if (ACCOUNTS) SAMPLE.push(["/menu/compete/", "compete", "page"], ["/leaderboards/", "compete", "true"], ["/ranked/", "compete", "true"], ["/practice/?ranked=daily", "compete", "true"], ["/totals/", "library", "true"], ["/weekly-hour/", "compete", "true"], ["/teams/", "you", "true"], ["/camps/", "you", "true"] /* You's since 22 November 2026, and since release 400 they mark the You tab */, ["/you/rival/", "compete", "true"], ["/d/", "compete", "true"]);
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "B");
  const wrong = [];
  for (const [url, tab, kind] of SAMPLE) {
    await p.goto(B + url, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(150);
    const marks = await p.$$eval("#tab-bar .tab-bar__tab", (els) => els.filter((t) => t.hasAttribute("aria-current")).map((t) => [t.dataset.tab, t.getAttribute("aria-current")]));
    const ok = tab === null ? marks.length === 0 : marks.length === 1 && marks[0][0] === tab && marks[0][1] === kind;
    if (!ok) wrong.push(`${url} -> ${JSON.stringify(marks)}`);
  }
  chk(wrong.length === 0, `the right tab is marked on ${SAMPLE.length} addresses`, wrong.join(" | "));
  await p.goto(B + "/lessons/", { waitUntil: "load" });
  const cur = await p.evaluate(() => {
    const t = document.querySelector('#tab-bar [data-tab="learn"]');
    const o = document.querySelector('#tab-bar [data-tab="library"]');
    /* The current tab's key is held down and lit (Release 712). */
    const pill = (el) => getComputedStyle(el).backgroundColor;
    return { pill: pill(t), otherPill: pill(o), down: getComputedStyle(t).transform, otherDown: getComputedStyle(o).transform };
  });
  chk(cur.pill !== cur.otherPill && cur.down !== cur.otherDown, "the current tab is a key held down and lit, not known by color alone (Release 712)", JSON.stringify(cur));
  await ctx.close();
}

/* ---------------------------------------------------------------- C */
console.log("\nC. when it steps aside");
{
  /* A visual viewport the test can shrink, standing in for a phone
     keyboard (a headless browser opens none). */
  const ctx = await phoneCtx();
  await ctx.addInitScript(() => {
    const real = window.visualViewport;
    const fake = new EventTarget();
    window.__vvH = null;
    Object.defineProperty(fake, "height", { get: () => (window.__vvH == null ? real.height : window.__vvH) });
    Object.defineProperty(fake, "scale", { get: () => 1 });
    Object.defineProperty(fake, "width", { get: () => real.width });
    Object.defineProperty(window, "visualViewport", { get: () => fake });
    window.__setVV = (h) => { window.__vvH = h; fake.dispatchEvent(new Event("resize")); };
  });
  /* The device's own keyboard: with the site's the bar stands on the keys until a
     run begins (check-touch-keyboard, E). */
  await ownKeyboard(ctx, B);
  const p = await ctx.newPage(); watch(p, "C");
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  /* As below: the letters are drawn before the engine is up, and a key
     typed then starts no run (the first run of 23 November 2026). */
  await p.waitForFunction(() => window.__tt && typeof window.__tt.target === "string", null, { timeout: 15000 }).catch(() => {});
  chk((await barState(p)).shown, "before a run, the bar shows on the practice page");
  await p.focus("#tt-input");
  await barIs(p, false, "focus");
  let st = await barState(p);
  chk(!st.shown && /focus/.test(st.hide), "the typing input takes focus: the bar goes at once", JSON.stringify(st));
  await p.keyboard.type("the", { delay: 50 });
  const running = await p.evaluate(() => document.body.hasAttribute("data-running") && document.getElementById("tt-stage").dataset.state === "running");
  chk(running, "the first key marks a run in progress on <body>");
  /* Release 400: during a run the bar is gone, so your picture is back in
     the header and Search is not shown there. */
  const runHeader = await p.evaluate(() => { const shown = (id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }; return { pic: shown("section-button-you"), search: shown("header-search") }; });
  chk(runHeader.pic && !runHeader.search, "during a run your picture is back in the header and Search is not shown (release 400)", JSON.stringify(runHeader));
  await p.evaluate(() => document.getElementById("tt-input").blur());
  await until(p, () => !/focus/.test(document.getElementById("tab-bar").dataset.hide || ""));
  st = await barState(p);
  chk(!st.shown && /running/.test(st.hide) && !/focus/.test(st.hide), "with the keyboard closed mid-run, it stays away", JSON.stringify(st));
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  /* The characters can be drawn before the engine sets window.__tt. */
  await p.waitForFunction(() => window.__tt && typeof window.__tt.target === "string", null, { timeout: 15000 });
  const target = await p.evaluate(() => window.__tt && window.__tt.target);
  await p.focus("#tt-input");
  await p.keyboard.type(target, { delay: 15 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await until(p, () => !document.body.hasAttribute("data-running"));
  await barIs(p, true);
  st = await barState(p);
  chk(st.shown && !(await p.evaluate(() => document.body.hasAttribute("data-running"))), "the run ends: the mark is gone and the bar is back", JSON.stringify(st));

  // The contact page shows its fields once a choice is made (31 October 2026).
  await p.goto(B + "/contact/?about=problem", { waitUntil: "load" });
  const field = await p.$("main textarea:visible, main input[type=text]:visible, main input[type=email]:visible");
  if (field) {
    await field.focus();
    st = await barState(p);
    chk(!st.shown, "a form field on the contact page takes focus: the bar goes", JSON.stringify(st));
    await p.evaluate(() => document.activeElement.blur());
    await barIs(p, true);
    chk((await barState(p)).shown, "and comes back when it lets go");
  } else chk(false, "the contact page has a field to focus");

  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.evaluate(() => window.__setVV(window.innerHeight * 0.6));
  await barIs(p, false, "keyboard");
  st = await barState(p);
  chk(!st.shown && /keyboard/.test(st.hide), "the visual viewport shrinks under 80% of the window: the bar goes", JSON.stringify(st));
  await p.evaluate(() => window.__setVV(window.innerHeight * 0.9));
  await barIs(p, true);
  st = await barState(p);
  chk(st.shown, "at 90% it is back", JSON.stringify(st));
  const anim = await p.evaluate(() => { const b = document.getElementById("tab-bar"); return { returning: b.hasAttribute("data-returning"), name: getComputedStyle(b).animationName }; });
  chk(anim.returning && anim.name === "tab-bar-in", "it comes back with a short slide", JSON.stringify(anim));

  await p.evaluate(() => document.body.classList.add("has-vkbd"));
  await barIs(p, false, "vkbd");
  st = await barState(p);
  chk(!st.shown && /vkbd/.test(st.hide), "the tap-to-type keyboard is on: the bar goes", JSON.stringify(st));
  await p.evaluate(() => document.body.classList.remove("has-vkbd"));
  await barIs(p, true);

  /* Release 400: the You tab opens the menu on a phone with the bar. */
  await p.click("#you-tab");
  await barIs(p, false, "dialog");
  st = await barState(p);
  chk(!st.shown && /dialog/.test(st.hide), "the You tab opened your picture's menu: the bar is under it (release 400)", JSON.stringify(st));
  await p.keyboard.press("Escape");
  await barIs(p, true);
  await p.evaluate(() => window.openSearch());
  await barIs(p, false, "dialog");
  st = await barState(p);
  chk(!st.shown && /dialog/.test(st.hide), "search is open: the bar steps aside", JSON.stringify(st));
  await p.keyboard.press("Escape");
  await barIs(p, true);
  chk((await barState(p)).shown, "closed again, it is back");

  await p.emulateMedia({ media: "print" });
  st = await barState(p);
  chk(!st.shown, "printing: no bar on paper", JSON.stringify(st));
  await p.emulateMedia({ media: "screen" });
  await ctx.close();

  const rm = await phoneCtx(390, 844, { reducedMotion: "reduce" });
  const q = await rm.newPage();
  await q.goto(B + "/privacy/", { waitUntil: "load" });
  await q.focus(".tab-bar__tab");
  await q.evaluate(() => { const i = document.createElement("input"); i.id = "probe"; document.querySelector("main").prepend(i); i.focus(); });
  await q.evaluate(() => document.getElementById("probe").blur());
  await q.waitForTimeout(30);
  const still = await q.evaluate(() => { const b = document.getElementById("tab-bar"); return { returning: b.hasAttribute("data-returning"), name: getComputedStyle(b).animationName, shown: getComputedStyle(b).display !== "none" }; });
  chk(still.shown && still.name === "none", "with reduced motion it comes back with no slide", JSON.stringify(still));
  await rm.close();
}

/* ---------------------------------------------------------------- D */
console.log("\nD. living with it");
{
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "D");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const clear = await p.evaluate(async () => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 200));
    const bar = document.getElementById("tab-bar").getBoundingClientRect();
    /* The footer's last line: the release's plate, under the closing line
       (plans/footer.md). */
    const last = document.querySelector(".site-footer__stamp").getBoundingClientRect();
    const back = document.getElementById("back-to-top");
    return { lastBottom: Math.round(last.bottom), barTop: Math.round(bar.top), backShown: !!back && getComputedStyle(back).display !== "none" && !back.hidden };
  });
  chk(clear.lastBottom <= clear.barTop, "the page's last line scrolls clear of the bar", JSON.stringify(clear));
  chk(!clear.backShown, "the back-to-top button gives way to the bar", JSON.stringify(clear));
  const toast = await p.evaluate(async () => {
    const el = document.getElementById("toast");
    el.textContent = "Saved."; el.hidden = false; el.dataset.show = "true";
    await new Promise((r) => setTimeout(r, 400));
    return { bottom: Math.round(el.getBoundingClientRect().bottom), barTop: Math.round(document.getElementById("tab-bar").getBoundingClientRect().top) };
  });
  chk(toast.bottom <= toast.barTop, "the toast lifts above the bar", JSON.stringify(toast));
  const inset = await p.evaluate(async () => {
    const res = await fetch([...document.styleSheets].map((s) => s.href).find((h) => h && h.includes("global.css")));
    const css = await res.text();
    const rules = css.match(/\.tab-bar\{[^}]*\}/g) || [];
    /* Release 400: the bar floats above the inset (its bottom offset
       carries env(safe-area-inset-bottom)) and the page still pads by it
       plus the bar's clearance. */
    return rules.some((r) => /bottom:[^;}]*env\(safe-area-inset-bottom\)/.test(r)) && /padding-bottom:calc\(var\(--bar-clear\) \+ env\(safe-area-inset-bottom\)\)/.test(css);
  });
  chk(inset, "its CSS lifts the bar and pads the page by env(safe-area-inset-bottom) (release 400: the bar floats)");

  /* The inbox is gone (the owner's decision of 8 November 2026): no
     dot on Menu or on You, their plain names, and no line about
     announcements at the top of the phone menu, even for a profile older
     than every announcement there was. */
  await p.evaluate(() => {
    const ps = [{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, sessions: [] }];
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  });
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const dot = await p.evaluate(() => {
    const tab = document.getElementById("section-button-you");
    return { dots: document.querySelectorAll("[data-inbox-dot], .tab-bar__dot, .header-menu__dot, .header-tool__dot").length, name: tab.getAttribute("aria-label"), dates: document.getElementById("site-header").hasAttribute("data-inbox-dates") };
  });
  chk(dot.dots === 0 && !dot.dates && dot.name === "You", "no unread dot on your picture or anywhere, and it keeps its plain name", JSON.stringify(dot));
  await p.tap("#you-tab");
  await p.waitForSelector("#picture-menu[open]", { timeout: 4000 }).catch(() => {});
  const news = await p.evaluate(() => ({ line: !!document.querySelector("#picture-menu [data-inbox-news], #picture-menu .phone-menu__news"), inbox: !!document.querySelector('#picture-menu a[href="/inbox/"]') }));
  chk(!news.line && !news.inbox, "your picture's menu has no line about announcements and no Inbox", JSON.stringify(news));
  await p.evaluate(() => localStorage.clear());
  await ctx.close();
}

/* ---------------------------------------------------------------- E */
console.log("\nE. pressing a tab");
{
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "E");
  /* A tab is a link to its section's page, from anywhere in the section. */
  await p.goto(B + "/drills/", { waitUntil: "load" });
  await Promise.all([p.waitForURL(/\/menu\/learn\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#tab-bar [data-tab="learn"]')]);
  await p.waitForLoadState("load");
  const over = await p.evaluate(() => ({ url: location.pathname, page: document.body.dataset.page, panel: !!document.querySelector("#gt-panel[open]"), cur: document.querySelector('#tab-bar [data-tab="learn"]').getAttribute("aria-current") }));
  chk(over.url === "/menu/learn/" && over.page === "menu-learn" && !over.panel && over.cur === "page", "the Learn tab on a deeper page opens Learn's page, where it is the current page", JSON.stringify(over));
  /* On its own page a press goes to the top. Since release 119 every
     menu page fits a phone's screen (plans/quiet.md, standard 11), so
     this is a short phone, where Library's page is taller than it. */
  await p.setViewportSize({ width: 390, height: 560 });
  await p.goto(B + "/menu/library/", { waitUntil: "load" });
  await p.evaluate(() => window.scrollTo(0, 400));
  await p.waitForTimeout(100);
  const y0 = await p.evaluate(() => window.scrollY);
  const before = p.url();
  await p.tap('#tab-bar [data-tab="library"]');
  /* The scroll to the top is smooth, and slower on a busy machine. */
  await until(p, () => window.scrollY < 5);
  await settled(p, { still: 300 });
  const y = await p.evaluate(() => window.scrollY);
  chk(y0 > 20 && p.url() === before && y < 5, "on its own page it scrolls to the top instead", `${p.url()} y=${y0} -> ${y}`);
  await p.setViewportSize({ width: 390, height: 844 });
  /* Release 400: on a phone with the bar, the You tab is the button. */
  await p.tap("#you-tab");
  await until(p, () => document.getElementById("picture-menu").open && document.getElementById("you-tab").getAttribute("aria-expanded") === "true");
  const open = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, expanded: document.getElementById("you-tab").getAttribute("aria-expanded") }));
  chk(open.open && open.expanded === "true", "the You tab opens your picture's menu and says it is expanded while it is open (release 400)", JSON.stringify(open));
  await p.tap("[data-pm-close]");
  /* The dialog hands focus back as it closes (a frame or two late, as the
     bar is hidden while any dialog is open), and its close event (which
     says it is collapsed) follows a moment later: wait for both. */
  await until(p, () => !document.getElementById("picture-menu").open && document.activeElement.id === "you-tab" && document.getElementById("you-tab").getAttribute("aria-expanded") === "false");
  const closed = await p.evaluate(() => ({ open: document.getElementById("picture-menu").open, expanded: document.getElementById("you-tab").getAttribute("aria-expanded"), focus: document.activeElement.id }));
  chk(!closed.open && closed.expanded === "false" && closed.focus === "you-tab", "Close shuts it and focus is back on the You tab (release 400)", JSON.stringify(closed));
  await ctx.close();
}

/* ---------------------------------------------------------------- F */
console.log("\nF. the header while typing");
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage(); watch(p, "F desktop");
  const op = () => p.evaluate(() => Number(getComputedStyle(document.getElementById("site-header")).opacity));
  const barOp = () => p.evaluate(() => Number(getComputedStyle(document.getElementById("tt-bar")).opacity));
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(p);
  await until(p, () => Number(getComputedStyle(document.getElementById("site-header")).opacity) === 1);
  await settled(p, { still: 400 });
  chk(await op() === 1, "before a run the header is fully there");
  const top0 = await p.evaluate(() => Math.round(document.getElementById("tt-stage").getBoundingClientRect().top));
  await p.keyboard.type("the", { delay: 60 });
  chk(await p.evaluate(() => !document.querySelector(".site-header #tt-bar")), "on a computer the test bar is in the page, not the header");
  // The fade takes a moment, longer on a busy machine: wait for it to end.
  await p.waitForFunction(() => Number(getComputedStyle(document.getElementById("tt-bar")).opacity) <= 0.1 && Number(getComputedStyle(document.getElementById("site-header")).opacity) <= 0.1, null, { timeout: 1500 }).catch(() => {});
  chk(await op() <= 0.1 && await barOp() <= 0.1, "from the first key the header and the bar fade while the run goes", `${await op()} ${await barOp()}`);
  await p.mouse.move(300, 300);
  await p.mouse.move(340, 320);
  /* The fade back takes a moment, longer on a busy machine. */
  await until(p, () => Number(getComputedStyle(document.getElementById("site-header")).opacity) === 1 && Number(getComputedStyle(document.getElementById("tt-bar")).opacity) === 1);
  chk(await op() === 1 && await barOp() === 1, "a mouse move brings both back", `${await op()} ${await barOp()}`);
  await p.keyboard.type(" a", { delay: 60 });
  await settled(p, { still: 300 });
  const top1 = await p.evaluate(() => Math.round(document.getElementById("tt-stage").getBoundingClientRect().top));
  chk(top1 === top0, "the text has not moved", `${top0} -> ${top1}`);
  await p.focus("#tt-input");
  await p.keyboard.press("Escape");
  await until(p, () => !document.body.hasAttribute("data-running") && Number(getComputedStyle(document.getElementById("site-header")).opacity) === 1);
  chk(await op() === 1 && !(await p.evaluate(() => document.body.hasAttribute("data-running"))), "when the run ends it is still there", await op());
  await ctx.close();

  const ph = await phoneCtx();
  const q = await ph.newPage(); watch(q, "F phone");
  await q.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await q.waitForSelector(".tt-char", { timeout: 15000 });
  await engineReady(q);
  await settled(q, { still: 300 });
  const where = () => q.evaluate(() => {
    const h = document.getElementById("site-header").getBoundingClientRect();
    const bar = document.getElementById("tt-bar");
    const text = document.getElementById("tt-stage").getBoundingClientRect();
    return { headerTop: Math.round(h.top), headerBottom: Math.round(h.bottom), text: Math.round(text.top), scroll: Math.round(scrollY),
      barInHeader: !!document.querySelector(".site-header #tt-bar"), barOp: Number(getComputedStyle(bar).opacity), headerOp: Number(getComputedStyle(document.getElementById("site-header")).opacity), focus: document.activeElement.id };
  });
  const w0 = await where();
  chk(w0.barInHeader && w0.headerTop === 0, "on a phone the test bar sits in the header's row", JSON.stringify(w0));
  await q.tap("#tt-text");
  await until(q, () => document.activeElement && document.activeElement.id === "tt-input");
  await settled(q, { still: 400 });
  const w1 = await where();
  chk(w1.focus === "tt-input" && w1.headerTop === 0 && w1.text === w0.text && w1.scroll === w0.scroll, "tapping the text moves neither the header nor the text", JSON.stringify({ w0, w1 }));
  await q.keyboard.type("the", { delay: 60 });
  await settled(q, { still: 300 });
  const w2 = await where();
  chk(w2.headerTop === 0 && w2.text === w0.text && w2.scroll === w0.scroll, "nor does the first key", JSON.stringify(w2));
  chk(w2.barInHeader && w2.barOp === 1 && Math.abs(w2.headerOp - 0.12) < 0.01, "and the bar stays in its place, in the header, which goes faint while the run goes", JSON.stringify(w2));
  await q.keyboard.type(" of", { delay: 60 });
  const y2 = await q.evaluate(() => window.scrollY);
  chk(y2 === w0.scroll, "nothing moves once typing starts", `${w0.scroll} -> ${y2}`);
  await q.evaluate(() => document.getElementById("tt-input").blur());
  await q.evaluate(() => { const b = document.querySelector("[data-tt-stop]"); if (b) b.click(); });
  await until(q, () => !document.body.hasAttribute("data-running"));
  await settled(q, { still: 600 });
  const back = await q.evaluate(() => ({ running: document.body.hasAttribute("data-running"), top: Math.round(document.getElementById("site-header").getBoundingClientRect().top), pos: getComputedStyle(document.getElementById("site-header")).position }));
  chk(!back.running && back.pos === "sticky" && back.top === 0, "when the run ends the header is where it was", JSON.stringify(back));
  await ph.close();
}

/* ---------------------------------------------------------------- G */
console.log("\nG. a game shares the run mark");
{
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "G");
  await p.goto(B + "/practice/game/", { waitUntil: "load" });
  await p.waitForSelector("#game-start", { state: "visible", timeout: 10000 }).catch(() => {});
  await settled(p, { still: 400 });
  await p.tap("#game-start");
  await until(p, () => document.body.hasAttribute("data-running") && /running/.test(document.getElementById("tab-bar").dataset.hide || ""));
  const on = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), hide: document.getElementById("tab-bar").dataset.hide }));
  chk(on.running && /running/.test(on.hide), "starting a game marks the run and the bar steps aside", JSON.stringify(on));
  /* The games' shell: Pause, then End round. */
  await p.tap("#game-pause");
  await p.waitForSelector("#gx-quit", { state: "visible", timeout: 5000 }).catch(() => {});
  await p.tap("#gx-quit");
  await until(p, () => !document.body.hasAttribute("data-running"));
  const off = await p.evaluate(() => document.body.hasAttribute("data-running"));
  chk(!off, "ending it clears the mark", String(off));
  await ctx.close();
}

/* ---------------------------------------------------------------- H */
console.log("\nH. no tab opens a sheet");
{
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "H");
  await p.goto(B + "/quotes/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  const none = await p.evaluate(() => ({
    sheets: document.querySelectorAll("dialog[data-tab-sheet], #learn-sheet, #library-sheet, #compete-sheet").length,
    /* Release 400: the one button in the bar is You, which opens the menu. */
    buttons: document.querySelectorAll("#tab-bar button:not(#you-tab), #tab-bar [aria-expanded]:not(#you-tab), #tab-bar [data-sheet-open]").length,
  }));
  chk(none.sheets === 0 && none.buttons === 0, "the page holds no sheet for a tab, and the bar no button but You (release 400)", JSON.stringify(none));
  const len0 = await p.evaluate(() => history.length);
  await Promise.all([p.waitForURL(/\/menu\/library\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#tab-bar [data-tab="library"]')]);
  await p.waitForLoadState("load");
  const landed = await p.evaluate(() => ({ url: location.pathname, len: history.length, tab: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-current"), dialogs: document.querySelectorAll("dialog[open]").length, h1: document.querySelector("h1").textContent.trim() }));
  chk(landed.url === "/menu/library/" && landed.tab === "page" && landed.dialogs === 0 && landed.h1 === "Library" && landed.len === len0 + 1, "a press on Library opens its section's page, one step on in the history, with nothing over it", JSON.stringify({ ...landed, len0 }));
  /* Release 125: a link on the section's page opens its page. Release
     401 (the menus' contents, the owner, December 10, 2026): the page
     opens with the section's menu. Release 436 (the owner, December 11,
     2026: "have the Everything in links lead to a page"): its last row,
     Everything in the Library, is a link to a page of its own, so Songs,
     a row under Verse there, is the bar, Everything, then Songs: three
     presses, each a page. */
  const closed = await p.evaluate(() => { const a = document.querySelector("main .mc--page > a.mc-all"); return { row: a ? a.getAttribute("href") : "", fold: !!document.querySelector("main details"), songsShown: !!document.querySelector('main a[href="/songs/"]'), menu: !!document.querySelector("main .mc--page") }; });
  chk(closed.row === "/menu/library/all/" && closed.menu && !closed.fold && !closed.songsShown, "on a phone the Library page is its menu, whose last row leads to Everything in the Library, a page of its own; nothing folds open, and Songs is not on the menu", JSON.stringify(closed));
  await Promise.all([p.waitForURL(/\/menu\/library\/all\/$/, { timeout: 8000 }).catch(() => {}), p.tap("main .mc--page > a.mc-all")]);
  await p.waitForLoadState("load");
  const every = await p.evaluate(() => ({ url: location.pathname, tab: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-current"), h1: document.querySelector("h1").textContent.trim(), dialogs: document.querySelectorAll("dialog[open]").length }));
  chk(every.url === "/menu/library/all/" && every.tab === "true" && every.h1 === "Everything in the Library" && every.dialogs === 0, "a press on it opens that page, with nothing over it, and Library stays current in the bar", JSON.stringify(every));
  await p.waitForSelector('main [data-everything-groups] a.mc-row[href="/songs/"]', { state: "visible", timeout: 5000 }).catch(() => {});
  await Promise.all([p.waitForURL(/\/songs\/$/, { timeout: 8000 }).catch(() => {}), p.tap('main [data-everything-groups] a.mc-row[href="/songs/"]')]);
  await p.waitForLoadState("load");
  const deeper = await p.evaluate(() => ({ url: location.pathname, tab: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-current") }));
  chk(deeper.url === "/songs/" && deeper.tab === "true", "and Songs, a row under Verse on that page, opens its page, where Library is current: the bar, Everything, then Songs", JSON.stringify(deeper));
  await p.goBack({ waitUntil: "load" });
  await p.goBack({ waitUntil: "load" });
  await p.goBack({ waitUntil: "load" });
  chk(new URL(p.url()).pathname === "/quotes/", "and Back, three times (Songs, Everything, the section's page), returns to the page the tab was pressed on", p.url());

  /* A history entry an old sheet left behind (a restored browser tab):
     nothing reads it, Back returns to the same page, and no error. */
  await p.evaluate(() => history.pushState({ gtSheet: "library-sheet" }, ""));
  await p.reload({ waitUntil: "load" });
  await p.waitForTimeout(300);
  const held = await p.evaluate(() => ({ state: history.state, dialogs: document.querySelectorAll("dialog[open]").length, bar: getComputedStyle(document.getElementById("tab-bar")).display }));
  chk(held.state && held.state.gtSheet === "library-sheet" && held.dialogs === 0 && held.bar !== "none", "a page restored on an old sheet's history entry opens nothing", JSON.stringify(held));
  await p.goBack({ waitUntil: "commit" }).catch(() => {});
  await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ url: location.pathname, dialogs: document.querySelectorAll("dialog[open]").length }));
  chk(after.url === "/quotes/" && after.dialogs === 0, "and Back from it stays on the page", JSON.stringify(after));
  await ctx.close();

  /* Before the page's script has run, a tab is the same link. */
  const noJs = await phoneCtx();
  const q = await noJs.newPage();
  /* Sent empty, not failed: a script of ours that fails sets the page's recovery off, which loads the page again (lib/hold-script.mjs). */
  await blankScript(q, /\/assets\/js\/main\.js/);
  await q.goto(B + "/privacy/", { waitUntil: "load" });
  await Promise.all([q.waitForURL(/\/menu\/learn\/$/, { timeout: 8000 }).catch(() => {}), q.tap('#tab-bar [data-tab="learn"]')]);
  chk(/\/menu\/learn\/$/.test(q.url()), "without the page's script a press on Learn opens the Learn page", q.url());
  await noJs.close();
}

/* ---------------------------------------------------------------- I */
console.log("\nI. your picture's menu on a phone");
{
  /* Release 200: your picture's menu took the phone menu's place. Its
     own gate (check-picture-menu) checks it at every width; here, what
     the phone menu did, on a phone: one modal sheet, 48 px rows, the
     Sound switch and the theme in their windows, search, and the
     sections where the bar is not. */
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
  const sections = nav.barSections.map((s) => [s.label, s.page.href]);
  const pm = nav.youSection.page.panel;
  /* The Field Post's own row, with accounts (release 227), then the groups. */
  /* Release 367: what has arrived, then the groups, less the rows that
     need an account (the visitor here is signed out). Everything in You
     is the card's picture (release 381), and Sign in stands in the card. */
  const wantRows = [...[...pm.news, ...pm.blocks.flatMap((b) => b.items)].filter((i) => !i.signedIn).map((i) => [i.label, i.href])];
  const read = (p) => p.evaluate(() => {
    const d = document.getElementById("picture-menu");
    const shown = (e) => e.getClientRects().length > 0;
    const clean = (t) => t.replace(/\s+/g, " ").trim();
    const rows = [...d.querySelectorAll("a.pm-row")].filter(shown).map((r) => ({
      label: clean(r.querySelector(".pm-row__label").textContent), href: r.getAttribute("href"), h: Math.round(r.getBoundingClientRect().height),
      section: r.hasAttribute("data-menu-section"), current: r.getAttribute("aria-current"),
    }));
    return { open: d.open, modal: d.matches(":modal"), name: d.getAttribute("aria-label"), focus: document.activeElement && document.activeElement.id, rows, dialogs: document.querySelectorAll("dialog[open]").length };
  });
  const prefs = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences; } catch { return null; } });

  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "I");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  await p.tap("#you-tab");
  await p.waitForSelector("#picture-menu[open]", { timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(300);
  const m = await read(p);
  chk(m.open && m.modal && m.name === "You" && m.focus === "picture-menu" && m.dialogs === 1, "the You tab opens one modal dialog named You, with focus on the dialog (release 400)", JSON.stringify({ open: m.open, modal: m.modal, name: m.name, focus: m.focus, dialogs: m.dialogs }));
  const asData = (t) => String(t).replace(/’/g, "'");
  chk(JSON.stringify(m.rows.map((r) => [asData(r.label), r.href])) === JSON.stringify(wantRows), `it holds what has arrived and You's ${pm.blocks.map((b) => b.label).join(", ")}, and no row that needs an account`, JSON.stringify(m.rows.map((r) => r.label)));
  chk(!m.rows.some((r) => r.section), "with the bar showing it does not list the sections", JSON.stringify(m.rows.filter((r) => r.section).map((r) => r.label)));
  chk(m.rows.every((r) => r.h >= 48), "every row is at least 48 px tall", m.rows.map((r) => r.h).join(" "));

  /* Sound, in its window. A new profile has the games' sounds on, once
     they are let out (games/sounds-on.js), so the
     switch reads on (December 22, 2026): off silences them and on brings
     them back, choosing nothing else. With nothing to hear at all, the
     fireworks for a best silent too, on chooses Click, and off keeps that choice. */
  await p.tap("#pm-sound-open");
  await p.waitForSelector("#pm-sound[open]", { timeout: 5000 }).catch(() => {});
  const sw = () => p.evaluate(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked"));
  if (GAME_SOUNDS) {
  const fresh = await sw();
  await p.tap("#pm-sound-switch");
  await p.waitForFunction(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
  const hush = { checked: await sw(), prefs: await prefs(p) };
  await p.tap("#pm-sound-switch");
  await p.waitForFunction(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
  const back = { checked: await sw(), prefs: await prefs(p) };
  const themeOff = (x) => !x.soundTheme || x.soundTheme === "off";
  chk(fresh === "true" && hush.checked === "false" && hush.prefs.soundMuted === true && back.checked === "true" && back.prefs.soundMuted === false && back.prefs.gameSounds !== false && themeOff(back.prefs),
    "the Sound switch counts the games' sounds: on for someone new, off silences them, and on brings back what was on and nothing more", JSON.stringify({ first: fresh, hush: hush.checked, back }));
  await p.evaluate(async () => { const m = await import("/assets/js/util/pref-write.js"); m.writePreference("gameSounds", false); m.writePreference("gameMusic", false); m.writePreference("bestSound", false); });
  await p.waitForFunction(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
  }
  const was = await sw();
  await p.tap("#pm-sound-switch");
  await p.waitForFunction(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
  const on = { checked: await sw(), prefs: await prefs(p), dialogs: await p.evaluate(() => document.querySelectorAll("dialog[open]").length) };
  chk(was === "false" && on.checked === "true" && on.prefs && on.prefs.soundMuted === false && on.prefs.soundTheme === "click" && on.dialogs === 2,
    "in the Sound window one press turns Sound on, choosing Click where no sound was chosen", JSON.stringify(on));
  await p.tap("#pm-sound-switch");
  await p.waitForFunction(() => document.getElementById("pm-sound-switch").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
  const off = await prefs(p);
  chk(off.soundMuted === true && off.soundTheme === "click", "one press turns it off, and the sound chosen is kept", JSON.stringify({ soundMuted: off.soundMuted, soundTheme: off.soundTheme }));
  await p.tap("#pm-sound [data-pm-window-close]");
  await p.waitForTimeout(200);

  /* Dark, in the Settings window: one press, in place. */
  const scheme = () => p.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  const light = await scheme();
  await p.tap("#pm-settings-open");
  await p.waitForSelector("#pm-settings[open]", { timeout: 5000 }).catch(() => {});
  await p.tap('[data-pm-theme="dark"]');
  await p.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme === "dark", null, { timeout: 5000 }).catch(() => {});
  const dark = await scheme();
  chk(light !== "dark" && dark === "dark", "Dark in the Settings window changes the theme, in place", JSON.stringify({ light, dark }));
  await p.tap('[data-pm-theme="light"]');
  await p.tap("#pm-settings [data-pm-window-close]");
  await p.waitForTimeout(200);

  /* Release 400: with the bar showing, the header has Search, so the menu
     does not show its own search field. */
  const noField = await p.evaluate(() => { const f = document.getElementById("pm-search"); return !!f && f.getClientRects().length > 0; });
  chk(!noField, "with the bar showing, the menu's own search field is not shown (the header has Search; release 400)", String(noField));
  await p.tap("[data-pm-close]");
  await until(p, () => !document.getElementById("picture-menu").open);
  /* Search takes the menu's place. With the tap-to-type keyboard on, the
     bar is gone, your picture is back in the header, Search is not, and
     the menu shows its search field (release 400). */
  await p.evaluate(() => document.body.classList.add("has-vkbd"));
  await barIs(p, false, "vkbd");
  const vk = await p.evaluate(() => { const shown = (id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }; return { pic: shown("section-button-you"), search: shown("header-search") }; });
  chk(vk.pic && !vk.search, "with the tap-to-type keyboard on, your picture is back in the header and Search is not shown (release 400)", JSON.stringify(vk));
  await p.tap("#section-button-you");
  await p.waitForSelector("#picture-menu[open]", { timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(300);
  const field = await p.evaluate(() => { const f = document.getElementById("pm-search"); return !!f && f.getClientRects().length > 0; });
  chk(field, "and the menu shows its search field there (release 400)", String(field));
  await p.tap("#pm-search");
  await p.keyboard.type("r");
  await p.waitForSelector("#site-search[open]", { timeout: 5000 }).catch(() => {});
  const se = await p.evaluate(() => ({ menu: document.getElementById("picture-menu").open, search: !!document.querySelector("#site-search[open]"), dialogs: document.querySelectorAll("dialog[open]").length }));
  chk(!se.menu && se.search && se.dialogs === 1, "its Search opens the search in the menu's place: one dialog, not two", JSON.stringify(se));
  await p.keyboard.press("Escape");
  await p.evaluate(() => localStorage.clear());
  await ctx.close();

  /* Where the bar does not show: the sections first. */
  const land = await phoneCtx(740, 360);
  const q = await land.newPage(); watch(q, "I landscape");
  await q.goto(B + "/lessons/", { waitUntil: "load" });
  await q.waitForTimeout(300);
  await q.tap("#section-button-you");
  await q.waitForSelector("#picture-menu[open]", { timeout: 4000 }).catch(() => {});
  await q.waitForTimeout(300);
  const l = await read(q);
  const first = l.rows.slice(0, sections.length);
  chk(JSON.stringify(first.map((r) => [r.label, r.href])) === JSON.stringify(sections) && first.every((r) => r.section && r.h >= 44),
    `held sideways, with no bar, the menu lists the ${sections.length} sections first, each to its page`, JSON.stringify(l.rows.map((r) => r.label)));
  chk(first.filter((r) => r.current).map((r) => r.label).join() === "Learn", "and marks the section of the page shown", JSON.stringify(first.map((r) => [r.label, r.current])));
  const reach = await q.evaluate(() => {
    const d = document.getElementById("picture-menu");
    d.scrollTop = d.scrollHeight;
    const last = [...d.querySelectorAll(".pm-row")].filter((e) => e.getClientRects().length).pop().getBoundingClientRect();
    return { bottom: Math.round(last.bottom), vh: innerHeight, sideways: d.scrollWidth - d.clientWidth };
  });
  chk(reach.bottom <= reach.vh && reach.sideways <= 0, "the whole sheet scrolls, so its last row can be reached", JSON.stringify(reach));
  await Promise.all([q.waitForURL(/\/menu\/library\/$/, { timeout: 8000 }).catch(() => {}), q.evaluate(() => document.querySelector('#picture-menu [data-menu-section="library"]').click())]);
  chk(/\/menu\/library\/$/.test(q.url()), "a section's row opens its section's page", q.url());
  await land.close();
}

/* ---------------------------------------------------------------- J */
console.log("\nJ. the keys answer at once");
{
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "J");
  const cdp = await ctx.newCDPSession(p);
  const open = async () => {
    await p.goto(B + "/lessons/", { waitUntil: "load" });
    await until(p, () => !!window.__cssVersion && !!document.querySelector("#tab-bar[data-hide]") || document.readyState === "complete");
    await p.waitForTimeout(300);
    /* Each frame says how far down each key is, and whether it is lit. */
    await p.evaluate(() => {
      const bar = document.getElementById("tab-bar"), keys = [...bar.querySelectorAll(".tab-bar__tab")];
      window.__log = []; window.__at = 0;
      bar.addEventListener("pointerdown", () => { window.__at = performance.now(); window.__log.length = 0; }, { capture: true, passive: true });
      const lit = getComputedStyle(keys.find((k) => k.hasAttribute("aria-current"))).backgroundColor;
      const look = () => { window.__log.push({ t: performance.now() - window.__at, k: Object.fromEntries(keys.map((k) => { const c = getComputedStyle(k); return [k.dataset.tab, [c.transform === "none" ? 0 : new DOMMatrix(c.transform).m42, c.backgroundColor === lit]]; })) }); requestAnimationFrame(look); };
      requestAnimationFrame(look);
    });
  };
  const mid = (id) => p.evaluate((x) => { const r = document.querySelector(`#tab-bar [data-tab="${x}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  const touch = (type, at) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [at] : [] });
  const state = () => p.evaluate(() => window.__log.map((f) => f));
  const stay = () => p.evaluate(() => { window.__opened = 0; addEventListener("click", (e) => { window.__going = document.querySelector("#tab-bar").hasAttribute("data-going"); window.__opened++; e.preventDefault(); }); });

  /* The page is kept from leaving, so its frames can be read; the bar's own
     click is asked last of all, so the test's comes after it. */
  await open(); await stay();
  let at = await mid("library");
  await touch("touchStart", at);
  await p.waitForTimeout(120);
  const held = await p.evaluate(() => ({ opened: window.__opened, url: location.pathname }));
  const downLog = await state();
  chk(downLog[0] && downLog[0].k.library[0] === 3, "a key is wholly down in the first frame after the finger lands", JSON.stringify(downLog.slice(0, 3).map((f) => [Math.round(f.t), f.k.library])));
  chk(downLog[0] && downLog.every((f) => f.k.library[1] && !f.k.learn[1]), "it lights in that same frame, and the old one goes out", JSON.stringify(downLog.slice(0, 3).map((f) => [Math.round(f.t), f.k.library, f.k.learn])));
  chk(held.opened === 0 && held.url === "/lessons/", "and nothing opens while the finger is down", JSON.stringify(held));
  await touch("touchEnd");
  await p.waitForTimeout(250);
  const lit = (await state()).pop();
  chk(lit.k.library[0] === 3 && lit.k.library[1] && lit.k.learn[0] === 0 && !lit.k.learn[1], "let go, the key stays down and lit, and the old one up, before the page is there", JSON.stringify(lit.k));
  const shown = await p.evaluate(() => [...document.querySelectorAll('#tab-bar [data-tab="library"] .icon, #tab-bar [data-tab="learn"] .icon')].map((e) => [e.closest("[data-tab]").dataset.tab, e.classList.contains("icon--on"), getComputedStyle(e).display !== "none"]));
  chk(shown.every(([tab, on, seen]) => seen === (tab === "library" ? on : !on)), "with the filled icon on the lit key and the plain one on the other", JSON.stringify(shown));

  /* A tap with nothing between down and up. You has no page to go to. */
  await open(); at = await mid("you");
  /* The time itself, since a busy machine draws few frames in 80 ms. */
  await p.evaluate(() => { const k = document.getElementById("you-tab"); let on = 0; window.__downFor = 0; new MutationObserver(() => { if (k.hasAttribute("data-down")) on = performance.now(); else if (on) { window.__downFor = performance.now() - on; on = 0; } }).observe(k, { attributes: true, attributeFilter: ["data-down"] }); });
  await touch("touchStart", at); await touch("touchEnd");
  await p.waitForTimeout(500);
  const quick = (await state()).filter((f) => f.t >= 0 && f.t <= 75);
  const downFor = await p.evaluate(() => Math.round(window.__downFor));
  chk(quick.length >= 1 && quick.every((f) => f.k.you[0] === 3) && downFor >= 78, "however quick the tap, the key is down for 80 ms", JSON.stringify({ downFor, frames: quick.map((f) => [Math.round(f.t), f.k.you[0]]) }));
  chk(await p.evaluate(() => !!document.querySelector("#picture-menu[open]") && document.getElementById("you-tab").getAttribute("aria-expanded") === "true" && /dialog/.test(document.getElementById("tab-bar").dataset.hide)), "and You opens its menu, which the bar steps aside for");

  /* Off the key, and a touch taken away. */
  for (const [what, type] of [["a finger that slides off", "slide"], ["a touch the browser takes for something else", "cancel"]]) {
    await open(); at = await mid("library");
    await touch("touchStart", at); await p.waitForTimeout(60);
    if (type === "slide") { await touch("touchMove", { x: at.x, y: at.y - 40 }); await touch("touchMove", { x: at.x, y: at.y - 90 }); await p.waitForTimeout(150); } else { await touch("touchCancel"); await p.waitForTimeout(150); }
    const f = (await state()).pop();
    if (type === "slide") await touch("touchEnd");
    await p.waitForTimeout(400);
    const end = await p.evaluate(() => ({ url: location.pathname, going: document.getElementById("tab-bar").hasAttribute("data-going"), down: document.querySelectorAll("#tab-bar [data-down]").length }));
    chk(f.k.library[0] === 0 && !f.k.library[1] && f.k.learn[0] === 3 && f.k.learn[1] && end.url === "/lessons/" && !end.going && !end.down, `${what} lets the key up and opens nothing`, JSON.stringify({ key: f.k.library, end }));
  }

  /* Back: the page as it was left, kept or loaded again, has its own key. */
  await open();
  await Promise.all([p.waitForURL(/\/menu\/library\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#tab-bar [data-tab="library"]')]);
  await p.waitForLoadState("load");
  await p.goBack({ waitUntil: "load" });
  await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await p.waitForTimeout(250);
  const back = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#tab-bar .tab-bar__tab")].map((k) => [k.dataset.tab, k.hasAttribute("data-going") || k.hasAttribute("data-down") || getComputedStyle(k).transform !== "none"])));
  chk(back.learn && !back.library && !back.practice, "after Back, Learn's key is the one that is down", JSON.stringify(back));

  /* Enter and Space. */
  for (const key of ["Enter", " "]) {
    await open(); await stay();
    await p.focus('#tab-bar [data-tab="library"]');
    const y0 = await p.evaluate(() => scrollY);
    await p.keyboard.down(key);
    const d = await p.evaluate(() => getComputedStyle(document.querySelector('#tab-bar [data-tab="library"]')).transform);
    await p.keyboard.up(key);
    await p.waitForTimeout(150);
    const r = await p.evaluate(() => ({ opened: window.__opened, y: scrollY, lit: document.querySelector('#tab-bar [data-tab="library"]').hasAttribute("data-going") }));
    chk(/, 3\)$/.test(d) && r.opened === 1 && r.lit && r.y === y0, `${key === " " ? "Space" : key} presses a key as a finger does, once, and the page does not scroll`, JSON.stringify({ d, ...r }));
  }
  await ctx.close();

  const calm = await phoneCtx(390, 844, { reducedMotion: "reduce" });
  const q = await calm.newPage(); watch(q, "J2");
  await q.goto(B + "/lessons/", { waitUntil: "load" });
  chk(await q.evaluate(() => [...document.querySelectorAll("#tab-bar .tab-bar__tab")].every((k) => getComputedStyle(k).transitionProperty === "none" || getComputedStyle(k).transitionDuration.split(",").every((x) => parseFloat(x) === 0))), "with less motion no key has a transition");
  await calm.close();
  const bare = await phoneCtx(390, 844, { javaScriptEnabled: false });
  const n = await bare.newPage();
  await n.goto(B + "/lessons/", { waitUntil: "load" });
  const css = await (await bare.request.get(B + "/assets/css/global.css")).text();
  chk(/\.tab-bar__tab:(is|where)?\(?:?active/.test(css) || /\.tab-bar__tab:active/.test(css), "without a script, :active still sends a key down");
  await bare.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
