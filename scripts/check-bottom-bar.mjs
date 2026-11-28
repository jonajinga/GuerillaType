#!/usr/bin/env node
/* The bottom bar on phones, the phone menu, and the header while a
   test runs (plans/quiet.md, decisions 5 and 6, N4, N5 and N7;
   plans/navigation.md, section 7; the owner's decisions 9, 36 and 40
   of 31 October in plans/app.md).

   What must hold:
     A. Where it shows. On phones in portrait (390x844, 360x740) the bar
        is there with its named tabs, Practice, Compete (with accounts), Library,
        Play and Learn (the owner's order of November 28, 2026, release 188; release 125, the owner's decisions of
        22 November 2026: You's links went into the phone menu, and Play
        and Compete are two tabs); each is a plain link to its section's
        page, at least 56 by 56, and the tabs share the width. It is never
        there at 768 px and wider (768x1024, 1024x768, 1440x900), in
        landscape (844x390, 740x360, 667x375, 568x320) or at 400% zoom
        (320x256). Below 768 px the header carries the Menu button at
        its top right, with the bar or without it, and just before it
        your picture, a 44 px link to You's page named You (23 November
        2026, "Your picture, front and center"), which took the Settings
        icon button's place there (Settings is on You's page and in the
        menu); the computer's You button is not shown.
        From 768 px the header holds the sections (Play and, with
        accounts, Compete among them), and Search, Settings and You are
        icon buttons at its top right, each 44 by 44 and named.
     B. The current tab. The right one is marked on a sample of
        addresses, "page" on the section's own page (/menu/learn/) and
        "true" on every other page of the section; pages about the site
        mark none, and nor does an old group page's address (release 125:
        it redirects to its section's page). The games mark Play since
        release 119 (Learn's from 1 November until then). With accounts
        on, the leaderboards, a ranked run, the weekly hour and your
        rival mark Compete, groups and teams Learn (release 125), and the
        site totals Library (release 76, N.1); letter and adaptive
        practice mark Learn (N.2). A page of You's marks no tab, as there
        is no You tab.
     C. When it steps aside, at once: a focused text field (the typing
        input, a form field), a visual viewport under 80% of the window
        (a phone keyboard), a run in progress (and it stays away if the
        text loses focus mid-run), the tap-to-type keyboard, an open
        dialog (the phone menu, search), and printing. It comes back
        with a short slide, and with none when reduced motion is asked.
     D. Living with it. The page's last line can be scrolled clear of
        it; the toast lifts above it; the back-to-top button gives way;
        no unread dot or inbox line is left since the inbox went (8
        November 2026); its CSS pads
        the bottom by env(safe-area-inset-bottom) (read from the
        stylesheet: a headless browser has no inset).
     E. Pressing a tab goes to its section's page, from anywhere in the
        section; on that page it scrolls to the top. The header's Menu
        button opens the phone menu, says it is expanded while it is
        open, and gets focus back on close.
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
     I. The phone menu (N4, N5): one modal dialog named Menu, focus on
        its heading. It holds what the tabs do not: Search; with
        accounts, signed out, one Sign in row; You's groups and their
        rows (release 125: "You goes into the menu"), Settings among
        them; Sound and Dark theme, a switch each; and under More the
        footer's links. Every row is at least 48 px tall, and the sheet
        scrolls, so its last row can be reached. Sound turns every sound off
        and on again with one press each, and the sounds chosen are
        kept; turned on with none chosen it chooses Click. Dark theme
        changes the theme. Neither opens anything: one dialog at most
        is open. Where the bar does not show (740x360) the menu lists
        the sections first, each to its section's page; with the bar
        they are not shown. Search opens the search in the menu's
        place.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-bottom-bar.mjs
   (npm run bottom-bar; run with the same GT_ACCOUNTS as the build) */
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { settled, engineReady } from "./lib/settled.mjs";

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
  (with accounts), Library, Play, Learn. */
  const NAMES = ACCOUNTS ? "Practice,Compete,Library,Play,Learn" : "Practice,Library,Play,Learn";
  const HREFS = NAMES.split(",").map((n) => `/menu/${n.toLowerCase()}/`).join();
  chk(tabs.map((t) => t.label).join() === NAMES, `${w}x${h}: ${ACCOUNTS ? "five" : "four"} tabs with their names, and no You`, tabs.map((t) => t.label).join(", "));
  chk(tabs.every((t) => t.w >= 56 && t.h >= 56) && Math.max(...tabs.map((t) => t.w)) - Math.min(...tabs.map((t) => t.w)) <= 1 && tabs.reduce((a, t) => a + t.w, 0) >= w - tabs.length, `${w}x${h}: every tab is at least 56 by 56, and they share the width`, tabs.map((t) => `${t.w}x${t.h}`).join(" "));
  /* Measured in bold, as the current tab's label is drawn. */
  const clipped = await p.$$eval("#tab-bar .tab-bar__label", (els) => els.map((l) => { l.style.fontWeight = "600"; return l; }).filter((l) => l.scrollWidth > l.clientWidth + 1 || l.getClientRects().length > 1 || l.offsetHeight > 20).map((l) => l.textContent.trim()));
  chk(clipped.length === 0, `${w}x${h}: every label fits on one line, in bold too`, clipped.join(", "));
  await p.$$eval("#tab-bar .tab-bar__label", (els) => els.forEach((l) => { l.style.fontWeight = ""; }));
  chk(tabs.every((t) => t.tag === "A") && tabs.map((t) => t.href).join() === HREFS, `${w}x${h}: every tab is a plain link to its section's page`, tabs.map((t) => `${t.tag} ${t.href}`).join(", "));
  const landmark = await p.evaluate(() => { const b = document.getElementById("tab-bar"); return b.tagName === "NAV" && b.getAttribute("aria-label") === "Primary"; });
  chk(landmark, `${w}x${h}: it is the Primary navigation landmark`);
  const hm = await p.evaluate(() => {
    const b = document.getElementById("header-menu");
    const r = b.getBoundingClientRect();
    const tools = [...b.closest(".site-header__tools").children].filter((c) => c.getClientRects().length > 0);
    return { shown: getComputedStyle(b).display !== "none", w: Math.round(r.width), h: Math.round(r.height), last: tools[tools.length - 1] === b, name: b.getAttribute("aria-label"), signin: !!document.querySelector("#header-signin") && document.querySelector("#header-signin").getClientRects().length > 0 };
  });
  chk(hm.shown && hm.w >= 44 && hm.h >= 44 && hm.last && hm.name === "Menu", `${w}x${h}: the header carries the Menu button, 44 px, at its top right`, JSON.stringify(hm));
  /* Signed out with accounts, Sign in is in the header (release 106; the
     owner replaced N7's rule on 21 November 2026). */
  chk(hm.signin === ACCOUNTS, `${w}x${h}: the header has ${ACCOUNTS ? "a Sign in button, signed out" : "no Sign in button"}`, JSON.stringify(hm));
  const set = await p.evaluate(() => {
    const e = document.getElementById("header-you");
    const g = document.getElementById("header-settings");
    const m = document.getElementById("header-menu");
    const you = document.getElementById("section-button-you");
    const r = e && e.getBoundingClientRect();
    const shown = [...m.closest(".site-header__tools").children].filter((c) => c.getClientRects().length > 0);
    return { picture: !!r && r.width >= 44 && r.height >= 44 && e.tagName === "A" && /^You/.test(e.getAttribute("aria-label")) && e.getAttribute("href") === "/menu/you/", beforeMenu: shown[shown.length - 2] === e, gear: !!g && g.getClientRects().length > 0, you: !!you && you.getClientRects().length > 0, wide: document.documentElement.scrollWidth > window.innerWidth };
  });
  chk(set.picture && set.beforeMenu && !set.gear && !set.you && !set.wide, `${w}x${h}: your picture, a 44 px link to You named You, sits just before Menu, in the gear's place, and the page does not scroll sideways`, JSON.stringify(set));
  await ctx.close();
}
for (const [w, h, touch] of [[768, 1024, true], [1024, 768, false], [1440, 900, false], [844, 390, true], [740, 360, true], [667, 375, true], [568, 320, true], [320, 256, true]]) {
  const ctx = touch ? await phoneCtx(w, h) : await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  const p = await ctx.newPage(); watch(p, `${w}x${h}`);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  const st = await barState(p);
  chk(!st.shown, `${w}x${h}: no bar`);
  if (w < 768) {
    const hm = await p.evaluate(() => { const b = document.getElementById("header-menu"); return getComputedStyle(b).display !== "none" && b.getBoundingClientRect().width >= 44; });
    chk(hm, `${w}x${h}: the header carries the Menu button`);
    const tools = await p.evaluate(() => ["header-you", "header-settings", "section-button-you"].map((id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }));
    chk(tools[0] && !tools[1] && !tools[2], `${w}x${h}: the header has your picture, and neither the Settings button nor the computer's You button`, JSON.stringify(tools));
  } else {
    const sections = await p.evaluate(() => [...document.querySelectorAll("[data-section-button]")].filter((b) => b.offsetParent !== null).length);
    chk(sections === (ACCOUNTS ? 6 : 5), `${w}x${h}: the header holds the ${ACCOUNTS ? "five sections, Play and Compete among them," : "four sections, Play among them,"} and You`, sections);
    const tools = await p.evaluate(() => ["header-search", "header-settings", "section-button-you"].map((id) => {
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
    chk(tools.every((t) => t.w >= 44 && t.h >= 44 && t.icon) && tools[0].name === "Search" && tools[1].name === "Settings" && tools[1].href === "/settings/" && tools[2].name === "You" && tools[2].last && shown === (ACCOUNTS ? 4 : 3),
      `${w}x${h}: Search, Settings and You are 44 px icon buttons at the top right, and the header's only tools${ACCOUNTS ? " besides Sign in" : ""} (release 125)`, JSON.stringify({ tools, shown }));
  }
  await ctx.close();
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the current tab");
{
  const books = readdirSync(resolve("_site/library"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const stories = readdirSync(resolve("_site/stories"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const SAMPLE = [
    ["/menu/practice/", "practice", "page"], ["/menu/learn/", "learn", "page"], ["/menu/library/", "library", "page"], ["/menu/you/", null, null],
    ["/", "practice", "true"], ["/practice/", "practice", "true"], ["/endurance/", "practice", "true"], ["/dictation/", "practice", "true"], ["/practice/?mode=quote&quote=daily", "practice", "true"],
    ["/custom/", "practice", "true"], ["/games/", "play", "true"], ["/practice/race/", "play", "true"], ["/practice/storm/", "play", "true"], ["/practice/star-shooter/", "play", "true"],
    ["/menu/play/", "play", "page"],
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
    ["/stats/", null, null], ["/settings/", null, null], ["/highlights/", null, null],
    ["/guide/", null, null], ["/privacy/", null, null],
  ];
  if (ACCOUNTS) SAMPLE.push(["/menu/compete/", "compete", "page"], ["/leaderboards/", "compete", "true"], ["/ranked/", "compete", "true"], ["/practice/?ranked=daily", "compete", "true"], ["/totals/", "library", "true"], ["/weekly-hour/", "compete", "true"], ["/teams/", null, null], ["/camps/", null, null] /* You's, with no tab, since 22 November 2026 */, ["/you/rival/", "compete", "true"], ["/d/", "compete", "true"]);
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
    const pill = (el) => getComputedStyle(el.querySelector(".tab-bar__icon")).backgroundColor;
    return { weight: getComputedStyle(t.querySelector(".tab-bar__label")).fontWeight, otherWeight: getComputedStyle(o.querySelector(".tab-bar__label")).fontWeight, pill: pill(t), otherPill: pill(o) };
  });
  chk(Number(cur.weight) > Number(cur.otherWeight) && cur.pill !== cur.otherPill, "the current tab differs in weight and by a pill, not by color alone", JSON.stringify(cur));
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

  await p.click("#header-menu");
  await barIs(p, false, "dialog");
  st = await barState(p);
  chk(!st.shown && /dialog/.test(st.hide), "the phone menu is open: the bar is under it", JSON.stringify(st));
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
    /* The footer's last line: its closing line, under the directory
       (the Apple way, plans/apple-sitewide.md, phase 8). */
    const last = document.querySelector(".site-footer__line").getBoundingClientRect();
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
    return rules.some((r) => /padding:[^;}]*env\(safe-area-inset-bottom\)/.test(r)) && /padding-bottom:calc\(56px \+ env\(safe-area-inset-bottom\)\)/.test(css);
  });
  chk(inset, "its CSS pads the bar and the page by env(safe-area-inset-bottom)");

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
    const tab = document.getElementById("header-menu");
    return { dots: document.querySelectorAll("[data-inbox-dot], .tab-bar__dot, .header-menu__dot, .header-tool__dot").length, name: tab.getAttribute("aria-label"), dates: document.getElementById("site-header").hasAttribute("data-inbox-dates") };
  });
  chk(dot.dots === 0 && !dot.dates && (dot.name === null || dot.name === "Menu"), "no unread dot on Menu or anywhere, and Menu keeps its plain name", JSON.stringify(dot));
  await p.tap("#header-menu");
  await p.waitForSelector("#phone-menu[open]", { timeout: 4000 }).catch(() => {});
  const news = await p.evaluate(() => ({ line: !!document.querySelector("#phone-menu [data-inbox-news], #phone-menu .phone-menu__news"), inbox: !!document.querySelector('#phone-menu a[href="/inbox/"]') }));
  chk(!news.line && !news.inbox, "the phone menu has no line about announcements and no Inbox", JSON.stringify(news));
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
  await p.tap("#header-menu");
  await until(p, () => document.getElementById("phone-menu").open && document.getElementById("header-menu").getAttribute("aria-expanded") === "true");
  const open = await p.evaluate(() => ({ open: document.getElementById("phone-menu").open, expanded: document.getElementById("header-menu").getAttribute("aria-expanded") }));
  chk(open.open && open.expanded === "true", "Menu opens the phone menu and says it is expanded while it is open", JSON.stringify(open));
  await p.tap("[data-menu-close]");
  /* The dialog hands focus back as it closes, and its close event (which
     says it is collapsed) follows a moment later: wait for both. */
  await until(p, () => !document.getElementById("phone-menu").open && document.activeElement.id === "header-menu" && document.getElementById("header-menu").getAttribute("aria-expanded") === "false");
  const closed = await p.evaluate(() => ({ open: document.getElementById("phone-menu").open, expanded: document.getElementById("header-menu").getAttribute("aria-expanded"), focus: document.activeElement.id }));
  chk(!closed.open && closed.expanded === "false" && closed.focus === "header-menu", "Close shuts it and focus is back on the Menu button", JSON.stringify(closed));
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
    buttons: document.querySelectorAll("#tab-bar button, #tab-bar [aria-expanded], #tab-bar [data-sheet-open]").length,
  }));
  chk(none.sheets === 0 && none.buttons === 0, "the page holds no sheet for a tab, and the bar no button", JSON.stringify(none));
  const len0 = await p.evaluate(() => history.length);
  await Promise.all([p.waitForURL(/\/menu\/library\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#tab-bar [data-tab="library"]')]);
  await p.waitForLoadState("load");
  const landed = await p.evaluate(() => ({ url: location.pathname, len: history.length, tab: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-current"), dialogs: document.querySelectorAll("dialog[open]").length, h1: document.querySelector("h1").textContent.trim() }));
  chk(landed.url === "/menu/library/" && landed.tab === "page" && landed.dialogs === 0 && landed.h1 === "Library" && landed.len === len0 + 1, "a press on Library opens its section's page, one step on in the history, with nothing over it", JSON.stringify({ ...landed, len0 }));
  /* Release 125: a link on the section's page opens its page, two
     presses from the bar; since the Apple way (22 November 2026) a
     plain link in small type under its group's title. */
  await Promise.all([p.waitForURL(/\/songs\/$/, { timeout: 8000 }).catch(() => {}), p.tap('main #verse a.places__link[href="/songs/"]')]);
  await p.waitForLoadState("load");
  const deeper = await p.evaluate(() => ({ url: location.pathname, tab: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-current") }));
  chk(deeper.url === "/songs/" && deeper.tab === "true", "and Songs, a link under Poems and songs there, opens its page, where Library is current: two presses from the bar", JSON.stringify(deeper));
  await p.goBack({ waitUntil: "load" });
  await p.goBack({ waitUntil: "load" });
  chk(new URL(p.url()).pathname === "/quotes/", "and Back, twice, returns to the page the tab was pressed on", p.url());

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
  await q.route(/\/assets\/js\/main\.js/, (r) => r.abort());
  await q.goto(B + "/privacy/", { waitUntil: "load" });
  await Promise.all([q.waitForURL(/\/menu\/learn\/$/, { timeout: 8000 }).catch(() => {}), q.tap('#tab-bar [data-tab="learn"]')]);
  chk(/\/menu\/learn\/$/.test(q.url()), "without the page's script a press on Learn opens the Learn page", q.url());
  await noJs.close();
}

/* ---------------------------------------------------------------- I */
console.log("\nI. the phone menu");
{
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
  const footer = nav.footer.map((i) => [i.label, i.href]);
  const sections = nav.barSections.map((s) => [s.label, s.page.href]);
  /* You's rows as a new visitor sees them: signed out, the account's
     rows are hidden and one Sign in row stands for them. */
  const youPage = nav.sectionPages.find((s) => s.id === "you").page;
  const youGroups = youPage.groups.filter((g) => !g.signedIn);
  const youRows = [...(ACCOUNTS ? [["Sign in", "/you/account/"]] : []), ...youGroups.flatMap((g) => g.items.filter((i) => !i.signedIn && i.phoneMenu !== false).map((i) => [i.label, i.href]))];  // the Assembly is first under More instead
  const read = (p) => p.evaluate(() => {
    const d = document.getElementById("phone-menu");
    const shown = (e) => e.getClientRects().length > 0;
    const clean = (t) => t.replace(/\s+/g, " ").trim();
    const rows = [...d.querySelectorAll(".glist__row")].filter(shown).map((r) => ({
      tag: r.tagName, label: clean(r.querySelector(".glist__label").textContent), href: r.getAttribute("href"), role: r.getAttribute("role"),
      checked: r.getAttribute("aria-checked"), h: Math.round(r.getBoundingClientRect().height), chevron: !!r.querySelector(".glist__chevron svg"),
      section: r.hasAttribute("data-menu-section"), current: r.getAttribute("aria-current"),
    }));
    const body = d.querySelector(".phone-menu__body").getBoundingClientRect();
    return {
      open: d.open, modal: d.matches(":modal"), name: clean(document.getElementById(d.getAttribute("aria-labelledby")).textContent),
      focus: document.activeElement && document.activeElement.id, rows, groups: [...d.querySelectorAll(".glist__title")].filter(shown).map((h) => clean(h.textContent)),
      bottom: Math.round(body.bottom), vh: innerHeight, scrolls: d.scrollHeight > d.clientHeight + 1,
      dialogs: document.querySelectorAll("dialog[open]").length, sideways: d.scrollWidth - d.clientWidth,
    };
  });
  const prefs = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences; } catch { return null; } });

  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "I");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  await p.tap("#header-menu");
  await p.waitForSelector("#phone-menu[open]", { timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(250);
  const m = await read(p);
  chk(m.open && m.modal && m.name === "Menu" && m.focus === "phone-menu-title" && m.dialogs === 1, "Menu opens one modal dialog named Menu, with focus on its heading", JSON.stringify({ open: m.open, modal: m.modal, name: m.name, focus: m.focus, dialogs: m.dialogs }));
  const want = [["Search", null], ...youRows, ["Sound", null], ["Dark theme", null], ...footer];
  /* The page sets apostrophes curly (What’s new, release 42); the data has them straight. */
  const asData = (t) => String(t).replace(/’/g, "'");
  chk(JSON.stringify(m.rows.map((r) => [asData(r.label), r.href])) === JSON.stringify(want) && m.rows.length === want.length && JSON.stringify(m.groups) === JSON.stringify([...youGroups.map((g) => g.label), "More"]),
    `it holds Search, ${ACCOUNTS ? "Sign in, " : ""}You's groups and rows (Settings among them), Sound, Dark theme and, under More, the footer's links: ${want.length} rows`, JSON.stringify(m.rows.map((r) => r.label)));
  const SW = want.findIndex(([l]) => l === "Sound"), DK = SW + 1;
  chk(!m.rows.some((r) => r.section), "with the bar showing it does not list the sections", JSON.stringify(m.rows.filter((r) => r.section).map((r) => r.label)));
  chk(m.rows.every((r) => r.h >= 48), "every row is at least 48 px tall", m.rows.map((r) => r.h).join(" "));
  chk(m.rows.filter((r) => r.tag === "A").every((r) => r.chevron) && m.rows.filter((r) => r.tag === "BUTTON").every((r) => !r.chevron), "a row that opens a page ends in a chevron, and no other does", JSON.stringify(m.rows.map((r) => [r.label, r.chevron])));
  chk(m.rows.filter((r) => r.role === "switch").map((r) => r.label).join() === "Sound,Dark theme" && m.rows[SW].checked === "false" && m.rows[DK].checked === "false", "Sound and Dark theme are switches, both off for a new visitor in the light theme", JSON.stringify(m.rows.slice(SW, DK + 1)));
  chk(m.rows.find((r) => r.label === "Privacy").current === "page", "the page shown is marked", JSON.stringify(m.rows.find((r) => r.label === "Privacy")));
  {
    const end = await p.evaluate(() => {
      const d = document.getElementById("phone-menu");
      d.scrollTop = d.scrollHeight;
      const last = [...d.querySelectorAll(".glist__row")].filter((e) => e.getClientRects().length).pop().getBoundingClientRect();
      const out = { bottom: Math.round(last.bottom), vh: innerHeight, sideways: d.scrollWidth - d.clientWidth };
      d.scrollTop = 0;
      return out;
    });
    chk(end.bottom <= end.vh && end.sideways <= 0, "the sheet scrolls, so its last row can be reached, and nothing goes sideways (release 125: it holds You's links)", JSON.stringify(end));
  }

  /* Sound: on with nothing chosen chooses Click; off keeps the choice. */
  await p.tap("#phone-menu [data-sound-switch]");
  await p.waitForFunction(() => document.querySelector("#phone-menu [data-sound-switch]").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
  const on = { ...(await read(p)), prefs: await prefs(p) };
  chk(on.rows[SW].checked === "true" && on.prefs && on.prefs.soundMuted === false && on.prefs.soundTheme === "click" && on.open && on.dialogs === 1,
    "one press turns Sound on, choosing Click where no sound was chosen, and opens nothing", JSON.stringify({ checked: on.rows[SW].checked, soundMuted: on.prefs && on.prefs.soundMuted, soundTheme: on.prefs && on.prefs.soundTheme, dialogs: on.dialogs }));
  await p.tap("#phone-menu [data-sound-switch]");
  await p.waitForFunction(() => document.querySelector("#phone-menu [data-sound-switch]").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
  const off = { ...(await read(p)), prefs: await prefs(p) };
  chk(off.rows[SW].checked === "false" && off.prefs.soundMuted === true && off.prefs.soundTheme === "click", "one press turns it off, and the sound chosen is kept", JSON.stringify({ checked: off.rows[SW].checked, soundMuted: off.prefs.soundMuted, soundTheme: off.prefs.soundTheme }));
  /* A profile with its own sounds: off silences them, on brings them back. */
  await p.evaluate(() => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles"));
    Object.assign(ps[0].preferences, { soundMuted: false, soundTheme: "typewriter", errorSound: "tick", bgSound: "brown", soundVolume: 0.3 });
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
  });
  await p.reload({ waitUntil: "load" });
  await p.waitForTimeout(300);
  const heard = () => p.evaluate(async () => {
    const S = await import("/assets/js/engine/sounds.js");
    const P = await import("/assets/js/profiles.js");
    return S.soundPrefsOf(P.getActive().preferences);
  });
  await p.tap("#header-menu");
  await p.waitForSelector("#phone-menu[open]", { timeout: 4000 }).catch(() => {});
  const shownOn = await p.evaluate(() => document.querySelector("#phone-menu [data-sound-switch]").getAttribute("aria-checked"));
  const h1 = await heard();
  await p.tap("#phone-menu [data-sound-switch]");
  await p.waitForFunction(() => document.querySelector("#phone-menu [data-sound-switch]").getAttribute("aria-checked") === "false", null, { timeout: 5000 }).catch(() => {});
  const kept = await prefs(p);
  const h2 = await heard();
  chk(shownOn === "true" && h1.theme === "typewriter" && h2.theme === "off" && kept.soundMuted === true && kept.soundTheme === "typewriter" && kept.errorSound === "tick" && kept.bgSound === "brown" && kept.soundVolume === 0.3,
    "with sounds chosen it shows on; off silences the key sound and keeps every choice", JSON.stringify({ shownOn, before: h1.theme, after: h2.theme, kept: { soundMuted: kept.soundMuted, soundTheme: kept.soundTheme, bgSound: kept.bgSound } }));
  await p.tap("#phone-menu [data-sound-switch]");
  await p.waitForFunction(() => document.querySelector("#phone-menu [data-sound-switch]").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
  const back = await prefs(p);
  const h3 = await heard();
  chk(back.soundMuted === false && back.soundTheme === "typewriter" && h3.theme === "typewriter" && h3.errorSound === "tick", "on again, the same sounds are back", JSON.stringify({ soundMuted: back.soundMuted, soundTheme: back.soundTheme, heard: h3.theme }));

  /* Dark theme: one press, in place. */
  const scheme = () => p.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  const light = await scheme();
  await p.tap("#phone-menu [data-theme-switch]");
  await p.waitForFunction(() => document.querySelector("#phone-menu [data-theme-switch]").getAttribute("aria-checked") === "true", null, { timeout: 5000 }).catch(() => {});
  const dark = { scheme: await scheme(), ...(await read(p)) };
  chk(light !== "dark" && dark.scheme === "dark" && dark.rows[DK].checked === "true" && dark.open && dark.dialogs === 1, "one press on Dark theme changes the theme, in place", JSON.stringify({ light, dark: dark.scheme, checked: dark.rows[DK].checked, dialogs: dark.dialogs }));
  await p.tap("#phone-menu [data-theme-switch]");
  await p.waitForTimeout(200);

  /* Search takes the menu's place. */
  await p.tap("#phone-menu [data-menu-search]");
  await p.waitForSelector("#site-search[open]", { timeout: 5000 }).catch(() => {});
  const se = await p.evaluate(() => ({ menu: document.getElementById("phone-menu").open, search: !!document.querySelector("#site-search[open]"), dialogs: document.querySelectorAll("dialog[open]").length }));
  chk(!se.menu && se.search && se.dialogs === 1, "Search opens the search in the menu's place: one dialog, not two", JSON.stringify(se));
  await p.keyboard.press("Escape");
  await p.evaluate(() => localStorage.clear());
  await ctx.close();

  /* Where the bar does not show: the sections first. */
  const land = await phoneCtx(740, 360);
  const q = await land.newPage(); watch(q, "I landscape");
  await q.goto(B + "/lessons/", { waitUntil: "load" });
  await q.waitForTimeout(300);
  await q.tap("#header-menu");
  await q.waitForSelector("#phone-menu[open]", { timeout: 4000 }).catch(() => {});
  await q.waitForTimeout(250);
  const l = await read(q);
  const first = l.rows.slice(0, sections.length);
  chk(JSON.stringify(first.map((r) => [r.label, r.href])) === JSON.stringify(sections) && first.every((r) => r.section && r.tag === "A" && r.chevron && r.h >= 48) && l.rows.length === want.length + sections.length,
    `held sideways, with no bar, the menu lists the ${sections.length} sections first, each to its page`, JSON.stringify(l.rows.map((r) => r.label)));
  chk(first.filter((r) => r.current).map((r) => r.label).join() === "Learn", "and marks the section of the page shown", JSON.stringify(first.map((r) => [r.label, r.current])));
  const reach = await q.evaluate(() => {
    const d = document.getElementById("phone-menu");
    d.scrollTop = d.scrollHeight;
    const last = [...d.querySelectorAll(".glist__row")].filter((e) => e.getClientRects().length).pop().getBoundingClientRect();
    return { bottom: Math.round(last.bottom), vh: innerHeight, sideways: d.scrollWidth - d.clientWidth };
  });
  chk(reach.bottom <= reach.vh && reach.sideways <= 0, "the whole sheet scrolls, so its last row can be reached", JSON.stringify(reach));
  await Promise.all([q.waitForURL(/\/menu\/library\/$/, { timeout: 8000 }).catch(() => {}), q.evaluate(() => document.querySelector('#phone-menu [data-menu-section="library"]').click())]);
  chk(/\/menu\/library\/$/.test(q.url()), "a section's row opens its section's page", q.url());
  await land.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
