#!/usr/bin/env node
/* The bottom bar on phones, and the header while a test runs
   (plans/navigation.md, section 7 and phases 4 and 5; the owner's
   decisions 9, 36 and 40 of 31 October in plans/app.md).

   What must hold:
     A. Where it shows. On phones in portrait (390x844, 360x740) the bar
        is there with five named tabs, Practice, Learn, Library, You and
        Menu, each at least 64 by 56. It is never there at 768 px and
        wider (768x1024, 1024x768, 1440x900), in landscape (844x390,
        740x360, 667x375, 568x320) or at 400% zoom (320x256); below
        768 px without it, the header carries a Menu button instead.
        From 768 px the header holds the four sections, and Settings and
        You are icon buttons at its top right (the owner's request of 7
        November 2026), each 44 by 44 and named; below 768 px neither is
        in the header, which the bar and the phone menu stand in for.
        With an unread announcement, on a computer, the dot is on You,
        with the count in its name.
     B. The current tab. The right one is marked on a sample of
        addresses, "page" on the tab's own page and "true" deeper in the
        section; Learn and Library, which open a sheet, are "true" on
        every page of theirs, the games included in Learn's since 1
        November; pages about the site mark none. With accounts on, the
        leaderboards and a ranked run mark You.
     C. When it steps aside, at once: a focused text field (the typing
        input, a form field), a visual viewport under 80% of the window
        (a phone keyboard), a run in progress (and it stays away if the
        text loses focus mid-run), the tap-to-type keyboard, an open
        dialog (the phone menu, search), and printing. It comes back
        with a short slide, and with none when reduced motion is asked.
     D. Living with it. The page's last line can be scrolled clear of
        it; the toast lifts above it; the back-to-top button gives way;
        the unread dot carries its count in the tab's name; its CSS pads
        the bottom by env(safe-area-inset-bottom) (read from the
        stylesheet: a headless browser has no inset).
     E. Pressing a tab: You, on Settings, opens Stats over the page
        (since 7 November, as everywhere: check-overlay-panels); on the
        stats page itself it scrolls to the top (Learn opens a sheet since
        1 November, so it no longer shows this). Menu opens the phone menu, marks the
        tab while open, and returns focus to it on close.
     F. The header while typing (the owner's request of 1 November
        2026: always shown, so nothing moves as a run begins). At
        1440x900 it stays at full strength through the first keys, and
        the test bar, which is in the page, still steps aside and comes
        back on a mouse move. On a 390x844 phone the test bar is in the
        header's row; tapping the text and typing moves neither the
        header nor the text, and the bar stays in view.
     G. The run mark is shared: a game sets body[data-running] while it
        runs, which hides the bar, and clears it when it ends.
     H. The Library tab opens a sheet (the owner's request of 1
        November; plans/navigation.md, section 12): a dialog named
        Library holding the Library menu's seven links, in its order, each
        a 48 px row, the current page's marked; the tab says it is
        expanded while it is open. It closes on a tap outside it, a swipe
        down, Escape, its Close button and Back, each time with focus
        back on the tab and the history as it was; a short swipe settles
        back. A link in it opens its page in place of the sheet's history
        entry, so Back returns to the page the sheet was opened on.
        Opening and closing it shift nothing, and a press before the
        page's script has run still reaches the library.
     I. The Learn tab opens a sheet too (the owner's decision of 1
        November, evening; plans/parity.md, section 11, item 2): a dialog
        named Learn holding Next lesson, Lessons, Drills, Challenges and
        Games, to the pages the Learn menu names, each a 48 px row, the
        current page's marked. Next lesson follows this browser's
        progress, as the menus' does. Escape closes it with focus back on
        the tab; a link opens its page, where Learn is current; a game
        page marks Learn; and a press before the page's script has run
        still reaches the lessons.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-bottom-bar.mjs
   (npm run bottom-bar; run with the same GT_ACCOUNTS as the build) */
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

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
const watch = (p, label) => p.on("pageerror", (e) => errors.push(`${label}: ${String(e).slice(0, 160)}`));

