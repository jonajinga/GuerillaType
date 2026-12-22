#!/usr/bin/env node
/* The header's section panels and your picture's menu must fit the window
   and scroll (plans/navigation.md, phases 2 and 3).

   The old panels were a fixed 760px tall with overflow:hidden, anchored
   below a 58px header -- so they needed 818px of viewport before they
   fit. On a 1440x768 laptop 71px of every panel hung below the fold with
   no way to reach it. The new panels are as tall as their links and no
   taller; past the window they scroll, with fade cues that show only
   when there is more. The phone menu scrolls as one sheet, so a
   landscape phone reaches every link (the old drawer's list was 0 to
   45 px tall there).

   Header panels at 1440x768, 1440x600, 1024x600, 768x1024 (touch) and
   844x390 (touch, a landscape phone wide enough for the header).

   The header itself fits: at 768x1024 (touch), 1024x768, 1280x800 and
   1600x900, on a page and during a run, in a light and a dark theme,
   every control in it is whole, inside the window, at least 44 px each
   way (the mark too) and clear of every other, the name beside the
   mark is not cut short, and the page does not scroll sideways. On a
   phone (390x844 and 360x640, touch) it holds the mark and the name,
   and Search (and Ask the guide with accounts), each 44 px; your picture
   is the bar's last tab, You, there (release 400; before it, the header's
   picture opened your menu, release 200). On the test's page the test's
   controls take the place of the name, and during a run your picture is
   back in the header and Search is not shown. At 768 px Search is an
   icon button; from 1024 px it is a field (release 400).
   Held sideways (568x320, 740x360), your picture's menu opens as a
   sheet that scrolls to its last row, its top row staying put.

   Since release 200 the header holds Practice, Compete (with
   accounts), Library, Play and Learn, then your picture, each
   section with a panel of its own that shows all its groups side by
   side as columns (release 76, M.6; the owner, 22 November 2026).
   Since the Apple way (the owner, 22 November 2026) a section's panel
   is as wide as the window and leads with its large places; the
   panel's content is the box that holds both (.section-panel__inner).

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-nav-scroll.mjs
          (run with the same GT_ACCOUNTS as the build) */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const site = (await import(pathToFileURL(resolve("src/_data/site.js")).href)).default;
const ACCOUNTS = site.accounts.enabled;
/* Ask the guide's button, while the guide is shown (src/_data/site.js,
   help; put away on December 15, 2026): with it put away, the header's
   tools are checked without it, so the button must be absent. */
const GUIDE = !!(site.help && site.help.on);
/* The header's sections: Practice, Library, Play and Learn without
   accounts; with them Practice, Compete, Library and Learn, since
   Compete stands where Play stood and holds the games (release 385,
   the owner, December 10, 2026). Four in either build. Your picture
   opens a menu of its own since release 200 (check-picture-menu). */
const SECTIONS = 4;
const SECTIONS_SAID = ACCOUNTS ? "four section buttons, Compete among them and no Play" : "four section buttons, Play among them";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* Service worker blocked: pwa.js reloads on controllerchange, and a
   reload landing mid-measurement rebuilds the DOM under it. */
const b = await chromium.launch();