/* ---------------------------------------------------------------- A */
console.log("\nA. where the bar shows");
for (const [w, h] of [[390, 844], [360, 740]]) {
  const ctx = await phoneCtx(w, h);
  const p = await ctx.newPage(); watch(p, `${w}x${h}`);
  await p.goto(B + "/about/", { waitUntil: "load" });
  const st = await barState(p);
  const tabs = await p.$$eval("#tab-bar .tab-bar__tab", (els) => els.map((t) => {
    const r = t.getBoundingClientRect();
    return { label: t.querySelector(".tab-bar__label").textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), tag: t.tagName };
  }));
  chk(st.shown, `${w}x${h}: the bar shows on a phone in portrait`);
  chk(tabs.map((t) => t.label).join() === "Practice,Learn,Library,You,Menu", `${w}x${h}: five tabs with their names`, tabs.map((t) => t.label).join(", "));
  chk(tabs.every((t) => t.w >= 64 && t.h >= 56), `${w}x${h}: every tab is at least 64 by 56`, tabs.map((t) => `${t.w}x${t.h}`).join(" "));
  chk(tabs.map((t) => t.tag).join() === "A,BUTTON,BUTTON,A,BUTTON", `${w}x${h}: two links and three buttons (Learn, Library and Menu open a sheet)`, tabs.map((t) => t.tag).join());
  const landmark = await p.evaluate(() => { const b = document.getElementById("tab-bar"); return b.tagName === "NAV" && b.getAttribute("aria-label") === "Primary"; });
  chk(landmark, `${w}x${h}: it is the Primary navigation landmark`);
  const hm = await p.evaluate(() => getComputedStyle(document.getElementById("header-menu")).display);
  chk(hm === "none", `${w}x${h}: with the bar there, the header has no Menu button`, hm);
  const tools = await p.evaluate(() => ["header-settings", "section-button-you"].map((id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }));
  chk(tools.every((x) => !x), `${w}x${h}: the header has no Settings or You button`, JSON.stringify(tools));
  await ctx.close();
}
for (const [w, h, touch] of [[768, 1024, true], [1024, 768, false], [1440, 900, false], [844, 390, true], [740, 360, true], [667, 375, true], [568, 320, true], [320, 256, true]]) {
  const ctx = touch ? await phoneCtx(w, h) : await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  const p = await ctx.newPage(); watch(p, `${w}x${h}`);
  await p.goto(B + "/about/", { waitUntil: "load" });
  const st = await barState(p);
  chk(!st.shown, `${w}x${h}: no bar`);
  if (w < 768) {
    const hm = await p.evaluate(() => { const b = document.getElementById("header-menu"); return getComputedStyle(b).display !== "none" && b.getBoundingClientRect().width >= 44; });
    chk(hm, `${w}x${h}: the header carries the Menu button instead`);
    const tools = await p.evaluate(() => ["header-settings", "section-button-you"].map((id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }));
    chk(tools.every((x) => !x), `${w}x${h}: the header has no Settings or You button`, JSON.stringify(tools));
  } else {
    const sections = await p.evaluate(() => [...document.querySelectorAll("[data-section-button]")].filter((b) => b.offsetParent !== null).length);
    chk(sections === 4, `${w}x${h}: the header holds the four sections`, sections);
    const tools = await p.evaluate(() => ["header-settings", "section-button-you"].map((id) => {
      const e = document.getElementById(id);
      const r = e && e.getBoundingClientRect();
      /* "At the top right": the last of the header's tools, nothing after
         it in the header, which ends on the page's column (alignment,
         --frame-pad), not on the window's edge. */
      const tools = e && e.closest(".site-header__tools");
      const last = !!tools && [...tools.children].filter((c) => c.getClientRects().length > 0).pop().contains(e);
      return e && e.getClientRects().length > 0 ? { id, w: Math.round(r.width), h: Math.round(r.height), right: Math.round(document.documentElement.clientWidth - r.right), last, name: e.getAttribute("aria-label"), href: e.getAttribute("href"), icon: !!e.querySelector("svg.icon") } : { id, shown: false };
    }));
    chk(tools.every((t) => t.w >= 44 && t.h >= 44 && t.icon) && tools[0].name === "Settings" && tools[0].href === "/settings/" && tools[1].name === "You" && tools[1].last,
      `${w}x${h}: Settings and You are 44 px icon buttons at the top right`, JSON.stringify(tools));
  }
  await ctx.close();
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the current tab");
{
  const books = readdirSync(resolve("_site/library"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const quotes = readdirSync(resolve("_site/quotes"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const stories = readdirSync(resolve("_site/stories"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const SAMPLE = [
    ["/", "practice", "page"], ["/practice/", "practice", "true"], ["/practice/?mode=quote&quote=daily", "practice", "true"],
    ["/custom/", "practice", "true"], ["/games/", "learn", "true"], ["/practice/race/", "learn", "true"], ["/practice/storm/", "learn", "true"],
    ["/lessons/", "learn", "true"], ["/practice/?lesson=1", "learn", "true"], ["/drills/", "learn", "true"],
    ["/practice/?drill=home-row", "learn", "true"], ["/challenges/", "learn", "true"], ["/practice/?mode=time&duration=60&challenge=sprint", "learn", "true"],
    ["/library/", "library", "true"], [`/library/${books[0]}/`, "library", "true"], ["/quotes/", "library", "true"],
    ["/idioms/", "library", "true"], ["/parables/", "library", "true"], ["/wikipedia/", "library", "true"], ["/wordlists/", "library", "true"],
    ["/stories/", "library", "true"], [`/stories/${stories[0]}/`, "library", "true"],
    ["/speeches/", "library", "true"], ["/speeches/gettysburg-address/", "library", "true"],
    [`/quotes/${quotes[0]}/`, "library", "true"], ["/poetry/", "library", "true"], ["/wordlists/en-1k/", "library", "true"],
    ["/stats/", "you", "page"], ["/settings/", "you", "true"], ["/inbox/", "you", "true"],
    ["/about/", null, null], ["/guide/", null, null], ["/privacy/", null, null],
  ];
  if (ACCOUNTS) SAMPLE.push(["/leaderboards/", "you", "true"], ["/practice/?ranked=daily", "you", "true"]);
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "B");
  const wrong = [];
  for (const [url, tab, kind] of SAMPLE) {
    await p.goto(B + url, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(150);
    const marks = await p.$$eval("#tab-bar .tab-bar__tab:not(.tab-bar__tab--menu)", (els) => els.filter((t) => t.hasAttribute("aria-current")).map((t) => [t.dataset.tab, t.getAttribute("aria-current")]));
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
  chk((await barState(p)).shown, "before a run, the bar shows on the practice page");
  await p.focus("#tt-input");
  await p.waitForTimeout(50);
  let st = await barState(p);
  chk(!st.shown && /focus/.test(st.hide), "the typing input takes focus: the bar goes at once", JSON.stringify(st));
  await p.keyboard.type("the", { delay: 50 });
  const running = await p.evaluate(() => document.body.hasAttribute("data-running") && document.getElementById("tt-stage").dataset.state === "running");
  chk(running, "the first key marks a run in progress on <body>");
  await p.evaluate(() => document.getElementById("tt-input").blur());
  await p.waitForTimeout(80);
  st = await barState(p);
  chk(!st.shown && /running/.test(st.hide) && !/focus/.test(st.hide), "with the keyboard closed mid-run, it stays away", JSON.stringify(st));
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 });
  const target = await p.evaluate(() => window.__tt && window.__tt.target);
  await p.focus("#tt-input");
  await p.keyboard.type(target, { delay: 15 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.waitForTimeout(100);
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
    await p.waitForTimeout(50);
    chk((await barState(p)).shown, "and comes back when it lets go");
  } else chk(false, "the contact page has a field to focus");

  await p.goto(B + "/about/", { waitUntil: "load" });
  await p.evaluate(() => window.__setVV(window.innerHeight * 0.6));
  await p.waitForTimeout(50);
  st = await barState(p);
  chk(!st.shown && /keyboard/.test(st.hide), "the visual viewport shrinks under 80% of the window: the bar goes", JSON.stringify(st));
  await p.evaluate(() => window.__setVV(window.innerHeight * 0.9));
  await p.waitForTimeout(50);
  st = await barState(p);
  chk(st.shown, "at 90% it is back", JSON.stringify(st));
  const anim = await p.evaluate(() => { const b = document.getElementById("tab-bar"); return { returning: b.hasAttribute("data-returning"), name: getComputedStyle(b).animationName }; });
  chk(anim.returning && anim.name === "tab-bar-in", "it comes back with a short slide", JSON.stringify(anim));

  await p.evaluate(() => document.body.classList.add("has-vkbd"));
  await p.waitForTimeout(50);
  st = await barState(p);
  chk(!st.shown && /vkbd/.test(st.hide), "the tap-to-type keyboard is on: the bar goes", JSON.stringify(st));
  await p.evaluate(() => document.body.classList.remove("has-vkbd"));
  await p.waitForTimeout(50);

  await p.click(".tab-bar__tab--menu");
  await p.waitForTimeout(100);
  st = await barState(p);
  chk(!st.shown && /dialog/.test(st.hide), "the phone menu is open: the bar is under it", JSON.stringify(st));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  await p.evaluate(() => window.openSearch());
  await p.waitForTimeout(150);
  st = await barState(p);
  chk(!st.shown && /dialog/.test(st.hide), "search is open: the bar steps aside", JSON.stringify(st));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  chk((await barState(p)).shown, "closed again, it is back");

  await p.emulateMedia({ media: "print" });
  st = await barState(p);
  chk(!st.shown, "printing: no bar on paper", JSON.stringify(st));
  await p.emulateMedia({ media: "screen" });
  await ctx.close();

  const rm = await phoneCtx(390, 844, { reducedMotion: "reduce" });
  const q = await rm.newPage();
  await q.goto(B + "/about/", { waitUntil: "load" });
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
  await p.goto(B + "/about/", { waitUntil: "load" });
  const clear = await p.evaluate(async () => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 200));
    const bar = document.getElementById("tab-bar").getBoundingClientRect();
    const last = document.querySelector(".site-footer__copy").getBoundingClientRect();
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

  /* An unread announcement: the dot on Menu, which holds the Inbox, with
     the count in the name; You opens the stats page and has neither. */
  await p.evaluate(() => {
    const ps = [{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, sessions: [] }];
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  });
  await p.goto(B + "/about/", { waitUntil: "load" });
  const dot = await p.evaluate(() => {
    const tab = document.querySelector('#tab-bar [data-tab="menu"]');
    const you = document.querySelector("[data-you-tab]");
    const n = (document.getElementById("site-header").getAttribute("data-inbox-dates") || "").split(" ").filter(Boolean).length;
    const d = tab.querySelector("[data-inbox-dot]");
    return { n, shown: !!d && !d.hidden && d.getBoundingClientRect().width > 0, name: tab.getAttribute("aria-label"), youDot: !!you.querySelector("[data-inbox-dot]"), youName: you.getAttribute("aria-label") };
  });
  chk(dot.shown && dot.name === `Menu, ${dot.n} unread ${dot.n === 1 ? "announcement" : "announcements"}` && !dot.youDot && dot.youName === null, "the unread dot is on Menu, with its count in the tab's name, and not on You", JSON.stringify(dot));
  {
    /* On a computer the same dot is on You at the top right. */
    const dctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
    const d = await dctx.newPage(); watch(d, "1280x800");
    await d.goto(B + "/about/", { waitUntil: "load" });
    await d.evaluate(() => {
      const ps = [{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, sessions: [] }];
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
      localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
    });
    await d.goto(B + "/about/", { waitUntil: "load" });
    const you = await d.evaluate(() => {
      const b = document.getElementById("section-button-you");
      const dot = b.querySelector("[data-inbox-dot]");
      const r = dot && dot.getBoundingClientRect(), br = b.getBoundingClientRect();
      const n = (document.getElementById("site-header").getAttribute("data-inbox-dates") || "").split(" ").filter(Boolean).length;
      return { n, shown: !!dot && !dot.hidden && r.width > 0 && r.left >= br.left && r.right <= br.right && r.top >= br.top, name: b.getAttribute("aria-label") };
    });
    chk(you.shown && you.name === `You, ${you.n} unread ${you.n === 1 ? "announcement" : "announcements"}`, "1280x800: the unread dot is on You at the top right, with the count in its name", JSON.stringify(you));
    await dctx.close();
  }
  await p.tap('#tab-bar [data-tab="menu"]');
  await p.waitForSelector("#phone-menu[open]", { timeout: 4000 }).catch(() => {});
  const news = await p.evaluate(() => {
    const a = document.querySelector("#phone-menu [data-inbox-news]");
    const r = a && a.getBoundingClientRect();
    return a ? { hidden: a.hidden, text: a.textContent.replace(/\s+/g, " ").trim(), href: a.getAttribute("href"), inView: r.top >= 0 && r.bottom <= innerHeight, h: Math.round(r.height) } : null;
  });
  chk(news && !news.hidden && news.href === "/inbox/" && /^\d+ new announcements? in your inbox$/.test(news.text) && news.inView && news.h >= 44, "the menu it opens shows, without scrolling, a line naming the new announcements that opens the inbox", JSON.stringify(news));
  await Promise.all([p.waitForURL(/\/inbox\/$/, { timeout: 8000 }).catch(() => {}), p.tap("#phone-menu [data-inbox-news]")]);
  chk(/\/inbox\/$/.test(p.url()), "and a tap on it opens the inbox", p.url());
  await p.evaluate(() => localStorage.clear());
  await ctx.close();
}

/* ---------------------------------------------------------------- E */
console.log("\nE. pressing a tab");
{
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "E");
  /* You opens Stats over the page you are on (panels.js, the owner's
     request of 7 November 2026), Settings included. */
  await p.goto(B + "/settings/", { waitUntil: "load" });
  await p.tap('#tab-bar [data-tab="you"]');
  await p.waitForSelector('#gt-panel[open][data-panel="stats"][data-ready]', { timeout: 8000 }).catch(() => {});
  const over = await p.evaluate(() => ({ url: location.pathname, page: document.body.dataset.page, open: !!document.querySelector('#gt-panel[open][data-panel="stats"]') }));
  chk(over.url === "/stats/" && over.page === "settings" && over.open, "the You tab on a deeper page opens Stats over it", JSON.stringify(over));
  await p.keyboard.press("Escape");
  await p.goto(B + "/stats/", { waitUntil: "load" });
  await p.evaluate(() => window.scrollTo(0, 1200));
  await p.waitForTimeout(100);
  const before = p.url();
  await p.tap('#tab-bar [data-tab="you"]');
  await p.waitForTimeout(900);
  const y = await p.evaluate(() => window.scrollY);
  chk(p.url() === before && y < 5, "on its own page it scrolls to the top instead", `${p.url()} y=${y}`);
  await p.tap(".tab-bar__tab--menu");
  await p.waitForTimeout(200);
  const open = await p.evaluate(() => ({ open: document.getElementById("phone-menu").open, expanded: document.querySelector(".tab-bar__tab--menu").getAttribute("aria-expanded") }));
  chk(open.open && open.expanded === "true", "Menu opens the phone menu and marks the tab while it is open", JSON.stringify(open));
  await p.tap("[data-menu-close]");
  await p.waitForTimeout(200);
  const closed = await p.evaluate(() => ({ open: document.getElementById("phone-menu").open, expanded: document.querySelector(".tab-bar__tab--menu").getAttribute("aria-expanded"), focus: document.activeElement.classList.contains("tab-bar__tab--menu") }));
  chk(!closed.open && closed.expanded === "false" && closed.focus, "Close shuts it and focus is back on the Menu tab", JSON.stringify(closed));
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
  await p.waitForTimeout(400);
  chk(await op() === 1, "before a run the header is fully there");
  const top0 = await p.evaluate(() => Math.round(document.getElementById("tt-stage").getBoundingClientRect().top));
  await p.keyboard.type("the", { delay: 60 });
  await p.waitForTimeout(300);
  chk(await op() === 1, "on the first key it stays at full strength", await op());
  chk(await p.evaluate(() => !document.querySelector(".site-header #tt-bar")), "on a computer the test bar is in the page, not the header");
  // The fade takes a moment, longer on a busy machine: wait for it to end.
  await p.waitForFunction(() => Number(getComputedStyle(document.getElementById("tt-bar")).opacity) <= 0.1, null, { timeout: 1500 }).catch(() => {});
  chk(await barOp() <= 0.1, "and the bar steps aside while the run goes", await barOp());
  await p.mouse.move(300, 300);
  await p.mouse.move(340, 320);
  await p.waitForTimeout(300);
  chk(await barOp() === 1, "a mouse move brings the bar back", await barOp());
  await p.keyboard.type(" a", { delay: 60 });
  await p.waitForTimeout(300);
  const top1 = await p.evaluate(() => Math.round(document.getElementById("tt-stage").getBoundingClientRect().top));
  chk(await op() === 1 && top1 === top0, "the header stays and the text has not moved", `${await op()} ${top0} -> ${top1}`);
  await p.focus("#tt-input");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(500);
  chk(await op() === 1 && !(await p.evaluate(() => document.body.hasAttribute("data-running"))), "when the run ends it is still there", await op());
  await ctx.close();

  const ph = await phoneCtx();
  const q = await ph.newPage(); watch(q, "F phone");
  await q.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await q.waitForSelector(".tt-char", { timeout: 15000 });
  await q.waitForTimeout(300);
  const where = () => q.evaluate(() => {
    const h = document.getElementById("site-header").getBoundingClientRect();
    const bar = document.getElementById("tt-bar");
    const text = document.getElementById("tt-stage").getBoundingClientRect();
    return { headerTop: Math.round(h.top), headerBottom: Math.round(h.bottom), text: Math.round(text.top), scroll: Math.round(scrollY),
      barInHeader: !!document.querySelector(".site-header #tt-bar"), barOp: Number(getComputedStyle(bar).opacity), focus: document.activeElement.id };
  });
  const w0 = await where();
  chk(w0.barInHeader && w0.headerTop === 0, "on a phone the test bar sits in the header's row", JSON.stringify(w0));
  await q.tap("#tt-text");
  await q.waitForTimeout(400);
  const w1 = await where();
  chk(w1.focus === "tt-input" && w1.headerTop === 0 && w1.text === w0.text && w1.scroll === w0.scroll, "tapping the text moves neither the header nor the text", JSON.stringify({ w0, w1 }));
  await q.keyboard.type("the", { delay: 60 });
  await q.waitForTimeout(300);
  const w2 = await where();
  chk(w2.headerTop === 0 && w2.text === w0.text && w2.scroll === w0.scroll, "nor does the first key", JSON.stringify(w2));
  chk(w2.barOp === 1, "and the bar stays in view, in the header, while the run goes", JSON.stringify(w2));
  await q.keyboard.type(" of", { delay: 60 });
  const y2 = await q.evaluate(() => window.scrollY);
  chk(y2 === w0.scroll, "nothing moves once typing starts", `${w0.scroll} -> ${y2}`);
  await q.evaluate(() => document.getElementById("tt-input").blur());
  await q.evaluate(() => { const b = document.querySelector("[data-tt-stop]"); if (b) b.click(); });
  await q.waitForTimeout(600);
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
  await p.waitForTimeout(400);
  await p.tap("#game-start");
  await p.waitForTimeout(600);
  const on = await p.evaluate(() => ({ running: document.body.hasAttribute("data-running"), hide: document.getElementById("tab-bar").dataset.hide }));
  chk(on.running && /running/.test(on.hide), "starting a game marks the run and the bar steps aside", JSON.stringify(on));
  /* The games' shell: Pause, then End round. */
  await p.tap("#game-pause");
  await p.waitForTimeout(200);
  await p.tap("#gx-quit");
  await p.waitForTimeout(600);
  const off = await p.evaluate(() => document.body.hasAttribute("data-running"));
  chk(!off, "ending it clears the mark", String(off));
  await ctx.close();
}

/* ---------------------------------------------------------------- H */
console.log("\nH. the Library sheet");
{
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
  const want = nav.sections.find((s) => s.id === "library").groups.flatMap((g) => g.items.map((i) => [i.label, i.href]));
  const ctx = await phoneCtx();
  await ctx.addInitScript(() => {
    window.__shifts = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shifts.push(e.value); }).observe({ type: "layout-shift", buffered: true }); } catch {}
  });
  const p = await ctx.newPage(); watch(p, "H");
  const sheet = () => p.evaluate(() => {
    const d = document.getElementById("library-sheet");
    const t = document.querySelector('#tab-bar [data-tab="library"]');
    const a = document.activeElement;
    return { open: !!(d && d.open), expanded: t && t.getAttribute("aria-expanded"), focusTab: a === t, len: history.length, url: location.pathname };
  });
  await p.goto(B + "/quotes/", { waitUntil: "load" });
  await p.waitForTimeout(400);
  const len0 = await p.evaluate(() => history.length);
  await p.evaluate(() => { window.__shifts = []; });
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(300);
  const o = await p.evaluate(() => {
    const d = document.getElementById("library-sheet");
    const links = [...d.querySelectorAll("a[href]")];
    return {
      open: d.open, modal: d.matches(":modal"), name: document.getElementById(d.getAttribute("aria-labelledby"))?.textContent.trim(),
      links: links.map((a) => [a.textContent.trim(), a.getAttribute("href")]), heights: links.map((a) => Math.round(a.getBoundingClientRect().height)),
      current: links.filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.getAttribute("href")),
      expanded: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-expanded"),
      bottom: Math.round(d.querySelector(".tab-sheet__inner").getBoundingClientRect().bottom), vh: innerHeight,
      close: !!d.querySelector("[data-sheet-close]"),
    };
  });
  chk(o.open && o.modal && o.name === "Library", "the Library tab opens a modal sheet named Library", JSON.stringify({ open: o.open, modal: o.modal, name: o.name }));
  chk(JSON.stringify(o.links) === JSON.stringify(want), "it holds the Library menu's links, in its order", JSON.stringify(o.links));
  chk(o.heights.every((h) => h >= 48), "each a row at least 48 px tall", o.heights.join(" "));
  chk(JSON.stringify(o.current) === '["/quotes/"]', "the current page's link is marked", JSON.stringify(o.current));
  chk(o.expanded === "true" && o.bottom === o.vh && o.close, "the tab says it is expanded; the sheet sits on the bottom edge, with a Close button", JSON.stringify({ expanded: o.expanded, bottom: o.bottom, vh: o.vh }));
  const bar = await barState(p);
  chk(!bar.shown && /dialog/.test(bar.hide), "the bar steps aside under it", JSON.stringify(bar));

  /* Escape. */
  await p.keyboard.press("Escape");
  await p.waitForTimeout(250);
  let s = await sheet();
  chk(!s.open && s.expanded === "false" && s.focusTab && s.len >= len0, "Escape closes it, focus back on the tab", JSON.stringify(s));
  await p.waitForTimeout(150);
  const afterEsc = await p.evaluate(() => history.state);
  chk(!afterEsc || !afterEsc.gtSheet, "and the sheet's history entry is gone", JSON.stringify(afterEsc));

  /* A tap outside it. */
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(300);
  await p.touchscreen.tap(195, 120);
  await p.waitForTimeout(250);
  s = await sheet();
  chk(!s.open && s.focusTab && s.url === "/quotes/", "a tap outside it closes it, focus back on the tab", JSON.stringify(s));

  /* Close. */
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(300);
  await p.tap("#library-sheet [data-sheet-close]");
  await p.waitForTimeout(250);
  s = await sheet();
  chk(!s.open && s.focusTab, "its Close button closes it", JSON.stringify(s));

  /* Back. */
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(300);
  await p.goBack({ waitUntil: "commit" }).catch(() => {});
  await p.waitForTimeout(300);
  s = await sheet();
  chk(!s.open && s.url === "/quotes/" && s.focusTab, "Back closes it and stays on the page", JSON.stringify(s));
  const lenBack = await p.evaluate(() => history.length);

  /* Swipe down: short settles back, long closes. */
  const swipe = (dy) => p.evaluate(async (dy) => {
    const el = document.querySelector("#library-sheet .tab-sheet__inner");
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + 30;
    const t = (yy) => new Touch({ identifier: 1, target: el, clientX: x, clientY: yy });
    el.dispatchEvent(new TouchEvent("touchstart", { touches: [t(y)], changedTouches: [t(y)], bubbles: true }));
    for (let i = 1; i <= 8; i++) {
      el.dispatchEvent(new TouchEvent("touchmove", { touches: [t(y + (dy * i) / 8)], changedTouches: [t(y + (dy * i) / 8)], bubbles: true }));
      await new Promise((r) => setTimeout(r, 40));
    }
    el.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [t(y + dy)], bubbles: true }));
  }, dy);
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(300);
  await swipe(30);
  await p.waitForTimeout(300);
  const settled = await p.evaluate(() => ({ open: document.getElementById("library-sheet").open, transform: document.querySelector("#library-sheet .tab-sheet__inner").style.transform }));
  chk(settled.open && !settled.transform, "a short swipe down settles it back", JSON.stringify(settled));
  await swipe(160);
  await p.waitForTimeout(400);
  s = await sheet();
  chk(!s.open && s.focusTab, "a swipe down closes it", JSON.stringify(s));
  await p.waitForTimeout(200);
  const shifts = await p.evaluate(() => window.__shifts);
  chk(shifts.length === 0, "opening and closing it shifted nothing on the page", JSON.stringify(shifts));

  /* A link: its page, in place of the sheet's history entry. */
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(300);
  const before = await p.evaluate(() => history.length);
  await Promise.all([p.waitForURL(/\/poetry\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#library-sheet a[href="/poetry/"]')]);
  await p.waitForLoadState("load");
  const landed = await p.evaluate(() => ({ url: location.pathname, len: history.length, tab: document.querySelector('#tab-bar [data-tab="library"]').getAttribute("aria-current") }));
  chk(landed.url === "/poetry/" && landed.len === before && landed.tab === "true", "a link opens its page in place of the sheet's history entry; Library is current there", JSON.stringify({ ...landed, before }));
  await p.goBack({ waitUntil: "load" });
  const back = await p.evaluate(() => ({ url: location.pathname, state: history.state }));
  chk(back.url === "/quotes/" && !(back.state && back.state.gtSheet), "and one Back returns to the page the sheet was opened on, not to its sheet", JSON.stringify(back));
  chk(lenBack >= len0, "(the history never lost an entry)", `${len0} -> ${lenBack}`);

  /* Before the page's script has run, a press reaches the library. */
  const noJs = await phoneCtx(390, 844, { javaScriptEnabled: true });
  const q = await noJs.newPage();
  await q.route(/\/assets\/js\/main\.js/, (r) => r.abort());
  await q.goto(B + "/about/", { waitUntil: "load" });
  await Promise.all([q.waitForURL(/\/library\/$/, { timeout: 8000 }).catch(() => {}), q.tap('#tab-bar [data-tab="library"]')]);
  chk(/\/library\/$/.test(q.url()), "without the page's script a press on Library goes to the library", q.url());
  await noJs.close();

  /* Widened past the bar: no sheet left open. */
  await p.tap('#tab-bar [data-tab="library"]');
  await p.waitForTimeout(250);
  await p.setViewportSize({ width: 900, height: 844 });
  await p.waitForTimeout(250);
  chk(!(await p.evaluate(() => document.getElementById("library-sheet").open)), "widened past the bar, the sheet closes with it");
  await ctx.close();

  const rm = await phoneCtx(390, 844, { reducedMotion: "reduce" });
  const r = await rm.newPage();
  await r.goto(B + "/about/", { waitUntil: "load" });
  await r.tap('#tab-bar [data-tab="library"]');
  await r.waitForTimeout(50);
  const anim = await r.evaluate(() => getComputedStyle(document.querySelector("#library-sheet .tab-sheet__inner")).animationName);
  chk(anim === "none", "with reduced motion it appears at once", anim);
  await rm.close();
}

/* ---------------------------------------------------------------- I */
console.log("\nI. the Learn sheet");
{
  const nav = (await import(pathToFileURL(resolve("src/_data/navigation.js")).href)).default;
  const learn = nav.sections.find((s) => s.id === "learn");
  const own = (g) => (g.items.find((i) => /^\/[a-z-]+\/$/.test(i.href)) || {}).href;
  const want = [["Next lesson", `/practice/?lesson=${nav.courseOrder[0]}`], ...learn.groups.map((g) => [g.label, own(g)])];
  const ctx = await phoneCtx();
  const p = await ctx.newPage(); watch(p, "I");
  await p.goto(B + "/drills/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  await p.tap('#tab-bar [data-tab="learn"]');
  await p.waitForTimeout(300);
  const o = await p.evaluate(() => {
    const d = document.getElementById("learn-sheet");
    const links = [...d.querySelectorAll("a[href]")];
    return {
      open: d.open, modal: d.matches(":modal"), name: document.getElementById(d.getAttribute("aria-labelledby"))?.textContent.trim(),
      links: links.map((a) => [a.textContent.trim(), a.getAttribute("href")]), heights: links.map((a) => Math.round(a.getBoundingClientRect().height)),
      current: links.filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.getAttribute("href")),
      expanded: document.querySelector('#tab-bar [data-tab="learn"]').getAttribute("aria-expanded"),
    };
  });
  chk(o.open && o.modal && o.name === "Learn" && o.expanded === "true", "the Learn tab opens a modal sheet named Learn, and says it is expanded", JSON.stringify({ open: o.open, modal: o.modal, name: o.name, expanded: o.expanded }));
  chk(JSON.stringify(o.links) === JSON.stringify(want) && want.map(([l]) => l).join() === "Next lesson,Lessons,Drills,Challenges,Games", "it holds Next lesson, Lessons, Drills, Challenges and Games, to the pages the Learn menu names", JSON.stringify(o.links));
  chk(o.heights.every((h) => h >= 48), "each a row at least 48 px tall", o.heights.join(" "));
  chk(JSON.stringify(o.current) === '["/drills/"]', "the current page's link is marked", JSON.stringify(o.current));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(250);
  const s = await p.evaluate(() => ({ open: document.getElementById("learn-sheet").open, focusTab: document.activeElement === document.querySelector('#tab-bar [data-tab="learn"]') }));
  chk(!s.open && s.focusTab, "Escape closes it, focus back on the tab", JSON.stringify(s));
  await p.tap('#tab-bar [data-tab="learn"]');
  await p.waitForTimeout(300);
  await Promise.all([p.waitForURL(/\/games\/$/, { timeout: 8000 }).catch(() => {}), p.tap('#learn-sheet a[href="/games/"]')]);
  await p.waitForLoadState("load");
  const g = await p.evaluate(() => ({ url: location.pathname, tab: document.querySelector('#tab-bar [data-tab="learn"]').getAttribute("aria-current"), practice: document.querySelector('#tab-bar [data-tab="practice"]').getAttribute("aria-current") }));
  chk(g.url === "/games/" && g.tab === "true" && g.practice === null, "Games opens the games page, where Learn is the current tab", JSON.stringify(g));
  await p.goto(B + "/practice/boss/", { waitUntil: "load" });
  chk(await p.evaluate(() => document.querySelector('#tab-bar [data-tab="learn"]').getAttribute("aria-current")) === "true", "a game page marks Learn too");

  /* Next lesson follows this browser's progress, as the menus' does. */
  await p.goto(B + "/about/", { waitUntil: "load" });
  await p.evaluate((first) => {
    const ps = [{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: {}, sessions: [], lessonBests: { [first]: { wpm: 30, acc: 99 } } }];
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, nav.courseOrder[0]);
  await p.goto(B + "/about/", { waitUntil: "load" });
  const next = `/practice/?lesson=${nav.courseOrder[1]}`;
  await p.waitForFunction((next) => document.querySelector("#learn-sheet [data-next-lesson]").getAttribute("href") === next, next, { timeout: 8000 }).catch(() => {});
  const nl = await p.evaluate(() => ({ sheet: document.querySelector("#learn-sheet [data-next-lesson]").getAttribute("href"), panel: document.querySelector("#section-panel-learn [data-next-lesson]").getAttribute("href") }));
  chk(nl.sheet === next && nl.panel === next, "Next lesson in the sheet follows this browser's progress, as the Learn menu's does", JSON.stringify({ ...nl, want: next }));
  await p.evaluate(() => localStorage.clear());
  await ctx.close();

  const noJs = await phoneCtx();
  const q = await noJs.newPage();
  await q.route(/\/assets\/js\/main\.js/, (r) => r.abort());
  await q.goto(B + "/about/", { waitUntil: "load" });
  await Promise.all([q.waitForURL(/\/lessons\/$/, { timeout: 8000 }).catch(() => {}), q.tap('#tab-bar [data-tab="learn"]')]);
  chk(/\/lessons\/$/.test(q.url()), "without the page's script a press on Learn goes to the lessons", q.url());
  await noJs.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