const PANEL_SIZES = [
  { width: 1440, height: 768 }, { width: 1440, height: 600 }, { width: 1024, height: 600 },
  { width: 768, height: 1024, touch: true }, { width: 844, height: 390, touch: true },
];
for (const size of PANEL_SIZES) {
  const label = `${size.width}x${size.height}`;
  const ctx = await b.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: !!size.touch, isMobile: !!size.touch, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));
  await p.goto(B + "/privacy/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("[data-section-button]", { timeout: 20000 }).catch(() => {});
  const buttons = await p.$$("[data-section-button]");
  chk(buttons.length === SECTIONS, `${label}: the ${SECTIONS_SAID}`, `${buttons.length}`);

  let clipped = 0, outside = 0, unreachable = 0, cueWrong = 0, tooTall = 0, checked = 0;
  for (const t of buttons) {
    await t.click();
    await p.waitForTimeout(160);
    const r = await p.evaluate(() => {
      const panel = document.querySelector(".section-nav__item[data-open='true'] [data-section-panel]");
      if (!panel) return null;
      const box = panel.getBoundingClientRect();
      /* A row the stylesheet hides (Group race, for someone in no group, 41e) is not drawn. */
      const links = [...panel.querySelectorAll(".section-panel__link")].filter((a) => !a.closest("[hidden]") && a.getClientRects().length > 0);
      const max = panel.scrollHeight - panel.clientHeight;
      const before = { over: panel.dataset.overflowing, top: panel.dataset.atTop, end: panel.dataset.atEnd };
      /* No taller than its links: the panel's own height is its content's
         height, or the window's cap when that is smaller. */
      const cs = getComputedStyle(panel);
      /* Its links, and under You's the list of Sound and Dark theme
         with the space above it. */
      const tools = panel.querySelector(".section-panel__list--tools");
      const inner = panel.querySelector(".section-panel__inner").getBoundingClientRect().height
        + (tools ? tools.getBoundingClientRect().height + parseFloat(getComputedStyle(tools).marginTop) : 0);
      const fitsContent = box.height <= inner + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 2;
      panel.scrollTop = max;
      /* The lowest link, which in a panel of columns (the Apple way)
         need not be the last in the page's order. */
      const last = links.reduce((lo, a) => (!lo || a.getBoundingClientRect().bottom > lo.getBoundingClientRect().bottom ? a : lo), null);
      const lb = last ? last.getBoundingClientRect() : null;
      return {
        below: Math.round(box.bottom - window.innerHeight),
        outside: box.left < -1 || box.right > document.documentElement.clientWidth + 1,
        overflows: max > 1,
        fitsContent,
        before,
        lastVisible: lb ? (lb.bottom <= Math.min(window.innerHeight, box.bottom) + 1 && lb.top >= box.top - 1) : true,
      };
    });
    if (!r) continue;
    checked++;
    if (r.below > 0) clipped++;
    if (r.outside) outside++;
    if (!r.lastVisible) unreachable++;
    if (!r.fitsContent) tooTall++;
    // The cue attributes must reflect reality: overflowing panels start
    // at the top and not at the end; non-overflowing ones claim neither.
    if (r.overflows) { if (r.before.over !== "true" || r.before.top !== "true" || r.before.end === "true") cueWrong++; }
    else if (r.before.over === "true") cueWrong++;
    await p.keyboard.press("Escape");
    await p.waitForTimeout(60);
  }
  chk(checked === SECTIONS, `${label}: every panel opens on a click`, `${checked}`);
  chk(clipped === 0, `${label}: no panel hangs below the window`, `${clipped} clipped`);
  chk(outside === 0, `${label}: every panel stays inside the window sideways`, `${outside} outside`);
  chk(tooTall === 0, `${label}: no panel is taller than its links`, `${tooTall} too tall`);
  chk(unreachable === 0, `${label}: every link reachable by scrolling`, `${unreachable} unreachable`);
  chk(cueWrong === 0, `${label}: scroll cues match reality`, `${cueWrong} wrong`);
  await ctx.close();
}

/* The header fits, with the name beside the mark, on a page and during
   a run, in light and dark. */
const HEADER_FIT = () => {
  const header = document.getElementById("site-header");
  const W = document.documentElement.clientWidth;
  const vis = (e) => e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const els = [header.querySelector(".site-brand"), ...header.querySelectorAll("[data-section-button], .site-header__tools > .header-button")].filter(vis);
  const boxes = els.map((e) => { const r = e.getBoundingClientRect(); return { id: e.id || e.className.split(" ")[0], l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; });
  const overlaps = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], c = boxes[j];
    if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 0.5 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 0.5) overlaps.push(`${a.id}/${c.id}`);
  }
  const name = header.querySelector(".site-brand__name");
  const ids = boxes.map((b) => b.id);
  return {
    ids,
    outside: boxes.filter((b) => b.l < -0.5 || b.r > W + 0.5).map((b) => b.id),
    small: boxes.filter((b) => b.w < 43.5 || b.h < 43.5).map((b) => `${b.id} ${Math.round(b.w)}x${Math.round(b.h)}`),
    overlaps,
    nameShown: !!name && vis(name),
    nameWhole: !!name && vis(name) && name.scrollWidth <= name.clientWidth + 1,
    scrollX: document.documentElement.scrollWidth > W + 1,
    order: ids.slice(-3).join(),
    searchW: Math.round((boxes.find((x) => x.id === "header-search") || { w: 0 }).w),
    guide: !!vis(header.querySelector("#header-guide")),
    pic: vis(header.querySelector("#section-button-you")),
  };
};
for (const size of [{ width: 768, height: 1024, touch: true }, { width: 1024, height: 768 }, { width: 1280, height: 800 }, { width: 1600, height: 900 }]) {
  for (const theme of ["light", "dark"]) {
    const label = `${size.width}x${size.height} ${theme}`;
    const ctx = await b.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: !!size.touch, isMobile: !!size.touch, serviceWorkers: "block", colorScheme: theme });
    const p = await ctx.newPage();
    await p.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    for (const [where, url] of [["a page", "/privacy/"], ["a run", "/practice/?mode=time&duration=60"]]) {
      await p.goto(B + url, { waitUntil: "load" });
      if (where === "a run") {
        await p.waitForSelector(".tt-char", { timeout: 15000 }).catch(() => {});
        /* The page's own engine on its text, not only the early script's
           drawing of it: on a busy machine keys typed before the module
           is up are kept only for the very same text. */
        await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(300);
        await p.keyboard.type("the ", { delay: 50 });
      }
      await p.waitForTimeout(200);
      const r = await p.evaluate(HEADER_FIT);
      const scheme = await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
      const running = where === "a run" ? await p.evaluate(() => document.body.hasAttribute("data-running")) : true;
      chk(running && scheme.includes(theme) && r.order === "section-button-learn,header-search,section-button-you" && r.ids.includes("section-button-practice") && r.ids.includes("section-button-play") === !ACCOUNTS && r.ids.includes("section-button-compete") === ACCOUNTS && r.ids.length === SECTIONS + 3,
        `${label}, ${where}: the header shows Practice, ${ACCOUNTS ? "Compete, Library" : "Library, Play"}, Learn, then Search (release 371) and your picture, and nothing else`, `${scheme} ${running} ${r.ids.join(" ")}`);
      chk(!r.outside.length && !r.overlaps.length && !r.scrollX, `${label}, ${where}: nothing in the header runs off the window or overlaps`, JSON.stringify({ outside: r.outside, overlaps: r.overlaps, scrollX: r.scrollX }));
      chk(!r.small.length && r.nameWhole, `${label}, ${where}: every button is at least 44 px and the name is whole`, JSON.stringify({ small: r.small, name: r.nameWhole }));
      /* Release 400: Search is an icon button at 768 px and a field from 1024 px. */
      chk(size.width < 1024 ? r.searchW >= 44 && r.searchW <= 60 : r.searchW >= 150, `${label}, ${where}: Search is ${size.width < 1024 ? "an icon button" : "a field"} (release 400)`, String(r.searchW));
    }
    await ctx.close();
  }
}

/* A phone's header (decision 5): the mark and the name, and Search (and
   Ask the guide with accounts); since release 400 your picture is the
   bar's last tab, You, and is not shown here (it opened your menu from
   release 200). On the test's page the test's bar is in the row, so the
   mark stands alone beside it; during a run your picture is back and
   Search is not shown. */
for (const size of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  const label = `${size.width}x${size.height}`;
  const ctx = await b.newContext({ viewport: size, hasTouch: true, isMobile: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  let r = await p.evaluate(HEADER_FIT);
  chk(r.ids.join() === "site-brand,header-search" && r.nameWhole && r.guide === GUIDE && !r.pic, `${label}: the header holds the mark and the name, and Search${GUIDE ? " and Ask the guide" : ""}, not your picture (release 400)`, `${r.ids.join(" ")} name ${r.nameWhole} guide ${r.guide} pic ${r.pic}`);
  chk(!r.small.length && !r.outside.length && !r.overlaps.length && !r.scrollX, `${label}: each is at least 44 px, whole and clear of the others`, JSON.stringify({ small: r.small, outside: r.outside, overlaps: r.overlaps, scrollX: r.scrollX }));
  const wired = await p.evaluate(() => { const m = document.getElementById("section-button-you"); const s = document.getElementById("header-signin"); return { controls: m.getAttribute("aria-controls"), exp: m.getAttribute("aria-expanded"), name: m.getAttribute("aria-label"), popup: m.getAttribute("aria-haspopup"), signinInHeader: !!(s && s.closest(".site-header")), menu: !!document.getElementById("header-menu") }; });
  chk(wired.controls === "picture-menu" && wired.exp === "false" && wired.name === "You" && wired.popup === "dialog" && !wired.signinInHeader && !wired.menu, `${label}: your picture is the menu's button; there is no Menu button and no Sign in in the header`, JSON.stringify(wired));
  const youTab = await p.evaluate(() => { const t = document.getElementById("you-tab"); return t && { tag: t.tagName, name: t.querySelector(".tab-bar__label").textContent.trim(), controls: t.getAttribute("aria-controls"), popup: t.getAttribute("aria-haspopup"), shown: t.getClientRects().length > 0 }; });
  chk(!!youTab && youTab.tag === "BUTTON" && youTab.name === "You" && youTab.controls === "picture-menu" && youTab.popup === "dialog" && youTab.shown, `${label}: the bar's last tab is You, the menu's button (release 400)`, JSON.stringify(youTab));
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" });
  await p.waitForSelector(".tt-char", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
  r = await p.evaluate(HEADER_FIT);
  const bar = await p.evaluate(() => { const s = document.getElementById("header-slot"), bar = s.querySelector(".test-bar"); if (!bar) return null; const W = document.documentElement.clientWidth; const bad = [...bar.querySelectorAll("button, a[href], select, input")].filter((e) => e.getClientRects().length > 0).map((e) => e.getBoundingClientRect()).filter((q) => q.left < -0.5 || q.right > W + 0.5).length; return { bad }; });
  chk(r.ids.join() === "site-brand,header-search" && !r.nameShown && !!bar && r.guide === GUIDE && !r.pic, `${label}, the test's page: the mark, the test's controls and Search${GUIDE ? " and Ask the guide" : ""}, not your picture (release 400)`, `${r.ids.join(" ")} name ${r.nameShown} bar ${!!bar} guide ${r.guide} pic ${r.pic}`);
  chk(!r.small.length && !r.outside.length && !r.overlaps.length && !r.scrollX && bar && bar.bad === 0, `${label}, the test's page: nothing runs off the window, and the mark and Search are 44 px`, JSON.stringify({ small: r.small, outside: r.outside, overlaps: r.overlaps, scrollX: r.scrollX, bar }));
  /* During a run the bar is gone: your picture is back and Search is not shown. */
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
  await p.tap("#tt-text").catch(() => {});
  await p.waitForFunction(() => document.activeElement && document.activeElement.id === "tt-input", null, { timeout: 5000 }).catch(() => {});
  await p.keyboard.type("the ", { delay: 50 });
  await p.waitForTimeout(300);
  r = await p.evaluate(HEADER_FIT);
  const runs = await p.evaluate(() => document.body.hasAttribute("data-running"));
  chk(runs && r.ids.join() === "site-brand,section-button-you" && r.pic && !r.small.length && !r.outside.length && !r.overlaps.length && !r.scrollX, `${label}, during a run: your picture is back in the header and Search is not shown (release 400)`, `${runs} ${r.ids.join(" ")} guide ${r.guide} ${JSON.stringify({ small: r.small, outside: r.outside, overlaps: r.overlaps, scrollX: r.scrollX })}`);
  await ctx.close();
}

for (const size of [{ width: 568, height: 320 }, { width: 740, height: 360 }]) {
  const label = `${size.width}x${size.height}`;
  const ctx = await b.newContext({ viewport: size, hasTouch: true, isMobile: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "domcontentloaded" });
  const btn = await p.waitForSelector("#section-button-you", { state: "visible", timeout: 10000 }).catch(() => null);
  await p.waitForFunction(() => typeof window.openPictureMenu === "function", null, { timeout: 10000 }).catch(() => {});
  chk(!!btn, `${label}: your picture shows in the header`);
  if (!btn) { await ctx.close(); continue; }
  await btn.click();
  await p.waitForTimeout(250);
  const r = await p.evaluate(() => {
    const m = document.getElementById("picture-menu");
    const box = m.getBoundingClientRect();
    const top0 = m.querySelector(".pm__top").getBoundingClientRect().top;
    const scrolls = m.scrollHeight > m.clientHeight;
    m.scrollTop = m.scrollHeight;
    const last = [...m.querySelectorAll(".pm-row")].filter((e) => e.getClientRects().length > 0).pop();
    const lb = last.getBoundingClientRect();
    const top = m.querySelector(".pm__top").getBoundingClientRect();
    return { open: m.open, sheet: Math.abs(box.bottom - window.innerHeight) < 2 && Math.abs(box.left) < 1 && Math.abs(box.right - window.innerWidth) < 1, scrolls, lastVisible: lb.bottom <= window.innerHeight + 1 && lb.top >= top.bottom - 1, topStays: Math.abs(top.top - top0) <= 1 };
  });
  chk(r.open && r.sheet, `${label}: your picture's menu opens as a sheet at the foot of the screen`, JSON.stringify(r));
  chk(r.scrolls && r.lastVisible, `${label}: the whole menu scrolls, down to its last row`, JSON.stringify(r));
  chk(r.topStays, `${label}: its top row stays put while it scrolls`, JSON.stringify(r));
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
